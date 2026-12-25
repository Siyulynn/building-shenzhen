# New land: Futian and Shahe

Status: built 2026-12-25. Phase 2, for the chapter that ends in December 1987 ([checkpoint plan](../checkpoints-1987-and-1992-plan.md), [review](../checkpoints-review.md)). Owns the `closed` access value, `closed_areas` in the start file, and the `open_area` event effect.

## 1. What the player gets
Two areas west of Shangbu are on the map from January 1979: **Futian** (area 10, 68 km²) and **Shahe and Overseas Chinese Town** (area 11, 15 km²). Until February 1986 the player can look but not build. Then one event opens both, and their villagers, fields, houses and main road join the city.

The 1979–84 campaign ends before that date, so it plays exactly as it did.

## 2. The ground
- **Outline.** Whole present-day subdistricts, as for every area. The 1990 Futian list also had what is now 莲花 and 福保, so both are in. Shangbu's one-row avenue corridor crosses 南园 and stays Shangbu's (`gives_way_to`).
- **Land cover.** The same rules as the seven open areas (`pipeline/m3c_landcover.py`). The 1979 satellite water mask matters here: land reclaimed since then is sea.
- **Villages.** `pipeline/m1c_kh9_mosaic.py --west` sharpens the photo of 11 September 1980 over the west. Sixteen built clusters are placed. The clusters are plain to see. **Which name belongs to which cluster is a lead**, and nine of the names rest on general knowledge only.
- The seven open areas' cells and classes did not change.

| Cells of 100 m | Water and tidal flat | Pond | Hill | Village | Upland | Lowland farm |
|---|---|---|---|---|---|---|
| Futian | 392 | 63 | 1,237 | 188 | 1,045 | 3,842 |
| Shahe | 475 | 3 | 34 | 16 | 195 | 822 |

## 3. Who lives there
`closed_areas` in `content/slice/start_1979.yaml` holds one row per closed area, in the shape of the open areas' rows, plus `road`.

| | Villagers | Town residents | Base jobs |
|---|---|---|---|
| Futian | 9,000 | 300 | 4,935 |
| Shahe | 2,200 | 300 | 1,333 |

These are **design guesses** at Huangbeiling's proportions. The one check is a ceiling: villagers in all areas come to 23,200, under the 35,600 agricultural people the SEZ had in 1979 (`phase1.pop.sez.period_agricultural.1979`), which also covers Nantou, Shekou and the east coast.

The rows are content, not state. Nothing in the simulation counts a closed area.

## 4. Opening
`{ kind: open_area, area }` in an event's `effects`:

1. The area becomes `playable`. A save made before the area existed gets it now.
2. Its people, base jobs, houses, village plots and spare water and power enter the state in area order.
3. Its road becomes built `street` cells, except where a road already stands.
4. The state records it in `joined` (area, month, people), and the month reports `area_opened`. These people were already there, so they are never an inflow, and they create no extra state posts.

`event.western_land_opens` fires in February 1986, when the master plan was printed (`phase2.event.master_plan_1986.printed`). The city took Futian back from the Hong Kong developer Hopewell the same year; the month is not known. Overseas Chinese Town was approved in 1985, which is still a lead. Opening both at once is a design choice: Shahe alone would have no road to the city.

Futian touches the old Guangzhou road, so trade reaches it at once. Shahe needs the avenue through Shangbu to be built.

## 5. Not done yet
- **The villagers stand still until 1986.** They join with their 1979 numbers and houses. By then real villages had grown and taken in migrants.
- The city's population jumps by 11,800 in the opening month. The history charts don't mark the jump.
- The central Futian plain was kept open for the future centre. The game doesn't reserve it.
- Villagers' land has no price beyond the usual compensation per cell. The takeover of Futian's village land from 1988 belongs to the next chapter.
- Sourced village populations, a period map of the villages, and Shahe farm's own history.
