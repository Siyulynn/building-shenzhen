"""M1d: built and cleared land on 8 December 1987, per 100 m grid cell, from one Landsat 5 TM scene.

Input:  data/raw/sources/landsat_1987_12_08 (bands 1-5 and 7, surface reflectance, git-ignored)
        apps/map-spike/public/grid/areas.json (the game's areas)
Output: data/reference/ground_1987.json: [y, x0, x1] runs of built and of cleared cells inside the game's areas on the
        1979 mainland, and the counts per area. A reference the map can show: nothing in the sim reads it.

Method: the bands are resampled to 20 m, 25 pixels to a cell. A pixel is
  water    where green is brighter than shortwave infrared (MNDWI > 0) and near infrared is dark
  cleared  where there is little green (NDVI), and it is bright in visible light and in shortwave infrared
  built    where there is little green, and it is neither of those nor dry hillside (shortwave far above red)
A cell is marked when at least half its pixels are built or cleared, and takes the commoner of the two.

Limits: the thresholds were set by eye on this scene, with no check on the ground. Pixels are 30 m, so a road or a
single building does not show. Bright roofs and concrete yards can read as cleared, bare fields and quarries too, and
leafy estates as green. It says nothing about use, height or who built it.
"""
import json
from pathlib import Path

import numpy as np
import rasterio
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject

ROOT = Path(__file__).resolve().parents[1]
SCENE = ROOT / "data/raw/sources/landsat_1987_12_08"
PREFIX = "LT05_L2SP_122044_19871208_20201014_02_T1_SR_"
AREAS = ROOT / "apps/map-spike/public/grid/areas.json"
OUT = ROOT / "data/reference/ground_1987.json"
NOT_IN_THE_1987_CITY = {8, 9, 12}      # Shekou, Nantou and Nanshan: not played on the map by 1987
SUB = 5                                # pixels to a cell side
MNDWI_WATER, NIR_WATER = 0.0, 0.18
NDVI_BARE, DRY_HILL = 0.22, 0.46
BRIGHT, SWIR_CLEARED = 0.155, 0.24
SHARE = 0.5


def reflectance(band, box, origin, cell):
    x0, y0, x1, y1 = box
    out = np.zeros(((y1 - y0) * SUB, (x1 - x0) * SUB), dtype=np.float32)
    with rasterio.open(SCENE / f"{PREFIX}{band}.TIF") as s:
        reproject(rasterio.band(s, 1), out, dst_crs="EPSG:32650", resampling=Resampling.bilinear,
                  dst_transform=from_origin(origin[0] + x0 * cell, origin[1] - y0 * cell, cell / SUB, cell / SUB))
    return np.clip(out * 2.75e-5 - 0.2, 0, 1)     # Collection 2 Level-2 scale and offset


def runs_of(mask, box):
    out = []
    for r in range(mask.shape[0]):
        d = np.flatnonzero(np.diff(np.concatenate(([0], mask[r].astype(np.int8), [0]))))
        out += [[box[1] + r, box[0] + int(a), box[0] + int(b) - 1] for a, b in zip(d[::2], d[1::2])]
    return out


def main():
    src = json.loads(AREAS.read_text(encoding="utf-8"))
    grid, areas = src["grid"], [a for a in src["areas"] if a["id"] not in NOT_IN_THE_1987_CITY]
    runs = [r for a in areas for r in a["runs"]]
    box = (min(r[1] for r in runs), min(r[0] for r in runs), max(r[2] for r in runs) + 1, max(r[0] for r in runs) + 1)
    owner = np.zeros((box[3] - box[1], box[2] - box[0]), dtype=np.uint8)
    for a in areas:
        for y, x0, x1 in a["runs"]:
            owner[y - box[1], x0 - box[0]:x1 - box[0] + 1] = a["id"]

    blue, green, red, nir, swir1 = (reflectance(b, box, grid["origin_top_left"], grid["cell_m"])
                                    for b in ("B1", "B2", "B3", "B4", "B5"))
    index = lambda a, b: (a - b) / (a + b + 1e-6)
    water = (index(green, swir1) > MNDWI_WATER) & (nir < NIR_WATER)
    bare = (index(nir, red) < NDVI_BARE) & (index(swir1, red) <= DRY_HILL) & ~water
    bright = bare & ((blue + green + red) / 3 > BRIGHT) & (swir1 > SWIR_CLEARED)
    share = lambda m: m.reshape(owner.shape[0], SUB, owner.shape[1], SUB).mean((1, 3))
    cleared, total = share(bright), share(bare)
    marked = (total >= SHARE) & (owner > 0)
    is_cleared = marked & (cleared > total - cleared)
    is_built = marked & ~is_cleared

    doc = {
        "format": 1, "generated_by": "pipeline/m1d_landsat_1987.py", "source": "landsat_1987_12_08", "date": "1987-12-08",
        "evidence_status": "lead", "claims": ["phase2.map.ground.1987"],
        "areas": [{"id": a["id"], "cells": int((owner == a["id"]).sum()), "built": int(is_built[owner == a["id"]].sum()),
                   "cleared": int(is_cleared[owner == a["id"]].sum())} for a in areas],
        "built": runs_of(is_built, box), "cleared": runs_of(is_cleared, box),
    }
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(doc, separators=(",", ":")) + "\n", encoding="utf-8")
    for a in doc["areas"]:
        print(a)
    print("total built", int(is_built.sum()), "cleared", int(is_cleared.sum()), f"{OUT.stat().st_size / 1024:.0f} kB")


if __name__ == "__main__":
    main()
