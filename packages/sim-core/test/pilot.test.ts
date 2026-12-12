/** R15 player acceptance: only the same proposals, commands and inspector available to the UI. */
import { describe, expect, it } from 'vitest';
import {
  advancePilot, commitPilot, controlPilot, createPilot, inspectPilot, pilotStationAnchor, previewPilot,
  type PilotCommand, type PilotEdge, type PilotProposal, type PilotSession, type PilotStationProposal,
} from '../src/index.js';
import { slice } from './fixtures.js';

const gateway = [39000, 37500] as const;
const street = { kind: 'road', points: [gateway, [39000, 37100]] } as const;
const station = (edgeId: number): PilotStationProposal =>
  ({ kind: 'power_station', edgeId, rotation: 3, anchor: [39026, 37200] });
const spur = (y: number) =>
  ({ kind: 'road', points: [[39000, y], [39040, y]], junctions: [0] } as const);

function place(s: PilotSession, proposal: PilotProposal) {
  const draft = previewPilot(s, proposal);
  if (!draft.ok) throw new Error(`preview: ${draft.code}`);
  const result = commitPilot(s, proposal, draft.revision);
  if (!result.ok) throw new Error(`commit: ${result.code}`);
  expect(result.orderId).toBeDefined();
  return { s: result.session, id: result.orderId!, draft };
}

function command(s: PilotSession, action: PilotCommand) {
  const result = controlPilot(s, action);
  if (!result.ok) throw new Error(`${action.kind}: ${result.code}`);
  return result.session;
}

function queued() {
  const road = place(createPilot(slice), street);
  const plant = place(road.s, station(inspectPilot(road.s).edges[0]!.id));
  return { s: plant.s, roadId: road.id, plantId: plant.id };
}

function totals(edges: readonly PilotEdge[]) {
  const sum = (key: 'unitsDone' | 'unitsTotal' | 'spent' | 'budget') =>
    edges.reduce((n, edge) => n + edge[key], 0);
  return { unitsDone: sum('unitsDone'), unitsTotal: sum('unitsTotal'), spent: sum('spent'), budget: sum('budget') };
}

const supplying = { nameplateKw: 6000, connectedKw: 6000, deliveredKw: 1200 };

describe('R15 road to power', () => {
  it('snaps a freehand alternative, prices the whole line once and supplies from its second leg', () => {
    const s = createPilot(slice);
    const bend = [38980, 37400] as const, end = [38980, 37100] as const;
    const road = place(s, { kind: 'road', points: [[39008, 37500], bend, end] });
    // sqrt(100² + 20²) + 300 rounds up to 402 m.
    expect(road.draft).toMatchObject({
      points: [gateway, bend, end], length: 402, width: 12, cost: 120600, units: 49, crewPerMonth: 40, months: 2,
    });
    const edges = inspectPilot(road.s).edges;
    expect(edges).toHaveLength(2);
    expect(totals(edges)).toEqual({ unitsTotal: 49, unitsDone: 0, budget: 120600, spent: 0 });
    const leg = edges.find(e => e.b[1] === end[1])!;
    const anchor = pilotStationAnchor(leg, [39009, 37200], 3);
    expect(anchor).toEqual([39006, 37200]);
    expect(pilotStationAnchor(leg, anchor!, 0)).toBeNull();
    const plant = place(road.s, { ...station(leg.id), anchor: anchor! });
    expect(plant.draft).toMatchObject({
      dependency: road.id, along: 200, connector: [[38986, 37200], [38980, 37200]],
      cost: 1500000, units: 720, crewPerMonth: 30, months: 24,
    });
    const first = advancePilot(plant.s);
    expect(totals(inspectPilot(first).edges).unitsDone).toBe(40);
    expect(inspectPilot(advancePilot(first, 24)).power).toEqual(supplying);
  });

  it('distinguishes a disconnected corner, a folded-back road, a crossing and an explicit junction', () => {
    const start = createPilot(slice);
    const isolated = { kind: 'road', points: [[39020, 37480], [39020, 37200]] } as const;
    const draft = previewPilot(start, isolated);
    expect(draft).toMatchObject({ ok: false, code: 'no_access' });
    expect(commitPilot(start, isolated, draft.revision)).toMatchObject({ ok: false, code: 'no_access' });
    expect(previewPilot(start, { kind: 'road', points: [...street.points, [39000, 37200]] }))
      .toMatchObject({ ok: false, code: 'self_intersection' });
    const { s } = place(start, street);
    const left = [38965, 37300] as const, right = [39035, 37300] as const;
    const across = { kind: 'road', points: [left, [39000, 37300], right] } as const;
    expect(previewPilot(s, { kind: 'road', points: [left, right] })).toMatchObject({ ok: false, code: 'crossing' });
    expect(previewPilot(s, across).ok).toBe(false);
    expect(previewPilot(s, { ...across, points: [left, [39001, 37300], right], junctions: [1] }))
      .toMatchObject({ ok: false, code: 'invalid_junction' });
    const added = place(s, { ...across, junctions: [1] });
    const v = inspectPilot(added.s);
    const join = v.nodes.find(n => n.point[1] === 37300 && n.point[0] === 39000)!;
    expect(v.edges.filter(e => e.from === join.id || e.to === join.id)).toHaveLength(4);
    expect(v.edges.every(e => !e.connected)).toBe(true);
  });

  it('requires exact entrance contact; the rotated reservation allows tangency but not penetration', () => {
    const road = place(createPilot(slice), street);
    const proposal = station(inspectPilot(road.s).edges[0]!.id);
    expect(previewPilot(road.s, { ...proposal, anchor: [39027, 37200] }))
      .toMatchObject({ ok: false, code: 'entrance_miss' });
    const plant = place(road.s, proposal);
    expect(plant.draft).toMatchObject({ entrance: [39006, 37200], along: 300, dependency: road.id });
    const { outline } = inspectPilot(plant.s).stations[0]!;
    expect(outline[0]).toEqual(outline.at(-1));
    expect(outline).toContainEqual([39011, 37230]);
    expect(outline).toContainEqual([39006, 37225]);
    expect(previewPilot(plant.s, spur(37235))).toMatchObject({ ok: false, code: 'overlap' });
    expect(previewPilot(plant.s, spur(37236)).ok).toBe(true);
  });

  it('refuses stale and duplicate commits atomically, including subsequent ID allocation', () => {
    const run = (reject: boolean) => {
      const road = place(createPilot(slice), street);
      const proposal = station(inspectPilot(road.s).edges[0]!.id);
      const old = previewPilot(road.s, proposal);
      let s = command(road.s, { kind: 'pause', orderId: road.id });
      if (reject) {
        const before = structuredClone(inspectPilot(s));
        const stale = commitPilot(s, proposal, old.revision);
        expect(stale).toMatchObject({ ok: false, code: 'stale' });
        s = stale.session;
        expect(inspectPilot(s)).toEqual(before);
      }
      s = place(s, proposal).s;
      if (reject) {
        const before = structuredClone(inspectPilot(s));
        for (const duplicate of [proposal, street]) {
          const refused = commitPilot(s, duplicate, before.revision);
          expect(refused.ok).toBe(false);
          s = refused.session;
          expect(inspectPilot(s)).toEqual(before);
        }
      }
      return inspectPilot(place(s, spur(37300)).s);
    };
    expect(run(true)).toEqual(run(false));
  });

  it('waits on the paused dependency, stalls in an outage and replays the same monthly deliveries', () => {
    function play() {
      const { s, roadId, plantId } = queued();
      let current = advancePilot(command(s, { kind: 'pause', orderId: roadId }), 3);
      const waiting = inspectPilot(current);
      expect(waiting.general).toBe(3000000);
      expect(waiting.queue.find(o => o.id === plantId))
        .toMatchObject({ dependency: roadId, waiting: 'access', unitsDone: 0, spent: 0 });
      current = advancePilot(command(current, { kind: 'resume', orderId: roadId }), 2);
      const started = inspectPilot(current);
      expect(started.queue.find(o => o.id === plantId)).toMatchObject({ unitsDone: 30, spent: 62500 });
      current = advancePilot(command(current, { kind: 'gateway', online: false }), 2);
      const stalled = inspectPilot(current);
      expect(stalled.queue.find(o => o.id === plantId)).toMatchObject({ waiting: 'access', unitsDone: 30, spent: 62500 });
      expect(stalled.general).toBe(started.general);
      current = advancePilot(command(current, { kind: 'gateway', online: true }), 22);
      expect(inspectPilot(current).power).toEqual({ nameplateKw: 0, connectedKw: 0, deliveredKw: 0 });
      current = advancePilot(current);
      const done = inspectPilot(current);
      expect(done.power).toEqual(supplying);
      current = command(current, { kind: 'gateway', online: false });
      expect(inspectPilot(current).power).toEqual({ ...supplying, connectedKw: 0, deliveredKw: 0 });
      const recovered = inspectPilot(command(current, { kind: 'gateway', online: true }));
      expect(recovered).toMatchObject({ month: done.month, general: done.general, power: supplying });
      return [waiting, started, stalled, done, recovered];
    }
    expect(play()).toEqual(play());
  });

  it.each([1, 25])('splits after %i month(s) without rebilling, dropping work or doubling delivery', months => {
    const { s, roadId } = queued();
    const current = advancePilot(s, months);
    const before = inspectPilot(current);
    const parent = before.edges[0]!;
    const built = months === 25;
    expect(parent).toMatchObject({ unitsTotal: 48, unitsDone: built ? 48 : 40, budget: 120000, spent: built ? 120000 : 100000 });
    const branch = place(current, spur(37327));
    const after = inspectPilot(branch.s);
    const children = after.edges.filter(e => e.orderId === roadId).sort((a, b) => a.span[0] - b.span[0]);
    expect(children.map(e => e.span)).toEqual([[0, 173], [173, 400]]);
    for (const e of children) {
      expect(e.id).not.toBe(parent.id);
      expect(e).toMatchObject({ parentId: parent.id, rootId: parent.id, built, connected: built });
    }
    expect(totals(children)).toEqual(totals([parent]));
    expect(after.general).toBe(before.general);
    expect(after.stations[0]).toMatchObject({ edgeId: children[1]!.id, along: 127, dependency: roadId });
    expect(after.power).toEqual(before.power);
    const done = inspectPilot(advancePilot(branch.s, built ? 1 : 24));
    expect(done.power).toEqual(supplying);
    expect(done.general).toBe(3000000 - 120000 - 1500000 - 12000);
    expect(totals(done.edges)).toEqual({ unitsTotal: 53, unitsDone: 53, budget: 132000, spent: 132000 });
  });

  it('cancels dependents first, retaining the built leg and sunk work but freeing the unfinished leg', () => {
    const middle = [39000, 37300] as const;
    const road = place(createPilot(slice), { kind: 'road', points: [gateway, middle, street.points[1]] });
    const last = inspectPilot(road.s).edges.find(e => e.b[1] === 37100)!;
    const plant = place(road.s, station(last.id));
    let s = advancePilot(plant.s);
    const blocked = controlPilot(s, { kind: 'cancel', orderId: road.id });
    expect(blocked).toMatchObject({ ok: false, code: 'has_dependents' });
    s = command(blocked.session, { kind: 'cancel', orderId: plant.id });
    s = command(s, { kind: 'cancel', orderId: road.id });
    const v = inspectPilot(s);
    expect(v.stations).toHaveLength(0);
    expect(v.edges).toMatchObject([{ a: gateway, b: middle, built: true, connected: true, unitsDone: 24, spent: 60000 }]);
    expect(v.general).toBe(2900000);
    const retry = place(s, { kind: 'road', points: [middle, street.points[1]] });
    expect(retry.id).toBeGreaterThan(plant.id);
    expect(inspectPilot(advancePilot(retry.s)).general).toBe(2840000);
  });

  it('returns reserved forex only before station work starts', () => {
    // The default station has no import charge; exercise the same template with a nonzero reservation.
    const works = slice.params.works!;
    const power_station = { ...works.structures.power_station, forex_usd: 10000 };
    const params = { ...slice.params, works: { ...works, structures: { ...works.structures, power_station } } };
    const start = createPilot({ ...slice, params, init: { ...slice.init, params } });
    const opening = inspectPilot(start).forexUsd;
    const road = place(start, street);
    const proposal = station(inspectPilot(road.s).edges[0]!.id);
    const first = place(road.s, proposal);
    expect(inspectPilot(first.s).forexUsd).toBe(opening - 10000);
    const released = command(first.s, { kind: 'cancel', orderId: first.id });
    expect(inspectPilot(released).forexUsd).toBe(opening);
    const retry = place(released, proposal);
    const cancelled = command(advancePilot(retry.s, 2), { kind: 'cancel', orderId: retry.id });
    expect(inspectPilot(cancelled)).toMatchObject({ forexUsd: opening - 10000, general: 3000000 - 120000 - 62500, stations: [] });
  });
});
