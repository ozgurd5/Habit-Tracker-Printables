#!/usr/bin/env python3
"""Prints every example with Chrome and saves a small preview for the gallery, checking that each
page fits on one A4 sheet. Previews: examples/previews/<lang>/<slug>.png

Run:   python tools/render-previews.py
       node tools/build-examples.js       (links the previews into the gallery, index.html)
Needs: Google Chrome (or Chromium) and pymupdf (pip install pymupdf).
       Set CHROME=/path/to/chrome if it isn't found.
"""
import glob
import os
import shutil
import subprocess
import sys
import tempfile

import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME_PATHS = [
    os.environ.get("CHROME", ""),
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]


def find_chrome():
    for c in CHROME_PATHS:
        if c and os.path.exists(c):
            return c
    for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome"):
        if shutil.which(name):
            return shutil.which(name)
    sys.exit("Chrome not found; set CHROME=/path/to/chrome")


def print_pdf(chrome, html, pdf, profile):
    subprocess.run([chrome, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    f"--user-data-dir={profile}", "--virtual-time-budget=8000",
                    f"--print-to-pdf={pdf}", "file:///" + html.replace("\\", "/")],
                   capture_output=True, timeout=120, check=False)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    chrome = find_chrome()
    tmp = tempfile.mkdtemp()
    bad = []
    for src in sorted(glob.glob(os.path.join(ROOT, "examples", "*", "*.html"))):
        lang = os.path.basename(os.path.dirname(src))
        name = os.path.basename(src)[:-5]
        with open(src, encoding="utf-8") as f:
            if 'http-equiv="refresh"' in f.read(400):
                continue   # an old example's name, sending its visitors on to the new one
        out = os.path.join(ROOT, "examples", "previews", lang)
        os.makedirs(out, exist_ok=True)
        pdf = os.path.join(tmp, f"{lang}-{name}.pdf")
        print_pdf(chrome, src, pdf, os.path.join(tmp, "profile"))
        doc = pymupdf.open(pdf)
        if doc.page_count != 1:
            bad.append(f"{lang}/{name}")
        doc[0].get_pixmap(dpi=70).save(os.path.join(out, name + ".png"))
        print(f"{lang}/{name}: {doc.page_count} page(s)")
        doc.close()
    shutil.rmtree(tmp, ignore_errors=True)
    print("every page fits on one sheet" if not bad else f"more than one page: {bad}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
