/**
 * Local ambient shading prototype (docs/design/systems/campaign-3d-bike-nyc-review.md §3).
 *
 * Compares three opt-in local ambient occlusion approaches against the baseline ('none'):
 *  - 'vector': directional wall-base queries excluding the receiver's own shell.
 *  - 'selective': vector walls plus a ground mask between distinct nearby buildings.
 *  - 'patch': reference terrain-relative horizon field for walls and ground.
 * All three affect indirect diffuse light only.
 */
import * as T from 'three';
import type { Pair } from '@sz/spatial';
import { surface } from './campaign-relief.js';
import { storey } from './campaign-houses.js';
import type { LiveCity } from './live-city.js';
import { fabricLayout } from './pilot/fabric.js';
import { turn } from './landmark-sites.js';
import type { Shade } from './campaign-night.js';

export type AmbientMode = 'none' | 'vector' | 'selective' | 'patch';

export interface Occluder {
  readonly id: string;
  readonly centre: Pair;
  readonly yaw: number;
  readonly width: number;
  readonly depth: number;
  /** World-space roof elevation (metres). */
  readonly top: number;
  /** Terrain height under the occluder centre (metres). */
  readonly ground: number;
  /** Terrain-relative height (metres). */
  readonly height: number;
}

const CELL = 32;
const REACH = 28;
/** Minimum indirect light multiplier in the tightest canyon (keeps shadows soft & readable). */
const MIN_OPEN = 0.34;
/** Vertical rise (metres) over which wall-base occlusion tapers back to open sky. */
export const WALL_TAPER_M = 11.0;

/** Patch geometry: 256×256 over 400 m => 1.5625 m per texel, snapped to 6.25 m world anchor. */
export const PATCH_SIZE = 256;
export const PATCH_SPAN_M = 400;
const PATCH_STEP = PATCH_SPAN_M / PATCH_SIZE; // 1.5625 m
const PATCH_PAD_CELLS = 18; // ~28 m apron around patch so off-patch occluders are included
const PATCH_SNAP = PATCH_STEP * 4; // 6.25 m world snap

function footingLevel(x: number, z: number, w: number, d: number, yaw: number) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  let hi = -Infinity;
  for (const u of [-w / 2, w / 2]) for (const v of [-d / 2, d / 2]) {
    const y = surface(x + c * u - s * v, z + s * u + c * v);
    if (y > hi) hi = y;
  }
  return (surface(x, z) + hi) / 2;
}

/** Union of shading receivers and their search radius. Tests use world
 * coordinates so a building outside the camera can still block a ray. */
export class AmbientBounds {
  private left = Infinity;
  private right = -Infinity;
  private north = Infinity;
  private south = -Infinity;

  private expand(x: number, z: number, radius: number) {
    this.left = Math.min(this.left, x - radius);
    this.right = Math.max(this.right, x + radius);
    this.north = Math.min(this.north, z - radius);
    this.south = Math.max(this.south, z + radius);
  }

  include(x: number, z: number, radius: number) {
    // Allow for the quarter-metre ray offset and instance matrix rounding.
    this.expand(x, z, radius + REACH + 1);
  }

  includePatch(focus: Pair) {
    this.expand(focus[0], focus[1], (PATCH_SPAN_M + PATCH_SNAP) / 2);
  }

  overlaps(centre: Pair, radius: number) {
    return centre[0] + radius >= this.left && centre[0] - radius <= this.right &&
      centre[1] + radius >= this.north && centre[1] - radius <= this.south;
  }
}

/** Collect terrain-relative building occluders from the live city + halo (board seams stay continuous). */
export function collectOccluders(city: LiveCity, extra: readonly Shade[] = [], bounds?: AmbientBounds): Occluder[] {
  const src = city.halo ?? city;
  const out: Occluder[] = [];
  for (const h of src.houses) {
    if (bounds && !bounds.overlaps(h.centre, (h.width + h.depth) / 2)) continue;
    const ground = surface(h.centre[0], h.centre[1]);
    const level = footingLevel(h.centre[0], h.centre[1], h.width, h.depth, h.yaw) + 0.2;
    const rise = h.flat ? 0.5 : Math.min(2.8, h.depth * 0.27) * 0.6;
    const height = h.floors * storey + rise;
    out.push({ id: `h:${h.id}`, centre: h.centre, yaw: h.yaw, width: h.width, depth: h.depth, top: level + height, ground, height });
  }
  for (const p of src.plots) {
    if (p.stage === 'yard' || p.stage === 'frame') continue;
    // A full plot span also encloses the offset shell, its annex and the
    // 0.46 m join. Test before layout hashing and the terrain samples.
    if (bounds && !bounds.overlaps(p.centre, Math.max(p.width + p.depth + 1,
      p.tower ? (p.tower.width + p.tower.depth) / 2 : 0))) continue;
    const level = footingLevel(p.centre[0], p.centre[1], p.width, p.depth, p.yaw);
    const ground = surface(p.centre[0], p.centre[1]);
    if (p.form) {
      out.push({ id: `p:${p.id}`, centre: p.centre, yaw: p.yaw, width: p.width, depth: p.depth, top: level + p.height, ground, height: p.height });
      if (p.tower) {
        out.push({ id: `p:${p.id}`, centre: p.centre, yaw: p.yaw, width: p.tower.width, depth: p.tower.depth, top: level + p.tower.height, ground, height: p.tower.height });
      }
      continue;
    }
    const l = fabricLayout(p.id), at = (u: number, v: number) => turn([u, v], -p.yaw, p.centre);
    const c = at(p.width * l.x, p.depth * l.z);
    const w = p.width * l.w, d = p.depth * l.d;
    out.push({ id: `p:${p.id}`, centre: c, yaw: p.yaw, width: w, depth: d, top: level + p.height, ground, height: p.height });
    if (p.stage === 'extended') {
      const front = p.depth * (l.z + l.d / 2), len = p.depth * l.annex, rise = Math.min(3.6, p.height * 0.68);
      out.push({ id: `p:${p.id}`, centre: at(p.width * l.court, front - len / 2 + 0.46), yaw: p.yaw, width: p.width * 0.205, depth: len, top: level + rise, ground, height: rise });
    }
  }
  for (let i = 0; i < extra.length; i++) {
    const s = extra[i]!;
    if (bounds && !bounds.overlaps(s.centre, (s.width + s.depth) / 2)) continue;
    const ground = surface(s.centre[0], s.centre[1]);
    // Conservative illustrative height for non-fabric solids (landmarks/civic blocks) when no explicit top is carried.
    const height = Math.min(28, Math.max(8, Math.min(s.width, s.depth) * 0.65));
    out.push({ id: `x:${i}`, centre: s.centre, yaw: s.yaw, width: s.width, depth: s.depth, top: ground + height, ground, height });
  }
  return out;
}

// ---------- Approach A: Exact Vector Footprint Queries ----------

interface SpatialEntry {
  visited: number;
  readonly o: Occluder;
  readonly cos: number;
  readonly sin: number;
  readonly hw: number;
  readonly hd: number;
  readonly r: number;
}

/** Five outward-hemisphere azimuth offsets (radians) around a wall's outward normal. */
const RAYS = [-1.18, -0.58, 0, 0.58, 1.18].map(a => ({ ca: Math.cos(a), sa: Math.sin(a) }));

/** Analytical 2D ray vs OBB entry distance in [0.25, maxDist], or Infinity on miss. */
function rayObbHit(ox: number, oz: number, dx: number, dz: number, e: SpatialEntry, maxDist: number): number {
  const rx = ox - e.o.centre[0], rz = oz - e.o.centre[1];
  // Quick bounding-circle reject.
  const proj = -(rx * dx + rz * dz);
  if (proj < -e.r || proj > maxDist + e.r) return Infinity;
  const perp = rx * dz - rz * dx;
  if (perp * perp > e.r * e.r) return Infinity;
  // Transform ray into OBB local frame (consistent with LivePlot/OldHouse rotation: world = centre + [c*u - s*v, s*u + c*v]).
  const lx = e.cos * rx + e.sin * rz;
  const lz = -e.sin * rx + e.cos * rz;
  const ldx = e.cos * dx + e.sin * dz;
  const ldz = -e.sin * dx + e.cos * dz;

  let tMin = 0.25, tMax = maxDist;
  if (Math.abs(ldx) < 1e-6) {
    if (Math.abs(lx) > e.hw) return Infinity;
  } else {
    const inv = 1 / ldx;
    let t1 = (-e.hw - lx) * inv, t2 = (e.hw - lx) * inv;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    if (t1 > tMin) tMin = t1;
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return Infinity;
  }
  if (Math.abs(ldz) < 1e-6) {
    if (Math.abs(lz) > e.hd) return Infinity;
  } else {
    const inv = 1 / ldz;
    let t1 = (-e.hd - lz) * inv, t2 = (e.hd - lz) * inv;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    if (t1 > tMin) tMin = t1;
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return Infinity;
  }
  return tMin;
}

export class VectorAmbientIndex {
  private readonly bins = new Map<number, SpatialEntry[]>();
  // An overlapping box may live in several bins. Stamp it once per query.
  private query = 0;
  private readonly candidates: SpatialEntry[] = [];

  constructor(readonly occluders: readonly Occluder[]) {
    for (const o of occluders) {
      const entry: SpatialEntry = {
        o, visited: 0,
        cos: Math.cos(o.yaw),
        sin: Math.sin(o.yaw),
        hw: o.width * 0.5,
        hd: o.depth * 0.5,
        r: Math.hypot(o.width, o.depth) * 0.5,
      };
      const x0 = Math.floor((o.centre[0] - entry.r) / CELL);
      const x1 = Math.floor((o.centre[0] + entry.r) / CELL);
      const z0 = Math.floor((o.centre[1] - entry.r) / CELL);
      const z1 = Math.floor((o.centre[1] + entry.r) / CELL);
      for (let gz = z0; gz <= z1; gz++) for (let gx = x0; gx <= x1; gx++) {
        const key = gx + gz * 65536;
        let list = this.bins.get(key);
        if (!list) this.bins.set(key, list = []);
        list.push(entry);
      }
    }
  }

  /**
   * Compute sky openness in [MIN_OPEN, 1] at an exposed wall base point (x, baseY, z) facing (nx, nz),
   * explicitly ignoring the source shell `ignoreId` so there is zero self-shading.
   */
  wallOpenness(x: number, baseY: number, z: number, nx: number, nz: number, ignoreId: string): number {
    const candidates = this.candidates;
    let count = 0;
    const stamp = ++this.query;
    const x0 = Math.floor((x - REACH) / CELL), x1 = Math.floor((x + REACH) / CELL);
    const z0 = Math.floor((z - REACH) / CELL), z1 = Math.floor((z + REACH) / CELL);
    for (let gz = z0; gz <= z1; gz++) for (let gx = x0; gx <= x1; gx++) {
      const list = this.bins.get(gx + gz * 65536);
      if (!list) continue;
      for (const e of list) {
        if (e.visited === stamp) continue;
        e.visited = stamp;
        if (e.o.top <= baseY + 0.3 || e.o.id === ignoreId) continue;
        const dx = e.o.centre[0] - x, dz = e.o.centre[1] - z;
        // Skip occluders completely behind the wall plane.
        if (dx * nx + dz * nz < -e.r) continue;
        if (dx * dx + dz * dz > (REACH + e.r) * (REACH + e.r)) continue;
        candidates[count++] = e;
      }
    }
    if (!count) return 1;

    // Sample slightly outside the wall plane (0.25 m) along its outward normal.
    const ox = x + nx * 0.25, oz = z + nz * 0.25;
    let sumOpen = 0;
    for (let i = 0; i < RAYS.length; i++) {
      const { ca, sa } = RAYS[i]!;
      const rdx = nx * ca - nz * sa, rdz = nx * sa + nz * ca;
      let maxTan = 0;
      for (let j = 0; j < count; j++) {
        const e = candidates[j]!;
        const d = rayObbHit(ox, oz, rdx, rdz, e, REACH);
        if (d < REACH) {
          const rise = e.o.top - baseY;
          if (rise > 0) {
            const slope = rise / Math.max(1.0, d);
            if (slope > maxTan) maxTan = slope;
          }
        }
      }
      // Sky factor: cos^2(atan(maxTan)) = 1 / (1 + maxTan^2), softened slightly for wide lanes.
      const sky = 1 / (1 + maxTan * maxTan * 0.65);
      sumOpen += sky;
    }
    const avg = sumOpen / RAYS.length;
    return MIN_OPEN + (1 - MIN_OPEN) * avg;
  }
}

// ---------- Approach B: Bounded 256² World-Anchored Local Patch (400 m, 1.5625 m/texel) ----------

export interface AmbientPatch {
  readonly data: Uint8Array;
  readonly size: number;
  /** [westX, northZ, spanM] anchored in world metres. */
  readonly box: readonly [number, number, number];
  readonly low: number;
  readonly rise: number;
  readonly bakeMs: number;
}

const DIRS_8: readonly [number, number, number][] = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, Math.SQRT2], [-1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, -1, Math.SQRT2],
];

/** Reference uses absolute elevations. The selective pass only needs shell IDs and relative heights. */
function rasterize(occluders: readonly Occluder[], padX0: number, padZ0: number, full: number,
  roof: Float32Array, occupied: Uint8Array | Uint32Array, ids?: Map<string, number>) {
  const padMaxX = padX0 + full * PATCH_STEP;
  const padMaxZ = padZ0 + full * PATCH_STEP;

  for (const o of occluders) {
    const r = Math.hypot(o.width, o.depth) * 0.5;
    if (o.centre[0] + r < padX0 || o.centre[0] - r > padMaxX || o.centre[1] + r < padZ0 || o.centre[1] - r > padMaxZ) continue;
    const id = ids ? (ids.get(o.id) ?? ids.size + 1) : 1;
    ids?.set(o.id, id);
    const elevation = ids ? o.height : o.top;
    const iMin = Math.max(0, Math.floor((o.centre[0] - r - padX0) / PATCH_STEP));
    const iMax = Math.min(full - 1, Math.floor((o.centre[0] + r - padX0) / PATCH_STEP));
    const jMin = Math.max(0, Math.floor((o.centre[1] - r - padZ0) / PATCH_STEP));
    const jMax = Math.min(full - 1, Math.floor((o.centre[1] + r - padZ0) / PATCH_STEP));
    const cos = Math.cos(o.yaw), sin = Math.sin(o.yaw), hw = o.width * 0.5, hd = o.depth * 0.5;
    for (let j = jMin; j <= jMax; j++) {
      const wz = padZ0 + (j + 0.5) * PATCH_STEP - o.centre[1];
      for (let i = iMin; i <= iMax; i++) {
        const wx = padX0 + (i + 0.5) * PATCH_STEP - o.centre[0];
        const u = cos * wx + sin * wz;
        if (Math.abs(u) > hw) continue;
        const v = -sin * wx + cos * wz;
        if (Math.abs(v) > hd) continue;
        const idx = j * full + i;
        if (!occupied[idx] || elevation > roof[idx]!) {
          occupied[idx] = id;
          roof[idx] = Math.max(roof[idx]!, elevation);
        }
      }
    }
  }
}

/** Scan from occupied edges only. A lane must end at a different shell, with
 * two facing hits in at most 12 m. No falloff painted around isolated boxes. */
export function bakeSelectiveGround(occluders: readonly Occluder[], focus: Pair): AmbientPatch | null {
  const start = performance.now();
  const size = PATCH_SIZE, step = PATCH_STEP;
  const x0 = Math.round((focus[0] - PATCH_SPAN_M / 2) / PATCH_SNAP) * PATCH_SNAP;
  const z0 = Math.round((focus[1] - PATCH_SPAN_M / 2) / PATCH_SNAP) * PATCH_SNAP;
  const nearby = occluders.filter(o => {
    const r = Math.hypot(o.width, o.depth) / 2;
    return o.centre[0] + r >= x0 && o.centre[0] - r <= x0 + PATCH_SPAN_M &&
      o.centre[1] + r >= z0 && o.centre[1] - r <= z0 + PATCH_SPAN_M;
  });
  if (nearby.length < 2) return null;
  const shell = new Uint32Array(size * size), height = new Float32Array(shell.length);
  const ids = new Map<string, number>();
  rasterize(nearby, x0, z0, size, height, shell, ids);
  if (ids.size < 2) return null;
  const data = new Uint8Array(shell.length * 4).fill(255);
  let shaded = false;
  // The four forward directions cover each opposing pair once.
  for (const [dx, dz, scale] of DIRS_8) {
    if (dz < 0 || (dz === 0 && dx < 0)) continue;
    const stride = dz * size + dx, pitch = scale * step;
    const limit = Math.ceil(12 / pitch);
    for (let k = 0; k < shell.length; k++) {
      if (!shell[k] || shell[k + stride]) continue;
      const x = k % size;
      for (let n = 2; n <= limit; n++) {
        const end = k + n * stride;
        if (end >= shell.length || x + n * dx < 0 || x + n * dx >= size) break;
        if (!shell[end]) continue;
        if (shell[end] === shell[k]) break;
        const width = (n - 1) * pitch;
        const enclosure = Math.min(1, Math.min(height[k]!, height[end]!) / width);
        const fade = Math.min(1, (12 - width) / 6);
        const light = Math.round(255 * (1 - 0.44 * enclosure * fade));
        if (light < 255) {
          shaded = true;
          for (let j = k + stride; j < end; j += stride) data[4 * j] = Math.min(data[4 * j]!, light);
        }
        break;
      }
    }
  }
  return shaded ? { data, size, box: [x0, z0, PATCH_SPAN_M], low: 0, rise: 1, bakeMs: performance.now() - start } : null;
}

/**
 * Bake a world-metre-anchored 256×256 sky-openness patch covering 400 × 400 m around `focusWorld`.
 * Includes an 18-texel (~28 m) halo so off-patch buildings occlude the patch border cleanly.
 */
export function bakeAmbientPatch(city: LiveCity, focusWorld: Pair, extra: readonly Shade[] = []): AmbientPatch {
  const t0 = performance.now();
  const size = PATCH_SIZE;
  const full = size + PATCH_PAD_CELLS * 2;
  const x0 = Math.round((focusWorld[0] - PATCH_SPAN_M / 2) / PATCH_SNAP) * PATCH_SNAP;
  const z0 = Math.round((focusWorld[1] - PATCH_SPAN_M / 2) / PATCH_SNAP) * PATCH_SNAP;
  const padX0 = x0 - PATCH_PAD_CELLS * PATCH_STEP;
  const padZ0 = z0 - PATCH_PAD_CELLS * PATCH_STEP;
  const ground = new Float32Array(full * full);
  const roof = new Float32Array(full * full);
  const occupied = new Uint8Array(full * full);

  // Sample terrain once on a coarse 4-texel (6.25 m) grid and bilinearly fill to keep terrain cost low.
  const coarseStep = 4;
  const cw = Math.ceil(full / coarseStep) + 1;
  const coarse = new Float32Array(cw * cw);
  for (let cj = 0; cj < cw; cj++) {
    const wz = padZ0 + (cj * coarseStep + 0.5) * PATCH_STEP;
    for (let ci = 0; ci < cw; ci++) {
      coarse[cj * cw + ci] = surface(padX0 + (ci * coarseStep + 0.5) * PATCH_STEP, wz);
    }
  }
  for (let j = 0; j < full; j++) {
    const fj = j / coarseStep, j0 = Math.floor(fj), tj = fj - j0, j1 = Math.min(cw - 1, j0 + 1);
    for (let i = 0; i < full; i++) {
      const fi = i / coarseStep, i0 = Math.floor(fi), ti = fi - i0, i1 = Math.min(cw - 1, i0 + 1);
      const y = (coarse[j0 * cw + i0]! * (1 - ti) + coarse[j0 * cw + i1]! * ti) * (1 - tj)
        + (coarse[j1 * cw + i0]! * (1 - ti) + coarse[j1 * cw + i1]! * ti) * tj;
      ground[j * full + i] = y;
      roof[j * full + i] = y;
    }
  }

  rasterize(collectOccluders(city, extra), padX0, padZ0, full, roof, occupied);

  // Compute 8-direction horizon openness over the inner 256×256 cells.
  const openGrid = new Float32Array(size * size);
  const maxSteps = 16; // 16 * 1.5625 m = 25 m reach
  for (let j = 0; j < size; j++) {
    const pj = j + PATCH_PAD_CELLS;
    for (let i = 0; i < size; i++) {
      const pi = i + PATCH_PAD_CELLS;
      const pidx = pj * full + pi;
      if (occupied[pidx]) {
        openGrid[j * size + i] = -1; // filled from surrounding open lane texels in second pass
        continue;
      }
      const baseY = ground[pidx]!;
      let sum = 0;
      for (let d = 0; d < 8; d++) {
        const [di, dj, stepScale] = DIRS_8[d]!;
        let maxTan = 0;
        for (let s = 1; s <= maxSteps; s++) {
          const ni = pi + di * s, nj = pj + dj * s;
          const nidx = nj * full + ni;
          if (!occupied[nidx]) continue;
          const rise = roof[nidx]! - baseY;
          if (rise > 0.3) {
            const slope = rise / (s * stepScale * PATCH_STEP);
            if (slope > maxTan) maxTan = slope;
          }
        }
        sum += 1 / (1 + maxTan * maxTan * 0.65);
      }
      openGrid[j * size + i] = MIN_OPEN + (1 - MIN_OPEN) * (sum / 8);
    }
  }

  // Fill occupied cells from immediate open neighbours (2 dilation passes) so bilinear filtering
  // along wall edges reads lane openness instead of black/invalid values.
  const filled = new Float32Array(openGrid);
  for (let pass = 0; pass < 2; pass++) {
    const src = pass === 0 ? openGrid : filled;
    const dst = pass === 0 ? filled : openGrid;
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const idx = j * size + i;
      if (src[idx]! >= 0) { dst[idx] = src[idx]!; continue; }
      let acc = 0, cnt = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ni = i + di, nj = j + dj;
        if (ni < 0 || ni >= size || nj < 0 || nj >= size) continue;
        const v = src[nj * size + ni]!;
        if (v >= 0) { acc += v; cnt++; }
      }
      dst[idx] = cnt ? acc / cnt : -1;
    }
  }

  let lowY = Infinity, highY = -Infinity;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const gy = ground[(j + PATCH_PAD_CELLS) * full + (i + PATCH_PAD_CELLS)]!;
    if (gy < lowY) lowY = gy;
    if (gy > highY) highY = gy;
  }
  const riseY = Math.max(1, highY - lowY);
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const k = j * size + i;
    const v = openGrid[k]! >= 0 ? openGrid[k]! : 0.72;
    const gy = ground[(j + PATCH_PAD_CELLS) * full + (i + PATCH_PAD_CELLS)]!;
    data[4 * k] = Math.max(0, Math.min(255, Math.round(v * 255)));
    data[4 * k + 1] = Math.max(0, Math.min(255, Math.round(((gy - lowY) / riseY) * 255)));
    data[4 * k + 2] = 0;
    data[4 * k + 3] = 255;
  }
  return { data, size, box: [x0, z0, PATCH_SPAN_M], low: lowY, rise: riseY, bakeMs: performance.now() - t0 };
}

// ---------- Indirect-Light Shader Injection (Windows ANGLE Safe, Preserves Evening Emission) ----------

type Hook = (shader: T.WebGLProgramParametersWithUniforms, renderer: T.WebGLRenderer) => void;

/**
 * Inject per-vertex / per-instance `aAo` (approach 'vector') into a MeshStandardMaterial.
 * Modulates ONLY `reflectedLight.indirectDiffuse`, tapered with height above the wall base.
 */
export function applyVectorAmbient(
  mat: T.MeshStandardMaterial,
  opts: { instanced?: boolean; centered?: boolean; wallCoord?: boolean; taperM?: number } = {},
) {
  const prev = mat.onBeforeCompile as Hook;
  const prevKey = mat.customProgramCacheKey?.bind(mat);
  const tag = `vec-ao-${opts.instanced ? 'i' : 'v'}-${opts.wallCoord ? 'w' : 'l'}-v2`;
  const taper = (opts.taperM ?? WALL_TAPER_M).toFixed(1);
  mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ''}|${tag}`;
  mat.onBeforeCompile = ((shader, renderer) => {
    prev?.call(mat, shader, renderer);
    if (opts.instanced) shader.uniforms.szAoOrigin = { value: opts.centered ? 0.5 : 0 };
    const ao = opts.instanced
      ? '(abs(normal.y) > 0.5 ? 1.0 : (abs(normal.z) > 0.5 ? aAo.x : aAo.y))'
      : 'aAo';
    const upExpr = opts.wallCoord
      ? 'aWall.y'
      : opts.instanced
        ? '((position.y + szAoOrigin) * length(instanceMatrix[1].xyz))'
        : '0.0';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${opts.instanced ? 'uniform float szAoOrigin; attribute vec2' : 'attribute float'} aAo;\nvarying float vSzAo;\nvarying float vSzAoUp;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSzAo = ${ao};\nvSzAoUp = ${upExpr};`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vSzAo;\nvarying float vSzAoUp;`)
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>\n{\n  float szAoMix = mix(clamp(vSzAo, 0.3, 1.0), 1.0, smoothstep(0.0, ${taper}, max(vSzAoUp, 0.0)));\n  reflectedLight.indirectDiffuse *= szAoMix;\n}`,
      );
  }) as Hook;
}

/** Shared GPU handle for the selective and reference ground fields. */
export class PatchAmbient {
  private texture = this.makeTex(new Uint8Array([255, 0, 0, 255]), 1);
  readonly uniforms = {
    szAmbMap: { value: this.texture },
    szAmbBox: { value: new T.Vector3(0, 0, 1) },
    szAmbRise: { value: new T.Vector2(0, 1) },
    szAmbOn: { value: 0 },
  };
  private dressed = new WeakSet<T.Material>();

  private makeTex(data: Uint8Array, size: number) {
    const t = new T.DataTexture(data, size, size);
    t.magFilter = t.minFilter = T.LinearFilter;
    t.needsUpdate = true;
    return t;
  }

  update(patch: AmbientPatch | null) {
    this.texture.dispose();
    if (!patch) {
      this.uniforms.szAmbMap.value = this.texture = this.makeTex(new Uint8Array([255, 0, 0, 255]), 1);
      this.uniforms.szAmbBox.value.set(0, 0, 1);
      this.uniforms.szAmbRise.value.set(0, 1);
      this.uniforms.szAmbOn.value = 0;
      return;
    }
    this.uniforms.szAmbMap.value = this.texture = this.makeTex(patch.data, patch.size);
    this.uniforms.szAmbBox.value.set(...patch.box);
    this.uniforms.szAmbRise.value.set(patch.low, patch.rise);
    this.uniforms.szAmbOn.value = 1;
  }

  /** Attach patch indirect-light sampling to all MeshStandardMaterials under `root` (ground, walls, houses). */
  dress(root: T.Object3D, isGround = false) {
    root.traverse(o => {
      if (!(o instanceof T.Mesh)) return;
      const m = o.material;
      if (!(m instanceof T.MeshStandardMaterial) || this.dressed.has(m)) return;
      this.dressed.add(m);
      const prev = m.onBeforeCompile as Hook;
      const prevKey = m.customProgramCacheKey?.bind(m);
      const tag = isGround ? 'patch-ao-ground-v1' : 'patch-ao-wall-v1';
      m.customProgramCacheKey = () => `${prevKey ? prevKey() : ''}|${tag}`;
      m.onBeforeCompile = ((shader, renderer) => {
        prev?.call(m, shader, renderer);
        Object.assign(shader.uniforms, this.uniforms);
        const worldPosExpr = `
          vec4 szAmbPos = vec4(transformed, 1.0);
          vec3 szAmbNrm = objectNormal;
          #ifdef USE_INSTANCING
            szAmbPos = instanceMatrix * szAmbPos;
            szAmbNrm = mat3(instanceMatrix) * szAmbNrm;
          #endif
          vSzAmbWorld = (modelMatrix * szAmbPos).xyz;
          vSzAmbNormal = normalize(mat3(modelMatrix) * szAmbNrm);
        `;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\nvarying vec3 vSzAmbWorld;\nvarying vec3 vSzAmbNormal;`)
          .replace('#include <project_vertex>', `#include <project_vertex>\n{${worldPosExpr}}`);
        // Unconditional texture2D lookup (Windows ANGLE safe), feathered over outer 24 m of patch.
        const offsetM = isGround ? '0.0' : '1.75';
        const taperCode = isGround
          ? 'float szAmbVert = 1.0;'
          : `float szAmbUp = max(0.0, vSzAmbWorld.y - (szAmbRise.x + szAmbSample.g * szAmbRise.y));
  float szAmbVert = (1.0 - smoothstep(0.0, ${WALL_TAPER_M.toFixed(1)}, szAmbUp)) * (1.0 - smoothstep(0.55, 0.85, abs(vSzAmbNormal.y)));`;
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>\nuniform sampler2D szAmbMap;\nuniform vec3 szAmbBox;\nuniform vec2 szAmbRise;\nuniform float szAmbOn;\nvarying vec3 vSzAmbWorld;\nvarying vec3 vSzAmbNormal;`)
          .replace(
            '#include <lights_fragment_end>',
            `#include <lights_fragment_end>\n{\n  vec2 szAmbUv = (vSzAmbWorld.xz + vSzAmbNormal.xz * ${offsetM} - szAmbBox.xy) / szAmbBox.z;\n  vec2 szAmbSample = texture2D(szAmbMap, clamp(szAmbUv, 0.002, 0.998)).rg;\n  float szAmbEdge = min(min(szAmbUv.x, 1.0 - szAmbUv.x), min(szAmbUv.y, 1.0 - szAmbUv.y));\n  float szAmbMask = smoothstep(0.0, 0.06, szAmbEdge) * szAmbOn;\n  ${taperCode}\n  float szAmbFactor = mix(1.0, szAmbSample.r, szAmbMask * szAmbVert);\n  reflectedLight.indirectDiffuse *= szAmbFactor;\n}`,
          );
      }) as Hook;
      m.needsUpdate = true;
    });
  }

  dispose() { this.texture.dispose(); }
}
