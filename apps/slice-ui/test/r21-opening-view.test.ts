import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { landCoverAt, playableAreaOf } from '@sz/sim-core';
import { corner } from '../src/campaign-ground.js';
import { reaches, riverClearance } from '../src/campaign-river.js';
import { newSession } from '../src/controller.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sceneOf } from '../src/scene.js';
import rivers from '../src/scenery-rivers.json';

const slice = loadSlice();
const scene = sceneOf(newSession(slice, 1), slice, { layer: 'land_use', guide: false, selected: null, plan: null });
const views = ([[386, 378], [380, 390], [396, 362]] as const).map(f => deriveLiveCity(scene, slice, f));

it('copies the river traces from the atlas unchanged and keeps them at lead', () => {
  const atlas = JSON.parse(readFileSync('apps/snapshot-3d/core-basin-gis.json', 'utf8'));
  expect(rivers.evidence_status).toBe('lead');
  expect(rivers.crs).toBe(atlas.crs);
  for (const r of rivers.reaches) {
    const f = atlas.layers.alignments.find((a: { id: string }) => a.id === r.id);
    expect(r.line).toEqual(f.geometry.coordinates);
    expect(f.source).toBe(rivers.source);
  }
});

it('draws houses on open town and village land, once each, in every opening view', () => {
  const taken = new Set([...slice.startNetwork.routes.flatMap(r => r.cells), ...scene.roads]);
  for (const city of views) {
    expect(new Set(city.plots.map(p => p.id)).size).toBe(city.plots.length);
    const housed = new Set([...city.plots, ...city.houses].map(p => p.cell));
    const built = city.cells.filter(c => ['town', 'village'].includes(landCoverAt(slice.tick.landcover!, c) ?? '')
      && !taken.has(c) && playableAreaOf(scene.state, c) !== undefined);
    const empty = built.filter(c => !housed.has(c));
    expect(built.length).toBeGreaterThan(30);
    expect(empty.length / built.length).toBeLessThan(.05);
  }
});

it('leaves the channel clear of illustrative houses', () => {
  const [x, z] = reaches[0]!.line[3]!;
  expect(riverClearance(x, z)).toBeLessThan(0);
  for (const p of views.flatMap(v => v.plots)) {
    expect(riverClearance(...p.centre)).toBeGreaterThan(Math.min(p.width, p.depth) / 2);
  }
});

it('keeps field corners within one local jitter of a straight lattice', () => {
  for (let i = -40; i < 900; i += 37) for (let j = -40; j < 1500; j += 41) {
    const [x, z] = corner(i, j);
    expect(x - i * 56).toBeGreaterThanOrEqual(0);
    expect(x - i * 56).toBeLessThan(18);
    expect(z - j * 33).toBeGreaterThanOrEqual(0);
    expect(z - j * 33).toBeLessThan(11);
  }
});
