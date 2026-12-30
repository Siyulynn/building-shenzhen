# When should a village house disappear?

**Review only.** Keep standing village houses through a change of zoning. Remove the affected houses when physical work first reaches their cell. Waiting for the replacement to open would leave houses standing in a construction site. The approved [R21 rule](../../docs/design/systems/city-building.md#r21--the-opening-view) still applies in the game.

## What happens today

- [Ordinary traces](../../apps/slice-ui/src/old-town.ts) lose the entire cell to zoning, serviced land, roads, live road orders, structures or any cell work. Market traces have additional clearance rules.
- [Named and generic plots](../../apps/slice-ui/src/live-city.ts) can remain on unserviced growth zones. The free land pass removes planned servicing, roads and non-hosted structures, serviced land, parks, protected non-growth reservations and other occupied cells. Traced outlines continue to block generic centres even when the trace is empty. A live road order can reserve its entire unfinished path through [scene.ts](../../apps/slice-ui/src/scene.ts).
- Autonomous refits, annexes and rebuilds change the standing model. None proves that a municipal clearance took place. A hosted shop needs its host. It has no separate demolition footprint.

## Paired test

Run `node scripts/campaign-3d/settlement-clearance.mjs` from the worktree root. The script builds each board twice, lifting only the zoning veto for ordinary traces in the second pass. It preserves market rules, all cell works including planned ones, serviced land, roads, structures and subsequent landmark filters. It checks plot IDs and tests each additional wall rectangle against the live lot rectangles.

| Save | Additional traces on Hubei board | Of which Hubei candidate fabric | Additional traces on Yumin board |
| --- | ---: | ---: | ---: |
| Jan 1979 | 0 | 0 | 0 |
| Jan 1984 | 11 | 0 | 0 |
| Oct 1987 | 205 | 27 | 13 |
| Jan 1988 | 205 | 27 | 13 |
| Jan 1992 | 169 | 27 | 13 |

The boards overlap. The 13 on the Yumin board are also present on the Hubei board at [392,381]. Board totals include neighbours outside the visible frame. Every additional cell was unprotected commercial land with zero recorded floor, no completed park and no lot intersections. This checks the saved layouts only. It does not establish clearance from future roads, props, roof overhangs or all possible player layouts.

Of the [236 missing Hubei traces](settlements.md#hubei), 209 still give way on six serviced cells. The other 27 remain on two idle cells from October 1987 through January 1992. At [394,373] the 22 can coexist with four named plots. At [394,372] the five can coexist with 13 generic plots. No additional rental shells are required. These counts describe renderer objects and cannot measure displaced households or date actual demolition.

A separate Day capture of the same test puts the visible difference at the upper right of the October 1987 Hubei view. At 1280 x 720 it changed 13,639 ordinary and 44,434 close pixels by more than three channel levels. The January 1984 close control matched exactly. Centre picks agreed across six comparisons. The housing test leaves the old ground clipping in place, so it is not a complete demonstration of retained lanes.

## Recommended rule for a separate implementation

1. Keep houses, lanes and yard surfaces together through zoning, rezoning and zero-work plans. Show the planning hatch. Preserve existing protected uses, landmark footprints and actual occupied ground. Only change ordinary village fabric initially. Leave Dongmen market clearance separate.
2. For new servicing use [per-cell workDone](../../packages/sim-core/src/works.ts) above zero, serviced land or physical replacement floor. Do not use total order progress. A paused job with sunk work stays cleared. [Cancellation](../../packages/sim-core/src/orders.ts) drops untouched records and keeps partially worked cells. Never revive houses on formed ground after rezoning. An upgrade on already serviced land changes nothing.
3. Keep current physical road and stand-alone structure exclusions until their drawn works and clearance can switch together. Then use the affected segment or footprint when work visibly starts. A whole queued route is too broad. Where a completed footprint is narrower than a cell, only preserve neighbours if clearance can be established. Retain the conservative exclusion otherwise.
4. Introduce a village-specific occupancy check shared by both house paths and their ground. Changing `developedCells` globally also changes held roads, market frontage, landmark selection and the atlas. Test dry and wet alley masks, entrances, distant masses, camera returns, protected parks, hosted signs and picking. Verify a two-cell order that starts in one cell, pauses, cancels and reloads. Repeat with a road crossing, a structure and the two Hubei controls.

This would be a visual timing change. Permanent demolition after every possible cancelled job would need persistent evidence of clearance. Do not infer that history from a zone or add a save field for this pilot.
