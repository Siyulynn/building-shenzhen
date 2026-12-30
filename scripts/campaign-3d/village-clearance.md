# C3F · When village houses disappear

**Implemented.** [R21](../../docs/design/systems/city-building.md#r21--the-opening-view) keeps existing ordinary settlements through zoning, rezoning and untouched plans. Physical work clears only the affected cell. These are illustrative buildings. No household, compensation, growth, order or save data changes.

## How the renderer decides

- [Village clearance](../../apps/slice-ui/src/old-town.ts) drives ordinary traces, [named and generic homes](../../apps/slice-ui/src/live-city.ts), clipped yards and lane paint, including wet surface roles. It checks positive per-cell work, completed service, parks, protected non-growth uses, recorded replacement floor, physical roads and stand-alone sites. Opening route geometry still protects the original streets. Market clearance, held roads and landmark eligibility retain their own zoning checks.
- During servicing, an untouched cell stays occupied even if its neighbour starts. [Cancellation](../../packages/sim-core/src/orders.ts) drops untouched work and keeps spent work on the cell. An upgrade cannot reintroduce houses on formed land.
- [Village road and facility reservations](../../apps/slice-ui/src/campaign-village-orders.ts) use a limited candidate view of the settlement to distinguish real village hosts from unrelated projects. Road progress consumes each preceding segment in order. An exact boundary leaves the next segment intact. Stand-alone sites switch on the first work unit. Completed roads, bridges, upgrades, market rows and hosted tenants retain their prior rules. The result is cached by state and slice.
- The planning sheet keeps the full order overlay over the retained village underlay. City uses lighter hatching on occupied, untouched cells and omits the empty progress bar there. Plan and active editing retain full markings. Waiting and paused indicators remain visible.
- Autonomous refits and rebuilds still follow village floor growth. There is no new permanent history of demolition. If every physical exclusion later vanishes, illustrative fabric can reappear.

## Saved boards

Run `node scripts/campaign-3d/settlement-clearance.mjs` from the worktree root. The audit counts ordinary traces on the saved boards that the previous R21 zoning rule would have hidden, checks their wall rectangles against live plots and guards the two idle Hubei cells. The totals below also matched the earlier paired zoning study.

| Save | Additional traces on Hubei board | Of which Hubei candidate fabric | Additional traces on Yumin board |
| --- | ---: | ---: | ---: |
| Jan 1979 | 0 | 0 | 0 |
| Jan 1984 | 11 | 0 | 0 |
| Oct 1987 | 205 | 27 | 13 |
| Jan 1988 | 205 | 27 | 13 |
| Jan 1992 | 169 | 27 | 13 |

The boards overlap. The 13 on the Yumin board are also present on the Hubei board at [392,381]. Board totals include neighbours outside the visible frame. Every additional cell was unprotected commercial land with zero recorded floor, no completed park and no lot intersections. This checks the saved layouts only. It does not establish clearance from future roads, props, roof overhangs or all possible player layouts.

Of the [236 missing Hubei traces](settlements.md#hubei), 209 still give way on six serviced cells. The other 27 remain on two idle cells from October 1987 through January 1992. At [394,373] the 22 can coexist with four named plots. At [394,372] the five can coexist with 13 generic plots. No additional rental shells are required. These counts describe renderer objects and cannot measure displaced households or date actual demolition.

## Visual controls

The original C3E retention study left lane clipping unchanged. Use these C3F controls for the complete treatment. Only `clearance-idle` is the unmodified October 1987 checkpoint. The other three add illustrative per-cell service records to separate copies of that session. They do not simulate a player's order or change a save.

```sh
python scripts/campaign-3d/run.py village-stages --hardware --presentation both --fresh-state --visual-only --only clearance-idle clearance-planned clearance-north clearance-south
python scripts/campaign-3d/run.py village-returns --tour --hardware --surfaces --daylight rain --strict --only clearance-planned clearance-north hubei-1992-close yumin-1984 dongmen-arcades-1992
```

The ground under Hubei and its lanes can both classify as earth. The [clearance tests](../../apps/slice-ui/test/campaign-village-clearance.test.ts) isolate the lane strokes to detect premature clipping. The [order tests](../../apps/slice-ui/test/campaign-village-orders.test.ts) exercise untouched, active and paused reservations and exact road boundaries.

Hardware validation on Windows Chrome with AMD Radeon ANGLE D3D11 covered all four stages in City and Plan. All five Rain stops above passed strict budgets, obstruction and placement checks, picking and repeated eight-cell sweeps. Each return matched its original pixels and resource counts stabilized. At the planned pair the inspector counted 59 traced houses and 237 plots in view. Starting only the north cell removed its five traces and 13 plots, leaving 54 and 224. These are view totals, not municipal statistics.
