import { cellsOfRuns, landCoverAt, netLand, sumLand, zoneBuiltM2, type GameState, type Slice } from '@sz/sim-core';
import { landNow } from './land-now.js';

// Scenery is keyed in absolute coordinates, including parcels crossing the window edge.
export function noise(x: number, z: number) {
  let v = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  v = Math.imul(v ^ v >>> 13, 1274126177);
  return ((v ^ v >>> 16) >>> 0) / 4294967296;
}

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

/** Squares the city's reach is measured over: 600 m. */
const REACH = 6;
/** The share of open land taken at which the first field is left idle, and the last. */
const FIRST_IDLE = .05, LAST_IDLE = .35;

/** Each field's own place in the order they are given up, 0 first. */
const patience = (cell: number) => noise(cell, 417);
/** An idle field drawn as bare earth and not rough grass: 37 in 100, none of them among the first to go (ground-1987.md, "Fields left between"). */
export const bareField = (cell: number): boolean => patience(cell) >= .3 && patience(cell) < .67;

/**
 * How far a rice field has gone out of use, from 0 (planted) to 1 (rough grass or bare earth), as the city takes the
 * land near it (city-building.md, "Fields give way"). It reads the share of the farmland and upland within 600 m that
 * the player has formed or paved. Each field gives up at its own share, so they go one by one; zoned ones go first.
 * The market town, villages and opening roads were there among working fields, so they don't count and the opening
 * map is all 0. Drawing only.
 */
export function fieldsIdle(s: GameState, slice: Slice): (cell: number) => number {
  const cover = landNow(s, slice), { width } = s.grid, known = new Map<number, number>();
  if (!cover) return () => 0;
  const taken = new Set([...cellsOfRuns(s.servicedLand, s.grid), ...s.roads]);
  const zoned = new Set(s.zones.filter(z => (!z.protected || z.owner) && z.use !== 'reserve' && z.use !== 'park').flatMap(z => cellsOfRuns(z.runs, s.grid)));
  const share = (cell: number) => {
    let open = 0, lost = 0;
    for (let y = -REACH; y <= REACH; y++) for (let x = -REACH; x <= REACH; x++) {
      const col = cell % width + x, c = cell + y * width + x;
      if (!(x || y) || x * x + y * y > REACH * (REACH + 1) || col < 0 || col >= width) continue;
      const land = landCoverAt(cover, c);
      if (land !== 'lowland_farm' && land !== 'upland') continue;
      open++;
      if (taken.has(c)) lost++;
    }
    return lost / Math.max(1, open);
  };
  return cell => {
    let v = known.get(cell);
    if (v === undefined) {
      const holds = zoned.has(cell) ? 0 : patience(cell) * (LAST_IDLE - FIRST_IDLE);
      v = landCoverAt(cover, cell) === 'lowland_farm' ? Math.min(1, Math.max(0, (share(cell) - FIRST_IDLE - holds) / .06)) : 0;
      known.set(cell, v);
    }
    return v;
  };
}
