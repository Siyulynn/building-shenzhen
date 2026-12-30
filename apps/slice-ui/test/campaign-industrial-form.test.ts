import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { playableAreaOf } from '@sz/sim-core';
import { expect, it } from 'vitest';
import { resolvePlotArchitecture } from '../src/campaign-architecture.js';
import { hallCrown } from '../src/campaign-industrial-form.js';
import { deriveLiveCity, type LivePlot } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { fabricLayout } from '../src/pilot/fabric.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const row: LivePlot = {
  id: 'row', cell: 0, width: 88, depth: 28, height: 9, centre: [0, 0], yaw: 0, palette: 0,
  sheds: true, builtUse: 'industrial', stage: 'settled', roof: 'monitor',
};
const arch = resolvePlotArchitecture(row, 7);

it('fits both roof envelopes and keeps the raised strip inside both gables at the exact 2:1 limit', () => {
  const layout = fabricLayout(row.id);
  for (const d of [16, 24]) {
    const p = { ...row, width: 2 * d / layout.w, depth: d / layout.d };
    const crown = hallCrown(p, arch, false)!;
    expect(crown.kind).toBe('continuous');
    expect(crown.runs).toEqual([[-.7 * d, .7 * d]]);
    expect(crown.halfDepth).toBe(.08 * d);
    const rise = Math.min(2.6, .12 * d);
    expect(crown.top).toBeCloseTo(rise + .61 + .19 / 2);
    expect(crown.top).toBeLessThan(rise + .35 + 1.2 / 2);
    const base = crown.top - crown.capThickness - crown.recessHeight;
    expect(base).toBeGreaterThan(0);
    for (const run of [d / 2, d / 2 + .35]) {
      expect(base).toBeLessThan(rise * (1 - crown.halfDepth / run));
    }
    expect(hallCrown({ ...p, yaw: Math.PI / 3, stage: 'extended' }, arch, false)).toEqual(crown);
    expect(hallCrown({ ...p, width: p.width - .001 }, arch, false)).toBeUndefined();
  }
});

it('preserves protected, retrofitted, unfinished, unrelated and malformed roofs', () => {
  expect(hallCrown(row, arch, true)).toBeUndefined();
  expect(hallCrown(row, { ...arch, retrofitShopfront: true }, false)).toBeUndefined();
  expect(hallCrown(row, { ...arch, familyId: 'industrial_block' }, false)).toBeUndefined();
  for (const area of [2, 3, undefined]) expect(hallCrown(row, resolvePlotArchitecture(row, area), false)).toBeUndefined();
  const exclusions: Partial<LivePlot>[] = [
    { stage: 'yard' }, { stage: 'frame' }, { roof: 'terrace' }, { roof: 'lean' }, { roof: 'gable' },
    { mixedFrontage: 'commercial' }, { refit: 'facade' }, { court: true }, { sheds: undefined },
    { builtUse: 'commercial' }, { form: 'block' }, { tower: { width: 4, height: 15, depth: 5 } },
    { width: NaN }, { depth: Infinity }, { yaw: NaN }, { depth: 5 }, { depth: -28 }, { height: 0 },
  ];
  for (const change of exclusions) expect(hallCrown({ ...row, ...change }, arch, false)).toBeUndefined();
});

it('keeps real Shangbu hall dimensions across save reload, pan and reversed plot order', () => {
  const slice = loadSlice();
  const save = readFileSync(join(__dirname, '../../../data/saves/shenzhen-1987-10-checkpoint.json'), 'utf8');
  function roofs(x: number) {
    const sc = sceneOf(sessionFromSave(slice, save).session, slice,
      { layer: 'land_use', guide: false, selected: null, plan: null });
    const hosts = new Set(sc.structures.filter(s => s.hosted && s.built).map(s => s.cell));
    const plots = deriveLiveCity(sc, slice, [x, 378]).plots.filter(p => p.cell === 349474);
    if (x !== 355) plots.reverse();
    return new Map(plots.map(p => [p.id, hallCrown(p, resolvePlotArchitecture(p, playableAreaOf(sc.state, p.cell)), hosts.has(p.cell))]));
  }
  const original = roofs(355);
  expect(original.get('zone:1:349474:sheds:0')?.kind).toBe('continuous');
  expect(roofs(356)).toEqual(original);
});
