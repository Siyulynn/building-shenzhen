# Plan: the old town in 3D, its edges, and slanted roads

**Date:** 2026-12-24
**Status:** plan. Nothing is built yet. It extends the order of work in [shared-road-cells.md](shared-road-cells.md).
**Checked on:** the uncommitted 2D rework in the main folder, game start (January 1979), both views.

## Why the market town disappears in 3D

It isn't drawn. The centre of 深圳墟 is [rice fields and a dirt crossroads](modern-gap/old-town-3d-1979-before.jpg).

- The 2D map draws 1,785 old-town houses from the atlas (`apps/slice-ui/src/xu.json`). No 3D file reads that data.
- The 3D view places houses only on squares whose 1979 land cover is town or village (`live-city.ts`). Of the 23 squares at least half inside the old town's outline, 13 are farmland, 9 upland and 1 town. Only 3 get any houses, and 39 houses in all fall inside the outline.
- The land-cover grid is a coarse satellite reading that the rules use. Changing it could move the balance, so this plan leaves it alone.

## Why the edge looks cut out

The export keeps the houses inside the outline and drops the rest. The atlas already has settlements running up to that edge:

| Atlas settlement | Houses within 100 m of the outline | Within 400 m |
|---|---|---|
| Rail and market edge | 164 | 538 |
| Town north | 71 | 706 |
| Hubei (湖贝) | 0 | 412 |
| Xiangxi and northeast | 0 | 82 |
| **Total** | **235** | **1,738** |

The atlas also has fields and a pond strip within 30 m of the outline. So the missing surroundings mostly exist, and we needn't invent a fringe. They are modelled from a September 1980 image. Like the old town, they stay a `lead`, shown as illustrative scenery.

## The work

### 1. Old town and surroundings, both views

1. Extend `export-xu.mjs` to include the neighbouring houses, lanes, fields and pond, tagged by settlement.
2. Build one shared list of scenery houses for both views. Where it applies, the generic village houses step aside, so nothing is drawn twice.
3. 3D: draw each house as a simple block with a pitched roof in one batch, with the traced lanes and the two main streets. Arcades and finer detail appear only close up.
4. 2D: drop the hard outline fill and draw the same houses across it.
5. A scenery house disappears once its square is formed, zoned for building or given a road, as the 2D map already does. The old town itself stays protected from zoning.

**Cost.** A block with a pitched roof is about 16 to 18 triangles, so 1,785 houses are about 30,000 and all 3,523 about 60,000, before shadows. The limit for the view is 250,000, and the modern save already exceeds it. Distant houses must therefore merge into simpler blocks. Measure before and after.

**Done when:** the crossroads and dense rows are recognisable in 3D from the default camera; no straight cut shows at the outline in either view; the rules, saves and scripted runs don't change.

### 2. Slanted roads, both views

The rework smooths a road that steps on every square. The opening roads run straight for many squares, step sideways by one or two, then run straight again. Those still show as separate kinks.

- Treat the road's squares as a corridor and pull the line tight through it wherever the road steps one way and then back. It becomes a gentle slant that never leaves its own squares.
- Leave single corners, junctions and straight grid streets as they are.
- Apply it in the shared drawing function (`road-geometry.ts`), so both views match. The rules and saves don't change.
- A road that makes one large sideways move will still bend. Real diagonal roads stay out, as [decided](road-junctions-plan.md).

3D also paves every road class 16 m wide. Give track, street and avenue their own widths in the same step.

**Done when:** the road from the west to the railway reads as slants instead of steps; tests show every line stays inside its squares; grid streets don't move.

## Order

1. Old town and its surroundings.
2. Slanted roads and road widths, with the shared joins function that the engine work needs anyway.
3. Squares that hold a road and buildings.
4. Roads side by side without joining.
5. 3D building height from density.
6. 1979 fields and houses giving way to later land.

The first two are drawing only, so they can't disturb the balance, and they fix what a player sees in the first minute. Engine rules begin at 3.

## Notes for the 2D work

- Item 1 replaces the old-town block in `atlas.js` that fills and clips to the outline. Please don't fine-tune that edge.
- Item 1 changes which houses `live-city.ts` returns near the old town. The shape of each entry can stay the same.
- Item 2 changes the curves from `road-geometry.ts`, not its inputs.
