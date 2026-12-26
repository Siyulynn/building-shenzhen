# The 1996–2010 master plan's maps

**Date:** 2026-12-26. **Sources:** twelve maps from 《深圳市城市总体规划（1996－2010）》, compiled by the Shenzhen government in 1997 (`sz_master_plan_1996_*`). The project owner saved them as PDFs from the planning bureau's site, which turns automated visitors away. **Claims:** `data/evidence/claims/phase2_master_plan_1996.yaml`, eight `sourced` and one `lead`, none checked by a person yet.

**Rights:** `reference_only`. The images and anything traced cell by cell from them stay out of this public repository.

## Which maps say what

Only two of the twelve show the city as it was. The rest show what the plan wanted by 2010, so nothing drawn on them may be used as built.

| Map | Kind | Use for the 1987 and 1992 maps |
|---|---|---|
| Existing urban land use (new02) | survey | The main lead for what each block was used for |
| Existing roads (new03) | survey | Checks road lines and classes |
| Transport (new15) | plan | Names of second-line checkpoints, ports and crossings |
| Tourist land (new13) | plan | Names and order of the attractions |
| Planned roads (new14), public facilities (new11), green space (new12), industry (new08), land use to 2010 (new04), city structure (new05), whole-city land plan (new00), urban design (new28) | plan | None. Useful for later chapters |

## How far to trust the land-use map

- It prints 1997 and no survey date. "Mid-1990s" is an inference, and all of it is later than January 1992.
- So a photo decides whether ground was built by 1987 or 1992, and this map only suggests its use.
- The page image is about 42 m a pixel. The fit uses 18 control points on the saved page rendered at 96 dpi: 93 m RMS in sample and 122 m when each point is left out in turn. One grid cell is 100 m, so blocks can be read and exact edges cannot.
- The transform from page pixels (x, y) to grid columns and rows is in the table below. The points are in [`sz_master_plan_1996_land_use_gcps.csv`](../../data/evidence/observations/sz_master_plan_1996_land_use_gcps.csv).

| | x | y | constant |
|---|---:|---:|---:|
| column | 0.419609 | 0.000681 | -2.215543 |
| row | 0.001801 | 0.420318 | -5.118236 |

Checked on one place outside the fit: Lianhua North Village, at today's position (318, 358), falls on the housing patch north-west of Lianhua Hill.

## What it changed

These readings went into the third draft of the 1987 and 1992 target maps, which the game now draws ([target-plans-1987-1992](target-plans-1987-1992.md)).

- Lianhua North Village lies north-west of the hill, not straight north.
- The east of Overseas Chinese Town is factories, with housing on its west side.
- Shops run the whole way up Huaqiang Road by the mid-1990s. When they spread is unknown.
- A second warehouse area lies north of Nigang Road.
- The land between the southern Futian villages was still mostly empty. The map leaves it white, and the legend does not explain white, so this reading stays a lead.
