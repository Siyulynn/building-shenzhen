import { describe, expect, it } from 'vitest';
import {
  Rng, advancePilot, commitPilot, createPilot, exportPilotReplay, loadGame, loadPilot, replayPilot,
  saveFromJson, saveGame, savePilot, saveToJson,
} from '../src/index.js';
import { initial, slice } from './fixtures.js';

const opening = createPilot(slice);
const street = { kind: 'road', points: [[39000, 37500], [39000, 37100]] } as const;
const placed = commitPilot(opening, street, 0);
if (!placed.ok) throw new Error(placed.code);
const session = advancePilot(placed.session);
const save = savePilot(session), replay = exportPilotReplay(session);

describe('R16 record boundaries', () => {
  it('keeps the campaign version and the two exercise formats separate', () => {
    const campaign = saveToJson(saveGame(initial(), new Rng(42), slice.content));
    const loaded = loadGame(saveFromJson(campaign));
    expect(loaded.header.version).toBe(18);
    expect(saveToJson(saveGame(loaded.state, loaded.rng, slice.content))).toBe(campaign);
    expect(() => loadGame(saveFromJson(save))).toThrow();
    expect(() => loadPilot(slice, campaign)).toThrow();
    expect(() => loadPilot(slice, replay)).toThrow();
    expect(() => replayPilot(slice, save)).toThrow();
    expect(savePilot(loadPilot(slice, savePilot(opening)))).toBe(savePilot(opening));
  });

  it('rejects incompatible content, rules, version, clocks and malformed text', () => {
    const other = { ...slice, content: { ...slice.content, network_sha256: 'changed' } };
    expect(() => loadPilot(other, save)).toThrow();
    expect(() => replayPilot(other, replay)).toThrow();
    for (const patch of [{ rulesHash: 'wrong' }, { version: 2 }, { month: 0 }, { revision: 0 }]) {
      const record = JSON.parse(save);
      Object.assign(record.header, patch);
      expect(() => loadPilot(slice, JSON.stringify(record))).toThrow();
    }
    expect(() => loadPilot(slice, save.slice(0, -1))).toThrow();
    expect(() => replayPilot(slice, replay.padEnd(2 * 1024 * 1024 + 1))).toThrow();
  });

  it('rejects altered money, graph links, counters, work and history without touching live state', () => {
    const record = JSON.parse(save);
    const { graph, state } = record.checkpoint;
    expect(graph.edges[0]).not.toHaveProperty('connected');
    for (const [target, key] of [
      [state.fiscal.balances, 'general'], [graph.edges[0], 'from'], [graph, 'nextEdge'],
      [state.worksOrders[0], 'spent'], [record.inputs[0].proposal.points[1], 1],
    ] as const) {
      target[key]++;
      expect(() => loadPilot(slice, JSON.stringify(record))).toThrow(/checkpoint/);
      target[key]--;
    }
    expect(savePilot(session)).toBe(save);
  });

  it('preflights the whole journal before executing any inputs', () => {
    const { header } = JSON.parse(replay);
    const advance = (months: number) => ({ kind: 'advance', months });
    const control = (online: unknown) => ({ kind: 'control', command: { kind: 'gateway', online } });
    function reject(inputs: unknown[], month = 0, revision = inputs.length) {
      const text = JSON.stringify({ header: { ...header, month, revision }, inputs });
      expect(() => replayPilot(slice, text)).toThrow(/journal/);
    }
    reject([advance(Number.MAX_SAFE_INTEGER)], Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER);
    reject([advance(800), advance(401)], 1201, 1201);
    reject([advance(0)], 0, 0);
    reject(Array(2049).fill(control(true)));
    reject(Array(257).fill({ kind: 'commit', proposal: street }));
    reject(Array(129).fill({ kind: 'commit', proposal: { kind: 'power_station', anchor: [0, 0], rotation: 0, edgeId: 1 } }));
    reject([control('false')]);
    reject([{ kind: 'commit', proposal: { ...street, points: [[null, 1], [2, 3]] } }]);
    reject([{ kind: 'commit', proposal: { ...street, junctions: [0, 0] } }]);
    reject([{ kind: 'control', command: { kind: 'pause', orderId: 1, extra: true } }]);
    const impossible = { kind: 'control', command: { kind: 'pause', orderId: 1 } };
    const text = JSON.stringify({ header: { ...header, month: 0, revision: 1 }, inputs: [impossible] });
    expect(() => replayPilot(slice, text)).toThrow(/unknown_order/);
  });
});
