# Will Shenzhen still feel alive in 2009?

**Design review · baseline `f2aa4e5` · [population v0.3](systems/population-and-needs.md) · [traffic v0.2](systems/traffic-and-logistics.md)**

**Verdict — keep the aggregate simulation. Change what it remembers.** The opening already has a good answer to “Why did this settlement grow here?” Infrastructure opens land, firms hire, migrants arrive, rents rise and villagers build. The new drafts give residents reasons to care about the city. The missing answer is “Why did this neighbourhood change hands, and where did its people and businesses go?” A city that only adds residents, road capacity and higher service tiers will play like the opening repeated at larger scale.

**First playable test** — give the mayor a crowded village beside a factory and a school across a busy corridor. Compare upgrading the village in place, clearing it immediately, and building replacement housing with a bus connection before clearance. Follow the same groups and workplaces for eight quarters. The player should see who moved, who kept a job or school place, who collected rent or compensation, what the trucks lost in traffic and what the city still owes. This tests both drafts against the [design pillars](pillars.md) without individual agents.

## Evidence from the running game

I ran the existing CLI policies on seed 1 through the closing visit. Each recorded 60 production months. These are end-state diagnostics from the opening slice. The new systems have no executable 30-year run yet. All quantities below are simulation results or illustrative arithmetic. They provide no historical calibration evidence.

| Policy | Held jobs | Home and job in same area | Same-area share | Induced informal service posts |
|---|---:|---:|---:|---:|
| Historical prologue | 56,788 | 51,557 | 90.8% | 10,035 |
| Aggressive | 46,490 | 41,556 | 89.4% | 10,045 |
| Cautious | 22,572 | 21,669 | 96.0% | 2,230 |

- **The traffic draft skips most job pairs here.** [Labour](../../packages/sim-core/src/systems/labour.ts) fills locally first. [Traffic §4.3](systems/traffic-and-logistics.md#43-step-2--mode-split-multinomial-logit) only splits trips between different areas. Many local trips should be walks. We currently have no way to tell a walk next door from a bus ride across a river inside one area. These percentages measure how many job pairs need a local travel rule. Estimating road traffic also requires mode and distance.
- **Housing is the critical missing link.** In a copy of the historical prologue's final state I removed all 9,721 m² of completed village rental floor in 深圳墟 / Shenzhen market town, then ran [housing](../../packages/sim-core/src/systems/housing.ts) once. All **2,901** renters left Shenzhen. Other areas in the same road reach class had room for **34,642** additional occupants under the existing crowding cap. That is theoretical headroom, subject to affordability, suitability and travel. The current step never checks those options. I introduced this artificial shock directly in memory. The game has no equivalent demolition action in the test.
- **Household purchasing power needs a funding check.** Applying the draft wage calculation to the final held jobs gives about **¥6.81m** against **¥4.86m** in the last month's simulated nominal GDP. This compares a closing payroll estimate with a monthly flow. It cannot establish an accounting error or rule out losses and external support. It does show why the two series need reconciliation before wages start driving another round of sales. For example, the run's services wage reached ¥109 per worker while [base service value added](../../params/slice.yaml) stayed at ¥50 per filled job. The [GDP calculation](../../packages/sim-core/src/systems/statistics.ts) already includes induced informal posts. Posts can be vacant.

## What to keep

| Design | Why it earns its place |
|---|---|
| Quarterly decisions with monthly resolution | A shipment delay can affect hours now, next month's move and the next review. Show that sequence to the mayor. |
| Named areas, building stocks, stable rights, dated alterations | They make a district recognisable decades later. Individual simulation belongs only where a particular site or right matters. |
| Registered, resident and present counts | They let the city promise services to one population while serving a different one. Keep seats reserved and daily attendance separate. |
| Log living standards, slow expectations, split prices | Equal proportional income gains stay comparable away from the scale limits. Food shocks and rent rises can affect groups differently. Keep service quality visible beside money. |
| Shared roads, explicit gateways and limited municipal resources | An exporter and a bus operator have competing interests in the same junction. Borrowing, maintenance and inspection risk give the decision consequences beyond one turn. |
| Temporary cleanups versus real upgrades | The existing [review system](../../packages/sim-core/src/systems/reviews.ts) distinguishes visible and actual illegality. Extend that distinction to fire access, sanitation and displacement. |

## Population and needs — before switching on feedback

### 1. Let residents put down roots

The [master plan](../../PLAN.md#32-pops-located-groups) separates skill, legal status, household composition, tenure and village rights. The draft adds `skilled` to the migrant kinds, while [today's groups](../../packages/sim-core/src/systems/common.ts) are keyed by area and kind. A local graduate could therefore acquire migrant exit and travel rules. Counts of children and local hukou alone cannot say how many children qualify for school.

Keep sparse groups. Split them only where a decision depends on the intersection, such as school-age children by eligibility, renters by tenure and workers by skill. Track children by broad age band, working-age adults and retired dependants. Re-estimate participation on adults to avoid excluding dependants twice. Seed opening households explicitly. A migrated save with zero children and no births or family arrivals cannot create a school shortage.

Each year, age cohorts, account for births and deaths, allow family reunion and permit or hukou changes. Reserve a local student's population while enrolled, count external entrants once, and move graduates into work, unemployment or an outward flow. A four-year course should change skills even when total population is unchanged. Austerity should constrain intake or cause recorded withdrawals. Give skills a buyer through actual technical vacancies and wage premiums before adding a university attraction multiplier.

**Invariant** — closing people = opening people + births + arrivals − deaths − external departures. Moving across town preserves months in Shenzhen, registration, savings and feasible job ties. Seasonal absence changes presence. Every split or merger transfers actual balances and people, including the subsets. Recompute per-capita savings from the total so newcomers cannot inherit a group's wealth for free.

### 2. Put a housing choice between displacement and exit

Use the [construction design's displacement rule](systems/buildings-and-construction.md#6-title-rights-and-compensation). Keep current homes unless displaced or a better offer clears a moving cost. Give displaced households first access to suitable units, then voluntary movers and new entrants. Rank alternatives by remaining income after rent and fares, reachable work, family suitability, service eligibility and ties. Apply a simultaneous capacity limit and retry rejected applicants. Report temporary crowding, waiting and external exits separately.

Reuse the [existing location-choice experiment](../spikes/phase1-location.md). With 100 hypothetical vacancies in 上步 / Shangbu, counting adjacent opportunities raised 蔡屋围 / Caiwuwei’s share of the location weights from 6.90% to 20.47% before capacity allocation. Changing the mathematical normalisation alone did nothing. Repeat that comparison with door-to-door times, then change just the bus service. Check where the movers settle and whether they can reach the jobs. A citywide population curve cannot distinguish these outcomes.

Keep distinct stocks of dorm/shed beds, village rentals, allocated flats and market units. A vacant single bed cannot house a family. Pay rental dividends from rents collected on occupied village floor, tracking the residual and tying payouts to rights even if the shareholder moves. Connect station access to rent bids, occupancy, future building starts and compensation. This is how a good transport project can eventually push out some of its beneficiaries.

### 3. Close the budget once

[PLAN §3.14](../../PLAN.md#314-consumption-supply-and-prices) pays necessities before remittances. [Population §4.3](systems/population-and-needs.md#43-monthly-sol-calculation-inside-tick-step-9) deducts remittances first and leaves surplus savings alongside a spending signal. Choose one priority rule. I recommend paying unavoidable bills and a minimum food basket first, then a remittance target, discretionary spending and savings. Let unmet commitments affect mood or arrears explicitly.

```text
opening savings + cash received + new borrowing
  = bills actually paid + consumption paid + remittances + debt payments + closing savings
```

- Separate the cost of achieving a living standard from actual purchases. Use the previous basket to price the same quantities, then allocate the affordable basket. With fixed nominal food share at a given level, a price spike by itself changes the price index but cannot raise that month's nominal food share as the acceptance test expects. A minimum quantity plus discretionary shares makes shortages and substitution visible. Record unmet essentials even at the SoL floor.
- Start from [existing induced service jobs](../../packages/sim-core/src/growth.ts). Divide last month's locally captured sales among formal shops and flexible sellers once. Allow only the remaining funded casual work from construction. Replace the old spending proxy when the new ledger takes over. Imported goods leave a local margin. Track taxes, rent transfers and value added separately. A spending loop with no external demand should settle or contract under leakage.
- **Scale check.** At the draft's own prices and steady weights, level 13 in the 1984 example requires about ¥133 per person per month after housing and transfers. Level 22 in its 2009 example requires about ¥2,356. Compare those requirements with household distributions, including dependants, before choosing car or school thresholds. Track the shares stuck at 1 and 30. The proposed normal spread is useful for gradual adoption but cannot reveal real poverty within a group.
- With a real living-standard pull, specify whether the existing [nominal wage gap multiplier](../../packages/sim-core/src/systems/migration.ts) survives. I would replace it with expected purchasing power for a newcomer, including the chance of work and attainable rent. Keep networks and permits. Use offers as a fallback for empty groups. Two pulls of 0.9 and 1 with weight 0.5 give **1.35** under the draft formula. If the result is a probability use a bounded union, such as `1 − (1 − vacancyPull)(1 − weightedSolPull)` with both inputs bounded. If it is a rate, document units and test maximum flows. The vacancy floor can otherwise hide inland catch-up.
- Preserve observation-only mode. [Population §2 and §5.2](systems/population-and-needs.md) disagree on whether `params.sol` alone changes migration. Require a separate feedback switch. Keep diagnostic savings separate from spendable balances during observation.

### 4. Allocate real services

Two areas with 80 eligible pupils each and one shared 100-seat school should yield 100 placements, 60 unmet needs and trips for the pupils actually attending. Allocate scarce places across origins together, honour eligibility, carry enrolment forward and let rejected groups try alternatives. Count denied eligibility separately from no route, full capacity and poor quality. Clinics supply visits per month, schools supply continuing seats. Give each its own demand unit.

Use one capacity and payroll source for [existing school projects](../../packages/sim-core/src/systems/projects.ts) and future placed facilities. Model whether staff and operating funds can actually open the seats. Calibrate initial provision before penalising neglect. Exclude irrelevant needs from the minimum, and scale newly active tiers by the affected share. Otherwise even a tiny affluent tail can switch on the full 30% worst-need penalty. Show service to excluded groups too, so restricting eligibility cannot manufacture a perfect score.

## Traffic and logistics — make the journeys credible

The [four-step model](systems/traffic-and-logistics.md#4-algorithms-the-4-step-macroscopic-pipeline) is appropriate for a monthly city-builder. The biggest risks arise in deciding which trips exist and how much gets delivered. More iterations will not recover missing demand.

| Priority | Failure in a playable city | Smallest useful correction |
|---|---|---|
| First | A whole district is one point. Building across the river within it can have zero travel cost. A shifting centroid can teleport traffic. | Use stable access points for housing, jobs, major facilities and gateways, split by connected component and barrier. Estimate short walk trips locally. Route the remainder, including within-area trips. Keep area summaries for reporting. |
| First | A bus can cut actual commuting time while the road-only shortest path used for hiring still looks slow. A cheap taxi is implicitly available to every worker. | Keep road time for trucks. For people compute feasible door-to-door options with access, waiting, transfers, fares relative to wages and vehicle availability. Use expected generalised cost for choices and actual experienced minutes for mood. Keep a separate unserved option. |
| First | Two origins can each claim the last ten vacancies. Existing job holders may continue crossing a severed bridge. | Allocate by skill across origins together, cap both workers and posts, redistribute residuals with stable tie-breaking. Give local employment a preference instead of absolute priority. Recheck incumbent feasibility, allow a short adjustment for delays and handle true disconnections immediately. |
| First | A full bus is counted both as a vehicle and as road space per rider. A bus can depart from its stops if assigned like a free-routing car. | Derive departures from fleet, operating time and congested round-trip time. Load seats by segment and direction, spill rejected boardings to another feasible mode or waiting. Count actual bus runs once on the stop path, including empty runs. |
| First | Monthly traffic hides opposing commute peaks and freight competition. A truck in the evening needlessly delays a morning bus. | Use one representative directional peak and one off-peak period with consistent capacity units. Include return journeys. Test school starts, shift changes and off-peak freight scheduling before adding more time periods. |
| Next | All travellers can use any mainland station regardless of access. A larger terminal is assumed to clear feeder traffic. | Send travellers to eligible reachable hubs, reserve capacity by direction and record the unmet queue. Compute holiday demand before actual departures and non-return. A terminal expansion may **increase** feeder jams. Test that the bottleneck moves. |
| Next | A grade separation breaks turns for drivers but may still connect works, utility lines and buildings through a flat road cell. | Make the split topology explicit for every consumer of [road joins](../../packages/sim-core/src/network.ts). Specify separate utility crossings. Split chains at road-class changes, count link lengths between cell centres, and test one-way accessibility, isolated loops and prohibited approaches. |

**Freight needs a quantity ledger.** Retain the existing distinction between desired production and what can actually ship. [Current freight](../../packages/sim-core/src/freight.ts) deliberately gives disconnected demand full delivery so an isolated area can build its first road. Narrow that exception to explicit local materials or pioneer construction. A severed port road must prevent dependent exports. Convert physical output, or constant-price output by sector, to tonnes. Today’s tonnes per nominal yuan would generate extra trucks from inflation alone.

For each origin, commodity class and direction, allocate requested tonnes among eligible routes with residual capacity. Charge each gateway once across all users. Attribute road delays to the paths actually used, including any split across parallel links. Record local haulage, dispatch, delivered tonnes, queued inventory and cancelled demand. Do not load trucks for every refused order. If demand is 100 tonnes and terminal capacity is 60, at most 60 can cross even if last month's delivery fraction was 100%. A delayed ratio can guide hiring, but cannot be the only current capacity limit. Prevent duplicate penalties in hiring, output and sales.

**Five assignment passes are a starting budget.** On two identical uncongested-at-start parallel links with positive congestion cost and stable ties, all-or-nothing loading under the draft's successive averages can finish 60/40 after five passes. Test reversed IDs, compare five passes with a longer reference run and measure differences in travel time, delivery and the ranking of investments. The draft delay curve caps at 21.25 times free flow. Beyond that, excess requests must still appear in queues or unmet demand. Benchmark on the [full-plan scale](../../PLAN.md#64-performance-check-order-of-magnitude) of up to 120 areas and roughly 10,000 edges, including replay and save size. The draft's 100–400-edge estimate only covers an earlier map.

## Resolve the monthly order before coding both drafts

The [engine](../../packages/sim-core/src/step.ts) already reserves step 10 for the informal economy. [Tick wiring](../../packages/sim-core/src/ticks.ts) leaves needs and informal activity as placeholders. Use named phases and explicit dates on the inputs. A workable first version follows.

1. **Open the month.** Apply external conditions, policies and closures. Keep last month's costs for expectations. Invalidate disconnected paths immediately. Use free-flow costs for new areas. Settle holiday seats before updating actual presence.
2. **Plan and reserve.** Use last month's realised sales, access and rents for investment and service posts. Reserve scarce freight slots jointly for construction and firms using feasible requests. Record the allocation before progress or production consumes it. Release unused slots under a defined rule.
3. **Work and pay.** Complete funded work, match workers, record attendance, production, shipments and earned pay before departures trim job holdings. A person who arrives after matching first earns normal wages next month. Give newcomers explicit means of support or move the intake earlier.
4. **House and serve.** Allocate housing and moves, then services, consumption and savings. Generate work trips from actual work attendance, service trips from realised visits, and goods trips from dispatches. Keep denied trips visible.
5. **Assign and report.** Compute congestion, experienced travel and next month's access. Apply one declared lag to congestion effects on planned shipments. Settle public obligations, mood, scrutiny and reviews using the corresponding month. Make the inspector explain the same flows the player paid for.

Freeze enough inputs to reproduce the last completed month. A changed population and a new shortest path cannot reconstruct earlier trip purposes, requests or the previous cost matrix. Verify identical inspector totals across a save/load. Use a tagged unreachable value such as `null` with guarded arithmetic. The proposed persisted `Infinity` fails [save validation](../../packages/sim-core/src/save.ts). Handle zero capacity, zero demand and no feasible mode explicitly.

## What carries the second half of the game?

These ambitions already appear in the [master plan](../../PLAN.md#3-game-systems) and companion specs at different levels of detail. The gaps below concern how to make them change decisions. The periods are proposed playtest emphases. Actual transitions should follow content permissions and local conditions.

| Playtest period | Strategic question | Mechanism still needed and what the player sees |
|---|---|---|
| Opening to mid-1980s | Can a worker afford to stay after a construction job ends? | Follow shed closures, unpaid idle time, room rents, permit costs and village additions. Distinguish commuters, temporary absences, settlement and departures. |
| Expansion through 1992 | Is the next factory worth the bottleneck it creates? | Give the second line crossing costs and access rules. Let Shekou compete for actual orders, labour and capital. Make Hong Kong orders, investors, visitors and border throughput respond separately. A new port can move the queue to its approach road. |
| 1990s | When does a workshop district become a supplier cluster or lose its firms? | Replace perpetual starts with repeat orders, retained margins, local supplier experience, skills, finance and exit. Vacated floor can be reused, converted or decay. Let informal know-how survive legalisation, move under enforcement or be lost on clearance. |
| Turn of the century | Who can still afford the neighbourhood they built? | Carry village rights through title changes. Use [builder feasibility and bargaining](systems/buildings-and-construction.md#3-builders), credit, vacancy, housing payments and [net land receipts](systems/fiscal-and-macro.md#5-land-finance). Compare a one-time lease receipt against lost rents, compensation, rehousing and lasting debt service. |
| 2000s | Can a prosperous city renew itself and withstand a reversal? | Add rail on its own capacity with feeders, parking and land costs. Support retraining and business failure during an order shock. Let a highly indebted district suffer deferred maintenance while a diversified one can reuse vacant factories. Verify both recovery and lasting losses. |

Three pressures should run throughout.

- **Utilities and exposure.** [Household kWh](../../packages/sim-core/src/power.ts) currently change a reporting series. [Industrial capacity](../../packages/sim-core/src/systems/industry.ts) uses kW and leaves water inactive. Translate appliance adoption into coincident peak demand, allocate limited power and water by user, and charge bills. Let untreated discharge build up and clear slowly downstream. Count exposed residents and lost work even before richer groups start demanding clean rivers.
- **Politics with local consequences.** Tie actual crowding, dangerous mixed uses, unpaid wages, overloaded clinics and exclusion to petitions, costly disruptions and inspection risk. Let enforcement displace some activity across district lines. Separate the official score, what inspectors see and the actual harm. Track the recurring cost of an earned title or new service right. A leader's promotion should leave the next mayor the debt and maintenance.
- **Memory visible on the map.** Each quarter surface one changed neighbourhood, one affected group and one cause the mayor can influence. Show continuing residents' change in living standards alongside arrivals, exits and a lower-tail hardship measure. If 80 residents at level 10 stay and 20 at level 5 are displaced, the mean rises from 9 to 10 without improving anyone's life. A welfare victory should survive that test. Link a vignette to the affected group and street, and revisit it after a policy change.

## Recommended build and verification order

1. **Measure first.** Keep the opening golden runs. Add observation-only budgets, household composition, access points and travel counts. Reconcile salaries, sales, value added, rent, savings and informal jobs. Run a pure inflation experiment. Scaling every nominal price, wage, balance and contract together should leave real living standards, trips, physical freight and employment unchanged.
2. **Build the village experiment.** Add internal moves, allocated school seats and a bus corridor with one shared freight junction. Compare the three clearance strategies at equal starting cash. Report origin and destination rents, displaced households, school access, held jobs, shipments, recurring costs and inspection exposure after one, four and eight quarters. Include one extra control with no demolition.
3. **Prove different solutions win.** Keep the draft's widening, bus and factory-siting tests. Add a full terminal, a closed bridge, a school with empty seats behind a permit restriction, and a high-rent transit district. Explicitly check when more infrastructure fails to solve the problem. Hold demand constant first, then allow induced moves and business entry.
4. **Test decades before adding more tiers.** Use synthetic early, expansion and mature starts with identical rules. Run several seeds and policies including welfare-first, export-first, heavy borrowing and minimal intervention. Test a temporary order collapse, credit squeeze, inward migration slowdown and utility outage. Look for runaway self-funded jobs, alternate-month oscillation, permanent vacancy, empty cities that cannot restart, and dominant strategies. Check both directions of a shock and time to recovery. Require deterministic replay and monthly conservation at every scale.
5. **Calibrate separately.** Match comparable populations, boundaries, prices and statistical vintages. When an area becomes playable, transfer its existing residents, jobs, claims and debt from an outside-area account. Label any coverage change separately from growth. Hold back some years and district patterns for validation, including rent burdens, commute distributions, mode shares, turnover and vacancy. The [2009 population conflict](../../data/evidence/conflicts/pop.resident.2009.yaml) remains open. Follow the [evidence protocol](../research/evidence-protocol.md) for eventual historical anchors.

**Calendar decision.** Starting January 1979, 120 quarterly turns finish December 2008 and reach the January 2009 boundary. Playing through December 2009 takes 124 turns. I recommend retaining 120 turns for the promised 30-year campaign and using a separately labelled extension for end-2009 validation. If the final annual review must cover 2009, use 124 turns. The traffic draft's 159 months similarly reaches April 1992 from that start, so specify the intended checkpoint.

**Defer** extra consumer brands, finer service tiers, detailed junction variants and the university bonus until the experiment works. Preserve the ambition of the [leadership](systems/leadership-and-reviews.md), [building](systems/buildings-and-construction.md) and [fiscal](systems/fiscal-and-macro.md) designs. Their most valuable contribution is what they make a future mayor inherit.

## Reproduce the opening probes

Run from the repository root in PowerShell with dependencies installed. The supply shock modifies an in-memory clone only.

```powershell
@'
import { loadSlice, play } from './apps/cli/src/slice.ts'
import { housing } from './packages/sim-core/src/systems/housing.ts'
import { reachClasses } from './packages/sim-core/src/reach.ts'
const slice = loadSlice()
const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0)
for (const policy of ['historical_prologue', 'aggressive', 'cautious']) {
  const s = structuredClone(play(slice, {policy, seed:1, quarters:21}).final)
  const h = s.labour.held
  console.log(policy, s.ended, s.history.gdp.length, sum(h,x=>x.n),
    sum(h,x=>x.home===x.area ? x.n : 0), sum(s.labour.servicePosts,x=>x.informal))
  if (policy !== 'historical_prologue') continue
  console.log('pay proxy', sum(h,x=>x.n*s.labour.wage[x.sector]), 'GDP', s.history.gdp.at(-1))
  const classes = reachClasses(s, slice.tick.network)
  const block = s.blocks.find(x=>x.area===1)
  const remove = c=>c.archetype==='village_rental' && c.stage==='completed'
  console.log('removed m2', sum(block.cohorts.filter(remove),c=>c.m2))
  block.cohorts = block.cohorts.filter(c=>!remove(c))
  const before = sum(s.pops,g=>g.size)
  housing(slice.params)({state:s,events:[]})
  const others = s.housing.filter(m=>m.area!==1 && classes.get(m.area)===classes.get(1))
  console.log('exits', before-sum(s.pops,g=>g.size), 'room under cap',
    sum(others,m=>Math.max(0,Math.floor(slice.params.housing.crowding_max*m.beds.rental)-m.occupants.rental)))
}
'@ | node --import tsx --input-type=module
```
