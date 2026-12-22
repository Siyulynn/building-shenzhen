import { SHENZHEN, utmToWorld, type Pair } from '@sz/spatial';
import rivers from './scenery-rivers.json';

// Scenery only (city-building.md, R21): lead-status image traces with provisional widths.
// The sim's land cover, costs, bridges and picks never read this file.
export const reaches = rivers.reaches.map(r => ({
  half: r.width_m / 2,
  line: r.line.map(p => utmToWorld(p as unknown as Pair, SHENZHEN)),
}));

const segments = reaches.flatMap(({ half, line }) => line.slice(1).map((b, i) => ({ half, a: line[i]!, b })));

/** Metres from a world point to the nearest water's edge; negative inside the channel. */
export function riverClearance(x: number, z: number): number {
  let best = Infinity;
  for (const { half, a, b } of segments) {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz) - half);
  }
  return best;
}

type Noise = (x: number, z: number) => number;

interface Bead { x: number; z: number; half: number }

// Resample each trace as a smooth ribbon with uneven banks. Where a trace simply stops,
// narrow it out instead of ending on a blunt cap; at a confluence keep the full width.
function beads(noise: Noise): Bead[][] {
  return reaches.map((reach, k) => {
    const { line, half } = reach, points: Pair[] = [line[0]!];
    let from: Pair = line[0]!;
    for (let i = 1; i < line.length; i++) {
      const p = line[i]!, q = line[i + 1];
      const to: Pair = q ? [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] : p;
      const n = Math.max(2, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 12));
      for (let j = 1; j <= n; j++) {
        const t = j / n, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t;
        points.push([a * from[0] + b * p[0] + c * to[0], a * from[1] + b * p[1] + c * to[1]]);
      }
      from = to;
    }
    const open = (p: Pair) => reaches.every((r, m) => m === k
      || r.line.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 150));
    const head = open(points[0]!), tail = open(points.at(-1)!);
    return points.map(([x, z], i) => {
      const run = 12 * Math.min(head ? i : Infinity, tail ? points.length - 1 - i : Infinity);
      const wobble = .92 + .16 * noise(Math.round(x / 60), Math.round(z / 60));
      return { x, z, half: half * wobble * Math.min(1, .08 + run / 320) };
    });
  });
}

/** Bank, shallows and deep water, painted widest first so confluences join without a seam. */
export function paintRivers(ctx: CanvasRenderingContext2D, left: number, top: number, w: number, h: number, noise: Noise) {
  const near = beads(noise).map(line => line.filter(({ x, z }) =>
    x > left - 80 && x < left + w + 80 && z > top - 80 && z < top + h + 80));
  ctx.save();
  ctx.lineCap = 'round';
  for (const [color, margin] of [['#87904f', 9], ['#a9a56a', 4.5], ['#6b9b8d', 0], ['#4d8791', -5],
    ['#3d7888', -11]] as const) {
    ctx.strokeStyle = color;
    for (const line of near) for (let i = 1; i < line.length; i++) {
      const a = line[i - 1]!, b = line[i]!, width = 2 * b.half + 2 * margin * Math.min(1, b.half / 15);
      // Leaving and re-entering the board leaves a gap in the filtered trace.
      if (width < 1 || Math.hypot(b.x - a.x, b.z - a.z) > 60) continue;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(a.x, a.z);
      ctx.lineTo(b.x, b.z);
      ctx.stroke();
    }
  }
  // Sparse glints, keyed to world position like the other water.
  ctx.fillStyle = '#e8f6d747';
  for (const line of near) for (const { x, z, half } of line) for (let k = 0; k < 2; k++) {
    const u = noise(Math.round(x) + k, Math.round(z)) - .5, v = noise(Math.round(z), Math.round(x) + k) - .5;
    ctx.fillRect(x + u * half * 1.2, z + v * half * 1.2, 4 + 8 * Math.abs(u), 1.2);
  }
  ctx.restore();
}
