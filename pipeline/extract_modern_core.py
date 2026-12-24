"""
Extracts modern Shenzhen Core Basin vector data (Areas 1, 2, 3, 4, 5, 7 + 4-cell margin)
from cached OpenFreeMap zoom-14 MVT (.pbf) tiles into @sz/spatial world coordinates (metres),
producing:
  1. apps/slice-ui/public/modern/core-basin-modern.json   (Vector 3D stress-test dataset)
  2. build/modern-core/core-basin-100m-raster.json        (100 m rasterization for current engine save)
  3. build/modern-core/audit.json                         (Quantitative engine stress-test diagnostics)

Pure read-only extraction; touches zero Phase 1 sim-core or evidence files.
"""
from __future__ import annotations

import gzip
import json
import math
import struct
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

from pyproj import Transformer
from shapely.geometry import LineString, Polygon, box

ROOT = Path(__file__).resolve().parent.parent
TILE_DIR = ROOT / "build" / "modern-core" / "tiles"
OUT_PUBLIC = ROOT / "apps" / "slice-ui" / "public" / "modern" / "core-basin-modern.json"
OUT_RASTER = ROOT / "build" / "modern-core" / "core-basin-100m-raster.json"
OUT_AUDIT = ROOT / "build" / "modern-core" / "audit.json"

# Core areas (1, 2, 3, 4, 5, 7) cell box [334..428, 313..395] + 4-cell margin
CORE_AREAS = {1, 2, 3, 4, 5, 7}
CELL_X0, CELL_X1 = 330, 432
CELL_Y0, CELL_Y1 = 309, 399
# @sz/spatial world metres: wx = E - 164450, wz = 2533850 - N; cell [x,y] covers [100x-50 .. 100x+50]
WX0, WX1 = CELL_X0 * 100 - 50, CELL_X1 * 100 + 50
WZ0, WZ1 = CELL_Y0 * 100 - 50, CELL_Y1 * 100 + 50
CLIP_BOX = box(WX0, WZ0, WX1, WZ1)

TR_3857_TO_UTM = Transformer.from_crs("EPSG:3857", "EPSG:32650", always_xy=True)
WORLD_ORIGIN_E = 164450.0
WORLD_ORIGIN_N = 2533850.0
HALF_WORLD = 20037508.342789244


# ---- Minimal zero-dependency MVT protobuf decoder ----

def _read_varint(buf: bytes, pos: int) -> tuple[int, int]:
    shift = 0
    val = 0
    while True:
        b = buf[pos]
        pos += 1
        val |= (b & 0x7F) << shift
        if not (b & 0x80):
            return val, pos
        shift += 7


def _skip(buf: bytes, pos: int, wire: int) -> int:
    if wire == 0:
        _, pos = _read_varint(buf, pos)
        return pos
    if wire == 1:
        return pos + 8
    if wire == 2:
        ln, pos = _read_varint(buf, pos)
        return pos + ln
    if wire == 5:
        return pos + 4
    raise ValueError(f"unsupported wire type {wire}")


def _decode_value(buf: bytes) -> Any:
    pos, end = 0, len(buf)
    while pos < end:
        tag, pos = _read_varint(buf, pos)
        field, wire = tag >> 3, tag & 7
        if field == 1 and wire == 2:
            ln, pos = _read_varint(buf, pos)
            return buf[pos : pos + ln].decode("utf-8", errors="replace")
        if field == 2 and wire == 5:
            return struct.unpack_from("<f", buf, pos)[0]
        if field == 3 and wire == 1:
            return struct.unpack_from("<d", buf, pos)[0]
        if field in (4, 5) and wire == 0:
            v, pos = _read_varint(buf, pos)
            return v
        if field == 6 and wire == 0:
            v, pos = _read_varint(buf, pos)
            return (v >> 1) ^ -(v & 1)
        if field == 7 and wire == 0:
            v, pos = _read_varint(buf, pos)
            return bool(v)
        pos = _skip(buf, pos, wire)
    return None


def _decode_packed_uint32(buf: bytes) -> list[int]:
    out: list[int] = []
    pos, end = 0, len(buf)
    while pos < end:
        v, pos = _read_varint(buf, pos)
        out.append(v)
    return out


def _decode_geom(gtype: int, cmds: list[int]) -> list[list[tuple[int, int]]]:
    parts: list[list[tuple[int, int]]] = []
    cur: list[tuple[int, int]] = []
    x = y = 0
    i, n = 0, len(cmds)
    while i < n:
        c = cmds[i]
        i += 1
        cid, count = c & 7, c >> 3
        if cid == 1:  # MoveTo
            for _ in range(count):
                dx = cmds[i]; dy = cmds[i + 1]; i += 2
                x += (dx >> 1) ^ -(dx & 1)
                y += (dy >> 1) ^ -(dy & 1)
                if gtype == 1:
                    parts.append([(x, y)])
                else:
                    if cur:
                        parts.append(cur)
                    cur = [(x, y)]
        elif cid == 2:  # LineTo
            for _ in range(count):
                dx = cmds[i]; dy = cmds[i + 1]; i += 2
                x += (dx >> 1) ^ -(dx & 1)
                y += (dy >> 1) ^ -(dy & 1)
                cur.append((x, y))
        elif cid == 7:  # ClosePath
            if cur:
                if cur[0] != cur[-1]:
                    cur.append(cur[0])
                parts.append(cur)
                cur = []
    if cur:
        parts.append(cur)
    return parts


def _decode_feature(buf: bytes, keys: list[str], values: list[Any]) -> dict[str, Any]:
    pos, end = 0, len(buf)
    tags: list[int] = []
    gtype = 0
    geom: list[int] = []
    while pos < end:
        tag, pos = _read_varint(buf, pos)
        field, wire = tag >> 3, tag & 7
        if field == 2 and wire == 2:
            ln, pos = _read_varint(buf, pos)
            tags = _decode_packed_uint32(buf[pos : pos + ln])
            pos += ln
        elif field == 3 and wire == 0:
            gtype, pos = _read_varint(buf, pos)
        elif field == 4 and wire == 2:
            ln, pos = _read_varint(buf, pos)
            geom = _decode_packed_uint32(buf[pos : pos + ln])
            pos += ln
        else:
            pos = _skip(buf, pos, wire)
    props = {}
    for k_idx, v_idx in zip(tags[0::2], tags[1::2]):
        if k_idx < len(keys) and v_idx < len(values):
            props[keys[k_idx]] = values[v_idx]
    return {"type": gtype, "props": props, "parts": _decode_geom(gtype, geom)}


def decode_mvt(raw: bytes, wanted_layers: set[str]) -> dict[str, tuple[int, list[dict[str, Any]]]]:
    if raw[:2] == b"\x1f\x8b":
        raw = gzip.decompress(raw)
    out: dict[str, tuple[int, list[dict[str, Any]]]] = {}
    pos, end = 0, len(raw)
    while pos < end:
        tag, pos = _read_varint(raw, pos)
        field, wire = tag >> 3, tag & 7
        if field == 3 and wire == 2:
            ln, pos = _read_varint(raw, pos)
            layer_buf = raw[pos : pos + ln]
            pos += ln
            name = ""
            extent = 4096
            keys: list[str] = []
            values: list[Any] = []
            feat_bufs: list[bytes] = []
            lp, lend = 0, len(layer_buf)
            while lp < lend:
                ltag, lp = _read_varint(layer_buf, lp)
                lf, lw = ltag >> 3, ltag & 7
                if lf == 1 and lw == 2:
                    ll, lp = _read_varint(layer_buf, lp)
                    name = layer_buf[lp : lp + ll].decode("utf-8", errors="replace")
                    lp += ll
                elif lf == 2 and lw == 2:
                    ll, lp = _read_varint(layer_buf, lp)
                    feat_bufs.append(layer_buf[lp : lp + ll])
                    lp += ll
                elif lf == 3 and lw == 2:
                    ll, lp = _read_varint(layer_buf, lp)
                    keys.append(layer_buf[lp : lp + ll].decode("utf-8", errors="replace"))
                    lp += ll
                elif lf == 4 and lw == 2:
                    ll, lp = _read_varint(layer_buf, lp)
                    values.append(_decode_value(layer_buf[lp : lp + ll]))
                    lp += ll
                elif lf == 5 and lw == 0:
                    extent, lp = _read_varint(layer_buf, lp)
                else:
                    lp = _skip(layer_buf, lp, lw)
            if name in wanted_layers:
                feats = [_decode_feature(fb, keys, values) for fb in feat_bufs]
                out[name] = (extent, feats)
        else:
            pos = _skip(raw, pos, wire)
    return out


def tile_px_to_world(z: int, tx: int, ty: int, extent: int, pts: list[tuple[int, int]]) -> list[tuple[float, float]]:
    n = 1 << z
    tile_span = (2.0 * HALF_WORLD) / n
    mx0 = -HALF_WORLD + tx * tile_span
    my0 = HALF_WORLD - ty * tile_span
    mxs = [mx0 + (px / extent) * tile_span for px, _ in pts]
    mys = [my0 - (py / extent) * tile_span for _, py in pts]
    es, ns = TR_3857_TO_UTM.transform(mxs, mys)
    return [(e - WORLD_ORIGIN_E, WORLD_ORIGIN_N - nv) for e, nv in zip(es, ns)]


def signed_area(ring: list[tuple[int, int]]) -> float:
    a = 0.0
    for i in range(len(ring) - 1):
        x0, y0 = ring[i]
        x1, y1 = ring[i + 1]
        a += x0 * y1 - x1 * y0
    return 0.5 * a


def load_relief_sampler():
    import base64
    rel = json.loads((ROOT / "apps" / "slice-ui" / "src" / "scenery-relief.json").read_text(encoding="utf-8"))
    ox, oy = rel["origin"]
    w, h = rel["width"], rel["height"]
    raw = base64.b64decode(rel["data"])
    vals = struct.unpack(f"<{w * h}h", raw)
    metres = [2.4 * ((v >> 1) / 10.0) / (1.0 + ((v >> 1) / 10.0) / 640.0) for v in vals]

    def sample(wx: float, wz: float) -> float:
        i = max(0, min(w - 1, int(round(wx / 100.0)) - ox))
        j = max(0, min(h - 1, int(round(wz / 100.0)) - oy))
        return metres[j * w + i]

    return sample


def main() -> None:
    wanted = {"building", "transportation", "water", "waterway", "park", "landuse", "landcover", "poi", "place"}
    tile_files = sorted(TILE_DIR.glob("14_*.pbf"))
    if not tile_files:
        raise SystemExit(f"no tiles in {TILE_DIR}")

    buildings: list[dict[str, Any]] = []
    roads: list[dict[str, Any]] = []
    water_polys: list[list[list[int]]] = []
    park_polys: list[dict[str, Any]] = []
    landuse_polys: list[dict[str, Any]] = []
    pois: list[dict[str, Any]] = []

    road_km_by_class: Counter[str] = Counter()
    road_non_ortho_km = 0.0
    road_total_km = 0.0
    road_bridge_km = 0.0
    road_tunnel_km = 0.0
    road_bridge_count = 0
    road_tunnel_count = 0
    road_class_counts: Counter[str] = Counter()

    # Track landuse boxes for building kind classification & 100 m rasterization
    lu_spatial: dict[tuple[int, int], list[tuple[str, Polygon]]] = defaultdict(list)

    print(f"Decoding {len(tile_files)} zoom-14 tiles...")
    parsed_tiles = []
    for tf in tile_files:
        _, sx, sy = tf.stem.split("_")
        parsed_tiles.append((14, int(sx), int(sy), decode_mvt(tf.read_bytes(), wanted)))

    # Pass 1: landuse, park, water, landcover
    for z, tx, ty, layers in parsed_tiles:
        for lname in ("park", "landuse", "landcover", "water"):
            if lname not in layers:
                continue
            extent, feats = layers[lname]
            for f in feats:
                if f["type"] != 3:
                    continue
                props = f["props"]
                cls = str(props.get("class") or props.get("subclass") or lname)
                for ring in f["parts"]:
                    if len(ring) < 4 or signed_area(ring) <= 0:
                        continue  # skip holes for simple coarse stress-test polygons
                    wpts = tile_px_to_world(z, tx, ty, extent, ring)
                    poly = Polygon(wpts)
                    if not poly.is_valid:
                        poly = poly.buffer(0)
                    if poly.is_empty or not poly.intersects(CLIP_BOX):
                        continue
                    clipped = poly.intersection(CLIP_BOX)
                    geoms = list(clipped.geoms) if hasattr(clipped, "geoms") else [clipped]
                    for g in geoms:
                        if g.geom_type != "Polygon" or g.area < 120.0:
                            continue
                        simp = g.simplify(3.0, preserve_topology=True)
                        if simp.geom_type != "Polygon" or simp.area < 120.0:
                            continue
                        coords = [[round(x), round(y)] for x, y in list(simp.exterior.coords)[:-1]]
                        if len(coords) < 3:
                            continue
                        if lname == "water":
                            water_polys.append(coords)
                        elif lname == "park" or (lname == "landcover" and cls in ("wood", "grass", "wetland")) or (lname == "landuse" and cls in ("park", "cemetery")):
                            park_polys.append({"k": cls, "r": coords})
                        elif lname == "landuse" and cls in ("commercial", "industrial", "residential", "hospital", "school", "university", "railway", "stadium"):
                            landuse_polys.append({"k": cls, "r": coords})
                            bx0, bz0, bx1, bz1 = g.bounds
                            for cx in range(int(bx0 // 400), int(bx1 // 400) + 1):
                                for cz in range(int(bz0 // 400), int(bz1 // 400) + 1):
                                    lu_spatial[(cx, cz)].append((cls, g))

    # Pass 2: roads, railways & waterways
    ROAD_KEEP = {"motorway", "trunk", "primary", "secondary", "tertiary", "minor", "service", "rail", "transit"}
    for z, tx, ty, layers in parsed_tiles:
        if "transportation" in layers:
            extent, feats = layers["transportation"]
            for f in feats:
                if f["type"] != 2:
                    continue
                props = f["props"]
                cls = str(props.get("class") or "")
                if cls not in ROAD_KEEP:
                    continue
                brunnel = str(props.get("brunnel") or "")
                layer = int(props.get("layer") or (1 if brunnel == "bridge" else -1 if brunnel == "tunnel" else 0))
                ramp = 1 if props.get("ramp") else 0
                for part in f["parts"]:
                    if len(part) < 2:
                        continue
                    wpts = tile_px_to_world(z, tx, ty, extent, part)
                    line = LineString(wpts)
                    if not line.intersects(CLIP_BOX):
                        continue
                    clipped = line.intersection(CLIP_BOX)
                    geoms = list(clipped.geoms) if hasattr(clipped, "geoms") else [clipped]
                    for g in geoms:
                        if g.geom_type != "LineString" or g.length < 6.0:
                            continue
                        simp = g.simplify(1.5, preserve_topology=False)
                        pts = [[round(x), round(y)] for x, y in simp.coords]
                        if len(pts) < 2:
                            continue
                        length_km = g.length / 1000.0
                        road_km_by_class[cls] += length_km
                        road_class_counts[cls] += 1
                        if cls not in ("rail", "transit"):
                            road_total_km += length_km
                            if brunnel == "bridge" or layer > 0:
                                road_bridge_km += length_km
                                road_bridge_count += 1
                            if brunnel == "tunnel" or layer < 0:
                                road_tunnel_km += length_km
                                road_tunnel_count += 1
                            # Measure non-orthogonal (>10 deg off N/S/E/W) length
                            c = list(simp.coords)
                            for i in range(len(c) - 1):
                                dx = c[i + 1][0] - c[i][0]
                                dy = c[i + 1][1] - c[i][1]
                                seg = math.hypot(dx, dy)
                                if seg < 1.0:
                                    continue
                                ang = abs(math.degrees(math.atan2(dy, dx))) % 90.0
                                off_axis = min(ang, 90.0 - ang)
                                if off_axis > 10.0:
                                    road_non_ortho_km += seg / 1000.0
                        roads.append({
                            "p": pts,
                            "c": cls,
                            "b": brunnel[0] if brunnel else "",  # 'b'=bridge, 't'=tunnel, ''=grade
                            "l": layer,
                            "r": ramp,
                        })

    # Pass 3: buildings (with render_height, render_min_height, colour, landuse classification)
    relief_at = load_relief_sampler()
    explicit_heights = 0
    over_50 = over_100 = over_200 = 0
    max_height = 0.0
    slope_over_3m = 0
    slope_over_6m = 0
    max_plinth_drop = 0.0
    total_footprint_m2 = 0.0
    total_floor_m2 = 0.0

    for z, tx, ty, layers in parsed_tiles:
        if "building" not in layers:
            continue
        extent, feats = layers["building"]
        for f in feats:
            if f["type"] != 3:
                continue
            props = f["props"]
            if props.get("hide_3d"):
                continue
            rh = props.get("render_height")
            rm = props.get("render_min_height")
            h = float(rh) if rh is not None else 0.0
            mh = float(rm) if rm is not None else 0.0
            has_h = h > 0.0
            colour = str(props.get("colour") or "")
            for ring in f["parts"]:
                if len(ring) < 4 or signed_area(ring) <= 0:
                    continue
                wpts = tile_px_to_world(z, tx, ty, extent, ring)
                poly = Polygon(wpts)
                if not poly.is_valid:
                    poly = poly.buffer(0)
                if poly.is_empty or not poly.intersects(CLIP_BOX):
                    continue
                clipped = poly.intersection(CLIP_BOX)
                geoms = list(clipped.geoms) if hasattr(clipped, "geoms") else [clipped]
                for g in geoms:
                    if g.geom_type != "Polygon" or g.area < 36.0:
                        continue
                    simp = g.simplify(1.5, preserve_topology=True)
                    if simp.geom_type != "Polygon" or simp.area < 36.0:
                        continue
                    coords = [[round(x), round(y)] for x, y in list(simp.exterior.coords)[:-1]]
                    if len(coords) < 3:
                        continue
                    cx, cz = g.centroid.x, g.centroid.y
                    # Infer landuse class from intersecting landuse polygons
                    lu = ""
                    for cand_cls, cand_poly in lu_spatial.get((int(cx // 400), int(cz // 400)), ()):
                        if cand_poly.contains(g.centroid):
                            lu = cand_cls
                            break
                    # Default plausible height only when OSM render_height is absent
                    if has_h:
                        explicit_heights += 1
                        bh = h
                    else:
                        bh = 18.0 if g.area < 280 else (24.0 if lu == "residential" else 15.0)
                    bh = max(4.0, min(600.0, bh))
                    mh_clamped = max(0.0, min(bh - 3.0, mh))
                    if bh > 50:
                        over_50 += 1
                    if bh > 100:
                        over_100 += 1
                    if bh > 200:
                        over_200 += 1
                    if bh > max_height:
                        max_height = bh

                    # Semantic kind for procedural facade shader
                    if bh >= 120:
                        kind = "supertall"
                    elif bh >= 50 or lu == "commercial":
                        kind = "commercial"
                    elif lu in ("hospital", "school", "university", "stadium"):
                        kind = "civic"
                    elif lu == "industrial" or (g.area > 1800 and bh <= 22):
                        kind = "industrial"
                    elif g.area < 260 and bh <= 30:
                        kind = "village"
                    else:
                        kind = "residential"

                    # Plinth / slope drop diagnostic on Copernicus relief
                    hs = [relief_at(px, pz) for px, pz in coords]
                    drop = max(hs) - min(hs)
                    if drop > 3.0:
                        slope_over_3m += 1
                    if drop > 6.0:
                        slope_over_6m += 1
                    if drop > max_plinth_drop:
                        max_plinth_drop = drop

                    total_footprint_m2 += g.area
                    storeys = max(1.0, (bh - mh_clamped) / 3.4)
                    total_floor_m2 += g.area * storeys

                    rec: dict[str, Any] = {
                        "r": coords,
                        "h": round(bh, 1),
                        "k": kind[0],  # s=supertall, c=commercial, v=village, r=residential, i=industrial, g=civic
                    }
                    if mh_clamped >= 1.0:
                        rec["m"] = round(mh_clamped, 1)
                    if colour and colour.startswith("#") and len(colour) == 7:
                        rec["col"] = colour
                    if drop > 3.0:
                        rec["d"] = round(drop, 1)
                    buildings.append(rec)

    # Pass 4: named POIs / places (deduplicated)
    seen_poi: set[str] = set()
    for z, tx, ty, layers in parsed_tiles:
        for lname in ("place", "poi"):
            if lname not in layers:
                continue
            extent, feats = layers[lname]
            for f in feats:
                if f["type"] != 1 or not f["parts"]:
                    continue
                props = f["props"]
                cls = str(props.get("class") or "")
                if lname == "poi" and cls not in ("railway", "park", "hospital", "college", "stadium", "museum", "theatre", "town_hall"):
                    continue
                zh = str(props.get("name:zh") or props.get("name") or "")
                en = str(props.get("name:en") or props.get("name_en") or "")
                if not zh or zh in seen_poi:
                    continue
                wx, wz = tile_px_to_world(z, tx, ty, extent, f["parts"][0])[0]
                if not (WX0 <= wx <= WX1 and WZ0 <= wz <= WZ1):
                    continue
                seen_poi.add(zh)
                pois.append({"x": round(wx), "z": round(wz), "zh": zh, "en": en, "c": cls})

    # ---- 100 m Rasterization for Current Engine Comparison Save & Conflict Diagnostics ----
    slice_areas = json.loads((ROOT / "data" / "starts" / "slice_areas.json").read_text(encoding="utf-8"))
    gw = slice_areas["grid"]["width"]
    playable_cells: dict[int, int] = {}
    for a in slice_areas["areas"]:
        if a["id"] not in CORE_AREAS:
            continue
        for y, x0, x1 in a["runs"]:
            for x in range(x0, x1 + 1):
                playable_cells[y * gw + x] = a["id"]

    # Rasterize per 100 m cell
    ROAD_RANK = {"motorway": 3, "trunk": 3, "primary": 3, "secondary": 2, "tertiary": 2, "minor": 1, "service": 1}
    cell_road_rank: dict[int, int] = {}
    cell_has_bridge: set[int] = set()
    cell_has_tunnel: set[int] = set()
    cell_has_rail: set[int] = set()
    cell_bldg_count: Counter[int] = Counter()
    cell_bldg_floor: Counter[int] = Counter()
    cell_kind_floor: dict[int, Counter[str]] = defaultdict(Counter)
    cell_max_h: dict[int, float] = {}
    cell_has_park: set[int] = set()
    cell_has_water: set[int] = set()

    for rd in roads:
        pts = rd["p"]
        cls = rd["c"]
        if cls in ("rail", "transit"):
            for i in range(len(pts) - 1):
                x0, z0 = pts[i]; x1, z1 = pts[i + 1]
                steps = max(1, int(math.hypot(x1 - x0, z1 - z0) / 25.0))
                for s in range(steps + 1):
                    t = s / steps
                    cx = int(round((x0 + (x1 - x0) * t) / 100.0))
                    cy = int(round((z0 + (z1 - z0) * t) / 100.0))
                    cell_has_rail.add(cy * gw + cx)
            continue
        rank = ROAD_RANK.get(cls, 0)
        if rank < 2:
            continue  # only major roads (motorway..tertiary) become 100 m arterial roads
        for i in range(len(pts) - 1):
            x0, z0 = pts[i]; x1, z1 = pts[i + 1]
            steps = max(1, int(math.hypot(x1 - x0, z1 - z0) / 25.0))
            for s in range(steps + 1):
                t = s / steps
                cx = int(round((x0 + (x1 - x0) * t) / 100.0))
                cy = int(round((z0 + (z1 - z0) * t) / 100.0))
                ci = cy * gw + cx
                if rank > cell_road_rank.get(ci, 0):
                    cell_road_rank[ci] = rank
                if rd["b"] == "b" or rd["l"] > 0:
                    cell_has_bridge.add(ci)
                if rd["b"] == "t" or rd["l"] < 0:
                    cell_has_tunnel.add(ci)

    for b in buildings:
        ring = b["r"]
        cx = int(round((sum(p[0] for p in ring) / len(ring)) / 100.0))
        cy = int(round((sum(p[1] for p in ring) / len(ring)) / 100.0))
        ci = cy * gw + cx
        area = Polygon(ring).area
        fl = area * max(1.0, (b["h"] - b.get("m", 0.0)) / 3.4)
        cell_bldg_count[ci] += 1
        cell_bldg_floor[ci] += fl
        cell_kind_floor[ci][b["k"]] += fl
        if b["h"] > cell_max_h.get(ci, 0.0):
            cell_max_h[ci] = b["h"]

    for wp in water_polys:
        p = Polygon(wp)
        bx0, bz0, bx1, bz1 = p.bounds
        for cx in range(int(round(bx0 / 100.0)), int(round(bx1 / 100.0)) + 1):
            for cy in range(int(round(bz0 / 100.0)), int(round(bz1 / 100.0)) + 1):
                if p.intersects(box(cx * 100 - 50, cy * 100 - 50, cx * 100 + 50, cy * 100 + 50)):
                    cell_has_water.add(cy * gw + cx)

    for pp in park_polys:
        p = Polygon(pp["r"])
        bx0, bz0, bx1, bz1 = p.bounds
        for cx in range(int(round(bx0 / 100.0)), int(round(bx1 / 100.0)) + 1):
            for cy in range(int(round(bz0 / 100.0)), int(round(bz1 / 100.0)) + 1):
                if p.intersects(box(cx * 100 - 50, cy * 100 - 50, cx * 100 + 50, cy * 100 + 50)):
                    cell_has_park.add(cy * gw + cx)

    # Hectare collision audit (only inside the 6 playable core areas)
    playable_set = set(playable_cells)
    col_road_and_bldg = sum(1 for c in playable_set if c in cell_road_rank and cell_bldg_count[c] > 0)
    col_bridge_and_bldg = sum(1 for c in playable_set if c in cell_has_bridge and cell_bldg_count[c] > 0)
    col_triple = sum(1 for c in playable_set if c in cell_road_rank and cell_bldg_count[c] > 0 and (c in cell_has_water or c in cell_has_park))
    col_rail_and_road = sum(1 for c in playable_set if c in cell_has_rail and c in cell_road_rank)

    area_km2 = ((WX1 - WX0) * (WZ1 - WZ0)) / 1_000_000.0
    audit = {
        "extent": {
            "cells": [CELL_X0, CELL_Y0, CELL_X1, CELL_Y1],
            "worldM": [WX0, WZ0, WX1, WZ1],
            "widthKm": round((WX1 - WX0) / 1000.0, 2),
            "heightKm": round((WZ1 - WZ0) / 1000.0, 2),
            "areaKm2": round(area_km2, 2),
        },
        "buildings": {
            "total": len(buildings),
            "explicitHeight": explicit_heights,
            "over50m": over_50,
            "over100m": over_100,
            "over200m": over_200,
            "maxHeightM": round(max_height, 1),
            "footprintKm2": round(total_footprint_m2 / 1_000_000.0, 2),
            "floorMillionM2": round(total_floor_m2 / 1_000_000.0, 2),
            "slopeDropOver3m": slope_over_3m,
            "slopeDropOver6m": slope_over_6m,
            "maxPlinthDropM": round(max_plinth_drop, 1),
        },
        "roads": {
            "totalSegments": sum(road_class_counts.values()),
            "roadKmTotal": round(road_total_km, 1),
            "roadDensityKmPerKm2": round(road_total_km / area_km2, 2),
            "nonOrthogonalKm": round(road_non_ortho_km, 1),
            "nonOrthogonalShare": round(road_non_ortho_km / max(0.001, road_total_km), 3),
            "bridgeSegments": road_bridge_count,
            "bridgeKm": round(road_bridge_km, 1),
            "tunnelSegments": road_tunnel_count,
            "tunnelKm": round(road_tunnel_km, 1),
            "kmByClass": {k: round(v, 1) for k, v in sorted(road_km_by_class.items())},
        },
        "hectareCollisions": {
            "playableCoreCells": len(playable_set),
            "roadAndBuildingSameCell": col_road_and_bldg,
            "bridgeAndBuildingSameCell": col_bridge_and_bldg,
            "railAndRoadSameCell": col_rail_and_road,
            "tripleRoadBuildingParkOrWater": col_triple,
        },
        "polygons": {
            "water": len(water_polys),
            "parksAndGreen": len(park_polys),
            "landuse": len(landuse_polys),
            "pois": len(pois),
        },
    }

    # Build compact 100 m raster payload for Step 3 (playable core cells only)
    raster_cells = []
    for c in sorted(playable_set):
        rank = cell_road_rank.get(c, 0)
        b_cnt = cell_bldg_count.get(c, 0)
        fl = round(cell_bldg_floor.get(c, 0.0))
        dom = cell_kind_floor[c].most_common(1)[0][0] if c in cell_kind_floor else ""
        raster_cells.append({
            "c": c,
            "a": playable_cells[c],
            "r": rank,  # 0=none, 2=street, 3=avenue
            "b": b_cnt,
            "f": fl,
            "k": dom,
            "mh": round(cell_max_h.get(c, 0.0)),
            "pk": 1 if c in cell_has_park else 0,
            "wt": 1 if c in cell_has_water else 0,
        })

    OUT_PUBLIC.parent.mkdir(parents=True, exist_ok=True)
    OUT_RASTER.parent.mkdir(parents=True, exist_ok=True)

    payload = {
        "source": "OpenFreeMap (OpenStreetMap ODbL) + Copernicus GLO-30 DEM",
        "bounds": {"wx0": WX0, "wz0": WZ0, "wx1": WX1, "wz1": WZ1, "cells": [CELL_X0, CELL_Y0, CELL_X1, CELL_Y1]},
        "audit": audit,
        "buildings": buildings,
        "roads": roads,
        "water": water_polys,
        "parks": park_polys,
        "pois": pois,
    }
    OUT_PUBLIC.write_text(json.dumps(payload, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    OUT_RASTER.write_text(json.dumps({"audit": audit, "cells": raster_cells}, separators=(",", ":")), encoding="utf-8")
    OUT_AUDIT.write_text(json.dumps(audit, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"Wrote {OUT_PUBLIC.relative_to(ROOT)} ({OUT_PUBLIC.stat().st_size / 1024:.1f} kB)")
    print(f"Wrote {OUT_RASTER.relative_to(ROOT)} ({OUT_RASTER.stat().st_size / 1024:.1f} kB)")
    print(json.dumps(audit, indent=2))


if __name__ == "__main__":
    main()
