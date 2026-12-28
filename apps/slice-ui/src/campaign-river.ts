import { SurfaceRole, type SurfaceWriter } from './campaign-surfaces.js';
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

export interface Bead { x: number; z: number; half: number }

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

let course: { noise: Noise; lines: Bead[][]; marks: RiverMark[] } | undefined;
/** The ribbon and its strokes. Neither depends on the picture, so they are worked out once. */
export function river(noise: Noise) {
  if (course?.noise !== noise) {
    const lines = beads(noise);
    course = { noise, lines, marks: strokes(lines, noise) };
  }
  return course;
}

/** Bands from the outside in: colour, and metres beyond the water's edge. */
const BANDS = [
  ['#87904f', 9, SurfaceRole.Vegetation], ['#a9a56a', 4.5, SurfaceRole.Earth],
  ['#6b9b8d', 0, SurfaceRole.Water], ['#4d8791', -5, undefined], ['#3d7888', -11, undefined],
] as const;
const reachOf = (half: number, margin: number) => half + margin * Math.min(1, half / 15);

export interface RiverMark { dark: boolean; line: Pair[] }
/** Strokes along the middle band. They follow the bank on each side through a bend and show no direction of flow. */
const STROKES = [{ dark: true, color: '#2a607648', width: 2.2 }, { dark: false, color: '#d2e8dc4c', width: 1.4 }] as const;

function strokes(lines: Bead[][], noise: Noise): RiverMark[] {
  const out: RiverMark[] = [];
  for (const [k, line] of lines.entries()) for (const { dark, width } of STROKES) {
    const seed = 4001 * (k + 1) + (dark ? 97 : 0);
    // Two lanes a side, each walked on its own, so the strokes are broken and never line up across the channel.
    for (const lane of [-.62, -.2, .2, .62]) {
      const key = seed + Math.round(lane * 1000);
      for (let i = 1; i < line.length - 1;) {
        const long = 1 + Math.floor(2.6 * noise(i, key)), gap = 2 + Math.floor((dark ? 9 : 7) * noise(key, i));
        const share = lane + .3 * (noise(i + key, key) - .5), at: Pair[] = [];
        for (let j = i; j <= Math.min(i + long, line.length - 2); j++) {
          const a = line[j - 1]!, b = line[j]!, c = line[j + 1]!, dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz);
          const inner = reachOf(b.half, -11) - width;
          // Too narrow for a stroke, or another reach has already taken this water.
          if (inner < 3 || !l || lines.some((other, m) => m < k && other.some(o => Math.hypot(o.x - b.x, o.z - b.z) < o.half + b.half))) break;
          at.push([b.x - dz / l * inner * share, b.z + dx / l * inner * share]);
        }
        if (at.length > 1) out.push({ dark, line: at });
        i += long + gap;
      }
    }
  }
  return out;
}

/** What the painter must respect: open water already in the record, and decks above the river. */
export interface RiverMasks { open(x: number, z: number): boolean; deck(x: number, z: number): boolean }

/** Bank, shallows and deep water, painted widest first so confluences join without a seam. */
export function paintRivers(ctx: CanvasRenderingContext2D | undefined, left: number, top: number, w: number, h: number, noise: Noise, masks: RiverMasks, writer?: SurfaceWriter) {
  const inside = (x: number, z: number) => x > left - 80 && x < left + w + 80 && z > top - 80 && z < top + h + 80;
  const { lines, marks } = river(noise);
  // Where the river runs out into recorded water, that water carries on alone: no bank is drawn across it.
  const near = lines.map(line => line.filter(({ x, z }) => inside(x, z) && !masks.open(x, z)));
  if (ctx) {
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
  }
  for (const [color, margin, role] of BANDS) {
    if (ctx) ctx.strokeStyle = color;
    else if (role === undefined) continue;
    for (const line of near) for (let i = 1; i < line.length; i++) {
      const a = line[i - 1]!, b = line[i]!, width = 2 * reachOf(b.half, margin);
      // Leaving and re-entering the board leaves a gap in the filtered trace.
      if (width < 1 || Math.hypot(b.x - a.x, b.z - a.z) > 60) continue;
      // The deeper bands only tint the channel. Deck clearance applies to decorative strokes below.
      if (writer && role !== undefined) writer.stroke(role, [[a.x, a.z], [b.x, b.z]], width, 'round');
      if (!ctx) continue;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(a.x, a.z);
      ctx.lineTo(b.x, b.z);
      ctx.stroke();
    }
  }
  if (!ctx) return;
  for (const { dark, color, width } of STROKES) {
    ctx.beginPath();
    for (const m of marks) if (m.dark === dark && m.line.some(p => inside(...p))) {
      const all = m.line.flatMap((p, i): Pair[] => { const q = m.line[i + 1]; return q ? [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]] : [p]; });
      if (all.some(p => masks.open(...p) || masks.deck(...p))) continue;
      m.line.forEach((p, i) => { if (i) ctx.lineTo(...p); else ctx.moveTo(...p); });
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.restore();
}
