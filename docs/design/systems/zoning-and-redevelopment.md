# System spec: zoning, land release and redevelopment

**v0.3 · Approved 2026-12-25, all five steps built.** What changed from the draft, and the order to build in, is in [What was agreed](#what-was-agreed). This spec owns campaign zone profiles, physical capacity, edits, release and the zoning tutorial. The [opening rules](phase1-slice.md) describe the legacy behaviour. [Construction](buildings-and-construction.md) owns buildings, [city building](city-building.md) owns the shared controls, [finance](fiscal-and-macro.md) owns the books and [village choice](village-choice.md) governs village land. Read household effects with [population and needs](population-and-needs.md) and [the implemented rules](needs-and-mood.md).

**The mayor plans the neighbourhood. The city decides what gets built.** A designation can change in a turn. Installed infrastructure, buildings, commitments and land rights survive a change of plan.

**Player promise.** Before a player queues a change they can tell what is there, what the change permits, what it costs and when it will take effect. A failed edit points to a remedy. See [the shared inspector and lessons](#6-shared-inspector-and-zoning-lessons) and [the build order](#what-was-agreed).

Use validated bilingual content and event flags for permissions and unlocks. Historical content requires claim IDs under the [evidence protocol](../../research/evidence-protocol.md). Never branch on calendar years for balance. Worked examples are design fixtures.

## What was agreed

Where the text below differs, this section wins.

| The draft | Agreed instead | Why |
|---|---|---|
| Land sales before full blocks can be rebuilt | Rebuilding first, land sales last | The scripted city's shop land is nearly full by 1992 (four of six zones on `26bdf68`), and money is not what limits it. |
| Mixed housing, export processing and local retail as new choices | Left out for now | More choices to learn, and no builder behaves differently yet. |
| Offices last, after land sales | Right after changing a block's use | The builders exist on an unmerged branch. They need a cap: at 35% of industrial land they crowded out factories. |
| A firm's floor spread over its zone's cells | Packed on the fewest cells, nearest a road first | Spreading makes about 69,000 records by 1992, packing under 4,000. |
| Fang and Su teach from the opening | Only Old Liang speaks before 1984 | They arrive in the second chapter ([chapters](chapters.md) §9). |
| Its own five planning colours | The game's own | One map, one key. |
| Lizhi Park placed by an event | The player draws it, as the lesson on parks | A lesson works on something the player does. Declining stays possible, and old saves keep their park. |

**Build order.** Each step ships its rules, its screen and its lesson together. Stage names (Z1 to Z6b) refer to the scope in [§7](#7-scope-by-stage).

| Step | What the player gets | Lesson | Scope |
|---|---|---|---|
| 1 · Built | A block panel to read: plan, what stands there, room left and what holds it back. The game plays exactly as before. | Read a block | Z2's records |
| 2 · Built | Change a block's shape and density, and draw parks. | Lizhi Park · Make it denser | Z1, Z3 |
| 3 · Built | Change a block's use, split it, and turn factory floor into shops. | Change its use | Z5's physical rights, Z6b's conversion |
| 4 · Built | Offices, hotels and warehouses in zones, with a cap. | How Change use works | The offices branch |
| 5 · Built | Sell land, from 1988: keep it, agree a price, or hold an auction. | Three cards side by side | Z5's valuation, Z6a |

Not scheduled: Z4, and Z6b's clearing with compensation.

**As built in step 1** (`packages/sim-core/src/floor.ts`, `apps/slice-ui/src/block-view.ts`, save version 15):

- `GameState.floor` holds one `FloorRecord` per firm, use and cell, and one per independent builder's finished floor of a kind on a cell. Firms and cohorts stay the stock. Every record names the zone it was built under.
- `placeFloor` runs after the month's building. It takes prepared cells on a road first, a whole building on one cell where it fits, and otherwise the cells with the most room.
- `GameState.landTier` lists the cells prepared for low or high. A block's limit counts the lower of its plan and what each cell was prepared for, so a denser plan alone adds nothing.
- `zoneBuiltM2` counts the floor on a block's land, whoever's plan it was built under. Removing a block and drawing it again no longer empties it.
- An older save has no records. Its floor is placed on loading and the panel says the places are estimates. Prepared tiers come from the blocks themselves, because a block with prepared land could never be raised.
- Power, fees and shop trade still go by the zone a firm was built in (§2.2). That stayed true in step 2, which keeps a built block whole. Step 3 splits built blocks, so it moves the zone id with the land (below).
- The panel only reads in this step. `Modify plan`, the three overlays, the profiles and stable site IDs come with the steps that need them.

**As built in step 2** (`works.ts`, `orders.ts`, `zones.ts`; `apps/slice-ui/src/change-block.ts`; still save version 15, every new field is optional):

- **Shape.** `edit_zone` adds free land that touches the block and trims land that is empty. A hectare with floor (`cell_has_building`) or an open park (`cell_is_park`) stays in its block, and the map tools won't erase a block with prepared land. The preview counts what will stay.
- **Density.** The panel offers two prices side by side with neither chosen: the plan alone (¥0) and the plan with its ground works. `commit_works { upgrade: true }` raises prepared cells below the plan. It costs the difference between the two tiers' work, times `works.retrofit_built` (1.15) where floor stands, and pays no compensation again. Buildings stay open and nobody moves. A lower plan costs nothing, returns nothing and removes nothing.
- **Parks.** The zone tool draws parks once `tools.parks` opens. `commit_works` on a park lays it out at the `works.park` rate, on hills too, and never over buildings, roads or structures. One entrance serves the whole park. Finished cells join `GameState.parkLand`: they count as leisure, cost gardeners and upkeep each month, stay parks when the plan changes, and can't be built on. A park can't turn into another use, or the reverse, by editing its block.
- **Lizhi Park.** The municipal card only promises the park. A December 1981 notice opens the tool, Old Liang outlines the orchard, and the player draws it or doesn't. `event.lizhi_park_opens` names the park and pays its standing when an open park covers most of the orchard. Old saves keep the park the event gave them.
- **Lessons.** `parks`, `park-gate` (its works wait for a road), `park-open` and `denser` (a full block that could go denser now).
- `works.park`, `works.retrofit_built` and the opening event's effects are guesses, marked so in `params/slice.yaml`.

**As built in step 3** (`packages/sim-core/src/change-use.ts`; `apps/slice-ui/src/change-block.ts`; still save version 15):

- **One action.** `change_use { zone, use, housing?, runs?, convert? }`. Without `runs` it covers the whole block. With them, those hectares become a new block (its id is `nextZoneId`). `runs` with the block's own use only splits it. Parks, civic and protected blocks refuse, and so do hectares with works under way. It needs the gate of the use it sets.
- **What stands goes with its land.** On a split, a firm joins the side that holds most of its floor, and independent builders' floor moves hectare by hectare. Power, fees and shop trade read the zone id, so they follow.
- **Plan only.** ¥0. Every building stays and every firm runs on. New building follows the new plan.
- **Move the factories out** (`convert`, only to shops). Each open factory goes to prepared industrial land with room, its own area first. The city pays `works.convert.move_yuan_per_m2` at the month's building price, due the next month. The firm is shut until its new hall is built. The old hall counts once, as shops being fitted out for at least `works.convert.shop_months`. Dormitories stay, tax holidays don't restart, and factories still being built stay. It refuses with `no_room_to_move` or `nothing_to_convert`. A stopped move is not offered: the order can be taken back only before the quarter ends.
- **The screen** asks how much, then what, then shows both prices with neither chosen. It also shows how much more shop floor customers could fill and what the shop blocks can still hold, because converting more than that leaves shops empty.
- **Lesson.** `convert` appears when customers could fill at least 5,000 m² more shops and the shop blocks have room for under half of it, and outlines the nearest factory block whose firms can all move. The scripted city keeps so much shop land that it never appears there.
- **Measured** on the scripted city of January 1988 (seed 1). Moving all of a 70-hectare block costs ¥37.6M against ¥29M in hand, and a year later leaves 825 firms open instead of 1,034. Twelve hectares cost ¥9.6M. There the factories reopened after 5 months and the shops after 12, because independent builders wait behind other work. The card therefore gives a range: the fitting-out time alone, up to the time today's builders need for everything under way plus this (`queueMonths`, 21 months there). Later orders can still push it past that.
- **Known simplifications.** Fitting out counts as full construction value in output. The price and both times are guesses, marked so in `params/slice.yaml`. The conversion of Shangbu's factories into an electronics market is only a lead (`precedent.cluster.huaqiangbei_electronics`), so no text in the game states it.

**As built in step 4** (rules in [b&c §13.3](buildings-and-construction.md)):

- **Who builds.** State organisations and joint ventures put 8% of the city's output into offices, hotels and warehouses, with their own money, on shop blocks and factory blocks. What finds no land waits.
- **The cap.** At most 60% of a shop block and 10% of a factory block. The finished branch had 70% and 15%. At 70% the scripted city ended 1991 with 15% fewer shops than without offices; at 60%, 2% fewer. At 15% the cautious player's only factory block lost 12 of its 94 factories; at 10%, 9.
- **The panel** names the offices, or in a factory block the warehouses, says how much they may take, and says when they have it all. The commercial plan is now called Shops and offices. Change use also shows how much office floor waits for land.
- **Lesson.** Change use explains itself the first time it is pressed under full guidance, and again under How this works. The step 3 lesson about full shop blocks stays.

**As built in step 5** (`packages/sim-core/src/land-sale.ts`, settings under `land_sale` in `params/slice.yaml`):

- **When.** The December 1987 auction (`event.land_auction`) unlocks `land.sales`, so the first sale is in January 1988.
- **What can be sold.** One piece of 1 to 5 hectares, prepared, empty and on a road, inside a commercial or residential block. It may not cut the rest of its block off from the road. It becomes a block of its own.
- **Three choices, none picked for the player.** Keep it (¥0, and builders may still use it for free). Agree a price (low, certain, paid next month). Auction (an estimated range, never shown as money in hand).
- **An auction can fail.** Five made-up kinds of buyer each come or stay away. The highest bid wins and pays one step over the second highest, or the opening price if alone. If nobody comes the city gets nothing, and the lot can't be offered for 12 months.
- **What sets the price.** How much floor builders want against the room they can still have for free, what is built within 500 m, density, building prices, and what buyers can spend that year (0.65% of the city's output, shared by every sale). Leaving plenty of free land lowers it.
- **After the sale.** The money is paid once, to the land account. The plan is fixed: no change of use, density or shape, no removal, no road through it. The buyer's land is built on first. Shop land may be all offices. Housing land becomes family flats the city does not pay for.
- **Evidence and guesses.** The agreed and auction prices per square metre come from the 1987 sales (`phase2.land.agreed_sale.1987`, `phase2.event.land_auction.1987`); the opening price is a claim there too. Demand, the buyers' purse, the spread of bids and the year's wait are guesses.
- **The scripted runs sell too, since 2026-12-26.** From January 1988 the historical and aggressive scripts put one lot of shop or housing land up for auction each quarter: the one that opens highest among those buyers can pay for, with a chance of failing of 30% at most (`MapPlan.land_sales`). The careful script sells nothing. The money pays for schools; see the [tuning log](../m6-tuning-log.md).
- **Left out of [§3.4](#34-land-release-and-indicative-value):** the `LandRelease` record and its `release` setting per block, separate yearly fees, investor concessions, amendments, recovery and reserve prices set by the player.
- **Lesson.** Fang points at land somebody would buy. Sell land explains itself on first use, and again under How this works.

---

## 1. Why change the opening rules?

The current game supports four painted uses and a residential-only `housing` field. Family flats, shops and factories already behave differently. Adding profiles should preserve that behaviour while giving later builders a common way to compete.

- [Zone edits](../../../packages/sim-core/src/zones.ts) exist in the simulation, but the [map tools](../../../apps/slice-ui/src/tools.ts) largely expose creation and removal. A single cell with a preparation order can block an increase across the whole zone, even before work starts.
- Servicing stays with the cell while [capacity usage](../../../packages/sim-core/src/growth.ts) follows zone IDs. Removing and redrawing a boundary can grant a higher tier or forget existing floor. Physical records must precede unrestricted editing.
- [Leisure](../../../packages/sim-core/src/needs.ts) currently counts protected park cells and separately funded facilities. A player needs one green-space tool that distinguishes protecting a site from opening it to visitors.

---

## 2. Permanent three-layer separation

A commercial plan over a working factory can coexist with standard servicing and a proposed High upgrade. Changing the plan alone costs no money, creates no lease, opens no building and moves no people.

| Layer | Source of truth | Effect of removing the plan |
|---|---|---|
| Planning | `Zone` controls permitted future use, profile, intensity and release policy | Remove the designation only |
| Infrastructure | Installed tier by 100 m cell, physical park assets, roads, connection points and work in progress | Keep installed assets, bills, obligations and contracted work |
| Development and rights | Stable sites, firms, building stocks, accepted commitments, floor allocations and land agreements | Keep the site, its operations, its footprint and all rights |

### 2.1 A common capacity calculation

Use the same headless calculation for organic growth, investor offers and acceptance, family flats, road and works checks, scripts, both map views and previews. Here FAR means square metres of floor allowed per square metre of net land.

```text
effectiveTier = lower of planned intensity (default standard) and CellInfra.tier
permittedM2   = floor(netLand(cell) × far[use] × intensityFactor[effectiveTier].far)
usedM2        = committedM2 + buildingM2 + builtM2
roomM2        = max(0, permittedM2 − usedM2)
overLimitM2   = max(0, usedM2 − permittedM2)
```

Set permitted floor to zero before looking up factors for unserviced, unzoned, reserve, park, civic or unbuildable cells. Block new starts without usable frontage, access or compatible development rights, or where an incompatible physical asset remains. Report the specific constraint separately from legal room. Sum eligible room **per cell**. A deficit on one cell cannot erase capacity elsewhere. A lower plan can prevent further building while all existing floor continues to operate. A road must pass the same before/after test on every affected cell, including verges. Refuse a loss of land needed by a commitment or building, including any worsening of an existing deficit.

Rank sites under §3. Reserve integer m² at acceptance before another applicant can take the space. Allocate across eligible cells in the site's area by remaining room, capped largest remainder with ties by cell ID. For the existing political shortcut only, test raw buildable room at the planned tier after subtracting prior allocations. This exception bypasses missing servicing only. Count its floor immediately and show the servicing deficit. It grants no installed tier. Revise a pending offer's available options when its site changes and recheck the selected site at acceptance. A concluded contract survives all subsequent plan changes.

### 2.2 Site continuity

Use stable site IDs and allocation records (§5) for utility demand and connections, existing jobs, fees, occupancy, builders and agreements. An enterprise spanning two plans keeps one identity with one electricity demand and one fee basis. Keep shop occupancy priority stable across cosmetic edits. Retain any historical zone reference for provenance only. Audit [utility and shop allocation](../../../packages/sim-core/src/growth.ts), [investor siting](../../../packages/sim-core/src/investors.ts) and [land fees](../../../packages/sim-core/src/systems/finance.ts) before enabling developed splits.

`Zone.area` is a planning summary. For new starts, partition a cross-boundary zone by the cells' actual administrative areas. Preserve each existing site's economic area, including the inherited area on migration. Editing a boundary cannot transfer households, school demand, jobs or taxes.

---

## 3. Zoning taxonomy and development profiles

### 3.1 Map colours and brushes

The colours are the game's own (`USE_COLOR`). The squares below only tell the rows apart.

Keep four planning colours in the opening. Add green when the park tool opens at Z3. The three development brushes offer Low, Standard and High subject to unlocks and §4. Intensity sets the ceiling. The profile tells builders who may apply and who gets preference.

| Brush and colour | `LandUse` | Choices as they unlock |
|---|---|---|
| 🟨 Residential 居住 | `residential` | Workers · Family · Mixed · Commodity |
| 🟪 Industrial 工业 | `industrial` | General · Export processing |
| 🟦 Commercial 商业 | `commercial` | General · Local retail · Trade and offices |
| ⬜ Reserve 储备 | `reserve` | Hold for later |
| 🟩 Park 公园绿地 | `park` | Plan greenbelt, then landscape or improve (§3.3) |

Add `park` to [PlayerLandUse](../../../packages/sim-core/src/enums.ts), player-action checks, tool gates and both views together. Keep `civic` (机关院落) event/project-only and protected. Reserve, park and civic provide zero new private floor, have no intensity or release controls and never trigger ordinary site preparation. The [village rules](village-choice.md) protect existing village land from all five brushes.

### 3.2 Data-driven profiles

Compile `content/slice/zone_profiles.yaml` once. Builders query the same eligibility and ranking rules for the inspector, investor cards, organic starts and scripted plans.

```ts
export type ZoneProfileId = string;
export type LandReleaseMode = 'allocated' | 'negotiated' | 'auction';
export type BuilderPreference = 'preferred' | 'allowed' | 'excluded';
export interface ZoneProfileContent {
  id: ZoneProfileId;
  use: Exclude<PlayerLandUse, 'park'>;
  name: LocalizedString;
  description: LocalizedString;
  unlock?: string;
  allowedIntensities?: Intensity[];
  defaultRelease?: LandReleaseMode;
  allowedReleases?: LandReleaseMode[];
  builders: Record<string, BuilderPreference>;
  preferenceWeight?: number;
  claims?: readonly { id: string; use: string }[];
}
```

Reject duplicate IDs, unknown builder or unlock keys, missing translations, mismatched uses, illegal tiers or releases and a default outside its allowed set. Each development use has one opening default, listed first below. Require explicit release defaults and allowed sets on development profiles. Absent intensity list permits all three tiers. Reserve has empty builder, tier and release sets. Park and civic have no profile. Enforce area, use, profile, builder, intensity and release gates again at commitment. A use change resolves a compatible default in the preview. Reject an explicitly incompatible choice. Never silently change an existing agreement.

| Profile | First available | Applies to new starts |
|---|---|---|
| `residential.workers` | Z1 | Work-unit dormitories for renters. |
| `residential.family` | Z1 | City and state-organisation family flats on allocated land. |
| `residential.mixed` | Z4 | Compete for shared space using funded requests below. |
| `residential.commodity` | Z6a | Developer apartments (商品房) backed by eligible buyers and finance. Auction eligible. |
| `industrial.general` | Z1 | Admit existing processing firms, collectives and investor cards. |
| `industrial.export_processing` | Z4 | Prefer eligible export-oriented applicants. Actual orders, transport, power and labour determine output. |
| `commercial.general` | Z1 | Allow private shops and trading companies. |
| `commercial.local_retail` | Z4 | Admit neighbourhood shops. Exclude trading and office starts even if they share the same building archetype. |
| `commercial.trade_office` | Z6b | Prefer traders and office employers once office demand, skilled posts and commuting are modelled. |
| `reserve.default` | Z1 | Hold undeveloped land without new servicing charges. Existing obligations survive. |

**Site choice.** Exclude unlisted and excluded builders. For eligible sites multiply the existing base score by 1 for allowed or `preferenceWeight` for preferred (finite and greater than 1, default 1.5). Preserve existing opening ranking and tie rules. When an applicant compares old and new profiles, score all its candidates on the same scale. Use available floor times accessible labour, transport and utility readiness divided by positive development cost, with normalised readiness factors, then apply preference once. Break ties by stable site ID. Rank card options without overriding the player's selection. Preferences influence siting only. They cannot generate extra orders, bids, productivity or money.

**Mixed housing.** At Z4 replace sequential first-come allocation on shared land with a monthly round before [growth](../../../packages/sim-core/src/growth.ts) commits any competing start.

1. Deduct existing commitments and the relevant housing pipeline once. Form one capped m² request per builder and catchment. Dormitory requests reflect crowding and rejected arrivals. City flats use waiting households and the municipal spending limit. State organisations draw on their own funds and outstanding applicants after protecting existing family claims. Each request is bounded by construction capacity and committed funding. Keep public builders independent of profit.
2. Apply each request to its highest-ranked eligible site. When oversubscribed, divide free m² in proportion to feasible requested m² times relative demand pressure. Use the ratio of unmet to total eligible demand within that stream, with zero for no demand. Cap grants at requests, round down to buildable units and award remainders by fractional share then stable builder ID. Retry unused room and rejected quantities at feasible alternatives until no grant fits. Track the same demand, funds and floor balance across every round and specialised site. Commit only the final grants.
3. Z6a admits market builders to mixed sites only on separately negotiated lots where release terms permit. Limit their requests by affordable buyer demand, finance and positive projected margin. Keep allocated and developer lots distinct. Reserve market demand only on lots eligible for that builder. A mixed profile by itself never converts a public allocation into a market grant. Report which request consumed the last space and how many beds remain unmet. Reverse builder iteration in tests.

Defer high-tech, logistics, affordable-housing and mixed-commercial profiles until those builders and demand streams exist in 1993–2009. A fourth intensity such as `cbd_superhigh` needs an explicit schema, pricing, gate and save change.

### 3.3 Playable parks

Each built park cell links through `CellInfra.parkAssetId` to one persistent `ParkAsset` with stable ID, cell, serving area, tier, entrance, capacity, obligation references and protection status. Derive `parkLandscaped` from `ParkAsset.tier` for both completed levels. The plan alone cannot supply leisure.

| State | Work and effect |
|---|---|
| Planned greenbelt | Free to designate on eligible vacant land. Blocks private starts. Zero additional capacity or upkeep. |
| Landscaped | Complete `park_landscape` through the municipal queue. Basic per-cell capacity uses `needs.leisure.per_park_cell` (currently 500). |
| Improved | Complete `park_improve` for incremental cost and crews. Replace basic capacity with the improved total (currently 2,500 for a one-cell facility). |

Accept formable cells and specifically flagged hillside or shoreline margins. Exclude open water, occupied or committed sites and protected conflicts. For new works apply a content terrain factor in [0,1] to capacity. A contiguous park needs a legal, reachable public entrance for visitors. A severed entrance suspends service while maintenance continues. Show access and terrain losses separately. Supply leisure once per cell through [needs](../../../packages/sim-core/src/needs.ts), then apply austerity once. Start funded staffing, service and maintenance obligations after completion. Improvements add only the difference.

Replace the separate park facility tool at Z3. Grandfather completed legacy parks as improved assets with their actual capacity, access and existing bills. Finish queued facilities on original terms. Transfer capacity out of the old facility aggregate when the asset takes over, or retain the old source alone until migration. Protected event parks such as 荔枝公园 / Lizhi Park start landscaped with existing benefits and terms. Remove the old protected-zone count when reading assets. Erasing a plan leaves service and costs intact. Require a separate closure order and finish any conversion works before other development. A vacant park designation can be removed, but closing a landscaped asset and removing its plan are separate choices. End future upkeep only on closure, honour outstanding bills and never close a protected park.

### 3.4 Land release and indicative value

**Z5.** A zone's `release` sets the intended route for future grants on eligible unreleased land. Each `LandRelease` belongs to a physical `siteId` and records its cell footprint, economic area, status, rights holder, permitted uses and floor, mode, contractual fees, premium, transaction reference and dated history. Retain prior agreements when the plan changes. Reject overlapping grants. Split a vacant site into distinct lots before awarding different terms. A planning edit cannot subdivide a live grant. Reconcile existing fee-bearing sites and concessions before marking any lot saleable. Unknown rights block an offer.

`Unreleased → Offered → Committed → Developing → Occupied`. A failed offer returns to unreleased. While an offer is live, reserve its exact footprint against competing commitments. Require withdrawal or resolution before a conflicting change to the offered terms. Committed rights survive removal, subdivision, merger, a higher ceiling and vacancy. Additional capacity above contracted rights needs an approved amendment. Recovery requires documented surrender, expiry or an authorised settlement of claims. Only a recovered and cleared site can begin another grant cycle, with a new agreement ID.

Display an **estimated range** for the selected vacant lot, using conservative and optimistic content assumptions. Estimate achievable rent or sales from accessible jobs and buyers, purchasing power, commercial occupancy, transport, infrastructure and competing supply. Limit saleable floor to feasible permitted volume. Subtract development, finance, outstanding works and required return under current credit conditions. Show the largest positive and negative drivers. The estimate has no cash effect.

**Z6a.** Unlock release controls by evidenced event flags, including `land_auction.unlocked`. Retain earlier contracts and land-use fees unchanged. Only show compatible options.

- **Allocated 划拨.** Public and eligible state housing lots have zero upfront premium. Public parks and civic sites remain outside the sale process.
- **Negotiated 协议出让.** Agree any upfront premium and recurring land-use fee separately. Respect investor concessions. An existing recurring fee cannot automatically become a second premium.
- **Auction 拍卖.** Offer eligible commercial or commodity lots only. Exclude dormitories and allocated rights. Bidders need eligible demand and finance. Cap each bid by available funds and expected development value less construction, financing, obligations and required return. Reject non-positive or below-reserve bids. Highest valid funded bid wins, ties by stable bidder ID. No winner means no lease and no receipt.

Post the funded premium once on binding settlement to the [municipal land account](fiscal-and-macro.md#5-land-finance), keyed by agreement ID. Record compensation, clearance and servicing separately once when incurred. Show net proceeds after these costs. `moneyForProjects` reads the ledger. Neither zoning, completion, occupancy nor reloading posts another receipt. Preserve any agreed ongoing fees through site references. Rent responds to actual supply, demand and household choices. An auction has no direct rent multiplier.

**Who would buy now** (built 2026-12-26). `landMarket` answers this for a kind of land before any lot is chosen: the floor builders want in a year beside the room they already have for free. The answer is the same all over the city, because place moves the price and the opening bid together. The Budget drawer shows it for commercial and housing land, with the blocks that have a lot ready. The block panel shows it before the land is prepared, so nobody pays for works on land that won't sell.

---

## 4. Modifying, upgrading and converting existing zones

### 4.1 Editing matrix

Evaluate each affected cell against the queued plan, existing commitments and §3 eligibility. Protected sites reject all edits, removals and renaming. Village land remains under [the village rules](village-choice.md). Changes to a profile, intensity or release mode never override a valid agreement.

| Condition | Plan only | Plan and build |
|---|---|---|
| Untouched | Set any unlocked, compatible plan | Queue initial servicing if requested |
| Ordered, zero progress | Retain the quoted order and show any mismatch | Replace affected unstarted work at a fresh quote, releasing only the superseded commitment |
| Work started | Preserve paid progress and contracted target | Complete the original stage, then add any missing tier |
| Serviced and vacant | Change permitted development. Installed capacity still binds | Pay only for any missing tier |
| Accepted, building or occupied | Preserve commitments. New use applies to remaining eligible room from Z5 | Upgrade around existing stock. Conversion or clearance needs a separate project |
| Lower planned intensity | Keep infrastructure and show over-limit floor | No refund. Cancel unstarted extras only on explicit confirmation |

A **Plan only** edit must not implicitly cancel work. Require explicit resolution of conflicting orders before an incompatible use can take effect. A planned change to park or reserve cannot authorise landscaping over a building. A refusal identifies the affected cells and the available remedy.

### 4.2 Paid intensity upgrades

For each cell quote the next stage from the highest **already installed or contracted prerequisite** to its target. Never charge the same step twice. At normal pace the base cost and work include the [existing terrain and net-land factors](../../../packages/sim-core/src/orders.ts). Price new work at the current construction index. Use zero factors for unserviced land.

```text
extraYuan  = baseServiceYuan  × max(0, costFactor[target] − costFactor[from]) × retrofit
extraUnits = baseServiceUnits × max(0, workFactor[target] − workFactor[from]) × retrofit
```

Use the existing initial preparation rules on new land. Previews use the same terrain and [road-adjusted land](../../../packages/sim-core/src/land.ts) calculation as orders, including live road reservations. For upgrades use retrofit 1 on vacant cells and a configurable factor on built cells (illustrative 1.15). Freeze the basis on commitment. For fixed inputs take differences of rounded cumulative tier quotes so separate upgrades sum to the direct quote. Give each positive work increment at least one unit by ensuring cumulative units increase at each tier. Apply the normal pace rules and charge cumulative rounded cost less paid cost. Keep differently priced stages in separate orders or lines. Allocate crews, materials and funding through the shared queue.

- Preserve each started stage's price, target, progress and paid amount through pauses, boundary changes and save/load. Only one stage can work per cell at a time. Cancelling the remainder detaches the paid progress on that cell. Resume that stage before adding further upgrades. If a prerequisite is removed, release its unstarted dependants too. Do not refund sunk work.
- Keep [requisition](../../../packages/sim-core/src/orders.ts) at the first applicable commitment. Compensation is due once the next month even if the order is cancelled. Share `requisitioned` with roads. No second payment on adoption, upgrade or repaint.
- A completed stage raises `CellInfra.tier` on its own cell. Keep earlier capacity usable during work. A plan lowered and raised again within installed capacity needs no new work. Existing firms keep contracted power loads. New starts use the effective tier.
- Keep the opening's High unlock and adjacent-avenue rule for legacy actions. In the later rules check each cell's frontage along connected roads to an avenue within a configured distance. Show qualifying cells before queuing. Recheck at activation. Losing access stalls additional capacity until restored, without deleting paid work or dislodging incumbents. One thin strip touching an avenue cannot qualify an entire district.

**Example in yuan.** Standard costs 100,000 and 40,000 has been paid. With unchanged prices, High at 1.6× and no surcharge leaves 60,000 contracted plus 60,000 new. A price rise affects only the new increment.

### 4.3 Changing use

- **Z5 · Plan for conversion.** Existing factories and dormitories stay. Only compatible free capacity follows the new plan. Show existing use separately.
- **Z6b · Adaptive conversion (工改商).** An authorised `change_use` project renovates eligible vacant or consenting non-conforming floor. Pin exact sources and m², cost, downtime, rights and affected operations before committing. Preserve building identity, count the floor once throughout and transfer its use on completion. Reconcile lost or new posts and beds before reopening.
- **Z6b · Negotiated renewal pilot.** Limit to consenting sites with identified claims and affected occupants. Estimate exposure where only area occupancy is known. Block clearance until the affected households and lawful relocation outcome can be established. Record compensation once, use [rehousing](../../../packages/sim-core/src/rehousing.ts) only for supported households, protect other tenures, and settle the firm's exit or move. Record the cleared sources, date, compensation and released floor in the demolition history on completion. A renovated building retains its earlier alterations. Rights must be recovered separately before any new auction. Comprehensive assembly and holdouts remain deferred.

### 4.4 Boundary operations

- **Z1** permits renaming and compatible profile edits with no geometry or works change. An empty, unordered plan can still be cancelled. Until each safeguard ships, reject unsafe edits and erase/repaint paths in the simulation as well as the UI.
- **Z3** permits adjacent expansion, trim, split, merge and plan removal on vacant land with no conflicting rights, commitments, started works or installed park. Vacant means physically empty, including no reserved floor. **Z5** permits developed edits with the protections above.
- `edit_zone` adds adjacent free cells or trims members. `remove_zone` removes the designation only. `split_zone` takes a proper nonempty subset into a fresh ID. The original keeps its name and ID. `merge_zones` combines edge-adjacent zones of matching use, resolved profile, intensity and release. Keep the lower ID and show the surviving name. Never reuse IDs.
- Keep work and allocations pinned to cells. Update planning references, pending options and queue selections together. Never drop or duplicate a site, lease, building or order because it straddles a new line. Revalidate unlocks, geometry, contacts and funds against the resulting state. Commit the edit and requested orders atomically or leave state, action log and ID counters unchanged.

---

## 5. Data model and save migration

Extend [the current state](../../../packages/sim-core/src/state.ts) with sparse, sorted records. Keep the existing zone ID, footprint, creation date, template, protection and name. Replace `housing` with `profile?: ZoneProfileId`, add `release?: LandReleaseMode`, and retain `intensity?: Intensity` only for development uses. Resolve omitted values through §3. Use the same fields in actions and scripted plans.

```ts
interface CellInfra {
  cell: number;
  tier?: Intensity;                 // absent until serviced
  parkAssetId?: number;              // §3 park asset
  parkLandscaped?: true;             // derived from completed asset
}
interface FloorAllocation {
  siteId: number;
  cell: number;
  sourceKind: 'firm' | 'cohort' | 'building';
  sourceId: number;
  use: FloorUse;
  stage: 'committed' | 'building' | 'completed';
  m2: number;
  estimated?: true;
}
interface CellFloor {                 // derived by cell, never a second stock
  cell: number;
  committedM2: number;
  buildingM2: number;
  builtM2: number;
  dominantUse?: FloorUse;
}
```

Keep a stable site record with ID, economic area, connection anchors and references to rights and fee terms, including sites awaiting development. Persist monotonic site and source IDs. Store outstanding stage targets, prerequisites, prices and progress with works. Derive `servicedLand` from installed tiers after migration. Legacy preparation projects and cell orders update the same authority. Derive dominant use from the largest completed area by use, breaking ties in enum order. Show other uses in the inspector.

Reserve each commitment once, advancing allocations in place. An investor's firm owns its factory and dormitory allocations. Its construction cohorts, merged completed block totals and any visual representations never add the same floor again. Give independent cohorts stable IDs before merging. Preserve their allocation links through aggregation. When a tracked building takes ownership of floor, transfer that attribution out of its source. Keep exact non-village totals by source, use, stage and economic area.

**Versioned migration.** Introduce sequential migrations as these stages ship. Retain the ordering and economics of the legacy action path for golden comparisons.

1. Translate old residential `housing: family` to `residential.family`, otherwise `residential.workers`. Use the general industrial and commercial defaults and `reserve.default`. Leave protected designations intact. Translate action logs, pending orders and plans consistently before dropping the legacy field.
2. Recover installed tiers from completed orders and their original quotes where identifiable. Otherwise use the legacy zone tier, then standard for orphaned serviced cells. Mark inferred tiers and locations in the save and inspector. Never let a fallback estimate unlock an unpaid upgrade when a lower original tier is known. Preserve uncompleted work, locked prices, existing compensation and obligations. Preserve protected parks and original facility capacity and upkeep once under §3.
3. Reconstruct commitments and floor by stable source order, matching original site and area first. Allocate by serviced usable room with capped largest remainder. Put unmatched excess on the original footprint even without service and mark estimates. If the footprint is lost, retain an explicit unresolved site balance in the original area, flag it in the inspector and block reuse of disputed capacity until reconciled. Never silently discard floor, create service or move the economic home to a new majority area.
4. Persist allocations, unresolved balances, rights, orders and ID counters. Validate exact source totals on load, including unresolved balances. Rebuild derived views without another distribution, payment or RNG draw. Compare both opening and extended legacy goldens. Document any intentional later-rules drift independently.

---

## 6. Shared inspector and zoning lessons

### 6.1 One way to read a block

Use the same selection, controller, action queue, rules and preview in 2D and 3D. Follow [city-building R18](city-building.md#r18b--opening-campaign-playability). The renderer reads results. It never decides eligibility, runs a month, spends money or invents buildings to illustrate a plan.

**Keep the first stroke simple.** Preserve the existing industrial / standard starter choice and its automatic preparation. Show the four opening brushes as their gates permit. Introduce Park when landscaping is playable. Select a use first. Show only its legal profiles, explain each in one sentence about who may build, and collapse a sole option into a label. Hide intensity for reserve and parks. Keep release terms under **Land** until there is an eligible site and an actual choice. A new unlock never changes a selected plan or silently switches a saved brush.

**Selecting a painted cell opens its inspector.** Painting over an existing zone offers **Edit this zone**. It never quietly deletes a designation or clips the whole stroke to nothing. Where a stroke crosses a boundary, highlight included and excluded cells with counts and reasons. Start with **Whole zone** selected and visibly outline its extent. Enter **Edit boundary** to add or trim cells, split a selection or combine compatible neighbours. Show both resulting outlines, retained names, affected orders and any rights that stay put. Require a separate explicit action to remove a plan. Erasing works, withdrawing a plan and clearing buildings have distinct labels and consequences.

Read the inspector from top to bottom.

| Always visible | What it answers |
|---|---|
| Bilingual name, area and selected extent | Which land will this change? |
| **Plan** · use, profile and permitted intensity | Who can build here next? |
| **On site** · existing uses, work underway and installed service | What will stay? Show a mismatch in words, such as “Factories remain on land now planned for shops.” |
| **Room now** · available m² and the main constraint | Why can or can't someone start building? Select the reason to locate the affected cells. |
| **Modify plan** and, when relevant, **Upgrade** | What can I do next? Show a reason alongside any unavailable action, including protected status. |

Expand **Details** for permitted floor, installed capacity by tier, committed, building and completed floor, excess above the limit, power, road access, contracts, fees and rights. Show each source once. Offer **Rename** and boundary tools as secondary actions. Use familiar words such as “room to build” before the technical floor-area ratio (FAR). A shortage of demand and a lack of buildable space need different explanations.

Three mutually exclusive overlays share a legend and selection. **Plan** colours the five uses, with profile symbols on selection. **On site** shows the dominant existing use, mixed-use markings, construction and estimated locations. **Infrastructure** distinguishes ready, upgrade needed, underway and blocked cells. Mark protected land and missing access by outlines or symbols. Never rely on hue alone. Selecting a row focuses the relevant overlay. Returning restores the previous view.

### 6.2 Preview, queue and recovery

Run the candidate against a copy of the state with earlier queued actions applied in order. Reuse the headless validation and quote for both cameras. Switching view preserves the draft, selections, undo history and quote. Display **Now → After the plan → After work finishes**. Only show the third column when work is involved.

Example in one language for a vacant industrial cell with 10,000 m² net land, low servicing, zero committed floor, road access, a ¥100,000 base preparation quote and no surcharge.

| | Now | Plan only | Plan and build, once finished |
|---|---:|---:|---:|
| Planned intensity | Low | Standard | Standard |
| Installed service | Low | Low | Standard |
| Room to build | 6,000 m² | 6,000 m² | 10,000 m² |
| New works commitment | — | ¥0 | ¥30,000 |
| People displaced | — | 0 | 0 |

The preview headline is **“4,000 m² more after servicing”**. Show **Plan only · ¥0** beside **Plan and build · ¥30,000**. No spending option is preselected for a change to existing land. State that no factory is guaranteed. Show extra work, crews, earliest duration at the selected pace, funding source, cash due now versus later, compensation already paid, ongoing costs and power headroom. If a connection is queued or crews are unavailable, explain the dependency instead of promising a finish date. Separate confirmed charges from estimates, possible bids and future rents. Show both newly committed and previously committed amounts when repricing.

- **Plan only** queues a designation without starting new work. List any effect on existing orders. **Plan and build** queues one atomic group. If work cannot start under the rules, keep the draft and explain why. Never silently submit just the plan. Allow only the separately validated choice.
- **Undo** changes a draft. **Cancel** discards it. **Remove from queue** lists dependent commands before removing them. Only **End quarter** submits. Persist stable draft references for newly created zones and split children. Resolve every merge input and dependent order when replaying the queue. The current [single-zone reference handling](../../../apps/slice-ui/src/views.ts) needs extending. Never retarget an order to an unrelated zone after undo. Recheck pending investor sites and flag affected choices before submission.
- On refusal, keep the edited shape. Highlight the problem and offer one useful next step, such as **Show eligible frontage**, **Leave these cells out** or **Review committed work**. If High fails, show which cells could take Standard. Do not change the choice automatically.
- **Offer land**, **Close park** and **Renew site** are separate decisions. Show protected uses and binding rights first. Renewal requires a second review of affected homes, businesses, funding and relocation. Label uncertain counts as estimates and prevent clearance until the required occupants and settlements are accounted for. Ordinary zoning never invokes that flow.
- After submission the quarterly briefing links to the affected block. Distinguish a changed plan, queued work, stalled work, finished capacity and actual occupancy. Keep unresolved Decisions visible. A player can return to the same block from Building or from the briefing.

### 6.3 Teach one decision at a time

Keep the existing six-step opening. In the starter exercise call out the painted outline and the separate preparation order already in the queue. On return, show what actually changed. No additional opening click or compulsory expenditure. Later lessons use the first relevant **live situation** and the player's own block. Each offers a short explanation, **Show me** and **Later**. Keep the learning path short — highlight one control, let the player try it, then point to one changed figure or a reason it could not change. Showing a site only selects or highlights it. The player makes every choice.

Before the second chapter every lesson is Old Liang's, whoever the table names.

| Trigger and guide | What the player tries | Evidence the lesson worked |
|---|---|---|
| First selected existing zone · Old Liang | Switch between Plan and On site, then open Modify plan. | The player identifies what already stands there. The two views keep the same selection. |
| First shortage of family homes with housing tools available · Fang | Compare worker beds and family flats against waiting families and municipal costs. When Mixed unlocks, inspect who competes. | The preview shows eligible builders, unmet demand and who pays. No existing tenant moves. |
| First block short of capacity · Su | Preview a higher tier. Compare Plan only and Plan and build. If blocked, locate the missing connection or try a lower tier. | The player can see when capacity becomes available and distinguish a quote from a promise of jobs. |
| First park draft · Su | Compare reserving green space with opening it to visitors. Follow the entrance and operating costs. | The preview shows which option supplies leisure and when upkeep begins. |
| First eligible boundary change · Su | Select a frontage strip, preview the split, then undo it. At Z5 inspect what an existing factory keeps. | The original outline and queue return intact. Floor, firm and lease records never move in the trial. |
| First eligible offer · Fang | Compare holding land, a negotiated release and an auction where permitted. Inspect what happens without a buyer. | The player can distinguish an indicative value from cleared cash and locate the remaining rights. |
| First renewal review · Fang | Compare changing the plan with converting a building. Inspect displacement and cancel. | No irreversible action is needed to learn the difference. |

**Worked lesson · Can we fit another factory?** Use the industrial example in §6.2 for practice, or substitute the selected site's actual figures in a live preview.

1. **Find the limit.** Su points to **Room now**. Select the installed tier to see which cells constrain growth. If the real constraint is demand or power, show that cause and offer the practice example instead.
2. **Try a higher limit.** Select Standard in the draft. Highlight the unchanged 6,000 m² under **Plan only**. No action has entered the queue.
3. **Compare the work.** Expand the works quote without committing. Highlight the extra 4,000 m² and ¥30,000 together. Show where to find crews and timing. The quote remains readable if funds are short.
4. **Return safely.** Choose **Back to zone** to discard the practice changes and restore the previous draft. The exercise completes on comparing the two outcomes. A live commitment is always optional. If the player later orders work, link the first completion or delay back to the original quote in the briefing.

Example lines for preview and actual completion follow. The completion line requires newly usable floor.

| English | 简体中文 |
|---|---|
| “This plan allows more floor space. We still need to prepare the site. Compare the cost before we send a crew.” | “按这份规划能多盖些房子，配套工程还得跟上。先算算要花多少钱，再派施工队。” |
| “The crew has finished. There's room to build now. A firm still has to choose this site.” | “工程完工了，现在有地方盖厂房了。还得有企业愿意来。” |

**Delivery rules.** Extend [the existing guidance system](../r13-c1-guidance.md) and [chapter advisors](chapters.md). One speaker and one topic at a time. After Liang retires, Fang takes planning and finance, Su takes construction and access. In Full guidance, use the usual panel when free and a single inline hint inside the inspector or preview when selected. The [current panel](../../../apps/slice-ui/src/main.ts) is hidden during selection and review. Never cover the next control. Suspend hints for decisions and briefings, then recheck relevance. A missing target, **Later** or a hidden hint never counts as completion.

In Low guidance keep optional badges and ordinary warnings. Offer **How this works** in both modes to replay a lesson on demand, including after loading a checkpoint. Keep explicit dismissal, completed exercises and a deferred topic in UI save data, separate from simulation state and RNG. Use stable lesson IDs. Resume only if still relevant. Opening help never queues an action. If there is no suitable site, show a labelled read-only example. Display one chosen language, retain bilingual place names and provide `{zh,en}` for every new string.

### 6.4 Usability gate

Test at 1280 × 720 in English and Simplified Chinese, in both cameras and both guidance modes. Run the starter block, a mid-campaign save and a direct later checkpoint. Verify keyboard and pointer access, visible focus, cancellation, unread hints, advisor handover, and a view change mid-split. Test no eligible block, blocked High, insufficient funds, stale offer and removal of a queued split with dependent works. A failed or cancelled preview changes no money, queue, simulation state or RNG.

In a human playtest, ask the player to raise a limit without spending, find why construction has not begun, price the missing work and undo a boundary change. Before they commit, ask what survives and when the new room appears. Record the first wrong prediction and the label that led to it. A player who must buy an upgrade to understand it has found a tutorial defect.

---

## 7. Scope by stage

This table says what each stage contains. The order to build in is [above](#what-was-agreed).

Each stage ships its controls, guidance and tests with the rule it teaches. Hide unavailable features. Do not require a new player to learn redevelopment to finish the opening. The chapter boundaries follow [Chapters](chapters.md) and [New land](new-land.md). They define scope. Content unlocks determine availability.

| Stage | Simulation and safeguards | Player can… |
|---|---|---|
| Z1 · All chapters | Migrate profiles, preserve opening defaults, block unsafe erasure and expose only harmless edits. | Inspect an existing zone, rename it and change a compatible profile for future starts. |
| Z2 · All chapters | Preserve installed tiers, prices, requisitions, stable sites, fees, utility anchors and floor by source. Migrate and reconcile both legacy campaigns before exposing physical edits. | Compare the plan with existing buildings and servicing, including deficits and estimated locations. |
| Z3 · Through end-1987 | Enable vacant boundaries, safe edits to unstarted work, paid upgrades, High access checks, landscaping and improvements. | Compare two quotes, resize an empty plan, upgrade installed infrastructure and open a park. |
| Z4 · Through end-1987 | Activate Mixed, Export processing and Local retail. Resolve funded demand simultaneously where builders compete. | Choose which needs to protect and see which builders got space. |
| Z5 · Before developed edits or land sales | Carry physical rights through splits, mergers and gradual changes of use. Introduce valuation without cash. | Replan occupied land, trace retained operations and compare holding a vacant site with releasing it later. |
| Z6a · Next chapter to January 1992 | Add player-directed releases, auction settlement and funded commodity housing. The existing `event.land_auction` reports the milestone only. Keep its historical figures out of the player's ledger. | Inspect a bid, accept the risks of release or retain the site. |
| Z6b · Same chapter, after Z6a | Add trade and offices when employers exist, adaptive conversion and limited renewal on sites with known claims and occupants. | Compare leaving a factory in place, renovating it and negotiating a move. |

The opening ends at the January 1984 visit. The next checkpoint follows December 1987's review (turn 36), with 16 further turns to January 1992 (52 turns / 156 months in total). The [checkpoint plan](../checkpoints-1987-and-1992-plan.md) owns the playable scenarios. Defer comprehensive bargaining and compulsory assembly to the later campaign.

---

## 8. Invariants & Acceptance Tests

Add headless cases to `packages/sim-core/test/zoning.test.ts` at each stage, alongside the interaction and tutorial checks in §6. Freeze two **simulation fixtures** from `ea34a69` using `play(loadSlice(), {policy, seed: 1, quarters})` in [the CLI runner](../../../apps/cli/src/slice.ts). Take `.final` before the indicated month's tick. Keep the input saves so future policy changes cannot erase these migration cases.

| Stage | Required result |
|---|---|
| Z1 · Defaults and permissions | Migrate both residential choices. Reject a mismatched profile, locked release, illegal intensity, player-painted civic land and every edit to a protected site. A rejected action leaves state and queue intact. |
| Z2 · July 1979 | `aggressive`, 2 quarters. Zone 1 retains the mayor's shortcut and 1,380 m² committed on zero serviced cells. Preserve the deficit and grant no ordinary development room. |
| Z2 · July 1981 | `historical_prologue`, 10 quarters. Zone 6 crosses areas 4 and 1. On `26bdf68` it holds 30,000 m² of flats on two serviced cells (one cell and 2,071 m² on `ea34a69`). Retain all of it in economic area 4. Repeat after a Z5 boundary change that reverses the majority. |
| Z2 · Physical accounting | Every source reconciles to its allocations. Commitment, construction, completion and cohort merging count the same floor once. Reject a road that would take required land. A planning edit alone never changes population, jobs, fees, output capacity, power connections or contractual rights. |
| Z3 · Servicing | Delete and repaint a vacant low site as standard. Its 0.6× floor factor persists until the 0.3× cost and 0.5× work increment finishes. Reprice unstarted work. At 40% completion on a ¥100,000 order, a ¥60,000 increment leaves ¥120,000 outstanding. Raise prices and reprice only the new increment. |
| Z3 · Upgrades | Compare direct and staged upgrades at fixed prices on vacant land. Pay compensation once. Preserve sunk progress on cancellation, refuse duplicate commitments, refund nothing on downgrade and charge nothing to restore installed capacity. A narrow strip to an avenue cannot qualify distant cells. |
| Z3 · Parks | Planning alone gives zero leisure and upkeep. Landscaping adds capacity and obligations once. Verify entrances, austerity, legacy 2,500-place facilities, protected parks and explicit closure. Erasing the plan alone cannot erase upkeep. |
| Z4 · Competition | Reverse applicant iteration order and obtain identical allocations. Vary funded family demand on mixed land. Worker and retail profiles protect their intended uses. Export preference creates neither demand nor output. |
| Z5 · Boundaries | Split 12 developed cells into 8 industrial and 4 commercial across one firm's footprint. Repeat compatible merges, splits, downzoning and erase/repaint. Reconcile area stocks, orders, leases, servicing and occupied floor cell by cell. No displaced households or duplicate room. |
| Z6a · Releases | Indicative value posts no cash. A failed auction grants no rights. A successful award settles once. Repainting, subdividing or reloading cannot resell the right. Check commodity funding and buyer eligibility. |
| Z6b · Renewal | Conversion preserves identity and removes the old economic use exactly once. Reconcile compensation, displaced households, jobs and released floor. Block renewal where rights or rehousing requirements remain unresolved. |

At every gate compare uninterrupted and reloaded play across pending orders, upgrades, splits and awards, including RNG, monthly ledgers and inspector totals. Preserve opening goldens under legacy defaults. Explain any intentional new-rule differences, including cell rounding, against both full campaigns and the [drift report](drift-report.md) before updating expectations.
