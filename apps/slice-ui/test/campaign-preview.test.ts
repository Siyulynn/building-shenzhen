import { expect, it } from 'vitest';
import { BOX, previewBuildings } from '../src/campaign-distance.js';
import { CampaignCamera } from '../src/campaign-three.js';
import type { LiveCity, LivePlot } from '../src/live-city.js';
import type { Scene } from '../src/map.js';

const scene = { state: { areas: [] }, structures: [] } as unknown as Scene;
const camera = new CampaignCamera([387, 381]);
camera.resize(1280, 720);
const lod = camera.lod;
const tower: LivePlot = {
  id: 'z', cell: 0, centre: [38700, 38100], width: 28, depth: 24, height: 9.6, form: 'podium',
  tower: { width: 18, depth: 12, height: 72 }, builtUse: 'commercial', roof: 'terrace', stage: 'settled', palette: 0, yaw: 0,
};
const house: LiveCity['houses'][number] = {
  id: 'h', cell: 0, centre: tower.centre, plan: [0, 0], width: 8, depth: 9, floors: 2, yaw: 0, palette: 0, market: false, arcade: false,
};
const city: LiveCity = { cells: [0], plots: [tower], houses: [house], landmarks: [], entrances: [] };

it('omits retained buildings and the horizon halo even on an empty preview', () => {
  const preview = previewBuildings(scene, { ...city, halo: { cells: [1], houses: [], plots: [{ ...tower, centre: [39800, 38100] }] } }, lod, () => 1);
  const result = preview.next();
  if (!result.done) throw Error('unexpected yield');
  for (const key of ['position', 'normal', 'color', 'aGlow']) expect(result.value.getAttribute(key).count).toBe(0);
});

it('fills only culled plots and houses, keeps tower parts together and yields across both lists', () => {
  const preview = previewBuildings(scene, {
    ...city, plots: [...Array<LivePlot>(95).fill(tower), { ...tower, centre: [39800, 38100] }],
    houses: [house, { ...house, centre: [37600, 38100] }],
  }, lod, () => .5);
  expect(preview.next().done).toBe(false);
  const result = preview.next();
  if (!result.done) throw Error('unexpected yield');
  const count = 3 * BOX * 3;
  const geometry = result.value;
  for (const key of ['position', 'normal', 'color', 'aGlow']) expect(geometry.getAttribute(key).count).toBe(count);
  const positions = geometry.getAttribute('position');
  for (let i = 0; i < count; i++) expect(Math.abs(positions.getX(i) - 38700)).toBeGreaterThan(1000);
  expect(geometry.getAttribute('aGlow').array).toContain(.5);
});

it('keeps a school on its own board with the road-facing orientation and no hosted duplicates', () => {
  const cell = 381 * 1000 + 398;
  const school = { cell, built: true, facility: 'school', kind: 'facility' };
  const sc = { state: { grid: { width: 1000 }, structures: [{ cell, attach: cell + 1 }] },
    structures: [school, { ...school, hosted: true }, { ...school, cell: cell + 2 }] } as unknown as Scene;
  const result = previewBuildings(sc, { ...city, cells: [cell] }, lod, () => 1).next();
  if (!result.done) throw Error('unexpected yield');
  const pos = result.value.getAttribute('position');
  expect(pos.count).toBe(2 * BOX * 3);
  const xs = Array.from({ length: 6 }, (_, i) => pos.getX(i));
  expect(Math.max(...xs) - Math.min(...xs)).toBe(11);
});
