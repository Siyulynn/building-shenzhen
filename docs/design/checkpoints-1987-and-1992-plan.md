# Building the 1987 and 1992 Checkpoints (Like the 1984 Checkpoint)

**Status:** architectural & research blueprint (updated 2026-12-25 with Tier-A 1991–1992 yearbooks, Landsat 5 scenes, and narrative/sensitivity guides). **Builds on:** [r12-core-basin.md](r12-core-basin.md) (1984 checkpoint), [phase2-1985-1992-statistics-and-facts.md](../research/phase2-1985-1992-statistics-and-facts.md) (Tier-A 1979–1992 data), [population-and-needs.md](systems/population-and-needs.md), [traffic-and-logistics.md](systems/traffic-and-logistics.md), [landmarks.md](landmarks.md). The chapter guide and the sensitive-content guide are drafted and kept outside this repository for now.


**Read with** the [review against the running game](checkpoints-review.md): it corrects the build order and says what the game can do today. Every figure below is unverified by a person.

---

## 1. What Makes a "1984-Style Checkpoint" in This Codebase

The January 1984 checkpoint (`checkpoint.1983q4`) is not just a date—it is a **7-layer vertical artifact** spanning evidence, spatial maps, `sim-core`, CLI calibration, UI saves, and the 3D atlas:

| Layer | 1984 Implementation | What Each New Checkpoint Needs |
|---|---|---|
| **1. Evidence & Calibration Bands** | `content/slice/checkpoint_1983q4.yaml` + Tier-A claims (`phase1_statistics.yaml`) | `checkpoint_1987q4.yaml` (end-1987) and `checkpoint_1991q4.yaml` (end-1991, plus an intermediate `1990q4` Tier-A check) |
| **2. Playable Areas & Land Cover** | `content/slice/areas.yaml` (Areas 1–7 playable; 8–9 card-only) + `slice_landcover.json` | Unlock Futian + OCT (Checkpoint 2), then Nanshan/Shekou + updated western shoreline reclamation (Checkpoint 3) |
| **3. Design Map & Reference Overlay** | `core-basin-design-grid.json` + `core-basin-plan-roads.json` → `pipeline/m3d_historical_zones.py` → `data/starts/slice_historical_zones.json` + `designPlan.ts` | Per-checkpoint design-map phases (`built`, `graded`, `reserved`, `farm`, `context`, straight-cell `plan-roads`) for **1987** and **1992** |
| **4. Historical Programme & Policies** | `HISTORICAL_DESIGN` & `HISTORICAL_PLAN` in `policies.ts` + `mapPlan.ts` | Multi-chapter continuation programme (Turns 0–20 → 21–35 → 36–51) + contrasting policies (export-first, liveability/SoL-first, cautious) |
| **5. Closing Event & Verdict** | Jan 1984 visit (`events.yaml`) + `verdict.ts` + `summary.ts` + `apps/cli/src/report.ts` | Dec 1987 First Land Auction handoff scorecard + Jan 1992 Southern Tour closing verdict (covering SoL & traffic alongside GDP/fiscal) |
| **6. Bundled Loadable Save** | `npm run save:1984` (`apps/cli/src/save1984.ts`) → `data/saves/shenzhen-1984-01-checkpoint.json` loadable in 2D & 3D from the main menu | `shenzhen-1987-12-checkpoint.json` and `shenzhen-1992-01-checkpoint.json` (plus deterministic continuation parity test across the 1987 boundary) |
| **7. Optional 3D Bookend Atlas** | `apps/snapshot-3d/municipal-epochs.json` (`opening`, `baseline`, `visit`) + `epochs.ts` | Generalized epoch keys (`checkpoint_1987`, `checkpoint_1992`) + Wave 2/3 landmarks from [landmarks.md](landmarks.md) |

---

## 2. What Checkpoint 2 Looks Like — December 1987 ("Go West, 1984–87")

### 2.1 Timeline & Closing Anchor
- **Span:** End of **1987-Q4** (Month 108 / Turn 36 from `1979-01`; or 16 quarterly turns starting directly from the bundled `1984-01` checkpoint save; followed by 16 turns / 48 months to Jan 1992 = 52 turns / 156 months total. *Note:* `population-and-needs.md` and `traffic-and-logistics.md` also note the alternative `1987-01` 32Q + 20Q split; align both specs to `1987-Q4` [First Land Auction] once Stage 4 begins).
- **Closing Anchor:** **1 December 1987 — First Public Land Auction** (`8,588 m²` sold for ¥5.25m), opening paid land transfer as a new fiscal engine and marking the end of the post-1984 credit-tightening chapter.
- **Role:** A **mid-campaign save boundary** (players can inspect their 1987 scorecard and continue seamlessly into 1988–92, or start Chapter 3 directly from the bundled Dec 1987 save).

### 2.2 Spatial & Urban Picture (What Changed on the Map Since Jan 1984)
Grounded in `sz_stats_1979_1985` pp.136–137 (the 6 industrial zones & 21 residential estates), `sz_stats_1986_1990` pp.15, 499 (`48 km²` SEZ built-up area by 1987), and *规划探索：深圳市中心区城市规划实施历程 (1980–2010)* (pp.44–55):

- **Playable Areas Opened (beyond Areas 1–7):**
  - **Futian East & Central** (OSM subdistrict proxies: `南园`, `福田`, `华富`, `梅林`, `沙头`, `香蜜湖` — matching the 1990 Futian subdistrict list on `sz_stats_1986_1990` p.15, minus `园岭` which is already in Area 7).
  - **Overseas Chinese Town / Shahe** (`沙河`, founded Nov 1985, linking Futian west toward Nantou).
  - **Still Card-Only:** Shekou (`蛇口`, `招商`) and Nantou (`南头`), competing as western neighbours until the 1990 Nanshan merger.
- **Design Map Zones — Built by Dec 1987:**
  - *Industry:* **Shangbu** fully built (140 ha), **Bagualing** fully built (107 ha, 52.8万 m² — larger than Shangbu by end-1985!), **Shuibei** built (80 ha — was retained farmland in Jan 1984!).
  - *Housing:* **Yuanling** (60 ha), **Baishaling** (80 ha — major new Futian residential block), **Xiabumiao** (23 ha), **Binhe** (18.5 ha), **Nanyuan** (6.4 ha), **Huaxin / Huangmugang**, plus eastern estates **Buxin** (55.6 ha), **Bilang Garden** (41.8 ha), **Yijing Garden** (27.8 ha).
  - *Commercial & Landmarks:* **Guomao Tower** completed (Dec 1985), **Luohu Joint Inspection Terminal** (1985), **Tongjian Towers** (1985), **Shenzhen Sports Stadium** (1985), **Shenzhen Science Museum** (1987), **Old Shenzhen Library** (1987), **Xiangmihu Resort** (1985), **Guangzhou–Shenzhen Double-Track Railway** (1987).
- **Design Map Zones — Graded / Under Construction in Dec 1987:**
  - **Chegongmiao Industrial Zone** (breaking ground 1985–87), **OCT / Shahe** initial infrastructure & factories, **Huanggang Border Crossing** (construction started May 1985), **Grand Theatre** & **Old Museum**, **Development Center** (43F steel tower, 1987–88), **Shenzhen University** permanent campus (first graduating class of 1,028 in 1987!).
- **Design Map Zones — Explicitly Reserved / Unbuilt (`reserve`):**
  - **Futian Central District (Lianhua Hill South CBD):** After the city cancelled the 1981 Hong Kong Hopewell joint-development deal in **1986** (*规划探索* p.44), the future CBD stayed explicitly reserved as conceptual/open land in 1987!

### 2.3 End-1987 Calibration Targets (`checkpoint_1987q4.yaml`)
Every major figure below is **already `sourced` from Tier-A `sz_stats_1986_1990`** (pending human verification):

| Band / Measure | End-1987 Target (Tier-A `sz_stats_1986_1990`) | Scope & Notes |
|---|---:|---|
| **Population (Total / Reg / Temp)** | City `115.44万` (`55.60` / `59.84`) · **SEZ `59.96万` (`28.69` / `31.27`)** | Luohu `29.66万`, Futian `18.88万` (`9.45` reg / `9.43` temp); Nanshan `11.42万` still outside playable map |
| **Nominal GDP** | City `¥47.49亿` · **SEZ `¥35.89亿`** | City split: Primary `4.65亿` / Secondary `20.74亿` / Tertiary `22.10亿` (tertiary > secondary!) |
| **Fiscal (`spending / revenue`)** | Revenue `¥7.69亿` / Expenditure `¥6.97亿` (**ratio `0.91`**); the 1993 yearbook prints revenue `¥8.75亿` (ratio `0.80`), which the calibration targets use. Use one book for both years of any growth figure | Tighter credit era; tests whether player survived post-grant cliff without runaway arrears |
| **Standard of Living (Stage 1)** | Urban living income `¥160.57/person/mo`; Engel **`54.3%`**; CPI `1984→1987` = **`×1.49`** | Colour TVs `86`, Fridges `87`, Washing machines `83`, Bicycles `182` per 100 HH |
| **Transit & Logistics (Stage 2)** | SEZ built-up `48 km²`; Roads `208 km`; **Buses `239`** (`24` lines, `9,068万人次`); Rail pax `604万` | Tests real East–West Shennan commute & bus lines once Futian opens |
| **Ports & Power** | Total ports `485.40万t` (Shekou `140`, Chiwan `220`); SEZ electricity `9.23亿 kWh` (res `1.35亿`) | Card-only western ports for trade comparison; SEZ residential power rises with TVs/fridges |
| **Exports & Foreign Capital** | Exports (Trade Bureau): City `$14.14亿` / SEZ `$12.97亿` (Customs SEZ `$20.35亿`); Actual foreign capital `$4.04亿` (direct FDI `$2.74亿`) | Tier-A `sz_stats_1986_1990` pp.404–409 |
| **Higher Education & Facilities** | Higher-ed enrollment `4,330`, **graduates `1,028`**; SEZ hospitals `14`, middle schools `21`, libraries `3` | Validates optional Shenzhen University & Stage 1 facilities |

**Design bands (`checkpoint_1987q4.yaml`):**
- `two_strategies_diverge`: Export-first vs. Liveability/Culture-first runs end 1987 with clearly distinct SoL, skilled share, cultural/school stock, and fiscal obligations.
- `futian_commute_active`: Cross-area commuting and bus ridership between Luohu/Shangbu and Futian are non-trivial (`> 20%` of Futian jobs filled across area boundaries).
- `credit_tightening_squeeze`: 1986 retrenchment visibly slows building starts or forces prioritization among roads, cultural facilities, and Shenzhen University.

---

## 3. What Checkpoint 3 Looks Like — January 1992 ("One City, 1988–92")

### 3.1 Timeline & Closing Anchor
- **Span:** End of **1991-Q4** (Month 156 / Turn 52 from `1979-01`; 16 turns from `1988-01`).
- **Closing Anchor:** **January 1992 — Deng Xiaoping's Southern Tour (南巡)** (inspecting Guomao Tower, Fairy Lake, Shekou — bookending the January 1984 visit).

### 3.2 Spatial & Urban Picture (What Changed Since Dec 1987)
- **Playable Areas Opened ("One City"):**
  - **Nanshan District merges into playable city (1990):** Areas 8 (`蛇口`, `招商`) and 9 (`南头`) convert from `card_only` to `playable`, joined by `南山`, `粤海` (Houhai / SZU), `西丽`, and `水湾` (`sz_stats_1986_1990` p.15). *Per `living-city-review.md` §5, existing Shekou/Nantou residents, firms, port assets, and debt transfer explicitly from the outside-area account so coverage change is never confused with organic growth.*
  - **New External Logistics Hubs:** **Huanggang Road Crossing** (freight Dec 1989, passenger Aug 1991), **Mawan Port** (Oct 1990), **Shekou Container Terminal** (Aug 1991), **New Shenzhen Railway Station** (Oct 1991), and **Shenzhen Huangtian Airport** (Oct 1991, north-west Bao'an corridor).
  - **Dated Reclamation Shoreline:** Western coast (Shekou, Chiwan, Mawan, Houhai) and Shenzhen Bay reclamation updated from 1987/1991 Landsat 5 imagery (remember: *Pinghu–Nanshan railway didn't open until 1993–94*, so western ports dump 100% of container truck traffic onto the East–West road spine!).
- **Design Map Zones — Built by Jan 1992:**
  - Continuous East–West SEZ urban belt (`69 km²` by end-1990, ~`75+ km²` by end-1991): Luohu CBD (**Development Center 1988**, **Shenzhen Stock Exchange Dec 1990**, **1991 New Station**), **Huaqiangbei** shifting from factories to electronics retail (**SEG Market Mar 1988**), **Chegongmiao** industrial/tech park, **Eight Cultural Facilities** finished (**Grand Theatre May 1989**, **Old Museum Nov 1988**), **OCT** (**Splendid China Nov 1989**, **Folk Culture Village Oct 1991** — major Shennan Road leisure traffic!), **Shekou / Chiwan / Mawan / Nanyou** industrial & port cluster, **Shenzhen University** active campus.
- **Design Map Zones — Graded / Requisitioned in Jan 1992:**
  - **Futian Central District (CBD):** Large-scale land requisition completed in **1990** (*规划探索* p.66) and municipal road grid starting in 1991–92 (still unbuilt high-rises until 1996+).
  - **Futian Free Trade Zone (福田保税区):** Approved by State Council in **1991**, initial grading beside Huanggang.

### 3.3 End-1990, End-1991 (Checkpoint 3) & End-1992 (Post-Tour) Tier-A Targets (`checkpoint_1991q4.yaml`)
All figures below are now **Tier-A `sourced`** from `sz_stats_1986_1990`, `sz_yearbook_1991`, `sz_yearbook_1992`, and `sz_yearbook_1993` (pending human sign-off to `verified`). End-1991 is the exact production close before the **January 1992 Southern Tour**; End-1992 is included as a post-Tour boom reference (including the 1992 SEZ rural urbanization).

| Measure | End-1990 (Tier-A) | **End-1991 — Checkpoint 3 (Tier-A)** | End-1992 Post-Tour Ref (Tier-A) | Notes & Vintages |
|---|---:|---:|---:|---|
| **Population (City / SEZ)** | City `201.94万` · **SEZ `100.98万`** | City **`238.53万`** (`73.22` reg / `165.31` temp) · **SEZ `119.80万`** (`43.21` / `76.59`) | City `260.90万` · **SEZ `122.01万`** (SEZ farming residents: blank in the book, not zero) | 1991 SEZ districts: Luohu `51.65万`, Futian `36.40万`, Nanshan `31.75万`; Bao'an `118.73万` (`yb92` pp.177–178) |
| **Nominal GDP (Pre-Tertiary Census)** | City `¥135.86亿` · SEZ `¥107.20亿` | City **`¥174.82亿`** · **SEZ `¥135.50亿`** | — | Continuous with 1979–89 accounts (`yb92` p.168) |
| **Nominal GDP (Post-Tertiary Census)** | City `¥144.82亿` · SEZ `¥116.56亿` | City **`¥206.34亿`** · **SEZ `¥161.18亿`** | City **`¥284.96亿`** · SEZ `¥222.86亿` (`+33.2%` real) | Tracked in `conflict.phase2.gdp_services_census.1990_1991` (`yb93` p.44) — declare vintage, never average. The census raised 1990 and 1991 only: use the old series to 1991, or the new one from 1990, and never join old 1989 to new 1990 |
| **Fiscal Revenue / Spending (City)** | `¥21.70亿` / `¥19.81亿` | **`¥27.33亿` / `¥24.30亿`** (SEZ `¥24.64亿` / `¥22.08亿`) | `¥42.96亿` / `¥42.00亿` | Within-budget totals (`yb92` p.384; `yb93` pp.322–324) |
| **Exports (Trade Bureau / Customs)** | `$29.96亿` / `$81.52亿` | **`$34.46亿` / `$98.62亿`** (SEZ `$26.80亿` / `$55.96亿`) | `$50.97亿` / `$120.00亿` | Actual foreign capital: 1990 `$5.19亿`, **1991 `$5.80亿`**, 1992 `$7.15亿` |
| **SoL, CPI & Durables** | Living exp `¥305.92`; Engel `47.1%`; Xiaokang **`88.13` vs Nat `65.16`** | Living exp **`¥347.99`**; Engel **`43.9%`**; CPI **`+3.0%`** (Services **`+15.4%`**); AC **`43/100 HH`**, VCR `42` | Living exp `¥419.54`; Engel `42.3%`; CPI `+7.3%`; AC `51/100 HH` | Formal avg annual wage: 1990 `¥4,304`, **1991 `¥5,016`** (SEZ `¥5,200`), 1992 `¥5,931` (`yb93` p.434) |
| **Transit, Roads & Ports** | Built-up `69 km²`; Buses `406` (`30` lines); Ports `1,292.5万t` | Built-up **`72 km²`**; Roads **`288 km`**; **Buses `713`** (`35` lines, `24,165万人次`); **Ports `1,562.6万t`** (Shekou `565`, Chiwan `426`, Mawan `95`) | Built-up `75 km²`; Buses `792` (`41` lines); Ports `1,956万t`; Border crossings `4,648万人次` | Massive 1991 bus surge (`+75.6%`), 37 bridges, 3,143 taxis; city electricity `47.22亿 kWh` (SEZ `27.21亿`, total use; the 1987 figure is electricity sold, which was `24.5亿` in 1991) |
| **Education & Health** | Higher ed `3,964` (`1,334` grads); Hosp `38` / Clinics `291` | Higher ed **`3,779`** (`1,191` grads); Primary `118,460`; Hosp **`41`** (SEZ `19`) / Clinics **`293`** | Higher ed `3,653`; Hosp `45` (SEZ `23`) / Clinics `326` | Plus `1990-02-04` State Council Nanshan/Futian/Luohu merger (`sz_yearbook_1991` p.10) |

---

## 4. Concrete Work Required to Build Both Checkpoints

### 4.1 Codebase Generalization (The 8 Hardcoded 1984 Seams to Refactor)
From our audit of `sim-core`, `pipeline/`, `apps/cli`, `apps/slice-ui`, and `apps/snapshot-3d`:

1. **Multi-checkpoint calibration (`packages/sim-core/src/calibration.ts`, `summary.ts`, `apps/cli/src/slice.ts`):**
   - Replace `CHECKPOINT_MONTHS = [12, 18, 60]` with dynamic derivation from a list of checkpoint band files (`checkpoint_1983q4.yaml`, `checkpoint_1987q4.yaml`, `checkpoint_1990q4.yaml`, `checkpoint_1991q4.yaml` → months `12, 18, 60, 108, 144, 156`).
   - Generalize `checkBands()` to support per-band base checkpoints (`1979 → 1983`, `1983 → 1987`, `1987 → 1991`) and add Stage 1/2 measures (`meanSol`, `engelShare`, `busRiders`, `portThroughput`, `higherEdGraduates`).
2. **Verdict & handoff scorecards (`verdict.ts`, `summary.ts`, `apps/cli/src/report.ts`):**
   - Generalize `verdict()` beyond `ended.reason === 'visit'` so Dec 1987 emits a **mid-campaign chapter scorecard** (without terminating the run) and Jan 1992 emits the **Southern Tour closing verdict** (including SoL & traffic indicators).
3. **Design-map & overlay pipeline (`pipeline/m3d_historical_zones.py`, `make-zoning-maps.py`, `designPlan.ts`):**
   - Parameterize `m3d_historical_zones.py` over a `phase` / `date` list instead of hardcoding `phases["visit"]` and fixed 1984 filenames; output `slice_historical_zones.json` keyed by checkpoint date (or per-date files) and a date-keyed `DESIGN_PLAN_ZONES_BY_DATE` export.
4. **Scenario continuation & area unlocking (`state.ts`, `events.ts`, `policies.ts`, `mapPlan.ts`):**
   - Support unlocking `card_only → playable` areas mid-campaign (with explicit asset/population/debt transfer from the outside-area account when Futian/OCT and Nanshan/Shekou join, per `living-city-review.md` §5).
   - Extend `HISTORICAL_DESIGN` / `HISTORICAL_PLAN` with 1984–87 and 1988–91 phases, and add a **save-boundary parity test**: loading `shenzhen-1987-12-checkpoint.json` and playing 16 turns must produce the exact same Jan 1992 state as an uninterrupted 52-turn run.
5. **Checkpoint save generator (`apps/cli/src/save1984.ts` → `saveCheckpoint.ts`):**
   - Generalize into a single CLI script generating `shenzhen-1984-01-checkpoint.json`, `shenzhen-1987-12-checkpoint.json`, and `shenzhen-1992-01-checkpoint.json` (wrapped in `sz-slice-ui-save` around the bumped `sz-save` version).
6. **Campaign UI (`apps/slice-ui/src/main.ts`, `menu.ts`, `views.ts`, `render.ts`, `strings.ts`):**
   - Replace single `CHECKPOINT_1984_PATH` / `menuCheckpoint1984` / `plan_1984` with a chapter/checkpoint registry (allowing players to jump into 1979, 1984, 1987, or 1992 in 2D or 3D, and toggle the matching historical reference plan overlay for the current era).
7. **3D Bookend Atlas (`apps/snapshot-3d/municipal-epochs.json`, `src/epochs.ts`, `comparison.ts`):**
   - *(Optional/parallel)* Extend `BuiltDate` beyond `'opening' | 'baseline' | 'visit'` to include `'auction_1987'` and `'tour_1992'`, adding Wave 2 and Wave 3 models from [landmarks.md](landmarks.md).

### 4.2 Spatial, Satellite & Policy Inputs Status

*(All 1985–1992 Tier-A statistical series AND both Tier-1 30 m Landsat 5 TM satellite scenes for Dec 1987 and Jan 1992 are now downloaded locally, SHA-256 verified, and registered in `data/evidence/`.)*

| Input | For Checkpoint | Status & Details |
|---|---|---|
| **Landsat 5 TM `1987-12-08`** (`landsat_1987_12_08`) | 1987 (`1987q4`) | **Acquired (local, public domain):** `LT05_L2SP_122044_19871208_20201014_02_T1` (WRS-2 P122/R044, Tier-1 30 m SR, RMSE `5.57 m`, `0.06%` cloud over Shenzhen SEZ, 7 days after First Land Auction). Stored in `data/raw/sources/landsat_1987_12_08/`. |
| **Landsat 5 TM `1992-01-20`** (`landsat_1992_01_20`) | 1992 (`1991q4`) | **Acquired (local, public domain):** `LT05_L2SP_122044_19920120_20200914_02_T1` (WRS-2 P122/R044, Tier-1 30 m SR, RMSE `5.71 m`, `0.07%` cloud over Shenzhen SEZ, exact date of Deng's Southern Tour visit). Shows Huangtian Airport runway, Mawan/Chiwan/Shekou/Yantian reclamation, and Futian CBD grading. Stored in `data/raw/sources/landsat_1992_01_20/`. |
| **Archival 1985–1991 street/planning maps (optional)** | 1987 & 1992 | Surveyed online sources: `txlzp.com/ditu/11758.html` (*1989 深圳鸟瞰图/交通图* — Luohu/E. Futian bird's-eye + Shekou/Shatoujiao insets; 5 free previews, 600 DPI behind ¥11.99 paywall), `zhuanlan.zhihu.com/p/851335908` (4 sectional 1984–89 district maps), `hkmaps.hk` (`1985.1` 1:20k L885 covers Luohu + S/E Futian; 1986–92 1:1k sheets clip at HK border), Wikimedia Commons (1986 Master Plan photo is book cover only). With 30 m Tier-1 Landsat 5 + existing 1984 geometry + Tier-A built-up/road totals, checkpoint map tracing is **unblocked**. |
| **Sensitive-content & chapter narrative guides (`PLAN.md` §11)** | 1984–1992+ | **Drafted:** the sensitive-content guide (covering `物价闯关`, restrained 1989 aftermath + conditional SZU beat, content-pack separation) and the chapter guide (chapter themes, period top-bar slogans, Old Liang retirement & new fictional advisors). Pending owner sign-off on exact pack boundaries. |
| **Human sign-off (`sourced` → `verified`)** | Strict compile (Phase 3) | Review `phase2_statistics_1986_1990.yaml` & `phase2_statistics_1991_1992.yaml` before promoting draft bands to Historical/strict mode. |
