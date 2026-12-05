#!/usr/bin/env python3
"""Makes the studio's small copies (halved until just above 480 px wide):
assets/paintings/<key>.jpg -> assets/thumbs/<key>.jpg
First turns a PNG render of a drawing (the flags, from tools/fetch-paintings.js) into the JPG,
on white: assets/paintings/<key>.png -> assets/paintings/<key>.jpg

Run:   python tools/make-thumbs.py          (only missing thumbnails)
       python tools/make-thumbs.py --force  (all of them)
Needs: pymupdf (pip install pymupdf)
"""
import glob
import os
import sys

import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "paintings")
OUT = os.path.join(ROOT, "assets", "thumbs")
WIDTH = 480


def png_to_jpg():
    for src in sorted(glob.glob(os.path.join(SRC, "*.png"))):
        w, h = pymupdf.Pixmap(src).width, pymupdf.Pixmap(src).height
        doc = pymupdf.open()
        page = doc.new_page(width=w, height=h)          # 1 pt per pixel: the render keeps its size
        page.draw_rect(page.rect, color=None, fill=(1, 1, 1))
        page.insert_image(page.rect, filename=src)
        page.get_pixmap(alpha=False).save(src[:-4] + ".jpg", jpg_quality=92)
        doc.close()
        os.remove(src)
        print(f"{os.path.basename(src)} -> {os.path.basename(src)[:-4]}.jpg ({w} x {h})")


def main():
    force = "--force" in sys.argv
    os.makedirs(OUT, exist_ok=True)
    png_to_jpg()
    made = 0
    for src in sorted(glob.glob(os.path.join(SRC, "*.jpg"))):
        dst = os.path.join(OUT, os.path.basename(src))
        if os.path.exists(dst) and not force:
            continue
        pix = pymupdf.Pixmap(src)
        factor = 0
        while pix.width >> (factor + 1) >= WIDTH:   # halve while still at least WIDTH wide
            factor += 1
        if factor:
            pix.shrink(factor)
        pix.save(dst, jpg_quality=82)
        made += 1
    print(f"{made} thumbnail(s) written to assets/thumbs/")


if __name__ == "__main__":
    main()
