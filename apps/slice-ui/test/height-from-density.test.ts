/** Building height follows the zone's density (city-building.md, "Height from density"). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cellsOfRuns, developableCells, netLand, runsOfCells, sumLand, zoneBuiltM2 } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN } from '@sz/spatial';
import { deriveLiveCity, type LivePlot } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const load = (f: string) => sessionFromSave(slice, readFileSync(join(__dirname, f), 'utf8')).session;
const modern = load('../public/city-2025/game-save.json'), old = load('../../../data/saves/shenzhen-1984-01-checkpoint.json');
const { state } = modern, land = netLand(state, slice.startNetwork), served = new Set(cellsOfRuns(state.servicedLand, state.grid));
const eligible = developableCells(state, { network: slice.startNetwork, buildable: slice.tick.buildable });
const roads = new Set([...state.roads, ...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells)]), wide = state.grid.width;
/** Zones cut down to their formed cells beside a road in one window, most cells first. */
const zones = state.zones.filter(z => ['commercial', 'residential', 'industrial'].includes(z.use) && !z.protected).map(z => {
  const all = cellsOfRuns(z.runs, state.grid).filter(c => served.has(c) && eligible.get(z.id)?.includes(c) && [c - wide, c - 1, c, c + 1, c + wide].some(n => roads.has(n)));
  const mid = cellFromIndex(all[Math.floor(all.length / 2)] ?? 0, state.grid), cells = all.filter(c => cellFromIndex(c, state.grid).every((v, i) => Math.abs(v - mid[i]!) <= 10)), xy = cells.map(c => cellFromIndex(c, state.grid));
  const at = [0, 1].map(i => Math.round((Math.min(...xy.map(p => p[i]!)) + Math.max(...xy.map(p => p[i]!))) / 2)) as [number, number];
  return { z, cells, at, fits: xy.every(p => Math.abs(p[0] - at[0]) <= 12 && Math.abs(p[1] - at[1]) <= 12) };
}).filter(q => q.fits && q.cells.length > 5 && q.cells.every(c => eligible.get(q.z.id)?.includes(c))).sort((a, b) => b.cells.length - a.cells.length);

const storeys = (p: LivePlot) => p.tower
  ? p.width * p.depth * p.height / 3.2 + p.tower.width * p.tower.depth * (p.tower.height - p.height) / 3.2
  : p.width * p.depth * p.height / 3.2;
function draw(q: typeof zones[number], density: number) {
  const s = structuredClone(state), id = q.z.id;
  for (const b of s.blocks) b.cohorts = b.cohorts.filter(c => c.zone !== id);
  s.firms = s.firms.filter(f => f.zone !== id);
  s.floor = [];
  Object.assign(s.zones.find(z => z.id === id)!, { runs: runsOfCells(q.cells, wide), cellCount: q.cells.length });
  const m2 = Math.round(density * sumLand(q.cells, land));
  s.blocks[0]!.cohorts.push({ era: 0, use: 'housing', archetype: 'commercial_housing', m2, stage: 'completed', legality: 'permitted', zone: id, builder: 'private' } as never);
  expect(zoneBuiltM2(s, id)).toBe(m2);
  const scene = sceneOf({ ...modern, state: s }, slice, { layer: 'areas', guide: false, selected: { x: q.at[0], y: q.at[1] }, plan: null });
  const plots = deriveLiveCity(scene, slice, q.at).plots.filter(p => p.id.startsWith(`zone:${id}:`));
  return { plots, ratio: plots.reduce((n, p) => n + storeys(p), 0) / m2 };
}
const pick = (use: string) => zones.find(q => q.z.use === use)!;

const cellsOf = (plots: LivePlot[]) => new Set(plots.map(p => p.cell)).size;

describe('height from density', () => {
  it('draws the floor a dense zone holds, as blocks and then towers, and more floor never shows as less', () => {
    for (const use of ['commercial', 'residential']) {
      const q = pick(use); let last = 0;
      for (const d of [1.4, 1.6, 2, 2.7, 4, 6, 10]) {
        const { plots, ratio } = draw(q, d), at = `${use} at ${d}`;
        expect(cellsOf(plots), at).toBe(q.cells.length);
        expect(ratio * d, at).toBeGreaterThan(last); last = ratio * d;
        // Between 1.5 and 2 some cells still hold the older small rows, which run thin.
        if (d > 1.5) expect(Math.abs(ratio - 1), at).toBeLessThan(d < 2 ? .25 : .12);
        if (d < 1.5 || d >= 2) expect(plots.some(p => p.form), at).toBe(d > 1.5);
        // 2.7 is the densest a campaign zone can be, and its towers wait for later-era density.
        expect(plots.some(p => p.tower), at).toBe(d >= 4);
      }
    }
  }, 30_000);

  it('turns a zone into blocks cell by cell, not all in one turn', () => {
    const q = pick('residential'), turned = (d: number) => cellsOf(draw(q, d).plots.filter(p => p.form)) / q.cells.length;
    expect(turned(1.49)).toBe(0);
    expect(turned(1.55)).toBeLessThan(.2);
    expect(turned(1.8)).toBeLessThan(turned(2.7));
    expect(turned(2.7)).toBeGreaterThan(.8);
  });

  it('keeps factories to twelve storeys', () => {
    const { plots } = draw(pick('industrial'), 6);
    expect(plots.every(p => !p.tower)).toBe(true);
    expect(Math.max(...plots.map(p => p.height))).toBeCloseTo(12 * 3.2, 9);
  });

  it('keeps every dense building inside its own cell, and its tower inside its podium', () => {
    for (const use of ['commercial', 'residential']) for (const p of draw(pick(use), 6).plots.filter(p => p.form)) {
      const [x, z] = planToWorld(cellCentrePlan(...cellFromIndex(p.cell, state.grid)), SHENZHEN.cell_m);
      const c = Math.abs(Math.cos(p.yaw)), s = Math.abs(Math.sin(p.yaw));
      expect(Math.abs(p.centre[0] - x) + (c * p.width + s * p.depth) / 2, p.id).toBeLessThanOrEqual(50);
      expect(Math.abs(p.centre[1] - z) + (s * p.width + c * p.depth) / 2, p.id).toBeLessThanOrEqual(50);
      if (p.tower) expect(p.tower.width < p.width && p.tower.depth < p.depth && p.tower.height > p.height).toBe(true);
    }
  });

  it('gives the 1984 city larger blocks only in its dense commercial centre', () => {
    const scene = sceneOf(old, slice, { layer: 'areas', guide: false, selected: { x: 388, y: 376 }, plan: null });
    const grown = deriveLiveCity(scene, slice, [388, 376]).plots.filter(p => p.id.startsWith('zone:'));
    expect(grown.length).toBeGreaterThan(100);
    const centre = new Set(old.state.zones.filter(z => z.use === 'commercial' && z.intensity === 'high').map(z => String(z.id)));
    const blocks = grown.filter(p => p.form);
    expect(blocks.length).toBeGreaterThan(0);
    expect(blocks.every(p => p.form === 'block' && centre.has(p.id.split(':')[1]!))).toBe(true);
    expect(grown.filter(p => !p.form).every(p => p.height <= 30)).toBe(true);
  });
});
