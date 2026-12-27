/** How the railway is drawn as the years pass (docs/design/systems/railway.md). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { parseYM, railwayCells } from '@sz/sim-core';
import { SHENZHEN } from '@sz/spatial';
import { landNow } from '../src/land-now.js';
import { loadSlice } from '../src/load.js';
import { newSession } from '../src/controller.js';
import { sceneOf } from '../src/scene.js';
import { railScene } from '../src/campaign-rail.js';
import { surface } from '../src/campaign-relief.js';
import { riverClearance } from '../src/campaign-river.js';
import { atRow, crossings, GRADE, piers, railLine, railPhase, railWorld, railwayContent, rise, spread, TRAIN, TRAIN_LENGTH, trainsAt } from '../src/railway.js';

const slice = loadSlice(), line = railLine(slice), W = SHENZHEN.width;
const opening = new Set(slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells));
const at = (date: string) => railPhase({ date: parseYM(date) });

it('draws one line from beyond the land in the north to past the border, inside the squares the rules keep for it', () => {
  const rail = railwayCells(slice.startNetwork), [from, to] = line.known;
  for (let i = 1; i < line.points.length; i++) {
    const [a, b] = [line.points[i - 1]!, line.points[i]!];
    expect(b[1]).toBeGreaterThan(a[1]);
    expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeLessThan(4.1);
  }
  for (const [x, y] of line.points.slice(from + 1, to)) expect([0, 1e-6, -1e-6].some(e => rail.has(Math.floor(y + e) * W + Math.floor(x + e))), `${x},${y}`).toBe(true);
  expect(line.points[0]![1]).toBeLessThan(310);
  expect(line.points.at(-1)![1]).toBeGreaterThan(400);
});

it('changes on the sourced dates', () => {
  expect(at('1985-08')).toEqual({ open: false, works: 0 });
  expect(at('1985-09').works).toBeGreaterThan(0);
  expect(at('1987-09').open).toBe(false);
  expect(at('1987-10')).toEqual({ open: true, works: 1 });
});

it('carries the line over the old crossing at its real length, and leaves Sungang Road on the level', () => {
  const rows = crossings(slice, opening), { spans, lift } = rise(rows);
  expect(rows).toEqual([363.5, 376.5]);
  expect(spans).toHaveLength(1);
  expect((spans[0]![1] - spans[0]![0]) * SHENZHEN.cell_m).toBeCloseTo(860, 0);
  expect(lift(376.5)).toBe(6.5);
  expect(lift(363.5)).toBe(0);
  expect(lift(railwayContent.station.platforms[0]!)).toBe(0);
  for (let r = 360; r < 392; r += .1) expect(Math.abs(lift(r + .1) - lift(r))).toBeLessThanOrEqual(.1 * 100 * GRADE + 1e-6);
  // no pier stands in the road
  for (const p of piers(spans[0]!, rows)) expect(rows.every(r => Math.abs(r - p) * 100 >= 22 - 1e-6)).toBe(true);
});

it('lifts a later road over the bank onto its own bridge, or keeps it level when the next road is too near', () => {
  const near = rise([363.5, 372.5, 376.5]);
  expect(near.lift(372.5)).toBe(6.5);
  expect(near.lift(363.5)).toBe(0);
  expect(near.spans).toHaveLength(2);
  const tight = rise([367.5, 370.5]);
  expect(tight.lift(370.5)).toBe(0);
  expect(tight.lift(374.2)).toBe(6.5);
});

it('narrows to one track for the border bridge', () => {
  expect(spread(390, true)).toBe(1);
  expect(spread(395, true)).toBe(0);
  expect(spread(390, false)).toBe(0);
});

it('keeps the train centred on the full Luohu deck and reaches dry ground at both ends', () => {
  const sc = sceneOf(newSession(slice, 1), slice, { layer: 'land_use', guide: false, selected: null, plan: null });
  const rail = railScene(sc, slice), [x, z] = rail.bridge!;
  expect(riverClearance(x, z)).toBeLessThan(0);
  for (const dz of [-50, 50]) expect(riverClearance(x, z + dz)).toBeGreaterThan(0);
  for (let dz = -50; dz <= 50; dz += 5) {
    const row = (z + dz) / SHENZHEN.cell_m + .5;
    expect(railWorld(atRow(line, row).at)[0]).toBeCloseTo(x);
    expect(spread(row, true)).toBe(0);
    const train = rail.level(x, z + dz) + 1;
    expect(train - surface(x, z + dz)).toBeCloseTo(3.05, 1);
  }
});

it('runs one train there and back on one track, and one each way on two, without jumps', () => {
  const end = line.metres.at(-1)! + TRAIN_LENGTH;
  for (const double of [false, true]) {
    const ways = new Set<number>();
    let before = trainsAt(line, 0, double);
    for (let t = 1; t < 1400; t++) {
      const now = trainsAt(line, t, double);
      expect(now.length).toBeLessThanOrEqual(double ? 2 : 1);
      for (const x of now) {
        ways.add(x.way);
        expect(x.track).toBe(double && x.way < 0 ? 1 : 0);
        expect(x.nose).toBeGreaterThanOrEqual(-end);
        const was = before.find(b => b.way === x.way);
        if (was && Math.abs(x.nose - was.nose) < end / 2) expect(Math.abs(x.nose - was.nose)).toBeLessThanOrEqual(TRAIN.speed + 1e-6);
      }
      before = now;
    }
    expect([...ways].sort()).toEqual([-1, 1]);
  }
  // the first picture has a train at the platform
  const [first] = trainsAt(line, 0, false), middle = line.metres[line.points.findIndex(p => p[1] >= railwayContent.station.row)]!;
  expect(Math.abs(first!.nose - TRAIN_LENGTH / 2 - middle)).toBeLessThan(20);
});

it('keeps the bank under the track dry', () => {
  const s = newSession(slice, 1).state, lc = landNow(s, slice)!, base = slice.tick.landcover!;
  const wet = [...railwayCells(slice.startNetwork)].filter(c => base.classOf[c] === base.classOf[391 * W + 385]);
  expect(wet.every(c => lc.classOf[c] !== base.classOf[c])).toBe(true);
  expect(lc.formable).toBe(base.formable);
  expect(atRow(line, 391.5).at[0]).toBeCloseTo(385.5, 1);
});

it('cites a registered claim for every dated part', () => {
  const dir = join(__dirname, '../../../data/evidence/claims');
  const known = new Set(readdirSync(dir).flatMap(f => [...readFileSync(join(dir, f), 'utf8').matchAll(/^- id: "?([^"\s]+)"?/gm)].map(m => m[1]!)));
  for (const part of [railwayContent.viaduct, railwayContent.station, railwayContent.yard]) for (const c of part.claims) expect(known.has(c), c).toBe(true);
});
