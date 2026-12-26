/**
 * Land somebody else runs, as the screen shows it (docs/design/systems/semi-independent-zones.md §7): the striped ground
 * with its dashed edge and name, and what the panel says about it. It reads the state and changes nothing.
 */
import {
  cellsOfRuns, floorAt, holderOf, neighbourPace, neighbourWaitsForPower, visitors, type FloorUse, type GameState, type Slice,
} from '@sz/sim-core';
import { cellFromIndex } from '@sz/spatial';
import * as S from './strings.js';
import type { L } from './strings.js';
import type { XY } from './tools.js';
import { areaName, constraintContext, growthContent, isOpenFirm } from './views.js';

export interface NeighbourMark {
  id: string; name: L; cells: readonly number[];
  edges: readonly { cell: number; a: XY; b: XY }[];
  at: XY;                                     // where its name goes, in plan coordinates
}

/** The sides of a set of cells that face out of it, in plan coordinates, each with the cell inside it. */
export function outlineOf(cells: ReadonlySet<number>, W: number): { cell: number; a: XY; b: XY }[] {
  return [...cells].flatMap((cell) => {
    const x = cell % W, y = Math.floor(cell / W);
    const sides: [boolean, XY, XY][] = [[!cells.has(cell - W), [x, y], [x + 1, y]], [!cells.has(cell + W), [x, y + 1], [x + 1, y + 1]],
      [x === 0 || !cells.has(cell - 1), [x, y], [x, y + 1]], [x === W - 1 || !cells.has(cell + 1), [x + 1, y], [x + 1, y + 1]]];
    return sides.filter(([open]) => open).map(([, a, b]) => ({ cell, a, b }));
  });
}

export const neighbourName = (slice: Slice, id: string): L => slice.tick.neighbours?.find((n) => n.id === id)?.name ?? { zh: id, en: id };

const MARKS = new WeakMap<GameState, readonly NeighbourMark[]>();
export function neighbourMarks(s: GameState, slice: Slice): readonly NeighbourMark[] {
  const known = MARKS.get(s);
  if (known) return known;
  const marks = (s.neighbours ?? []).map((n): NeighbourMark => {
    const cells = cellsOfRuns(n.runs, s.grid);
    let x = 0, y = 0;
    for (const c of cells) { const [cx, cy] = cellFromIndex(c, s.grid); x += cx + .5; y += cy + .5; }
    return { id: n.id, name: neighbourName(slice, n.id), cells, edges: outlineOf(new Set(cells), s.grid.width),
      at: [x / Math.max(1, cells.length), y / Math.max(1, cells.length)] };
  });
  MARKS.set(s, marks);
  return marks;
}

export interface NeighbourView {
  name: L; area: L; hectares: number;
  phase: 'planning' | 'preparing' | 'building'; starts?: number;
  here?: L;                                     // its own block under the selected hectare
  floor: { use: L; built: number; building: number }[];
  ground?: { done: number; total: number };     // hectares prepared, of what it will build on
  firms: number; jobs: { filled: number; posted: number };
  streets: number;                              // cells of its own streets still to lay
  noRoad: number;                               // hectares it wants to build on that no road reaches
  powerShort: boolean;                          // a firm is ready to move in and only the city's power is missing
  road?: { done: number; total: number; faster?: number };   // the public road the city asked for
  visitors?: { people: number; jobs: number };
}

export function neighbourView(s: GameState, slice: Slice, cell: number): NeighbourView | undefined {
  const n = holderOf(s, cell);
  if (!n) return undefined;
  const k = constraintContext(s, slice), zones = s.zones.filter((z) => z.owner === n.id), P = slice.params.neighbours?.[n.id];
  const built = zones.filter((z) => z.use !== 'park').flatMap((z) => cellsOfRuns(z.runs, s.grid));
  const ids = new Set(zones.map((z) => z.id)), firms = s.firms.filter((f) => f.zone !== undefined && ids.has(f.zone) && isOpenFirm(f, s.date));
  const here = k.zoneAt.get(cell), roads = k.spatial.roads.component;
  const left = built.filter((c) => !k.served.has(c) && !roads.has(c));
  const v: NeighbourView = {
    name: neighbourName(slice, n.id), area: areaName(s, slice.tick.neighbours?.find((d) => d.id === n.id)?.area ?? 0),
    hectares: cellsOfRuns(n.runs, s.grid).length,
    phase: n.starts === undefined ? 'planning' : s.date < n.starts ? 'preparing' : 'building',
    floor: [...floorAt(s, new Set(built))].filter(([, x]) => x.built + x.building > 0)
      .map(([use, x]: [FloorUse, { built: number; building: number }]) => ({ use: S.FLOOR_USE[use]!, built: x.built, building: x.building })),
    firms: firms.length, jobs: { filled: firms.reduce((t, f) => t + f.staffed, 0), posted: firms.reduce((t, f) => t + f.posted, 0) },
    streets: n.streets.length, noRoad: left.filter((c) => !k.spatial.frontage.has(c)).length,
    powerShort: neighbourWaitsForPower(s, slice.params, growthContent(slice), n),
  };
  if (n.starts !== undefined && v.phase === 'preparing') v.starts = n.starts;
  if (here?.owner === n.id) v.here = here.name as L;
  if (built.length) v.ground = { done: built.filter((c) => k.served.has(c)).length, total: built.filter((c) => k.served.has(c)).length + left.length };
  if (n.publicRoad) {
    const pace = P ? neighbourPace(s, n, P, slice.startNetwork) : 1;
    v.road = { done: n.publicRoad.filter((c) => roads.has(c)).length, total: n.publicRoad.length, ...(pace > 1 ? { faster: pace } : {}) };
  }
  if (n.open !== undefined && s.date >= n.open) v.visitors = visitors(s, slice.params, n);
  return v;
}
