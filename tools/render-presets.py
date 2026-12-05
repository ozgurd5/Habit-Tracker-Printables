#!/usr/bin/env python3
"""Prints every ready-made style (src/data/presets.js) with Chrome and saves the small picture the
studio shows on its card, checking that each page fits on one A4 sheet.
Pictures: assets/presets/<lang>/<id>.jpg

Run:   python tools/render-presets.py            (every style)
       python tools/render-presets.py ocean plum (only these)
Needs: Node, Google Chrome (or Chromium) and pymupdf (pip install pymupdf).
       Set CHROME=/path/to/chrome if it isn't found.
"""
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

import pymupdf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module

previews = import_module("render-previews")   # find_chrome, print_pdf

ROOT = previews.ROOT
DPI = 44          # about 360 px across a portrait A4 page
QUALITY = 80

# Writes <tmp>/<lang>/<id>.html for every style, January to March 2027 (or as many of those months as
# the style's layout can draw), and prints the list
NODE = r"""
const fs = require("fs"), path = require("path");
const C = require(process.argv[1])(), E = C.engine;
const [out, prefix, only] = [process.argv[2], process.argv[3], JSON.parse(process.argv[4])];
const done = [];
for (const lang of Object.keys(C.i18n)) {
  fs.mkdirSync(path.join(out, lang), { recursive: true });
  for (const st of C.presets) {
    if (only.length && !only.includes(st.id)) continue;
    const c = E.styleConfig(st, lang);
    for (const count of [3, 2, 1]) {
      c.period = { mode: "months", y: 2027, m: 1, d: 1, count, days: 90 };
      if (E.supports(c, c.layout).ok) break;
    }
    E.normalize(c);
    fs.writeFileSync(path.join(out, lang, st.id + ".html"), E.render(c, { prefix }).html);
    done.push([lang, st.id]);
  }
}
console.log(JSON.stringify(done));
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    only = sys.argv[1:]
    chrome = previews.find_chrome()
    tmp = tempfile.mkdtemp()
    prefix = pathlib.Path(ROOT).as_uri() + "/"
    res = subprocess.run(["node", "-e", NODE, os.path.join(ROOT, "tools", "load.js"), tmp, prefix, json.dumps(only)],
                         capture_output=True, text=True, encoding="utf-8", check=True)
    bad = []
    for lang, sid in json.loads(res.stdout):
        out = os.path.join(ROOT, "assets", "presets", lang)
        os.makedirs(out, exist_ok=True)
        pdf = os.path.join(tmp, f"{lang}-{sid}.pdf")
        previews.print_pdf(chrome, os.path.join(tmp, lang, sid + ".html"), pdf, os.path.join(tmp, "profile"))
        doc = pymupdf.open(pdf)
        if doc.page_count != 1:
            bad.append(f"{lang}/{sid}")
        doc[0].get_pixmap(dpi=DPI).save(os.path.join(out, sid + ".jpg"), jpg_quality=QUALITY)
        print(f"{lang}/{sid}: {doc.page_count} page(s)")
        doc.close()
    shutil.rmtree(tmp, ignore_errors=True)
    print("every page fits on one sheet" if not bad else f"more than one page: {bad}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
