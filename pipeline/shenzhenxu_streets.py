"""Export reference-only Shenzhenxu digitizing as the atlas street register.

Usage: python -I pipeline/shenzhenxu_streets.py <vector/network folder>
"""

import argparse
import json
import re
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "apps/snapshot-3d/shenzhenxu-streets.json"
MAP = "atlas.shenzhenxu.street_network_1948_trace"
DECK = "atlas.shenzhenxu.designer_georeferenced_reconstruction"
EAST_GATES = "atlas.shenzhenxu.east_gate_junction_leads"
FRAME = "x = easting - 164450; z = 2533850 - northing"
KH9_NAMES = {"解放路", "人民北路"}
LOCAL_NAMES = {
    "西门": "Ximen", "老北门": "Lao Beimen", "老东门": "Lao Dongmen", "老南门": "Lao Nanmen",
    "新北门": "Xin Beimen", "新东门": "Xin Dongmen", "新南门": "Xin Nanmen", "炮楼": "Paolou",
    "球场": "Qiuchang", "水田": "Shuitian", "菜地": "Caidi",
}


def features(source, filename, geometry_type):
    data = json.loads((source / filename).read_text(encoding="utf-8"))
    if data["coordinate_frame"]["transform"] != FRAME:
        raise ValueError(f"{filename}: expected atlas world metres")
    for feature in data["features"]:
        if feature["geometry"]["type"] != geometry_type:
            raise ValueError(f"{filename}: expected {geometry_type}")
        yield feature["properties"], feature["geometry"]["coordinates"]


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def named(zh, en):
    return {"name": {"zh": zh, "en": en}} if zh else {}


def point(pair):
    return [round(value, 1) for value in pair]


def points(coords):
    result = []
    for pair in coords:
        xy = point(pair)
        if not result or xy != result[-1]:
            result.append(xy)
    return result


def streets(source):
    for prop, coords in features(source, "xu-streets-1980.geojson", "LineString"):
        if prop["source"] in {"band", "kh9"} or prop["name"] in KH9_NAMES:
            continue
        if prop["source"] not in {"map", "gap", "both"}:
            raise ValueError(f"{prop['id']}: unexpected source")
        kind = prop["class"]
        if kind not in {"main", "street", "lane", "alley"}:
            raise ValueError(f"{prop['id']}: unexpected class {kind}")
        is_street = prop["name"] or kind in {"main", "street"}
        if prop["name"] and not prop["name_en"]:
            raise ValueError(f"{prop['id']}: missing pinyin")
        prefix = slug(prop["name_en"] or prop["trace_refs"][0])
        line = points(coords)
        if len(line) < 2:
            raise ValueError(f"{prop['id']}: street collapses at 0.1 m")
        yield {
            "id": f"{prefix}-{prop['id']}",
            **named(prop["name"], prop["name_en"]),
            "cls": "street" if is_street else "lane",
            "half": 2 if is_street else 0.8 if kind == "alley" else 1.25,
            "points": line,
            "source": prop["source"],
            "status": "lead",
            "claims": [MAP, DECK],
        }


def markers(source):
    for prop, coords in features(source, "xu-gates-towers.geojson", "Point"):
        zh = prop["label"]
        en = LOCAL_NAMES[zh]
        x, z = point(coords)
        claims = [DECK, EAST_GATES] if zh in {"老东门", "新东门"} else [DECK]
        yield {
            "id": f"{slug(en)}-{prop['id']}", "kind": prop["kind"], **named(zh, en),
            "x": x, "z": z, "status": "lead", "claims": claims,
        }


def open_spaces(source):
    for prop, rings in features(source, "xu-open-spaces.geojson", "Polygon"):
        if len(rings) != 1:
            raise ValueError(f"{prop['id']}: atlas open-space schema only supports a single ring")
        zh = prop["name"]
        ring = points(rings[0])
        if ring[0] == ring[-1]:
            ring.pop()
        if len(set(map(tuple, ring))) < 3:
            raise ValueError(f"{prop['id']}: open space collapses at 0.1 m")
        yield {
            "id": prop["id"], **named(zh, LOCAL_NAMES.get(zh)),
            "ring": ring, "status": "lead", "claims": [MAP, DECK] if prop["source"] == "map" else [DECK],
        }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Reference-only vector/network directory")
    args = parser.parse_args()
    data = {
        "_note": {
            "en": f"Derived geometry from the 1948 Shenzhenxu map and the designer's georeferenced reconstruction; inherited lanes modelled for 1980. UTM 50N atlas metres: {FRAME}. Widths are class defaults, not measured clearances.",
            "zh": "由1948年深圳墟图与设计师地理配准复原图提取几何，旧街巷按1980年状态建模。采用UTM 50N图集米制坐标：x = 东坐标 − 164450，z = 2533850 − 北坐标。宽度为分类默认值，并非实测净宽。",
        },
        "streets": list(streets(args.source)),
        "markers": list(markers(args.source)),
        "openSpaces": list(open_spaces(args.source)),
    }
    # Keep each record together so a geometry revision is easy to review in Git.
    sections = [f'  "_note": {json.dumps(data["_note"], ensure_ascii=False)}']
    for key in ("streets", "markers", "openSpaces"):
        records = ",\n".join("    " + json.dumps(record, ensure_ascii=False) for record in data[key])
        sections.append(f'  "{key}": [\n{records}\n  ]')
    OUT.write_text("{\n" + ",\n".join(sections) + "\n}\n", encoding="utf-8")


if __name__ == "__main__":
    main()
