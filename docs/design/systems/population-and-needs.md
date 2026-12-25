# System spec: population, standard of living, needs and talent (Stage 1)

**Draft v0.4 · [Roadmap](../../../PLAN.md#two-playable-slices-to-january-1992) · [Design review](../living-city-review.md).** January 1979 to the January 1988 handoff covers 36 quarters / 108 production months. Continue the same save another 16 quarters / 48 months to January 1992. The last production month is December 1991. The complete run takes **52 quarters / 156 months**.

This is a proposed extension to [the opening simulation](phase1-slice.md). It shares monthly contracts with [traffic and logistics](traffic-and-logistics.md), [construction](buildings-and-construction.md), [finance](fiscal-and-macro.md) and [reviews](leadership-and-reviews.md). All numerical examples are design parameters or test fixtures. Dated examples are research leads subject to the [evidence protocol](../../research/evidence-protocol.md). Source them before historical use. Put dated changes in content with claim IDs, never in balance code.

## 1. Purpose and scope

Can a worker stay after the building site closes? Can their family find a home near work, keep a school place and afford food after a rent rise? Can the city fund those services through the next review? The mayor influences those outcomes through infrastructure, permissions, services and enforcement. Households choose among feasible alternatives in aggregate.

Keep the 1–30 logarithmic standard of living (SoL), changing expectations, six spending categories, split consumer prices, seasonal pressures, an optional university and an inspector that explains a shortfall. Income changes hiring indirectly through spending, migration and retention. Never multiply industrial productivity by SoL.

**Defer to 1993–2009** the full age pyramid, mortality, retirement, private-car surge, environmental and downstream water-pollution modelling, metro, key schools and branded chains. Retain simple threshold-based retail growth. Developer bargaining, enterprise bankruptcy, floor reuse and the later collective land conversion belong to the longer roadmap. The early model needs neither an individual household simulator nor a commodity exchange.

## 2. Gating and backward compatibility

| Configuration | What runs | What may change |
|---|---|---|
| No `params.sol`, feedback disabled | Existing labour, housing, migration and service-post logic | No population extension state or draws. With all new systems off, the original gameplay, RNG and golden summaries reproduce byte-for-byte. Compare saves at the same schema version. |
| `params.sol` present, `params.needs.enable_feedback` absent or false | Read completed flows into a shadow household account. Compute budgets, actual and expected SoL and diagnostic shortages. | Only diagnostic state, reporting and UI. Never mutate live savings, jobs, prices, spending inputs, demand, migration, services, mood, reviews, or RNG. |
| `params.sol` present and `params.needs.enable_feedback === true` | The live contracts below, including housing moves, service allocation, consumption, flexible work, migration, exit and mood | Persist balances and cohorts. Replace each opening proxy at its source. |

Reject feedback without `params.sol`. Gate population-side `params.seasons` and `params.university` effects on feedback too. A shadow balance starts from live savings once and rolls forward in a separate ledger. It can never fund live purchases. On activation initialise live accounts from live stocks and discard shadow history as an economic input. Old groups lacking a diagnostic record initialise from their own balances. Compare observation runs against controls with identical traffic and scenario settings.

`params.traffic` is independent. Without it use reviewed static travel costs on connected routes, and retain baseline holiday behaviour unless passenger capacities are supplied. With it use transit-aware costs and holiday allocations. Observation emits no extra service trips or migration flows to traffic.

### 2.1 Monthly contract

| Phase | Population inputs and outputs |
|---|---|
| Open · 1–2 | Apply dated conditions and closures. Reserve holiday departures and returns against available seats **before** changing presence. Advance due annual cohort transitions once. |
| Plan/Reserve · 3 | Read last month's captured sales and travel costs, checked against current connectivity. Derive next posts once. Transport reserves current freight capacity. |
| Work/Pay · 4–6 | Match workers, record attendance, wages earned, cash actually paid and work journeys using the home at attendance. Freeze these before housing or migration changes job holdings. |
| House/Serve · 7–9 | Allocate housing, then external departures and arrivals. Transfer claims to pay, cash and statuses with movers. Allocate continuing places and new visits, settle household budgets and record served trips. |
| Assign/Report · tail of 9, then 10–14 | Traffic assigns frozen trips and dispatches once. Finalise experienced commute and mood. **Step 10 remains informal activity** and reads the same filled flexible jobs. Finance, stability, statistics and reviews follow. |

A worker moving after pay keeps that month's earnings. An external departure carries their cash and any unsettled pay out in the flow ledger. A new arrival receives no retroactive wage. Their opening funds are an explicit external transfer or zero. Record hardship until paid work is available. Use last closed mood and purchasing power for step 8, avoiding same-month circularity.

## 3. Data model and conserved transitions

### 3.1 Population, households and money

Extend `PopGroup` in [state.ts](../../../packages/sim-core/src/state.ts) without changing its stable `(area, kind)` key. Optional fields below are required once live feedback is initialised. Keep existing size, registration, six-month queue, presence, employment, wage and mood fields.

```ts
export const POP_KINDS = [
  'villager', 'urban_resident', 'migrant_factory', 'migrant_construction',
  'hk_manager', 'skilled_local', 'skilled_migrant',
] as const;
export const MIGRANT_KINDS = [
  'migrant_factory', 'migrant_construction', 'skilled_migrant',
] as const;

type HousingKind = 'dorm' | 'shed' | 'village_rental' | 'allocated_flat' | 'market_flat';
type NeedKind = 'work' | 'housing' | 'food' | 'school' | 'health' | 'leisure'
  | 'culture' | 'power' | 'spring_travel';
type Bottleneck = {
  kind: NeedKind | 'commute' | 'sol_drop' | 'inflation';
  severity: number;
  detail?: { travelMin?: number | null; coverage?: number; area?: number };
};
interface PopulationExtension {
  children?: number;
  enrolled?: number;              // working-age university students
  flexEmployed?: number;          // filled informal posts only
  savingsTotal?: number;          // integer minor units, authoritative
  sol?: number;
  expectedSol?: number;
  commuteMin?: number | null;
  needs?: Partial<Record<NeedKind, number>>;
  topBottleneck?: Bottleneck;
}
```

- `skilled_local` includes locally registered graduates and cadres. `skilled_migrant` is nonlocal. Local residents never inherit migrant exits, holiday absence or remittance rules by acquiring a qualification. Move a granted skilled hukou holder between the two records exactly once. Extend typed registration, wage eligibility, participation, permit, migration lag and fill-order tables. Record skilled vacancies as a subset of existing sector posts, preserving total posts.
- Keep sparse household counts within each group by tenure and household size, with child ages and school eligibility by access status. Use linked counts on moves to retain the adults and children in a family. Carry village rights separately from occupation. A change of job or home cannot create or destroy shares.
- Seed opening children and family units from scenario data **within** existing people. Every year advance child cohorts, release those reaching working age, form families from existing adults and admit explicitly recorded births or family reunions. A local birth increases size once and enters the duration queue. A reunion from outside counts as an arrival. Apply distinct age and duration transitions once each, with no double ageing on the entry tick. No mortality or retirement in this slice.
- `size = stayedSixMonths + sum(underSix)`. All counts are non-negative integers. `present <= size`, `children + enrolled <= size`. Registered = local registration, resident = stayed six months, present = physically here. Seasonal absence preserves tenure, residence and job ties. Keep city duration on an internal move. Each month verify **closing people = opening people + births + admitted external arrivals − external exits**.
- `labourForce = round((size − children − enrolled) × adultParticipation[kind])`. Rebase the old whole-group participation rates for adults. Formal jobs plus filled flexible posts cannot exceed labour force. Reserve jobs during temporary absence but record pay, attendance and journeys separately.
- Transfer a cohort's **total** cash, arrears, enrolment, tenure and relevant job ties before merging. Split totals by actual ownership where known, otherwise by largest remainder with stable keys. Recompute `savings = savingsTotal / minorUnitsPerYuan / size` as a display average after every split, arrival, move, reclassification or exit. An empty record has zero balance and average. An entrant brings only their own funds. Keep the same transfer rules inside the shadow ledger. Never multiply the host average by the enlarged population.

### 3.2 Housing, facilities and access

Use a sparse occupancy table by group, household size and housing kind. Completed village houses reserved to their holders remain separate. Existing `dormitory` and worksite sheds supply individual beds, `village_rental` supplies suitable rooms according to floor and occupancy rules, `state_flats` supply allocated units. `market_flat` can be empty until authorised stock appears. Count each physical space once. Preserve the old local/rental aggregates as derived views.

```ts
type FacilityKind = 'school' | 'clinic' | 'hospital' | 'park' | 'market'
  | 'library' | 'cultural_center';
type ServiceAccess = 'local_only' | 'permit_holders' | 'all_residents';
interface Facility {
  id: string;                     // one stable asset, whatever the build route
  area: number;
  cell?: number;
  kind: FacilityKind;
  capacity: number;               // school seats or visits per month by kind
  obligationIds: number[];
}
interface SchoolPlacement {
  facility: string;
  home: number;
  kind: typeof POP_KINDS[number];
  age: number;
  access: 'local' | 'permit' | 'other';
  pupils: number;
}
```

Both `project.school` and `place_structure` register a completed facility once. Route the [existing project obligations](../../../packages/sim-core/src/systems/projects.ts) and placed facilities through the same asset ID, payroll, service and maintenance schedule. Derive area capacity from these records. Count inherited area provision once as legacy assets and retain any existing obligations. Funded staff and operational readiness limit open capacity. A delayed payment affects the next opening budget.

### 3.3 Price indices and outside opportunities

Use `content/slice/national_sol.yaml` for positive food, goods and services price indices, monthly mobility and real national reference SoL by origin. Interpolate dated anchors monthly, require complete coverage, and compare like-for-like income after housing. Skilled entrants use a national urban benchmark. A Hong Kong benchmark is diagnostic for managers. It creates no migrant flows.

Illustrative early anchors retained from the draft, all `placeholder: true`. January 1992 is a boundary value for interpolation.

| Anchor | Food / goods / services | Mobility | Factory / construction / skilled migrant SoL |
|---|---|---:|---|
| 1979-01 | 1.00 / 1.00 / 1.00 | 0.25 | 3.5 / 3.8 / 6.5 |
| 1982-01 | interpolate | 0.55 | interpolate |
| 1984-01 | 1.30 / 1.15 / 1.25 | interpolate | 5.5 / 5.7 / 8.5 |
| 1985-01 | interpolate | 0.90 | interpolate |
| 1988-01 | interpolate | 1.25 | 6.5 / 6.8 / 10.0 |
| 1988-08 | 2.35 / 1.65 / 1.85 | hold last | interpolate |
| 1992-01 | 2.55 / 1.85 / 2.25 | hold last | 7.5 / 7.8 / 11.5 |

Keep `sol_eras.yaml` limited to the early reform and expansion profiles. Dated events select minimum expectations by kind and smooth threshold offsets for hospitals, appliances and culture. Keep changes data-driven. The indices price non-housing spending only. Live rents and utility bills enter directly.

### 3.4 University

```ts
interface UniversityState {
  id: string;
  area: number;
  cell?: number;
  stage: 'building' | 'active' | 'paused';
  workDone: number;
  workTotal: number;
  seats: number;
  cohorts: [number, number, number, number];
  graduatesTotal: number;
  graduatesRetained: number;
  talentCapital: number;
}
```

Keep a sparse breakdown of each year by home group and registration. The four totals summarise reserved people already in `pops`. They never add a second population. See §6.3.

## 4. Standard of living and household spending

### 4.1 Logarithmic scale and dispersion

One point multiplies real monthly purchasing power per person by `r_step`. Use `I(L) = I1 × r_step^(L−1)` and `target(x) = clamp(1 + log(max(I1,x)/I1) / log(r_step), 1, 30)`. Initial parameters are `I1 = 12` base-period yuan and `r_step = 1.20`. A four-point gain represents approximately 2.07 times the purchasing power away from the clamps. Keep reporting the seven bands (1–4, 5–8, 9–12, 13–16, 17–20, 21–24, 25–30). Higher scores confer no automatic late-era unlocks.

For gradual threshold adoption use `shareAtLeast(g,L) = 1 − Φ((L + eraOffset − 0.5 − g.sol) / σ)`, with a deterministic normal CDF and initial `σ = 1.8`. Use actual child and eligibility counts before applying preferences. Track the fractions at both scale limits.

### 4.2 Stone–Geary basket and prices

Housing and utilities make up one of six reporting categories. Pay them explicitly. Use five non-housing categories for the consumption calculation. Price a reference basket with previous-month SoL, interpolating weights linearly between knots and holding the ends flat.

| Category | SoL 5 | SoL 13 | SoL 22 | Index |
|---|---:|---:|---:|---|
| Food | 0.66 | 0.49 | 0.28 | food |
| Clothing and daily goods | 0.16 | 0.13 | 0.10 | goods |
| Durables | 0.03 | 0.16 | 0.20 | goods |
| Health and education | 0.07 | 0.09 | 0.14 | services |
| Leisure, transport and culture | 0.08 | 0.13 | 0.28 | services |

`P_eff = Σ b_c(previousSol) × cpi_c`. These reference weights measure the price of the same basket. Derive **actual** spending shares from paid amounts. Use separate non-negative marginal shares `β_c` summing to one for spending above the minimum. Calibrate them **after** subtracting the minimum food cost at the reference income to avoid applying subsistence twice. Never count a transport fare in both fixed bills and discretionary purchases.

### 4.3 Monthly SoL calculation (inside tick step 9)

Settle each household cohort separately, then sum to the group. Keep balances and postings in integer minor units. Convert all priced quantities from yuan once at the posting boundary and round consistently. Use stable largest remainder for integer splits. Closing savings absorb the final residual. Display averages never fund a purchase.

1. **Cash available.** `A = openingSavings + income`. Income includes paid wages by sector, actual flexible earnings and village dividends. Separate earned but unpaid wages. Pay dividends from collected rents on occupied village floor to recorded rights holders, including movers. Carry the previous month's distributable share forward for payment this month and book the rest to its owner. Exclude vacant floor and unrelated dormitory income.
2. **Unavoidable bills.** Pay up to `A` for rent on assigned space, household utilities, mandatory fees and already reserved fares for realised trips. Reserve affordable fares once before boarding. Match receipts on the other side. Record any unpaid rent or other liability as arrears. Assigned flats and owner homes pay their own upkeep. For shared rental space charge actual rented m² times the area's monthly rent once across its occupants.
3. **Minimum food.** `F = peopleToFeed × q_food_min × cpi.food` in yuan before conversion, where quantity uses base-period food units priced at one base yuan each. Pay `min(F, A − billsPaid)`. Record an actual missing quantity when unaffordable. In that case no discretionary spending or remittance is available.
4. **Remittances.** Set the target to `paidEarnings × remitShare[kind] × (1 − 0.6 × children / size)` for eligible migrant kinds only. Pay the lesser of the target and remaining funds. Record any gap separately.
5. **Discretionary purchases and saving.** From the remainder protect undrawn opening savings up to what remains. Release a configured fraction of that buffer only to smooth a shortfall against the prior tier's consumption cost. Allocate a configurable fraction of new surplus to savings and split the rest plus the release by `β_c`. Return any unspent allocation to savings. Food paid equals minimum food paid plus discretionary food. Match each purchase to a supplier or import flow. Count only its local retained share toward local demand.

```text
consumptionPaid = minimumFoodPaid + sum(actualDiscretionaryPurchases)
closingSavings  = A − billsPaid − consumptionPaid − remittancesPaid
openingSavings + income = billsPaid + consumptionPaid + remittancesPaid + closingSavings
```

Require non-negative closing savings and exact equality. The opening cash already includes net transfers of balances from arrivals, moves and exits. Reconcile those transfers separately. Food shortages and arrears remain visible even at SoL 1.

For the SoL calculation convert monetary totals back to yuan, matching the units of `I1`. For nonempty groups use `draw = max(0,openingSavings − closingSavings)`, `realDisposable = max(0,income + draw − billsPaid − remittancesPaid) / (size × P_eff)`, and `sol += sol_speed × (target(realDisposable) − sol)` with initial `sol_speed = 0.15`. This measures purchasing power. Only actual paid purchases generate sales. Initial observations use a fixed reference basket for the first evaluation, then the lagged level. Skip zero-size groups and guard every ratio.

### 4.4 Expectations and mobile households

Blend expectations by people on merger. Entrants start from their origin reference, internal movers keep their experience. Adjust toward actual SoL faster on gains than losses (0.06 versus 0.025 monthly), then gently upward toward the population-weighted local upper quartile and the era floor. Clamp to [1,30]. Compare continuing residents separately from the effect of changes in composition.

### 4.5 Retail and utility signals

Within feasible shopping reach, the share crossing a configurable SoL threshold shifts realised demand toward formal retail. Higher appliance ownership can raise reported household kWh and the seasonal peak. Enforce capacity only through an explicit kWh-to-peak-kW conversion and one shared allocation with firms. Until that exists, label the load a reporting estimate. Observation mode supplies no live signals.

## 5. Employment, relocation and migration

### 5.1 One service market

Replace the wage-spending proxy in [growth.ts](../../../packages/sim-core/src/growth.ts) in feedback mode. Capture previous-month paid local sales by supplier area once, net of imported content and sales already attributed to firms. Subtract the opening service economy's reference demand once at current prices. Divide remaining sales by indexed sales per post. Apply retail thresholds and enforcement to the split between shops and `servicePosts.informal`. Limit formal posts by actual space. Unallocated demand stays unmet or is explicitly redirected once.

- Add **only formal** induced posts to the formal services row in [labour.ts](../../../packages/sim-core/src/systems/labour.ts). Match remaining willing idle adults to `servicePosts.informal` in their area by capped largest remainder. `flexEmployed` is the filled subset of those posts. No second informal pool. No additional day labour from construction already paid via crew jobs.
- Set flexible pay from available local informal value added per filled post, discounted for labour oversupply and capped below the prevailing factory wage. Unfilled posts pay nothing. Enforce `Σ employed + flexEmployed <= labourForce` through all transfers. Compute idle rates and non-return from the residual.
- Reconcile local sales less intermediate inputs to value added by service channel. Fund wages out of value added, explicitly funded subsidies or a recorded draw on employer balances. Reduce unfunded hours/pay or record arrears before spending. Do this for inherited service jobs as well as new posts. Index nominal per-job amounts consistently. Count filled informal value added once in [statistics](../../../packages/sim-core/src/systems/statistics.ts) and exclude it from the [formal tax base](../../../packages/sim-core/src/systems/finance.ts). Remove the legacy common fill fraction from both calculations for these posts. Step 10 reads the same actual employment for exposure.

### 5.2 External flows

Only live population feedback enables the dual pull. Traffic can independently constrain access and admissions. First apply §5.3 to existing households. For potential entrants estimate real disposable income at available jobs using hiring probabilities, actual attainable rents, expected flexible earnings, fares, remittances and the same price basket as §4. Use posted offers for empty groups. Compare that outcome with the matching national real benchmark. Replace the old nominal wage-gap multiplier.

```text
pullVac  = V / (V + K_vac)
gap      = max(0, target(expectedRealDisposable) − nationalSol[kind])
pullSol  = clamp(mobilityFactor × gap / (gap + K_sol), 0, 1)
pull     = 1 − (1 − pullVac) × (1 − w_sol × pullSol)
```

Require positive saturation constants, `K_sol` initially 4, `0 <= w_sol <= 1` and non-negative accessible vacancies `V`. The pull lies in [0,1]. Multiply by the monthly candidate count adjusted for networks and permits. For skilled applicants adjust the candidate count for feasible skilled jobs, service quality and optional university attraction. Use the existing seeded rounding policy. Cap admissions by reachable suitable accommodation and applicable transport capacity. Turned-away people never enter population. Record their housing demand even when there are no formal vacancies.

External exits use residual unemployment, persistent unaffordability or crowding and low prior mood, with higher skilled sensitivity. Bound the rate to [0,1]. Apply each departure once, excluding earlier forced departures and holiday non-returners. Migrant rules use `MIGRANT_KINDS` only.

### 5.3 Rehouse before departure

1. At step 7 recompute capacity from completed stock and active sheds. Preserve suitable existing tenancies, including temporary holiday absences. Gather households displaced by lost units or the crowding cap. **Do not call `leave` yet.**
2. Filter by eligibility, room size, affordability and feasible job access. A family must fit together in one suitable rental or flat. Dorm and shed beds are for singles. Use active `generalizedCostMin` by group, purpose and period or static connected costs. Reject unreachable options. Rank by real disposable income after rent and commute, plus reachable job opportunities, less moving cost. Price fares only once.
3. Resolve simultaneous applications with stable ties, cap actual units and retry rejected households at the next feasible alternative. Give displaced households priority over voluntary moves and outside entrants. Transfer home, duration, assets, eligible school and feasible job ties together. Protect village rights.
4. Record temporary crowding or waiting where allowed. Only a confirmed external departure reduces city population. A household waiting for transport remains in the city and retains its claim to temporary shelter. Recompute occupancy, genuine external exits and unmet demand once. Feed the resulting demand into next month's rents and construction. A displaced family cannot count again as a new arrival.

## 6. Services, mood and seasonal demand

### 6.1 Places, visits and unmet needs

Assign capacity jointly across home groups. Apply access policy, then reach, then priority and available capacity. Use stable largest remainder for ties and retry unserved demand at the next alternative. Record denial by policy separately from missing capacity or transport. Preserve counts of excluded children in the welfare report.

- **Schools** reserve continuing seats first. Release seats on graduation, transfer or departure. Recheck moves and lost access, try reassignment, then allocate remaining seats to new pupils. A pupil absent today can retain a seat. Only actual attendance generates school journeys.
- **Clinics and hospitals** refresh visit capacity each month. Compute demand from people present and monthly visit rates. Promote appropriate hospital care gradually from SoL 9. A basic clinic can partially satisfy the higher tier. Unused visits expire. Only visits served produce trips.
- **Markets, parks and culture** use reachable capacity and realised visits. Parks become more important near level 9, libraries and cultural venues around 16 and for skilled groups. **Power** reflects delivered reliability with greater appliance dependence near level 13. **Housing** measures physical crowding and suitability. **Food** measures delivered subsistence. **Work** reflects unemployment and insecurity, initially `1 − idleRate − 0.35 × flexShare`. **Spring travel** uses allocated holiday seats divided by eligible demand.

Use coverage capped at 1 for hard seats and quantities. For amenity capacity ratios `r` use a bounded satisfaction curve through (0,0), (0.5,0.35), (1,0.85) with linear interpolation, then `1 − 0.15 × exp(1 − r)`. Compare purchasing power to expectations once through `clamp(0.5 + 0.12 × (sol − expectedSol),0,1)`. Avoid duplicate rent or wage penalties.

For each relevant need, let `a_i` be the affected fraction in [0,1] and `s_i` its satisfaction among those affected. For a newly active higher tier, use the affected share for **both** the weighted mean and the worst-need term. Exclude zero-demand needs. Use base coverage for the whole group and incremental tier shortfalls only for those requiring the higher tier.

```text
mean = Σ(w_i × a_i × s_i) / Σ(w_i × a_i)
worst = 1 − max_i(a_i × (1 − s_i))
targetMood = clamp(0.70 × mean + 0.30 × worst − commutePenalty, 0, 1)
mood += 0.25 × (targetMood − mood)
```

Include the expectation gap with positive weight and full coverage for nonempty groups. A completely unmet 2% tail can subtract at most 0.006 through the worst-need term. Derive commute penalties from actual one-way `commuteMin` for attended work. A missing route is an access failure, never a zero-minute trip. Select the leading bottleneck by population-weighted harm.

### 6.2 Seasonal calendar

Use dated content or monthly parameter slots. In the holiday window, log demand, seats, people actually away, returns, denied journeys and permanent non-return separately. A charter supplements current capacity and costs public funds. Count each returnee once. In the spring consider arrival and construction pressure, in summer appliance load and weather disruption, and in the final quarter export orders and the annual review. Apply each seasonal adjustment once in the owning system. Do not repeat an order multiplier in freight.

### 6.3 Optional university

A funded campus incurs construction, payroll and service costs, adds cultural access and can attract qualified outsiders through the candidate pool. Only funded, eligible entrants take a seat. Reserve local students within the working-age population. Admit outside students once through the arrival and housing ledger, then reserve them too.

Every intake anniversary, graduate the oldest cohort **before** shifting the other three and seating the next intake. A new student graduates after 48 months. Austerity reduces available intake or triggers explicit withdrawals that return to the active population. Never scale down existing cohorts silently. Convert retained students into the corresponding skilled kind, preserving home duration, funds and registration. Model non-retention through a recorded departure or return to other local work. Use jobs, liveability and national opportunity to estimate retention. Keep cumulative talent as a reporting stock for later enterprise design.

## 7. Inspection and reviews

Use the existing population drawer, cell inspector, map overlay and annual review. Keep all UI strings in English and Simplified Chinese, display one chosen language and retain bilingual place labels. Mark observation output as diagnostic.

- Show registered, resident and present counts, mean and expected SoL, national comparison by origin, hardship, moves and external exits. Separate continuing households' improvement from changes in composition.
- For each group show children, enrolment, formal / flexible / idle adults, assigned housing, mood and its leading cause. Expand to audit opening funds, income, paid bills, food, remittances, other purchases, savings and unmet essentials.
- Show the nearest eligible **available** school or clinic, actual attendance, travel time and cause of denial. Contrast an unaffordable fare, no route, a full school, an access restriction and a holiday bottleneck. Suggest an actionable local response. Compare liveability and fiscal outcomes at both handoffs.

## 8. Save migration

Proposed `sz-save` v10 for Stage 1. Leave legacy saves in legacy mode until explicitly enabled. Migrate v9 by retaining existing counts and account balances, converting legacy per-capita savings once, initialising new skilled counts and enrolments to zero and mapping old school capacity and obligations once. Seed missing children and household units from a validated scenario composition inside the current population. If composition is missing, allow observation only and report the missing input. Default service access to `local_only`. Seed expectations and actual SoL from the first budget observation. No retroactive wages or visits.

Persist the mode, distinct shadow and live totals where applicable, household and child cohorts, reserved students, school placements, asset IDs, arrears, lagged captured sales, unsettled dividends, current era, monthly transitions and history. Derive display averages after load. Use `null` for unreachable travel and guard arithmetic. Do not serialise non-finite numbers.

## 9. Acceptance tests

Require deterministic headless checks in the proposed `sol.test.ts` and `needs.test.ts`.

1. Compare untouched opening goldens with extensions absent. Run observation with and without traffic against matching controls. Economic series, live savings, household decisions, review results and RNG must match. Turning on feedback cannot spend a shadow balance.
2. **Budget fixture.** With opening 10, income 90, bills 20, minimum food 30, remittance 10, discretionary purchases 25, closing savings must be 15. With funds below necessities, record unpaid bills or hunger and no negative cash. For a separate price shock, give one person income 100, bills 20, remittances 10, no opening or target savings, `q_food_min = 30` and `β_food = 0.20`. Doubling only the food index from 1 to 2 raises food purchases from 38 to 62 of the same 70 spent. The minimum quantity stays fixed. Compare poorer and richer reference baskets for the change in purchasing power.
3. **Pure inflation.** Multiply all nominal prices, wage schedules, contracts, transfers, balances, outside nominal opportunities and cost indices by the same positive factor. Keep base quantities, constant-price references and real thresholds fixed. Use exactly divisible fixtures. Require identical real SoL, choices, jobs, physical freight and trips, with nominal accounts scaled.
4. **Services.** One captured sales stream creates at most one funded set of formal and informal jobs. Assert no duplicate VA, wages or taxes. Trace subsidies separately. With no external income and positive leakage, repeated local spending must decay. At zero formal vacancies, a positive real advantage can attract entrants. Test `pullVac = 0.9`, `pullSol = 1`, `w_sol = 0.5` → `0.95`. Check saturation and narrowing of the gap.
5. **People.** Ten residents with 100 total savings plus ten arrivals with zero produce 100 total and 5 per person. Preserve balances, tenure and duration across splits and moves. Advance a family cohort through school and employment. Verify all university years, retention, withdrawal and post-graduation holidays. A local graduate never enters the migrant departure pool.
6. **Rehousing.** Remove village rentals. With affordable reachable rooms, move households before any external exit. With only single dorm beds, a family remains unplaced. Sever a bridge and verify both job ties and travel eligibility are rechecked.
7. **Services and mood.** Two districts sending 80 eligible children each to 100 available seats yield 100 placements and 60 unmet. Retain continuing pupils next month, reset clinic visits, and verify one school payroll per asset. Confirm the 2% tail bound. Compare skipped services with overbuilding, including fiscal costs and retention. Test actual holiday trips and paid charter relief.
8. **Replay.** Check every monthly stock, transfer and ledger identity. Resume at January 1988 and compare January 1992 against an uninterrupted 156-month run including both histories, service continuity, traffic inputs and RNG state.
