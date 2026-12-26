# New land: Futian, Shahe and the west

Status: built 2026-12-25. Phase 2, for the chapter that ends in December 1987 ([checkpoint plan](../checkpoints-1987-and-1992-plan.md), [review](../checkpoints-review.md)). Owns the `closed` access value, `closed_areas` in the start file, and the `open_area` event effect.

## 1. What the player gets
Two areas west of Shangbu are on the map from January 1979: **Futian** (area 10, 68 km²) and **Shahe and Overseas Chinese Town** (area 11, 15 km²). (Section 6 covers the land further west, which is mapped but has no opening yet.) Until February 1986 the player can look but not build. Then one event opens both, and their villagers, fields, houses and main road join the city.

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

**Overseas Chinese Town keeps its own land.** 442 of Shahe's 1,545 hectares, and 46 of Futian's, are held by the zone from the day they open. The player can build roads there and nothing else: [semi-independent-zones](semi-independent-zones.md).

## 5. Not done yet
- **The villagers stand still until 1986.** They join with their 1979 numbers and houses. By then real villages had grown and taken in migrants.
- The city's population jumps by 11,800 in the opening month. The history charts don't mark the jump.
- The central Futian plain was kept open for the future centre. The game doesn't reserve it.
- Villagers' land has no price beyond the usual compensation per cell. The takeover of Futian's village land from 1988 belongs to the next chapter.
- Sourced village populations, a period map of the villages, and Shahe farm's own history.

## 6. Nantou, Shekou and Nanshan: mapped, not open
Built for the chapter that ends in January 1992. In 1990 the special zone's west became one city district (`phase2.event.district_merger_approval.1990`), so this land has to be ready before then. **Nothing here changes play yet.** 1979 to 1987 runs give the same numbers as before.

**Areas.** Shekou (8) and Nantou (9) keep their cards and stay `card_only`. The land between and south of them is new: **Nanshan and Houhai** (area 12, 41 km², today's 南山 and 粤海 subdistricts), `closed`. It has no row in `closed_areas`, because nobody has worked out its people and jobs. A closed area without a row can't be opened by `open_area`. Xili and Taoyuan, north of these, are left out.

**Land cover.** Every area now has it, the two card areas included. Same rules as section 2, on the same photo of 11 September 1980 (`pipeline/m1c_kh9_mosaic.py --far-west`).

| Cells of 100 m | Water and tidal flat | Pond | Hill | Town | Village | Upland | Lowland farm |
|---|---|---|---|---|---|---|---|
| Shekou | 1,093 | 2 | 888 | 0 | 14 | 252 | 544 |
| Nantou | 70 | 4 | 0 | 36 | 10 | 71 | 817 |
| Nanshan and Houhai | 2,152 | 9 | 322 | 0 | 31 | 281 | 1,275 |

**Villages.** Eight more clusters are placed. They are plain on the photo. Houhai's and Wanxia's names come from a source on Shekou's villages; the other five names are leads from general knowledge, and one cluster at Nanshan's west foot has no name (`phase2.villages.nanshan_names`).

**The coast moves.** Shekou, Chiwan and Houhai filled in sea before 1992. `data/reference/west_coast.json` (`pipeline/m1e_west_coast.py`) lists the cells that were sea or mud in 1979 and dry on two satellite passes. A 1987 cell counts only if it is dry in 1992 too, because low tide bares mud. The game doesn't read this file, but the list of sea the player may fill was drawn with it ([land-reclamation](land-reclamation.md)).

| Cells filled by | Shekou | Nantou | Nanshan and Houhai |
|---|---|---|---|
| 8 December 1987 | 183 | 22 | 246 |
| 20 January 1992 | 334 | 32 | 430 |

**Roads, traced on the 1980 photo.** They are not in the start network, where they would change the running game. They go in when the land opens. Waypoints are cells `[x, y]`; the class and date of each road still need a source.
- Shahe to Nantou and on to the north-west: (224,376) (222,375.6) (218,377) (212,376.9) (203,378) (199,377.8) (195,377.2) (192,376) (189,375.6) (184,376.3) (180,375.5) (178.5,374) (177,370) (175,366) (172,361.5) (169,358) (164,354) (160,350.5)
- That road to Shekou: (199,377.8) (197.5,380.5) (195.5,384) (194,387) (192.4,390) (192,395) (191.8,398) (190,402) (189.7,406) (188.3,410) (186.5,414) (185,417.5) (183,423) (181,427) (178.5,431) (176,435) (174.5,439) (173,443)

**Still to do before it opens:** people, jobs and firms in 1990, Shekou's debts, the western ports, the event that opens it, and the ground already filled by 1990, which should arrive as land.
