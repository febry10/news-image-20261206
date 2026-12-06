#!/usr/bin/env python3
"""Quantize the Chromium screenshot of poster.html into the shipped poster.

The poster is flat ink-on-paper colours, so a 256-colour adaptive palette
keeps the text crisp while cutting the file to well under 150 KB (the raw
screenshot is ~254 KB). Run after screenshotting poster.html at 1024x1024:

    python3 optimize.py raw-screenshot.png poster.png
"""

import sys

from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGB")
assert img.size == (1024, 1024), f"expected 1024x1024, got {img.size}"
img.quantize(colors=256, method=Image.Quantize.MEDIANCUT).save(dst, optimize=True)
print(f"wrote {dst}")
