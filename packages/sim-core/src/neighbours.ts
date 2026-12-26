/**
 * Land inside the city that somebody else runs (docs/design/systems/semi-independent-zones.md). The player can build
 * roads across it and nothing else. It draws its own blocks, lays its own streets, prepares its own land and fills it,
 * with its own money and crews. Its blocks are ordinary zones with `owner` set, so everything that reads zones sees them.
 */
import { LAND_USES, type HousingFor, type LandUse } from './enums.js';
import { addServicedLand } from './fiscal.js';
import { buildableNow } from './fill.js';
import { setLandTier } from './floor.js';
import { setRoadClass } from './freight.js';
import { netLand } from './land.js';
import { ROAD_CLASSES, type NeighbourParams, type RoadClass, type SliceParams } from './params.js';
import type { StartNetwork } from './sites.js';
import type { AreasContent, CellRuns, GameState, LocalizedString, Zone } from './state.js';
import { liveOrder, spatialViews } from './works.js';
import { cellsOfRuns, runsOfCells, setCells } from './zones.js';
import type { YM } from './ym.js';

type Path = [number, number][];
export interface NeighbourBlock { id: string; use: LandUse; housing?: HousingFor; opens?: true; name: LocalizedString; cells: readonly number[] }
/** One record of content/slice/neighbours.yaml, compiled. Content, never state. */
export interface NeighbourDef {
  id: string; area: number; name: LocalizedString; edge: readonly number[]; blocks: readonly NeighbourBlock[];
  streets: readonly number[]; publicRoad: { path: Path; class: RoadClass };
}
/** A neighbour in a run, from the month its area opened. */
export interface Neighbour {
  id: string; joined: YM;
  runs: CellRuns;                 // the land it holds
  starts?: YM;                    // its first month of building; absent until its plan is answered
  streets: number[];              // cells of its own streets still to lay, in order
  publicRoad?: number[];          // the cells of the public road the city asked for
  backed?: true;                  // the city stood behind its park in public
  open?: YM;                      // its park takes visitors from this month
  bank: { land: number; street: number; factories: number; homes: number };   // part-units carried to the next month
}

const line = (path: Path, width: number): number[] => {
  const out: number[] = [];
  path.forEach(([tx, ty], i) => {
    if (i === 0) { out.push(ty * width + tx); return; }
    let [x, y] = path[i - 1]!;
    const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
    if ((dx === 0) === (dy === 0)) throw new Error('neighbours: road waypoints must be distinct and orthogonal');
    while (x !== tx || y !== ty) { x += dx; y += dy; out.push(y * width + x); }
  });
  return out;
};

/** Compile content/slice/neighbours.yaml: blocks lie inside the edge and never overlap, and every one has its params. */
export function compileNeighbours(raw: unknown, areas: AreasContent, p: SliceParams): NeighbourDef[] {
  if (raw === null || raw === undefined) return [];
  if (!Array.isArray(raw)) throw new Error('neighbours: expected a list');
  const W = areas.grid.width, seen = new Set<string>();
  const named = (n: any, at: string): LocalizedString => {
    if (typeof n?.zh !== 'string' || !n.zh || typeof n.en !== 'string' || !n.en) throw new Error(`${at}: name needs zh and en`);
    return { zh: n.zh, en: n.en };
  };
  return raw.map((r: Record<string, any>): NeighbourDef => {
    const at = `neighbours.${r?.id}`;
    if (typeof r?.id !== 'string' || !r.id || seen.has(r.id)) throw new Error(`${at}: needs an id of its own`);
    seen.add(r.id);
    if (!p.neighbours?.[r.id]) throw new Error(`params: neighbours.${r.id} is not set`);
    if (!areas.areas.some((a) => a.id === r.area)) throw new Error(`${at}: no area ${r.area}`);
    const edge = cellsOfRuns(r.edge, areas.grid), inside = new Set(edge), taken = new Set<number>();
    const blocks = (r.blocks as Record<string, any>[]).map((b): NeighbourBlock => {
      const where = `${at}.${b.id}`;
      if (!(LAND_USES as readonly string[]).includes(b.use)) throw new Error(`${where}: unknown land use ${b.use}`);
      const cells = cellsOfRuns(b.runs, areas.grid);
      for (const c of cells) {
        if (!inside.has(c)) throw new Error(`${where}: cell [${c % W}, ${Math.floor(c / W)}] is outside the edge`);
        if (taken.has(c)) throw new Error(`${where}: cell [${c % W}, ${Math.floor(c / W)}] is in another block`);
        taken.add(c);
      }
      return { id: b.id, use: b.use, name: named(b.name, where), cells, ...(b.housing === 'family' ? { housing: 'family' as const } : {}), ...(b.opens ? { opens: true as const } : {}) };
    });
    const streets = (r.streets as Path[]).flatMap((x) => line(x, W));
    if (streets.some((c) => !inside.has(c))) throw new Error(`${at}: its streets leave its edge`);
    const k = r.public_road?.class;
    if (!(ROAD_CLASSES as readonly string[]).includes(k)) throw new Error(`${at}: unknown road class ${k}`);
    return { id: r.id, area: r.area, name: named(r.name, at), edge, blocks, streets, publicRoad: { path: r.public_road.path, class: k } };
  });
}

/** The cells somebody else holds. */
export const heldCells = (s: Pick<GameState, 'neighbours' | 'grid'>): Set<number> =>
  new Set((s.neighbours ?? []).flatMap((n) => cellsOfRuns(n.runs, s.grid)));
/** Who holds a cell, or undefined. */
export function holderOf(s: Pick<GameState, 'neighbours' | 'grid'>, cell: number): Neighbour | undefined {
  const W = s.grid.width, x = cell % W, y = Math.floor(cell / W);
  return s.neighbours?.find((n) => n.runs.some(([ry, a, b]) => ry === y && x >= a && x <= b));
}

/** Its area has opened: it holds its edge from now on, less anything already in one of the player's zones. */
export function neighbourJoins(s: GameState, d: NeighbourDef): void {
  if (s.neighbours?.some((n) => n.id === d.id)) return;
  const taken = new Set(s.zones.flatMap((z) => cellsOfRuns(z.runs, s.grid)));
  s.neighbours = [...(s.neighbours ?? []), { id: d.id, joined: s.date, streets: [...d.streets],
    runs: runsOfCells(d.edge.filter((c) => !taken.has(c)), s.grid.width), bank: { land: 0, street: 0, factories: 0, homes: 0 } }];
}

function addBlock(s: GameState, d: NeighbourDef, n: Neighbour, b: NeighbourBlock): Zone | undefined {
  const held = new Set(cellsOfRuns(n.runs, s.grid)), cells = b.cells.filter((c) => held.has(c));
  if (!cells.length) return undefined;
  const z: Zone = { id: s.nextZoneId++, use: b.use, runs: [], cellCount: 0, area: d.area, created: s.date, protected: true, owner: d.id,
    ...(b.use === 'park' ? {} : { intensity: 'low' as const }), ...(b.housing ? { housing: b.housing } : {}), name: { kind: 'custom', ...b.name } };
  setCells(s, z, cells);
  s.zones.push(z);
  return z;
}

/** Its plan is settled: it draws its blocks, and builds after its months of getting ready. */
export function neighbourStarts(s: GameState, d: NeighbourDef, P: NeighbourParams, publicRoad?: readonly number[]): boolean {
  const n = s.neighbours?.find((x) => x.id === d.id);
  if (!n || n.starts !== undefined) return false;
  n.starts = s.date + P.start_months + (publicRoad ? P.public_road_months : 0);
  if (publicRoad) n.publicRoad = [...publicRoad];
  for (const b of d.blocks) if (!b.opens) addBlock(s, d, n, b);
  return true;
}
/** One of its places opens to visitors. */
export function neighbourOpens(s: GameState, d: NeighbourDef, block: string): boolean {
  const n = s.neighbours?.find((x) => x.id === d.id), b = d.blocks.find((x) => x.id === block);
  if (!n || n.open !== undefined || !b) return false;
  n.open = s.date;
  addBlock(s, d, n, b);
  return true;
}
export const publicRoadPath = (d: NeighbourDef, width: number): number[] => line(d.publicRoad.path, width);

/** The public road it was asked to leave room for is finished. */
export function publicRoadDone(s: GameState, n: Neighbour, network: StartNetwork): boolean {
  if (!n.publicRoad?.length) return false;
  const roads = new Set([...s.roads, ...network.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells)]);
  return n.publicRoad.every((c) => roads.has(c));
}
export const neighbourPace = (s: GameState, n: Neighbour, P: NeighbourParams, network: StartNetwork): number =>
  (publicRoadDone(s, n, network) ? P.public_road_pace : 1);

/** Visitors a month to its park, and the service jobs their money makes. */
export function visitors(s: GameState, p: SliceParams, n: Neighbour): { people: number; jobs: number } {
  const V = p.neighbours?.[n.id]?.visitors;
  if (!V || n.open === undefined || s.date < n.open) return { people: 0, jobs: 0 };
  const people = Math.round(V.per_month * (n.backed ? V.backed : 1));
  return { people, jobs: Math.floor((people / 1000) * V.jobs_per_1000) };
}

/** What it banks in a month: whole units now, the rest carried. */
function draw(n: Neighbour, k: keyof Neighbour['bank'], add: number): number {
  const total = n.bank[k] + add, whole = Math.floor(total + 1e-9);
  n.bank[k] = Math.round((total - whole) * 1e6) / 1e6;
  return whole;
}

/** The month's streets and prepared land. Its floor is growth.ts's, with the rest of the building. */
export function neighbourGround(s: GameState, n: Neighbour, P: NeighbourParams, network: StartNetwork, buildable?: { cells: Uint32Array }): void {
  if (n.starts === undefined || s.date < n.starts) return;
  const W = s.grid.width, pace = neighbourPace(s, n, P, network);
  if (n.streets.length) {
    const standing = new Set([...s.roads, ...network.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells)]);
    const ordered = new Set(s.worksOrders.flatMap((o) => (liveOrder(o) ? (o.path ?? []).map((q) => q.cell) : [])));
    const beside = (c: number) => [c - W, c + W, ...(c % W ? [c - 1] : []), ...((c + 1) % W ? [c + 1] : [])].some((q) => standing.has(q));
    let left = draw(n, 'street', P.street_cells_month * pace);
    const wait: number[] = [], added: number[] = [];
    for (const c of n.streets) {
      if (standing.has(c)) continue;                                  // the city's own road is there already
      if (left <= 0 || ordered.has(c) || !beside(c)) { wait.push(c); continue; }
      standing.add(c); added.push(c); left--;
    }
    n.streets = wait;
    if (added.length) {
      s.roads = [...s.roads, ...added].sort((a, b) => a - b);
      for (const c of added) setRoadClass(s, c, 'street');
    }
  }
  const ready = draw(n, 'land', P.prepare_cells_month * pace);
  if (ready <= 0) return;
  const served = new Set(cellsOfRuns(s.servicedLand, s.grid)), { frontage } = spatialViews(s, network), land = netLand(s, network);
  const ground = buildableNow(s, buildable), dry = ground && new Set(ground.cells);
  const cells = s.zones.filter((z) => z.owner === n.id && z.use !== 'park').flatMap((z) => cellsOfRuns(z.runs, s.grid))
    .filter((c) => !served.has(c) && frontage.has(c) && land(c) > 0 && (!dry || dry.has(c)))
    .sort((a, b) => frontage.get(a)!.depth - frontage.get(b)!.depth || a - b).slice(0, ready).sort((a, b) => a - b);
  if (!cells.length) return;
  addServicedLand(s, runsOfCells(cells, W));
  setLandTier(s, cells, 'low');
}
