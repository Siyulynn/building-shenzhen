import { describe, expect, it } from 'vitest';
import { planToWorld, SHENZHEN } from '@sz/spatial';
import { streetLamps } from '../src/campaign-lamps.js';
import { currentJoins, roadPieces } from '../src/road-geometry.js';

// A street along row 10 with a side street at column 14, a corner at column 20 and a dead end.
const width = 40, at = (col: number, row: number) => row * width + col;
const cells = [...Array.from({ length: 17 }, (_, i) => at(4 + i, 10)), at(14, 11), at(14, 12), at(20, 11), at(20, 12)];
const links = currentJoins(new Set(cells), width);
const clear = {
  pavement: () => 12, finished: () => true, around: () => 1, open: () => true,
};
const lamps = (over: Partial<typeof clear> & { visible?: number[]; open?: (c: number, x: number, z: number) => boolean } = {}) => {
  const { visible, ...rest } = over;
  return streetLamps({ pieces: roadPieces(links, width, () => 'street', 0, visible ?? links.keys()), links, ...clear, ...rest });
};
const metres = (col: number, row: number) => planToWorld([col, row], SHENZHEN.cell_m);

describe('street lamps', () => {
  it('stand off the pavement, beside the road, with the arm over it', () => {
    const straight = lamps().filter(l => l.cell === at(8, 10));
    const [, middle] = metres(8.5, 10.5);
    expect(straight).toHaveLength(2);
    expect(new Set(straight.map(l => Math.sign(l.at[1] - middle))).size).toBe(2);
    for (const l of straight) {
      const away = l.at[1] - middle;
      expect(Math.abs(away)).toBeGreaterThan(6 + 1.5);
      expect(Math.sign(l.over[1])).toBe(-Math.sign(away));
      expect(Math.hypot(...l.over)).toBeCloseTo(1);
    }
  });

  it('leave junctions and road ends clear', () => {
    const lit = new Set(lamps().map(l => l.cell));
    for (const c of [at(14, 10), at(4, 10), at(14, 12), at(20, 12)]) expect(lit.has(c)).toBe(false);
    expect(lit.has(at(20, 10))).toBe(true);
  });

  it('have one stable identity, whatever part of the road is in view', () => {
    const all = lamps(), byId = new Map(all.map(l => [l.id, l]));
    expect(byId.size).toBe(all.length);
    const part = lamps({ visible: [at(8, 10), at(9, 10)] });
    expect(part).toHaveLength(4);
    for (const l of part) expect(byId.get(l.id)).toEqual(l);
  });

  it('move a little for a door or drive, or are left out', () => {
    const first = lamps().find(l => l.cell === at(8, 10))!;
    const near = (r: number) => (_: number, x: number, z: number) => Math.hypot(x - first.at[0], z - first.at[1]) > r;
    const moved = lamps({ open: near(3) }).find(l => l.id === first.id)!;
    expect(Math.hypot(moved.at[0] - first.at[0], moved.at[1] - first.at[1])).toBeCloseTo(6);
    expect(lamps({ open: near(9) }).some(l => l.id === first.id)).toBe(false);
  });

  it('keep off unfinished roads and roads through open country', () => {
    expect(lamps({ finished: () => false })).toEqual([]);
    expect(lamps({ around: () => .1 })).toEqual([]);
  });
});
