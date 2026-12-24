import { it, expect } from 'vitest';
import { currentJoins, roadPieces, sampleLine, trackJoins } from '../src/road-geometry.js';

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
