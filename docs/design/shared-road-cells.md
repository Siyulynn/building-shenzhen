# Plan: a cell that holds a road and buildings

Status: the rules (steps 1 to 3) were built on 2026-12-24. The spec is [§13.4 of buildings and construction](systems/buildings-and-construction.md), which replaces the widths and details below. Steps 4 and 5 are done too: buildings line both sides of the road in their shared square, in [3D](modern-gap/shared-squares-3d.jpg) and [2D](modern-gap/shared-squares-2d.jpg), and the modern save has been rebuilt. At that point 706 of its 785 built-up squares that carried a road kept their buildings. The other 79 were land that can't be formed, civic sites or railway. This is the first of the four engine gaps Senpai agreed to close, in [the modern gap review](modern-gap-review.md). The goal is a recognisable modern city on the grid, not a copy of the real roads.

## The rule

A road takes only the land it covers. The rest of its 100 m cell can be zoned, formed and built on.

| Road | Width (placeholder) | Straight road takes | Four-way crossing takes |
|---|---:|---:|---:|
| Track | 10 m | 10% of the cell | 19% |
| Street | 20 m | 20% | 36% |
| Avenue | 40 m | 40% | 64% |

For width `w` and `n` joined sides, the road takes `w² + n × (50 − w/2) × w` m², as a whole number. The rest is the cell's **net land**.

## What the player sees

- Zone across a road and the road stays. The zone gains the land on both sides.
- Form site includes those cells. They cost and take work in proportion to their net land.
- The inspector shows a cell's road, its zone and its net land together.
- Draw a road through formed land and the zone loses only the road's land. If its buildings no longer fit, the road is refused with that reason. Demolition is a later feature.
- Bridges, villages, water, protected land and cells with a power station or school share nothing.

## What changes in the rules

| Today | After |
|---|---|
| A road cell in a zone has no road access and never counts as developable (`zoneFrontage`) | It has access at depth 1 |
| Site formation skips road cells (`commitWorks`) | It includes them, scaled by net land |
| Room is cells × 10,000 m² (`zoneRoomM2`, investor capacity, `floorSpread`) | Room is the sum of net land |
| A new road is refused on a cell with works | Unchanged at first |

Roads still join and carry freight as now. Which cells join comes from one function, `roadJoins`, which also knows the pairs kept apart ([§13.5](systems/buildings-and-construction.md)). That closed gap 2, roads that touch without joining, on 2026-12-24. In the modern save, solid 2 × 2 blocks went from 60% of road cells to 23%, in [3D](modern-gap/separate-roads-3d.jpg) and [2D](modern-gap/separate-roads-2d.jpg). `apps/cli/src/modernRoads.ts` reads the mapped lines for real connections and folds two carriageways into one line of cells.

**Calibrated on 2026-12-24.** The scripted plans can now zone across roads (`zone_roads`), and the money comes out the same, so no price changed. The figures are in [the tuning log](m6-tuning-log.md#zones-across-roads-2026-12-24). The golden runs still keep their zones off the roads.

## Old saves

They keep loading with no conversion: net land is worked out from roads and zones that saves already hold. In the January 1984 save, none of the 354 zoned cells is on a player-built road, and 70 of its 113 built road cells lie beside a zone that could take them in. So I expect old cities to look the same until the player zones across a road.

The scripted runs may move if one zones over a road. Any that do must be explained, not just updated.

## Order of work

1. The shared joins function. Every scripted run stays the same.
2. Net land, with tests: road land plus net land is always 10,000 m²; no floor is lost or invented.
3. Forming and growth on shared cells, then the road-through-formed-land rule.
4. 3D: buildings line both sides of a road in its own cell. 2D: only enough to show it, since Codex is redrawing that view.
5. Rebuild the modern save with shared cells and compare it with the review's picture.

Then gap 2 (roads side by side), gap 3 (height from density) and gap 4 (1979 fields and houses giving way).
