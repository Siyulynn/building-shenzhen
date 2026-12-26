"""M3e: the December 1987 and January 1992 target plans as a game-grid reference layer.

Input:  pipeline/target_plans.yaml          (blocks as boxes, roads as straight runs; edit this file)
        data/starts/slice_areas.json, slice_landcover.json, data/reference/west_coast.json
Output: data/reference/target_plans.json
        packages/sim-core/src/targetPlan.ts  (the later plan's zoned blocks and roads, for the scripted historical player)

A block is its boxes, less the 1992 roads, land outside the game's areas, and what was still water in January 1992 (`on_fill` blocks excepted).
Both plans use the same cells for a block, so a district never shrinks between them. The page draws the result (docs/research/target-plans-1987-1992.md).
The sim's rules never read it: only the scripted historical player lays its zones and streets along it (chapters.md §5). Reruns without any raw file.
"""
import json
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "pipeline/target_plans.yaml"
OUT = ROOT / "data/reference/target_plans.json"
TS_OUT = ROOT / "packages/sim-core/src/targetPlan.ts"
ZONED = {"industrial", "residential", "commercial"}
PLANS = [("1987", "1987-12"), ("1992", "1992-01")]
USES = {"industrial", "residential", "commercial", "village", "yard", "civic", "park", "reserve"}
STATES = {"built", "works", "held"}
BASES = {"record", "later_map", "guess"}
ROAD_BASES = {"photo", "later_map", "plan_1984"}
GROUND = ["phase2.map.ground.1987", "phase2.map.land_use.mid_1990s", "phase2.map.roads.mid_1990s"]


def cells(runs):
    return {(x, y) for y, x0, x1 in runs for x in range(x0, x1 + 1)}


def runs_of(picked):
    out = []
    for x, y in sorted(picked, key=lambda c: (c[1], c[0])):
        if out and out[-1][0] == y and out[-1][2] == x - 1:
            out[-1][2] = x
        else:
            out.append([y, x, x])
    return out


def path_cells(path):
    out = set()
    for (x0, y0), (x1, y1) in zip(path, path[1:]):
        if (x0 == x1) == (y0 == y1):
            raise SystemExit(f"a road needs straight runs between distinct cells: {path}")
        out |= {(x, y) for x in range(min(x0, x1), max(x0, x1) + 1) for y in range(min(y0, y1), max(y0, y1) + 1)}
    return out


def load(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


def main():
    source = yaml.safe_load(SOURCE.read_text(encoding="utf-8"))
    land = set().union(*(cells(a["runs"]) for a in load("data/starts/slice_areas.json")["areas"]))
    cover = load("data/starts/slice_landcover.json")["areas"]
    water = set().union(*(cells(a["runs"].get("water", [])) for a in cover))
    coast = [cells(d["filled"]) for d in load("data/reference/west_coast.json")["dates"]]
    wet = water - set().union(*coast)
    roads = set().union(*(path_cells(r["path"]) for r in source["roads"]))

    taken, blocks = {}, []
    for b in source["blocks"]:
        boxed = {(x, y) for x0, y0, x1, y1 in b["boxes"] for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)}
        clash = {taken[c] for c in boxed & set(taken)}
        if clash:
            raise SystemExit(f"{b['id']} overlaps {sorted(clash)}")
        taken |= dict.fromkeys(boxed, b["id"])
        if b["basis"] not in BASES or not set(b["state"]) <= STATES | {None} or not set(b["use"]) <= USES | {None}:
            raise SystemExit(f"{b['id']}: unknown use, state or basis")
        if [u is None for u in b["use"]] != [s is None for s in b["state"]]:
            raise SystemExit(f"{b['id']}: a drawn year needs both a use and a state")
        own = runs_of((boxed & land) - roads - (set() if b.get("on_fill") else wet))
        if not own:
            raise SystemExit(f"{b['id']}: no cells left")
        x0, y0, x1, y1 = b["boxes"][0]
        blocks.append({**b, "runs": own, "label": [(x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2]})

    plans = []
    for i, (year, date) in enumerate(PLANS):
        zones = [{"id": b["id"], "name": b["name"], "use": b["use"][i], "stage": b["state"][i], "basis": b["basis"],
                  "cellCount": sum(x1 - x0 + 1 for _, x0, x1 in b["runs"]), "runs": b["runs"], "label": b["label"],
                  "claims": b.get("claims", [])} for b in blocks if b["use"][i]]
        lines = [{"name": r["name"], "class": r["class"], "basis": r["basis"], "points": [[x + .5, y + .5] for x, y in r["path"]]}
                 for r in source["roads"] if str(r["from"]) <= year]
        plans.append({"id": f"plan_{year}", "date": date, "zones": zones, "roads": lines})
        print(year, len(zones), "blocks", sum(z["cellCount"] for z in zones), "ha", len(lines), "roads")
    OUT.write_text(json.dumps({"format": 1, "generated_by": "pipeline/m3e_target_plans.py", "evidence_status": "lead",
                               "claims": GROUND, "plans": plans}, ensure_ascii=False, separators=(",", ":")) + "\n",
                   encoding="utf-8", newline="\n")
    # sim-core source carries no calendar years (sim-core.test.ts)
    lines = ["// Generated by pipeline/m3e_target_plans.py from pipeline/target_plans.yaml. Do not edit: change that file and rerun.",
             "// A lead, not evidence: what the scripted historical player builds toward (chapters.md §5).",
             "import type { CellRuns } from './state.js';", "import type { LandUse } from './enums.js';",
             "import type { RoadClass } from './params.js';", "",
             "export interface TargetBlock { readonly id: string; readonly use: LandUse; readonly runs: CellRuns }",
             "export interface TargetRoad { readonly id: string; readonly class: RoadClass; readonly path: readonly (readonly [number, number])[] }",
             "", "/** The third chapter's plan: its blocks of factories, homes and shops, as [y, x0, x1] runs. */",
             "export const TARGET_BLOCKS: readonly TargetBlock[] = Object.freeze(["]
    for b in blocks:
        if b["use"][1] in ZONED:
            runs = ", ".join(f"[{y}, {a}, {c}]" for y, a, c in b["runs"])
            lines += [f"  {{ id: '{b['id'][5:]}', use: '{b['use'][1]}',", f"    runs: [{runs}] }},"]
    lines += ["]);", "/** Its roads, as straight runs between cells. */", "export const TARGET_ROADS: readonly TargetRoad[] = Object.freeze(["]
    ids = [r["id"] for r in source["roads"]]
    if len(set(ids)) != len(ids):
        raise SystemExit("two roads share an id")
    for r in source["roads"]:
        lines.append(f"  {{ id: '{r['id']}', class: '{r['class']}', path: {r['path']} }},")
    TS_OUT.write_text("\n".join(lines + ["]);"]) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
