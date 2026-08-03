"""
extract-showroom-layers.py

Harvest per-element transparent PNG cutouts from the exploded reference render
(public/showroom/ref/exploded.png), where the furniture is already separated on
a dark background — the clean source for layering.

For each element we run OpenCV GrabCut seeded with a bounding rectangle, fill
interior holes, keep the largest connected blob, feather the edge, then trim to
the alpha bbox. A JSON manifest records each cutout's centre + size as a
fraction of the frame, so the web layer can position them to reconstruct the
exploded composition exactly.

Run:  python scripts/extract-showroom-layers.py
"""

import json
import os
import cv2
import numpy as np

REF = "public/showroom/ref/exploded.png"
OUT = "public/showroom/layers"
PREVIEW = "public/showroom/ref/_preview_recompose.png"

os.makedirs(OUT, exist_ok=True)

# Bounding rects as fractions (x0, y0, x1, y1) of the exploded frame.
# Generous but tight enough that GrabCut treats the surrounding dark as bg.
ELEMENTS = {
    "shelf":   (0.050, 0.120, 0.170, 0.610),
    "slatsL":  (0.163, 0.135, 0.307, 0.540),
    "marble":  (0.298, 0.080, 0.642, 0.560),
    "tv":      (0.390, 0.212, 0.612, 0.505),
    "slatsR":  (0.640, 0.182, 0.734, 0.540),
    "plant":   (0.766, 0.150, 0.858, 0.642),
    "curtain": (0.858, 0.100, 0.982, 0.770),
    "cabinet": (0.188, 0.492, 0.737, 0.700),
    "rug":     (0.262, 0.715, 0.708, 0.880),
    "table":   (0.398, 0.760, 0.665, 0.972),
    "sofa":    (0.022, 0.650, 0.312, 0.940),
    "ottoman": (0.652, 0.686, 0.840, 0.894),
}

# Dark-on-dark elements grabcut can't find from a rect alone — seed a
# foreground core so the object survives against the near-black floor.
SEED_ELEMENTS = {"table"}


def fill_holes(binary: np.ndarray) -> np.ndarray:
    """Fill background pockets fully enclosed by the foreground."""
    ff = binary.copy()
    h, w = binary.shape
    mask = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(ff, mask, (0, 0), 255)
    holes = cv2.bitwise_not(ff)
    return cv2.bitwise_or(binary, holes)


def largest_blob(binary: np.ndarray) -> np.ndarray:
    n, labels, stats, _ = cv2.connectedComponentsWithStats(binary, 8)
    if n <= 1:
        return binary
    # label 0 is background; pick the largest remaining by area
    idx = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    return np.where(labels == idx, 255, 0).astype(np.uint8)


def _post(fg: np.ndarray) -> np.ndarray:
    fg = fill_holes(fg)
    fg = largest_blob(fg)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    return cv2.GaussianBlur(fg, (0, 0), 1.1)


def extract(img: np.ndarray, rect_px):
    """GrabCut seeded by the bounding rect (border = definite background)."""
    x0, y0, x1, y1 = rect_px
    gc = np.zeros(img.shape[:2], np.uint8)
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(img, gc, (x0, y0, x1 - x0, y1 - y0), bgd, fgd, 6, cv2.GC_INIT_WITH_RECT)
    fg = np.where((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    return _post(fg)


def extract_seeded(img: np.ndarray, rect_px):
    """GrabCut with an explicit foreground core — survives dark-on-dark."""
    x0, y0, x1, y1 = rect_px
    w, h = x1 - x0, y1 - y0
    gc = np.full(img.shape[:2], cv2.GC_BGD, np.uint8)
    gc[y0:y1, x0:x1] = cv2.GC_PR_BGD
    inset = lambda a, b, f: (a + int((b - a) * f), b - int((b - a) * f))  # noqa: E731
    ix0, ix1 = inset(x0, x1, 0.10)
    iy0, iy1 = inset(y0, y1, 0.10)
    gc[iy0:iy1, ix0:ix1] = cv2.GC_PR_FGD
    cx0, cx1 = inset(x0, x1, 0.34)
    cy0, cy1 = inset(y0, y1, 0.30)
    gc[cy0:cy1, cx0:cx1] = cv2.GC_FGD
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(img, gc, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
    fg = np.where((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    return _post(fg)


def main():
    bgr = cv2.imread(REF, cv2.IMREAD_COLOR)
    if bgr is None:
        raise SystemExit(f"Could not read {REF}")
    H, W = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

    manifest = {"frame": {"w": W, "h": H}, "layers": {}}
    recompose = np.zeros((H, W, 4), np.uint8)

    for name, fr in ELEMENTS.items():
        rect = (
            int(fr[0] * W), int(fr[1] * H),
            int(fr[2] * W), int(fr[3] * H),
        )
        rect_area = (rect[3] - rect[1]) * (rect[2] - rect[0])
        if name in SEED_ELEMENTS:
            alpha = extract_seeded(bgr, rect)
        else:
            alpha = extract(bgr, rect)
            # Fallback: rect-grabcut lost it → seed a foreground core.
            if (alpha > 12).sum() < rect_area * 0.06:
                alpha = extract_seeded(bgr, rect)
        ys, xs = np.where(alpha > 12)
        if len(xs) == 0:
            print(f"  {name:8s}  EMPTY — grabcut found nothing")
            continue
        pad = 3
        bx0 = max(0, xs.min() - pad); by0 = max(0, ys.min() - pad)
        bx1 = min(W, xs.max() + pad); by1 = min(H, ys.max() + pad)

        crop_rgb = rgb[by0:by1, bx0:bx1]
        crop_a = alpha[by0:by1, bx0:bx1]
        rgba = np.dstack([crop_rgb, crop_a])
        cv2.imwrite(
            os.path.join(OUT, f"{name}.png"),
            cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA),
        )

        # composite into preview at native position
        roi = recompose[by0:by1, bx0:bx1]
        a = (crop_a.astype(np.float32) / 255.0)[..., None]
        roi[..., :3] = (crop_rgb * a + roi[..., :3] * (1 - a)).astype(np.uint8)
        roi[..., 3] = np.maximum(roi[..., 3], crop_a)

        cov = (alpha > 12).sum() / ((rect[3] - rect[1]) * (rect[2] - rect[0]))
        manifest["layers"][name] = {
            "cx": round((bx0 + bx1) / 2 / W, 4),
            "cy": round((by0 + by1) / 2 / H, 4),
            "w": round((bx1 - bx0) / W, 4),
            "h": round((by1 - by0) / H, 4),
        }
        print(f"  {name:8s}  {bx1-bx0:4d}x{by1-by0:4d}px  coverage={cov:.0%}")

    # Preview on a mid-grey card so alpha edges are visible
    card = np.full((H, W, 3), 40, np.uint8)
    a = (recompose[..., 3:4].astype(np.float32) / 255.0)
    out = (recompose[..., :3] * a + card * (1 - a)).astype(np.uint8)
    cv2.imwrite(PREVIEW, cv2.cvtColor(out, cv2.COLOR_RGB2BGR))

    with open(os.path.join(OUT, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)
    print(f"\nWrote {len(manifest['layers'])} layers + manifest.json")
    print(f"Preview: {PREVIEW}")


if __name__ == "__main__":
    main()
