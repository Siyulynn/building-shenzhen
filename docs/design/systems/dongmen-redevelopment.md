# Dongmen · autonomous commercial redevelopment

**Deferred proposal (parked 2026-12-26 for post-Part 5 / Chapter 4; no gameplay or save changes in Parts 3/5).** The [architecture pilot](campaign-architecture.md) already distinguishes two kinds of shopfront on surviving shells. This document owns the proposed site data, incremental shop floor and decisions that could later change an old market building. [Construction](buildings-and-construction.md#133-organic-growth-r3), [zoning and rights](zoning-and-redevelopment.md) and [village choice](village-choice.md) still govern their respective systems.

[Reuse existing mechanics](#what-exists-and-what-to-reuse) · [Monthly decision](#monthly-decision-and-accounting) · [Village boundaries](#interaction-with-urban-villages) · [Player guidance](#presentation-and-guidance) · [Implementation plan](#implementation-plan)

## What the player should see

A growing city can support a better shopfront, then an extra commercial storey on a particular shop. A well-connected shopping street can acquire a few broader, newer buildings while the lane behind it keeps its pitched roofs. In a weak economy the same street can remain largely unchanged. An improvement can survive a downturn even if the shops fall vacant. There is no “modernise Dongmen” button.

**First playable scope.** Use existing commercial premises on vetted main and side frontages. A cosmetic refit adds no floor. A permitted extension adds one complete, usable increment on that same footprint through private construction. Keep the old shop trading throughout this limited kind of work. Consolidating occupied buildings, residential conversions and major malls require different rights and relocation rules. Keep them out of this first release.

### Historical limits

- The conservation scheme in `phase2.dongmen.plan_1988_unexecuted` is evidence about a municipal plan. It does not freeze each property. The existing `news.1988q4.dongmen_plan` has no simulation effects. Preserve that separation.
- The 1990 site change and corner building in `phase2.landmark.xihuagong.completed_1990` and `phase2.landmark.guanghua_mcdonalds.photo_1990` support coexistence of different building generations. Guanghua and WcDonalds remain under [hosted landmark rules](campaign-landmarks.md). They neither generate new economic stock through this feature nor trigger nearby construction.
- `atlas.shenzhenxu.arcaded_shophouses_pre_1979` describes the older streetscape. The west-mouth bookshop image in `atlas.shenzhenxu.jiefang_west_mouth_mid1980s_photo` remains a lead. The Renmin cross-street picture in `phase2.photo.dongmen.renmin_erhengjie_streetscape` is undated. Treat the locally labelled 1989, 1991 and 1992 photographs as leads until provenance is checked. A taller building already present at opening needs a baseline correction, never a fictitious later completion.
- `phase2.photo.1996.dongmen_laojie_rooftops` is a later comparison. Do not calibrate January 1992 against it. No mandatory height mix, annual quota, forced demolition or calendar unlock. Follow the [evidence protocol](../../research/evidence-protocol.md) for claims, unresolved conflicts and bilingual content.

## What exists and what to reuse

| Existing mechanism | Keep | Change needed |
|---|---|---|
| [Opening stock](../../../packages/sim-core/src/state.ts) and [scenario](../../../content/slice/start_1979.yaml) | Area-level base jobs, housing, office proxy, block rights summaries | No opening shop attribution per roof. Treat the existing trading frontage as inherited scenery. Account only for additional commercial m². Never turn base jobs into new posts or transfer an arbitrary fraction of office floor |
| [Historic context](../../../packages/sim-core/src/landmarks.ts) and [works checks](../../../packages/sim-core/src/orders.ts) | Protected cells, existing roads, lawful upgrades and placement exclusions | Compile a small allowlist of premises inside the historic footprint. Protection still blocks ordinary clearance, zoning and new municipal structures |
| [Organic growth](../../../packages/sim-core/src/growth.ts) | Induced spending, formal/informal split, response rate, sold-land priority and private shop archetype | Offer old-town extensions part of the **same** formal starts. Distinguish market sites from zones in occupancy and jobs |
| [Construction](../../../packages/sim-core/src/systems/construction.ts) and [crew pool](../../../packages/sim-core/src/systems/projects.ts) | Private builder, crew allocation, work value, completion and events | Carry site identity through work and completed cohort merges. No additional municipal payment or loan |
| [Floor placement](../../../packages/sim-core/src/floor.ts) | Zoned floor and firm allocation stay authoritative for their sites | A market addition has a site instead of a zone. Derive its cell from content. Expose it once in physical summaries, outside ordinary zone capacity |
| [Shops and jobs](../../../packages/sim-core/src/growth.ts), [report](../../../packages/sim-core/src/summary.ts), [land sales](../../../packages/sim-core/src/land-sale.ts) and [conversion preview](../../../apps/slice-ui/src/change-block.ts) | Existing staffed service output, tax path and stock competition | Reconcile the private stock predicate, completed occupancy and vacancy everywhere. Do not count the addition again as a firm |
| [Old town](../../../apps/slice-ui/src/old-town.ts), [clearances](../../../apps/slice-ui/src/campaign-market.ts) and [distant masses](../../../apps/slice-ui/src/campaign-distance.ts) | Shared trace, lanes, entrances, stable variation, independent landmark reservations | Attach the completed change to the surviving shell in both presentations. Retain the original frontage key |

### Measured starting point

Read-only probe of the live renderer and bundled seed-1 sessions on local revision `ea4d637`, focus (386,375). Count surviving market houses in the board, excluding independent landmarks. Compute the citywide formal target with `commercialTargetM2(inducedServiceJobs(...))` and subtract private shop cohorts completed or under construction. These are simulation diagnostics. They do not measure historical buildings or demand in Dongmen.

| Save | Traced market houses | Cells with their anchors | Citywide target m² | Private stock m² | Difference m² |
|---|---:|---:|---:|---:|---:|
| Jan 1979 | 1,718 | 32 | 0 | 0 | 0 |
| Jan 1984 | 1,709 | 31 | 179,062 | 158,806 | 20,256 |
| Oct 1987 | 1,690 | 30 | 554,535 | 528,398 | 26,137 |
| Jan 1988 | 1,690 | 30 | 580,185 | 563,576 | 16,609 |
| Jan 1992 | 1,663 | 29 | 1,050,682 | 997,332 | 53,350 |

No surviving market house changed height. Recorded cell shop floor on the sampled market anchors was zero at each checkpoint. The opening trace touches two economic areas. The [protected footprint](../../../data/starts/slice_historical_zones.json) has 24 cells. These sets are different. The trace, the economic area and the protected land cannot substitute for each other. Area 1 also supports village activity. Its opening village footprint of 11,200 m² cannot be spent again on the market.

Of the opening houses, 1,596 anchor inside the 24 protected cells. Of those, 614 carry a main or side frontage tag. In January 1992 those counts are 1,576 and 605. Neither count establishes property rights. At the same January snapshot the normal eligible commercial zones had zero remaining room after existing commitments, versus 582,124 m² in January 1988. Reproduce this with `developableLand`, `zoneRoomM2` and the private-shop filters on the loaded state. At the current response of 0.5, the 1992 gap implies an upper bound of 26,675 m² before capacity limits. It is neither a guaranteed monthly flow nor a Dongmen entitlement.

## Site and save contract

**Proposed extensions only.** A site represents the right to extend one existing commercial frontage. It is smaller than a grid cell. No general building registry, per-shop balance sheet or saved Three.js state.

| Owner | Record and constraints |
|---|---|
| Scenario content | Optional `marketSites[]` with immutable string `id`, bilingual name, protected context ID, one cell, existing road access cell, main/side class, allowed work (refit only or refit then extend), fixed integer `extensionM2` (zero for refit only), evidence references and separate design assumptions. Derive one playable area from the cell. Use a permanent ID independent of array position. One extension per site in the pilot |
| Renderer content | Crosswalk from site ID to one stable frontage identity and the allowed building envelope. Validate a trace revision and geometry fingerprint offline. Today's `market:<row index>` alone cannot survive trace regeneration. Keep geometry, atlas imports and projection tests outside sim-core |
| Parameters | Optional `growth.marketRedevelopment` with local capture and residual-start fractions, main/side priorities, required consecutive qualifying months for refit and extension, occupancy threshold and limit on concurrent work. Validate finite fractions in [0,1], positive integer durations, priorities and concurrency. Give refits a separate positive monthly count limit for each area to avoid a simultaneous street-wide change. Reuse existing construction time, response and cost first. Record all new coefficients as tunable design guesses |
| Persistent state | Optional ordered `marketProgress[]` keyed by site ID with consecutive eligible months and optional refit completion month. Omit untouched entries. Store no duplicate m², occupancy, height or crew balance |
| [Cohort](../../../packages/sim-core/src/state.ts) | Optional `marketSite` only for permitted private `shop_market` with use `shop`, no firm or zone. One active or completed addition per site. The cohort owns all additional m² and work counters. Include site ID in merge equality and completion attribution. Retain it after `due` is removed |
| Read model | Derive condition, refit, reserved m², completed m², occupied m², work fraction and a reason code per site in one shared query. Read stage from cohort and refit from progress. Keep current month demand out of the stable appearance key |

**Land audit before activation.** Author the site list from reconciled source material and the design grid. Confirm inherited commercial use, permission for the proposed alteration and an independent entrance. Treat permission as an explicit scenario assumption where appropriate. Block uncertain tenure, village housing or shops, residential upper floors requiring displacement, conflicting commitments, water, rail, protected civic uses, named plots and approaches. Reserve known future fixed landmark envelopes from the outset, including the hosted forecourt. Reject two sites owning one frontage or the same capacity. Two uses can share a cell only with disjoint documented footprints and rights. Where the current area aggregates cannot establish this separation, leave the candidate inactive.

Validate the simulation content and UI crosswalk together at build time. An absent or invalid crosswalk blocks shipping the affected content. A bad rendering lookup at runtime falls back to the inherited shell with a diagnostic, never reallocates floor. No sim imports from the client. No guessed ownership from the block's collective/state shares.

**Per-site authority.** The scenario grants extension capacity only to a specific existing commercial envelope. It never grants new land or a right to displace residents. Check that the single-storey addition fits its footprint and local structural limit, including total height after the work. Keep extendible, refit-only and excluded properties distinguishable in the inventory. Refit-only premises cannot request floor. A new conflicting project must fail at validation or order preview before either claim is accepted. Retain earlier valid commitments and show their owner in the inspector.

**Persistence.** Extend content compilation and hashing, state copy, validation and [save migration](../../../packages/sim-core/src/save.ts) together. Use the next available save version for enabled state. Old saves start with no earned progress or additions. Migration cannot infer past work from their date or nearby roofs. Preserve prior runs with the optional feature disabled. Reject unknown, duplicate or orphaned saved site keys on incompatible content with a bilingual recovery message. Never silently drop occupied stock. Generate fresh enabled checkpoints by replay from the opening, separately from migration tests.

## Monthly decision and accounting

**One demand calculation.** In tick step 4 keep the existing completion pass, rental decisions, industrial streams and trading firms in order. Insert this decision at the private-shop calculation in [growthPass](../../../packages/sim-core/src/growth.ts), before offices. Read the existing induced jobs once. With feedback enabled this uses prior local spending and eligible visitor spending. With feedback disabled it uses the existing wage-based fallback. Do not add footfall, visitors, opening jobs or future traffic forecasts a second time.

### 1. Find premises able to trade

Use the existing road network and a validated frontage connection to a real access cell. Require the recorded route to be operational. A painted lane, a queued road and an adjacent but unconnected carriageway confer no access. Use the same reach query as the inspector. Accept the documented inherited premises as already built, without forging a service order or marking the whole cell serviced. Exclude a site if its extension would require new land or municipal infrastructure the game cannot yet represent.

A market can have citywide customers. Use local induced jobs as a conservative limit on how much formal demand can support extensions here. Compute by economic area a, with all amounts in whole m².

```text
T       = commercialTargetM2(induced, growth)
S       = all committed private shop floor, including completed vacancies
B       = floor(max(0, T - S) × growth.response)
L[a]    = floor(induced[a] × formal_share × m2_per_job × local_capture)
room[a] = max(0, L[a] - committed market additions in a)
```

Use the same accounting predicate for S everywhere. Include work waiting for crews once. A stalled but still committed site retains its reservation. Release only through an explicit cancellation or demolition. The pilot creates no new cancellation action. For example, the current January 1992 area 1 input is 10,692 induced jobs. With the existing formal share of 0.5 and 15 m² per formal job, the area proxy is 80,190 m² **before** capture. At an illustrative 1% capture the entire area would allow 801 m² of committed market additions. This example tests units and rounding only. The local capture fraction lies in [0,1] and is shared by all market sites in the area. It limits competition within B. It creates no extra demand and never guarantees the market a share. A whole area's formal floor is not a measurement of local purchases, since the citywide allocator permits cross-area shopping.

### 2. Refit before adding floor

- **Inherited → refitted.** On a permitted connected site, require positive local induced formal demand and sustained use of existing formal shops. Use the citywide occupied share of completed private shop m² as a proxy, requiring it to reach the configured occupancy threshold. With zero completed private stock, count the test as passed only when T is positive. Advance consecutive qualifying months once per simulation month. Reset the streak when the test fails. A refit changes fascia, shutters or canvas within existing clearances. Rank ready refits by the same frontage priority and site ID as extensions. Apply the monthly refit count limit, retaining other eligible shops at threshold until a place opens. It is a presentation of maintenance within the opening business, with zero construction value, jobs, stock, revenue or municipal charge. No claimed historical refit date.
- **Refitted → eligible.** Reset the counter on refit. Require a second sustained spell of trading under the same conditions. Cap the streak at its threshold. Reaching it permits a request from the next monthly pass. Require free physical capacity, sufficient `room[a]`, positive B and a free concurrent-work slot at allocation. A temporary lack of room or crews alone does not erase an earned refit. Recheck access and rights before commitment.
- **Committed → completed.** Start one whole increment, with no speculative partial floor or accumulated unpaid claims on future demand. Apply normal private work counters and delays. No finished roof or posts from a pending job. A downturn pauses new commitments, never deletes progress, unbuilds finished floor or returns a facade to its opening colour. Treat temporary access loss after commitment like other private sites for construction and occupancy in this pilot. Report the restriction on further starts. Do not imply an unsupported closure model.

### 3. Allocate once

1. Compute ordinary eligible room after trading-firm starts using the existing zone filters, net land, tier, commitments and sale checks. Give sold sites the same first call on B. Offered lots stay excluded. Split the sold tranche with the existing largest-remainder rule.
2. From the residual, cap the aggregate Dongmen offer at floor(residual × maximum share of residual starts). This rate limit and the local stock cap serve different purposes. Rank by descending priority, then ascending stable site ID, with main ahead of side in the pilot. Never depend on camera, month number, hash-map iteration or new random draws.
3. Visit ready sites in that order. Commit only a full increment fitting the remaining offer, area room, site envelope and simultaneous project cap. Decrement each budget immediately. Skip an unaffordable site and try smaller eligible sites. Unspent amounts go straight back to ordinary unsold commercial land this month. Allocate its tranche by room using the existing split. Apply each zone's room limit once. Any remaining gap stays unmet. When no site qualifies, reproduce the original allocation including rounding.
4. The combined start total cannot exceed B. With no ordinary room an inherited site can still extend within its share. With no unmet demand, even an empty inherited site cannot create a job or floor. Do not automatically increase the share when sites fail to fit. Report that bottleneck in calibration.

**Worked unit test, synthetic values.** For B = 1,000, sold room = 300, residual limit = 20% and local room = 120, the market offer is 140. Two ready increments of 80 and 60 cannot both fit local room. If the 80 m² site ranks first it starts, the second waits and up to 620 goes to unsold land. With 400 of unsold room only 780 starts. With no market site, up to 700 goes to unsold land. No change to informal demand in any case.

**Why two caps?** The area cap stops one neighbourhood claiming all the city’s new floor. The monthly cap stops a backlog consuming all unsold demand at once. Run a sensitivity test with the monthly fraction at 1. If concurrency alone produces the same pace and other builders retain access, drop the extra parameter before release.

### 4. Place, complete and employ

The [crew calculation](../../../packages/sim-core/src/systems/projects.ts) rounds each cohort up to at least one crew unit. Measure the cost of many small sites versus one ordinary job with equal m² and duration. Cap concurrency before considering any pooling change. Do not merge unrelated properties to escape rounding.

Reuse the private shop start helper with the new site key, the existing build duration and normal permitted legality. No municipal land sale proceeds, site preparation, extra production subsidy or direct employment grant. This is a proxy for private reinvestment. Firm profits, retail turnover by storefront and individual financing are unobserved. Do not show invented balances. Count construction value through actual crew work once.

**Close the unzoned-shop gap before enabling starts.** Today private unzoned cohorts count against the target while `shopOccupancy` accepts only zoned completions. Use a common allocation returning separate zone and market-site maps plus area totals. Keep zone ID order first and fill completed market sites in stable site ID order out of the remaining T. This conservative vacancy rule protects existing priority but exposes Dongmen first in a downturn. Report prolonged starvation in the pilot. Require sum occupied = min(T, eligible completed stock). Round formal posts down once per area after summing occupied floor across both origins. Keep the existing labour matching, staffed output and tax rules. Informal posts remain at the spending location. A trading firm's employee is not a second induced shop post.

Carry the site through `mergeCompleted`. Current `placeFloor` and `finishFloor` expect a firm or zone, and `FloorRecord.zone` is required. Keep those records for zoned claims. For market floor use one derived placement per site cohort in physical floor queries and the inspector. Exclude it from the generic zone plot generator, zone room, resale, shop conversion and old-house clearance masks. Reconcile all physical totals to the source cohorts. Reconcile service summaries, commercial land bids and change-of-use demand previews against the same stock. Do not derive a permanent completion from the short-lived block event log.

## Interaction with urban villages

| Question | Dongmen commercial premises | Urban village, including households near the market |
|---|---|---|
| Who can build? | Vetted inherited commercial site with defined envelope | Household builder on village stock, subject to the existing plot, population and enforcement rules |
| What creates pressure? | Formal induced service demand, sustained trading, access and uncommitted commercial room | Rental unmet beds and rent for rooms. Informal share of local induced spending for shops |
| Who supplies capacity? | Existing private construction pool | Existing household self-build outside that pool. Rentals and village shops share the village structural and legal limits |
| What grows? | Commercial floor and potentially staffed formal jobs | Rental beds and/or household shop floor. Existing informal service posts remain spending-driven |
| What happens under clearance? | No village project can target these permitted private cohorts | Existing [upgrade, clearance, rehousing and rebuilding ban](village-choice.md) apply to eligible village floor including household shops |
| How is it drawn? | Explicit site completion | Existing village intensity for surrounding traced houses and generic settlement plots |

**Shared economy, separate rights.** The same area may contain both. Formal and informal service jobs draw on complementary shares of the same induced spending. Keep household shop demand separate from private stock even when both have use `shop`. Keep `isVillageFloor`, `villageM2`, `villageFloors`, beds, legality and scrutiny independent of private market additions. Do not infer a village from proximity or a `shop_market` archetype. Keep `noBuildUntil` binding on household rental and shop starts. It cannot halt an unrelated market property. Equally, no household shop can evade it by changing its builder tag. Village upgrading cannot grant market extension rights.

Effects can travel through actual jobs, migration, spending, housing pressure and subsequent months' demand. More staffed shops may attract workers who rent nearby. Rehousing can move demand elsewhere. Never directly award extra villagers, raise rental height or convert an informal job because a market addition opened. A funded village project can compete indirectly for crew time under its existing project rules. A household self-build remains outside the pool.

**Mixed edge case.** A Hubei household storefront under rental rooms remains a village building even when facing a busy market street. A separate eligible shop across the lane can extend. If both appear in one cell, show two labelled sources, one combined physical total and separate project permissions. Reject any shared footprint or uncertain attribution. Neither a Plan-only edit nor resurfacing changes existing rights. A later negotiated conversion would require explicit consent, compensation, rehousing and transfer of the old allocation before a new builder can claim it.

## Presentation and guidance

Use one resolved list for 2D, City, Planning and the horizon. Keep the same site, street-facing door, threshold, footprint and pick. Read geometry only after the sim decides the outcome. Preserve the original house reference for `marketFronts` or key the lookup by a validated stable ID before producing altered copies. A new object must not lose its cleared awning. Test both reserved and free frontage, neighbouring occlusion, crowd clearance and roof joins.

| Condition | Appearance |
|---|---|
| Inherited | Original roof, eaves and bay rhythm |
| Refitted | New shop face within its existing slot. Retain upper windows and roof |
| Under construction | Existing shell with a bounded work marker. Use recorded work progress. Keep lanes clear |
| Completed | A single added shop storey sized to its recorded m². Use a compatible parapet or retained eave. Keep neighbouring roofs, arcade and host identity |
| Vacant | Preserve the completed building. Report floor unoccupied in the inspector. Avoid claiming a specific business failed |

A closed-up camera should distinguish layers of age even with WcDonalds signs hidden. No calendar-based tile recolour. No additional distant passes. Preserve planning colours, picks, outside-board guidance and the [shared baseline](../../../scripts/campaign-3d/baseline.md). The overview's existing first-paint miss remains open.

**Inspector.** Reuse tile inspection and the area economy panel. Group by source. Show inherited frontage as unmeasured, then added completed, occupied and under-construction m², work stage, the binding reason and any existing action that genuinely addresses it. Keep jobs at area level. The landmark register stays for named places only. Show a brief first-use explanation when an eligible market frontage is inspected or begins work. Keep both languages, one at a time, with bilingual place names. No extra decision queue or forced expenditure.

| English draft | 简体中文草案 |
|---|---|
| Dongmen 东门 · Shop improvements | 东门 Dongmen · 商铺改建 |
| Shopkeepers can improve existing shops as trade grows. The city pays no construction bill. | 生意好转时，商户可自行改建现有商铺。市政府无需支付工程款。 |
| Waiting for customers · More shop space is available than trade can support. | 等待客源 · 现有商铺面积已超过需求。 |
| Waiting for a crew · The shop stays open during work. | 等待施工队 · 加建期间商铺照常营业。 |
| Village shop · Village building rules apply here. | 村内商铺 · 此处适用村庄建设规则。 |

Cover access, reserved site, ineligible rights, weak trade, sold-site priority, local limit, available increment too large, concurrency and crew wait with distinct reason codes. Distinguish no gap from actual excess supply. Never suggest clearing a village or painting a new zone to unlock a market shop.

## Implementation plan

Land each step independently behind optional content. Keep 7A and 7B independent. The first two steps are safe to review before enabling economic effects.

| Step | Work and ownership | Exit test |
|---|---|---|
| 0 · Map the problem | Reproduce the table above from a headless probe and a client-side trace audit. Join protected cells, actual surviving fronts, site evidence, access, rights, landmark exclusions and neighbouring village claims. Record a rejection reason for every candidate. Separate opening corrections from later works | Review a main frontage, a side frontage, a retained interior lane, Guanghua and a village-edge counterexample. Report overlap and unknown tenure. If no commercial extension is defensible, ship only the evidence and refit study |
| 1 · Estimate viable starts | Run a read-only monthly calculation beside the unchanged campaign. Log T, S, B, sold/unsold room, local cap, qualifying streaks, full increments that would fit and rejected starts. Synthetic data first, then the audited sites. No grants or saved changes | Show a weak run with no expansion, a strong run where a whole project fits and a case losing to sold land. Distinguish sustained scarcity from one high checkpoint. A shadow run cannot predict the economic feedback of actual starts |
| 2 · Give sites identity | Extend [content compilation](../../../packages/sim-core/src/content.ts), [parameters](../../../packages/sim-core/src/params.ts), state copy, validators, migration, content hashes and client mapping. Test empty and invalid content before adding sites. Use a synthetic one-site fixture for refit and progress | Disabled runs keep prior economics and RNG. Reject duplicate keys, household claims, absent entrances, invalid geometry, an oversized increment and a reserved host. Save and load before and after refit. Reordering content cannot change selection |
| 3 · Make the books agree | Implement shared private stock and occupancy queries, site attribution, completion, physical summaries, land demand and inspector reads. Seed synthetic cohorts before turning on any autonomous starts | One additional m² counted once per ledger. No post until completion. Two sites completed together remain distinct after aggregation. Tests cover partial occupancy, labour shortage, a demand fall and an area with no ordinary commercial zone |
| 4 · Enable private starts in fixtures | Connect the monthly decision to existing growth and pooled work. Keep sold commitments first and phase out no other builder. Verify protected road upgrades and stalled crews. Add bilingual explanations to the shared inspector before live activation | Replay from just before eligibility, mid-work with a partly banked crew and just after completion. Require equal site state, jobs, money, population and RNG after reload, including when no renderer runs |
| 5 · Draw what completed | Implement inherited/refitted/working/extended states with the existing batches. Keep old-town identity, doors, frontage, collisions, roof, far mass and the hosted sign comparison consistent. Add the first-use guidance to both maps | Matched captures in both languages and presentations, signage on/off, close and normal zoom, 0.48 and 0.5 px/m, threshold sweeps and return pans. Compare a surviving neighbour, an improved shop and a growing village at one focus. Unrelated control views must match |
| 6 · Decide whether to activate | Replay the matrix below. Review site counts, unmet demand, gameplay clarity and economic drift together. Publish a before/after report and list open evidence gaps. Only then enable reviewed scenario content and rebuild affected saves | Reconcile all changed rows and explain each calibration change before updating goldens. Keep a disabled comparison path. Hold activation if allocation starves ordinary builders, if a feature works only by date or if changes cannot be accounted for |

### Required comparisons

Use identical seed, policy, content outside the feature, ordered player decisions and starting revision. Compare disabled, refit-only and enabled variants from fresh starts. Include default, aggressive and historical-prologue runs and the later checkpoint-generating policy. At January 1984, October 1987, January 1988 and January 1992 compare only runs that actually reached the checkpoint. Record early loss or diverging automatic policy decisions explicitly.

- **Competition.** Vary low/high spending, access, ordinary room, sold priority, private crew scarcity and the formal share in controlled fixtures. Test no private demand, no ordinary room, no local demand despite a citywide gap, an exact fit, one m² short, reversed input order and simultaneous sites. No renderer history, seed consumption or growth from a date alone.
- **Neighbourhood.** Pair an independent shop and a village household shop in one area. Independently vary village intensity, enforcement, improvement, immediate clearance, rehousing, failed rehousing and the rebuilding ban. Hold spending and capacity constant to prove direct isolation. Then allow the economy to run and attribute indirect effects. Assert no double occupancy of land or floor, no changed village beds from market work and no displacement hidden by a cosmetic swap.
- **Accounting.** Compare private starts by origin, completion, occupancy, staffed jobs, informal posts, taxes, shop conversion, commercial sale receipts, work value, crew delays, rents, village floor and illegal share, migration, population, GDP, debt and review outcomes. Verify conservation, no negative stock and no extra municipal charge. A change in where workers live or work is a finding to explain.
- **Release.** Run the relevant growth, construction, land-sale, conversion, village, migration, save, market, UI and language tests, then `npm run check` and `npm run build:play`. Use [the common camera and budget protocol](campaign-3d.md#shared-baseline-for-5-7a-and-7b) on the same host. Pin separate references for enabled and disabled campaigns. Do not bless changed images or drift solely because an endpoint looks plausible.

### Later work

Only after the single-shop path is credible, study adjoining parcels. Require an explicit rights agreement, traced source floor, vacancy or temporary relocation, compensation, financing and controlled demolition before replacing two or more shells. Charge only the net increase against new shop demand while accounting separately for replacement work and closed floor. A possible broader, three-to-five-storey commercial block is an art hypothesis pending site evidence. A major complex needs a separate development project or an evidenced named site. Neither follows automatically from a row of successful refits.
