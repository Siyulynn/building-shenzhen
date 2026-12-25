/**
 * Closed land that opens during a run (docs/design/systems/new-land.md). A closed area is on the map from the start,
 * but the simulation doesn't count it: its people, jobs and houses wait in content/slice/start_1979.yaml's
 * closed_areas. An event's open_area effect brings them all in at once and records that they joined.
 */
import { setRoadClass } from './freight.js';
import { needsBridge, type LandCover } from './landcover.js';
import type { SliceParams } from './params.js';
import type { StartNetwork } from './sites.js';
import { cellsFromRuns, sliceAreaOf, startStocks, type AreasContent, type ClosedArea, type GameState, type StartContent } from './state.js';
import { POP_KINDS, SECTORS } from './enums.js';

export interface NewLand { areas: AreasContent; closed: readonly ClosedArea[]; rights: StartContent['rights']; era: string }

/** Check the closed areas' rows: one for each closed area, and a road that stays on its own dry land. */
export function compileNewLand(areas: AreasContent, start: StartContent, landcover?: LandCover): NewLand {
  const closed = start.closed_areas ?? [];
  const width = areas.grid.width;
  const ids = areas.areas.filter((a) => a.access === 'closed').map((a) => a.id);
  if (closed.length !== ids.length || new Set(closed.map((c) => c.area)).size !== ids.length || closed.some((c) => !ids.includes(c.area))) {
    throw new Error(`start: closed_areas must name each closed area once (${ids.join(', ')})`);
  }
  for (const c of closed) {
    const inside = new Set(cellsFromRuns(areas.areas.find((a) => a.id === c.area)!.runs, width));
    for (const cell of cellsFromRuns(c.road ?? [], width)) {
      const at = `${cell % width},${Math.floor(cell / width)}`;
      if (!inside.has(cell)) throw new Error(`start: closed area ${c.area}'s road leaves it at ${at}`);
      if (landcover && needsBridge(landcover, cell)) throw new Error(`start: closed area ${c.area}'s road is under water at ${at}`);
    }
  }
  return { areas, closed, rights: start.rights, era: start.era };
}

/** Everyone who joined with an opened area, over the run. */
export const joinedPeople = (s: GameState): number => (s.joined ?? []).reduce((n, j) => n + j.people, 0);

/**
 * Open a closed area: it becomes playable, with the people, jobs, houses and old road its row holds. Returns how many
 * people joined, or undefined if it is already open. A save from before the area existed gets it here.
 */
export function openArea(s: GameState, p: SliceParams, land: NewLand, id: number, network?: StartNetwork): number | undefined {
  const rec = land.areas.areas.find((a) => a.id === id), row = land.closed.find((c) => c.area === id);
  if (!rec || !row) throw new Error(`area ${id} is not a closed area`);
  let area = s.areas.find((a) => a.id === id);
  if (area?.access === 'playable') return undefined;
  if (!area) {
    area = sliceAreaOf(rec, land.areas.grid.width);
    s.areas = [...s.areas, area].sort((a, b) => a.id - b.id);
  }
  const era = p.eras.findIndex((e) => e.id === land.era);
  if (era < 0) throw new Error(`start era ${land.era} is not in params.eras`);
  const x = startStocks(area, row, land.rights, era, p);
  area.access = 'playable';
  area.utilities = x.utilities;

  // every list keeps the areas' order, as the start state has it
  const at = new Map(s.areas.map((a, i) => [a.id, i]));
  const inOrder = <T extends { area: number }>(xs: T[], next: (v: T) => number = () => 0): T[] =>
    xs.sort((a, b) => at.get(a.area)! - at.get(b.area)! || next(a) - next(b));
  s.pops = inOrder([...s.pops, ...x.pops], (g) => POP_KINDS.indexOf(g.kind));
  s.labour.baseJobs = inOrder([...s.labour.baseJobs, ...x.baseJobs], (j) => SECTORS.indexOf(j.sector));
  s.blocks = inOrder([...s.blocks, x.block]);
  s.villagePlots = inOrder([...s.villagePlots, x.villagePlot]);
  s.housing = inOrder([...s.housing, x.housing]);

  const roads = new Set([...s.roads, ...(network?.routes ?? []).flatMap((r) => r.cells)]);
  const added = [...cellsFromRuns(row.road ?? [], s.grid.width)].filter((c) => !roads.has(c));
  s.roads = [...s.roads, ...added].sort((a, b) => a - b);
  for (const c of added) setRoadClass(s, c, 'street');

  const people = x.pops.reduce((n, g) => n + g.size, 0);
  s.joined = [...(s.joined ?? []), { area: id, date: s.date, people }];
  return people;
}
