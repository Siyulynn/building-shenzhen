/**
 * Step B2 (docs/design/systems/campaign-3d-phase-b.md): where street lamps stand. The visible posts and, later, the
 * evening light pools read this one list, so light can never fall where there is no lamp.
 * Drawing only and illustrative: a lamp claims no power supply, cost or date.
 */
import { sampleLine, type Links, type RoadPiece } from './road-geometry.js';
import { planToWorld, SHENZHEN, type Pair } from '@sz/spatial';

export interface Lamp {
  /** Road square, side of the road and place along it. Stable across pans, zooms and reloads. */
  id: string;
  cell: number;
  at: Pair;
  /** Unit vector from the post towards the middle of the road. */
  over: Pair;
}

/** Lamps start where the city has closed in this far on a road (`cityAround`). A road through fields stays dark. */
const TOWN = .3;
/** Outside the walking line, on the shoulder's outer edge. */
const BESIDE = 2.4;
/** Places along a square, one side then the other, so posts alternate every 50 m. */
const STAGGER = [[-1, .25], [1, .75]] as const;

interface Streets {
  pieces: readonly RoadPiece[];
  links: Links;
  /** Paved width at a square, in metres. */
  pavement: (cell: number) => number;
  /** False on earth roads, works, bridges, level crossings and in the traced market. */
  finished: (cell: number) => boolean;
  around: (cell: number) => number;
  /** Is this spot clear of doors, drives, entrances and buildings? */
  open: (cell: number, x: number, z: number) => boolean;
}

/** One owner per lamp: the road square it stands in. Junctions and road ends get none, so turning space stays clear. */
export function streetLamps({ pieces, links, pavement, finished, around, open }: Streets): Lamp[] {
  const out: Lamp[] = [];
  for (const { cell, lines } of pieces) {
    if (links.get(cell)?.length !== 2 || lines.length !== 1 || !finished(cell) || around(cell) < TOWN) continue;
    const points = sampleLine(lines[0]!).map(p => planToWorld(p, SHENZHEN.cell_m));
    const steps = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]));
    const length = steps.reduce((n, l) => n + l, 0);
    for (const [side, share] of STAGGER) {
      // Step a little along the road when a drive or a door is in the way. Otherwise leave this lamp out.
      for (const shift of [0, 6, -6]) {
        let d = length * share + shift, i = 0;
        while (i < steps.length - 1 && d > steps[i]!) d -= steps[i++]!;
        const a = points[i]!, b = points[i + 1]!, l = steps[i]!;
        if (!l) continue;
        const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, off = side * (pavement(cell) / 2 + BESIDE);
        const at: Pair = [a[0] + dx * d - dz * off, a[1] + dz * d + dx * off];
        if (!open(cell, ...at)) continue;
        out.push({ id: `${cell}:${side}`, cell, at, over: [dz * side, -dx * side] });
        break;
      }
    }
  }
  return out;
}
