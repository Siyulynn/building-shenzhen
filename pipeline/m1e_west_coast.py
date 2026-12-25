"""M1e: how far the western shore had been filled by 8 December 1987 and 20 January 1992, per 100 m grid cell.

Input:  data/raw/sources/landsat_1987_12_08 and landsat_1992_01_20 (Landsat 5 TM bands 3, 4 and 7, git-ignored)
        data/starts/slice_landcover.json (the shore of 1979) and slice_areas.json
Output: data/reference/west_coast.json: for each date, [y, x0, x1] runs of the cells in Shekou, Nantou and Nanshan
        (areas 8, 9 and 12) that were sea or tidal flat in 1979 and are dry in the photo, with counts per area.

Method: bands resampled to 20 m, 25 pixels to a cell. A pixel is water where shortwave infrared and near infrared are both
dark. A cell is dry when at least DRY_SHARE of its pixels are not water. The tide was low in 1987 and bared a wide belt of
mud, so a 1987 cell counts only if it is dry in 1992 too.

Limits: thresholds set by eye. The 1979 shore comes from 60 m pixels, so the
edge is good to about one cell and mud laid bare at low tide can read as dry. Dykes round salt pans and fishponds
count as dry only where they fill most of a cell. It does not say who filled the land or what stood on it.
"""
import json
from pathlib import Path

import numpy as np
import rasterio
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject

ROOT = Path(__file__).resolve().parents[1]
SCENES = {"1987-12-08": ("landsat_1987_12_08", "LT05_L2SP_122044_19871208_20201014_02_T1_SR_"),
          "1992-01-20": ("landsat_1992_01_20", "LT05_L2SP_122044_19920120_20200914_02_T1_SR_")}
WEST = (8, 9, 12)
SUB = 5
SWIR_WATER, NIR_WATER = 0.06, 0.12
DRY_SHARE = 0.6


def cells(runs):
    return {(x, y) for y, x0, x1 in runs for x in range(x0, x1 + 1)}


def reflectance(sid, prefix, band, box, origin, cell):
    x0, y0, x1, y1 = box
    out = np.zeros(((y1 - y0) * SUB, (x1 - x0) * SUB), dtype=np.float32)
    with rasterio.open(ROOT / "data/raw/sources" / sid / f"{prefix}{band}.TIF") as s:
        reproject(rasterio.band(s, 1), out, dst_crs="EPSG:32650", resampling=Resampling.bilinear,
                  dst_transform=from_origin(origin[0] + x0 * cell, origin[1] - y0 * cell, cell / SUB, cell / SUB))
    return np.clip(out * 2.75e-5 - 0.2, 0, 1)     # Collection 2 Level-2 scale and offset


def runs_of(picked):
    out = []
    for x, y in sorted(picked, key=lambda c: (c[1], c[0])):
        if out and out[-1][0] == y and out[-1][2] == x - 1:
            out[-1][2] = x
        else:
            out.append([y, x, x])
    return out


def main():
    areas = json.loads((ROOT / "data/starts/slice_areas.json").read_text(encoding="utf-8"))
    cover = json.loads((ROOT / "data/starts/slice_landcover.json").read_text(encoding="utf-8"))
    grid = areas["grid"]
    sea = {a["id"]: cells(a["runs"].get("water", []) + a["runs"].get("tidal_flat", [])) for a in cover["areas"] if a["id"] in WEST}
    every = [c for v in sea.values() for c in v]
    box = (min(x for x, _ in every), min(y for _, y in every), max(x for x, _ in every) + 1, max(y for _, y in every) + 1)
    dates, later = [], None
    for date, (sid, prefix) in sorted(SCENES.items(), reverse=True):
        nir, swir = (reflectance(sid, prefix, b, box, grid["origin_top_left"], grid["cell_m"]) for b in ("B4", "B7"))
        water = (swir < SWIR_WATER) & (nir < NIR_WATER)
        dry = 1 - water.reshape(box[3] - box[1], SUB, box[2] - box[0], SUB).mean((1, 3))
        filled = {a: {(x, y) for x, y in v if dry[y - box[1], x - box[0]] >= DRY_SHARE} for a, v in sea.items()}
        if later:
            filled = {a: v & later[a] for a, v in filled.items()}
        later = filled
        dates.insert(0, {"date": date, "source": sid, "areas": [{"id": a, "sea_1979": len(sea[a]), "filled": len(filled[a])} for a in WEST],
                      "filled": runs_of(set().union(*filled.values()))})
        print(date, dates[0]["areas"])
    doc = {"format": 1, "generated_by": "pipeline/m1e_west_coast.py", "evidence_status": "lead",
           "claims": ["phase2.map.west_coast.1987_1992"], "dates": dates}
    (ROOT / "data/reference/west_coast.json").write_text(json.dumps(doc, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
