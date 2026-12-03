#!/usr/bin/env node
// Downloads each theme's Google Fonts into assets/fonts/, with each family's licence.
//
//   node tools/fetch-fonts.js            # only what is missing
//   node tools/fetch-fonts.js --force    # download everything again
//
// Output: assets/fonts/<theme-id>.css (+ .woff2 files) and assets/fonts/licenses/<family>.txt.
// Only the latin and latin-ext subsets are kept (latin-ext covers Turkish).
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const load = require("./load.js");
const C = load();
const OUT = path.join(load.ROOT, "assets", "fonts");
const LIC = path.join(OUT, "licenses");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const KEEP = new Set(["latin", "latin-ext"]);
const force = process.argv.includes("--force");

async function get(url, binary) {
  const r = await fetch(url, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return binary ? Buffer.from(await r.arrayBuffer()) : r.text();
}

(async () => {
  fs.mkdirSync(LIC, { recursive: true });
  let bytes = 0;
  for (const t of C.themes) {
    const cssPath = path.join(OUT, t.id + ".css");
    if (!force && fs.existsSync(cssPath)) continue;
    const css = await get(`https://fonts.googleapis.com/css2?${t.googleFonts}&display=swap`);
    const kept = [];
    for (const [, subset, block] of css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*(@font-face\s*{[^}]*})/g)) {
      if (!KEEP.has(subset)) continue;
      const url = block.match(/url\((https:\/\/[^)]+)\)/)[1];
      const name = crypto.createHash("sha1").update(url).digest("hex").slice(0, 12) + ".woff2";
      if (!fs.existsSync(path.join(OUT, name))) {
        const data = await get(url, true);
        fs.writeFileSync(path.join(OUT, name), data);
        bytes += data.length;
      }
      kept.push(`/* ${subset} */\n` + block.replace(url, name));
    }
    if (!kept.length) throw new Error(`${t.id}: no fonts found`);
    fs.writeFileSync(cssPath, `/* ${t.id} theme fonts, downloaded from Google Fonts by tools/fetch-fonts.js (SIL Open Font License 1.1) */\n` + kept.join("\n") + "\n");
    console.log(`${t.id}: ${kept.length} @font-face`);
  }
  // each family's licence, from the google/fonts repository
  for (const f of C.fonts) {
    const dir = f.family.toLowerCase().replace(/[^a-z0-9]/g, "");
    const file = path.join(LIC, dir + ".txt");
    if (!force && fs.existsSync(file)) continue;
    fs.writeFileSync(file, await get(`https://raw.githubusercontent.com/google/fonts/main/ofl/${dir}/OFL.txt`));
    console.log(`licence: ${f.family}`);
  }
  console.log(`new font data: ${Math.round(bytes / 1024)} KB`);
})().catch(e => { console.error(e.message); process.exit(1); });
