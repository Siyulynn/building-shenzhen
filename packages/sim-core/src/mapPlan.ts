/**
 * Map-first turn actions for the headless policies (phase1-slice.md §5.9, R6): draw zones beside the roads, lay
 * outbound roads, phase zone servicing to the crew pool, and place water and power sources and facilities ahead of
 * the firms' need, all through the works queue (b&c §13.2). Pure and deterministic: every choice is read off the
 * state, the plan and the content, and every action is checked before it is given, so a policy never throws.
 * R9 (§5.9): an action whose tool gate is locked (§5.8) is held back until it opens, at no cost to the turn's money.
 */
import { heldCells } from './neighbours.js';
import { buildPrices, cityPrices, contractLive, constructionCreditRoom, liveProject, moneyForProjects } from './fiscal.js';
import { FACILITY_STOCK, ROAD_CLASSES, intensityOf, type FacilityType, type RoadClass, type SliceParams } from './params.js';
import { roadClasses } from './freight.js';
import { HIGH_INTENSITY_KEY, type HousingFor, type ImportQuota, type Intensity, type LandUse, type ServiceNeed } from './enums.js';
import { cloneState, type CellRuns, type GameState, type PlayerAction, type Zone } from './state.js';
import type { TickContent } from './ticks.js';
import { hostCells, isPowerStation, liveOrder, ownPlots, spatialViews } from './works.js';
import { applyWorksAction, pricedWorks } from './orders.js';
import { SimValidationError } from './validation.js';
import { gateRefusal } from './gates.js';
import { cellsOfRuns, runsOfCells, templateZoneAction, zoneCellsAllowed } from './zones.js';
import { developableCells, developableLand, zoneRoomM2 } from './growth.js';
import { CELL_M2, netLand } from './land.js';
import { landQuote, lotRuns, suggestLot } from './land-sale.js';
import { bridgeAt } from './fill.js';
import { coverFactors, landCoverAt } from './landcover.js';
import { railwayCells } from './sites.js';
import { catchment, facilityGain, needOf, travelDistances, type Catchment, type Host } from './needs.js';
import { reachAt, sameService, serviceWays, type ByArea, type ServiceWays } from './service-reach.js';
import { openingProtectedCells } from './landmarks.js';
import { importedKw, powerImportMaxKw, powerPool } from './power.js';

/**
 * A zone the plan draws: a precedent's template cells, or an area's buildable cells nearest a road (both in its first
 * month, or when their gate opens), or R12 (§5.9) a design zone's own cells from `from_turn` (default 0).
 * An area zone with a `from_turn` is drawn at that turn's start only (chapters.md §5).
 */
export type ZonePlan = { template: string } | { use: LandUse; area: number; cells: number; from_turn?: number; housing?: HousingFor } | DesignZonePlan;
/** R12 (§5.9): a zone drawn on given cells (the visit's design map, designPlan.ts), once, at the first turn from `from_turn` its gates allow. */
export interface DesignZonePlan {
  id: string; use: LandUse; intensity?: Intensity; runs: CellRuns; from_turn?: number;
  housing?: HousingFor;       // needs-and-mood §4: absent = workers
  /** chapters.md §5: drawn at `from_turn` only, on whatever of its cells is still free, beside older zones of its use. */
  once?: true;
  /**
   * R12 (§5.9): the cells of the zone the plan forms by the visit. Absent: the plan's usual servicing rules (room ahead).
   * 0 leaves the ground unformed (a reserve or retained farm); a design zone's target is its own cells, roads excluded.
   */
  service?: number;
  /** R12 (§5.9): the most cells of the zone formed in one turn: the construction programme's pace. Absent: no cap. */
  service_rate?: number;
  /** R12 (§5.9): how strongly the plan favours the zone when fronts are scarce. Absent: 1. */
  service_weight?: number;
  /**
   * R12 (§5.9): the servicing stage. Zones of a lower stage are formed before any of a higher one, so the visit's built
   * ground is occupied and earning before the graded works are opened. Absent: 0.
   */
  service_stage?: number;
}
const isDesign = (z: ZonePlan): z is DesignZonePlan => 'runs' in z;
/** Water and power: a source is placed when its areas' sited firms plus `headroom_jobs` would need more than they have. */
/** R8c (§5.5): substations ahead of need, purchases from a turn in chunks, and one station from a turn (none if absent). */
export interface UtilityPlan {
  headroom_jobs: number; max_sources: number; import_kw: number; import_from_turn: number; station_turn?: number;
  /** R12 (§5.9): the area the station is sited in, beside any road, when no industrial zone has a free site. */
  station_area?: number;
  /** Size distribution by connected road network, with this many new substations per turn. */
  delivery_fronts?: number;
  /** chapters.md §5: how many stations the plan builds in all, each once the pool falls short. Absent: one. */
  max_stations?: number;
  /** The power (kW) kept in hand for the next stations: they take two years to build. Absent: 0. */
  station_headroom_kw?: number;
}
export interface MapPlan {
  zones: readonly ZonePlan[];
  /** Outbound roads, as orthogonal [x, y] waypoints, committed in order once the one before is queued. */
  roads: readonly (readonly [number, number])[][];
  /** chapters.md §5: each plan road is laid in the stretches between the streets that already stand, not only whole. */
  roads_in_stretches?: true;
  /** R8d (§5.12): road upgrades, as waypoints along existing roads and a class, ordered once every outbound road is built. */
  upgrades?: readonly { path: readonly (readonly [number, number])[]; class: RoadClass; from_turn?: number }[];
  /** The share of the local crew pool a turn's new servicing may take: phasing to crew capacity. */
  crew_share: number;
  /** A zone is serviced further only while its developable room is below this (m²): the next cells, not the whole zone. */
  room_ahead_m2: number;
  /** R10c (§5.13): on equal room, service the zone with the fewest cells left first (a small new zone before a large one). */
  small_zones_first?: boolean;
  utilities: UtilityPlan;
  /** Facilities placed once each, in order, when the money covers them: [facility type, area]. */
  facilities: readonly (readonly [string, number])[];
  /**
   * chapters.md §5: beyond the list, facilities the plan keeps under way at once, each of another type where it reaches
   * the most people for its money. Absent: the list only.
   */
  facilities_by_need?: number;
  /** public-servants.md §3: from this turn on, one police station at a time wherever it reaches enough people. Absent: the basic police alone. */
  stations_from_turn?: number;
  /** needs-and-mood §7: a hospital for every this many people, as soon as the money covers one. Absent: whichever serves most for its price. */
  people_per_hospital?: number;
  /** Schools until this share of the children has a place (above 1: seats for those to come), so many under way at once, or more from a turn on. */
  school_plan?: { target: number; parallel: number; more?: { from_turn: number; parallel: number }; set_aside?: number };
  /** zoning-and-redevelopment §3.4: from a turn on, one lot goes to auction each quarter, while fewer than this share of auctions would fail. */
  land_sales?: { from_turn: number; max_fail: number };
  /** The orders of one quarter together cost at most this share of a quarter's revenue, from the city's money and the bank's. A crossing project is outside it. Absent: as much as both allow. */
  works_share?: number;
  /** A second bridge or another crossing project, committed once from a turn on when the money is there. */
  crossing?: { template: string; from_turn: number };
  /** Pool teams kept under contract while money for projects covers a year of their cost. */
  teams: readonly string[];
  /** Money for projects the plan leaves unspent. */
  reserve: number;
  /**
   * R9 (§5.9): through this turn, while the state-bank project loan is not yet offered, the plan commits as if it had
   * the loan's principal: its first works run ahead of the money and raise the loan, as a city that borrows to build.
   * Absent: the plan commits only what it has.
   */
  borrow_until_turn?: number;
  /** R11a (§5.14): the share of each new work the plan finances from the construction line, when it is open. Absent: 0. */
  credit_share?: number;
  /** R11 (§5.14): from this turn, apply this import-approval setting once the gate is open. Absent: the plan leaves it. */
  import_quota?: { level: ImportQuota; from_turn: number };
  /** R9 (§5.6): live road orders at once (default 1): a later plan road that touches the network starts beside the first. */
  roads_at_once?: number;
  /** chapters.md §10: without design targets, live service orders at once (default 1), each in its own zone. */
  services_at_once?: number;
  /**
   * R12 (§5.9): service orders the plan keeps live together (default 1). Each design zone with a `service` target gets
   * its own front, so the map's zones are formed side by side rather than one after another. Each front commits a
   * share of the turn's crew and is served at the usual monthly pace.
   */
  service_fronts?: number;
  /**
   * R13 B2 (§5.6): the monthly crew a plan's service orders draw. Absent, each order follows the per-cell default.
   * The scripted plans set it to the pre-R13 pace so their calibration stays a controlled comparison; a player's
   * orders are never capped by a plan.
   */
  service_crews?: number;
  /**
   * b&c §13.4: each zone also takes the road cells beside it, as a player who drags across a road does, and forms the
   * land those roads leave once they are built. Absent: the plan keeps its zones off the roads.
   */
  zone_roads?: boolean;
  /** chapters.md §5: the plan that takes over from a turn on, once the first chapter's is built. */
  then?: { from_turn: number; plan: MapPlan };
}
/** The plan in force at a turn (chapters.md §5). */
export const planAt = (plan: MapPlan, turn: number): MapPlan => (plan.then && turn >= plan.then.from_turn ? planAt(plan.then.plan, turn) : plan);

const neighbours = (c: number, w: number) => [c - w, c - 1, c + 1, c + w];
const xy = (c: number, w: number): [number, number] => [c % w, Math.floor(c / w)];

function inSorted(sorted: Uint32Array | readonly number[], v: number): boolean {
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1, x = sorted[m]!;
    if (x === v) return true;
    if (x < v) lo = m + 1; else hi = m - 1;
  }
  return false;
}

/** Road cells that exist or are queued: the start network's, the built ones and live road orders' paths. */
export function plannedRoads(s: GameState, tick: TickContent): Set<number> {
  const out = new Set([...(tick.network?.routes ?? []).filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...s.roads]);
  for (const o of s.worksOrders) if (liveOrder(o) && o.path) for (const p of o.path) out.add(p.cell);
  return out;
}

/**
 * An area's `n` buildable, unzoned cells nearest a road (four-connected steps through the area's cells), ties by cell
 * index; returned sorted.
 */
export function cellsNearRoad(s: GameState, tick: TickContent, area: number, n: number, taken: ReadonlySet<number>): number[] {
  const a = s.areas.find((x) => x.id === area);
  if (!a || n <= 0) return [];
  const w = s.grid.width, roads = plannedRoads(s, tick), dist = new Map<number, number>(), queue: number[] = [];
  for (const c of a.cells) if (!roads.has(c) && neighbours(c, w).some((x) => roads.has(x))) { dist.set(c, 1); queue.push(c); }
  for (let i = 0; i < queue.length; i++) for (const x of neighbours(queue[i]!, w)) {
    if (!dist.has(x) && !roads.has(x) && inSorted(a.cells, x)) { dist.set(x, dist.get(queue[i]!)! + 1); queue.push(x); }
  }
  const prot = new Set([...openingProtectedCells(tick.landmarks), ...railwayCells(tick.network)]);
  const ok = (c: number) => !taken.has(c) && !prot.has(c) && (!tick.buildable || inSorted(tick.buildable.cells, c));
  return [...dist].filter(([c]) => ok(c)).sort((p, q) => p[1] - q[1] || p[0] - q[0]).slice(0, n).map(([c]) => c)
    .sort((p, q) => p - q);
}

/** R9 (§5.8): whether the tool gates allow this action now (always, without tools content). */
export const gateAllows = (s: GameState, tick: TickContent, a: PlayerAction): boolean =>
  !tick.gates?.length || gateRefusal(s, tick.gates, a) === undefined;

/**
 * The plan's zones (§5.9): each plan entry, clipped to playable cells no earlier entry or plan road took. In the first
 * month (`later` false) every entry whose gate is open. R9: at a later turn's start (`later` true), each entry of a
 * gated use not drawn yet, once its gate opens. An entry is drawn while the zones of its use and area number at least
 * the plan's entries for them up to it.
 */
export function planZones(s: GameState, tick: TickContent, plan: MapPlan, later = false): PlayerAction[] {
  const prot = new Set([...openingProtectedCells(tick.landmarks), ...railwayCells(tick.network)]);
  const taken = new Set([...s.zones.flatMap((z) => cellsOfRuns(z.runs, s.grid)), ...prot, ...heldCells(s),
    ...plan.roads.flatMap((r) => pathCells(s.grid.width, r) ?? [])]);
  const out: PlayerAction[] = [];
  /** §13.4: with `zone_roads`, a zone's cells and the free road cells (standing, queued or planned) beside them. */
  const withRoads = (runs: CellRuns): CellRuns => {
    if (!plan.zone_roads) return runs;
    const own = new Set(cellsOfRuns(runs, s.grid)), zoned = new Set(s.zones.flatMap((z) => cellsOfRuns(z.runs, s.grid)));
    const corridor = plannedRoads(s, tick);
    for (const path of plan.roads) for (const c of pathCells(s.grid.width, path) ?? []) corridor.add(c);
    const beside = [...own].flatMap((c) => neighbours(c, s.grid.width)).filter((c) => corridor.has(c) && !own.has(c)
      && !zoned.has(c) && !prot.has(c) && !shared.has(c) && (!tick.buildable || inSorted(tick.buildable.cells, c)));
    const all = zoneCellsAllowed(s, runsOfCells([...new Set([...own, ...beside])].sort((p, q) => p - q), s.grid.width));
    for (const c of cellsOfRuns(all, s.grid)) if (!own.has(c)) shared.add(c);
    return all;
  };
  const shared = new Set<number>();                    // road cells this call's zones took
  const gated = (use: LandUse) => !!tick.gates?.some((g) => g.gate === `zone.${use}`);
  let roads: Set<number> | undefined;
  for (const [i, z] of plan.zones.entries()) {
    if (isDesign(z)) {
      // R12: drawn once (a zone of its use already holds one of its cells), never on a road, clipped like any stroke
      if (z.once ? s.turn !== z.from_turn : s.turn < (z.from_turn ?? 0)) continue;
      const own = new Set(cellsOfRuns(z.runs, s.grid));
      if (!z.once && s.zones.some((x) => x.use === z.use && cellsOfRuns(x.runs, s.grid).some((c) => own.has(c)))) continue;
      roads ??= plannedRoads(s, tick);
      const runs = zoneCellsAllowed(s, runsOfCells([...own].filter((c) => !taken.has(c) && !roads!.has(c)).sort((p, q) => p - q), s.grid.width));
      if (!runs.length) continue;
      const a: PlayerAction & { type: 'create_zone' } = { type: 'create_zone', use: z.use, runs: withRoads(runs), ...(z.intensity ? { intensity: z.intensity } : {}), ...(z.housing ? { housing: z.housing } : {}) };
      if (!gateAllows(s, tick, a)) continue;
      if (z.intensity === 'high' && (!s.events.unlocked.includes(HIGH_INTENSITY_KEY) || !besideAvenue(s, tick, cellsOfRuns(a.runs, s.grid)))) continue;   // §5.3: waits for its unlock and avenue
      for (const c of cellsOfRuns(a.runs, s.grid)) taken.add(c);
      out.push(a);
      continue;
    }
    const dated = !('template' in z) && z.from_turn !== undefined;
    if (dated && s.turn !== z.from_turn) continue;
    if (later && !dated) {
      if ('template' in z || !gated(z.use)) continue;
      const same = (x: ZonePlan) => !('template' in x) && !isDesign(x) && x.use === z.use && x.area === z.area;
      if (s.zones.filter((x) => x.use === z.use && x.area === z.area && !x.owner).length >= plan.zones.slice(0, i + 1).filter(same).length) continue;
    }
    let a: PlayerAction & { type: 'create_zone' };
    if ('template' in z) {
      const p = tick.precedents?.find((x) => x.id === z.template);
      if (!p || !p.cells.length) continue;
      const runs = zoneCellsAllowed(s, runsOfCells(p.cells.filter((c) => !taken.has(c)), s.grid.width));
      if (!runs.length) continue;
      a = { ...templateZoneAction(s, p), runs: withRoads(runs) };
    } else {
      const cells = cellsNearRoad(s, tick, z.area, z.cells, taken);
      if (!cells.length) continue;
      a = { type: 'create_zone', use: z.use, runs: withRoads(runsOfCells(cells, s.grid.width)), ...(z.housing ? { housing: z.housing } : {}) };
    }
    if (!gateAllows(s, tick, a)) continue;
    for (const c of cellsOfRuns(a.runs, s.grid)) taken.add(c);
    out.push(a);
  }
  return out;
}

/** The quarter's lot for auction (§3.4): the one that opens highest among those the buyers can pay for and would likely bid on. */
export function planLandSale(s: GameState, tick: TickContent, p: SliceParams, plan: MapPlan): PlayerAction[] {
  if (!plan.land_sales || s.turn < plan.land_sales.from_turn || !p.land_sale || !tick.network) return [];
  const w = { params: p, network: tick.network, ...(tick.buildable ? { buildable: tick.buildable } : {}) };
  let best: PlayerAction | undefined, top = 0;
  for (const z of s.zones) {
    if ((z.use !== 'commercial' && z.use !== 'residential') || z.sale || z.protected || z.unsold !== undefined) continue;
    for (let n = p.land_sale.max_hectares; n > 0; n--) {
      const lot = suggestLot(s, z, w, n), q = lot.length ? landQuote(s, z.id, lot, w) : undefined;
      if (!q) break;
      n = lot.length;
      if (q.purse < q.opening) continue;                              // a smaller lot may fit what buyers have left
      if (q.fail <= plan.land_sales.max_fail && q.opening > top) {
        const a: PlayerAction = { type: 'sell_land', zone: z.id, mode: 'auction', runs: lotRuns(s, lot) };
        if (gateAllows(s, tick, a)) { best = a; top = q.opening; }
      }
      break;
    }
  }
  return best ? [best] : [];
}

/** Whether an avenue cell is 4-adjacent to one of the cells: orders.ts's avenueAt, from the tick's network. */
function besideAvenue(s: GameState, tick: TickContent, cells: readonly number[]): boolean {
  if (!tick.network) return false;
  const k = roadClasses(s, tick.network), w = s.grid.width;
  return cells.some((c) => [c - w, c + w, ...(c % w ? [c - 1] : []), ...((c + 1) % w ? [c + 1] : [])].some((n) => k.get(n) === 'avenue'));
}

/** A plan road's cells, expanded from its orthogonal waypoints; undefined if two waypoints are not in line. */
function pathCells(w: number, waypoints: readonly (readonly [number, number])[]): number[] | undefined {
  const cells: number[] = [];
  for (let i = 0; i < waypoints.length; i++) {
    const [tx, ty] = waypoints[i]!;
    if (i === 0) { cells.push(ty * w + tx); continue; }
    let [x, y] = waypoints[i - 1]!;
    const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
    if ((dx === 0) === (dy === 0)) return undefined;
    while (x !== tx || y !== ty) { x += dx; y += dy; cells.push(y * w + x); }
  }
  return cells;
}

/** The stretches of a plan road that can still be built: its cells less standing and queued roads, works, protected and closed land. */
function openStretches(s: GameState, tick: TickContent, waypoints: readonly (readonly [number, number])[]): [number, number][][] {
  const w = s.grid.width, roads = plannedRoads(s, tick), prot = openingProtectedCells(tick.landmarks);
  const works = new Set(s.cellWorks.map((x) => x.cell)), feet = new Set(s.structures.map((x) => x.cell));
  const out: [number, number][][] = [];
  let run: [number, number][] = [];
  for (const c of pathCells(w, waypoints) ?? []) {
    if (!roads.has(c) && !works.has(c) && !feet.has(c) && !prot.has(c) && s.areas.some((a) => a.access === 'playable' && inSorted(a.cells, c))) {
      run.push(xy(c, w));
      continue;
    }
    if (run.length) out.push(run);
    run = [];
  }
  return run.length ? [...out, run] : out;
}

/** The cost of a road path at the works rates, and whether every cell can take a road now (orders.ts's checks). */
function roadOrder(s: GameState, tick: TickContent, p: SliceParams, waypoints: readonly (readonly [number, number])[]):
  { cells: number[]; cost: number } | 'built' | 'blocked' {
  const w = s.grid.width, W = pricedWorks(p.works!, buildPrices(s, p.works));
  const cells = pathCells(w, waypoints);
  if (!cells?.length) return 'blocked';
  const roads = plannedRoads(s, tick);
  if (cells.every((c) => roads.has(c))) return 'built';
  const works = new Set(s.cellWorks.map((x) => x.cell));
  const feet = new Set([...s.structures.map((x) => x.cell), ...s.worksOrders.filter((o) => liveOrder(o) && o.placement).map((o) => o.placement!.cell)]);
  const playable = (c: number) => s.areas.some((a) => a.access === 'playable' && inSorted(a.cells, c));
  const prot = openingProtectedCells(tick.landmarks);
  if (new Set(cells).size !== cells.length || cells.some((c) => roads.has(c) || works.has(c) || feet.has(c) || prot.has(c) || !playable(c))) return 'blocked';
  const touches = (c: number) => neighbours(c, w).some((n) => roads.has(n));
  if (!touches(cells[0]!) && !touches(cells[cells.length - 1]!)) return 'blocked';
  let cost = 0;
  const bridge = (c: number) => tick.landcover ? bridgeAt(s, tick.landcover, c) : !!tick.buildable && !inSorted(tick.buildable.cells, c);
  for (const c of cells) cost += bridge(c) ? W.bridge.yuan_per_cell : W.road.yuan_per_cell;
  return { cells, cost };
}

/**
 * A free cell for a structure beside a road cell that touches `zoneCells`: playable, not a road, not zoned, with no
 * works and no structure. Lowest cell first, then the lowest road cell. Undefined if there is none. R12: a planned
 * road (a live order's path) may carry the attach, so a station can be sited before its road is finished; `allowZoned`
 * lets it take a reserve cell, which develops nothing. With `hosts`, only those cells: finished blocks that take it in.
 */
function structureSite(s: GameState, tick: TickContent, zoneCells: ReadonlySet<number>, used: ReadonlySet<number>,
  allowZoned = false, extraRoads?: ReadonlySet<number>, attachable?: ReadonlySet<number>, score?: (cell: number) => number,
  hosts?: ReadonlySet<number>): [number, number] | undefined {
  const w = s.grid.width, roads = plannedRoads(s, tick);
  const zoned = new Set(s.zones.flatMap((z) => cellsOfRuns(z.runs, s.grid)));
  const works = new Set(s.cellWorks.map((x) => x.cell));
  const feet = new Set([...s.structures.map((x) => x.cell), ...s.worksOrders.filter((o) => liveOrder(o) && o.placement).map((o) => o.placement!.cell)]);
  const playable = (c: number) => s.areas.some((a) => a.access === 'playable' && inSorted(a.cells, c));
  const prot = new Set([...openingProtectedCells(tick.landmarks), ...cellsOfRuns(s.parkLand ?? [], s.grid), ...heldCells(s),
    ...s.zones.flatMap((z) => (z.protected ? cellsOfRuns(z.runs, s.grid) : z.services?.plots ?? []))]), rail = railwayCells(tick.network);
  let best: [number, number] | undefined, top = -Infinity;
  for (const r of [...new Set([...roads, ...(extraRoads ?? [])])].sort((a, b) => a - b)) {
    if (attachable ? !attachable.has(r) : !neighbours(r, w).some((x) => zoneCells.has(x))) continue;
    for (const c of neighbours(r, w)) {
      if (hosts && !hosts.has(c)) continue;
      if (roads.has(c) || (!allowZoned && zoned.has(c)) || (!hosts && works.has(c)) || feet.has(c) || prot.has(c) || rail.has(c) || used.has(c) || !playable(c)) continue;
      const worth = score?.(c) ?? 0;
      if (!best || worth > top || (worth === top && c < best[0])) { best = [c, r]; top = worth; }
    }
  }
  return best;
}

/** The same for substations: up to this many cells from the next power building. */
const POWER_APART = 8;
function spacedPower(s: GameState, used: ReadonlySet<number>): (cell: number) => number {
  const w = s.grid.width;
  const power = [...s.structures, ...s.worksOrders.flatMap((o) => (liveOrder(o) && o.placement ? [o.placement] : []))]
    .filter((x) => x.kind !== 'facility').map((x) => x.cell).concat([...used]);
  return (cell) => power.reduce((n, c) => Math.min(n, Math.abs((cell % w) - (c % w)) + Math.abs(Math.floor(cell / w) - Math.floor(c / w))), POWER_APART);
}

/** How far apart (in cells) a plan keeps two public buildings of one type, and any two of them, where the roads leave room. */
const SAME_TYPE_APART = 6, ANY_TYPE_APART = 3;
/** A school may stand this close to another, in cells, less one, where the district has no better plot. */
const SCHOOLS_APART = 1;
/** What a plot in a housing or shop zone is worth beside a free one: it costs the zone a block. */
const ZONED_PLOT = 0.5;
/** A plan builds a district a school once this share of its places would be used. */
const SCHOOL_WANTED = 0.4;
/** Homes within this many cells count towards a site. */
const HOMES_NEAR = 4;
/** What a plan knows of who goes without. What it has ordered, in `sites` and on earlier turns, counts as standing. */
export interface Shortfall { ways: ServiceWays | undefined; far(need: ServiceNeed): Map<number, ByArea>; cover(facility: FacilityType): Catchment; coming(facility: FacilityType): Host[]; short(facility: FacilityType): Catchment['short']; sites: { facility: string; cell: number }[] }
export function shortfall(s: GameState, tick: TickContent, p: SliceParams): Shortfall {
  const ways = serviceWays(s, p, tick.network), far = new Map<string, Map<number, ByArea>>(), covers = new Map<string, Catchment>();
  const sites = s.worksOrders.flatMap((o) => (liveOrder(o) && o.placement?.facility ? [{ facility: o.placement.facility, cell: o.placement.cell }] : []));
  const farFor = (need: ServiceNeed) => {
    const trip = need === 'school' ? 'school' : 'leisure';
    if (!far.has(trip)) far.set(trip, travelDistances(s, p, tick.network, trip));
    return far.get(trip)!;
  };
  const coming = (facility: FacilityType): Host[] => sites.filter((x) => ways && sameService(x.facility as FacilityType, facility))
    .map((x) => ({ area: ways!.areaOf(x.cell)!, n: p.works!.facilities[x.facility]!.capacity, cell: x.cell, type: x.facility as FacilityType }));
  const cover = (facility: FacilityType): Catchment => {
    const need = needOf(facility), more = coming(facility), key = `${need}:${more.length}`;
    if (!covers.has(key)) covers.set(key, catchment(s, p, need, farFor(need), ways, more));
    return covers.get(key)!;
  };
  return { ways, far: farFor, sites, coming, cover, short: (facility) => cover(facility).short };
}
/**
 * needs-and-mood §7: where a plan puts a public building. One with a reach goes where the most people who go without
 * would come, far from the next one that serves them. Any other goes away from the others of its type first, then away
 * from any other, then among the most homes (housing zones and the villages' ground). Never a row of the same thing.
 */
export function publicSite(s: GameState, tick: TickContent, p: SliceParams, gaps: Shortfall, facility: string, zoneCells: ReadonlySet<number>, used: ReadonlySet<number>,
  least = ANY_TYPE_APART): [number, number] | undefined {
  const w = s.grid.width;
  const steps = (a: number, b: number) => Math.abs((a % w) - (b % w)) + Math.abs(Math.floor(a / w) - Math.floor(b / w));
  const placed = [...s.structures.filter((x) => x.kind === 'facility'), ...gaps.sites];
  const reach = gaps.ways && p.needs?.reach?.[facility as FacilityType];
  const same = placed.filter((x) => (reach ? sameService(x.facility!, facility) : x.facility === facility)).map((x) => x.cell);
  const others = [...placed.map((x) => x.cell), ...used];
  const homes = new Set(s.zones.flatMap((z) => (z.use === 'residential' ? cellsOfRuns(z.runs, s.grid) : [])));
  const lived = (c: number) => {
    const cover = tick.landcover && landCoverAt(tick.landcover, c);
    return homes.has(c) || cover === 'village' || cover === 'town';
  };
  const apart = (cell: number, from: readonly number[], cap: number) => from.reduce((n, c) => Math.min(n, steps(cell, c)), cap);
  const short = reach ? gaps.short(facility as FacilityType) : [];
  const spacing = reach ? Math.round(reach.best_km * 10) : 0;
  const score = (cell: number) => {
    if (reach) {
      const who = short.reduce((n, x) => n + x.n * reachAt(reach, gaps.ways!.km(x.at, cell)), 0);
      return (1 + who) * (apart(cell, same, spacing) / spacing) * ((1 + apart(cell, others, ANY_TYPE_APART)) / (1 + ANY_TYPE_APART));
    }
    let near = 0;
    for (let dy = -HOMES_NEAR; dy <= HOMES_NEAR; dy++) for (let dx = -HOMES_NEAR; dx <= HOMES_NEAR; dx++) if (lived(cell + dy * w + dx)) near++;
    return (apart(cell, same, SAME_TYPE_APART) * (ANY_TYPE_APART + 1) + apart(cell, others, ANY_TYPE_APART)) * 1000 + near;
  };
  // one small enough moves into a block of homes or shops that already stands
  const host = p.works?.facilities[facility]?.hosted ? hostCells(s) : undefined;
  // a housing or shop zone's own unformed cell: open to one with a reach from the first, to others where every roadside cell is zoned
  const formed = new Set(cellsOfRuns(s.servicedLand, s.grid));
  const inZones = new Set(s.zones.flatMap((z) => (z.use === 'residential' || z.use === 'commercial' ? cellsOfRuns(z.runs, s.grid).filter((c) => zoneCells.has(c) && !(reach && formed.has(c))) : [])));
  const zoned = new Set(s.zones.flatMap((z) => cellsOfRuns(z.runs, s.grid)));
  const site = (host && structureSite(s, tick, zoneCells, used, true, undefined, undefined, score, host))
    ?? (reach ? structureSite(s, tick, zoneCells, used, true, undefined, undefined, (cell) => (inZones.has(cell) ? ZONED_PLOT * score(cell) : !zoned.has(cell) ? score(cell) : -1))
      : structureSite(s, tick, zoneCells, used, false, undefined, undefined, score)
        ?? structureSite(s, tick, zoneCells, used, true, undefined, undefined, (cell) => (inZones.has(cell) ? score(cell) : -1)));
  if (!site || (facility === 'school' && !reach)) return site;      // schools are too short of seats to wait
  const close = same.filter((c) => steps(site[0], c) <= least).length;
  // with one that serves the same people this close already, or two of any other type, the roads have no room left for another
  return close < (reach ? 1 : 2) ? site : undefined;
}

/**
 * R12 (§5.9): each drawn design zone's service target, stage and plan order, by its current zone id. The target is
 * capped to the zone's own formable cells (roads excluded), so a clipped draw never asks for cells it no longer has.
 */
interface ServiceTarget { target: number; stage: number; order: number; rate: number; weight: number }
function designServiceTargets(s: GameState, tick: TickContent, plan: MapPlan): Map<number, ServiceTarget> {
  const out = new Map<number, ServiceTarget>();
  const roads = plannedRoads(s, tick);
  const used = new Set<number>();
  const zoneCells = new Map(s.zones.map((z) => [z.id, new Set(cellsOfRuns(z.runs, s.grid))]));
  const designs = plan.zones.flatMap((p, order) => (isDesign(p) && p.service !== undefined ? [{ p, order }] : []));
  for (const { p, order } of designs) {
    const own = new Set(cellsOfRuns(p.runs, s.grid));
    // one current zone per design zone, by overlap: the Luohu works zone sits inside the commercial core's cells, so the
    // nearest match by shared cells, never merely the first zone of the use
    let best: { id: number; cells: Set<number>; overlap: number } | undefined;
    for (const z of s.zones) {
      if (used.has(z.id) || z.use !== p.use) continue;
      const cells = zoneCells.get(z.id)!;
      let overlap = 0;
      for (const c of cells) if (own.has(c)) overlap++;
      if (overlap > 0 && (!best || overlap > best.overlap)) best = { id: z.id, cells, overlap };
    }
    if (!best) continue;
    used.add(best.id);
    const formable = [...best.cells].filter((c) => !roads.has(c));
    // §13.4: the target counts the zone's own ground; the road cells it shares come on top
    const shared = plan.zone_roads && p.service! > 0 ? [...best.cells].filter((c) => roads.has(c)).length : 0;
    out.set(best.id, { target: Math.min(p.service!, formable.length) + shared, stage: p.service_stage ?? 0, order,
      rate: p.service_rate ?? Infinity, weight: Math.max(0.01, p.service_weight ?? 1) });
  }
  return out;
}

/**
 * One turn's works for the plan (§5.9), at a turn's start after the first: the next outbound road, the next
 * servicing phase, water and power ahead of the firms' need, then facilities and pool teams, each only while money
 * for projects (less the plan's reserve) covers it. `holdServicing` (R10c): no servicing this turn (new zones pending).
 */
export function planWorks(s: GameState, tick: TickContent, p: SliceParams, plan: MapPlan, holdServicing = false): PlayerAction[] {
  if (!p.works || !tick.network) return [];
  const W = pricedWorks(p.works, buildPrices(s, p.works));
  const out: PlayerAction[] = [];
  const w = s.grid.width;
  let money = moneyForProjects(s, p) - plan.reserve;
  if (plan.borrow_until_turn !== undefined && s.turn <= plan.borrow_until_turn && s.fiscal.projectLoan === 'not_offered') {
    money += p.fiscal.loan.principal;
  }
  // R11a (§5.14): the city draws on the regime's construction line for part of what it builds (credit_share); when
  // its own money cannot cover the rest, it draws that too, up to the line's room. The draw is a turn action of its own,
  // applied before the action it pays for.
  let credit = tick.fiscal ? constructionCreditRoom(s, p, tick.fiscal) : 0;
  const share = Math.max(0, Math.min(1, plan.credit_share ?? 0));
  const spare = { money: 0, credit: 0 };                 // beyond the quarter's budget: only a crossing project may take it
  if (plan.works_share !== undefined) {
    const all = { money, credit };
    // a budget for the quarter's orders, own money first: without it a plan orders as much as the bank will lend
    const budget = plan.works_share * s.history.revenue.slice(-12).reduce((n, x) => n + x, 0) / 4;
    credit = Math.min(credit, budget);
    money = Math.min(money, budget - Math.min(credit, share * budget));
    credit = Math.min(credit, Math.max(0, budget - Math.max(0, money)));
    spare.money = all.money - money; spare.credit = all.credit - credit;
  }
  const live = s.worksOrders.filter(liveOrder);
  // keep the plan's road corridors free for the roads (a source must not take a cell a later plan road needs)
  const used = new Set<number>(plan.roads.flatMap((r) => pathCells(w, r) ?? []));   // cells this turn's works leave free
  const newRoad = new Set<number>();                    // road cells this turn's actions take
  /** Pay a cost from the plan's money plus the line's share of it; empty when the two together cannot cover it. */
  const spend = (cost: number, a: PlayerAction): PlayerAction[] => {
    const shareDraw = Math.min(Math.floor(share * cost), credit);
    const need = cost - money - shareDraw;
    const total = shareDraw + (need > 0 ? need : 0);
    if (total > credit) return [];                            // the line has no room for the draw
    if (total > 0) {
      const draw: PlayerAction = { type: 'draw_credit', amount: total };
      if (!gateAllows(s, tick, draw)) return [];
      credit -= total; money += total;
    }
    money -= cost;
    return total > 0 ? [{ type: 'draw_credit', amount: total }, a] : [a];
  };

  // the next schools' price, kept back until the facilities step: land and roads would take all of it
  const forSchools = s.needs ? Math.max(0, Math.min(money, (plan.school_plan?.set_aside ?? 0) * (W.facilities.school?.yuan ?? 0))) : 0;
  money -= forSchools;

  // 1. power (R8c, §5.5): substations ahead of each industrial zone's area need, purchases ahead of the city's need,
  // and one station from the plan's turn. Power is funded before roads and new land: a city that cannot connect its
  // firms gets floor with no output. Water is not an active constraint and is never built
  const org = p.growth?.industrial;
  const per = org ? p.industry.by_ownership[org.ownership] : undefined;
  const placements = [...s.structures.map((x) => ({ kind: x.kind, attach: x.attach, facility: x.facility })),
    ...live.flatMap((o) => (o.placement ? [{ kind: o.placement.kind, attach: o.placement.attach, facility: o.placement.facility }] : []))];
  const U = plan.utilities;
  const sub = W.structures.power_substation;
  const sited = s.firms.reduce((n, f) => n + f.powerKw, 0);
  const subOpen = gateAllows(s, tick, { type: 'place_structure', kind: 'power_substation', cell: [0, 0], attach: [0, 0] });
  // R10c (§5.13): trading firms' imports draw on the same forex quota; a structure the quota cannot cover waits
  let forex = s.fiscal.balances.forex;
  let importNeed = sited + (per ? U.headroom_jobs * per.power_kw_per_job : 0);
  if (U.delivery_fronts && per && subOpen) {
    // Allocation shares all sources attached to a connected road network, even across area boundaries.
    const views = spatialViews(s, tick.network);
    const cells = developableCells(s, { network: tick.network, buildable: tick.buildable });
    const grids = new Map<number, { roads: Set<number>; demand: number; capacity: number }>();
    for (const [cell, id] of views.roads.component) {
      if (!grids.has(id)) grids.set(id, { roads: new Set(), demand: 0, capacity: 0 });
      grids.get(id)!.roads.add(cell);
    }
    for (const z of s.zones) {
      const land = cells.get(z.id) ?? [];
      if (!land.length) continue;
      const kw = s.firms.reduce((n, f) => n + (f.zone === z.id ? f.powerKw : 0), 0);
      for (const c of land) grids.get(views.frontage.get(c)!.component)!.demand += kw / land.length;
    }
    let sources = 0;
    for (const x of [...s.structures, ...live.flatMap((o) => o.placement ?? [])]) {
      if (x.kind !== 'power_substation' && x.kind !== 'power_source') continue;
      sources++;
      const grid = grids.get(views.roads.component.get(x.attach)!);
      if (grid) grid.capacity += x.capacity;
    }
    const networks = [...grids.values()].filter((g) => g.demand > 0);
    const shortfall = (g: typeof networks[number]) => g.demand + U.headroom_jobs * per.power_kw_per_job - g.capacity;
    const available = [...networks];
    for (let k = 0; k < U.delivery_fronts && sources < U.max_sources && available.length;) {
      available.sort((a, b) => shortfall(b) - shortfall(a));
      const g = available[0]!;
      if (shortfall(g) <= 0 || (sub.forex_usd ?? 0) > forex) break;
      const site = structureSite(s, tick, g.roads, used, false, undefined, g.roads, spacedPower(s, used));
      if (!site) { available.shift(); continue; }
      const acts = spend(sub.yuan, { type: 'place_structure', kind: 'power_substation', cell: xy(site[0], w), attach: xy(site[1], w) });
      if (!acts.length) break;
      used.add(site[0]);
      out.push(...acts);
      forex -= sub.forex_usd ?? 0;
      g.capacity += sub.capacity;
      sources++;
      k++;
    }
    importNeed = Math.min(importNeed, networks.reduce((n, g) => n + Math.min(g.capacity, g.demand + U.headroom_jobs * per.power_kw_per_job), powerPool(s).local));
  } else for (const z of s.zones.filter((x) => !x.owner && (x.use === 'industrial' || x.use === 'commercial'))) {
    if (!per || !subOpen) break;
    const a = s.areas.find((x) => x.id === z.area)!;
    const zoneCells = new Set(cellsOfRuns(z.runs, s.grid));
    // a zone's substations are those attached to a road cell beside it (the cells structureSite picks)
    const serves = (attach: number) => neighbours(attach, w).some((c) => zoneCells.has(c));
    let kw = 0;
    for (const f of s.firms) if (f.area === a.id) kw += f.powerKw;
    const n = placements.filter((x) => (x.kind === 'power_substation' || x.kind === 'power_source') && serves(x.attach)).length;
    // R12: a trading block's firms draw on the trading row's power per job, not the factories'
    const zonePower = z.use === 'commercial' ? p.industry.by_ownership.trading_company.power_kw_per_job : per.power_kw_per_job;
    const need = kw + U.headroom_jobs * zonePower;
    if (n >= U.max_sources || a.utilities.powerCap + n * sub.capacity >= need) continue;
    if (sub.yuan > money + credit || (sub.forex_usd ?? 0) > forex) break;
    const site = structureSite(s, tick, zoneCells, used, false, undefined, undefined, spacedPower(s, used));
    if (!site) continue;
    const place: PlayerAction = { type: 'place_structure', kind: 'power_substation', cell: xy(site[0], w), attach: xy(site[1], w) };
    const acts = gateAllows(s, tick, place) ? spend(sub.yuan, place) : [];
    if (!acts.length) continue;
    used.add(site[0]);
    out.push(...acts); forex -= sub.forex_usd ?? 0;
  }
  // purchases: the pool with what is on order, against every sited firm and the headroom; up to the line's limit
  if (per && U.import_kw > 0 && s.turn >= U.import_from_turn) {
    const bought = importedKw(s), pool = powerPool(s);
    // a station still building is years away: it does not count
    const short = importNeed - (pool.total + bought.pending);
    const room = powerImportMaxKw(s, p) - bought.arrived - bought.pending;
    const a: PlayerAction = { type: 'buy_power', kw: Math.min(room, U.import_kw) };
    if (short > 0 && room > 0 && gateAllows(s, tick, a)) out.push(a);
  }
  // a station, once, from the plan's turn: beside the first industrial zone, while money covers its first year. The
  // plan's reserve is kept for the station: it is the one work that must not wait for a later turn's cash.
  const st = W.structures.power_station;
  const stations = placements.filter((x) => isPowerStation(x.kind)).length;
  const onTheWay = live.filter((o) => o.placement && isPowerStation(o.placement.kind))
    .reduce((n, o) => n + o.placement!.capacity, 0);
  // chapters.md §5: a later one when the firms want more than the pool and the stations under way will give
  const another = stations < (U.max_stations ?? 1) && sited + (U.station_headroom_kw ?? 0) > powerPool(s).total + onTheWay;
  if (per && U.station_turn !== undefined && s.turn >= U.station_turn && (stations === 0 || another)
    && gateAllows(s, tick, { type: 'place_structure', kind: 'power_station', cell: [0, 0], attach: [0, 0] })
    && money + plan.reserve + credit >= (st.yuan * 12) / st.build_months && (st.forex_usd ?? 0) <= forex) {
    // R12: beside the first industrial zone that has a free site (a design zone's roads may be flanked by zones); if
    // none has one, in the plan's station area, beside any road there
    let site: [number, number] | undefined;
    for (const z of s.zones) if (!site && z.use === 'industrial') site = structureSite(s, tick, new Set(cellsOfRuns(z.runs, s.grid)), used, false, used);
    if (!site && U.station_area !== undefined) {
      const a = s.areas.find((x) => x.id === U.station_area && x.access === 'playable');
      if (a) {
        // a reserve or retained-farm zone in the area first: it develops nothing, so the station displaces no growth
        for (const z of s.zones) if (!site && z.area === a.id && z.use === 'reserve') {
          site = structureSite(s, tick, new Set(cellsOfRuns(z.runs, s.grid)), used, true, used);
        }
        if (!site) site = structureSite(s, tick, new Set(a.cells), used, true, used);
      }
    }
    if (site) {
      const a: PlayerAction = { type: 'place_structure', kind: 'power_station', cell: xy(site[0], w), attach: xy(site[1], w) };
      money += plan.reserve;                                  // the reserve is the station's first year
      const acts = spend((st.yuan * 12) / st.build_months, a);
      if (acts.length) {
        used.add(site[0]);
        out.push(...acts); forex -= st.forex_usd ?? 0;
      } else money -= plan.reserve;
    }
  }

  // §13.4: on shared squares a road can be refused because the buildings need its land: the plan tries each one on a copy
  // first and goes without a refused one, as a player told so would
  const trial = plan.zone_roads || plan.roads_in_stretches ? cloneState(s) : undefined;
  const roadFits = (a: PlayerAction): boolean => {
    if (!trial) return true;
    try {
      applyWorksAction(trial, { params: p, works: p.works!, network: tick.network!, ...(tick.buildable ? { buildable: tick.buildable } : {}),
        ...(tick.landcover ? { landcover: tick.landcover } : {}) }, a);
      return true;
    } catch (e) {
      if (e instanceof SimValidationError && (plan.roads_in_stretches || e.code === 'road_squeezes_buildings')) return false;
      throw e;
    }
  };

  // 2. outbound roads, `roads_at_once` live road orders at a time (one by default)
  let roadSlots = (plan.roads_at_once ?? 1) - live.filter((o) => o.kind === 'road').length;
  if (roadSlots > 0) {
    let pending = live.some((o) => o.kind === 'road');
    for (const path of plan.roads_in_stretches ? plan.roads.flatMap((x) => openStretches(s, tick, x)) : plan.roads) {
      const r = roadOrder(s, tick, p, path);
      if (r === 'built' || r === 'blocked') continue;
      const a: PlayerAction = { type: 'build_road', path: r.cells.map((c) => xy(c, w)) };
      if (!roadFits(a)) continue;                 // refused for good, so it must not hold back the widening either
      pending = true;
      const acts = gateAllows(s, tick, a) ? spend(r.cost, a) : [];
      if (acts.length) {
        out.push(...acts);
        for (const c of r.cells) newRoad.add(c);
        if (--roadSlots > 0) continue;            // the next plan road that touches the network now
      }
      break;
    }
    // R8d (§5.12): then the plan's upgrades, one at a time, each when the money covers the cells still below its class
    if (!pending && W.roads) for (const u of plan.upgrades ?? []) {
      const cells = pathCells(w, u.path);
      if (!cells || s.turn < (u.from_turn ?? 0)) continue;
      const classes = roadClasses(s, tick.network);
      if (cells.some((c) => !classes.has(c))) continue;            // an upgrade runs along roads only
      const rank = (k: RoadClass) => ROAD_CLASSES.indexOf(k);
      const low = cells.filter((c) => rank(classes.get(c)!) < rank(u.class));
      if (!low.length) continue;
      const rate = W.road.yuan_per_cell / W.road.units_per_cell, units = (k: RoadClass) => W.roads!.classes[k].units_per_cell;
      const cost = low.reduce((n, c) => n + rate * (units(u.class) - units(classes.get(c)!)), 0);
      const a: PlayerAction = { type: 'build_road', path: u.path.map((pt) => [pt[0], pt[1]] as [number, number]), class: u.class };
      if (!roadFits(a)) continue;
      const acts = gateAllows(s, tick, a) ? spend(cost, a) : [];
      if (acts.length) out.push(...acts);
      break;
    }
  }

  // 3. servicing, phased to the crew pool. The usual plan runs one service order at a time, the zone with the least room
  // first. R12 (§5.9): a plan with design zones and several fronts forms every zone with a target side by side, each
  // front taking a share of the turn's crew, until the zone reaches its target.
  const liveService = live.filter((o) => o.kind === 'service' && !o.park);
  const fronts = Math.max(1, Math.floor(plan.service_fronts ?? 1));
  const targets = fronts > 1 ? designServiceTargets(s, tick, plan) : new Map<number, ServiceTarget>();
  const targetMode = targets.size > 0;
  if (!holdServicing && (targetMode ? liveService.length < fronts : liveService.length < (plan.services_at_once ?? 1))) {
    // R8a (§5.5): a cell's units and money follow its land cover, and an unrequisitioned cell owes compensation
    const capUnits = Math.floor(plan.crew_share * s.scenario.monthsPerTurn * p.capacity.local_crew);
    const rate = W.service.yuan_per_cell / W.service.units_per_cell;
    const req = new Set(s.requisitioned), land = netLand(s, tick.network);
    // R8b (§5.3): and its zone's tier scales the work, and the money per unit of it
    const cellCost = (z: Zone, c: number) => {
      const f = coverFactors(p, tick.landcover, c), k = intensityOf(p.growth, z), net = land(c) / CELL_M2;
      const u = Math.max(1, Math.round(W.service.units_per_cell * f.cost * k.formation_work * net));
      return { u, yuan: u * rate * (k.formation_cost / k.formation_work)
        + (tick.landcover && !req.has(c) ? f.compensation * W.service.yuan_per_cell * net : 0) };
    };
    if (capUnits >= W.service.units_per_cell && money + credit > 0) {
      const served = new Set(cellsOfRuns(s.servicedLand, s.grid));
      const works = new Set(s.cellWorks.map((x) => x.cell)), plots = ownPlots(s, W);
      const roads = plannedRoads(s, tick);
      const views = spatialViews(s, tick.network);
      const dev = developableLand(s, { network: tick.network, ...(tick.buildable ? { buildable: tick.buildable } : {}) }, p.growth);
      for (const x of s.fiscal.projects) if (x.cells && liveProject(x)) for (const c of cellsOfRuns(x.cells, s.grid)) served.add(c);
      // §13.4: a built road's cell can be formed; one still queued or planned waits, or its works would block the road
      const standing = roadClasses(s, tick.network);
      const queuedRoad = new Set([...live.flatMap((o) => o.path?.map((x) => x.cell) ?? []), ...newRoad]);
      // and one the plan will still widen waits too: once built on, it may have no land left for the wider road
      if (plan.zone_roads) for (const u of plan.upgrades ?? []) for (const c of pathCells(w, u.path) ?? []) {
        if (ROAD_CLASSES.indexOf(standing.get(c) ?? 'track') < ROAD_CLASSES.indexOf(u.class)) queuedRoad.add(c);
      }
      const roadFree = (c: number) => (plan.zone_roads ? standing.has(c) ? !queuedRoad.has(c) : !roads.has(c) && !used.has(c)
        : !roads.has(c)) && !newRoad.has(c);
      const ok = (c: number) => views.frontage.has(c) && !served.has(c) && !works.has(c) && !plots.has(c) && roadFree(c)
        && (!tick.buildable || inSorted(tick.buildable.cells, c));
      if (targetMode) {
        // Fronts are assigned by need: each turn a zone's share of the crews follows how far it is from its target, so
        // a large built zone gets several fronts and a small one gets one. Only the lowest unfinished stage is formed:
        // the built ground first, the graded works after it.
        const formed = (z: Zone) => cellsOfRuns(z.runs, s.grid).filter((c) => served.has(c) || works.has(c)).length;
        const perFront = Math.max(1, Math.floor(capUnits / fronts));
        let slots = fronts - liveService.length;
        const pending = new Map<number, number>();              // cells committed this turn, by zone
        const committed = new Set<number>();                    // cells committed this turn, anywhere
        while (slots > 0) {
          const open = s.zones
            .filter((z) => targets.has(z.id) && formed(z) + (pending.get(z.id) ?? 0) < targets.get(z.id)!.target)
            .filter((z) => (pending.get(z.id) ?? 0) < targets.get(z.id)!.rate)
            .filter((z) => cellsOfRuns(z.runs, s.grid).some((c) => !committed.has(c) && ok(c)));
          if (!open.length) break;
          const stage = Math.min(...open.map((z) => targets.get(z.id)!.stage));
          const pick = open.filter((z) => targets.get(z.id)!.stage === stage)
            .sort((a, b) => {
              const ta = targets.get(a.id)!, tb = targets.get(b.id)!;
              return (formed(a) + (pending.get(a.id) ?? 0)) / (ta.target * ta.weight)
                - (formed(b) + (pending.get(b.id) ?? 0)) / (tb.target * tb.weight)
                || ta.order - tb.order || a.id - b.id;
            })[0]!;
          const t = targets.get(pick.id)!;
          const room = Math.min(t.target - formed(pick) - (pending.get(pick.id) ?? 0), t.rate - (pending.get(pick.id) ?? 0));
          const cells: number[] = [];
          let units = 0, cost = 0;
          for (const c of cellsOfRuns(pick.runs, s.grid).filter((c) => !committed.has(c) && ok(c))) {
            const k = cellCost(pick, c);
            if (cells.length >= room || units + k.u > perFront || cost + k.yuan > money + credit) break;
            cells.push(c); units += k.u; cost += k.yuan;
          }
          if (!cells.length) break;
          const a: PlayerAction = { type: 'commit_works', zone: pick.id, cells: runsOfCells(cells, w),
            ...(plan.service_crews !== undefined ? { crew: plan.service_crews } : {}) };
          if (!gateAllows(s, tick, a)) break;
          out.push(...spend(cost, a));
          for (const c of cells) committed.add(c);
          pending.set(pick.id, (pending.get(pick.id) ?? 0) + cells.length);
          slots--;
        }
      } else {
        const candidates = s.zones.filter((z) => !z.owner && (z.use === 'industrial' || z.use === 'residential' || z.use === 'commercial'))
          .map((z) => ({ z, room: zoneRoomM2(s, z, dev.get(z.id) ?? 0, p.growth!), todo: cellsOfRuns(z.runs, s.grid).filter(ok) }))
          .filter((x) => x.todo.length > 0 && x.room < plan.room_ahead_m2)
          // R10c (§5.13): a plan may put the zone with the fewest cells left first on equal room
          .sort((a, b) => a.room - b.room || (plan.small_zones_first ? a.todo.length - b.todo.length : 0) || a.z.id - b.z.id);
        for (const pick of candidates.slice(0, (plan.services_at_once ?? 1) - liveService.length)) {
          const cells: number[] = [];
          let units = 0, cost = 0;
          for (const c of pick.todo) {
            const k = cellCost(pick.z, c);
            if (units + k.u > capUnits || cost + k.yuan > money + credit) break;
            cells.push(c); units += k.u; cost += k.yuan;
          }
          const a: PlayerAction = { type: 'commit_works', zone: pick.z.id, cells: runsOfCells(cells, w),
            ...(plan.service_crews !== undefined ? { crew: plan.service_crews } : {}) };
          if (cells.length && gateAllows(s, tick, a)) {
            out.push(...spend(cost, a));
          }
        }
      }
    }
  }

  // 4. facilities: the k-th entry of a type is placed once k − 1 of that type exist, beside the first zone of its area
  money += forSchools;
  const gaps = shortfall(s, tick, p);
  const seen = new Map<string, number>();
  for (const [facility, area] of plan.facilities) {
    const k = (seen.get(facility) ?? 0) + 1;
    seen.set(facility, k);
    const sp = W.facilities[facility];
    if (!sp || placements.filter((x) => x.kind === 'facility' && x.facility === facility).length >= k) continue;
    if (!gateAllows(s, tick, { type: 'place_structure', kind: 'facility', facility, cell: [0, 0], attach: [0, 0] })) break;
    const z = s.zones.find((x) => x.area === area && !x.owner);
    if (!z || sp.yuan > money + credit || (sp.forex_usd ?? 0) > forex) break;
    // the first free cell beside the zone is where a power source would go: leave it, or a clinic there could block the power
    const zoneCells = new Set(cellsOfRuns(z.runs, s.grid)), kept = structureSite(s, tick, zoneCells, used);
    const taken = kept ? new Set([...used, kept[0]]) : used;
    const site = publicSite(s, tick, p, gaps, facility, zoneCells, taken)
      ?? publicSite(s, tick, p, gaps, facility, new Set(s.areas.find((x) => x.id === area)!.cells), taken);   // no room beside the zone: any road in the area
    if (!site) continue;
    const a: PlayerAction = { type: 'place_structure', kind: 'facility', facility, cell: xy(site[0], w), attach: xy(site[1], w) };
    const acts = spend(sp.yuan, a);
    if (!acts.length) continue;
    used.add(site[0]);
    gaps.sites.push({ facility, cell: site[0] });
    out.push(...acts); forex -= sp.forex_usd ?? 0;
    break;
  }

  const gainAt = (facility: string, area: number, cell?: number) =>
    facilityGain(s, p, facility, area, tick.network, cell, gaps.far(facility === 'school' ? 'school' : 'health'), gaps.ways)?.people ?? 0;
  // chapters.md §5: then by need, a type at a time, while most of the new places would be used
  const building = new Set(live.flatMap((o) => (o.placement?.facility ? [o.placement.facility] : [])));
  const school = W.facilities.school;
  if (school && plan.school_plan && p.needs && s.needs) {
    const target = plan.school_plan, more = target.more, parallel = more && s.turn >= more.from_turn ? more.parallel : target.parallel;
    const away = gaps.far('school'), places = catchment(s, p, 'school', away, gaps.ways);
    const missing = [...places.demand].map(([area, pupils]) => ({
      area, seats: pupils * Math.max(1, target.target) - (places.served.get(area) ?? 0),
    }));
    const pending = live.filter((o) => o.placement?.facility === 'school').length
      + out.filter((a) => a.type === 'place_structure' && a.facility === 'school').length;
    let gap = missing.reduce((n, x) => n + x.seats - Math.max(0, 1 - target.target) * places.demand.get(x.area)!, 0) - pending * school.capacity;
    for (let n = pending; n < parallel && gap > 0 && missing.length;) {
      missing.sort((a, b) => b.seats - a.seats || a.area - b.area);
      const district = missing[0]!;
      if (district.seats < SCHOOL_WANTED * school.capacity || (school.forex_usd ?? 0) > forex) break;
      const siteIn = (area: number, least: number) => publicSite(s, tick, p, gaps, 'school', new Set(s.areas.find((a) => a.id === area)!.cells), used, least);
      // a full district's children walk to the nearest one with a plot, if enough of them would
      const next = (least: number) => [...(away.get(district.area) ?? [])].filter(([a]) => a !== district.area).sort((a, b) => a[1] - b[1] || a[0] - b[0])
        .reduce<[number, number] | undefined>((found, [a]) => {
          const plot = found ? undefined : siteIn(a, least);
          return found ?? (plot && (gainAt('school', a, plot[0]) >= SCHOOL_WANTED * school.capacity) ? plot : undefined);
        }, undefined);
      // well apart from the other schools first; but seats are short, so closer where there is no other plot
      const site = siteIn(district.area, ANY_TYPE_APART) ?? next(ANY_TYPE_APART) ?? siteIn(district.area, SCHOOLS_APART) ?? next(SCHOOLS_APART);
      if (!site) { missing.shift(); continue; }
      const a: PlayerAction = { type: 'place_structure', kind: 'facility', facility: 'school', cell: xy(site[0], w), attach: xy(site[1], w) };
      const acts = gateAllows(s, tick, a) ? spend(school.yuan, a) : [];
      if (!acts.length) break;
      used.add(site[0]);
      gaps.sites.push({ facility: 'school', cell: site[0] });
      out.push(...acts);
      forex -= school.forex_usd ?? 0;
      gap -= school.capacity;
      district.seats -= school.capacity;
      n++;
    }
  }
  const hospitals = [...s.structures, ...live.flatMap((o) => (o.placement ? [o.placement] : []))].filter((x) => x.facility === 'hospital').length;
  const hospitalDue = plan.people_per_hospital !== undefined && hospitals < Math.floor(s.pops.reduce((n, g) => n + g.size, 0) / plan.people_per_hospital);
  // stations have a slot of their own, so they never take a clinic's or a park's turn; they cost little, so theirs comes first
  const others = Math.max(0, (plan.facilities_by_need ?? 0) - [...building].filter((f) => f !== 'police_station').length);
  for (const police of [...(plan.stations_from_turn !== undefined && s.turn >= plan.stations_from_turn ? [true] : []), ...Array<boolean>(others).fill(false)]) {
    const options: { facility: string; area: number; worth: number; short: number; site?: [number, number] | undefined }[] = [];
    for (const [facility, sp] of Object.entries(W.facilities)) {
      if ((facility === 'police_station') !== police || (plan.school_plan && facility === 'school') || building.has(facility) || sp.yuan > money + credit || (sp.forex_usd ?? 0) > forex) continue;
      const capacity = sp.capacity / (facility === 'clinic' || facility === 'hospital' ? p.needs!.per_person.health : 1);
      const due = facility === 'hospital' && hospitalDue;
      for (const a of s.areas) {
        // where it stands decides whom it serves, so one with a reach is judged on its best site
        const site = p.needs!.reach?.[facility as FacilityType] && a.access === 'playable' ? publicSite(s, tick, p, gaps, facility, new Set(a.cells), used) : undefined;
        if (!site && p.needs!.reach?.[facility as FacilityType]) continue;
        const people = gainAt(facility, a.id, site?.[0]);
        if (people < (due ? 0.3 : 0.7) * capacity) continue;
        const residents = s.pops.reduce((n, g) => n + (g.area === a.id ? g.size : 0), 0);
        const own = a.facilities[FACILITY_STOCK[facility as FacilityType]] / sp.capacity;
        // an area with places for all its own people comes after the others; a hospital that is due comes first
        options.push({ facility, area: a.id, site, short: residents / (1 + own),
          worth: (people / sp.yuan) * (own * capacity >= residents ? 0.5 : 1) * (due ? 1000 : 1) });
      }
    }
    // people cross areas, so many areas serve about as many: among those, the one with the least of its own for its people
    const top = options.reduce((m, o) => (o.worth > (m?.worth ?? 0) ? o : m), options[0]);
    const best = options.filter((o) => o.facility === top?.facility).sort((a, b) =>
      Number(b.worth >= 0.85 * top!.worth) - Number(a.worth >= 0.85 * top!.worth) || b.short - a.short || a.area - b.area)
      .map((o) => ({ ...o, site: o.site ?? publicSite(s, tick, p, gaps, o.facility, new Set(s.areas.find((x) => x.id === o.area)!.cells), used) })).find((o) => o.site);
    if (!best) continue;
    const { site } = best as { site: [number, number] };
    building.add(best.facility);
    const a: PlayerAction = { type: 'place_structure', kind: 'facility', facility: best.facility, cell: xy(site[0], w), attach: xy(site[1], w) };
    if (!gateAllows(s, tick, a)) continue;
    const acts = spend(W.facilities[best.facility]!.yuan, a);
    if (!acts.length) continue;
    used.add(site[0]);
    gaps.sites.push({ facility: best.facility, cell: site[0] });
    out.push(...acts); forex -= W.facilities[best.facility]!.forex_usd ?? 0;
  }

  // chapters.md §5: a crossing project, once
  const X = plan.crossing, xt = X && tick.fiscal?.projects.find((t) => t.id === X.template);
  if (X && xt?.area !== undefined && s.turn >= X.from_turn && !s.fiscal.projects.some((x) => x.template === X.template)) {
    const a: PlayerAction = { type: 'commit_project', template: X.template, area: xt.area };
    // it costs more than a quarter's budget, so it is paid outside it
    money += spare.money; credit += spare.credit;
    if (gateAllows(s, tick, a)) out.push(...spend(p.projects[X.template]!.budget!, a));
    money -= spare.money; credit -= spare.credit;
  }

  // 5. pool teams
  for (const team of plan.teams) {
    const tp = p.teams[team];
    if (!tp || s.fiscal.contracts.some((c) => c.team === team && contractLive(s, c))) continue;
    const a: PlayerAction = { type: 'contract_team', team, mode: 'pool' };
    const cost = 12 * tp.cost_per_month * cityPrices(s);
    if (money + credit >= cost && gateAllows(s, tick, a)) {
      out.push(...spend(cost, a));
    }
  }
  return out;
}
