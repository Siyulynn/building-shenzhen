# System spec: traffic, transit and external logistics hubs (Stage 2)

**Draft v0.3 · [Roadmap to January 1992](../../../PLAN.md#two-playable-slices-to-january-1992).** Two linked slices share one simulation. January 1979 to January 1988 takes 36 quarters (108 months). Continue for 16 quarters (48 months) to January 1992, **52 quarters / 156 months** in all. Each January boundary is the opening state before that month's production. December 1991 is the last production month.

Extends [reach and freight](phase1-slice.md) §§5.11–5.12, [road junctions](../road-junctions-plan.md) and the [building grid](buildings-and-construction.md). [Population and needs](population-and-needs.md) owns people, job and service demand, household payments and mood. [Fiscal and macro](fiscal-and-macro.md) owns project costs and operating obligations. Values here are test fixtures or starting parameters under `params.traffic`. Dated changes to hubs, capacity and policy live in content with claim IDs per the [evidence protocol](../../research/evidence-protocol.md). The draft confers no historical status.

## 1. Purpose

A bus should help workers reach a factory even when the fastest road route stays slow. Widening a street should help trucks sharing that corridor, yet accomplish little when the customs yard is full. Locating homes beside jobs should reduce the need to travel. Give players enough information to distinguish those cases.

Keep the 100 m campaign grid and aggregate trips. Add shared link and junction loads to the current reach classes and widest-path freight model. Connect local routes to mainland, Hong Kong and international corridors without simulating foreign commodity markets. Compare four interventions on the same network — widening (`track → street → avenue`), buses, junction improvements and siting. All map views read the same simulation.

Reserve metro/urban rail, a private-car adoption surge and optimisation at 120 areas / 10,000 edges for 1993–2009. Intercity passenger rail, bus lines and limited motorised travel are in scope. Vehicle agents, lane physics and replacement of the campaign grid remain outside this design.

## 2. Gating and monthly order

- When `params.traffic` is absent, retain the existing labour reach classes, widest paths, static needs access and Stage 1 holiday fallback. Keep Phase 1 golden runs and Stage 1 results unchanged.
- When enabled, transport can run with or without population feedback. `params.sol` alone only observes. Never use its shadow savings, hypothetical purchases or diagnostic tiers to generate journeys. Without `params.needs.enable_feedback`, use the baseline worker, holiday, migration and freight requests, no added needs trips or mood effects. With feedback, also allocate household moves, service journeys and their actual charges through the population contract.
- Traffic uses stable IDs, deterministic paths, capacity allocation and integer rounding, with no new RNG draws. Keep the [14 monthly steps](../../../packages/sim-core/src/step.ts). **Step 10 stays informal.** The transport functions participate at the following points.

| Phase | Reads and writes |
|---|---|
| Open · 1–2 | Apply current closures, policies and hub changes. Invalidate severed paths immediately, rebuild changed components, refresh bus service, and allocate Spring Festival departures and returns before setting presence. |
| Plan/Reserve · 3 | Use last month's costs on today's feasible network. Collect unconstrained material and firm requests jointly and reserve current directional gateway capacity. Freeze the road network for this month's flows. Roads and new connections completed during work become available next open. |
| Work/Pay · 4–6 | Enforce reservations for construction and production. Recheck held jobs and match vacancies. Allocate work journeys before paying for attendance. Freeze attended trips, pay, dispatches and occupied bus segments before any moves. |
| House/Serve · 7–9 | Test suitable replacement housing and reachable jobs before exits. Reserve remaining intercity places for external moves. Allocate trips for actual attendance and visits, and settle fares once before closing household accounts. |
| Assign/Report · tail of 9 | Run the two-period assignment once from frozen journeys, runs and loads. Record experienced minutes for mood and costs for next month. Then run informal activity (10), finance (11), stability (12), statistics (13) and reviews (14). |

Only expectations and congestion effects on planning lag. Hard closures, available seats and current hub limits always bind now. Never recompute wages, moves or dispatches inside the assignment loop.

## 3. Data model

### 3.1 Junction pieces on the 100 m grid (`road-junctions-plan.md` Step 2)
`roads`, `roadClass` and `roadsApart` remain authoritative. Add a sparse list of upgraded crossings to `GameState`:

```ts
export const JUNCTION_KINDS = ['plain', 'circle', 'overpass', 'interchange'] as const;
export type JunctionKind = (typeof JUNCTION_KINDS)[number];

export interface RoadJunction {
  cell: number;                    // crossing cell on the 100 m grid (sorted by cell, unique)
  kind: Exclude<JunctionKind, 'plain'>; // absent cell = 'plain' crossing
  raisedAxis?: 'ns' | 'ew';        // required for 'overpass': which axis passes overhead without meeting
  approaches?: [number, number];   // the two approach cells flanking an overpass (no building frontage allowed)
  footprint?: number[];            // 3×3 cells for an 'interchange'
}
```
- Any road cell with `roadJoins` degree ≥ 3 and no `RoadJunction` entry is a `plain` crossing with capacity strictly below the sum of its feeding roads.
- Neither an overpass cell nor its two `approaches` confer building or zone frontage.
- Upgrading a crossing (`build_junction`) uses the existing `worksOrders` queue (`kind: 'junction'`), refusing with typed reasons (`not_a_crossing`, `no_room_for_approaches`, `protected_site`, `insufficient_land`).

### 3.2 Auto-routed bus lines

Players manage transit at the **corridor / stop level**, with paths automatically routed on the road graph:

```ts
export interface BusLine {
  id: number;                      // from nextBusLineId, never reused
  name: LocalizedString;
  stops: number[];                 // ordered stable stop access IDs (length >= 2, no consecutive duplicates)
  fleet: number;                   // integer buses assigned (>= 1); sets seat capacity & monthly upkeep
  active: boolean;                 // player can pause/resume a line
  created: YM;
}
```
- Each stop refers to a specific access point (§4.1). Players choose areas and stops. At open, route consecutive stops in both directions for each period using last month's link times on the feasible network. Freeze paths for the month. If either direction breaks, mark the line `severed` and suspend runs until a complete round trip is possible.
- **Player actions (`PlayerAction`):**
  - `{ type: 'create_bus_line'; stops: number[]; fleet: number; name?: LocalizedString }`
  - `{ type: 'edit_bus_line'; line: number; stops?: number[]; fleet?: number; active?: boolean; name?: LocalizedString }`
  - `{ type: 'remove_bus_line'; line: number }`
- **Fiscal cost:** Adding buses pays upfront vehicle capital from project money; active fleets incur monthly `payroll` + `service` obligations, partially offset by farebox revenue.
- Farebox receipts equal actual passenger charges. Use a declared fare and transfer rule. Optional private minibuses, if authorised in content, also consume vehicle capacity and carry a safety cost.

### 3.3 External logistics hubs and Spring Festival

Define external corridors in `content/slice/gateways.yaml`. Each hub serves only declared markets and compatible cargoes. Inland rail and coach stations move passengers and materials. Hong Kong crossings support processing trade. Western ports and air cargo can attract qualifying sectors once a hub has a usable connection. Candidate history such as rail duplication, new crossings, port development and airport opening needs separate evidence for timing and throughput.

```ts
export const FREIGHT_MODES = ['rail', 'road', 'sea', 'air'] as const;
export type FreightMode = (typeof FREIGHT_MODES)[number];

export const EXTERNAL_CORRIDORS = [
  'mainland_rail', 'mainland_road', 'hong_kong_rail', 'hong_kong_road', 'maritime_sea', 'aviation_air',
] as const;
export type ExternalCorridor = (typeof EXTERNAL_CORRIDORS)[number];

// Extends Gateway in packages/sim-core/src/freight.ts
export interface Gateway {
  id: string;
  name: LocalizedString;
  site: string;
  cell: number;
  faces: 'hong_kong' | 'mainland' | 'international';
  mode: FreightMode;
  corridor: ExternalCorridor;
  capacity: { in: number; out: number };        // base freight tonnes/month
  passengerCapMonth?: { in: number; out: number }; // intercity people/month by direction
  externalFactor?: number;                      // modified by data-driven corridor upgrades/shocks
  drayagePcuPerTonne: number;                   // local road truck PCU generated per tonne entering/leaving the hub yard
  affinity?: {
    exportCostBonus?: number;                   // lowers shipping friction / raises investor offer attraction for matching sectors
    skilledAttractBonus?: number;               // e.g. airport + HK rail boosts foreign/skilled arrivals
    highValueFreight?: boolean;                 // eligible light or high-value cargo
  };
  claims: readonly { id: string; use: string }[];
}
```

Apply the active corridor factor (default 1) once to each declared base capacity, round down and add any temporary charter places only to the booked direction and hub. Closing a hub zeros all capacity. Match a passenger request to a reachable hub serving that destination using eligible feeder modes and residual seats. Ration simultaneous claims proportionally with largest remainders, retry alternates and record unmet demand by origin and reason. Reserve the feeder legs and the intercity seat together. Only actual journeys generate feeder traffic.

Spring Festival trips use presence and away cohorts. Keep a traveller unable to return in the away stock until a successful trip or recorded non-return. Refused departures stay present. Ordinary migration uses remaining slots, including a small explicit local entry/exit route where the scenario needs it. Failed arrivals remain outside. An exit awaiting a seat stays counted, with temporary shelter recorded if displaced. Give winter travel satisfaction the group-specific served/requested ratio and omit the need when nobody requested travel. Report citywide demand/capacity separately. A larger station may move a queue to its approach road.

### 3.4 Saved costs and last-month diagnostics

```ts
type Period = 'peak' | 'off_peak';
type Matrix = (number | null)[][];
type Directional = { in: number; out: number };
interface AccessPoint { id: number; area: number; cell: number; roadCell: number | null }
interface PeriodCosts {
  roadTimeMin: Matrix;                         // motor vehicle minutes
  generalizedCostMin: Record<string, Matrix>;  // group and purpose, in equivalent minutes
  busShare: Matrix;                            // realised fraction, null if no trips
}
interface TrafficState {
  access: AccessPoint[];                       // matrix order by stable point ID
  costs: Record<Period, PeriodCosts>;
  freightDelivery: Record<string, number>;     // delivered / requested for positive requests
  hubPassengerLoad: number | null;
  worstVc: number | null;
  meanCommuteMin: number | null;
}
```

Both axes index access points, including multiple points in a single area. Use ordered group and purpose keys. Store unreachable times as `null`. Reject missing or non-finite numeric fields at validation. Test for `null` before addition, threshold comparison, sorting or exponentiation. A genuine zero-minute connection is valid. A zero denominator yields a null ratio and explicit counts or status. Never turn a missing route into a zero cost. At open, recompute affected costs on surviving links before evaluating alternatives. A cached shortcut through a closed bridge cannot justify holding a job.

Save a compact dated record alongside these summaries. Keep the graph version and active link IDs, directional times/flows by purpose and period, crossing delays, fixed bus runs and segment occupancy, hub quantities, unmet trips and any outstanding commitments. Keep geometry sufficient for the completed month if a map change intervenes. Reconstruct display cells from those records. Reassigning from post-move population would change the inspector after reload.

```ts
interface CellTraffic {
  cell: number;
  period: Period;
  from: number; to: number; // directed link, also distinguishes raised axes
  totalPcu: number;
  capacityPcu: number;
  vcRatio: number | null;
  speedRatio: number | null;
  byPurpose: { work: number; school: number; goods: number; leisure: number; feeder: number; bus: number };
  junctionVc?: number | null;
}
interface HubTelemetry {
  gatewayId: string;
  corridor: ExternalCorridor;
  freightDemand: Directional;
  freightFlow: Directional;
  freightCap: Directional;
  passengerDemand: Directional;
  passengerFlow: Directional;
  passengerCap: Directional;
  localFeederVc: Record<Period, number | null>;
}
```

## 4. Algorithms: The 4-Step Macroscopic Pipeline

The four operations below run at their consuming phase in §2. Only the final network assignment waits for the end of needs.

### 4.1 Step 0 — Contracted road graph and stable access

Build directed links from `roadJoins(roads, cell, width, apartOf(state))`, `roadClasses` and `junctions`. Keep gateway yards, stops, access points, intersections, road-class boundaries and a deterministic anchor on isolated rings. Split an overpass into independent N–S and E–W nodes without turns, crossing delay or frontage. Share this topology with reach, works, freight and both renderers. A utility transfer across the decks needs an explicit connection.

Contract remaining degree-two chains of the same class. Count 0.1 km per centre-to-centre hop. Retain constituent cells for display. Free-flow minutes equal `60 × km / speedKmh`. Crossings have their own service capacities by kind. Exclude closed or zero-capacity links entirely. New links start with free-flow time.

**Stable access points.** Anchor homes, jobs, facilities and hub yards to fixed cells. Seed at least one access point per area and road-connected sub-component, with distinct anchors for separated uses, e.g. a housing cluster and a factory on opposite banks. For area-only stock, allocate to compatible anchors by occupied floor or staffed capacity, rounding to preserve totals. Persist access IDs, including home and job endpoints for held matches. Add anchors as land opens. Reattach only affected points to the nearest legal road in the same barrier-defined catchment, tie by cell ID. Leave a point unattached when no route exists. Preserve the IDs across component splits and mergers. Newly built floor never shifts old trip ends to a new centroid.

### 4.2 Step 1 — Demand by direction and period

Each monthly journey has origin, destination, group, purpose, direction and period. Include **intra-area** journeys. Estimate local walking distance from pedestrian links and access legs, with a positive within-cluster distance for distinct premises sharing an anchor. Reserve short feasible walks locally with zero road load. Never walk through a barrier. Route all residual demand between the actual anchors, splitting an overly coarse cluster if it hides a road journey. Cross-area trips can also be short walks.

Use exactly **Peak** and **Off-Peak**. Allocate outbound and return legs explicitly with purpose-specific shares that sum to one per direction. Peak covers the busy windows, Off-Peak the remaining operating time. Scale a directional hourly link capacity by the represented hours per day and days per month for that period. Scale junction capacities on the same basis. Compare monthly passenger-car equivalents (PCU) against those capacities. Periods have separate volumes and queues. The hub's directional monthly limit is shared across both.

| Request | Authoritative source and timing |
|---|---|
| Work | Job assignments by actual pre-move home and workplace, attendance days and shifts. Seasonal absentees retain eligible jobs but generate no commutes. A worker makes the journeys once regardless of service-post classification. |
| School | Continuing seats plus new assignments. Count days actually attended. A missed trip can leave a pupil absent while retaining a seat. |
| Health, leisure, culture | Realised monthly visits after eligibility and capacity checks. A clinic visit expires that month. |
| Intercity feeders | Reserved inbound/outbound journeys from §3.3 including migrant moves and Spring Festival travel. |
| Freight | Dispatches from §4.5 plus explicit empty returns if configured. Split daytime drayage and evening traffic. Apply the Q4 surge once to physical order requests upstream. |

Record suppressed journeys separately by reason. Do not count them as road load. Track every requested leg as served or unmet, with transfer boardings separate from passenger journeys.

### 4.3 Step 2 — Mode Split (Multinomial Logit)

For each group, purpose, period and pair of access points, discard unavailable modes first. Require a door-to-door path, an affordable fare, a feasible return when needed and access to that kind of vehicle. Use prior experienced times on still-open links and the current timetable. Let `v` be a positive value of time in nominal yuan/minute derived from earnings or a wage-indexed fallback. Express disutility in equivalent minutes.

| Mode | Generalised cost | Road accounting |
|---|---|---|
| Walk / bike | Access and travel time plus a distance penalty beyond the comfort range. Apply crossing and bicycle restrictions. | Walk zero, cycling a calibrated PCU per bicycle on ridden roads. |
| Bus | Access + expected wait + in-vehicle time + transfer walk/wait + egress + crowding penalty + fare / v. Allow direct or one-transfer journeys. | Vehicle runs only. Each rider adds zero PCU. |
| Motorised | Access + road time + waiting + out-of-pocket cost / v. Model eligible work-unit vans, hired vehicles and available limited private travel. | Divide passengers by occupancy and charge PCU per vehicle once. |

For feasible modes use the stable softmax below. If the feasible set is empty, return `null` and an unmet request.

```text
weight[m] = exp(−theta × (GC[m] − min(GC)))
P[m] = weight[m] / sum(weight)
generalizedCostMin = sum(P[m] × GC[m])
```

Use largest remainders to split whole trips. Reassign refused shares only across remaining feasible alternatives. Count unresolved trips as unserved. Reserve each affordable fare against available funds before boarding, release it on refusal and carry the charge with the traveller if they move. Settle it once as a bill and once as the operator’s matching receipt. For traffic without household feedback, use a wage-based travel allowance for eligibility and record aggregate fares directly. Never draw on diagnostic savings.

**Bus service.** For each active line and period calculate the following from the congested times along the ordered fixed stop paths (§3.2), including every intermediate leg.

```text
roundTripMin = outboundMin + inboundMin + dwellMin + layoverMin
departuresPerDirection = floor(fleet × operatingMinutesInPeriod / roundTripMin)
segmentSeatsPerDirection = departuresPerDirection × seatsPerBus
expectedWaitMin = operatingMinutesInPeriod / (2 × departuresPerDirection)
```

Use monthly operating minutes and disjoint service windows. Reject a nonpositive cycle. A period with no departures has no service or wait estimate. Reserve one seat on each traversed segment in its direction. Release the seat after alighting. Allocate simultaneous requests using the most constrained segment's proportional share, round deterministically within all segment limits, then retry residual demand. Reserve both legs of a transfer atomically. Share the same seat book across holidays, workers and services in phase order. A rejected passenger incurs no fare for the refused journey.

Charge `departuresPerDirection × pcuPerBus` on each directed segment traversed, including empty runs. Sum repeated traversals. A road bypass built beside the line cannot reroute buses between assignment passes. Congested cycles update next month's departures.

**Employment and services.** In `labour.ts` recheck incumbents after closures, including same-area pairs. If a legal alternative exists, reroute. If the workplace is cut off, release the match before pay, return the worker and post to their pools and record the loss. Keep feasible incumbents subject to turnover and layoffs. For new posts replace both automatic local filling and reach-class pass 2 with one constrained match.

1. Filter vacancies by skill and legal access. Exclude null or over-budget travel. Weight each candidate by `vacancies × exp(−gamma_work × generalizedCostMin)` with an optional finite local preference.
2. Propose from idle workers, cap contested posts across origins, distribute by largest remainder with stable ties, then retry remaining eligible pairs. Never exceed either pool. Reserve feasible commutes for accepted matches. Reopen rejected matches if no alternative can carry the worker. A missed attendance day does not itself dissolve a continuing job.
3. Share the same feasible access calculation with housing choice, school and clinic allocation. Re-evaluate fares and remaining seats as they are taken. Count actual travel minutes, including walking, transfers and waiting, for `commuteMin`. Exclude fare equivalents and disutility penalties. Report unmet travel distinctly from a short commute.

### 4.4 Step 3 — Traffic assignment

Run the Method of Successive Averages (MSA) independently for each period on the directed graph. Fixed loads `F` include bus runs and any explicitly fixed routes. Initialise variable flows `V` at zero. For each link with positive capacity and each shared crossing use the Bureau of Public Roads volume-delay curve with its own parameters.

```text
ratio = (F + V) / capacityPcu
time = freeFlowMin × (1 + alpha × min(ratio, vc_max)^beta)
```

Starting values are `alpha = 0.25`, `beta = 4`, `vc_max = 3`. Apply the same form to base junction delay using aggregate arriving flow across competing approaches. Charge a crossing once per passage. Record raw overload even beyond the delay cap.

1. At pass `k = 1 … K`, compute delays and run deterministic Dijkstra from active origins with stable node and link tie-breaks. Load eligible variable journeys by purpose onto shortest legal paths as auxiliary flows `Y`. Keep fixed service on its itinerary.
2. Update `V ← V + (Y − V) / k` separately for each purpose. Include `F` once when pricing and reporting. Preserve path weights so split traffic contributes its actual exposure.
3. After `K = 5` passes recompute link and junction times. Derive vehicle `roadTimeMin` for trucks and the next bus plan. Compute experienced passenger minutes on the paths used, including bus stop paths, and aggregate by attended journey. Refresh group-specific `generalizedCostMin` for the next decisions. Never substitute road-only minutes for a passenger's journey.

### 4.5 Step 4 — Freight reservations and congestion feedback

Phase 1 [freight](../../../packages/sim-core/src/freight.ts) estimates tonnage from nominal output and exempts disconnected deliveries. When traffic is enabled use the following quantity ledger.

1. **Request at planning.** Forecast pre-freight firm demand from physical orders, input requirements and usable capacity. If only nominal values exist use `tonnes = nominalOutput / sectorPriceIndex × tonnesPerBaseYuan` with a positive index on the same base as the coefficient. Use physical crew-months for materials. Track imports, exports and construction by origin, cargo, compatible market, direction and period.
2. **Reserve together.** Rank feasible routes using lagged directional truck time, corridor affinity and residual headroom. No route means zero delivery. Only explicitly tagged pioneer construction may draw on a separately capped local supply to build its first connection. Record this source outside gateway throughput. Never exempt a disconnected factory or an ordinary construction job.
3. **Apply road delay once.** For each feasible route, estimate the dispatchable share from prior congestion, e.g. `1 / (1 + kappa × max(0, pathVc − 1))` with nonnegative `kappa`. Average by actual prior path shares, default to free flow on new links. Split requests among alternatives without duplicating tonnes. Ration simultaneous reservations across users and both periods against each live directional gateway cap, with stable proportional allocation in fixed mass units. Retry eligible alternatives against residual supply. Record the reason for each remaining shortfall.
4. **Dispatch during work.** A reservation bounds feasible work or output. If a processing contract needs both directions, take the limiting fraction once. Release unused slots to remaining feasible requests before dispatch closes. Freeze actual quantities before computing truck PCU. Charge `tonnesDispatched × drayagePcuPerTonne` on local yard legs, including rail and sea cargo. A port without an inland rail connection must haul all dispatched containers on local roads.
5. **Close.** For this slice dispatch and delivery occur within the same month. `requested = delivered + deferred + cancelled`. Carry deferred quantities into the next request exactly once. `delivered ≤ reserved ≤ current capacity` at each hub and direction, summed over users. `freightDelivery` is a report. If materials or hiring already constrained output, never multiply production or sales by a second delivery penalty. This month's realised path congestion informs the next plan. Current closures and throughput limits take precedence over last month's successful deliveries.

## 5. Inspection and visual contract

- **Logistics overlay.** Switch between Peak and Off-Peak, direction and purpose. Show V/C bands below 0.7, from 0.7 through 1 and above 1, plus closure and crossing markers. The 2D overlay and Stage 3 silhouettes use the same completed month's volume, speed and purpose mix.
- **Road and junction inspector.** Show road class, directional load versus capacity, speed ratio, contributing purposes, crossing delay and upgrade action. Distinguish bus vehicles from riders. Show wait, busiest segment, spare seats, missed boardings and severed legs.
- **Hub inspector.** Show active corridor, directional requests, delivered passengers and tonnes against capacity, charter seats, queued or cancelled shipments and feeder V/C. Explain whether an upgrade would relieve a terminal or move the queue.
- **Population inspector.** Distinguish local walks, fares, failed journeys, actual commute minutes, missing seats and unreachable services. Show the specific blocked route or alternative. Follow the selected language and bilingual place-label rules.

## 6. Expansion and saves

Begin with seven playable areas. Add Futian and later western connections through area and gateway content. Preserve fixed access points and transfer existing residents, jobs and outstanding commitments when a card-only area becomes playable. Report changed coverage separately from migration. A new connection gets fresh feasible paths without altering unrelated IDs.

Migrate `sz-save` v9 through population v10 to traffic v11. Initialise missing junctions and lines to empty, `nextBusLineId = 1`, and omit `traffic` until initialised. Derive opening access from fixed sites and legal road connections. Initialise reachable costs at free flow, unreachable entries at `null`, and leave unknown past observations absent. History may append mean commute, peak V/C, boarded riders, freight losses and hub passenger load. Save at completed boundaries and restore outstanding requests and reservations exactly once. The [save validator](../../../packages/sim-core/src/save.ts) rejects non-finite numbers.

## 7. Acceptance tests and exit gate

Required headless checks in `packages/sim-core/test/traffic.test.ts` and the coupled scenario suite follow.

1. **Compatibility and replay.** With traffic disabled reproduce the Phase 1 and Stage 1 baselines. With traffic enabled, switching observation alone on/off leaves economic outcomes and journeys identical. Save and reload after closure and after expansion. Compare null routes, outstanding requests, per-purpose telemetry and next-month results. No traffic RNG draws.
2. **Topology.** Overpasses prohibit turns and approach frontage. An unrelated development cannot shift an access point. A worker walking next door generates a counted journey with zero PCU. A same-area worker across a river loads the bridge. Sever it and verify reallocation or a released job before wages. No component may become connected through its area ID.
3. **Travel choice.** Two origins contest ten jobs and fill at most ten. A cheaper feasible bus can open a job or school while car travel time stays fixed. An unaffordable taxi cannot rescue an isolated worker. Confirm a transfer never consumes a partial seat reservation.
4. **Bus arithmetic.** Two buses, 600 operating minutes, a 60-minute cycle and 30 seats produce 20 departures each way and 600 seats per directed segment. With 650 requests on one segment, at most 600 board. Spill 50, charge only boardings and compare empty and full vehicle load at unchanged service. Doubling the cycle halves departures.
5. **Time and capacity.** Moving all truck dispatches off peak leaves peak link volumes unchanged under fixed other trips. Daytime drayage competes with commuters. Upgrading a binding junction reduces delay. A jammed gateway can remain binding. Purpose PCU sums equal the directional total everywhere.
6. **Physical freight.** Scale nominal output and the output price index together. Tonnes and truck loads stay fixed. Request 100 tonnes against a live cap of 60 after a month of full delivery. Across firms, construction and both periods at most 60 cross. With otherwise adequate capacity, output can reach 60%, avoiding a second reduction to 36%. Close the last connection and verify the pioneer exception only.
7. **Holiday rush.** Denied departures stay home, delayed returns remain away and no traveller disappears. An inaccessible station contributes no seats. Additional reachable capacity can raise feeder loads. An unconnected western port ships nothing through its local road yard.
8. **MSA symmetry and scale.** Use two identical parallel links with positive volume delay, no fixed flow, equal initial cost, one origin and total demand twice one link's capacity. Stable all-or-nothing ties give 60/40 after five passes and 50/50 after twenty. Reverse IDs and verify the tie bias swaps sides with unchanged aggregate travel cost at each pass count. Compare cost, delivery and project ranking against 20 passes. Investigate any reversed investment recommendation before accepting five. Measure runtime, memory and save size over 7 → ~20 areas and ~1,500–2,000 road cells at expansion scale. Compare uninterrupted 156 months with 96 months plus a reloaded 60.
9. **Player choice.** Under equal starting resources, make widening, a bus and different factory siting each win in a distinct fixture. Compare leaving the village alone with the village upgrade, immediate clearance and replacement-housing-plus-bus alternatives from the [living-city review](../living-city-review.md). Track affected groups, access, rents, shipments and operating costs over eight quarters.

## 8. Build order, and what the built game does

Each step leaves the game playable. A step is shown before it is felt.

| Step | What it adds | State |
|---|---|---|
| 1 | Journeys to work, school, services and the gateways on the real roads; rush-hour map; how people get to work | Built |
| 2 | Traffic is felt: slow roads limit jobs, services and deliveries; widening relieves them | Built |
| 3a | Bus lines (§3.2, §4.3), and who has a bicycle | Built |
| 3b | Better crossings (§3.1) | Shelved until a crossing holds traffic up, by the project owner on 2026-12-25 |
| 4a | A second bridge at Wenjindu, the Huanggang goods yard, and goods sent on from a full crossing | Built for the years from 1988 ([chapters §10](chapters.md)) |
| 4b | Freight reservations, hubs and Spring Festival seats (§3.3, §4.5) | Shelved until the game runs past 1984, by the project owner on 2026-12-25. Measured again to the end of 1987: crossings still have room |

**Limits measured before January 1984** (2026-12-25; figures in the [tuning log](../m6-tuning-log.md)):

- **Crossings.** Only the old-town crossing goes over its limit, and widening the old-town track clears it.
- **Gateways.** None passes 30% of its capacity. Goods fell short only where a narrow road led to the gateway, which today's freight rule already limits.
- **Spring Festival.** The scripted city sends home about a fourteenth of the people the railway carried in an average month of 1983, so seats would run short only with an invented figure.

**Measured again to January 1988** (same day; [tuning log](../m6-tuning-log.md)):

- **Luohu is a third full.** What stops exports is the road: an area's goods all leave by one way, and an avenue carries 30,000 tonnes a month. In the historical run Shangbu reaches that in 1986. No player can widen an avenue, so new factories must go to other areas. The briefing and the Economy drawer say which road or crossing is full and what helps (`stuckGoods`).
- **A second bridge at Wenjindu** (on record for 1984, `phase2.crossing.wenjindu_second_bridge.1984`) was tried with goods spilling over from a full crossing. It moved no result before 1988, so it was set aside then and is built now, as step 4a.
- **Raised to 80,000** on 2026-12-25 (m6-tuning-log.md, last section). Before that: 30,000 tonnes a month is about a tenth of what the traffic model lets an avenue carry. Raising it lifts 1987 output from 3.95 to 4.41 times 1983's, further past the record's 3.72, so growth needs tuning first.

**Step 4a: crossings** (`freight.ts`).

- **A gateway can open later.** `requires` names an unlock key that an event sets. Until then it has no yard, no map label and no row in the Economy drawer. More than one road gateway may face Hong Kong when the later ones carry `requires`.
- **Which gateway.** The widest path wins, then the firm's own kind (rail or road), then the nearest.
- **A full gateway sends goods on** to the face's others, in content order, over their own roads and into the room their own goods leave. Demand moves with them, so nothing is counted twice. Lorries drive to the crossing the goods really use.
- **A finished project widens a gateway** by `params.projects.<id>.gate` (`gateCapacity`). A `crossing` project is built once, in its own area.
- **Places that open after 1979** are in the site register as `in_start_state: opens_later`: they give a cell and never show on the start map.
- **The record on capacity.** In 1990 Wenjindu averaged 10,200 vehicles a day and was full, Shatoujiao 1,850 and Huanggang 1,400 (`phase2.crossing.road_traffic.1990`, a lead). Those are vehicles from all of Guangdong, so the game's tonnes are not taken from them. Shatoujiao is outside the playable land and is not modelled.

**Step 1** is [`traffic.ts`](../../../packages/sim-core/src/traffic.ts), gated by `params.traffic`, at the tail of tick step 9. It writes `state.traffic`. Next month's choice between bicycle and ride uses last month's times. Every number in `params.traffic` is a placeholder.

Where it differs from the sections above, on purpose:

- **Saved state (§3.4, §6).** It saves each stretch's loads and slowdown, each crossing's delay and each area's commute, not the time matrices, which follow from them. The field is optional, so the save version stays 14.
- **Access points (§4.1).** One for each area's old settlement, each zone's middle and each gateway. Their cells never move; the road each uses is its nearest, worked out monthly. A facility uses the nearest point in its area.
- **Barriers.** Inside one area, places whose roads don't join are walked between over dry land. Water and tidal flats stop people, and also stop a place from using a road on the far bank.
- **Work (§4.2).** Pairs come from the jobs already held. Within a pair of areas, people are spread so homes and jobs keep their proportions and nearer pairs are likelier.
- **Modes (§4.3).** On foot below 1 km, then bicycle or a ride in a work-unit van. Loads are fractions of a trip; whole trips matter once seats are counted.
- **Not counted yet:** arriving migrants, Spring Festival travel and unserved trips.

**Step 2** is `params.traffic.felt`; without it traffic is shown only. Last month's jams act on this month:

| What | Rule |
|---|---|
| Bicycles | Slowed as vans are until getting off and pushing is quicker (2.4 times). Everyone queues at a crossing |
| Jobs in other areas | Nearer ones are likelier, and none past `budget_min` (75 minutes). Of workers whose way has grown past it, `quit_far` give up each month. A job no road leads to is lost at once, before pay |
| Services | Distance counts jammed kilometres as longer, so people use nearer ones or go without |
| Work need | A mean way to work past 30 minutes takes 1% off per minute, at most 30% |
| Firms' output | 1% lost for each minute jams add to their workers' way to work, at most a fifth |
| Exports and inputs | On the way to its gateway, a load meets the fullest road or crossing: `1 / (1 + kappa × excess)` gets through, by period. The firm posts that many fewer jobs, as it does when a gateway is full |

- **Jobs in the same area are still filled first** (§4.3 wants one match for all): that is the local preference, and areas are 2 to 6 km wide.
- **The area pairs' times** run from the road nearest each area's middle, as the services' distances already did, not between access points.
- **Building materials** are not held up by jams yet; that belongs with freight reservations in step 4.

**Step 3a** is [`buses.ts`](../../../packages/sim-core/src/buses.ts) and the bus parts of `traffic.ts`, under `params.traffic.bus`. A city without lines plays as if the block were absent. Every number is a placeholder except the range of fares (`phase1.transport.fares_1981`).

| What | Rule |
|---|---|
| Bicycles | `bike_share` says who has one: 70% of settled people, 30% of migrants. The rest walk trips longer than 1 km, or take a van or a bus |
| Vans and minibuses | ¥0.05 a km. At ¥0.02 they carried almost everyone without a bicycle |
| A line | 2 to 12 stops on city roads and 1 to 60 buses. Paths are found every month by last month's times; a cut road stops the line |
| Trips | `floor(buses × minutes ÷ round trip)` each way, by period. Half the gap between buses is the wait |
| Riders | Up to 800 m on foot to a stop. Own way, van and bus compete by minutes, with fares counted at half the wage. Commuters and pupils pay half the fare |
| Seats | 60 a bus. On a stretch with too few, everyone who asked gets the same share, there and back. The others go as they would without the bus |
| On the road | Each trip loads the road, full or empty. Riders load nothing |
| What it changes | Fewer bicycles and vans in a jam, a shorter way to work (mood), nearer jobs and services in other areas |
| Money | A bus costs ¥40,000 from money for projects. Six staff at the state wage and ¥300 a month run it. Fares are revenue in the same month |

Where it differs from the sections above, on purpose:

- **Stops are road cells**, not access points: the player clicks the road.
- **One bus per journey.** There are no transfers yet.
- **Fares are not taken from household budgets.** Those budgets do not yet pay for travel of any kind.
- **Spare buses.** Buses taken off a line stay with the city and go out again for free.
- **The area pairs' times** count the minutes a bus saves over a bicycle, for the share of riders who find a seat.
- **No line at the start.** The town had two routes and twelve buses in 1979 (`phase1.transport.bus_fleet_1979`), and the scripted runs open none, so the calibrated history has no buses.
