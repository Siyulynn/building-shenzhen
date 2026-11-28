"""Author or check the two zoning plates' UTM design polygons. Run with the pipeline venv."""
import argparse
import json
import re
import runpy
from collections import defaultdict
from itertools import combinations, pairwise
from math import floor
from pathlib import Path

from shapely import set_precision
from shapely.geometry import LineString, Point, Polygon, box, mapping
from shapely.geometry.polygon import orient
from shapely.ops import nearest_points, transform, unary_union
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
SUPPORT = 20 / cell
ROUTE_GAPS = "polygon_route_gaps"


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


def corridors(rows):
    roads = [geom.buffer(ROAD_STROKE[grade, state] / (2 * maps["SCALE"]))
             for _, grade, state, geom in rows if not geom.is_empty]
    rail = maps["rail"].buffer(RAIL_HALF)
    water = unary_union([maps["water_edges"], maps["channels"]])
    avenues = unary_union([geom for _, tier, _, geom in rows if tier == "avenue"])
    return unary_union([rail, *roads]), water, avenues


def resolved_areas(phase):
    routes = maps["drawn_routes"](phase)
    avenues = maps["cells_for_routes"]([line for _, tier, _, line in routes if tier == "avenue"])
    context, blocked = maps["resolve_context"](phase, avenues)
    return [*context, *maps["proposed_cells"](phase, routes, blocked)]


def atlas_targets(phase, rows, masks):
    """Recover the old owner from the exact cell, or the box and its claims in avenue cells."""
    by_cell = {cell: area["id"] for area, cells in rows for cell in cells}
    sources = {area["id"]: area_source(area, masks) for area, _ in rows}
    area_claims = {area["id"]: set(area["claims"]) for area, _ in rows}
    targets = defaultdict(list)
    model_pads = {}
    field_pins = {}
    register = maps["load"](maps["ATLAS"] / "municipal-epochs.json")

    def owner(point, claims, model=False):
        cell_owner = by_cell.get((floor(point.x), floor(point.y)))
        candidates = [key for key, geom in sources.items() if geom.covers(point)]
        claimed = [key for key in candidates if area_claims[key].intersection(claims)]
        if model and len(claimed) == 1:
            return claimed[0]
        return cell_owner or (claimed or candidates or [None])[0]

    for feature in register["features"]:
        state = feature["states"].get(phase, {})
        if not (model := state.get("model")):
            continue
        point = Point(maps["to_grid"](model["at"]))
        if zone := owner(point, [*feature["claims"], *state.get("claims", [])], model=True):
            targets[zone].append((feature["id"], point))
            west, south, east, north = model["clear"]
            pad = box(*maps["to_grid"]((west, north)), *maps["to_grid"]((east, south)))
            model_pads[feature["id"]] = point, pad

    if phase == "visit":
        paint = {area["id"] for area, _ in rows if area["ground_state"] != "retained_farm"}
        developed = {cell for cell, key in by_cell.items() if key in paint}
        routes = maps["drawn_routes"](phase)
        avenues = maps["cells_for_routes"]([line for _, tier, _, line in routes if tier == "avenue"])
        old_verges = {(x, y) for x, y in avenues if (x, y) not in by_cell and any(
            neighbour in developed for neighbour in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)))}
        field_cover = unary_union([maps["polygon_in_grid"](feature["geometry"]).buffer(0)
                                   for feature in maps["core"]["layers"]["cover"] if feature["kind"] == "field"])
        for site in maps["stage_b"]["sites"]:
            # Existing pins resolve to the model above; reference pins are never placed.
            if not site.get("at") or site["mode"] in {"existing", "reference"}:
                continue
            point = Point(maps["to_grid"](site["at"]))
            zone = owner(point, site["claims"])
            if zone and area_claims[zone].intersection(site["claims"]):
                targets[zone].append((site["id"], point))
                continue
            square = floor(point.x), floor(point.y)
            if (site["mode"] == "inferred" and square not in developed and square not in old_verges
                    and field_cover.covers(point)):
                # A map-label proxy never displaced September fields on its own.
                field_pins[site["id"]] = point
    return targets, model_pads, field_pins


def design_routes(phase, model_pads):
    """As in Stage B, yield the design preview trace where an estimated road meets a model pad."""
    rows, gaps = [], {}
    for key, grade, state, geom in maps["drawn_routes"](phase):
        if state == "proxy" and not geom.is_empty:
            half = ROAD_STROKE[grade, state] / (2 * maps["SCALE"])
            pads = [pad.buffer(half) for point, pad in model_pads.values() if geom.distance(point) <= half]
            if pads:
                gaps[key] = utm_document(unary_union(pads))
                geom = geom.difference(maps["polygon_in_grid"](gaps[key]))
        rows.append((key, grade, state, geom))
    return rows, gaps


def required_points(rows, anchors, exclusions):
    required = defaultdict(list)
    for area, cells in rows:
        key = area["id"]
        required[key].extend(anchors[key])
        sites = {claim.rsplit(".", 1)[0] for claim in area["claims"]}
        named_cells = {}
        for site in sorted(sites & maps["site_cells"].keys()):
            col, row = maps["site_cells"][site]["cell"]
            point = Point(col + .5, row + .5)
            if maps["geometry_for"](area).covers(point):
                named_cells[col, row] = site
        for col, row in sorted(cells | named_cells.keys()):
            point = Point(col + .5, row + .5)
            # Site placements are 100 m cell references too; only genuine corridors exempt a centre.
            if not exclusions.covers(point):
                required[key].append((named_cells.get((col, row), f"cell ({col}, {row})"), point))
    return required


def preserve_points(shapes, required, exclusions, model_pads):
    """Restore local dry frontage where snapping would orphan an authored point."""
    targets = {key: unary_union([p.buffer(CLEARANCE * 4) for _, p in points])
               for key, points in required.items()}
    dry = window.difference(exclusions.buffer(CLEARANCE))
    for key, points in required.items():
        others = unary_union([g for other, g in targets.items() if other != key])
        patches = []
        for label, p in points:
            if shapes[key].contains(p):
                continue
            patch = model_pads[label][1] if label in model_pads else p.buffer(SUPPORT)
            nearest = nearest_points(p, shapes[key])[1]
            if p.distance(nearest) <= TOLERANCE:
                patch = patch.union(LineString([p, nearest]).buffer(SUPPORT / 2))
            patches.append(patch)
        if not patches:
            continue
        patch = unary_union(patches).intersection(dry).difference(others)
        for other in sorted(shapes.keys() - {key}):
            shapes[other] = shapes[other].difference(patch.buffer(CLEARANCE))
        shapes[key] = shapes[key].union(patch)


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
    rows = resolved_areas(phase)
    anchors, pads, field_pins = atlas_targets(phase, rows, masks)
    routes, gaps = design_routes(phase, pads)
    road, water, avenues = corridors(routes)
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
    shapes = {}
    docs = {}
    for area, _ in rows:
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
        shapes[area["id"]] = geom

    required = required_points(rows, anchors, exclusions)
    preserve_points(shapes, required, exclusions, pads)
    field_cuts = unary_union([point.buffer(SUPPORT / 2) for point in field_pins.values()])
    developed = []
    for area, _ in rows:
        key = area["id"]
        if area["ground_state"] != "retained_farm":
            shapes[key] = shapes[key].difference(field_cuts)
        doc = utm_document(shapes[key])
        geom = maps["polygon_in_grid"](doc)
        docs[key] = doc
        if area["ground_state"] != "retained_farm":
            developed.append(geom)
        base_boxes = unary_union([box(*bounds) for bounds in area["boxes"]])
        previous = page.get("inherited_polygons", {}).get(key, area.get("polygon"))
        before = maps["polygon_in_grid"](previous).area if previous else 0
        print(f"{phase:7s} {key:24s} {geom.area:8.2f} / {base_boxes.area:8.2f} ha "
              f"({geom.area - before:+.4f} ha vs stored)")

    if phase == "visit":
        # Reproduce the disturbed verge along developed avenue frontages as a separate
        # atlas-only strip. Its reach along a frontage is the old one-cell adjacency distance.
        verge = avenues.buffer(.28).intersection(unary_union(developed).buffer(1))
        verge = verge.intersection(window).difference(
            unary_union([*shapes.values(), exclusions, field_cuts]).buffer(CLEARANCE))
        docs["avenue-verge"] = utm_document(verge)
    fields = {area["id"] for area, _ in rows if area["ground_state"] == "retained_farm"}
    verify(phase, docs, road, water.union(wet_classes), required, anchors, field_pins, fields)
    return docs, gaps


def verify(phase, docs, road, wet, required, anchors, field_pins, fields):
    shapes = {key: maps["polygon_in_grid"](doc) for key, doc in docs.items()}
    for key, geom in shapes.items():
        assert geom.is_valid and window.covers(geom), (phase, key, "invalid or outside window")
        assert geom.intersection(wet).area == 0, (phase, key, "water overlap")
        assert geom.intersection(road).area == 0, (phase, key, "road or rail overlap")
    for (key, geom), (other, neighbour) in combinations(shapes.items(), 2):
        assert geom.intersection(neighbour).area == 0, (phase, key, other, "zone overlap")
    for key, points in required.items():
        for label, point in points:
            assert shapes[key].contains(point), (phase, key, f"lost anchor or centre: {label}", point.wkt)
    for label, point in field_pins.items():
        assert not any(geom.covers(point) for key, geom in shapes.items() if key not in fields), (
            phase, f"inferred site no longer on retained field: {label}", point.wkt)
    print(f"{phase}: verified {sum(map(len, anchors.values()))} atlas anchors, "
          f"{sum(map(len, required.values())) - sum(map(len, anchors.values()))} dry cell/site centres; "
          f"{len(field_pins)} inferred field pins; road, rail, water and overlap checks passed")


def write_polygons(opening_result, visit_result, path):
    # Keep the compact, hand-authored box/claim rows readable; only rewrite generated fields.
    source = path.read_text(encoding="utf-8")
    source = re.sub(r'\n    "inherited_polygons": \{\n.*?\n    \},', "", source, flags=re.S)
    source = re.sub(r'\n    "avenue_verge_polygon": [^\n]+,\n', "\n", source)
    source = re.sub(r'\n    "polygon_route_gaps": [^\n]+,\n', "\n", source)

    def compact(doc):
        return json.dumps(doc, separators=(",", ":"), ensure_ascii=False)

    def attach(page, docs):
        def row(match):
            begin, key, end = match.groups()
            return f'{begin},\n        "polygon": {compact(docs[key])}' + "}" + end
        return re.sub(r'(?m)^(      \{"id": "([^"]+)"[^\n]*?)(?:,\n        "polygon": [^\n]+)?\}(,?)$',
                      row, page)

    def attach_gaps(page, gaps):
        if not gaps:
            return page
        return re.sub(r'(?m)^(    "date": [^\n]+)$',
                      lambda m: m[0] + f'\n    "{ROUTE_GAPS}": {compact(gaps)},', page)

    opening, opening_gaps = opening_result
    visit, visit_gaps = visit_result
    start, january = source.split('\n  "visit": {', maxsplit=1)
    january, routes = january.split('\n  "routes": {', maxsplit=1)
    january = attach_gaps(attach(january, visit), visit_gaps)
    inherited = ",\n".join(f'      "{key}": {compact(visit[key])}' for key in plan["visit"]["inherit"])
    january = re.sub(r'(?m)^(    "inherit": [^\n]+)$',
                     lambda m: m[0] + f'\n    "inherited_polygons": {{\n{inherited}\n    }},'
                                     f'\n    "avenue_verge_polygon": {compact(visit["avenue-verge"])},',
                     january)
    result = attach_gaps(attach(start, opening), opening_gaps) + '\n  "visit": {' + january + '\n  "routes": {' + routes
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
            rows = resolved_areas(phase)
            anchors, pads, field_pins = atlas_targets(phase, rows, masks)
            routes, gaps = design_routes(phase, pads)
            assert page.get(ROUTE_GAPS, {}) == gaps, (phase, "stale design road gaps")
            road, water, _ = corridors(routes)
            wet = water.union(classes_mask(masks, maps["WET"]))
            required = required_points(rows, anchors, road.union(wet))
            fields = {area["id"] for area, _ in rows if area["ground_state"] == "retained_farm"}
            verify(phase, docs, road, wet, required, anchors, field_pins, fields)
    else:
        opening, visit = (derive(phase, masks) for phase in ("opening", "visit"))
        write_polygons(opening, visit, maps["OUTPUT"] / "core-basin-proposals.json")


if __name__ == "__main__":
    main()
