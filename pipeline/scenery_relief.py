"""R21: the live view's scenery relief (city-building.md §R21). Never a simulation input.

Usage: python -I pipeline/scenery_relief.py
Crops the Spike A grid (git-ignored; Copernicus DEM GLO-30 at 100 m) around the playable areas and writes
apps/slice-ui/src/scenery-relief.json. The DEM is a 2011-2015 surface model: it carries later cut, fill and towers.
Lowland is therefore smoothed hard and hills lightly, and each water body is set level.
"""
import base64
import hashlib
import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
GRID = ROOT / "apps/map-spike/public/grid"
OUT = ROOT / "apps/slice-ui/src/scenery-relief.json"
W, H = 931, 686
X0, Y0, X1, Y1 = 288, 252, 536, 458          # inclusive cells: playable areas, board radius and the land beyond


def blur(a, sigma):
    r = int(3 * sigma + .5)
    k = np.exp(-.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    for axis in (0, 1):
        pad = [(0, 0), (0, 0)]
        pad[axis] = (r, r)
        a = np.apply_along_axis(lambda v: np.convolve(v, k, "valid"), axis, np.pad(a, pad, "edge"))
    return a


def bodies(mask):
    """4-connected groups of True cells."""
    seen = np.zeros_like(mask)
    for start in zip(*np.nonzero(mask)):
        if seen[start]:
            continue
        seen[start], stack, cells = True, [start], []
        while stack:
            y, x = stack.pop()
            cells.append((y, x))
            for q in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= q[0] < mask.shape[0] and 0 <= q[1] < mask.shape[1] and mask[q] and not seen[q]:
                    seen[q] = True
                    stack.append(q)
        yield tuple(np.array(cells).T)


def main():
    raw = (GRID / "grid.bin").read_bytes()
    n = W * H
    m = 16                                    # margin, so the crop's edge is smoothed with real neighbours
    crop = (slice(Y0 - m, Y1 + m + 1), slice(X0 - m, X1 + m + 1))
    elev = np.frombuffer(raw, "<i2", n).reshape(H, W)[crop].astype(float)
    water = np.frombuffer(raw, "u1", n, 2 * n).reshape(H, W)[crop] != 0
    fine, broad = blur(elev, .35), blur(elev, 3)
    t = np.clip((broad - 22) / 30, 0, 1)
    t = np.maximum(t, np.clip((fine - broad - 12) / 20, 0, 1))      # keep isolated hills on the plain
    out = broad + (fine - broad) * t * t * (3 - 2 * t)
    cover = json.loads((ROOT / "data/starts/slice_landcover.json").read_text(encoding="utf-8"))
    level = np.zeros((H, W), bool)
    for a in cover["areas"]:
        for cls in ("water", "pond"):
            for y, x0, x1 in a["runs"].get(cls, []):
                level[y, x0:x1 + 1] = True
    for b in bodies(level[crop] | water):
        out[b] = np.median(elev[b])
    s = slice(m, -m)
    packed = (np.round(np.maximum(out, 0) * 10).astype("<i2") * 2 + water)[s, s].astype("<i2")
    OUT.write_text(json.dumps({
        "note": "Illustrative scenery for the 3D view only; never a simulation input. Written by pipeline/scenery_relief.py.",
        "evidence_status": "lead", "source": "copernicus_dem_glo30", "grid_sha256": hashlib.sha256(raw).hexdigest(),
        "origin": [X0, Y0], "width": X1 - X0 + 1, "height": Y1 - Y0 + 1,
        "encoding": "int16 LE, row-major: 2 * decimetres + present-day water flag",
        "data": base64.b64encode(packed.tobytes()).decode()}, indent=1) + "\n", encoding="utf-8")
    h = packed // 2 / 10
    print(h.shape, "max", h.max(), "town", h[360 - Y0:392 - Y0, 372 - X0:404 - X0].min(), h[360 - Y0:392 - Y0, 372 - X0:404 - X0].max())


if __name__ == "__main__":
    main()
