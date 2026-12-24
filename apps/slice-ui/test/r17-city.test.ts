import { describe, expect, it } from 'vitest';
import { policyNamed, spatialViews, zoneBuiltM2 } from '@sz/sim-core';
import { cellFromIndex, SHENZHEN, worldToPlan } from '@sz/spatial';
import { choose, enqueue, newSession, submit, type Session } from '../src/controller.js';
import { deriveLiveCity, LIVE_RADIUS, type LivePlot } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave, sessionToSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import type { XY } from '../src/tools.js';

const slice = loadSlice();
const policy = policyNamed('historical_prologue', slice.params, 1, slice.tick);
const shangbu: XY = [356, 376];
const town: XY = [387, 377];
const scene = (x: Session, [x0, y0]: XY) => sceneOf(x, slice, {
  layer: 'land_use', guide: false, selected: { x: x0, y: y0 }, plan: null,
});

function prepare(x: Session) {
  for (const a of policy(x.state, x.state.pendingCards)) {
    if (a.type === 'answer_card') x = choose(x, a.instance, a.option);
    else if (x.mode === 'turn') x = enqueue(x, a);
  }
  return x;
}

function advance(prepared: Session) {
  let x = submit(prepared);
  while (x.mode === 'paused' && !x.error) x = submit(prepare(x));
  expect(x.error).toBeUndefined();
  expect(x.state.turn).toBe(prepared.state.turn + 1);
  return x;
}

const growth = (p: LivePlot) => p.id.startsWith('zone:');

describe('R17 campaign massing', () => {
  it('clips in row-major order and keeps opening settlement groups anchored as their area thickens', () => {
    const sc = scene(newSession(slice, 1), town);
    const corner = deriveLiveCity(sc, slice, [0, 0]);
    const n = LIVE_RADIUS + 1;
    expect(corner.cells).toEqual(Array.from({ length: n * n }, (_, i) => Math.floor(i / n) * sc.state.grid.width + i % n));

    const site = slice.startSites.find(s => s.id === 'site.shenzhen_market_town')!;
    const atTown = (p: LivePlot) => p.id.startsWith(`site:${site.id}:`);
    const thin = deriveLiveCity({ ...sc, villages: new Map() }, slice, town).plots.filter(atTown);
    const thick = deriveLiveCity({ ...sc, villages: new Map([[site.area, 3]]) }, slice, town).plots.filter(atTown);
    expect(thin.length).toBeGreaterThan(0);
    expect(thick.length).toBeGreaterThan(thin.length);
    // Houses are rebuilt taller on the same plots (city-building.md, R21).
    const after = new Map(thick.map(p => [p.id, p]));
    for (const p of thin) {
      const q = after.get(p.id)!;
      expect([q.centre, q.yaw, q.width, q.depth]).toEqual([p.centre, p.yaw, p.width, p.depth]);
      expect(q.height).toBeGreaterThanOrEqual(p.height);
    }
    const routes = new Set(slice.startNetwork.routes.flatMap(r => r.cells));
    for (const p of thick) {
      expect(routes.has(p.cell)).toBe(false);
      const [x, y] = cellFromIndex(p.cell, sc.state.grid);
      expect(Math.max(Math.abs(x - town[0]), Math.abs(y - town[1]))).toBeLessThanOrEqual(1);
      expect(worldToPlan(p.centre, SHENZHEN.cell_m).map(Math.floor)).toEqual([x, y]);
    }
  });

  it('shows submitted Shangbu works and growth, masks locally, and replays the next submitted turn after reload', () => {
    let x = newSession(slice, 1);
    const opening = scene(x, shangbu);
    const before = deriveLiveCity(opening, slice, shangbu);
    expect(before.plots.filter(growth)).toEqual([]);
    const window = new Set(before.cells);
    const works = (s: Session) => s.state.cellWorks.filter(w => window.has(w.cell) && w.workDone > 0);
    expect(works(x)).toEqual([]);
    for (let turn = 0; turn < 18; turn++) x = advance(prepare(x));
    x = prepare(x);
    const text = sessionToSave(x);
    const sc = scene(x, shangbu);
    const city = deriveLiveCity(sc, slice, shangbu);
    expect(works(x).length).toBeGreaterThan(0);
    expect(sc.roads.some(c => window.has(c) && !opening.roads.includes(c))).toBe(true);
    const grown = city.plots.filter(growth);
    expect(new Set(grown.map(p => p.cell)).size).toBeGreaterThan(1);
    expect(new Set(city.plots.map(p => p.id)).size).toBe(city.plots.length);
    expect(x.state.zones.some(z => z.use === 'industrial' && zoneBuiltM2(x.state, z.id) > 0
      && grown.some(p => p.id.startsWith(`zone:${z.id}:`)))).toBe(true);

    const shifted = deriveLiveCity({ ...sc, selected: null, floor: new Map() }, slice, [366, 376]);
    const overlap = new Set(shifted.cells.filter(c => window.has(c)));
    const shared = (p: LivePlot) => overlap.has(p.cell);
    expect(grown.some(shared)).toBe(true);
    expect(shifted.plots.filter(shared)).toEqual(city.plots.filter(shared));

    // Reduce actual road reach with all floor totals held constant. Neither
    // surviving sites nor their stages should change when back lots fall away.
    const shallow = { ...slice, startNetwork: { ...slice.startNetwork, maxFrontageDepth: 1 } };
    const frontage = spatialViews(x.state, shallow.startNetwork).frontage;
    const front = grown.filter(p => frontage.has(p.cell));
    expect(front.length).toBeGreaterThan(0);
    expect(front.length).toBeLessThan(grown.length);
    expect(deriveLiveCity(sc, shallow, shangbu).plots.filter(growth)).toEqual(front);

    const [road, station] = [...new Set(grown.map(p => p.cell))];
    const masked = deriveLiveCity({ ...sc, building: [...sc.building, { cell: road!, bridge: false }],
      structures: [...sc.structures, { cell: station!, kind: 'power_station', built: false }] }, slice, shangbu);
    expect(masked.plots.filter(p => p.cell !== road)).toEqual(city.plots.filter(p => p.cell !== road && p.cell !== station));
    // Formed land keeps its buildings beside a road under construction (buildings-and-construction §13.4).
    expect(masked.plots.some(p => p.cell === road)).toBe(true);
    expect(sessionToSave(x)).toBe(text);

    const loaded = sessionFromSave(slice, text).session;
    expect(deriveLiveCity(scene(loaded, shangbu), slice, shangbu)).toEqual(city);
    const a = advance(x), b = advance(loaded);
    expect(sessionToSave(b)).toBe(sessionToSave(a));
    expect(deriveLiveCity(scene(b, shangbu), slice, shangbu)).toEqual(deriveLiveCity(scene(a, shangbu), slice, shangbu));
  }, 30_000);
});
