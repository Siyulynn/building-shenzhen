// Built-footprint coverage over a cover polygon. A test helper, not a spec: it answers
// "how much of this settlement envelope is under a building?" for the Shenzhenxu baseline and the
// Part 1 acceptance test. No three.js, so it also runs headless in a plain tsx script.
//
// Method: a deterministic raster estimate at 0.5 m sample spacing.
//   - The polygon's bounding box is divided into square cells of `SAMPLE_M` metres; the sample point of
//     each cell is its centre, and every sample counts as SAMPLE_M² m².
//   - Envelope: cells whose centre is inside the polygon (outer ring minus its holes), filled row by row
//     with a scanline (horizontal crossings per row, then spans), minus any `exclude` polygons — used to
//     take a detail mask out of both the numerator and the denominator.
//   - Built: envelope cells whose centre is also inside at least one rotated footprint rectangle
//     (Building x, z, a, w, d). Candidates come from a bucket index of building bounding boxes on a
//     16 m grid, so each sample tests one to a few rectangles.
//   - builtM2 / envelopeM2 uses the same raster for both, so the sampling error largely cancels: the
//     estimate is good to about a sample width along the edges (well under 1% for a village of hectares)
//     and it is exactly reproducible on any machine. Exact polygon union (Clipper-style) is not used.
import type {Poly} from '../src/procgen/geom';

/** Sample spacing of the raster estimate, in metres. */
export const SAMPLE_M = 0.5;
/** Cell size of the spatial bucket over building bounding boxes, in metres. */
const BUCKET_M = 16;
/** Refuse absurd rasters rather than run out of memory; a settlement envelope needs far less. */
const MAX_CELLS = 64_000_000;

/** The four footprint fields the estimate needs; a `Building` from procgen/fabric satisfies this. */
export interface Footprint {
  x: number;
  z: number;
  /** Yaw in radians, w along local x, d along local z (as procgen/fabric places them). */
  a: number;
  w: number;
  d: number;
}

export interface Coverage {
  /** Sampled area of the polygon less any excluded polygons, m². */
  envelopeM2: number;
  /** Sampled area of the union of footprints inside the envelope, m². */
  builtM2: number;
  /** builtM2 / envelopeM2, 0 when the envelope is empty. */
  coverage: number;
}

export interface CoverageOptions {
  /** Sample spacing in metres; defaults to SAMPLE_M (0.5 m). */
  sample?: number;
  /** Polygons subtracted from the envelope before measuring (e.g. a detail mask). */
  exclude?: readonly Poly[];
}

/** True when (x, z) lies inside the rotated rectangle centred at the footprint. */
function inFootprint(b: Footprint, x: number, z: number) {
  const c = Math.cos(b.a), s = Math.sin(b.a);
  const dx = x - b.x, dz = z - b.z;
  // Inverse of the yaw rotation used by procgen/fabric `corners`.
  const u = dx * c + dz * s, v = -dx * s + dz * c;
  return Math.abs(u) <= b.w / 2 && Math.abs(v) <= b.d / 2;
}

/** Mark every sample centre inside `poly` with `bit`; `keep` limits the rows and columns visited. */
function fillPolygon(flags: Uint8Array, cols: number, rows: number, x0: number, z0: number, step: number,
  poly: Poly, bit: number, clear: boolean) {
  const [ax, az, bx, bz] = poly.box;
  const js = Math.max(0, Math.ceil((az - z0) / step - 0.5));
  const je = Math.min(rows - 1, Math.floor((bz - z0) / step - 0.5));
  const xs: number[] = [];
  for (let j = js; j <= je; j++) {
    const z = z0 + (j + 0.5) * step;
    xs.length = 0;
    for (let k = 0; k < poly.rings.length; k++) {
      const ring = poly.rings[k]!;
      for (let i = 0, p = ring.length - 1; i < ring.length; p = i++) {
        const [xi, zi] = ring[i]!, [xp, zp] = ring[p]!;
        if ((zi > z) !== (zp > z)) xs.push((xp - xi) * (z - zi) / (zp - zi) + xi);
      }
    }
    if (!xs.length) continue;
    xs.sort((a, b) => a - b);
    // Even-odd across every ring at once: a hole simply starts another span boundary.
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const from = Math.max(0, Math.ceil((xs[k]! - x0) / step - 0.5));
      const to = Math.min(cols - 1, Math.floor((xs[k + 1]! - x0) / step - 0.5));
      const base = j * cols;
      if (clear) for (let i = from; i <= to; i++) flags[base + i]! &= ~bit;
      else for (let i = from; i <= to; i++) flags[base + i]! |= bit;
    }
  }
}

/**
 * Estimate the built footprint coverage of `buildings` inside the cover polygon `area`.
 * Deterministic: the result depends only on the inputs and `SAMPLE_M`.
 */
export function footprintCoverage(buildings: readonly Footprint[], area: Poly, options: CoverageOptions = {}): Coverage {
  const step = options.sample ?? SAMPLE_M;
  if (!(step > 0)) throw Error('Sample spacing must be positive');
  const [ax, az, bx, bz] = area.box;
  const cols = Math.max(0, Math.ceil((bx - ax) / step)), rows = Math.max(0, Math.ceil((bz - az) / step));
  if (!cols || !rows) return {envelopeM2: 0, builtM2: 0, coverage: 0};
  if (cols * rows > MAX_CELLS) throw Error(`Coverage raster too large: ${cols}×${rows}; raise ` + 'sample spacing');
  const flags = new Uint8Array(cols * rows);
  const ENVELOPE = 1, BUILT = 2;
  fillPolygon(flags, cols, rows, ax, az, step, area, ENVELOPE, false);
  for (const e of options.exclude ?? []) fillPolygon(flags, cols, rows, ax, az, step, e, ENVELOPE, true);

  // Bucket buildings by the 16 m cells their bounding box touches, so a sample tests few rectangles.
  const buckets = new Map<number, number[]>();
  const bcols = Math.max(1, Math.ceil((bx - ax) / BUCKET_M));
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const [idx, b] of buildings.entries()) {
    const c = Math.abs(Math.cos(b.a)), s = Math.abs(Math.sin(b.a));
    const hw = (b.w * c + b.d * s) / 2, hd = (b.w * s + b.d * c) / 2;
    const i0 = Math.max(0, Math.floor((b.x - hw - ax) / BUCKET_M));
    const i1 = Math.min(bcols - 1, Math.floor((b.x + hw - ax) / BUCKET_M));
    const j0 = Math.max(0, Math.floor((b.z - hd - az) / BUCKET_M));
    const j1 = Math.floor((b.z + hd - az) / BUCKET_M);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const key = j * bcols + i;
      const list = buckets.get(key);
      if (list) list.push(idx); else buckets.set(key, [idx]);
    }
    minX = Math.min(minX, b.x - hw); maxX = Math.max(maxX, b.x + hw);
    minZ = Math.min(minZ, b.z - hd); maxZ = Math.max(maxZ, b.z + hd);
  }

  // Only rows and columns that any footprint could touch need a footprint test.
  const is = buildings.length ? Math.max(0, Math.floor((minX - ax) / step - 0.5)) : 0;
  const ie = buildings.length ? Math.min(cols - 1, Math.ceil((maxX - ax) / step - 0.5)) : -1;
  let built = 0;
  if (ie >= is) {
    let key = -1, list: number[] | undefined;
    for (let j = 0; j < rows; j++) {
      const z = az + (j + 0.5) * step;
      if (z < minZ || z > maxZ) continue;
      const base = j * cols, row = Math.floor((z - az) / BUCKET_M) * bcols;
      for (let i = is; i <= ie; i++) {
        if (!(flags[base + i]! & ENVELOPE)) continue;
        if (flags[base + i]! & BUILT) continue;
        const k = row + Math.min(bcols - 1, Math.floor((i + 0.5) * step / BUCKET_M));
        if (k !== key) { key = k; list = buckets.get(k); }
        if (!list) continue;
        const x = ax + (i + 0.5) * step;
        for (const n of list) if (inFootprint(buildings[n]!, x, z)) { flags[base + i]! |= BUILT; built++; break; }
      }
    }
  }

  let envelope = 0;
  for (let k = 0; k < flags.length; k++) if (flags[k]! & ENVELOPE) envelope++;
  const cell = step * step;
  return {envelopeM2: envelope * cell, builtM2: built * cell, coverage: envelope ? built / envelope : 0};
}
