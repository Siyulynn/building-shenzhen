import type { Pair } from '@sz/spatial';
import { SurfaceRole, type SurfaceWriter } from './campaign-surfaces.js';
import type { LivePlot } from './live-city.js';

/** One paint instruction for ground that several buildings already share. Never a route, an exclusion or a claim. */
export interface GroundGroup {
  /** Stable owner and purpose, such as `court:138205`. */
  readonly id: string;
  readonly cell: number;
  readonly kind: 'court' | 'yard';
  /** The buildings whose own approach is in `paving`. Their generic foot traces give way. */
  readonly plots: readonly LivePlot[];
  /** Pieces the frontage layout accepted, by reference. */
  readonly paving: readonly Pair[][];
  /** Bare worn ground beside them: a court's trodden edge, a yard's packed working ground. */
  readonly margins: readonly Pair[][];
  /** A court's grass, in the corners its walks leave. */
  readonly planted: readonly Pair[][];
}

/** Widest worn edge, in metres. Where it does not fit, half of it is tried once. */
export const MARGIN = 2;

/**
 * Worn earth along both long sides of a paved piece, and round all four of a square one. Each side stands alone:
 * a wall or a road beside one leaves the others. Corners of a square are left square by the two longer strips.
 */
export function wornEdges(piece: readonly Pair[], clear: (shape: Pair[]) => boolean): Pair[][] {
  const [a, b, , d] = piece;
  if (piece.length !== 4 || !a || !b || !d) return [];
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]), l = Math.hypot(d[0] - a[0], d[1] - a[1]);
  if (!(w > 0) || !(l > 0)) return [];
  const ux = (b[0] - a[0]) / w, uz = (b[1] - a[1]) / w, vx = (d[0] - a[0]) / l, vz = (d[1] - a[1]) / l;
  const box = (x0: number, z0: number, x1: number, z1: number): Pair[] =>
    ([[x0, z0], [x1, z0], [x1, z1], [x0, z1]] as const).map(([x, z]) => [a[0] + ux * x + vx * z, a[1] + uz * x + vz * z]);
  const square = Math.abs(w - l) < 1;
  const sides: ((m: number) => Pair[])[] = [];
  if (square || l > w) sides.push(m => box(-m, 0, 0, l), m => box(w, 0, w + m, l));
  if (square) sides.push(m => box(-m, -m, w + m, 0), m => box(-m, l, w + m, l + m));
  else if (w >= l) sides.push(m => box(0, -m, w, 0), m => box(0, l, w, l + m));
  return sides.flatMap(side => {
    for (const m of [MARGIN, MARGIN / 2]) {
      const strip = side(m);
      if (clear(strip)) return [strip];
    }
    return [];
  });
}

/** Outer edge of a court's grass from the middle, in metres. The widest that clears the walls is used. */
const LAWNS = [28, 25, 22, 19];
/** Half the paved square, and half a walk. Both keep a worn edge before the grass starts. */
const SQUARE = 9 + MARGIN, WALK = 1.75 + MARGIN / 2;

/**
 * Grass in the corners of a court. A corner is planted only between two finished walks, so a court with a side missing
 * stays open there. `doors` are where the walks start: an ordinary block's door sits off its middle, and so does its walk.
 */
export function courtLawns([x, z]: Pair, doors: readonly Pair[], clear: (shape: Pair[]) => boolean): Pair[][] {
  const walk = new Map<string, number>();
  for (const [u, v] of doors) {
    if (Math.abs(u - x) > Math.abs(v - z)) walk.set(u > x ? 'e' : 'w', v - z);
    else walk.set(v > z ? 's' : 'n', u - x);
  }
  return ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as const).flatMap(([i, j]) => {
    const beside = walk.get(j > 0 ? 's' : 'n'), across = walk.get(i > 0 ? 'e' : 'w');
    if (beside === undefined || across === undefined) return [];
    const u = i * beside + WALK, v = j * across + WALK;
    if (Math.max(u, v) >= SQUARE) return [];
    for (const far of LAWNS) {
      const at = (a: number, b: number): Pair => [x + i * a, z + j * b];
      if (!clear([at(u, v), at(far, v), at(far, far), at(u, far)])) continue;
      return [[at(SQUARE, v), at(far, v), at(far, far), at(u, far), at(u, SQUARE), at(SQUARE, SQUARE)]];
    }
    return [];
  });
}

/** How deep a shed's packed ground may run from its wall, in metres: as far as the next row or the plot's edge allows. */
const YARDS = [14, 12, 7.5 + MARGIN, 7.5];

/** Packed ground along a shed's whole front and on to the shared lane, reaching towards the row behind it. */
export function shedFront(left: number, right: number, front: number, clear: (shape: Pair[]) => boolean): Pair[][] {
  // An annex stands half a metre proud of the wall.
  for (const deep of YARDS) {
    const shape: Pair[] = [[left, front + .5], [right, front + .5], [right, front + deep], [left, front + deep]];
    if (clear(shape)) return [shape];
  }
  return [];
}

/** Buildings whose generic traces are replaced by their group's ground. */
export const treated = (groups: readonly GroundGroup[]) => new Set(groups.flatMap(g => g.plots));

const GROUND = {
  court: { earth: '#b59c70', edge: '#9a805638' },
  yard: { earth: '#a39c8b', edge: '#7f776550' },
} as const;

/** The shared ground, once and under the paving. Opaque fills, so pieces that overlap never show a join. */
export function paintNeighbourhoods(ctx: CanvasRenderingContext2D | undefined, groups: readonly GroundGroup[], scale = .8, writer?: SurfaceWriter) {
  if (writer) for (const g of groups) {
    for (const s of g.margins) writer.polygon(SurfaceRole.Earth, s);
    for (const s of g.planted) writer.polygon(SurfaceRole.Vegetation, s);
  }
  if (!ctx || !groups.length) return;
  const fine = scale >= .4;
  const fill = (shapes: readonly (readonly Pair[])[], color: string, edge: string, width: number) => {
    if (!shapes.length) return;
    ctx.beginPath();
    for (const s of shapes) {
      s.forEach((p, i) => { if (i) ctx.lineTo(...p); else ctx.moveTo(...p); });
      ctx.closePath();
    }
    if (fine) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    ctx.fillStyle = color;
    ctx.fill();
  };
  ctx.save();
  ctx.lineJoin = 'round';
  for (const kind of ['court', 'yard'] as const)
    fill(groups.filter(g => g.kind === kind).flatMap(g => g.margins), GROUND[kind].earth, GROUND[kind].edge, 2.4);
  fill(groups.flatMap(g => g.planted), '#8d9f60', '#a3a06a88', 3);
  ctx.restore();
}
