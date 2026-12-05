// Don't Break the Chain — page engine.
//
// Turns a design config into one printable A4 page of HTML. It runs in the browser (the studio)
// and in Node (tools/build-examples.js). Data comes from src/data/*.js and the page's wording from
// src/i18n.js, all on the global CHAIN object.
//
// A config looks like:
//   { v: 2, lang: "en", theme: "red-ring", layout: "monthly", period: {...}, title: {en, tr}, kicker,
//     numerals, vars: [[cssVar, value], ...], fontCss: [themeId, ...], extra, extraOn, css,
//     picks: { <layoutId>: {...quotes and paintings for that layout...} }, custom: { <id>: quote } }
// Text fields are either a plain string or { en, tr }; the page uses config.lang.
(function (G) {
  "use strict";
  const D = () => G.CHAIN;

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
  const MIN_DAYS = 14, MAX_DAYS = 366, MAX_MONTHS = 12;
  // Layouts that draw month by month only fit so many months; the others fit about half a year
  // (186 days), the road fewer, and the Year layout a whole year.
  const MONTH_LAYOUTS = { monthly: 4, milestones: 4, notebook: 4, "museum-wall": 4, triptych: 4, "book-of-hours": 4, bookmarks: 4, framed: 4,
    tree: 6, stamps: 3, habits: 1 };
  const HALF_YEAR = 186;
  // Some fit fewer days (a frame of cells, a page of week cards, a month of habits), some a whole year
  const MAX_DAYS_LAYOUT = { journey: 120, year: MAX_DAYS, heatmap: MAX_DAYS, wheel: MAX_DAYS,
    newspaper: 92, scroll: 92, illumination: 92, strike: 92, "week-cards": 56, habits: 31 };
  const DEFAULT_PERIOD = { mode: "months", y: 2026, m: 12, d: 1, count: 3, days: 90 };
  const DEFAULT_THEME = "red-ring", DEFAULT_LAYOUT = "monthly";
  // When a theme has no picks for a layout, its structure is copied from this theme of the layout's set.
  const TEMPLATE_THEME = { 1: "red-ring", 2: "vanitas", 3: "book-of-hours", 4: "knight" };
  // Milestone days for 90 days; other lengths scale them.
  const STOP_DAYS = [1, 7, 21, 30, 45, 60, 75, 90];
  const CHAIN_SVG = `<svg viewBox="0 0 160 40" fill="none" aria-hidden="true">
  <rect class="c1" x="3"  y="10" width="42" height="20" rx="10" stroke-width="3.2"/>
  <rect class="c2" x="35" y="10" width="42" height="20" rx="10" stroke-width="3.2"/>
  <rect class="c1" x="67" y="10" width="42" height="20" rx="10" stroke-width="3.2"/>
  <rect class="c2" x="99" y="10" width="42" height="20" rx="10" stroke-width="3.2" stroke-dasharray="4 5"/>
</svg>`;
  const PHOTO = "photo:";   // prefix of the user's own photos (kept in the studio, passed in opts.photos)

  // ------------------------------------------------------------ helpers
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const attr = s => esc(s).replace(/"/g, "&quot;");
  const fx = (n, d) => n.toFixed(d);
  const r2 = n => Math.round(n * 100) / 100;
  const titleHtml = md => esc(md).replace(/\*([^*]+)\*/g, "<em>$1</em>");
  // the same *emphasis* in every other text field: italic, in the accent colour
  const textHtml = md => esc(md).replace(/\*([^*]+)\*/g, '<em class="e">$1</em>');
  const unstar = s => String(s).replace(/\*/g, "");

  // Placeholders: in every text field (title, kicker, words, labels, lines, quotes of your own) a
  // name in braces is filled in from the dates. Both languages' names work in both languages.
  const TOKENS = {
    days: "gün", "days-word": "gün-yazıyla", "Days-word": "Gün-yazıyla",
    weeks: "hafta", "weeks-word": "hafta-yazıyla", "Weeks-word": "Hafta-yazıyla",
    months: "ay", "months-word": "ay-yazıyla", "Months-word": "Ay-yazıyla",
    year: "yıl",
  };
  function tokenValues(P, S) {
    const wk = Math.round(P.N / 7), v = {
      days: P.N, "days-word": S.words(P.N), "Days-word": S.cap(S.words(P.N)),
      weeks: wk, "weeks-word": S.words(wk), "Weeks-word": S.cap(S.words(wk)),
      months: P.k, "months-word": S.words(P.k), "Months-word": S.cap(S.words(P.k)),
      year: P.start.getUTCFullYear(),
    };
    for (const [en, tr] of Object.entries(TOKENS)) v[tr] = v[en];
    return v;
  }
  const fillTokens = (s, v) => s.indexOf("{") < 0 ? s : s.replace(/\{([^{}\s]+)\}/g, (m, k) => Object.prototype.hasOwnProperty.call(v, k) ? String(v[k]) : m);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const deepCopy = o => JSON.parse(JSON.stringify(o));
  // A text field in the page's language
  const tx = (v, lang) => v == null ? "" : typeof v === "object"
    ? String(v[lang] ?? v.en ?? Object.values(v)[0] ?? "") : String(v);
  // A ready-made text named by reference ("@title:<id>", "@kicker:<id>", "@label:<id>", "@word:<id>",
  // src/data/headings.js) becomes a copy of that text; anything else is returned as it is
  const REF = /^@(title|kicker|label|word):([a-z0-9-]+)$/;
  const libText = (kind, id) => { const e = ((D().headings || {})[kind] || {})[id]; return e ? e.text : null; };
  function deref(v) {
    if (typeof v === "string") { const m = REF.exec(v); const t = m && libText(m[1], m[2]); return t ? deepCopy(t) : v; }
    if (Array.isArray(v)) return v.map(deref);
    if (v && typeof v === "object") { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = deref(x); return o; }
    return v;
  }
  const hasLang = l => typeof l === "string" && Object.prototype.hasOwnProperty.call(D().i18n, l);
  const strings = lang => D().i18n[hasLang(lang) ? lang : "en"].page;

  function utc(y, m, d) { return new Date(Date.UTC(y, m - 1, d)); }
  function addDays(dt, n) { return new Date(dt.getTime() + n * 86400000); }
  function diffDays(a, b) { return Math.round((a.getTime() - b.getTime()) / 86400000); }
  function wday(dt) { return (dt.getUTCDay() + 6) % 7; }           // Monday = 0
  function dim(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

  // ------------------------------------------------------------ period
  function period(cfg) {
    const p = Object.assign({}, DEFAULT_PERIOD, cfg.period || {});
    let start, N;
    if (p.mode === "months") {
      const k = clamp(Math.round(p.count) || 3, 1, MAX_MONTHS);
      start = utc(p.y, p.m, 1);
      N = 0; let y = p.y, m = p.m;
      for (let i = 0; i < k; i++) { N += dim(y, m); m++; if (m > 12) { m = 1; y++; } }
    } else {
      start = utc(p.y, p.m, clamp(p.d || 1, 1, dim(p.y, p.m)));
      N = clamp(Math.round(p.days) || 90, MIN_DAYS, MAX_DAYS);
    }
    const end = addDays(start, N - 1);
    const months = [];   // [year, month]
    let y = start.getUTCFullYear(), m = start.getUTCMonth() + 1;
    const ey = end.getUTCFullYear(), em = end.getUTCMonth() + 1;
    while (y < ey || (y === ey && m <= em)) { months.push([y, m]); m++; if (m > 12) { m = 1; y++; } }
    const isDefault = N === 90 && months.length === 3 && start.getUTCDate() === 1;
    const on = schedule(cfg), rest = restTest(on, start);
    let count = N;
    if (rest) for (let i = 0; i < N; i++) if (rest(addDays(start, i))) count--;
    return { p, start, end, N, months, k: months.length, isDefault, on, rest, count,
      partial: start.getUTCDate() !== 1 || end.getUTCDate() !== dim(ey, em) };
  }

  // Which days of the period count. period.on is one of
  //   { type: "daily" } (or missing)            every day
  //   { type: "weekdays", days: [0, 2, 4] }     certain days of the week (Monday = 0)
  //   { type: "weekly", times: 3 }              a number of times a week, on any days
  //   { type: "monthdays", days: [1, 15] }      certain days of the month
  //   { type: "every", n: 2 }                   every n-th day from the start
  // The other days are printed faintly as rest days: they don't break the chain.
  function schedule(cfg) {
    const on = (cfg.period && cfg.period.on) || {};
    const ints = (a, lo, hi) => Array.from(new Set((Array.isArray(a) ? a : []).map(Number)
      .filter(x => Number.isInteger(x) && x >= lo && x <= hi))).sort((x, y) => x - y);
    if (on.type === "weekdays") { const days = ints(on.days, 0, 6); return days.length && days.length < 7 ? { type: "weekdays", days } : { type: "daily" }; }
    if (on.type === "monthdays") { const days = ints(on.days, 1, 31); return days.length ? { type: "monthdays", days } : { type: "daily" }; }
    if (on.type === "every") return { type: "every", n: clamp(Math.round(on.n) || 2, 2, 14) };
    if (on.type === "weekly") return { type: "weekly", times: clamp(Math.round(on.times) || 3, 1, 6) };
    return { type: "daily" };
  }
  function restTest(on, start) {
    if (on.type === "weekdays") return d => !on.days.includes(wday(d));
    if (on.type === "monthdays") return d => !on.days.includes(d.getUTCDate());
    if (on.type === "every") return d => ((diffDays(d, start) % on.n) + on.n) % on.n !== 0;
    return null;
  }

  // Layouts whose painting is optional: a plain theme prints them without one
  const OPTIONAL_IMG = ["year", "newspaper", "wheel"];
  // Can this layout draw the config's period? { ok, reason: { type: "months"|"days", max, value } }
  function supports(cfg, layout) {
    const P = period(cfg);
    const max = MONTH_LAYOUTS[layout];
    if (max && P.k > max) return { ok: false, reason: { type: "months", max, value: P.k } };
    const md = MAX_DAYS_LAYOUT[layout] || HALF_YEAR;
    if (P.N > md) return { ok: false, reason: { type: "days", max: md, value: P.N } };
    return { ok: true, reason: null };
  }

  function stopsFor(N) {
    if (N === 90) return STOP_DAYS.slice();
    const out = [];
    STOP_DAYS.forEach(s => { const v = Math.round(1 + (s - 1) / 89 * (N - 1)); if (!out.includes(v)) out.push(v); });
    return out;
  }
  function snakeShape(N) { const per = N <= 110 ? 10 : 15; return { per, rows: Math.ceil(N / per) }; }

  // ------------------------------------------------------------ themes and presets
  const layoutById = id => D().layouts.find(l => l.id === id);
  function themeById(id) { return D().themes.find(t => t.id === id) || D().themes[0]; }

  // Focal point a painting is given in the built-in themes
  function imagePos(k) {
    for (const th of D().themes) for (const x of Object.values(th.picks)) {
      if (!x) continue;
      if (x.img === k) return x.pos;
      if (x.imgs && x.imgs.includes(k)) return x.pos[x.imgs.indexOf(k)];
    }
    return "50% 50%";
  }

  // All quote ids in one layout's picks
  function quotesIn(x, out) {
    out = out || [];
    const add = q => { if (q != null && q !== "" && !out.includes(q)) out.push(q); };
    if (!x) return out;
    ["opener", "over", "q", "center", "top", "hero", "closer", "final", "q2"].forEach(f => add(x[f]));
    (x.months || []).forEach(m => m.qs.forEach(add));
    ["journey", "folds", "items", "duo", "trio", "quotes"].forEach(f => (x[f] || []).forEach(add));
    return out;
  }
  // A theme's quotes, in order of first use (the two month-by-month layouts first)
  function quotePool(t) {
    const out = [];
    ["monthly", "notebook"].concat(D().layouts.map(l => l.id)).forEach(id => quotesIn(t.picks[id], out));
    return out;
  }
  // A theme's paintings (plain themes name a few that suit their mood)
  function themeImgs(t) {
    const out = [];
    Object.values(t.picks).forEach(x => [x.img].concat(x.imgs || []).forEach(k => { if (k && !out.includes(k)) out.push(k); }));
    return out.length ? out : (t.paintings || ["v1", "v2", "v3"]);
  }
  function themeWords(t) {
    const p = t.picks;
    return p.triptych ? p.triptych.words : p.monthly ? p.monthly.months.map(m => m.word)
      : p["book-of-hours"] ? p["book-of-hours"].words : p.bookmarks ? p.bookmarks.words : null;
  }
  // Hands out quotes from the pool (then all the others), unused ones first
  function quoteFeeder(pool, used) {
    pool = pool.slice();
    Object.keys(D().quotes).forEach(id => { if (!pool.includes(+id)) pool.push(+id); });
    used = new Set(used || []);
    let i = 0;
    return () => {
      for (let k = 0; k < pool.length; k++) {
        const q = pool[(i + k) % pool.length];
        if (!used.has(q)) { i = (i + k + 1) % pool.length; used.add(q); return q; }
      }
      const q = pool[i % pool.length]; i++; return q;
    };
  }

  // The ten layouts added last take their quotes and paintings like the sets 3 and 4 do, whatever their set
  const NEW_LAYOUTS = ["newspaper", "scroll", "heatmap", "wheel", "illumination", "week-cards", "strike", "tree", "stamps", "habits"];
  // Picks for a layout the theme has none for: the structure comes from the template theme of the
  // layout's set, the quotes from this theme's own quotes, the paintings from this theme's paintings.
  function derivePicks(t, id) {
    const set = layoutById(id).set;
    const p = deepCopy(themeById(TEMPLATE_THEME[set]).picks[id]);
    const next = quoteFeeder(quotePool(t));
    const fill = v => Array.isArray(v) ? v.map(fill) : next();
    const words = themeWords(t);
    const imgs = themeImgs(t);
    if (set >= 3 || NEW_LAYOUTS.includes(id)) {
      delete p.byMonth; delete p.zoom;
      ["top", "q", "q2", "over", "closer", "center"].forEach(f => { if (f in p) p[f] = next(); });
      ["quotes", "duo"].forEach(f => { if (p[f]) p[f] = fill(p[f]); });
      if (p.words && words && id !== "habits") p.words = p.words.map((w, i) => words[i] || w);   // a habit's name is no month word
      const off = { spiral: 1, honeycomb: 2, journey: 1, journal: 2, scroll: 1, illumination: 2, wheel: 1 }[id] || 0;
      if (p.img) { p.img = imgs[off % imgs.length]; p.pos = imagePos(p.img); }
      if (p.imgs) { p.imgs = p.imgs.map((_, i) => imgs[i % imgs.length]); p.pos = p.imgs.map(imagePos); }
      if (OPTIONAL_IMG.includes(id) && t.set === 1) { p.img = ""; delete p.pos; }
      return p;
    }
    switch (id) {
      case "monthly": case "notebook":
        p.opener = next(); p.months.forEach((m, j) => { m.qs = m.qs.map(next); if (words) m.word = words[j]; });
        p.closer = next(); break;
      case "milestones": p.journey = fill(p.journey); break;
      case "snake": p.folds = fill(p.folds); break;
      case "manifesto":
        p.hero = next(); p.label = "Memento mori"; p.hl = "";
        p.items = fill(p.items); p.final = next(); break;
      case "cover": p.img = imgs[0]; p.pos = imagePos(imgs[0]); p.over = next(); p.duo = fill(p.duo); break;
      case "mosaic": p.img = imgs[1] || imgs[0]; p.pos = imagePos(p.img); p.q = next(); break;
      case "rings": p.img = imgs[2] || imgs[0]; p.pos = imagePos(p.img); p.center = next(); p.trio = fill(p.trio); break;
      case "museum-wall": p.img = imgs[0]; p.pos = imagePos(imgs[0]); p.q = next(); p.q2 = next(); break;
      case "framed": p.img = imgs[0]; p.pos = imagePos(imgs[0]); p.q = next(); p.qs = fill(p.qs); break;
      case "triptych":
        p.imgs = imgs.slice(0, 3); p.pos = p.imgs.map(imagePos); p.top = next();
        p.quotes = fill(p.quotes); if (words) p.words = words.slice(0, 3); break;
    }
    return p;
  }

  // When the period grows, fill the slots it adds (a 4th month, more folds, a 4th panel). Only adds.
  function normalize(cfg) {
    const P = period(cfg);
    const t = themeById(cfg.theme);
    const freshWord = used => {
      const en = used.map(w => tx(w, "en"));
      return D().extraWords.find(w => !en.includes(w.en)) || "";
    };
    for (const id of ["monthly", "notebook"]) {
      const x = cfg.picks[id]; if (!x) continue;
      const next = quoteFeeder(quotePool(t), quotesIn(x));
      while (x.months.length < P.k) x.months.push({ word: freshWord(x.months.map(m => m.word)), qs: [next(), next()] });
    }
    const fr = cfg.picks.framed;
    if (fr) {
      const next = quoteFeeder(quotePool(t), quotesIn(fr));
      while (fr.qs.length < P.k) fr.qs.push(next());
    }
    const sn = cfg.picks.snake;
    if (sn) {
      const next = quoteFeeder(quotePool(t), quotesIn(sn));
      while (sn.folds.length < snakeShape(P.N).rows - 1) sn.folds.push(next());
    }
    for (const id of ["triptych", "book-of-hours", "bookmarks", "stamps"]) {
      const x = cfg.picks[id]; if (!x) continue;
      const next = quoteFeeder(quotePool(t), quotesIn(x));
      const imgPool = themeImgs(t).concat(Object.keys(D().paintings));
      while (x.imgs.length < P.k) {
        const k = imgPool.find(i => !x.imgs.includes(i));
        x.imgs.push(k); (x.pos = x.pos || []).push(imagePos(k));
        x.words.push(freshWord(x.words)); x.quotes.push(next());
        if (x.zoom) x.zoom.push(null);
      }
    }
    return cfg;
  }

  function presetConfig(themeId, layoutId, lang) {
    const t = themeById(themeId);
    const picks = {};
    for (const l of D().layouts) picks[l.id] = t.picks[l.id] ? deref(t.picks[l.id]) : derivePicks(t, l.id);
    const layout = layoutById(layoutId) ? layoutId : (D().layouts.find(l => l.set === Math.min(t.set, 2)) || D().layouts[0]).id;
    return {
      v: 2,
      lang: lang || "en",
      layout,
      theme: t.id,
      name: deepCopy(t.name),
      period: Object.assign({}, DEFAULT_PERIOD),
      kicker: deref(t.kicker),
      title: deref(t.title),
      numerals: t.numerals,
      vars: deepCopy(t.vars),
      fontCss: [t.id],
      extra: t.extra,
      extraOn: true,
      css: "",
      picks,
      custom: {},
    };
  }

  // A config may come from a file someone shared. Everything that is printed into the page as text
  // is escaped where it is used; the values that go into CSS or attributes are checked here, so a
  // config can't close a <style> block or an attribute and run script.
  const POS = /^-?\d+(\.\d+)?% -?\d+(\.\d+)?%$/;
  const cssSafe = v => String(v).replace(/<\/(style|script)/gi, "<\\/$1");
  function sanitize(cfg) {
    cfg.lang = hasLang(cfg.lang) ? cfg.lang : "en";
    cfg.vars = (Array.isArray(cfg.vars) ? cfg.vars : []).filter(v => Array.isArray(v) &&
      /^[a-z0-9-]+$/i.test(v[0]) && v[1] != null && !/[<>{}]/.test(String(v[1])));
    cfg.extra = cssSafe(cfg.extra || "");
    cfg.css = cssSafe(cfg.css || "");
    if (typeof cfg.style !== "string" || !styleById(cfg.style)) delete cfg.style;
    if (cfg.period && typeof cfg.period === "object") {
      const on = schedule(cfg);
      if (on.type === "daily") delete cfg.period.on; else cfg.period.on = on;
    }
    cfg.fontCss = (cfg.fontCss || []).filter(id => D().themes.some(t => t.id === id));
    if (!cfg.fontCss.length) cfg.fontCss = [themeById(cfg.theme).id];
    for (const p of Object.values(cfg.picks || {})) {
      if (!p || typeof p !== "object") continue;
      if ("pos" in p) p.pos = Array.isArray(p.pos) ? p.pos.map(x => POS.test(x) ? x : "50% 50%") : POS.test(p.pos) ? p.pos : "50% 50%";
      if ("zoom" in p) p.zoom = Array.isArray(p.zoom) ? p.zoom.map(z => Number.isFinite(+z) && z !== null ? +z : null)
        : Number.isFinite(+p.zoom) && p.zoom !== null ? +p.zoom : undefined;
    }
    return cfg;
  }

  // The font files a config needs: its theme's, and the file of every family its vars name
  const FONT_ROLES = ["display", "display-alt", "serif", "sans", "num"];
  function fontCssFor(c) {
    const css = [c.theme];
    for (const k of FONT_ROLES) {
      const v = (c.vars.find(x => x[0] === k) || [])[1];
      const m = v && String(v).match(/^"([^"]+)"/);
      const f = m && (D().fonts || []).find(f => f.family === m[1]);
      if (f && !css.includes(f.file)) css.push(f.file);
    }
    return css;
  }

  // Changes on top of a preset: { title, kicker, numerals, vars: { name: value }, picks: {...} }
  function applyChanges(c, ch) {
    if (!ch) return c;
    for (const k of ["kicker", "title", "numerals"]) if (ch[k] != null) c[k] = deref(ch[k]);
    if (ch.picks) Object.assign(c.picks[c.layout], deref(ch.picks));
    for (const [k, v] of Object.entries(ch.vars || {})) {
      const x = c.vars.find(e => e[0] === k); if (x) x[1] = v; else c.vars.push([k, v]);
    }
    if (ch.vars) c.fontCss = fontCssFor(c);
    return c;
  }

  // A ready-made style (src/data/presets.js): a theme, a layout and a few changes on top.
  // It sets everything on the page except the dates.
  const styleById = id => (D().presets || []).find(s => s.id === id);
  // The ready-made styles by kind (the studio's and the gallery's filters), and the order they are
  // shown in: the ones with paintings first, since they show best what a style is.
  // A page shows paintings when its layout has a picture slot, except a layout whose picture is
  // optional (OPTIONAL_IMG) with a plain theme, which leaves it out.
  const pictured = (themeId, layoutId) => layoutById(layoutId).set !== 1 && !(OPTIONAL_IMG.includes(layoutId) && themeById(themeId).set === 1);
  const STYLE_FILTERS = {
    all: () => true,
    plain: st => !pictured(st.theme, st.layout),
    pictures: st => pictured(st.theme, st.layout),
    landscape: st => layoutById(st.layout).landscape,
  };
  const styleOrder = () => (D().presets || []).filter(STYLE_FILTERS.pictures).concat((D().presets || []).filter(STYLE_FILTERS.plain));
  function styleConfig(st, lang) {
    const c = applyChanges(presetConfig(st.theme, st.layout, lang), st);
    c.style = st.id;
    c.name = deepCopy(st.name);
    return normalize(c);
  }

  // A ready-made example (src/data/examples.js): a style (or a theme and a layout), a period and a
  // few changes
  function exampleConfig(ex, lang) {
    const c = ex.style ? styleConfig(styleById(ex.style), lang) : presetConfig(ex.theme, ex.layout, lang);
    c.period = Object.assign({ d: 1, count: 3, days: 90 }, ex.period);
    c.name = deepCopy(ex.name);
    return normalize(applyChanges(c, ex.changes));
  }

  // ------------------------------------------------------------ context
  // opts.photos: { "photo:<id>": { url, title, by } } — the user's own photos
  function context(cfg, opts) {
    const P = period(cfg);
    const lang = hasLang(cfg.lang) ? cfg.lang : "en";
    const S = strings(lang);
    const N = P.N;
    const quotes = Object.assign({}, D().quotes, cfg.custom || {});
    const fmtDate = dt => S.date(dt.getUTCDate(), dt.getUTCMonth() + 1, dt.getUTCFullYear());
    const tokens = tokenValues(P, S);
    const ctx = {
      cfg, P, N, S, lang, start: P.start, months: P.months, quotes, hasOut: P.partial, dyn: "",
      photos: opts.photos || {},
      prefix: opts.prefix == null ? "" : opts.prefix,
      t: v => fillTokens(tx(v, lang), tokens),
      range: `<b>${fmtDate(P.start)}</b> &nbsp;→&nbsp; <b>${fmtDate(P.end)}</b>` +
        (P.on.type === "daily" ? "" : ` &nbsp;·&nbsp; <b class="sched">${esc(S.on(P.on, S.weekdays))}</b>`),
      rangePlain: `${fmtDate(P.start)} → ${fmtDate(P.end)}` + (P.on.type === "daily" ? "" : ` · ${S.on(P.on, S.weekdays)}`),
      rest: P.rest || (() => false),
      seal: `<div class="seal"><span>${N}</span><span>${esc(S.sealDays(N))}</span></div>`,
    };
    const Q = n => {
      const q = n != null && n !== "" ? quotes[n] : null;
      return q ? { text: tx(q.text, lang), author: tx(q.author, lang), source: tx(q.source, lang) } : null;
    };
    ctx.has = n => !!(Q(n) && Q(n).text);
    ctx.qt = n => esc(Q(n).text);
    ctx.cite = n => { const q = Q(n); return q.source ? `${esc(q.author)} · ${esc(q.source)}` : esc(q.author); };
    ctx.who = n => esc(Q(n).author);
    ctx.src = n => esc(Q(n).source);
    ctx.qlen = n => Q(n).text.length;
    ctx.step = i => (cfg.numerals === "arabic" ? String(i + 1).padStart(2, "0") : (ROMAN[i] || String(i + 1))) + " · ";
    ctx.idxOf = dt => diffDays(dt, P.start) + 1;
    ctx.mon = m => S.months[m - 1];
    ctx.mon3 = m => S.monthsShort[m - 1];
    ctx.wd = i => S.weekdays[i];
    ctx.dayMonth = dt => S.dayMonth(dt.getUTCDate(), dt.getUTCMonth() + 1);
    return ctx;
  }

  function empty(col) { return `<div class="day empty${col >= 5 ? " we" : ""}"></div>`; }

  // One month's calendar cells; cell(day, index, classes). Days outside the period get "out".
  function monthGrid(ctx, y, m, cell, padTo) {
    const daysIn = dim(y, m);
    const offset = wday(utc(y, m, 1));
    const out = [];
    for (let i = 0; i < offset; i++) out.push(empty(i));
    for (let d = 1; d <= daysIn; d++) {
      const idx = ctx.idxOf(utc(y, m, d));
      const col = (offset + d - 1) % 7;
      const cls = ["day"];
      if (col >= 5) cls.push("we");
      if (col === 0 || d === 1) cls.push("first");
      if (col === 6 || d === daysIn) cls.push("last");
      if (idx === ctx.N) cls.push("final");
      if (idx < 1 || idx > ctx.N) cls.push("out");
      else if (ctx.rest(utc(y, m, d))) cls.push("rest");
      out.push(cell(d, idx, cls));
    }
    const total = Math.max(Math.ceil((offset + daysIn) / 7) * 7, padTo || 0);
    for (let i = offset + daysIn; i < total; i++) out.push(empty(i % 7));
    return out.join("");
  }
  function weeks(y, m, padTo) { return Math.max(Math.ceil((wday(utc(y, m, 1)) + dim(y, m)) / 7), (padTo || 0) / 7); }
  const isOut = cls => cls.includes("out");

  function wdRow(ctx) {
    return '<div class="wd">' + [0, 1, 2, 3, 4, 5, 6].map(i => `<span class="${i >= 5 ? "we" : ""}">${ctx.wd(i)}</span>`).join("") + "</div>";
  }

  // The period's days: [index (1..N), date]
  function allDays(ctx) {
    const out = [];
    for (let i = 0; i < ctx.N; i++) out.push([i + 1, addDays(ctx.start, i)]);
    return out;
  }
  const firstMark = (n, d) => d.getUTCDate() === 1 || n === 1;   // month label: the 1st or the first day

  // Fewest grid columns whose rows of boxes fit the height budget
  function fitCols(N, width, gap, aspect, budget) {
    for (let c = 5; c <= 31; c++) {
      const w = (width - (c - 1) * gap) / c, rows = Math.ceil(N / c);
      if (rows * w * aspect + (rows - 1) * gap <= budget) return { c, w };
    }
    return { c: 31, w: (width - 30 * gap) / 31 };
  }

  // ------------------------------------------------------------ paintings and photos
  function picture(ctx, key) {
    if (key && key.startsWith(PHOTO)) {
      const ph = ctx.photos[key];
      return { user: true, url: ph ? ph.url : "", artist: ph ? ph.by || "" : "", title: ph ? ph.title || "" : "", year: "" };
    }
    const im = D().paintings[key];
    if (!im) return { url: "", artist: "", title: "", year: "" };
    return { url: `${ctx.prefix}assets/paintings/${key}.jpg`, artist: ctx.t(im.artist), title: ctx.t(im.title),
      year: (im.circa ? ctx.S.circa + " " : "") + ctx.t(im.year), zoom: im.zoom };
  }
  // zoom 1 fills the slot (cropping), more crops in, 0 fits the whole picture without cropping
  function img(ctx, key, pos, zoom) {
    const pic = picture(ctx, key);
    if (!pic.url) return '<div class="clip"></div>';
    const z = zoom != null ? zoom : pic.zoom;
    const zs = z === 0 ? ";object-fit:contain" : z && z !== 1 ? `;transform:scale(${z});transform-origin:${pos}` : "";
    const alt = [pic.artist, pic.title].filter(Boolean).join(", ");
    return `<div class="clip"><img src="${attr(pic.url)}" alt="${attr(alt)}" style="object-position:${pos}${zs}"></div>`;
  }
  // "Artist, Title (year)" for paintings; the user's photos only when they gave a title or name
  function credit(ctx, keys) {
    const seen = new Set(), parts = [];
    let pd = false;
    for (const k of keys) {
      if (!k || seen.has(k)) continue;
      seen.add(k);
      const p = picture(ctx, k);
      if (p.user) {
        const s = [p.title && `<i>${esc(p.title)}</i>`, p.artist && esc(p.artist)].filter(Boolean).join(", ");
        if (s) parts.push(s);
      } else if (p.url) {
        pd = true;
        parts.push(`${esc(p.artist)}, <i>${esc(p.title)}</i> (${esc(p.year)})`);
      }
    }
    return parts.length ? ctx.S.credit(parts.join(" · "), pd) : "";
  }
  // "Artist · Title · year" plus the licence, for museum labels and plate legends
  function label(ctx, key, withTitle) {
    const p = picture(ctx, key);
    if (p.user) return esc([p.title, p.artist].filter(Boolean).join(" · "));
    return esc([p.artist, withTitle ? p.title : "", p.year].filter(Boolean).join(" · "));
  }

  function varsString(cfg, layout) {
    const vars = cfg.vars.map(v => v.slice());
    if (layoutById(layout).set !== 1 && !vars.some(v => v[0] === "hero-bg")) vars.push(["hero-bg", "var(--ink)"]);
    // a double line needs room for two lines and the gap between them; thinner, it prints as one
    const st = vars.find(v => v[0] === "mk-style");
    if (st && st[1] === "double") {
      const bw = vars.find(v => v[0] === "mk-bw");
      if (bw) bw[1] = `max(${bw[1]}, .8mm)`; else vars.push(["mk-bw", ".8mm"]);
    }
    return vars.map(([k, v]) => `--${k}:${v};`).join(" ");
  }
  // ring size and its numeral size
  const ringCss = (sel, size, basePt, baseSize) =>
    `${sel} { width: ${r2(size)}mm; height: ${r2(size)}mm; font-size: calc(${r2(basePt * size / baseSize)}pt * var(--num-scale)); }`;

  // ------------------------------------------------------------ the page
  // The <style id="vars"> and <style id="custom"> blocks only hold colours/sizes and the user's CSS;
  // the studio patches them in place instead of reloading the preview.
  function page(ctx, layout, css, body, landscape, opts) {
    const cfg = ctx.cfg, S = ctx.S;
    const [w, h] = landscape ? ["297mm", "210mm"] : ["210mm", "297mm"];
    const base = D().styles.base.replace("%%ORIENT%%", landscape ? "landscape" : "portrait")
      .split("%%W%%").join(w).split("%%H%%").join(h);
    const links = (cfg.fontCss || [cfg.theme]).map(id => `<link rel="stylesheet" href="${ctx.prefix}assets/fonts/${id}.css">`).join("\n");
    let dyn = "";
    if (ctx.dyn) dyn = "\n  /* scaled to the period */" + ctx.dyn;
    if (ctx.hasOut) dyn += "\n  .day.out .ring, .day.out .idx, .day.out .pin { opacity: .22; }";
    if (ctx.P.rest) dyn += "\n  /* rest days: not on the schedule */\n  .rest:not(.out) { opacity: .3; }";
    const custom = [cfg.extraOn === false ? "" : (cfg.extra || ""), cfg.css || ""].filter(Boolean).join("\n");
    // opts.nav = { back, edit }: links to the gallery and to the studio (the gallery's examples)
    const nav = opts.nav || {};
    const toolbar = opts.preview ? "" : `<div class="toolbar">
  ${nav.back ? `<a class="back" href="${attr(nav.back)}">← ${esc(S.gallery)}</a>` : ""}
  <span class="hint">${S.printHint(landscape ? S.landscape : S.portrait)}</span>
  <span class="acts">${nav.edit ? `<a href="${attr(nav.edit)}">${esc(S.edit)}</a>` : ""}<button onclick="window.print()">${esc(S.print)}</button></span>
</div>
`;
    const head = opts.base ? `<base href="${attr(opts.base)}">\n` : "";
    const prev = opts.preview ? `<style>
  html, body { background: transparent !important; } body { overflow: hidden; }
  .page { margin: 0 !important; box-shadow: none !important; }
</style>
` : "";
    const name = layoutById(layout).name;
    return `<!doctype html>
<html lang="${ctx.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head}<title>${esc(S.appName)} · ${esc(ctx.t(cfg.name))} · ${esc(ctx.t(name))}</title>
${links}
<style>${base}</style>
<style id="vars">
  :root { ${varsString(cfg, layout)} }
</style>
<style>${css}${dyn}
</style>
<style id="custom">
${custom}
</style>
${prev}</head>
<body>
${toolbar}${body}
${FIT_SCRIPT}
</body>
</html>
`;
  }
  // Every page carries this: if anything sticks out of the sheet (long quotes, a wide font, your own
  // text), it shrinks the quotes step by step, down to 70% of their size. The studio calls
  // window.fitPage() again after it patches colours or sizes in place.
  const FIT_SCRIPT = `<script>
(function () {
  var root = document.documentElement;
  function overflows() {
    var page = document.querySelector(".page"); if (!page) return false;
    var box = page.getBoundingClientRect(), all = page.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      if (all[i].closest(".clip")) continue;
      var r = all[i].getBoundingClientRect();
      if (r.height > 0 && (r.bottom > box.bottom + 0.5 || r.right > box.right + 0.5)) return true;
    }
    return false;
  }
  function fitPage() {
    root.style.removeProperty("--q-scale");
    var base = parseFloat(getComputedStyle(root).getPropertyValue("--q-scale")) || 1, s = base;
    while (overflows() && s > base * 0.7) { s = Math.round((s - base * 0.025) * 1000) / 1000; root.style.setProperty("--q-scale", s); }
    if (!overflows()) return true;
    root.style.removeProperty("--q-scale");   // something other than the quotes overflows: shrinking won't help
    return false;
  }
  window.fitPage = fitPage;
  // fit once the fonts are in, and again if a font arrives later and changes the line breaks
  if (document.fonts) { document.fonts.ready.then(fitPage); document.fonts.addEventListener("loadingdone", fitPage); }
  window.addEventListener("load", fitPage);
})();
</script>`;

  // ------------------------------------------------------------ Plain set
  // Month by Month
  function monthly(ctx) {
    const c = ctx.cfg.picks.monthly, t = ctx.cfg, k = ctx.months.length, S = ctx.S;
    if (!ctx.P.isDefault) {
      const W = ctx.months.reduce((s, [y, m]) => s + weeks(y, m), 0);
      const rowH = Math.min(17, (195.5 - k * 4.5) / W);
      if (Math.abs(rowH - 13) > 0.01) {
        const ring = Math.min(12, rowH * 10 / 13);
        ctx.dyn += `\n  .grid { grid-auto-rows: ${r2(rowH)}mm; }\n  ${ringCss(".ring", ring, 11.5, 10)}`;
        if (rowH < 9) ctx.dyn += "\n  .idx { font-size: 4.4pt; top: .3mm; right: .6mm; }";
      }
    }
    if (k <= 2) ctx.dyn += "\n  .months { justify-content: space-evenly; }";
    const perMonth = k >= 4 ? 1 : 2;
    let months = "";
    ctx.months.forEach(([y, m], i) => {
      const cells = monthGrid(ctx, y, m, (d, ix, cls) =>
        `<div class="${cls.join(" ")}"><span class="idx">${isOut(cls) ? "" : ix}</span><span class="ring">${d}</span></div>`);
      const mo = c.months[i] || { word: "", qs: [] };
      const quotes = mo.qs.slice(0, perMonth).filter(ctx.has).map(q => `<div class="q"><p>“${ctx.qt(q)}”</p><cite>${ctx.cite(q)}</cite></div>`).join("");
      months += `<div class="month">
      <aside>
        <div class="theme">${ctx.step(i)}${textHtml(ctx.t(mo.word))}</div>
        <div class="mname">${ctx.mon(m)}<small>${y}</small></div>
        ${quotes}
      </aside>
      <div>${wdRow(ctx)}<div class="grid">${cells}</div></div>
    </div>`;
    });
    const opener = ctx.has(c.opener) ? `
    <figure class="opener">
      <blockquote>“${ctx.qt(c.opener)}”</blockquote>
      <figcaption>${ctx.cite(c.opener)}</figcaption>
    </figure>` : "";
    const closer = ctx.has(c.closer) ? `
  <footer class="motto">
    <blockquote>“${ctx.qt(c.closer)}”</blockquote>
    <cite>${ctx.cite(c.closer)}</cite>
  </footer>` : "";
    const body = `<main class="page">
  <header class="top">
    <div>
      <div class="kicker">${textHtml(ctx.t(t.kicker))}</div>
      <h1>${titleHtml(ctx.t(t.title))}</h1>
      <div class="range">${ctx.range} &nbsp;·&nbsp; ${esc(S.monthsSteps(k))}</div>
    </div>${opener}
  </header>
  <section class="months">${months}</section>${closer}
</main>`;
    return [D().styles.monthly, body, false];
  }

  // Milestones
  function milestones(ctx) {
    const t = ctx.cfg, journey = t.picks.milestones.journey, k = ctx.months.length, S = ctx.S;
    const STOP = stopsFor(ctx.N);
    if (!ctx.P.isDefault) {
      const W = ctx.months.reduce((s, [y, m]) => s + weeks(y, m), 0);
      const rowH = Math.min(16, (209.4 - k * 11) / W);
      if (Math.abs(rowH - 12.6) > 0.01) {
        const ring = Math.min(11, rowH * 9.6 / 12.6), pin = Math.min(4.2, ring * 0.44);
        ctx.dyn += `\n  .grid { grid-auto-rows: ${r2(rowH)}mm; }\n  ${ringCss(".ring", ring, 11, 9.6)}
  .day.ms .pin { right: calc(50% - ${r2(ring / 2 + 1.8)}mm); width: ${r2(pin)}mm; height: ${r2(pin)}mm; font-size: ${r2(6 * pin / 4.2)}pt; }`;
      }
    }
    if (k <= 2) ctx.dyn += "\n  .cal { justify-content: space-evenly; }";
    const stopNo = {}; STOP.forEach((d, i) => { stopNo[d] = i + 1; });
    const cell = (d, ix, cls) => {
      const n = isOut(cls) ? 0 : stopNo[ix];
      if (n) cls.push("ms");
      const pin = n ? `<span class="pin">${n}</span>` : "";
      return `<div class="${cls.join(" ")}">${pin}<span class="ring">${d}</span></div>`;
    };
    let cal = "";
    for (const [y, m] of ctx.months) {
      const cells = monthGrid(ctx, y, m, cell);
      cal += `<div><div class="mhead"><b>${ctx.mon(m)}</b><span>${y}</span></div>${wdRow(ctx)}<div class="grid">${cells}</div></div>`;
    }
    let items = "";
    STOP.forEach((day, i) => {
      const q = journey[i];
      const d = addDays(ctx.start, day - 1);
      const last = i === STOP.length - 1 ? ' class="last"' : "";
      const txt = ctx.has(q) ? `
        <p>“${ctx.qt(q)}”</p><cite>${ctx.cite(q)}</cite>` : "";
      items += `<li${last}><span class="n">${i + 1}</span>
        <div class="when">${esc(S.dayN(day))} · ${ctx.dayMonth(d)}</div>${txt}</li>`;
    });
    const body = `<main class="page">
  <header class="top">
    <div>
      <div class="kicker">${textHtml(ctx.t(t.kicker))}</div>
      <h1>${titleHtml(ctx.t(t.title))}</h1>
      <div class="range">${ctx.range} &nbsp;·&nbsp; ${esc(S.stopsAlong(STOP.length))}</div>
    </div>
    <div class="badge">${CHAIN_SVG}<div class="big">${ctx.N}<small>${esc(S.sealDays(ctx.N))}</small></div></div>
  </header>
  <div class="body">
    <section class="cal">${cal}</section>
    <aside class="path">
      <h2>${esc(S.waymarks)}</h2>
      <div class="sub">${esc(S.waymarksSub)}</div>
      <ol>${items}</ol>
    </aside>
  </div>
</main>`;
    return [D().styles.milestones, body, false];
  }

  // Snake Chain
  function snake(ctx) {
    const t = ctx.cfg, folds = t.picks.snake.folds, S = ctx.S;
    const { per, rows: R } = snakeShape(ctx.N);
    const days = allDays(ctx);
    if (!(per === 10 && R === 9)) {
      const s = clamp(222 / (R * 14 + (R - 1) * 12), 0.3, 1.25);
      const cell = per === 10 ? 17 : 170 / 15, rowH = 14 * s, gapH = 12 * s, rad = (rowH + gapH) / 2;
      const ring = Math.min(9.2 * Math.min(s, 1.15), cell * 0.78, rowH * 0.8);
      const fs = Math.min(1, s);
      ctx.dyn += `
  :root { --cell: ${r2(cell)}mm; --rowH: ${r2(rowH)}mm; --gapH: ${r2(gapH)}mm; }
  .snake { width: calc(var(--cell) * ${per}); }
  .row { grid-template-columns: repeat(${per}, var(--cell)); }
  .row.turn-r::after { border-radius: 0 ${r2(rad)}mm ${r2(rad)}mm 0; }
  .row.turn-l::after { border-radius: ${r2(rad)}mm 0 0 ${r2(rad)}mm; }
  ${ringCss(".ring", ring, 11, 9.2)}
  .gap p { font-size: calc(${r2(9.2 * Math.min(1.1, s))}pt * var(--q-scale)); }
  .day .wk { font-size: ${r2(5 * fs)}pt; } .day .mon { font-size: ${r2(5.6 * fs)}pt; } .day .n { font-size: ${r2(5 * fs)}pt; }`;
    }
    if (ctx.N % per) ctx.dyn += `
  .row::before { left: calc(var(--cell) / 2 + var(--skipL, 0) * var(--cell)); right: calc(var(--cell) / 2 + var(--skipR, 0) * var(--cell)); }`;
    let rows = "";
    for (let r = 0; r < R; r++) {
      let row = days.slice(r * per, r * per + per);
      const ltr = r % 2 === 0;
      if (!ltr) row = row.slice().reverse();
      const turn = r === R - 1 ? "" : (ltr ? " turn-r" : " turn-l");
      const pad = per - row.length;
      let cells = "";
      for (const [n, d] of row) {
        const cls = ["day"];
        if (wday(d) >= 5) cls.push("we");
        if (ctx.rest(d)) cls.push("rest");
        if (d.getUTCDate() === 1) cls.push("mstart");
        if (n === ctx.N) cls.push("final");
        const mon = firstMark(n, d) ? `<span class="mon">${ctx.mon(d.getUTCMonth() + 1)}</span>` : "";
        const num = n % 10 === 0 ? `<span class="n">${n}</span>` : "";
        cells += `<div class="${cls.join(" ")}">${mon}${num}<span class="ring">${d.getUTCDate()}</span><span class="wk">${ctx.wd(wday(d))}</span></div>`;
      }
      const blanks = '<div class="day empty"></div>'.repeat(pad);
      if (pad) cells = ltr ? cells + blanks : blanks + cells;
      const style = pad ? ` style="--skip${ltr ? "R" : "L"}:${pad}"` : "";
      rows += `<div class="row${turn}"${style}>${cells}</div>`;
      if (r < R - 1) {
        const q = folds[r];
        rows += ctx.has(q) ? `<div class="gap"><p>“${ctx.qt(q)}”<cite>— ${ctx.who(q)}</cite></p></div>` : `<div class="gap"></div>`;
      }
    }
    const body = `<main class="page">
  <header class="top">
    <div class="kicker">${esc(S.links(ctx.N))}</div>
    <h1>${titleHtml(ctx.t(t.title))}</h1>
    <div class="range">${ctx.range}</div>
  </header>
  <section class="snake">${rows}</section>
  <div class="foot">${S.rowEvery(per)}</div>
</main>`;
    return [D().styles.snake, body, false];
  }

  // Columns and type scale for the day-grid layouts (Manifesto, Cover)
  function gridDyn(ctx, sel, cellSel, width, gap, aspect, budget, base) {
    const { c, w } = fitCols(ctx.N, width, gap, aspect, budget);
    if (c === 15) return;
    const f = Math.min(1.8, w / base), ft = Math.min(1.5, f);
    ctx.dyn += `\n  ${sel} { grid-template-columns: repeat(${c}, 1fr); }
  ${cellSel} { font-size: calc(${r2(10 * f)}pt * var(--num-scale)); }
  ${cellSel} .tag { font-size: ${r2(4.6 * ft)}pt; } ${cellSel} .wk { font-size: ${r2(4.4 * ft)}pt; }`;
  }

  // Manifesto
  function manifesto(ctx) {
    const t = ctx.cfg, c = t.picks.manifesto, S = ctx.S;
    gridDyn(ctx, ".squares", ".sq", 184, 1.3, 1.2, 86.2, 11.05);
    let sq = "";
    allDays(ctx).forEach(([n, d]) => {
      const cls = ["sq"];
      if (wday(d) >= 5) cls.push("we");
      if (ctx.rest(d)) cls.push("rest");
      if (d.getUTCDate() === 1) cls.push("mstart");
      if (n === ctx.N) cls.push("final");
      const tag = firstMark(n, d) ? `<span class="tag">${ctx.mon3(d.getUTCMonth() + 1)}</span>` : "";
      sq += `<div class="${cls.join(" ")}">${tag}${d.getUTCDate()}<span class="wk">${ctx.wd(wday(d))}</span></div>`;
    });
    let hero = "";
    if (ctx.has(c.hero)) {
      // highlight on the raw text, then escape each part (so "&" and the like stay intact)
      const raw = ctx.t(ctx.quotes[c.hero].text), hl = ctx.t(c.hl);
      const text = hl && raw.includes(hl) ? raw.split(hl).map(esc).join(`<b>${esc(hl)}</b>`) : esc(raw);
      const L = ctx.qlen(c.hero);
      const size = L < 70 ? 27 : L < 125 ? 23 : 19.5;
      hero = `
  <section class="hero">
    <div class="label">${textHtml(ctx.t(c.label))}</div>
    <blockquote style="font-size: calc(${size}pt * var(--q-scale))">“${text}”</blockquote>
    <cite>${ctx.cite(c.hero)}</cite>
  </section>`;
    }
    const items = c.items.filter(ctx.has).map((q, i) =>
      `<div class="item"><div class="rn">${ROMAN[i]}</div><div><p>“${ctx.qt(q)}”</p><cite>${ctx.cite(q)}</cite></div></div>`).join("");
    const closing = ctx.has(c.final) ? `
  <footer class="closing">
    <blockquote>“${ctx.qt(c.final)}”</blockquote>
    <cite>${ctx.cite(c.final)}</cite>
  </footer>` : "";
    const body = `<main class="page">
  <header class="top">
    <h1>${titleHtml(ctx.t(t.title))}</h1>
    <div class="meta"><b>${ctx.rangePlain}</b> &nbsp;·&nbsp; ${esc(S.nDays(ctx.N))}</div>
  </header>${hero}
  <section class="life">
    <div class="cap"><div class="label">${esc(S.squares(ctx.N))}</div><span>${esc(S.squareHint)}</span></div>
    <div class="squares">${sq}</div>
  </section>
  <section class="manifesto">${items}</section>${closing}
</main>`;
    return [D().styles.manifesto, body, false];
  }

  // Landscape Notebook
  function notebook(ctx) {
    const t = ctx.cfg, c = t.picks.notebook, k = ctx.months.length;
    if (k !== 3) {
      const cellW = (273 - 12 * (k - 1)) / k / 7, ring = Math.min(10.2, cellW * 0.86);
      ctx.dyn += `\n  .cols { grid-template-columns: repeat(${k}, 1fr); }`;
      if (ring < 10.2) ctx.dyn += `\n  ${ringCss(".ring", ring, 11.5, 10.2)}\n  .grid { grid-auto-rows: ${r2(Math.max(11, ring * 1.5))}mm; }`;
    }
    const perMonth = k >= 4 ? 1 : 2;
    let cols = "";
    ctx.months.forEach(([y, m], i) => {
      const cells = monthGrid(ctx, y, m, (d, ix, cls) =>
        `<div class="${cls.join(" ")}"><span class="ring">${d}</span></div>`, 35);
      const mo = c.months[i] || { word: "", qs: [] };
      const quotes = mo.qs.slice(0, perMonth).filter(ctx.has).map(q => `<div><p>“${ctx.qt(q)}”</p><cite>${ctx.cite(q)}</cite></div>`).join("");
      cols += `<div class="col">
      <div class="chead"><div class="mname">${ctx.mon(m)}<small>${y}</small></div><div class="theme">${ctx.step(i)}${textHtml(ctx.t(mo.word))}</div></div>
      ${wdRow(ctx)}<div class="grid">${cells}</div>
      <div class="qs">${quotes}</div>
    </div>`;
    });
    const words = c.months.slice(0, k).map(m => esc(ctx.S.lower(unstar(ctx.t(m.word))))).join(", ");
    const opener = ctx.has(c.opener) ? `
    <figure class="opener">
      <blockquote>“${ctx.qt(c.opener)}”</blockquote>
      <figcaption>${ctx.cite(c.opener)}</figcaption>
    </figure>` : "";
    const closer = ctx.has(c.closer) ? `
  <footer class="motto">
    <blockquote>“${ctx.qt(c.closer)}”</blockquote>
    <cite>${ctx.cite(c.closer)}</cite>
  </footer>` : "";
    const body = `<main class="page">
  <header class="top">
    <div>
      <div class="kicker">${textHtml(ctx.t(t.kicker))}</div>
      <h1>${titleHtml(ctx.t(t.title))}</h1>
      <div class="range">${ctx.range} &nbsp;·&nbsp; ${words}</div>
    </div>${opener}
  </header>
  <section class="cols">${cols}</section>${closer}
</main>`;
    return [D().styles.notebook, body, true];
  }

  // ------------------------------------------------------------ Paintings set
  // Cover
  function cover(ctx) {
    const t = ctx.cfg, c = t.picks.cover, S = ctx.S;
    gridDyn(ctx, ".cells", ".cell", 184, 1.4, 1, 72.9, 10.96);
    let cells = "";
    allDays(ctx).forEach(([n, d]) => {
      const cls = ["cell"];
      if (wday(d) >= 5) cls.push("we");
      if (ctx.rest(d)) cls.push("rest");
      if (d.getUTCDate() === 1) cls.push("mstart");
      if (n === ctx.N) cls.push("final");
      const tag = firstMark(n, d) ? `<span class="tag">${ctx.mon3(d.getUTCMonth() + 1)}</span>` : "";
      cells += `<div class="${cls.join(" ")}">${tag}${d.getUTCDate()}<span class="wk">${ctx.wd(wday(d))}</span></div>`;
    });
    const duo = c.duo.filter(ctx.has).map(q => `<div><p class="qtxt">“${ctx.qt(q)}”</p><cite>${ctx.cite(q)}</cite></div>`).join("");
    const over = ctx.has(c.over) ? `
    <figure class="over"><p class="qtxt">“${ctx.qt(c.over)}”</p><cite>${ctx.cite(c.over)}</cite></figure>` : "";
    const body = `<main class="page n1">
  <section class="hero">${img(ctx, c.img, c.pos, c.zoom)}<div class="shade"></div>${ctx.seal}${over}
    <div class="hero-txt"><div class="kicker">${textHtml(ctx.t(t.kicker))}</div><h1>${titleHtml(ctx.t(t.title))}</h1><div class="range">${ctx.range} &nbsp;·&nbsp; ${esc(S.nDays(ctx.N))}</div></div>
  </section>
  <section class="body1">
    <div class="cap"><b>${esc(S.nDays(ctx.N))}</b><span>${esc(S.boxHint)}</span></div>
    <div class="cells">${cells}</div>
    <div class="duo">${duo}</div>
    <div class="credit">${credit(ctx, [c.img])}</div>
  </section>
</main>`;
    return [D().styles.cover, body, false];
  }

  // Mosaic
  function mosaic(ctx) {
    const t = ctx.cfg, c = t.picks.mosaic, S = ctx.S;
    // columns x rows that cover the painting with the largest squares
    let best = null;
    for (let cc = 3; cc <= 20; cc++) {
      const rr = Math.ceil(ctx.N / cc);
      const w = (194 - (cc - 1) * 1.7) / cc, h = (176 - (rr - 1) * 1.7) / rr, s = Math.min(w, h);
      if (!best || s > best.s + 1e-9) best = { cc, rr, s };
    }
    if (best.cc !== 10 || best.rr !== 9) {
      const dot = Math.min(14, 0.627 * best.s), f = dot / 11.2, ft = Math.min(1.25, Math.max(0.7, f));
      ctx.dyn += `
  .tiles { grid-template-columns: repeat(${best.cc}, 1fr); grid-template-rows: repeat(${best.rr}, 1fr); }
  .tile .dot { width: ${r2(dot)}mm; height: ${r2(dot)}mm; font-size: calc(${r2(11 * f)}pt * var(--num-scale)); }
  .tile .dot small { font-size: ${r2(4.2 * Math.max(0.8, f))}pt; } .tile .tag { font-size: ${r2(4.8 * ft)}pt; } .tile .n { font-size: ${r2(4.6 * ft)}pt; }`;
    }
    let tiles = "";
    allDays(ctx).forEach(([n, d]) => {
      const cls = ["tile"];
      if (wday(d) >= 5) cls.push("we");
      if (ctx.rest(d)) cls.push("rest");
      if (d.getUTCDate() === 1) cls.push("mstart");
      if (n === ctx.N) cls.push("final");
      const tag = firstMark(n, d) ? `<span class="tag">${ctx.mon3(d.getUTCMonth() + 1)}</span>` : "";
      const num = n % 10 === 0 ? `<span class="n">${n}</span>` : "";
      tiles += `<div class="${cls.join(" ")}">${tag}${num}<span class="dot">${d.getUTCDate()}<small>${ctx.wd(wday(d))}</small></span></div>`;
    });
    const q = ctx.has(c.q) ? `<p class="qtxt">“${ctx.qt(c.q)}”</p><cite>${ctx.cite(c.q)}</cite>` : "";
    const body = `<main class="page n2">
  <header class="mhead2">
    <div><div class="kicker">${textHtml(ctx.t(t.kicker))}</div><h1>${titleHtml(ctx.t(t.title))}</h1><div class="range">${ctx.range}</div></div>
    <div class="note">${esc(S.mosaicNote(ctx.N))}</div>
  </header>
  <section class="mosaic">${img(ctx, c.img, c.pos, c.zoom)}<div class="tiles">${tiles}</div></section>
  <footer class="mfoot">${ctx.seal}${q}<div class="credit">${credit(ctx, [c.img])}</div></footer>
</main>`;
    return [D().styles.mosaic, body, false];
  }

  // Rings
  function rings(ctx) {
    const t = ctx.cfg, c = t.picks.rings, N = ctx.N, S = ctx.S;
    const cx = 92, cy = 92;
    const pt = (r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    // two rings up to 120 days (84, 70), three beyond (84, 73, 62)
    const three = N > 120;
    const radii = three ? [84, 73, 62] : [84, 70];
    const bases = three ? [9.2, 8.4, 7.6] : [9.2, 8.4];
    const cls3 = ["o", "i", "j"];
    const counts = [];
    let rest = N;
    radii.forEach((_, i) => { const n = Math.ceil(rest / (radii.length - i)); counts.push(n); rest -= n; });
    const sizes = radii.map((r, i) => Math.min(bases[i], 2 * Math.PI * r / counts[i] * 0.86));
    const labelR = radii.map((r, i) => i === 0 ? r + 7.3 : r + (radii[i - 1] - r) / 2);
    if (!(radii.length === 2 && counts[0] === 45 && counts[1] === 45)) {
      ctx.dyn += radii.map((r, i) => `\n  ${ringCss(`.orbit .${cls3[i]} .ring`, sizes[i], [9, 8.2, 7.6][i], bases[i])}`).join("");
      if (Math.min(...sizes) < 6) ctx.dyn += "\n  .orbit .mon { font-size: 4.6pt; letter-spacing: .1em; }";
    }
    let days = "", labels = "", n = 0;
    const ends = [];
    const dl = allDays(ctx);
    radii.forEach((r, ri) => {
      const step = 360 / counts[ri], s = sizes[ri];
      for (let i = 0; i < counts[ri]; i++, n++) {
        const [num, d] = dl[n];
        const a = -90 + i * step;
        const [x, y] = pt(r, a);
        const cls = ["day", cls3[ri]];
        if (wday(d) >= 5) cls.push("we");
        if (ctx.rest(d)) cls.push("rest");
        if (num === N) cls.push("final");
        days += `<div class="${cls.join(" ")}" style="left:${fx(x - s / 2, 2)}mm;top:${fx(y - s / 2, 2)}mm"><span class="ring">${d.getUTCDate()}</span></div>`;
        if (firstMark(num, d)) {
          const [lx, ly] = pt(labelR[ri], a);
          let rot = ((a + 90) % 360 + 360) % 360;
          if (rot > 90 && rot < 270) rot = (rot + 180) % 360;
          labels += `<span class="mon" style="left:${fx(lx, 2)}mm;top:${fx(ly, 2)}mm;transform:translate(-50%,-50%) rotate(${fx(rot, 0)}deg)">${ctx.mon(d.getUTCMonth() + 1)}</span>`;
        }
      }
      ends.push([pt(r, -90 + (counts[ri] - 1) * step), pt(r, -90)]);
    });
    const tracks = radii.map(r => `<circle class="track" cx="92" cy="92" r="${r}"/>`).join("");
    let links = "";
    for (let i = 0; i < radii.length - 1; i++) {
      const [x1, y1] = ends[i][0], [x2, y2] = ends[i + 1][1];
      links += `\n      <path class="track" d="M${fx(x1, 2)},${fx(y1, 2)} Q${fx((x1 + x2) / 2 - 1, 2)},${fx((y1 + y2) / 2 - 3, 2)} ${fx(x2, 2)},${fx(y2, 2)}"/>`;
    }
    const svg = `<svg viewBox="0 0 184 184" aria-hidden="true">
      ${tracks}${links}
    </svg>`;
    let a = 1; const spans = counts.map(cn => { const s = `${a}–${a + cn - 1}`; a += cn; return s; });
    const ringText = three ? S.ringsOutsideIn(spans.join(", ")) : S.ringsTwo(spans[0], spans[1]);
    const trio = c.trio.filter(ctx.has).map(q => `<div><p class="qtxt">“${ctx.qt(q)}”</p><cite>${ctx.cite(q)}</cite></div>`).join("");
    const core = ctx.has(c.center) ? `<p class="qtxt">“${ctx.qt(c.center)}”</p><cite>${ctx.who(c.center)}</cite>` : "";
    const body = `<main class="page n3">
  <header class="head3">${ctx.seal}
    <div class="kicker">${textHtml(ctx.t(t.kicker))}</div><h1>${titleHtml(ctx.t(t.title))}</h1><div class="range">${ctx.range} &nbsp;·&nbsp; ${esc(ringText)}</div>
  </header>
  <section class="orbit">${svg}
    <div class="disc">${img(ctx, c.img, c.pos, c.zoom)}</div>
    <div class="core">${core}</div>
    ${days}${labels}
  </section>
  <section class="trio">${trio}</section>
  <div class="credit">${credit(ctx, [c.img])}</div>
</main>`;
    return [D().styles.rings, body, false];
  }

  // Museum Wall
  function museumWall(ctx) {
    const t = ctx.cfg, c = t.picks["museum-wall"], k = ctx.months.length, S = ctx.S;
    if (k !== 3) {
      const cellW = ((182 - (k - 1) * 7) / k - 8) / 7, ring = Math.min(6.2, cellW * 0.88);
      ctx.dyn += `\n  .cals { grid-template-columns: repeat(${k}, 1fr); }`;
      if (ring < 6.2) ctx.dyn += `\n  ${ringCss(".cals .ring", ring, 7.2, 6.2)}`;
    }
    let cals = "";
    for (const [y, m] of ctx.months) {
      const cells = monthGrid(ctx, y, m, (d, ix, cls) =>
        `<div class="${cls.join(" ")}"><span class="ring">${d}</span></div>`, 35);
      cals += `<div class="hang frame"><div class="mn">${ctx.mon(m)}<small>${y}</small></div>${wdRow(ctx)}<div class="grid">${cells}</div></div>`;
    }
    const pic = picture(ctx, c.img);
    const q = c.q, q2 = c.q2;
    const p1 = ctx.has(q) ? `
      <p class="qtxt">“${ctx.qt(q)}”</p><cite>${ctx.cite(q)}</cite>` : "";
    const p2 = ctx.has(q2) ? `
    <div class="plaque"><div class="who">${ctx.who(q2)}</div><div class="what">${ctx.src(q2)}</div>
      <p class="qtxt">“${ctx.qt(q2)}”</p></div>` : "";
    const what = [pic.title, pic.year].filter(Boolean).map(esc).join(", ");
    const body = `<main class="page n4">
  <header class="whead">${ctx.seal}<div class="kicker">${textHtml(ctx.t(t.kicker))}</div><h1>${titleHtml(ctx.t(t.title))}</h1><div class="range">${ctx.range} &nbsp;·&nbsp; ${esc(S.nDays(ctx.N))}</div></header>
  <div class="main hang frame"><div class="pic">${img(ctx, c.img, c.pos, c.zoom)}</div></div>
  <div class="wall-row">
    <div class="plaque"><div class="who">${esc(pic.artist)}</div><div class="what">${what}</div>${pic.user ? "" : `<div class="lic">${esc(S.publicDomainCommons)}</div>`}${p1}</div>${p2}
  </div>
  <section class="cals">${cals}</section>
</main>`;
    return [D().styles["museum-wall"], body, false];
  }

  // Triptych (landscape)
  function triptych(ctx) {
    const t = ctx.cfg, c = t.picks.triptych, k = ctx.months.length, S = ctx.S;
    if (k !== 3) {
      const cellW = ((275 - 8 * (k - 1)) / k - 8.6) / 7, ring = Math.min(7.8, cellW * 0.88);
      ctx.dyn += `\n  .panels { grid-template-columns: repeat(${k}, 1fr); }`;
      if (ring < 7.8) ctx.dyn += `\n  ${ringCss(".ring", ring, 9, 7.8)}`;
    }
    let panels = "";
    ctx.months.forEach(([y, m], i) => {
      const cells = monthGrid(ctx, y, m, (d, ix, cls) =>
        `<div class="${cls.join(" ")}"><span class="ring">${d}</span></div>`, 35);
      const q = c.quotes[i];
      const pq = ctx.has(q) ? `<p class="qtxt">“${ctx.qt(q)}”</p><cite>${ctx.cite(q)}</cite>` : "";
      const zoom = c.zoom ? c.zoom[i] : undefined;
      const key = c.imgs[i] || c.imgs[0];
      panels += `<div class="panel">
      <div class="arch">${img(ctx, key, c.pos[i] || "50% 50%", zoom)}</div>
      <div class="phead"><b>${ctx.mon(m)}<small>${y}</small></b><span>${ctx.step(i)}${textHtml(ctx.t(c.words[i]))}</span></div>
      ${wdRow(ctx)}<div class="grid">${cells}</div>
      <div class="pq">${pq}</div>
    </div>`;
    });
    const top = ctx.has(c.top) ? `<figure class="opener"><p class="qtxt">“${ctx.qt(c.top)}”</p><figcaption>${ctx.cite(c.top)}</figcaption></figure>` : "";
    const body = `<main class="page n5">
  <header class="top5">
    <div><div class="kicker">${textHtml(ctx.t(t.kicker))}</div><h1>${titleHtml(ctx.t(t.title))}</h1><div class="range">${ctx.range} &nbsp;·&nbsp; ${esc(S.panels(k))}</div></div>
    ${ctx.seal}
    ${top}
  </header>
  <section class="panels">${panels}</section>
  <div class="credit">${credit(ctx, c.imgs.slice(0, k))}</div>
</main>`;
    return [D().styles.triptych, body, true];
  }

  // ------------------------------------------------------------ Time and Path sets
  const qblock = (ctx, q, cls) => ctx.has(q) ? `<p class="qtxt${cls ? " " + cls : ""}">“${ctx.qt(q)}”</p><cite>${ctx.cite(q)}</cite>` : "";
  const ptToMm = 0.3528;
  // A month's own painting: byMonth is a key prefix ("trh" -> trh1..trh12) or a { month: key } map
  function monthImg(c, i, m) {
    const bm = c.byMonth;
    const k = !bm ? null : typeof bm === "string" ? bm + m : bm[m] || bm[String(m)];
    return k && D().paintings[k] ? k : (c.imgs[i] || c.imgs[0]);
  }
  // n points at equal arc length along the curve f(u), u in 0..1
  function sampleEven(f, n, steps) {
    steps = steps || 2400;
    const pts = [], cum = [0];
    for (let s = 0; s <= steps; s++) pts.push(f(s / steps));
    for (let s = 1; s <= steps; s++) cum.push(cum[s - 1] + Math.hypot(pts[s][0] - pts[s - 1][0], pts[s][1] - pts[s - 1][1]));
    const L = cum[steps], out = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const target = n === 1 ? 0 : i * L / (n - 1);
      while (j < steps && cum[j + 1] < target) j++;
      const seg = cum[j + 1] - cum[j] || 1, a = Math.min(1, Math.max(0, (target - cum[j]) / seg));
      out.push([pts[j][0] + (pts[Math.min(j + 1, steps)][0] - pts[j][0]) * a, pts[j][1] + (pts[Math.min(j + 1, steps)][1] - pts[j][1]) * a, j / steps]);
    }
    return { out, L, pts };
  }
  const pathD = (pts, every) => pts.filter((_, i) => i % (every || 8) === 0 || i === pts.length - 1)
    .map((p, i) => `${i ? "L" : "M"}${fx(p[0], 2)},${fx(p[1], 2)}`).join(" ");
  const headBlock = (ctx, extra) => `<div class="kicker">${textHtml(ctx.t(ctx.cfg.kicker))}</div><h1>${titleHtml(ctx.t(ctx.cfg.title))}</h1><div class="range">${ctx.range}${extra ? " &nbsp;·&nbsp; " + esc(extra) : ""}</div>`;

  // Book of Hours
  function bookOfHours(ctx) {
    const t = ctx.cfg, c = t.picks["book-of-hours"], k = ctx.months.length, S = ctx.S;
    const W = ctx.months.reduce((s, [y, m]) => s + weeks(y, m), 0);
    const avail = 297 - 24 - 30 - (ctx.has(c.top) ? 16 : 0) - (ctx.has(c.closer) ? 28 : 9) - 9;
    const rowH = Math.min(12.5, (avail - k * 19 - (k - 1) * 3) / W);
    ctx.dyn += `\n  .t1 .grid { grid-auto-rows: ${r2(rowH)}mm; }\n  ${ringCss(".t1 .ring", Math.min(9.2, rowH * 0.84), 10, 8.4)}`;
    // decorated initial: the title's first letter in a box, the rest beside it
    const md = ctx.t(t.title);
    const fi = md.search(/[^*\s]/);
    const initial = fi >= 0 ? md[fi] : "";
    const rest = fi >= 0 ? md.slice(0, fi) + md.slice(fi + 1) : md;
    const keys = [];
    let rows = "";
    ctx.months.forEach(([y, m], i) => {
      const key = monthImg(c, i, m); keys.push(key);
      const cells = monthGrid(ctx, y, m, (d, ix, cls) => `<div class="${cls.join(" ")}"><span class="ring">${d}</span></div>`);
      const q = c.quotes[i];
      rows += `<div class="bk-m">
      <div class="mini"><div class="arch">${img(ctx, key, (c.pos || [])[i] || "50% 50%", c.zoom ? c.zoom[i] : undefined)}</div><div class="cap">${label(ctx, key, false)}</div></div>
      <div><div class="bk-h"><b>${ctx.mon(m)}<small>${y}</small></b><span>${ctx.step(i)}${textHtml(ctx.t(c.words[i]))}</span></div>
        ${ctx.has(q) ? `<p class="qtxt bk-q">“${ctx.qt(q)}”<cite>${ctx.cite(q)}</cite></p>` : ""}
        ${wdRow(ctx)}<div class="grid">${cells}</div></div>
    </div>`;
    });
    ctx.dyn += "\n  .mini .cap { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }";
    const body = `<main class="page t1"><div class="border"></div>
  <header class="ht">${initial ? `<div class="initial">${esc(initial)}</div>` : ""}
    <div><div class="kicker">${textHtml(ctx.t(t.kicker))}</div><h1><span class="rest">${titleHtml(rest)}</span></h1><div class="range">${ctx.range} &nbsp;·&nbsp; ${esc(S.miniatures(k))}</div></div>
  </header>
  ${ctx.has(c.top) ? `<div class="rubric">${qblock(ctx, c.top)}</div>` : ""}
  <section class="bk">${rows}</section>
  <footer class="bk-foot">${ctx.has(c.closer) ? `<div class="orn">❧</div>${qblock(ctx, c.closer)}` : ""}<div class="credit">${credit(ctx, keys)}</div></footer>
</main>`;
    return [D().styles["book-of-hours"], body, false];
  }

  // Film Strip
  function filmStrip(ctx) {
    const t = ctx.cfg, c = t.picks["film-strip"], N = ctx.N, S = ctx.S;
    const caps = [c.q, c.q2].filter(ctx.has);
    const H = 297 - 20 - 27 - 45 - (caps.length ? 27 : 0) - 4.5 - 7;
    let best = null;
    for (let s = 3; s <= 16; s++) {
      const stripW = (184 - (s - 1) * 2.6) / s, fw = stripW - 6.8, f = Math.ceil(N / s);
      const fh = (H - 4 - (f - 1) * 0.8) / f;
      if (fw < 5 || fh < 4) continue;
      const score = Math.min(fw, fh * 1.35);
      if (!best || score > best.score) best = { s, f, fw, fh, score };
    }
    const { s, f, fw, fh } = best;
    const fs = clamp(Math.min(fh * 0.62, fw * 0.5) / ptToMm, 6, 17);
    ctx.dyn += `\n  .reel { grid-template-columns: repeat(${s}, 1fr); height: ${r2(H)}mm; flex: none; }
  .strip { grid-template-rows: repeat(${f}, 1fr); }
  .fr b { font-size: calc(${r2(fs)}pt * var(--num-scale)); }` + (fh < 7.5 ? "\n  .fr i, .fr em { font-size: 3.6pt; }" : "");
    const days = allDays(ctx);
    let reel = "";
    for (let j = 0; j < s; j++) {
      let frames = "";
      days.slice(j * f, j * f + f).forEach(([n, d]) => {
        const cls = ["fr"];
        if (wday(d) >= 5) cls.push("we");
        if (ctx.rest(d)) cls.push("rest");
        if (firstMark(n, d)) cls.push("mstart");
        if (n === N) cls.push("final");
        const lab = firstMark(n, d) ? ctx.mon3(d.getUTCMonth() + 1) : ctx.wd(wday(d));
        frames += `<div class="${cls.join(" ")}"><i>${lab}</i><b>${d.getUTCDate()}</b><em>${n}</em></div>`;
      });
      reel += `<div class="strip">${frames}</div>`;
    }
    const body = `<main class="page t2">
  <header class="top"><div>${headBlock(ctx, S.frames(N))}</div>
    ${ctx.has(c.top) ? `<figure class="opener">${qblock(ctx, c.top).replace("<cite>", "<figcaption>").replace("</cite>", "</figcaption>")}</figure>` : ""}
  </header>
  <div class="banner"><div class="win">${img(ctx, c.img, c.pos, c.zoom)}</div></div>
  <section class="reel">${reel}</section>
  ${caps.length ? `<section class="caps">${caps.map(q => `<div>${qblock(ctx, q)}</div>`).join("")}</section>` : ""}
  <div class="credit">${credit(ctx, [c.img])}</div>
</main>`;
    return [D().styles["film-strip"], body, false];
  }

  // Spiral
  function spiral(ctx) {
    const t = ctx.cfg, c = t.picks.spiral, N = ctx.N, S = ctx.S;
    const cx = 92, cy = 92, Ro = 86, Ri = 40;
    const turns = Math.max(1.05, Math.sqrt((Ro - Ri) * N / (Math.PI * (Ro + Ri))));
    const curve = u => { const th = u * 2 * Math.PI * turns, r = Ro - (Ro - Ri) * u; return [cx + r * Math.cos(th - Math.PI / 2), cy + r * Math.sin(th - Math.PI / 2)]; };
    const { out, L, pts } = sampleEven(curve, N, 3000);
    const d = L / Math.max(1, N - 1), radial = (Ro - Ri) / turns;
    const s = Math.min(10.5, d * 0.8, radial * 0.78);
    const gap = Math.max(radial - s, 1.6);
    const rd = Ri - s / 2 - 3.2;
    const lf = clamp(gap * 0.62 / ptToMm, 3.6, 5);
    ctx.dyn += `\n  ${ringCss(".spiral .ring", s, 9.5, 9.6)}\n  .spiral .mon { font-size: ${r2(lf)}pt; }`;
    let days = "", labels = "";
    allDays(ctx).forEach(([n, dt], i) => {
      const [x, y, u] = out[i];
      const cls = ["day"];
      if (wday(dt) >= 5) cls.push("we");
      if (ctx.rest(dt)) cls.push("rest");
      if (firstMark(n, dt)) cls.push("mstart");
      if (n === N) cls.push("final");
      days += `<div class="${cls.join(" ")}" style="left:${fx(x - s / 2, 2)}mm;top:${fx(y - s / 2, 2)}mm"><span class="ring">${dt.getUTCDate()}</span></div>`;
      if (firstMark(n, dt)) {
        const r = Ro - (Ro - Ri) * u, a = u * 2 * Math.PI * turns - Math.PI / 2, lr = r + s / 2 + gap / 2;
        labels += `<span class="mon" style="left:${fx(cx + lr * Math.cos(a), 2)}mm;top:${fx(cy + lr * Math.sin(a), 2)}mm">${ctx.mon3(dt.getUTCMonth() + 1)}</span>`;
      }
    });
    const duo = (c.duo || []).filter(ctx.has).map(q => `<div>${qblock(ctx, q)}</div>`).join("");
    const body = `<main class="page t3">
  <header class="head">${headBlock(ctx, S.spiralDays(N))}
    ${ctx.has(c.top) ? `<div class="lead">${qblock(ctx, c.top)}</div>` : ""}</header>
  <section class="spiral"><svg viewBox="0 0 184 184" aria-hidden="true"><path class="track" d="${pathD(pts, 6)}"/></svg>
    <div class="disc" style="left:${fx(cx - rd, 2)}mm;top:${fx(cy - rd, 2)}mm;width:${fx(2 * rd, 2)}mm;height:${fx(2 * rd, 2)}mm">${img(ctx, c.img, c.pos, c.zoom)}</div>
    ${days}${labels}
  </section>
  <section class="duo">${duo}</section>
  <div class="credit">${credit(ctx, [c.img])}</div>
</main>`;
    return [D().styles.spiral, body, false];
  }

  // Honeycomb
  function honeycomb(ctx) {
    const t = ctx.cfg, c = t.picks.honeycomb, N = ctx.N, g = 0.9, S = ctx.S;
    const B = 297 - 20 - 24 - 105 - (ctx.has(c.q) ? 26 : 6) - 8;
    let best = null;
    for (let cc = 5; cc <= 30; cc++) {
      const r = Math.ceil(N / cc), ww = 184 / (cc + 0.5) - g;
      const wh = (B - (r - 1) * 0.866 * g) / ((r - 1) * 0.866 + 1.1547);
      const w = Math.min(ww, wh);
      if (!best || w > best.w) best = { cc, r, w };
    }
    const { cc, w } = best, h = w * 1.1547, hp = w + g, vp = 0.866 * w + 0.866 * g;
    const fs = clamp(w * 0.75, 5, 14);
    let cells = "", maxX = 0, maxY = 0;
    allDays(ctx).forEach(([n, d], i) => {
      const row = Math.floor(i / cc), col = i % cc;
      const x = col * hp + (row % 2) * hp / 2, y = row * vp;
      maxX = Math.max(maxX, x + w); maxY = Math.max(maxY, y + h);
      const cls = ["hx"];
      if (wday(d) >= 5) cls.push("we");
      if (ctx.rest(d)) cls.push("rest");
      if (firstMark(n, d)) cls.push("mstart");
      if (n === N) cls.push("final");
      const sm = w >= 8.5 ? `<small>${firstMark(n, d) ? ctx.mon3(d.getUTCMonth() + 1) : ctx.wd(wday(d))}</small>` : "";
      cells += `<div class="${cls.join(" ")}" style="left:${fx(x, 2)}mm;top:${fx(y, 2)}mm"><span class="in">${d.getUTCDate()}${sm}</span></div>`;
    });
    ctx.dyn += `\n  .hx { width: ${r2(w)}mm; height: ${r2(h)}mm; }\n  .hx .in { font-size: calc(${r2(fs)}pt * var(--num-scale)); }\n  .hive { width: ${r2(maxX)}mm; height: ${r2(maxY)}mm; }`;
    const pic = picture(ctx, c.img);
    const legend = label(ctx, c.img, true) + (pic.user ? "" : " · " + esc(S.publicDomain));
    const body = `<main class="page t4">
  <header class="top"><div>${headBlock(ctx, S.cells(N))}</div>
    ${ctx.has(c.top) ? `<figure class="opener">${qblock(ctx, c.top)}</figure>` : ""}</header>
  <figure class="plate"><div class="pic">${img(ctx, c.img, c.pos, c.zoom)}</div>
    <figcaption class="legend"><b>${esc(S.plate(N))}</b><span>${legend}</span></figcaption></figure>
  <section class="hivewrap"><div class="hive">${cells}</div></section>
  ${ctx.has(c.q) ? `<footer class="foot">${qblock(ctx, c.q)}</footer>` : ""}
</main>`;
    return [D().styles.honeycomb, body, false];
  }

  // Weeks (landscape)
  function weeksLayout(ctx) {
    const t = ctx.cfg, c = t.picks.weeks, N = ctx.N, S = ctx.S;
    const mon0 = addDays(ctx.start, -wday(ctx.start));
    const W = Math.ceil((diffDays(ctx.P.end, mon0) + 1) / 7);
    const qs = (c.quotes || []).filter(ctx.has);
    const cellW = (275 - 11) / W, cellH = Math.min(12.5, (210 - 62 - 6 - 5 - (qs.length ? 30 : 6) - 7) / 7);
    const ring = Math.min(10, cellW * 0.8, cellH * 0.82);
    ctx.dyn += `\n  .wk-grid { grid-template-columns: 11mm repeat(${W}, ${r2(cellW)}mm); grid-template-rows: 5mm repeat(7, ${r2(cellH)}mm); }
  ${ringCss(".wk-grid .ring", ring, 10.5, 9.6)}`;
    // top row: month names, from the week a month starts until the next one
    const labels = [];
    for (let w = 0; w < W; w++) {
      let name = null;
      for (let r = 0; r < 7; r++) {
        const d = addDays(mon0, w * 7 + r), n = ctx.idxOf(d);
        if (n >= 1 && n <= N && firstMark(n, d)) { name = `${ctx.mon(d.getUTCMonth() + 1)} ${d.getUTCFullYear()}`; break; }
      }
      if (name) labels.push([w, name]);
    }
    let grid = "<div></div>";
    let pos = 0;
    labels.forEach(([w, name], i) => {
      if (w > pos) grid += `<div style="grid-column: span ${w - pos}"></div>`;
      const span = (i + 1 < labels.length ? labels[i + 1][0] : W) - w;
      grid += `<div class="ml" style="grid-column: span ${span}">${name}</div>`;
      pos = w + span;
    });
    if (pos < W) grid += `<div style="grid-column: span ${W - pos}"></div>`;
    for (let r = 0; r < 7; r++) {
      grid += `<div class="wl${r >= 5 ? " we" : ""}">${ctx.wd(r)}</div>`;
      for (let w = 0; w < W; w++) {
        const d = addDays(mon0, w * 7 + r), n = ctx.idxOf(d);
        if (n < 1 || n > N) { grid += "<div></div>"; continue; }
        const cls = ["c"];
        if (r >= 5) cls.push("we");
        if (ctx.rest(d)) cls.push("rest");
        if (firstMark(n, d)) cls.push("mstart");
        if (n === N) cls.push("final");
        grid += `<div class="${cls.join(" ")}"><span class="ring">${d.getUTCDate()}</span></div>`;
      }
    }
    const body = `<main class="page t5">
  <section class="pano">${img(ctx, c.img, c.pos, c.zoom)}<div class="shade"></div>
    <div class="ttl">${headBlock(ctx, S.weeksOf(N, W))}</div>
    ${ctx.has(c.over) ? `<figure class="over">${qblock(ctx, c.over)}</figure>` : ""}
  </section>
  <section class="weeks"><div class="wk-grid">${grid}</div></section>
  <section class="tri">${qs.map(q => `<div>${qblock(ctx, q)}</div>`).join("")}</section>
  <div class="credit">${credit(ctx, [c.img])}</div>
</main>`;
    return [D().styles.weeks, body, true];
  }

  // Staircase: each column is a step; days climb inside it bottom to top, steps rise left to right.
  function staircase(ctx) {
    const t = ctx.cfg, c = t.picks.staircase, N = ctx.N, S = ctx.S;
    const Hs = 297 - 20 - 27 - 6 - (ctx.has(c.q) ? 30 : 8);
    const per = clamp(Math.ceil(N / 9), 5, 16), C = Math.ceil(N / per);
    const sw = 184 / C;
    const colH = C > 1 ? Hs * 0.56 : Hs - 8, dlt = C > 1 ? (Hs - colH - 8) / (C - 1) : 0;
    const cellH = colH / per;
    const s = Math.min(9.6, sw * 0.6, cellH * 0.8);
    let blocks = "", days = "";
    for (let j = 0; j < C; j++) {
      const top = Hs - colH - j * dlt;
      blocks += `<div class="blk" style="left:${fx(j * sw, 2)}mm;top:${fx(top, 2)}mm;width:${fx(sw, 2)}mm;height:${fx(Hs - top, 2)}mm"></div>`;
    }
    allDays(ctx).forEach(([n, d], i) => {
      const j = Math.floor(i / per), k = i % per;
      const top = Hs - colH - j * dlt;
      const cx = j * sw + sw / 2, cy = top + colH - (k + 0.5) * cellH;
      const cls = ["day"];
      if (wday(d) >= 5) cls.push("we");
      if (ctx.rest(d)) cls.push("rest");
      if (firstMark(n, d)) cls.push("mstart");
      if (n === N) cls.push("final");
      days += `<div class="${cls.join(" ")}" style="left:${fx(cx - s / 2, 2)}mm;top:${fx(cy - s / 2, 2)}mm"><span class="ring">${d.getUTCDate()}</span></div>`;
      if (firstMark(n, d) && sw > s + 9) days += `<span class="lab" style="left:${fx(j * sw + 1.2, 2)}mm;top:${fx(cy - 1.2, 2)}mm">${ctx.mon3(d.getUTCMonth() + 1)}</span>`;
      if (n % 10 === 0 && sw > s + 7) days += `<span class="n" style="left:${fx(cx + s / 2 + 0.8, 2)}mm;top:${fx(cy - 1, 2)}mm">${n}</span>`;
      if (n === N) days += `<span class="summit" style="left:${fx(clamp(cx, 12, 172), 2)}mm;top:${fx(Math.max(0, cy - s / 2 - 5), 2)}mm">${esc(S.summit)}</span>`;
    });
    ctx.dyn += `\n  .stairs { width: 184mm; height: ${r2(Hs)}mm; }\n  ${ringCss(".stairs .ring", s, 10, 9.6)}`;
    const body = `<main class="page y1">
  <header class="top"><div>${headBlock(ctx, S.steps(N, C))}</div>
    ${ctx.has(c.top) ? `<figure class="opener">${qblock(ctx, c.top)}</figure>` : ""}</header>
  <section class="stairs"><div class="bg">${img(ctx, c.img, c.pos, c.zoom)}</div>${blocks}${days}</section>
  <footer class="foot">${qblock(ctx, c.q)}<div class="credit" style="margin-top:2.5mm">${credit(ctx, [c.img])}</div></footer>
</main>`;
    return [D().styles.staircase, body, false];
  }

  // Journey
  function journey(ctx) {
    const t = ctx.cfg, c = t.picks.journey, N = ctx.N, S = ctx.S;
    const Hs = 297 - 20 - 26 - 4 - 8, cx = 92, A = 58;
    const waves = clamp(N / 36, 2.5, 3.4), lam = (Hs - 16) / waves;
    const road = u => [cx + A * Math.sin(2 * Math.PI * waves * u), 8 + u * (Hs - 16)];
    const { out, L, pts } = sampleEven(road, N, 3000);
    const d = L / Math.max(1, N - 1), s = Math.min(9.4, d * 0.8);
    ctx.dyn += `\n  .road { width: 184mm; height: ${r2(Hs)}mm; }\n  ${ringCss(".road .ring", s, 9.5, 9.6)}`;
    let days = "", labels = "";
    const dl = allDays(ctx);
    dl.forEach(([n, dt], i) => {
      const [x, y] = out[i];
      const cls = ["day"];
      if (wday(dt) >= 5) cls.push("we");
      if (ctx.rest(dt)) cls.push("rest");
      if (firstMark(n, dt)) cls.push("mstart");
      if (n === N) cls.push("final");
      days += `<div class="${cls.join(" ")}" style="left:${fx(x - s / 2, 2)}mm;top:${fx(y - s / 2, 2)}mm"><span class="ring">${dt.getUTCDate()}</span></div>`;
      if (firstMark(n, dt)) labels += `<span class="mon" style="left:${fx(x, 2)}mm;top:${fx(y - s / 2 - 1.8, 2)}mm">${ctx.mon3(dt.getUTCMonth() + 1)}</span>`;
    });
    // bends: where the road swings furthest left and right; quote cards go on the opposite side
    const ext = [];
    for (let j = 0; ; j++) { const u = (0.25 + j * 0.5) / waves; if (u >= 0.97) break; ext.push([u, j % 2 === 0]); }
    const qs = (c.quotes || []).filter(ctx.has);
    const pick = qs.length >= ext.length ? ext.map((e, i) => i) :
      qs.map((_, i) => Math.round(i * (ext.length - 1) / Math.max(1, qs.length - 1)));
    const cardH = lam / 2 - 7, fsz = clamp(cardH * 0.36 / ptToMm / 4.2, 6.6, 9.6);
    let flags = "";
    pick.forEach((ei, qi) => {
      if (qi >= qs.length) return;
      const [u, right] = ext[ei], y = 8 + u * (Hs - 16);
      const tx0 = right ? cx + A : cx - A;
      const near = out.reduce((b, p, i) => { const dd = Math.abs(p[1] - y) + Math.abs(p[0] - tx0); return dd < b[0] ? [dd, i] : b; }, [1e9, 0])[1];
      const [n, dt] = dl[near];
      const side = right ? `left:0;width:${cx - 12}mm` : `left:${cx + 12}mm;width:${184 - cx - 12}mm`;
      flags += `<div class="flag ${right ? "l" : "r"}" style="${side};top:${fx(y - cardH / 2, 2)}mm;height:${fx(cardH, 2)}mm;display:flex;flex-direction:column;justify-content:center">
        <div class="when">${esc(S.dayN(n))} · ${ctx.dayMonth(dt)}</div><p class="qtxt" style="font-size:calc(${r2(fsz)}pt * var(--q-scale))">“${ctx.qt(qs[qi])}”</p><cite>${ctx.cite(qs[qi])}</cite></div>`;
    });
    const [x0, y0] = out[0], [x1, y1] = out[N - 1];
    const body = `<main class="page y2">
  <header class="head"><div>${headBlock(ctx, S.road(N))}</div>
    ${ctx.has(c.top) ? `<figure class="opener">${qblock(ctx, c.top)}</figure>` : ""}</header>
  <section class="road"><div class="bg">${img(ctx, c.img, c.pos, c.zoom)}</div>
    <svg viewBox="0 0 184 ${r2(Hs)}" aria-hidden="true"><path class="way" style="stroke-width:${r2(s + 3.4)}" d="${pathD(pts, 6)}"/><path class="mid" d="${pathD(pts, 6)}"/></svg>
    ${days}${labels}${flags}
    <span class="end" style="left:${fx(x0, 2)}mm;top:${fx(Math.max(0, y0 - s / 2 - 5.5), 2)}mm">${esc(S.start)}</span>
    <span class="end" style="left:${fx(x1, 2)}mm;top:${fx(y1 + s / 2 + 1, 2)}mm">${esc(S.finish)}</span>
  </section>
  <div class="credit">${credit(ctx, [c.img])}</div>
</main>`;
    return [D().styles.journey, body, false];
  }

  // Journal
  function journal(ctx) {
    const t = ctx.cfg, c = t.picks.journal, N = ctx.N, S = ctx.S;
    // short periods get two columns of taller lines, room for a few words a day
    const cols = N <= 40 ? 2 : N <= 105 ? 3 : N <= 148 ? 4 : 5, R = Math.ceil(N / cols);
    const B = 297 - 20 - 58 - 7.5 - (ctx.has(c.q2) ? 15 : 0) - 7;
    const rowH = Math.min(cols === 2 ? 12 : 8, B / R), bx = Math.min(3.8, rowH * 0.62);
    ctx.dyn += `\n  .log { grid-template-columns: repeat(${cols}, 1fr); }\n  .log .col { grid-template-rows: repeat(${R}, ${r2(rowH)}mm); }
  .log { --bx: ${r2(bx)}mm; }\n  .row .d { font-size: calc(${r2(clamp(rowH * 1.25, 6, 9.5))}pt * var(--num-scale)); }` +
      (cols >= 5 ? "\n  .row { grid-template-columns: 5.4mm var(--bx) 1fr; gap: 1.2mm; } .row .w { display: none; }" : "");
    const dl = allDays(ctx);
    let log = "";
    for (let k = 0; k < cols; k++) {
      let rows = "";
      dl.slice(k * R, k * R + R).forEach(([n, d]) => {
        const cls = ["row"];
        if (wday(d) >= 5) cls.push("we");
        if (ctx.rest(d)) cls.push("rest");
        if (firstMark(n, d)) cls.push("mstart");
        if (n === N) cls.push("final");
        rows += `<div class="${cls.join(" ")}"><span class="d">${d.getUTCDate()}</span><span class="w">${ctx.wd(wday(d))}</span><span class="b"></span><span class="m">${firstMark(n, d) ? ctx.mon(d.getUTCMonth() + 1) : n % 10 === 0 ? n : ""}</span></div>`;
      });
      log += `<div class="col">${rows}</div>`;
    }
    const body = `<main class="page y3">
  <header class="letter"><div>${headBlock(ctx, S.lines(N))}
    ${ctx.has(c.q) ? `<div class="body">${qblock(ctx, c.q)}</div>` : ""}</div>
    <div class="oval">${img(ctx, c.img, c.pos, c.zoom)}</div></header>
  <section class="log">${log}</section>
  ${ctx.has(c.q2) ? `<footer class="foot"><p class="qtxt">“${ctx.qt(c.q2)}”</p><cite>${ctx.cite(c.q2)}</cite></footer>` : ""}
  <div class="credit">${credit(ctx, [c.img])}</div>
</main>`;
    return [D().styles.journal, body, false];
  }

  // Ruler
  function ruler(ctx) {
    const t = ctx.cfg, c = t.picks.ruler, N = ctx.N, S = ctx.S;
    const p = Math.max(Math.ceil(N / 7), Math.min(15, N)), R = Math.ceil(N / p);
    const cellW = 184 / p, rowH = (297 - 148 - 4 - 14 - 9) / R;
    const fs = clamp(Math.min(cellW * 0.95, rowH * 0.9), 5.5, 12), b = Math.min(cellW * 0.55, rowH * 0.3, 6);
    ctx.dyn += `\n  .rrow { grid-template-columns: repeat(${p}, ${r2(cellW)}mm); }\n  .tk .d { font-size: calc(${r2(fs)}pt * var(--num-scale)); }\n  .tk .b { width: ${r2(b)}mm; height: ${r2(b)}mm; }` +
      (cellW < 7 ? "\n  .tk .w { display: none; }" : "");
    const dl = allDays(ctx);
    let rows = "";
    for (let r = 0; r < R; r++) {
      const part = dl.slice(r * p, r * p + p);
      let tks = "";
      part.forEach(([n, d]) => {
        const cls = ["tk"];
        if (wday(d) === 0) cls.push("mon");
        if (wday(d) >= 5) cls.push("we");
        if (ctx.rest(d)) cls.push("rest");
        if (n === N) cls.push("final");
        const m = firstMark(n, d) ? `<span class="m">${ctx.mon(d.getUTCMonth() + 1)}</span>` : "";
        tks += `<div class="${cls.join(" ")}">${m}<span class="d">${d.getUTCDate()}</span><span class="w">${ctx.wd(wday(d))}</span><span class="b"></span></div>`;
      });
      rows += `<div class="rrow"${part.length < p ? ` style="width:${r2(part.length * cellW)}mm"` : ""}>${tks}</div>`;
    }
    const L = ctx.has(c.q) ? ctx.qlen(c.q) : 0;
    const big = L < 60 ? 26 : L < 110 ? 21 : 17;
    const body = `<main class="page y4">
  <section class="hero">${img(ctx, c.img, c.pos, c.zoom)}<div class="shade"></div>
    <div class="tt">${headBlock(ctx, S.nDays(N))}</div>
    ${ctx.has(c.q) ? `<div class="big"><p class="qtxt" style="font-size:calc(${big}pt * var(--q-scale))">“${ctx.qt(c.q)}”</p><cite>${ctx.cite(c.q)}</cite></div>` : ""}
  </section>
  <section class="ruler">${rows}</section>
  ${ctx.has(c.q2) ? `<footer class="foot"><p class="qtxt">“${ctx.qt(c.q2)}”</p><cite>${ctx.cite(c.q2)}</cite></footer>` : ""}
  <div class="credit">${credit(ctx, [c.img])}</div>
</main>`;
    return [D().styles.ruler, body, false];
  }

  // A Year: up to thirteen small months on one page, for periods of up to a year. A painting band
  // under the title is optional (plain themes print none), and so is a line under every month.
  function yearLayout(ctx) {
    const t = ctx.cfg, c = t.picks.year, k = ctx.months.length, S = ctx.S;
    const note = ctx.t(c.note || "").trim(), hasImg = !!c.img, hasQ2 = ctx.has(c.q2);
    const free = 297 - 20 - 31 - (hasImg ? 46 : 0) - (hasQ2 ? 19 : 0) - (hasImg ? 5 : 0) - 6;
    const noteH = note ? 5.5 : 0, chrome = 6.4 + 4 + noteH;
    // the number of columns that gives the largest days
    let best = null;
    for (let cols = 2; cols <= 4; cols++) {
      const R = Math.ceil(k / cols), W = (184 - (cols - 1) * 6) / cols;
      const row = Math.min(W / 7, ((free - (R - 1) * 4) / R - chrome) / 6);
      if (!best || row > best.row + 0.05) best = { cols, R, row };
    }
    const row = Math.min(9, best.row), ring = row * 0.8;
    ctx.dyn += `
  .yr { grid-template-columns: repeat(${best.cols}, 1fr); }
  .yr .grid { grid-auto-rows: ${r2(row)}mm; height: ${r2(row * 6)}mm; align-content: start; }
  ${ringCss(".yr .ring", ring, 11.5, 10)}` +
      `
  .yr .wd span { font-size: ${r2(clamp(row * 0.78, 4.2, 6))}pt; }`;
    let months = "";
    ctx.months.forEach(([y, m], i) => {
      const cells = monthGrid(ctx, y, m, (d, ix, cls) => `<div class="${cls.join(" ")}"><span class="ring">${d}</span></div>`);
      const yr = i === 0 || m === 1 ? `<small>${y}</small>` : "";
      months += `<div class="ym"><div class="yh"><b>${ctx.mon(m)}</b>${yr}</div>${wdRow(ctx)}<div class="grid">${cells}</div>` +
        (note ? `<div class="yn"><span>${textHtml(note)}</span></div>` : "") + "</div>";
    });
    const top = ctx.has(c.q) ? `<figure class="opener">${qblock(ctx, c.q)}</figure>` : "";
    const band = hasImg ? `<div class="band">${img(ctx, c.img, c.pos, c.zoom)}</div>` : "";
    const body = `<main class="page y6">
  <header class="top"><div>${headBlock(ctx, S.nDays(ctx.N))}</div>${top}</header>
  ${band}
  <section class="yr">${months}</section>
  ${hasQ2 ? `<footer class="motto"><p class="qtxt">“${ctx.qt(c.q2)}”</p><cite>${ctx.cite(c.q2)}</cite></footer>` : ""}
  ${hasImg ? `<div class="credit">${credit(ctx, [c.img])}</div>` : ""}
</main>`;
    return [D().styles.year, body, false];
  }

  // Painting and Calendar: a large painting on top, the title with one quote, and the months side by
  // side as plain calendars, each with a quote of its own. Plain on purpose: the painting brings the
  // colour.
  function framed(ctx) {
    const t = ctx.cfg, c = t.picks.framed, k = ctx.months.length, S = ctx.S;
    const cols = k === 4 ? 2 : Math.min(k, 3), R = Math.ceil(k / cols);
    const hasMQ = (c.qs || []).slice(0, k).some(ctx.has);
    // the days as large as the width allows (and not too tall), then the painting takes the rest
    const W = (182 - (cols - 1) * 8) / cols;
    const row = Math.min(W / 7, R > 1 ? 7.2 : 9.5);
    const monthsH = R * (10 + 6 * row + (hasMQ ? 18 : 0)) + (R - 1) * 7;
    const imgH = clamp(297 - 22 - 6 - 30 - 12 - monthsH, 70, 160);
    ctx.dyn += `\n  .fr .art { height: ${imgH}mm; }\n  .fr .cal { grid-template-columns: repeat(${cols}, 1fr); }` +
      `\n  .fr .grid { grid-auto-rows: ${r2(row)}mm; }\n  ${ringCss(".fr .ring", row * 0.8, 11.5, 10)}`;
    let months = "";
    ctx.months.forEach(([y, m], i) => {
      const cells = monthGrid(ctx, y, m, (d, ix, cls) => `<div class="${cls.join(" ")}"><span class="ring">${d}</span></div>`, 42);
      const q = (c.qs || [])[i];
      months += `<div class="fm"><div class="fh"><b>${ctx.mon(m)}</b><small>${y}</small></div>${wdRow(ctx)}<div class="grid">${cells}</div>` +
        (ctx.has(q) ? `<div class="mq">${qblock(ctx, q)}</div>` : "") + "</div>";
    });
    const body = `<main class="page fr">
  <figure class="art">${img(ctx, c.img, c.pos, c.zoom)}</figure>
  <div class="credit">${credit(ctx, [c.img])}</div>
  <header class="head"><div>${headBlock(ctx, S.nDays(ctx.N))}</div>${ctx.has(c.q) ? `<figure class="gq">${qblock(ctx, c.q)}</figure>` : ""}</header>
  <section class="cal">${months}</section>
</main>`;
    return [D().styles.framed, body, false];
  }

  // Bookmarks
  function bookmarks(ctx) {
    const t = ctx.cfg, c = t.picks.bookmarks, k = ctx.months.length, N = ctx.N, S = ctx.S;
    const colW = (186 - (k - 1) * 6) / k;
    const pic = clamp(colW * 1.15, 40, 74);
    const lists = ctx.months.map(([y, m]) => {
      const out = [];
      for (let d = 1; d <= dim(y, m); d++) { const n = ctx.idxOf(utc(y, m, d)); if (n >= 1 && n <= N) out.push([n, utc(y, m, d)]); }
      return out;
    });
    const maxRows = Math.max(...lists.map(l => l.length));
    const hasQ = (c.quotes || []).some(ctx.has);
    const avail = 297 - 18 - 24 - 5 - 7 - 4.8 - pic - 9 - (hasQ ? (k >= 4 ? 22 : 20) : 2);
    const rowH = Math.min(6, avail / maxRows), bx = Math.min(3.4, rowH * 0.7);
    ctx.dyn += `\n  .marks { grid-template-columns: repeat(${k}, 1fr); }\n  .bm .pic { height: ${r2(pic)}mm; }\n  .bm .list { grid-auto-rows: minmax(0, ${r2(rowH)}mm); --bx: ${r2(bx)}mm; }
  .bm .r .d { font-size: calc(${r2(clamp(rowH * 1.45, 5.5, 9))}pt * var(--num-scale)); }` + (colW < 40 ? "\n  .bm .pq .qtxt { font-size: calc(7pt * var(--q-scale)); }" : "");
    const keys = [];
    let marks = "";
    ctx.months.forEach(([y, m], i) => {
      const key = monthImg(c, i, m); keys.push(key);
      let rows = "";
      lists[i].forEach(([n, d]) => {
        const cls = ["r"];
        if (wday(d) >= 5) cls.push("we");
        if (ctx.rest(d)) cls.push("rest");
        if (n === N) cls.push("final");
        rows += `<div class="${cls.join(" ")}"><span class="d">${d.getUTCDate()}</span><span class="w">${ctx.wd(wday(d))}</span><span class="b"></span></div>`;
      });
      const q = c.quotes[i];
      marks += `<div class="bm"><span class="hole"></span>
      <div class="pic">${img(ctx, key, (c.pos || [])[i] || "50% 50%", c.zoom ? c.zoom[i] : undefined)}</div>
      <div class="bh"><b>${ctx.mon(m)}<small>${y}</small></b><span>${ctx.step(i)}${textHtml(ctx.t(c.words[i]))}</span></div>
      <div class="list">${rows}</div>
      ${ctx.has(q) ? `<div class="pq">${qblock(ctx, q)}</div>` : ""}
    </div>`;
    });
    const body = `<main class="page y5">
  <header class="top"><div>${headBlock(ctx, S.bookmarks(k))}</div>
    ${ctx.has(c.top) ? `<figure class="opener">${qblock(ctx, c.top)}</figure>` : ""}</header>
  <section class="marks">${marks}</section>
  <div class="credit">${credit(ctx, keys)}</div>
</main>`;
    return [D().styles.bookmarks, body, false];
  }

  // ------------------------------------------------------------ Ten more layouts
  // A day's classes: weekend, rest day, the 1st of a month, the last day
  function dayCls(ctx, n, d, base) {
    const cls = [base];
    if (wday(d) >= 5) cls.push("we");
    if (ctx.rest(d)) cls.push("rest");
    if (d.getUTCDate() === 1) cls.push("mstart");
    if (n === ctx.N) cls.push("final");
    return cls.join(" ");
  }
  const monTag = (ctx, n, d) => firstMark(n, d) ? `<span class="tag">${ctx.mon3(d.getUTCMonth() + 1)}</span>` : "";
  // A day box like the Cover's: the month on its first day, the date, the weekday
  const dayBox = (ctx, n, d, base) =>
    `<div class="${dayCls(ctx, n, d, base || "cell")}">${monTag(ctx, n, d)}${d.getUTCDate()}<span class="wk">${ctx.wd(wday(d))}</span></div>`;
  // A day mark (the ring of the month calendars) with its date in it
  const dayRing = (ctx, n, d, base, style) =>
    `<div class="${dayCls(ctx, n, d, base || "dm")}"${style ? ` style="${style}"` : ""}>${monTag(ctx, n, d)}<span class="ring">${d.getUTCDate()}</span></div>`;
  // The period's days on Monday-first weeks: blanks before the first day
  function weekCells(ctx, cell) {
    const off = wday(ctx.start);
    let s = "";
    for (let i = 0; i < off; i++) s += '<div class="blank"></div>';
    allDays(ctx).forEach(([n, d]) => { s += cell(n, d); });
    return { html: s, rows: Math.ceil((off + ctx.N) / 7), off };
  }
  // The days of each month in the period: [[y, m, [[n, date], ...]], ...]
  function daysByMonth(ctx) {
    const out = [];
    allDays(ctx).forEach(([n, d]) => {
      const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, last = out[out.length - 1];
      if (last && last[0] === y && last[1] === m) last[2].push([n, d]); else out.push([y, m, [[n, d]]]);
    });
    return out;
  }
  const qfig = (ctx, q, cls) => ctx.has(q) ? `<figure class="${cls}">${qblock(ctx, q)}</figure>` : "";
  // A quote's type size from its length: [short, medium, long, longer] in pt
  const qsize = (ctx, q, sizes) => { const L = ctx.qlen(q); return L < 60 ? sizes[0] : L < 110 ? sizes[1] : L < 170 ? sizes[2] : sizes[3]; };

  // Front Page: a newspaper's front page. The title is the masthead, a quote the headline, the
  // painting (if any) the photograph; the days run down a narrow column on the right.
  function newspaper(ctx) {
    const t = ctx.cfg, c = t.picks.newspaper, S = ctx.S;
    const hasImg = !!c.img;
    const g = weekCells(ctx, (n, d) => dayBox(ctx, n, d));
    const cell = Math.min(8.1, (150 - (g.rows - 1) * 0.9) / g.rows);
    ctx.dyn += `\n  .np .cells { grid-auto-rows: ${r2(cell)}mm; }\n  .np .cell { font-size: calc(${r2(cell * 1.08)}pt * var(--num-scale)); }`;
    // the first article opens with a drop cap, when its quote starts with a letter
    const arts = (c.quotes || []).filter(ctx.has).map((q, i) => `<article><p class="qtxt${i === 0 && /^\p{L}/u.test(ctx.qt(q)) ? " dc" : ""}">“${ctx.qt(q)}”</p><cite>${ctx.cite(q)}</cite></article>`).join("");
    const head = ctx.has(c.q) ? `
  <section class="lead"><p class="hl" style="font-size: calc(${qsize(ctx, c.q, [27, 22, 18, 15])}pt * var(--q-scale))">${ctx.qt(c.q)}</p><cite>${ctx.cite(c.q)}</cite></section>` : "";
    const body = `<main class="page np">
  <header class="mast">
    <div class="dl"><span>${esc(ctx.rangePlain)}</span><span class="kicker">${textHtml(ctx.t(t.kicker))}</span><span>${esc(S.nDays(ctx.N))}</span></div>
    <h1>${titleHtml(ctx.t(t.title))}</h1>
  </header>${head}
  <section class="cols${hasImg ? "" : " noimg"}">
    <div class="main">${hasImg ? `<figure class="photo">${img(ctx, c.img, c.pos, c.zoom)}</figure><div class="credit">${credit(ctx, [c.img])}</div>` : ""}<div class="arts">${arts}</div></div>
    <aside class="days"><div class="dh">${esc(S.nDays(ctx.N))}</div>${wdRow(ctx)}<div class="cells">${g.html}</div><p class="hint">${esc(S.boxHint)}</p></aside>
  </section>
</main>`;
    return [D().styles.newspaper, body, false];
  }

  // Hanging Scroll: a long scroll down the middle of the page, the painting on it and the days below
  // in columns of a week, read from right to left; the title runs down the left margin.
  function scroll(ctx) {
    const t = ctx.cfg, c = t.picks.scroll, S = ctx.S;
    const g = weekCells(ctx, (n, d) => dayRing(ctx, n, d));
    const cols = g.rows, inner = 104;
    const s = Math.min(12, (inner - 8 - (cols - 1) * 0.8) / cols);
    const daysH = 7 * s + 6 * 0.8;
    const qH = ctx.has(c.q) ? 24 : 0;
    const artH = clamp(297 - 20 - 12 - 22 - daysH - qH - 16, 60, 160);
    ctx.dyn += `\n  .sc .wks { grid-template-rows: repeat(7, ${r2(s)}mm); grid-auto-columns: ${r2(s)}mm; }` +
      `\n  .sc .art { height: ${r2(artH)}mm; }\n  ${ringCss(".sc .ring", s * 0.86, 11.5, 10)}` +
      `\n  .sc .wdv span { height: ${r2(s)}mm; }`;
    const wdv = '<div class="wdv">' + [0, 1, 2, 3, 4, 5, 6].map(i => `<span class="${i >= 5 ? "we" : ""}">${ctx.wd(i)}</span>`).join("") + "</div>";
    const body = `<main class="page sc">
  <div class="vt"><h1>${titleHtml(ctx.t(t.title))}</h1></div>
  <section class="roll">
    <div class="rod"></div>
    <div class="mount">
      <figure class="art">${img(ctx, c.img, c.pos, c.zoom)}</figure>
      ${qfig(ctx, c.q, "sq")}
      <div class="dwrap"><div class="wks">${g.html}</div>${wdv}</div>
    </div>
    <div class="rod"></div>
  </section>
  <div class="vr"><span class="kicker">${textHtml(ctx.t(t.kicker))}</span><span class="range">${esc(ctx.rangePlain)} · ${esc(S.nDays(ctx.N))}</span></div>
  <div class="credit">${credit(ctx, [c.img])}</div>
</main>`;
    return [D().styles.scroll, body, false];
  }

  // Heat Map (landscape): up to a year at a glance, a column for every week and a square for every
  // day, the weeks running on without a break between months. More than half a year goes in two bands.
  function heatmap(ctx) {
    const t = ctx.cfg, c = t.picks.heatmap, S = ctx.S;
    const off = wday(ctx.start), cols = Math.ceil((off + ctx.N) / 7);
    const bands = cols > 27 ? 2 : 1, per = Math.ceil(cols / bands);
    const gap = per > 20 ? 0.8 : 1.2, W = 297 - 26 - 12, Hm = (ctx.has(c.q2) ? 104 : 112) - (bands - 1) * 7;
    const s = Math.min(13, (W - (per - 1) * gap) / per, (Hm - bands * (5 + 6 * gap)) / (7 * bands));
    // every slot of the weeks (column after column), a month's name over the week of its first day
    const slots = new Array(cols * 7).fill(null), labels = new Array(cols).fill("");
    allDays(ctx).forEach(([n, d]) => {
      slots[off + n - 1] = `<div class="${dayCls(ctx, n, d, "hc")}">${s >= 5.4 ? d.getUTCDate() : ""}</div>`;
      if (firstMark(n, d)) labels[Math.floor((off + n - 1) / 7)] = ctx.mon3(d.getUTCMonth() + 1);
    });
    ctx.dyn += `\n  .hm .grid7, .hm .mlab { grid-template-columns: repeat(${per}, ${r2(s)}mm); column-gap: ${gap}mm; }` +
      `\n  .hm .grid7, .hm .wdl { grid-template-rows: repeat(7, ${r2(s)}mm); row-gap: ${gap}mm; }` +
      `\n  .hm .hc { font-size: calc(${r2(Math.min(10, s * 0.82))}pt * var(--num-scale)); }` +
      `\n  .hm .wdl span { font-size: ${r2(clamp(s * 0.9, 4.6, 6.5))}pt; }`;
    const wdl = '<div class="wdl">' + [0, 1, 2, 3, 4, 5, 6].map(i => `<span class="${i >= 5 ? "we" : ""}">${ctx.wd(i)}</span>`).join("") + "</div>";
    let map = "";
    for (let b = 0; b < bands; b++) {
      const cells = slots.slice(b * per * 7, (b + 1) * per * 7).map(x => x || '<div class="blank"></div>').join("");
      map += `<div></div><div class="mlab">${labels.slice(b * per, (b + 1) * per).map(l => `<span>${l}</span>`).join("")}</div>${wdl}<div class="grid7">${cells}</div>`;
    }
    const body = `<main class="page hm">
  <header class="top"><div>${headBlock(ctx, S.nDays(ctx.N))}</div>${qfig(ctx, c.q, "tq")}</header>
  <section class="map${bands > 1 ? " two" : ""}">${map}</section>
  <footer class="boxes">
    <div class="box"><b>${esc(S.longest)}</b><span class="blankline"></span></div>
    <div class="box"><b>${esc(S.whyStarted)}</b><span class="blankline"></span><span class="blankline"></span></div>
    ${ctx.has(c.q2) ? `<div class="box q2">${qblock(ctx, c.q2)}</div>` : ""}
  </footer>
</main>`;
    return [D().styles.heatmap, body, true];
  }

  // Year Wheel: a wheel with a slice for every month; in each slice the days run outward in rings.
  // In the middle a round painting, or the number of days.
  function wheel(ctx) {
    const t = ctx.cfg, c = t.picks.wheel, S = ctx.S;
    const ms = daysByMonth(ctx), k = ms.length, hasImg = !!c.img;
    const W = 186, R = 92, C = W / 2, rIn = hasImg ? 36 : 26, band = R - 9 - rIn;
    const theta = 2 * Math.PI / k, gapA = Math.min(0.07, theta * 0.08), te = theta - gapA;
    const maxD = Math.max(...ms.map(x => x[2].length));
    let s = 14, caps = [];
    for (; s > 2.4; s -= 0.1) {
      const rings = Math.floor(band / s);
      caps = [];
      for (let j = 0; j < rings; j++) caps.push(Math.max(1, Math.floor((rIn + (j + 0.5) * s) * te / s)));
      if (caps.reduce((a, b) => a + b, 0) >= maxD) break;
    }
    const m = s * 0.84;
    ctx.dyn += `\n  ${ringCss(".wh .ring", m, 11.5, 10)}\n  .wh .dm { width: ${r2(m)}mm; height: ${r2(m)}mm; }`;
    let marks = "", lines = "", names = "";
    const at = (r, a) => [C + r * Math.sin(a), C - r * Math.cos(a)];
    ms.forEach(([y, mo, days], i) => {
      const a0 = i * theta + gapA / 2;
      let di = 0;
      caps.forEach((cap, j) => {
        const n = Math.min(cap, days.length - di);
        if (n <= 0) return;
        const r = rIn + (j + 0.5) * s;
        for (let q = 0; q < n; q++, di++) {
          const [x, yy] = at(r, a0 + (q + 0.5) * te / cap);
          const [dn, dd] = days[di];
          marks += dayRing(ctx, dn, dd, "dm", `left:${r2(x - m / 2)}mm;top:${r2(yy - m / 2)}mm`);
        }
      });
      const [x1, y1] = at(rIn, i * theta), [x2, y2] = at(R - 8, i * theta);
      if (k > 1) lines += `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}"/>`;
      const [nx, ny] = at(R - 3.6, i * theta + theta / 2);
      names += `<span class="mn" style="left:${r2(nx)}mm;top:${r2(ny)}mm">${ctx.mon(mo)}</span>`;
    });
    const centre = hasImg ? `<div class="disc" style="width:${r2(2 * rIn - 4)}mm;height:${r2(2 * rIn - 4)}mm">${img(ctx, c.img, c.pos, c.zoom)}</div>`
      : `<div class="hub"><b>${ctx.N}</b><span>${esc(S.sealDays(ctx.N))}</span></div>`;
    const body = `<main class="page wh">
  <header class="top"><div>${headBlock(ctx, S.nDays(ctx.N))}</div>${qfig(ctx, c.q, "tq")}</header>
  <section class="wheel">
    <svg viewBox="0 0 ${W} ${W}" aria-hidden="true"><circle cx="${C}" cy="${C}" r="${R - 8}"/><circle cx="${C}" cy="${C}" r="${rIn}"/>${lines}</svg>
    ${centre}${marks}${names}
  </section>
  ${ctx.has(c.q2) ? `<footer class="motto"><p class="qtxt">“${ctx.qt(c.q2)}”</p><cite>${ctx.cite(c.q2)}</cite></footer>` : ""}
  ${hasImg ? `<div class="credit">${credit(ctx, [c.img])}</div>` : ""}
</main>`;
    return [D().styles.wheel, body, false];
  }

  // Illuminated Frame: the painting in the middle of the page, the title in a cartouche above it; the
  // days are the cells of the decorated border around the painting, clockwise from the top left.
  function illumination(ctx) {
    const t = ctx.cfg, c = t.picks.illumination, S = ctx.S, N = ctx.N;
    const Wo = 176, Ho = ctx.has(c.q) ? 194 : 212;
    let s = 16, nx = 0, ny = 0;
    for (; s > 3; s -= 0.1) {
      nx = Math.floor(Wo / s); ny = Math.floor(Ho / s);
      if (2 * nx + 2 * (ny - 2) >= N) break;
    }
    const fw = nx * s, fh = ny * s;
    // the cells' places, clockwise from the top left corner
    const spots = [];
    for (let i = 0; i < nx; i++) spots.push([i, 0]);
    for (let j = 1; j < ny - 1; j++) spots.push([nx - 1, j]);
    for (let i = nx - 1; i >= 0; i--) spots.push([i, ny - 1]);
    for (let j = ny - 2; j >= 1; j--) spots.push([0, j]);
    const days = allDays(ctx);
    let cells = "";
    spots.forEach(([i, j], q) => {
      const st = `left:${r2(i * s)}mm;top:${r2(j * s)}mm`;
      if (q < N) { const [n, d] = days[q]; cells += dayRing(ctx, n, d, "dm", st); }
      else cells += `<div class="orn" style="${st}"></div>`;
    });
    ctx.dyn += `\n  .il .frame { width: ${r2(fw)}mm; height: ${r2(fh)}mm; }\n  .il .dm, .il .orn { width: ${r2(s)}mm; height: ${r2(s)}mm; }` +
      `\n  ${ringCss(".il .ring", s * 0.8, 11.5, 10)}\n  .il .panel { inset: ${r2(s + 1.4)}mm; }`;
    const body = `<main class="page il">
  <header class="cart">${headBlock(ctx, S.nDays(N))}</header>
  <section class="frame">${cells}<div class="panel"><figure class="art">${img(ctx, c.img, c.pos, c.zoom)}</figure></div></section>
  ${qfig(ctx, c.q, "fq")}
  <div class="credit">${credit(ctx, [c.img])}</div>
</main>`;
    return [D().styles.illumination, body, false];
  }

  // Weekly Cards: eight cards to cut out, a week on each (seven days, a short quote, a line for notes)
  function weekCards(ctx) {
    const t = ctx.cfg, c = t.picks["week-cards"], S = ctx.S;
    const days = allDays(ctx), nc = Math.ceil(ctx.N / 7);
    let cards = "";
    for (let i = 0; i < 8; i++) {
      if (i >= nc) { cards += '<div class="card none"></div>'; continue; }
      const wk = days.slice(i * 7, i * 7 + 7);
      const span = `${ctx.dayMonth(wk[0][1])} – ${ctx.dayMonth(wk[wk.length - 1][1])}`;
      const boxes = wk.map(([n, d]) => `<div class="${dayCls(ctx, n, d, "wb")}"><span class="wk">${ctx.wd(wday(d))}</span><span class="ring">${d.getUTCDate()}</span></div>`).join("");
      const q = (c.quotes || [])[i];
      cards += `<div class="card"><div class="ch"><b>${esc(S.weekN(i + 1))}</b><span>${esc(span)}</span></div>` +
        `<div class="wbs">${boxes}</div>${ctx.has(q) ? `<div class="cq">${qblock(ctx, q)}</div>` : '<div class="cq"></div>'}<div class="note"></div></div>`;
    }
    const body = `<main class="page wc">
  <header class="top"><div>${headBlock(ctx, S.nDays(ctx.N))}</div><p class="cut">✂ ${esc(S.cutHint)}</p></header>
  <section class="cards">${cards}</section>
</main>`;
    return [D().styles["week-cards"], body, false];
  }

  // Cross Out the Numbers: one quote as large as a poster; below it no boxes, only the dates, large,
  // to strike through one by one.
  function strike(ctx) {
    const t = ctx.cfg, c = t.picks.strike, S = ctx.S;
    const g = weekCells(ctx, (n, d) => `<div class="${dayCls(ctx, n, d, "nm")}">${monTag(ctx, n, d)}<span class="n">${d.getUTCDate()}</span></div>`);
    // the dates take a little over half the page; the poster is centred in the rest
    const row = Math.min(17, ((ctx.has(c.q) ? 152 : 205) - (g.rows - 1) * 1) / g.rows);
    ctx.dyn += `\n  .sn .nums { grid-auto-rows: ${r2(row)}mm; }\n  .sn .nm .n { font-size: calc(${r2(row * 1.75)}pt * var(--num-scale)); }`;
    const poster = ctx.has(c.q) ? `
  <section class="poster"><p class="big" style="font-size: calc(${qsize(ctx, c.q, [40, 31, 24, 19])}pt * var(--q-scale))">${ctx.qt(c.q)}</p><cite>${ctx.cite(c.q)}</cite></section>` : "";
    const body = `<main class="page sn">
  <header class="top">${headBlock(ctx, S.nDays(ctx.N))}</header>${poster}
  <section class="days">${wdRow(ctx)}<div class="nums">${g.html}</div><p class="hint">${esc(S.strikeHint)}</p></section>
</main>`;
    return [D().styles.strike, body, false];
  }

  // Tree: a branch for every month, a leaf for every day; colour the leaves in and the tree greens.
  // The leaves grow in four rows along each branch, two on either side, from the trunk outward.
  function tree(ctx) {
    const t = ctx.cfg, c = t.picks.tree, S = ctx.S;
    const ms = daysByMonth(ctx), k = ms.length;
    const W = 186, H = 212, X = W / 2;
    const bez = (p0, p1, p2) => u => [(1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1]];
    const geo = ms.map((x, i) => {
      const yb = k === 1 ? H * 0.5 : H - 30 - i * ((H - 82) / (k - 1));
      const side = i % 2 === 0 ? -1 : 1;
      const p0 = [X, yb], p1 = [X + side * 40, yb + 2], p2 = [X + side * 84, yb - 30];
      const f = bez(p0, p1, p2);
      return { p0, p1, p2, side, f, L: sampleEven(f, 2).L };
    });
    // the leaf size the most crowded branch allows, leaving the first stretch by the trunk bare
    const sz = Math.min(9.5, ...geo.map((g, i) => (g.L - 8) / Math.ceil(ms[i][2].length / 4) * 0.9));
    ctx.dyn += `\n  .tr .lf { width: ${r2(sz)}mm; height: ${r2(sz)}mm; }\n  .tr .lf .ring { font-size: calc(${r2(sz * 1.05)}pt * var(--num-scale)); }`;
    let paths = `<path class="trunk" d="M${X} ${H} C${X - 2} ${H * 0.6} ${X + 2} ${H * 0.3} ${X} ${geo.length ? Math.min(...geo.map(g => g.p0[1])) - 14 : 20}"/>`;
    let leaves = "", names = "";
    const offs = [0.62, -0.62, 1.72, -1.72];
    geo.forEach((g, i) => {
      const days = ms[i][2], per = Math.ceil(days.length / 4);
      paths += `<path class="branch" d="M${g.p0[0]} ${g.p0[1]} Q${g.p1[0]} ${g.p1[1]} ${g.p2[0]} ${g.p2[1]}"/>`;
      const start = 8 / g.L;   // the bare stretch by the trunk, as a share of the branch
      days.forEach(([n, d], j) => {
        const q = Math.floor(j / 4), u = start + (1 - start) * (q + 0.5) / per;
        const [px, py] = g.f(u), [ax, ay] = g.f(Math.max(0, u - 0.01)), [bx, by] = g.f(Math.min(1, u + 0.01));
        const ang = Math.atan2(by - ay, bx - ax), o = offs[j % 4] * sz;
        const x = px - Math.sin(ang) * o, y = py + Math.cos(ang) * o;
        const rot = ang * 180 / Math.PI + (o > 0 ? 135 : -45);
        leaves += `<div class="${dayCls(ctx, n, d, "lf")}" style="left:${r2(x - sz / 2)}mm;top:${r2(y - sz / 2)}mm"><span class="ring" style="transform:rotate(${r2(rot)}deg)"><b style="transform:rotate(${r2(-rot)}deg)">${d.getUTCDate()}</b></span></div>`;
      });
      const tip = g.p2;
      names += `<span class="mn" style="left:${r2(clamp(tip[0], 14, W - 14))}mm;top:${r2(tip[1] - 2.2 * sz - 3)}mm">${ctx.mon(ms[i][1])}</span>`;
    });
    const body = `<main class="page tr">
  <header class="top"><div>${headBlock(ctx, S.nDays(ctx.N))}</div>${qfig(ctx, c.q, "tq")}</header>
  <section class="tree"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${paths}</svg>${leaves}${names}</section>
  ${ctx.has(c.q2) ? `<footer class="motto"><p class="qtxt">“${ctx.qt(c.q2)}”</p><cite>${ctx.cite(c.q2)}</cite></footer>` : ""}
</main>`;
    return [D().styles.tree, body, false];
  }

  // Stamp Album: every month is a large stamp with its own painting; its days are small stamps
  // beside it.
  function stamps(ctx) {
    const t = ctx.cfg, c = t.picks.stamps, S = ctx.S, k = ctx.months.length;
    const topH = ctx.has(c.top) ? 16 : 0;
    // one or two months: the stamps keep a stamp's shape, and the rows sit in the middle of the page
    const fullH = (297 - 20 - 30 - topH - 8 - (k - 1) * 6) / k, rowH = Math.min(fullH, 105);
    if (rowH < fullH) ctx.dyn += `\n  .sa .srow:first-of-type { margin-top: auto; }`;
    const hasMQ = (c.quotes || []).slice(0, k).some(ctx.has);
    const W = 186 - 62 - 8;
    let maxRows = 0;
    ctx.months.forEach(([y, m]) => { maxRows = Math.max(maxRows, weeks(y, m)); });
    const st = Math.min((W - 6 * 1.6) / 7, (rowH - 9 - (hasMQ ? 15 : 0) - (maxRows - 1) * 1.6) / maxRows);
    const bigW = Math.min(62, (rowH - 8) * 0.78);
    ctx.dyn += `\n  .sa .srow { height: ${r2(rowH)}mm; grid-template-columns: ${r2(bigW)}mm 1fr; }` +
      `\n  .sa .smalls .grid { grid-template-columns: repeat(7, ${r2(st)}mm); grid-auto-rows: ${r2(st)}mm; }` +
      `\n  .sa .smalls .wd { grid-template-columns: repeat(7, ${r2(st)}mm); }` +
      `\n  .sa .st { font-size: calc(${r2(Math.min(14, st * 1.05))}pt * var(--num-scale)); }`;
    let rows = "";
    ctx.months.forEach(([y, m], i) => {
      const cells = monthGrid(ctx, y, m, (d, ix, cls) => `<div class="${cls.join(" ").replace("day", "st")}">${d}</div>`);
      const q = (c.quotes || [])[i];
      rows += `<section class="srow">
    <figure class="big"><div class="pic">${img(ctx, monthImg(c, i, m), (c.pos || [])[i] || "50% 50%", c.zoom ? c.zoom[i] : undefined)}</div>` +
        `<figcaption><b>${ctx.mon(m)}</b><span>${textHtml(ctx.t((c.words || [])[i] || ""))}</span><i>${dim(y, m)}</i></figcaption></figure>
    <div class="smalls"><div class="sh"><b>${ctx.mon(m)}</b><small>${y}</small></div>${wdRow(ctx)}<div class="grid">${cells}</div>${ctx.has(q) ? `<div class="mq">${qblock(ctx, q)}</div>` : ""}</div>
  </section>`;
    });
    const keys = ctx.months.map(([, m], i) => monthImg(c, i, m));
    const body = `<main class="page sa">
  <header class="top">${headBlock(ctx, S.nDays(ctx.N))}</header>
  ${qfig(ctx, c.top, "tq")}
  ${rows}
  <div class="credit">${credit(ctx, keys)}</div>
</main>`;
    return [D().styles.stamps, body, false];
  }

  // Many Habits (landscape): up to five habits in one month, a row for each habit and a column for
  // each day, the total at the end of the row. A habit with no name prints a line to write it on.
  function habits(ctx) {
    const t = ctx.cfg, c = t.picks.habits, S = ctx.S, N = ctx.N;
    const days = allDays(ctx);
    const colW = (297 - 26 - 46 - 16) / N, m = Math.min(8.5, colW * 0.82);
    ctx.dyn += `\n  .hb .row { grid-template-columns: 46mm repeat(${N}, 1fr) 16mm; }\n  ${ringCss(".hb .ring", m, 11.5, 10)}`;
    const head = `<div class="row hd"><span></span>${days.map(([n, d]) => `<span class="${wday(d) >= 5 ? "we" : ""}${ctx.rest(d) ? " rest" : ""}"><small>${ctx.wd(wday(d))}</small>${d.getUTCDate()}</span>`).join("")}<span class="tot">${esc(S.total)}</span></div>`;
    let rows = "";
    for (let i = 0; i < 5; i++) {
      const name = ctx.t((c.words || [])[i] || "").trim();
      rows += `<div class="row hr"><span class="hn">${name ? textHtml(name) : '<i class="blankline"></i>'}</span>` +
        days.map(([n, d]) => `<span class="${dayCls(ctx, n, d, "hd1")}"><i class="ring"></i></span>`).join("") +
        `<span class="tot">/${ctx.P.count}</span></div>`;
    }
    const body = `<main class="page hb">
  <header class="top"><div>${headBlock(ctx, S.nDays(N))}</div>${qfig(ctx, c.q, "tq")}</header>
  <section class="table">${head}${rows}</section>
  ${ctx.has(c.q2) ? `<footer class="motto"><p class="qtxt">“${ctx.qt(c.q2)}”</p><cite>${ctx.cite(c.q2)}</cite></footer>` : ""}
</main>`;
    return [D().styles.habits, body, true];
  }

  const LAYOUTS = {
    monthly, milestones, snake, manifesto, notebook,
    cover, mosaic, rings, "museum-wall": museumWall, triptych,
    "book-of-hours": bookOfHours, "film-strip": filmStrip, spiral, honeycomb, weeks: weeksLayout,
    staircase, journey, journal, ruler, bookmarks, year: yearLayout, framed,
    newspaper, scroll, heatmap, wheel, illumination, "week-cards": weekCards, strike, tree, stamps, habits,
  };

  // opts: { preview, base: url for <base>, prefix: path from the page to the repo root, photos }
  function render(cfg, opts) {
    opts = opts || {};
    const c = normalize(sanitize(deepCopy(cfg)));
    const ctx = context(c, opts);
    const [css, body, landscape] = LAYOUTS[c.layout](ctx);
    return { html: page(ctx, c.layout, css, body, landscape, Object.assign({}, opts)), landscape };
  }

  // A summary of the period for the studio
  function periodInfo(cfg) {
    const P = period(cfg);
    const S = snakeShape(P.N);
    return {
      N: P.N, k: P.k, months: P.months, p: P.p, isDefault: P.isDefault, start: P.start, end: P.end,
      stops: stopsFor(P.N), folds: S.rows - 1, perRow: S.per, on: P.on, count: P.count,
    };
  }

  (G.CHAIN ??= {}).engine = {
    render, deref, REF, TOKENS, presetConfig, styleConfig, styleById, STYLE_FILTERS, styleOrder, pictured, exampleConfig, fontCssFor, FONT_ROLES, derivePicks, quotePool, themeById, layoutById, imagePos, normalize, periodInfo,
    supports, themeImgs, tx, hasLang, sanitize, ROMAN, MIN_DAYS, MAX_DAYS, MAX_MONTHS, HALF_YEAR, DEFAULT_THEME, DEFAULT_LAYOUT, PHOTO,
  };
})(typeof window !== "undefined" ? window : globalThis);
