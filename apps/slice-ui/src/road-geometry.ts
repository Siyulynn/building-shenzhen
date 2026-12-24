import type { Pair } from '@sz/spatial';

type Links = ReadonlyMap<number, readonly number[]>;
export type RoadLine = [Pair, Pair] | [Pair, Pair, Pair, Pair];
export interface RoadPiece {
  cell: number;
  kind: string;
  level: number;
  junction: 'plain';
  lines: RoadLine[];
}

/** Replace this adapter when the save records explicit road connections. */
export function currentJoins(cells: ReadonlySet<number>, width: number): Links {
  const links = new Map<number, number[]>();
  for (const c of cells) {
    const neighbours = [c - width, c + width];
    if (c % width > 0) neighbours.push(c - 1);
    if (c % width < width - 1) neighbours.push(c + 1);
    links.set(c, neighbours.filter(n => cells.has(n)));
  }
  return links;
}

/** Rail connections follow the ordered tracks, including when two tracks touch. */
export function trackJoins(routes: readonly { kind: string; cells: readonly number[] }[]): Links {
  const links = new Map<number, number[]>();
  for (const route of routes) if (route.kind === 'railway') {
    route.cells.forEach((c, i, cells) => {
      const ns = links.get(c) ?? [];
      for (const n of [cells[i - 1], cells[i + 1]]) if (n !== undefined && !ns.includes(n)) ns.push(n);
      links.set(c, ns);
    });
  }
  return links;
}

/** One level at a time. Only explicit joins affect the path, never the visible subset. */
export function roadPieces(links: Links, width: number, style: (cell: number) => string,
  level = 0, visible: Iterable<number> = links.keys()): RoadPiece[] {
  const centre = (c: number): Pair => [c % width + .5, Math.floor(c / width) + .5];
  const pieces: RoadPiece[] = [];
  for (const c of visible) {
    const ns = links.get(c);
    if (!ns) continue;
    const origin = centre(c), [x, y] = origin;
    const ends = ns.map((n): Pair => {
      const [a, b] = centre(n);
      return [(x + a) / 2, (y + b) / 2];
    });
    let lines: RoadLine[];
    if (ns.length === 2) {
      const a = ends[0]!, b = ends[1]!;
      // A staircase needs a diagonal tangent. A single corner has axial approaches.
      const control = (i: number, p: Pair, q: Pair): Pair => {
        const n = ns[i]!, other = links.get(n);
        return other?.length === 2 && other.includes(n + c - ns[1 - i]!)
          ? [(2 * p[0] + q[0]) / 3, (2 * p[1] + q[1]) / 3]
          : [(p[0] + x * 2) / 3, (p[1] + y * 2) / 3];
      };
      lines = ns[0]! + ns[1]! === 2 * c ? [[a, b]] : [[a, control(0, a, b), control(1, b, a), b]];
    } else if (ns.length) lines = ends.map(end => [origin, end]);
    else lines = [[[x - .08, y], [x + .08, y]]];
    pieces.push({ cell: c, kind: style(c), level, junction: 'plain', lines });
  }
  return pieces;
}

/** Flatten only curved pieces for the instanced 3D strips. Canvas uses the cubic directly. */
export function sampleLine(line: RoadLine): Pair[] {
  if (line.length === 2) return line;
  const [a, b, c, d] = line;
  return Array.from({ length: 9 }, (_, i): Pair => {
    const t = i / 8, u = 1 - t;
    const at = (k: 0 | 1) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k];
    return [at(0), at(1)];
  });
}
