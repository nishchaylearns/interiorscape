"""
extract-assembled-layers.py

Cut every element out of the ASSEMBLED render (public/showroom/ref/normal.jpeg)
so the scroll piece starts as the literal photograph and lifts apart — no
source-swap, no pop.

Two extraction modes:
  • RECT layers — architectural planes (marble, TV, slats, shelf, curtain,
    cabinet, rug): a feathered rectangle crop is exact, since the plane IS a
    rectangle in frame.
  • GC layers — organic silhouettes (plant, sofa, ottoman, table, props):
    seeded GrabCut, keeping all sufficiently-large blobs.

Also writes:
  • plate.jpg — the full frame with each element's footprint dimmed ~75%
    (eroded + blurred mask), so a departing element leaves a dark recess.
  • manifest.json — native centre/size fractions per layer.
  • _preview_assembled.png — plate + cutouts recomposited (sanity check).

Run:  python scripts/extract-assembled-layers.py
"""

import json
import os
import cv2
import numpy as np

SRC = "public/showroom/ref/normal.jpeg"
OUT = "public/showroom/layers"
PLATE = "public/showroom/layers/plate.jpg"
PREVIEW = "public/showroom/ref/_preview_assembled.png"

os.makedirs(OUT, exist_ok=True)

# name: (x0, y0, x1, y1, feather_px) as fractions of the frame
RECT_LAYERS = {
    "shelf":   (0.048, 0.035, 0.150, 0.775, 6),
    "slatsL":  (0.152, 0.015, 0.252, 0.660, 6),
    "marble":  (0.258, 0.020, 0.782, 0.615, 8),
    "tv":      (0.345, 0.195, 0.678, 0.565, 4),
    "slatsR":  (0.775, 0.015, 0.878, 0.620, 6),
    "curtain": (0.952, 0.010, 1.000, 0.620, 8),
    "cabinet": (0.148, 0.595, 0.858, 0.725, 8),
    "rug":     (0.140, 0.750, 0.860, 0.905, 24),
}

# name: (x0, y0, x1, y1) — seeded GrabCut, multi-blob
GC_LAYERS = {
    "plant":   (0.828, 0.215, 0.985, 0.545),
    "props":   (0.165, 0.540, 0.850, 0.607),
    "table":   (0.330, 0.820, 0.700, 1.000),
    "sofa":    (0.000, 0.700, 0.245, 1.000),
    "ottoman": (0.790, 0.780, 1.000, 1.000),
}

# The TV sits on the marble; darken its footprint inside the marble cutout so
# the lifted TV reveals a shadow recess rather than a printed twin.
TV_KEY = "tv"
MARBLE_KEY = "marble"


def frac_rect(fr, W, H):
    return (
        int(fr[0] * W), int(fr[1] * H),
        min(W, int(fr[2] * W)), min(H, int(fr[3] * H)),
    )


def feathered_rect_alpha(w, h, feather):
    a = np.full((h, w), 255, np.uint8)
    if feather > 0:
        a[:feather, :] = 0
        a[-feather:, :] = 0
        a[:, :feather] = 0
        a[:, -feather:] = 0
        a = cv2.GaussianBlur(a, (0, 0), feather / 2.0)
        a = cv2.normalize(a, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
    return a


def grabcut_seeded(img, rect, iters=6):
    x0, y0, x1, y1 = rect
    gc = np.full(img.shape[:2], cv2.GC_BGD, np.uint8)
    gc[y0:y1, x0:x1] = cv2.GC_PR_BGD
    inset = lambda a, b, f: (a + int((b - a) * f), b - int((b - a) * f))  # noqa: E731
    ix0, ix1 = inset(x0, x1, 0.08)
    iy0, iy1 = inset(y0, y1, 0.08)
    gc[iy0:iy1, ix0:ix1] = cv2.GC_PR_FGD
    cx0, cx1 = inset(x0, x1, 0.32)
    cy0, cy1 = inset(y0, y1, 0.30)
    gc[cy0:cy1, cx0:cx1] = cv2.GC_FGD
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(img, gc, None, bgd, fgd, iters, cv2.GC_INIT_WITH_MASK)
    fg = np.where((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    ff = fg.copy()
    m = np.zeros((fg.shape[0] + 2, fg.shape[1] + 2), np.uint8)
    cv2.floodFill(ff, m, (0, 0), 255)
    fg = cv2.bitwise_or(fg, cv2.bitwise_not(ff))
    n, labels, stats, _ = cv2.connectedComponentsWithStats(fg, 8)
    min_area = 0.01 * (x1 - x0) * (y1 - y0)
    keep = np.zeros_like(fg)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] >= min_area:
            keep[labels == i] = 255
    keep = cv2.morphologyEx(keep, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    return cv2.GaussianBlur(keep, (0, 0), 1.1)


def main():
    bgr = cv2.imread(SRC, cv2.IMREAD_COLOR)
    if bgr is None:
        raise SystemExit(f"Could not read {SRC}")
    H, W = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

    manifest = {"frame": {"w": W, "h": H}, "layers": {}}
    plate = rgb.astype(np.float32).copy()
    full_alpha = {}  # name -> full-frame alpha (for plate dim + preview)

    # ---- rect layers -------------------------------------------------------
    for name, fr in RECT_LAYERS.items():
        x0, y0, x1, y1 = frac_rect(fr, W, H)
        feather = fr[4]
        crop = rgb[y0:y1, x0:x1].copy()
        a = feathered_rect_alpha(x1 - x0, y1 - y0, feather)

        if name == MARBLE_KEY:
            tx0, ty0, tx1, ty1 = frac_rect(RECT_LAYERS[TV_KEY], W, H)
            lx0, ly0 = max(0, tx0 - x0), max(0, ty0 - y0)
            lx1, ly1 = min(x1 - x0, tx1 - x0), min(y1 - y0, ty1 - y0)
            recess = np.zeros(crop.shape[:2], np.float32)
            recess[ly0:ly1, lx0:lx1] = 1.0
            recess = cv2.GaussianBlur(recess, (0, 0), 10)[..., None]
            crop = (crop * (1 - 0.82 * recess)).astype(np.uint8)

        rgba = np.dstack([crop, a])
        cv2.imwrite(os.path.join(OUT, f"{name}.png"),
                    cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA))

        fa = np.zeros((H, W), np.uint8)
        fa[y0:y1, x0:x1] = a
        full_alpha[name] = fa
        manifest["layers"][name] = {
            "cx": round((x0 + x1) / 2 / W, 4), "cy": round((y0 + y1) / 2 / H, 4),
            "w": round((x1 - x0) / W, 4), "h": round((y1 - y0) / H, 4),
        }
        print(f"  rect {name:8s} {x1-x0:4d}x{y1-y0:4d}px")

    # ---- grabcut layers ----------------------------------------------------
    for name, fr in GC_LAYERS.items():
        rect = frac_rect(fr, W, H)
        alpha = grabcut_seeded(bgr, rect)
        ys, xs = np.where(alpha > 12)
        if len(xs) == 0:
            print(f"  gc   {name:8s} EMPTY — skipped")
            continue
        pad = 3
        bx0 = max(0, xs.min() - pad); by0 = max(0, ys.min() - pad)
        bx1 = min(W, xs.max() + pad); by1 = min(H, ys.max() + pad)
        rgba = np.dstack([rgb[by0:by1, bx0:bx1], alpha[by0:by1, bx0:bx1]])
        cv2.imwrite(os.path.join(OUT, f"{name}.png"),
                    cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA))
        full_alpha[name] = alpha
        manifest["layers"][name] = {
            "cx": round((bx0 + bx1) / 2 / W, 4), "cy": round((by0 + by1) / 2 / H, 4),
            "w": round((bx1 - bx0) / W, 4), "h": round((by1 - by0) / H, 4),
        }
        print(f"  gc   {name:8s} {bx1-bx0:4d}x{by1-by0:4d}px")

    # ---- plate: dim each footprint so departures leave a recess ------------
    for name, fa in full_alpha.items():
        mask = cv2.erode(fa, np.ones((9, 9), np.uint8))
        mask = cv2.GaussianBlur(mask, (0, 0), 7).astype(np.float32) / 255.0
        plate *= 1 - 0.75 * mask[..., None]
    cv2.imwrite(PLATE, cv2.cvtColor(plate.astype(np.uint8), cv2.COLOR_RGB2BGR),
                [cv2.IMWRITE_JPEG_QUALITY, 88])

    # ---- sanity preview: plate + cutouts should equal the photo ------------
    comp = plate.copy()
    for name, fa in full_alpha.items():
        a = (fa.astype(np.float32) / 255.0)[..., None]
        comp = rgb * a + comp * (1 - a)
    comp = comp.astype(np.uint8)
    cv2.imwrite(PREVIEW, cv2.cvtColor(comp, cv2.COLOR_RGB2BGR))
    diff = float(np.mean(np.abs(comp.astype(np.int16) - rgb.astype(np.int16))))
    print(f"\nassembled recompose mean-abs-diff vs photo: {diff:.2f} (0 = identical)")

    with open(os.path.join(OUT, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)
    print(f"Wrote {len(manifest['layers'])} layers + plate.jpg + manifest.json")


if __name__ == "__main__":
    main()
