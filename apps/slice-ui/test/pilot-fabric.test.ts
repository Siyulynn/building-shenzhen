import { expect, it } from 'vitest';
import { SHENZHEN, type Pair } from '@sz/spatial';
import {
  advancePilot, commitPilot, controlPilot, createPilot, exportPilotReplay, inspectPilot, loadPilot, PILOT,
  replayPilot, savePilot,
  type PilotProposal, type PilotSession, type PilotView,
} from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { derivePilotFabric } from '../src/pilot/fabric.js';

const slice = loadSlice();
type Plot = ReturnType<typeof derivePilotFabric>[number];
const plots = (s: PilotSession) => derivePilotFabric(inspectPilot(s));

function place(s: PilotSession, proposal: PilotProposal) {
  const result = commitPilot(s, proposal, s.revision);
  if (!result.ok) throw new Error(result.code);
  return result.session;
}

function street() {
  return advancePilot(place(createPilot(slice), { kind: 'road', points: [PILOT.gateway, PILOT.roadEnd] }), 2);
}

function reserve(s: PilotSession) {
  return place(s, {
    kind: 'power_station', edgeId: inspectPilot(s).edges[0]!.id,
    anchor: PILOT.stationAnchor, rotation: PILOT.stationRotation,
  });
}

// Independent separating-axis check: project both complete convex envelopes onto every edge normal.
function overlaps(a: readonly Pair[], b: readonly Pair[]) {
  const separates = (polygon: readonly Pair[]) => polygon.some(([x, y], i) => {
    const [u, v] = polygon[(i + 1) % polygon.length]!;
    const project = ([p, q]: Pair) => p * (v - y) - q * (u - x);
    const left = a.map(project), right = b.map(project);
    return Math.max(...left) <= Math.min(...right) || Math.max(...right) <= Math.min(...left);
  });
  return !separates(a) && !separates(b);
}

function box([x, y]: Pair, width: number, depth: number, yaw = 0): Pair[] {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const corners: Pair[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  return corners.map(([i, j]) =>
    [x + (i * width * c - j * depth * s) / 2, y + (i * width * s + j * depth * c) / 2]);
}

function check(view: PilotView) {
  const fabric = derivePilotFabric(view);
  expect(new Set(fabric.map(p => p.id)).size).toBe(fabric.length);
  const obstacles = view.stations.map(s => s.outline.slice(0, -1));
  for (const { connector: [[x, y], [u, v]] } of view.stations) {
    obstacles.push(box([(x + u) / 2, (y + v) / 2], Math.hypot(u - x, v - y), 6, Math.atan2(v - y, u - x)));
  }
  for (const { a: [x, y], b: [u, v] } of view.edges) {
    obstacles.push(box([(x + u) / 2, (y + v) / 2], Math.hypot(u - x, v - y), PILOT.roadWidth, Math.atan2(v - y, u - x)));
  }
  for (const marker of [PILOT.gateway, PILOT.load, PILOT.roadEnd]) obstacles.push(box(marker, 2, 2));
  for (const { id, centre, width, depth, yaw } of fabric) {
    const footprint = box(centre, width, depth, yaw);
    expect(obstacles.some(other => overlaps(footprint, other)), id).toBe(false);
    // Round road ends: measure each node's distance to the rectangle in plot-local axes.
    for (const { point } of view.nodes) {
      const x = point[0] - centre[0], y = point[1] - centre[1], c = Math.cos(yaw), s = Math.sin(yaw);
      const dx = Math.max(0, Math.abs(x * c + y * s) - width / 2);
      const dy = Math.max(0, Math.abs(y * c - x * s) - depth / 2);
      expect(Math.hypot(dx, dy), id).toBeGreaterThanOrEqual(PILOT.roadWidth / 2);
    }
    obstacles.push(footprint);
    const cells = (axis: 0 | 1) => footprint.map(p => Math.round(p[axis] / SHENZHEN.cell_m));
    const xs = cells(0), ys = cells(1);
    for (let x = Math.min(...xs); x <= Math.max(...xs); x++) {
      for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
        if (!view.scenario.allowedCells.includes(y * SHENZHEN.width + x)) {
          const m = SHENZHEN.cell_m;
          expect(overlaps(footprint, box([x * m, y * m], m, m)), id).toBe(false);
        }
      }
    }
  }
  return fabric;
}

it('keeps entire plots disjoint and masks the station site as soon as it is reserved', () => {
  const opening = check(inspectPilot(createPilot(slice)));
  expect(opening.length).toBeGreaterThan(0);
  const road = street();
  const before = check(inspectPilot(road));
  const queued = check(inspectPilot(reserve(road)));
  expect(before.length).toBeGreaterThan(queued.length);
  expect(queued.some(p => !opening.some(o => o.id === p.id))).toBe(true);
});

it('clears a diagonal reservation before work and restores its surroundings on cancellation', () => {
  const start = createPilot(slice);
  const road = place(start, { kind: 'road', points: [PILOT.gateway, [39042, 37100]] });
  const pending = inspectPilot(road);
  const remaining = check(pending);
  expect(plots(start)).toEqual(expect.arrayContaining(remaining));
  check(inspectPilot(advancePilot(road, 5)));
  const cancelled = controlPilot(road, { kind: 'cancel', orderId: pending.edges[0]!.orderId });
  expect(cancelled.ok).toBe(true);
  expect(plots(cancelled.session)).toEqual(plots(start));
});

it('grows in place with accomplished work, including across pauses and loss of supply', () => {
  const start = reserve(street());
  const mid = advancePilot(start, 12);
  const orderId = inspectPilot(mid).stations[0]!.orderId;
  const paused = controlPilot(mid, { kind: 'pause', orderId });
  expect(paused.ok).toBe(true);
  expect(plots(advancePilot(paused.session, 6))).toEqual(plots(mid));
  const done = advancePilot(mid, 12);
  for (const s of [mid, done]) {
    const offline = controlPilot(s, { kind: 'gateway', online: false });
    expect(offline.ok).toBe(true);
    expect(plots(advancePilot(offline.session, 6))).toEqual(plots(s));
  }
  const envelope = ({ id, centre, yaw, width, depth }: Plot) => ({ id, centre, yaw, width, depth });
  const final = check(inspectPilot(done));
  expect(final.map(envelope)).toEqual(plots(start).map(envelope));
  const stages = ['yard', 'frame', 'settled', 'extended'];
  const snapshots = [plots(start), plots(mid), final];
  for (const [before, after] of [[snapshots[0]!, snapshots[1]!], [snapshots[1]!, final]] as const) {
    expect(after).not.toEqual(before);
    expect(after.every((p, i) => stages.indexOf(p.stage) >= stages.indexOf(before[i]!.stage))).toBe(true);
  }
});

it('rebuilds the same frontage from saves and input-only replays through a stall, split and supply', () => {
  function gateway(s: PilotSession, online: boolean) {
    const result = controlPilot(s, { kind: 'gateway', online });
    if (!result.ok) throw new Error(result.code);
    return result.session;
  }
  const opening = new Set(plots(createPilot(slice)).map(p => p.id));
  function compare(live: PilotSession, saved: PilotSession, replay: PilotSession) {
    const fabric = check(inspectPilot(live));
    expect(plots(saved)).toEqual(fabric);
    expect(plots(replay)).toEqual(fabric);
    const frontage = fabric.filter(p => !opening.has(p.id));
    expect(frontage.length).toBeGreaterThan(0);
    return frontage;
  }

  const mid = advancePilot(reserve(street()), 12);
  const stalled = advancePilot(gateway(mid, false), 2);
  const view = inspectPilot(stalled);
  const order = view.queue.find(o => o.id === view.stations[0]!.orderId)!;
  expect(order.waiting).toBe('access');
  expect(order.unitsDone).toBeGreaterThan(0);
  expect(order.unitsDone).toBeLessThan(order.unitsTotal);
  const reload = (s: PilotSession) => loadPilot(slice, savePilot(s));
  const replay = (s: PilotSession) => replayPilot(slice, exportPilotReplay(s));
  const saved = reload(stalled), replayed = replay(stalled);
  const before = compare(stalled, saved, replayed);

  const split = (s: PilotSession) => place(gateway(s, true), {
    kind: 'road', points: [[39000, 37327], [39040, 37327]], junctions: [0],
  });
  const live = split(stalled), restored = reload(split(saved)), rebuilt = replay(split(replayed));
  expect(inspectPilot(live).stations[0]!.edgeId).not.toBe(view.stations[0]!.edgeId);
  const after = compare(live, restored, rebuilt);
  expect(before).toEqual(expect.arrayContaining(after));

  function supply(s: PilotSession) {
    const done = advancePilot(s, 12);
    expect(inspectPilot(done).power.deliveredKw).toBeGreaterThan(0);
    return done;
  }
  const final = compare(supply(live), reload(supply(restored)), replay(supply(rebuilt)));
  expect(final.some(p => after.some(q => q.id === p.id && q.stage !== p.stage))).toBe(true);
});

it('preserves distant frontage through a split and unrelated build regardless of input order', () => {
  const done = advancePilot(reserve(street()), 24);
  const split = place(done, { kind: 'road', points: [[39000, 37327], [39040, 37327]], junctions: [0] });
  const existing = new Set(plots(createPilot(slice)).map(p => p.id));
  const distant = plots(done).filter(p => !existing.has(p.id) && p.centre[1] < 37270);
  expect(distant.length).toBeGreaterThan(0);
  for (const s of [split, advancePilot(split)]) {
    const view = inspectPilot(s);
    const fabric = check(view);
    expect(fabric).toEqual(expect.arrayContaining(distant));
    expect(derivePilotFabric({
      ...view, edges: [...view.edges].reverse(), nodes: [...view.nodes].reverse(), queue: [...view.queue].reverse(),
      scenario: { ...view.scenario, allowedCells: [...view.scenario.allowedCells].reverse() },
    })).toEqual(fabric);
  }
});
