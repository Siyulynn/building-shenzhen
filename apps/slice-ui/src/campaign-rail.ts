import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SHENZHEN, type Pair } from '@sz/spatial';
import type { Slice } from '@sz/sim-core';
import type { Shade } from './campaign-night.js';
import type { CampaignLod } from './campaign-lod.js';
import { surface, type Height } from './campaign-relief.js';
import type { Scene } from './map.js';
import { Kit } from './pilot/station-kit.js';
import { kit as landmarkParts } from '../../snapshot-3d/src/parts.js';
import { placeDirectory } from './places.js';
import { atMetre, atRow, BED, GRADE, spread, crossings, piers, railLine, railPhase, railWorld, railwayContent, rise, TRACK_GAP, TRAIN, trainsAt } from './railway.js';

// The railway in 3D (docs/design/systems/railway.md). Drawing only: the rules know one track on its squares.
const size = SHENZHEN.cell_m, STEP = 25;
const concrete = '#c9c2b0', shade = '#a39c8b', earth = '#9b8a62', ballast = '#5b534b', iron = '#333d42';
// Luohu's kit includes 34 m of approach on either side of the 32 m truss.
// Its rails sit 3.05 m above the base. Ordinary track sits 1 m above level().
const HALF_SPAN = 50, BED_LIFT = 3.05 - 1;

// P1 remains opt-in in the navigation harness until the motion budget passes.
export const RAIL_PILOT = false;
export const RAIL_PREVIEW = 'rail-preview';

export interface RailScene {
  bridge?: Pair;
  /** The rails' height at any place near the line. */
  level: Height;
  double: boolean;
  /** Rows of the crossings on the level. */
  gates: number[];
  slice: Slice;
}

/** What the trains and the model share, for one state of the city. */
export function railScene(sc: Scene, slice: Slice): RailScene {
  const line = railLine(slice), phase = railPhase(sc.state);
  const bridge = placeDirectory(sc.state, slice).byId.get('luohu-rail-bridge')?.centre;
  const opening = slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells);
  const rows = crossings(slice, new Set([...opening, ...sc.roads]));
  const up = phase.open ? rise(rows) : undefined;
  // The bed evens out the ground's small humps.
  const ground = (row: number) => { const [x, z] = railWorld(atRow(line, row).at); return surface(x, z); };
  const even = new Map<number, number>();
  const knot = (k: number) => {
    let h = even.get(k);
    if (h === undefined) even.set(k, h = Math.max(ground(k / 4), [-3, -2, -1, 0, 1, 2, 3].reduce((n, d) => n + ground((k + d) / 4), 0) / 7));
    return h;
  };
  const level: Height = (_, z) => {
    const row = z / size + .5, k = Math.floor(row * 4), t = row * 4 - k;
    const approach = bridge ? Math.max(0, Math.abs(z - bridge[1]) - HALF_SPAN) : Infinity;
    const lift = Math.max(0, BED_LIFT - approach * GRADE);
    return knot(k) * (1 - t) + knot(k + 1) * t + (up?.lift(row) ?? 0) + lift;
  };
  return { level, double: phase.open, gates: rows.filter(r => !up || up.lift(r) < .5), slice, ...(bridge && { bridge }) };
}

/** Track, bank, viaduct, station and yard within view. */
export function railModel(sc: Scene, rail: RailScene, lod: CampaignLod, station: 'old' | 'works' | 'open', walls?: Shade[], navigationRail = RAIL_PILOT): T.Group {
  const { slice, level, double, gates } = rail, line = railLine(slice), phase = railPhase(sc.state);
  const kit = new Kit(level), rows = crossings(slice, new Set([...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells), ...sc.roads]));
  const own = new Set(slice.startNetwork.routes.filter(r => r.kind === 'railway').flatMap(r => r.cells));
  const spans = phase.works ? rise(rows).spans : [];
  const carried = (row: number) => phase.open && spans.some(([a, b]) => row > a && row < b);
  /** A place beside the line, `off` metres to the east, and the line's bearing there. */
  const beside = (row: number, off: number): { at: Pair; yaw: number } => {
    const p = atRow(line, row), [x, z] = railWorld(p.at);
    return { at: [x + p.along[1] * off, z - p.along[0] * off], yaw: Math.atan2(p.along[0], p.along[1]) };
  };
  const inside = ([x, z]: Pair) => own.has(Math.round(z / size) * SHENZHEN.width + Math.round(x / size));
  const box = (color: string, row: number, off: number, y: number, w: number, h: number, d: number) => {
    const { at: [x, z], yaw } = beside(row, off);
    kit.box(color, x, y, z, w, h, d, yaw);
  };

  // Rails on their bed, a short length at a time so they bend with the line.
  const wide = (row: number) => BED.single + (BED.double - BED.single) * spread(row, double);
  const half = double ? BED.double : BED.single;
  const total = line.metres.at(-1)!;
  const bridge = rail.bridge;
  // The preview uses the exact omissions from this model, including the
  // bridge cut. It covers the finite line in two batches without extra LOD scans.
  const preview = navigationRail ? new Kit(level) : undefined;
  const bed = (a: Pair, b: Pair, width: number, raised: boolean) => {
    const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0], dz = b[1] - a[1], yaw = Math.atan2(dx, dz), length = Math.hypot(dx, dz);
    if (!preview) return;
    if (raised) preview.lay(concrete, x, -.25, z, width, 1.5, length, yaw);
    preview.lay(ballast, x, .72, z, width - (raised ? 2.4 : 0), .07, length, yaw);
    preview.lay('#a8a69b', x, .87, z, width * .52, .07, length, yaw);
  };
  if (bridge && lod.includes(bridge, HALF_SPAN + 6)) {
    const [x, z] = bridge;
    // The painted river climbs with the relief. Pitch the deck, side spans,
    // chords and rails together instead of burying the south end in the bank.
    for (const p of landmarkParts('luohu-rail-bridge')) {
      if (!p.tilt) kit.lay(p.color, x + p.x, p.y - BED_LIFT, z + p.z, p.w, p.h, p.d);
      else {
        // Diagonal braces run along local -Z, with their long axis turned by 90°.
        const run = Math.cos(p.tilt) * p.w, mid = z + p.z;
        const height = Math.sin(p.tilt) * p.w + level(x, mid - run / 2) - level(x, mid + run / 2);
        kit.piece({ ...p, y: p.y - BED_LIFT, w: Math.hypot(run, height), tilt: Math.atan2(height, run) }, x, z, 0);
      }
    }
  } else if (bridge && navigationRail) {
    const [x, z] = bridge;
    for (let d = -HALF_SPAN; d < HALF_SPAN; d += STEP) {
      bed([x, z + d], [x, z + d + STEP], 2 * BED.single, true);
    }
  }
  for (let m = 0; m < total; m += STEP) {
    let p = atMetre(line, m), q = atMetre(line, Math.min(total, m + STEP));
    // The kit owns the sleepers and rails between the two abutments.
    if (bridge) {
      const start = (bridge[1] - HALF_SPAN) / size + .5, end = (bridge[1] + HALF_SPAN) / size + .5;
      if (p.at[1] >= start && q.at[1] <= end) continue;
      if (p.at[1] < start && q.at[1] > start) q = atRow(line, start);
      if (q.at[1] > end && p.at[1] < end) p = atRow(line, end);
    }
    const a = railWorld(p.at), b = railWorld(q.at);
    const row = (p.at[1] + q.at[1]) / 2, up = carried(row);
    if (!lod.includes(a, STEP)) {
      if (navigationRail) bed(a, b, 2 * wide(row), up);
      continue;
    }
    const side = ([x, z]: Pair, along: Pair, off: number): Pair => [x + along[1] * off, z - along[0] * off];
    const strip = (color: string, off: number, y: number, width: number, dash = 0) =>
      kit.stripe(color, side(a, p.along, off), side(b, q.along, off), y, width, dash);
    if (up) strip(concrete, 0, .5, 2 * half);
    strip(ballast, 0, .72, 2 * wide(row) - (up ? 2.4 : 0));
    const [from, to] = [p, q].map(e => TRACK_GAP * spread(e.at[1], double)) as [number, number];
    for (const t of from || to ? [-1, 1] : [0]) {
      const lay = (color: string, off: number, y: number, width: number, dash = 0) =>
        kit.stripe(color, side(a, p.along, t * from + off), side(b, q.along, t * to + off), y, width, dash);
      lay('#b6b4a5', 0, .86, 7.6, 3);
      for (const r of [-1.9, 1.9]) lay(iron, r, 1, .9);
    }
    if (up) {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]) + 1;
      box(concrete, row, 0, -.45, 2 * half - 3, 1.5, length);
      for (const s of [-1, 1]) box('#ded8c8', row, s * (half - .3), .9, .6, 1.5, length);
    }
    const lift = level(0, (row - .5) * size) - Math.min(...[-half, 0, half].map(o => { const s = beside(row, o).at; return surface(...s); }));
    if (!up && lift > .6) {
      // A bank of earth, wider at its foot, down to the ground on both sides.
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]) + 2;
      if (bridge && Math.abs((row - .5) * size - bridge[1]) < HALF_SPAN + BED_LIFT / GRADE) {
        // A horizontal bank would poke through the sleepers on the sloping approach.
        kit.lay(earth, (a[0] + b[0]) / 2, -lift / 2 + .2, (a[1] + b[1]) / 2,
          2 * wide(row) + 1, lift + .8, length, Math.atan2(b[0] - a[0], b[1] - a[1]));
      } else {
        box(earth, row, 0, -lift / 2 + .4, 2 * half + 1, lift, length);
        if (lift > 2) box('#8d8a55', row, 0, -lift * .72, 2 * half + 5, lift * .6, length);
      }
    }
  }

  // The viaduct: piers beside the old track first, then the deck span by span while trains still run below.
  for (const span of spans) {
    const at = piers(span, rows), done = phase.open ? 1 : phase.works;
    for (const [i, row] of at.entries()) {
      const { at: p } = beside(row, 0);
      if ((i + 1) / at.length > done * 1.6) continue;
      // Only the piers and spans actually built in this stage are present in either cut.
      const detail = lod.includes(p, 30);
      if (!detail && !preview) continue;
      const parts = detail ? kit : preview!;
      const base = surface(...p), deck = railwayContent.viaduct.deck_m, top = phase.open ? level(...p) - .6 : base + deck - .6;
      parts.sit(base);
      const { yaw } = beside(row, 0), h = top - base;
      for (const s of [-1, 1]) { const [x, z] = beside(row, s * 8).at; parts.box(concrete, x, h / 2 - 1.4, z, 2, h, 2.4, yaw); }
      parts.box(shade, p[0], h - 1.7, p[1], 20, 1.5, 2.8, yaw);
      const next = at[i + 1];
      if (next !== undefined && !phase.open && (i + 1) / at.length < done * 1.6 - .6) {
        const mid = (row + next) / 2, a = beside(row, 0).at, b = beside(next, 0).at, length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const { at: c, yaw: turn } = beside(mid, 0);
        parts.sit(surface(...c) + deck);
        parts.box(concrete, c[0], -.45, c[1], 2 * BED.double - 3, 1.5, length, turn);
      } else if (detail && !phase.open && i % 3 === 0) {
        // the works' own marks: a stack of beams and a gantry's legs
        const [x, z] = beside(row, 15).at;
        kit.box('#b9ad95', x, 1, z, 3, 2, 14, yaw);
      }
    }
    kit.sit(null);
    preview?.sit(null);
  }

  // A keeper's hut and white posts where a road meets the rails on the level. The booms move with the trains.
  for (const row of gates) {
    if (!lod.includes(beside(row, 0).at, 30)) continue;
    box('#6f5b45', row, 0, 1.02, 2 * half, .12, 15);
    const hut = beside(row - .16, half + 7);
    kit.box('#d8c9a6', ...([hut.at[0], 2, hut.at[1]] as const), 4.2, 3.6, 4.2, hut.yaw);
    kit.box('#8a4a38', hut.at[0], 4.1, hut.at[1], 5.2, .6, 5.2, hut.yaw);
    for (const s of [-1, 1]) box('#f3efe2', row + s * .15, s * (half + 3), 1.5, .7, 2.6, .7);
  }

  /** A siding beside the line, drawn only where it stays on the railway's own squares. */
  const siding = (from: number, to: number, off: number, wagons = 0) => {
    const n = Math.ceil((to - from) * size / 20), step = (to - from) / n;
    const drawn: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = beside(from + i * step, off).at, b = beside(from + (i + 1) * step, off).at;
      if (!lod.includes(a, 25) || ![a, b].every(p => inside([p[0] + Math.sign(off) * 4, p[1]]))) continue;
      kit.stripe(ballast, a, b, .7, 7.4);
      kit.stripe('#a9a595', a, b, .82, 6, 3);
      for (const r of [-1.7, 1.7]) kit.stripe(iron, beside(from + i * step, off + r).at, beside(from + (i + 1) * step, off + r).at, .95, .7);
      drawn.push(from + (i + .5) * step);
    }
    for (const [i, row] of drawn.slice(1, 1 + wagons).entries()) {
      box('#2f3234', row, off, 1.7, 2.6, .9, 14);
      box(['#6d4a38', '#4d5a4a', '#75604a'][i % 3]!, row, off, 3.5, 3.2, 2.8, 13.4);
    }
  };

  // Sungang goods yard: sidings with wagons, and a long shed on the far side.
  const [y0, y1] = railwayContent.yard.rows as [number, number], extra = half + 5;
  siding(y0, y1, -extra, 5);
  siding(y0 + .5, y1 - .5, -extra - 9, 7);
  siding(y0 + .7, y1 - .6, extra, 3);
  for (const row of [351.4, 352.3, 353.2]) {
    const p = beside(row, extra + 15);
    if (!lod.includes(p.at, 60) || !inside([p.at[0] + 6, p.at[1]])) continue;
    box('#b7a587', row, extra + 15, 3, 12, 6, 62);
    box('#6f7472', row, extra + 15, 6.4, 15, .9, 66);
  }

  // Shenzhen station: sidings and platforms, and the two-storey house of the 1970s until the new station's works.
  const [p0, p1] = railwayContent.station.platforms as [number, number], mid = railwayContent.station.row;
  for (const off of [-extra, -extra - 9, -extra - 23]) siding(p0 - .6, p1, off, off === -extra - 23 ? 4 : 0);
  const platform = (off: number, from: number, to: number, roof: boolean) => {
    const n = Math.ceil((to - from) * size / 30), step = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const row = from + (i + .5) * step;
      if (!lod.includes(beside(row, off).at, 30)) continue;
      box('#bdb39c', row, off, .9, 6.4, 1.5, 30.4);
      if (!roof) continue;
      box('#7d8a86', row, off, 6, 7.4, .4, 30.4);
      for (const s of [-.08, .08]) box('#6b7370', row + s, off, 3.7, .5, 4.4, .5);
    }
  };
  platform(half + 4, p0 + .5, p1 - .6, station !== 'open');
  platform(-extra - 16, p0 + .5, p1 - .6, true);
  if (station === 'open' && lod.includes(beside(mid, -20).at, 120)) {
    // The west building and the waiting hall over the tracks. Only their places are sourced; every size is a guess.
    const row = mid, white = '#e6e6e0', dark = '#40576b';
    box(white, row, -12, 13.6, 58, 7.6, 46);
    box(dark, row, -12, 13.8, 58.4, 3.2, 40);
    box('#cfcdc4', row, -12, 17.8, 60, .8, 48);
    for (const s of [-1, 1]) for (const off of [-extra - 16, half + 3.6]) box('#bdb7a8', row + s * .19, off, 5, 1.8, 10, 1.8);
    const west = beside(row, -47);
    walls?.push({ centre: west.at, yaw: -west.yaw, width: 11, depth: 130 });
    box(white, row, -47, 11, 11, 22, 130);
    box(dark, row, -47, 12, 11.6, 11, 112);
    box('#cfcdc4', row, -47, 22.4, 12.6, .8, 132);
  }
  if (station === 'old' && lod.includes(beside(mid, 26).at, 60)) {
    // Size, colours and the side it stands on are guesses; the source gives two small storeys.
    const house = (row: number, w: number, h: number, d: number) => {
      const east = beside(row, 27);
      walls?.push({ centre: east.at, yaw: -east.yaw, width: w, depth: d });
      box('#e3d6b8', row, 27, h / 2 + .6, w, h, d);
      box('#a4553f', row, 27, h + 1, w + 2.4, .8, d + 2.4);
      for (let y = 2.8; y < h; y += 4.2) box('#4d5c60', row, 27, y, w + .5, 1.7, d - 5);
    };
    house(mid, 14, 8.6, 34);
    for (const s of [-1, 1]) house(mid + s * .27, 11, 5, 22);
    box('#b8332a', mid, 34.4, 8.4, .5, 1.5, 12);
    box('#c9bb98', mid, 39, .3, 13, .5, 70);
  }
  const detailed = kit.finish();
  // The model owns the hidden batch so staged cancellation and normal
  // retirement release it with the rails. It never enters the shadow pass.
  if (preview) {
    const extra = preview.finish();
    extra.name = RAIL_PREVIEW;
    extra.visible = false;
    for (const part of extra.children) part.castShadow = false;
    detailed.add(extra);
  }
  return detailed;
}

type Block = readonly [number, number, number, number, number, number, string];
// Facing +z on the rails, longer than they are wide by the real ratio. The livery is a guess from the period's usual one.
const LOCO: readonly Block[] = [
  [0, 1, 0, 3, 1.1, 19, '#24282a'], [0, 2.6, 0, 3.5, 2.4, 20, '#a83a2c'], [0, 3.1, 0, 3.56, .5, 20.04, '#e8d9a8'],
  [0, 4.2, 0, 3.2, .9, 18.6, '#7d2c22'], [0, 3.8, 9.3, 3, 1, 1.5, '#2c3a40'], [0, 3.8, -9.3, 3, 1, 1.5, '#2c3a40'], [0, 4.9, 0, 2, .5, 8, '#4a4f50'],
];
const COACH: readonly Block[] = [
  [0, 1, 0, 2.9, 1, 20, '#24282a'], [0, 2.7, 0, 3.4, 2.7, 22.4, '#2f5d43'], [0, 3.2, 0, 3.46, .9, 20.4, '#26343a'],
  [0, 2.2, 0, 3.45, .22, 22.44, '#d9c169'], [0, 4.3, 0, 3, .6, 22.2, '#8f958f'],
];
function solid(blocks: readonly Block[]) {
  const parts = blocks.map(([x, y, z, w, h, d, hex]) => {
    const g = new T.BoxGeometry(w * 1.15, h, d).translate(x, y, z), c = new T.Color(hex), n = g.getAttribute('position').count;
    g.setAttribute('color', new T.BufferAttribute(Float32Array.from({ length: n * 3 }, (_, i) => c.toArray()[i % 3]!), 3));
    return g;
  });
  const whole = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return whole;
}

const BOOMS = 24;
/** The moving part: trains on the line, and the booms that come down before them. */
export class Trains {
  readonly group = new T.Group();
  private material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
  private paint = new T.MeshStandardMaterial({ color: '#e9e2d2', emissive: '#7a1d14', emissiveIntensity: .5, roughness: .8 });
  private locos = new T.InstancedMesh(solid(LOCO), this.material, 2);
  private coaches = new T.InstancedMesh(solid(COACH), this.material, 2 * TRAIN.coaches);
  private booms = new T.InstancedMesh(new T.BoxGeometry(13, .45, .45).translate(6.5, 0, 0), this.paint, BOOMS);
  private rail: RailScene | undefined;
  private seen = false;
  private pose = new T.Object3D();

  constructor() {
    for (const m of [this.locos, this.coaches, this.booms]) { m.count = 0; m.frustumCulled = false; m.receiveShadow = true; this.group.add(m); }
  }
  /** Whether any of the line is in view, so the clock has a reason to run. */
  get busy() { return this.seen; }

  look(rail: RailScene, lod: CampaignLod) {
    this.rail = rail;
    const line = railLine(rail.slice);
    this.seen = line.points.some(p => lod.includes(railWorld(p), 60));
  }

  step(seconds: number, lod: CampaignLod) {
    if (!this.rail) return;
    const { rail, pose } = this, line = railLine(rail.slice), end = line.metres.at(-1)!;
    const trains = trainsAt(line, seconds, rail.double);
    let coaches = 0, locos = 0, booms = 0;
    const put = (mesh: T.InstancedMesh, i: number, m: number, length: number, side: number, way: number) => {
      if (m < length / 2 || m > end - length / 2) return i;
      const p = atMetre(line, m), off = side * TRACK_GAP * spread(p.at[1], rail.double), [x, z] = railWorld(p.at), px = x + p.along[1] * off, pz = z - p.along[0] * off;
      if (!lod.includes([px, pz], 20)) return i;
      const rises = rail.level(0, z + 8 * p.along[1]) - rail.level(0, z - 8 * p.along[1]);
      pose.position.set(px, rail.level(px, pz) + 1, pz);
      pose.rotation.set(Math.atan2(-rises * way, 16), Math.atan2(p.along[0] * way, p.along[1] * way), 0, 'YXZ');
      pose.scale.setScalar(1);
      pose.updateMatrix();
      mesh.setMatrixAt(i, pose.matrix);
      return i + 1;
    };
    for (const t of trains) {
      const off = t.track ? -1 : 1;
      locos = put(this.locos, locos, t.nose - t.way * TRAIN.loco / 2, TRAIN.loco, off, t.way);
      for (let k = 0; k < TRAIN.coaches; k++)
        coaches = put(this.coaches, coaches, t.nose - t.way * (TRAIN.loco + (k + .5) * TRAIN.coach), TRAIN.coach, off, t.way);
    }
    const half = rail.double ? BED.double : BED.single;
    for (const row of rail.gates) for (const side of [-1, 1]) {
      if (booms >= BOOMS) break;
      const p = atRow(line, row + side * .15), [x, z] = railWorld(p.at), off = side * (half + 3);
      if (!lod.includes([x, z], 40)) continue;
      const here = line.metres[line.points.findIndex(q => q[1] >= row)]!;
      const near = trains.some(t => { const ahead = (here - t.nose) * t.way; return ahead < 140 && ahead > -(railTail + 15); });
      pose.position.set(x + p.along[1] * off, rail.level(x, z) + 2.4, z - p.along[0] * off);
      // the boom lies across its road, which runs over the rails
      pose.rotation.set(0, Math.atan2(p.along[0], p.along[1]) + side * Math.PI / 2, near ? 0 : 1.25, 'YXZ');
      pose.scale.setScalar(1);
      pose.updateMatrix();
      this.booms.setMatrixAt(booms++, pose.matrix);
    }
    this.locos.count = locos; this.coaches.count = coaches; this.booms.count = booms;
    for (const m of [this.locos, this.coaches, this.booms]) m.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.group.removeFromParent();
    for (const m of [this.locos, this.coaches, this.booms]) { m.geometry.dispose(); m.dispose(); }
    this.material.dispose();
    this.paint.dispose();
  }
}
const railTail = TRAIN.loco + TRAIN.coaches * TRAIN.coach;
