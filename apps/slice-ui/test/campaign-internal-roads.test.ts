import { paintFrontage } from '../src/campaign-ground.js';
import { createSurfaceGrid, sampleSurface, surfaceWriter, SurfaceRole } from '../src/campaign-surfaces.js';
import { describe, expect, it } from 'vitest';
import { runsOfCells, type Zone } from '@sz/sim-core';
import { loadingLinks, type LoadingLane } from '../src/campaign-internal-roads.js';
import { newSession } from '../src/controller.js';
import { corners } from '../src/landmark-sites.js';
import type { LivePlot } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { overlap } from '../src/places.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const base = sceneOf(newSession(slice, 1), slice, { layer: 'land_use', guide: false, selected: null, plan: null });
const w = base.state.grid.width, a = w + 1, b = a + w, c = b + w;
const runs = runsOfCells([a, b, c], w);
const zone: Zone = { id: 1, use: 'industrial', name: { kind: 'generic' }, runs, cellCount: 3, area: 1, created: base.state.date };
const state = { ...base.state, zones: [zone], servicedLand: runs, cellWorks: [], floor: [] };
const scene = { ...base, state, building: [] };
const plots: LivePlot[] = [a, b, c].map((cell, i) => ({
  cell, id: String(cell), centre: [100, 100 + 100 * i], height: 5, yaw: 0, width: 88, depth: 22,
  stage: 'settled', sheds: true, builtUse: 'industrial', palette: 0, roof: 'monitor',
}));
const lane = (cell: number, x = 51): LoadingLane => {
  const z = Math.floor(cell / w) * 100;
  return { cell, shared: corners([x, z - 25, x + 5, z + 44], 0, [0, 0]) };
};
const lanes = (...list: LoadingLane[]) => new Map(list.map(l => [l.cell, l]));
const pair = lanes(lane(a), lane(b)), clear = () => true, flat = () => 0;

describe('straight industrial loading lanes', () => {
  it('joins the full 5 m mouths once per end, independent of input order', () => {
    const links = loadingLinks(scene, lanes(lane(c), lane(b), lane(a)), clear, plots, flat);
    expect(links.map(l => l.cells)).toEqual([[a, b], [b, c]]);
    expect(links[0]!.paving).toEqual([corners([51, 144, 56, 175], 0, [0, 0])]);
    expect(loadingLinks(scene, lanes(lane(a), lane(b), lane(c)), clear, [...plots].reverse(), flat)).toEqual(links);
  });

  it('replays accepted paving and its loading join with identical coverage', () => {
    const link = loadingLinks(scene, pair, clear, plots, flat)[0]!;
    const polygons = [pair.get(a)!.shared, pair.get(b)!.shared, ...link.paving];
    const live = createSurfaceGrid(50, 50, 100, 200), replay = createSurfaceGrid(50, 50, 100, 200);
    const noop = () => {};
    const ctx = { save: noop, restore: noop, beginPath: noop, moveTo: noop, lineTo: noop,
      closePath: noop, stroke: noop, fill: noop } as unknown as CanvasRenderingContext2D;
    paintFrontage(ctx, polygons, surfaceWriter(live));
    paintFrontage(undefined, polygons, surfaceWriter(replay));
    expect(replay.data).toEqual(live.data);
    for (const z of [100, 152, 184]) expect(sampleSurface(live, 52, z)).toBe(SurfaceRole.Paving);
    expect(sampleSurface(live, 60, 152)).toBe(SurfaceRole.Unknown);
  });

  it('never adds a redundant driveway, a bend, a diagonal, a stub or an oversize continuation', () => {
    const drive = corners([51, 44, 56, 75], 0, [0, 0]);
    const join = (...list: LoadingLane[]) => loadingLinks(scene, lanes(...list), clear, plots, flat);
    expect(join({ ...lane(a), drive }, lane(b))).toHaveLength(1);
    expect(join({ ...lane(a), drive }, { ...lane(b), drive })).toEqual([]);
    expect(join(lane(a), lane(b, 52))).toEqual([]);
    expect(join(lane(a), lane(b + 1))).toEqual([]);
    expect(join(lane(a))).toEqual([]);
    expect(join(lane(a), { cell: b, shared: corners([51, 245, 56, 249], 0, [0, 0]) })).toEqual([]);
  });

  it('requires one unambiguous zone and formed, unreserved land on both sides', () => {
    const join = (...zones: Zone[]) => loadingLinks({ ...scene, state: { ...state, zones } }, pair, clear, plots, flat);
    expect(join({ ...zone, use: 'commercial' })).toHaveLength(1); // surviving sheds after rezoning
    expect(join({ ...zone, protected: true })).toEqual([]);
    expect(join({ ...zone, services: { on: true, fund: 0, plots: [b] } })).toEqual([]);
    const first = { ...zone, runs: runsOfCells([a], w) };
    expect(join(zone, first)).toEqual([]);
    expect(join(first, { ...zone, id: 2, runs: runsOfCells([b], w) })).toEqual([]);
    expect(loadingLinks({ ...scene, state: { ...state, servicedLand: first.runs } }, pair, clear, plots, flat)).toEqual([]);
  });

  it('keeps active works clear even if two older shed groups remain', () => {
    const floor = [{ cell: b, zone: 1, use: 'factory', m2: 1, building: true } as const];
    expect(loadingLinks({ ...scene, state: { ...state, floor } }, pair, clear, plots, flat)).toEqual([]);
    expect(loadingLinks(scene, pair, clear, [...plots, { ...plots[0]!, stage: 'frame' }], flat)).toEqual([]);
    expect(loadingLinks({ ...scene, building: [{ cell: a, bridge: false }] }, pair, clear, plots, flat)).toEqual([]);
  });

  it('rejects a blocked edge, missing height or a steep final metre on either side', () => {
    const pier = corners([55.5, 150, 56.5, 151], 0, [0, 0]);
    expect(loadingLinks(scene, pair, shape => !overlap(shape, pier), plots, flat)).toEqual([]);
    expect(loadingLinks(scene, pair, clear, plots, () => NaN)).toEqual([]);
    for (const edge of [51, 56]) {
      expect(loadingLinks(scene, pair, clear, plots, (x, z) => x === edge && z === 175 ? .11 : 0)).toEqual([]);
    }
  });
});
