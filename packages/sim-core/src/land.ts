/**
 * What a road leaves of its own cell (buildings-and-construction §13.4). Derived from the roads, their classes and
 * the start network's `roadWidthM`; never saved. Without widths a road takes its whole cell.
 */
import { roadClasses } from './freight.js';
import { ROAD_CLASSES, type RoadClass } from './params.js';
import type { StartNetwork } from './sites.js';
import type { GameState } from './state.js';
import { liveOrder } from './works.js';

export const CELL_M = 100;
export const CELL_M2 = CELL_M * CELL_M;
/** The m² of a cell that can be zoned, formed and built on. */
export type CellLand = (cell: number) => number;

/** The road cells each road cell joins. Today every pair of touching road cells joins. */
export function roadJoins(cells: { has(cell: number): boolean }, cell: number, width: number): number[] {
  const x = cell % width;
  return [cell - width, cell + width, ...(x > 0 ? [cell - 1] : []), ...(x + 1 < width ? [cell + 1] : [])].filter((n) => cells.has(n));
}

/** The m² a road `w` metres wide takes in a cell where it joins `joins` sides: the middle square and an arm to each side. */
export const roadLandM2 = (w: number, joins: number) => Math.round(w * w + joins * (CELL_M / 2 - w / 2) * w);

/** Every cell's net land. A live road order takes its land when it is committed; `extra` adds roads not yet ordered. */
export function netLand(s: GameState, network: StartNetwork, extra: ReadonlyMap<number, RoadClass> = new Map()): CellLand {
  const classes = roadClasses(s, network);
  const add = (c: number, k: RoadClass) => {
    const now = classes.get(c);
    if (now === undefined || ROAD_CLASSES.indexOf(k) > ROAD_CLASSES.indexOf(now)) classes.set(c, k);
  };
  for (const o of s.worksOrders) if (o.path && liveOrder(o)) for (const p of o.path) add(p.cell, p.class ?? 'street');
  for (const [c, k] of extra) add(c, k);
  const widths = network.roadWidthM;
  return (c) => {
    const k = classes.get(c);
    if (k === undefined) return CELL_M2;
    return widths ? CELL_M2 - roadLandM2(widths[k], roadJoins(classes, c, s.grid.width).length) : 0;
  };
}
export const sumLand = (cells: readonly number[], land: CellLand) => cells.reduce((n, c) => n + land(c), 0);
