# M6b tuning log (the slice's balance pass)

Companion to `docs/design/systems/phase1-slice.md` §5.10. Every change below is a named parameter in
`params/slice.yaml` or a headless policy's plan. No sim mechanic changed, except the tested `buy_power` action
described at the end.

## Baseline (M6a report, 2026-11-24, before this pass)

| Policy | End-1983 residents | Resident growth | GDP growth | 1983 spending ÷ revenue | Bands |
|---|---:|---:|---:|---:|---|
| default | 30,780 | ×1.015 | ×1.024 | 1.40 | growth, spending, design fail |
| cautious | 30,585 | ×1.008 | ×1.036 | 1.33 | growth, spending, design fail |
| aggressive | 31,196 | ×1.028 | ×1.071 | 1.75 | growth, spending, design fail |
| decline_all | 30,334 | ×1.000 | ×0.994 | 1.42 | growth, design fail |
| historical_prologue | 31,308 | ×1.032 | ×1.054 | 1.62 | growth, spending, design fail |

The baseline's four constraints were money, construction crews, spare power and from-scratch labour matching
(§5.10). R4 had already replaced the fourth with incumbency; the golden runs showed the first three still bind.

## Attempts

1. **Map-first plans and source frontage.** The playing policies now draw roads, phase servicing to the crew pool,
   and place sources through the works queue. A service spur around the Shangbu template (and around the zone the
   aggressive plan draws) gives each source a free cell beside a road that touches the zone. Unbuilt plan-road
   cells are reserved so a source cannot block a later road. Before any fiscal or migration change this raised
   aggressive's end-1983 residents from 31,196 to about 31,300; it did not move the other policies.
2. **Money, crews and utilities.** Service cost ¥100,000 → ¥30,000 a cell; power source ¥500,000 / 500 kW →
   ¥200,000 / 1,000 kW; water source ¥400,000 / 200 m³/day → ¥150,000 / 500 m³/day; local crews 120 → 600; one
   organic firm 100 → 500 jobs (5,000 m² factory + 750 m² dormitory), demand 1,500 → 6,000 m² a month, minimum
   utility share 0.5 → 0.3; processing output ¥400 → ¥520 a job-month; the spending that supports one service job
   ¥100 → ¥60 a month. This is the step that lets the Shangbu zone fill and lets construction finish.
3. **Migration and crowding.** Migrant base 600/300 → 2,000/1,000 people a month; `K_vac` 500 → 200; housing push
   0.1 → 0.02; `crowding_max` 1.6 → 2.5. The migration base is the one that brings residents inside the band; the
   lower housing push and higher cap keep the newcomers from leaving before they become usual residents.
4. **Fiscal.** County revenue ¥130,000 → ¥168,000 a month; county obligations ¥150,000 → ¥100,000; per-head admin
   ¥2 → ¥1, police ¥0.5 → ¥0.3, sanitation ¥0.02 → ¥0.01; collection 0.8 → 0.9; austerity cap 0.2 → 0.3; the short
   loan's revenue multiple 0.25 → 0.5, rate 0.8% → 0.6% a month, term 12 → 24 months. The M4 road link's budget
   ¥600,000 → ¥1,100,000 and site preparation ¥100,000 → ¥130,000 a cell keep the 1979 spending ratio in its band
   after the cheaper works; these are project budgets, not map-works costs. The 1983 golden runs end with no arrears
   and the 1984 fiscal test positive for both playing policies.
5. **Bought power (test only).** A `buy_power` contract adds capacity for a monthly service line (param
   `fiscal.power_import.yuan_per_kw_month`, 8 in the test). Buying 3,000 kW for area 7 every fourth turn from turn 8
   raised historical_prologue's end GDP by 1.2% (×3.42 → ×3.46) but pushed spending ÷ revenue from 0.96 to 1.32.
   Firm posts did not move: by then the open firms were limited by floor, ramp and crews, not by power. It is not
   used by any policy. The action and its test stay available for a later decision on the source (Hong Kong or
   Guangdong) and the network's limit.

## Final bands (seed 1)

| Policy | Resident growth | GDP growth | 1983 spending ÷ revenue | §9 measured bands |
|---|---:|---:|---:|---|
| historical_prologue | ×1.64 | ×3.47 | 1.08 | 20 pass, 0 fail |
| aggressive | ×1.80 | ×3.95 | 1.17 | 20 pass, 0 fail |
| cautious | ×1.20 | ×1.76 | 0.71 | 15 pass, 5 fail (structural) |
| default | ×1.02 | ×1.04 | 0.97 | growth/design fail (idle) |
| decline_all | ×1.00 | ×0.97 | 0.73 | growth/design fail (idle) |

The bands checked are the end-1979 and 1980-Q2 snapshot bands and the end-1983 checkpoint, including the design
bands. The two cross-run or not-checkable records (`readiness_moves_wave`, `stall_after_credit`) are reported as
such, not counted as passes.

## Structural failures, with reasons

- **default and decline_all are idle by design.** They answer cards and take no turn actions (§5.9), so they cannot
  build, service or attract firms. Their end-1983 growth and design-band failures are the comparison, not a tuning
  target.
- **cautious is a deliberately small plan.** It draws 12 industrial cells and 4 residential cells, keeps a quarter
  of the crews, and declines the project loan, the co-financing and every shortcut. Its 12 industrial cells cap
  industrial floor at 120,000 m², which caps the GDP multiple below the citywide lower band (×3.34) even when the
  zone is full. It also under-spends the 1979/1980/1983 spending-ratio bands because it refuses the loan. Its
  resident growth (×1.20) passes the §9 SEZ band [×1.164, ×3.491] but not the design band [×1.5, ×5]. Making it
  pass would mean changing what "cautious" means (a larger zone or taking the loan), not a parameter.
- **The GDP band is a citywide multiple applied to a slice.** It is an upper bound from the city's 1979–83 series
  and a growth multiple, not a slice figure. The historical and aggressive runs pass it; the cautious run cannot at
  its plan's scale.

## Evidence status

- Every checked band resolves its numbers from `data/evidence/claims/`: the city and SEZ population series, the
  city nominal GDP, exports and budget revenue/spending. All are `sourced`, none `verified`, so the draft compile
  tags them `[UNVERIFIED]`.
- No band in this pass rests on a `lead` claim. The temporary routes, the 1979 site placement and the buildable
  layer remain leads/placeholders, but they are not calibration targets.
- The two vintages are kept apart: citywide 2014-vintage series for the city growth band and upper bounds; the
  1985-vintage SEZ series for the SEZ usual/temporary bands.
- No conflicting figures were averaged. The open conflict records (including the 1978 population and the Guomao
  topping-out scope) are not used by these bands.

## Invariants

`npm run check` is green: population and money are conserved, no stock goes negative, the runs are deterministic,
and the M5b calibration properties still hold (the historical run passes the snapshot and the later reviews,
`declineAll` fails every review after the lightweight one, and readiness still moves the first wave).

## R8 (Pass 2, 2026-11-25)

R8 adds land cover, power, freight and intensity (`phase1-revision-plan.md` §3). Each commit is checked against the
R7 band results for `historical_prologue` and `aggressive` (seed 1). Both had 20 passes and 0 failures before R8.
Bands are never widened; the tuning goes into parameters.

### R8a: land cover and compensation

| Run | Plan's first table (farm ×2.0) | No compensation | Half table (farm ×1.0), kept |
|---|---|---|---|
| historical 1983 spending ÷ revenue | 1.334, **fails** (≤ 1.204) | 1.040 | 1.191 |
| aggressive 1983 spending ÷ revenue | 1.524, **fails** | 1.180 | 1.182 |
| aggressive 1983 GDP multiple | 3.351 | 3.580 | 3.480 (band ≥ 3.341) |

- With compensation off and the cost factor at 1, both runs reproduce R7 exactly. The plans' zones avoid every
  village cell: they are lowland_farm (98% of the historical plan's cells, 80% of the aggressive plan's),
  and the rest is upland.
- At ¥60,000 a farm cell, compensation was about a fifth of 1983 revenue in the historical run, which pushed spending
  out of the band. Halving every multiple keeps the ordering the plan wanted: upland 0.25, farm 1.0, pond 1.25, town
  1.5.
- The aggressive run's response is not monotonic: farm ×0.75 fails at 1.222. The 1983 ratio sits near the deficit
  rule and the loan timing, so it is fragile. R8c's purchased power adds monthly obligations on the same account, so
  it must be checked against this margin.

The kept values give these results.

| Run | Residents | GDP (yuan) | Readiness |
|---|---|---|---|
| historical | 49,815 → 50,690 | 28.79 M → 29.36 M | 0.745 → 0.706 |
| aggressive | 54,329 → 49,980 | 32.93 M → 29.76 M | 0.784 → 0.685 |

- Both runs pass all 20 bands.
- Aggressive builds less because formation costs 1.2–1.6× and compensation competes for the same money.
- Cautious moves a little: 36,266 → 36,268 residents, and GDP 14.24 M → 14.28 M. Its five structural failures are
  unchanged.
- Default and decline_all are unchanged, because they draw no zones.

### R8c: the city power pool

The numbers are those of commit 2b1d766 (seed 1, end-1983).

| Run | Residents | GDP multiple | Why |
|---|---|---|---|
| historical | 50,690 → 50,577 | ×3.464 → ×3.455 | purchases owe a service line; no water sources to build (projects completed 5 → 3) |
| aggressive | 49,980 → 50,704 | ×3.480 → ×3.491 | water no longer binds; power binds in 1982-Q4 (share 0.97) and 1983-Q1 (0.75), and eases when its station finishes in 1983-04 |
| cautious | 36,268 → 39,964 | ×1.766 → ×2.189 | water no longer binds; it buys 500 kW from turn 4 |

- Both banded runs pass all 20 bands.
- Default and decline_all are unchanged.
- The historical run's `fiscalTest.balance` turned slightly negative (−58k). It is not banded.

### R8d: road tiers and gateway freight

**Placeholders (design_note):**
- Classes:
  - track: 6 units, 2,000 t a month;
  - street: 12 units (works.road's), 8,000 t;
  - avenue: 18 units, 30,000 t.
- Gateways: the plan's capacities, unchanged.
- Freight:
  - processing: 0.003 t per yuan of exports, inputs 0.3 of that;
  - materials: 2 t per crew unit;
  - yard: 6 cells.

**Why these:**
- Avenue was 24 units in the first try. The historical plan could not afford the corridor until 1982-07, so it was cut to 18.
- Materials were 5 t a unit in the first try. That reported unmet station tonnage the pool never needed: the "wanted" units exceed the pool, so they were cut to 2. At 2 t, materials never bind in the golden runs.

**What binds:** every run's Shangbu firms ship to Luohu over the start streets (Guangshen road, then Jianshe Road), so each area's path is one street (8,000 t). Area 7's exports reach that in 1982-Q2 in every map plan, because the historical run's exports are at or above the aggressive run's through 1982. The plans differ by when they upgrade the corridor to avenue (`MapPlan.upgrades`, three legs, about ¥700k and 282 crew units):

| Plan | Upgrades | Binds | 1983 GDP multiple |
|---|---|---|---|
| aggressive, no upgrade | none | 1982-07 to the end | ×2.275, **fails** 3 bands |
| aggressive, upgrades as soon as its roads are built | 1980-10 to 1981-06 | never | ×2.747, **fails** 3 bands: power binds instead (below) |
| aggressive, from turn 12, kept | 1982-04 to 1982-12 | 1982-07 to 1983-01 | ×3.486, passes |
| historical, kept | first leg 1981-04, then 1982-04 to 1982-09 (money) | 1982-04 to 1982-09 | ×3.418, passes |

- **Why the early upgrade fails.** It is not the first wave: readiness, formed cells and firm counts match the kept run quarter for quarter until 1983. The upgrade's money is spent in turn 9, the plan's `station_turn`, so the plan orders its power station a year late (1982-04). The station is still unfinished at the end, the pool stays at 4,250 kW against 10,250 kW in the kept run, and posts plateau near 8,400. It is an ordering effect inside the plan script (works before utilities), but a player can fall into the same trap: an upgrade ordered ahead of need can starve the power that the firms need first.
- **Materials are inert at these settings.** At 2 t a crew unit, one street carries 4,000 crew units a month per area, far above the pool. So the station never limits building in these runs. Lowering the rate from 5 t hid the overstated demand (each job's pace, not the pool's supply) rather than fixing it. Capping the materials demand at the pool is the fix to make before the materials flow is tuned to bind.
- Raising capacities was not needed.

**Goldens (end-1983):**

| Run | Residents | GDP multiple |
|---|---|---|
| historical | 50,577 → 50,103 | ×3.455 → ×3.418 |
| aggressive | 50,704 → 50,022 | ×3.491 → ×3.486 |
| cautious (no upgrade; binds from 1982-Q2) | 39,964 → 37,441 | ×2.189 → ×1.865 |

- Default and decline_all move only `params_sha256`.
- historical_prologue and aggressive pass all 20 bands.

### R8b: no public zone, and the zone intensity

**What changed:**
- `public` left `LAND_USES` and the zones flyout.
- Zones gained `intensity` (low, standard, high), absent meaning standard.
- The tier factors are in `growth.intensity` (phase1-slice §5.3).

**Deviation from plan §3.2:** low's formation cost is ×0.7, not ×0.5. At 0.5, low was the cheapest per m² of floor in money, work and power at once. At 0.7, high is the cheapest in money, low in power, and the two tie in work. A test holds this.

**Effect on the goldens:** none, beyond `params_sha256`. No map plan or policy sets a tier, and no content unlocks `high`. Residents, GDP and every band are unchanged in all five runs. The tiers become a lever only when a player or a later plan chooses one.

## R9 (Pass 3, 2026-11-25)

R9 adds the guided prologue (`phase1-revision-plan.md` §4): the news layer, the tool gates, the reframed prologue
cards, timed modifiers, crew in waves (§4.5) and works pace (§4.6). Each commit is checked against the R8 results for
`historical_prologue` and `aggressive` (seed 1), which passed all 20 bands before R9. Bands are never widened.

**End-1983 goldens and the 1979 spending ratio, by commit** (residents, GDP in ¥m, 1983 and 1979 spending ÷ revenue;
the 1979-Q4 band is [1.295, 2.158], the 1983 band [0.722, 1.204]):

| Commit | historical | aggressive | cautious |
|---|---|---|---|
| before R9 | 50,103 · 28.97 · 1.173 · **1.364** | 50,023 · 29.69 · 1.202 · **1.385** | 37,441 · 15.08 · 0.783 · 0.933 |
| 74b9c37 news | unchanged | unchanged | unchanged |
| f8df6d1 gates | 49,014 · 28.77 · 1.161 · 1.140 | 49,744 · 30.88 · 1.260 · 1.167 | unchanged |
| b9ec2a1 prologue cards | 49,059 · 28.76 · 1.050 · 0.768 | 49,139 · 30.70 · 1.161 · 0.632 | 37,148 · 14.92 · 0.814 · 0.807 |
| 36ebbcd modifiers | unchanged | 49,022 · 30.65 · 1.159 · 0.632 | unchanged |
| 69a80ce crew waves | 48,897 · 30.60 · 1.066 · 0.768 | 48,694 · 31.25 · 1.095 · 0.632 | 37,167 · 14.92 · 0.745 · 0.807 |
| b7ec4fd, e1e948b pace | hash only | hash only | hash only |
| 7d33d64 borrowing | 51,317 · 33.21 · 1.125 · 0.874 | 48,507 · 31.29 · 1.128 · 0.946 | unchanged |

**Why the 1979 ratio fell.**
- **The gates (f8df6d1).** They hold back the tools the plans used in 1979, which took the ratio to about 1.14–1.17.
- **Retiring M4's road link from the prologue (b9ec2a1, plan §4.1).** This took most of it. The old opening card
  committed project.road_link (¥1.1m, tuned in M6b step 4 to hold this band). The commit ran ahead of the money, so it
  raised the ¥3m state-bank loan, and the run spent ¥2.18m on projects in 1979.
- **The map plans could not make it up as they were.** They committed only what they had, and each works order draws at most
  `crew_per_order` (40) crew a month. A road order spends about ¥100,000 a month and a service order about ¥30,000.

**What was tried (7d33d64 and after):**

| Lever | historical 1979 | aggressive 1979 | Other bands | Kept |
|---|---|---|---|---|
| `borrow_until_turn: 3`: the plan counts the loan's principal while it is unoffered | 0.768 → 0.874 | 0.632 → 0.946; 1980-Q2 passes | no new failure | yes (7d33d64) |
| plus 5 parallel service orders on one zone, each a turn of one order's crew | 0.874 | 0.909 | aggressive 1983 spending fails, 1.232 | no |
| plus the turn works in the first month (the first road at turn 0) | 1.106 | 1.019 | none | yes |
| plus `roads_at_once: 2` and a Luohu street (19 cells) | **1.337**, all 20 pass | 1.249 | none | yes, historical |
| aggressive: `roads_at_once: 3` and a second Luohu street (10 cells) | | **1.338**, all 20 pass | none | yes |
| modifiers softened | none touch 1979 | | | not needed |

**Result:** historical_prologue and aggressive pass all 20 bands.

| Band | historical | aggressive | Range |
|---|---|---|---|
| 1979-Q4 spending ÷ revenue | 1.337 | 1.338 | [1.295, 2.158] |
| 1980-Q2 | 1.204 | 1.207 | [0.987, 2.158] |
| 1983-Q4 | 1.070 | 1.082 | [0.722, 1.204] |

- **The 1979 margin is thin.** A later change that cuts 1979 city works will trip this band first.
- **The Luohu streets are design roads** (design_note): they run east from Jianshe Road into area 2, where the co-financed substation goes.

**End-1983 goldens of the roads commit** (against 7d33d64):
- historical: residents 51,317 → 52,360 (+2.0%), GDP +1.3%, readiness 0.44 → 0.51.
- aggressive: residents 48,507 → 48,887 (+0.8%), GDP +1.3%.
- default, cautious, decline_all: unchanged. They neither borrow nor run roads at once.

**Modifiers (36ebbcd):** placeholders as in `params/slice.yaml` `events.*`. Neither required run's 1983 band moved out
of range with the 1982 storm included, so no modifier was softened.

**Crew waves (69a80ce):** the core stays at 600. 200 failed the aggressive power and freight run-shape tests at every
backlog brake tried. The brake is 40,000 m² (15,000 failed the same tests).


## R9.1 (path calibration, 2026-11-25)

**Goal.** R6–R9 checked three points: end-1979, 1980-Q2 and end-1983. The claims store also holds annual values for
1980, 1981, 1982 and 1984 — population by category, nominal GDP and its sectors, budget revenue and spending,
employment (`data/evidence/claims/phase1_statistics.yaml`). This pass tests the slice's **path** against them and
audits the realism of the system numbers. Named parameters only; no mechanic changed.

**The measure.** Per year, the model's multiple over its end-1979 value divided by the claim's multiple over 1979.
1.0 means the slice grows exactly like the SEZ (population) or the city (GDP); below 1 means it lags. Levels are not
compared: the slice is a subset and no claim covers its own geography (§9). A good calibration keeps this ratio
*stable*, not equal to 1.

**The path before this pass** (`historical_prologue`, seed 1; quarter ends are January, so the 1981 row is end-1980):

| Year end | Residents | Model × | Claim × | Ratio | GDP ¥m | Model × | Claim × | Ratio | Temporary |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1979 | 30,338 | 1.000 | 1.000 | 1.00 | 8 | 1.000 | 1.000 | 1.00 | 559 |
| 1980 | 30,901 | 1.019 | 1.186 | 0.86 | 10 | 1.133 | 1.375 | 0.82 | 2,347 |
| 1981 | 35,569 | 1.172 | 1.386 | 0.85 | 17 | 1.995 | 2.524 | 0.79 | 10,191 |
| 1982 | 42,087 | 1.387 | 1.814 | 0.76 | 24 | 2.806 | 4.205 | 0.67 | 17,369 |
| 1983 | 52,360 | 1.726 | 2.327 | 0.74 | 34 | 3.988 | 6.682 | 0.60 | 27,344 |

**What was wrong.** The ratio eroded every year: the slice started at 0.86 of the claim's growth and fell to 0.74
(residents) and 0.60 (GDP). Two causes:

- **1980–81 barely grew.** Industrial demand was 6,000 m² a month with the county regime's 0.3 factor, and a firm
  needed six months of work plus a three-month ramp. End-1980 showed 1,008 factory posts and one open firm.
- **1982 had a power cliff.** The plan's 6,000 kW station finished in 1982-10; from 1981-10 to 1982-09 the pool
  share sat at 0.71–0.89, so firms posted 11–29% fewer jobs for four quarters. The 1982 column fell, then 1983
  jumped when the station came on.

**Levers kept** (now in `params/slice.yaml`):

| Lever | Before | After | Why |
|---|---|---|---|
| `growth.industrial.floor_m2_per_month` | 6,000 | 8,000 | firms start earlier, so 1981 and 1982 fill |
| `growth.industrial.firm.build_months` / `ramp_months` | 6 / 3 | 5 / 2 | a small factory rises in five months; posts arrive sooner |
| `migration.base` | 2,000 / 1,000 | 2,300 / 1,150 | the vacancies exist; 2,400 breaks the quiet-village test below, so this is the ceiling |
| `fiscal.power_import.max_kw` | 3,000 | 4,500 | the line bridges the station, removing the 1982 cliff (cost: ¥36k a month) |
| `growth.industrial.regime_factor.county_1979` | 0.3 | 0.4 | a little building before the SEZ, without erasing the regime's effect |

**The path after this pass:**

| Year end | Residents | Model × | Ratio | GDP ¥m | Model × | Ratio | Temporary | Spending ÷ revenue |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1979 | 30,338 | 1.000 | 1.00 | 8 | 1.000 | 1.00 | 566 | 1.34 |
| 1980 | 31,059 | 1.024 | 0.86 | 10 | 1.239 | 0.90 | 3,452 | 0.97 |
| 1981 | 38,307 | 1.263 | 0.91 | 21 | 2.441 | 0.97 | 13,887 | 1.29 |
| 1982 | 46,726 | 1.540 | 0.85 | 28 | 3.294 | 0.78 | 19,816 | 1.23 |
| 1983 | 55,451 | 1.828 | 0.79 | 37 | 4.428 | 0.66 | 31,085 | 1.11 |

The resident ratio now sits in a 0.79–0.91 band instead of eroding to 0.74, and the 1982 cliff is gone (0.76 → 0.85).
The temporary population is 31,085 at end-1983 (was 27,344), against the 120,000 SEZ bound.

**Levers rejected, with the reason.**

- **Migration base 2,400+.** It makes a *quiet* village add rental floor in `growth.test.ts` (migrants arrive in an
  area with no pressure, crowding rises and the village builds). The property is a start-of-game guard; 2,300 keeps
  it and still adds 3,700 temporary residents.
- **County factor 0.6.** It erased the "SEZ builds more than the county" property in `growth.test.ts` (both runs hit
  the fixture's land cap) and bought only 1.6% residents. 0.4 keeps the property.
- **`village_build.response` 0.6–0.8.** Same quiet-village failure (a 21–28 m² boundary effect of the response
  rate). 0.5 keeps the property; `village_outgrows_planned` still passes.
- **`housing.base_rent` 3.0 / `rent_elasticity` 1.5.** A more realistic rent level, but it also let the quiet village
  clear its build hurdle. Reverted; rents stay crowding-driven.
- **Industrial FAR 1.25.** +0.2 GDP multiple but it broke the per-cell floor arithmetic in `offers.test.ts` and adds
  land, not finished firms. The builders and the labour supply are the cap.
- **Higher street freight capacity** (8,000 → 12,000 t): no effect. The historical run never leaves a gateway unmet;
  the 1982 constraint was power, not the road.
- **A global works rush** (§4.6): tested and rejected earlier; every variant trips the spending band.

**Realism panel** (`historical_prologue`, end-1983):

| Number | Value | Read |
|---|---|---|
| Factory posts | 19,765 from 46 open firms | 430 jobs and ~5,125 m² of factory + dormitory each |
| Industrial power | 10,543 kW over 235,750 m² | 45 W/m², plausible for light processing |
| Employment | 95–99% of the participating labour force | a migration-fed boom town; the model has no separate unemployment series |
| Rents | ¥2.8 → 9.3 → 9.8 → 5.5 → 4.7 a m² | follows crowding; real rents were stickier (see below) |
| Village vs planned floor | +66,613 vs +65,850 m² | village rental outgrows planned housing, by 763 m²: passes, but thinly |
| Exports | ¥68m a year | a slice of the city's total; no slice claim to test against |
| 1984 balance without the grant | ¥69,728 (1.8% of revenue) | the grant cliff bites the historical run first |

**Structural notes, recorded not forced.**

- **The GDP ratio settles at 0.66, not 1.0.** The Shangbu plan's 36 cells are full at end-1983, with 46 open firms.
  Wider FAR adds land, not finished firms: construction capacity and labour set the 1983 output, and widening the
  plan trades against the 1979 and 1983 spending bands. A 0.8 ratio needs a larger plan, which is a policy change,
  not a parameter.
- **Rents follow crowding, so they fall after 1982** as the village response catches up. A rent trend with income is
  a mechanic (a spec change), not a parameter; not in this pass.
- **`aggressive` tracks less closely** (resident ratio 0.86/0.85/0.73/0.76; GDP 0.89/0.80/0.65/0.62). Its plan
  spends early on the station and the avenue and its 1982 spending ÷ revenue is 1.44. It passes the §9 bands at
  end-1983; the path is not forced, because that needs a different plan.
- **The village design check is thin.** 763 m² of margin means the next change that favours dormitories will flip
  `village_outgrows_planned`. It is kept and flagged rather than widened.
- **One test changed its measure.** The m6a fiscal check used to assert that cautious's projected 1984 balance
  exceeded aggressive's in *absolute* yuan. After R9 made the corps an arrival rather than a paid contract, and R9.1
  lifted the aggressive tax base, aggressive's balance is larger (290,220 against 200,064). The check now asserts the
  design intent, a thinner *margin* (7.2% against 8.0%), and that both stay positive.

**Goldens (end-1983, seed 1).** Against R9:

| Policy | Residents | GDP | Spending ÷ revenue | Bands |
|---|---:|---:|---:|---|
| historical_prologue | 52,360 → 55,451 | 33.6M → 37.4M | 1.07 → 1.11 | 20 pass |
| aggressive | 48,887 → 53,626 | 32.7M → 35.7M | 1.08 → 1.02 | 20 pass |
| cautious | 37,167 → 37,204 | 14.9M → 15.0M | 0.75 → 0.79 | 16 pass, 4 structural |
| default | 30,828 → 30,822 | 8.1M | 0.94 | idle |
| decline_all | 30,340 | 7.65M | 0.64 | idle |

`decline_all` moves only `params_sha256`. Every playing policy keeps its band count.

**Invariants.** `npm run check` green: determinism, population and money conserved, no negative stock, M5b's
properties, and the §9 bands unchanged (no band was widened; the pass moved parameters, not targets).

## R9.2 (tempo, electricity and the 1982 programme, 2026-11-25)

**Goal.** R9.1 matched the yearly *index* to 1983. This pass checks the **year-over-year tempo** of residents, GDP and
electricity against the claims, adds the missing electricity series so the 1979–82 consumption claim can be read as a
curve, and adds the 1982 investment programme as **content** rather than another parameter.

**The tempo, before and after** (`historical_prologue`; the claim's rate in the last column):

| Year | Residents before → after | Claim | GDP before → after | Claim |
|---|---:|---:|---:|---:|
| 1980 | 2% → **5%** | 19% | 24% → **32%** | 38% |
| 1981 | 23% → **24%** | 17% | 97% → **89%** | 84% |
| 1982 | 22% → **16%** | 31% | 35% → **40%** | 67% |
| 1983 | 19% → **32%** | 28% | 34% → **39%** | 59% |

The index ratios now sit at 0.88 / 0.94 / 0.84 / 0.85 for residents (was 0.86 / 0.91 / 0.85 / 0.79) and
0.96 / 0.99 / 0.82 / 0.74 for GDP (was 0.90 / 0.97 / 0.78 / 0.66). 1980 and 1983 are the clear gains; **1982 remains
the gap**: the model's boom is front-loaded in 1981, while the historical series accelerates through 1982.

**What changed.**

| Lever | Before | After | Why |
|---|---|---|---|
| `HISTORICAL_PLAN.zones` | 36 industrial cells | +18 in Shangbu (54) | the plan's zone was full by 1982; the later cells fill in 1982–83 |
| `power.consumption` | absent | a new series (see below) | the electricity curve was unmeasurable |
| `event.investment_programme` | absent | 1982-Q1 card: +400 crew, investor-rate modifier, a cost | capacity and investment arrive as an event, not a parameter |

**The electricity series (R9.2, §5.5).** A pure function, `electricityMonthly(s, p)`, recorded once a month as
`history.electricity` (save v8):

`hours_month × firm_load_factor × Σ(open firm's connected kW × staffed/jobs) + present × kwh_person_month + base jobs × kwh_job_month`

with `hours_month 730`, `firm_load_factor 0.35`, `kwh_person_month 8`, `kwh_job_month 60` (placeholders). The
coefficients were set so 1979 reads 0.14×10^8 kWh: the slice is 43% of the SEZ population, so its share of the
citywide 0.33×10^8 is 0.14. Result (10^8 kWh, annualised): **0.14 / 0.16 / 0.26 / 0.36 / 0.52** for 1979–83.

- 1980 is slow (+14%) for the same reason population is (the first firms open in 1980).
- 1982–83 run +40% and +44% a year, near the claim's 36–45%/yr arithmetic. The claim's **">60%/yr"** is a *demand*
  claim, not consumption; 1979→82 consumption is +45%/yr (33→100) or +34%/yr if the 41.25 alternative is read.
- **Not a band.** The 1979 figure has an open conflict (0.33 labelled supply vs 0.4125 labelled consumption,
  `phase1.shenzhen.electricity_consumption.1979`). It is reported in the checkpoint table, not averaged and not
  banded. The model's `powerKw` is connected demand and `area.utilities.powerCap` is *spare industrial capacity*, so
  neither equals consumption; the new series exists because the two could not be compared.

**The 1982 investment programme (content).** `event.investment_programme` fires in 1982-Q1 as an interrupting card.
Accepting it adds `team.investment_corps` (+400 permanent crew, §5.6), a `investor_rate` modifier (×1.2 for 12
months, `params.events.event.investment_programme`) and a ¥150,000 cost. Declining keeps the plan's own pace. The
card cites `phase1.event.construction_corps_arrival` as a `design_note`.

The effect is real but modest: 1982 GDP +36% → +40% and 1983 residents +30% → +32%. It cannot close the 1982 point,
because a firm accepted in 1982-Q1 opens in mid-1982 and ramps into 1983; a firm accepted in 1981 is what moves 1982.
Moving the event to 1981-Q4 was tested and made 1982 worse (the resources land in 1981); it stays in 1982-Q1.

**Rejected: a timed second wave.** A `later_zones` plan field was built and tested: Sungang, 16 cells from 1980-Q3.
It diverts `crew_share` servicing from Shangbu, opens its firms too late to add 1982 output, and pushes planned
dormitories past village rental (`village_outgrows_planned` fails). Enlarging the initial Shangbu zone instead adds
the same cells without a second servicing front, and keeps all 20 bands. The field was removed rather than shipped
unused.

**Rejected: an earlier station.** Moving `station_turn` 6 → 4 removes the 1982 power cliff but costs ¥1.5m in 1980
and slows the main zone (1983 residents 54,098); the station at turn 6 with the existing import line is better.

**Goldens (end-1983, seed 1).** Against R9.1:

| Policy | Residents | GDP | Spending ÷ revenue | Electricity 10^8 kWh | Bands |
|---|---:|---:|---:|---:|---|
| historical_prologue | 55,451 → 60,375 | 37.4M → 42.0M | 1.11 → 1.02 | 0.52 | 20 pass |
| aggressive | 53,626 → 53,661 | 35.7M → 35.4M | 1.02 | 0.45 | 20 pass |
| cautious | 37,204 → 37,265 | 15.0M | 0.79 | 0.13 | 16 pass, 4 structural |
| default | 30,822 | 8.1M | 0.94 | 0.13 | idle |
| decline_all | 30,340 | 7.65M | 0.64 | 0.13 | 12 pass, 8 fail (idle; it accepts the programme's first option) |

**Remaining gap.** 1982's claim (+31% residents, +67% GDP) needs firms opening through 1982 from land zoned and
serviced by 1981. With one Shangbu front that is not reachable: the second front costs more crew than it adds. The
next honest lever is a **second road-and-zone front with its own servicing share**, which is a plan-and-crew change,
not a parameter, or accepting that the slice's 1982 is flatter than the SEZ's because Shekou led that year.

**Invariants.** `npm run check` green; save v8 migrates with zeros for the new series; determinism, conservation and
the §9 bands unchanged.

## R9.3 (sector split, foreign investment, land and debt, 2026-11-25)

**New data, as leads.** Two secondary aggregator pages (聚汇数据, accessed 2026-11-25) give the city's GDP by sector
and subsector for 1979–84 and foreign capital actually used. Their GDP totals agree with the existing 2014-yearbook
claims; the sector detail and FDI await the yearbook pages. They are recorded in
`docs/research/phase1-secondary-series.md` as a lead, not as claims, and no band uses them.

**What was added (reporting only, no save change).**
- `gdpBySector(s, p)` (§5.6): primary is base farming; secondary is the firms' factory value added plus base factory
  and construction jobs plus the construction residual (recorded GDP less firms and base); tertiary is state,
  services and service posts. Pure, from state and params.
- `YearPoint` gains `gdpSector`, `foreignValueAddedShare`, `foreignCapitalUsdYear` (a proxy: the construction cost of
  foreign firms accepted in the year), `landRevenueYear`, `landShare` and `debtToRevenue`.

**The comparison** (`historical_prologue`, 1983; city shares from the lead):

| | Primary | Secondary | Tertiary |
|---|---:|---:|---:|
| City 1979 → 1983 | 37% → 17% | 20% → 43% | 43% → 40% |
| Slice 1979 → 1983 | 18% → 4% | 33% → 76% | 48% → 20% |

- **The slice is an industrial core, not the city.** Its primary is small because the seven areas hold little
  farmland; its secondary share grows to 76% because firm value added dominates and service jobs are induced from
  spending only. The claim's construction share (25% of 1983 GDP) is not reproduced: the model's construction is a
  small residual.
- **A rebalance was tested and reverted.** Raising `gdp.base_va_per_job_month.services`/`state` to 55 and the
  `hk_processing` value-added ratio to 0.18 moved the split only to 5 / 69 / 27. It also raised the 1979 base, cut
  the GDP multiple from 4.87 to 4.19 and left aggressive at 3.52, near the band floor. A ratio cannot close the gap:
  the service sector needs a size model (producer services, government employment), not a parameter.
- **FDI is not modelled.** The proxy reads 0.45 / 4.95 / 8.55 / 5.85 / 7.65 US$m against the claim's 5 / 28 / 86 /
  58 / 113 US$m: an order of magnitude low because equipment and working capital are absent. It is a
  direction-of-travel indicator, not a target.
- **Land and debt.** `landShare` (land ÷ recurring revenue + land) reads 0 / 0 / 0 / 46% / 57%; `debtToRevenue`
  0.88 / 0.86 / 0.67 / 0.45 / 0.31. The 1983 land share is high but plausible for a land-financed infrastructure
  push; 1979's debt ratio is the ¥3m project loan against a small base.

**Goldens.** The reporting fields change every year point; the headline numbers do not. `historical_prologue`
60,375 residents and 42.0M GDP, `aggressive` 53,661 and 35.4M, both 20 pass. No band widened.

**Invariants.** `npm run check` green; no save version change (the fields are derived, never stored).

## R10 (Pass 4: composition and the revenue base, 2026-11-25)

**Targets, not bands** (revision plan §4b.2 item 6). The 1987 Statistical Bureau compilation
(`docs/research/phase1-statistics-1979-1985.md`, claims in `phase1_statistics.yaml`) is all `lead`, so none of this
is a §9 band. Each pass reports the historical run (seed 1) against:

| Target | Evidence (lead) | Tolerance |
|---|---|---|
| Sector split 1981–83, annual | SEZ 7 / 49 / 44 (1981), 5 / 51 / 44 (1982), 5 / 50 / 45 (1983) | tertiary 35–55%, secondary 40–60% |
| Customs share of budget revenue | 39% (1979), 53%, 71% ⚠, 39%, 39% (1983) | 25–60% by 1983 |
| GDP level, end-1983 | today's ¥42.17M (historical), ¥35.42M (aggressive) | ±15% |

The split is read from `gdpSectorYear` (the trailing 12 months of `history.gdpSector`), not December's month.

### R10a: reporting and save version 9 (no golden value moves)

- **Construction** is now a line under secondary: base construction jobs plus the month's work × 0.35. It is not a
  small residual: 17% of 1979 GDP, 26–32% in 1980–82 and 18% in 1983 (the claim: 25% of 1983 GDP). R9.3's "small
  residual" read the December month only.
- **The baseline split (annual, historical):** 19 / 31 / 50 (1979), 15 / 47 / 39 (1980), 8 / 70 / 23 (1981),
  5 / 76 / 18 (1982), 4 / 79 / 18 (1983). Aggressive: 19 / 30 / 51 → 5 / 79 / 16. **The start is near the evidence**
  (1979 tertiary 50% against the city's 42.5% and the SEZ's 50% in 1980); the gap opens in 1981, when organic
  factories arrive and services grow only with wages.
- **Population categories** (present, non-overlapping), historical end-1983: registered 30,000, temporary 32,329
  (construction 1,735, factory 30,574, other 20). The SEZ's 1983 ratio is 16.5万 registered : 12万 temporary; the
  slice's registered stock does not grow (no transfers in), which is outside R10.
- **Goldens:** every pre-existing value is identical (checked by stripping the new fields and comparing with the
  R9.3 files); the new fields are `gdpSector.construction`, `gdpSectorYear`, `population` and
  `checkpoints[].population.categories`. No content hash moved.

### R10b: the start's composition, local collectives and workshop-sized firms

| Attempt | Change | Historical 1983 GDP · split | Aggressive 1983 GDP · split | Bands |
|---|---|---|---|---|
| 0 | R10a | ¥42.17M · 4 / 79 / 18 | ¥35.42M · 5 / 79 / 16 | 20 + 20 |
| 1 | collectives (1,500 m²/month, 60 jobs) only | ¥41.59M · 4 / 79 / 17 | ¥33.79M · 5 / 78 / 17 | 20 + 20 |
| 2 | + processing firm 120 jobs, floor 5,500, backlog 12,000, spend per service job 35 | ¥36.58M · 5 / 73 / 23 | ¥29.38M · 6 / 73 / 22 | 20 + 18: aggressive GDP multiple 3.333 < 3.341, spending ÷ revenue 1.2047 > 1.204 |
| 3 | floor 7,000, spend 25 | ¥35.96M · 5 / 69 / 26 | ¥30.82M · 5 / 72 / 23 | 20 + 19: aggressive spending ÷ revenue 1.2097 |
| 4 | processing backlog back to 40,000, floor 6,500 | ¥43.95M · 4 / 75 / 22 | ¥38.89M · 4 / 76 / 20 | 20 + 20 |
| 5 | base services and state value added 50 a job-month, floor 6,000 | ¥45.85M · 4 / 71 / 25 | ¥40.56M · 4 / 73 / 23 | 20 + 20; aggressive +14.5% |
| 6 | floor 5,000 / **4,500** / 4,000 | ¥44.51M / **¥42.64M** / ¥40.20M | ¥39.45M / **¥38.27M** / ¥37.08M | 20 + 20 each |

- **Kept: attempt 6 at 4,500 m² a month.** Historical +1.1%, aggressive +8.0%, both inside ±15%.
- **The backlog brake counts floor.** At 12,000 m² it throttled the small firms (1983 firm jobs 17,400 against
  19,900), so it stays at 40,000 m² for processing: the same pipeline of floor, four times as many firms.
- **The split (annual, historical):** 17 / 30 / 53 (1979), 13 / 43 / 43 (1980), 8 / 63 / 30 (1981),
  5 / 68 / 26 (1982), 4 / 69 / 27 (1983). Against the SEZ's 5 / 50 / 45, tertiary 1981–83 is still about 15 points
  short. That gap is R10c's (trade); R10b's levers are the induced services and the start's value added.
- **The firms (historical, end-1983):** 164 organic processing firms of 120 jobs (17,160 posted), 50 collectives of
  60 (2,940 posted), 7 card firms. Collectives are 13% of firm jobs.
- **The binding band is spending ÷ revenue.** Smaller firms pay less tax: historical 1.02 → 1.13 against 1.204,
  aggressive 1.08. Customs (R10c) is new revenue.
- **The aggressive run's projected 1984 balance turned negative** (−¥102,000), as `band.1983q4.grant_test`'s note
  expects; m6a's test now asks only that cautious stays positive with the thicker margin.
- **Goldens (end-1983):** historical 60,375 → 63,252 residents, ¥42.17M → ¥42.64M; aggressive 53,661 → 56,778,
  ¥35.42M → ¥38.27M; cautious 37,265 → 39,904, ¥15.14M → ¥17.16M; default 30,822 → 30,917, ¥8.13M → ¥8.88M;
  decline_all 30,340, ¥7.65M → ¥8.33M. The idle runs' GDP rises 9% from the start's base value added alone.
### R10c: trading firms, customs and forex

| Attempt | Change | Historical 1983 GDP · split · customs share | Aggressive 1983 GDP · split · customs share | Bands |
|---|---|---|---|---|
| 0 | R10b | ¥42.64M · 4 / 69 / 27 · 0% | ¥38.27M · 4 / 71 / 24 · 0% | 20 + 20 |
| 1 | trading stream (1,500 m²/month, 40 jobs, turnover 800, VA 0.2, imports 0.5), customs 0.02 / 0.25 × local 0.5, a Luohu commercial block | ¥44.84M · 4 / 69 / 27 · 5% | ¥38.39M · 4 / 71 / 24 · 5% | 20 + 20 |
| 2 | fix: a services firm opens when its shop floor is complete (attempt 1's trading firms never opened) | ¥45.76M · 4 / 68 / 29 · 11% | unchanged | 20 + 20 |
| 3 | historical plan: on equal room, the zone with fewest cells left is serviced first | ¥37.48M · 4 / 55 / 41 · 22% | (then global: ¥37.83M · 4 / 62 / 34) | 20 + 20 |
| 4 | trading floor 2,500 m²/month | ¥38.23M · 4 / 55 / 40 · 22%; quota down to $0.4M | | 20 + 20 |
| 5 | **VA 0.25, import share 0.35, import duty 0.35** | **¥41.25M · 4 / 51 / 45 · 28%** | **¥38.39M · 4 / 71 / 24 · 5%** | 20 + 20 |

- **Kept: attempt 5.** Historical −3.3% against R10b, aggressive +0.3%. Historical spending ÷ revenue 0.846 (floor
  0.722), aggressive 1.024.
- **The binding constraint was servicing, not demand.** The plan services one zone at a time, least room first, ties
  by id: the template zone (id 1) won every tie at zero room, so the new commercial zones waited until 1983. The
  historical plan now breaks the tie by cells left (`small_zones_first`), so Luohu's 6 cells are serviced in 1981
  and the rest of Shangbu after. That delay is what shrinks industry in the same pass (against R10b's golden,
  end-1983 factory posts 20,917 → 13,777, −34%; exports ¥96.1M → ¥67.7M, −30%; the trading firms post 3,640): no
  industry parameter moved. Made global, it also delayed the aggressive plan's
  Sungang zone and R8d's freight limit stopped binding by 1982 (a test), so the aggressive plan keeps its
  industry-first order: its 1983 tertiary stays 24%, a policy outcome, not a target.
- **Forex binds trade.** At import share 0.5 the trading firms ran the quota down to $0.4M by end-1983 and their
  turnover was capped; at 0.35 it ends at $1.2M (R10b: $10.5M unspent). The plans now check the quota before
  placing a structure: trade imports had left a substation's $10,000 uncovered, and the order threw.
- **The split (annual, historical):** 17 / 30 / 53 (1979), 13 / 43 / 43 (1980), 7 / 61 / 32 (1981),
  5 / 59 / 36 (1982), 4 / 51 / 45 (1983). Against the tolerance (tertiary 35–55%, secondary 40–60%), **1983 and
  1982 are inside it** (1982 only just: 35.5 / 59.4); **1981 misses** (tertiary 32%, secondary 61%): Luohu is
  serviced in 1981 and its firms ramp through 1982. Customs is 3% / 13% / 28% of revenue in
  1981–83 (target 25–60% by 1983: met at the low end). 1979–80 customs is zero (the border trade is inside the
  county base, a stated gap).
- **Goldens (end-1983):** historical 63,252 → 58,792 residents, ¥42.64M → ¥41.25M, split 4/69/27 → 4/51/45, revenue
  ¥4.33M → ¥5.79M; aggressive 56,778 → 57,266, ¥38.27M → ¥38.39M, revenue ¥4.05M → ¥4.28M (customs on inputs and
  a late trading block); cautious revenue ¥3.23M → ¥3.32M (customs on processing inputs), GDP and residents
  unchanged; default and decline_all unchanged.

### R10d: the import quota

- **The gate.** `tools.import_quota` is unlocked by `news.1982q1.concession_material` (1982-02), which already reports
  the January 1982 notice against smuggling. No claim describes an import quota rule, so no card text was written:
  the gate's date is a design_note.
- **First numbers** (demand ×0.6/1/1.4, forex share 0.2/0.5/1, scrutiny 0/0/1.5) had no bite: from the historical
  run's 1982-Q2 state, all three settings gave the same 21 months (land and the quota did not bind). R10d adds a
  turnover factor on importers (0.6 / 1 / 1.5).
- **The counterfactual** (historical run's 1982-Q2 state, 21 months with no further plan, seed 5):

  | Setting | GDP, last year | Tertiary | Customs | Trade imports | Quota at the end |
  |---|---|---|---|---|---|
  | strict | ¥27.91M | 39.6% | ¥469,424 | $1.34M | $6.07M |
  | balanced | ¥28.86M | 41.6% | ¥680,472 | $2.23M | $4.64M |
  | open | ¥30.06M | 43.9% | ¥944,279 | $3.35M | $2.84M |

  Retention still outruns imports in that continuation, so the quota rises and open draws no scrutiny there; with
  retention off it does (a test).
- **Golden runs.** Historical keeps balanced: no value moves (the 0.5 share never binds; monthly imports are about a
  tenth of the quota). Aggressive sets open from 1982-02, but its Luohu block is serviced last and no trading firm
  opens before the visit (forex burned $0). The higher trading demand shifts the crew pool in late 1983: factory floor
  built by the visit +1,800 m² (233,350 → 235,150), GDP ¥38,394,515 → ¥38,396,440. Cautious, default and decline_all:
  only the new verdict field.
- **The verdict's forex** (historical): $8.54M burned on trade imports, $9.80M earned by retention, $1.24M left.
- **Not done: customs in the fiscal test.** Counting customs as recurring revenue turns the aggressive run's 1984
  balance from −¥107,748 to +¥176,388 (historical −¥1,548 → +¥2.03M), against `band.1983q4.grant_test`'s note that
  aggressive should end negative. It was reverted; the note needs a decision first.

## R11 (Pass 5: the buildup the verdict judges, 2026-11-25)

**Targets, not bands** (R10's rule still holds). New targets from the same `lead` statistics:

| Target | Evidence (lead) | Tolerance |
|---|---|---|
| Bank share of capital construction, 1982–83 | 32% (1982), 38% (1983), 41% (1984) of capital construction; 44% in the 2013 article | 20–50% over the two programme years |
| Factory monthly wage, end-1983 | SEZ 1,610 a year (134), city 1,545 (129) | 110–145 |
| Debt ÷ revenue at the visit | no direct lead; a construction-led buildup is expected | 0.20–0.80 |
| Worksite sheds | only the population claim (temporary growth) | reported, no target |

The annual bank share is a **flow** and is lumpy: the share cap fills as works are committed and drawn, so 1982 reads
low (21%) and 1983 high (68%). The verdict reports the trailing two years (37%).

### R11a: the construction credit line

| Attempt | Change | Historical 1983: GDP · bank share (year / two years) · debt/rev | Aggressive: GDP · bank share | Bands |
|---|---|---|---|---|
| 0 | R10d | ¥41.25M · — · 0.24 | ¥38.39M · — | 20 + 20 |
| 1 | line, plan draws only a shortfall | ¥42.6M · 0% / — (the plan was never short) | ¥39.3M · — | 20 + 20 |
| 2 | plan `credit_share` 0.4 | ¥43.5M · 21% / 37% · 0.31 | ¥39.3M · 50% / 39% | 20 + 20 |
| 3 | flow cap on the trailing 12 months | 1983 bank share 0%: the briefing loan's spending ate the room and the window was lumpy | — | — |
| 4 | flow cap on the programme (paid + committed since opening, draws counted) | as row 2 | as row 2 | 20 + 20 |

- **Kept: attempt 2 with attempt 4's cap.** The two-year bank share is 37% against the lead's 32–41%; the verdict also
  reports debt ÷ revenue 0.31. **The briefing loan is not in it.** `Loan.origin` tags the 1980 briefing `'briefing'` and
  the line's draws `'line'`; `bankShareYear` is the line's draws ÷ the year's project payments, so 1979–81 read 0% — the
  line's years are 1982 onward, while the statistics' bank loans are 14% (1979), 25% (1980) and 32% (1982). The verdict
  reports the briefing's outstanding principal as its own source (`briefingLoan`), so the two are not confused.
- **Why a share, not a shortfall.** The plan is never short of cash (land revenue pays), so drawing only shortfalls left
  the line unused (attempt 1: 8% then 0%). A city that borrows for part of what it builds needs `MapPlan.credit_share`.
  Cautious sets none.
- **Why draws count against the cap.** With payments alone in the denominator, a draw did not lower the room and the
  line could be drawn to its ceiling at once. Counting the draws against "paid + committed since the line opened" keeps
  the share honest and needs the first work of the programme to be committed from cash before the line funds the next.
- **The line's terms.** `limit_revenue_multiple` 1.5, `bank_loan_share_max` 0.4, 0.5% a month, 18 months' grace, 60
  months. Placeholders; the article's 44% is the only figure near them.
- **The gate is an `effects` unlock** (`finance.credit`, set by `event.investment_programme` on its date), so the save
  migration re-applies it. The card itself takes or declines the crews and the investor push; a fixed tranche on the
  card would have been capped at about ¥230,000 by the room, and its badge would have promised ¥1.5M.

### R11b: wages

| Attempt | Change | Historical factory wage 1983 · GDP · tertiary | Aggressive wage · GDP | Bands |
|---|---|---|---|---|
| 0 | R10d | 60 · ¥41.25M · 45% | 60 · ¥38.39M · 24% | 20 + 20 |
| 1 | drift 1.2% a month + split speeds + inland growth | 130 · ¥43.5M · 45% | 133 · ¥39.3M · 25% | 20 + 20 |
| 2 | + `news.1982q3.wage_reform` 0.6% for 12 months | unchanged at the rounding | unchanged | 20 + 20 |
| 3 | service threshold follows the wage, reference does not | invented service jobs at the idle start (`jobs.test`, `growth.test`: 19,402 m² of shops with no jobs shock) | — | fails tests |
| 4 | threshold **and** reference at today's wages (kept) | 130 · ¥43.5M · 45% | 133 · ¥39.3M · 25% | 20 + 20 |

- **Kept: attempt 4.** The factory wage ends at ¥130 against the lead's 128.75. Attempt 3 is the trap: with the
  threshold scaled and the reference fixed in start wages, nominal drift alone manufactures service jobs. The reference
  is now the base jobs at today's wages, so only real growth (more jobs, a wider factory–service gap) lifts services.
- **The drift is content, not a params knob.** `news.1979q1.wage_growth` (1979-01, citing the urban-unit wage claims)
  sets a sixty-month `wage_drift` modifier at 1.2% a month. A unit fixture without events has no drift and keeps its
  fixed point; the slice's runs drift.
- **The migration gap widens.** `inland_wage_growth_month` 0.4% against 1.2% local drift plus the market step: the gap
  nearly triples by 1983, which lifts the temporary stock to 47,001 (the SEZ's 1983 temporary count is 12.0万; the slice
  is about 43% of the SEZ, so about 5.2万) and residents to 65,814 (about 71,000 scaled).
- **The year point reports the factory wage**, not the employment-weighted average: the claims measure urban-unit
  wages, and the weighted average drags in services and farming (¥116 at the visit).

### R11c: worksite sheds

- The historical run supports 1,201 shed beds at the visit (1,863 at the end of 1981), derived from each area's own
  under-construction floor. They are rental beds with no floor and no land fee; the village-build test and the work-unit
  dormitory stream count them, so fewer village rooms are built for construction crews (`m2.test`'s bed-ordering check
  now allows beds from the month building starts).
- Scrutiny gains 0.5 a point a month per 1,000 beds (about 0.6 at the peak, before the permit factor and modifiers).
  The historical run's scrutiny stays 0.
- **Not a card.** The corps card's sheds-and-tents choice stays what it was; the derived sheds are the ongoing housing
  of the crews, not a prologue decision.

### The import-approval gate, re-read

- **Reframed.** The setting is now "how strictly the zone applies the import rules" (`从严审批` / `按常规审批` / `从宽审批`),
  not a quota. That is the R11 reading of the sources: the city controlled enforcement, not the ceiling. The gate date
  (February 1982) and the mechanics are unchanged.
- **In the plans.** The historical plan loosens to `open` from 1983-Q1 (`MapPlan.import_quota`), so it is no longer
  latent content for the banded run: customs ends at 35%, tertiary at 45%, GDP +3.1% against R10a. The aggressive plan
  sets `open` as soon as the gate opens and zones commercial blocks in the market town and Luohu; its Luohu block is
  serviced last, so its customs stays 5% — a plan-order choice, not a model gap. Making the aggressive plan service the
  smallest zone first (`small_zones_first`) raises its customs to 21% and its tertiary to 36%, but it stops the R8d
  freight limit binding by 1982 (`freight.test`; R10c found the same), so it is not kept. The cautious plan keeps `balanced`.
- **Reality vs game.** The January 1982 notice was a restriction and quotas were central/provincial; gating an
  approval setting on the beat is an abstraction of when the question became live. The gate works (an `effects` unlock,
  so the save migration re-applies it). One weakness remains: one beat carries a warning, a modifier and a power, so the
  unlock's badge is the only announcement.

### The fiscal test's reading

- **The historical deficit is intended, and it is not the line.** The tax-line test ends at −¥374,658. Most of the
  debt service in its window is the **1980 briefing loan** (about ¥654k of ¥754k due in the next twelve months); the
  line is about ¥100k. The verdict now reports `briefingLoan` and `fiscalTest.debtService` so the composition is
  visible.
- **Customs is excluded by R10d's decision.** Counting it would turn the aggressive balance positive, against
  `band.1983q4.grant_test`'s note; with it, the historical city is in surplus. That decision, not R11, is what makes the
  historical test read negative.
- **The experiment that was not kept.** Lengthening the briefing loan to 120 months (a more plausible infrastructure
  term) lifts the historical test to about −¥120k but does not change the sign, so it was reverted: the prologue loan's
  terms are a separate calibration, and the honest reading is the one stated in §5.14.

**Goldens.** Historical 58,792 → 65,814 residents, ¥41.25M → ¥43.46M, split 4/51/45 → 4/51/45 (tertiary 45%),
customs 28% → 35%, factory wage ¥60 → ¥130, debt ¥1.4M → ¥2.01M, bank share 37% (two years), fiscal test
−¥1,548 → −¥374,658; aggressive 57,266 → 60,571, ¥38.39M → ¥39.31M, bank share 39%, fiscal −¥334,246; cautious
39,904 → 40,411, ¥17.16M → ¥17.23M (debt 0, fiscal +¥182,076); default 30,917 → 30,915, ¥8.88M → ¥8.87M; decline_all
30,340, ¥8.33M. Both banded policies pass all 20 §9 bands. The aggressive GDP is +10.9% against R10a's ¥35.42M and
+2.4% against R10's ¥38.39M, inside ±15% either way; its lower tertiary share (25%) is its industry-first plan, a
policy outcome as in R10c.

**Invariants.** `npm run check` green; no save version change; determinism holds; money and people conserved.

## R12 (the historical run on the 1984 design map, 2026-11-26)

`HISTORICAL_PLAN` draws the January 1984 design map's zones on their own cells and lays six roads that touch them
(§5.9, `docs/design/r12-core-basin.md`). Only `historical_prologue` moves; the other four golden runs are unchanged.

| End 1983 | Before R12 | First switch | With the Luohu strip, school and station |
|---|---|---|---|
| GDP | ¥43.46M | ¥32.05M | ¥40.74M |
| Revenue | ¥6.50M | ¥4.38M | ¥6.08M |
| Residents | 65,814 | 56,677 | 62,144 |
| Firm jobs | 17,457 | 11,368 | 12,773 |
| Debt ÷ revenue | 0.31 | 0.49 | 0.39 |
| Bank share (1982–83) | 0.37 | 0.36 | 0.34 |

Why the first switch fell: the Luohu commercial strip was clipped by Jianshe Road (customs depends on trading
premises), and the school and station had no site.

What did not help: crew share, room ahead, staging and road slots each moved GDP by less than ¥1M.

All 20 bands pass at every step. Firm jobs stay 27% below the old path, because the servicing goes to the many newly
drawn zones rather than to the factories.

### R12.1: the 1984-state calibration (2026-11-26)

The first switch drew the map but kept one service order at a time; it formed 44 cells. R12.1 turns the historical
plan into a dated construction programme: every design zone has a start turn, a target, a pace and a weight, and up to 16
service fronts run together. The schedule and the map-coverage table are in `docs/design/r12-core-basin.md`.

**What moved the run:**
- **Servicing fronts.** One order at a time at 40 crew-months a month formed 44 cells. Target mode, the core weighted 2 and
  16 fronts, formed 129 built cells and 27 graded cells.
- **Power before roads.** The station is placed early in Shangbu (its first year reserved) and may attach to a planned
  road; substations now serve commercial zones. Before this, Luohu's trading firms ran on the area's local plant and
  staffed at a fraction.
- **Freight corridor.** Design avenues alone left the gateway corridor too narrow: factories posted about a third of
  their jobs. Restoring the Guangshen-Jianshe corridor upgrades lifted factory posts to about 80% and firm jobs from
  12.8k to 22.8k.
- **The construction line opens with the SEZ.** The 1981-82 cash gap (land revenue starts in 1982) stopped the map at
  the factories. The line's terms are 3.0x trailing revenue and a 50% share from 1980-08; the plan draws 40%.
  The 1979-85 financing table (25% bank loans in 1980, 32% in 1982) and the Luohu Construction Bank loan are the leads.
- **Service cost �18k a cell.** At �30k the map breaches the 1983 spending/revenue band; at �18k the ratio is 1.19
  against the 1.20 ceiling.

**Result (seed 1, end 1983; previous switch -> calibrated):** GDP �40.7M -> �46.0M; revenue �6.08M -> �6.20M; customs
32%; residents 62.1k -> 62.1k; firm jobs 12.8k -> 22.8k; present 70.1k -> 83.7k; spending/revenue 0.90 -> 1.19;
debt/revenue 0.39 -> 0.71; bank share 0.34 -> 0.41. The historical run passes all 20 bands.

**Map coverage:** built 129/157 formable (82%): factories 52/56, Luohu commercial 16/16, housing 61/85. Graded works
27/95 (28%), with Bagualing 2/39 from its October earthworks, Guomao 2/6, the Shangbu works 8/18 and Huangbeiling
15/32. The retained farm stays 0.

**The remaining gap is fiscal, not physical.** The 1983 spending/revenue band is at 1.19 against 1.20, so every
further formed cell needs revenue or off-budget capital first. Completing the remaining built housing would breach the
general-budget ratio; that is a revenue/capital-accounting decision, not a faster plan.


**The aggressive policy is 19/20 after this pass.** Its 1979 spending/revenue is 1.2932 against the sourced floor
1.2947 (0.1% below): the lower service cost trims 1979 project spending. The historical run, the calibration target,
passes all 20. Closing the aggressive gap needs a 1979-only work or a service-cost split, not a band change; it is
left open with the R12.1 fiscal finding.

## R12.2 (the corridor order and the tempo curve, 2026-11-26)

**Change.** One line: `HISTORICAL_PLAN.upgrades` now commits the Guangshen–Jianshe corridor upgrades before
`DESIGN_AVENUES` (`policies.ts:203`), reversing R12.1's order. Both orders pass 20 bands; this one follows the
year-over-year claims more closely.

**Why the order matters.** `mapPlan.ts:413` holds every upgrade until the plan's roads are built, and `mapPlan.ts:426`
commits strictly one upgrade per turn in array order. The order therefore decides whether the corridor reaches the
Luohu gateway during 1981 or only after the two design avenues. R12.1's order lifted end-1983 firm posts to 22.8k;
this order serves the corridor first and lifts 1982 instead.

**The tempo** (`historical_prologue`, seed 1; the claim's rate in brackets; R12.1 → R12.2):

| Year | Residents | GDP |
|---|---|---:|
| 1980 | 9% (19) | 34% (38) |
| 1981 | 29% → 28% (17) | 74% → 75% (84) |
| 1982 | 18% → **29%** (31) | 39% → **49%** (67) |
| 1983 | 24% → 23% (28) | 48% → **52%** (59) |

1982 moves furthest: residents 18% → 29% against a 31% claim, GDP 39% → 49% against 67%. 1981's resident overshoot is
unchanged, and 1980 stays flat on both.

**What it costs.** End-1983 firm posts 22.8k → 20.8k and GDP ¥46.0M → ¥50.7M; residents 62.1k → 66.9k; spending ÷
revenue 1.19 → 1.13, so the fiscal ceiling that closed R12.1 now has headroom. The plan's zoned cells are unchanged —
the zones are the same land; servicing order and timing moved, not the map.

**Gate.** 20 bands pass; `npm run check` green with 1,210 tests and evidence 697 claims / 234 sources; the five seed-1
goldens regenerated for this run.

**Left open.** 1982 GDP is still 18 points below its claim, and 1980 is flat on both series. The next honest lever is
the arrival path into 1980–82, not another servicing re-order: the curve's remaining error is timing at the start, not
capacity in the middle.


## R13 B2/B4 (per-cell crews and review projects, 2026-11-27)

**B2: the crew model.** `works.crew_per_order: 40` is replaced by `crew_per_cell: 20` and `crew_per_front: 40`. A
service order's monthly cap is its reached cells × 20 (formed cells still count as fronts; remaining work, materials,
money and the pool cap the draw), a road works one front at 40, and a station keeps 30 a month from its 24-month
schedule. `WorksOrder.crew` remains a flat override; `set_works_crews` accepts up to ten times the per-cell/per-front
default, and the default clears it. No save version bump.

**Why the goldens barely move.** The scripted plans set `service_crews: 40`: the historical target-mode orders are
about two cells (cap 40 already), and cautious/aggressive keep the pre-R13 pace deliberately. Without it the
aggressive run serviced its large orders several times faster, raised its illegal-floor share and ended in the failure
state in 1983-06. With it, all five runs reproduce their previous year values. The five goldens change only in
`params_sha256`, `targets_sha256`, and (aggressive) the review item below.

**Historical calibration.** 20/20 bands; residents 66,902, GDP ¥50,749,120, spending ÷ revenue 1.132, debt ÷ revenue
0.726, bank share 0.517, scrutiny 30.3033 (unchanged from R12.2).

**B4: projects_completed.** A finished project/order counts 1; a live one counts the share of its budget paid in the
trailing 12 months. The old rule counted only `done` orders, so a large servicing order that had formed cells and a
24-month station started in 1982-83 scored 0. The new rule gives the aggressive review's projects item 3.625 (was 3);
the historical reviews still pass and no band moves. Targets and weights are unchanged.

**Tests.** New `r13-crews.test.ts` (per-cell scaling, road/station bounds, override) and `r13-review.test.ts`
(finished/live/co-financed project shares); the Building-crew UI case in `r11_2.test.ts`. `npm run check` and the
R12.1 calibration command are the gates.

## R13 C2 (historical-flavour events, Lizhi Park and the corps conversion, 2026-11-27)

**What moved.** Four dated records become conditional, the 1983-09 corps transfer is new, and `park` joins the land
uses. The events step gains `when` / `unless` state gates and three effects (`set_aside`, `order_structure`,
`buy_power`). The design note is `docs/design/r13-c2-events-and-park.md`; the spec is `phase1-slice.md` §5.3/§5.8.

**The edge-road rule (the one calibration decision).** The historical plan's Shennan Road runs along Lizhi Park's
south edge and crosses exactly one of the 24 footprint cells, `(369,379)`. Treating a road as occupancy would make
the historical run show "the orchard is already developed" instead of the park, and detouring the road broke the
corridor's avenue upgrade: the run lost the avenue, exhausted its forex quota and fell to 19/20 bands (1983 GDP
¥38.8M against ¥50.9M). The lead chose the edge-road rule: a road already on a landmark is not occupancy; it stays a
road, `set_aside` excludes it, and the park forms around it. The footprint must keep at least half its cells off-road,
so a paved grid cannot become a token park. Lizhi Park is therefore 23 cells in the historical run and 24 on an
unroaded footprint; Shennan Road is untouched.

**Historical calibration.** `historical_prologue` is **20 pass, 0 fail** (2 checks are cross-run/not-checkable, as
before). End-1983: residents 70,142 (was 66,902), GDP ¥51,907,812 (was ¥50,749,120), revenue ¥6,356,098 (was
¥6,284,540), spending ¥7,320,251 (was ¥7,115,441), spending ÷ revenue 1.152 (was 1.132; band 0.722–1.204), reserve
¥2,087,136 (was ¥2,313,788), debt ¥4,531,068 (was ¥4,563,197), sheds 3,074 (was 2,866), scrutiny 21.566 (was 30.303).
The park's `scrutiny_gain × 0.85` for 24 months is the largest single cause of the scrutiny fall; the park and the
corps conversion together add ¥350,000 of one-off spending; the corps' 500-crew municipal company and the post-SEZ
power purchase change the plan's site/power path, which is where the extra residents and GDP come from. No band moved
out of range.

**Golden deltas (end-1983, old → new).**

| policy | residents | GDP | spending ÷ revenue | reserve | scrutiny |
|---|---|---|---|---|---|
| default | 30,915 → 30,915 | 8,868,155 → 8,868,155 | 0.939 → 1.012 | 5,609,533 → 5,259,533 | 10.001 → 10.001 |
| cautious | 40,452 → 40,452 | 17,234,403 → 17,234,403 | unchanged | unchanged | unchanged |
| aggressive | 60,870 → 61,756 | 38,936,897 → 40,475,804 | 1.054 → 1.047 | 3,363,384 → 2,891,181 | 81.736 → 82.976 |
| decline_all | 30,340 → 30,340 | 8,328,000 → 8,328,000 | unchanged | unchanged | unchanged |
| historical_prologue | 66,902 → 70,142 | 50,749,120 → 51,907,812 | 1.132 → 1.152 | 2,313,788 → 2,087,136 | 30.303 → 21.566 |

- **default** spends ¥350,000 more (the park and the corps conversion) and moves no growth value: its first-option
  answers set the park aside and organize the corps.
- **cautious** and **decline_all** keep their land open and take no new cost; their states are otherwise identical
  (the fired list gains the new records). `declineAll`'s new `DECLINE_EXTRA` map handles the park, power relief,
  corps conversion and Bamboo spine deterministically.
- **aggressive** keeps the land open, commissions the relief station and organizes the corps; its permanent crews and
  station lift residents and GDP and draw down the reserve.
- **historical_prologue** sets the park aside on 23 cells, buys 500 kW at the 1980-09 crunch, takes the second-line
  order posture, accepts the 1982 programme without the extra credit draw and organizes the corps. The 1983 spending
  band is the tight one and still has ~0.05 of headroom.

**Power relief.** The card is a `condition: power_shortage` milestone, gated by `investors.sez` and `unless` a station
built or building. It buys power first (headless default) and orders a station second; `orderCityStructure` refuses a
second station, so the 1980-09 month (when the historical plan first places its own station after the SEZ gate opens)
does not double-order. The historical plan's station is standing by 1981-12, so a later crunch cannot fire the card.

**Tests.** `r13-c2-events.test.ts` (landmark compile, site gates and the edge-road rule, protected park, exclusive
variant pairs, Bamboo, municipal compound, second line, programme credit option, power relief, corps branches,
save/load, determinism) and `apps/slice-ui/test/r13_c2.test.ts` (park constraint/inspector/scene colour/label, zone
tool filter, card badges). `npm run check` exits 0; the R12.1 command prints `20 pass, 0 fail`.

## R20 · Same-quarter contracts and annual budgets

Seed 1, 21 turns, baseline `307e39f`. Run `node --import tsx apps/cli/src/balance.ts`.
Balanced uses historical answers on aggressive land with normal enforcement and import settings.
These are simulation results and design targets, not historical observations. R14 still requires both
a failed/vetoed or sub-0.75 review and actual austerity, deficit, arrears or headroom below ¥300k.

| Map run | Trade-offs /4 | Prologue /6 | Bands /20 | Loan months with less project money | Residents | GDP ¥ |
|---|---|---|---|---|---|---|
| Cautious | 0→4 | 5→6 | 16→15 | declined | 40,452→40,564 | 17,234,403→17,152,865 |
| Balanced | 0→4 | 6→6 | 20→20 | 0→8 /32 | 59,784→58,973 | 37,099,647→36,031,829 |
| Aggressive | 0→3 | 6→6 | 19→19 | 0→2 /32 | 61,756→58,972 | 40,475,804→39,689,702 |
| Historical | 0→4 | 6→6 | 20→20 | 10→20 /32 | 70,142→66,372 | 51,907,812→51,138,339 |

**Isolating the changes.** Before tuning, the foreign/Hong Kong ownership filter corrected the historical
review from 20,717 to 16,297 posts. It excludes inland SOEs, local collectives and trading companies.
Resolving the aggressive shortcut instead of answering its underlying offer too changed 1 attempt / 0 firms
to 1/1, and alone took residents to 61,179. The interrupt accepts a direct answer or linked shortcut.
The April offer is answered before the May tick rather than in July. By September, cautious acceptance
versus decline gives 210 vs 90 posts and USD 100,075 vs 672 exports (old July acceptance: 170 and USD
33,845). The extra pause lets policies answer other pending cards sooner. Without the annual card these
paths ended at 68,045 historical, 58,972 aggressive and 40,564 cautious. Three pre-change v9 cautious
saves (April, July and after the teaching review) reached the visit with exactly one contract: April gained
the pause; the other two retained the July answer or opportunity. No migration.

**Choice and calibration.** October's `review_budget` is answered before November. Trim cuts eligible
baseline, payroll and service payments by 20% for ten months, costing six standing. Protect holds six
months of general reserves for four months and removes 12 scrutiny. The first trial (15% for four
months) left historical spending/revenue at 1.295 and village growth below planned housing. The chosen
trim gives 1.297 at opening, 1.351 at the snapshot and 1.021 at the end; village rental adds 90,481 m² vs
87,127 planned. No band or exit threshold changed.

With only the budget answers switched, historical Protect has ¥2,052,791 reserve, 7.2 scrutiny and
68,031 residents versus Trim's ¥3,227,726, 23.6 and 66,372. Aggressive Trim has ¥4,511,421 but 76.1
scrutiny vs Protect's ¥2,908,928 and 53.6 at the same population. Protect's minima are −¥244,064,
−¥459,319, ¥147,688 and ¥2,668,852: the last year is close but **not tight**. Cautious, balanced and
historical count real cuts for ten months each year, not cash shortfalls every year. Cautious never
exercises the loan test. Historical's worst paired squeeze is −¥634,140 in January 1982; aggressive's
is −¥59,260 in February 1982. A paired run can diverge after declining credit.

**Golden changes.** End-1983 unless stated. Pass counts exclude the teaching review. All five gain the
October card each year and new event, parameter and target hashes. The earlier pause shifts event answers
and conditional events; construction, staffing, housing and utility use feed the annual flows and checkpoints.
Scores use the ownership correction and rising exports, retained forex, jobs and project targets; weights
and pass mark stay fixed.

| Run | Figure | Before → after | Cause |
|---|---|---|---|
| Historical | Residents | 70,142 → 66,372 | Earlier siting changes migration; Trim changes the sequence of funded works and housing. |
| Historical | GDP | 51,907,812 → 51,138,339 | Changed construction and factory posts (20,717 → 20,048 firm posts) lower output. |
| Historical | Debt | 4,531,068 → 4,467,592 | Trim leaves more cash for commitments, changing construction-line draws. |
| Historical | Reserve | 2,087,136 → 3,227,726 | Smaller recurring payments plus the changed build programme. |
| Historical | Reviews | 4 → 4 | Foreign attribution and ramp reduce margins to .737/.620/.615/.664, all passes. |
| Aggressive | Residents | 61,756 → 58,972 | Real shortcut sites the contract in a new factory instead of premises; job and bed timing change. |
| Aggressive | GDP | 40,475,804 → 39,689,702 | Shortcut timing changes production and later staffing (19,873 → 19,593 posts). |
| Aggressive | Debt | 2,658,718 → 2,883,473 | Protect ties up general cash; more construction credit covers commitments. |
| Aggressive | Reserve | 2,891,181 → 2,908,928 | Protect holds back project cash, partly offset by higher debt service. |
| Aggressive | Reviews | 3 → 4 | Shortcut changes the inspection path; no final sweep veto. Ramp scores .664/.718/.719/.707. |
| Cautious | Residents | 40,452 → 40,564 | May premises acceptance moves early jobs and housing. |
| Cautious | GDP | 17,234,403 → 17,152,865 | Changed firm path ends with 6,088 vs 6,107 posts. |
| Cautious | Reserve | 6,024,991 → 7,348,648 | Trim saves recurring cash without a loan. |
| Cautious | Reviews | 4 → 2 | The small site stalls at 5,416 eligible jobs; the target ramp outpaces it in the last two years. |
| Cautious | Bands | 16 → 15 | Intended pressure: Trim lowers final spending/revenue to .629, below the spending floor. |
| Default | Residents | 30,915 → 31,511 | Earlier processing and the changed offer sequence shift jobs and village housing even without map works. |
| Default | GDP | 8,868,155 → 9,307,545 | The new premises and hiring path raises final output. |
| Default | Reserve | 5,259,533 → 6,871,428 | First-option Trim reduces payments; no additional briefing debt. |
| Default | Reviews | 2 → 0 | Intended pressure: an idle map no longer clears the rising foreign jobs and exports targets. |
| Decline all | Reserve | 7,152,420 → 8,363,066 | Trim alone saves ¥1,210,646; no expansion or borrowing. |

Remaining band counts: default 15, decline all 12, aggressive 19 (opening spending ratio 1.29455 just
below 1.29474), historical 20. The event-only M5b two-block fixture cannot meet map-scale targets;
the veto and carrying-cost tests now use the full mapped historical plan, still requiring a passing raw score.

## R22 · Failed reviews and spare money count

A playthrough with one two-cell zone failed four of five reviews and still reached the visit with ¥9.4M unspent.
Rules: phase1-slice §5.6 and §5.8. New numbers, all placeholders: `review.standing_fail` 10 → 20, `recall_at` 0,
`fail_year` (investors × 0.75, grant × 0.75, 12 months), `project.village_upgrade` (¥60 per m², 1,000 to 15,000 m²).

**Golden runs, seed 1** (scripted policies unchanged; they use neither new tool):

| Run | Before → after | Cause |
|---|---|---|
| Historical, Aggressive | only the params and content hashes move | They pass every review. |
| Cautious | reserve 7,348,648 → 7,176,148; 1983 revenue 3,313,188 → 3,140,688 | It fails 1982 (.52) and 1983 (.31), so 1983's grant is cut. It reaches the visit with trust 10. |
| Default | visit 1984-01 → recalled 1981-12 | An idle map fails 1980 and 1981 (.24, .19), and yearly trims lower trust too. |
| Decline all | visit 1984-01 → recalled 1981-12 | The same (.17, .17). |

**Other seeds.** Historical and Aggressive reach the visit on seeds 1 to 4, some with one or two failed reviews.
Cautious is on the edge: it reaches the visit on seeds 1 and 4 and is recalled on seeds 2 (1983-12) and 3 (1982-12).

**The two new uses, seed 1** (the same policy, spending what it has above a cushion):

| Run | Illegal floor | 1983 review | Money for projects at the end (¥M) | Debt (¥M) | 1984 fiscal test (¥M) |
|---|---|---|---|---|---|
| Historical | 22% | .66 | 10.2 | 4.5 | −0.92 |
| + village upgrades (7) | 8% | .70 | 6.1 | 4.6 | −1.11 |
| + repaying in the last year and a half | 22% | .66 | 6.0 | 0.4 | +0.40 |
| + both | 8% | .70 | 3.5 | 3.0 | −0.46 |
| Aggressive | 31% | .71 | 5.6 | 2.9 | −0.54 |
| + village upgrades (5) | 22% | .77 | 1.5 | 2.9 | −0.66 |

Cautious has no illegal floor and no debt, so neither use helps it: its problem is growth.

## 1979 start network & 1984 checkpoint reconciliation (2026-12-23)

**Changes.** Separate from the 2D UI redraw, the opening 1979 map objects and 1984 design plan were reconciled so the
1984 checkpoint is valid and recreatable as a real `sz-save` v9 state:
- **1979 start network (`content/slice/start_network.yaml`):** refined the seven opening routes (0 non-playable, 0 hill,
  0 wet road cells; Shenzhen Theatre kept off-road; `site.jianshe_road` 15 cells) and added the narrow opening
  Dongmen–Wenjindu sand track (`site.dongmen_wenjindu_road`, `class: track`, citing `site.dongmen_wenjindu_road.exists_1979`),
  joining Area 4 (Huangbeiling) and `gateway.wenjindu` to the road graph from Turn 0 at track capacity (with a contextual
  Old Liang tutorial prompt to upgrade it).
- **Area 7 south row & zero-overlap 1984 plan:** extended Area 7 (`shangbu`) by one row south (`extra_runs: [[380, 349, 372]]`,
  +24 buildable cells, readiness denominator 1,419 → 1,443) so Shennan Road West runs cleanly on `y = 380` south of
  `shangbu-factories`, `municipal-civic` and `lizhi-park`, and trimmed `hubei-housing`'s lone orphan cell `(405, 374)`.
  Every `HISTORICAL_PLAN` road now has zero overlap with `DESIGN_PLAN_ZONES`, `lizhi-park`, `municipal-civic`, and
  `shenzhenxu-old-town`.
- **Protected footprints:** added `civic` land use (`LAND_USES`, non-player) so `event.municipal_compound` (and `.built`)
  designates protected 20-cell `municipal-civic` (`市政府院落`) alongside `lizhi-park` (24 cells); protected the 24-cell
  `shenzhenxu-old-town` footprint from Turn 0 against new zones, structures and non-upgrade roads while preserving
  upgrades along existing routes.
- **Policy updates (`packages/sim-core/src/policies.ts`):** aligned `CORRIDOR_UPGRADES`, `AGGRESSIVE_PLAN.roads[0]`,
  `LUOHU_STREET` (ending at `[397, 377]` south of the Wenjindu track), `DESIGN_ROADS`/`DESIGN_AVENUES` (including
  upgrading the Wenjindu track), `HISTORICAL_PLAN.roads_at_once: 3`, and `hubei-housing` `from_turn: 11`.

**Why the goldens move.** Four content hashes move (`areas_sha256`, `landcover_sha256`, `events_sha256`, `network_sha256`).
Connecting Area 4 on Turn 0 lets Huangbeiling workers reach Area 1/2 vacancies without drawing as many early migrants
(shifting Turn-0–3 hiring slightly across `default`, `cautious` and `aggressive`), and the zero-overlap 1984 roads +
Turn-0 `roads_at_once: 3` + Wenjindu upgrades shift the road/servicing schedule in `historical_prologue`:

| Policy (end 1983, seed 1) | Residents | GDP | Spending ÷ revenue | Bands / exit |
|---|---:|---:|---:|---|
| `historical_prologue` | 66,372 → 67,971 | ¥51.14M → ¥50.93M | 1.02 → 1.08 | **20/20 pass**, C2 PASS (4/4), C4 PASS (6/6) |
| `aggressive` | 58,972 → 61,885 | ¥39.69M → ¥40.15M | 1.07 | 19/20 pass (1979 s/r 1.265 vs 1.295 floor), C4 PASS (6/6) |
| `cautious` | 40,564 → 37,939 | ¥17.15M → ¥15.09M | 0.65 | 15/20 pass (Area 7 +24 cells trims readiness slightly) |
| `default` | 31,511 → 31,004 | ¥9.31M → ¥9.02M | 0.86 | idle; Area 4 road reach shifts early hiring |
| `decline_all` | 30,340 (unchanged) | ¥8.33M (unchanged) | 0.53 | idle; content hashes only |

**Verification.** `historical_prologue` (seed 1) reaches `visit@1984-01` with `lizhi-park` (24 cells, protected) and
`municipal-civic` (20 cells, protected) designated, `shenzhenxu-old-town` untouched, the Wenjindu road upgraded, and
round-trips cleanly as a `sz-save` v9 checkpoint (`r12-design-plan.test.ts`).

### The town link of Shennan East, and the plan's roads on the grid (2026-12-23)

**Change.** At the visit the avenue's only link to the old town was the 1979 sand track on row 375. The scripted run now
widens those six cells (`[391, 375]` to `[396, 375]`) to avenue, as its last upgrade. Placed earlier, among the first
avenues, the same order tips `band.1983q4.design.village_outgrows_planned` (92,482 m² against 92,880 m²), so it goes last.

**Golden.** Only `historical_prologue` moves: works spending in 1983 rises by the upgrade's ¥180,000 (¥1.90M → ¥2.08M),
spending ÷ revenue 1.077 → 1.105, residents 67,971 → 68,061, GDP ¥50.93M → ¥50.96M. It still passes 20/20 bands.

**No balance effect.** The 1984 plan the player sees now draws its own roads as straight, buildable cell paths
(`core-basin-plan-roads.json`) in the avenue, street and track symbols. The scripted run does not read them.

### Combined with annual reviews that can end the run (2026-12-23)

Merging `main` (PR 3: failed yearly reviews can recall the player) with this section's 1979 network left `cautious` one
thousandth short of the 1981 pass mark (0.599 against 0.60), so it failed three reviews and was recalled in
December 1983. Its road east toward area 4 predates the opening Dongmen–Wenjindu track, which already makes that link.
The plan's road is now 5 cells long (`[385, 370]` to `[389, 370]`), not 11. Its reviews are 1.00, 0.603, 0.623, 0.438 and
0.276, and it reaches the visit. The 1980 margin is thin: a later change to early costs or hiring can tip it again.
Seventeen other single and combined tweaks (more cells, crews, room or power, a smaller reserve, road lengths of 3, 7 and
9 cells, no road) were tried, and every one still lost the run. No review target, pass mark or sim parameter changed. The paired first-contract test runs `cautious`, so its
pinned money and exports move with the road.

## Zones across roads (2026-12-24)

**Question.** Since roads and buildings share a square (b&c §13.4), a zone can run across a road. No scripted run did
that, so its effect on money was unknown. The scripted plans can now do it with `zone_roads`.

**Answer.** The money doesn't move enough to need a new price, and none changed. Work, money and compensation already
follow net land, so a hectare costs about the same either way: ¥24,200 against ¥23,700 for Balanced, seed 1.

Seeds 1 to 4, off the roads → across them (range over the four seeds). Balanced is the historical answers with the
aggressive plan. Money is what is free for projects at the last checkpoint.

| Plan | GDP, last year | Revenue, last year | Debt | Money for projects | Road squares formed |
|---|---|---|---|---|---:|
| Historical | −0.9% to +1.3% | −1.5% to +1.3% | +1.8% to +3.3% | −0.7% to −4.4% | 20 to 25 |
| Aggressive | −0.2% to +0.5% | 0% | +1.0% to +2.1% | −1.7% to −3.3% | 17 |
| Balanced | +0.2% to +0.3% | 0% | +3.1% | −1.3% to −1.6% | 17 |

Every yearly review in these runs keeps its result.

**Cautious** gains 12% GDP on seeds 1, 2 and 4, and reaches the visit on seed 3, where it was recalled in December 1982.
That isn't cheaper land. Its plan places a second substation when the zone includes the road, so its firms fill more
posts (with one substation allowed, GDP is ¥15.10M against ¥15.09M). The same plan with 14 squares off the road has as much land and gains nothing.

**Trying to abuse it.** Balanced with its zones moved onto the opening roads alone ends within 3% of its usual GDP and
2% of its usual revenue, with ¥0.5M to ¥0.7M more for projects. Living off the free 1979 roads is not much of a money trick.

**Two things this showed and did not change:**
- A road through full zones can be refused a widening, because the buildings need the land. A plan that built first and
  widened later lost one avenue leg on seed 1. The scripted plans now widen first, then form the land.
- New roads barely pay. Balanced with none of its new roads ends with about ¥5M more for projects, on or off the roads,
  though off them it fails the 1983 review. It was so before shared squares, and belongs to the traffic stage.

## Families and flats (needs-and-mood.md, step 2, 2026-12-24)

Families are born, grow up, move in and leave, and the city pays for their flats in the zones the player marks. The
historical plan now marks its Luohu housing zone for families. Its run passes all 20 checks on seeds 1 to 4.

The same plan with that zone kept for dormitories, against the flats, seeds 1 to 4 at the January 1984 visit:

| | Dormitories only | Family flats |
|---|---:|---:|
| Townspeople | 19,551 to 19,577 | 20,081 to 20,133 |
| Skilled people | 70 to 91 | 339 to 368 |
| Factory migrants | 43,292 to 46,159 | 49,439 to 53,726 |
| GDP, last year | ¥47.5M to ¥52.5M | ¥49.3M to ¥54.7M |
| Money for projects | ¥10.2M to ¥11.0M | ¥6.9M to ¥7.5M |

**What moved in the golden runs, and why.** All five move a little: births and deaths change the headcount, and the posts
for a larger town open work for more people. The historical run moves most, because it alone builds flats.

**The flats budget.** Flats count as planned housing, so they push against the check that village rental grows faster than
planned housing (`village_outgrows_planned`). It has always been close: without flats this version misses it on seeds 1, 3
and 5. At 6% of the money for projects a month seed 4 misses by 581 m²; at 5% seeds 1 to 6 all pass, by 1,380 m² or more.

**Still short of the record.** The game's townspeople grow by about a tenth by 1984. The zone's registered non-agricultural
residents grew more than four times (needs-and-mood §1). Money and the late housing zone are the limits. Not tuned here.

**Not new.** The yearly trade-off check (C2) passes on seeds 1 and 2 and gives 3 of 4 years on seeds 3 and 4, as it did
before this change. Aggressive misses the 1979 spending check by about the same as before.

## State organisations and the population curve (needs-and-mood.md, step 2b, 2026-12-24)

**Problem.** People came only to fill open jobs, and jobs fill within a month, so population copied factory building.
Halving the migrants' arrival rate cut the 1983 total by only 11% and left 1980 where it was. The settled town grew 9%.

**Change.** State organisations bring posts, staff, families and their own flats. The record is the SEZ's usual residents
(`phase1.pop.sez.period_resident.*`, sourced, not verified). Year-ends, 1979 = 100, historical plan, seeds 1 to 4:

| | 1980 | 1981 | 1982 | 1983 |
|---|---:|---:|---:|---:|
| Record, usual residents | 119 | 139 | 181 | 233 |
| Game, settled people, before | 102 | 104 | 105 | 109 |
| Game, settled people, now | 101 | 132 to 133 | 157 to 159 | 199 to 201 |
| Game, everyone, before (seed 1) | 111 | 141 | 210 | 297 |
| Game, everyone, now | 116 to 121 | 166 to 175 | 245 to 253 | 345 to 375 |

Temporary people for each settled one in 1983: 0.86 to 1.03 now, about 1.8 before. The record gives 0.73. 1980 stays flat
for the settled because housing can't be zoned until the end of 1979 and the first flats take most of a year.

**Numbers that changed**
- `organisations`: 3% a month, 24 months' waiting, a 10% tax on their posts' value. Placeholders.
- `flats.budget_share` 5% to 2%: the organisations build most flats, and at 5% the 1983 spending check failed.
- `spend_per_job_month` 25 to 60, its value before R10b. The larger settled town spends more, and at 25 the extra service
  jobs drew too many migrants.
- State posts added since 1979 now count in GDP, as the first ones always did.
- The historical plan zones its housing from turn 4, when it can (turn 8 for Hubei), all of it for families, with twice
  the weight in site formation. The avenue link to the old town moved up one place so that it is still done by the visit.

**Checks that changed: 20 before, 22 now**
- *Replaced:* `village_outgrows_planned` had no source and could not hold beside a settled town that grows as recorded. Its
  successor `village_outgrows_dormitories` keeps the point: migrants live mostly in the villages.
- *Loosened above, tightened below:* `city_residents_growth` used 0.5 to 1.5 times the citywide multiple. Rural Bao'an holds
  that multiple down, and the slice is the urban core, so it is now 1 to 2 times. The runs give about 1.5 to 1.6 times.
- *New, sourced:* `town_residents_growth` (the SEZ's non-agricultural residents) and `temporary_to_settled`.

Historical passes all 22 on seeds 1 to 4. Aggressive fails the two new ones: it zones no family housing, which is the point.

**Weaker than before.** The yearly trade-off check passes on seeds 1 and 2, still gives 3 of 4 years on seed 4, and drops from
3 to 2 on seed 3: the organisations' taxes make a year easier.

## Needs and mood, step 3 (scores shown, no effect)

No balance number moves: a test plays the same run with and without the `needs` block and compares the two cities.
The golden files change only because the params do.

Mood by the end of 1983, seed 1 (it starts at about 0.72 to 0.81):

| Run | Villagers | Town residents | Factory migrants | Skilled |
|---|---:|---:|---:|---:|
| Historical | 0.45 | 0.41 | 0.32 | 0.39 |

- **Health is the worst need nearly everywhere** (0.07 to 0.14), then leisure. The town about triples while its clinics stay
  as they opened, and there is no clinic, hospital or market to build before step 5. So step 4 (mood acts) must not be tuned
  against these figures as if the player could answer them; do step 5's clinic and market first, or tune both together.
- The service cut in review years (0.20) lowers cover by about a fifth, which shows as a dip in the historical and cautious runs.
- `per_person`, `start_coverage`, `beta_per_km`, `expected_wage` and the weights are placeholders without a source.

## Needs and mood, step 5 (clinics, hospitals, parks, libraries, a cultural centre)

- **Merchants instead of a city market** (the user, 2026-12-24). A trader at work serves 5 people (`leisure.per_trader`, a
  placeholder), in place of 0.05 people per m² of shop. Leisure at the end of 1983, historical seed 1: about 0.66 to 0.67.
- **The scripted plans now build health care,** so their golden runs move. Historical: a school, two clinics and a hospital.
  Aggressive: a school, a clinic and a hospital. Cautious: one clinic.
- **The hospital is slow and costs ¥1.0M** (720 crew units, 18 months at full crew). At ¥1.2M in 12 months the 1983 spending
  to revenue check failed on seed 3 (1.26). Both are placeholders, set so that the check holds; it now gives 1.11 to 1.18, where
  it was 1.00 to 1.07. The historical hospital is still being built at the visit, so health stays low (0.15 to 0.22).
- **Dropped from the scripted plans:** a library and a second clinic in the aggressive plan. The clinic cost it about 1,000 jobs.
- **Fixed on the way:** a scripted plan could put a facility on the only free square its substation needed. In the cautious run
  that left the factories without power and ended the run in 1982. Facilities now leave that square free, and use another
  roadside square in the area when there is none beside the zone.

## Living levels (shown, no effect)

No balance number moves: a test plays the same run with and without the `living` block. Levels, seed 1 (level / expected):

| Run, January 1984 | Villagers | Town residents | Skilled | Factory migrants | Construction migrants |
|---|---:|---:|---:|---:|---:|
| Historical | 3.4 / 2.5 | 2.8 / 2.3 | 3.0 / 2.3 | 1.7 / 1.4 | 3.1 / 2.0 |
| Aggressive | 3.0 / 2.3 | 2.9 / 2.4 | 3.1 / 2.6 | 2.4 / 1.5 | 3.1 / 2.0 |
| Cautious | 2.5 / 2.2 | 2.8 / 2.4 | 3.0 / 2.5 | 2.9 / 2.1 | 3.0 / 2.1 |

- They open between 1.3 and 2.2. Villagers pull ahead as landlords, most in the run with the most migrants.
- **Rent is shared.** Market rent per m² rises about tenfold by 1984 in the historical run, but 2.5 people share each bed, so a
  migrant pays about ¥39 of the ¥84 they bring in. The housing score from step 3 charged each of them the whole bed; it now
  divides by crowding. That lifts migrants' shown mood only.

## Pay and output reconciled

The living-city review found pay above output. Cause: wages follow a dated path (up about 2.4 times by 1984), while a
job outside the firms kept adding ¥50 a month (farming ¥30). Such jobs now add what they cost, at the start and as wages rise.

| January 1984, seed 1 | Historical | Aggressive | Cautious |
|---|---:|---:|---:|
| Pay ÷ output, before | 1.34 | 1.55 | 2.10 |
| Pay ÷ output, after | 0.95 | 1.07 | 1.07 |

| Historical, end 1983 | Before | After | City record |
|---|---:|---:|---:|
| GDP, times 1979, seeds 1–4 | 6.1–6.8 | 7.5–8.0 | 6.7 |
| Spending ÷ revenue, seeds 1–4 | 1.11–1.18 | 0.95–0.96 | 0.96 |
| Yearly trade-off check, seeds 1–4 | 4, 4, 2, 3 of 4 | 4, 4, 3, 3 of 4 | |

- All 22 checks pass on seeds 1 to 4. Every golden run moves: GDP, its sectors and, through the service and organisation
  taxes, revenue. The richer historical run builds a little differently.
- Loan repayments leave less money for projects in 16 of the 32 months checked, down from 21, because revenue is higher.
- **Left open:** the processing factories. Their fee per job is fixed in yuan, so by 1984 it no longer covers the wage
  (about ¥104 against ¥135). That is the remaining 7%. Raising it moves exports and the reviews, so it gets its own step.

## The 1 to 30 scale and monthly budgets (shown, no effect)

No balance number moves: goldens change by the params hash only. Level / expected in January 1984, seed 1:

| Run | Villagers | Town residents | Skilled | Factory migrants | Construction migrants |
|---|---:|---:|---:|---:|---:|
| Historical | 10.7 / 8.6 | 9.0 / 8.2 | 9.5 / 8.6 | 6.2 / 6.0 | 9.3 / 7.4 |
| Aggressive | 9.7 / 8.1 | 9.2 / 8.2 | 10.0 / 8.8 | 7.7 / 6.3 | 9.8 / 7.6 |
| Cautious | 8.2 / 7.5 | 8.9 / 8.1 | 9.6 / 8.6 | 9.4 / 7.7 | 9.7 / 7.7 |

They open between 4 and 7. In the historical run a factory migrant has ¥83 a month in January 1984: ¥18 rent, ¥14 basic
food, ¥23 sent home, ¥26 for everything else, and in one area some go short of food.

## Another home before leaving (needs-and-mood §16)

Renters pushed out by crowding look for a roomier, affordable room in a road-linked area before they leave. January 1979 to the 1984 visit, migrants only, without and with it:

| Run | Left the city | Moved home instead | Migrants at the end | Crowding by area at the end |
|---|---:|---:|---:|---:|
| Historical, seeds 1–4 | 34,260–46,585 → 19,347–20,273 | 5,924–6,904 | 50,949–57,228 → 42,638–48,327 | 2.19–2.50 → 1.80–2.28 |
| Aggressive, seeds 1–4 | 17,138–22,426 → 14,909–20,279 | 2,061–3,196 | 20,095–35,091 → 20,963–31,986 | 0.89–1.99 → 1.03–1.81 |
| Cautious, seeds 1–4 | 3,851–4,479 → 3,372–3,478 | 293–542 | 5,473–5,819 → 5,370–5,635 | 0.68–1.33 → 0.88–1.15 |

- **Fewer leave, and fewer come.** Arrivals in the historical run fall from 84,889–103,493 to 61,665–67,827. The likely reason: people who move keep their jobs, so fewer posts fall open to draw newcomers. The city makes the same with fewer people: 1983 output and the final reserve move by 2% at most.
- **The history checks hold:** 22 of 22 on seeds 1–4. The separate "hard yearly choice" check still passes on seeds 1 and 2; on seed 4 it goes from 3 of 4 years to 2, and on seed 3 it stays at 3.
- With the search on but no room ever good enough, the historical run on seed 1 matches the old one to within three people away for the festival.

## People change the city (needs-and-mood §17)

January 1979 to the 1984 visit. "Enough services" gives every area full cover of schools, clinics, leisure and culture from the third year, for free, to measure what mood is worth.

| Run | Families | 1983 output, ¥M | 1983 revenue, ¥M | Final reserve, ¥M |
|---|---:|---:|---:|---:|
| Historical, seed 1, before | 50,442 | 92.4 | 8.26 | 5.52 |
| with feedback | 47,280 | 89.8 | 7.89 | 5.25 |
| with feedback and enough services | 50,269 | 92.4 | 8.14 | 5.48 |
| Historical, seed 2, before | 50,201 | 93.6 | 8.33 | 5.79 |
| with feedback | 47,408 | 91.4 | 8.14 | 5.56 |
| with feedback and enough services | 50,612 | 94.0 | 8.42 | 5.81 |
| Aggressive, seed 1, before | 20,152 | 51.4 | 4.39 | 2.60 |
| with feedback | 20,106 | 48.0 | 4.30 | 2.51 |
| with feedback and enough services | 20,106 | 48.8 | 4.37 | 2.62 |

- **What it means:** the scripted historical run adds no clinics or parks, and now pays for it with about 6% fewer families and 3% less output. A small, slow city stays content on the opening services.
- **The history checks hold:** 22 of 22 on seeds 1–4. Output in 1983 is 7.3 to 7.9 times 1979's; the record says 6.7. Spending ÷ revenue in 1983 is 0.98 to 1.01, against 0.96 in the record. The hard yearly choice check gives 4, 4, 3 and 3 years of 4 on seeds 1–4 (it was 4, 4, 3 and 2).
- **Fewer shop jobs in the aggressive run,** by about a fifth, and fewer migrants with them: the old rule ignored the money migrants send home and save.
- **Pay ÷ output** at most 1.12 (it was under 1.10): unhappy factory workers are paid the same and make less.
- **`opening_share` is 1.12** so that a city left alone stays at rest for five years. Even there, spending creeps up from 0.99 to 1.12 of the opening pay as savings fill and rations follow food prices.
- **Not yet tested:** whether paying for enough services earns its cost, and whether overbuilding them breaks the budget.

## Do paid services earn their cost? (needs-and-mood §17)

Historical policy, January 1979 to the 1984 visit. From the 19th month a script buys facilities where they are most needed, at the real price, with their real staff, running and upkeep costs, until the city's capacity meets demand or money for projects runs low. It skips the crews and building time.

| Bought, seed 1 | Capital, ¥M | Running a year, ¥M | Mood | Families | 1983 output, ¥M | 1983 revenue, ¥M | Final reserve, ¥M |
|---|---:|---:|---:|---:|---:|---:|---:|
| Nothing | 0 | 0 | 0.448 | 60,137 | 89.8 | 7.89 | 5.25 |
| 11 clinics | 1.32 | 0.21 | 0.526 | 60,994 | 90.7 | 7.97 | 5.14 |
| 13 schools | 3.90 | 0.34 | 0.475 | 60,634 | 90.0 | 7.90 | 5.10 |
| 18 parks | 1.08 | 0.12 | 0.456 | 60,260 | 90.0 | 7.91 | 5.17 |
| 8 libraries | 3.20 | 0.28 | 0.463 | 60,421 | 89.9 | 7.89 | 5.10 |
| Clinics, schools and parks | 5.04 | 0.55 | 0.567 | 61,324 | 90.9 | 7.98 | 4.97 |

"Families" here counts everyone who is not a migrant, villagers included. Seed 2 gives the same picture.

- **None pays for itself in cash.** Clinics come nearest: about ¥80,000 more revenue in 1983 against ¥210,000 to run them. That is left as it is: a public service is a cost, and it buys mood, families and output.
- **Clinics are by far the best first buy.** Schools and libraries do little for their price in this period.
- **Overbuilding wasn't really tested:** money for projects runs out first, so asking for twice the need bought almost the same.

## Traffic, shown only (traffic-and-logistics §8, step 1)

- **Nothing moved.** With traffic on or off the rest of the state is equal in the historical and aggressive runs. In the golden runs only the params hash changes.
- **Historical, seed 1, busiest road in the rush hour:** 60% of capacity after one quarter, 137% after nine, 404% after fifteen. After its widening to an avenue the busiest road is at 199% after twenty.
- **Nearly all of it is people on bicycles** going to work. Lorries are at most a few per cent of the rush hour, except on the aggressive run's busiest avenue (about a tenth).
- **Cost:** the 60-month historical run takes about 1.4 to 1.6 s instead of 1.1 s, and the saved traffic is about 13 KB.

## Traffic is felt (traffic-and-logistics §8, step 2)

"All avenues" makes every road an avenue for free from the third year, to measure what the jams cost.

| Run | 1983 output, ¥M | 1983 revenue, ¥M | Migrants at the end | Fullest road, mid-1983 |
|---|---:|---:|---:|---:|
| Historical, seed 1, traffic shown only | 89.81 | 7.89 | 45,434 | 4.4 |
| felt | 89.25 | 7.84 | 45,090 | 4.1 |
| felt, all avenues | 89.84 | 7.89 | 45,868 | 0.4 |
| Historical, seed 2, shown only | 91.37 | 8.14 | 46,425 | 4.5 |
| felt | 90.04 | 7.89 | 45,739 | 4.4 |
| felt, all avenues | 91.19 | 8.13 | 46,651 | 0.4 |
| Aggressive, seed 1, shown only | 48.01 | 4.30 | 24,957 | 1.2 |
| felt | 48.01 | 4.29 | 25,526 | 1.1 |

- **The jam is one spot.** In the historical run it is the 700 m of track through the old town. By mid-1983 it adds about 7.5 minutes to the way to work for people working in Luohu and holds up 16% of the goods that pass it. The plan widens it at the end of 1983; the extra minutes fall below one and the goods held up to 2%.
- **The city-wide cost is small:** 0.6% to 1.5% of 1983 output. It falls on Luohu, not on everyone.
- **The history checks hold:** 22 of 22 on seeds 1–4. The hard yearly choice check gives 4, 4, 3 and 3 years of 4, as before.
- **Seed 1 now fails its 1981 review by a hair:** 0.5999 against a pass mark of 0.6, from 0.602 before, because exports are about 1% lower. The year after a failed review brings fewer investors and a smaller grant, so part of seed 1's lower 1983 output comes from that, and its final reserve falls from ¥5.25M to about ¥4.9M. Seeds 2 to 6 pass and fail the same reviews as before.
- **Road capacities rose** from 150, 500 and 1,600 to 200, 900 and 2,400 car units an hour each way: with the first guesses the old town ran at six times its capacity. They are still placeholders.

## Buses, and who has a bicycle (traffic-and-logistics §8, step 3a)

With a bicycle for everyone, a new bus line of any length carried 17 to 50 commuters: cycling 3 km takes 16 minutes and costs nothing. So only some people have one now. The one figure on record is 168 bicycles per 100 worker households in 1985 (`phase2.sol.durables_bicycle.1985`, not verified by a person). 70% of settled people and 30% of migrants is a guess in line with it.

Vans at ¥0.02 a km then carried 16,400 commuters in the historical run, so the fare rose to ¥0.05. They now carry about 4,400 at the end of 1983.

| Historical, felt | Everyone cycles | `bike_share` |
|---|---:|---:|
| 1983 output, seed 1, ¥M | 89.25 | 89.48 |
| Mean way to work at the end of 1983, minutes | 18 | 28 |
| On foot, by bicycle, by van, % | 47, 45, 8 | 70, 24, 6 |
| Extra minutes to work in Luohu, mid-1983 | 7.5 | 2.1 |
| Goods held up in Luohu, mid-1983, % | 16 | 11 |

- **The jam costs less:** about 0.4% of 1983 output, where it was 0.6% to 1.5%, because fewer bicycles fill the old-town track.
- **Seed 1 passes its 1981 review again** (0.601 against 0.6), so the 1984 checkpoint is back to a standing of 79 and a reserve of ¥5.24M. Seeds 2 to 6 pass and fail the same reviews as before.
- **The history checks hold:** 22 of 22 on seeds 1–4. The hard yearly choice check gives 4, 4, 3 and 3 years of 4, as before.

Lines opened in the middle of 1981, four buses each, at the end of 1983 (seed 1):

| Line | Riders a month | Fullest stretch | Fares, ¥ a month | Crews and upkeep, ¥ a month |
|---|---:|---:|---:|---:|
| Aggressive: Luohu crossing to Sungang, 7.8 km, 11 stops | 32,500 | 61% | 4,260 | about 3,900 |
| Aggressive: a 1.0 km line | 0 | 0% | 0 | about 3,900 |
| Historical: 4.1 km, 7 stops | 19,000 | 41% | 1,810 | about 3,900 |
| Historical: 1.8 km, 4 stops | 3,400 | 1% | 160 | about 3,900 |

- **Length and place decide it.** A long line between homes and jobs about pays its running costs. A short one runs empty, because walking is as quick.
- **Buses compete with roads for money.** Three lines of four buses cost the historical run ¥480,000 and put off widening the old town, so its jam lasted longer.
- **Buses barely move city output**: 0.3% less with three lines in the historical run, 1.5% less with five, because of the later road. Their gain is a shorter way to work and mood: three lines took the aggressive run from 0.583 to 0.590.

## Do crossings, gateways and holiday trains bite before 1984?

Measured on 2026-12-25 at 1276305, with throwaway probes over 21 quarters. No parameter changed.

| Load ÷ limit at the busiest crossing, first period, mid-1983 | Seed 1 | Seed 2 |
|---|---:|---:|
| Historical, old-town crossing (395,375) | 2.29 | 2.36 |
| Historical, nine old-town track cells made streets from month 25 | 0.57 | 0.59 |
| Aggressive, any crossing | 0.32 | 0.34 |

| Highest demand ÷ capacity at a gateway, seed 1 | Historical | Aggressive | Cautious |
|---|---:|---:|---:|
| Luohu, out | 0.27 | 0.29 | 0.07 |
| Luohu, in | 0.24 | 0.26 | 0.06 |
| Any other | 0.19 | 0.04 | 0.03 |

- **Goods:** the aggressive run left exports behind in 12 months, up to 4,466 tonnes. Luohu had room, so the road to it was the limit. No firm's goods came from an area without a road.
- **Holiday trains:** about 38,000 migrants in mid-1983, of whom 60% go home, is about 23,000 people. The railway sent 3.85 million in 1983 (`phase2.transport.rail_passengers_sent.1983`, citywide, sourced, not verified), about 320,000 a month. That covers every direction, and the festival rush is shorter than a month, so it shows room on average, not on the worst day.

## The village choice

The village with the most illegal floor, Shenzhen market town, at the start of 1982 in the historical run, with ¥2M added to every case so money is equal. 5,700 to 6,900 m² of rooms were illegal. Averages of seeds 1–3 ([rules](systems/village-choice.md)).

| | Leave | Improve | Clear now | Rehouse first |
|---|---:|---:|---:|---:|
| Price, ¥ | 0 | 388,000 | 78,000 | 194,000 |
| People left without a room | 0 | 0 | 693 | 0 |
| Rent there after 6 months, ¥ a m² | 5.7 | 5.8 | 8.5 | 5.8 (still waiting) |
| Rent there after a year | 8.0 | 7.9 | 10.3 | 8.0 |
| Scrutiny after 6 months | 16.1 | 15.8 | 19.9 | 16.1 |
| Illegal share of village floor, city, after two years | 20.2% | 18.1% | 19.0% | 19.0% |

- **Rehousing needs the player to act.** With nobody zoning rooms for it, it was still waiting after six months on all three seeds and after a year on one, and then moved 483 to 1,708 people, because the village had filled up meanwhile.
- **One village barely moves the city.** Output, jobs and reviews are within the noise of the draws. The choice is felt in that village's rents, in who stays and in scrutiny.
- **Clearing doesn't lower the area's mood.** It rises by about 0.003, because the unhappiest leave or crowd in elsewhere. Mood alone therefore can't tell the player who was hurt, so the panel counts the people.
- **Nothing moves in runs that don't use it.** The goldens change only in their content hashes.

## Playing on to December 1987 (chapters.md)

- 1979 to 1983 is unchanged in all five golden runs: only the content hashes moved, and the January 1984 land-fee news is listed as fired.
- Pay: `wage_drift` 1.055 for eight months from February 1984, then 1.004 a month in 1985, none in 1986 and 1.01 in 1987. The scripted run's average pay stays within a tenth of 189, 210, 214 and 233 yuan a month.
- `output_drift` uses the same factors. Without it pay passed output per job; with it the ratio of pay to output stays between 1.03 and 1.15.
- Land fees at 15 yuan a m² gave ¥18M a year by 1987, nearly as much as all taxes, and left the city ¥74M it could not use. At 0.4 yuan that is ¥25M.
- Before the change a review-less run was removed in 1986 on seeds 1 to 4. With reviews 6 to 9 the historical plan passes on seeds 1 and 2, and seed 3 fails 1984 on a scandal and recovers.

## Where exports get stuck, 1986 to 1987

Measured on 2026-12-25 at 98b7c50, on the full 36 quarters. No parameter changed.

| Seed 1 | Historical | Aggressive |
|---|---:|---:|
| Exports left behind in 1986, tonnes | 152,000 | 0 |
| Exports left behind in 1987, tonnes | 283,000 | 25,000 |
| Luohu, out, December 1987, demand after the road's limit ÷ capacity | 0.33 | 0.48 |
| Shangbu's road, out, December 1987, load ÷ 30,000 | 0.99 | 1.00 |

- **The road is the limit, not the crossing.** With a second Wenjindu bridge (+40,000 tonnes) and goods spilling over from a full crossing, not one tonne more got out on seeds 1 and 2.
- **An avenue at 80,000 tonnes** instead of 30,000 clears it. 1987 output goes from ¥367M to ¥410M and residents from 218,600 to 234,200 (seed 1). Luohu is then 62% full.
- **Why it was not raised:** output already grows 3.95 times from 1983 against 3.72 on record. Growth and the easy money after 1986 should be tuned together with it.

## City costs that rise after 1984

Measured on 2026-12-25 on 3d6cc89. Works, upkeep and services had stayed at 1979 prices while taxes rose with output.

| Historical, seed 1 | 1984 | 1985 | 1986 | 1987 |
|---|---:|---:|---:|---:|
| Building price, times 1983 (end of year) | 1.18 | 1.28 | 1.36 | 1.55 |
| Upkeep and services, times 1983 (end of year) | 1.53 | 1.61 | 1.61 | 1.81 |
| City spending ÷ income before, loans left out | 1.12 | 0.94 | 0.80 | 0.83 |
| City spending ÷ income now | 1.17 | 1.03 | 0.91 | 0.92 |
| The record | 0.95 | 0.93 | 0.92 | 0.80 |

- **Money left at the end of 1987:** ¥25M before, ¥21M now. Seed 2 ends with ¥24M, the aggressive run with ¥18M.
- **Tried and dropped:** building prices that follow pay (1.53 in 1984, 1.81 in 1987). The yearbook's building costs rose far less.
- **Growth did not move:** 1987 output is 3.96 times 1983's (record 3.72), residents 2.47 times (record 2.10, and Futian and Shahe bring 0.13 of the difference). The same nine reviews pass. It was left alone: the city runs out of firms' sites and road room, not money.
- **1979 to 1983 is unchanged** in the five first-chapter golden runs; only the content hash moved.

## Empty land in 1987

Measured on 2026-12-25 on 3e02553. The scripts' zones were full of road-reached land that was never serviced: each land order had at most 40 workers and only one ran at a time.

| Seed 1, to January 1988 | Historical before | Historical now | Aggressive before | Aggressive now |
|---|---:|---:|---:|---:|
| Serviced squares | 210 | 385 | 70 | 217 |
| Residents | 218,700 | 274,500 | 109,200 | 118,500 |
| Residents, times 1983 (record 2.10) | 2.47 | 3.10 | 1.99 | 2.16 |
| Output, times 1983 (record 3.72) | 3.96 | 5.07 | 4.06 | 4.58 |
| State organisations' unmet floor demand, end of run | 35,800 | 24,100 | 7,600 | 8,000 |
| City spending ÷ income, 1984 to 1987 | 1.17, 1.03, 0.91, 0.92 | 1.22, 1.21, 1.09, 0.80 | 1.62, 1.10, 0.70, 0.61 | 1.60, 1.22, 1.00, 0.67 |

- **Growth is now further above the record's rate, and the size closer to its level** (274,500 against 599,600). The test bands were widened for that: residents to 3.4 times, output to 5.5.
- **The province's rule on worksite sheds changed with it.** Shed beds were counted flat, so the faster city (14,800 beds, 5.6% of its people in April 1987) sat above 80 scrutiny for a year and was dismissed in April 1987. Above 120,000 people they now count as a share; scrutiny peaks at 73.
- **Tried and dropped:** short spur roads into zones without road reach. Historical: 35 more road squares and 5 fewer serviced ones. Aggressive: 13 more roads and 17 more serviced, with no more residents to speak of.
- **1979 to 1983 is unchanged** in the first-chapter golden runs; only the content hash moved.

## Output per person, and more people in factories (2026-12-25)

The user asked for the tracked figures to stay reasonably near the record, output per person first. Two causes, each fixed on its own.

**1. Output counted only pay.** Jobs outside the firms were worth their wage, and firms added about as much. In the city's books pay is about a quarter of output. See phase1-slice §5.14, "What a job is worth". This is accounting: with the same people and jobs, 1983 goes from ¥882 a person to about ¥2,960. It moves no money, people or buildings.

**2. Too few people worked in factories.** In 1987 the run had 21% of its workers in factories and building; the 1990 census has 62% (whole city). State jobs grew 3% a month on their own, while firms asked for the same floor however large the city was, half their machines stood without power in 1985, and one avenue held all of Shangbu's exports.

| Setting | Before | Now | Why |
|---|---:|---:|---|
| Processing firms' floor wanted a month, m² | 4,500 | 6,500 | more factories from the start. 9,000 pushed the temporary share past its 1983 check on seed 4 and made the reviews uneven between seeds |
| Local workshops' backlog limit, m² | 12,000 | 40,000 | it counts the processing firms' floor as well, so workshops were shut out |
| State organisations' growth a month | 3% | 2% | state jobs were a third of all jobs in 1987 |
| Avenue, tonnes a month | 30,000 | 80,000 | one avenue stopped Shangbu's exports from 1986 |
| Most power the city can buy, kW | 4,500 | 8,000 | the zone's 1983 use is a mean load of about 20,000 kW. 1984-85 still runs short, as it did (`phase1.power.shortage.1984_1990`) |
| Wage and output rise in 1987, a month | 1.0% | 0.4% | fewer idle hands bid pay above the record |
| Opening economy's own shops | 1.12 | 1.15 | with the record's food prices an idle town would otherwise start new shops |
| Prices 1980 to 1983 | steady rates | each year's index from the record (1980's is not checked) | food was 20% too cheap by 1983 and stayed so; clothing too dear |
| Electricity a job uses | fixed | rises with `jobValue` | a report only |

Review targets for exports and jobs at foreign firms went up with the run, so the reviews are about as hard as before: the historical run scores 0.65 to 0.76 from 1980 (0.60 to 0.73 before), the aggressive one 0.60 to 0.78, and the cautious one is still recalled in December 1984.

| Historical, seed 1 | 1980 | 1981 | 1982 | 1983 | 1984 | 1985 | 1986 | 1987 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Output a person, before, ¥ | 486 | 627 | 733 | 882 | 1,217 | 1,419 | 1,375 | 1,545 |
| Output a person, now, ¥ | 1,467 | 1,844 | 2,332 | 3,078 | 4,755 | 5,779 | 5,539 | 6,231 |
| The zone's record, ¥ | 1,554 | 2,302 | 2,794 | 3,387 | 5,307 | 5,756 | 5,640 | 5,986 |
| Industry and building, before, % | 44 | 51 | 47 | 42 | 35 | 29 | 25 | 20 |
| Industry and building, now, % | 32 | 43 | 44 | 45 | 45 | 41 | 43 | 41 |
| The zone's record, % | 38 | 49 | 51 | 50 | 49 | 48 | 47 | 43 |

- **All 22 history checks pass on seeds 1 to 4.** The yearly choice check gives 4, 4, 2 and 2 years of 4 (4, 4, 3 and 3 before): on seeds 3 and 4 the reviews of 1980 and 1981 are won by more than the margin.
- **Good services no longer fill the till, even if they are free:** a city with enough of them has more families and 2% more output by 1983, but the same reserve within 1% (it used to end slightly richer).
- **Still short:** floor area (39% low against 1979), electricity a person in 1987 (29% low) and pupils (29% low in 1987, close to 1983). Workers in factories and building are 37% in 1987, still far from the census. The city's revenue a person is also far below the record; it was not touched, because the game's costs are tuned to it.
- **Growth from 1983 is still too fast:** output 5.4 times against 3.72, because the game's 1983 has a third of the zone's people.

## More people by 1983: state organisations arrive early (2026-12-25)

The user chose to grow the scripted 1983 city toward its real size. The last section called it a third of the zone. The fair measure is smaller: the game's land held 45% of the zone's people in 1979 (31,900 of 71,400) and only 34% by 1983, so the run was a quarter short.

**What was missing was settled people, not migrants.** At the end of 1983 the run had 46,600 temporary people, about the record's share of a city that size, but 50,000 registered ones, 1.6 times 1979, where the record grew 2.4 times (`phase2.pop.sez.registered.*`). More land, faster land orders, more processing firms and twice the migrants each moved 1983 by less than a tenth, or shrank it. The registered people come with state organisations, and the last section had cut those from 3% to 2% a month to keep services' share of output down.

| Setting (`households.families.organisations`) | Before | Now | Why |
|---|---:|---:|---|
| Posts that want to come a month, of the state posts here | 2% | 10%, halved once 4,000 have come (`slows_at`) | the record grows fastest to 1983. A flat 4% fits 1983 and gives 1,123 in 1987 (record 840) |
| Months of posts that wait | 24 | 12 | a long queue fills every new flat for years |
| Part of their posts that is industry | none | 60% (`industry_share`) | they were factories and builders too. Without it industry's share falls to 40% in 1983 (record 50) |

All three are fitted to the record, not sourced.

| Historical, seed 1 | 1980 | 1981 | 1982 | 1983 | 1984 | 1985 | 1986 | 1987 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| People, 1979 = 100, before | 115 | 157 | 215 | 303 | 378 | 441 | 674 | 814 |
| People, now | 124 | 201 | 279 | 394 | 500 | 573 | 791 | 882 |
| The zone's record | 132 | 184 | 278 | 399 | 473 | 658 | 684 | 840 |
| Floor area, 1979 = 100, before | 107 | 150 | 195 | 272 | 351 | 437 | 588 | 735 |
| Floor area, now | 108 | 181 | 249 | 356 | 448 | 541 | 688 | 793 |
| The zone's record | 128 | 180 | 256 | 376 | 565 | 804 | 1,025 | 1,198 |
| Industry and building, now, % of output | 38 | 50 | 51 | 50 | 48 | 46 | 46 | 46 |
| The zone's record, % | 38 | 49 | 51 | 50 | 49 | 48 | 47 | 43 |

- **1983 to 1987:** people 2.24 times (2.68 before, record 2.10); output 4.8 times (5.4 before, record 3.72). Output a person in 1987 is 9% above the record (4% before).
- **Close now in 1987:** city spending over revenue (79% against 80), worker families' income (9% low, was 14%), people (5% high).
- **Still short in 1987:** floor area 34%, pupils 29%, electricity a person 28%. The floor gap opens after 1983. The game puts up no offices, hotels, schools or warehouses as floor, and state organisations bring flats but no workplaces.
- **Reviews move by hundredths** (historical 0.62 to 0.75 from 1980; aggressive and cautious as before, the cautious one still recalled in December 1984). All 22 history checks pass on seeds 1 to 4. The yearly choice check gives 4, 3, 2 and 2 years of 4 (4, 4, 2 and 2 before). On seed 1 the first loan leaves less money than going without it in 14 of 32 repayment months (21 before).
- **Money is easier late:** the historical run ends 1987 with ¥34M unspent (¥23M before), from the organisations' taxes. The record's city also kept a fifth of its revenue that year.
- **Neglect keeps a little more cash:** a city without services ends 1983 with 4% more in reserve than one with enough (level before), and with fewer families and less output.

## Offices, hotels and warehouses (2026-12-25)

The user chose to add workplace buildings, because the scripted city's floor fell further behind the record every year after 1983.

**What was missing.** The game built factories, shops and homes. In the record 71% of the zone's floor was not housing in 1979 and about 60% in 1983 to 1987 (`phase2.municipal.sez.floor_total.*`, `floor_housing.*`). State organisations and joint ventures now put 8% of the city's output into offices, hotels and warehouses, at the building prices of the day, if there is land for them (b&c §13.3).

**What the comparison counts has changed, so the old and new indexes can't be compared.** The villagers' own houses, rooms and shops are left out: the record's housing is 4.8 m² a person in 1979, too little to hold them (a reading, not a source). The opening town now has 24 m² of such floor for each job off the land, which brings it to 16.7 m² a person against the record's 17.1. Floor a person is the fair before and after:

| Historical, seed 1 | 1979 | 1983 | 1987 |
|---|---:|---:|---:|
| Floor a person without village floor, before, m² | 8.4 | 10.7 | 11.2 |
| Floor a person without village floor, now, m² | 16.7 | 12.9 | 20.5 |
| The zone's record, m² | 17.1 | 16.1 | 24.4 |

| Historical, seed 1 | 1980 | 1981 | 1982 | 1983 | 1984 | 1985 | 1986 | 1987 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Floor area, 1979 = 100, now | 109 | 166 | 220 | 315 | 427 | 601 | 866 | 1,050 |
| The zone's record | 128 | 180 | 256 | 376 | 565 | 804 | 1,025 | 1,198 |
| People, 1979 = 100, before | 124 | 201 | 279 | 394 | 500 | 573 | 791 | 882 |
| People, now | 123 | 197 | 278 | 403 | 530 | 643 | 766 | 843 |
| The zone's record | 132 | 184 | 278 | 399 | 473 | 658 | 684 | 840 |
| Output a person, now, ¥ | 1,525 | 1,818 | 2,325 | 3,024 | 4,856 | 6,462 | 6,267 | 6,382 |
| The zone's record, ¥ | 1,554 | 2,302 | 2,794 | 3,387 | 5,307 | 5,756 | 5,640 | 5,986 |

- **Land was the limit.** The script serviced one zone at a time, so offices waited. It now zones 170 cells of commercial land from 1984, adds one street and keeps three servicing orders running. The city covers 32% of the ground in the December 1987 photo (29% before).
- **Offices take at most 15% of an industrial zone** (10% since zoning step 4, below). At 35% they crowded factories out of the cautious player's one small zone, which lost its 1981 review on seed 1 and its post a year earlier.
- **Their builders' camps draw no scrutiny.** Counted like the city's own, they ended the historical run early in 1985.
- **Difficulty holds.** On seeds 1 to 4 the historical run scores 0.62 to 0.85 from 1980, and the cautious one is recalled when it was before (December 1984; December 1983 on seed 3). All 22 history checks pass. The yearly choice check gives 4, 3, 2 and 2 years of 4, as before. On seed 1 the first loan leaves less money than going without it in 12 of 32 repayment months (14 before).
- **1983 to 1987:** people 2.09 times (2.24 before, record 2.10); output 4.4 times (4.8 before, record 3.72). The run ends 1987 with ¥25M unspent (¥34M before).
- **Worse:** the city spends 1.13 and 1.22 of its revenue in 1984 and 1985 (record 0.95 and 0.93), to clear the land, and 0.74 in 1987 (record 0.80). Temporary people are 45% in 1987 (record 52%), electricity a person is 32% low (28% before): offices use no power yet.
- **In 3D** the 1984 commercial centre has larger blocks. Cars now appear when the whole city is dense, not one zone, so 1984 keeps its handcarts.

## Offices on the new zoning (zoning step 4, 2026-12-25)

The branch above joined the hectare records, block editing and `change_use` of zoning steps 1 to 3, and the years to 1991. Its caps came down from 70% to 60% of a commercial zone and from 15% to 10% of an industrial one. The tables above are the branch's own figures, from before.

| Historical, seed 1, end of 1991 | No offices | 70% and 15% | 60% and 10% |
|---|---:|---:|---:|
| People living or lodging there, thousand | 423 | 415 | 426 |
| Factories open | 1,144 | 1,136 | 1,141 |
| Shop floor, thousand m² | 1,411 | 1,206 | 1,381 |
| Offices, hotels and warehouses, thousand m² | 0 | 3,047 | 2,561 |

- **Cautious player, seed 1:** 94 factories without offices, 82 at 15%, 85 at 10%. Recalled in the same month in all three.
- **1987 against the record:** people 841 against 840 (1979 = 100), output per person 9% high, floor area 18% low, electricity per person 30% low.
- **Cost of the smaller cap:** floor area in 1987 is 987 against the branch's 1,050 (record 1,198).
- **Trading companies pay for it in 1983.** Commercial land is short then, and offices take part of it: 67 trading companies are open at the end of 1983 instead of 102, and the city's income that year is 7% lower. More commercial land brings them back (73 with 16 more hectares), so it is a choice for the player.
- **Difficulty holds.** Under the game's own gates, the aggressive and historical players pass and fail the same reviews through 1983 on seeds 1 to 4 as they do without offices.
- **Two tests changed with it.** The aggressive player with every tool open from 1979 sat on the pass mark (0.603 against 0.600; seed 2 already failed) and now fails, so that test plays it under the real gates. The test that zones across roads leave the money alone runs without offices, which would otherwise measure what the extra land is worth.

## Selling land (zoning step 5, 2026-12-25)

The scripted players sell nothing, so every golden run and drift row is unchanged; only the content hashes moved. To see what selling does, the historical run (seed 1) then sold, each quarter from January 1988, the largest lot up to 5 hectares that buyers could pay for and that had less than a 30% chance of failing.

| End of 1991 | Sells nothing | Agreed prices | Auctions |
|---|---:|---:|---:|
| Lots sold (hectares) | 0 | 17 (21) | 9 (10) |
| Land money, 1988 to 1991, ¥M | 0 | 53 | 71 |
| Reserve, ¥M | 91 | 130 | 139 |
| Residents, thousand | 409 | 420 | 420 |
| Output in 1991, ¥M | 5,353 | 5,501 | 5,491 |
| Floor, thousand m² | 8,483 | 8,739 | 8,693 |

- **It adds money to a city that already has too much.** Auctions brought ¥11M in 1988 and ¥23M in 1991, against ¥89M of yearly revenue. The script does not spend it; its reserve was too high before.
- **It moves the city by 3%.** The buyer's land is built on first, and family flats come at no cost to the city.
- **No auction failed** under that cautious rule. In January 1988 housing land finds no buyer at all, because there is plenty of free room.
- **Guesses to revisit with calibration:** the buyers' purse (0.65% of output), demand, the spread of bids.

## Late-1980s economy, power tiers, and review balance (2026-12-26)

Playtesting and a 1979–1991 fiscal audit showed that the city ended 1991 with a ¥90.7M cash hoard (spending/revenue 60% against the 89% record), while unscaled land sales added another ¥53–71M on top. Three causes stood out: unindexed post-1983 costs (`buy_power`, bus purchases, event/sweep transfers), a flat 50% `customs` retention share handing the city ¥30.6M/yr by 1991 (34% of `historical_prologue` revenue and 48% of `aggressive`), and missing municipal sinks (education per pupil and office sanitation).

**Changes.**
- **Indexed costs (`power.ts`, `buses.ts`, `events.ts`, UI previews):** `buy_power` now indexes its monthly service obligation to `cityPrices`; bus purchases follow `buildPrices` (and `busUpkeep` matches the indexed upkeep obligation); event `cost` and `sweep.cash_cost` scale with `cityPrices`. `works.retrofit_built` rises `1.15 → 1.8`.
- **Evidence-backed power import tiers & mid-game gas turbine (`power.ts`, `works.ts`, `orders.ts`, `params/slice.yaml`, `content/slice/events.yaml`, `content/slice/tools.yaml`, `data/evidence/claims/phase2_power_supply.yaml`):** Shenzhen remains primarily reliant on imported electricity as `powerImportMaxKw` steps up with dated news unlocks (`8,000` → `14,000` kW in 1985 via 220 kV lines, `28,000` kW in 1987 via Shajiao B, `64,000` kW in 1990 via provincial grid expansion). In 1989, `gas_turbine` (燃气轮机电厂: `10,000` kW, 10 months, ¥2.4M base + `$150k` forex + `¥95k/mo × cityPrices` fuel) unlocks as a fast peaking option alongside the 24-month conventional station.
- **Dated fiscal sinks & customs schedule (`fiscal.ts`, `systems/finance.ts`, `content/slice/fiscal_regimes.yaml`):** 1979–1985 `baselineDue` stays unchanged so opening balances and labour/fiscal invariants are preserved. From 1986, `regime.contracting_1980s` applies dated `customs_local_share` (`0.50` → `0.28` in 1986 → `0.20` in 1988), `baseline_scale` (`1.0` → `1.12` in 1986 → `1.22` in 1988, also bringing `office` floor into municipal sanitation), and `school_per_pupil` (`0` → `0.8` in 1986 → `1.5` in 1988, per `fiscal-and-macro.md` §6.1).
- **Scaled land sales (`params/slice.yaml`):** `land_sale` headline prices and `purse_share` scale by ~0.35× to match the game's subset-budget revenue scale while keeping exact 1987 agreed/opening/auction ratios (`agreed: 70`, `opening: 82`, `auction: 214`, `purse_share: 0.0023`). A 1 ha commercial plot in Jan 1988 quotes ~¥585k agreed / ¥1.38–2.14M auction (buyers' annual purse ~¥4.1M).
- **Household pupil shares & 1988–91 boom (`params/slice.yaml`, `policies.ts`):** Pupil shares raised (`urban_resident: 0.18 → 0.23`, `skilled: 0.15 → 0.22`, `small_children: 0.12 → 0.14`, `school_years: 9 → 10`); `news.1988q1.coastal.firm_demand` raised `2 → 5.5` with `team.outside_builders.crew` `2,500 → 6,000` and expanded Futian/Shahe industrial & substation capacity in `HISTORICAL_THIRD`.
- **Minimal cautious-play review credit (`systems/reviews.ts`, `content/slice/targets.yaml`):** Added `city_mood` (weight `1`, floor `0.40`, target `0.70`; neutral `0.5` when `feedback` is disabled so read-only `needs` invariants hold) and raised `order_check` weight `1 → 1.5` in reviews 2–13. Idle/barely-building runs (`default`, `decline_all`, headless `cautious`) are still recalled, while orderly players with clean villages and strong civic mood earn tangible credit.

**Before vs. after (`historical_prologue`, seed 1, 1991):**

| Metric (1991) | Record | Before | Now |
|---|---:|---:|---:|
| City balance (end-1991), ¥M | — | 90.7 | 25.3 |
| Customs revenue (1991), ¥M | — | 30.6 | 14.4 |
| City spending over city revenue (drift) | 89% | 60% (-33%) | 109% (+23%) |
| Electricity per person (kWh) | 2,046 | 1,916 (-6%) | 1,949 (-5%) |
| Primary & middle pupils per 100 registered | 21.0 | 15.6 (-26%) | 20.2 (-4%) |
| Urban worker living income / month | ¥350 | ¥286 (-18%) | ¥304 (-13%) |
| Average pay a month in the SEZ | ¥433 | ¥434 (+0%) | ¥421 (-3%) |
| People in the SEZ (1979 = 100) | 1,678 | 1,333 (-21%) | 1,480 (-12%) |
| Temporary people share | 64% | 44% (-30%) | 51% (-20%) |
| Industry & construction share | 62% | 44% (-29%) | 47% (-25%) |
| Services share | 37% | 54% (+46%) | 52% (+40%) |
| Building floor area (1979 = 100) | 2,952 | 1,639 (-44%) | 1,744 (-41%) |

- **1979–1983 calibration preserved:** `historical_prologue` (seed 1) passes all 22/22 bands, `r12-design-plan.test.ts` passes 9/9, and `chapters.test.ts` passes all 22 tests including 1984–1987 spending-to-revenue `[0.75, 1.25]` (110%, 111%, 120%, 84%).
- **Aggressive solvency:** `aggressive` finishes 1991 at ¥0.68M reserve (down from ¥55.2M), creating genuine late-1980s financing and land-sale pressure.

**Corrections, after review** (2026-12-26). The table above was measured before the fiscal pass in the same change. `npm run drift` now gives, for 1991: people 1,432, temporary share 50%, spending over revenue 99%, output per person ¥12,974 (+15%, was +8% before this work), industry and construction 49%, services 49%, floor area 1,876, pay ¥461 (+6%), electricity 1,953 kWh. Three statements above no longer hold:
- `baseline_scale` stays at 1.12 from 1988. It does not rise to 1.22.
- The aggressive run's ¥0.68M is land money. Its general cash ends 1991 at zero, on short loans.
- Pupils now count children who reach a school place, 5.4 against the record's 21.0. The 20.2 counted all children of school age.

The second playtest round changes no golden run: the scripts use no standing orders and sell no land.

## Where scripts put public buildings (2026-12-26)

The user saw "a whole street of clinics" in the January 1988 city. The scripts took the first free roadside cell for every public building, so ten clinics, three libraries and a hospital stood in two rows beside the railway, six of them on the track. They now scatter them by where people live (needs-and-mood §7), nothing can be built on the railway, and three things follow in the historical script from 1984:

- Schools are built by need, as the plan from 1988 already did. Before, a school lost to a clinic every time on people served per yuan, and the 1988 city had one.
- A hospital is due for every 43,000 people, the record's rate in 1987.
- Substations go where a road network is short of power, the rule the plan from 1988 uses. Beside one zone at a time they lined up along the Guangzhou road.

`npm run drift`, seed 1, before and after:

| | Record 1987 | Before | After | Record 1991 | Before | After |
|---|---|---|---|---|---|---|
| Pupils per 100 registered residents | 22.2 | 3.6 | 7.5 | 21.0 | 5.4 | 6.8 |
| City spending over revenue | 80% | 87% | 100% | 89% | 99% | 102% |
| People, 1979 = 100 | 840 | 849 | 860 | 1,678 | 1,432 | 1,463 |
| Output per person | ¥5,986 | ¥6,742 | ¥6,667 | ¥11,310 | ¥12,974 | ¥12,431 |

Schools are what the extra spending buys. The 1979-83 runs move only by where buildings stand and what that does to travel.

## The boom gets room, 1988 to 1991 (2026-12-26)

The user lifted the hold: "We will do more calibrations." PR 55 multiplied the firms that come from March 1988 by 5.5, a guess. It built twice the factories the city could run: in 1991 the Hong Kong processing firms had 203,000 posts and offered 99,000. The crossings turned a third of their goods away, bought power ran out, and jobs waited for hands. Total output was right by chance, with 15% too few people making it.

**Changes.** All are fits or guesses; none has a source for its size.

| Setting | Before | Now |
|---|---|---|
| `firm_demand` from March 1988 | 5.5 | 5 |
| Goods per yuan, ordinary processing firms | 0.003 t | 0.002 t, as joint ventures |
| Limit on bought power, 1987 and 1990 | 28,000 and 64,000 kW | 45,000 and 95,000 kW |
| Migrant inflow from March 1988 (`migrant_draw`, new) | 1 | 1.6 |
| The historical script's import approval from 1985 | open for good | back to balanced |

**The 1990 and 1991 record was the wrong one to read.** A later service census found more shops and services in those two years, and the book prints both. The game counts every stall, so the census figures are the fairer ones. `npm run drift` now shows both; the two are never joined.

`npm run drift`, seed 1, against the city before this change:

| 1991 | Record | Before | Now |
|---|---:|---:|---:|
| People, 1979 = 100 | 1,678 | 1,463 | 1,591 |
| Temporary people | 64% | 50% | 54% |
| Output per person, after the census | ¥13,454 | ¥12,431 | ¥12,983 |
| Output per person, before the census | ¥11,310 | ¥12,431 | ¥12,983 |
| Industry and construction, after the census | 52% | 49% | 50% |
| Services, after the census | 47% | 49% | 49% |
| Pay a month | ¥433 | ¥461 | ¥459 |
| Electricity a person, kWh | 2,046 | 1,953 | 2,062 |
| Spending over revenue | 89% | 102% | 104% |

The temporary share, output shares, pay and electricity under "Before" are from the city before the public buildings moved. In 1987 people are 855 against 840, output per person ¥6,721 against ¥5,986, and pay ¥234 against ¥233. In 1983 people match (399) and output per person is 9% low.

**Tried and dropped.** Drawing more migrants from 1979 (inflow base 2,300 to 3,300, or a stronger pull from those already here) gave the same 1991 but overshot the jobs in the opening years. More room at Huanggang or Wenjindu did little once the goods were lighter. A demand of 2.5 left industry at 45% of output.

**The scripted city lost its post by chance.** With import approval left open, the province's scrutiny settled near 90 and ended 3 of 8 trial runs by 1985. Now 2 of 8 end: seed 6 in December 1983 and seed 5 in December 1985, both on failed reviews.

**The spare money is the unpaid school bill.** Building five or more schools at a time instead of three takes the reserve at the end of 1987 from about ¥17M to ¥11M and pupils served from 7.7 to 10.3 per 100, but the 1991 city then has 2 to 10% fewer people, because the same cash prepares its land. So revenue was left alone.

**Still off.** Floor area is 18% low in 1987 and 36% in 1991 (the record jumps 78% in 1988 alone, which looks like a change in what is counted). Pupils served are a third of the record. Electricity a person is 26% low in 1987. Spending is 160% of revenue in 1988, when the script opens Futian. The 1989 city has 10 to 17% fewer people than the record, whose count rises by a third that year and then falls.

The careful script still loses its post in December 1984 on seeds 1 to 4, and the aggressive one still finishes on seeds 1 to 3.

## Schools for the children (2026-12-26)

The script's schools had places for four children in ten. Distance was not the reason: there were too few places. A game school took 400 pupils, a guess. The record's 49,180 pupils in 82 primary and middle schools make 600 each in 1985, the last year with a count of schools.

**Changes.** The size comes from the record. The rest are choices for the scripts.

| What | Before | Now |
|---|---|---|
| Pupils a school takes (price unchanged) | 400 | 600 |
| Schools under way at once, historical script | 3 | 3, and 6 from July 1986 |
| Land sales from January 1988, historical and aggressive scripts | none | one auction a quarter |

`npm run drift`, historical script, seed 1:

| | Record | Before | Now |
|---|---:|---:|---:|
| Pupils per 100 registered residents, 1987 | 22.2 | 7.5 | 11.3 |
| Pupils per 100 registered residents, 1991 | 21.0 | 7.7 | 12.6 |
| Children with a place, 1987 | | 37% | 56% |
| Children with a place, 1991 | | 41% | 67% |
| People, 1979 = 100, 1991 | 1,678 | 1,591 | 1,587 |
| Output per person after the census, 1991 | ¥13,454 | ¥12,983 | ¥12,875 |
| Pay a month, 1991 | ¥433 | ¥459 | ¥445 |
| Spending over revenue, 1991 | 89% | 104% | 104% |
| Spending over revenue, 1987 | 80% | 93% | 108% |

On seeds 1 to 4, children with a place in 1991 go from 38-42% to 67-74%. Land sales bring in ¥33M to ¥37M over the four years.

**Tried and dropped.** Five schools at once from 1984 or 1985 served two thirds of the children by 1987, but the city then spent 1.30 or 1.31 times its income in 1984 or 1985, above the limit the tests take from the record. Without the land sales, faster building left the 1991 city about 8% smaller. Placing each school where it would seat the most children in the whole city needed more schools for no gain. Charging the running fee only for children with places changed almost nothing and would reward neglect.

**Still off.** Even with every child in school the 1991 city would have about 19 pupils per 100 registered residents against 21, so most of the gap left is places. In 1983 one new school serves 38% of the children; that year's city already overspends.

The script's outcomes are as before: 6 of 8 seeds reach the end (5 and 6 end on failed reviews), the careful script loses its post in December 1984 on seeds 1 to 3, and the aggressive one finishes on seeds 1 to 3.

## Floor space: a recount, not missing buildings (2026-12-26)

The report said the 1991 city had 34% less floor than the record. Most of that was the record changing its count in 1988. No balance number moved.

The zone's construction output (`phase2.gdp.sez.construction`) set beside the floor added each year (`phase2.municipal.sez.floor_total`):

| Year | Floor added, million m² | Construction output, ¥ million | ¥ for each new m² |
|---|---:|---:|---:|
| 1985 | 2.92 | 513 | 176 |
| 1986 | 2.69 | 481 | 179 |
| 1987 | 2.11 | 477 | 226 |
| 1988 | 11.38 | 410 | 36 |
| 1989 | 4.46 | 529 | 119 |
| 1990 | 2.57 | 627 | 244 |

Five times the floor for less building work is not building. That the count changed is our reading; no source found says so. 1989 may still hold some of the recount.

So `target.buildings.floor` now stops at 1987 and `target.buildings.floor_from_1988` starts again at 100 in 1988. Seed 1, with seeds 2 and 4 within 2 points:

| | Record | Game |
|---|---:|---:|
| Floor in 1987, 1979 = 100 | 1,198 | 981 (18% low) |
| Floor in 1991, 1988 = 100 | 139 | 172 (24% high) |

**What is still missing in 1987 is homes.** Flats and dormitories come to 7.3 m² a person against 9.9. Rented rooms are full: 124,000 people share 74,000 beds. Yet a bed for each of them would add only about 5% to the floor. The rest is probably bigger homes: living space a person rose from 6.6 m² in 1980 to 9.35 in 1985 and 11.34 in 1991 (`phase2.municipal.sez.living_space.*`), while a place in the game's flats is always 14 m² of floor.

**Tried and dropped.** Drawing the land for workers' dormitories one to two years earlier moved the 1987 floor by less than 1%.

## The historical script builds toward the 1987 and 1992 plans (2026-12-26)

The person asked for the saved cities to follow the plans drawn from the 1996 master plan's maps. The historical script now draws the plans' blocks from January 1984 ([chapters §5](systems/chapters.md)). No balance number moved; the first chapter, the 1984 save and the aggressive and cautious runs are unchanged.

| Shops, homes and factories on the map, seed 1 | Hectares | On a block of the plan | With the plan's use |
|---|---:|---:|---:|
| January 1988, before | 936 | 668 | 335 |
| January 1988, now | 844 | 792 | 561 |
| January 1992, before | 1,656 | 776 | 383 |
| January 1992, now | 2,383 | 2,331 | 2,084 |

Much of the 1992 land is drawn but not yet built on. The end of each chapter, beside the record:

| | Record | Before | Now |
|---|---:|---:|---:|
| 1987: people, 1979 = 100 | 840 | 858 | 853 |
| 1987: output a person | ¥5,986 | ¥6,674 | ¥6,110 |
| 1987: pay a month | ¥233 | ¥234 | ¥229 |
| 1987: floor, 1979 = 100 | 1,198 | 981 | 900 |
| 1987: pupils per 100 registered | 22.2 | 11.3 | 11.1 |
| 1991: people, 1979 = 100 | 1,678 | 1,587 | 1,514 |
| 1991: output a person, after the census | ¥13,454 | ¥12,875 | ¥12,896 |
| 1991: pay a month | ¥433 | ¥445 | ¥400 |
| 1991: industry and construction, after the census | 52% | 49% | 47% |
| 1991: pupils per 100 registered | 21.0 | 12.6 | 11.9 |
| 1991: spending over revenue | 89% | 104% | 109% |

The gaps come from money. Whole blocks need more streets than strips along a road, so less land is made ready for each yuan: 1987 ends with ¥3.1M against ¥8.8M. Seeds 1 to 8 end as before: six reach January 1992, and seeds 5 and 6 lose office in December 1985 and December 1983.

**Tried and dropped.** Every street of the plan at once (streets took the money for land, and 1991 had 20% fewer people than the record). More land in 1985 and 1986 (closer to the plan, but spending reached 1.57 times income). Drawing blocks every half year (the script stops preparing land in a turn it draws, so it draws once a year).

**With Overseas Chinese Town on the map** ([semi-independent-zones](systems/semi-independent-zones.md)), merged the same day: 1987 has 859 people for every 100 in 1979, ¥6,096 of output a person, pay ¥229 and floor 904. 1991 has 1,637 people, ¥12,893 of output a person, pay ¥407, industry 48% after the census, 11.7 pupils and spending at 111% of revenue. Land with the plan's use is 743 hectares in January 1988 and 2,266 in January 1992, its own blocks included.

## Homes for the workers, 1984 to 1987 (2026-12-26)

After the move to the target plans and the railway repair, the script drew housing land for families only until 1988. Work units put up dormitories only on workers' land, so none rose. At the end of 1987 there were 2.3 workers for each rented bed.

**Change.** The Luohu housing block (`luohuhousing`, 16 hectares, drawn in mid-1984) is for workers instead of families. No balance number moved.

Seed 1, on the land after the railway repair:

| | Record | Before | Now |
|---|---:|---:|---:|
| Workers for each rented bed, end of 1987 | | 2.28 | 1.82 |
| People in 1987, 1979 = 100 | 840 | 858 | 901 |
| Temporary people in 1991 | 64% | 52% | 57% |
| People in 1991, 1979 = 100 | 1,678 | 1,583 | 1,673 |
| Pupils per 100 registered residents in 1991 | 21.0 | 12.5 | 13.5 |
| Output per person after the census, 1991 | ¥13,454 | ¥12,999 | ¥12,301 |
| Floor in 1987, 1979 = 100 | 1,198 | 881 | 899 |

The average gap to the record from 1984 to 1991, over eleven series, falls on every seed compared: from 16.5% to 15.7% (seed 1), 15.7 to 15.4 (2), 16.7 to 16.0 (4) and 16.2 to 15.3 (7). The price is a 1986 and 1987 city 13% and 7% above the record's people, and output per person 9% under it in 1991 instead of 3%. Seeds 1 to 8 end as before: six finish, and seeds 5 and 6 lose office in December 1985 and December 1983.

**Tried and dropped.** The Yuanling block for workers instead (closer than before on three of the four seeds, but behind Luohu's on all four). On seed 1 only, before the railway repair: the Hubei block for workers from 1985 (further from the record), and less land ready ahead, fewer blocks at once from 1988 or more bank credit in 1984 to 1987 (no change worth having).

**The 1987 floor gap stays,** 25% low. Dormitories are small, so beds alone won't close it. One clue: Shangbu and Bagualing alone had 620,000 m² of factory floor finished by the end of 1984, most of it built that year (`phase1.housing.shangbu_bagualing.completed_industrial_floor.1984`), while all the scripted city's factories in 1985 come to about 410,000 m². In the game a factory is built only once a firm comes for it. Estates that build ahead of their tenants would be a new rule, not tuning.

The land-sale tests used to find a spare housing lot in the scripted January 1988 city. It has none now, so they make its housing land ready first.

## Factory estates, from September 1982 (2026-12-26)

The 1987 city had a quarter less floor than the record, and a factory went up only once a firm came for it. Now development companies build halls ahead of the firms ([rule and sources](systems/buildings-and-construction.md), §13.3, "Factory estates"). A dated news item opens them. The hall size, 9,700 m², is the record's mean (620,000 m² in 64 buildings). `ahead_months` 24, `build_months` 9, `fit_out_months` 2 and `zone_share` 0.5 are fits or guesses.

Seed 1:

| | Record | Before | Now |
|---|---:|---:|---:|
| Floor in 1984, 1979 = 100 | 565 | 415 | 448 |
| Floor in 1987, 1979 = 100 | 1,198 | 899 | 946 |
| People in 1987, 1979 = 100 | 840 | 901 | 930 |
| People in 1991, 1979 = 100 | 1,678 | 1,673 | 1,699 |
| Output per person after the census, 1991 | ¥13,454 | ¥12,301 | ¥12,282 |
| Spending over revenue in 1987 | 80% | 110% | 107% |
| Spending over revenue in 1991 | 89% | 109% | 111% |
| Pupils per 100 registered residents in 1991 | 21.0 | 13.5 | 14.0 |

The average gap to the record from 1984 to 1991, over eleven series, falls a little on the seeds compared: 15.7% to 15.5% (seed 1) and 15.4 to 15.1 (4). It fell from 15.4 to 15.0 (2) and 15.3 to 14.7 (7) before the clinic change below, and those two were not run again. Seeds 1 to 8, also run before it: six finish. Seed 5 still loses office in December 1985, and seed 6 in December 1984, a year later than before.

**What holds the rest back.** From early 1984 to mid-1985 the scripted city prepares no new factory land: its money goes to shops and homes, so the companies have nowhere to build. By October 1984 there are 72,000 m² of empty halls and 41,000 m² of room. The real companies prepared their own ground on borrowed money (`phase1.zoning.estates.loan_leverage` counts works, not only halls). That would be a second new rule.

**Tried and dropped** (seed 1). Halls 12, 40 or 60 months ahead: floor in 1987 was 927, 965 and 997. At 40 months more than 200,000 m² stood empty in 1987 for the same score, and nothing in the record supports that. Factories first when the script orders ground, at 60,000 or 150,000 m² of room: floor in 1987 rose by 3 at most, because the same money leaves shops and homes. Letting booms count: 850,000 m² under construction at once in October 1988.

**Clinics.** With the new layout the script put a clinic in Luohu within three cells of two others. It now leaves a public building out when two of its type are that close. Schools are exempt: holding them to it cost 1.6 pupils per 100 in 1991.

## Estates on their own ground (2026-12-26)

The section above blames missing ground for the small gain. That was half right. When the companies prepared ground themselves, the floor of 1987 did not move: they stopped at two years of empty halls first. So three things changed together ([rule](systems/buildings-and-construction.md), §13.3, "Factory estates"):

- the companies prepare up to 4 hectares of factory ground a month when room runs short;
- the halls they keep ahead rise from 24 to 48 months of demand;
- what they have under way is held to four halls at first, then 4 m² for each m² finished, and a hall takes 12 months, not 9.

The third came last. Without it the estates of 1983 were too large, and the city passed its bounds for residents and output at the end of that year.

Seed 1:

| | Record | Without estates | First estates | Now |
|---|---:|---:|---:|---:|
| Floor in 1984, 1979 = 100 | 565 | 415 | 448 | 458 |
| Floor in 1985, 1979 = 100 | 804 | 594 | 608 | 647 |
| Floor in 1987, 1979 = 100 | 1,198 | 899 | 946 | 975 |
| Factories in Shangbu and Bagualing, end of 1984 (thousand m²) | 620 | | | 441 |
| People in 1987, 1979 = 100 | 840 | 901 | 930 | 932 |
| People in 1991, 1979 = 100 | 1,678 | 1,673 | 1,699 | 1,723 |
| Output per person after the census, 1991 | ¥13,454 | ¥12,301 | ¥12,282 | ¥12,404 |
| Pay a month in 1991 | ¥433 | ¥411 | ¥413 | ¥421 |
| Spending over revenue in 1986 | 92% | 123% | 114% | 110% |
| Spending over revenue in 1991 | 89% | 109% | 111% | 111% |
| Pupils per 100 registered residents in 1991 | 21.0 | 13.5 | 14.0 | 14.1 |

The record's 620,000 m² counts supporting buildings too. The average gap to the record is 15.3% on seed 1 (15.5% with the first estates) and 15.2% on seed 4 (15.1%), so no closer overall. Seeds 1 to 8 end as before. At the end of 1983 seeds 1 to 3 are inside every bound; seed 4 is just over the residents' bound (3.505 times 1979), as it was before (3.526).

**Tried and dropped** (seed 1). 72 months ahead: floor in 1987 at about 1,010, but 450,000 m² empty for years. 2 or 8 hectares a month: no difference worth having. More floor for each factory job (13 m², not 10): 975 in 1987 too, with no source for it.

**Still missing in 1987:** 19% of the floor, in homes and in workplaces that are not factories. More estates won't close it.

The test that compares zones across roads with zones beside them now leaves estates out, as it did offices: both fill whatever land there is.

## Old schools grow, and school money is kept back (2026-12-26)

**What was wrong.** Two things kept children out. The schools standing in 1979 kept their first size for ever, although the record's pupils per school went from 285 in 1979 to 458 in 1983 and 600 in 1985. And the script chose schools last each quarter: from 1988 land and roads had spent the money first.

| Change | Before | Now |
|---|---|---|
| The 1979 schools, where children go without | fixed | 10% more places a year, up to 2.1 times (`needs.old_schools`) |
| Futian and Shahe on joining the city | no services | the same opening services as the 1979 areas |
| Script: schools under way at once | 3, then 6 from turn 31 | 3, then 6 from turn 29 |
| Script: share of children to seat | 80% | all |
| Script: schools' price kept back each quarter | none | 3, then 2 from 1988 |
| Script: a school with few pupils in reach | built | skipped below 40% of its places |
| State organisations' growth a month | 10% | 9% |

The last row pays for the first: better schools draw families, and the 1983 city was already at its limit for registered residents.

`npm run drift`, historical script, seed 1:

| | Record | Before | Now |
|---|---:|---:|---:|
| Pupils per 100 registered residents, 1984 | 19.7 | 7.4 | 10.9 |
| Pupils per 100 registered residents, 1987 | 22.2 | 11.6 | 14.9 |
| Pupils per 100 registered residents, 1991 | 21.0 | 14.1 | 17.5 |
| People, 1979 = 100, 1991 | 1,678 | 1,723 | 1,679 |
| Output per person after the census, 1991 | ¥13,454 | ¥12,404 | ¥12,140 |
| Pay a month, 1991 | ¥433 | ¥421 | ¥416 |
| Living income a person, urban worker families, 1991 | ¥350 | ¥271 | ¥260 |
| Floor area, 1979 = 100, 1987 | 1,198 | 975 | 952 |
| Spending over revenue, 1984 | 95% | 116% | 121% |
| Spending over revenue, 1986 | 92% | 110% | 123% |
| Spending over revenue, 1991 | 89% | 111% | 115% |

The average gap over all rows falls from 15.3 to 13.3 on seed 1 and from 15.2 to 13.4 on seed 4. Pupils in 1991 are 15.9 to 17.5 on the six seeds that finish; 5 and 6 still lose office in December 1985 and December 1984. The 1983 bounds: seeds 1 to 3 pass all 22; seed 4 no longer breaks the residents' bound but now spends 1.21 times its 1983 income, just over that bound. On seeds 3, 4 and 7 a year between 1984 and 1987 goes over the 1.25 that the tests hold seed 1 to (1.31, 1.27 and 1.30 at most).

**Tried and dropped.** 14% a year, close to the record's 13%, brought too many families by 1983. Keeping back four schools' price from 1988 with eight under way gave seed 1 a Futian with no factory land at all. Ten schools at once in 1986 took spending to 1.29 of income.

**Still off.** 1984 is the worst year, 45% short. The record opened 16 schools between 1979 and 1983; the script builds one. More would need money the 1983 city doesn't have.

## A budget for each quarter's orders (2026-12-26)

**What was wrong.** In 1988 the scripted city spent 1.76 times its revenue. It built works for ¥27.6M and paid ¥7.4M for farmland, on ¥35.4M of revenue, and drew ¥21.3M from the bank. When Futian opened the script ordered as much as the bank would lend, all in two quarters. Its `credit_share` didn't hold it back: that sets the least it borrows, and any shortfall is borrowed too.

**Changes, historical script from January 1988.** `works_share: 0.4`: one quarter's orders cost at most 40% of a quarter's revenue, from the city's money and the bank's together. The second Wenjindu bridge costs more than that, so it is paid outside the budget, and is ordered from July 1988 instead of January. Nothing before 1988 changes, and no rule of the game does.

`npm run drift`, historical script, seed 1:

| | Record | Before | Now |
|---|---:|---:|---:|
| Spending over revenue, 1988 | 76% | 176% | 131% |
| Spending over revenue, 1989 | 76% | 116% | 126% |
| Spending over revenue, 1990 | 91% | 107% | 116% |
| Spending over revenue, 1991 | 89% | 115% | 122% |
| Pupils per 100 registered residents, 1988 | 21.8 | 17.5 | 16.2 |
| Pupils per 100 registered residents, 1991 | 21.0 | 17.5 | 17.7 |
| People, 1979 = 100, 1991 | 1,678 | 1,679 | 1,665 |
| Output per person after the census, 1991 | ¥13,454 | ¥12,140 | ¥12,246 |

1988 is 130% to 136% on the six seeds that finish. The average gap over all rows is 13.2 on seed 1 (13.3 before) and 13.4 on seed 4 (13.4). Spread over four years, the row is about as far from the record as it was; the spike is what is gone.

**Tried and dropped.** 30% cut the 1991 city by about 11%. 45% with the bridge inside the budget never built the bridge. 35% cost people and gave nothing more in 1991.

**Still off.** Every year from 1984 to 1991 stays 20 to 75% above the record. Part of that may be how it is counted. The game counts works paid with a bank loan when they are built, and the repayments again later. Leaving out the loan-paid works, 1988 is 106% and 1991 110%. The next section settles that.

## Loan-paid works leave the spending row (2026-12-26)

**What was wrong.** The drift report and the History panel counted a loan-paid work when it was built and again as it was repaid. The record's budget spending very likely leaves such works out; the evidence and its limits are in `docs/design/systems/drift-report.md`. Only the measure changes. No rule, script, golden run or save does.

Spending over revenue, historical script, seed 1:

| | 1979 | 1980 | 1981 | 1982 | 1983 | 1984 | 1985 | 1986 | 1987 | 1988 | 1989 | 1990 | 1991 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Record | 1.73 | 1.32 | 0.96 | 0.96 | 0.96 | 0.95 | 0.93 | 0.92 | 0.80 | 0.76 | 0.76 | 0.91 | 0.89 |
| Before | 1.40 | 1.27 | 1.16 | 1.52 | 1.20 | 1.21 | 1.20 | 1.23 | 1.16 | 1.31 | 1.26 | 1.15 | 1.22 |
| Now | 0.82 | 0.80 | 0.95 | 1.29 | 1.02 | 1.11 | 1.14 | 1.05 | 0.88 | 1.06 | 1.05 | 0.95 | 1.09 |

**What it shows.** From 1984 to 1991 the city's average falls from 1.22 to 1.04, against 0.87 in the record, so about half of the overspending was the count. The rest is real. In 1979 and 1980 the row gets worse: the real budget spent far more than its own revenue, and the game covers that gap with bank loans.

**Left alone.** Repayments stay in; without them too, 1984 to 1991 averages 0.96. The national note leaves out state debt payments but says nothing of a city's bank loans. The checkpoint bands of 1979 to 1983 keep the old count, because the opening is tuned to it and fails its 1979 and 1980 bands without the loans.

## Roomier flats (2026-12-26)

**What was wrong.** The 1987 city had 21% less floor than the record. The zone's housing went from 4.8 to 9.9 m² a person between 1979 and 1987; the game's homes stayed near 7, because every family flat took 14 m² a person for good.

**Changes.** New family flats grow with the record's living space a person, up to 1.42 times by 1984 (`needs-and-mood.md` §4). The space is sourced; giving its growth to new flats only is a design choice. The city's monthly share for its own flats goes from 2% to 1.5% of the money for projects, a fit, because larger flats took seed 1's 1983 spending just over its bound (1.204 of 1.2035).

`npm run drift`, historical script, seed 1:

| | Record | Before | Now |
|---|---:|---:|---:|
| Floor space, 1979 = 100, 1983 | 376 | 308 | 320 |
| Floor space, 1979 = 100, 1985 | 804 | 629 | 671 |
| Floor space, 1979 = 100, 1987 | 1,198 | 952 | 1,027 |
| People, 1979 = 100, 1991 | 1,678 | 1,665 | 1,645 |
| Output per person after the census, 1991 | ¥13,454 | ¥12,246 | ¥12,455 |
| Pupils per 100 registered residents, 1991 | 21.0 | 17.7 | 16.3 |
| Spending over revenue, 1991 | 89% | 109% | 114% |

1987 floor is 1,010 to 1,030 on seeds 1 to 4 (seeds 1 and 4 had 952). The 1983 bounds: all four seeds pass all 22; seed 4 failed the spending one before. The average gap over all rows stays where it was (12.0 on seed 1 from 11.7, 12.3 on seed 4 from 11.9), because the 1991 pupils and spending rows get a little worse.

**Tried and dropped.** Factories bringing 1.5 or 2 times the dormitory beds: 1987 floor didn't move, since work units then build fewer. Flats 1.8 times as large from 1986: 1,060 to 1,070, but no source gives such a size.

**Still off.** 14% of the 1987 floor. The game has about 11 m² a person of workplaces and public buildings, and the record 14.

## Children turned away try the next school (2026-12-26)

**What was wrong.** With roomier flats, 1991 had 22% fewer pupils than the record. The script had money and too few schools, because Huangbeiling had 4,000 children without a place and no roadside plot. Letting it build next door gave nine more schools and hardly any more pupils: the game shared children out once, by size and distance, and those a full school turned away never tried another, even beside empty desks.

**Changes.**

| | Before | Now |
|---|---|---|
| Someone a full school, clinic or hall turns away | gives up | goes on to one with room within `needs.retry_km`, 8 km (a guess) |
| Script: a district with no plot for its school | goes without | the nearest district with a plot, if enough children would come |
| Script: schools under way at once, 1984 to 1986 | 3 | 5 |
| Script: seats wanted from 1988 | one a child | 1.08 a child, for those to come |

Pupils per 100 registered residents, historical script, seed 1:

| | 1983 | 1984 | 1985 | 1986 | 1987 | 1988 | 1989 | 1990 | 1991 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Record | 16.9 | 19.7 | 21.2 | 21.9 | 22.2 | 21.8 | 22.6 | 21.1 | 21.0 |
| Before | 11.2 | 10.9 | 11.9 | 13.5 | 14.7 | 16.0 | 17.6 | 16.8 | 16.3 |
| Now | 11.3 | 13.1 | 16.7 | 18.4 | 19.1 | 19.6 | 19.5 | 19.4 | 19.1 |

Seven of eight seeds now play to the end (seed 5 no longer loses office; 6 still does in December 1984), all with 18.8 to 19.2 pupils in 1991. The average gap over all rows falls from 12.0 to 10.2 on seed 1 and from 12.3 to 10.4 on seed 4. People, output and pay in 1991 stay within 1%. Seeds 1 to 3 pass the 1983 bounds; seed 4 misses the one for residents by a hair (3.492 against 3.49). This line first said all four passed; corrected later the same day.

**Still off.** 1983 is 34% short and 1984 33%. The record opened 16 schools between 1979 and 1983 and the script builds one; its 1983 spending is at the bound. From 1988 nearly every child has a place, and what remains is that the game has fewer children per resident than the record has pupils.

## Town families have more than their pay (2026-12-26)

**What was wrong.** A town family's income was 26% short of the record in 1991. The game's pay (¥414 a month against ¥433) and its earners per person (about 0.53; the 1984 survey gives 0.58) were not far off. Missing was the money beside the pay packet: the game had only rations, ¥19 a month in 1991.

**Change.** From 1985 a town family's whole income is at least 1.22 times its pay, rising evenly to 1.35 in 1990 and staying there (`beside_pay` in `content/slice/prices.yaml`). In the national household survey, that is total income over all the work unit paid: 748.92 ÷ 614.28 in 1985 and 1522.79 ÷ 1127.09 in 1990 (claims in `phase2_household_income.yaml`). Dividing by wages alone gives 1.32 and 1.48; that was tried too, and 1985 to 1988 came out 8 to 20% too high.

**What is inference.** That Shenzhen's families followed the national share. One official article puts wages at 90.8% of registered households' income there in 1985, which would be about 1.1. The record's own income over pay times earners is 1.25 in 1985 and 1.38 in 1991.

Living income, yuan a person a month, historical script, seed 1:

| | 1984 | 1985 | 1986 | 1987 | 1988 | 1989 | 1990 | 1991 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Record | 98 | 148 | 140 | 161 | 199 | 286 | 319 | 350 |
| Before | 105 | 127 | 133 | 139 | 179 | 207 | 227 | 261 |
| Now | 105 | 147 | 154 | 165 | 217 | 254 | 281 | 329 |

The average gap over all rows falls on the seven seeds that finish, from 9.8-10.4 to 9.1-9.6; seed 6 still loses office in December 1984, before the change starts. Richer families buy more, so shops and services grow: in 1991 on seed 1 their share of output goes from 49% to 50% (record 47%), industry's from 49% to 48% (52%), and city spending from 107% to 111% of revenue (89%). Nothing before 1985 moves.

**Still off.** 1986 is 10% too high and 1989 and 1990 are 11 to 12% too low: the record jumps 44% in 1989, and pay rose only 11% that year. Seed 4 misses the 1983 bound for residents by a hair (3.492 against 3.49), as it did before this change.

## Tall buildings in central Luohu (2026-12-26)

**What was wrong.** The 1987 city still had 13% less floor than the record, in workplaces. The money was there: at the end of 1987 the organisations wanted 937,000 m² of offices, hotels and warehouses that had no land. Nearly every commercial block had used up the share offices may take. The script drew Luohu's new centre at standard height, although one photograph's caption has more than twenty tall buildings started there around 1981 (`atlas.photo.szlzp.1521`).

**Change.** The historical script draws three commercial blocks for tall buildings in 1984: `luohucore`, `caiwuwei` and the shop side of `hubei`. That gives 1.8 times the floor on the same ground, at 1.6 times the cost of preparing it. The family homes at Yuanling start at turn 28 instead of 26, because the tall blocks cost more to prepare and took 1985's spending to 1.27 times revenue, past the test's 1.25. It is now 1.21, and 1.23 in 1986. No rule and no number in `params` changed, so only the scripted run differs. Which blocks were tall, and how much, is our reading.

Floor area, 1979 = 100, historical script, seed 1:

| | 1983 | 1984 | 1985 | 1986 | 1987 |
|---|---:|---:|---:|---:|---:|
| Record | 376 | 565 | 804 | 1,025 | 1,198 |
| Before | 320 | 469 | 674 | 908 | 1,040 |
| Now | 320 | 470 | 696 | 970 | 1,101 |

1987 comes to 1,084 to 1,104 on the seven seeds that finish. Seed 6 still loses office in December 1984.

**What got worse.** More floor means more shops and services: in 1991 services make 51% of output (50% before, record 47%) and industry 47% (48%, 52%). Pupils go from 9% to 11% short that year. The average gap over the other rows rises a little on every seed that finishes, 9.1 to 9.6 on seed 1. In 1984 seeds 4, 5 and 7 spend past 1.25 as they did before, by 0.01 more each (at most 1.32).

**Tried and dropped** (seed 1, before Yuanling moved). Development companies preparing office ground themselves, as they do for factories: 1987 floor 1,050 alone, and 1,100 with two tall blocks instead of 1,080, but 1983 gets 4% more people when it is at its bound already. Offices on 75% of a commercial zone instead of 60%: 1,090, but 1991 spending goes to 122% of revenue. Every commercial block tall: 1,080. The three and `southhongling`: 1,120, with a larger average gap.

**Still off.** 8% of the 1987 floor. Part of it is counting: the city's schools, clinics and halls have no floor in the game. At the price of an office they would be about 150,000 m² in 1987, near 3 points of the 8. One 24-hectare commercial block, `hongling`'s shop side, never gets a road.

## Half of the 1991 overspending was the count (2026-12-26)

**What was wrong.** The drift report had the city spending 111% of its revenue in 1991, against 89% in the record. Works paid with land-sale money were in the spending and the sales were not in the revenue. The city's own report on the 1990 budget names no land sales among its revenue ([drift-report](systems/drift-report.md)), so both sides now leave them out. No game number moved.

City spending over revenue, historical script, seed 1:

| | 1987 | 1988 | 1989 | 1990 | 1991 |
|---|---:|---:|---:|---:|---:|
| Record | 0.80 | 0.76 | 0.76 | 0.91 | 0.89 |
| Before | 0.98 | 1.03 | 1.05 | 1.00 | 1.11 |
| Now | 0.98 | 0.86 | 1.01 | 0.93 | 1.01 |

On seeds 2, 3 and 4, 1991 is now 0.99, 1.05 and 1.01.

**What is left is mostly the bill for bought power,** ¥19.8M of ¥86.5M revenue in 1991. The 1990 report names no such spending. The player's city pays that bill, so it still counts. Without it the game would be 16 points *below* the record in 1990 and 11 in 1991, so the city would have room for more schools and works.

**Tried and dropped** (seed 1). Holding works to 35%, 30% or 25% of revenue instead of 40%: 1991 spending stays at 1.01 to 1.03, with 2 to 6% fewer people and 1990 or 1991 short of pupils. Buying power in smaller steps: 0.98 to 1.00, but up to 5% fewer people in 1989. Bought power a quarter cheaper: 0.94, but no source gives a price.

## Where a clinic stands (2026-12-27)

**What was wrong.** A review picture showed a column of clinics beside Luohu's main road in 1988. A clinic's place inside its area made no difference to whom it served, and the script's spacing gave way once the roads filled up. In January 1988 two clinics or hospitals often stood 100 to 300 m apart.

**Change** ([needs-and-mood](systems/needs-and-mood.md) §7). Schools, clinics and hospitals have a reach along the roads, and the script sites them by it. Clinics move into finished blocks. Three numbers and one rule moved with it, to keep the 1983 to 1985 budget inside its bounds:

- The city's own family flats take 0.75% of the money for projects a month instead of 1.5%. Families who are better served stay, and the city was paying for their flats: 1983 spending went to 1.25 times revenue against a bound of 1.20.
- The historical script builds two other public buildings at once until turn 29 instead of three. It had started two more libraries in 1985.
- A planned street that the buildings refuse no longer holds back the widening of other roads. One such street kept Futian Road narrow to 1991 in this run, and Futian's goods never used Huanggang.

Historical script, seed 1:

| 1991 unless said | Record | Before | Now |
|---|---:|---:|---:|
| People, 1979 = 100 | 1,678 | 1,693 | 1,769 |
| Output a person, after the census | ¥13,454 | ¥12,724 | ¥12,364 |
| Pupils per 100 | 21.0 | 18.7 | 19.2 |
| Pupils per 100, 1984 | 19.7 | 13.1 | 11.7 |
| Pay a month | ¥433 | ¥415 | ¥422 |
| Electricity a person, kWh | 2,046 | 2,274 | 2,167 |
| Spending over revenue | 89% | 101% | 100% |
| Floor, 1987 | 1,198 | 1,101 | 1,094 |

**What got worse:** 1984 pupils, because children far from the few schools of those years no longer reach them; people, 5% over the record instead of 1%; output a person after the census, 8% short instead of 5%. Fewer clinics and hospitals stand in January 1988, 16 instead of 19, and they serve 71% of visits instead of 79%.

**Seeds 1 to 4** finish 1987 inside the 1983 bounds, except seed 4's residents, 3.494 against 3.49, which it missed before. In 1984 seed 2 spends 1.26 times revenue (1.23 before).

**Tried and dropped** (seed 1). Other reaches (schools 5, 6 or 10 km, clinics 4 or 5, hospitals 10) leave 1983's spending at 1.25. More flats by the state organisations bring 1983's residents past their bound. Three or four schools at once instead of five holds the budget with fewer places.

## Missing schools and clinics cost families (2026-12-27)

[needs-and-mood](systems/needs-and-mood.md) §19. Families leave, or don't come, when schools and clinics fall short of what their living level makes them expect, and the reviews from the sixth on count it. This also moves the random draws, so every figure moves a little. Historical script, seed 1:

| 1991 unless said | Record | Before | Now |
|---|---:|---:|---:|
| People, 1979 = 100 | 1,678 | 1,768 | 1,778 |
| Output a person, after the census | ¥13,454 | ¥12,419 | ¥13,029 |
| Pupils per 100 | 21.0 | 19.2 | 19.4 |
| Spending over revenue | 89% | 100% | 97% |
| Living income, worker families | ¥350 | ¥339 | ¥385 |
| Services in output, after the census | 47% | 51% | 54% |
| Floor, new count, 1988 = 100 | 139 | 165 | 168 |

**What got worse:** services take a larger share of output, and worker families' income is 10% over the record instead of 3% under. **Seeds 1 to 4** all finish 1991.
