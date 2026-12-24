/** Mapped roads on the grid (buildings-and-construction §13.5): real connections only, and one line for two carriageways. */
import { expect, it } from 'vitest';
import { pairKey } from '@sz/sim-core';
import { modernRoads, type MappedRoad } from '../src/modernRoads.js';

const W = 50, at = (x: number, y: number) => y * W + x;
const row = (y: number, x0: number, x1: number) => Array.from({ length: x1 - x0 + 1 }, (_, i) => at(x0 + i, y));
const ranks = (cells: number[], r = 3) => new Map(cells.map((c) => [c, r] as const));

it('keeps apart two streets that run side by side, and joins a third that crosses both', () => {
  const roads: MappedRoad[] = [{ c: 'secondary', p: [[1000, 1000], [2000, 1000]] }, { c: 'secondary', p: [[1000, 1100], [2000, 1100]] },
    { c: 'secondary', p: [[1500, 800], [1500, 1300]] }];
  const cells = [...row(10, 10, 20), ...row(11, 10, 20), at(15, 8), at(15, 9), at(15, 12), at(15, 13)];
  const m = modernRoads(roads, ranks(cells, 2), new Set(), W);
  expect(m.folded).toBe(0);
  expect(m.apart.has(pairKey(at(13, 10), at(13, 11)))).toBe(true);
  expect(m.apart.has(pairKey(at(15, 10), at(15, 11)))).toBe(false);
});

it('folds two carriageways into one unbroken line', () => {
  const roads: MappedRoad[] = [{ c: 'primary', p: [[1000, 1035], [2000, 1035]] }, { c: 'primary', p: [[1000, 1065], [2000, 1065]] }];
  const m = modernRoads(roads, ranks([...row(10, 10, 20), ...row(11, 10, 20)]), new Set(), W);
  const column = (x: number) => [10, 11].filter((y) => m.cells.has(at(x, y)));
  for (let x = 10; x <= 20; x++) expect(column(x).length).toBeGreaterThan(0);
  expect(m.folded).toBeGreaterThan(6);
  for (let x = 11; x <= 20; x++) {                               // some cell of each column joins the one before it
    expect(column(x).some((y) => m.cells.has(at(x - 1, y)) && !m.apart.has(pairKey(at(x - 1, y), at(x, y))))).toBe(true);
  }
});
