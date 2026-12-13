# Running the road and power pilot

Run `npm test -- packages/sim-core/test/pilot.test.ts` from the repository root. The fixture loads
the same compiled `Slice` as the game. To drive it from a controller, keep one session and pass
world metres from `@sz/spatial` into the API below. See the [contract](systems/city-building.md#controlled-session-and-ui-contract)
and [TypeScript records](../../packages/sim-core/src/pilot/contract.ts).

```ts
import {
  PILOT, advancePilot, commitPilot, createPilot, inspectPilot, pilotStationAnchor, previewPilot,
  type PilotProposal, type Slice,
} from '@sz/sim-core';

export function buildExample(slice: Slice) {
  let session = createPilot(slice);
  function confirm(proposal: PilotProposal) {
    const preview = previewPilot(session, proposal);
    if (!preview.ok) throw new Error(preview.code);
    // A UI displays the preview and keeps this revision until the player confirms.
    const result = commitPilot(session, proposal, preview.revision);
    if (!result.ok) throw new Error(result.code);
    session = result.session;
  }
  confirm({ kind: 'road', points: [PILOT.gateway, PILOT.roadEnd] });
  const edge = inspectPilot(session).edges[0]!;
  const rotation = PILOT.stationRotation;
  const anchor = pilotStationAnchor(edge, PILOT.stationAnchor, rotation);
  if (!anchor) throw new Error('Rotate the entrance to face a straight road side');
  confirm({ kind: 'power_station', edgeId: edge.id, anchor, rotation });
  return inspectPilot(advancePilot(session, 26));
}
```

The default street costs ¥120,000 and 48 crew-months, spread over two months at up to 40
per month. The station costs ¥1,500,000 and 720 crew-months over 24 months. Neither template
uses forex by default. These are design rates from `params/slice.yaml`. Expect 6,000 kW connected
and 1,200 kW delivered. An offline gateway cuts both to zero while retaining the nameplate.

Use `controlPilot(session, {kind: 'pause', orderId})` and the corresponding `resume` or `cancel`
command for live orders. Follow the station's `dependency` to locate its road. A failed action
returns the previous session. On `stale`, preview again against the newest session; on a crossing,
add a vertex exactly on the intended segment and include its index in `junctions`. For a station
use the helper to position the anchor, then show the validator's outline, entrance and connector:
the helper alone does not test surrounding land or reservations.

This session advances construction months only. Keep it in memory; it has no v9 save or replay
representation. The regular scenario is still started with `createInitialState`.
