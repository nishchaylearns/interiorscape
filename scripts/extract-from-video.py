"""
extract-from-video.py — cut the showroom scrub set straight from the
Seedance clip. Replaces the web frame-extractor step (which silently
sampled only the first ~2s of the video — see process-sequence.py).

Source: interiorscape-assets/upscaled-video.mp4
        (121 frames, 24fps, 5.04s, 2560x1440; plays assembled -> exploded,
        one continuous ease-in-out — verified by inter-frame diff analysis)

Output: public/showroom/sequence/frame-000.webp .. frame-060.webp
        (every 2nd video frame; 000 = assembled, 060 = fully exploded)
        + poster.jpg (assembled). 1920px wide, WebP q76.
"""

import glob
import os

import cv2
from PIL import Image

SRC = "../interiorscape-assets/upscaled-video.mp4"
OUT = "public/showroom/sequence"
W = 1920
STEP = 2  # every 2nd frame -> 61 frames over the 121-frame clip

cap = cv2.VideoCapture(SRC)
total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

out_i = 0
for src_i in range(0, total, STEP):
    cap.set(cv2.CAP_PROP_POS_FRAMES, src_i)
    ok, fr = cap.read()
    if not ok:
        break
    im = Image.fromarray(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))
    im = im.resize((W, int(im.height * W / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, f"frame-{out_i:03d}.webp"), "WEBP", quality=76, method=6)
    if out_i == 0:
        im.save(os.path.join(OUT, "poster.jpg"), "JPEG", quality=85)
    out_i += 1
cap.release()

n = len(glob.glob(os.path.join(OUT, "frame-*.webp")))
size = sum(os.path.getsize(f) for f in glob.glob(os.path.join(OUT, "frame-*.webp")))
print(f"wrote {n} frames, total {size/1e6:.1f} MB")
