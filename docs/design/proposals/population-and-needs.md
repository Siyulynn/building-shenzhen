# System spec: population, needs and talent (Stage 1)
**Status:** draft v0.1 (Roadmap to 1992, Stage 1). **Covers:** `PLAN.md` §3.2 (located pop groups, orthogonal attributes, needs, three counts) and §3.3 (labour, migration and hukou), extending `phase1-slice.md` §5, §5.2, §5.11 and §6. **Depends on:** `fiscal-and-macro.md` (payroll, service obligations, austerity), `buildings-and-construction.md` (housing archetypes, placed facilities), `leadership-and-reviews.md` (annual review indicators, scrutiny) and `traffic-and-logistics.md` (optional travel-time matrix in Stage 2).

Every number in this spec is a **starting parameter** (in `params/slice.yaml` under optional `needs` and `university` blocks) unless it cites a verified or sourced claim in `data/evidence/claims/`. Historical references below without a claim ID are **`lead` / design notes** and must receive proper source records under `docs/research/evidence-protocol.md` before entering Historical mode content.

---

## 1. Purpose
In the Phase 1 baseline, `PopGroup.mood` exists but nothing reads it, `school` adds `schoolPlaces` that no child uses, and every migrant is an interchangeable factory or construction worker. Stage 1 gives the population distinct needs and closes the loop between liveability, talent and public finance:
- **Single workers** (factory and construction migrants) want pay, beds and affordable leisure.
- **Families** (urban residents, villagers and settled migrants with children) want schools and healthcare.
- **Skilled people** (engineers, technicians, managers, graduates) also want proper housing and culture; they do not come to—or stay in—a city that offers only dormitories and factory wages.
- **A university** (Shenzhen University as an optional high-cost landmark decision) is a long-horizon fiscal bet that both attracts outside talent immediately and cultivates domestic graduates over a four-year cycle.
- **Skipping services costs people, talent and review scores; overbuilding services drains recurring revenue.**

**Non-goals:**
- simulating individual residents, households or students;
- full demographic age pyramids or mortality/fertility tables beyond a coarse `children` stock;
- modelling individual curricula, faculties or named real alumni (vignettes remain fictional composites per `PLAN.md` §1 and §11).

---

## 2. Gating and Backward Compatibility
Stage 1 is gated behind an **optional `params.needs` block** (and an optional `params.university` block), following the same pattern as `params.growth` and `params.freight` in `packages/sim-core/src/ticks.ts`:
- When `params.needs` is absent, tick step 9 (`needs`) remains a no-op, `labour` and `migration` ignore `mood` and `children`, `skilled` groups stay empty, and every calibrated Phase 1 (1979–84) golden run reproduces bit-for-bit.
- When `params.needs` is present, tick step 9 runs every month, `skilled` migration and mood feedbacks activate, and the new facilities become buildable according to tool gates (`content/slice/tools.yaml`).
- No code branches on calendar years (`PLAN.md` §6.2 Rule 3). Era unlocks (such as the university decision, hospitals, cultural facilities or service-access policies) are data-driven through events, tool gates and content files.

---

## 3. Data Model

### 3.1 Pop kinds, registration and children
Keep `POP_KINDS` compact and attach household/dependent structure as an integer stock on `PopGroup`, rather than multiplying every kind by `single × family`:

```ts
// Extends packages/sim-core/src/enums.ts
export const POP_KINDS = [
  'villager',
  'urban_resident',
  'migrant_factory',
  'migrant_construction',
  'hk_manager',
  'skilled',                 // Stage 1: engineers, technicians, cadres, white-collar staff, graduates
] as const;
export type PopKind = (typeof POP_KINDS)[number];

export const MIGRANT_KINDS = [
  'migrant_factory',
  'migrant_construction',
  'skilled',                 // pulled by skilled/services/factory vacancies + liveability + university aura
] as const;

// Extends PopGroup in packages/sim-core/src/state.ts
export interface PopGroup {
  area: number;
  kind: PopKind;
  registration: 'local' | 'nonlocal' | 'hmt';
  size: number;              // integer; invariant: size === stayedSixMonths + Σ underSix
  stayedSixMonths: number;   // integer >= 0
  underSix: Queue6;          // integer arrival cohorts (0..5 months ago)
  present: number;           // integer; 0 <= present <= size (Spring Festival)
  children?: number;         // Stage 1: integer subset of size, 0 <= children <= size (absent = 0)
  localHukou?: number;       // Stage 1: for `skilled`, integer subset holding local hukou (0 <= localHukou <= size)
  employed: Record<Sector, number>;
  wage: number;
  savings: number;
  mood: number;              // 0..1, smoothed monthly by tick step 9
  commuteMin?: number;       // Stage 2: employment-weighted one-way commute minutes (absent = 0)
  needs?: Record<NeedKind, number>; // Stage 1: last tick's per-need satisfaction in [0, 1] (for UI & telemetry)
}
```

**Conservation invariants (tested every month):**
1. `size === stayedSixMonths + underSix[0] + ... + underSix[5]` (unchanged).
2. `0 <= (children ?? 0) <= size`, always integer.
3. `0 <= (localHukou ?? 0) <= size`, always integer.
4. `labourForce(g, p) = Math.round((g.size - (g.children ?? 0)) * p.labour.participation[g.kind])` when `p.needs` is active (falls back to `g.size` when `p.needs` is absent). Children never hold jobs.
5. **Three population counts (`PLAN.md` §3.2):**
   - **Registered (户籍):** `Σ size` for `registration === 'local'`, plus `Σ (localHukou ?? 0)` for `skilled` groups that received talent hukou grants.
   - **Resident (常住):** `Σ stayedSixMonths`.
   - **Present (实际管理):** `Σ present`.

### 3.2 Household formation and child dynamics
- **Start state (`start_1979.yaml`):** `urban_resident` and `villager` carry an initial `children_share` (placeholder ~0.24) so schools and clinics have real demand from Turn 0. Factory and construction migrants start with `children = 0`.
- **Migrant family formation:** Migrants arriving via `migration.ts` arrive as singles (`children = 0`), except `skilled` inflows, which bring a configured `skilled_arrival_child_share` (placeholder ~0.12). Each month, among `stayedSixMonths` adults of a migrant group living in an area with non-dormitory rental/flat housing, a small deterministic fraction (controlled by `needs.family_formation_rate` × housing quality) transitions into family households (adding to `children`, capped at `needs.max_child_share[kind] * stayedSixMonths`).
- **Departures (`leave()`):** When `n` people leave a group, `children` scales down proportionally (`min(children, round(n * children / size))`) before updating `size`, preserving `0 <= children <= size`.

### 3.3 Facilities, areas and policy levers
```ts
export const NEED_KINDS = ['pay', 'housing', 'school', 'health', 'leisure', 'culture'] as const;
export type NeedKind = (typeof NEED_KINDS)[number];

export const FACILITY_KINDS = [
  'school',           // 小学/中学: schoolPlaces (already in Phase 1)
  'clinic',           // 诊所/社康: clinicVisits (cheap, local catchment)
  'hospital',         // 医院: larger clinicVisits + higher acuity multiplier (larger catchment, high upkeep)
  'park',             // 公园: leisureCap (also fed by designated protected `park` zones like Lizhi Park)
  'market',           // 农贸市场/商业街: leisureCap (everyday affordable leisure & shopping for workers)
  'library',          // 图书馆: cultureCap (mid-tier culture, modest upkeep)
  'cultural_center',  // 文化设施/大剧院: cultureCap (high-tier culture, prestige & review bonus, steep upkeep)
] as const;
export type FacilityKind = (typeof FACILITY_KINDS)[number];

// Extends SliceArea.facilities in packages/sim-core/src/state.ts
export interface AreaFacilities {
  schoolPlaces: number;
  clinicVisits: number;
  policePosts: number;
  leisureCap?: number;     // Stage 1: parks, markets, shops
  cultureCap?: number;     // Stage 1: libraries, cultural facilities, university campus spillover
}

// Policy lever for municipal service eligibility (PLAN §3.2)
export const SERVICE_ACCESS_LEVELS = ['local_only', 'permit_holders', 'all_residents'] as const;
export type ServiceAccess = (typeof SERVICE_ACCESS_LEVELS)[number];
```

**How facilities enter stock and finance:**
- Every facility is placed on the map via existing `place_structure` (`works.ts`) with `kind: 'facility'`, requiring a playable cell, road attachment, construction units, capital budget and (when completed) permanent monthly `payroll`, `service` and `maintenance` obligations in `fiscal.ts`.
- **Designated parks (such as Lizhi Park, R13 C2):** a `protected` zone of `use: 'park'` automatically contributes `cellCount * leisure_per_park_cell` to its area's `leisureCap` without double-counting.
- **Commercial shops:** completed `shop_market` floor contributes a modest baseline to `leisureCap` (markets and tea houses), so organic commerce partly relieves worker leisure pressure while dedicated parks/markets still matter.
- **Action added to `PlayerAction`:** `{ type: 'set_service_access'; level: ServiceAccess }` (gated by `params.needs` and tool gates).

### 3.4 University state (Shenzhen University landmark)
The university is an **optional high-cost landmark decision** (offered via an event card once its prerequisite unlock fires, or buildable via a dedicated landmark/project action once unlocked). It is never mandatory; building it early (e.g. 1983–84) is a deliberate trade-off against the provincial grant cliff.

```ts
export interface UniversityState {
  id: string;                     // e.g. 'landmark.shenzhen_university'
  area: number;                   // playable area where campus is sited
  cell?: number;                  // optional anchor cell on the 100 m grid
  stage: 'building' | 'active' | 'paused';
  workDone: number;
  workTotal: number;
  seats: number;                  // total enrolled capacity across 4 cohorts (e.g. 2,000–4,000)
  cohorts: [number, number, number, number]; // integer students in Year 1..Year 4
  graduatesTotal: number;         // cumulative graduates produced
  graduatesRetained: number;      // cumulative graduates who stayed as `skilled` in Shenzhen
  talentCapital: number;          // accumulated innovation/entrepreneurship spillover stock
}
```
`GameState` gains optional `university?: UniversityState` (absent until approved/built, zero impact on older saves).

---

## 4. Tick Step 9 (`needs`) Algorithm

Tick step 9 runs deterministically every month after `migration` (step 8) and before `traffic` (step 10) / `finance` (step 11). It consumes **no RNG draws** (all splits use `largestRemainder` and closed-form functions).

### 4.1 Step 1 — Effective supply per area
For each playable area `a`, compute effective capacity for `school`, `health`, `leisure`, `culture`:
- Apply last month's municipal austerity drag (`austerityFactor = 1 - fiscal.austerity`) to municipal facilities (`school`, `clinic`, `hospital`, `library`, `cultural_center`, `university`). Parks and commercial shop leisure decay at a smaller maintenance factor (`1 - 0.5 * fiscal.austerity`).
- If `university?.stage === 'active'`, add `params.university.culture_spillover` to the university area's `cultureCap`.

### 4.2 Step 2 — Demand and eligibility per group
For each `PopGroup` `g` in area `a` with `g.size > 0`:
- **Eligibility mask `elig(g, need)`:**
  - `school`: `1` for `registration === 'local'` (and `skilled` with `localHukou`). For `nonlocal`: `0` under `local_only`, `stayedSixMonths / size` under `permit_holders`, `1` under `all_residents`.
  - `health`: `1` for locals; under `local_only`, non-locals retain a minimum emergency/paid-clinic access share (`0.25`) so they are strained rather than zeroed out; `permit_holders` and `all_residents` expand access as above.
  - `leisure` and `culture`: open to all residents (`elig = 1`).
- **Demand quantities (area-level):**
  - `D_school(g) = (g.children ?? 0) * elig(g, 'school')` (unserved ineligible children are still counted in `g`'s own denominator so `g` feels the unmet schooling need!).
  - `D_health(g) = (g.size + health_child_extra * (g.children ?? 0)) * health_visits_per_person`
  - `D_leisure(g) = g.size * leisure_demand_weight[g.kind]`
  - `D_culture(g) = g.size * culture_demand_weight[g.kind]`

### 4.3 Step 3 — Spatial catchment allocation (gravity competition)
Facilities serve their own area first and nearby road-connected areas with distance decay, so building a hospital or opera house in Luohu or Caiwuwei helps neighbours along good roads without magically covering an isolated district:
- Let `cost[i][j]` be the travel cost from area `i` to area `j`:
  - **Stage 1 (no `traffic` step active):** `cost[i][i] = 0`; for `i != j` in the same road reach class (`reachClasses`), `cost[i][j] = centroidRoadDist(i, j)` (in km, precomputed from area centroids or road hops); disconnected areas have `cost = Infinity`.
  - **Stage 2 (`traffic` step active):** `cost[i][j] = state.traffic.travelTimeMin[i][j]` (from last month's congested assignment).
- For each spatial need `k ∈ {school, health, leisure, culture}`:
  1. Accessibility weight `A_k[i][j] = exp(-beta_k * cost[i][j])` if `cost[i][j] <= maxCost_k`, else `0` (schools and clinics have steeper `beta_k` than hospitals and opera houses).
  2. Each area `i`'s eligible demand splits its preference across supply-holding areas `j` proportional to `S_k[j] * A_k[i][j]`:
     $$\text{want}_k[i \to j] = D^{\text{elig}}_k[i] \cdot \frac{S_k[j] \cdot A_k[i][j]}{\sum_{j'} S_k[j'] \cdot A_k[i][j']}$$
     (0 if the denominator is 0).
  3. Each host area `j` serves its incoming demand up to its effective capacity `S_k[j]`:
     $$\text{fill}_k[j] = \min\!\left(1,\ \frac{S_k[j]}{\sum_i \text{want}_k[i \to j]}\right)$$
  4. Area `i` receives effective supply:
     $$\text{served}_k[i] = \sum_j \text{want}_k[i \to j] \cdot \text{fill}_k[j] \cdot \text{quality}_k(i, j)$$
     where `quality_k(i, j)` applies a gentle distance-fatigue discount for long trips to distant schools/clinics.
  5. **Stage 2 O-D handoff:** The realized flows `flow_k[i -> j] = want_k[i -> j] * fill_k[j]` become the exact **non-work O-D trip matrix** (`school`, `health`, `leisure`, `culture`) consumed by tick step 10 (`traffic`). No trips are ever invented.

### 4.4 Step 4 — Per-need satisfaction scores (`0..1`)
Each group `g` in area `a` evaluates all six needs:

1. **Pay / Work (`s_pay`):**
   - Combines employment rate `1 - unemploymentRate(g)` and real wage ratio `wageRatio = g.wage / expectedWage(g.kind)` (where `expectedWage` benchmarks against `inland_wage` for migrants and local living wage / rent for residents and `skilled`).
   - Unemployed workers drag `s_pay` sharply downward; wages well above expectation saturate asymptotically at `1.0`.
2. **Housing (`s_housing`):**
   - Reads area `housing[a].crowding`, rent-to-wage burden (`rent * m2_per_bed / max(1, g.wage)`), and **housing type fit**:
     - `migrant_factory` / `migrant_construction`: comfortable with dormitories and rentals up to moderate crowding (`crowding <= 1.2`).
     - `skilled`, `hk_manager`, and settled families (`children > 0`): penalised if forced into crowded dormitories or shacks; require `state_flats`, `village_house`, or commodity/non-dormitory rental stock (`nonDormShare`).
3. **Spatial needs (`s_school`, `s_health`, `s_leisure`, `s_culture`):**
   - Compute ratio `r = (elig * served_k[a] / max(eps, D_elig_k[a]))` (if `g`'s own total demand `D_total(g) == 0`, e.g. single workers with `children == 0`, the need is marked inactive and its weight is redistributed).
   - Map `r` through the **3-zone concave satisfaction curve** `sat(r)`:
     - **Unmet (`0 ≤ r < 0.5`):** `0.35 * (r / 0.5)^1.4` — steep drop below 50% coverage.
     - **Partially met (`0.5 ≤ r < 1.0`):** `0.35 + 0.50 * ((r - 0.5) / 0.5)` — linear climb to `0.85` at full coverage.
     - **Satisfied / surplus (`r ≥ 1.0`):** `0.85 + 0.15 * (1 - exp(-2.0 * (r - 1.0)))` — diminishing returns capped at `1.0`.
   - **Why this curve matters:** Overbuilding ten parks saturates `s_leisure` at `1.0` while leaving `s_culture`, `s_school` and `s_health` untouched—and all ten parks still bill monthly upkeep.

### 4.5 Step 5 — Mood aggregation and smoothing
Let `w_k(g)` be the renormalized need weights for `g` (sum `= 1`, excluding inactive needs such as `school` when `children === 0`):
- **Weighted mean:** `M_mean = Σ w_k(g) * s_k(g)`
- **Bottleneck (soft-min) penalty:** `M_min = min_{k: w_k(g) >= 0.10} s_k(g)`
- **Commute drag (Stage 2):** `C_drag = commutePenalty(g.commuteMin)` (0 in Stage 1; rises once one-way commute exceeds `commute_comfort_min`, e.g. 30 min).
- **Target mood:**
  $$\text{targetMood}(g) = \text{clamp}\!\left((1 - \lambda) M_{\text{mean}} + \lambda M_{\text{min}} - C_{\text{drag}},\ 0,\ 1\right)$$
  (starting parameter `λ = 0.30`, so a glaring unmet essential drags mood down even if wages are high).
- **Monthly smoothing:**
  $$g.\text{mood} \leftarrow \text{clamp}\!\left(g.\text{mood} + \alpha_{\text{mood}} \cdot (\text{targetMood}(g) - g.\text{mood}) - \text{sweepPenalty},\ 0,\ 1\right)$$
  (starting parameter `α_mood = 0.25`).
- **Area summary:** `area.serviceGap = 1 - popWeightedMean(s_school, s_health, s_leisure, s_culture)` across resident groups in area `a`.

---

## 5. Feedback Loops: What Satisfied / Partially Met / Unmet Does

| Band | Mood range | Migration & Talent | Labour & Firms | Politics & Reviews |
|---|---|---|---|---|
| **Unmet** | `mood < 0.40` | Extra monthly exit `mood_push * (0.40 - mood)`; lower Spring Festival return; **`skilled` inflow collapses (~0.1–0.3×)**; university graduates leave | Turnover rises (`turnover * (1 + k * (0.40 - mood))`); firm output takes morale drag (up to −10%) | High `serviceGap` adds monthly `climate.scrutiny`; fails liveability indicator in annual review |
| **Partially met** | `0.40 ≤ mood < 0.70` | Unskilled factory migrants still come on wage gap; **`skilled` inflow stays sluggish (0.4–0.8×)** and retention is middling | Normal baseline turnover; city can run processing factories but struggles to staff electronics/offices | Neutral scrutiny; middling review score on livelihood |
| **Satisfied** | `mood ≥ 0.70` | Minimal mood exit; **strong `skilled` attraction (1.0–1.5×)** and high university graduate retention | Lower turnover, full productivity; unlocks higher-value firm offers (Stage 4) | Livelihood review indicator scores near 1.0; boosts leader standing — **paid for by permanent payroll & upkeep** |

### Specific integration points
1. **`migration.ts` (step 8):**
   - **Outflow:** Add `M.mood_push[g.kind] * Math.max(0, M.mood_exit_below[g.kind] - g.mood)` to monthly exit rate. `skilled` has a higher `mood_exit_below` (~0.55) and steeper `mood_push` than `migrant_factory` (~0.35).
   - **Skilled inflow:** Pulled by `skilled` / `services` / `state` / high-tier `factory` vacancies, multiplied by:
     - citywide `skilled` liveability factor (from `s_culture`, `s_housing`, `s_health` and `mood`),
     - `university_attract_multiplier` if `university?.stage === 'active'` (e.g. `1.35×`),
     - optional **talent hukou quota** bonus (granting local hukou to incoming `skilled` talent boosts attraction but adds them to the registered statutory baseline!).
2. **`labour.ts` (step 5) and `industry.ts` (step 6):**
   - `fill_order` adds `skilled` ahead of `urban_resident` / `migrant_factory` for `services` and high-tier/electronics/office posts (and later a dedicated `professional` sector in Stage 4).
   - High-tier firms (electronics, R&D, trading offices) can specify a `skilled_share` of their posted jobs so they cannot run on single unskilled factory workers alone.
3. **`reviews.ts` (steps 12 & 14):**
   - `climate`: adds `C.gain.service_gap * cityServiceGap` to monthly scrutiny when `params.needs` is active.
   - `reviews`: adds `liveability` (population-weighted mean mood across residents, or composite of `mood` and `1 - serviceGap`) to `REVIEW_INDICATORS` for post-prologue / 1984+ targets, and a cultural-prestige standing bonus when a flagship cultural landmark or university completes.

---

## 6. University Mechanics (Shenzhen University)

1. **Construction & Fiscal Cost:**
   - Offered by a decision card (e.g. `event.shenzhen_university`, unlocked after the SEZ is established and readiness/revenue cross a threshold—no year check in code) or via a landmark project once unlocked.
   - Requires a large capital budget (placeholder ¥3–5m), multi-year construction work, and creates a heavy permanent monthly `payroll` + `service` obligation once active.
2. **Annual Cohort Cycle (runs inside step 9 `needs` on the academic intake month, e.g. `date % 12 === 8`, September):**
   - **Graduation:** `grads = u.cohorts[3]`.
   - **Retention:**
     $$\text{retainShare} = \text{clamp}\!\left(r_0 + r_{\text{mood}} \cdot \text{skilledMood} + r_{\text{vac}} \cdot \text{skilledVacancyFactor},\ r_{\min},\ r_{\max}\right)$$
     `kept = Math.round(grads * retainShare)` joins `groupFor(s, u.area, 'skilled')` as `stayedSixMonths` (with `localHukou += kept` if the university carries graduate hukou allocation). The remainder emigrates (`graduatesTotal += grads`, `graduatesRetained += kept`).
   - **Promotion & Intake:** Shift `cohorts = [intake, cohorts[0], cohorts[1], cohorts[2]]`, where `intake = Math.min(Math.floor(u.seats / 4), eligiblePool)` (drawn from local youth + regional intake, scaled by `1 - fiscal.austerity` so underfunding shrinks enrollment).
3. **Ongoing Spillover (`talentCapital`):**
   - Every month the university is active, `talentCapital` accumulates from `active_seats` + `graduatesRetained` + city `skilled` workforce (with slow decay).
   - `talentCapital` feeds Stage 4's high-tech / electronics / science-park investor arrival rates and domestic private firm formation—representing the long-term entrepreneurial dividend of betting on higher education early.

---

## 7. Save Schema & Migration
- Bump `sz-save` version when Stage 1 ships (from v9 to v10).
- Migration `9 → 10`:
  - Existing `PopGroup` records default `children = 0`, `localHukou = 0`, `needs = undefined`.
  - `SliceArea.facilities` keeps `schoolPlaces`, `clinicVisits`, `policePosts` and leaves `leisureCap` / `cultureCap` optional (`0` when absent).
  - `policy.serviceAccess` defaults to `'local_only'` when absent.
  - `university` remains `undefined`.
  - `history` gains optional series `meanMood`, `skilledPop`, `serviceGap` (omitted when `params.needs` is absent, keeping Phase 1 save hashes unchanged when disabled).

---

## 8. Acceptance Tests & Done-When Gate
From the Roadmap to 1992:
> **Done when** a city that skips schools and parks clearly loses people, and a city that overbuilds them runs out of money.

Required headless tests (`packages/sim-core/test/needs.test.ts`):
1. **Regression invariance:** With `params.needs` omitted, all existing Phase 1 golden runs and unit tests are byte-identical.
2. **Conservation:** Across 60+ months under `randomPolicy` and scripted policies with `params.needs` enabled: `size === stayedSixMonths + Σ underSix`, `0 <= children <= size`, `0 <= localHukou <= size`, no negative stocks, balanced ledger.
3. **Skip-services penalty:** Two identical runs from the same seed—one builds balanced schools, clinics and parks, the other builds none. The skip-services city suffers lower mood, measurably higher outflow / lower resident count, near-zero `skilled` growth, and lower annual review scores.
4. **Overbuild fiscal squeeze:** A run that overbuilds schools, clinics, parks and a cultural centre hits diminishing returns on mood (`sat(r)` saturates) while permanent payroll/maintenance obligations force deficits, austerity or stalled projects.
5. **Non-substitution:** Building ten parks cannot raise `skilled` mood above the ceiling imposed by zero culture or zero clinics.
6. **University gamble:** Building the university early creates a measurable fiscal squeeze during construction and early operation, boosts `skilled` attraction immediately, and after 48 months graduates cohorts into `skilled` population—retaining far more graduates in a city with high `skilled` mood + jobs than in an unserviced factory-only town.
7. **Post-1984 continuation:** A run can continue past the January 1984 visit (marked unfinished in UI) so Stage 1 systems can be tested over a multi-year horizon.
