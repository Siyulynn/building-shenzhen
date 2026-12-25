# R13 C2 — historical-flavour events, Lizhi Park and the 1983 corps conversion

> The park part of this step was replaced on 2026-12-25: the player draws Lizhi Park. See
> [zoning, step 2](systems/zoning-and-redevelopment.md#what-was-agreed).

## What this step changes

The slice's dated beats keep their claims, but four of them stop being static notes. The mechanism is
two data-only primitives on the events step:

- **`when` / `unless` situational gates** — maps of named state conditions, evaluated when a record would
  fire. No code reads a calendar year; the date stays in content that cites a claim.
- **Three effect kinds** — `set_aside` (a protected park on a named content footprint), `order_structure`
  (a city-funded structure order) and `buy_power` (city-purchased kW).

The pair trick for mutually exclusive variants is `fired: <event id>` inside `unless`: if the first
variant fires, the second can never fire, even when the state that chose between them later changes. This
is used for Bamboo Garden, the municipal compound and the corps conversion.

Spec: `docs/design/systems/phase1-slice.md` §5.3 (protected park sites) and §5.8 (gates and effects).

## The records

| Record | Date | Gate | Choice |
|---|---|---|---|
| `event.bamboo_garden` (ready) | 1981-01 | `commercial_corridor`, not already resolved | report; `standing` + `investor_rate` |
| `event.bamboo_garden.spine` | 1981-01 | no corridor, ready variant unfired | `plan_spine` (a free `investor_rate` incentive) or `noted` |
| `event.municipal_compound` | 1981-12 | `site_free: lizhi-park`, built variant unfired | `set_aside` (`cost`, `standing`, 24-month `scrutiny_gain` relief) or `keep_open` |
| `event.municipal_compound.built` | 1981-12 | not `site_free`, park variant unfired | noted |
| `event.second_line` | 1982-06 | none | `order` (short `scrutiny_gain` reduction) or `trade` (short `investor_rate` lift) |
| `event.investment_programme` | 1982-01 | none (third option added) | `accept`, `decline`, or `accept_credit` (also draws on the construction line) |
| `event.power_relief` | first month `power_shortage` | `requires: investors.sez`; `unless`: a station built or building | `station` (city order), `buy` (500 kW), `noted` |
| `event.corps_transfer` | 1983-09 | `team_active: team.engineering_corps`, note unfired | `organize` (permanent municipal team, cost, standing) or `market` (18-month `cohort_crew` and `investor_rate` upside) |
| `event.corps_transfer.note` | 1983-09 | not mobilized, card unfired | noted |

## Lizhi Park

- **Footprint and name are data:** the `lizhi-park` context record in
  `data/starts/slice_historical_zones.json` (24 cells: 20 Shangbu + 4 Caiwuwei, bilingual `荔枝公园 /
  Lizhi Park`). `compileLandmarks` turns the file's `context` list into `Slice.tick.landmarks`; the sim
  copies only the resulting zone into state.
- **Evidence:** the compound's 1981 move (`phase1.site.municipal_government.1981_move`), the site choice
  beside the lychee orchard and the hollow turned into a lake
  (`phase1.site.municipal_government.site_choice`), and the park hill in the 1980 frame
  (`phase1.landcover.1980.lychee_park_hill`). All are `sourced`; the month is a design choice within the
  claim's year, so the record is `scripted`, not an `anchor`.
- **Mechanics:** `use: 'park'`, `protected: true`, custom name. It is skipped by growth, investor siting,
  servicing and the checkpoints; `commit_works`, `edit_zone`, `remove_zone` and `rename_zone` refuse it;
  structures cannot be placed on its cells; `cellConstraint()` returns `active`, so the area nag and
  `mostHeldBack()` never call it `not_queued`.
- **The edge-road rule:** the historical plan's Shennan Road runs along the footprint's south edge
  (`(369,379)`). A road already on a landmark is not occupancy: `site_free` ignores road cells (while zones,
  structures and non-road works still occupy), requires at least half the footprint to be off-road, and
  `set_aside` excludes the road so the road stays a road and the park forms on the other 23 cells. A fully
  paved footprint cannot become a park. This keeps the historical road guide and the 20 calibration bands.
- **UI:** park green, a bilingual map label, and an inspector line naming the zone and "Park".
- **Cost/benefit placeholders** (`params.events.event.municipal_compound`): cost ¥150,000, standing +4,
  `scrutiny_gain × 0.85` for 24 months. These are design guesses, not claims.

## The 1983 corps conversion

- **Evidence:** `phase1.event.construction_corps_transfer` (1983-09-15, `sourced`, "the engineering
  troops were collectively transferred into municipal construction enterprises") and
  `phase1.event.construction_corps_arrival` (autumn 1982, `近两万`).
- **Copy discipline:** the ~20,000 contingent is the corps, never the province's total construction
  workforce; the game's `crew` numbers are placeholders and the text does not turn them into a headcount.
- **Placeholders:** `organize` adds a permanent 500-crew municipal team, costs ¥200,000 and gives standing
  +4; `market` gives `cohort_crew × 0.9` and `investor_rate × 1.05` for 18 months and no permanent crew.

## Calibration

`historical_prologue` sets the park aside, orders the second line, takes the 1982 programme without the
extra credit draw and organizes the corps. The 1983 spending band is the tight one; the exact golden
deltas are recorded in `docs/design/m6-tuning-log.md` (R13 C2 section). The post-SEZ relief card fires
for the historical plan in 1980-09, the month its own station becomes orderable, and buys 500 kW off the
line; its `station` option is refused while that station is building, and once the station stands a later
crunch cannot fire the card.

## Tests

- `packages/sim-core/test/r13-c2-events.test.ts`: landmark compilation, site gates, exclusive variants,
  park designation and protection, corps branches, power relief, second line, programme credit option,
  save/load of a protected zone.
- `apps/slice-ui/test/r13_c2.test.ts`: park constraint/inspector/scene colour and label, and the table
  strings.
