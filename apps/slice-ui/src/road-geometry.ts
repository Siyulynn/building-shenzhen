import type { Pair } from '@sz/spatial';

type Links = ReadonlyMap<number, readonly number[]>;
export type RoadLine = [Pair, Pair] | [Pair, Pair, Pair, Pair];
export interface RoadPiece {
  cell: number;
  kind: string;
  level: number;
  junction: 'plain';
  /** A two-ended piece has one run of lines. Otherwise there is one line for each join, in order. */
  lines: RoadLine[];
}

/** Half the widest drawn road, in cells. A slant keeps this far inside its own cells. */
export const CLEARANCE = .18;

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

type Cubic = [Pair, Pair, Pair, Pair];
interface Anchor { at: Pair; along: Pair }

const REACH = 6;          // cells of a straight run that ease into one sideways step
const lerp = (a: Pair, b: Pair, t: number): Pair => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function split([a, b, c, d]: Cubic, t: number): [Cubic, Cubic] {
  const ab = lerp(a, b, t), bc = lerp(b, c, t), cd = lerp(c, d, t);
  const l = lerp(ab, bc, t), r = lerp(bc, cd, t), m = lerp(l, r, t);
  return [[a, ab, l, m], [m, r, cd, d]];
}

/** Cut a curve that never turns back at every cell side it crosses. */
function cut(curve: Cubic): Cubic[] {
  const at = (t: number) => split(curve, t)[0][3], stops: number[] = [];
  for (const k of [0, 1] as const) {
    const a = curve[0][k], b = curve[3][k];
    for (let g = Math.floor(Math.min(a, b)) + 1; g < Math.max(a, b) - 1e-9; g++) {
      if (g - Math.min(a, b) < 1e-9) continue;
      let lo = 0, hi = 1;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        if ((at(mid)[k] < g) === (a < b)) lo = mid; else hi = mid;
      }
      stops.push((lo + hi) / 2);
    }
  }
  const parts: Cubic[] = [];
  let rest = curve, from = 0;
  for (const t of stops.sort((a, b) => a - b)) {
    if (t - from < 1e-9) continue;
    const [head, tail] = split(rest, (t - from) / (1 - from));
    // Both cells must own exactly the same point on their shared side.
    const snap = (v: number) => Math.abs(v - Math.round(v)) < 1e-7 ? Math.round(v) : v;
    head[3] = tail[0] = [snap(head[3][0]), snap(head[3][1])];
    parts.push(head);
    rest = tail;
    from = t;
  }
  return [...parts, rest];
}

/** Runs of cells between junctions, ends and rigid cells, including the cell at each end. */
function chains(links: Links, rigid: ReadonlySet<number>) {
  const inner = (c: number) => links.get(c)?.length === 2 && !rigid.has(c);
  const out: number[][] = [];
  for (const [start, ns] of links) if (!inner(start)) for (const first of ns) {
    const chain = [start, first];
    while (inner(chain.at(-1)!) && chain.at(-1) !== start) {
      const c = chain.at(-1)!, before = chain.at(-2)!, next = links.get(c)!.find(n => n !== before);
      if (next === undefined) break;
      chain.push(next);
    }
    if (chain[0]! < chain.at(-1)! && chain.length > 3) out.push(chain);
  }
  return out;
}

/**
 * A road that runs straight, steps sideways by one or two cells and runs on is a slant on a coarse
 * grid. Ease each such step along the runs beside it. Single corners, junctions and straight
 * streets keep their centrelines, and the pavement never leaves the road's own cells.
 */
function slants(links: Links, width: number, rigid: ReadonlySet<number>) {
  const eased = new Map<number, RoadLine[]>();
  const centre = (c: number): Pair => [c % width + .5, Math.floor(c / width) + .5];
  for (const chain of chains(links, rigid)) {
    // Straight runs as [first index, last index] in the chain. Neighbouring runs share their corner cell.
    const runs: [number, number][] = [];
    for (let i = 1; i < chain.length; i++) {
      const run = runs.at(-1);
      if (run && chain[i]! - chain[i - 1]! === chain[run[1]]! - chain[run[1] - 1]!) run[1] = i;
      else runs.push([i - 1, i]);
    }
    const heading = (r: number) => chain[runs[r]![1]]! - chain[runs[r]![0]]! > 0 ? 1 : -1;
    const steps = (r: number) => runs[r]![1] - runs[r]![0];
    // A stretch keeps one heading on each axis, so every turn undoes the one before it.
    for (let a = 0; a < runs.length - 2;) {
      let b = a + 1;
      while (b + 1 < runs.length && heading(b + 1) === heading(b - 1)) b++;
      const sum = (r: number) => { let n = 0; for (; r <= b; r += 2) n += steps(r); return n; };
      const odd = sum(a + 1) <= sum(a) ? 1 : 0;
      const risers: number[] = [];
      for (let r = a + 1; r < b; r++) if ((r - a) % 2 === odd && steps(r) <= 2) risers.push(r);
      for (let i = 0; i < risers.length;) {
        let j = i;
        while (risers[j + 1] === risers[j]! + 2 && steps(risers[j]! + 1) <= 2 * REACH) j++;
        ease(risers.slice(i, j + 1));
        i = j + 1;
      }
      a = b;
    }

    function ease(risers: number[]) {
      const first = risers[0]!, last = risers.at(-1)!;
      const unit = (r: number): Pair => {
        const p = centre(chain[runs[r]![0]]!), q = centre(chain[runs[r]![1]]!), n = steps(r);
        return [(q[0] - p[0]) / n, (q[1] - p[1]) / n];
      };
      const go = unit(first - 1), side = unit(first);
      // The far half of a run belongs to its other end when a second step leaves from there.
      const reach = (r: number) => Math.min(REACH, r > 0 && r < runs.length - 1 ? steps(r) / 2 : steps(r) - .5);
      const start = centre(chain[runs[first]![0]]!), end = centre(chain[runs[last]![1]]!);
      const before = reach(first - 1), after = reach(last + 1);
      const anchors: Anchor[] = [{ at: [start[0] - go[0] * before, start[1] - go[1] * before], along: go }];
      for (const [i, r] of risers.entries()) {
        const at = lerp(centre(chain[runs[r]![0]]!), centre(chain[runs[r]![1]]!), .5);
        const near = [i ? steps(r - 1) : before, i < risers.length - 1 ? steps(r + 1) : after];
        // Steep enough to pass between the two inside corners at full pavement width.
        const slope = steps(r) === 2 ? 1.06 : Math.max(.58, Math.atan2(1, Math.min(...near)));
        const u = Math.cos(slope), v = Math.sin(slope);
        anchors.push({ at, along: [go[0] * u + side[0] * v, go[1] * u + side[1] * v] });
      }
      anchors.push({ at: [end[0] + go[0] * after, end[1] + go[1] * after], along: go });
      const own = new Set(chain), found = new Map<number, RoadLine[]>();
      for (let i = 1; i < anchors.length; i++) {
        const p = anchors[i - 1]!, q = anchors[i]!;
        const run = Math.abs((q.at[0] - p.at[0]) * go[0] + (q.at[1] - p.at[1]) * go[1]);
        const rise = Math.abs((q.at[0] - p.at[0]) * side[0] + (q.at[1] - p.at[1]) * side[1]);
        const handle = ({ along }: Anchor) => Math.min(run / 3 / Math.abs(along[0] * go[0] + along[1] * go[1]),
          rise / Math.max(1e-9, Math.abs(along[0] * side[0] + along[1] * side[1])));
        const h = handle(p), k = handle(q);
        for (const part of cut([p.at, [p.at[0] + p.along[0] * h, p.at[1] + p.along[1] * h],
          [q.at[0] - q.along[0] * k, q.at[1] - q.along[1] * k], q.at])) {
          const mid = split(part, .5)[0][3], cell = Math.floor(mid[1]) * width + Math.floor(mid[0]);
          if (!own.has(cell)) return;
          const list = found.get(cell) ?? [];
          list.push(part);
          found.set(cell, list);
        }
      }
      for (const [cell, lines] of found) {
        // Two steps may share a cell in the middle of a run; each supplies its own half.
        const list = [...eased.get(cell) ?? [], ...lines];
        eased.set(cell, list);
      }
    }
  }
  // Close a cell that an easing curve only partly crosses with a straight remainder.
  for (const [cell, lines] of eased) {
    const ends = links.get(cell)!.map(n => lerp(centre(cell), centre(n), .5));
    const touches = (p: Pair) => lines.some(l => [l[0], l.at(-1)!].some(q => onSide(p, q)));
    const onSide = (p: Pair, q: Pair) => Number.isInteger(p[0])
      ? Math.abs(p[0] - q[0]) < 1e-6 && Math.floor(q[1]) === Math.floor(p[1])
      : Math.abs(p[1] - q[1]) < 1e-6 && Math.floor(q[0]) === Math.floor(p[0]);
    const open = ends.filter(p => !touches(p));
    for (const p of open) {
      const tips = lines.flatMap(l => [l[0], l.at(-1)!]);
      const tip = tips.reduce((x, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(x[0] - p[0], x[1] - p[1]) ? q : x);
      lines.push([tip, p]);
    }
  }
  return eased;
}

/** One level at a time. Only explicit joins affect the path, never the visible subset. */
export function roadPieces(links: Links, width: number, style: (cell: number) => string,
  level = 0, visible: Iterable<number> = links.keys(), rigid: ReadonlySet<number> = new Set()): RoadPiece[] {
  const centre = (c: number): Pair => [c % width + .5, Math.floor(c / width) + .5];
  const eased = slants(links, width, rigid);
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
    if (eased.has(c)) lines = eased.get(c)!;
    else if (ns.length === 2) {
      const a = ends[0]!, b = ends[1]!;
      // A single corner has axial approaches.
      const control = (p: Pair): Pair => [(p[0] + x * 2) / 3, (p[1] + y * 2) / 3];
      lines = ns[0]! + ns[1]! === 2 * c ? [[a, b]] : [[a, control(a), control(b), b]];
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
