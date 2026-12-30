/**
 * Municipal works orders (buildings-and-construction §13.2, R2): the six works actions, zone-edit detaching, the
 * monthly work inside the construction pool, and the preview. Orders are paid as their work is done, through the
 * ledger, at one yuan-per-unit rate per order: the cost of k more units is round(rate × (unitsDone + k)) − spent.
 */
import { applyChangeUse } from './change-use.js';
import { applySellLand } from './land-sale.js';
import {
  PRIORITIES, addObligation, buildPrices, cityPrices, liveProject, moneyForProjects, payProject, post, projectFunds, type Priority,
} from './fiscal.js';
import { FACILITY_STOCK, ROAD_CLASSES, intensityOf, type CellWorksParams, type RoadClass, type SliceParams, type StructureWorksParams, type WorksParams } from './params.js';
import { roadClasses, setRoadClass, type FreightContent } from './freight.js';
import { CELL_M2, netLand, sumLand, type CellLand } from './land.js';
import { heldCells } from './neighbours.js';
import { apartOf, pairKey, roadJoins, setApart, type RoadsApart } from './network.js';
import { landTiers, tierShortfallM2, zoneBuiltM2 } from './floor.js';
import { INTENSITIES } from './enums.js';
import { railwayAxis, railwayCells, type StartNetwork } from './sites.js';
import { cloneState, type GameState, type PlayerAction } from './state.js';
import type { SimEvent, TickStep } from './step.js';
import {
  OFFERED_STRUCTURES, WORKS_PACES, advanceCellWorks, canGrow, checkPlacement, isPowerStation, liveOrder, placeStructure, spatialViews, STRUCTURE_KINDS,
  type CellWork, type PathCell, type PlacedStructure, type SpatialViews, type StructureKind, type StructurePlacement, type WorksOrder, type WorksPace,
  ownPlots,
} from './works.js';
import { SimValidationError, type ValidationCode, type ValidationMeta } from './validation.js';
import { cellsOfRuns, checkHigh, parkCells, type AvenueAt } from './zones.js';
import { bridgeAt, buildableNow, fillableNow, firmGround, offshore, startSettling, type FillKind } from './fill.js';
import { coverFactors, groundAt, landCoverAt, type LandCover, type LandCoverClass } from './landcover.js';

export interface WorksContent {
  params: SliceParams; works: WorksParams; network: StartNetwork; buildable?: { cells: Uint32Array };
  landcover?: LandCover;                  // R8a (§5.5): a cell's formation units and compensation, and which roads bridge
  freight?: FreightContent;               // R8d (§5.12): construction materials through the mainland gateways
  protectedCells?: ReadonlySet<number>;   // §5.3: opening protected historic cells (e.g. Shenzhenxu core)
  vector?: {                              // R15 controlled session: every order uses vector assets
    area(o: WorksOrder): number | undefined;
    usable(o: WorksOrder): number;
    progress(o: WorksOrder, units: number, pay: number): void;
  };
}

const WORKS_ACTIONS: readonly string[] = ['commit_works', 'build_road', 'place_structure', 'cancel_works', 'set_works_paused',
  'set_works_priority', 'set_works_crews', 'set_works_pace', 'firm_ground'];
export const isWorksAction = (a: PlayerAction) => WORKS_ACTIONS.includes(a.type);

// ---- shared lookups ----

function inSorted(sorted: Uint32Array, v: number): boolean {
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1, x = sorted[m]!;
    if (x === v) return true;
    if (x < v) lo = m + 1; else hi = m - 1;
  }
  return false;
}
const playable = (s: GameState, c: number) => s.areas.some((a) => a.access === 'playable' && inSorted(a.cells, c));
const neighbours = (c: number, w: number, h: number) => {
  const out: number[] = [], x = c % w;
  if (x > 0) out.push(c - 1);
  if (x + 1 < w) out.push(c + 1);
  if (c >= w) out.push(c - w);
  if (c < w * (h - 1)) out.push(c + w);
  return out;
};

/** Road cells that exist now: the start network's and the built ones. */
function roadSet(s: GameState, net: StartNetwork): Set<number> {
  return new Set([...net.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...s.roads]);
}
const queuedPath = (s: GameState) => new Set(s.worksOrders.filter((o) => liveOrder(o) && o.path).flatMap((o) => o.path!.map((p) => p.cell)));
const footprints = (s: GameState) => new Set([...s.structures.map((x) => x.cell),
  ...s.worksOrders.filter((o) => liveOrder(o) && o.placement).map((o) => o.placement!.cell)]);

function structureParams(w: WorksParams, kind: StructureKind, facility?: string): StructureWorksParams {
  if (kind === 'facility') {
    const f = facility !== undefined ? w.facilities[facility] : undefined;
    if (!f) throw new Error(`no facility type ${facility}`);
    return f;
  }
  const sp = w.structures[kind];
  if (!sp) throw new Error(`no structure type ${kind}`);
  return sp;
}
function stationSpec(w: WorksParams, kind: StructureKind | undefined): (StructureWorksParams & { build_months: number }) | undefined {
  if (kind === 'power_station') return w.structures.power_station;
  if (kind === 'gas_turbine') return w.structures.gas_turbine;
  return undefined;
}
/** The works params at today's building prices (chapters.md §4): for estimates; an order keeps `price` from its first day. */
export function pricedWorks(w: WorksParams, k: number): WorksParams {
  if (k === 1) return w;
  const all = <T extends { yuan: number }>(r: Record<string, T | undefined>) =>
    Object.fromEntries(Object.entries(r).filter(([, x]) => x !== undefined).map(([id, x]) => [id, { ...x!, yuan: x!.yuan * k }]));
  const cell = (c: CellWorksParams) => ({ ...c, yuan_per_cell: c.yuan_per_cell * k });
  return { ...w, ...(w.park ? { park: { ...w.park, yuan_per_cell: w.park.yuan_per_cell * k } } : {}), service: cell(w.service), road: cell(w.road), bridge: cell(w.bridge),
    structures: all(w.structures) as WorksParams['structures'], facilities: all(w.facilities) as WorksParams['facilities'] };
}
const atPrice = (s: GameState, w: WorksParams) => { const k = buildPrices(s, w); return k === 1 ? {} : { price: k }; };
const cellRate = (c: CellWorksParams) => c.yuan_per_cell / c.units_per_cell;
/** The order's yuan per unit, from params by its kind (§13.2). */
function rateOf(o: WorksOrder, w: WorksParams): number {
  if (o.cofinanced || o.estate !== undefined) return 0;                // R9 (§5.8): an investor pays for it
  const k = o.price ?? 1;
  if (o.park && w.park) return cellRate(w.park) * k;
  if (o.kind === 'service') return cellRate(w.service) * (o.rateFactor ?? 1) * k;
  if (o.kind === 'road') return cellRate(w.road) * k;
  const sp = structureParams(w, o.placement!.kind, o.placement!.facility);
  return (sp.yuan / sp.units) * k;
}
/** R9 (§5.6): the order's pace step: crew units per unit of work, and money per unit times the normal rate. */
export function paceStep(o: Pick<WorksOrder, 'pace'>, w: WorksParams): { units: number; money: number } {
  return o.pace && w.pace ? w.pace[o.pace] : { units: 1, money: 1 };
}
/**
 * The cells an order's crews can reach. Preparing land for building needs road frontage at each cell. A park needs one
 * entrance: once a road reaches any of its cells, the crews can walk to the rest (zoning-and-redevelopment §3.3).
 */
function workReach(s: GameState, o: WorksOrder, views: SpatialViews): SpatialViews['frontage'] {
  if (!o.park) return views.frontage;
  const mine = s.cellWorks.filter((w) => w.order === o.id), z = s.zones.find((q) => q.id === o.zone);
  const all = z ? cellsOfRuns(z.runs, s.grid) : mine.map((w) => w.cell);
  const gate = all.map((c) => views.frontage.get(c)).filter((f) => f !== undefined).sort((a, b) => a.depth - b.depth)[0];
  return new Map(gate ? mine.map((w) => [w.cell, views.frontage.get(w.cell) ?? { ...gate, depth: Number.MAX_SAFE_INTEGER }]) : []);
}
/** The cost of the order's first `units` units: sunk money at the last pace change, then the current step's rate. */
function costTo(o: WorksOrder, w: WorksParams, units: number): number {
  const r = rateOf(o, w) * paceStep(o, w).money, b = o.paceBase;
  return b ? b.spent + Math.round(r * (units - b.units)) : Math.round(r * units);
}
const EPS = 1e-9;
/**
 * R9 (§5.6): the crew units a month's `work` units take at the order's pace, ceil(work × units). Whole units each
 * month, so a month's spare fraction of a crew unit passes down the queue. Normal: the same number.
 */
function crewFor(o: WorksOrder, w: WorksParams, work: number): number {
  const u = paceStep(o, w).units;
  return u === 1 ? work : Math.ceil(work * u - EPS);
}
/** R9: the whole units of work `crew` crew units do in a month at the order's pace, floor(crew ÷ units). */
function workFor(o: WorksOrder, w: WorksParams, crew: number): number {
  const u = paceStep(o, w).units;
  return u === 1 ? crew : Math.floor(crew / u + EPS);
}
/**
 * R13 B2 (§5.6): the cells of a service order with road reach. Each one carries a `works.crew_per_cell` crew a
 * month, so a larger block is not one flat cap shared by every cell. A formed cell still counts: it is the front the
 * crews stand on while the row behind it opens, and the order's remaining work caps the draw anyway. Counting only
 * unfinished cells would shrink the cap as the order nears its end and leave the last cells with a long tail.
 */
export function orderReachableCells(s: GameState, o: WorksOrder, views?: SpatialViews): number {
  if (o.kind !== 'service') return 1;
  const reach = views && workReach(s, o, views);
  let n = 0;
  for (const x of s.cellWorks) {
    if (x.order !== o.id) continue;
    if (!reach || reach.has(x.cell)) n++;
  }
  return n;
}
/**
 * R13 B2 (§5.6): the most crews an order may draw this month before the city pool, materials, money and its own
 * remaining work cap it. A service order scales with its reached cells; a road works one active front
 * (its next path cell) and a structure one site. `o.crew` is a flat override that replaces the default.
 */
export function orderCrewCap(s: GameState, o: WorksOrder, w: WorksParams, views?: SpatialViews): number {
  if (o.crew !== undefined) return o.crew;
  if (o.kind === 'service') return Math.max(1, orderReachableCells(s, o, views) * w.crew_per_cell);
  return Math.max(1, w.crew_per_front);
}
function checkPace(w: WorksParams, k: unknown): WorksPace {
  if (k === undefined) return 'normal';
  if (!(WORKS_PACES as readonly unknown[]).includes(k)) throw new Error(`unknown pace ${String(k)}; one of ${WORKS_PACES.join(', ')}`);
  if (k !== 'normal' && !w.pace) throw new Error('a works pace needs works.pace in the params');
  return k as WorksPace;
}
/**
 * R9 (§5.6): an order a pace cannot speed up, with the code the UI localizes. A station builds at its own pace; a
 * co-financed order's pace is its investor's and is refused as a plain message (the city is not the payer).
 */
function paceRefusal(o: WorksOrder): { code: ValidationCode; message: string } | undefined {
  if (o.placement && isPowerStation(o.placement.kind)) {
    return { code: 'station_own_pace', message: 'a power station is built at its own pace, over its build months' };
  }
  return undefined;
}
const investorPays = 'a co-financed order is paid by its investor: its pace is theirs';
/** Set a new order's pace before its budget is priced (§5.6). */
function withPace(o: WorksOrder, w: WorksParams, k: unknown): WorksOrder {
  const p = checkPace(w, k);
  if (p !== 'normal') {
    const why = paceRefusal(o);
    if (why) throw new SimValidationError(why.code, why.message);
    if (o.cofinanced) throw new Error(investorPays);
    o.pace = p;
  }
  return o;
}
/** R9 (§5.6): change a live order's pace. Sunk work and money stay; the unworked units are re-priced at the new step. */
function setPace(s: GameState, wc: WorksContent, o: WorksOrder, k: unknown): void {
  const p = checkPace(wc.works, k);
  if ((o.pace ?? 'normal') === p) return;
  const why = p !== 'normal' ? paceRefusal(o) : undefined;
  if (why) throw new SimValidationError(why.code, why.message);
  if (p !== 'normal' && o.cofinanced) throw new Error(investorPays);
  o.paceBase = { units: o.unitsDone, spent: o.spent };
  if (p === 'normal') delete o.pace; else o.pace = p;
  o.budget = costTo(o, wc.works, o.unitsTotal);
  if (moneyForProjects(s, wc.params) < 0) afterCommit(s, wc.params); else afterCancel(s, wc.params);
}

function findOrder(s: GameState, id: number): WorksOrder {
  const o = s.worksOrders.find((q) => q.id === id);
  if (!o) throw new Error(`no works order ${id}`);
  if (!liveOrder(o)) throw new Error(`works order ${id} is ${o.stage}`);
  return o;
}
function checkPriority(p: Priority | undefined): Priority {
  if (p !== undefined && !(PRIORITIES as readonly string[]).includes(p)) throw new Error(`unknown priority ${p}`);
  return p ?? 'normal';
}
const toCell = (s: GameState, xy: unknown): number => {
  if (!Array.isArray(xy) || xy.length !== 2 || !xy.every(Number.isSafeInteger)) throw new Error('expected an [x,y] cell');
  const [x, y] = xy as [number, number];
  if (x < 0 || y < 0 || x >= s.grid.width || y >= s.grid.height) throw new SimValidationError('cell_off_grid', `cell ${x},${y} is off the grid`);
  return y * s.grid.width + x;
};

/** Expand orthogonal [x,y] waypoints into ordered, four-connected cells, as start_network.yaml's are. */
export function expandPath(s: GameState, waypoints: unknown): number[] {
  if (!Array.isArray(waypoints) || waypoints.length < 1) throw new Error('a road path needs waypoints');
  const cells = [toCell(s, waypoints[0])];
  for (let i = 1; i < waypoints.length; i++) {
    toCell(s, waypoints[i]);
    let [x, y] = waypoints[i - 1] as [number, number];
    const [tx, ty] = waypoints[i] as [number, number];
    const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
    if ((dx === 0) === (dy === 0)) throw new Error('road waypoints must be distinct and orthogonal');
    while (x !== tx || y !== ty) { x += dx; y += dy; cells.push(y * s.grid.width + x); }
  }
  return cells;
}

// ---- closing, detaching and the loan flag ----

/** Close an order with nothing left to do: done if it worked, cancelled if not. */
function settle(s: GameState, o: WorksOrder, w: WorksParams): void {
  if (o.unitsDone < o.unitsTotal) return;
  o.stage = o.unitsDone > 0 ? 'done' : 'cancelled';
  delete o.waiting;
  if (o.stage !== 'done') return;
  o.completed = s.date;
  // R4 (phase1-slice §5.11): finished works owe maintenance on what they cost, from the next month
  const maint = ((o.spent + (o.estate ?? 0)) * w.maint_rate_year) / 12;
  if (Math.round(maint) > 0) addObligation(s, { kind: 'maintenance', perMonth: maint, index: 'prices', baseWage: cityPrices(s), from: s.date + 1,
    createdBy: `works.${o.id}` });
}
/** Take `units` of unstarted or remaining work off an order, with their budget. */
function shrink(s: GameState, o: WorksOrder, w: WorksParams, units: number): void {
  o.unitsTotal -= units;
  o.budget = costTo(o, w, o.unitsTotal);
  settle(s, o, w);
}
function afterCommit(s: GameState, p: SliceParams): void {
  // R11a (§5.14): a commit that overruns is covered by the regime's construction line when it is open, else by the
  // state bank's project loan (finance step 5 decides between them)
  if (moneyForProjects(s, p) < 0) s.fiscal.loanWanted = true;
}
function afterCancel(s: GameState, p: SliceParams): void {
  if (s.fiscal.loanWanted && moneyForProjects(s, p) >= 0) s.fiscal.loanWanted = false;
}

/**
 * After a zone edit or removal: a service work whose cell left its zone is cancelled if unstarted, detached if
 * started (it keeps its sunk work; the order gives up its remaining units and their budget).
 */
export function syncWorksToZones(s: GameState, wc: WorksContent): void {
  const zoneCells = new Map(s.zones.map((z) => [z.id, new Set(cellsOfRuns(z.runs, s.grid))]));
  const touched = new Set<WorksOrder>();
  const keep: CellWork[] = [];
  for (const w of s.cellWorks) {
    const o = w.order !== undefined ? s.worksOrders.find((q) => q.id === w.order) : undefined;
    if (!o || !liveOrder(o) || zoneCells.get(w.zone)?.has(w.cell)) { keep.push(w); continue; }
    o.unitsTotal -= w.workTotal - w.workDone;
    touched.add(o);
    if (w.workDone === 0) continue;                       // cancelled: the record goes
    delete w.order;                                       // detached: sunk work stays on the land
    keep.push(w);
  }
  s.cellWorks = keep;
  for (const o of touched) { o.budget = costTo(o, wc.works, o.unitsTotal); settle(s, o, wc.works); }
  if (touched.size) afterCancel(s, wc.params);
}

// ---- the actions ----

function commitWorks(s: GameState, wc: WorksContent, a: PlayerAction & { type: 'commit_works' }): WorksOrder {
  const z = s.zones.find((q) => q.id === a.zone);
  if (!z) throw new Error(`no zone ${a.zone}`);
  if (z.owner) throw new SimValidationError('held_by_neighbour', `zone ${z.id} is run by ${z.owner}`, { zone: z.id, neighbour: z.owner });
  if (z.protected) throw new SimValidationError('zone_protected', `zone ${z.id} is a protected site: it cannot be formed`, { zone: z.id });
  if (z.sale) throw new SimValidationError('zone_sold', `zone ${z.id} is sold or on offer`, { zone: z.id });
  const priority = checkPriority(a.priority);
  checkPace(wc.works, a.pace);
  const inZone = cellsOfRuns(z.runs, s.grid);
  if (z.intensity === 'high') checkHigh(s, inZone, avenueAt(wc));   // R8b (§5.3): the avenue may have gone since
  const tier = intensityOf(wc.params.growth, z);
  const served = new Set(cellsOfRuns(s.servicedLand, s.grid)), settling = new Set(s.settling?.map((x) => x.cell));
  for (const x of s.fiscal.projects) if (x.cells && liveProject(x)) for (const c of cellsOfRuns(x.cells, s.grid)) served.add(c);
  const land = netLand(s, wc.network), queued = queuedPath(s);   // b&c §13.4: a built road shares its cell
  const live = new Set(s.worksOrders.filter(liveOrder).map((o) => o.id));
  const works = new Map(s.cellWorks.map((w) => [w.cell, w]));
  const park = z.use === 'park', planned = z.intensity ?? 'standard', tiers = a.upgrade ? landTiers(s) : undefined;
  if (park && (a.upgrade || !wc.works.park)) throw new SimValidationError('zone_no_formable', `zone ${z.id} is a park`, { zone: z.id });
  // what is on the ground: a park is never laid out over a building, a road or a site at work
  const taken = park ? new Set([...parkCells(s), ...(s.floor ?? []).map((r) => r.cell), ...roadSet(s, wc.network), ...footprints(s)]) : undefined;
  const plots = ownPlots(s, wc.works);
  const eligible = (c: number) => {
    const w = works.get(c), idle = !w || w.order === undefined || !live.has(w.order);
    if (land(c) <= 0 || queued.has(c) || !idle || settling.has(c)) return false;
    if (tiers) return served.has(c) && INTENSITIES.indexOf(tiers.get(c) ?? 'standard') < INTENSITIES.indexOf(planned);
    if (taken) return !taken.has(c);
    return !served.has(c) && w?.stage !== 'serviced' && !w?.park && !plots.has(c);
  };
  // as M4's site preparation: an unbuildable cell adds no capacity, so it is never serviced (§5.5, §13.2). With the
  // land-cover layer (R8a), the buildable cells are the formable classes'; a village, hill or water cell is refused
  // a park may also take a hill, which nobody can build on (zoning §3.3)
  // land-reclamation.md: and water the city may fill now, for a block that will be built on
  const wet = (c: number) => (wc.works.fill && !park && !tiers ? fillableNow(s, wc.landcover, c) : undefined);
  const ground = buildableNow(s, wc.buildable);
  const buildable = (c: number) => !ground || inSorted(ground.cells, c) || wet(c) !== undefined
    || (park && !!wc.landcover && landCoverAt(wc.landcover, c) === 'hill');
  const why = (c: number) => {
    const k = wc.landcover ? landCoverAt(wc.landcover, c) : undefined;
    return k ? `its land cover is ${k}, which is not formable` : 'site formation there adds no capacity';
  };
  let cells: number[];
  if (a.cells !== undefined) {
    const zc = new Set(inZone);
    cells = [...new Set(cellsOfRuns(a.cells, s.grid))].sort((x, y) => x - y);
    for (const c of cells) {
      if (!zc.has(c)) throw new SimValidationError('cell_not_in_zone', `cell ${c} is not in zone ${z.id}`, { cell: c, zone: z.id });
      if (!buildable(c)) {
        const landCover = wc.landcover ? landCoverAt(wc.landcover, c) : undefined;
        throw new SimValidationError('cell_not_buildable', `cell ${c} is not buildable: ${why(c)}`,
          landCover ? { cell: c, landCover } : { cell: c });
      }
      if (!eligible(c)) {
        throw new SimValidationError('cell_already_formed', `cell ${c} is already formed, a road, or already has works`, { cell: c });
      }
    }
  } else {
    if (wc.landcover && !inZone.some(buildable)) {
      throw new SimValidationError('zone_no_formable', `zone ${z.id} has no formable land`, { zone: z.id });
    }
    cells = inZone.filter((c) => buildable(c) && eligible(c));
  }
  if (wc.landcover?.fill) {                      // land-reclamation.md: sea is filled outward from the shore
    const far = offshore(s, wc.landcover, cells);
    if (far.size && (a.cells !== undefined || far.size === cells.length)) {
      const cell = Math.min(...far);
      throw new SimValidationError('fill_from_shore', `cell ${cell} is sea with no land or filled ground beside the order`, { cell });
    }
    if (far.size) cells = cells.filter((c) => !far.has(c));
  }
  if (!cells.length && a.upgrade) throw new SimValidationError('nothing_to_upgrade', `zone ${z.id} is already prepared for its plan`, { zone: z.id });
  if (!cells.length) throw new SimValidationError('zone_no_cells_left', `zone ${z.id} has no cells left for site formation`, { zone: z.id });
  const id = s.nextOrderId++;
  let units = 0, money = 0;                // money: an upgrade's units, each at its own step's cost for its work
  const stands = new Set((s.floor ?? []).map((r) => r.cell));
  const added: CellWork[] = [];
  for (const c of cells) {
    const w = works.get(c);
    if (park) {
      added.push({ cell: c, zone: z.id, workTotal: wc.works.park!.units_per_cell, workDone: 0, stage: 'planned', order: id, park: true });
      units += wc.works.park!.units_per_cell;
      continue;
    }
    if (tiers) {
      const from = intensityOf(wc.params.growth, { intensity: tiers.get(c) ?? 'standard' }), built = stands.has(c) ? wc.works.retrofit_built ?? 1 : 1;
      const u = Math.max(1, Math.round(wc.works.service.units_per_cell * coverFactors(wc.params, wc.landcover, c).cost
        * (tier.formation_work - from.formation_work) * built * (land(c) / CELL_M2)));
      // a half-done upgrade to this same tier is taken up where it stopped
      if (w?.upgrade && w.stage !== 'serviced' && (w.tier ?? 'standard') === planned) { w.order = id; w.zone = z.id; units += w.workTotal - w.workDone; continue; }
      added.push({ cell: c, zone: z.id, workTotal: u, workDone: 0, stage: 'planned', order: id, upgrade: true, ...(z.intensity ? { tier: z.intensity } : {}) });
      units += u;
      money += u * (tier.formation_cost - from.formation_cost) / (tier.formation_work - from.formation_work);
      continue;
    }
    if (w) { w.order = id; w.zone = z.id; units += w.workTotal - w.workDone; continue; }   // adopt a detached work
    // R8a (§5.5): the class scales the cell's units, so its money too, at the order's one rate
    // R8b (§5.3): the tier scales its work; the order's rate carries the tier's money per unit of that work
    const u = Math.max(1, Math.round(wc.works.service.units_per_cell * coverFactors(wc.params, wc.landcover, c).cost * tier.formation_work
      * (land(c) / CELL_M2)));
    const fill = wet(c);
    added.push({ cell: c, zone: z.id, workTotal: u, workDone: 0, stage: 'planned', order: id,
      ...(z.intensity ? { tier: z.intensity } : {}), ...(fill ? { fill } : {}) });
    units += u;
  }
  const replaced = new Set(added.map((w) => w.cell));
  s.cellWorks = [...s.cellWorks.filter((w) => !replaced.has(w.cell)), ...added].sort((x, y) => x.cell - y.cell);
  const fresh = added.reduce((n, w) => n + w.workTotal, 0);
  const rate = park ? 1 : tiers ? (fresh ? money / fresh : 1) : tier.formation_cost / tier.formation_work;
  const o: WorksOrder = { id, kind: 'service', priority, paused: false, committed: s.date, stage: 'queued',
    unitsTotal: units, unitsDone: 0, budget: 0, spent: 0, zone: z.id,
    ...(park ? { park: true as const } : a.upgrade ? { upgrade: true as const } : {}), ...(rate !== 1 ? { rateFactor: rate } : {}), ...atPrice(s, wc.works) };
  withPace(o, wc.works, a.pace);
  // R13 B2: a plan may commit its servicing at a fixed monthly cap; the player's orders use the per-cell default.
  if (a.crew !== undefined) {
    if (!Number.isSafeInteger(a.crew) || a.crew < 1) throw new Error('crew must be a whole number >= 1');
    const max = Math.max(wc.works.crew_per_front, wc.works.crew_per_cell) * 10;
    if (a.crew > max) throw new SimValidationError('crews_over_max', `crews may be at most ${max} per order`, { max });
    o.crew = a.crew;
  }
  o.budget = costTo(o, wc.works, units);
  s.worksOrders.push(o);
  requisition(s, wc, cells, `works.${id}`, land);
  return o;
}

/**
 * Land compensation (征地补偿, R8a §5.5): one obligation due next month for the committed cells not yet requisitioned,
 * which join the sorted list. Cancelling refunds nothing, and a requisitioned cell never owes again.
 */
function requisition(s: GameState, wc: WorksContent, cells: readonly number[], ref: string, land: CellLand): void {
  if (!wc.landcover) return;
  const have = new Set(s.requisitioned);
  const fresh = cells.filter((c) => !have.has(c));
  if (!fresh.length) return;
  const owed = fresh.reduce((n, c) => n + coverFactors(wc.params, wc.landcover, c).compensation * wc.works.service.yuan_per_cell * (land(c) / CELL_M2), 0) * buildPrices(s, wc.works);
  s.requisitioned = [...have, ...fresh].sort((a, b) => a - b);
  if (Math.round(owed) > 0) addObligation(s, { kind: 'compensation', perMonth: owed, index: 'none', from: s.date + 1, until: s.date + 1, createdBy: ref });
}

/**
 * A road drag (b&c §13.2, R7): cells that are already a road (start, built or in a live road order's path) are
 * stripped anywhere along it, so a drag may start on, run along or cross a road. What is left is one or more
 * segments; each becomes its own `road` order, built from the network outward. A road may run through formed land
 * (b&c §13.4) unless the buildings there would no longer fit.
 */
function buildRoad(s: GameState, wc: WorksContent, a: PlayerAction & { type: 'build_road' }): WorksOrder[] {
  const priority = checkPriority(a.priority);
  checkPace(wc.works, a.pace);
  const k = a.class ?? 'street';
  if (!(ROAD_CLASSES as readonly string[]).includes(k)) throw new Error(`unknown road class ${k}`);
  if (k !== 'street' && !wc.works.roads) throw new Error('road classes need works.roads in the params');
  const cells = expandPath(s, a.path);
  const roads = roadSet(s, wc.network), queued = queuedPath(s), feet = footprints(s);
  const classes = roadClasses(s, wc.network), upgrades = new Set<number>();
  const works = new Set(s.cellWorks.filter((w) => !wc.network.roadWidthM || w.stage !== 'serviced').map((w) => w.cell));
  const track = railwayAxis(wc.network, s.grid.width);
  const seen = new Set<number>();
  const segments: number[][] = [];
  let run: number[] = [];
  for (const [i, c] of cells.entries()) {
    if (seen.has(c)) throw new SimValidationError('road_crosses_self', `the road path crosses itself at cell ${c}`, { cell: c });
    seen.add(c);
    // R8d (§5.12): a built or start road of a lower class is upgraded; any other road, or a queued cell, is stripped
    if (roads.has(c) && !queued.has(c) && rank(classes.get(c) ?? 'street') < rank(k)) { upgrades.add(c); run.push(c); continue; }
    if (roads.has(c) || queued.has(c)) {               // already a road: stripped, and it ends the segment
      if (run.length) segments.push(run);
      run = [];
      continue;
    }
    if (!playable(s, c)) throw new SimValidationError('cell_not_playable', `cell ${c} is not playable land`, { cell: c });
    if (wc.protectedCells?.has(c)) throw new SimValidationError('cell_protected_site', `cell ${c} is a protected historic site`, { cell: c });
    if (feet.has(c)) throw new SimValidationError('cell_holds_structure', `cell ${c} holds a structure`, { cell: c });
    if (works.has(c)) throw new SimValidationError('cell_has_works', `cell ${c} has works`, { cell: c });
    if (track.has(c)) {                                // railway.md §2: straight over the track, or not at all
      const over = track.get(c) === 'y' ? 1 : track.get(c) === 'x' ? s.grid.width : 0;
      const joined = (n: number, k: number) => cells[k] === n || (cells[k] === undefined && (roads.has(n) || queued.has(n)));
      const straight = over > 0 && !track.has(c - over) && !track.has(c + over)
        && ((joined(c - over, i - 1) && joined(c + over, i + 1)) || (joined(c + over, i - 1) && joined(c - over, i + 1)));
      if (!straight) throw new SimValidationError('road_along_railway', `the road must cross the railway straight over at cell ${c}`, { cell: c });
    }
    run.push(c);
  }
  if (run.length) segments.push(run);
  const apart = joinsAfter(s, cells, segments, upgrades, (c) => roads.has(c) || queued.has(c));
  if (!segments.length) {
    // a drag between two roads kept apart only joins them (§13.5)
    if (apart.size === apartOf(s).size) throw new SimValidationError('road_no_new', 'that drag adds no new road');
    checkSqueeze(s, wc, new Map(), apart);
    setApart(s, apart);
    return [];
  }
  // either end of each segment may touch the network (R4.5): one drawn toward it is reversed, so it is built outward
  const touches = (c: number) => roadJoins({ has: (n) => roads.has(n) || queued.has(n) }, c, s.grid.width).length > 0;
  const oriented = segments.map((seg) => {
    if (upgrades.has(seg[0]!) || touches(seg[0]!)) return seg;
    if (upgrades.has(seg[seg.length - 1]!) || touches(seg[seg.length - 1]!)) return [...seg].reverse();
    throw new SimValidationError('road_needs_connection', 'a new road must start or end next to a road');
  });
  checkSqueeze(s, wc, new Map(segments.flat().map((c) => [c, k])), apart);
  setApart(s, apart);
  const W = wc.works;
  return oriented.map((seg) => {
    const path: PathCell[] = seg.map((cell) => {
      // R8a (§5.5): with the land-cover layer only water and tidal flats bridge; a hill or village cell is road
      const bridge = wc.landcover ? bridgeAt(s, wc.landcover, cell) : wc.buildable !== undefined && !inSorted(wc.buildable.cells, cell);
      if (!upgrades.has(cell)) return { cell, bridge, units: classUnits(W, k, bridge), ...(k !== 'street' ? { class: k } : {}) };
      return { cell, bridge, units: classUnits(W, k, bridge) - classUnits(W, classes.get(cell)!, bridge), class: k, upgrade: true };
    });
    const units = path.reduce((n, c) => n + c.units, 0);
    const o: WorksOrder = { id: s.nextOrderId++, kind: 'road', priority, paused: false, committed: s.date, stage: 'queued',
      unitsTotal: units, unitsDone: 0, budget: 0, spent: 0, path, ...atPrice(s, W) };
    withPace(o, W, a.pace);
    o.budget = costTo(o, W, units);
    s.worksOrders.push(o);
    return o;
  });
}

/**
 * b&c §13.5: the pairs kept apart once this drag is built. A new cell joins along the drag, at either end of its
 * stretch, and past a dead end pointing at it. Any other road beside it stays apart.
 */
function joinsAfter(s: GameState, drag: readonly number[], segments: readonly number[][], upgrades: ReadonlySet<number>,
  isRoad: (c: number) => boolean): RoadsApart {
  const W = s.grid.width, before = apartOf(s), after = new Set(before);
  const along = new Set(drag.slice(1).map((c, i) => pairKey(drag[i]!, c)));
  for (const k of along) after.delete(k);
  const ends = new Set(segments.flatMap((seg) => [seg[0]!, seg[seg.length - 1]!]));
  const fresh = new Set(segments.flat().filter((c) => !upgrades.has(c)));
  const deadEnd = (n: number, c: number) => roadJoins({ has: isRoad }, n, W, before).every((x) => x === 2 * n - c);
  for (const c of fresh) for (const n of neighbours(c, W, s.grid.height)) {
    if (!isRoad(n) && !fresh.has(n)) continue;
    if (along.has(pairKey(c, n)) || ends.has(c) || (fresh.has(n) ? ends.has(n) : deadEnd(n, c))) { after.delete(pairKey(c, n)); continue; }
    after.add(pairKey(c, n));
  }
  return after;
}

/**
 * b&c §13.4: refuse roads that take formed land a zone's buildings need. It covers every cell that loses land: the
 * new cells, the upgraded ones, and a shared cell beside them whose road gains an arm.
 */
function checkSqueeze(s: GameState, wc: WorksContent, added: ReadonlyMap<number, RoadClass>, apart: RoadsApart): void {
  const G = wc.params.growth;
  if (!G || !wc.network.roadWidthM) return;
  const before = netLand(s, wc.network), after = netLand(s, wc.network, added, apart);
  const served = new Set(cellsOfRuns(s.servicedLand, s.grid)), ground = buildableNow(s, wc.buildable);
  for (const z of s.zones) {
    if (z.use !== 'industrial' && z.use !== 'commercial' && z.use !== 'residential') continue;
    const formed = cellsOfRuns(z.runs, s.grid).filter((c) => served.has(c) && (!ground || inSorted(ground.cells, c)));
    const tight = formed.find((c) => after(c) < before(c));
    if (tight === undefined) continue;
    if (z.sale) throw new SimValidationError('zone_sold', `zone ${z.id} is sold: a road can't take its land`, { cell: tight, zone: z.id });
    if (zoneBuiltM2(s, z.id) > (sumLand(formed, after) - tierShortfallM2(s, z, formed, after, G)) * G.far[z.use] * intensityOf(G, z).far) {
      throw new SimValidationError('road_squeezes_buildings', `zone ${z.id}'s buildings need the land this road would take`, { cell: tight, zone: z.id });
    }
  }
}

const rank = (k: RoadClass) => ROAD_CLASSES.indexOf(k);
/** A road cell's units in class `k` (§5.12): the class's units, and a bridge's scaled as street is to works.bridge. */
function classUnits(W: WorksParams, k: RoadClass, bridge: boolean): number {
  const u = W.roads ? W.roads.classes[k].units_per_cell : W.road.units_per_cell;
  return bridge ? Math.round((W.bridge.units_per_cell * u) / W.road.units_per_cell) : u;
}

function orderStructure(s: GameState, wc: WorksContent, a: PlayerAction & { type: 'place_structure' }): WorksOrder {
  const priority = checkPriority(a.priority);
  // R9 (§5.6): refused before anything is drawn, as withPace would refuse it
  if (checkPace(wc.works, a.pace) !== 'normal' && isPowerStation(a.kind)) {
    throw new SimValidationError('station_own_pace', 'a power station is built at its own pace, over its build months');
  }
  if (!(STRUCTURE_KINDS as readonly string[]).includes(a.kind)) throw new Error(`unknown structure kind ${a.kind}`);
  // R8c (§5.5): water is not an active constraint and the one-quarter power source is retired; both load, neither is ordered
  if (!OFFERED_STRUCTURES.includes(a.kind)) throw new Error(`a ${a.kind} is no longer built: power comes from substations and stations`);
  const cell = toCell(s, a.cell), attach = toCell(s, a.attach);
  const sp = structureParams(wc.works, a.kind, a.facility);
  // needs-and-mood §7: ordering a school on a school enlarges it, on the plot and road it already has
  const old = a.kind === 'facility' && sp.grow ? s.structures.find((x) => x.cell === cell && x.facility === a.facility) : undefined;
  if (old && !canGrow(s, wc.works, old)) {
    throw new SimValidationError('structure_full_size', `the ${a.facility} on cell ${cell} is at its full size or being enlarged`, { cell });
  }
  const placement: StructurePlacement = { kind: a.kind, cell, attach: old?.attach ?? attach, capacity: sp.capacity,
    ...(a.kind === 'facility' ? { facility: a.facility } : {}), ...(old ? { grows: true as const } : {}) };
  if (!old) checkPlacement(s, placement, wc.protectedCells);
  if (!old && (roadSet(s, wc.network).has(cell) || queuedPath(s).has(cell))) {
    throw new SimValidationError('cell_is_road', `cell ${cell} is a road`, { cell });
  }
  if (!old && railwayCells(wc.network).has(cell)) throw new SimValidationError('cell_is_railway', `cell ${cell} is railway track`, { cell });
  if (!old && footprints(s).has(cell)) throw new SimValidationError('cell_holds_structure', `cell ${cell} already holds a structure`, { cell });
  const fx = sp.forex_usd ?? 0;
  if (fx > s.fiscal.balances.forex) {
    throw new SimValidationError('structure_needs_forex', `the structure needs ${fx} USD of forex quota; ${s.fiscal.balances.forex} is left`,
      { need: fx, have: s.fiscal.balances.forex });
  }
  const id = s.nextOrderId++, units = old ? Math.max(1, Math.round(sp.units * sp.grow!.cost)) : sp.units;
  if (fx > 0) post(s, 'import', 'forex', -fx, `works.${id}`);
  const o: WorksOrder = { id, kind: 'structure', priority, paused: false, committed: s.date, stage: 'queued',
    unitsTotal: units, unitsDone: 0, budget: 0, spent: 0, placement, ...atPrice(s, wc.works) };
  withPace(o, wc.works, a.pace);
  o.budget = costTo(o, wc.works, units);
  s.worksOrders.push(o);
  return o;
}

/** needs-and-mood §18: a school or clinic a family block's fund pays for. It costs the city nothing until it opens. */
export function orderEstate(s: GameState, wc: WorksContent, a: PlayerAction & { type: 'place_structure' }, yuan: number): WorksOrder {
  const o = orderStructure(s, wc, a);
  delete o.price;
  return Object.assign(o, { estate: yuan, budget: 0 });
}

/**
 * R9 (§5.8): the lowest playable free cell of an area four-adjacent to a road (start, built or planned by an order),
 * not zoned, with no works, path or structure; undefined when the area has none. Its attach cell is its lowest road
 * neighbour. Shared by the co-financed order and R13 C2's city-funded one.
 */
function freeStructureSite(s: GameState, net: StartNetwork, a: GameState['areas'][number],
  protectedCells?: ReadonlySet<number>): { cell: number; attach: number } | undefined {
  const roads = roadSet(s, net), path = queuedPath(s), feet = footprints(s);
  const zoned = new Set(s.zones.flatMap((z) => cellsOfRuns(z.runs, s.grid)));
  for (const c of heldCells(s)) zoned.add(c);
  const works = new Set(s.cellWorks.map((x) => x.cell)), rail = railwayCells(net);
  for (const cell of a.cells) {                                    // area cells are sorted
    if (roads.has(cell) || path.has(cell) || feet.has(cell) || zoned.has(cell) || works.has(cell) || rail.has(cell) || protectedCells?.has(cell)) continue;
    const attach = neighbours(cell, s.grid.width, s.grid.height).filter((c) => roads.has(c)).sort((x, y) => x - y)[0];
    if (attach === undefined) continue;
    return { cell, attach };
  }
  return undefined;
}

/**
 * R9 (§5.8): a co-financed structure order in an area: the lowest playable free cell four-adjacent to a road (start or
 * built), not zoned, with no works, path or structure; attached to its lowest road neighbour. Budget, spending and
 * forex 0; its crew comes from the pool. Undefined, ordering nothing, when the area has no such cell.
 */
export function orderCofinanced(s: GameState, w: WorksParams, net: StartNetwork, kind: StructureKind, area: number,
  protectedCells?: ReadonlySet<number>): WorksOrder | undefined {
  const a = s.areas.find((x) => x.id === area && x.access === 'playable');
  if (!a) return undefined;
  const site = freeStructureSite(s, net, a, protectedCells);
  if (!site) return undefined;
  const sp = structureParams(w, kind);
  const placement: StructurePlacement = { kind, cell: site.cell, attach: site.attach, capacity: sp.capacity };
  checkPlacement(s, placement, protectedCells);
  const o: WorksOrder = { id: s.nextOrderId++, kind: 'structure', priority: 'normal', paused: false, committed: s.date,
    stage: 'queued', unitsTotal: sp.units, unitsDone: 0, budget: 0, spent: 0, placement, cofinanced: true };
  s.worksOrders.push(o);
  return o;
}

/**
 * R13 C2 (§5.8): a city-funded structure order at the lowest free road-side site, in `area` first and then every other
 * playable area. Its budget is the works rate, paid as the work is done, and its forex is drawn at commit. Undefined,
 * ordering nothing, when no playable area has a site or the forex quota cannot cover it.
 */
export function orderCityStructure(s: GameState, w: WorksParams, net: StartNetwork, kind: StructureKind, area?: number,
  protectedCells?: ReadonlySet<number>): WorksOrder | undefined {
  const areas = s.areas.filter((a) => a.access === 'playable')
    .sort((a, b) => (a.id === area ? -1 : b.id === area ? 1 : a.id - b.id));
  const sp = structureParams(w, kind);
  const fx = sp.forex_usd ?? 0;
  if (fx > s.fiscal.balances.forex) return undefined;
  for (const a of areas) {
    const site = freeStructureSite(s, net, a, protectedCells);
    if (!site) continue;
    const placement: StructurePlacement = { kind, cell: site.cell, attach: site.attach, capacity: sp.capacity };
    checkPlacement(s, placement, protectedCells);
    const o: WorksOrder = { id: s.nextOrderId++, kind: 'structure', priority: 'normal', paused: false, committed: s.date,
      stage: 'queued', unitsTotal: sp.units, unitsDone: 0, budget: 0, spent: 0, placement, ...atPrice(s, w) };
    o.budget = costTo(o, w, sp.units);
    if (fx > 0) post(s, 'import', 'forex', -fx, `works.${o.id}`);
    s.worksOrders.push(o);
    return o;
  }
  return undefined;
}
/** R9 (§5.8): cancel a live co-financed order whose investor walked away; its sunk units stay, no structure is placed. */
export function withdrawCofinancedOrder(s: GameState, id: number): boolean {
  const o = s.worksOrders.find((q) => q.id === id);
  if (!o || !o.cofinanced || !liveOrder(o)) return false;
  o.stage = 'cancelled';
  delete o.waiting;
  return true;
}

function cancelWorks(s: GameState, wc: WorksContent, a: PlayerAction & { type: 'cancel_works' }): void {
  const o = findOrder(s, a.order);
  const only = a.cells !== undefined ? new Set(cellsOfRuns(a.cells, s.grid)) : undefined;
  let units = 0;
  if (o.kind === 'service') {
    s.cellWorks = s.cellWorks.filter((w) => {
      const drop = w.order === o.id && w.workDone === 0 && (!only || only.has(w.cell));
      if (drop) units += w.workTotal;
      return !drop;
    });
  } else if (o.kind === 'road') {
    // a path has no holes: cancelling an unstarted cell cancels the rest of the path beyond it
    let before = 0, cut = o.path!.length;
    for (const [i, c] of o.path!.entries()) {
      if (before >= o.unitsDone && (!only || only.has(c.cell))) { cut = i; break; }
      before += c.units;
    }
    for (const c of o.path!.slice(cut)) units += c.units;
    o.path = o.path!.slice(0, cut);
  } else if (o.unitsDone === 0 && (!only || only.has(o.placement!.cell))) {
    units = o.unitsTotal;
    // nothing was contracted: the forex quota drawn at commit goes back
    const fx = -s.fiscal.ledger.filter((l) => l.ref === `works.${o.id}` && l.account === 'forex').reduce((n, l) => n + l.amount, 0);
    if (fx > 0) post(s, 'import', 'forex', fx, `cancel:works.${o.id}`);
    // needs-and-mood §18: what the block's builders paid goes back to its fund
    const z = o.estate !== undefined && s.zones.find((q) => q.services && cellsOfRuns(q.runs, s.grid).includes(o.placement!.cell));
    if (z) z.services!.fund += o.estate!;
  }
  if (units === 0) throw new SimValidationError('cancel_no_unstarted', `works order ${o.id} has no unstarted work to cancel there`, { order: o.id });
  shrink(s, o, wc.works, units);
  if (o.kind === 'road' && s.roadsApart) {
    const roads = roadSet(s, wc.network), queued = queuedPath(s), live = (c: number) => roads.has(c) || queued.has(c);
    setApart(s, new Set(s.roadsApart.filter(([a, b]) => live(a) && live(b)).map(([a, b]) => pairKey(a, b))));
  }
  afterCancel(s, wc.params);
}

/** Validate and apply a works action; throws on an invalid one, changing nothing. */
export function applyWorksAction(s: GameState, wc: WorksContent, a: PlayerAction): void {
  if (a.type === 'commit_works') { commitWorks(s, wc, a); afterCommit(s, wc.params); }
  else if (a.type === 'build_road') { buildRoad(s, wc, a); afterCommit(s, wc.params); }
  else if (a.type === 'place_structure') { orderStructure(s, wc, a); afterCommit(s, wc.params); }
  else if (a.type === 'cancel_works') cancelWorks(s, wc, a);
  else if (a.type === 'firm_ground') firmGround(s, a.zone, wc.works);
  else if (a.type === 'set_works_paused') {
    if (typeof a.paused !== 'boolean') throw new Error('paused must be true or false');
    findOrder(s, a.order).paused = a.paused;
  } else if (a.type === 'set_works_priority') {
    const o = findOrder(s, a.order);
    if (a.priority === undefined) throw new Error('a priority is needed');
    o.priority = checkPriority(a.priority);
  } else if (a.type === 'set_works_crews') {
    const o = findOrder(s, a.order);
    if (!Number.isSafeInteger(a.crews) || a.crews < 1) throw new Error('crews must be a whole number >= 1');
    // R13 B2 (§5.6): a cap of up to ten times the order's per-cell or per-front default. The default itself clears the
    // field, so a service order keeps scaling with its reachable cells.
    const views = spatialViews(s, wc.network);
    const dirs = o.kind === 'service' ? Math.max(1, orderReachableCells(s, o, views)) : 1;
    const max = Math.max(wc.works.crew_per_front, wc.works.crew_per_cell) * 10 * dirs;
    if (a.crews > max) throw new SimValidationError('crews_over_max', `crews may be at most ${max} per order`, { max });
    const def = o.kind === 'service' ? Math.max(1, orderReachableCells(s, o, views) * wc.works.crew_per_cell)
      : Math.max(1, wc.works.crew_per_front);
    if (a.crews === def) delete o.crew; else o.crew = a.crews;
  } else if (a.type === 'set_works_pace') {
    if (a.pace === undefined) throw new Error('a pace is needed');
    setPace(s, wc, findOrder(s, a.order), a.pace);
  } else throw new Error(`not a works action: ${a.type}`);
}

// ---- monthly work (tick step 4, inside allocatePool) ----

export interface OrderMonth {
  /** Units this order can use this month (0 = waiting for access). */
  usable(o: WorksOrder): number;
  /** R13 B2 (§5.6): the crews this order may draw this month, before the pool, materials and money cap it. */
  cap(o: WorksOrder): number;
  /** Do `units` of work: pay, then progress. Returns the units used. */
  work(o: WorksOrder, units: number, events: SimEvent[]): number;
  /** The most of `units` the city can pay for now. */
  affordable(o: WorksOrder, units: number): number;
}

/** The month's works pass: raster views computed once (§13.2); vector access checked at each turn. */
export function orderMonth(s: GameState, wc: WorksContent): OrderMonth {
  const { works: W, vector } = wc;
  const views = vector ? undefined : spatialViews(s, wc.network);
  const roads = new Set(views?.roads.component.keys());
  const remainingPath = (o: WorksOrder) => {
    let before = 0;
    for (const [i, c] of o.path!.entries()) { if (before + c.units > o.unitsDone) return i; before += c.units; }
    return o.path!.length;
  };
  /** Units of work the order can do this month: access, and a power station's own build pace. */
  const usableWork = (o: WorksOrder): number => {
    if (vector) return vector.usable(o);
    const left = o.unitsTotal - o.unitsDone;
    if (o.kind === 'service') {
      const reach = workReach(s, o, views!);
      return s.cellWorks.reduce((n, w) => n + (w.order === o.id && w.stage !== 'serviced' && reach.has(w.cell)
        ? w.workTotal - w.workDone : 0), 0);
    }
    if (o.kind === 'road') {
      const i = remainingPath(o);
      if (i >= o.path!.length) return 0;
      const next = o.path![i]!.cell;
      const started = i > 0 || o.unitsDone > 0 || o.path![i]!.upgrade === true;
      return started || roadJoins(roads, next, s.grid.width, apartOf(s)).length ? left : 0;
    }
    const pl = o.placement!;
    // R13.1: a road built beside a waiting structure attaches it without re-issuing the order
    if (!roads.has(pl.attach)) {
      const beside = neighbours(pl.cell, s.grid.width, s.grid.height).find((n) => roads.has(n));
      if (beside !== undefined) pl.attach = beside;
    }
    if (!roads.has(pl.attach) && !views!.frontage.has(pl.cell)) return 0;
    // R8c (§5.5): a power station is built at its own pace, over build_months, whatever the pool could give it
    const st = stationSpec(W, pl.kind);
    return st ? Math.min(left, Math.ceil(st.units / st.build_months)) : left;
  };
  const cost = (o: WorksOrder, units: number) =>
    vector ? Math.round(o.budget * units / o.unitsTotal) : costTo(o, W, units);
  /** The most of `units` more units of work the city can pay for now. */
  const affordableWork = (o: WorksOrder, units: number): number => {
    const rate = vector ? o.budget / o.unitsTotal : rateOf(o, W) * paceStep(o, W).money;
    if (rate === 0 || units <= 0) return Math.max(0, units);
    const f = projectFunds(s, wc.params), cash = f.debt + f.land + f.general, b = o.paceBase ?? { units: 0, spent: 0 };
    let u = Math.min(units, Math.max(0, Math.floor((cash + o.spent - b.spent) / rate) + b.units - o.unitsDone + 1));
    while (u > 0 && cost(o, o.unitsDone + u) - o.spent > cash) u--;
    return u;
  };
  return {
    // R9 (§5.6): the pool deals in crew units; an order's work is in units of work. At normal pace they are the same
    usable(o) { return crewFor(o, W, usableWork(o)); },
    cap(o) {
      const cap = orderCrewCap(s, o, W, views);
      return vector ? Math.min(cap, W.crew_per_front) : cap;
    },
    affordable(o, crew) { return Math.min(crew, crewFor(o, W, affordableWork(o, Math.min(usableWork(o), workFor(o, W, crew))))); },
    work(o, crew, events) {
      if (crew <= 0) return 0;
      const area = workArea(s, o, vector);               // R4 (phase1-slice §5.11): where this month's crew works
      // never more work than the order can reach or the city can pay for, whatever crew it was given
      const units = affordableWork(o, Math.min(usableWork(o), workFor(o, W, crew)));
      let used = units;
      if (views && o.kind === 'service') {
        const laidOut = () => s.cellWorks.filter((w) => w.order === o.id && w.stage === 'serviced').length;
        const was = o.park ? laidOut() : 0;
        const left = advanceCellWorks(s, units, workReach(s, o, views), (w) => w.order === o.id);
        used = units - left;
        if (o.park) keepPark(s, W, o, laidOut() - was);
        else fillDone(s, wc, o, events);
      }
      const crewUsed = Math.min(crew, crewFor(o, W, used));   // R9: the crew this work took at the order's pace
      const pay = cost(o, o.unitsDone + used) - o.spent;
      if (pay > 0) {
        payProject(s, wc.params, pay, `works.${o.id}`);
        events.push({ step: 'construction', kind: 'project_paid', detail: { order: o.id, amount: pay } });
        events.push({ step: 'construction', kind: 'work', detail: { value: pay } });
      }
      o.spent += pay;
      const before = o.unitsDone;
      o.unitsDone += used;
      o.stage = 'working';
      if (vector) {
        vector.progress(o, used, pay);
      } else if (o.kind === 'road') {
        // each path cell joins the roads once its cumulative units are done
        // R8d (§5.12): an upgraded cell changes class only; a new cell of another class than street records it
        let acc = 0;
        const built: number[] = [];
        for (const c of o.path!) {
          acc += c.units;
          if (!(acc > before && acc <= o.unitsDone)) continue;
          if (!c.upgrade) built.push(c.cell);
          if (c.upgrade || (c.class !== undefined && c.class !== 'street')) setRoadClass(s, c.cell, c.class ?? 'street');
        }
        if (built.length) s.roads = [...s.roads, ...built].sort((a, b) => a - b);
      } else if (o.kind === 'structure' && o.unitsDone === o.unitsTotal) {
        const x = o.placement!.grows ? enlarge(s, o.placement!) : placeStructure(s, o.placement!);
        if (x.kind === 'facility') feedFacility(s, W, o, { ...x, capacity: o.placement!.capacity });
        else if (isPowerStation(x.kind)) feedStation(s, W, o, x);
      }
      settle(s, o, W);
      if (crewUsed > 0 && area !== undefined) events.push({ step: 'construction', kind: 'crew', detail: { area, units: crewUsed } });
      return crewUsed;
    },
  };
}

/** A finished enlargement: the same building, with that much more room. */
function enlarge(s: GameState, p: StructurePlacement): PlacedStructure {
  const old = s.structures.find((x) => x.cell === p.cell && x.facility === p.facility);
  if (!old) throw new Error(`nothing to enlarge on cell ${p.cell}`);
  const x = { ...old, capacity: old.capacity + p.capacity };
  s.structures = s.structures.map((y) => (y === old ? x : y));
  return x;
}

/**
 * A finished facility joins its area's stock, as M4's school project does (b&c §13.2, R4.5): its capacity, then a
 * payroll of staff × the state wage and a service cost per place, from next month. Maintenance is the order's (settle).
 */
function feedFacility(s: GameState, w: WorksParams, o: WorksOrder, x: PlacedStructure): void {
  const area = s.areas.find((a) => a.access === 'playable' && inSorted(a.cells, x.cell))!;
  const fp = structureParams(w, 'facility', x.facility);
  area.facilities[FACILITY_STOCK[x.facility as keyof typeof FACILITY_STOCK]] += x.capacity;
  const wage = s.labour.wage.state, ref = `works.${o.id}`;
  if ((fp.staff ?? 0) > 0) addObligation(s, { kind: 'payroll', perMonth: fp.staff! * wage, index: 'wages', baseWage: wage,
    from: s.date + 1, createdBy: ref });
  if (x.capacity * (fp.service_per_place_month ?? 0) > 0) addObligation(s, { kind: 'service',
    perMonth: x.capacity * fp.service_per_place_month! * cityPrices(s), index: 'prices', baseWage: cityPrices(s), from: s.date + 1, createdBy: ref });
}

/** A finished peaking station with fuel costs owes a recurring service obligation indexed to city prices. */
function feedStation(s: GameState, w: WorksParams, o: WorksOrder, x: PlacedStructure): void {
  const sp = stationSpec(w, x.kind);
  const fuel = sp?.fuel_per_month ?? 0;
  if (fuel > 0) {
    const px = cityPrices(s);
    addObligation(s, { kind: 'service', perMonth: Math.round(fuel * px), index: 'prices', baseWage: px,
      from: s.date + 1, createdBy: `works.${o.id}` });
  }
}

/** land-reclamation.md: an order's newly filled cells start to settle, and those in the nature reserve cost the city standing. */
function fillDone(s: GameState, wc: WorksContent, o: WorksOrder, events: SimEvent[]): void {
  const P = wc.works.fill, filled = new Set(s.filled);
  const done = P ? s.cellWorks.filter((w) => w.order === o.id && w.fill && w.stage === 'serviced' && !filled.has(w.cell)) : [];
  if (!P || !done.length) return;
  startSettling(s, P, done);
  const reserve = done.filter((w) => wc.landcover?.fill?.reserve.has(w.cell)).length;
  if (reserve) for (const l of s.leadership.leaders) l.standing = Math.max(0, l.standing - reserve * P.reserve_standing);
  events.push({ step: 'construction', kind: 'ground_filled', detail: { order: o.id, cells: done.length, reserve } });
}

/** Newly opened park cells are kept from next month: gardeners at the state wage, and the plants and repairs (zoning §3.3). */
function keepPark(s: GameState, w: WorksParams, o: WorksOrder, cells: number): void {
  if (!w.park || cells <= 0) return;
  const wage = s.labour.wage.state, base = { from: s.date + 1, createdBy: `works.${o.id}` };
  if (w.park.staff_per_cell > 0) addObligation(s, { kind: 'payroll', perMonth: cells * w.park.staff_per_cell * wage, index: 'wages', baseWage: wage, ...base });
  if (w.park.upkeep_per_cell_month > 0) addObligation(s, { kind: 'service', perMonth: cells * w.park.upkeep_per_cell_month * cityPrices(s),
    index: 'prices', baseWage: cityPrices(s), ...base });
}

/**
 * The area an order's crew works in this month (phase1-slice §5.11): a service order's zone's area (or that of its
 * first unfinished cell if the zone is gone), the road cell being built, or the structure's cell.
 */
export function workArea(s: GameState, o: WorksOrder, vector?: WorksContent['vector']): number | undefined {
  if (vector) return vector.area(o);
  const areaOf = (c: number) => s.areas.find((a) => a.access === 'playable' && inSorted(a.cells, c))?.id;
  if (o.kind === 'service') {
    const z = s.zones.find((x) => x.id === o.zone);
    if (z) return z.area;
    const w = s.cellWorks.find((x) => x.order === o.id && x.stage !== 'serviced');
    return w ? areaOf(w.cell) : undefined;
  }
  if (o.kind === 'road') {
    let before = 0;
    for (const c of o.path!) { if (before + c.units > o.unitsDone) return areaOf(c.cell); before += c.units; }
    return undefined;
  }
  return areaOf(o.placement!.cell);
}

// ---- the step hooks and the preview ----

/** The construction step's act and afterAction for works (§13.2): present only with works params, fiscal and network. */
/** Whether an avenue cell is 4-adjacent to one of the cells (§5.3): the check behind a high zone. */
export const avenueAt = (wc: WorksContent): AvenueAt => (s, cells) => {
  const k = roadClasses(s, wc.network), w = s.grid.width;
  return cells.some((c) => [c - w, c + w, ...(c % w ? [c - 1] : []), ...((c + 1) % w ? [c + 1] : [])]
    .some((n) => k.get(n) === 'avenue'));
};

export function worksHooks(wc: WorksContent | undefined): Pick<TickStep, 'act' | 'afterAction' | 'avenueAt'> {
  if (!wc) return {};
  return {
    avenueAt: avenueAt(wc),
    act: (s, a) => {
      if (a.type === 'change_use') { applyChangeUse(s, a, wc, avenueAt(wc)); return true; }
      if (a.type === 'sell_land') { applySellLand(s, a, wc, avenueAt(wc)); return true; }
      if (!isWorksAction(a)) return false;
      applyWorksAction(s, wc, a);
      return true;
    },
    afterAction: (s, a) => {
      if (a.type === 'edit_zone' || a.type === 'remove_zone') syncWorksToZones(s, wc);
    },
  };
}

export interface WorksEstimate {
  order: number; kind: WorksOrder['kind'];
  cells: number; bridges: number;           // path or service cells; bridge cells of a road
  units: number; budget: number; forexUsd: number;
  compensation: number;                     // R8a (§5.5): the one-off land compensation it owes next month
  byClass?: Partial<Record<LandCoverClass | FillKind, number>>;   // a service order's cells by land-cover class, with the layer
  fill?: { cells: number; reserve: number; settle: number };       // land-reclamation.md: cells of water filled, those in the reserve, months to settle
  crewPerMonth: number; months: number;     // at full pace: the per-cell/per-front cap a month
}
/** `relocation`: bills due next month without works: moving factories (zoning §4.3) and firming ground (land-reclamation.md). */
export type WorksPreview = { ok: true; orders: WorksEstimate[]; relocation: number }
  | { ok: false; error: string; code?: ValidationCode; meta?: ValidationMeta };

/**
 * What these actions would commit (§13.2), from a clone through the same validation: the state is untouched, so a
 * preview never spends. `apply` is the turn-action path (step.ts applyTurnAction). R13 A3: a refusal carries its code
 * and facts, so the UI shows its own localized words rather than sim-core's English.
 */
export function previewWorks(s: GameState, w: WorksParams, actions: readonly PlayerAction[],
  apply: (state: GameState, a: PlayerAction) => void, landcover?: LandCover, network?: StartNetwork): WorksPreview {
  const c = cloneState(s);
  try { for (const a of actions) apply(c, a); } catch (e) {
    if (e instanceof SimValidationError) return { ok: false, error: e.message, code: e.code, meta: e.meta };
    return { ok: false, error: (e as Error).message };
  }
  const views = network ? spatialViews(c, network) : undefined;
  const forex = (id: number) => c.fiscal.ledger.filter((l) => l.ref === `works.${id}` && l.account === 'forex')
    .reduce((n, l) => n - l.amount, 0);
  const relocation = c.fiscal.obligations.filter((o) => o.id >= s.fiscal.nextId.obligation && (o.createdBy?.startsWith('change_use.') || o.createdBy?.startsWith('firm_ground.'))).reduce((n, o) => n + o.perMonth, 0);
  return { ok: true, relocation, orders: c.worksOrders.filter((o) => o.id >= s.nextOrderId).map((o): WorksEstimate => ({
    order: o.id, kind: o.kind,
    cells: o.kind === 'service' ? c.cellWorks.filter((x) => x.order === o.id).length : o.kind === 'road' ? o.path!.length : 1,
    bridges: o.path?.filter((p) => p.bridge).length ?? 0,
    units: o.unitsTotal, budget: o.budget, forexUsd: forex(o.id),
    compensation: c.fiscal.obligations.filter((x) => x.kind === 'compensation' && x.createdBy === `works.${o.id}`)
      .reduce((n, x) => n + x.perMonth, 0),
    ...(landcover && o.kind === 'service' ? { byClass: c.cellWorks.filter((x) => x.order === o.id).reduce((m, x) => {
      const k = groundAt(landcover, x.cell);
      if (k) m[k] = (m[k] ?? 0) + 1;
      return m;
    }, {} as Partial<Record<LandCoverClass | FillKind, number>>) } : {}),
    ...(() => {
      const wet = w.fill && o.kind === 'service' ? c.cellWorks.filter((x) => x.order === o.id && x.fill) : [];
      return wet.length ? { fill: { cells: wet.length, reserve: wet.filter((x) => landcover?.fill?.reserve.has(x.cell)).length,
        settle: Math.max(...wet.map((x) => w.fill![x.fill!].settle_months)) } } : {};
    })(),
    // R13 B2 (§5.6): the default crew scales with a service order's reachable cells; a road or structure works one
    // front. R9: at the order's pace a month's full draw does floor(cap ÷ units) units. R8c: a power station builds at
    // its own pace, ceil(units ÷ build_months) a month, as orderMonth caps it.
    ...(() => {
      const st = stationSpec(w, o.placement?.kind);
      const capWork = st ? Math.ceil(st.units / st.build_months) : o.unitsTotal;
      // with no road reach yet, a committed block is previewed at every cell's rate (the drawing shows the road)
      const all = o.kind === 'service' ? orderReachableCells(c, o) : 0;
      const reach = o.kind === 'service' && views ? orderReachableCells(c, o, views) : 0;
      const crewCap = o.crew ?? (o.kind === 'service'
        ? Math.max(1, (views ? reach || all : all) * w.crew_per_cell)
        : w.crew_per_front);
      const monthlyWork = Math.min(capWork, workFor(o, w, crewCap));
      return {
        crewPerMonth: Math.min(crewCap, crewFor(o, w, monthlyWork)),
        months: Math.ceil(o.unitsTotal / Math.max(1, monthlyWork)),
      };
    })(),
  })) };
}

