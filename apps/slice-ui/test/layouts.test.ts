/** Building plans for formed squares (city-building.md, "Layouts"). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN } from '@sz/spatial';
import { noise } from '../src/campaign-ground.js';
import { civicPlaces } from '../src/civic-scenery.js';
import { deriveLiveCity, type LivePlot } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const load = (f: string) => sessionFromSave(slice, readFileSync(join(__dirname, f), 'utf8')).session;
const old = load('../../../data/saves/shenzhen-1984-01-checkpoint.json'), modern = load('../public/modern/shenzhen-modern-100m-stress.json');
const plots = (s: typeof old, x: number, y: number) =>
  deriveLiveCity(sceneOf(s, slice, { layer: 'areas', guide: false, selected: { x, y }, plan: null }), slice, [x, y]).plots;
const kind = (p: LivePlot) => /:(rows|court|sheds):\d$/.exec(p.id)?.[1];
const all = [old, modern].flatMap(s => [[356, 376], [381, 376], [400, 376]].flatMap(([x, y]) => plots(s, x!, y!)));

it('uses every plan, and keeps planned buildings inside their square and apart', () => {
  const planned = all.filter(kind), cells = new Map<string, LivePlot[]>();
  expect(new Set(planned.map(kind))).toEqual(new Set(['rows', 'court', 'sheds']));
  for (const p of planned) {
    const [x, z] = planToWorld(cellCentrePlan(...cellFromIndex(p.cell, old.state.grid)), SHENZHEN.cell_m);
    const turned = Math.abs(Math.sin(p.yaw)) > .5, w = turned ? p.depth : p.width, d = turned ? p.width : p.depth;
    expect(Math.abs(p.centre[0] - x) + w / 2, p.id).toBeLessThanOrEqual(50);
    expect(Math.abs(p.centre[1] - z) + d / 2, p.id).toBeLessThanOrEqual(50);
    const key = p.id.replace(/:\d$/, ''), row = cells.get(key) ?? [];
    for (const q of row) if (q.id !== p.id) {
      const t = Math.abs(Math.sin(q.yaw)) > .5, a = t ? q.depth : q.width, b = t ? q.width : q.depth;
      expect(Math.abs(p.centre[0] - q.centre[0]) >= (w + a) / 2 - .01 || Math.abs(p.centre[1] - q.centre[1]) >= (d + b) / 2 - .01, `${p.id} ${q.id}`).toBe(true);
    }
    cells.set(key, [...row, p]);
  }
});

it('gives a square one plan from any view', () => {
  const a = new Map(plots(modern, 381, 376).map(p => [p.id, p])), b = plots(modern, 386, 379).filter(p => a.has(p.id) && kind(p));
  expect(b.length).toBeGreaterThan(20);
  for (const p of b) expect(p).toEqual(a.get(p.id));
});

it('plants the lychee orchard only where Lizhi Park is', () => {
  const park = new Set(slice.tick.landmarks!.find(l => l.id === 'lizhi-park')!.cells), { trees } = civicPlaces(modern.state, slice, noise);
  expect(trees.some(t => !t.lychee)).toBe(true);
  for (const t of trees.filter(t => t.lychee)) expect(park.has(Math.round(t.z / 100) * modern.state.grid.width + Math.round(t.x / 100))).toBe(true);
});
