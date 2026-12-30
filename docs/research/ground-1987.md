# Built and cleared land in December 1987

**Date:** 2026-12-25. **Source:** Landsat 5 scene of 8 December 1987 (`landsat_1987_12_08`), a week after the first land auction. **Claim:** `phase2.map.ground.1987`, a lead. **Script:** `pipeline/m1d_landsat_1987.py`, which needs the scene files that are only on the owner's laptop. **Cells:** `data/reference/ground_1987.json`.

The map's **1987 photo** button draws it. It is a reference: nothing in the sim reads it, and no check passes or fails on it.

## What the photo shows

Inside the game's areas, without Shekou and Nantou: 29.6 km² built and 12.7 km² cleared, 42.3 km² together. The 1993 yearbook gives 48 km² of built-up area for the whole SEZ (`phase2.municipal.sez.built_up_area.1987`). The area and the definition differ, so the two are neighbours and not a match.

## How far to trust it

- The thresholds were set by eye on this scene, with no check on the ground.
- Of the 187 cells that the 1984 design map draws as built, 181 read as built or cleared. All 24 cells of the old town do. So do 14 of Lizhi Park's 44, mostly wrongly: they mix with streets at 30 m.
- Bright roofs and concrete yards can read as cleared. Bare fields, quarries and dykes can too. Leafy estates can read as green.
- It shows no streets, uses or heights, so it cannot replace a drawn plan like the 1984 one.

## The game beside it

`npm run ground:1987`, seed 1, end of December 1987, in cells of one hectare. "Formed" is formed land, roads, works, and the 1979 town and yards. Villages are counted apart.

| Area | Photo | Historical run: formed | Villages | Aggressive run: formed | Villages |
|---|---:|---:|---:|---:|---:|
| Shenzhen market town | 397 | 91 | 53 | 77 | 55 |
| Luohu crossing and Yumin | 219 | 147 | 24 | 103 | 29 |
| Caiwuwei | 221 | 91 | 14 | 55 | 14 |
| Huangbeiling and Wenjindu | 305 | 158 | 9 | 43 | 17 |
| Sungang | 455 | 96 | 37 | 88 | 33 |
| Donghu–Liantang | 372 | 0 | 4 | 0 | 4 |
| Shangbu | 428 | 246 | 3 | 140 | 3 |
| Futian | 1,421 | 139 | 176 | 106 | 177 |
| Shahe | 414 | 50 | 15 | 49 | 15 |
| **Total** | **4,232** | **1,018** | **335** | **661** | **347** |

The scripted city covers 32% of the ground the real one did, villages included. It was 25% until the scripts' land orders were allowed a normal number of workers (tuning log, "Empty land in 1987"), and 29% until they zoned land for offices. It holds about 246,600 residents, against 599,600 people in the whole SEZ (`phase2.pop.sez.total.1987`). The largest gap is Futian, a third of the photo's ground, which the scripts zone almost nothing in. This describes the scripts, not what a player can reach, which is not measured yet.

## Fields left between

What happened to 1979 lowland farmland that the photo does not read as built, by how much of the farmland and upland within 600 m of it is built. Areas without a reading (Shekou, Nantou, Nanshan) are left out.

| Built share within 600 m | Unbuilt farm cells | Read as cleared |
|---|---:|---:|
| Under 10% | 1,715 | 7% |
| 10–20% | 1,846 | 16% |
| 20–30% | 689 | 29% |
| 30–40% | 330 | 41% |
| Over 40% | 768 | about 35% |

- Clearing rises with how built up the nearest 600 m is. Measuring 1.2 or 1.8 km as well adds no clear pattern, so the game's rule uses 600 m and no area totals.
- The photo is from December, when harvested paddies are bare too. The 7% far from the city is probably mostly that, so the other rows are likely some points too high.
- "Not cleared" is not "still planted": at 30 m, rough grass and rice stubble look alike here. The photo cannot say how many fields lay idle under grass.

The game's *Fields give way* rule ([city-building](../design/systems/city-building.md)) takes its shape from this table. Share of 1979 farmland still drawn as fields, January 1988 chapter save, beside the photo's farmland read as neither built nor cleared:

| Area | Before the rule | With it | Photo |
|---|---:|---:|---:|
| Shenzhen market town | 64% | 38% | 21% |
| Luohu crossing and Yumin | 43% | 11% | 21% |
| Caiwuwei | 61% | 34% | 6% |
| Huangbeiling and Wenjindu | 74% | 57% | 46% |
| Sungang | 91% | 85% | 33% |
| Donghu–Liantang | 100% | 100% | 64% |
| Shangbu | 45% | 17% | 24% |
| Futian | 97% | 94% | 72% |
| Shahe | 87% | 74% | 63% |

What gap is left is mostly the saved city, which covers less ground than the real one (above), and not the rule.
