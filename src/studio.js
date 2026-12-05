// Don't Break the Chain — studio: the side panel, the live preview, saving and loading.
(function () {
  "use strict";
  const C = window.CHAIN, E = C.engine, P = C.photos;
  const $ = id => document.getElementById(id);
  const h = (tag, props, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) if (c != null) el.append(c.nodeType ? c : String(c));
    return el;
  };
  const deep = o => JSON.parse(JSON.stringify(o));
  const KEY = { mode: "chain-studio:mode", open: "chain-studio:open", filter: "chain-studio:filter", zoom: "chain-studio:zoom", last: "chain-studio:last", saved: "chain-studio:saved", random: "chain-studio:random-all", lang: "chain-studio:lang" };
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  };
  const layoutOf = E.layoutById;
  // keys typed into a field are text, not shortcuts
  const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || !!document.activeElement.closest(".pk");
  // a field you type into keeps the browser's own undo; everywhere else (a slider, a box, a menu,
  // the page preview) Ctrl+Z and Ctrl+Y step through the studio's changes
  const TEXT_TYPES = /^(text|search|number|email|url|tel|password|date)$/;
  const writing = () => { const a = document.activeElement;
    return a.tagName === "TEXTAREA" || a.isContentEditable || (a.tagName === "INPUT" && TEXT_TYPES.test(a.type)); };
  const thumb = k => !k ? "" : k.startsWith(E.PHOTO) ? (P.get(k.slice(E.PHOTO.length)) || {}).thumb || "" : `assets/thumbs/${k}.jpg`;

  // ------------------------------------------------------------ language
  // the link's ?lang=, else the language chosen before, else the browser's (Turkish or English)
  const langParam = new URLSearchParams(location.search).get("lang");
  const askedLang = E.hasLang(langParam) ? langParam : null;
  // the language asked for in the link, else the one chosen before, else the browser's
  let lang = askedLang || (E.hasLang(store.get(KEY.lang)) ? store.get(KEY.lang) : /^tr\b/i.test(navigator.language || "") ? "tr" : "en");
  if (askedLang) store.set(KEY.lang, askedLang);
  const T = (key, ...args) => {
    const v = (C.i18n[lang].ui[key] ?? C.i18n.en.ui[key]);
    if (v === undefined) { console.error("missing string", key); return key; }
    return typeof v === "function" ? v(...args) : v;
  };
  const tx = v => E.tx(v, lang);                 // data text in the interface language
  const ptx = v => E.tx(v, cfg.lang);            // data text in the page language
  const S = () => C.i18n[cfg.lang].page;
  function translateStatic() {
    document.documentElement.lang = lang;
    document.title = T("docTitle");
    document.querySelectorAll("[data-i18n]").forEach(el => { el.innerHTML = T(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = T(el.dataset.i18nTitle); });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = T(el.dataset.i18nPh); });
    document.querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", T(el.dataset.i18nAria)); });
    document.querySelectorAll("#langSwitch button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    if ($("cq-add").dataset.edit) $("cq-add").textContent = T("saveQuote");
  }
  function setLang(l) {
    if (l === lang || !E.hasLang(l)) return;
    lang = l; store.set(KEY.lang, l);
    translateStatic();
    // the page follows the interface language
    if (cfg.lang !== l) change(c => { c.lang = l; }, { rebuild: true }); else buildPanel();
    fillMonths();
    $("smonth").value = PI().p.m;
    buildRandMenu(true);
  }

  // ------------------------------------------------------------ state
  let cfg = null;
  const undo = [], redo = [];
  let lastSnap = { t: 0, field: null };

  function valid(c) {
    return c && c.v === 2 && E.hasLang(c.lang) && c.picks && C.layouts.every(l => c.picks[l.id]) && layoutOf(c.layout) &&
      C.themes.some(t => t.id === c.theme) && Array.isArray(c.vars) && c.period && c.period.y && c.period.m;
  }

  // field: consecutive edits of one field within a moment are a single undo step
  function change(fn, opts) {
    opts = opts || {};
    const now = Date.now();
    if (!(opts.field && lastSnap.field === opts.field && now - lastSnap.t < 1200)) {
      undo.push(JSON.stringify(cfg)); if (undo.length > 150) undo.shift();
      redo.length = 0;
    }
    lastSnap = { t: now, field: opts.field || null };
    fn(cfg);
    after(opts.rebuild);
  }
  let saveT = 0;
  function after(rebuild) {
    clearTimeout(saveT); saveT = setTimeout(() => store.set(KEY.last, cfg), 300);
    if (rebuild) buildPanel(); else refreshHints();
    schedule();
  }
  function stepHistory(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(cfg));
    cfg = JSON.parse(from.pop());
    lastSnap = { t: 0, field: null };
    after(true);
  }
  // A new design starts on the first of next month and runs three months
  // From next month: three months, or as many as the layout can draw (a month of habits, a page of week cards)
  function startNextMonth(c) {
    const now = new Date(), y = now.getFullYear() + (now.getMonth() === 11 ? 1 : 0), m = (now.getMonth() + 1) % 12 + 1;
    for (const count of [3, 2, 1]) {
      c.period = { mode: "months", y, m, d: 1, count, days: 90 };
      if (E.supports(c, c.layout).ok) break;
    }
    return E.normalize(c);
  }
  // Text fields hold both languages; editing changes the page language's version
  const setText = (obj, key, value) => {
    const cur = obj[key];
    obj[key] = Object.assign(cur && typeof cur === "object" ? cur : { en: cur || "", tr: cur || "" }, { [cfg.lang]: value });
  };

  // ------------------------------------------------------------ CSS variables
  const DEFAULTS = {
    paper: "#fff", qcolor: "#3d3731", "we-color": "var(--accent)", "mk-color": "var(--soft)",
    "hero-bg": "var(--ink)", frame: "#2a221b", "q-scale": "1", "num-scale": "1", "h1-scale": "1",
    "mname-scale": "1", "mk-bw": ".35mm", "mk-style": "solid", "mk-radius": "50%", "sq-radius": "1.2mm",
    "q-style": "italic", "h1-em-style": "italic", "h1-weight": "800", "q-weight": "400", "qb-weight": "500",
    "h1-em-weight": "500", "mname-weight": "600", "num-weight": "600",
    "we-bg": "var(--tint)", "ms-color": "var(--accent)", gold: "#b48a2c",
  };
  const getVar = k => { const v = cfg.vars.find(x => x[0] === k); return v ? v[1] : DEFAULTS[k]; };
  const setVar = (c, k, val) => {
    const v = c.vars.find(x => x[0] === k);
    if (val == null) c.vars = c.vars.filter(x => x[0] !== k);
    else if (v) v[1] = val; else c.vars.push([k, val]);
  };
  function resolveColor(k, depth) {
    let v = getVar(k);
    const m = v && v.match(/^var\(--([\w-]+)\)$/);
    if (m && (depth || 0) < 5) return resolveColor(m[1], (depth || 0) + 1);
    if (v && /^#[0-9a-f]{3}$/i.test(v)) v = "#" + v.slice(1).split("").map(c => c + c).join("");
    return v && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : "#000000";
  }

  // what the controls can set: src/data/controls.js (tools/check.js keeps every example within it)
  const CTL = C.controls;
  const COLORS = CTL.colors, PALETTE_KEYS = CTL.colors;
  const FONT_ROLES = ["display", "display-alt", "serif", "sans", "num"];
  const SHAPES = CTL.shapes, CORNERS = CTL.corners, WEIGHTS = CTL.weights;
  // a menu always offers the value the page has now, even one no option names
  const withCurrent = (options, value, label) => options.some(o => o[0] === String(value)) || value == null ? options : options.concat([[String(value), label || String(value)]]);
  const fontFamily = v => { const m = v && v.match(/^"([^"]+)"/); return m ? m[1] : ""; };
  const recomputeFontCss = c => { c.fontCss = E.fontCssFor(c); };

  // ------------------------------------------------------------ quotes
  const allQuotes = () => Object.assign({}, C.quotes, cfg.custom || {});
  const qText = q => tx(q.text), qWho = q => tx(q.author), qSrc = q => tx(q.source);
  // the Stoics come first in the quote lists; then the other writers
  const isStoic = id => (C.stoics || []).some(a => String(E.tx(C.quotes[id].author, "en")).startsWith(a));
  function quoteSelect(value, onchange) {
    const Q = allQuotes();
    const sel = h("select", { onchange: e => onchange(e.target.value === "" ? null : e.target.value) });
    sel.append(h("option", { value: "" }, T("leaveEmpty")));
    const short = (id, q) => {
      const t = qText(q), s = t.length > 64 ? t.slice(0, 62).trim() + "…" : t;
      return `${/^\d+$/.test(id) ? id + ". " : ""}${s} — ${qWho(q)}`;
    };
    const groups = [
      [T("stoicQuotes"), Object.keys(C.quotes).filter(isStoic)],
      [T("otherQuotes"), Object.keys(C.quotes).filter(id => !isStoic(id))],
      [T("yourQuotes"), Object.keys(cfg.custom || {})],
    ];
    for (const [label, list] of groups) {
      if (!list.length) continue;
      const g = h("optgroup", { label });
      list.forEach(id => g.append(h("option", { value: id }, short(id, Q[id]))));
      sel.append(g);
    }
    sel.value = value == null ? "" : String(value);
    if (value != null && !Q[value]) sel.value = "";
    sel._draw = drawQuote;
    return sel;
  }

  // path: e.g. ["months", 0, "qs", 1]
  const getP = (obj, path) => path.reduce((o, k) => (o == null ? o : o[k]), obj);
  const setP = (obj, path, val) => { const last = path[path.length - 1]; getP(obj, path.slice(0, -1))[last] = val; };
  const toId = v => (v == null ? null : /^\d+$/.test(v) ? +v : v);

  const PI = () => E.periodInfo(cfg);
  const monthName = m => C.i18n[lang].page.months[m - 1];
  const monthNames = () => PI().months.map(([, m]) => monthName(m));
  const range0 = n => Array.from({ length: n }, (_, i) => i);

  // A layout's quote slots: [group title, [[kind, label, path], ...]]; kind "q" quote, "t" text
  function slotsFor(id) {
    const info = PI(), mn = monthNames(), k = info.k;
    const months = (opener, closer) => [
      [T("sHeader"), [["q", opener, ["opener"]]]],
      ...range0(k).map(i => [T("sMonth", i + 1, mn[i]), [
        ["t", T("sStepWord"), ["months", i, "word"]],
        ["q", k >= 4 ? T("sOneQuote") : T("sQuoteN", 1), ["months", i, "qs", 0]],
        ...(k >= 4 ? [] : [["q", T("sQuoteN", 2), ["months", i, "qs", 1]]]),
      ]]),
      [T("sFooter"), [["q", closer, ["closer"]]]],
    ];
    const top = [T("sHeader"), [["q", T("sTopRight"), ["top"]]]];
    switch (id) {
      case "monthly": return months(T("sBesideTitle"), T("sBigBottom"));
      case "notebook": return months(T("sTopRight"), T("sBottom"));
      case "milestones": return [[T("sStops", info.stops.length), info.stops.map((d, i) =>
        ["q", T("sStop", i + 1, d), ["journey", i]])]];
      case "snake": return [[T("sFolds", info.folds, info.perRow), range0(info.folds).map(i =>
        ["q", T("sFold", i + 1, (i + 1) * info.perRow), ["folds", i]])]];
      case "manifesto": return [
        [T("sBigQuote"), [["t", T("sLabelAbove"), ["label"]], ["q", T("sQuote"), ["hero"]],
          ["t", T("sHighlight"), ["hl"]]]],
        [T("sManifesto"), [0, 1, 2, 3, 4, 5].map(i => ["q", T("sItem", E.ROMAN[i]), ["items", i]])],
        [T("sFooter"), [["q", T("sClosing"), ["final"]]]],
      ];
      case "cover": return [[T("sOverPainting"), [["q", T("sOverPaintingQ"), ["over"]]]],
        [T("sBelowBoxes"), [["q", T("sLeft"), ["duo", 0]], ["q", T("sRight"), ["duo", 1]]]]];
      case "mosaic": return [[T("sBelowPainting"), [["q", T("sBigBelow"), ["q"]]]]];
      case "rings": return [[T("sRingCentre"), [["q", T("sCentreQ"), ["center"]]]],
        [T("sBelowRings"), [0, 1, 2].map(i => ["q", T("sQuoteN", i + 1), ["trio", i]])]];
      case "museum-wall": return [[T("sLabels"), [["q", T("sLabelQ"), ["q"]], ["q", T("sSecondLabel"), ["q2"]]]]];
      case "triptych": return [top,
        ...range0(k).map(i => [T("sPanel", i + 1, mn[i]), [
          ["t", T("sStepWord"), ["words", i]], ["q", T("sPanelQ"), ["quotes", i]]]])];
      case "book-of-hours": return [[T("sHeader"), [["q", T("sRubric"), ["top"]]]],
        ...range0(k).map(i => [T("sMonth", i + 1, mn[i]), [
          ["t", T("sStepWord"), ["words", i]], ["q", T("sMonthQ"), ["quotes", i]]]]),
        [T("sFooter"), [["q", T("sClosing"), ["closer"]]]]];
      case "film-strip": return [top, [T("sBelowStrips"), [["q", T("sLeft"), ["q"]], ["q", T("sRight"), ["q2"]]]]];
      case "spiral": return [[T("sHeader"), [["q", T("sBelowTitle"), ["top"]]]],
        [T("sBelowSpiral"), [["q", T("sLeft"), ["duo", 0]], ["q", T("sRight"), ["duo", 1]]]]];
      case "honeycomb": return [top, [T("sFooter"), [["q", T("sBelowHive"), ["q"]]]]];
      case "weeks": return [[T("sPanorama"), [["q", T("sOverPaintingQ"), ["over"]]]],
        [T("sBelowWeeks"), [0, 1, 2].map(i => ["q", T("sQuoteN", i + 1), ["quotes", i]])]];
      case "staircase": return [top, [T("sBelowStairs"), [["q", T("sBottom"), ["q"]]]]];
      case "journey": return [top,
        [T("sBends"), [0, 1, 2, 3, 4].map(i => ["q", T("sBend", i + 1), ["quotes", i]])]];
      case "journal": return [[T("sLetter"), [["q", T("sBelowTitle"), ["q"]]]], [T("sFooter"), [["q", T("sClosing"), ["q2"]]]]];
      case "ruler": return [[T("sOverPainting"), [["q", T("sBigQ"), ["q"]]]], [T("sBelowRuler"), [["q", T("sBottom"), ["q2"]]]]];
      case "framed": return [[T("sHeader"), [["q", T("sBelowTitle"), ["q"]]]],
        ...range0(k).map(i => [T("sMonth", i + 1, mn[i]), [["q", T("sMonthQ"), ["qs", i]]]])];
      case "year": return [[T("sHeader"), [["q", T("sBelowTitle"), ["q"]], ["t", T("sMonthLine"), ["note"]]]],
        [T("sBelowMonths"), [["q", T("sClosing"), ["q2"]]]]];
      case "bookmarks": return [top,
        ...range0(k).map(i => [T("sBookmark", i + 1, mn[i]), [
          ["t", T("sStepWord"), ["words", i]], ["q", T("sBookmarkQ"), ["quotes", i]]]])];
      case "newspaper": return [[T("sHeadline"), [["q", T("sHeadlineQ"), ["q"]]]],
        [T("sColumns"), [0, 1, 2].map(i => ["q", T("sQuoteN", i + 1), ["quotes", i]])]];
      case "scroll": return [[T("sBelowPainting"), [["q", T("sQuote"), ["q"]]]]];
      case "heatmap": case "wheel": case "tree": case "habits":
        return [...(id === "habits" ? range0(5).map(i => [T("sHabit", i + 1), [["t", T("sHabit", i + 1), ["words", i]]]]) : []),
          [T("sHeader"), [["q", T("sTopRight"), ["q"]]]],
          [id === "wheel" ? T("sBelowWheel") : T("sFooter"), [["q", T("sBottom"), ["q2"]]]]];
      case "illumination": return [[T("sBelowFrame"), [["q", T("sQuote"), ["q"]]]]];
      case "week-cards": return [[T("sCards"), range0(Math.min(8, Math.ceil(info.N / 7))).map(i => ["q", T("sCard", i + 1), ["quotes", i]])]];
      case "strike": return [[T("sPoster"), [["q", T("sBigQ"), ["q"]]]]];
      case "stamps": return [top,
        ...range0(k).map(i => [T("sStamp", i + 1, mn[i]), [
          ["t", T("sStepWord"), ["words", i]], ["q", T("sMonthQ"), ["quotes", i]]]])];
    }
    return [];
  }

  const cite = q => q ? `${qWho(q)}${qSrc(q) ? " · " + qSrc(q) : ""}` : "";
  // the one-word step of each month ("Begin", "Endure") has its own section, not the quote slots
  const isWord = path => path[path.length - 1] === "word" || path[0] === "words";
  // a text field for a word or a label in the layout's picks; path leads to it inside picks[layout]
  function pickText(label, path) {
    const last = path[path.length - 1];
    const field = h("label", { class: "f" }, h("span", {}, label),
      h("input", { type: "text", value: ptx(getP(cfg.picks[cfg.layout], path)),
        oninput: e => change(c => setText(getP(c.picks[c.layout], path.slice(0, -1)), last, e.target.value),
          { field: cfg.layout + ":" + path.join(".") }) }));
    const set = text => change(c => { getP(c.picks[c.layout], path.slice(0, -1))[last] = text; }, { rebuild: true });
    if (isWord(path)) return libField(field, "word", getP(cfg.picks[cfg.layout], path), set);
    if (last !== "label" && last !== "note") return field;
    // the word over a big quote, or the line under each month: ready-made ones, mottos or lines first
    return libField(field, "label", getP(cfg.picks[cfg.layout], path),
      text => change(c => { getP(c.picks[c.layout], path.slice(0, -1))[last] = text; }, { rebuild: true }), last === "note" ? "line" : "motto");
  }
  function buildWords() {
    const box = $("words"); box.textContent = "";
    const rows = [];
    for (const [title, list] of slotsFor(cfg.layout)) for (const [kind, , path] of list) if (kind === "t" && isWord(path)) rows.push([title, path]);
    $("acc-words").hidden = !rows.length;
    for (const [title, path] of rows) box.append(pickText(title, path));
  }
  function buildSlots() {
    const box = $("slots"); box.textContent = "";
    const Pk = cfg.picks[cfg.layout];
    const Q = allQuotes();
    for (const [title, all] of slotsFor(cfg.layout)) {
      const rows = all.filter(([kind, , path]) => !(kind === "t" && isWord(path)));
      if (!rows.length) continue;
      const g = h("div", { class: "group" }, h("div", { class: "sub" }, title));
      for (const [kind, label, path] of rows) {
        if (kind === "t") {
          g.append(pickText(label, path));
        } else {
          const sel = quoteSelect(getP(Pk, path), v => change(c => setP(c.picks[c.layout], path, toId(v))));
          g.append(h("label", { class: "f slot" }, h("span", {}, label), sel));
        }
      }
      box.append(g);
    }
  }

  function buildCustom() {
    const box = $("custom"); box.textContent = "";
    const ids = Object.keys(cfg.custom || {});
    if (!ids.length) box.append(h("p", { class: "note" }, T("noCustom")));
    for (const id of ids) {
      const q = cfg.custom[id];
      box.append(h("div", { class: "item" },
        h("p", {}, `“${q.text}” `, h("i", {}, `— ${q.author}${q.source ? " · " + q.source : ""}`)),
        h("button", { class: "btn sm", onclick: () => {
          $("cq-text").value = q.text; $("cq-who").value = q.author; $("cq-src").value = q.source || "";
          $("cq-add").dataset.edit = id; $("cq-add").textContent = T("saveQuote"); $("cq-text").focus();
        } }, T("edit")),
        h("button", { class: "btn sm", onclick: () => {
          if ($("cq-add").dataset.edit === id) {
            delete $("cq-add").dataset.edit; $("cq-add").textContent = T("addQuote");
            $("cq-text").value = $("cq-who").value = $("cq-src").value = "";
          }
          change(c => { delete c.custom[id]; }, { rebuild: true });
        } }, T("delete"))));
    }
  }
  function addCustomQuote() {
    const text = $("cq-text").value.trim().replace(/^[“"]|[”"]$/g, ""), author = $("cq-who").value.trim();
    if (!text || !author) { toast(T("needQuoteAndWho")); return; }
    const editing = $("cq-add").dataset.edit;
    change(c => {
      c.custom = c.custom || {};
      let id = editing;
      if (!id) { let n = 1; while (c.custom["u" + n]) n++; id = "u" + n; }
      c.custom[id] = { text, author, source: $("cq-src").value.trim() };
    }, { rebuild: true });
    $("cq-text").value = $("cq-who").value = $("cq-src").value = "";
    delete $("cq-add").dataset.edit; $("cq-add").textContent = T("addQuote");
    toast(editing ? T("quoteSaved") : T("quoteAdded"));
  }

  // ------------------------------------------------------------ paintings and photos
  function pictureInfo(k) {
    if (k && k.startsWith(E.PHOTO)) {
      const p = P.get(k.slice(E.PHOTO.length));
      return p ? { title: p.title || T("untitledPhoto"), sub: p.by || T("yourPhoto") } : { title: T("missingPhoto"), sub: "" };
    }
    const im = C.paintings[k];
    return im ? { title: tx(im.title), sub: `${tx(im.artist)} · ${im.circa ? S().circa + " " : ""}${tx(im.year)}` } : { title: k || "", sub: "" };
  }
  // a picture's own zoom: 1 fills its slot, 0 fits it whole without cropping (flags)
  const zoomOf = k => (C.paintings[k] || {}).zoom ?? 1;

  async function uploadPhotos(files, assign) {
    const list = Array.from(files || []).filter(f => /^image\//.test(f.type));
    if (!list.length) return;
    toast(T("addingPhotos", list.length), 8000);
    const layoutAtStart = cfg.layout;
    const ids = [];
    for (const f of list) {
      try { ids.push(await P.add(f)); } catch (e) { toast(T("photoFailed", f.name), 5000); }
    }
    if (!ids.length) return;
    photosOnPage = null;
    if (assign && cfg.layout === layoutAtStart) change(() => assign(E.PHOTO + ids[0]), { rebuild: true });
    else { buildImages(); schedule(); }
    toast(P.persistent() ? T("photosAdded", ids.length) : T("photosSession", ids.length), 5000);
  }
  const uploadButton = (assign) => {
    const input = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true, onchange: e => { uploadPhotos(e.target.files, assign); e.target.value = ""; } });
    return h("button", { type: "button", class: "upload", title: T("uploadHint"), onclick: () => input.click() },
      input, h("span", { "aria-hidden": "true" }, "+"), h("small", {}, T("addPhoto")));
  };

  function imageSlot(title, get, set) {
    // get(): { img, pos, zoom }; set(patch)
    const cur = get();
    const info = pictureInfo(cur.img);
    const [px, py] = (cur.pos || "50% 50%").split(" ").map(s => parseFloat(s));
    const z = cur.zoom != null ? cur.zoom : zoomOf(cur.img);
    const picker = h("div", { class: "picker" });
    const choose = k => change(() => set({ img: k, zoom: undefined }), { rebuild: true });
    const fillPicker = () => {   // built on first open: 80 thumbnails per slot add up
      picker.append(uploadButton(k => set({ img: k, zoom: undefined })));
      P.list().forEach(p => picker.append(h("button", { class: E.PHOTO + p.id === cur.img ? "on" : "", title: p.title,
        onclick: () => choose(E.PHOTO + p.id) }, h("img", { src: p.thumb, alt: p.title || T("untitledPhoto") }))));
      const byArtist = {};
      Object.entries(C.paintings).forEach(([k, v]) => { (byArtist[tx(v.artist)] = byArtist[tx(v.artist)] || []).push(k); });
      Object.values(byArtist).flat().forEach(k => {
        const v = C.paintings[k];
        picker.append(h("button", { class: k === cur.img ? "on" : "", title: `${tx(v.artist)} — ${tx(v.title)} (${tx(v.year)})`,
          onclick: () => choose(k) }, h("img", { src: thumb(k), alt: tx(v.title), loading: "lazy" })));
      });
    };
    const rng = (label, min, max, step, val, unit, apply, field) =>
      rangeField(label, min, max, step, val, v => v + unit, v => change(() => apply(v), { field }));
    return h("div", { class: "group" }, h("div", { class: "sub" }, title),
      h("div", { class: "imgslot" },
        h("div", { class: "cur" }, thumb(cur.img) ? h("img", { src: thumb(cur.img), alt: info.title }) : null),
        h("div", { class: "meta" }, h("b", {}, info.title), h("span", {}, info.sub),
          h("button", { class: "btn sm", style: "align-self:flex-start;margin-top:4px",
            onclick: e => {
              if (!picker.childElementCount) fillPicker();
              picker.classList.toggle("open");
              e.target.textContent = picker.classList.contains("open") ? T("close") : T("changePicture");
            } }, T("changePicture")))),
      picker,
      rng(T("focusX"), 0, 100, 1, px, "%", v => set({ pos: `${v}% ${py}%` }), title + "x"),
      rng(T("focusY"), 0, 100, 1, py, "%", v => set({ pos: `${px}% ${v}%` }), title + "y"),
      // fit the whole picture (zoom 0) or fill the slot and zoom in (1 and up)
      h("label", { class: "row", style: "flex:none" },
        h("input", { type: "checkbox", checked: z === 0 || null, style: "flex:none",
          onchange: e => change(() => set({ zoom: e.target.checked ? 0 : 1 }), { rebuild: true }) }),
        h("span", {}, T("fitWhole"))),
      rng(T("picZoom"), 1, 2.5, 0.01, z === 0 ? 1 : z, "×", v => set({ zoom: v }), title + "z"));
  }

  function buildPhotoLibrary(box) {
    const list = P.list();
    const lib = h("div", { class: "group" }, h("div", { class: "sub" }, T("yourPhotos")));
    if (!list.length) lib.append(h("p", { class: "note" }, T("noPhotos")));
    list.forEach(p => {
      const save = (k, v) => { P.update(p.id, { [k]: v }); photosOnPage = null; refreshHints(); schedule(); };
      lib.append(h("div", { class: "photo" },
        h("img", { src: p.thumb, alt: "" }),
        h("div", {},
          h("input", { type: "text", value: p.title, placeholder: T("photoTitle"), "aria-label": T("photoTitle"), oninput: e => save("title", e.target.value) }),
          h("input", { type: "text", value: p.by, placeholder: T("photoBy"), "aria-label": T("photoBy"), oninput: e => save("by", e.target.value) })),
        h("button", { class: "btn sm", title: T("deletePhoto"), onclick: async () => {
          if (!confirm(T("confirmDeletePhoto", p.title))) return;
          await P.remove(p.id); photosOnPage = null; buildImages(); refreshHints(); schedule();
        } }, T("delete"))));
    });
    lib.append(h("div", { class: "row" }, uploadButton(null), h("p", { class: "note" }, P.persistent() ? T("photosLocal") : T("photosNoDb"))));
    box.append(lib);
  }

  function buildImages() {
    const box = $("images"); box.textContent = "";
    const id = cfg.layout;
    $("acc-images").hidden = layoutOf(id).set === 1;
    if (layoutOf(id).set === 1) return;
    const P0 = cfg.picks[id];
    if (P0.imgs) {
      // each month's own painting (Book of Hours, Seasons)
      if (P0.byMonth || P0._byMonth) {
        const on = !!P0.byMonth;
        box.append(h("label", { class: "row", style: "flex:none" },
          h("input", { type: "checkbox", checked: on || null, style: "flex:none", onchange: e => change(c => {
            const p = c.picks[c.layout];
            if (e.target.checked) { p.byMonth = p._byMonth; delete p._byMonth; } else { p._byMonth = p.byMonth; delete p.byMonth; }
          }, { rebuild: true }) }),
          h("span", {}, T("byMonth"))));
      }
      const label = { triptych: "panel", bookmarks: "bookmark", stamps: "stamp" }[id] || "miniature";
      range0(PI().k).forEach(i => box.append(imageSlot(T("slotN", i + 1, label, monthNames()[i]),
        () => { const p = cfg.picks[id]; return { img: p.imgs[i], pos: (p.pos || [])[i], zoom: p.zoom ? p.zoom[i] : undefined }; },
        patch => {
          const p = cfg.picks[id];
          p.pos = p.pos || p.imgs.map(() => "50% 50%");
          if ("img" in patch) p.imgs[i] = patch.img;
          if ("pos" in patch) p.pos[i] = patch.pos;
          if ("zoom" in patch) { p.zoom = p.zoom || p.imgs.map(() => null); p.zoom[i] = patch.zoom ?? null; }
          if ("img" in patch && p.zoom) p.zoom[i] = null;
        })));
    } else {
      box.append(imageSlot(T("painting"), () => cfg.picks[id], patch => {
        const p = cfg.picks[id];
        Object.assign(p, patch);
        if (patch.zoom === undefined && "zoom" in patch) delete p.zoom;
      }));
    }
    buildPhotoLibrary(box);
  }

  // ------------------------------------------------------------ colours, fonts, rings
  function buildColors() {
    const box = $("colors"); box.textContent = "";
    // weekends or month starts drawn like any other day have no colour of their own: their field
    // says so (Day marks turns them back on) instead of showing a colour that prints nowhere
    const off = { "we-color": getVar("we-color") === "currentColor" && "weekends", "ms-color": getVar("ms-color") === "var(--mk-color)" && "monthStarts" };
    for (const k of COLORS) {
      const code = h("code", {}, off[k] ? T("colorOff") : resolveColor(k));
      box.append(h("label", { class: "color" + (off[k] ? " off" : ""), title: off[k] ? T("colorOffHint", T(off[k])) : null },
        h("input", { type: "color", value: resolveColor(k), disabled: !!off[k],
          oninput: e => { code.textContent = e.target.value; change(c => setVar(c, k, e.target.value), { field: "c:" + k }); } }),
        h("div", {}, h("b", {}, T("color_" + k)), code)));
    }
    const sel = $("paletteFrom"); sel.textContent = "";
    sel.append(h("option", { value: "" }, T("pickStyle")));
    C.presets.forEach(st => sel.append(h("option", { value: st.id }, tx(st.name))));
  }

  // a labelled slider with its value beside it; format shows the value, onInput applies it
  function rangeField(label, min, max, step, value, format, onInput) {
    const o = h("output", {}, format(value));
    return h("label", { class: "f" }, h("span", {}, label), h("div", { class: "rng" },
      h("input", { type: "range", min, max, step, value,
        oninput: e => { const v = +e.target.value; o.textContent = format(v); onInput(v); } }), o));
  }
  function rangeRow(label, k, min, max, step) {
    return rangeField(label, min, max, step, parseFloat(getVar(k)) || 1, v => Math.round(v * 100) + "%",
      v => change(c => setVar(c, k, String(v)), { field: "v:" + k }));
  }
  // draw: optional (value, text) => the option drawn with what it does (see richSelect)
  function selectRow(label, options, value, onchange, draw) {
    const s = h("select", { onchange: e => onchange(e.target.value) },
      options.map(([v, t]) => h("option", { value: v }, t)));
    s.value = value;
    const row = h("label", { class: "f" }, h("span", {}, label), s);
    richSelect(s, draw || asText);
    return row;
  }

  // ------------------------------------------------------------ menus that show what they do
  // The <select> stays in the page, unseen: it keeps the value and fires "change", so the rest of
  // the studio works with it as before. Beside it, a button and a list draw each option with what
  // choosing it does: a style's colours, a font in itself, a weight in its weight. The keys are a
  // select's: arrows, Home/End, Enter or Space, Esc, and letters to jump.
  let pkSeq = 0;
  const CHEV = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  // o.label: what the button shows instead of the current choice (a menu that fills a field);
  // o.anchor: the element the list lines up under (default: the button). A long list (more than
  // twelve options) has a search field on top: type to narrow it, arrows and Enter to choose.
  function richSelect(sel, draw, o) {
    o = o || {};
    const id = "pk" + (++pkSeq);
    const lab = sel.closest("label");
    const name = lab && lab.querySelector("span") ? lab.querySelector("span").textContent.trim() : sel.getAttribute("aria-label") || sel.dataset.name || "";
    sel.classList.add("pk-native"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    const btn = h("button", { type: "button", class: "pk-btn" + (o.label ? " pk-lib" : ""), role: "combobox", "aria-haspopup": "listbox", "aria-expanded": "false" });
    const list = h("div", { class: "pk-list", id: id + "-l", hidden: true });
    const box = h("div", { class: "pk-items", role: "listbox" });
    const search = h("input", { type: "search", class: "pk-q", placeholder: T("searchList"), "aria-label": T("searchList"), autocomplete: "off",
      spellcheck: "false", "aria-controls": id + "-b" });
    box.id = id + "-b";
    const empty = h("p", { class: "pk-none", hidden: true }, T("nothingFound"));
    list.append(search, box, empty);
    if (name) { btn.setAttribute("aria-label", name); box.setAttribute("aria-label", name); }
    const wrap = h("div", { class: "pk" }, btn, list);
    sel.replaceWith(wrap); wrap.prepend(sel);   // the unseen select stays inside the menu's box
    // a click anywhere in the label (its text, or an option of the list, which sits inside it) must
    // not reach the unseen select
    if (lab) lab.addEventListener("click", e => { if (e.target === search) return; e.preventDefault(); if (!wrap.contains(e.target)) btn.focus(); });
    const opts = () => Array.from(sel.options);
    const shown = x => { const n = draw(x.value, x.textContent); return n == null ? h("span", { class: "pk-t" }, x.textContent) : n; };
    const long = () => sel.options.length > 12;
    let active = -1, typed = "", typedAt = 0;
    function paint() {
      btn.textContent = "";
      const x = sel.options[sel.selectedIndex];
      btn.disabled = sel.disabled;
      btn.append(h("span", { class: "pk-cur" }, o.label ? o.label() : x ? shown(x) : ""));
      btn.insertAdjacentHTML("beforeend", CHEV);
    }
    function fill() {
      box.textContent = "";
      let i = 0;
      const item = x => { const k = i++;
        return h("div", { class: "pk-o", role: "option", id: `${id}-${k}`, "data-i": k, "aria-selected": String(x.selected),
          onmousedown: e => e.preventDefault(), onclick: () => choose(k) }, shown(x)); };
      for (const n of sel.children) {
        if (n.tagName === "OPTGROUP") {
          const g = h("div", { class: "pk-g", role: "presentation" }, n.label);
          box.append(g);
          for (const x of n.children) box.append(item(x));
        } else box.append(item(n));
      }
    }
    const visible = () => Array.from(box.querySelectorAll(".pk-o")).filter(el => !el.hidden);
    // narrow the list to the options whose text holds what was typed; groups with none left go too
    function filter() {
      const q = search.value.trim().toLocaleLowerCase(lang);
      let any = false, group = null, groupHas = false;
      const endGroup = () => { if (group) group.hidden = !groupHas; };
      for (const el of box.children) {
        if (el.classList.contains("pk-g")) { endGroup(); group = el; groupHas = false; continue; }
        const x = sel.options[+el.dataset.i];
        el.hidden = !!q && !(x.textContent.toLocaleLowerCase(lang).includes(q)) || (!!q && !x.value);
        if (!el.hidden) { any = true; groupHas = true; }
      }
      endGroup();
      empty.hidden = any;
      move(0);
    }
    function move(i) {
      const items = visible();
      items.forEach(el => el.classList.remove("on"));
      if (!items.length) { active = -1; return; }
      active = Math.max(0, Math.min(items.length - 1, i));
      const el = items[active];
      el.classList.add("on");
      (long() ? search : btn).setAttribute("aria-activedescendant", el.id);
      // keep it in view inside the list, without scrolling the panel
      if (el.offsetTop < box.scrollTop) box.scrollTop = el.offsetTop - 4;
      else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 4;
    }
    const outside = e => { if (!wrap.contains(e.target)) close(false); };
    // the list floats above everything, under the button (or above it when there is no room below);
    // scrolling the panel or resizing the window closes it
    const away = e => { if (e.type === "resize" || !list.contains(e.target)) close(false); };
    function place() {
      const r = (o.anchor || btn).getBoundingClientRect(), below = innerHeight - r.bottom - 12, above = r.top - 12;
      const up = below < 260 && above > below, max = Math.min(o.label ? 420 : 340, Math.max(160, up ? above : below));
      Object.assign(list.style, { left: r.left + "px", width: r.width + "px", maxHeight: max + "px",
        top: up ? "" : r.bottom + 4 + "px", bottom: up ? innerHeight - r.top + 4 + "px" : "" });
    }
    function open() {
      fill(); search.value = ""; search.hidden = !long(); empty.hidden = true;
      list.hidden = false; place();
      btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-controls", list.id);
      const items = visible(), cur = items.findIndex(el => +el.dataset.i === sel.selectedIndex);
      move(Math.max(0, cur));
      if (long()) search.focus({ preventScroll: true });
      document.addEventListener("pointerdown", outside, true);
      document.addEventListener("scroll", away, true); addEventListener("resize", away);
    }
    function close(focus) {
      if (list.hidden) { if (focus) btn.focus(); return; }
      list.hidden = true; btn.setAttribute("aria-expanded", "false");
      btn.removeAttribute("aria-activedescendant"); search.removeAttribute("aria-activedescendant");
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("scroll", away, true); removeEventListener("resize", away);
      if (focus) btn.focus();
    }
    function choose(i) {
      close(true);
      const x = opts()[i];
      if (!x || x.disabled || (sel.selectedIndex === i && !o.label)) return;
      sel.selectedIndex = i; paint();
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    function keys(e) {
      if (!list.hidden) e.stopPropagation();
      if (list.hidden) {
        if (e.target === btn && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); open(); }
        return;
      }
      const n = visible().length;
      const go = { ArrowDown: active + 1, ArrowUp: active - 1, PageDown: active + 8, PageUp: active - 8 }[e.key] ??
        (e.target === btn ? { Home: 0, End: n - 1 }[e.key] : undefined);
      if (go !== undefined) { e.preventDefault(); move(go); }
      else if (e.key === "Enter" || (e.key === " " && e.target === btn)) {
        e.preventDefault(); const el = visible()[active]; if (el) choose(+el.dataset.i);
      }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === "Tab") close(false);
      else if (e.target === btn && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
        typed = (Date.now() - typedAt < 700 ? typed : "") + e.key.toLocaleLowerCase(lang); typedAt = Date.now();
        const k = visible().findIndex(el => sel.options[+el.dataset.i].textContent.toLocaleLowerCase(lang).startsWith(typed));
        if (k >= 0) move(k);
      }
    }
    btn.addEventListener("click", () => { if (list.hidden) open(); else close(true); });
    btn.addEventListener("keydown", keys);
    search.addEventListener("keydown", keys);
    search.addEventListener("input", filter);
    // keep the button in step when the studio sets the value or rebuilds the options
    const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
    Object.defineProperty(sel, "value", { configurable: true, get() { return desc.get.call(this); }, set(v) { desc.set.call(this, v); paint(); } });
    new MutationObserver(paint).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled"] });
    paint();
    return sel;
  }

  // what the rich options draw with: font files load the first time a menu needs them
  const fontLinks = new Set();
  function useFont(family) {
    const f = C.fonts.find(x => x.family === family);
    if (!f) return "";
    if (!fontLinks.has(f.file)) { fontLinks.add(f.file); document.head.append(h("link", { rel: "stylesheet", href: `assets/fonts/${f.file}.css` })); }
    return `"${f.family}",${f.fallback}`;
  }
  const varOf = (vars, k) => { let v = (vars.find(x => x[0] === k) || [])[1]; for (let i = 0; i < 4 && /^var\(--/.test(v || ""); i++) v = (vars.find(x => x[0] === v.slice(6, -1)) || [])[1]; return v; };
  const dotsOf = vars => h("span", { class: "pk-dots" }, ...["paper", "ink", "accent", "accent-soft"].map(k => {
    const i = h("i", {}); i.style.background = varOf(vars, k) || (k === "paper" ? "#ffffff" : "transparent"); return i; }));
  // a ready-made style: its name in its title font, and its four colours
  const drawStyle = withFont => (v, t) => {
    if (!E.styleById(v)) return null;
    const vars = styleVars(v), n = h("span", { class: "pk-t" }, t);
    if (withFont) n.style.fontFamily = useFont(fontFamily(varOf(vars, "display")));
    return h("span", { class: "pk-row" }, n, dotsOf(vars));
  };
  // a style's name in its title font only, for taking fonts from it
  const drawStyleFont = (v, t) => {
    if (!E.styleById(v)) return null;
    const n = h("span", { class: "pk-t" }, t);
    n.style.fontFamily = useFont(fontFamily(varOf(styleVars(v), "display")));
    return n;
  };
  const drawFont = (v, t) => { if (!v) return null; const n = h("span", { class: "pk-t" }, t); n.style.fontFamily = useFont(v); return n; };
  const drawIn = (role, prop) => (v, t) => {
    const n = h("span", { class: "pk-t" }, t);
    n.style.fontFamily = useFont(fontFamily(getVar(role))) || "";
    n.style[prop] = v;
    return n;
  };
  const asText = () => null;
  // a quote as it prints: in the page's quote font and style, with its author under it
  const drawQuote = (v, t) => {
    const q = allQuotes()[v];
    if (!q) return h("span", { class: "pk-t pk-ph" }, t);
    const s = qText(q).replace(/\*/g, ""), n = h("span", { class: "pk-qt" }, s.length > 150 ? s.slice(0, 148).trim() + "…" : s);
    n.style.fontFamily = useFont(fontFamily(getVar("serif"))) || "";
    n.style.fontStyle = getVar("q-style") || "italic";
    return h("span", { class: "pk-quote" }, n, h("span", { class: "pk-qa" }, (/^\d+$/.test(v) ? v + ". " : "") + cite(q)));
  };
  // Every menu in the studio is one of these: a select that is not one yet becomes one as soon as
  // it is in the page, drawn by its _draw (or as plain text)
  function richAll(root) {
    root.querySelectorAll("select:not(.pk-native)").forEach(s => richSelect(s, s._draw || asText));
  }
  const drawShape = (v, t) => { const i = h("i", { class: "pk-shape" }); i.style.borderRadius = v; return h("span", { class: "pk-row" }, i, h("span", { class: "pk-t" }, t)); };
  const drawLine = (v, t) => { const i = h("i", { class: "pk-line" }); i.style.borderTopStyle = v; return h("span", { class: "pk-row" }, i, h("span", { class: "pk-t" }, t)); };

  // ------------------------------------------------------------ ready-made titles, kickers, labels
  // A menu under a text field, grouped like the gallery (src/data/headings.js). Each option is drawn
  // as it would print: a title in the page's title font with its *emphasis*. Choosing one fills the
  // field in both languages; the menu shows which one the field holds now, if any.
  const HD = C.headings;
  const sameText = (a, b) => !!(a && b && typeof a === "object" && typeof b === "object") &&
    Object.keys(C.i18n).every(l => a[l] === b[l]);
  const unstar = s => String(s).replace(/\*/g, "");
  function drawHeading(kind) {
    return (v, t) => {
      const e = HD[kind][v];
      if (!e) return h("span", { class: "pk-t pk-ph" }, t);
      const n = h("span", { class: "pk-t" + (kind === "title" ? " pk-title" : "") });
      ptx(e.text).split("*").forEach((part, i) => n.append(i % 2 ? h("em", {}, part) : part));
      if (kind === "title") n.style.fontFamily = useFont(fontFamily(getVar("display"))) || "";
      return n;
    };
  }
  const LIB_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 3.5h3v9h-3zM6.5 3.5h3v9h-3zM10.6 3.9l2.8-.8 2.1 8.7-2.8.8z"/></svg>';
  // box: where the menu goes (inside the field, at its right end); anchor: the field
  function textLib(kind, current, onPick, first, box, anchor) {
    const groups = Object.keys(HD.groups).filter(g => Object.values(HD[kind]).some(e => e.group === g));
    if (first) groups.sort((a, b) => (b === first) - (a === first));
    const sel = h("select", { "data-name": T("lib_" + kind) },
      groups.map(g => h("optgroup", { label: tx(HD.groups[g]) },
        Object.entries(HD[kind]).filter(([, e]) => e.group === g).map(([id, e]) => h("option", { value: id }, unstar(ptx(e.text)))))));
    const hit = Object.entries(HD[kind]).find(([, e]) => sameText(e.text, current));
    sel.selectedIndex = -1;
    if (hit) sel.value = hit[0];
    sel.addEventListener("change", () => { const e = HD[kind][sel.value]; if (e) onPick(JSON.parse(JSON.stringify(e.text))); });
    box.replaceChildren(sel);
    richSelect(sel, drawHeading(kind), { anchor, label: () => {
      const s = h("span", { class: "pk-libl", html: LIB_ICON }); s.append(T("libBtn")); return s; } });
    box.querySelector(".pk-btn").title = T("lib_" + kind);
    return box;
  }
  // a text field with the ready-made menu inside it: write your own, or pick one
  function libField(field, kind, current, onPick, first) {
    const box = h("div", { class: "tf-lib" });
    textLib(kind, current, onPick, first, box, field.querySelector("input"));
    return h("div", { class: "tf" }, field, box);
  }

  function buildFonts() {
    const box = $("fonts"); box.textContent = "";
    box.append(selectRow(T("fontsFrom"), [["", T("pickStyle")]].concat(C.presets.map(st => [st.id, tx(st.name)])), "", id => {
      if (!id) return;
      takeFonts(styleVars(id));
      toast(T("fontsTaken", tx(E.styleById(id).name)));
    }, drawStyleFont));
    const fams = C.fonts.map(f => [f.family, f.family]);
    for (const k of FONT_ROLES) {
      const cur = fontFamily(cfg.vars.find(x => x[0] === k)?.[1]);
      const opts = k === "display-alt" ? [["", T("sameAsTitle")]].concat(fams) : fams;
      box.append(selectRow(T("font_" + k), opts, cur, fam => change(c => {
        const f = C.fonts.find(x => x.family === fam);
        if (f) setVar(c, k, `"${f.family}",${f.fallback}`);
        else if (k === "display-alt") setVar(c, k, null);
        recomputeFontCss(c);
      }), drawFont));
    }
  }
  function buildSizes() {
    const box = $("sizes"); box.textContent = "";
    // three groups, each naming the same parts in the same order: size, slant, weight
    box.append(h("div", { class: "sub" }, T("subSize")));
    for (const [label, k] of [["quoteSize", "q-scale"], ["titleSize", "h1-scale"], ["monthSize", "mname-scale"], ["numberSize", "num-scale"]])
      box.append(rangeRow(T(label), k, ...CTL.ranges[k]));
    const styles = [["italic", T("italic")], ["normal", T("upright")]];
    box.append(h("div", { class: "sub" }, T("subSlant")));
    box.append(h("div", { class: "row" },
      selectRow(T("titleEmphasis"), styles, getVar("h1-em-style"), v => change(c => setVar(c, "h1-em-style", v)), drawIn("display", "fontStyle")),
      selectRow(T("quotesStyle"), styles, getVar("q-style"), v => change(c => setVar(c, "q-style", v)), drawIn("serif", "fontStyle"))));
    box.append(h("div", { class: "sub" }, T("subWeight")));
    const weight = (label, k, role) => selectRow(T(label), withCurrent(WEIGHTS.map(w => [w, T("w" + w)]), getVar(k)),
      String(getVar(k)), v => change(c => setVar(c, k, v)), drawIn(role, "fontWeight"));
    box.append(h("div", { class: "row" }, weight("titleWeight", "h1-weight", "display"), weight("emWeight", "h1-em-weight", "display")));
    box.append(h("div", { class: "row" }, weight("monthWeight", "mname-weight", "display"), weight("numberWeight", "num-weight", "num")));
    box.append(h("div", { class: "row" }, weight("quoteWeight", "q-weight", "serif"), weight("quoteBoldWeight", "qb-weight", "serif")));
  }

  function buildRings() {
    const box = $("rings"); box.textContent = "";
    const r = getVar("mk-radius");
    const shape = SHAPES.find(s => s[0] === r) ? r : "50%";
    box.append(selectRow(T("ringShape"), withCurrent(SHAPES.map(s => [s[0], T("shape_" + s[1])]), r), SHAPES.find(s => s[0] === r) ? r : r || "50%", v => change(c => {
      setVar(c, "mk-radius", v); const s = SHAPES.find(s => s[0] === v); if (s) setVar(c, "sq-radius", s[2]);
    }, { rebuild: true }), drawShape));
    const sq = getVar("sq-radius") || "1.2mm";
    box.append(selectRow(T("boxCorners"), withCurrent(CORNERS.map(s => [s[0], T("corner_" + s[1])]), sq), sq,
      v => change(c => setVar(c, "sq-radius", v)), drawShape));
    box.append(selectRow(T("ringLine"), [["solid", T("solid")], ["double", T("double")], ["dashed", T("dashed")], ["dotted", T("dotted")]],
      getVar("mk-style"), v => change(c => setVar(c, "mk-style", v)), drawLine));
    box.append(rangeField(T("lineWidth"), ...CTL.ranges["mk-bw"], parseFloat(getVar("mk-bw")) || 0.35, v => v.toFixed(2) + " mm",
      v => change(c => setVar(c, "mk-bw", v + "mm"), { field: "mk-bw" })));
    // weekends: coloured numbers on a shaded ground, coloured numbers only, or like any other day
    const weMode = getVar("we-color") === "currentColor" ? "none" : getVar("we-bg") === "var(--paper)" ? "colour" : "both";
    box.append(selectRow(T("weekends"), [["both", T("we_both")], ["colour", T("we_colour")], ["none", T("we_none")]], weMode, v => change(c => {
      setVar(c, "we-color", v === "none" ? "currentColor" : getVar("we-color") === "currentColor" ? null : getVar("we-color"));
      setVar(c, "we-bg", v === "both" ? null : "var(--paper)");
    }, { rebuild: true })));
    // the first day of each month: in its own colour (Colours → Month start), or like any other day
    const msMode = getVar("ms-color") === "var(--mk-color)" ? "none" : "on";
    box.append(selectRow(T("monthStarts"), [["on", T("ms_on")], ["none", T("ms_none")]], msMode, v => change(c => {
      setVar(c, "ms-color", v === "none" ? "var(--mk-color)" : null);
    }, { rebuild: true })));
    const code = h("code", {}, resolveColor("mk-color"));
    box.append(h("label", { class: "color" },
      h("input", { type: "color", value: resolveColor("mk-color"),
        oninput: e => { code.textContent = e.target.value; change(c => setVar(c, "mk-color", e.target.value), { field: "c:mk-color" }); } }),
      h("div", {}, h("b", {}, T("ringColour")), code)));
  }

  // ------------------------------------------------------------ layout cards
  const ICONS = {
    monthly: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M5 7h7M5 12h5v6H5zM5 20h5v6H5zM13 12h8M13 15h8M13 22h8M13 25h8"/>',
    milestones: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M5 8h11M5 12h11M5 16h11M5 20h11M5 24h11M19 8v18"/><circle cx="19" cy="10" r="1"/><circle cx="19" cy="17" r="1"/><circle cx="19" cy="24" r="1"/>',
    snake: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M6 8h14a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h14a3 3 0 0 1 0 6H8"/>',
    manifesto: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M6 7h14M8 10h10M5 14h16v6H5zM5 23h7M14 23h7M5 27h7M14 27h7"/>',
    notebook: '<rect x="2" y="2" width="30" height="22" rx="1.5"/><path d="M5 6h10M12 9v12M22 9v12M5 10h5M14 10h6M24 10h6"/>',
    cover: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><rect x="2" y="2" width="22" height="15" rx="1.5" fill="currentColor" opacity=".25"/><path d="M5 20h16M5 23h16M5 26h16"/>',
    mosaic: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><rect x="3" y="8" width="20" height="18" fill="currentColor" opacity=".25"/><path d="M8 8v18M13 8v18M18 8v18M3 14h20M3 20h20"/>',
    rings: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><circle cx="13" cy="15" r="8"/><circle cx="13" cy="15" r="4.5" fill="currentColor" opacity=".25"/><path d="M5 28h16"/>',
    "museum-wall": '<rect x="2" y="2" width="22" height="30" rx="1.5"/><rect x="6" y="6" width="14" height="10" fill="currentColor" opacity=".25"/><rect x="5" y="23" width="4" height="5"/><rect x="11" y="23" width="4" height="5"/><rect x="17" y="23" width="4" height="5"/>',
    triptych: '<rect x="2" y="2" width="30" height="22" rx="1.5"/><path d="M5 20V11a3 3 0 0 1 6 0v9M14 20V11a3 3 0 0 1 6 0v9M23 20V11a3 3 0 0 1 6 0v9"/>',
    "book-of-hours": '<rect x="2" y="2" width="22" height="30" rx="1.5"/><rect x="4.5" y="4.5" width="5" height="5" fill="currentColor" opacity=".35"/><path d="M11 6h10M5 13v6a2 2 0 0 0 4 0v-6a2 2 0 0 0-4 0zM5 23v5a2 2 0 0 0 4 0v-5a2 2 0 0 0-4 0zM12 14h9M12 17h9M12 24h9M12 27h9"/>',
    "film-strip": '<rect x="2" y="2" width="22" height="30" rx="1.5"/><rect x="4" y="5" width="18" height="6" fill="currentColor" opacity=".25"/><rect x="4.5" y="13" width="5" height="17"/><rect x="10.5" y="13" width="5" height="17"/><rect x="16.5" y="13" width="5" height="17"/>',
    spiral: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M13 16m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0M13 16m-5 0a5 5 0 1 1 10 0"/><circle cx="13" cy="16" r="2.4" fill="currentColor" opacity=".35"/>',
    honeycomb: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><rect x="4.5" y="5" width="17" height="9" fill="currentColor" opacity=".25"/><path d="M7 18l2-1.2 2 1.2v2.4l-2 1.2-2-1.2zM11 18l2-1.2 2 1.2v2.4l-2 1.2-2-1.2zM15 18l2-1.2 2 1.2v2.4l-2 1.2-2-1.2zM9 22.6l2-1.2 2 1.2V25l-2 1.2-2-1.2zM13 22.6l2-1.2 2 1.2V25l-2 1.2-2-1.2z"/>',
    weeks: '<rect x="2" y="2" width="30" height="22" rx="1.5"/><rect x="2" y="2" width="30" height="7" rx="1.5" fill="currentColor" opacity=".25"/><path d="M6 12v9M10 12v9M14 12v9M18 12v9M22 12v9M26 12v9M30 12v9"/>',
    staircase: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M4 30V24h4v-4h4v-4h4v-4h4v-4h2v22z" fill="currentColor" opacity=".25"/><path d="M4 24h4v-4h4v-4h4v-4h4v-4h2"/>',
    journey: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M13 5c8 2 8 6 0 8s-8 6 0 8 8 6 0 8"/><path d="M4 9h5M17 17h5M4 25h5"/>',
    journal: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><ellipse cx="19" cy="8" rx="3" ry="4" fill="currentColor" opacity=".25"/><path d="M5 6h9M5 9h8M5 14h16M5 17h16M5 20h16M5 23h16M5 26h16M12 14v14"/>',
    ruler: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><rect x="2" y="2" width="22" height="15" rx="1.5" fill="currentColor" opacity=".25"/><path d="M4 21h18M4 21v2M7 21v1.4M10 21v1.4M13 21v2M16 21v1.4M19 21v1.4M22 21v2M4 27h18M4 27v2M8 27v1.4M13 27v2M18 27v1.4"/>',
    bookmarks: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M4.5 6a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v24h-5zM11 6a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v24h-5zM17.5 6a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v24h-5z"/><circle cx="7" cy="6" r=".6" fill="currentColor"/><circle cx="13.5" cy="6" r=".6" fill="currentColor"/><circle cx="20" cy="6" r=".6" fill="currentColor"/>',
    year: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M5 7h10"/><path d="M5 12h4v4H5zM11 12h4v4h-4zM17 12h4v4h-4zM5 18h4v4H5zM11 18h4v4h-4zM17 18h4v4h-4zM5 24h4v4H5zM11 24h4v4h-4zM17 24h4v4h-4z" opacity=".55"/>',
    framed: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><rect x="2" y="2" width="22" height="14" rx="1.5" fill="currentColor" opacity=".25"/><path d="M5 20h4M11 20h4M17 20h4"/><path d="M5 23h4v5H5zM11 23h4v5h-4zM17 23h4v5h-4z" opacity=".55"/>',
    newspaper: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M4 5h18M4 8.5h18" /><path d="M6 11h14" stroke-width="1.6"/><rect x="4" y="14" width="11" height="8" fill="currentColor" opacity=".25"/><path d="M4 25h11M4 28h11M17 14v15M19 15h3M19 18h3M19 21h3M19 24h3M19 27h3"/>',
    scroll: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M7 4h12M7 30h12"/><rect x="8.5" y="5" width="9" height="24"/><rect x="10" y="7" width="6" height="10" fill="currentColor" opacity=".25"/><path d="M10.5 20v7M13 20v7M15.5 20v7M5 6v12"/>',
    heatmap: '<rect x="2" y="2" width="30" height="22" rx="1.5"/><path d="M5 6h10"/><path d="M6 10h2v2H6zM9 10h2v2H9zM12 10h2v2h-2zM15 10h2v2h-2zM18 10h2v2h-2zM21 10h2v2h-2zM24 10h2v2h-2zM6 13h2v2H6zM9 13h2v2H9zM12 13h2v2h-2zM15 13h2v2h-2zM18 13h2v2h-2zM21 13h2v2h-2zM24 13h2v2h-2zM6 16h2v2H6zM9 16h2v2H9zM12 16h2v2h-2zM15 16h2v2h-2zM18 16h2v2h-2z" fill="currentColor" opacity=".45"/>',
    wheel: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M5 6h10"/><circle cx="13" cy="19" r="9"/><circle cx="13" cy="19" r="3.4" fill="currentColor" opacity=".25"/><path d="M13 10v5.6M13 22.4V28M4 19h5.6M16.4 19H22"/>',
    illumination: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><rect x="6" y="4" width="14" height="4" rx="2"/><rect x="4" y="10" width="18" height="18"/><rect x="7" y="13" width="12" height="12" fill="currentColor" opacity=".25"/>',
    "week-cards": '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M13 5v26M4 12h18M4 19h18M4 26h18" stroke-dasharray="1.5 1.2"/><path d="M5 8h6M15 8h6M5 15h6M15 15h6M5 22h6M15 22h6"/>',
    strike: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M5 7h16M5 10h12" stroke-width="1.8"/><path d="M5 18h3M10 18h3M15 18h3M5 23h3M10 23h3M15 23h3M5 28h3M10 28h3"/><path d="M4 19.5l5-3M9 19.5l5-3"/>',
    tree: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><path d="M13 30V8M13 25c-3 0-6-2-8-5M13 19c3 0 6-2 8-5M13 13c-3 0-5-2-6-4"/><circle cx="7" cy="20" r="1.2" fill="currentColor"/><circle cx="19" cy="14" r="1.2" fill="currentColor"/><circle cx="8" cy="10" r="1.2" fill="currentColor"/>',
    stamps: '<rect x="2" y="2" width="22" height="30" rx="1.5"/><rect x="4" y="5" width="7" height="9" fill="currentColor" opacity=".25" stroke-dasharray="1 .8"/><rect x="4" y="18" width="7" height="9" fill="currentColor" opacity=".25" stroke-dasharray="1 .8"/><path d="M13 6h3v3h-3zM18 6h3v3h-3zM13 11h3v3h-3zM18 11h3v3h-3zM13 19h3v3h-3zM18 19h3v3h-3zM13 24h3v3h-3zM18 24h3v3h-3z"/>',
    habits: '<rect x="2" y="2" width="30" height="22" rx="1.5"/><path d="M5 6h10M5 10h24M5 14h24M5 18h24M5 22h24M11 9v14"/><circle cx="14" cy="12" r=".9" fill="currentColor"/><circle cx="17" cy="12" r=".9" fill="currentColor"/><circle cx="20" cy="16" r=".9" fill="currentColor"/><circle cx="23" cy="20" r=".9" fill="currentColor"/>',
  };
  const whyNot = sup => T(sup.reason.type === "months" ? "whyMonths" : "whyDays", sup.reason.max, sup.reason.value) +
    (sup.reason.type === "days" && sup.reason.value > E.HALF_YEAR ? " " + T("yearHint") : "");

  function buildCards() {
    const lsets = $("layoutSets"); lsets.textContent = "";
    for (const [g, name] of Object.entries(C.layoutGroups)) {
      const lbox = h("div", { class: "lcards" });
      lsets.append(h("div", { class: "sub" }, tx(name)), lbox);
      C.layouts.filter(l => l.group === g).forEach(l => {
        const icon = h("span", { html: `<svg viewBox="0 0 ${l.landscape ? "34 26" : "26 34"}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[l.id]}</svg>` });
        const sup = E.supports(cfg, l.id);
        const badges = h("span", { class: "badges" }, h("i", {}, l.set === 1 ? T("noPictures") : T("withPictures")), h("i", {}, l.landscape ? T("wide") : T("tall")));
        lbox.append(h("button", { class: "card" + (l.landscape ? " wide" : "") + (cfg.layout === l.id ? " on" : "") + (sup.ok ? "" : " off"),
          title: sup.ok ? tx(l.desc) : whyNot(sup), "aria-disabled": sup.ok ? null : "true", "aria-pressed": String(cfg.layout === l.id),
          onclick: () => { if (sup.ok) change(c => { c.layout = l.id; }, { rebuild: true }); else toast(whyNot(sup), 4500); } },
          icon.firstChild, h("div", {}, h("b", {}, tx(l.name)), badges)));
      });
    }
  }

  // A ready-made style sets the whole page (src/data/presets.js); the dates, the page language and
  // the person's own quotes and photos stay.
  const FILTERS = E.STYLE_FILTERS;
  let styleFilter = FILTERS[store.get(KEY.filter)] ? store.get(KEY.filter) : "all";
  const styleThumb = st => `assets/presets/${E.hasLang(cfg.lang) ? cfg.lang : "en"}/${st.id}.jpg`;
  const STYLE_ORDER = E.styleOrder();
  const kindOf = (l, themeId) => (E.pictured(themeId, l.id) ? T("withPictures") : T("noPictures")) + " · " + (l.landscape ? T("wide") : T("tall"));

  // The Styles view: every style, large, over the preview. A click applies one and shows the page.
  function buildStyleCards() {
    const fbox = $("styleFilter"); fbox.textContent = "";
    for (const f of Object.keys(FILTERS)) {
      fbox.append(h("button", { type: "button", class: f === styleFilter ? "on" : "", "aria-pressed": String(f === styleFilter),
        onclick: () => { styleFilter = f; store.set(KEY.filter, f); buildStyleCards(); } },
        T("filter" + f[0].toUpperCase() + f.slice(1)), " ", h("small", {}, String(C.presets.filter(FILTERS[f]).length))));
    }
    const box = $("styleCards"); box.textContent = "";
    for (const st of STYLE_ORDER.filter(FILTERS[styleFilter])) {
      const l = layoutOf(st.layout), sup = E.supports(cfg, st.layout), on = cfg.style === st.id;
      box.append(h("button", { type: "button", class: "scard" + (l.landscape ? " wide" : "") + (on ? " on" : "") + (sup.ok ? "" : " off"),
        "aria-pressed": String(on), "aria-disabled": sup.ok ? null : "true", "data-id": st.id,
        onclick: () => { if (!sup.ok) { toast(whyNot(sup), 4500); return; } if (!on) applyStyle(st.id); showView("preview", true); $("view-preview").focus(); } },
        h("span", { class: "shot" }, h("img", { src: styleThumb(st), alt: "", loading: "lazy", decoding: "async" }),
          on ? h("span", { class: "flag" }, T("selected")) : ""),
        h("span", { class: "txt" }, h("b", {}, tx(st.name)), h("small", {}, `${tx(l.name)} · ${kindOf(l, st.theme)}`),
          h("span", { class: "desc" }, sup.ok ? tx(st.desc) : whyNot(sup)))));
    }
    const n = String(C.presets.length);
    $("nStylesBar").textContent = n; $("nStylesSide").textContent = n;
  }

  // Simple: the style in use, with arrows to step through the others while watching the page
  function buildCurStyle() {
    const st = cfg.style && E.styleById(cfg.style), box = $("curStyle");
    box.textContent = "";
    const step = d => () => {
      const list = STYLE_ORDER.filter(s => E.supports(cfg, s.layout).ok);
      let i = list.findIndex(s => s.id === cfg.style);
      if (i < 0) i = d > 0 ? -1 : 0;
      applyStyle(list[(i + d + list.length) % list.length].id);
    };
    const arrow = (d, key, path) => h("button", { type: "button", class: "btn icon", title: T(key), "aria-label": T(key), onclick: step(d) },
      svgIcon(path));
    const l = layoutOf(cfg.layout);
    box.append(
      h("button", { type: "button", class: "pic" + (l.landscape ? " wide" : ""), title: T("browseStyles"), "aria-label": T("browseStyles"), onclick: () => showView("styles", true) },
        st ? h("img", { src: styleThumb(st), alt: "" }) : svgIcon('<path d="M5.5 2.5h6l3 3v12h-9z"/><path d="M11.5 2.5v3h3"/>')),
      h("div", { class: "txt" }, h("b", {}, st ? tx(st.name) : T("ownDesign")), h("small", {}, `${tx(l.name)} · ${kindOf(l, cfg.theme)}`)),
      h("div", { class: "arrows" }, arrow(-1, "prevStyle", '<path d="M12 4l-6 6 6 6"/>'), arrow(1, "nextStyle", '<path d="M8 4l6 6-6 6"/>')));
  }
  function svgIcon(d) {
    const t = document.createElement("template");
    t.innerHTML = `<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    return t.content.firstChild;
  }

  // Narrow screens show one pane at a time (src/studio.css): the controls, or the page with its
  // Styles view. On a wide screen both are always there and the pane changes nothing.
  let pane = "controls";
  function setPane(p) {
    pane = p === "page" ? "page" : "controls";
    document.querySelector(".app").dataset.pane = pane;
    syncNav();
    if (pane === "page") requestAnimationFrame(fit);
  }
  function syncNav() {
    const at = pane === "controls" ? "controls" : view;
    document.querySelectorAll("#mnav button").forEach(b => b.setAttribute("aria-current", String(b.dataset.go === at)));
  }

  // Preview | Styles
  let view = "preview";
  function showView(v, toPage) {
    view = v === "styles" ? "styles" : "preview";
    if (toPage) setPane("page"); else syncNav();
    const open = view === "styles";
    $("stylesView").hidden = !open;
    for (const k of ["preview", "styles"]) {
      const tab = $("view-" + k), on = k === view;
      tab.setAttribute("aria-selected", String(on)); tab.tabIndex = on ? 0 : -1;
    }
    if (open) {
      // from the top, where the words and the filters are; the style in use is flagged
      $("stylesView").scrollTop = 0;
      const cur = $("styleCards").querySelector(".scard.on");
      (cur || $("styleCards").querySelector(".scard:not(.off)") || $("closeStyles")).focus({ preventScroll: true });
    }
  }
  function wireViews() {
    const ids = ["preview", "styles"];
    ids.forEach((k, i) => {
      $("view-" + k).addEventListener("click", () => showView(k));
      $("view-" + k).addEventListener("keydown", e => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { const n = ids[(i + d + ids.length) % ids.length]; showView(n); $("view-" + n).focus(); }
      });
    });
    $("browseStyles").addEventListener("click", () => showView("styles", true));
    document.querySelectorAll("#mnav button").forEach(b => b.addEventListener("click", () => {
      if (b.dataset.go === "controls") setPane("controls"); else showView(b.dataset.go, true);
    }));
    $("closeStyles").addEventListener("click", () => { showView("preview"); $("view-preview").focus(); });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && view === "styles" && !document.querySelector(".pop:not([hidden])")) { showView("preview"); $("view-preview").focus(); }
    });
    showView("preview");
    setPane("controls");
  }
  function applyStyle(id) {
    const st = E.styleById(id);
    const sup = E.supports(cfg, st.layout);
    if (!sup.ok) { toast(whyNot(sup), 4500); return; }
    // a title or kicker the person wrote stays; the ones that came with the last style are replaced
    const was = cfg.style && E.styleById(cfg.style) ? E.styleConfig(E.styleById(cfg.style), cfg.lang) : E.presetConfig(cfg.theme, cfg.layout, cfg.lang);
    const keep = ["title", "kicker"].filter(k => JSON.stringify(cfg[k]) !== JSON.stringify(was[k]));
    change(c => {
      const n = E.styleConfig(st, c.lang);
      for (const k of keep) n[k] = c[k];
      for (const k of Object.keys(n)) if (!["period", "lang", "custom"].includes(k)) c[k] = n[k];
      for (const k of Object.keys(c)) if (!(k in n) && !["period", "lang", "custom"].includes(k)) delete c[k];
      E.normalize(c);
    }, { rebuild: true });
    toast(T("styleApplied", tx(st.name)), 5000, { label: T("undoShort"), run: () => stepHistory(undo, redo) });
  }
  // the colours and fonts of a ready-made style, for "take from a style" and Random
  const styleVarCache = {};
  const styleVars = id => styleVarCache[id] || (styleVarCache[id] = E.styleConfig(E.styleById(id), "en").vars);
  const fromVars = (vars, k) => { const v = vars.find(x => x[0] === k); return v ? v[1] : undefined; };
  function takePalette(c, vars) { PALETTE_KEYS.forEach(k => setVar(c, k, fromVars(vars, k) ?? null)); }
  function takeFonts(vars) {
    change(c => { FONT_ROLES.forEach(k => setVar(c, k, fromVars(vars, k) ?? (k === "display-alt" ? null : getVar(k)))); recomputeFontCss(c); }, { rebuild: true });
  }

  // ------------------------------------------------------------ title, dates, ornaments
  function buildText() {
    $("title").value = $("sTitle").value = ptx(cfg.title); $("kicker").value = ptx(cfg.kicker);
    // the panel is built again after a choice; the menu that made it keeps the focus
    const pick = (key, box) => text => { change(c => { c[key] = text; }, { rebuild: true }); $(box).querySelector(".pk-btn").focus(); };
    for (const [box, kind, input] of [["titleLib", "title", "title"], ["sTitleLib", "title", "sTitle"], ["kickerLib", "kicker", "kicker"]])
      textLib(kind, cfg[kind], pick(kind, box), null, $(box), $(input));
    showKicker(hasKicker);
    $("pageLang").value = cfg.lang;
    buildPeriod();
    $("numerals").value = cfg.numerals || "roman";
    $("extraOn").checked = cfg.extraOn !== false;
    $("extra").value = cfg.extra || ""; $("css").value = cfg.css || "";
  }
  function fillMonths() {
    $("smonth").textContent = "";
    C.i18n[lang].page.months.forEach((n, i) => $("smonth").append(h("option", { value: i + 1 }, n)));
  }
  function wireStatic() {
    fillMonths();
    for (const [id, other] of [["title", "sTitle"], ["sTitle", "title"]])
      $(id).addEventListener("input", e => { $(other).value = e.target.value; change(c => setText(c, "title", e.target.value), { field: "title" }); });
    $("kicker").addEventListener("input", e => change(c => setText(c, "kicker", e.target.value), { field: "kicker" }));
    $("pageLang").addEventListener("change", e => change(c => { c.lang = e.target.value; }, { rebuild: true }));
    wirePeriod();
    $("numerals").addEventListener("change", e => change(c => { c.numerals = e.target.value; }));
    $("extraOn").addEventListener("change", e => change(c => { c.extraOn = e.target.checked; }));
    $("extra").addEventListener("input", e => change(c => { c.extra = e.target.value; }, { field: "extra" }));
    $("css").addEventListener("input", e => change(c => { c.css = e.target.value; }, { field: "css" }));
    richSelect($("paletteFrom"), drawStyle(false));
    $("paletteFrom").addEventListener("change", e => {
      const id = e.target.value;
      if (!E.styleById(id)) return;
      change(c => takePalette(c, styleVars(id)), { rebuild: true });
      toast(T("paletteTaken", tx(E.styleById(id).name)));
    });
    $("cq-add").addEventListener("click", addCustomQuote);
    $("undo").addEventListener("click", () => stepHistory(undo, redo));
    $("redo").addEventListener("click", () => stepHistory(redo, undo));
    document.querySelectorAll("#langSwitch button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
    document.addEventListener("keydown", e => {
      if (!(e.ctrlKey || e.metaKey)) return;
      // Ctrl+P prints the tracker, never the studio, even from a text field
      if (e.key.toLowerCase() === "p") { e.preventDefault(); printNow(); return; }
      if (writing()) return;
      if (e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); stepHistory(undo, redo); }
      else if (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey)) { e.preventDefault(); stepHistory(redo, undo); }
    });
    $("printBtn").addEventListener("click", printNow);
    $("saveHtml").addEventListener("click", saveHtml);
    $("savePng").addEventListener("click", savePng);
    $("saveBtn").addEventListener("click", saveNamed);
    $("saveName").addEventListener("keydown", e => { if (e.key === "Enter") saveNamed(); });
    $("exportBtn").addEventListener("click", exportJson);
    $("importBtn").addEventListener("click", () => $("importFile").click());
    $("importFile").addEventListener("change", importJson);
    // drop photos anywhere on the studio
    document.addEventListener("dragover", e => { if (e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files")) e.preventDefault(); });
    document.addEventListener("drop", e => {
      if (!e.dataTransfer || !e.dataTransfer.files.length) return;
      e.preventDefault();
      uploadPhotos(e.dataTransfer.files, null);
    });
  }

  // ------------------------------------------------------------ dates and length
  const iso = d => d.toISOString().slice(0, 10);
  const parseIso = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
  const DAY_CHIPS = [21, 30, 40, 60, 66, 90, 100, 120, 150, 180];
  function setPeriod(patch) {
    change(c => { c.period = Object.assign({}, E.periodInfo(c).p, patch); E.normalize(c); }, { rebuild: true });
  }
  function buildPeriod() {
    const info = PI(), p = info.p;
    document.querySelectorAll(".seg button").forEach(b => { const on = b.dataset.mode === p.mode; b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; });
    $("pm-months").hidden = p.mode !== "months"; $("pm-days").hidden = p.mode !== "days";
    $("smonth").value = p.m; $("syear").value = p.y;
    const sc = $("scount"); sc.textContent = "";
    for (let i = 1; i <= E.MAX_MONTHS; i++) sc.append(h("option", { value: i }, T("nMonths", i)));
    sc.value = Math.min(E.MAX_MONTHS, Math.max(1, p.count || 3));
    $("sdate").value = iso(info.start); $("sdays").value = info.N; $("edate").value = iso(info.end);
    const chips = $("dchips"); chips.textContent = "";
    DAY_CHIPS.forEach(n => chips.append(h("button", { type: "button", class: n === info.N ? "on" : "", "aria-pressed": String(n === info.N), onclick: () => setPeriod({ mode: "days", days: n }) }, T("nDays", n))));
    buildSchedule(info.on);
  }

  // ------------------------------------------------------------ how often: which days count
  const ON_TYPES = ["daily", "weekdays", "weekly", "monthdays", "every"];
  const ON_DEFAULT = { daily: {}, weekdays: { days: [0, 2, 4] }, weekly: { times: 3 }, monthdays: { days: [1, 15] }, every: { n: 2 } };
  const sameDays = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const setOn = on => setPeriod({ on: Object.assign({}, on) });
  function dayToggles(box, values, label, chosen, onPick) {
    box.textContent = "";
    values.forEach(v => {
      const on = chosen.includes(v);
      box.append(h("button", { type: "button", class: on ? "on" : "", "aria-pressed": String(on), onclick: () => {
        const next = on ? chosen.filter(x => x !== v) : chosen.concat(v).sort((a, b) => a - b);
        if (!next.length) { toast(T("needOneDay")); return; }
        onPick(next);
      } }, label(v)));
    });
  }
  function quickChips(box, list, chosen, onPick) {
    box.textContent = "";
    for (const [key, days] of list) box.append(h("button", { type: "button", class: sameDays(days, chosen) ? "on" : "", "aria-pressed": String(sameDays(days, chosen)), onclick: () => onPick(days) }, T(key)));
  }
  function buildSchedule(on) {
    const sel = $("onType");
    if (!sel.options.length || sel.dataset.lang !== lang) {
      sel.textContent = ""; sel.dataset.lang = lang;
      ON_TYPES.forEach(t => sel.append(h("option", { value: t }, T("on_" + t))));
      const ts = $("onTimes"); ts.textContent = "";
      for (let n = 1; n <= 6; n++) ts.append(h("option", { value: n }, T("nTimes", n)));
      const ev = $("onEvery"); ev.textContent = "";
      for (let n = 2; n <= 14; n++) ev.append(h("option", { value: n }, T("everyN", n)));
    }
    sel.value = on.type;
    ON_TYPES.slice(1).forEach(t => { $("on-" + t).hidden = on.type !== t; });
    if (on.type === "weekdays") {
      const wd = C.i18n[lang].page.weekdays;
      dayToggles($("wdPick"), [0, 1, 2, 3, 4, 5, 6], i => wd[i], on.days, days => setOn({ type: "weekdays", days }));
      quickChips($("wdQuick"), [["quickWeek", [0, 1, 2, 3, 4]], ["quickMWF", [0, 2, 4]], ["quickTT", [1, 3]], ["quickWeekend", [5, 6]]],
        on.days, days => setOn({ type: "weekdays", days }));
    }
    if (on.type === "monthdays") {
      dayToggles($("mdPick"), Array.from({ length: 31 }, (_, i) => i + 1), String, on.days, days => setOn({ type: "monthdays", days }));
      quickChips($("mdQuick"), [["quickMonth1", [1]], ["quickMonth115", [1, 15]]], on.days, days => setOn({ type: "monthdays", days }));
    }
    if (on.type === "weekly") $("onTimes").value = on.times;
    if (on.type === "every") $("onEvery").value = on.n;
    $("onNote").hidden = on.type === "daily";
    $("onNote").textContent = on.type === "weekly" ? T("onNoteWeekly") : T("onNoteRest");
  }
  function wirePeriod() {
    $("sdays").min = E.MIN_DAYS; $("sdays").max = E.MAX_DAYS;
    $("onType").addEventListener("change", e => {
      const t = e.target.value, cur = PI().on;
      setOn(t === cur.type ? cur : Object.assign({ type: t }, ON_DEFAULT[t]));
    });
    $("onTimes").addEventListener("change", e => setOn({ type: "weekly", times: +e.target.value }));
    $("onEvery").addEventListener("change", e => setOn({ type: "every", n: +e.target.value }));
    // a radio group: the arrow keys move between months and days
    document.querySelectorAll(".seg button").forEach(b => b.addEventListener("keydown", e => {
      if (!/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
      e.preventDefault();
      const other = b.parentNode.querySelector(`button:not([data-mode="${b.dataset.mode}"])`);
      other.click(); other.focus();
    }));
    document.querySelectorAll(".seg button").forEach(b => b.addEventListener("click", () => {
      const info = PI();
      if (b.dataset.mode === info.p.mode) return;
      if (b.dataset.mode === "days")   // keep the same start and length
        setPeriod({ mode: "days", y: info.start.getUTCFullYear(), m: info.start.getUTCMonth() + 1, d: info.start.getUTCDate(), days: info.N });
      else setPeriod({ mode: "months", y: info.start.getUTCFullYear(), m: info.start.getUTCMonth() + 1, count: Math.min(E.MAX_MONTHS, info.k) });
    }));
    $("smonth").addEventListener("change", e => setPeriod({ m: +e.target.value }));
    $("syear").addEventListener("change", e => {
      const y = Math.round(+e.target.value);
      if (y >= 2000 && y <= 2100) setPeriod({ y }); else buildPeriod();
    });
    $("scount").addEventListener("change", e => setPeriod({ count: +e.target.value }));
    $("sdate").addEventListener("change", e => {
      const d = parseIso(e.target.value);
      if (d) setPeriod({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }); else buildPeriod();
    });
    $("sdays").addEventListener("change", e => {
      const n = Math.round(+e.target.value);
      if (n >= E.MIN_DAYS && n <= E.MAX_DAYS) setPeriod({ days: n });
      else { toast(T("daysRange", E.MIN_DAYS, E.MAX_DAYS)); buildPeriod(); }
    });
    $("edate").addEventListener("change", e => {
      const d = parseIso(e.target.value), s = PI().start;
      const n = d ? Math.round((d - s) / 86400000) + 1 : 0;
      if (n >= E.MIN_DAYS && n <= E.MAX_DAYS) setPeriod({ days: n });
      else { toast(T("endRange", E.MIN_DAYS, E.MAX_DAYS)); buildPeriod(); }
    });
  }

  // ------------------------------------------------------------ summary lines
  const fmt = d => C.i18n[lang].page.date(d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear());
  function refreshHints() {
    const l = layoutOf(cfg.layout), info = PI();
    const sup = E.supports(cfg, cfg.layout);
    $("rangeNote").textContent = T("rangeNote", info.N, `${fmt(info.start)} → ${fmt(info.end)}`, info.k) +
      (info.on.type !== "daily" && info.on.type !== "weekly" ? " " + T("countNote", info.count, info.N) : "") +
      (info.p.mode === "days" ? " " + T("outDays") : "") + (sup.ok ? "" : " " + whyNot(sup) + " " + T("pickOther"));
    $("rangeNote").classList.toggle("warnnote", !sup.ok);
    $("barTitle").textContent = "";
    $("barTitle").append(h("b", {}, tx(cfg.name)), h("span", {}, `${tx(l.name)} · ${l.landscape ? T("landscape") : T("portrait")}`));
    $("undo").disabled = !undo.length; $("redo").disabled = !redo.length;
    buildCurStyle();
    summaries();
  }
  const plain = v => String(v || "").replace(/\*/g, "").trim();
  function summaries() {
    const l = layoutOf(cfg.layout), pk = cfg.picks[cfg.layout];
    const val = (id, ...kids) => { const el = $("val-" + id); el.textContent = ""; el.append(...kids); };
    val("layout", tx(l.name));
    val("title", plain(ptx(cfg.title)));
    const words = [];
    for (const [, list] of slotsFor(cfg.layout)) for (const [kind, , path] of list) if (kind === "t" && isWord(path)) words.push(plain(ptx(getP(pk, path))));
    val("words", words.filter(Boolean).join(" · "));
    let nq = 0;
    for (const [, list] of slotsFor(cfg.layout)) for (const [kind, , path] of list) if (kind === "q" && getP(pk, path) != null && getP(pk, path) !== "") nq++;
    val("quotes", T("sumQuotes", nq));
    const imgs = pk.imgs ? Math.min(pk.imgs.length, E.periodInfo(cfg).k) : pk.img ? 1 : 0;
    val("images", T("sumPictures", pk.byMonth ? E.periodInfo(cfg).k : imgs));
    val("colors", ...["paper", "ink", "accent", "accent-soft"].map(k => { const i = h("i", { class: "dot" }); i.style.background = resolveColor(k); return i; }));
    val("fonts", fontFamily(getVar("display")) + (fontFamily(getVar("serif")) && fontFamily(getVar("serif")) !== fontFamily(getVar("display")) ? " · " + fontFamily(getVar("serif")) : ""));
    val("sizes", [getVar("q-scale"), getVar("h1-scale")].map(v => Math.round((parseFloat(v) || 1) * 100) + "%").join(" · "));
    const r = getVar("mk-radius"), shape = SHAPES.find(x => x[0] === r);
    val("rings", (shape ? T("shape_" + shape[1]) : T("shape_circle")) + " · " + T(getVar("mk-style") || "solid").toLocaleLowerCase(lang));
    val("code", (cfg.extraOn === false ? T("sumNoOrnaments") : T("sumOrnaments")) + (cfg.css && cfg.css.trim() ? " · " + T("sumCss") : ""));
  }

  function buildPanel() {
    buildCards(); buildStyleCards(); buildImages(); buildWords(); buildSlots(); buildCustom(); buildText(); buildColors(); buildFonts(); buildSizes(); buildRings();
    refreshHints(); renderSaved();
  }

  // ------------------------------------------------------------ preview
  // Two iframes take turns so the page never flashes while it reloads. Changes that only touch
  // colours, sizes or custom CSS are patched into the visible page without a reload.
  const PX = 96 / 25.4;
  const frames = [$("fa"), $("fb")];
  let active = 0, timer = 0, seq = 0, landscape = false, shownKey = null;
  const baseHref = new URL(".", location.href).href;
  let photosOnPage = null;      // the photos the engine sees (object URLs); null = rebuild
  async function enginePhotos() {
    if (!photosOnPage) photosOnPage = await P.forEngine(E.PHOTO);
    return photosOnPage;
  }
  const PATCHABLE = /<style id="(vars|custom)">[\s\S]*?<\/style>/g;
  const blocks = html => { const out = {}; html.replace(PATCHABLE, (m, id) => { out[id] = m.slice(m.indexOf(">") + 1, -8); return m; }); return out; };

  let shown = null;   // resolves (to "overflows?") once the latest preview is on screen
  let shownDone = () => {};
  let reloadT = 0;
  // Rendering the HTML takes well under a millisecond, so it runs right away; only reloading the
  // preview waits a moment, so that typing or dragging a slider doesn't reload on every step.
  function schedule() {
    clearTimeout(timer);
    shown = new Promise(res => { shownDone = res; });
    timer = setTimeout(renderPreview, 0);
  }
  // A layout that prints no line above the title closes that field, and says so
  let hasKicker = true;
  function showKicker(on) {
    hasKicker = on;
    $("kickerTf").classList.toggle("off", !on);
    $("kicker").disabled = !on;
    const s = $("kickerLib").querySelector("select"); if (s) s.disabled = !on;   // its menu button follows
  }
  async function renderPreview() {
    const my = ++seq;
    const photos = await enginePhotos();
    if (my !== seq) return;
    const r = E.render(cfg, { preview: true, prefix: "", base: baseHref, photos });
    showKicker(/class="kicker"/.test(r.html));
    const key = r.html.replace(PATCHABLE, "");
    const done = shownDone;
    clearTimeout(reloadT);
    if (key === shownKey) {
      // same structure: patch the styles in place
      try {
        const d = frames[active].contentDocument, b = blocks(r.html);
        for (const id of ["vars", "custom"]) { const el = d.getElementById(id); if (el.textContent !== b[id]) el.textContent = b[id]; }
        if (d.defaultView.fitPage) d.defaultView.fitPage();
        const over = overflowing(); $("warn").hidden = !over; done(over);
        return;
      } catch (e) { /* fall back to a reload */ }
    }
    reloadT = setTimeout(() => reload(r, key, my, done), shownKey ? 70 : 0);
  }
  function reload(r, key, my, done) {
    const back = frames[1 - active];
    back.onload = async () => {
      try {   // keys pressed in the preview reach the studio's shortcuts (undo, redo, print, zoom)
        back.contentWindow.addEventListener("keydown", e => {
          const copy = new KeyboardEvent("keydown", { key: e.key, code: e.code, ctrlKey: e.ctrlKey, metaKey: e.metaKey,
            shiftKey: e.shiftKey, altKey: e.altKey, bubbles: true, cancelable: true });
          document.dispatchEvent(copy);
          if (copy.defaultPrevented) e.preventDefault();
        });
      } catch (e) { /* not important */ }
      try { await back.contentDocument.fonts.ready; } catch (e) { /* not important */ }
      await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
      if (my !== seq) return;
      landscape = r.landscape;
      back.classList.remove("hidden"); frames[active].classList.add("hidden");
      active = 1 - active;
      shownKey = key;
      fit();
      const over = overflowing();
      $("warn").hidden = !over;
      done(over);
    };
    // the hidden frame lays out at its own size; the visible one keeps its orientation until the swap
    const pw = (r.landscape ? 297 : 210) * PX, ph = (r.landscape ? 210 : 297) * PX;
    back.style.width = pw + "px"; back.style.height = ph + "px";
    back.srcdoc = r.html;
  }
  // Does anything stick out of the A4 page (paintings excepted)?
  function overflowing() {
    try {
      const d = frames[active].contentDocument, p = d.querySelector(".page");
      const pr = p.getBoundingClientRect();
      for (const el of p.querySelectorAll("*")) {
        if (el.closest(".clip")) continue;
        const r = el.getBoundingClientRect();
        if (r.height > 0 && (r.bottom > pr.bottom + 0.5 || r.right > pr.right + 0.5)) return true;
      }
    } catch (e) { /* unknown if not accessible */ }
    return false;
  }
  // Shrink the quotes until the page fits
  async function fitToPage(quiet) {
    schedule();
    if (!(await shown)) { if (!quiet) toast(T("alreadyFits")); return; }
    const start = parseFloat(getVar("q-scale")) || 1;
    let s = start;
    for (let i = 0; i < 14 && s > 0.62; i++) {
      s = Math.round((s - 0.04) * 100) / 100;
      change(c => setVar(c, "q-scale", String(s)), { field: "fit" });
      if (!(await shown)) { buildSizes(); toast(T("fitted", Math.round(start * 100) + "%", Math.round(s * 100) + "%")); return; }
    }
    change(c => setVar(c, "q-scale", String(start)), { field: "fit" });
    buildSizes();
    toast(T("didNotFit"), 5000);
  }
  // zoom: 1 fits the page to the window; the wheel over the preview and the buttons change it
  const ZOOM_MIN = 0.5, ZOOM_MAX = 5;
  let zoom = 1, scale = 1;
  function fit() {
    const st = $("stage");
    const pw = (landscape ? 297 : 210) * PX, ph = (landscape ? 210 : 297) * PX;
    // the window's own size, so scrollbars from zooming in don't change what "fit" means
    const pad = window.innerWidth <= 860 ? 24 : 44;
    const aw = st.offsetWidth - pad, ah = st.offsetHeight - pad;
    const s = Math.max(0.2, Math.min(aw / pw, ah / ph)) * zoom;
    scale = s;
    $("zoomPct").textContent = Math.round(zoom * 100) + "%";
    st.classList.toggle("zoomed", zoom > 1.001);
    const sh = $("sheet");
    sh.style.width = pw * s + "px"; sh.style.height = ph * s + "px";
    frames.forEach(f => { f.style.transform = `scale(${s})`; });
    frames[active].style.width = pw + "px"; frames[active].style.height = ph + "px";
  }
  let resizeT = 0;
  window.addEventListener("resize", () => { cancelAnimationFrame(resizeT); resizeT = requestAnimationFrame(fit); });
  // Zoom keeping the point under (x, y) — viewport coordinates — where it is; no point: the centre
  function setZoom(z, x, y) {
    z = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
    if (Math.abs(z - zoom) < 1e-4) return;
    const st = $("stage"), sh = $("sheet"), box = st.getBoundingClientRect();
    const vx = x == null ? st.clientWidth / 2 : x - box.left, vy = y == null ? st.clientHeight / 2 : y - box.top;
    const px = (st.scrollLeft + vx - sh.offsetLeft) / scale, py = (st.scrollTop + vy - sh.offsetTop) / scale;
    zoom = z;
    fit();
    st.scrollLeft = px * scale + sh.offsetLeft - vx;
    st.scrollTop = py * scale + sh.offsetTop - vy;
  }
  function wireZoom() {
    const st = $("stage"), shield = $("shield");
    $("zoomIn").addEventListener("click", () => setZoom(zoom * 1.25));
    $("zoomOut").addEventListener("click", () => setZoom(zoom / 1.25));
    $("zoomPct").addEventListener("click", () => setZoom(1));
    // the wheel zooms while the pointer is over the preview (the page itself can't scroll)
    st.addEventListener("wheel", e => {
      e.preventDefault();
      const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      setZoom(zoom * Math.exp(-d * 0.0015), e.clientX, e.clientY);
    }, { passive: false });
    // drag to move around a zoomed page
    let drag = null;
    shield.addEventListener("pointerdown", e => {
      if (zoom <= 1.001 || e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, l: st.scrollLeft, t: st.scrollTop };
      shield.setPointerCapture(e.pointerId); st.classList.add("dragging");
    });
    shield.addEventListener("pointermove", e => {
      if (!drag) return;
      st.scrollLeft = drag.l - (e.clientX - drag.x); st.scrollTop = drag.t - (e.clientY - drag.y);
    });
    const end = () => { drag = null; st.classList.remove("dragging"); };
    shield.addEventListener("pointerup", end); shield.addEventListener("pointercancel", end);
    shield.addEventListener("dblclick", e => setZoom(zoom > 1.001 ? 1 : 2, e.clientX, e.clientY));
    document.addEventListener("keydown", e => {
      if (typing() || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "+" || e.key === "=") { e.preventDefault(); setZoom(zoom * 1.25); }
      else if (e.key === "-") { e.preventDefault(); setZoom(zoom / 1.25); }
      else if (e.key === "0") { e.preventDefault(); setZoom(1); }
    });
  }

  function printNow() {
    const w = frames[active].contentWindow;
    try { w.focus(); w.print(); }
    catch (e) { toast(T("printFailed")); }
  }

  // ------------------------------------------------------------ files
  const slug = s => s.toLowerCase().replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s")
    .replace(/ö/g, "o").replace(/ç/g, "c").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  async function saveFile(name, text, type, desc) {
    const blob = text instanceof Blob ? text : new Blob([text], { type });
    if (window.showSaveFilePicker) {
      try {
        const handle = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: desc, accept: { [type]: ["." + name.split(".").pop()] } }] });
        const w = await handle.createWritable(); await w.write(blob); await w.close();
        return true;
      } catch (e) {
        if (e && e.name === "AbortError") return false;
      }
    }
    const a = h("a", { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return true;
  }
  const usedPhotos = c => JSON.stringify(c.picks).match(new RegExp(`"${E.PHOTO}[\\w]+"`, "g"))?.map(s => s.slice(1, -1)) || [];
  async function saveHtml() {
    const photos = await P.forEngine(E.PHOTO, usedPhotos(cfg), true);
    const r = E.render(cfg, { prefix: "", photos });
    const name = `${slug(tx(cfg.name))}-${cfg.layout}.html`;
    if (await saveFile(name, r.html, "text/html", T("htmlPage"))) toast(T("htmlSaved"), 6000);
  }
  // ------------------------------------------------------------ PNG
  // The page as a picture, at print quality (300 dpi: 2480 × 3508 px for A4). It is drawn from the
  // preview as it stands: its styles, fonts, painting and photos are put inside one SVG image
  // (fonts and pictures as data: URLs, only the fonts the page actually uses), which the browser
  // draws onto a canvas. Reading the fonts and paintings needs the page served over http(s): a
  // browser opening the files straight from disk (file://) refuses it, and the studio says so.
  const PNG_DPI = 300;
  const dataUrl = async url => {
    if (url.startsWith("data:")) return url;
    const res = await fetch(url);
    if (!res.ok) throw new Error("fetch " + url);
    const blob = await res.blob();
    return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
  };
  // every url(...) in a piece of CSS, made absolute against its sheet and then inlined
  async function inlineUrls(css, base) {
    const found = [...new Set([...css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map(m => m[2]))];
    for (const u of found) css = css.split(u).join(await dataUrl(new URL(u, base).href));
    return css;
  }
  async function pageAsPng() {
    // right after the studio opens, the first preview may still be loading: wait for it
    const shown = () => frames[active].contentDocument && frames[active].contentDocument.querySelector(".page");
    for (let t = 0; !shown() && t < 100; t++) await new Promise(r => setTimeout(r, 150));
    const d = frames[active].contentDocument;
    if (d.fonts) await d.fonts.ready;
    const page = d.querySelector(".page"), box = page.getBoundingClientRect();
    // the fonts in use: a face the page never loaded (another script, another weight) stays out
    const norm = v => (v || "").replace(/["']/g, "").trim();
    const used = new Set();
    if (d.fonts) d.fonts.forEach(f => { if (f.status === "loaded") used.add([norm(f.family), f.weight, f.style, f.unicodeRange].join("|")); });
    let css = "";
    for (const sheet of d.styleSheets) {
      const rules = sheet.cssRules;   // throws for a sheet the browser won't let us read (file://)
      for (const rule of rules) {
        if (rule instanceof CSSFontFaceRule) {
          const s = rule.style, key = [norm(s.getPropertyValue("font-family")), norm(s.getPropertyValue("font-weight")) || "400",
            norm(s.getPropertyValue("font-style")) || "normal", norm(s.getPropertyValue("unicode-range")) || "U+0-10FFFF"].join("|");
          if (!used.has(key)) continue;
        }
        css += await inlineUrls(rule.cssText, sheet.href || d.baseURI) + "\n";
      }
    }
    const root = d.documentElement.cloneNode(true);
    root.querySelectorAll("script, link, style, .toolbar").forEach(n => n.remove());
    for (const img of root.querySelectorAll("img")) {
      const src = img.getAttribute("src");
      if (src) img.setAttribute("src", await dataUrl(new URL(src, d.baseURI).href));
      img.removeAttribute("loading");
    }
    for (const el of root.querySelectorAll("[style*='url(']")) el.setAttribute("style", await inlineUrls(el.getAttribute("style"), d.baseURI));
    const head = root.querySelector("head") || root.insertBefore(d.createElement("head"), root.firstChild);
    const style = d.createElement("style");
    style.textContent = css + "\nhtml, body { background: transparent !important; } .page { margin: 0 !important; box-shadow: none !important; }";
    head.append(style);
    const W = box.width, H = box.height;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
      `<foreignObject x="${-box.left}" y="${-box.top}" width="${W + box.left}" height="${H + box.top}">` +
      new XMLSerializer().serializeToString(root) + `</foreignObject></svg>`;
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    await new Promise(r => setTimeout(r, 150));   // let the fonts inside the picture settle before drawing
    const k = PNG_DPI / 96, canvas = document.createElement("canvas");
    canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    const g = canvas.getContext("2d");
    g.fillStyle = getComputedStyle(page).backgroundColor || "#fff";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(img, 0, 0, canvas.width, canvas.height);
    return new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(new Error("canvas")), "image/png"));
  }
  let pngBusy = false;
  async function savePng() {
    if (pngBusy) return;
    pngBusy = true;
    toast(T("pngMaking"), 60000);
    try {
      const blob = await pageAsPng();
      const name = `${slug(tx(cfg.name))}-${cfg.layout}.png`;
      toast(await saveFile(name, blob, "image/png", T("pngImage")) ? T("pngSaved") : T("pngCancelled"), 5000);
    } catch (e) {
      console.error(e);
      toast(location.protocol === "file:" ? T("pngNeedsServer") : T("pngFailed"), 10000);
    } finally { pngBusy = false; }
  }
  async function exportJson() {
    const data = { chainStudio: 2, saved: store.get(KEY.saved) || {}, current: cfg, photos: await P.exportAll() };
    if (await saveFile("chain-studio-settings.json", JSON.stringify(data), "application/json", T("settingsFile")))
      toast(T("exported"));
  }
  function importJson(e) {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    file.text().then(async text => {
      const data = JSON.parse(text);
      if (!data || data.chainStudio !== 2) throw new Error("format");
      const nPhotos = await P.importAll(data.photos);
      photosOnPage = null;
      const saved = store.get(KEY.saved) || {};
      let n = 0;
      for (const [k, v] of Object.entries(data.saved || {})) if (valid(v)) { saved[k] = E.sanitize(v); n++; }
      store.set(KEY.saved, saved);
      if (valid(data.current)) change(c => { Object.keys(c).forEach(k => delete c[k]); Object.assign(c, E.normalize(E.sanitize(deep(data.current)))); }, { rebuild: true });
      else buildPanel();
      toast(T("imported", n, nPhotos));
    }).catch(() => toast(T("importFailed"), 5000));
  }
  function saveNamed() {
    const name = $("saveName").value.trim() || `${tx(cfg.name)} · ${tx(layoutOf(cfg.layout).name)}`;
    const saved = store.get(KEY.saved) || {};
    if (saved[name] && !confirm(T("confirmOverwrite", name))) return;
    saved[name] = deep(cfg);
    if (!store.set(KEY.saved, saved)) { toast(T("storageBlocked")); return; }
    $("saveName").value = "";
    renderSaved(); toast(T("savedAs", name));
    Dir.write(name, saved[name]);
  }

  // ------------------------------------------------------------ a folder for the saved designs
  // Saved designs live in this browser's storage, which has no path you can open. In Chrome and Edge
  // you can link a folder of your own: each saved design is then also a file there
  // (<name>.json), and designs found in it come back into the list. The link is kept (IndexedDB);
  // the browser asks again for leave to use the folder after it restarts.
  const Dir = (() => {
    const can = !!window.showDirectoryPicker;
    let handle = null, ok = false;
    const db = () => new Promise((res, rej) => { const r = indexedDB.open("chain-studio-folder", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("h"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const idb = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => {
      const t = d.transaction("h", mode), q = fn(t.objectStore("h")); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
    const fileName = name => name.replace(/[\\/:*?"<>|\x00-\x1f]+/g, "-").replace(/^[.\s]+|[.\s]+$/g, "").slice(0, 120) + ".json";
    async function allowed(ask) {
      if (!handle) return false;
      const o = { mode: "readwrite" };
      ok = (await handle.queryPermission(o)) === "granted" || (ask && (await handle.requestPermission(o)) === "granted");
      return ok;
    }
    async function write(name, design) {
      if (!handle || !(await allowed(false))) return;
      try {
        const f = await handle.getFileHandle(fileName(name), { create: true }), w = await f.createWritable();
        await w.write(JSON.stringify({ chainStudio: 2, name, design }, null, 1)); await w.close();
      } catch (e) { toast(T("folderFailed"), 5000); }
    }
    async function remove(name) {
      if (handle && (await allowed(false))) try { await handle.removeEntry(fileName(name)); } catch (e) { /* not there */ }
    }
    // both ways: the list's designs into the folder, the folder's designs into the list
    async function sync() {
      if (!(await allowed(true))) { render(); return; }
      const saved = store.get(KEY.saved) || {}, have = new Set();
      let n = 0;
      try {
        for await (const [fname, entry] of handle.entries()) {
          if (entry.kind !== "file" || !/\.json$/i.test(fname)) continue;
          have.add(fname);
          try {
            const d = JSON.parse(await (await entry.getFile()).text());
            if (d && d.chainStudio === 2 && typeof d.name === "string" && valid(d.design) && !saved[d.name]) { saved[d.name] = E.sanitize(d.design); n++; }
          } catch (e) { /* some other JSON file */ }
        }
        store.set(KEY.saved, saved);
        for (const [name, design] of Object.entries(saved)) if (!have.has(fileName(name))) await write(name, design);
        renderSaved(); toast(T("folderSynced", handle.name, n));
      } catch (e) { toast(T("folderFailed"), 5000); }
    }
    async function link() {
      try { handle = await window.showDirectoryPicker({ id: "chain-studio-saves", mode: "readwrite" }); }
      catch (e) { return; }
      await idb("readwrite", st => st.put(handle, "saves")).catch(() => {});
      await sync();
    }
    async function unlink() {
      handle = null; ok = false;
      await idb("readwrite", st => st.delete("saves")).catch(() => {});
      render();
    }
    function render() {
      const box = $("savedWhere"); if (!box) return;
      box.textContent = "";
      if (!can) { box.append(h("p", { class: "note" }, T("savedHere"))); return; }
      if (!handle) {
        box.append(h("p", { class: "note" }, T("savedHere") + " " + T("folderWhy")),
          h("div", { class: "row" }, h("button", { type: "button", class: "btn sm", onclick: link }, T("folderLink"))));
        return;
      }
      box.append(h("p", { class: "note" }, h("b", {}, T("folderIs", handle.name)), " ", ok ? T("folderOn") : T("folderAsk")),
        h("div", { class: "row" },
          h("button", { type: "button", class: "btn sm", onclick: sync }, ok ? T("folderSync") : T("folderAllow")),
          h("button", { type: "button", class: "btn sm", onclick: link }, T("folderOther")),
          h("button", { type: "button", class: "btn sm", onclick: unlink }, T("folderUnlink"))));
    }
    async function init() {
      if (can) try { handle = (await idb("readonly", st => st.get("saves"))) || null; if (handle) await allowed(false); } catch (e) { handle = null; }
      render();
    }
    return { write, remove, init, render };
  })();
  function renderSaved() {
    Dir.render();
    const box = $("saved"); box.textContent = "";
    const saved = store.get(KEY.saved) || {};
    const names = Object.keys(saved);
    if (!names.length) { box.append(h("p", { class: "note" }, T("noSaved"))); return; }
    for (const name of names) {
      const s = saved[name];
      box.append(h("div", { class: "item" },
        h("b", { title: name }, name), h("small", {}, tx((layoutOf(s.layout) || {}).name)),
        h("button", { class: "btn sm", onclick: () => {
          if (!valid(s)) { toast(T("brokenSave")); return; }
          change(c => { Object.keys(c).forEach(k => delete c[k]); Object.assign(c, E.normalize(E.sanitize(deep(s)))); }, { rebuild: true });
          toast(T("opened", name));
        } }, T("open")),
        h("button", { class: "btn sm", onclick: () => {
          if (!confirm(T("confirmDeleteSave", name))) return;
          const all = store.get(KEY.saved) || {}; delete all[name]; store.set(KEY.saved, all); renderSaved();
          Dir.remove(name);
        } }, T("delete"))));
    }
  }

  let toastT = 0;
  function toast(msg, ms, act) {
    const t = $("toast"), b = $("toastAct");
    $("toastMsg").textContent = msg;
    b.hidden = !act; b.textContent = act ? act.label : "";
    b.onclick = act ? () => { t.classList.remove("show"); act.run(); } : null;
    t.classList.toggle("has-act", !!act);
    t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms || 2600);
  }

  // ------------------------------------------------------------ random
  const RAND = ["layout", "palette", "fonts", "rings", "images", "quotes"];
  const randPrefs = Object.assign({ layout: true, palette: true, fonts: true, rings: true, images: true, quotes: true },
    store.get(KEY.random) || {});
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function randomize() {
    const R = randPrefs;
    if (!RAND.some(k => R[k])) { toast(T("randomNothing")); return; }
    change(c => {
      if (R.layout) c.layout = pick(C.layouts.filter(l => l.id !== c.layout && E.supports(c, l.id).ok)).id;
      if (R.palette) takePalette(c, styleVars(pick(C.presets.filter(st => st.id !== c.style)).id));
      if (R.fonts) {
        const vars = styleVars(pick(C.presets).id);
        FONT_ROLES.forEach(k => setVar(c, k, fromVars(vars, k) ?? (k === "display-alt" ? null : getVar(k))));
        recomputeFontCss(c);
      }
      if (R.rings) {
        const s = pick(SHAPES), style = pick(["solid", "solid", "double", "dashed", "dotted"]);
        setVar(c, "mk-radius", s[0]); setVar(c, "sq-radius", s[2]); setVar(c, "mk-style", style);
        setVar(c, "mk-bw", style === "double" ? ".9mm" : style === "dotted" ? ".6mm" : pick([".35mm", ".45mm", ".5mm"]));
      }
      const p = c.picks[c.layout];
      if (R.images && layoutOf(c.layout).set !== 1) {
        const imgs = shuffle(Object.keys(C.paintings));
        if (p.imgs) { p.imgs = imgs.slice(0, Math.max(3, E.periodInfo(c).k)); p.pos = p.imgs.map(E.imagePos); delete p.zoom; if (p.byMonth) { p._byMonth = p.byMonth; delete p.byMonth; } }
        else { p.img = imgs[0]; p.pos = E.imagePos(imgs[0]); delete p.zoom; }
      }
      if (R.quotes) {
        const ids = Object.keys(C.quotes).map(Number).concat(Object.keys(c.custom || {}));
        let pool = shuffle(ids);
        for (const [, rows] of slotsFor(c.layout)) for (const [kind, , path] of rows) {
          if (kind !== "q") continue;
          if (!pool.length) pool = shuffle(ids);
          setP(p, path, pool.pop());
        }
        if (c.layout === "manifesto") p.hl = "";   // the highlight belonged to the old quote
      }
    }, { rebuild: true });
    if (R.quotes) fitToPage(true);   // long quotes may not fit
  }
  let randWired = false;
  function buildRandMenu(relabel) {
    const box = $("randOpts"); box.textContent = "";
    RAND.forEach(k => {
      box.append(h("label", {}, h("input", { type: "checkbox", checked: randPrefs[k] || null,
        onchange: e => { randPrefs[k] = e.target.checked; store.set(KEY.random, randPrefs); } }),
        h("span", {}, T("rand_" + k)), h("small", {}, T("randHint_" + k, C.layouts.length, Object.keys(C.paintings).length, Object.keys(C.quotes).length))));
    });
    if (relabel || randWired) return;
    randWired = true;
    $("fitBtn").addEventListener("click", () => fitToPage(false));
    $("randBtn").addEventListener("click", randomize);
    document.addEventListener("keydown", e => {
      if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !typing()) randomize();
    });
  }

  // ------------------------------------------------------------ menus and tabs
  const MENUS = [["randMenuBtn", "randMenu"], ["saveMenuBtn", "saveMenu"]];
  function closeMenus() { MENUS.forEach(([b, m]) => { $(m).hidden = true; $(b).setAttribute("aria-expanded", "false"); }); }
  function wireMenus() {
    MENUS.forEach(([b, m]) => {
      $(b).addEventListener("click", e => {
        e.stopPropagation();
        const open = $(m).hidden;
        closeMenus();
        $(m).hidden = !open; $(b).setAttribute("aria-expanded", String(open));
        if (open) { const first = $(m).querySelector("input, button, select"); if (first) first.focus(); }
      });
      $(m).addEventListener("click", e => e.stopPropagation());
    });
    document.addEventListener("click", closeMenus);
    document.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      const open = MENUS.find(([, m]) => !$(m).hidden);
      closeMenus();
      if (open) $(open[0]).focus();
    });
    ["saveHtml", "savePng", "exportBtn", "importBtn"].forEach(id => $(id).addEventListener("click", closeMenus));
  }
  const MODES = ["simple", "advanced"];
  function showMode(name) {
    if (!MODES.includes(name)) name = "simple";
    MODES.forEach(m => {
      const on = m === name;
      $("tab-" + m).setAttribute("aria-selected", String(on));
      $("tab-" + m).tabIndex = on ? 0 : -1;
      $("panel-" + m).hidden = !on;
    });
    $("controls").scrollTop = 0;
    store.set(KEY.mode, name);
  }
  function wireModes() {
    MODES.forEach((m, i) => {
      $("tab-" + m).addEventListener("click", () => showMode(m));
      $("tab-" + m).addEventListener("keydown", e => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { const n = MODES[(i + d + MODES.length) % MODES.length]; showMode(n); $("tab-" + n).focus(); }
      });
    });
    // ?mode=advanced in the link opens that side of the panel
    const asked = new URLSearchParams(location.search).get("mode");
    showMode(MODES.includes(asked) ? asked : store.get(KEY.mode));
    // which sections of Advanced are open is remembered; the layout is open the first time
    const open = store.get(KEY.open) || ["layout"];
    document.querySelectorAll("details.acc").forEach(d => {
      d.open = open.includes(d.id.slice(4));
      d.addEventListener("toggle", () => store.set(KEY.open, Array.from(document.querySelectorAll("details.acc[open]"), x => x.id.slice(4))));
    });
  }

  // ------------------------------------------------------------ start
  function fromHash() {
    let h0 = "";
    try { h0 = decodeURIComponent(location.hash.slice(1)); } catch (e) { return null; }
    const ex = h0.match(/^example\/([\w-]+)$/);
    if (ex) {
      const slug = (C.exampleAliases || {})[ex[1]] || ex[1];
      const e = C.examples.find(x => x.slug === slug);
      return e ? E.exampleConfig(e, lang) : null;
    }
    const st = h0.match(/^style\/([\w-]+)$/);
    if (st) return E.styleById(st[1]) ? startNextMonth(E.styleConfig(E.styleById(st[1]), lang)) : null;
    const m = h0.match(/^([\w-]+)\/([\w-]+)$/);
    if (!m || !C.themes.some(t => t.id === m[1]) || !layoutOf(m[2])) return null;
    return startNextMonth(E.presetConfig(m[1], m[2], lang));
  }
  async function start() {
    translateStatic();
    await P.init();
    const last = store.get(KEY.last);
    cfg = valid(last) ? E.normalize(E.sanitize(last)) : startNextMonth(E.styleConfig(C.presets[0], lang));
    // #styles opens the studio on its Styles view, and so does the very first visit
    const browse = location.hash === "#styles" || !valid(last);
    const hashCfg = fromHash();
    if (hashCfg) {
      if (valid(last)) undo.push(JSON.stringify(cfg));
      cfg = hashCfg;
    }
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    if (askedLang) cfg.lang = lang;   // a link with ?lang= also sets the page's language
    wireStatic();
    richAll(document);
    new MutationObserver(() => richAll(document)).observe(document.body, { childList: true, subtree: true });
    Dir.init();
    wireModes();
    wireViews();
    wireMenus();
    wireZoom();
    buildRandMenu();
    buildPanel();
    if (browse && !hashCfg) showView("styles", true);
    store.set(KEY.last, cfg);
    landscape = layoutOf(cfg.layout).landscape;
    fit();   // the empty sheet in the right shape until the first page is in
    schedule();
    window.ChainStudio = { get cfg() { return cfg; }, render: () => schedule(), get shown() { return shown; } };
  }
  start();
})();
