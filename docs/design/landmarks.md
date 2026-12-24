# Named buildings in the game: first batch

**Status:** built 2026-12-24. Drawing only: no cost, job, floor space, rule or save changes. It applies [special-buildings-policy.md](special-buildings-policy.md) and works from a 30-building list drafted for 1979–1992.

- Models: `apps/snapshot-3d/src/landmark-kits.ts`, shared by the atlas and the game.
- Places, dates and claims: `apps/slice-ui/src/landmarks.json`.
- When each one shows: `apps/slice-ui/src/landmark-sites.ts`.

## 1. When a building shows

- **Already there in 1979:** Luohu railway bridge, Wenjindu crossing, Shenzhen Theatre and three watchtowers. They give way if the player forms, zones or paves their square.
- **Luohu footbridge:** from January 1981. It was a joint work with Hong Kong, not a player decision.
- **Everything later** needs all of these, so a date alone never raises one:
  - the month in its claim has come;
  - a zone of a suitable use, whose built floor is at least the real building's floor area;
  - a formed square in that zone, clear of roads and works, within 350 m of the real address. The nearest one is used.
- It takes that whole square from the zone's ordinary buildings and faces a road beside it. The flat map shows its footprint in red.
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
| 深圳戏院, 炮楼 Theatre and watchtowers | the atlas models and their claims | see `special-buildings-policy.md` §6a |

The three yearbook heights were read again from the scan by a second AI reader. Their claims (`awaiting` in `landmarks.json`) join `claims` once that evidence file is in the repository.

**Atlas.** The Electronics Building was drawn at 38 m with 9 floors and Guoshang at 58 m as one slab. Both now use the models above.

## 3. The list, checked

What needs changing before the other entries are modelled:

- **Shanghai Hotel (13):** not a 1983 building of about 10 floors. Work began in 1983; it has 12 floors and opened in October 1985.
- **Development Center (24):** 165.3 m and 43 floors agree with the Council on Tall Buildings, which gives 1984–1987 as its construction, not 1987–1988. No Chinese source for the dates was opened.
- **Shenzhen Stadium (19):** this is the indoor arena 体育馆. The designers' own page describes a square building with a flat steel space-frame roof on four columns, not a concrete bowl. One source has it open in December 1985, another says finished in 1987.
- **Luohu inspection building (15):** the 1985 opening is sourced. The 12 floors were not confirmed.
- **Grand Theatre (23):** opened May 1989. Seats are 1,304 on the list and over 1,600 elsewhere.
- **Minghua (25):** 168 × 22 m, arrived August 1983.
- **"Ready to build"** on the list often means a source for the date, not for the shape. Entries asking for two period photos still need them before a detailed model.
- Entries 18, 25, 27, 28 and 30 stand on land the campaign can't build on yet.

## 4. Drawing cost

The list says 30 landmarks cost no extra draw calls. In the game that nearly holds, for a different reason: the parts join the batch that already draws the ordinary buildings. The atlas's three-scale chunk system isn't used in the game.

Counted from the graphics calls of one frame, shadows included, January 1984 save at 1280 × 720:

| View | Triangles before | after | Draw calls before | after |
|---|---|---|---|---|
| Luohu, normal zoom | 590,792 | 591,574 | 43 | 44 |
| Luohu, widest zoom | 1,107,166 | 1,109,148 | 43 | 46 |
| Shangbu, widest zoom | 297,916 | 296,956 | 41 | 41 |

So the batch adds under 1%, because each one replaces the small buildings on its square. The view was already far over the 250,000 target without it, and trees and houses are where a saving would have to come from. Each kit stays under 2,000 triangles, except the theatre's close-up. These counts include the shadow pass, so they don't compare with the 371,384 in `old-town-and-slanted-roads.md`.
