export type Pair = readonly [number, number];
export interface GridSize { width: number; height: number }
export interface Registration { cell_m: number; origin_top_left: Pair }

export const SHENZHEN = {
  width: 931, height: 686, crs: 'EPSG:32650',
  cell_m: 100, origin_top_left: [164400, 2533900],
} as const;

function validGrid({width, height}: GridSize): boolean {
  return Number.isSafeInteger(width) && width > 0 && Number.isSafeInteger(height) && height > 0
    && Number.isSafeInteger(width * height);
}

function inside(x: number, y: number, grid: GridSize): boolean {
  return x >= 0 && x < grid.width && y >= 0 && y < grid.height;
}

export function cellFromIndex(index: number, grid: GridSize): [number, number] {
  if (!validGrid(grid) || !Number.isInteger(index) || index < 0 || index >= grid.width * grid.height) {
    throw new RangeError('Invalid cell index');
  }
  return [index % grid.width, Math.floor(index / grid.width)];
}

export function cellIndex(x: number, y: number, grid: GridSize): number {
  if (!validGrid(grid) || !Number.isInteger(x) || !Number.isInteger(y) || !inside(x, y, grid)) {
    throw new RangeError('Invalid cell coordinates');
  }
  return y * grid.width + x;
}

export function cellCentrePlan(x: number, y: number): [number, number] {
  return [x + 0.5, y + 0.5];
}

// Plan starts at the NW corner; world starts at the first cell centre.
export function planToWorld([u, v]: Pair, cellM: number): [number, number] {
  return [(u - 0.5) * cellM, (v - 0.5) * cellM];
}

export function worldToPlan([x, z]: Pair, cellM: number): [number, number] {
  return [x / cellM + 0.5, z / cellM + 0.5];
}

export function utmToWorld([e, n]: Pair, {origin_top_left: [west, north], cell_m}: Registration): [number, number] {
  return [e - west - cell_m / 2, north - n - cell_m / 2];
}

export function worldToUtm([x, z]: Pair, {origin_top_left: [west, north], cell_m}: Registration): [number, number] {
  return [west + cell_m / 2 + x, north - cell_m / 2 - z];
}

export function utmBoundsToWorld(
  [west, south, east, north]: readonly [number, number, number, number], registration: Registration,
): [number, number, number, number] {
  return [...utmToWorld([west, north], registration), ...utmToWorld([east, south], registration)];
}

export function pickPlan([u, v]: Pair, grid: GridSize) {
  if (!inside(u, v, grid) || !validGrid(grid)) return null;
  const x = Math.floor(u), y = Math.floor(v);
  return {x, y, index: y * grid.width + x};
}

export function pickWorld(point: Pair, grid: GridSize, cellM: number) {
  if (!Number.isFinite(cellM) || cellM <= 0) return null;
  return pickPlan(worldToPlan(point, cellM), grid);
}
