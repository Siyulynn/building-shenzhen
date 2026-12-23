import type { Pair } from '@sz/spatial';
import relief from './scenery-relief.json';

// Scenery only (city-building.md R21). Heights shape what is drawn and where a click lands on it;
// the sim's land cover, costs and distances never read them.
export type Height = (x: number, z: number) => number;
export const flat: Height = () => 0;

const { origin: [x0, y0], width, height: rows } = relief as unknown as { origin: Pair; width: number; height: number };
const bytes = Uint8Array.from(atob(relief.data), c => c.charCodeAt(0));
const view = new DataView(bytes.buffer);
const metres = new Float32Array(width * rows), wet = new Uint8Array(width * rows);
for (let i = 0; i < metres.length; i++) {
  const v = view.getInt16(i * 2, true), h = (v >> 1) / 10;
  wet[i] = v & 1;
  // Stretch the low hills, which vanish at city scale, and ease to true height for the peaks.
  metres[i] = 2.4 * h / (1 + h / 640);
}
export const summit = metres.reduce((a, b) => Math.max(a, b), 0);

const clamp = (v: number, n: number) => v < 0 ? 0 : v >= n ? n - 1 : v;
const at = (i: number, j: number) => clamp(j - y0, rows) * width + clamp(i - x0, width);
export const seaOrLake = (i: number, j: number) => wet[at(i, j)] === 1;

// Uniform cubic B-spline: smooth slopes, and it never overshoots the samples.
function spline(x: number, z: number) {
  const u = x / 100, v = z / 100, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j;
  const weights = (k: number) => [(1 - k) ** 3 / 6, (3 * k ** 3 - 6 * k ** 2 + 4) / 6,
    (-3 * k ** 3 + 3 * k ** 2 + 3 * k + 1) / 6, k ** 3 / 6];
  const a = weights(s), b = weights(t);
  let sum = 0;
  for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) sum += a[p]! * b[q]! * metres[at(i + p - 1, j + q - 1)]!;
  return sum;
}

/** Spacing of the drawn surface. Cell edges lie on it, so meshes and ink share vertices. */
export const LATTICE = 25;
const columns = width * 4 + 1, lines = rows * 4 + 1;
const cache = new Float32Array(columns * lines).fill(NaN);
function vertex(i: number, j: number) {
  const p = i - (x0 * 4 - 2), q = j - (y0 * 4 - 2);
  if (p < 0 || q < 0 || p >= columns || q >= lines) return spline(i * LATTICE, j * LATTICE);
  const k = q * columns + p;
  if (Number.isNaN(cache[k]!)) cache[k] = spline(i * LATTICE, j * LATTICE);
  return cache[k]!;
}

/** The drawn surface itself: the same triangles as the board mesh, so nothing floats or sinks. */
export const surface: Height = (x, z) => {
  const u = x / LATTICE, v = z / LATTICE, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j;
  if (!s && !t) return vertex(i, j);
  const b = vertex(i + 1, j), c = vertex(i, j + 1);
  return s + t <= 1 ? vertex(i, j) * (1 - s - t) + b * s + c * t
    : vertex(i + 1, j + 1) * (s + t - 1) + b * (1 - t) + c * (1 - s);
};

/** Slow height for the camera target, so panning over a ridge stays under the cursor. */
export const lookAt: Height = (x, z) => {
  let sum = 0;
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
    sum += spline(x + a * 350, z + b * 350) * (3 - Math.abs(a)) * (3 - Math.abs(b));
  }
  return sum / 81;
};

export function steepness(x: number, z: number) {
  return Math.hypot(surface(x + 50, z) - surface(x - 50, z), surface(x, z + 50) - surface(x, z - 50)) / 100;
}

// Towards the camera, in metres. The view never turns, so what a ridge hides is fixed.
export const eye = [1060, 1560, 2140] as const;
export function behindRidge(x: number, z: number, clearance = 1) {
  const run = Math.hypot(eye[0], eye[2]), rise = eye[1] / run, y = surface(x, z) + clearance;
  for (let d = 10; y + d * rise < summit; d += 10) {
    if (surface(x + eye[0] / run * d, z + eye[2] / run * d) > y + d * rise) return true;
  }
  return false;
}

/** First crossing of a descending ray with the surface. Short steps, so a grazed crest is not skipped. */
export function strike(o: { x: number; y: number; z: number }, d: { x: number; y: number; z: number }, h: Height, top = summit) {
  if (d.y >= 0) return null;
  const run = Math.hypot(d.x, d.z), step = Math.min(6 / (run || 1), 20 / -d.y);
  const over = (t: number) => o.y + d.y * t - h(o.x + d.x * t, o.z + d.z * t);
  let t = (top + 1 - o.y) / d.y;
  const end = (-1 - o.y) / d.y;
  while (t < end && over(t) > 0) t += step;
  let lo = t - step, hi = t;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (over(mid) > 0) lo = mid; else hi = mid;
  }
  return { x: o.x + d.x * hi, y: o.y + d.y * hi, z: o.z + d.z * hi };
}
