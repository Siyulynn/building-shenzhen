import { cellsOfRuns, type GameState } from '@sz/sim-core';

const memo = new WeakMap<GameState, (cell: number) => number>();

/**
 * How far the city has closed in on a cell, from 0 (open country) to 1 (city-building.md, "Fields give way").
 * It starts once more than 5 of the 24 squares around are built and is complete at 12. Opening roads don't count,
 * so the opening map is all 0. Drawing only: the land keeps its cover and its rules.
 */
export function cityAround(s: GameState): (cell: number) => number {
  let at = memo.get(s);
  if (at) return at;
  const built = new Set([...cellsOfRuns(s.servicedLand, s.grid), ...s.roads]), { width } = s.grid, known = new Map<number, number>();
  at = cell => {
    let v = known.get(cell);
    if (v === undefined) {
      let n = 0;
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
        const col = cell % width + x;
        if ((x || y) && col >= 0 && col < width && built.has(cell + y * width + x)) n++;
      }
      known.set(cell, v = Math.min(1, Math.max(0, (n - 5) / 7)));
    }
    return v;
  };
  memo.set(s, at);
  return at;
}
