/** R16: the checkpoint and the input-only replay must both continue like live play. */
import { describe, expect, it } from 'vitest';
import {
  advancePilot, commitPilot, controlPilot, createPilot, exportPilotReplay, inspectPilot, loadPilot,
  previewPilot, replayPilot, savePilot, unspentCommitments,
  type PilotCommand, type PilotEdge, type PilotProposal, type PilotSession,
} from '../src/index.js';
import { slice } from './fixtures.js';

const gateway = [39000, 37500] as const, end = [39000, 37100] as const;
const street = { kind: 'road', points: [gateway, end] } as const;
const station = (edgeId: number) =>
  ({ kind: 'power_station', edgeId, rotation: 3, anchor: [39026, 37200] } as const);
const spur = (y: number) =>
  ({ kind: 'road', points: [[39000, y], [39040, y]], junctions: [0] } as const);
const supplying = { nameplateKw: 6000, connectedKw: 6000, deliveredKw: 1200 };

// Keep only the current three heads. Compare the compact save, not the immutable campaign rasters.
function exercise(content = slice) {
  let live = createPilot(content);
  let restored: PilotSession[] = [];
  function compare() {
    const save = savePilot(live), replay = exportPilotReplay(live), view = inspectPilot(live);
    for (const branch of restored) {
      expect(savePilot(branch)).toBe(save);
      expect(exportPilotReplay(branch)).toBe(replay);
      expect(inspectPilot(branch)).toEqual(view);
      expect(branch.state.fiscal).toEqual(live.state.fiscal);
      expect(branch.state.nextOrderId).toBe(live.state.nextOrderId);
      expect(branch.graph).toEqual(live.graph);
    }
    return view;
  }
  function apply(step: (s: PilotSession) => PilotSession) {
    live = step(live);
    restored = restored.map(step);
    if (restored.length) compare();
  }
  return {
    get live() { return live; },
    get view() { return inspectPilot(live); },
    checkpoint() {
      restored = [
        loadPilot(content, savePilot(restored[0] ?? live)),
        replayPilot(content, exportPilotReplay(restored[1] ?? live)),
      ];
      return compare();
    },
    place(proposal: PilotProposal) {
      const id = live.state.nextOrderId;
      apply(s => {
        const result = commitPilot(s, proposal, previewPilot(s, proposal).revision);
        if (!result.ok) throw new Error(result.code);
        expect(result.orderId).toBe(id);
        return result.session;
      });
      return id;
    },
    control(command: PilotCommand) {
      apply(s => {
        const result = controlPilot(s, command);
        if (!result.ok) throw new Error(result.code);
        return result.session;
      });
    },
    tick(months = 1) {
      for (let i = 0; i < months; i++) apply(s => advancePilot(s));
    },
    apply,
  };
}

function queued() {
  const run = exercise();
  const road = run.place(street);
  const plant = run.place(station(run.view.edges[0]!.id));
  return { run, road, plant };
}

function totals(edges: PilotEdge[]) {
  const sum = (key: 'unitsTotal' | 'unitsDone' | 'budget' | 'spent') =>
    edges.reduce((n, e) => n + e[key], 0);
  return [sum('unitsTotal'), sum('unitsDone'), sum('budget'), sum('spent')];
}

describe('R16 pilot persistence', () => {
  it('records detached requests, including unsnapped points, junction indices and grouped months', () => {
    const run = exercise();
    const start: [number, number] = [39008, 37500], anchor: [number, number] = [39026, 37200];
    const road = run.place({ kind: 'road', points: [start, end] });
    const edgeId = run.view.edges[0]!.id;
    run.place({ ...station(edgeId), anchor });
    const junctions = [0];
    run.place({ ...spur(37327), junctions });
    const pause = { kind: 'pause' as const, orderId: road };
    run.control(pause);
    run.apply(s => advancePilot(s, 3));
    const save = savePilot(run.live), replay = exportPilotReplay(run.live);
    start[0] = anchor[0] = 0;
    junctions[0] = pause.orderId = -1;
    run.apply(s => advancePilot(s, 0));
    expect(savePilot(run.live)).toBe(save);
    expect(exportPilotReplay(run.live)).toBe(replay);
    const inputs = [
      { kind: 'commit', proposal: { kind: 'road', points: [[39008, 37500], end] } },
      { kind: 'commit', proposal: station(edgeId) },
      { kind: 'commit', proposal: spur(37327) },
      { kind: 'control', command: { kind: 'pause', orderId: road } },
      { kind: 'advance', months: 3 },
    ];
    expect(JSON.parse(save).inputs).toEqual(inputs);
    const header = {
      format: 'sz-pilot-replay', version: 1, content: slice.content, rulesHash: expect.stringMatching(/^[\da-f]{64}$/),
      revision: 7, month: 3,
    };
    expect(JSON.parse(replay)).toEqual({ header, inputs });
    run.checkpoint();
  });

  it('resumes pending, paused, newly accessible and stalled work through delivery and outages', () => {
    const { run, road, plant } = queued();
    const order = (id: number) => run.view.queue.find(o => o.id === id);
    expect(run.checkpoint().queue.map(o => o.stage)).toEqual(['queued', 'queued']);
    run.control({ kind: 'pause', orderId: road });
    run.tick(3);
    expect(run.checkpoint().general).toBe(3000000);
    expect(order(road)).toMatchObject({ paused: true, waiting: 'paused' });
    expect(order(plant)).toMatchObject({ dependency: road, waiting: 'access', spent: 0 });
    run.control({ kind: 'resume', orderId: road });
    run.tick(2);
    expect(run.checkpoint().edges[0]!.connected).toBe(true);
    expect(order(road)).toMatchObject({ stage: 'done', spent: 120000 });
    expect(order(plant)).toMatchObject({ waiting: 'access', unitsDone: 0, spent: 0 });
    run.tick();
    run.control({ kind: 'gateway', online: false });
    run.tick(2);
    expect(run.checkpoint()).toMatchObject({ month: 8, general: 2817500, gatewayOnline: false });
    expect(order(plant)).toMatchObject({ waiting: 'access', unitsDone: 30, spent: 62500 });
    run.control({ kind: 'gateway', online: true });
    run.tick(22);
    expect(run.view.power.deliveredKw).toBe(0);
    run.tick();
    expect(run.checkpoint().power).toEqual(supplying);
    const fiscal = structuredClone(run.live.state.fiscal);
    expect(fiscal.obligations.filter(o => o.kind === 'maintenance' && o.createdBy.startsWith('works.'))).toHaveLength(2);
    run.control({ kind: 'gateway', online: false });
    expect(run.checkpoint().power).toEqual({ ...supplying, connectedKw: 0, deliveredKw: 0 });
    run.control({ kind: 'gateway', online: true });
    expect(run.checkpoint()).toMatchObject({ month: 31, power: supplying });
    expect(run.live.state.fiscal).toEqual(fiscal);
  });

  it.each([1, 26])('preserves nested splits and through access starting at month %i', month => {
    const { run, road } = queued();
    run.apply(s => advancePilot(s, month));
    const before = run.checkpoint(), root = before.edges[0]!;
    const built = month === 26;
    const original = [48, built ? 48 : 40, 120000, built ? 120000 : 100000];
    const trunk = () => run.view.edges.filter(e => e.orderId === road).sort((a, b) => a.span[0] - b.span[0]);
    run.place(spur(37327));
    const first = run.checkpoint(), children = trunk();
    expect(children.map(e => e.span)).toEqual([[0, 173], [173, 400]]);
    for (const e of children) {
      expect(e.id).toBeGreaterThan(root.id);
      expect(e).toMatchObject({ parentId: root.id, rootId: root.id, built, connected: built });
    }
    expect(totals(children)).toEqual(original);
    const parent = children[1]!;
    expect(first.stations[0]).toMatchObject({ edgeId: parent.id, along: 127, dependency: road });
    const lastId = Math.max(...first.edges.map(e => e.id));
    run.place(spur(37260));
    const second = run.checkpoint(), parts = trunk();
    expect(parts.map(e => e.span)).toEqual([[0, 173], [173, 240], [240, 400]]);
    for (const e of parts.slice(1)) {
      expect(e.id).toBeGreaterThan(lastId);
      expect(e).toMatchObject({ parentId: parent.id, rootId: root.id, built, connected: built });
    }
    expect(totals(parts)).toEqual(original);
    expect(second.stations[0]).toMatchObject({ edgeId: parts[2]!.id, along: 60, dependency: road });
    expect(second.general).toBe(before.general);
    expect(second.power).toEqual(before.power);
    run.tick(built ? 1 : 25);
    expect(run.checkpoint()).toMatchObject({ power: supplying, general: 1356000 });
    expect(trunk().every(e => e.connected)).toBe(true);
    expect(totals(trunk())).toEqual([48, 48, 120000, 120000]);
  });

  it('rejects stale and duplicate commits and dependent cancellation without changing either text', () => {
    const { run, road } = queued();
    const proposal = station(run.view.edges[0]!.id);
    run.checkpoint();
    run.apply(s => {
      const save = savePilot(s), replay = exportPilotReplay(s);
      const stale = commitPilot(s, spur(37327), s.revision - 1);
      expect(stale).toMatchObject({ ok: false, code: 'stale' });
      const duplicate = commitPilot(stale.session, proposal, s.revision);
      expect(duplicate.ok).toBe(false);
      const blocked = controlPilot(duplicate.session, { kind: 'cancel', orderId: road });
      expect(blocked).toMatchObject({ ok: false, code: 'has_dependents' });
      for (const result of [stale, duplicate, blocked]) {
        expect(savePilot(result.session)).toBe(save);
        expect(exportPilotReplay(result.session)).toBe(replay);
      }
      return blocked.session;
    });
  });

  it('keeps sunk work and retired IDs, releases space and refunds only unused station forex', () => {
    const works = slice.params.works!;
    const power_station = { ...works.structures.power_station, forex_usd: 10000 };
    const params = { ...slice.params, works: { ...works, structures: { ...works.structures, power_station } } };
    const run = exercise({ ...slice, params, init: { ...slice.init, params } });
    const opening = run.view.forexUsd, middle = [39000, 37300] as const;
    const road = run.place({ kind: 'road', points: [gateway, middle, end] });
    const leg = () => run.view.edges.find(e => e.b[1] === end[1])!;
    const old = leg(), plant = run.place(station(old.id));
    const oldStation = run.checkpoint().stations[0]!;
    run.tick();
    expect(run.checkpoint().forexUsd).toBe(opening - 10000);
    run.apply(s => {
      const refused = controlPilot(s, { kind: 'cancel', orderId: road });
      expect(refused).toMatchObject({ ok: false, code: 'has_dependents' });
      return refused.session;
    });
    run.control({ kind: 'cancel', orderId: plant });
    expect(run.checkpoint().forexUsd).toBe(opening);
    run.control({ kind: 'cancel', orderId: road });
    const cancelled = run.checkpoint();
    expect(cancelled.queue).toMatchObject([
      { id: road, stage: 'cancelled', spent: 100000 }, { id: plant, stage: 'cancelled', spent: 0 },
    ]);
    expect(cancelled.edges).toMatchObject([{ a: gateway, b: middle, built: true, connected: true, spent: 60000 }]);
    expect(cancelled.stations).toHaveLength(0);
    expect(unspentCommitments(run.live.state)).toBe(0);
    expect(run.place({ kind: 'road', points: [middle, end] })).toBeGreaterThan(plant);
    expect(leg().id).toBeGreaterThan(old.id);
    expect(leg().to).toBeGreaterThan(old.to);
    const replacement = run.place(station(leg().id));
    expect(run.checkpoint().stations[0]!.id).toBeGreaterThan(oldStation.id);
    run.tick(2);
    run.checkpoint();
    run.control({ kind: 'cancel', orderId: replacement });
    expect(run.checkpoint()).toMatchObject({ forexUsd: opening - 10000, general: 2777500, stations: [] });
    expect(run.view.queue.find(o => o.id === replacement)).toMatchObject({ stage: 'cancelled', spent: 62500 });
  });
});
