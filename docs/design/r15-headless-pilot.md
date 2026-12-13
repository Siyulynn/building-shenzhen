# Running the road and power pilot

## Playtest the exercise

From the repository root, run `npm ci` on a fresh checkout, then `npm run slice:ui`
and open <http://localhost:5174/>. From the main menu choose
**3D exercise · Road to power (no saves)** / **3D 建设练习 · 修路与供电（不存档）**.
This is a separate construction exercise. It runs in memory; returning to the menu, restarting
or refreshing discards it. It never changes your campaign or save slots.

1. **Draw the road.** Switch to **2D plan / 2D 规划** and choose **1 · Road / 1 · 修路**. Click the
   解放路 Jiefang Rd gateway, then the **Road target / 道路目标点** 400 m north. Use **Undo / 撤销**
   to remove a point or `Esc` to clear the draft. Check the ¥120,000 quote and press `Enter`
   or **Confirm / 确认下单**. In either view you can also double-click the endpoint to place
   and confirm it, or double-click the last fixed point. Only clicked points count.
2. **Place the station.** Switch to **3D build / 3D 建设**. Both views share drafts and orders.
   Choose **2 · Special buildings → Power station / 2 · 特殊建筑 → 发电站**. Hover just east
   of the road, about 100 m south of its north end. Press `R` three times from 0° to face west.
   Look for **Entrance attached / 入口已接通**, click to pin, then confirm. The station can
   queue before the road opens. If you lose sight of the site, use **Fit site / 全览**.
3. **Test a delay.** In **Works queue / 工程队列**, follow **Access via road / 经由道路** to
   the road, choose **Pause / 暂停**, then **+1 month / +1 个月**. The station waits for access.
   **Resume / 继续** the road. Advance two months for the road, then use **+6 months / +6 个月**
   four times for the station. Waiting months are extra.
4. **Check the load.** kW measures power. The completed station has 6,000 kW of installed
   capacity, all connected, but the load draws only 1,200 kW. In **Power delivered / 实际供电**,
   try **Disconnect / 断开** then **Reconnect / 接通**. Connected and delivered power drop to
   zero and recover; installed capacity stays the same.

## Headless quickstart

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
