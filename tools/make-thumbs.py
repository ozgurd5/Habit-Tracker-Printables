#!/usr/bin/env python3
"""Makes the studio's small copies (halved until just above 480 px wide):
assets/paintings/<key>.jpg -> assets/thumbs/<key>.jpg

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


def main():
    force = "--force" in sys.argv
    os.makedirs(OUT, exist_ok=True)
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
