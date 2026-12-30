import type { SurfaceConsumer } from './campaign-surface-view.js';
import { fillSurface, createSurfaceGrid, surfaceWriter, SurfaceRole, type SurfaceWriter } from './campaign-surfaces.js';
import * as T from 'three';
import { landCoverAt, type Slice } from '@sz/sim-core';
import { cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import type { XY } from './tools.js';
import type { Scene } from './map.js';
import { prepareLoadingTiles } from './campaign-aprons.js';
import { paintNavigationGround } from './campaign-navigation-ground.js';
import { ground, waterways } from './campaign-ground.js';
import { crownsOf, landmarkMasses, massesOf, stand, type Crown, type Mass } from './campaign-distance.js';
import { centrelines, PAVEMENT } from './campaign-streets.js';
import { deriveLiveCity, LIVE_RADIUS, type LiveCity } from './live-city.js';
import { powerGlow } from './campaign-night.js';
import { atMetre, railLine, railWorld } from './railway.js';
import { sampleLine } from './road-geometry.js';
import { eye, LATTICE, lookAt, seaOrLake, steepness, surface } from './campaign-relief.js';

const size = SHENZHEN.cell_m, W = SHENZHEN.width, H = SHENZHEN.height;
const reach = 36;                       // cells from the centre to the far edge
/** Metres kept beyond the picture: a pan slides the board up to two squares before it refills. */
const SPARE = 300;
/** Most triangles the scenery beyond the board may submit, ground included (campaign-3d.md §4). */
export const HORIZON_BUDGET = 15_000;
/** Of those, the most that go to finer ground along the railway and over sharp ridges. */
const FINE = 2_000;
const plain = new T.Color('#a3ab86'), slope = new T.Color('#64854f'), water = new T.Color('#4a7f90');

const _wild = new T.Color();
/** Ground with no land-cover record, in sRGB 0..255 bytes: scrub that darkens on slopes, or open water. */
export function wildRgb(x: number, z: number): readonly [number, number, number] {
  if (seaOrLake(Math.round(x / size), Math.round(z / size))) _wild.copy(water);
  else _wild.copy(plain).lerp(slope, T.MathUtils.smoothstep(steepness(x, z), .06, .34));
  const hex = _wild.getHex();
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
}

/** Ground with no land-cover record: scrub that darkens on the slopes, or open water. */
export function wild(x: number, z: number) {
  const [r, g, b] = wildRgb(x, z);
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

const run = Math.hypot(eye[0], eye[2]), full = Math.hypot(run, eye[1]);
/** Where a place falls in the picture, in metres right and up. The camera never turns. */
const across = (x: number, z: number) => (x * eye[2] - z * eye[0]) / run;
const upward = (x: number, y: number, z: number) => y * run / full - (x * eye[0] + z * eye[2]) / run * eye[1] / full;

/** Is a square on the board round `centre`? At the map's edge the board stops short, and scenery takes over there. */
const onBoard = ([cx, cz]: XY, x: number, z: number) =>
  x >= 0 && z >= 0 && x < W && z < H && Math.max(Math.abs(x - cx), Math.abs(z - cz)) <= LIVE_RADIUS;

/** Squares beyond the board that the picture can show, nearest first. `span` is half its width and height in metres. */
export function beyond([cx, cz]: XY, [halfWidth, halfHeight]: XY): XY[] {
  const x0 = cx * size, z0 = cz * size, u0 = across(x0, z0), v0 = upward(x0, lookAt(x0, z0), z0), out: [number, number, number][] = [];
  const most = SPARE + size / Math.SQRT2;
  for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) {
    const ring = Math.max(Math.abs(i), Math.abs(j));
    if (onBoard([cx, cz], cx + i, cz + j)) continue;
    const x = (cx + i) * size, z = (cz + j) * size;
    if (Math.abs(across(x, z) - u0) > halfWidth + most || Math.abs(upward(x, surface(x, z), z) - v0) > halfHeight + most) continue;
    out.push([ring, cx + i, cz + j]);
  }
  return out.sort((a, b) => a[0] - b[0] || a[2] - b[2] || a[1] - b[1]).map(([, x, z]) => [x, z]);
}

/** How far two triangles stray from the land's own shape over the ground from (x, z), `side` metres each way. */
function stray(x: number, z: number, side: number) {
  let most = 0;
  const a = surface(x, z), b = surface(x + side, z), c = surface(x, z + side), d = surface(x + side, z + side);
  for (const [s, t] of [[.5, .5], [.25, .5], [.75, .5], [.5, .25], [.5, .75], [.5, 0], [0, .5], [1, .5], [.5, 1]] as const) {
    const flat = s + t <= 1 ? a * (1 - s - t) + b * s + c * t : d * (s + t - 1) + b * (1 - t) + c * (1 - s);
    most = Math.max(most, Math.abs(flat - surface(x + side * s, z + side * t)));
  }
  return most;
}

/**
 * The land beyond the board. Squares are two triangles, or the board's own 25 m lattice where `fine`; four level ones
 * together are two as well. One beside finer ground fans out to every point on that side, so no edge has a gap and none
 * cuts through the board.
 */
export function horizonGround(centre: XY, cells: readonly XY[], fine: ReadonlySet<string>) {
  const positions: number[] = [], index: number[] = [], known = new Map<string, number>();
  const at = (x: number, z: number, drop = 0) => {
    const key = `${x},${z},${drop}`;
    let i = known.get(key);
    if (i === undefined) {
      known.set(key, i = positions.length / 3);
      positions.push(x, surface(x, z) - drop, z);
    }
    return i;
  };
  const board = (x: number, z: number) => onBoard(centre, x, z);
  const dense = (x: number, z: number) => board(x, z) || fine.has(`${x},${z}`);
  const seen = new Set(cells.map(String)), level = new Set<string>();
  for (const [cx, cz] of cells) if (!(cx % 2) && !(cz % 2)
    && [[0, 0], [1, 0], [0, 1], [1, 1]].every(([i, j]) => seen.has(`${cx + i!},${cz + j!}`) && !dense(cx + i!, cz + j!))
    && stray(cx * size - 50, cz * size - 50, 2 * size) < 1.5) level.add(`${cx},${cz}`);
  const four = (x: number, z: number) => level.has(`${x & ~1},${z & ~1}`);
  for (const [cx, cz] of cells) {
    const x = cx * size, z = cz * size;
    if (fine.has(`${cx},${cz}`)) {
      for (let v = -50; v < 50; v += LATTICE) for (let u = -50; u < 50; u += LATTICE) {
        const a = at(x + u, z + v), b = at(x + u + LATTICE, z + v), c = at(x + u, z + v + LATTICE), d = at(x + u + LATTICE, z + v + LATTICE);
        index.push(a, c, b, b, c, d);
      }
    } else if (!four(cx, cz) || level.has(`${cx},${cz}`)) {
      // Round the edge, seen from above against the clock: west, south, east, north. One square's side at a time.
      const n = four(cx, cz) ? 2 : 1, edge: number[] = [], x0 = x - 50, z0 = z - 50, l = n * size;
      for (const [out, from, step] of [[[-1, 0], [0, 0], [0, 1]], [[0, 1], [0, n - 1], [1, 0]], [[1, 0], [n - 1, n - 1], [0, -1]], [[0, -1], [n - 1, 0], [-1, 0]]] as const) {
        // The corner this side starts from.
        const px = x0 + (out[0] > 0 || step[0] < 0 ? l : 0), pz = z0 + (out[1] > 0 || step[1] < 0 ? l : 0);
        for (let i = 0; i < n; i++) {
          const bx = cx + from[0] + step[0] * i + out[0], bz = cz + from[1] + step[1] * i + out[1], cuts = dense(bx, bz) ? size / LATTICE : 1;
          for (let k = 0; k < cuts; k++) if (k || !i || cuts > 1 || !four(bx, bz)) {
            const d = (i + k / cuts) * size;
            edge.push(at(px + step[0] * d, pz + step[1] * d));
          }
        }
      }
      if (edge.length === 4) index.push(edge[0]!, edge[1]!, edge[3]!, edge[3]!, edge[1]!, edge[2]!);
      else {
        const middle = at(x0 + l / 2, z0 + l / 2);
        edge.forEach((p, i) => index.push(middle, p, edge[(i + 1) % edge.length]!));
      }
    }
    // A short skirt hangs from the board's edge and closes hairline gaps.
    for (const [dx, dz] of [[-1, 0], [0, 1], [1, 0], [0, -1]] as const) if (board(cx + dx, cz + dz)) for (let k = -50; k < 50; k += LATTICE) {
      const p = (t: number): Pair => [x + dx * 50 + dz * t, z + dz * 50 - dx * t];
      const [a, b] = [p(k), p(k + LATTICE)], [i, j, m, n] = [at(...a), at(...b), at(...a, 6), at(...b, 6)];
      index.push(i, m, j, j, m, n);
    }
  }
  return { positions, index };
}

const TILE = 8, SLOTS = 11, SCALE = .25;              // squares a tile, tiles a side, pixels a metre
const tilePixels = TILE * size * SCALE, sheet = SLOTS * TILE * size;
export function paintDistantRoads(writer: SurfaceWriter, lines: readonly {
  strokes: Pair[][] | undefined; wide: number; bridge: boolean; dirt: boolean;
}[]) {
  // The colour bake draws every shoulder before any carriageway.
  for (const l of lines) for (const points of l.strokes ?? [])
    writer.stroke(l.bridge ? SurfaceRole.Paving : SurfaceRole.Earth, points, l.wide + 6, 'round');
  for (const l of lines) for (const points of l.strokes ?? [])
    writer.stroke(l.dirt && !l.bridge ? SurfaceRole.Earth : SurfaceRole.Road, points, l.wide, 'round');
}

/** How far a shadow falls for each metre of height, from the sun in campaign-three.ts. */
const shade: Pair = [2300 / 1640, 240 / 1640];
export const slotOf = (v: number) => ((v % SLOTS) + SLOTS) % SLOTS;

/**
 * Land, roads, roofs and trees beyond the detailed board: no pick, no people, no marks, and nothing that is only
 * planned. The ground is painted by the board's own painter, a tile at a time as it comes into the picture. A tile keeps
 * its place on one repeating sheet, so a pan paints only what it uncovers.
 */
export class Horizon {
  /** Everything beyond the board. */
  readonly group = new T.Group();
  /** Conservative terrain elevation span [yMin, yMax] over the surrounding ring and board. */
  yRange: readonly [number, number] = [0, 0];
  private canvas: HTMLCanvasElement | undefined;
  private land = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial());
  private city = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }));
  // Only slots painted before the first Rain can lack role bytes.
  private missing?: Set<string>;
  private firstWetLook = false;
  private painted = new Map<string, XY>();
  private atlasDirty = false;

  private publishAtlas() {
    if (!this.atlasDirty) return;
    this.land.material.map!.needsUpdate = true;
    this.atlasDirty = false;
  }
  private masses = new Map<number, Mass[]>();
  private crowns = new Map<number, Crown[]>();
  private named = new Map<string, LiveCity['landmarks'][number]>();
  private state: Scene['state'] | undefined;
  private key = '';

  constructor(private slice: Slice, private surfaces?: SurfaceConsumer) {
    // One plain wall stands for many windows out here. The evening shader marks them out.
    this.city.material.defines = { ...this.city.material.defines, SZ_PLAIN_WALLS: '' };
    surfaces?.horizon(this.land);
    for (const m of [this.land, this.city]) { m.frustumCulled = false; m.receiveShadow = true; this.group.add(m); }
  }

  /** The pan preview reuses these wall shaders. The horizon owns the material. */
  get wallMaterial() { return this.city.material; }

  get triangles() {
    return (this.land.geometry.getIndex()?.count ?? 0) / 3 + (this.city.geometry.getAttribute('position')?.count ?? 0) / 3;
  }

  surround([cx, cz]: XY) {
    let yMin = Infinity, yMax = -Infinity;
    for (let j = -reach; j <= reach + 1; j++) for (let i = -reach; i <= reach + 1; i++) {
      const y = surface((cx + i - .5) * size, (cz + j - .5) * size);
      yMin = Math.min(yMin, y);
      yMax = Math.max(yMax, y);
    }
    this.yRange = [yMin - 12, yMax + 12];
  }

  /**
   * Draw what the picture shows beyond the board round `centre`. It depends only on the city, that square and the
   * picture's size to the next 100 m, so a pan and a jump to the same place draw the same.
   */
  look(scene: Scene, centre: XY, halfWidth: number, halfHeight: number) {
    const span: XY = [Math.ceil(halfWidth / 100) * 100, Math.ceil(halfHeight / 100) * 100], key = `${centre},${span}`;
    const firstWetLook = this.firstWetLook;
    this.firstWetLook = false;
    if (this.state === scene.state && this.key === key) {
      if (firstWetLook) this.fill(scene, beyond(centre, span));
      return;
    }
    if (this.state !== scene.state) {
      this.missing = undefined;
      this.surfaces?.resetHorizon();
      this.painted.clear(); this.masses.clear(); this.crowns.clear(); this.named.clear();
      this.state = scene.state;
    }
    this.key = key;
    const cells = beyond(centre, span);
    this.fill(scene, cells);
    this.publishAtlas();
    const used = this.shape(centre, cells);
    const near = (c: number) => onBoard(centre, c % W, Math.floor(c / W));
    const inside = cells.filter(([x, z]) => x >= 0 && z >= 0 && x < W && z < H).map(([x, z]) => z * W + x), seen = new Set(inside);
    // One that reaches into the board is drawn there, whole.
    const named = [...this.named.values()].filter(l => !l.cells.some(near) && l.cells.some(c => seen.has(c))).flatMap(landmarkMasses);
    stand(inside, this.masses, this.crowns, named, HORIZON_BUDGET - used, powerGlow(scene.state, this.slice)).finish(this.city);
  }

  /** Only touch unused atlas slots while the outgoing board can still be drawn.
   * A colliding slot must wait for look() to change the cutout with the board. */
  *prime(scene: Scene, centre: XY, halfWidth: number, halfHeight: number, renderer: T.WebGLRenderer) {
    if (scene.state !== this.state) return;
    const cells = beyond(centre, [Math.ceil(halfWidth / 100) * 100, Math.ceil(halfHeight / 100) * 100]);
    const vacant = new Map<string, XY>();
    for (const [x, z] of cells) {
      const tile: XY = [Math.floor(x / TILE), Math.floor(z / TILE)];
      const slot = `${slotOf(tile[0])},${slotOf(tile[1])}`;
      if (!this.painted.has(slot)) vacant.set(slot, tile);
    }
    if (!vacant.size && !this.atlasDirty) return;
    if (vacant.size) for (const painted of this.bakeSteps(scene, vacant)) {
      // Chrome otherwise defers the entire atlas raster until the next GPU
      // upload. Flush only completed new tiles, never initial loads or replays.
      if (painted === true) this.canvas!.getContext('2d')!.getImageData(0, 0, 1, 1);
      yield;
    }
    this.publishAtlas();
    renderer.initTexture(this.land.material.map!);
  }

  /** Paint the tiles that have come into the picture, and work out what stands on them. */
  private fill(scene: Scene, cells: readonly XY[]) {
    const wanted = new Map<string, XY>(), replay = this.missing && new Map<string, XY>();
    for (const [x, z] of cells) {
      const t: XY = [Math.floor(x / TILE), Math.floor(z / TILE)], slot = `${slotOf(t[0])},${slotOf(t[1])}`;
      const old = this.painted.get(slot);
      if (!old || old[0] !== t[0] || old[1] !== t[1]) wanted.set(slot, t);
      else if (this.missing?.has(slot)) replay?.set(slot, t);
    }
    if (wanted.size) this.bake(scene, wanted);
    if (replay?.size && this.surfaces) {
      const consumer = this.surfaces;
      this.bake(scene, replay, (grid, x, z) => consumer.tile(grid, x, z));
    }
    if (this.missing) {
      for (const slot of wanted.keys()) this.missing.delete(slot);
      if (replay) for (const slot of replay.keys()) this.missing.delete(slot);
      if (!this.missing.size) this.missing = undefined;
    }
  }

  /** Rebuild resident roles without touching colour, caches, meshes or GPU resources. */
  replaySurfaces(scene: Scene, tile: SurfaceConsumer['tile']) {
    if (scene.state !== this.state || !this.painted.size) return;
    this.bake(scene, this.painted, tile);
  }

  /** The next visible look replays just the required slots. Hidden slots wait for a pan. */
  attachSurfaces(surfaces: SurfaceConsumer) {
    this.surfaces = surfaces;
    surfaces.horizon(this.land);
    if (this.painted.size) {
      this.missing = new Set(this.painted.keys());
      this.firstWetLook = true;
    }
  }

  private bake(scene: Scene, wanted: ReadonlyMap<string, XY>, replay?: SurfaceConsumer['tile']) {
    const steps = this.bakeSteps(scene, wanted, replay);
    while (!steps.next().done) { /* Direct look or replay. */ }
  }

  private *bakeSteps(scene: Scene, wanted: ReadonlyMap<string, XY>, replay?: SurfaceConsumer['tile']) {
    const squares = new Set<number>();
    for (const [a, b] of wanted.values()) for (let z = Math.max(0, b * TILE); z < Math.min(H, (b + 1) * TILE); z++)
      for (let x = Math.max(0, a * TILE); x < Math.min(W, (a + 1) * TILE); x++) squares.add(z * W + x);
    const city = deriveLiveCity(scene, this.slice, [0, 0], [...squares].sort((a, b) => a - b));
    yield;
    if (!replay) {
      for (const [c, m] of massesOf(scene, this.slice, city)) this.masses.set(c, m);
      for (const [c, t] of crownsOf(scene, this.slice, city)) this.crowns.set(c, t);
      for (const l of city.landmarks) this.named.set(l.id, l);
    }
    prepareLoadingTiles(scene, this.slice, city);
    yield;
    yield* this.paint(scene, city, wanted, replay);
  }

  private *paint(scene: Scene, city: LiveCity, wanted: ReadonlyMap<string, XY>, replay?: SurfaceConsumer['tile']) {
    if (!replay && !this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.width = this.canvas.height = SLOTS * tilePixels;
      const map = new T.CanvasTexture(this.canvas);
      map.colorSpace = T.SRGBColorSpace;
      map.wrapS = map.wrapT = T.RepeatWrapping;
      map.generateMipmaps = false;
      map.minFilter = T.LinearFilter;
      map.flipY = false;
      this.land.material.map = map;
      this.land.material.needsUpdate = true;
    }
    const ctx = replay ? undefined : this.canvas!.getContext('2d', { willReadFrequently: true })!, { slice } = this, cover = slice.tick.landcover;
    const opening = new Set(slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells)), roads = new Set([...opening, ...scene.roads]);
    const { pieces } = centrelines(scene, slice, roads, city.cells.filter(c => roads.has(c)));
    const tileOf = (c: number) => `${Math.floor(c % W / TILE)},${Math.floor(Math.floor(c / W) / TILE)}`;
    const split = <V>(list: readonly V[], cell: (v: V) => number) => {
      const out = new Map<string, V[]>();
      for (const v of list) { const k = tileOf(cell(v)), row = out.get(k); if (row) row.push(v); else out.set(k, [v]); }
      return out;
    };
    const cellsBy = split(city.cells, c => c), plotsBy = split(city.plots, p => p.cell), housesBy = split(city.houses, h => h.cell);
    const roadsBy = split(pieces, p => p.cell);
    for (const [slot, t] of wanted) {
      const name = String(t), here = cellsBy.get(name) ?? [];
      const left = t[0] * TILE * size - 50, top = t[1] * TILE * size - 50, w = TILE * size;
      if (ctx) {
        ctx.save();
        ctx.translate(slotOf(t[0]) * tilePixels, slotOf(t[1]) * tilePixels);
        ctx.beginPath();
        ctx.rect(0, 0, tilePixels, tilePixels);
        ctx.clip();
        ctx.scale(SCALE, SCALE);
        ctx.translate(-left, -top);
      }
      const blank = (c: number) => !!cover && !landCoverAt(cover, c), known = here.some(c => !blank(c));
      const grid = (replay || this.surfaces) && createSurfaceGrid(left, top, w, w);
      const writer = grid && surfaceWriter(grid);
      if (known) ground(ctx, scene, slice, { ...city, cells: here, plots: plotsBy.get(name) ?? [], houses: housesBy.get(name) ?? [] }, left, top, w, w, SCALE, writer);
      if (here.length < TILE * TILE || here.some(blank)) {
        // No record, or off the map: scrub and open water by the modern relief, in whole pixels so nothing shows between.
        const step = 20, layer = ctx && document.createElement('canvas');
        if (layer) layer.width = layer.height = Math.round(w / step);
        const brush = layer?.getContext('2d'), img = brush?.createImageData(layer!.width, layer!.height);
        for (let v = 0; v < TILE; v++) for (let u = 0; u < TILE; u++) {
          const x = t[0] * TILE + u, z = t[1] * TILE + v;
          if (x >= 0 && z >= 0 && x < W && z < H && !blank(z * W + x)) continue;
          if (writer) fillSurface(writer, seaOrLake(x, z) ? SurfaceRole.Water : SurfaceRole.Vegetation,
            x * size - 50, z * size - 50, size, size);
          if (!img || !layer) continue;
          const px = img.data;
          for (let j = -50; j < 50; j += step) for (let i = -50; i < 50; i += step) {
            const ix = Math.floor((x * size + i - left) / step), iz = Math.floor((z * size + j - top) / step);
            if (ix < 0 || iz < 0 || ix >= layer.width || iz >= layer.height) continue;
            const [wr, wg, wb] = wildRgb(x * size + i + 10, z * size + j + 10);
            const k = 4 * (iz * layer.width + ix);
            px[k] = wr;
            px[k + 1] = wg;
            px[k + 2] = wb;
            px[k + 3] = 255;
          }
        }
        if (ctx && brush && img && layer) {
          brush.putImageData(img, 0, 0);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(layer, left, top, w, w);
          ctx.restore();
        }
        waterways(ctx, scene, slice, left, top, w, w, writer);
      }
      const lines = (roadsBy.get(name) ?? []).map(p => {
        const path = ctx && new Path2D(), dirt = opening.has(p.cell);
        const strokes: Pair[][] | undefined = writer && [];
        for (const line of p.lines) {
          const points: Pair[] | undefined = strokes && [];
          sampleLine(line).forEach((q, i) => {
            const at = planToWorld(q, size);
            points?.push(at);
            if (i) path?.lineTo(...at); else path?.moveTo(...at);
          });
          if (points) strokes?.push(points);
        }
        return { path, strokes, dirt, wide: PAVEMENT[p.kind] ?? PAVEMENT.street!, bridge: scene.bridges.has(p.cell), track: p.kind === 'track' };
      });
      if (writer) paintDistantRoads(writer, lines);
      if (replay && grid) replay(grid, slotOf(t[0]), slotOf(t[1]));
      if (!ctx) continue;
      ctx.lineCap = ctx.lineJoin = 'round';
      const draw = (color: string, width: number, path: Path2D) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(path); };
      for (const l of lines) draw(l.bridge ? '#ded6bc' : '#aa9779', l.wide + 6, l.path!);
      for (const l of lines) draw(l.dirt ? '#97724e' : '#495354', l.wide, l.path!);
      ctx.lineCap = 'butt';
      for (const l of lines) if (!l.track) draw(l.dirt ? '#ffce77' : '#fff6d6', 1.6, l.path!);
      // Shadows are part of the ground here: nothing beyond the board casts one. Batch by quantized width.
      const shadows = new Map<number, Path2D>(), crowns = new Path2D();
      const shadowBucket = (wKey: number) => {
        let p = shadows.get(wKey);
        if (!p) shadows.set(wKey, p = new Path2D());
        return p;
      };
      for (const c of here) {
        for (const m of this.masses.get(c) ?? []) if (!m.pad) {
          const [dx, dz] = shade, l = Math.hypot(dx, dz), turn = Math.cos(m.yaw) * dz - Math.sin(m.yaw) * dx;
          const wide = Math.abs(turn) / l * m.w + Math.sqrt(Math.max(0, 1 - (turn / l) ** 2)) * m.d, back = m.w * m.d / wide / 2 / l;
          const sp = shadowBucket(Math.max(4, Math.round(wide / 4) * 4));
          sp.moveTo(m.x, m.z);
          sp.lineTo(m.x + dx * (m.from + m.h + back), m.z + dz * (m.from + m.h + back));
        }
        for (const { x, z, radius: r } of this.crowns.get(c) ?? []) {
          const sp = shadowBucket(Math.max(4, Math.round(1.4 * r / 2) * 2));
          sp.moveTo(x, z);
          sp.lineTo(x + shade[0] * 2 * r, z + shade[1] * 2 * r);
          // The crown itself, seen from above, for the trees a wide picture has no triangles left for.
          crowns.rect(x - r, z - r, 2 * r, 2 * r);
        }
      }
      ctx.strokeStyle = '#2c33268c';
      for (const [lw, sp] of shadows) { ctx.lineWidth = lw; ctx.stroke(sp); }
      ctx.fillStyle = '#4c6b33';
      ctx.fill(crowns);
      ctx.restore();
      if (grid) this.surfaces?.tile(grid, slotOf(t[0]), slotOf(t[1]));
      this.painted.set(slot, t);
      // An interrupted prime has only painted unreferenced slots. Keep the
      // outgoing texture resident until a completed prime or a new cut needs it.
      this.atlasDirty = true;
      yield true;
    }
  }

  /** The ground mesh. Returns the triangles it takes. */
  private shape(centre: XY, cells: readonly XY[]) {
    const seen = new Set(cells.map(String)), fine = new Set<string>(), line = railLine(this.slice);
    // The rails follow the land's own shape, so the ground beside them must too.
    for (let m = 0; m <= line.metres.at(-1)!; m += LATTICE) {
      const p = atMetre(line, m), [x, z] = railWorld(p.at);
      for (const off of [-22, 22]) {
        const k = `${Math.round((x + p.along[1] * off) / size)},${Math.round((z - p.along[0] * off) / size)}`;
        if (seen.has(k)) fine.add(k);
      }
    }
    const rough = cells.map(c => ({ c, by: stray(c[0] * size - 50, c[1] * size - 50, size) })).filter(r => r.by > 2).sort((a, b) => b.by - a.by);
    for (const { c } of rough) { if (fine.size * 32 >= FINE) break; fine.add(String(c)); }
    const { positions, index } = horizonGround(centre, cells, fine), normals: number[] = [], uv: number[] = [];
    const g = new T.BufferGeometry(), n = new T.Vector3(), rim = LIVE_RADIUS + .5;
    const [x0, x1] = [Math.max(-.5, centre[0] - rim), Math.min(W - .5, centre[0] + rim)], [z0, z1] = [Math.max(-.5, centre[1] - rim), Math.min(H - .5, centre[1] + rim)];
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i]!, z = positions[i + 2]!, d = LATTICE;
      n.set(surface(x - d, z) - surface(x + d, z), 2 * d, surface(x, z - d) - surface(x, z + d)).normalize();
      normals.push(n.x, n.y, n.z);
      // The sheet may be blank under the board, so its edge reads a pixel and a half further out.
      const u = x / size, v = z / size, pull = 1.5 / SCALE;
      const along = u >= x0 && u <= x1 && v >= z0 && v <= z1;
      uv.push((x + 50 + (along ? pull * (Number(u === x1) - Number(u === x0)) : 0)) / sheet, (z + 50 + (along ? pull * (Number(v === z1) - Number(v === z0)) : 0)) / sheet);
    }
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    this.land.geometry.dispose();
    this.land.geometry = g;
    return index.length / 3;
  }

  dispose() {
    this.group.removeFromParent();
    this.land.material.map?.dispose();
    for (const m of [this.land, this.city]) { m.geometry.dispose(); m.material.dispose(); }
  }
}

const BACKDROP_HALF = 7200; // ±7.2 km around focus (covers fast pans & wide zoom-outs)
const BACKDROP_STEP = 400;  // 36 × 36 quads (~2,592 triangles, builds in ~1 ms)
const BACKDROP_DROP = 6;    // let the finer relief draw over it
const COVER_HEX: Record<string, string> = {
  water: '#3d7c8a', pond: '#559179', tidal_flat: '#838f6c', hill: '#5d804c',
  upland: '#829654', lowland_farm: '#96a85c', village: '#9f9968',
  town: '#b09e70', transport_yard: '#958870',
};

type GroundUpload = (mesh: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>) => void;

/**
 * Coarse relief apron shown only while navigating or settling so fast pans and
 * rapid zoom-outs never expose a jagged stair-stepped void against the cream background.
 * Hidden at rest (0 draw calls, 0 triangles on static views).
 */
export class NavigationBackdrop {
  private readonly fallback = new T.MeshBasicMaterial({ vertexColors: true, fog: true, depthWrite: false });
  readonly mesh = new T.Mesh<T.BufferGeometry, T.MeshBasicMaterial | T.MeshStandardMaterial>(new T.BufferGeometry(), this.fallback);
  private centre?: XY;
  private state?: Scene['state'];
  private frame = 0;
  private failed = false;

  constructor(private slice: Slice) {
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = -1;
  }

  private covers(scene: Scene, centre: XY) {
    return this.state === scene.state && this.centre &&
      Math.abs(this.centre[0] - centre[0]) <= 20 && Math.abs(this.centre[1] - centre[1]) <= 20;
  }

  cancel() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** Only start after a complete frame. No paint requests, uploads or swaps while moving. */
  prepare(scene: Scene, centre: XY, stationary: () => boolean, upload: GroundUpload) {
    if (this.failed || this.frame || (this.mesh.material !== this.fallback && this.covers(scene, centre))) return;
    const steps = this.bake(scene, centre);
    const advance = () => {
      this.frame = 0;
      if (!stationary()) return;
      try {
        const ready = this.advanceGround(steps, upload);
        if (!ready) { this.frame = requestAnimationFrame(advance); return; }
        this.clear();
        this.mesh.geometry = ready.geometry;
        this.mesh.material = ready.material;
        this.centre = centre;
        this.state = scene.state;
      } catch (error) {
        // Loss of the optional colour layer must leave the coarse relief usable.
        this.failed = true;
        console.warn('Using coarse navigation ground', error);
      }
    };
    this.frame = requestAnimationFrame(advance);
  }

  private *bake(scene: Scene, centre: XY) {
    const canvas = yield* paintNavigationGround(scene, this.slice, centre[0] * size - BACKDROP_HALF,
      centre[1] * size - BACKDROP_HALF, 2 * BACKDROP_HALF);
    yield;
    return { canvas, centre };
  }

  private advanceGround(steps: ReturnType<NavigationBackdrop['bake']>, upload: GroundUpload) {
    const deadline = performance.now() + 2;
    do {
      const step = steps.next();
      if (!step.done) continue;
      const map = new T.CanvasTexture(step.value.canvas);
      map.colorSpace = T.SRGBColorSpace;
      const candidate = new T.Mesh(this.geometry(step.value.centre, true), new T.MeshStandardMaterial({ map, depthWrite: false }));
      try { upload(candidate); }
      catch (error) {
        candidate.geometry.dispose();
        candidate.material.dispose();
        map.dispose();
        throw error;
      }
      return candidate;
    } while (performance.now() < deadline);
    return undefined;
  }

  private clear() {
    this.mesh.geometry.dispose();
    if (this.mesh.material !== this.fallback) {
      this.mesh.material.map?.dispose();
      this.mesh.material.dispose();
      this.mesh.material = this.fallback;
    }
  }

  /** A cache miss never starts a colour bake on the motion path. */
  ensure(scene: Scene, centre: XY, coversCamera?: (bounds: T.Box3) => boolean) {
    const bounds = this.mesh.geometry.boundingBox;
    if (this.state === scene.state && this.mesh.material !== this.fallback && bounds && coversCamera) {
      if (coversCamera(bounds)) return;
    } else if (this.covers(scene, centre)) return;
    this.clear();
    this.mesh.geometry = this.geometry(centre, false);
    this.state = scene.state;
    this.centre = centre;
  }

  private geometry(centre: XY, mapped: boolean) {
    const cx = centre[0] * size, cz = centre[1] * size;
    const cols = Math.round((BACKDROP_HALF * 2) / BACKDROP_STEP);
    const verts = cols + 1;
    const positions = new Float32Array(verts * verts * 3);
    const colors = new Float32Array(verts * verts * (mapped ? 2 : 3));
    const indices: number[] = [];
    const cover = this.slice.tick.landcover;
    const tint = new T.Color();
    const sunDirX = -2300 / 2835, sunDirY = 1640 / 2835, sunDirZ = -240 / 2835;

    for (let j = 0; j < verts; j++) {
      const z = cz - BACKDROP_HALF + j * BACKDROP_STEP;
      const row = Math.round(z / size);
      for (let i = 0; i < verts; i++) {
        const x = cx - BACKDROP_HALF + i * BACKDROP_STEP;
        const col = Math.round(x / size);
        const y = surface(x, z);
        const k = (j * verts + i) * 3;
        positions[k] = x;
        positions[k + 1] = y - BACKDROP_DROP;
        positions[k + 2] = z;

        if (mapped) {
          const uv = (j * verts + i) * 2;
          colors[uv] = i / cols;
          colors[uv + 1] = 1 - j / cols;
          continue;
        }
        const cls = cover && col >= 0 && row >= 0 && col < W && row < H
          ? landCoverAt(cover, row * W + col) : undefined;
        tint.set(cls && COVER_HEX[cls] ? COVER_HEX[cls]! : wild(x, z));
        // Subtle directional slope shade to match lit terrain without paying for PBR/shadows.
        const d = 80;
        const nx = surface(x - d, z) - surface(x + d, z), ny = 2 * d, nz = surface(x, z - d) - surface(x, z + d);
        const len = Math.hypot(nx, ny, nz) || 1;
        const ndotl = Math.max(0, (nx * sunDirX + ny * sunDirY + nz * sunDirZ) / len);
        tint.multiplyScalar(.76 + .32 * ndotl);
        colors[k] = tint.r;
        colors[k + 1] = tint.g;
        colors[k + 2] = tint.b;
      }
    }
    for (let j = 0; j < cols; j++) {
      for (let i = 0; i < cols; i++) {
        const a = j * verts + i, b = a + 1, c = a + verts, d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(positions, 3));
    g.setIndex(indices);
    if (mapped) {
      g.setAttribute('uv', new T.BufferAttribute(colors, 2));
      g.computeVertexNormals();
      g.computeBoundingBox();
    } else g.setAttribute('color', new T.BufferAttribute(colors, 3));
    return g;
  }

  dispose() {
    this.cancel();
    this.mesh.removeFromParent();
    this.clear();
    this.fallback.dispose();
  }
}
