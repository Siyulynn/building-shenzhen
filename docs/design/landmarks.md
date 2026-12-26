# Named buildings in the game

**Status:** first batch built 2026-12-24, second batch 2026-12-25. Drawing only: no cost, job, floor space, rule or save changes. It applies [special-buildings-policy.md](special-buildings-policy.md) and works from a 30-building list drafted for 1979–1992.

- Models: `apps/snapshot-3d/src/landmark-kits.ts`, shared by the atlas and the game.
- Places, dates and claims: `apps/slice-ui/src/landmarks.json`.
- When each one shows: `apps/slice-ui/src/landmark-sites.ts`.

**Register.** [Part 2.5](systems/campaign-landmarks.md) lists these buildings by square and across the city, and says how a shop inside a building will be recorded. The whole-square rule below is for the older entries marked `clears_squares`; nothing new may use it.

## 1. When a building shows

- **Already there in 1979:** Luohu railway bridge, Wenjindu crossing, Shenzhen Theatre and three watchtowers. They give way if the player forms, zones or paves their square.
- **光华楼 Guanghua Building,** the first McDonald's: from July 1990, in the protected old town where the player cannot zone. Its evidence is in [Part 2.5](systems/campaign-landmarks.md).
- **Luohu footbridge:** from January 1981. It was a joint work with Hong Kong, not a player decision.
- **Everything later** needs all of these, so a date alone never raises one:
  - the month in its claim has come;
  - a zone of a suitable use, whose built floor is at least the real building's floor area;
  - a formed square in that zone, clear of roads and works, within 350 m of the real address. The nearest one is used.
- It takes that whole square from the zone's ordinary buildings and faces a road beside it. The flat map shows its footprint in red.
- **Public buildings** (inspection building, arena, Science Museum, old museum, Grand Theatre, 1991 station) stood on state land, not in a player's zone. Each needs:
  - its month to have come;
  - at least its own floor area already built in the zones within 1.2 km of its address;
  - open ground within 350 m of it: fields, railway land or formed squares, clear of roads, works, water, villages and protected land.
  - The 1991 station is the exception: it stands on railway ground beside the track at its real place, and its works show from November 1988 ([railway](systems/railway.md) §3).
- Public buildings keep the direction the real one faces. The Grand Theatre takes two squares and the station three.
- The campaign stops in January 1984, so nothing dated later can be seen in ordinary play until it runs longer.
- **Guomao** goes up between August 1983 and April 1984 (main tower topped) and is finished from December 1985. The even climb between those dates is a simplification.

This is an interim rule, chosen by the author on 2026-12-24. The policy's aim stays: later landmarks should become offers and projects the player can accept, refuse or move.

## 2. What is known and what is a guess

| Building | From a source | Guess |
|---|---|---|
| 电子大厦 Electronics Building | 69.4 m, 19 floors (yearbook); 70.3 m, 20 floors, 901 m² a floor (news); window strips and blind end (1983 photo) | bay count, entrance |
| 国际商业大厦 Guoshang | 67.5 m, 20 floors, two blocks, 52,000 m² (yearbook) | podium, how the blocks stand, façade |
| 海丰苑 Haifengyuan | 94.8 m, 30 floors, two blocks, 31,311 m² (yearbook) | notched plan, podium, balconies; its position comes from a low-confidence photo reading |
| 国贸 Guomao | 160 m, square tower, revolving restaurant on floor 49, 100,000 m² | 34 m side, podium, pier spacing |
| 上海宾馆 Shanghai Hotel | 12 floors, begun 1983, opened 28 October 1985 | height (drawn at 42 m), plan, floor area used by the rule (10,000 m²) |
| 罗湖铁路桥 Railway bridge | iron frame, 32 × 12 m, tin roof and walkway from 1962 | truss pattern; side spans that reach across the river as the game draws it |
| 罗湖行人桥 Footbridge | opened 15 January 1981, 11 m east of the railway bridge | width, roof, ramps |
| 文锦渡 Wenjindu | a freight crossing in 1979 | the whole layout |
| 罗湖联检大楼 Inspection building | opened 14 June 1985; 12 floors, one below ground, and three-floor wings; white bays, red columns and double tile eaves (1980s photos) | all sizes, scaled from photos |
| 深圳体育馆 Arena | opened 22 December 1985; 90 m square roof on four columns; raised deck and white walls (1985 photo) | height (26 m), hall size |
| 深圳科学馆 Science Museum | completed 1987; ten floors, octagons that step outward; outline from later photos | height, plan sizes; December is used for the month |
| 深圳发展中心 Development Center | 165.3 m; completed May 1988; three quarters circle of 17.7 m radius, one quarter square; stepped ring balconies | podium, balcony spacing |
| 深圳博物馆 Old museum | opened November 1988; 4 floors, 24 m; tan tile and dark slots (later photos) | plan size; the 12,000 m² used by the rule; its three side buildings are left out |
| 深圳大剧院 Grand Theatre | opened May 1989; 37,200 m²; gold glass; outline from later photos | heights; no dated photo of the gold glass was found |
| 深圳火车站 1991 station | opened October 1991; east building 210 m × 53 m; white frame, dark glass and arch (1990s photos) | depth, bays; the west building and the hall over the tracks have guessed sizes ([railway](systems/railway.md) §3) |
| 深圳戏院, 炮楼 Theatre and watchtowers | the atlas models and their claims | see `special-buildings-policy.md` §6a |

Addresses of the second batch are present-day OpenStreetMap positions. The photographs were looked at online for shape and none is stored in the project.

The three yearbook heights are claims in `phase2_landmarks.yaml`, read from the scan (book pages 138–139).

**Atlas.** The Electronics Building was drawn at 38 m with 9 floors and Guoshang at 58 m as one slab. Both now use the models above.

## 3. The list, checked

What needs changing before the other entries are modelled:

- **Shanghai Hotel (13):** not a 1983 building of about 10 floors. Work began in 1983; it has 12 floors and opened in October 1985.
- **Development Center (24):** 165.3 m and 43 floors hold. The encyclopedia entry, citing the Luohu gazetteer, tops it out in May 1987 and completes it in May 1988. The Council on Tall Buildings says 1984–1987. The game uses May 1988.
- **Shenzhen Stadium (19):** this is the indoor arena 体育馆. The designers' own page describes a square building with a flat steel space-frame roof on four columns, not a concrete bowl. Two sources have it open in 1985, one of them on 22 December; another says finished in 1987.
- **Luohu inspection building (15):** 12 floors holds if the one below ground is counted. It is not a stepped white-tile block: it has red columns and Chinese tile eaves.
- **Grand Theatre (23):** part opened in May 1989 and the rest in 1993. It is a long low building, not a cube, and its glass was gold. The main hall has about 1,305 seats; 1,600 was the 1984 plan.
- **Minghua (25):** 168 × 22 m, arrived August 1983.
- **"Ready to build"** on the list often means a source for the date, not for the shape. Entries asking for two period photos still need them before a detailed model.
- Entries 18, 25, 27, 28 and 30 stand on land the campaign can't build on yet.


- **Not modelled yet:** the 1986 library, the Tongjian buildings and the SEG building. No photograph clear enough was found.

## 4. Drawing cost

The list says 30 landmarks cost no extra draw calls. In the game that nearly holds, for a different reason: the parts join the batch that already draws the ordinary buildings. The atlas's three-scale chunk system isn't used in the game.

Counted from the graphics calls of one frame, shadows included, January 1984 save at 1280 × 720:

| View | Triangles before | after | Draw calls before | after |
|---|---|---|---|---|
| Luohu, normal zoom | 590,792 | 591,574 | 43 | 44 |
| Luohu, widest zoom | 1,107,166 | 1,109,148 | 43 | 46 |
| Shangbu, widest zoom | 297,916 | 296,956 | 41 | 41 |

So the batch adds under 1%, because each one replaces the small buildings on its square. The view was already far over the 250,000 target without it, and trees and houses are where a saving would have to come from. Each kit stays under 2,000 triangles, except the theatre's close-up. These counts include the shadow pass, so they don't compare with the 371,384 in `old-town-and-slanted-roads.md`.

The second batch, measured the same way at the opening zoom on the 1984 save dated January 1992:

| View | Triangles before | after | Draw calls before | after |
|---|---|---|---|---|
| Inspection building and station | 159,328 | 154,404 | 15 | 15 |
| Grand Theatre and old museum | 210,592 | 210,328 | 13 | 13 |
| Development Center | 275,076 | 272,712 | 27 | 27 |
