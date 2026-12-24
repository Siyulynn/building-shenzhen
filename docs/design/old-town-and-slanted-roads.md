# Plan: the old town in 3D, its edges, and slanted roads

**Date:** 2026-12-24
**Status:** steps 1 and 2 of the order below are built. Steps 3 to 6 are still a plan. It extends the order of work in [shared-road-cells.md](shared-road-cells.md).
**Checked on:** the 2D rework now in `main` (202e8ba), at the start of a new game (January 1979). The empty old town was seen in 3D and the kinked roads in the wide 2D view. Slanted roads in 3D and close up in 2D have not been looked at yet; both views share the same curve code.
**Earlier plans:** Part 4 of the [Shenzhenxu 3D plan](shenzhenxu-fabric-and-3d-plan.md) expects the atlas generators to move into a shared package later. This plan copies their output as scenery and doesn't replace that decision.

## Result

The market town now stands in [3D](modern-gap/old-town-3d-1979-after.jpg) with its traced streets, and its neighbours carry on past the old edge in [2D](modern-gap/old-town-2d-1979-after.jpg) too.

| 3D view at the old town, new game | Triangles before | After | Draw calls before | After |
|---|---|---|---|---|
| Default zoom | 132,670 | 194,416 | 6 | 11 |
| Close | 101,690 | 117,028 | 9 | 14 |
| Zoomed right out | 284,946 | 371,384 | 6 | 11 |

Median frame times on Senpai's laptop were 6 to 15 ms before and 9 to 21 ms after. They vary between runs, so treat them as a rough guide. The widest zoom was already over the 250,000 triangle target and is now further over it.

What differs from the plan:

- The settlements' own fields and the pond strip weren't copied. The 3D view already paints fields there.
- Four whole settlements were copied (3,217 houses) instead of a 400 m ring, which would have made a new hard edge.
- A road that steps sideways by two squares at once still shows a bend. The road (广深公路, the Guangzhou–Shenzhen road) in the north-west does this three times. A smoother line would cut across land beside the road.

## Why the market town disappeared in 3D

It wasn't drawn. The centre of 深圳墟 is [fields with a game road crossing them](modern-gap/old-town-3d-1979-before.jpg).

- The 2D map draws 1,785 old-town houses from the atlas (`apps/slice-ui/src/xu.json`). No 3D file reads that data.
- `live-city.ts` places generic houses in a 3 × 3 patch around each named site and on squares whose 1979 land cover is town or village. It skips squares with a road. Of the 23 squares at least half inside the old town's outline, 10 carry an opening road, and of the other 13 only 1 is classed as town. The named site sits on the town's southern edge, so its patch barely helps. Only 3 squares get houses, 39 houses in all. No zone protection is involved.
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

0. Spec first: `city-building.md` (R21) allows the market fabric as scenery on the 2D sheet. Extend that to the 3D view and to the neighbouring settlements, on the same terms.
1. Extend `export-xu.mjs` to include the neighbouring houses, lanes, fields and pond, tagged by settlement and carrying their claim IDs.
2. Build one shared list of scenery houses for both views. Where it applies, the generic village houses step aside, so nothing is drawn twice.
3. 3D: draw each house as a simple block with a pitched roof in one batch, with the traced lanes and the two main streets. Arcades and finer detail appear only close up.
4. 2D: drop the hard outline fill and draw the same houses across it.
5. Inside the outline, 3D hides the opening roads' strips and draws the traced streets instead, as 2D does. Those roads still work in the rules. They must meet the traced streets at the edge.
6. A scenery house disappears once the player forms its square, zones it or builds a road there, as the 2D map already does. The opening roads don't count. Outside the outline, houses that overlap an opening road's pavement are left out.

**Cost.** A block with a pitched roof is about 16 to 18 triangles, so 1,785 houses are about 30,000 and all 3,523 about 60,000, before shadows. The limit for the view is 250,000, and the modern save already exceeds it. Distant houses must therefore merge into simpler blocks. Measure before and after.

**Done when:** the crossroads and dense rows are recognisable in 3D from the default camera; no straight cut shows at the outline in either view; the rules, saves and scripted runs don't change.

### 2. Slanted roads, both views

The rework smooths a road that steps on every square. The opening roads run straight for many squares, step sideways by one or two, then run straight again. Those still show as separate kinks. Senpai asked for plan roads as long straight runs with few corners, and that stays. This step only softens the sideways steps left between those runs.

- Treat the road's squares as a corridor and pull the line tight through it wherever the road steps one way and then back. It becomes a gentle slant. The corridor is narrowed by half the road's drawn width, so the pavement stays inside the road's own squares too.
- Leave single corners, junctions and straight grid streets as they are.
- Apply it in the shared drawing function (`road-geometry.ts`), so both views match. The rules and saves don't change.
- A road that makes one large sideways move will still bend. Real diagonal roads stay out, as [decided](road-junctions-plan.md).

3D also paves every road class 16 m wide. Give track, street and avenue their own widths in the same step. A wide avenue leaves less room to slant.

A slanted road no longer runs through the middle of its square. When squares later hold a road and buildings, the buildings must follow the drawn line.

**Done when:** the road from the west to the railway reads as slants instead of steps; tests show both pavement edges stay inside the squares; grid streets don't move.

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
