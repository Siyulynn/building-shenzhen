/**
 * Part 7B · Water and banks (docs/design/systems/campaign-water.md).
 * What each kind of water looks like, and where its strokes lie. Everything is keyed to world metres, so a tile, a pan
 * or a reload draws the same water. Paint only: no light, clock, cover rule or picking here.
 */
import type { Pair } from '@sz/spatial';
import { eye } from './campaign-relief.js';
import { noise } from './town-ground.js';

/** Kinds of still water. The painted river has its own strokes, which follow its bends (campaign-river.ts). */
export type WaterRole = 'pond' | 'water' | 'tidal_flat' | 'lake';

type Tone = readonly [number, number, number];
interface Strokes {
  /** One stroke at most starts in each square of this side, in metres. */
  pitch: number;
  /** Share of squares that hold one. Broad patches of water hold more than others. */
  share: number;
  length: Pair;
  /** How far the middle bows out, as a share of the length. */
  bow: number;
  width: number;
  color: string;
}
interface Look {
  /** What the broad patches add to the base colour at their strongest. */
  drift: Tone;
  /** Bank, inner bank, shallows and the line where they meet the surface, from the land inwards. */
  edge: readonly [number, number, number, number];
  strokes: readonly Strokes[];
}

const glint = (alpha: string) => '#e3f2dd' + alpha;
export const WATER: Readonly<Record<WaterRole, Look>> = {
  // Kept water: green, still, a few short marks, and an earthen edge.
  pond: { drift: [7, 6, -4], edge: [0x78854e, 0xc8b478, 0x558477, 0x80ac98],
    strokes: [{ pitch: 32, share: .46, length: [5, 11], bow: 0, width: 1.2, color: glint('40') }] },
  // Open water: wide patches of blue and green, and fewer, longer highlights.
  water: { drift: [-2, 9, 9], edge: [0x78854e, 0xa5ac79, 0x558477, 0x80ac98],
    strokes: [{ pitch: 44, share: .46, length: [15, 38], bow: 0, width: 1.5, color: glint('50') }] },
  // Bare mud: silt with darker damp streaks. No bright shallows, and hardly a glint.
  tidal_flat: { drift: [-11, -9, -4], edge: [0x78854e, 0x8f9068, 0x7d8564, 0x869069],
    strokes: [{ pitch: 27, share: .62, length: [16, 46], bow: .09, width: 2.8, color: '#4a625f66' },
      { pitch: 88, share: .3, length: [5, 9], bow: 0, width: 1.2, color: glint('30') }] },
  lake: { drift: [0, 0, 0], edge: [0, 0, 0, 0],
    strokes: [{ pitch: 26, share: .4, length: [5, 12], bow: 0, width: 1.2, color: glint('38') }] },
};

const ease = (t: number) => t * t * (3 - 2 * t);
/** Smooth noise with bumps about `span` metres across, from -1 to 1. */
function patch(x: number, z: number, span: number, seed: number) {
  const u = x / span, v = z / span, i = Math.floor(u), j = Math.floor(v), s = ease(u - i), t = ease(v - j);
  const at = (a: number, b: number) => noise(i + a + seed, j + b - seed);
  return 2 * ((at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t) - 1;
}
/** Broad light and dark on a surface, from about -1 to 1. It says nothing about depth. */
export const drift = (x: number, z: number) => .65 * patch(x, z, 230, 811) + .35 * patch(x, z, 74, 277);

/** The way level strokes run: straight across the picture, which never turns. */
const run = Math.hypot(eye[0], eye[2]);
export const LEVEL: Pair = [eye[2] / run, -eye[0] / run];

export interface Mark { strokes: number; line: readonly [Pair, Pair, Pair] }
/** The farthest a stroke reaches from where it starts, in metres. */
export const MARK_REACH = 50;

/**
 * Strokes on one kind of water that may touch a rectangle. Each is kept or dropped whole by `clear`, asked at points
 * along it, so none is cut short at a bank and neighbouring tiles agree about it.
 */
export function marksIn(role: WaterRole, [left, top, w, h]: readonly [number, number, number, number],
  clear: (x: number, z: number) => boolean): Mark[] {
  const out: Mark[] = [], [ax, az] = LEVEL;
  for (const [n, k] of WATER[role].strokes.entries()) {
    const seed = 1009 * (n + 1) + role.length * 131;
    for (let j = Math.floor((top - MARK_REACH) / k.pitch); j * k.pitch < top + h + MARK_REACH; j++) {
      for (let i = Math.floor((left - MARK_REACH) / k.pitch); i * k.pitch < left + w + MARK_REACH; i++) {
        const x = (i + noise(i + seed, j)) * k.pitch, z = (j + noise(i, j + seed)) * k.pitch;
        if (noise(i - seed, j + seed) > k.share * (1 + .8 * drift(z, x))) continue;
        if (!clear(x, z)) continue;
        const half = (k.length[0] + (k.length[1] - k.length[0]) * noise(j + seed, i)) / 2;
        const tilt = .12 * (noise(j, i - seed) - .5), side = 2 * half * k.bow * (noise(j - seed, i) < .5 ? -2 : 2);
        const dx = (ax - az * tilt) * half, dz = (az + ax * tilt) * half;
        const a: Pair = [x - dx, z - dz], b: Pair = [x - az * side, z + ax * side], c: Pair = [x + dx, z + dz];
        const at = (t: number): Pair => [0, 1].map(q => (1 - t) ** 2 * a[q]! + 2 * t * (1 - t) * b[q]! + t * t * c[q]!) as unknown as Pair;
        if ([0, .25, .5, .75, 1].every(t => clear(...at(t)))) out.push({ strokes: n, line: [a, b, c] });
      }
    }
  }
  return out;
}

export function paintMarks(ctx: CanvasRenderingContext2D, role: WaterRole, marks: readonly Mark[]) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const [n, k] of WATER[role].strokes.entries()) {
    ctx.beginPath();
    for (const { strokes, line: [a, b, c] } of marks) if (strokes === n) {
      ctx.moveTo(...a);
      ctx.quadraticCurveTo(...b, ...c);
    }
    ctx.strokeStyle = k.color;
    ctx.lineWidth = k.width;
    ctx.stroke();
  }
  ctx.restore();
}
