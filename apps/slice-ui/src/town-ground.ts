import { cellsOfRuns, netLand, sumLand, zoneBuiltM2, type GameState, type Slice } from '@sz/sim-core';

/** Floor per m² of land above which a zone is drawn as blocks (city-building.md, "Height from density"). */
export const DENSE = 1.5;

/** Each zone's floor space and the net land of its formed cells. */
function floorAndLand(s: GameState, slice: Slice): [id: number, floor: number, land: number][] {
  const land = netLand(s, slice.startNetwork), formed = new Set(cellsOfRuns(s.servicedLand, s.grid));
  return s.zones.map(z => [z.id, zoneBuiltM2(s, z.id), sumLand(cellsOfRuns(z.runs, s.grid).filter(c => formed.has(c)), land)]);
}

/** Each zone's floor space over the net land of its formed cells. */
export const zoneDensity = (s: GameState, slice: Slice): Map<number, number> =>
  new Map(floorAndLand(s, slice).map(([id, floor, land]) => [id, floor / Math.max(1, land)]));

/** The same over all the zones together: one dense centre is not yet a dense city. */
export function cityDensity(s: GameState, slice: Slice): number {
  const zones = floorAndLand(s, slice);
  return zones.reduce((n, z) => n + z[1], 0) / Math.max(1, zones.reduce((n, z) => n + z[2], 0));
}

/**
 * How far the city has closed in on a cell, from 0 (open country) to 1 (city-building.md, "Fields give way").
 * It starts once more than 5 of the 24 squares around are built and is complete at 12. Opening roads don't count,
 * so the opening map is all 0. Drawing only: the land keeps its cover and its rules.
 */
export function cityAround(s: GameState): (cell: number) => number {
  const built = new Set([...cellsOfRuns(s.servicedLand, s.grid), ...s.roads]), { width } = s.grid, known = new Map<number, number>();
  return cell => {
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
}
