"""
process-sequence.py — turn the raw extracted frames into the web scrub set.

Measured reality of the extraction (inter-frame diff analysis): frames
01..24 are real samples — the exploded unit with a settling drift; frame 25
is the final assembled frame, and 26..60 are bit-identical copies of it
(the extractor only covered the first ~2s of the clip). So the usable set
is: 25 (assembled) + 24..01 reversed (drifting apart).

Output: public/showroom/sequence/frame-000.webp .. frame-024.webp
        (000 = assembled, 024 = fully apart) + poster.jpg (assembled).
1920px wide, WebP q76 — sharp on desktop, light enough to preload.
"""

import glob
import os
from PIL import Image

RAW = "public/showroom/sequence/_raw"
OUT = "public/showroom/sequence"
W = 1920

# assembled first (25.png), then drifting apart (24..01 reversed)
order = ["25.png"] + [f"{i:02d}.png" for i in range(24, 0, -1)]

for i, name in enumerate(order):
    im = Image.open(os.path.join(RAW, name)).convert("RGB")
    im = im.resize((W, int(im.height * W / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, f"frame-{i:03d}.webp"), "WEBP", quality=76, method=6)
    if i == 0:
        im.save(os.path.join(OUT, "poster.jpg"), "JPEG", quality=85)

n = len(glob.glob(os.path.join(OUT, "frame-*.webp")))
size = sum(
    os.path.getsize(f) for f in glob.glob(os.path.join(OUT, "frame-*.webp"))
)
print(f"wrote {n} frames, total {size/1e6:.1f} MB")
