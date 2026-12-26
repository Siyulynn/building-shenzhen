"""The 2025 view's city: buildings, roads, water, parks and hills from Luohu to Shekou. Drawing only, never a sim input.

Usage: python pipeline/city_2025.py          (needs: pyarrow pyproj shapely numpy scipy scikit-learn rasterio)
Reads the present day from open data on public storage (no key) and writes apps/slice-ui/public/city-2025/. Downloads are
kept in build/city-2025/. Spec: docs/design/systems/city-2025.md.

Coordinates are @sz/spatial metres: x = E - 164450, z = 2533850 - N (EPSG:32650).
"""
import base64
import collections
import json
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq
import rasterio
import shapely
from pyarrow import fs
from pyproj import Transformer
from rasterio.merge import merge
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject
from scipy import ndimage
from scipy.spatial import cKDTree
from shapely.ops import substring
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.model_selection import GroupKFold

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "build/city-2025"
OUT = ROOT / "apps/slice-ui/public/city-2025"
RELEASE = "2026-12-16.0"
BUCKET = f"overturemaps-us-west-2/release/{RELEASE}"
WEST, SOUTH, EAST, NORTH = 113.80, 22.42, 114.30, 22.64
DEM = "https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N22_00_E{e}_00_DEM/Copernicus_DSM_COG_10_N22_00_E{e}_00_DEM.tif"
# the drawn ground: nodes every 100 m
GX, GZ, GW, GH = 100, 270, 421, 241
BLOCK = 20
FLOOR_M = 3.3
LAYERS = {
    ("buildings", "building"): "geometry height num_floors subtype class names sources has_parts is_underground min_height id",
    ("buildings", "building_part"): "geometry height num_floors min_height is_underground building_id",
    ("transportation", "segment"): "geometry subtype class road_flags rail_flags level_rules connectors",
    ("base", "water"): "geometry subtype class",
    ("base", "land"): "geometry subtype class",
    ("base", "land_use"): "geometry subtype class",
}


def fetch(theme, kind, columns):
    """The rows of one layer over the city, reading only the parts of the files that cover it."""
    out = CACHE / f"{RELEASE}-{kind}.parquet"
    if not out.exists():
        s3 = fs.S3FileSystem(anonymous=True, region="us-west-2")
        files = [f.path for f in s3.get_file_info(fs.FileSelector(f"{BUCKET}/theme={theme}/type={kind}"))]

        def groups(path):
            meta = pq.ParquetFile(path, filesystem=s3).metadata
            col = {meta.schema.column(i).path: i for i in range(meta.num_columns)}
            for g in range(meta.num_row_groups):
                stat = lambda c: meta.row_group(g).column(col[f"bbox.{c}"]).statistics  # noqa: B023,E731
                if stat("xmin").min <= EAST and stat("xmax").max >= WEST and stat("ymin").min <= NORTH and stat("ymax").max >= SOUTH:
                    yield path, g

        def read(job):
            t = pq.ParquetFile(job[0], filesystem=s3).read_row_group(job[1], columns=[*columns.split(), "bbox"])
            box = t["bbox"].combine_chunks()
            f = lambda c: pc.struct_field(box, c)  # noqa: E731
            return t.filter(pc.and_(pc.and_(pc.less(f("xmin"), EAST), pc.greater(f("xmax"), WEST)),
                                    pc.and_(pc.less(f("ymin"), NORTH), pc.greater(f("ymax"), SOUTH)))).drop(["bbox"])

        with ThreadPoolExecutor(16) as pool:
            jobs = [j for found in pool.map(lambda p: list(groups(p)), files) for j in found]
            pq.write_table(pa.concat_tables(pool.map(read, jobs)), out)
    return pq.read_table(out).to_pydict()


TO_UTM = Transformer.from_crs(4326, 32650, always_xy=True)


def world(wkb):
    def move(c):
        e, n = TO_UTM.transform(c[:, 0], c[:, 1])
        return np.c_[e - 164450, 2533850 - n]
    return shapely.transform(shapely.from_wkb(wkb), move)


def num(values):
    return np.array([np.nan if v is None else v for v in values], float)


def areas():
    data = json.loads((ROOT / "data/starts/slice_areas.json").read_text(encoding="utf-8"))
    lab = np.zeros((data["grid"]["height"], data["grid"]["width"]), int)
    for a in data["areas"]:
        for y, x0, x1 in a["runs"]:
            lab[y, x0:x1 + 1] = a["id"]
    return data["areas"], lab


def on(lab, x, z):
    return lab[np.clip(np.round(z / 100).astype(int), 0, lab.shape[0] - 1), np.clip(np.round(x / 100).astype(int), 0, lab.shape[1] - 1)]


# ---- ground ----

def ground(sea):
    """Bare hills at 100 m. The source is a 2011-2015 surface model that carries buildings, so lowland is smoothed hard."""
    tiles = []
    for e in (113, 114):
        path = CACHE / f"dem{e}.tif"
        if not path.exists():
            urllib.request.urlretrieve(DEM.format(e=e), path)
        tiles.append(rasterio.open(path))
    src, tf = merge(tiles)
    m = 16
    dem = np.zeros((GH + 2 * m, GW + 2 * m), "f4")
    # node (i, j) sits at world x = 100 (GX + i): the middle of its pixel
    reproject(src[0], dem, src_transform=tf, src_crs="EPSG:4326", dst_crs="EPSG:32650", resampling=Resampling.average,
              dst_transform=from_origin(164450 + 100 * (GX - m) - 50, 2533850 - 100 * (GZ - m) + 50, 100, 100))
    fine, broad = ndimage.gaussian_filter(dem, .35), ndimage.gaussian_filter(ndimage.percentile_filter(dem, 30, size=3), 3)
    t = np.maximum(np.clip((broad - 22) / 30, 0, 1), np.clip((fine - broad - 12) / 20, 0, 1))
    h = np.maximum((broad + (fine - broad) * t * t * (3 - 2 * t))[m:-m, m:-m], 1.5)
    gx, gz = np.meshgrid(100 * (GX + np.arange(GW)), 100 * (GZ + np.arange(GH)))
    h[shapely.contains_xy(sea, gx.ravel(), gz.ravel()).reshape(h.shape)] = 1
    return h


# ---- buildings ----

KINDS = "tower office home village works civic".split()
CIVIC = {"education", "medical", "civic", "religious", "government"}


def uses(land_use, x, z):
    """What today's map says the land under each point is for."""
    want = {"residential": 1, "industrial": 2, "commercial": 3, "retail": 3, "school": 4, "kindergarten": 4, "university": 4, "college": 4, "hospital": 4}
    g, code = zip(*[(q, want[c]) for q, c in zip(world(land_use["geometry"]), land_use["class"]) if c in want and q.geom_type.endswith("Polygon")])
    pts, polys = shapely.STRtree(g).query(shapely.points(x, z), predicate="intersects")
    out = np.zeros(len(x), int)
    out[pts] = np.array(code)[polys]
    return out


def estimate(x, z, g, use, known):
    """Height for the buildings nobody has measured: from size, shape, use, crowding and the measured ones nearby."""
    size, m = shapely.area(g), np.isfinite(known)
    box = shapely.minimum_rotated_rectangle(g)
    tree, xy = cKDTree(np.c_[x, z]), np.c_[x, z]
    near = tree.query_ball_point(xy, 150)
    crowd = np.array([len(n) for n in near], float)
    fill = np.array([size[n].sum() for n in near])
    middle = np.array([np.median(size[n]) for n in near])
    base = np.c_[np.log(size), shapely.length(g) / np.sqrt(size), size / np.maximum(shapely.area(box), 1), use, crowd, fill, middle]

    def around(train, at, own):
        """Log heights of the nearest measured buildings, never the building itself."""
        d, i = cKDTree(xy[train]).query(xy[at], 9)
        d, i = (d[:, 1:], i[:, 1:]) if own else (d[:, :8], i[:, :8])
        lh, ls = np.log(known[train])[i], np.log(size[train])[i]
        w = 1 / (d + 30) * np.exp(-np.abs(ls - np.log(size[at])[:, None]))
        return np.c_[(lh * w).sum(1) / w.sum(1), lh.max(1), lh.min(1), d[:, 0], d[:, 3]]

    def model():
        return HistGradientBoostingRegressor(max_iter=200, learning_rate=.05, min_samples_leaf=20, random_state=1)

    k = np.nonzero(m)[0]
    # tested on 500 m squares held out whole, so a building is never guessed from its own block
    block = (x[k] // 500) * 1000 + z[k] // 500
    test = np.zeros(len(k))
    for a, b in GroupKFold(6).split(k, groups=block):
        fit = model().fit(np.c_[base[k[a]], around(k[a], k[a], True)], np.log(known[k[a]]))
        test[b] = np.exp(fit.predict(np.c_[base[k[b]], around(k[a], k[b], False)]))
    miss = np.abs(test - known[k])
    print(f"heights: {len(k)} measured; held-out guess is off by {np.median(miss):.0f} m in the middle case, {miss.mean():.0f} m on average "
          f"(one flat guess: {np.median(np.abs(known[k] - np.median(known[k]))):.0f} m)")
    for lo, hi in ((0, 15), (15, 40), (40, 90), (90, 700)):
        q = (known[k] >= lo) & (known[k] < hi)
        print(f"  really {lo}-{hi} m: {q.sum()}, middle guess {np.median(test[q]):.0f} m, middle truth {np.median(known[k][q]):.0f} m")
    out, u = known.copy(), np.nonzero(~m)[0]
    fit = model().fit(np.c_[base[k], around(k, k, True)], np.log(known[k]))
    out[u] = np.clip(np.exp(fit.predict(np.c_[base[u], around(k, u, False)])), FLOOR_M, 100)
    return np.round(out / FLOOR_M).clip(1) * FLOOR_M * ~m + np.where(m, known, 0), miss


def buildings(lab, green):
    b, parts = fetch("buildings", "building", LAYERS["buildings", "building"]), fetch("buildings", "building_part", LAYERS["buildings", "building_part"])
    g = world(b["geometry"])
    c = shapely.centroid(g)
    x, z = shapely.get_x(c), shapely.get_y(c)
    area = on(lab, x, z)
    keep = (area > 0) & (shapely.area(g) >= 20) & np.array([not u for u in b["is_underground"]])
    # metro stations are mapped as buildings but lie under the street
    keep &= np.array([not ((n or {}).get("primary") or "").endswith(("站", "换乘通道")) or bool(p or f)
                      for n, p, f in zip(b["names"], b["height"], b["num_floors"])])
    idx = np.nonzero(keep)[0]
    g, x, z, area = g[idx], x[idx], z[idx], area[idx]
    pick = lambda name: [b[name][i] for i in idx]  # noqa: E731
    height, floors = num(pick("height")), num(pick("num_floors"))
    known = np.where(np.isfinite(height), height, floors * FLOOR_M)
    known[(known < 2.5) | (known > 620)] = np.nan
    use = uses(fetch("base", "land_use", LAYERS["base", "land_use"]), x, z)
    h, miss = estimate(x, z, g, use, known)
    size = shapely.area(g)
    shapely.prepare(green)
    inside = ~np.isfinite(known) & shapely.contains_xy(green, x, z)
    h[inside] = np.minimum(h[inside], 2 * FLOOR_M)      # an unmeasured building in a park or a wood is a low one
    crowd = np.array([len(n) for n in cKDTree(np.c_[x, z]).query_ball_point(np.c_[x, z], 60)])
    kind = np.full(len(g), 2)
    sub, cls = np.array([s or "" for s in pick("subtype")]), np.array([s or "" for s in pick("class")])
    kind[(size < 320) & (crowd > 14) & (h < 45)] = 3
    kind[(use == 3) | np.isin(sub, ["commercial"]) | (cls == "office")] = 1
    kind[(use == 2) | (sub == "industrial")] = 4
    kind[(use == 4) | np.isin(sub, list(CIVIC))] = 5
    kind[(h >= 150) & (use != 1) & ~np.isin(cls, ["apartments", "residential"])] = 0
    rows, where = [], {b["id"][i]: n for n, i in enumerate(idx)}
    has = np.array([bool(v) for v in pick("has_parts")])
    split = collections.defaultdict(list)
    for q, i in enumerate(parts["building_id"]):
        if i in where and not parts["is_underground"][q]:
            split[where[i]].append(q)
    pg = world(parts["geometry"])
    for n in range(len(g)):
        name = pick_name(b["names"][idx[n]])
        guess = not np.isfinite(known[n])
        todo = [(g[n], h[n], 0, guess)]
        if has[n] and split[n]:
            todo = []
            tops = [parts["height"][q] or (parts["num_floors"][q] or 0) * FLOOR_M for q in split[n]]
            if sum(shapely.area(pg[q]) for q in split[n]) < .6 * size[n]:   # the parts leave some of it out: keep the rest
                todo.append((g[n], min(h[n], 24) if max(tops) > 100 else h[n], 0, guess))
            for q in split[n]:
                own = parts["height"][q] or (parts["num_floors"][q] or 0) * FLOOR_M
                todo.append((pg[q], own or h[n], parts["min_height"][q] or 0, guess and not own))
        for shape, top, foot, blind in todo:
            for ring in shapely.get_parts(shape):
                rows.append((area[n], kind[n], top, foot, blind, shapely.simplify(ring, .8), name))
    return rows, (g, area, h, np.isfinite(known)), miss


def pick_name(names):
    if not names or not names.get("primary"):
        return None
    common = dict(names.get("common") or [])
    return {"zh": common.get("zh-Hans") or common.get("zh") or names["primary"], "en": common.get("en") or names["primary"]}


# ---- roads and rail ----

ROADS = ["motorway", "trunk", "primary", "secondary", "tertiary", "residential", "unclassified", "living_street"]
RAILS = {"standard_gauge": 8, "subway": 9, "light_rail": 9}
STEP, GRADE, DECK_M = 25, .06, 6.5


def spans(rules, test):
    return [(r["between"] or [0, 1]) for r in rules or [] if test(r)]


def lines(lab):
    """Road and rail pieces with a deck height at every point. Approaches climb to the bridges they lead to."""
    t = fetch("transportation", "segment", LAYERS["transportation", "segment"])
    wide = ndimage.binary_dilation(lab > 0, iterations=3)
    pieces = []
    for g, sub, cls, flags, rail, levels in zip(world(t["geometry"]), t["subtype"], t["class"], t["road_flags"], t["rail_flags"], t["level_rules"]):
        code = ROADS.index(cls) if cls in ROADS else RAILS.get(cls) if sub == "rail" else None
        if code is None:
            continue
        xy = shapely.get_coordinates(g)
        if not on(wide, xy[:, 0], xy[:, 1]).any():
            continue
        flags = (flags or []) + (rail or [])
        bridge, tunnel = (spans(flags, lambda r, w=w: w in (r["values"] or [])) for w in ("is_bridge", "is_tunnel"))
        level = [(r["value"], r["between"] or [0, 1]) for r in levels or []]
        cuts = sorted({0., 1., *[v for s in bridge + tunnel + [s for _, s in level] for v in s]})
        for a, b in zip(cuts, cuts[1:]):
            mid = (a + b) / 2
            inside = lambda s: s[0] <= mid <= s[1]  # noqa: B023,E731
            lv = next((v for v, s in level if inside(s)), 0)
            under = any(map(inside, tunnel)) or lv < 0
            deck = 0 if under else max(lv, 1 if any(map(inside, bridge)) else 0)
            line = shapely.simplify(substring(g, a, b, normalized=True), .8)
            if line.geom_type == "LineString" and line.length > 1:
                pieces.append([code, 2 if under else 1 if deck else 0, min(deck, 4) * DECK_M, shapely.segmentize(line, STEP if code < 6 or deck else 60)])
    # deck height of every ground node reached from a bridge end along the same class of road
    key = lambda p: (round(p[0]), round(p[1]))  # noqa: E731
    links, high = collections.defaultdict(list), {}
    for code, kind, deck, line in pieces:
        pts = [key(p) for p in line.coords]
        if kind == 1:
            for p in (pts[0], pts[-1]):
                high[p, code] = max(high.get((p, code), 0), deck)
        elif kind == 0:
            for p, q in zip(pts, pts[1:]):
                d = max(1, np.hypot(p[0] - q[0], p[1] - q[1]))
                links[p, code].append((q, d))
                links[q, code].append((p, d))
    queue = list(high)
    for node in queue:
        for q, d in links[node]:
            up = high[node] - GRADE * d
            if up > high.get((q, node[1]), 0) + .05:
                high[q, node[1]] = up
                queue.append((q, node[1]))
    out = []
    for code, kind, deck, line in pieces:
        pts = np.array(line.coords)
        if kind == 1:
            up = np.full(len(pts), deck)
            for end in (0, -1):          # two bridges that meet share one height
                up[end] = high[key(pts[end]), code]
        else:
            up = np.array([high.get((key(p), code), 0) if kind == 0 else 0 for p in pts])
        out.append((code, kind, pts, up))
    return out


# ---- water and green, cut along the ground's own triangles so nothing sinks into a hill ----

def cover(shape, near):
    """Whole triangles as codes 2 * cell + half, and cut ones as small shapes, over the ground cells marked in `near`."""
    whole, cut = [], []
    for j0 in range(0, GH - 1, BLOCK):
        for i0 in range(0, GW - 1, BLOCK):
            jj, ii = np.nonzero(near[j0:min(j0 + BLOCK, GH - 1), i0:min(i0 + BLOCK, GW - 1)])
            if not len(ii):
                continue
            ii, jj = ii + i0, jj + j0
            x, z = 100. * (GX + ii), 100. * (GZ + jj)
            here = shapely.intersection(shape, shapely.box(x.min(), z.min(), x.max() + 100, z.max() + 100))
            if here.is_empty:
                continue
            shapely.prepare(here)
            for half in (0, 1):
                corners = [(x, z), (x + 100, z), (x, z + 100)] if not half else [(x + 100, z + 100), (x, z + 100), (x + 100, z)]
                tris = shapely.polygons(np.stack([np.c_[c] for c in [*corners, corners[0]]], 1))
                full = shapely.covers(here, tris)
                whole += (2 * (jj[full] * GW + ii[full]) + half).tolist()
                some = ~full & shapely.intersects(here, tris)
                for p in shapely.intersection(tris[some], here):
                    cut += [q for q in shapely.get_parts(p) if q.geom_type == "Polygon" and q.area > 4]
    return whole, cut


def flat(polys):
    """Shapes as one list of numbers: rings, then per ring its points, in half metres, each as a step from the last."""
    out, last = [], np.zeros(2, int)
    for p in polys:
        p = shapely.simplify(p, .4)
        if p.is_empty or p.geom_type != "Polygon":
            continue
        rings = [p.exterior, *p.interiors]
        out.append(len(rings))
        for r in rings:
            pts = np.round(shapely.get_coordinates(r)[:-1] * 2).astype(int)
            out.append(len(pts))
            step = np.diff(np.vstack([last, pts]), axis=0)
            out += step.ravel().tolist()
            last = pts[-1]
    return out


def surfaces(lab):
    clip = shapely.box(100 * GX, 100 * GZ, 100 * (GX + GW - 1), 100 * (GZ + GH - 1))
    poly = lambda t, want: [q for g, s, c in zip(world(t["geometry"]), t["subtype"], t["class"]) if g.geom_type.endswith("Polygon") and want(s, c)  # noqa: E731
                            for q in [shapely.make_valid(shapely.simplify(g, 1.5))]]
    w = fetch("base", "water", LAYERS["base", "water"])
    land, use = fetch("base", "land", LAYERS["base", "land"]), fetch("base", "land_use", LAYERS["base", "land_use"])
    sea = shapely.union_all(poly(w, lambda s, c: s == "ocean")).intersection(clip)
    fresh = shapely.union_all(poly(w, lambda s, c: s in ("river", "lake", "reservoir", "pond", "water", "canal", "dock"))).intersection(clip)
    wood = shapely.union_all(poly(land, lambda s, c: s in ("forest", "wetland", "shrub"))).intersection(clip)
    lawn = shapely.union_all(poly(use, lambda s, c: s in ("park", "golf", "cemetery", "horticulture") or c in ("grass", "nature_reserve"))
                             + poly(land, lambda s, c: s == "grass")).intersection(clip)
    water = shapely.union_all([sea, fresh]).buffer(0)
    wood = wood.difference(water).buffer(0)
    lawn = lawn.difference(shapely.union_all([water, wood])).buffer(0)
    return sea, {"water": water, "wood": wood, "lawn": lawn}


def runs(codes):
    out = []
    for c in sorted(codes):
        if out and out[-1][0] + out[-1][1] == c:
            out[-1][1] += 1
        else:
            out.append([c, 1])
    last, flatr = 0, []
    for c, n in out:
        flatr += [c - last, n]
        last = c
    return flatr


# ---- the 2025 limits ----

def limits(info, built, roads, green):
    """How much of each area's dry land is under buildings, main roads and green today (city-2025.md §5)."""
    g, area, h, known = built
    widths = [26, 22, 18, 13, 9.5]
    decks = shapely.union_all([shapely.linestrings(p).buffer(widths[c] / 2, cap_style="flat") for c, k, p, _ in roads if c < 5 and k != 2])
    park = shapely.union_all([green["lawn"], green["wood"]])
    rows = []
    for a in info:
        land = shapely.union_all([shapely.box(100 * x0 - 50, 100 * y - 50, 100 * x1 + 50, 100 * y + 50) for y, x0, x1 in a["runs"]]).difference(green["water"])
        mine = area == a["id"]
        cx, cz = (shapely.get_x(shapely.centroid(g[mine])) / 100).round(), (shapely.get_y(shapely.centroid(g[mine])) / 100).round()
        foot = np.zeros(1_000_000)
        np.add.at(foot, (cz * 1000 + cx).astype(int), shapely.area(g[mine]))
        rows.append({"id": a["id"], "name": a["name"], "land_ha": round(land.area / 1e4), "buildings": int(mine.sum()), "measured_heights": int((mine & known).sum()),
                     "under_buildings": round(float(shapely.area(g[mine]).sum()) / land.area, 3),
                     "built_ha": int((foot >= 500).sum()),
                     "under_main_roads": round(decks.intersection(land).area / land.area, 3),
                     "green": round(park.intersection(land).area / land.area, 3),
                     "over_100m": int((mine & known & (h >= 100)).sum())})
    return rows


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{path.relative_to(ROOT)}: {path.stat().st_size / 1e6:.2f} MB")


def main():
    began = time.time()
    said = lambda what: print(f"[{time.time() - began:.0f} s] {what}", flush=True)  # noqa: E731
    CACHE.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(lambda k: fetch(*k, LAYERS[k]), LAYERS))
    info, lab = areas()
    sea, green = surfaces(lab)
    rel = ground(sea)
    said("water and green")
    rows, built, miss = buildings(lab, shapely.union_all([green["lawn"], green["wood"]]))
    said("buildings")
    roads = lines(lab)
    said("roads")

    sheets = {}
    near = np.zeros((GH, GW), bool)              # full detail on the city's land and just around it
    near[:] = ndimage.binary_dilation(lab > 0, iterations=6)[GZ:GZ + GH, GX:GX + GW]
    for name, shape in green.items():
        whole, cut = cover(shape, near)
        if name == "water":                      # the bay and the far shore need only their outline
            far = shapely.union_all([p for p in shapely.get_parts(shape) if p.area > 40_000]).simplify(12).buffer(0)
            more = cover(far, ~near)
            whole, cut = whole + more[0], cut + more[1]
        sheets[name] = {"whole": runs(whole), "cut": flat(cut)}
    net, last = [], np.zeros(2, int)
    for code, kind, pts, up in roads:
        p = np.round(pts * 2).astype(int)
        net += [code, kind, len(p)]
        for q, u in zip(p, np.round(up * 10).astype(int)):
            net += [int(q[0] - last[0]), int(q[1] - last[1]), int(u)]
            last = q
    write(OUT / "base.json", {"relief": base64.b64encode((rel * 10).round().astype("<i2").tobytes()).decode(), "sheets": sheets, "roads": net})

    districts = []
    for a in info:
        mine = [r for r in rows if r[0] == a["id"]]
        shapes, names, last = [], [], np.zeros(2, int)
        for n, (_, kind, top, foot, guess, ring, name) in enumerate(mine):
            pts = np.round(shapely.get_coordinates(ring.exterior)[:-1] * 2).astype(int)
            shapes += [int(kind) * 2 + int(guess), int(round(top * 10)), int(round(foot * 10)), len(pts)]
            shapes += np.diff(np.vstack([last, pts]), axis=0).ravel().tolist()
            last = pts[-1]
            if name:
                names.append([n, name["zh"], name["en"]])
        c = np.mean([shapely.get_coordinates(r[5].centroid)[0] for r in mine], 0).round().astype(int).tolist()
        write(OUT / f"district-{a['id']}.json", {"shapes": shapes, "names": names})
        districts.append({"id": a["id"], "name": a["name"], "at": c, "shapes": len(mine)})
    said("files")
    table = limits(info, built, roads, green)
    write(OUT / "index.json", {
        "note": "Present-day Shenzhen for the 2025 view and its limits table; never a simulation input. Written by pipeline/city_2025.py.",
        "release": RELEASE, "grid": {"x": GX, "z": GZ, "w": GW, "h": GH}, "buildings": int(len(built[0])), "measured": int(built[3].sum()),
        "miss_m": int(round(float(np.median(miss)))), "districts": districts, "limits": table})
    for r in table:
        print(r["name"]["en"], {k: v for k, v in r.items() if k not in ("id", "name")})


if __name__ == "__main__":
    sys.exit(main())
