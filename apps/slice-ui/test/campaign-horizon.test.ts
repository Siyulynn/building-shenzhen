import { Mesh, BufferGeometry, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { cellsOfRuns } from '@sz/sim-core';
import { planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { beyond, HORIZON_BUDGET, horizonGround } from '../src/campaign-horizon.js';
import { BOX, crownsOf, grouped, landmarkMasses, massesOf, stand, type Mass } from '../src/campaign-distance.js';
import { surface } from '../src/campaign-relief.js';
import { CampaignCamera } from '../src/campaign-three.js';
import { deriveLiveCity, LIVE_RADIUS } from '../src/live-city.js';
import { newSession } from '../src/controller.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { loadSlice, readLater } from '../src/load.js';
import type { XY } from '../src/tools.js';

const slice = loadSlice();
const W = SHENZHEN.width, H = SHENZHEN.height;
const late = sessionFromSave(slice, await readLater('data/saves/shenzhen-1988-01-checkpoint.json')).session;
const scene = sceneOf(late, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
const small: XY = [1400, 800], wide: XY = [2700, 1500];
const indexOf = (cells: readonly XY[]) => cells.filter(([x, z]) => x >= 0 && z >= 0 && x < W && z < H).map(([x, z]) => z * W + x);

describe('scenery beyond the board (campaign-3d.md §4)', () => {
  it.each([[[387, 381], small], [[387, 381], wide], [[440, 335], small], [[463, 371], wide], [[4, 4], small]] as [XY, XY][])(
    'covers the picture round %j once, with no gap at the board or between its own squares', (centre, span) => {
      const cells = beyond(centre, span), fine = new Set(cells.filter((_, i) => i % 37 === 0).map(String));
      const { positions: p, index } = horizonGround(centre, cells, fine);
      const at = (i: number) => [p[3 * i]!, p[3 * i + 1]!, p[3 * i + 2]!] as const, edges = new Map<string, [number, number]>();
      let area = 0, over = 0;
      for (let i = 0; i < index.length; i += 3) {
        const t = [index[i]!, index[i + 1]!, index[i + 2]!], [a, b, c] = t.map(at) as [ReturnType<typeof at>, ReturnType<typeof at>, ReturnType<typeof at>];
        const twice = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
        expect(twice).toBeGreaterThanOrEqual(0);              // it faces up, or is the skirt
        area += twice / 2;
        const mx = (a[0] + b[0] + c[0]) / 300 - centre[0], mz = (a[2] + b[2] + c[2]) / 300 - centre[1];
        const on = mx + centre[0] > -.5 && mz + centre[1] > -.5 && Math.max(Math.abs(mx), Math.abs(mz)) < LIVE_RADIUS + .5;
        if (twice && on) over++;
        if (twice) t.forEach((v, k) => edges.set(`${v}>${t[(k + 1) % 3]}`, [v, t[(k + 1) % 3]!]));
      }
      expect(area).toBeCloseTo(cells.length * 1e4, 0);
      expect(over).toBe(0);
      const seen = new Set(cells.map(String)), rim = LIVE_RADIUS + .5;
      let board = 0;
      for (const [key, [a, b]] of edges) {
        if (edges.has(key.split('>').reverse().join('>'))) continue;
        // An edge with land on one side only is the picture's outline or the board's side.
        const [ax, , az] = at(a), [bx, , bz] = at(b), x = (ax + bx) / 200, z = (az + bz) / 200, d = .1;
        const sides = ax === bx ? [[x - d, z], [x + d, z]] : [[x, z - d], [x, z + d]];
        expect(ax === bx || az === bz).toBe(true);
        expect(sides.filter(([u, v]) => seen.has(`${Math.round(u!)},${Math.round(v!)}`))).toHaveLength(1);
        const land = sides.some(([u, v]) => u! > -.5 && v! > -.5 && Math.max(Math.abs(u! - centre[0]), Math.abs(v! - centre[1])) < rim);
        if (land) {
          // The board's own 25 m points, at its own heights.
          expect(Math.abs(ax - bx) + Math.abs(az - bz)).toBe(25);
          for (const v of [a, b]) expect(at(v)[1]).toBe(surface(at(v)[0], at(v)[2]));
          board++;
        }
      }
      // All the way round, the map's own edge included.
      expect(board).toBe(4 * [centre[0], centre[1]].reduce((n, c) => n + 2 * Math.min(25, c + 13), 0));
    });

  it('keeps every square the camera shows past the board, up to the reach', () => {
    for (const [centre, w, h, scale] of [[[387, 381], 1280, 720, .48], [[440, 335], 2560, 1440, .6], [[463, 371], 1280, 720, .98]] as const) {
      const view = new CampaignCamera([...centre], surface);
      view.resize(w, h);
      view.zoom(scale / 1.24, SHENZHEN);
      view.jump([...centre]);
      const seen = new Set(beyond([...centre], [view.camera.right, view.camera.top]).map(String));
      for (let z = centre[1] - 30; z <= centre[1] + 30; z++) for (let x = centre[0] - 30; x <= centre[0] + 30; x++) {
        if (Math.max(Math.abs(x - centre[0]), Math.abs(z - centre[1])) <= LIVE_RADIUS) continue;
        const p = new Vector3(x * 100, surface(x * 100, z * 100), z * 100).project(view.camera);
        if (Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1) expect(seen.has(`${x},${z}`), `${x},${z}`).toBe(true);
      }
    }
  });

  it('stands the same buildings at the same places as the board does', () => {
    // The west edge of one board is well inside another's.
    const cell = (c: number) => c % W === 376 && Math.abs(Math.floor(c / W) - 381) < 8;
    const board = deriveLiveCity(scene, slice, [380, 381]).plots.filter(p => cell(p.cell)), only = [...new Set(board.map(p => p.cell))].sort((a, b) => a - b);
    expect(board.length).toBeGreaterThan(20);
    const far = deriveLiveCity(scene, slice, [0, 0], only);
    expect(far.plots.map(p => p.id).sort()).toEqual(board.map(p => p.id).sort());
    expect(far.plots.find(p => p.id === board[0]!.id)).toEqual(board[0]);
    const masses = massesOf(scene, slice, far);
    for (const p of far.plots) expect(masses.get(p.cell)!.some(m => Math.hypot(m.x - p.centre[0], m.z - p.centre[1]) < Math.max(p.width, p.depth) / 2), p.id).toBe(true);
  });

  it('draws nothing for land that is only planned', () => {
    const s = newSession(slice, 1), sc = sceneOf(s, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
    const planned = s.state.zones.filter(z => !z.protected).flatMap(z => cellsOfRuns(z.runs, s.state.grid));
    const queued = { ...sc, queued: [381 * W + 400], planned: [381 * W + 401], building: [{ cell: 381 * W + 402, bridge: false }] };
    const cells = [...new Set([...planned, 381 * W + 400, 381 * W + 401, 381 * W + 402])].sort((a, b) => a - b);
    const drawn = massesOf(queued, slice, deriveLiveCity(queued, slice, [0, 0], cells)), before = massesOf(sc, slice, deriveLiveCity(sc, slice, [0, 0], cells));
    for (const c of cells) expect(drawn.get(c)!.length).toBeLessThanOrEqual(before.get(c)!.length);
    expect(deriveLiveCity(queued, slice, [0, 0], cells).plots.filter(p => p.id.startsWith('zone:'))).toEqual([]);
  });

  it('stays inside its budget on a wide screen, nearest buildings first, and faces the camera', () => {
    const order = indexOf(beyond([387, 381], wide)), city = deriveLiveCity(scene, slice, [0, 0], [...order].sort((a, b) => a - b));
    const masses = massesOf(scene, slice, city), crowns = crownsOf(scene, slice, city), named = city.landmarks.flatMap(landmarkMasses);
    const every = order.reduce((n, c) => n + masses.get(c)!.length, 0) * BOX;
    for (const budget of [600, 4_000, 9_000]) {
      const mesh = new Mesh(new BufferGeometry()), all = stand(order, masses, crowns, named, budget);
      expect(all.triangles).toBeLessThanOrEqual(budget);
      expect(all.triangles).toBeGreaterThan(budget * .9);
      expect(every).toBeGreaterThan(budget);
      all.finish(mesh);
      expect(mesh.geometry.getAttribute('position').count).toBe(all.triangles * 3);
    }
    expect(HORIZON_BUDGET).toBe(15_000);
  });

  it('lights power hall windows but leaves stacks, tanks and park proxies dark', () => {
    const cells = [380, 381, 382].map(x => 380 * W + x);
    const city = deriveLiveCity(scene, slice, [0, 0], cells);
    const structures = ['power_station', 'water_source', 'facility'].map((kind, i) =>
      ({ cell: cells[i]!, kind, built: true, ...(i === 2 ? { facility: 'park' } : {}) }));
    const masses = massesOf({ ...scene, structures }, slice, { ...city, plots: [], houses: [] });
    const hall = masses.get(cells[0]!)![0]!, dark = [...masses.get(cells[0]!)!.slice(1),
      ...masses.get(cells[1]!)!, ...masses.get(cells[2]!)!];
    const lights = (parts: Mass[]) => {
      const mesh = new Mesh(new BufferGeometry());
      stand([], new Map(), new Map(), parts, 600, () => 1).finish(mesh);
      return Math.max(...mesh.geometry.getAttribute('aGlow').array);
    };
    expect(lights([hall])).toBe(1);
    expect(dark).toHaveLength(4);
    expect(lights(dark)).toBe(0);
    expect(lights(grouped(dark))).toBe(0);
    expect(lights(grouped([hall, hall, hall]))).toBe(1);
  });

  it('lights only glass on a completed distant station', () => {
    const station = { id: 'station-1991', name: { zh: '', en: '' }, kit: 'station-1991',
      centre: [0, 0] as Pair, yaw: 0, cell: 0, cells: [0], clearsSquares: false };
    const built = landmarkMasses({ ...station, stage: 'built' });
    expect(built.some(m => m.wall === '#40576b' && m.windows)).toBe(true);
    expect(built.some(m => m.wall === '#e6e6e0' && !m.windows)).toBe(true);
    expect(landmarkMasses({ ...station, stage: 'works' }).some(m => m.windows)).toBe(false);
  });

  it('groups a far square into two blocks of the same height that stay on the square', () => {
    const list: Mass[] = Array.from({ length: 12 }, (_, i) => ({ x: 38000 - 36 + 24 * (i % 4), z: 38000 - 30 + 30 * Math.floor(i / 4), yaw: 0, w: 12, d: 10, from: 0, h: 9, wall: '#ffffff', roof: '#000000' }));
    const two = grouped(list);
    expect(two).toHaveLength(2);
    for (const m of two) {
      expect(m.h).toBeCloseTo(9);
      expect(Math.abs(m.x - 38000) + m.w / 2).toBeLessThanOrEqual(50);
      expect(Math.abs(m.z - 38000) + m.d / 2).toBeLessThanOrEqual(50);
    }
  });

  it('tells scenery past the board from the board, and from land off the map', () => {
    const view = new CampaignCamera([4, 200], surface), size: Pair = [2560, 1440];
    view.resize(...size);
    view.zoom(.01, SHENZHEN);
    view.jump([4, 200]);
    const on = (x: number, z: number): Pair => {
      const [u, v] = planToWorld([x + .5, z + .5], SHENZHEN.cell_m), p = new Vector3(u, surface(u, v), v).project(view.camera);
      return [(1 + p.x) * size[0] / 2, (1 - p.y) * size[1] / 2];
    };
    expect(view.beyond(on(10, 200), SHENZHEN, view.focus)).toBe(false);
    expect(view.beyond(on(18, 200), SHENZHEN, view.focus)).toBe(true);
    expect(view.pick(on(18, 200), SHENZHEN, view.focus)).toBeNull();
    expect(view.beyond(on(-3, 200), SHENZHEN, view.focus)).toBe(false);
  });
});
