import { expect, it } from 'vitest';
import { cellCentrePlan, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { CampaignCamera } from '../src/campaign-three.js';

it('keeps edge casters through a small pan but excludes the rotated footprint’s empty corners', () => {
  const view = new CampaignCamera([375, 383]);
  view.resize(1280, 720);
  view.zoom(3.5 / 1.24, SHENZHEN);
  const lod = view.lod, [x, z] = planToWorld(cellCentrePlan(...view.focus), SHENZHEN.cell_m);
  const right = view.camera.matrixWorld.elements;
  const edge = (over: number): Pair => [x + right[0] * (view.camera.right + over),
    z + right[2] * (view.camera.right + over)];
  view.pan([640, 360], [510, 360], SHENZHEN);
  expect(lod.retains(view.lod)).toBe(true);
  expect(lod.includes(edge(37 + 42), 0)).toBe(true);
  expect(lod.includes(edge(115), 0)).toBe(false);
  expect(lod.includes(edge(115), 30)).toBe(true);
  view.pan([510, 360], [460, 360], SHENZHEN);
  expect(lod.retains(view.lod)).toBe(false);
});

it('refreshes detail at a scale crossing and retires excess geometry on same-band zoom', () => {
  const view = new CampaignCamera([375, 383]);
  view.resize(1280, 720);
  view.zoom(2.74 / 1.24, SHENZHEN);
  const middle = view.lod;
  view.zoom(1.01, SHENZHEN);
  expect(middle.retains(view.lod)).toBe(false);
  const close = view.lod;
  view.zoom(1.6, SHENZHEN);
  expect(close.band).toBe(view.lod.band);
  expect(close.retains(view.lod)).toBe(false);
});
