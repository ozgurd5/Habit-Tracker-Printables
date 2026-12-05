#!/usr/bin/env node
// Downloads the paintings listed in src/data/paintings.js from Wikimedia Commons, 1920 px wide,
// and checks each one's licence on Commons.
//
//   node tools/fetch-paintings.js           # only what is missing
//   node tools/fetch-paintings.js --check   # only check the licences
//
// Output: assets/paintings/<key>.jpg. A drawing (.svg, the flags) comes as Commons' 1920 px PNG
// render, and a .png file as a PNG; both are saved as <key>.png. Then: python tools/make-thumbs.py
// (turns any PNG into the JPG first)
// Commons renders large thumbnails on request, so each file can take a while.
"use strict";
const fs = require("fs"), path = require("path");
const load = require("./load.js");
const C = load();
const OUT = path.join(load.ROOT, "assets", "paintings");
const API = "https://commons.wikimedia.org/w/api.php";
const UA = "dont-break-the-chain/1.0 (printable habit tracker; asset fetch script)";
const checkOnly = process.argv.includes("--check");
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function info(files) {
  const q = new URLSearchParams({ action: "query", format: "json", prop: "imageinfo", iiprop: "url|extmetadata",
    iiurlwidth: "1920", titles: files.map(f => "File:" + f).join("|") });
  const r = await fetch(`${API}?${q}`, { headers: { "User-Agent": UA } });
  const d = await r.json();
  const norm = Object.fromEntries((d.query.normalized || []).map(n => [n.to, n.from]));
  const out = {};
  for (const p of Object.values(d.query.pages)) {
    if (!p.imageinfo) continue;
    const ii = p.imageinfo[0], em = ii.extmetadata || {};
    out[(norm[p.title] || p.title).slice(5)] = { url: ii.thumburl || ii.url, license: (em.LicenseShortName || {}).value || "?" };
  }
  return out;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const entries = Object.entries(C.paintings);
  const found = {};
  for (let i = 0; i < entries.length; i += 40) Object.assign(found, await info(entries.slice(i, i + 40).map(([, p]) => p.file)));
  let bad = 0;
  for (const [key, p] of entries) {
    const f = found[p.file];
    if (!f) { console.log(`${key}: not found on Commons (${p.file})`); bad++; continue; }
    if (!/^(Public domain|CC0)$/.test(f.license)) { console.log(`${key}: licence is "${f.license}"`); bad++; }
    const dst = path.join(OUT, key + ".jpg");
    const svg = /\.(svg|png)$/i.test(p.file);     // a drawing or a PNG: Commons sends a PNG
    if (checkOnly || fs.existsSync(dst)) continue;
    for (let attempt = 1; ; attempt++) {
      try {
        const r = await fetch(f.url, { headers: { "User-Agent": UA } });
        if (!r.ok) throw new Error(String(r.status));
        const buf = Buffer.from(await r.arrayBuffer());
        const png = buf[0] === 0x89 && buf[1] === 0x50, jpg = buf[0] === 0xff && buf[1] === 0xd8;
        if (svg ? !png : !jpg) throw new Error(svg ? "not a PNG render" : "not a JPEG");
        fs.writeFileSync(svg ? dst.replace(/\.jpg$/, ".png") : dst, buf);
        console.log(`${key}: ${Math.round(buf.length / 1024)} KB`);
        break;
      } catch (e) {
        if (attempt === 3) throw new Error(`${key}: ${e.message}`);
        await sleep(3000 * attempt);
      }
    }
    await sleep(500);
  }
  console.log(bad ? `${bad} problem(s)` : `all ${entries.length} paintings are public domain or CC0`);
  if (bad) process.exit(1);
})().catch(e => { console.error(e.message); process.exit(1); });
