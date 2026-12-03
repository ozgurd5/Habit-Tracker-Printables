// The user's own photos: resized in the browser and kept in IndexedDB, so they never leave the
// computer. If IndexedDB is unavailable (some browsers block it for file:// pages), photos still
// work for the current session.
(function (G) {
  "use strict";
  const DB = "chain-studio", STORE = "photos";
  const MAX_SIDE = 2400, THUMB_SIDE = 360, QUALITY = 0.9;
  let db = null;
  const mem = new Map();          // id -> record (always holds every photo while the page is open)
  const urls = new Map();         // id -> { url, thumb } object URLs

  function open() {
    return new Promise(resolve => {
      setTimeout(() => resolve(null), 3000);   // some browsers never answer (private windows, headless)
      try {
        const req = indexedDB.open(DB, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }
  const tx = (mode, fn) => new Promise((resolve, reject) => {
    if (!db) { resolve(null); return; }
    const t = db.transaction(STORE, mode);
    const r = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(r && r.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error("aborted"));   // e.g. the storage quota is full
  });

  function track(rec) {
    mem.set(rec.id, rec);
    if (!urls.has(rec.id)) urls.set(rec.id, { url: URL.createObjectURL(rec.blob), thumb: URL.createObjectURL(rec.thumb) });
  }

  async function init() {
    db = await open();
    if (!db) return false;
    const all = await tx("readonly", s => s.getAll());
    (all || []).sort((a, b) => a.added - b.added).forEach(track);
    return true;
  }

  // Scale an image file down to `side` px on its longest edge, as a JPEG blob
  function scaled(bitmap, side) {
    const k = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bitmap.width * k); c.height = Math.round(bitmap.height * k);
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bitmap, 0, 0, c.width, c.height);
    return new Promise(res => c.toBlob(res, "image/jpeg", QUALITY));
  }
  async function decode(blob) {
    if (G.createImageBitmap) {
      try { return await createImageBitmap(blob, { imageOrientation: "from-image" }); } catch (e) { /* fall through */ }
    }
    const url = URL.createObjectURL(blob);
    try {
      const im = new Image();
      im.src = url;
      await im.decode();
      return im;
    } finally { URL.revokeObjectURL(url); }
  }

  async function add(file, meta) {
    const bmp = await decode(file);
    const rec = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      title: (meta && meta.title) || file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 80),
      by: (meta && meta.by) || "",
      blob: await scaled(bmp, MAX_SIDE),
      thumb: await scaled(bmp, THUMB_SIDE),
      added: Date.now(),
    };
    if (bmp.close) bmp.close();
    track(rec);
    await tx("readwrite", s => s.put(rec));
    return rec.id;
  }
  async function update(id, patch) {
    const rec = mem.get(id); if (!rec) return;
    Object.assign(rec, patch);
    await tx("readwrite", s => s.put(rec));
  }
  async function remove(id) {
    const u = urls.get(id);
    if (u) { URL.revokeObjectURL(u.url); URL.revokeObjectURL(u.thumb); urls.delete(id); }
    mem.delete(id);
    await tx("readwrite", s => s.delete(id));
  }

  const toDataUrl = blob => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  const fromDataUrl = async data => (await fetch(data)).blob();

  // For the engine: { "photo:<id>": { url, title, by } }; dataUrls embeds them (for saved HTML)
  async function forEngine(prefix, ids, dataUrls) {
    const out = {};
    for (const rec of mem.values()) {
      if (ids && !ids.includes(prefix + rec.id)) continue;
      out[prefix + rec.id] = { url: dataUrls ? await toDataUrl(rec.blob) : urls.get(rec.id).url, title: rec.title, by: rec.by };
    }
    return out;
  }
  async function exportAll() {
    const out = [];
    for (const r of mem.values()) out.push({ id: r.id, title: r.title, by: r.by, added: r.added, data: await toDataUrl(r.blob) });
    return out;
  }
  async function importAll(list) {
    let n = 0;
    for (const p of list || []) {
      if (!p || !p.id || mem.has(p.id) || !/^data:image\//.test(p.data || "")) continue;
      const blob = await fromDataUrl(p.data);
      const bmp = await decode(blob);
      const rec = { id: p.id, title: p.title || "", by: p.by || "", blob, thumb: await scaled(bmp, THUMB_SIDE), added: p.added || Date.now() };
      if (bmp.close) bmp.close();
      track(rec);
      await tx("readwrite", s => s.put(rec));
      n++;
    }
    return n;
  }

  G.CHAIN.photos = {
    init, add, update, remove, forEngine, exportAll, importAll,
    list: () => Array.from(mem.values()).map(r => ({ id: r.id, title: r.title, by: r.by, thumb: urls.get(r.id).thumb, url: urls.get(r.id).url })),
    get: id => { const r = mem.get(id); return r ? { id, title: r.title, by: r.by, thumb: urls.get(id).thumb, url: urls.get(id).url } : null; },
    persistent: () => !!db,
  };
})(window);
