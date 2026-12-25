# R12: the core-basin opening and the 1984 plan

The game's 1979 opening and its 1984 reference plan follow the core-basin design maps in
`docs/spikes/scene-review/zoning/` (spec: `phase1-slice.md` §1.1 and §5.5). The maps are design notes, not evidence:
their outlines cite claims for the sites, not for the extents.

## Status

| Step | Status | Notes |
|---|---|---|
| 1984 overlay | Done | `pipeline/m3d_historical_zones.py` copies cells and routes from `core-basin-design-grid.json`. The first version scraped the SVG and drew the plan 3 cells east and 9 south. |
| 1979 yards | Done | Land-cover class `transport_yard` (ninth, last): Luohu station, Sungang freight yard, Wenjindu crossing. Not formable; roads cross at the road rate. |
| 1979 streets | Done | Jiefang Road, Renmin Road and the old-town west approach join the start network as temporary paths. Proxy streets and tracks stay on the map only. |
| 1979 map reconciliation | Done | See below. |
| Main menu, save and load | Done | Title screen (New game, Continue, Load), a Game menu in play (three slots, an autosave at each turn start, export and import as a file). Saves only at a turn start; a save keeps the unsent answers and queued actions, so End turn after a load gives what it would have given. `apps/slice-ui/src/saves.ts`. |
| 1984 overlay: reference areas | Done | Lizhi Park, the municipal compound and the three yards are drawn on the 1984 plan (`context` in the overlay file), with their own key entry. No game effect. |
| Historical run follows the 1984 map | Done | Explicit-cell zone plans (`DesignZonePlan`, §5.9), the switch, the Luohu strip fix and the plan recalibration. The historical run passes all 20 bands; end-1983 GDP is 6% below the old path (see below). |
| 1984-state calibration | Done | The historical plan follows a dated construction programme, with target-driven multi-front servicing; the run ends at a recognisable January 1984 state. The historical run passes all 20 bands; 129 of 157 formable built cells are formed (see below). |
| 1984 save state | Done | `npm run save:checkpoints` writes `data/saves/shenzhen-1984-01-checkpoint.json` (`sz-slice-ui-save` v2 wrapping `sz-save` v9 from `historical_prologue`, seed 1); directly loadable from the main menu, load screen, or file import into 2D or 3D. |

## 1979 reconciliation

The design map's base layer is the game's land cover, so the inherited zones are labels over it. The check was
whether any label contradicts the cell class underneath.

- **No reclassification of game cells.** The land cover classes come from the KH-9 1980 texture and the site points;
  the design boxes were coarse. Where they disagreed the boxes were split, not the cells changed.
- **Caiwuwei.** The "villages" box covered 41 town cells around the old county seat (the county offices moved to
  Caiwuwei in 1953, `site.county_offices.exists_1979`). They are now their own inherited zone, *Old county seat*.
- **Coverage.** Villages now take every village cell in the box, and a *Town fringe* zone takes the remaining town
  cells (the school, hospital and rail land north of Dongmen). Of 322 settlement cells in the box, 305 are labelled
  and every label matches its class; 17 beside the railway and river channels stay unlabelled because the
  generator keeps those cells clear as route barriers.
- **Wenjindu.** The design box sat in area 2, but the game's Wenjindu site and its Hong Kong freight gateway belong to
  area 4. Moving the site would move the gateway between areas, so the box moved onto the site instead (cells
  399–401, 380–382 beside the river; 9 yard cells, 6 in area 4).
- **Shangbu.** The `site.shangbu_land` point moved one row south, into the Shangbu reserve. It still derives from
  the same OSM proxy and stays a lead.
- **Luohu.** The 1979 reserve cited a 1980 estimate as if it were known in January 1979. It is now labelled *Luohu
  lowland (the 1980 site)*: a later fact, with its later claim.

Golden runs: only the land cover hash changed. Neither the Shangbu point nor the Wenjindu yard cells move any
number in the five runs.

## Kept for the 1984 plan

The Municipal compound and Lizhi Park (civic and park ground) have no game effect but stay in the 1984 plan as
reference areas, with the yards, when the overlay and the historical run are extended.

## Generator

`pipeline/make-zoning-maps.py` writes the two plates and the resolved grid. It reads the tracked Stage B app at
`apps/snapshot-3d/` (and falls back to a working `build/3d-snapshots/jan84-stage-b/` snapshot for the prepared
`public/grid/` inputs), so the maps can be rebuilt from a clean checkout once `npm run prepareData -w @sz/snapshot-3d`
has run. R12 changes to it: the `transport_yard` shade, and an optional `land_classes` on an inherited zone (which
built classes it takes).

## The historical run on the design map

The historical plan now draws the design map's zones on their own cells and lays six roads that touch every zone,
because frontage grows only from a zone's own road-side cells (`zoneFrontage`). Checked against the game grid, all
332 design cells are playable and formable. Seven Luohu commercial cells sit on Jianshe Road and are clipped. The
design's Shennan Road row (y 380) lies outside area 7, so the plan lays the road one row north.

The first switch, before any tuning (end 1983, old plan → design plan): GDP ¥43.5M → ¥32.1M, revenue
¥6.50M → ¥4.38M, residents 65.8k → 56.7k, firm jobs 17.5k → 11.4k. Debt ÷ revenue rose 0.31 → 0.49 and trade
imports fell by about 70%. Why:

- **Roads.** They are longer and cost more early: 1980 project spend was ¥1.63M against ¥0.85M.
- **Luohu commercial.** The trading blocks are small after the road clip (4 cells) and open late, so customs falls.
- **Servicing.** It goes to the zone with the least room, so each newly drawn zone takes the crews. Shangbu's
  factories stop at 12 serviced cells while the graded works zones get 18.
- **Footprint.** By 1984 the run services about 50 cells. The design map has about 190 built and 110 graded. Matching
  that footprint would need more crew capacity or cheaper servicing per cell, which are sim parameters, not plan
  levers.

**Plan levers tried** (end-1983 GDP / revenue; old plan ¥43.5M / ¥6.50M; first switch ¥32.1M / ¥4.38M):

| Variant | GDP | Revenue | Note |
|---|---|---|---|
| crews 0.5, room ahead 20k or 40k, three road slots, later works zones | 30.1–32.6 | 4.27–4.51 | Servicing is not limited by room, and crews or staging barely move the path. |
| Luohu core at standard intensity from turn 4 | 36.3 | 5.87 | Against the design: the core is high-rise. |
| The old plan's 6 Luohu commercial cells | 39.7 | 6.05 | Not design cells. |
| **The Luohu commercial strip at x 387, beside Jianshe Road** | **39.7** | **5.96** | The design's own intent. |

The lever is early commercial land in Luohu, because customs depends on the trading companies' premises. The design
map loses its Luohu commercial strip: the generator keeps the design's avenue cells unzoned, and it lays Renmin Road
(a proxy avenue) at x 387 with the strip at x 386. In the game, x 386 is Jianshe Road, so all 7 strip cells are
clipped. The fix belongs in the design map: put the strip at x 387 beside the game's Jianshe Road, and move Renmin
Road or drop it. The historical plan does not lay Renmin Road. With the strip, about 9% of GDP and 8% of revenue are
still short of the old path.

**What else the switch dropped.** Compared with the old plan's final state, the design plan builds no school and
no power station; the old plan had one of each, and 9 substations against 7. Freight demand is met in both.

- **The school.** It is placed beside the first zone of area 1, and the design plan draws no zone there (the town is
  inherited, and the Shuibei candidate is not drawn). Moving it to Luohu (area 2) works, but its cost pushes
  `band.1983q4.spending_to_revenue` to 1.23, a fail.
- **The power station.** It is sited beside the first industrial zone. The Shangbu factories have no free site:
  their roads are flanked by zone cells or unplayable land. Trying each industrial zone in turn finds one only at
  Bagualing, from 1982, so the station is still building at the visit. That alone also fails the same band (1.23).

Neither change is committed: the branch keeps the first switch, which passes every band. Both belong to the
recalibration, together with the Luohu strip: with the strip, customs lifts revenue, which should make room for the
school and the station under the spending ÷ revenue band.

## The Luohu strip fix and the recalibration

**The design map.** In the game, the railway (column 385) and Jianshe Road (386) are temporary paths, and column 387
is free farmland. The design map put the Luohu commercial strip at 386 and Renmin Road, a photo-traced avenue whose
cells stay unzoned, at 387. Two changes fix it:
- `core-basin-proposals.json`: the strip box is `[387, 379, 388, 387]`. Boxes use corner coordinates, so this is
  column 387, rows 379–386.
- The generator lays Renmin Road one cell east of its photo trace (column 388).

So the order is now Jianshe Road (386), the strip (387), Renmin Road (388), and the Luohu core. Luohu commercial grows
11 → 12 cells (8 along Jianshe Road plus the 4 east cells) and Luohu housing 23 → 24. Luohu works falls 10 → 6 and the
core 14 → 12, because Renmin Road takes column 388. The 1979 opening and the reference areas are unchanged.

**The plan.** The school goes in Luohu (area 2). The station goes beside the first industrial zone with a free site,
which is Bagualing from 1982: Shangbu's roads are flanked by zones.

**Result** (end 1983; old plan → design plan): GDP ¥43.5M → ¥40.7M, revenue ¥6.50M → ¥6.08M, residents
65.8k → 62.1k, firm jobs 17.5k → 12.8k, exports ¥67.8M → ¥58.3M. Debt ÷ revenue 0.31 → 0.39, bank share
0.37 → 0.34, and the fiscal test −¥375k → −¥757k. All 20 bands pass.

**Left open.**
- **The servicing split doesn't match the map.** Least-room servicing gives each newly drawn zone the crews: Shangbu
  housing stays unserviced, and the factories stop at 12 of 56 cells while the graded Shangbu works get 18.
- **The footprint is a quarter of the map's.** The run services about 50 cells by 1984, against the map's ~190 built
  and ~110 graded. Matching it needs sim parameters (crew capacity, servicing cost per cell), which would also move the
  cautious and aggressive runs.
- **The station arrives late.** It is still building at the visit.
- **The generator now lives in the repository.** `pipeline/make-zoning-maps.py` (Stage B app at `apps/snapshot-3d/`)
  rebuilds both plates and the grid with `npm run design:maps`; only the prepared `public/grid/` inputs are local.

## The 1984-state calibration

The first switch drew the design map's cells but kept the old plan's pacing: one service order at a time, the first
zone with the least room, and the station sited wherever a road happened to leave a gap. That formed about 50 cells.
The calibration below makes the plan a **construction programme**: every zone has a start, a target and a pace, and
several fronts run together. The historical run passes all 20 §9 bands at the end. (The aggressive plan ends 19/20: its
1979 spending ÷ revenue is 0.1% below a sourced floor after the lower service cost; see the tuning log, R12.1.)

**What the map asks for.** The design map's zones contain 157 formable **built** cells and 95 formable **graded** cells
on the game grid (roads, unbuildable land and the retained farm excluded). The graded works are earthworks in progress
in January 1984, so the plan forms only part of them. The economic core — Shangbu's factories, Luohu's trading
frontage and commercial core — is formed first; housing follows; the graded works open last.

**The schedule** (`HISTORICAL_DESIGN` in `packages/sim-core/src/policies.ts`; turns are the plan's floors, gates can
push them later):

| Zone | From turn | Target cells | Pace (cells/turn) | Weight | Why |
|---|---:|---:|---:|---:|---|
| Shangbu factories | 0 | 56 | 6 | 2 | the opening's first zone; the factory completions and the electronics building |
| Luohu trading frontage | 0 | 12 | 4 | 2 | the first Luohu servicing package |
| Luohu commercial core | 0 | 12 | 4 | 2 | the core, once its avenue and high-intensity gate allow |
| Shangbu housing | 10 | 37 | 4 | 1 | the later housing programme |
| Luohu housing | 10 | 24 | 4 | 1 | the rest of the Luohu package |
| Hubei housing | 10 | 33 | 4 | 1 | the Hubei frontage, photographed in the works |
| Shangbu works | 12 | 8 | 2 | 1 | earthworks north of the factories |
| Huangbeiling works | 12 | 15 | 3 | 1 | the eastern works |
| Luohu works (Guomao) | 12 | 3 | 1 | 1 | the site's floors starting |
| Bagualing | 18 | 6 | 2 | 1 | earthworks begun before the zone is named |
| Shangbu edge | 0 | 0 | — | — | retained farm; never formed |

The plan keeps up to 16 service orders live (`service_fronts`), each committing a share of the turn's crew. The weight
lets the core take several fronts before housing and works; it is not a hard stage, so a partly formed zone never
blocks the rest.

**Levers that moved the run** (all are plan data or placeholders; the numeric attempts are in `m6-tuning-log.md`):

- **The crux was not land, it was the city's services.** The old plan serviced one zone at a time at 40 crew-months a
  month: about 44 cells over the run. Multi-front target servicing, with the core weighted, formed the factory and
  commercial cores and lifted firm posts from 12.8k to 22.8k.
- **Power before roads and land.** The station now goes in Shangbu early (its first year is reserved), a station can
  attach to a planned road, and substations now serve commercial zones as well as industrial ones. Before this, Luohu's
  trading firms ran on the area's tiny local plant and staffed at a fraction.
- **Freight, not floor, capped the factories.** The design avenues alone left the corridor to the Hong Kong gateway too
  narrow: firms posted about a third of their jobs. Restoring the Guangshen–Jianshe corridor upgrades after the design
  avenues lifted factory posts to about 80% of their jobs. (R12.2 later reversed this order to fit the tempo curve —
  see the tuning log.)
- **The state-bank construction line opens with the SEZ.** The 1981–82 cash gap (land revenue starts in 1982) is what
  stopped the map at the factories. The line's terms are now 3.0× trailing revenue and a 50% bank share from the zone's
  establishment, with the plan drawing 40%; the 1979–85 financing table (bank loans 25% of capital construction in
  1980, 32% in 1982) and the Luohu Construction Bank loan are the leads. Debt ÷ revenue ends at 0.71, bank share 0.41.
- **Service cost is ¥18k a cell (a placeholder).** The run cannot form the map at ¥30k without breaching the 1983
  spending ÷ revenue band. At ¥18k the ratio is 1.19 against the 1.20 ceiling.
- **Housing is later than the factories.** Starting housing in 1982 keeps completed dormitory floor from outrunning
  village rental (the `village_outgrows_planned` design band) while still forming the housing land at the visit.

**Result** (seed 1, end 1983; the previous switch → calibrated):

| | Previous switch | Calibrated |
|---|---:|---:|
| GDP | ¥40.7M | ¥46.0M |
| Revenue | ¥6.08M | ¥6.20M |
| Customs share of revenue | 34% | 32% |
| Residents (常住) | 62.1k | 62.1k |
| Firm jobs posted | 12.8k | 22.8k |
| Present population | 70.1k | 83.7k |
| Spending ÷ revenue | 0.90 | 1.19 |
| Debt ÷ revenue | 0.39 | 0.71 |
| Bank share (1982–83) | 0.34 | 0.41 |

**Map coverage** (formed ÷ formable cells):

| Ground | Formed | Formable | Share |
|---|---:|---:|---:|
| Built — Shangbu factories | 52 | 56 | 93% |
| Built — Luohu commercial (frontage + core) | 16 | 16 | 100% |
| Built — housing (Luohu, Shangbu, Hubei) | 61 | 85 | 72% |
| Built total | 129 | 157 | 82% |
| Graded works (all four) | 27 | 95 | 28% |
| Retained farm | 0 | 18 | 0% |

Bagualing has 2 formed cells (its earthworks begin in October 1983), Guomao 2 of 6, the Shangbu works 8 of 18 and the
Huangbeiling works 15 of 32. The built housing gap is the largest remaining difference. It is not a land-supply
failure: the 1983 spending ÷ revenue band is at 1.19 against a 1.20 ceiling, so every further formed cell needs
revenue or off-budget capital first. The design map's ~two-thirds-built January state is therefore the honest
general-budget equilibrium; completing the remaining built housing needs a revenue or capital-accounting decision,
not a faster plan.

**Still open.** The station's first year comes from the plan's reserve, so `reserve` is not free money elsewhere; the
schedule's turns and the 0.7 graded share are design notes, not evidence; and the construction line's 1980 opening is
a design decision from the financing leads (the 1982 programme remains the dated investment push).

## The plan's roads on the build grid (2026-12-23)

The 1984 overlay used to draw the traced road curves, which the road tool cannot follow. `core-basin-plan-roads.json`
now holds the plan's own roads redrawn by hand as straight runs of 100 m cells, and `m3d_historical_zones.py` writes
them into the overlay. Ids, classes and basis come from the traced routes.
- **Dropped:** `shangbu-southern-link` and `west-riverbank-lane`, which lie almost wholly outside the playable areas.
- **Drift:** straight runs leave the traced line by up to about 400 m. The traces stay in the design grid.
- **Joined:** `sungang-east` now meets the Dongmen road; its trace met nothing.
- **Left open:** some plan roads, mostly in Shangbu, cross the plan's own zones. A road keeps its cells and the zone goes
  around it. The scripted run still builds fewer roads, and builds Huaqiang North as a street, not an avenue.
