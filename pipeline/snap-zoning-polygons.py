"""Author or check the two zoning plates' UTM design polygons. Run with the pipeline venv."""
import argparse
import json
import re
import runpy
from collections import defaultdict
from itertools import combinations, pairwise
from pathlib import Path

from shapely import set_precision
from shapely.geometry import LineString, Polygon, box, mapping
from shapely.geometry.polygon import orient
from shapely.ops import transform, unary_union
from shapely.strtree import STRtree

maps = runpy.run_path(str(Path(__file__).with_name("make-zoning-maps.py")))
plan, window, cell = (maps[k] for k in ("plan", "window", "cell"))
parts = maps["parts"]
TOLERANCE = 60 / cell
# The road strokes on the plates, converted to physical half-widths. Rail uses the
# existing 17 m barrier. Dashed start fixtures are game guides, not route footprints.
ROAD_STROKE = {("avenue", "dated"): 4.8, ("avenue", "proxy"): 4.0,
               ("street", "dated"): 2.3, ("street", "proxy"): 2.3,
               ("track", "proxy"): 1.3}
RAIL_HALF = .17
# Millimetre storage; pad the corridor cut by 5 mm so output rounding never paints it.
CLEARANCE = .005 / cell


def land_masks():
    by_class = defaultdict(list)
    for (x, y), kind in maps["land"].items():
        by_class[kind].append(box(x, y, x + 1, y + 1))
    return {kind: unary_union(cells) for kind, cells in by_class.items()}


def classes_mask(masks, kinds):
    return unary_union([masks[kind] for kind in sorted(kinds) if kind in masks])


def area_source(area, masks):
    envelope = maps["geometry_for"](area).context
    if area.get("stage") == "inherited":
        kinds = area.get("land_classes", ["town"] if area["use"] == "commercial" else ["town", "village"])
        return envelope.intersection(classes_mask(masks, kinds))
    return envelope


def corridors(phase):
    rows = maps["drawn_routes"](phase)
    roads = [geom.buffer(ROAD_STROKE[grade, state] / (2 * maps["SCALE"]))
             for _, grade, state, geom in rows if not geom.is_empty]
    rail = maps["rail"].buffer(RAIL_HALF)
    water = unary_union([maps["water_edges"], maps["channels"]])
    avenues = unary_union([geom for _, tier, _, geom in rows if tier == "avenue"])
    return unary_union([rail, *roads]), water, avenues


class BoundaryGuides:
    def __init__(self, geometry):
        segments = [LineString([a, b]) for line in parts(geometry, "LineString")
                    for a, b in pairwise(line.coords) if a != b]
        self.segments = segments
        self.tree = STRtree(segments)

    def strips(self, a, b):
        """Swept strips between a box edge and its nearest roughly parallel guide."""
        length = LineString([a, b]).length
        if length < 1e-9:
            return
        dx, dy = (b[0] - a[0]) / length, (b[1] - a[1]) / length

        def local(p):
            x, y = p[0] - a[0], p[1] - a[1]
            return x * dx + y * dy, y * dx - x * dy

        def point(t, s):
            return a[0] + t * dx - s * dy, a[1] + t * dy + s * dx

        # Parameter t runs along the edge; positive signed s is inside the oriented ring.
        candidates = []
        bounds = LineString([a, b]).buffer(TOLERANCE).envelope
        for i in sorted(self.tree.query(bounds)):
            (t0, s0), (t1, s1) = sorted(map(local, self.segments[i].coords))
            if t1 - t0 < 1e-9 or abs(s1 - s0) > t1 - t0:
                continue  # A crossing is a clip, not a frontage guide.
            slope = (s1 - s0) / (t1 - t0)
            offset = s0 - slope * t0
            start, end = max(0, t0), min(length, t1)
            if abs(slope) > 1e-9:
                lo, hi = sorted(((-TOLERANCE - offset) / slope, (TOLERANCE - offset) / slope))
                start, end = max(lo, start), min(hi, end)
            elif abs(offset) > TOLERANCE:
                continue
            if end - start > 1e-9:
                candidates.append((start, end, slope, offset))

        # The nearest guide can change at endpoints, at s=0, or where two |s| tie.
        breaks = {t for start, end, _, _ in candidates for t in (start, end)}
        for start, end, slope, offset in candidates:
            if abs(slope) > 1e-9 and start < (zero := -offset / slope) < end:
                breaks.add(zero)
        for (a0, a1, m, c), (b0, b1, n, d) in combinations(candidates, 2):
            for sign in (1, -1):
                if abs(m - sign * n) > 1e-9:
                    meeting = (sign * d - c) / (m - sign * n)
                    if max(a0, b0) < meeting < min(a1, b1):
                        breaks.add(meeting)
        for start, end in pairwise(sorted(breaks)):
            mid = (start + end) / 2
            possible = [(abs(m * mid + c), m, c) for lo, hi, m, c in candidates if lo <= mid <= hi]
            if end - start < 1e-9 or not possible:
                continue
            distance, m, c = min(possible)
            if distance < 1e-9:
                continue
            # Clamp floating-point noise at s=0 so triangular strips are valid too.
            s0, s1 = (0 if abs(s) < 1e-9 else s for s in (m * start + c, m * end + c))
            yield m * mid + c < 0, Polygon([point(start, 0), point(end, 0), point(end, s1), point(start, s0)])

    def snap(self, source):
        add, remove = [], []
        for part in parts(source.simplify(0), "Polygon"):
            piece = orient(part)
            for ring in (piece.exterior, *piece.interiors):
                for a, b in pairwise(ring.coords):
                    for outward, strip in self.strips(a, b):
                        (add if outward else remove).append(strip)
        return source.union(unary_union(add)).difference(unary_union(remove))


def utm_document(geom):
    ox, oy = plan["grid"]["origin_top_left"]
    geom = unary_union(list(parts(geom, "Polygon")))
    geom = transform(lambda x, y: (ox + x * cell, oy - y * cell), geom)
    # Canonicalise after precision reduction so reruns produce identical rings and components.
    geom = set_precision(geom, .001).normalize()
    if geom.geom_type not in {"Polygon", "MultiPolygon"} or geom.is_empty:
        raise ValueError(f"Expected nonempty polygon, got {geom.geom_type}")
    doc = mapping(geom)
    # Drop binary floating-point noise in GEOS precision-grid coordinates.
    def rounded(value):
        return round(value, 3) if isinstance(value, float) else [rounded(item) for item in value]
    doc["coordinates"] = rounded(doc["coordinates"])
    return doc


def derive(phase, masks):
    page = plan[phase]
    inherited = [z for z in plan["opening"]["zones"] if z["id"] in page.get("inherit", [])]
    rows = [*page.get("context_areas", []), *inherited, *page["zones"]]
    road, water, avenues = corridors(phase)
    wet_classes = classes_mask(masks, maps["WET"])
    protected = classes_mask(masks, ("town", "village", "hill"))
    exclusions = unary_union([road, water, wet_classes])
    exclusion_cut = exclusions.buffer(CLEARANCE)
    # The traced cover can pull a frontage off a coarse class edge, subject to
    # the same tolerance as routes. Use only stable land-cover transitions.
    land_edges = [maps["polygon_in_grid"](feature["geometry"]).buffer(0).boundary
                  for feature in maps["core"]["layers"]["cover"]
                  if feature["kind"] in {"settlement", "upland_cover"}]
    guides = BoundaryGuides(unary_union([road.boundary, water.boundary, wet_classes.boundary, *land_edges]))
    occupied = Polygon()
    developed = []
    docs = {}
    for area in rows:
        source = area_source(area, masks)
        geom = guides.snap(source).intersection(window).difference(exclusion_cut)
        if area.get("stage") == "inherited":
            # A frontage may move within the matching class, but may not invent settlement.
            geom = geom.intersection(source)
        elif area["ground_state"] != "transport_yard":
            geom = geom.difference(protected)
        geom = geom.difference(occupied.buffer(CLEARANCE))
        doc = utm_document(geom)
        geom = maps["polygon_in_grid"](doc)
        occupied = occupied.union(geom)
        if area["ground_state"] != "retained_farm":
            developed.append(geom)
        docs[area["id"]] = doc

        base_boxes = unary_union([box(*bounds) for bounds in area["boxes"]])
        print(f"{phase:7s} {area['id']:24s} {geom.area:8.2f} / {base_boxes.area:8.2f} ha"
              + (f" ({source.area:.2f} ha class mask)" if area.get("stage") == "inherited" else ""))

    if phase == "visit":
        # Reproduce the disturbed verge along developed avenue frontages as a separate
        # atlas-only strip. Its reach along a frontage is the old one-cell adjacency distance.
        verge = avenues.buffer(.28).intersection(unary_union(developed).buffer(1))
        verge = verge.intersection(window).difference(
            unary_union([occupied, exclusions]).buffer(CLEARANCE))
        docs["avenue-verge"] = utm_document(verge)
    return docs


def verify(phase, docs, masks):
    road, water, _ = corridors(phase)
    wet = water.union(classes_mask(masks, maps["WET"]))
    shapes = {key: maps["polygon_in_grid"](doc) for key, doc in docs.items()}
    for key, geom in shapes.items():
        assert geom.is_valid and window.covers(geom), (phase, key, "invalid or outside window")
        assert geom.intersection(wet).area == 0, (phase, key, "water overlap")
        assert geom.intersection(road).area == 0, (phase, key, "road or rail overlap")
    for (key, geom), (other, neighbour) in combinations(shapes.items(), 2):
        assert geom.intersection(neighbour).area == 0, (phase, key, other, "zone overlap")


def write_polygons(opening, visit, path):
    # Keep the compact, hand-authored box/claim rows readable; only rewrite generated fields.
    source = path.read_text(encoding="utf-8")
    source = re.sub(r'\n    "inherited_polygons": \{\n.*?\n    \},', "", source, flags=re.S)
    source = re.sub(r'\n    "avenue_verge_polygon": [^\n]+,\n', "\n", source)

    def compact(doc):
        return json.dumps(doc, separators=(",", ":"), ensure_ascii=False)

    def attach(page, docs):
        def row(match):
            begin, key, end = match.groups()
            return f'{begin},\n        "polygon": {compact(docs[key])}' + "}" + end
        return re.sub(r'(?m)^(      \{"id": "([^"]+)"[^\n]*?)(?:,\n        "polygon": [^\n]+)?\}(,?)$',
                      row, page)

    start, january = source.split('\n  "visit": {', maxsplit=1)
    january, routes = january.split('\n  "routes": {', maxsplit=1)
    january = attach(january, visit)
    inherited = ",\n".join(f'      "{key}": {compact(visit[key])}' for key in plan["visit"]["inherit"])
    january = re.sub(r'(?m)^(    "inherit": [^\n]+)$',
                     lambda m: m[0] + f'\n    "inherited_polygons": {{\n{inherited}\n    }},'
                                     f'\n    "avenue_verge_polygon": {compact(visit["avenue-verge"])},',
                     january)
    result = attach(start, opening) + '\n  "visit": {' + january + '\n  "routes": {' + routes
    updated = json.loads(result)
    for phase, expected in (("opening", opening), ("visit", visit)):
        page = updated[phase]
        stored = {a["id"]: a["polygon"] for a in [*page["context_areas"], *page["zones"]]}
        stored.update(page.get("inherited_polygons", {}))
        if phase == "visit":
            stored["avenue-verge"] = page["avenue_verge_polygon"]
        assert stored == expected, f"Failed to write {phase} polygons"
    path.write_text(result, encoding="utf-8", newline="\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="check committed geometry without writing")
    args = parser.parse_args()
    masks = land_masks()
    if args.check:
        for phase in ("opening", "visit"):
            page = plan[phase]
            docs = {area["id"]: area["polygon"] for area in [*page["context_areas"], *page["zones"]]}
            docs.update(page.get("inherited_polygons", {}))
            if phase == "visit":
                docs["avenue-verge"] = page["avenue_verge_polygon"]
            verify(phase, docs, masks)
            print(f"{phase}: {len(docs)} valid, disjoint polygons clear of roads, rails and water")
    else:
        opening, visit = (derive(phase, masks) for phase in ("opening", "visit"))
        verify("opening", opening, masks)
        verify("visit", visit, masks)
        write_polygons(opening, visit, maps["OUTPUT"] / "core-basin-proposals.json")


if __name__ == "__main__":
    main()
