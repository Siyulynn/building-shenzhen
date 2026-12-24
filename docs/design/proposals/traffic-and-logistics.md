# System spec: traffic, transit and logistics (Stage 2)
**Status:** draft v0.1 (Roadmap to 1992, Stage 2). **Covers:** `PLAN.md` §3.3 (commute-time gravity matching) and §3.7 (roads, road graph, buses, ports, crossings), extending `road-junctions-plan.md` (Step 2 junction pieces), `phase1-slice.md` §5.11 (reach) and §5.12 (freight). **Depends on:** `population-and-needs.md` (real non-work O-D trips and commute mood), `buildings-and-construction.md` (road cells, `roadJoins`, `roadsApart`), and `fiscal-and-macro.md` (bus line obligations, junction project costs).

Every number in this spec is a **starting parameter** (in `params/slice.yaml` under an optional `traffic` block) unless it cites a claim in `data/evidence/claims/`. Historical notes without claim IDs are **`lead` / design notes** per `docs/research/evidence-protocol.md`.

---

## 1. Purpose
In the Phase 1 baseline, roads only test binary connectivity (`reachClasses` in `reach.ts`), and freight (`freight.ts`) runs independent per-gateway maximin (`widestPaths`) where two areas using the same road never compete for capacity, crossings cost nothing, and commuters never touch the road network.

Stage 2 replaces both with a **unified macroscopic transport and logistics simulation**:
- **People and goods share the same roads and crossings.** Factory trucks, port container traffic, buses, cyclists and commuters load the same links and junctions.
- **Distance and congestion matter.** Opening Futian (and later OCT, Nantou and Shekou) gives the city real spatial stretch: congested corridors lengthen commutes, drag down mood, leave distant jobs unfilled, and throttle factory exports and construction materials.
- **Four distinct player levers, each optimal in a different bottleneck:** widening roads (`track → street → avenue`), adding auto-routed bus lines, upgrading crossings (circles, overpasses, interchanges), and spatial layout (siting housing and industry closer together or nearer gateways).
- **Direct visual feed for Stage 3 ("See it move"):** Every road cell exposes deterministic per-purpose traffic flows and speed ratios so the 2D logistics map and 3D silhouettes reflect real congestion without a second simulation.

**Non-goals:**
- real-time traffic physics, lane-changing or individual vehicle agents (`PLAN.md` §1);
- free-angle vector road replacement of the 100 m campaign grid (`road-junctions-plan.md` Step 3 stays deferred);
- metro / rail passenger transit (deferred to post-1992 eras).

---

## 2. Gating and Backward Compatibility
Stage 2 is gated behind an **optional `params.traffic` block**:
- When `params.traffic` is absent, `labour.ts` uses `reachClasses` (`reach.ts`), `freight.ts` uses `widestPaths`, `needs.ts` uses static distance, and all Phase 1 (1979–84) golden runs and Stage 1 tests remain bit-for-bit unchanged.
- When `params.traffic` is present, tick step 10 (`traffic`) runs every month after `needs`, `labour.ts` switches to gravity matching over `state.traffic.travelTimeMin`, and `freight.ts` reads congestion-adjusted corridor delivery shares from the unified assignment.
- All algorithms are **100% deterministic with zero RNG draws**, fast enough to simulate 1979–1992 (159 months) in well under a second on top of existing tick time.

---

## 3. Data Model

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
- **Plain crossings** are never stored; any road cell with `roadJoins` degree ≥ 3 and no `RoadJunction` entry is a plain crossing with capacity strictly below the sum of its feeding roads.
- **Overpass frontage rule (`road-junctions-plan.md`):** neither the overpass cell nor its two `approaches` confer frontage for zones or structures.
- **Works orders:** Upgrading a crossing (`build_junction`) uses the existing `worksOrders` queue (`kind: 'junction'`), consuming money, crews and land checks (refusing with typed reasons: `not_a_crossing`, `no_room_for_approaches`, `protected_site`, `insufficient_land`).

### 3.2 Auto-routed bus lines
Players manage transit at the **corridor / stop level** rather than drawing individual cells:

```ts
export interface BusLine {
  id: number;                      // from nextBusLineId, never reused
  name: LocalizedString;
  stops: number[];                 // ordered playable area IDs (length >= 2, no consecutive duplicates)
  fleet: number;                   // integer buses assigned (>= 1); determines seat capacity & monthly upkeep
  active: boolean;                 // player can pause/resume a line
  created: YM;
}
```
- **Auto-routing:** Each consecutive stop pair `(stops[k], stops[k+1])` is automatically routed along the shortest free-flow (or previous-month) road path on the contracted road graph `G`, avoiding overpass dead-ends. If a pair becomes disconnected (e.g. a bridge or road cut), that leg is marked `severed` and serves no riders until reconnected.
- **Player actions (`PlayerAction`):**
  - `{ type: 'create_bus_line'; stops: number[]; fleet: number; name?: LocalizedString }`
  - `{ type: 'edit_bus_line'; line: number; stops?: number[]; fleet?: number; active?: boolean; name?: LocalizedString }`
  - `{ type: 'remove_bus_line'; line: number }`
- **Fiscal cost:** Buying/expanding `fleet` pays capital cost per bus from project money; active buses create recurring `payroll` + `service` (fuel/maintenance) obligations per bus-month, partially offset by farebox revenue (posted to `general` ledger).
- **Stage 5 hook (1989 private minibuses):** A policy lever (`minibusPolicy: 'banned' | 'regulated' | 'open'`) adds flexible private transit capacity along high-demand corridors with zero municipal payroll cost, higher PCU per rider than municipal buses, and added safety/order scrutiny.

### 3.3 Seaports and gateways
Extend `FreightMode` in `freight.ts`:
```ts
export type FreightMode = 'rail' | 'road' | 'sea' | 'air'; // sea (Stage 5 western ports), air (Stage 5 airport)
```
- Every gateway remains a record in `gateways.yaml` with `faces`, `mode`, `cell` and directional capacities (`in`, `out` in tonnes/month).
- **Rail gateways** carry long-haul freight off the road network once it reaches the rail yard, generating **road drayage** only between each area and the rail yard cell.
- **Road crossings** (Wenjindu, Guangshen Road, and later Huanggang) and **western seaports** (Shekou, Chiwan, Mawan — which have no rail link before 1993–94) push 100% of their freight onto road corridors as heavy trucks.

### 3.4 Compact persisted vs. derived traffic state
Only the lagged inter-area summary needed to keep `step()` acyclic is persisted in `GameState.traffic`:

```ts
export interface TrafficState {
  areaIds: number[];               // playable area IDs in matrix order
  travelTimeMin: number[][];       // [i][j] congested one-way travel time in minutes (Infinity if unreachable)
  busShare: number[][];            // [i][j] realised bus mode share in [0, 1]
  freightDelivery: Record<string, number>; // `${area}:${face}:${dir}` -> delivery ratio in [0, 1]
  worstVc: number;                 // citywide peak link/junction V/C ratio last month
  meanCommuteMin: number;          // citywide worker-weighted mean commute last month
}
```
Detailed per-edge and per-cell loads (`TrafficTelemetry`) are **derived views** recomputed deterministically from state + content, never saved:

```ts
export interface CellTraffic {
  cell: number;
  totalPcu: number;
  capacityPcu: number;
  vcRatio: number;                 // totalPcu / capacityPcu
  speedRatio: number;              // freeFlowTime / congestedTime in (0, 1]
  byPurpose: { work: number; school: number; goods: number; leisure: number; bus: number };
  junctionVc?: number;             // present on crossing cells
}
```
This is the exact contract read by:
1. the **2D logistics & congestion map overlay** (heatmaps, bottleneck pins, corridor flow breakdown), and
2. **Stage 3's 3D silhouettes** (density proportional to `totalPcu`, speed proportional to `speedRatio`, colour mix from `byPurpose`).

---

## 4. Algorithms: The 4-Step Macroscopic Pipeline

All four steps run inside **tick step 10 (`traffic`)**, immediately after `needs` (step 9).

### 4.1 Step 0 — Contracted Road Graph `G = (V, E)`
Built directly from `roadJoins(roads, cell, width, apartOf(state))` (`network.ts`), `roadClasses` (`freight.ts`) and `state.junctions`:

1. **Overpass splitting:** Any cell `c` with `junction.kind === 'overpass'` (`raisedAxis: 'ns' | 'ew'`) creates **two independent nodes**: `(c, 'ns')` connecting only its N/S `roadJoins` neighbours, and `(c, 'ew')` connecting only its E/W `roadJoins` neighbours. Neither can turn onto the other.
2. **Key vertices `V`:**
   - Every non-overpass road cell with degree `≠ 2` (endpoints and crossings);
   - Every overpass split node `(c, 'ns')` and `(c, 'ew')`;
   - Every gateway yard anchor cell;
   - Every area portal cell (for each playable area, select up to `K_portals` road cells—default 1–2—closest to the area's built/zoned centroid and primary road junctions, deterministically by cell index).
3. **Edge contraction `E`:** Walk maximal degree-2 chains of identical `RoadClass` between key vertices. Each edge `e = (u, v)` stores:
   - `cells`: ordered cell list along the chain;
   - `lengthKm = cells.length * 0.1` (each cell is 100 m);
   - `freeFlowMin = (lengthKm / speedKmh[roadClass]) * 60`;
   - `capacityPcu = pcuCapacityPerMonth[roadClass]` (e.g. `track < street < avenue`).
4. **Junction capacities:** Each crossing vertex `v` carries `junctionCapPcu = junctionCap[kind]` (`plain < circle < interchange`; overpass split nodes have `junctionCapPcu = Infinity` and zero crossing delay).

**Complexity:** Even across a 1992 map spanning Luohu, Futian, OCT, Nantou and Shekou (~1,500–2,500 road cells), `|V|` stays roughly **60–250 nodes** and `|E|` roughly **100–400 edges**.

### 4.2 Step 1 — Unified O-D Trip & Freight Generation
Every trip entering the assignment comes directly from simulation stocks:

1. **Work commute O-D (`O_work[i][j]`):**
   - From `state.labour.held`: sum `h.n` grouped by `(home = i, area = j)`.
   - Multiply by `work_trips_per_worker_month` (two-way daily commute converted to peak-equivalent monthly flow).
   - **Gravity labour matching in `labour.ts` (step 5):** When `params.traffic` is active, Pass 2 of `labour.ts` (cross-area matching) replaces uniform reach-class sharing with a deterministic **gravity allocation** using last month's `state.traffic.travelTimeMin[i][j]`:
     - Pairs with `travelTimeMin[i][j] > max_commute_min` receive weight `0` (effectively unreachable even if connected by a jammed road).
     - Otherwise, area `i`'s idle workers weight area `j`'s vacancies by `vac_j * exp(-gamma_work * travelTimeMin[i][j])`, allocated via `largestRemainder` in stable area order.
2. **Non-work passenger O-D (`O_school[i][j]`, `O_leisure[i][j]`):**
   - Read directly from tick step 9 (`needs` §4.3): realised school flows go into `O_school`, and realised health, leisure and culture flows go into `O_leisure` (all scaled by monthly trip frequency per need).
3. **Freight O-D (`O_goods[i][g]`):**
   - Read firm export/import demands (`firmDemands` in `freight.ts`) and construction material demands (`materialDemands`), plus any Stage 4–5 warehouse/port demands.
   - Each `(area i, face, mode, dir)` demand chooses among reachable gateways matching its `face` (preferring lower congested road travel time + residual gateway headroom) and converts tonnes to truck PCU:
     $$\text{pcu}_{\text{goods}} = \frac{\text{tonnes}}{\text{tonnes\_per\_truck}} \cdot \text{pcu\_per\_truck}$$
   - Intra-area trips (`i === j`) do not load inter-area arterial links, though a small local-circulation share can load intra-area streets if desired (`intra_area_road_share`, default `0` in Stage 2a for clarity).

### 4.3 Step 2 — Mode Split (Multinomial Logit)
For each passenger O-D pair `(i, j)` (`i ≠ j`) and purpose `p ∈ {work, school, leisure}`, split person trips across three modes using a deterministic **Multinomial Logit (MNL)**:
$$P_m(i, j) = \frac{\exp(-\theta \cdot GC_m(i, j))}{\sum_{m'} \exp(-\theta \cdot GC_{m'}(i, j))}$$

| Mode | Generalized Cost `GC_m` | Road PCU per passenger | Notes |
|---|---|---|---|
| **Walk / Bike** | `distKm / bikeSpeed * 60 + bikeFatigue * max(0, distKm - bikeComfortKm)^2` | `pcu_bike` (e.g. `0.15`, `0` under 1 km) | Dominates short trips (< 4 km); rapidly unviable across Futian/Nanshan |
| **Bus** | `busInVehicleTime + waitMin(fleet) + crowdPenalty(load / cap) + fareTimeEq` | `pcu_bus / avgOccupancy` (e.g. `~0.05` effective PCU/rider; plus explicit bus fleet PCU on the line's route) | Only available if an active `BusLine` connects `i` and `j` (direct or 1-transfer with transfer penalty). Excess demand above line capacity raises `crowdPenalty` and spills riders to other modes |
| **Motorised** (danwei vans, taxis, cars, minibuses) | `roadTimeMin + motorCostTimeEq` | `pcu_motor` (e.g. `0.40–0.60`) | Always available when road-connected; expensive in PCU per passenger |

Bus lines also place their scheduled vehicle PCU (`fleet * trips_per_bus_month * pcu_per_bus`) directly onto their auto-routed edges so bus fleets share road congestion while saving far more PCU than the passengers they replace.

### 4.4 Step 3 — Traffic Assignment (MSA with BPR Volume-Delay)
Assign all road PCU flows (`work`, `school`, `leisure`, `goods`, `bus`) onto `G = (V, E)` using **Method of Successive Averages (MSA)** over `K` deterministic iterations (starting parameter `K = 5`):

1. **BPR edge travel time:**
   $$t_e(V_e) = t_{0,e} \cdot \left(1 + \alpha_e \cdot \left(\min\!\left(\frac{V_e}{C_e},\ vc_{\max}\right)\right)^{\beta_e}\right)$$
   (starting parameters: `α_e = 0.25`, `β_e = 4`, `vc_max = 3.0` so costs stay bounded and finite).
2. **BPR junction delay (on crossing vertices `v`):**
   Let `V_v` be the total PCU entering crossing node `v` across all incident edges.
   $$d_v(V_v) = d_{0,v} \cdot \left(1 + \alpha_j \cdot \left(\min\!\left(\frac{V_v}{C_v},\ vc_{\max}\right)\right)^{\beta_j}\right)$$
   During Dijkstra, traversing edge `e = (u, v)` has total cost `t_e(V_e) + d_v(V_v)`. (For overpass split nodes, `d_v = 0`.)
3. **Iteration loop (`k = 1 .. K`):**
   - Compute all-pairs shortest paths from each active origin portal using deterministic Dijkstra (binary min-heap, tie-break by lower node ID).
   - Route every O-D flow (tagged by purpose) along its current shortest path to accumulate auxiliary edge loads `Y_e^(k)` (by purpose) and junction loads `Y_v^(k)`.
   - Blend with step size `w = 1 / k`:
     $$V_e^{(k)} = (1 - w)\,V_e^{(k-1)} + w\,Y_e^{(k)}, \qquad V_v^{(k)} = (1 - w)\,V_v^{(k-1)} + w\,Y_v^{(k)}$$
     applying the same convex blend to every per-purpose component (`work`, `school`, `leisure`, `goods`, `bus`).
4. **Outputs after iteration `K`:**
   - Recompute final `t_e(V_e^(K))` and `d_v(V_v^(K))`, then run one final shortest-path pass to populate `state.traffic.travelTimeMin[i][j]` (shortest congested time between each pair of playable areas; `travelTimeMin[i][i] = intraAreaMin[i]`).
   - Unpack edge volumes `V_e^(K)` and junction `V_v^(K)` onto their constituent 100 m cells to build the derived `CellTraffic[]` view.

**Performance:** With `|V| ≤ 250`, `~20` active origins (areas + gateways), and `K = 5`, MSA runs ~100 tiny Dijkstras per month—well under **1 ms** in V8/Node.

### 4.5 Step 4 — Congestion Feedbacks
1. **Commute time → `PopGroup.commuteMin` → Mood (`needs.ts`):**
   - For each `PopGroup` `g`, compute employment-weighted average one-way commute from `state.labour.held` and `travelTimeMin[g.area][h.area]`.
   - Next month's `needs` step applies `commutePenalty(g.commuteMin)` directly to `targetMood(g)`.
2. **Travel time → Unfilled vacancies (`labour.ts`):**
   - Next month's cross-area matching weights drop exponentially with `travelTimeMin[i][j]` and hit zero above `max_commute_min`.
3. **Corridor & gateway congestion → Freight delivery (`freight.ts` / `industry.ts` / `construction.ts`):**
   - For each `(area, face, dir)` freight flow, compute its weighted path bottleneck `vcPath` (maximum `V/C` along its assigned edges and crossings).
   - Corridor throughput factor:
     $$\text{roadShare} = \begin{cases} 1 & \text{if } vc_{\text{path}} \le 1.0 \\ \frac{1}{1 + \kappa \cdot (vc_{\text{path}} - 1.0)} & \text{if } vc_{\text{path}} > 1.0 \end{cases}$$
   - Combine with the gateway's own pro-rata capacity share (`gatewayShare`, as in Phase 1):
     $$\text{freightDelivery} = \min(\text{roadShare},\ \text{gatewayShare})$$
   - Store in `state.traffic.freightDelivery`. Next month's `labour.ts` (firm posts) and `construction.ts` (material budgets) read this share—so **a jammed commuter road now genuinely slows factory exports and construction crews**, and heavy port/factory truck traffic jams commuters.

---

## 5. Opening Futian (Map Expansion Hook)
Per the Roadmap to 1992, traffic only becomes a binding constraint once the city stretches west beyond the compact Luohu–Shangbu core:
- Stage 2 unlocks the first **Futian** playable areas west of Shangbu (area 7) via `content/slice/areas.yaml` / chapter expansion data, while keeping Shekou and Nantou card-only until Stage 5.
- Because `G = (V, E)` and `TrafficState` are indexed dynamically by playable `state.areas`, adding Futian (and later OCT, Nantou and Shekou) requires **zero code changes** to the traffic engine.

---

## 6. Save Schema & Migration
- Bump `sz-save` version when Stage 2 ships (v11, or combined with v10 if shipped together).
- Migration to the traffic version:
  - `junctions` defaults to `[]` (every existing crossing is a plain crossing).
  - `busLines` defaults to `[]`, `nextBusLineId = 1`.
  - `traffic` defaults to `undefined` (recomputed cleanly on the first tick after load; when `params.traffic` is absent, stays `undefined`).
  - `history` gains optional series `meanCommuteMin`, `worstVc`, `busRiders`, `freightCongestionLoss`.

---

## 7. Acceptance Tests & Done-When Gate
From the Roadmap to 1992:
> **Done when** widening a road, adding a bus line and moving the factories are each the best answer in a different test city.

Required headless tests (`packages/sim-core/test/traffic.test.ts`):
1. **Regression invariance:** With `params.traffic` omitted, all Phase 1 and Stage 1 runs are byte-identical.
2. **Determinism & graph integrity:** Identical state + content produces identical `TrafficState` and `CellTraffic[]` regardless of insertion order; `overpass` strictly separates N–S and E–W flows with zero cross-turns and zero frontage on approaches.
3. **Parallel route splitting (MSA check):** Two parallel streets between area A and area B split traffic as load exceeds one street's capacity, rather than piling 100% onto a single path.
4. **Shared road competition:** Adding heavy commuter flow onto a factory-to-gateway corridor raises `V/C > 1`, increases `travelTimeMin`, lowers `freightDelivery`, and reduces firm output.
5. **Junction bottleneck:** A plain 4-way crossing feeding two busy avenues bottlenecks below the avenues' own capacity; upgrading it to a `circle` raises throughput, and upgrading to an `overpass` removes the crossing delay for both through-movements.
6. **Three-way strategic proof (Roadmap exit gate):** Three controlled test cities sharing the same `params.traffic`:
   - *City A (freight + mixed corridor bottleneck):* widening the connecting `street` to an `avenue` yields the highest net GDP + mood per yuan.
   - *City B (long commuter corridor, e.g. Shangbu ↔ Futian):* adding an auto-routed `BusLine` yields the highest congestion relief and mood gain per yuan.
   - *City C (misplaced industry across town from both workers and gateway):* rezoning/siting new factories near workers/gateway beats both road widening and buses.
7. **Stage 3 telemetry readiness:** Every loaded road cell reports `vcRatio`, `speedRatio`, and non-negative `byPurpose` sums matching `totalPcu` (within floating-point tolerance).
