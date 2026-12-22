import { Vector3 } from 'three';
import { expect, it } from 'vitest';
import { cellCentrePlan, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { behindRidge, LATTICE, lookAt, summit, surface } from '../src/campaign-relief.js';
import { CampaignCamera } from '../src/campaign-three.js';
import { Kit } from '../src/pilot/station-kit.js';
import { InstancedMesh, Matrix4 } from 'three';
import relief from '../src/scenery-relief.json';

const W = 1280, H = 720;
const hills = [[440, 335], [448, 338], [478, 340], [396, 350], [388, 375]] as const;
const world = (x: number, y: number) => planToWorld(cellCentrePlan(x, y), SHENZHEN.cell_m);
// `sink` aims a few centimetres into the ground, so a crest seen exactly edge-on still counts as a hit.
function screen(view: CampaignCamera, [x, z]: Pair, sink = 0): Pair {
  const p = new Vector3(x, surface(x, z) - sink, z).project(view.camera);
  return [(1 + p.x) * W / 2, (1 - p.y) * H / 2];
}
function look(focus: Pair) {
  const view = new CampaignCamera(focus, surface, lookAt);
  view.resize(W, H);
  return view;
}

it('keeps the heights at lead, with real hills and a gentle town', () => {
  expect(relief.evidence_status).toBe('lead');
  expect(relief.source).toBe('copernicus_dem_glo30');
  expect(summit).toBeGreaterThan(700);
  const town = world(388, 376);
  expect(surface(...town)).toBeGreaterThan(0);
  expect(surface(...town)).toBeLessThan(80);
  expect(surface(...world(478, 340))).toBeGreaterThan(300);
});

it('picks every cell that is in sight, on slopes and flats alike', () => {
  for (const focus of hills) {
    const view = look(focus);
    let seen = 0;
    for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
      const x = focus[0] + dx, y = focus[1] + dy, at = world(x, y);
      if (behindRidge(...at, -1)) continue;           // clearly in sight, not edge-on to a crest
      seen++;
      expect(view.pick(screen(view, at, .05), SHENZHEN, view.focus)).toMatchObject({ x, y });
    }
    expect(seen).toBeGreaterThan(300);
  }
});

it('lands on the nearer slope when a ridge hides the cell', () => {
  let hidden = 0;
  for (const focus of hills) {
    const view = look(focus), towards = view.camera.position;
    for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) {
      const at = world(focus[0] + dx, focus[1] + dy);
      if (!behindRidge(...at)) continue;
      hidden++;
      const hit = view.pick(screen(view, at), SHENZHEN, view.focus);
      if (!hit) continue;
      const [x, z] = world(hit.x, hit.y);
      const nearer = (x - at[0]) * (towards.x - at[0]) + (z - at[1]) * (towards.z - at[1]);
      expect(nearer).toBeGreaterThanOrEqual(0);
    }
  }
  expect(hidden).toBeGreaterThan(0);
});

it('keeps the grabbed ground under the cursor while panning and zooming over hills', () => {
  for (const focus of hills) {
    const view = look(focus);
    const grabbed = world(focus[0] + 1, focus[1] - 1);
    let from = screen(view, grabbed);
    for (const to of [[500, 300], [760, 420], [640, 200]] as const) {
      view.pan(from, to, SHENZHEN);
      const now = screen(view, grabbed);
      expect(Math.hypot(now[0] - to[0], now[1] - to[1])).toBeLessThan(1.5);
      from = now;
    }
    view.zoom(1.6, SHENZHEN, from);
    const now = screen(view, grabbed);
    expect(Math.hypot(now[0] - from[0], now[1] - from[1])).toBeLessThan(2);
  }
});

it('lays roads on the slope, seats a whole building on one level, and leaves flat kits unchanged', () => {
  const poses = (kit: Kit) => {
    const mesh = kit.finish().children[0] as InstancedMesh;
    return Array.from({ length: mesh.count }, (_, i) => { const m = new Matrix4(); mesh.getMatrixAt(i, m); return m; });
  };
  const [x, z] = world(448, 338), road = new Kit(surface);
  road.stripe('#fff', [x, z], [x + 50, z], .5, 8);
  for (const m of poses(road)) {
    const p = new Vector3().setFromMatrixPosition(m);
    expect(Math.abs(p.y - .5 - surface(p.x, p.z))).toBeLessThan(3);
    expect(p.y - .5).toBeGreaterThanOrEqual(surface(p.x, p.z) - 1e-3);
  }
  const house = new Kit(surface);
  house.sit(40);
  house.box('#fff', x, 1, z, 1, 1, 1);
  house.box('#fff', x + 30, 1, z, 1, 1, 1);
  expect(poses(house).map(m => m.elements[13])).toEqual([41, 41]);
  const level = new Kit();
  level.stripe('#fff', [0, 0], [50, 0], .5, 8);
  expect(poses(level)).toHaveLength(1);
});

it('draws one continuous surface through the mesh points', () => {
  const i = 448 * 4, j = 338 * 4, x = i * LATTICE, z = j * LATTICE;
  const middle = surface(x + LATTICE / 2, z + LATTICE / 2);
  expect(middle).toBeCloseTo((surface(x + LATTICE, z) + surface(x, z + LATTICE)) / 2, 3);
  expect(surface(x + LATTICE - 1e-6, z + 5)).toBeCloseTo(surface(x + LATTICE, z + 5), 2);
});
