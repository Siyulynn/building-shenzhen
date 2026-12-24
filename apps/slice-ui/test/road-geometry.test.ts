import { it, expect } from 'vitest';
import { SHENZHEN } from '@sz/spatial';
import { loadSlice } from '../src/load.js';
import { CLEARANCE, currentJoins, roadPieces, sampleLine, trackJoins } from '../src/road-geometry.js';

it('keeps touching independent routes separate at every level', () => {
  const links = trackJoins([{ kind: 'railway', cells: [11, 12] }, { kind: 'railway', cells: [13, 14] }]);
  for (const level of [-1, 0, 2]) {
    const pieces = roadPieces(links, 10, () => 'street', level);
    expect(pieces.map(p => p.level)).toEqual([level, level, level, level]);
    expect(pieces[1]?.lines).toEqual([[[2.5, 1.5], [2, 1.5]]]);
    expect(pieces[2]?.lines).toEqual([[[3.5, 1.5], [4, 1.5]]]);
  }
  expect(currentJoins(new Set([19, 20]), 10).get(19)).toEqual([]);
});

it('keeps both the cubic control hull and sampled 3D strips inside the owning cells', () => {
  const joins = currentJoins(new Set([11, 12, 22, 23, 33, 34, 35, 44, 47]), 10);
  const all = roadPieces(joins, 10, () => 'street');
  expect(all.some(p => p.lines.length === 3)).toBe(true);
  expect(all.some(p => p.lines[0]?.length === 4)).toBe(true);
  for (const p of all) {
    expect(roadPieces(joins, 10, () => 'street', 0, [p.cell])).toEqual([p]);
    const x = p.cell % 10, y = Math.floor(p.cell / 10);
    for (const line of p.lines) for (const [a, b] of [...line, ...sampleLine(line)]) {
      expect(a).toBeGreaterThanOrEqual(x);
      expect(a).toBeLessThanOrEqual(x + 1);
      expect(b).toBeGreaterThanOrEqual(y);
      expect(b).toBeLessThanOrEqual(y + 1);
    }
  }
});

const W = 1000, at = (x: number, y: number) => y * W + x;
/** Cells along a path of [dx, dy] runs from (20, 20). */
function road(...runs: [number, number][]) {
  const cells = [at(20, 20)];
  let x = 20, y = 20;
  for (const [dx, dy] of runs) for (let i = 0; i < Math.abs(dx + dy); i++) {
    x += Math.sign(dx);
    y += Math.sign(dy);
    cells.push(at(x, y));
  }
  return cells;
}

/** Every cell joins its neighbour at one shared point, and the widest pavement stays on road cells. */
function sound(cells: ReadonlySet<number>) {
  const links = currentJoins(cells, W);
  const pieces = new Map(roadPieces(links, W, () => 'avenue').map(p => [p.cell, p]));
  const tips = (c: number) => pieces.get(c)!.lines.flatMap(l => [l[0], l.at(-1)!]);
  for (const [c, ns] of links) for (const n of ns) {
    const shared = tips(c).filter(p => tips(n).some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6));
    expect(shared.length, `${c % W},${Math.floor(c / W)} to ${n % W},${Math.floor(n / W)}`).toBeGreaterThan(0);
  }
  for (const [c, piece] of pieces) {
    if (links.get(c)!.length !== 2) continue;
    for (const line of piece.lines) {
      const p = sampleLine(line);
      for (let i = 1; i < p.length; i++) {
        const [a, b] = [p[i - 1]!, p[i]!], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 1e-9) continue;
        for (const s of [-1, 1]) {
          const x = (a[0] + b[0]) / 2 - s * CLEARANCE * (b[1] - a[1]) / l, y = (a[1] + b[1]) / 2 + s * CLEARANCE * (b[0] - a[0]) / l;
          expect(cells.has(at(Math.floor(x), Math.floor(y))), `pavement at ${x},${y}`).toBe(true);
        }
      }
    }
  }
  return pieces;
}

it('eases sideways steps into slants without leaving the road cells', () => {
  const shapes: [number, number][][] = [
    [[9, 0], [0, 1], [9, 0]], [[9, 0], [0, 2], [2, 0], [0, 2], [13, 0]], [[4, 0], [0, -1], [3, 0], [0, -1], [6, 0]],
    [[0, 7], [1, 0], [0, 12], [1, 0], [0, 2]], [[8, 0], [0, 1], [5, 0], [0, -1], [8, 0]],
    [[1, 0], [0, 1], [1, 0], [0, 1], [1, 0], [0, 1]], [[-9, 0], [0, 1], [-30, 0], [0, 1], [-3, 0], [0, 9]],
    [[2, 0], [0, 1], [1, 0], [0, 2], [1, 0], [0, 1], [4, 0]], [[1, 0], [0, 1], [1, 0]], [[1, 0], [0, 2], [1, 0]],
  ];
  for (const shape of shapes) sound(new Set(road(...shape)));
  const cells = new Set(road([9, 0], [0, 1], [9, 0]));
  const step = sound(cells);
  // The step spreads over the runs beside it, and the far ends still leave on the centreline.
  expect(step.get(at(26, 20))!.lines.flat().some(([, y]) => y > 20.51)).toBe(true);
  expect(step.get(at(21, 20))!.lines).toEqual([[[22, 20.5], [21, 20.5]]].map(l => expect.arrayContaining(l)));
});

it('leaves straight streets, single corners, junctions and rigid cells alone', () => {
  const grid = new Set([...road([9, 0]), ...road([0, 9]), ...road([9, 0], [0, 9]), ...road([0, 4], [9, 0])]);
  for (const p of sound(grid).values()) for (const [x, y] of p.lines.flat()) {
    expect(Math.abs(x % 1 - .5) < 1e-9 || Math.abs(y % 1 - .5) < 1e-9).toBe(true);
  }
  const cells = road([9, 0], [0, 1], [9, 0]), links = currentJoins(new Set(cells), W);
  const bridge = new Set([at(27, 20)]);
  const piece = roadPieces(links, W, () => 'street', 0, bridge, bridge)[0]!;
  for (const [, y] of piece.lines.flat()) expect(y).toBe(20.5);
});

it('eases the opening west road and railway', () => {
  const slice = loadSlice();
  const opening = slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells);
  const grid = SHENZHEN.width, joins = currentJoins(new Set(opening), grid);
  const off = roadPieces(joins, grid, () => 'street').filter(p => joins.get(p.cell)!.length === 2
    && Math.abs(joins.get(p.cell)![0]! + joins.get(p.cell)![1]! - 2 * p.cell) === 0
    && p.lines.flat().some(([x, y]) => Math.abs(x % 1 - .5) > .03 && Math.abs(y % 1 - .5) > .03));
  expect(off.length).toBeGreaterThan(5);
});
