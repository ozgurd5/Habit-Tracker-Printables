#!/usr/bin/env node
// Smoke test: checks the data and renders every theme × layout and every ready-made style in every
// language and a range of periods, looking for missing data, "undefined"/"NaN" in the output and
// untranslated text.
//
//   node tools/check.js
"use strict";
const fs = require("fs"), path = require("path");
const load = require("./load.js");
const ROOT = path.dirname(__dirname);
const C = load();
const E = C.engine;
const errors = [];
const fail = m => errors.push(m);

// ---------------------------------------------------------------- data
const LANGS = Object.keys(C.i18n);
const hasLangs = (v, what) => {
  if (typeof v === "string") return;
  for (const l of LANGS) if (!v || typeof v[l] !== "string" || !v[l]) fail(`${what}: missing ${l}`);
};
for (const [id, q] of Object.entries(C.quotes)) { hasLangs(q.text, `quote ${id} text`); hasLangs(q.source, `quote ${id} source`); hasLangs(q.author, `quote ${id} author`); }
for (const [k, p] of Object.entries(C.paintings)) {
  hasLangs(p.title, `painting ${k}`); hasLangs(p.artist, `painting ${k} artist`);
  for (const dir of ["paintings", "thumbs"]) if (!fs.existsSync(path.join(ROOT, "assets", dir, k + ".jpg"))) fail(`missing assets/${dir}/${k}.jpg`);
  if (!/^(Public domain|CC0)$/.test(p.license)) fail(`painting ${k}: licence ${p.license}`);
}
for (const l of C.layouts) { hasLangs(l.name, `layout ${l.id}`); hasLangs(l.desc, `layout ${l.id} desc`); if (!C.styles[l.id]) fail(`no styles for ${l.id}`); }
for (const t of C.themes) {
  for (const f of ["name", "desc", "title", "kicker"]) hasLangs(t[f], `theme ${t.id} ${f}`);
  if (!fs.existsSync(path.join(ROOT, "assets", "fonts", t.id + ".css"))) fail(`missing assets/fonts/${t.id}.css`);
  for (const [lid, p] of Object.entries(t.picks)) {
    if (!E.layoutById(lid)) fail(`theme ${t.id}: unknown layout ${lid}`);
    const json = JSON.stringify(p);
    for (const m of json.matchAll(/"(?:img|imgs)":(\[[^\]]*\]|"[^"]*")/g))
      for (const k of [].concat(JSON.parse(m[1]))) if (!C.paintings[k]) fail(`theme ${t.id}/${lid}: unknown painting ${k}`);
  }
  for (const id of E.quotePool(t)) if (!C.quotes[id]) fail(`theme ${t.id}: unknown quote ${id}`);
  const hl = t.picks.manifesto && t.picks.manifesto.hl;
  if (hl) for (const l of LANGS) if (!E.tx(C.quotes[t.picks.manifesto.hero].text, l).includes(E.tx(hl, l))) fail(`theme ${t.id}: highlight (${l}) not in its quote`);
}
const presetIds = new Set();
for (const st of C.presets) {
  if (presetIds.has(st.id)) fail(`style ${st.id}: id used twice`);
  presetIds.add(st.id);
  for (const f of ["name", "desc"]) hasLangs(st[f], `style ${st.id} ${f}`);
  if (!C.themes.some(t => t.id === st.theme)) fail(`style ${st.id}: unknown theme ${st.theme}`);
  if (!E.layoutById(st.layout) || E.layoutById(st.layout).id !== st.layout) fail(`style ${st.id}: unknown layout ${st.layout}`);
  for (const [k, v] of Object.entries(st.vars || {})) {
    if (!/^[a-z0-9-]+$/.test(k) || /[<>{}]/.test(v)) fail(`style ${st.id}: bad var ${k}`);
    const fam = /^"([^"]+)"/.exec(v);
    if (fam && ["display", "display-alt", "serif", "sans", "num"].includes(k) && !C.fonts.some(f => f.family === fam[1])) fail(`style ${st.id}: unknown font ${fam[1]}`);
  }
  for (const l of LANGS) if (!fs.existsSync(path.join(ROOT, "assets", "presets", l, st.id + ".jpg"))) fail(`missing assets/presets/${l}/${st.id}.jpg: run python tools/render-presets.py ${st.id}`);
}
const exGroups = C.exampleGroups || {};
for (const ex of C.examples) {
  if (ex.style ? !E.styleById(ex.style) : !(C.themes.some(t => t.id === ex.theme) && E.layoutById(ex.layout)))
    fail(`example ${ex.slug}: unknown style, or theme and layout`);
  if (!exGroups[ex.group]) fail(`example ${ex.slug}: unknown group ${ex.group}`);
  for (const f of ["name", "note"]) hasLangs(ex[f], `example ${ex.slug} ${f}`);
  const json = JSON.stringify(ex.changes || {});
  for (const m of json.matchAll(/"(?:img|imgs)":(\[[^\]]*\]|"[^"]*")/g))
    for (const k of [].concat(JSON.parse(m[1]))) if (k && !C.paintings[k]) fail(`example ${ex.slug}: unknown painting ${k}`);
}
for (const g of Object.values(exGroups)) hasLangs(g, "example group");
for (const [old, slug] of Object.entries(C.exampleAliases || {}))
  if (!C.examples.some(e => e.slug === slug) || C.examples.some(e => e.slug === old)) fail(`example alias ${old} -> ${slug}`);
for (const f of C.fonts) if (!fs.existsSync(path.join(ROOT, "assets", "fonts", f.file + ".css"))) fail(`font ${f.family}: missing ${f.file}.css`);
const uiKeys = new Set(Object.keys(C.i18n.en.ui));
for (const l of LANGS) for (const k of uiKeys) if (!(k in C.i18n[l].ui)) fail(`i18n ${l}: missing ui.${k}`);
for (const l of LANGS) for (const k of Object.keys(C.i18n.en.page)) if (!(k in C.i18n[l].page)) fail(`i18n ${l}: missing page.${k}`);

// ---------------------------------------------------------------- rendering
const PERIODS = [
  { mode: "months", y: 2026, m: 12, count: 3 },
  { mode: "months", y: 2027, m: 2, count: 1 },
  { mode: "months", y: 2027, m: 1, count: 4 },
  { mode: "months", y: 2027, m: 1, count: 6 },
  { mode: "days", y: 2027, m: 1, d: 13, days: 14 },
  { mode: "days", y: 2027, m: 3, d: 9, days: 66 },
  { mode: "days", y: 2027, m: 5, d: 20, days: 186 },
  { mode: "months", y: 2027, m: 1, count: 12 },
  { mode: "days", y: 2027, m: 5, d: 20, days: 366 },
];
// the same periods with a schedule: certain weekdays, a weekly goal, days of the month, every n days
const ONS = [{ type: "weekdays", days: [0, 2, 4] }, { type: "weekly", times: 3 }, { type: "monthdays", days: [1, 15, 31] }, { type: "every", n: 3 }];
PERIODS.push(...ONS.map((on, i) => Object.assign({}, PERIODS[[0, 2, 5, 6][i]], { on })), Object.assign({}, PERIODS[7], { on: ONS[0] }));
const TURKISH = /[ğüşıöçĞÜŞİÖÇ]/;
let n = 0;
for (const t of C.themes) for (const l of C.layouts) for (const lang of LANGS) for (const period of PERIODS) {
  const cfg = E.presetConfig(t.id, l.id, lang);
  cfg.period = Object.assign({ d: 1, count: 3, days: 90 }, period);
  E.normalize(cfg);
  if (!E.supports(cfg, l.id).ok) continue;
  let html;
  try { html = E.render(cfg, { prefix: "" }).html; } catch (e) { fail(`${t.id}/${l.id}/${lang}: ${e.stack.split("\n").slice(0, 2).join(" ")}`); continue; }
  n++;
  const body = html.slice(html.indexOf("<body>"));
  if (/undefined|NaN|\[object Object\]/.test(body)) fail(`${t.id}/${l.id}/${lang}/${JSON.stringify(period)}: ${body.match(/.{0,60}(undefined|NaN|\[object Object\]).{0,30}/)[0]}`);
  // English pages must not carry Turkish text (painter and place names aside)
  if (lang === "en") {
    const text = body.replace(/<[^>]+>/g, " ").replace(/Hammershøi|Rügen|Böcklin|Dürer|Très|Rhône/g, "");
    const m = text.match(new RegExp(`\\S*${TURKISH.source}\\S*`));
    if (m) fail(`${t.id}/${l.id}/en: Turkish text "${m[0]}"`);
  }
}
for (const st of C.presets) for (const lang of LANGS) for (const period of PERIODS) {
  const cfg = E.styleConfig(st, lang);
  cfg.period = Object.assign({ d: 1, count: 3, days: 90 }, period);
  E.normalize(cfg);
  if (!E.supports(cfg, st.layout).ok) continue;
  let html;
  try { html = E.render(cfg, { prefix: "" }).html; } catch (e) { fail(`style ${st.id}/${lang}: ${e.stack.split("\n").slice(0, 2).join(" ")}`); continue; }
  n++;
  const body = html.slice(html.indexOf("<body>"));
  if (/undefined|NaN|\[object Object\]/.test(body)) fail(`style ${st.id}/${lang}/${JSON.stringify(period)}: undefined or NaN`);
}
// the printed examples must match what the engine makes now
for (const ex of C.examples) for (const lang of LANGS) {
  const c = E.exampleConfig(ex, lang);
  if (!E.supports(c, c.layout).ok) { fail(`example ${ex.slug}: layout does not support its period`); continue; }
  const file = path.join(ROOT, "examples", lang, ex.slug + ".html");
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== E.render(c, load.exampleOpts(lang, ex.slug)).html)
    fail(`examples/${lang}/${ex.slug}.html is out of date: run node tools/build-examples.js`);
}

if (errors.length) {
  console.error(errors.slice(0, 40).join("\n"));
  console.error(`\n${errors.length} problem(s)`);
  process.exit(1);
}
console.log(`ok: ${C.presets.length} styles, ${C.themes.length} themes, ${C.layouts.length} layouts, ${Object.keys(C.quotes).length} quotes, ` +
  `${Object.keys(C.paintings).length} paintings; ${n} pages rendered in ${LANGS.join(" + ")}`);
