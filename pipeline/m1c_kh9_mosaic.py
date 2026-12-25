"""M1c: resample georeferenced KH-9 segments onto the Spike A grid and report coverage per slice area.

Usage: python -I pipeline/m1c_kh9_mosaic.py <tag> <source_id>:<segment> [...]   (earlier segments win overlaps)
  e.g. kh9_1980 kh9_1980_09_11_a048:c kh9_1980_09_11_f048:b
       python -I pipeline/m1c_kh9_mosaic.py --west kh9_1980 kh9_1980_09_11_a048:c kh9_1980_09_11_f048:b
       python -I pipeline/m1c_kh9_mosaic.py --far-west kh9_1980 kh9_1980_09_11_a048:c kh9_1980_09_11_f048:b
--west writes only <tag>_west.png and .json: Futian and Shahe (docs/design/systems/new-land.md) at 6.25 m, with its
grey levels fitted to the slice crop where the two overlap, so one built-texture threshold serves both. --far-west does
the same for Shekou, Nantou and Nanshan, fitted to the west crop.
Outputs (apps/map-spike/public/grid/, git-ignored):
  <tag>.png            whole grid at 25 m (4 px per cell), grayscale with alpha (transparent = no image)
  <tag>_slice.png      the playable areas' bounding box at 6.25 m (16 px per cell)
  <tag>.json           segments, accuracy, the crop's cell box, coverage per slice area
Models come from data/raw/sources/<source_id>/reduced/<segment>_georef.json (pipeline/m1c_kh9_georef.py).
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
import rasterio

sys.path.insert(0, str(Path(__file__).resolve().parent))
from m1c_kh9_georef import Poly, to8  # noqa: E402
from slice_areas import AREAS, GRID, ROOT, area_mask, load_grid  # noqa: E402

MARGIN = (40, 60)  # r8 pixels of film border and data block to ignore (x, y)


def load_segment(sid, seg):
    d = ROOT / "data/raw/sources" / sid / "reduced"
    meta = json.loads((d / f"{seg}_georef.json").read_text(encoding="utf-8"))
    with rasterio.open(d / meta["reduced_file"]) as s:
        img = s.read(1)
    return meta, img, Poly.from_json(meta["inverse"])


def render(segs, x0, y1, px_m, W, H):
    """Grayscale + alpha over a UTM box (top-left x0, y1), px_m metres per pixel."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float64)
    E = (x0 + (xx + 0.5) * px_m).ravel()
    N = (y1 - (yy + 0.5) * px_m).ravel()
    gray = np.zeros((H, W), np.uint8)
    alpha = np.zeros((H, W), np.uint8)
    for meta, img, inv in segs:
        p = inv(np.stack([E, N], 1)).astype(np.float32)
        mx, my = p[:, 0].reshape(H, W), p[:, 1].reshape(H, W)
        h, w = img.shape
        inside = (mx >= MARGIN[0]) & (mx < w - MARGIN[0]) & (my >= MARGIN[1]) & (my < h - MARGIN[1])
        src = img if px_m >= 15 else img
        if px_m >= 15:  # area-average the 7.5 m scan before sampling at coarser spacing
            k = int(round(px_m / 7.5))
            src = cv2.blur(img, (k, k))
        vals = cv2.remap(src, mx, my, cv2.INTER_LINEAR, borderValue=0)
        take = inside & (alpha == 0) & (vals > 3)
        gray[take] = vals[take]
        alpha[take] = 255
    if alpha.any():
        gray = to8(gray.astype(np.float32), alpha > 0)
        gray[alpha == 0] = 0
    return gray, alpha


CROPS = {"--west": ("west", (10, 11), "slice"), "--far-west": ("far_west", (8, 9, 12), "west")}  # name, areas, fitted to


def extra_crop(tag, specs, name, ids, fitted_to):
    g = load_grid()
    cell = g["meta"]["cell_m"]
    x0, y1 = g["meta"]["origin_top_left"]
    areas = area_mask(g)
    ys, xs = np.nonzero(np.isin(areas, ids))
    box = [int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3]
    segs = [load_segment(*s.split(":")) for s in specs]
    gray, alpha = render(segs, x0 + box[0] * cell, y1 - box[1] * cell, 6.25,
                         (box[2] - box[0]) * 16, (box[3] - box[1]) * 16)
    if fitted_to == "slice":
        ref = json.loads((GRID / f"{tag}.json").read_text(encoding="utf-8"))["slice"]
    else:
        ref = json.loads((GRID / f"{tag}_{fitted_to}.json").read_text(encoding="utf-8"))
    old, o = cv2.imread(str(GRID / ref["file"]), cv2.IMREAD_UNCHANGED), ref["cell_box"]
    ax0, ay0, ax1, ay1 = max(box[0], o[0]), max(box[1], o[1]), min(box[2], o[2]), min(box[3], o[3])
    if ax0 >= ax1 or ay0 >= ay1:
        raise SystemExit(f"the {name} crop does not overlap the {fitted_to} crop")

    def cut(img, b):
        return img[(ay0 - b[1]) * 16:(ay1 - b[1]) * 16, (ax0 - b[0]) * 16:(ax1 - b[0]) * 16].astype(np.float64)
    a, b = cut(gray, box), cut(old[:, :, 0], o)
    k = (a > 5) & (a < 250) & (b > 5) & (b < 250)
    gain, offset = np.polyfit(a[k], b[k], 1)
    err = float(np.abs(gain * a[k] + offset - b[k]).mean())
    gray = np.clip(gain * gray.astype(np.float64) + offset, 0, 255).astype(np.uint8)
    cv2.imwrite(str(GRID / f"{tag}_{name}.png"), np.dstack([gray, gray, gray, alpha]))
    (GRID / f"{tag}_{name}.json").write_text(json.dumps({"file": f"{tag}_{name}.png", "px_m": 6.25, "cell_box": box,
        "gain": round(float(gain), 4), "offset": round(float(offset), 2), "mean_abs_error": round(err, 2)}, indent=1), encoding="utf-8")
    print(f"{name} crop {box}, fitted to the {fitted_to} crop with a mean difference of {err:.1f} grey levels")


def main():
    if sys.argv[1] in CROPS:
        return extra_crop(sys.argv[2], sys.argv[3:], *CROPS[sys.argv[1]])
    tag, specs = sys.argv[1], sys.argv[2:]
    g = load_grid()
    W, H, cell = g["W"], g["H"], g["meta"]["cell_m"]
    x0, y1 = g["meta"]["origin_top_left"]
    segs = [load_segment(*s.split(":")) for s in specs]

    gray, alpha = render(segs, x0, y1, 25.0, W * 4, H * 4)
    cv2.imwrite(str(GRID / f"{tag}.png"), np.dstack([gray, gray, gray, alpha]))

    areas = area_mask(g)
    ys, xs = np.nonzero((areas >= 1) & (areas <= 7))
    box = [int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3]  # x0, y0, x1, y1 cells
    bx0, by1 = x0 + box[0] * cell, y1 - box[1] * cell
    sg, sa = render(segs, bx0, by1, 6.25, (box[2] - box[0]) * 16, (box[3] - box[1]) * 16)
    cv2.imwrite(str(GRID / f"{tag}_slice.png"), np.dstack([sg, sg, sg, sa]))

    covered = alpha.reshape(H, 4, W, 4).max(axis=(1, 3)) > 0     # per grid cell
    land = g["water"] == 0
    cov = [{"area": a, "key": k, "covered_share": round(float(covered[(areas == a) & land].mean()), 2)}
           for a, (k, _) in AREAS.items()]
    out = {
        "tag": tag,
        "segments": [{"source": m["source"], "segment": m["segment"], "heldout": m["heldout_by_order"]["3"]
                      if "3" in m["heldout_by_order"] else m["heldout_by_order"][3], "status": m["status"]}
                     for m, _, _ in segs],
        "overview": {"file": f"{tag}.png", "px_m": 25.0},
        "slice": {"file": f"{tag}_slice.png", "px_m": 6.25, "cell_box": box},
        "coverage": cov,
        "caveats": [
            "KH-9 Hexagon panoramic scans, registered to Landsat 1979 (60 m, ~27 m RMSE): absolute error is a few "
            "tens of metres. Good for 100 m cells and for spotting features; not for tracing footprints.",
            "Hills shift with relief displacement in a panoramic camera; control points are on low, flat land.",
            "Dated to the acquisition: evidence for that date, not for 1979.",
        ],
    }
    (GRID / f"{tag}.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(cov, ensure_ascii=False))


if __name__ == "__main__":
    main()
