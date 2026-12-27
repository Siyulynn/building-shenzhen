/**
 * The map tools (phase1-slice.md §11.2): pure functions from the session, the tool's choices and a gesture to the
 * PlayerActions the gesture queues, with a preview. map.ts only turns pointer events into gestures; main.ts sends the
 * plan to the controller. Previews go through previewWorks on a clone (sim-core's own validation), never step.
 */
import { busPrice, cityPrices, isPowerStation, saleCells, splittable,
  cellsOfRuns, expandPath, liveOrder, openingProtectedCells, playableAreaOf, railwayCells, runsOfCells, templateZoneAction,
  facilityGain, isFormable, landCoverAt, parkCells, netLand, roadClasses, spatialViews, zoneFrontage, MAX_BUS_STOPS,
  type BusLine, type WorksPreview,
  type CellRuns, type GameState, type HousingFor, type Intensity, type WorksPace, type LandUse, type PlayerAction, type RoadClass, type Precedent, type WorksEstimate,
  holderOf, type FacilityType, type ServiceReach,
} from '@sz/sim-core';
import { dequeue, enqueue, type Session } from './controller.js';
import { cityContent } from './change-block.js';
import { attachFor, previewOrders, queueEstimate, removalImpact, roadChoices, type Placement, type RemovalImpact } from './placement.js';
export { attachFor } from './placement.js';
import { knownWays, takenIn } from './facility-reach.js';
import * as S from './strings.js';
import type { L } from './strings.js';
import { makesZone, actionLabel, clipZone, facilityCapacity, facilityMonthly, formatValidationError, num, previewZone, projectCost, queuedZoneIds, roadStarts, villageProjectM2 } from './views.js';
import { landNow } from './land-now.js';

export const TOOLS = ['select', 'road', 'bus', 'zone', 'service', 'erase', 'power', 'station', 'facility'] as const;
/** `shape` is opened from a block's panel, not from the rail. */
export type Tool = (typeof TOOLS)[number] | 'shape' | 'change' | 'sell';
/** The tools that build: off while a card interrupts the quarter, and after the end. */
export const BUILD_TOOLS: readonly Tool[] = ['road', 'zone', 'service', 'erase', 'power', 'station', 'facility', 'bus', 'shape', 'change', 'sell'];
export interface ToolOptions {
  use: LandUse; planOnly: boolean; facility: string;
  stationKind?: 'power_station' | 'gas_turbine';
  roadClass?: RoadClass;    // R8d: absent = street
  intensity?: Intensity;    // R8b: absent = standard
  housing?: HousingFor;     // needs-and-mood §4: residential zones; absent = workers
  noServices?: true;         // needs-and-mood §18: family blocks bring their own school and clinic unless this is set
  shape?: { zone: number; mode: 'add' | 'trim' };   // zoning-and-redevelopment §4.4: the block being reshaped
  change?: { zone: number; use?: LandUse; housing?: HousingFor; part?: CellRuns };   // zoning-and-redevelopment §4.3: the block, its new use, and the part marked (absent: all of it; empty: none marked yet)
  sell?: { zone: number; size?: number; part?: CellRuns };   // §3.4 there: the block, and how many hectares the panel picks (absent: 1) or the lot marked by hand
  pace?: WorksPace;         // R9 (§5.6): absent = normal
  stops?: readonly number[]; fleet?: number;   // traffic-and-logistics §3.2: the bus line being drawn
}
export type XY = readonly [number, number];
/** A press at `from` and a release at `to`; a click has the two equal. */
export interface Gesture { tool: Tool; from: XY; to: XY }
type PlanningGesture = Gesture & { path?: readonly XY[]; attach?: XY };

/** What a gesture would commit: the new orders' estimates, summed, and the land it covers. */
export interface GesturePreview {
  area: number; cells: number; orders: number; bridges: number; units: number; budget: number; forexUsd: number;
  crewPerMonth: number; months: number; note?: L;
  fill?: { cells: number; reserve: number; settle: number };   // land-reclamation.md: water filled, how much of it is nature reserve, and the months it settles
  joins?: boolean;          // b&c §13.5: the drag adds no road, it only joins two that ran apart
  placements?: Placement[];
  pace?: { monthsSaved: number; extraYuan: number };   // R9 (§5.6): against the same orders at normal pace
  compensation: number;                       // R8a (§5.5): land compensation owed next month
  byClass: Partial<Record<string, number>>;   // service cells by land-cover class
  /** R13 B3: a zone's pre-flight counts: cells zoned, formable, excluded by terrain, and with road access. */
  zone?: { total: number; formable: number; excluded: number; roadAccess: number };
  /** R13 B3: a structure's capacity, road attachment and build months before the click. */
  structure?: { capacity: L; attach: readonly [number, number]; attached: boolean; months: number; people?: number; monthly?: number; reach?: ServiceReach; hosted?: true; grows?: true };   // facilities: who gains, and the running cost
}
export type Plan =
  | { kind: 'none' }
  | { kind: 'actions'; actions: PlayerAction[]; preview: GesturePreview }
  | { kind: 'dequeue'; index: number; label: L; impact?: RemovalImpact }
  | { kind: 'refused'; what: L; detail?: string; blocker?: number };

const refused = (what: L, detail?: string): Plan => (detail === undefined ? { kind: 'refused', what } : { kind: 'refused', what, detail });
const idx = (s: GameState, [x, y]: XY) => y * s.grid.width + x;
const onGrid = (s: GameState, [x, y]: XY) => x >= 0 && y >= 0 && x < s.grid.width && y < s.grid.height;
const inRuns = (runs: CellRuns, x: number, y: number) => runs.some(([ry, x0, x1]) => ry === y && x >= x0 && x <= x1);

/**
 * R13: the immediate money the answered cards commit: a `cost` effect's obligation, a sweep's cash cost, and a
 * `commit_choice` that names a project template. Read live from `x.answers`, so it moves with the answers.
 */
export function answeredCardCost(x: Session): number {
  let cost = 0;
  for (const c of x.state.pendingCards) {
    const opt = x.answers[c.id];
    if (opt === undefined) continue;
    const d = x.slice.tick.events.find((e) => e.id === c.card);
    if (!d) continue;
    const n = (x.slice.params.events[d.id] ?? {}) as Record<string, number | undefined>;
    for (const e of d.onAnswer) {
      if (e.option !== undefined && e.option !== opt) continue;
      if (e.kind === 'cost') cost += Math.round((n.cost ?? 0) * cityPrices(x.state));
      else if (e.kind === 'sweep') cost += Math.round(x.slice.params.sweep.cash_cost * cityPrices(x.state));
      else if (e.kind === 'commit_choice' && x.slice.tick.fiscal?.projects.some((t) => t.id === opt)) {
        cost += projectCost(x.state, x.slice, opt).yuan;
      }
    }
  }
  return cost;
}
export function queuedBudget(x: Session): number {
  const p = x.queue.length ? queueEstimate(x) : undefined;
  const queueCost = p?.ok ? p.relocation + p.orders.reduce((n, o) => n + o.budget + o.compensation, 0) : 0;
  // R13: answers are not the queue: they change without x.queue, so this part stays outside the WeakMap cache
  // R22 (§5.6): area projects and early repayments also spend the money for projects
  const other = x.queue.reduce((n, a) => n + (a.type === 'repay_loans' ? a.amount
    : a.type === 'commit_project' && a.area !== undefined ? projectCost(x.state, x.slice, a.template, 0, villageProjectM2(x.state, x.slice, a.template, a.area)).yuan : 0), 0);
  return queueCost + other + queuedBusCost(x) + answeredCardCost(x);
}

// ---- bus lines (traffic-and-logistics §3.2) ----

/** The city's lines and spare buses once this turn's orders are applied. */
export function busesNow(x: Session): { lines: BusLine[]; spare: number; bought: number } {
  let lines = (x.state.buses?.lines ?? []).map((l) => ({ ...l })), spare = x.state.buses?.spare ?? 0, bought = 0, next = x.state.buses?.nextLineId ?? 1;
  const supply = (more: number) => { const buy = Math.max(0, more - spare); bought += buy; spare += buy - more; };
  for (const a of x.queue) {
    if (a.type === 'create_bus_line') { supply(a.fleet); lines.push({ id: next, name: { zh: `${next}路`, en: `Route ${next}` }, stops: a.stops, fleet: a.fleet, active: true, created: x.state.date }); next++; }
    if (a.type === 'edit_bus_line') { const l = lines.find((q) => q.id === a.line); if (!l) continue; if (a.fleet !== undefined) { supply(a.fleet - l.fleet); l.fleet = a.fleet; } if (a.active !== undefined) l.active = a.active; if (a.stops) l.stops = a.stops; }
    if (a.type === 'remove_bus_line') { spare += lines.find((q) => q.id === a.line)?.fleet ?? 0; lines = lines.filter((q) => q.id !== a.line); }
  }
  return { lines, spare, bought };
}
const queuedBusCost = (x: Session) => busesNow(x).bought * busPrice(x.state, x.slice.params);

/** Add the road nearest a click to the line being drawn, or take it out again; undefined when no road is near. */
export function toggleStop(x: Session, stops: readonly number[], at: XY): number[] | undefined {
  const w = x.state.grid.width, roads = roadClasses(x.state, x.slice.startNetwork);
  let best: number | undefined, d = 3;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const c = (at[1] + dy) * w + at[0] + dx, n = Math.abs(dx) + Math.abs(dy);
    if (n < d && roads.has(c) && playableAreaOf(x.state, c)) { d = n; best = c; }
  }
  if (best === undefined) return undefined;
  return stops.includes(best) ? stops.filter((c) => c !== best) : [...stops, best].slice(0, MAX_BUS_STOPS);
}
/** Open the line that has been drawn. */
export const openLine = (x: Session, stops: readonly number[], fleet: number): Plan =>
  tryActions(x, [{ type: 'create_bus_line', stops: [...stops], fleet }], playableAreaOf(x.state, stops[0] ?? 0));
/** Change a line this turn; a second change of the same line replaces the first. A line opened this turn changes in place. */
export function changeLine(x: Session, id: number, change: { fleet?: number; active?: boolean } | 'remove'): Session {
  const was = x.state.buses?.lines.find((l) => l.id === id);
  if (!was) {
    let k = -1, n = x.state.buses?.nextLineId ?? 1;
    x.queue.forEach((a, i) => { if (a.type === 'create_bus_line' && n++ === id) k = i; });
    const a = x.queue[k];
    if (a?.type !== 'create_bus_line') return x;
    if (change === 'remove') return dequeue(x, k);
    if (change.fleet === undefined) return x;
    const queue = x.queue.map((q, i) => (i === k ? { ...a, fleet: change.fleet! } : q));
    const p = previewOrders({ ...x, queue }, []);
    return p.ok ? { ...x, queue } : applyPlan(x, refusedBy(x, p));
  }
  const mine = x.queue.find((a) => a.type === 'edit_bus_line' && a.line === id);
  const rest: Session = { ...x, queue: x.queue.filter((a) => !((a.type === 'edit_bus_line' || a.type === 'remove_bus_line') && a.line === id)) };
  if (change === 'remove') return applyPlan(rest, { kind: 'actions', actions: [{ type: 'remove_bus_line', line: id }], preview: summarize([], 0, 0) });
  const now = { fleet: was.fleet, active: was.active, ...(mine?.type === 'edit_bus_line' ? { ...(mine.fleet !== undefined ? { fleet: mine.fleet } : {}), ...(mine.active !== undefined ? { active: mine.active } : {}) } : {}), ...change };
  if (now.fleet === was.fleet && now.active === was.active) return rest;
  const plan = tryActions(rest, [{ type: 'edit_bus_line', line: id, ...(now.fleet !== was.fleet ? { fleet: now.fleet } : {}), ...(now.active !== was.active ? { active: now.active } : {}) }], 0);
  return applyPlan(plan.kind === 'refused' ? x : rest, plan);
}

function summarize(orders: readonly WorksEstimate[], area: number, cells: number, note?: L): GesturePreview {
  return {
    area, cells: cells || orders.reduce((n, o) => n + o.cells, 0), orders: orders.length,
    bridges: orders.reduce((n, o) => n + o.bridges, 0), units: orders.reduce((n, o) => n + o.units, 0),
    budget: orders.reduce((n, o) => n + o.budget, 0), forexUsd: orders.reduce((n, o) => n + o.forexUsd, 0),
    crewPerMonth: orders.reduce((n, o) => n + o.crewPerMonth, 0), months: orders.reduce((n, o) => Math.max(n, o.months), 0),
    compensation: orders.reduce((n, o) => n + o.compensation, 0),
    byClass: orders.reduce((m, o) => { for (const [k, c] of Object.entries(o.byClass ?? {})) m[k] = (m[k] ?? 0) + c!; return m; },
      {} as Record<string, number>),
    ...(orders.some((o) => o.fill) ? { fill: orders.reduce((f, o) => ({ cells: f.cells + (o.fill?.cells ?? 0), reserve: f.reserve + (o.fill?.reserve ?? 0),
      settle: Math.max(f.settle, o.fill?.settle ?? 0) }), { cells: 0, reserve: 0, settle: 0 }) } : {}),
    ...(note ? { note } : {}),
  };
}

/** semi-independent-zones.md §7: land somebody else runs, refused by name. */
const heldBy = (x: Session, neighbour: string): Plan => refused(formatValidationError(x.state, 'held_by_neighbour', { neighbour }, x.slice));
const refusedBy = (x: Session, p: Extract<WorksPreview, { ok: false }>): Plan => (p.code !== undefined ? {
  kind: 'refused', what: formatValidationError(x.state, p.code, p.meta, x.slice),
  ...(p.meta?.cell !== undefined ? { blocker: p.meta.cell } : {}),
} : refused(S.T.refused, p.error));

/** Try the actions on the queue; a refusal is its localized words (R13 A3) or sim-core's reason. */
export function tryActions(x: Session, actions: PlayerAction[], area: number, cells = 0, note?: L): Plan {
  const p = previewOrders(x, actions);
  if (!p.ok) return refusedBy(x, p);
  const preview = summarize(p.orders, area, cells, note);
  if (p.placements.length) preview.placements = p.placements;
  preview.compensation += p.relocation;
  return { kind: 'actions', actions, preview };
}

/** The id the next queued create_zone will get (§11.1). */
const nextQueuedZone = (x: Session) => x.state.nextZoneId + x.queue.filter(makesZone).length;

/** A zone and, unless Plan only, its servicing (§11.2). */
function zonePlan(x: Session, o: ToolOptions, a: PlayerAction & { type: 'create_zone' }): Plan {
  if (!a.runs.length) return refused(S.T.noLandToZone);
  const zone = nextQueuedZone(x);
  const actions: PlayerAction[] = [a, ...(o.planOnly ? [] : [{ type: 'commit_works' as const, zone }])];
  const first = cellsOfRuns(a.runs, x.state.grid)[0]!;
  const plan = tryActions(x, actions, playableAreaOf(x.state, first), cellsOfRuns(a.runs, x.state.grid).length);
  // R13 B3: the pre-flight check before the mouse comes up
  if (plan.kind === 'actions') plan.preview.zone = zonePreflight(x, a.runs, a.use);
  return plan;
}

/** R13 B3: how many zoned cells can actually be formed, and how many have road access if zoned. */
export function zonePreflight(x: Session, runs: CellRuns, use?: LandUse): { total: number; formable: number; excluded: number; roadAccess: number } {
  const s = x.state, lc = landNow(s, x.slice);
  const cells = cellsOfRuns(runs, s.grid);
  const roads = spatialViews(s, x.slice.startNetwork).roads, land = netLand(s, x.slice.startNetwork);
  const formable = cells.filter((c) => (!lc || isFormable(lc, c) || (use === 'park' && landCoverAt(lc, c) === 'hill')) && land(c) > 0);
  const reach = zoneFrontage(roads, formable, x.slice.startNetwork.maxFrontageDepth);
  // one entrance opens a whole park (zoning-and-redevelopment §3.3)
  if (use === 'park' && reach.size) return { total: cells.length, formable: formable.length, excluded: cells.length - formable.length, roadAccess: formable.length };
  return { total: cells.length, formable: formable.length, excluded: cells.length - formable.length, roadAccess: reach.size };
}

/** Each preview clones the turn and replays the queue. Bound that work even on a crowded map. */
export function findRoadAccess(x: Session, opts: ToolOptions, tool: 'road' | 'station', origin: XY): Placement | undefined {
  for (const at of roadStarts(x.state, x.slice, origin).slice(0, 12)) {
    const plan = planGesture(x, opts, { tool, from: at, to: at });
    const support = plan.kind === 'actions' && plan.preview.placements?.[0];
    if (support && support.source === 'built' && support.access === 'road'
      && playableAreaOf(x.state, idx(x.state, support.attach))) return support;
  }
  return undefined;
}

/** A road from A to B: across first, then down (§11.2). */
export function roadWaypoints(a: XY, b: XY): [number, number][] {
  const pts: [number, number][] = [[a[0], a[1]]];
  const corner: [number, number] = [b[0], a[1]];
  if (corner[0] !== a[0]) pts.push(corner);
  if (b[1] !== corner[1]) pts.push([b[0], b[1]]);
  return pts;
}

/** Where no block may be drawn: the protected historic sites and the railway track (railway.md §2). */
const closedToZones = (x: Session): ReadonlySet<number> =>
  new Set([...openingProtectedCells(x.slice.tick.landmarks), ...railwayCells(x.slice.tick.network)]);

/** A zone's cells once this turn's changes to its shape are applied. */
function shapeNow(x: Session, z: { id: number; runs: CellRuns }): CellRuns {
  const edits = x.queue.flatMap((a) => (a.type === 'edit_zone' && a.zone === z.id && (a.add || a.remove) ? [a]
    : (a.type === 'change_use' || a.type === 'sell_land') && a.zone === z.id && a.runs ? [{ remove: a.runs } as { add?: CellRuns; remove?: CellRuns }] : []));
  if (!edits.length) return z.runs;
  const { grid } = x.state, cells = new Set(cellsOfRuns(z.runs, grid));
  for (const a of edits) {
    for (const c of cellsOfRuns(a.add ?? [], grid)) cells.add(c);
    for (const c of cellsOfRuns(a.remove ?? [], grid)) cells.delete(c);
  }
  return runsOfCells([...cells].sort((a, b) => a - b), grid.width);
}

/**
 * Add a dragged rectangle to a block, or take it out (zoning-and-redevelopment §4.4). Only ground that touches the block
 * joins it. A hectare with a building, an open park or works under way stays, and the preview says how many did.
 */
function shapePlan(x: Session, o: NonNullable<ToolOptions['shape']>, from: XY, to: XY): Plan {
  const s = x.state, W = s.grid.width, z = s.zones.find((q) => q.id === o.zone);
  if (z?.owner) return heldBy(x, z.owner);
  if (!z || z.protected) return refused(S.VALIDATION_ERROR.zone_protected);
  const own = new Set(cellsOfRuns(shapeNow(x, z), s.grid));
  if (o.mode === 'add') {
    const free = new Set(cellsOfRuns(previewZone(s, x.queue, from[0], from[1], to[0], to[1], closedToZones(x)), s.grid));
    const joined: number[] = [], edge = [...own];
    for (let c = edge.pop(); c !== undefined; c = edge.pop()) {
      for (const n of [c - W, c + W, ...(c % W ? [c - 1] : []), ...((c + 1) % W ? [c + 1] : [])]) {
        if (free.delete(n)) { joined.push(n); edge.push(n); }
      }
    }
    if (!joined.length) return refused(S.SHAPE.nothingToAdd);
    return tryActions(x, [{ type: 'edit_zone', zone: z.id, add: runsOfCells(joined.sort((a, b) => a - b), W) }], z.area, joined.length);
  }
  const [ax, bx] = [Math.min(from[0], to[0]), Math.max(from[0], to[0])], [ay, by] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
  const picked = [...own].filter((c) => { const cx = c % W, cy = Math.floor(c / W); return cx >= ax && cx <= bx && cy >= ay && cy <= by; });
  if (!picked.length) return refused(S.SHAPE.nothingToTrim);
  const stays = new Set([...(s.floor ?? []).map((r) => r.cell), ...parkCells(s),
    ...s.cellWorks.filter((w) => w.workDone > 0 && w.stage !== 'serviced').map((w) => w.cell)]);
  const gone = picked.filter((c) => !stays.has(c)).sort((a, b) => a - b);
  if (!gone.length) return refused(S.SHAPE.allBuilt);
  if (gone.length === own.size) return refused(S.SHAPE.wholeBlock);
  const kept = picked.length - gone.length;
  return tryActions(x, [{ type: 'edit_zone', zone: z.id, remove: runsOfCells(gone, W) }], z.area, gone.length,
    kept ? { zh: `${kept}${S.SHAPE.stay.zh}`, en: `${kept} ${S.SHAPE.stay.en}` } : undefined);
}

/** The hectares of a block a drag marks for a change of use (§4.3); a refusal says why none did. */
export function markPart(x: Session, zone: number, part: CellRuns, from: XY, to: XY): { runs: CellRuns } | { what: L } {
  const { grid } = x.state, W = grid.width, z = x.state.zones.find((q) => q.id === zone);
  const own = new Set(z ? cellsOfRuns(shapeNow(x, z), grid) : []), free = new Set(cellsOfRuns(splittable(x.state, zone), grid));
  const [ax, bx] = [Math.min(from[0], to[0]), Math.max(from[0], to[0])], [ay, by] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
  const hit = [...own].filter((c) => { const cx = c % W, cy = Math.floor(c / W); return cx >= ax && cx <= bx && cy >= ay && cy <= by; });
  if (!hit.length) return { what: S.CHANGE.notHere };
  const ok = hit.filter((c) => free.has(c));
  return ok.length ? { runs: runsOfCells([...new Set([...cellsOfRuns(part, grid), ...ok])].sort((a, b) => a - b), W) } : { what: S.CHANGE.busy };
}

/** A dragged rectangle over a block's land that can be sold, added to what is already marked. */
export function markLot(x: Session, zone: number, part: CellRuns, from: XY, to: XY): { runs: CellRuns } | { what: L } {
  const { grid } = x.state, W = grid.width, z = x.state.zones.find((q) => q.id === zone), max = x.slice.params.land_sale?.max_hectares ?? 0;
  const [ax, bx] = [Math.min(from[0], to[0]), Math.max(from[0], to[0])], [ay, by] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
  const hit = (z ? saleCells(x.state, z, cityContent(x.slice)) : []).filter((c) => { const cx = c % W, cy = Math.floor(c / W); return cx >= ax && cx <= bx && cy >= ay && cy <= by; });
  if (!hit.length) return { what: S.SALE.notHere };
  const cells = [...new Set([...cellsOfRuns(part, grid), ...hit])].sort((a, b) => a - b);
  return cells.length > max ? { what: S.VALIDATION_ERROR.lot_too_big } : { runs: runsOfCells(cells, W) };
}

/** A lot as a plan, only to light it up on the map. */
export const lotPlan = (x: Session, zone: number, runs: CellRuns): Plan => ({ kind: 'actions', actions: [{ type: 'sell_land', zone, mode: 'auction', runs }],
  preview: summarize([], x.state.zones.find((z) => z.id === zone)?.area ?? 0, cellsOfRuns(runs, x.state.grid).length) });

/** The zones a gesture can name: the state's and those queued this turn, with their runs. */
function zonesNow(x: Session): { id: number; runs: CellRuns }[] {
  const ids = queuedZoneIds(x.state, x.queue);
  return [...x.state.zones.map((z) => ({ id: z.id, runs: shapeNow(x, z) })),
    ...x.queue.flatMap((a, k) => (makesZone(a) ? [{ id: ids.get(k)!, runs: a.runs! }] : []))];
}

/** The queued action (latest first) that covers a cell, if any. */
function queuedAt(x: Session, c: XY): number | undefined {
  const s = x.state, zones = zonesNow(x);
  for (let k = x.queue.length - 1; k >= 0; k--) {
    const a = x.queue[k]!;
    if (a.type === 'create_zone' && inRuns(a.runs, c[0], c[1])) return k;
    if (a.type === 'place_structure' && a.cell[0] === c[0] && a.cell[1] === c[1]) return k;
    if (a.type === 'build_road') { try { if (expandPath(s, a.path).includes(idx(s, c))) return k; } catch { /* skip */ } }
    if (a.type === 'commit_works') {
      const z = zones.find((q) => q.id === a.zone);
      if (z && inRuns(a.cells ?? z.runs, c[0], c[1])) return k;
    }
  }
  return undefined;
}

/** Erase / Cancel (§11.2): this turn's action first, then unstarted work, then a zone with no works. */
function erasePlan(x: Session, c: XY): Plan {
  const s = x.state, i = idx(s, c);
  const k = queuedAt(x, c);
  if (k !== undefined) return { kind: 'dequeue', index: k, label: actionLabel(s, x.slice, x.queue, k),
    ...(x.queue[k]?.type === 'build_road' ? { impact: removalImpact(x, k) } : {}) };
  const cell: CellRuns = [[c[1], c[0], c[0]]];
  const area = playableAreaOf(s, i);
  const w = s.cellWorks.find((q) => q.cell === i);
  const wo = w?.order !== undefined ? s.worksOrders.find((o) => o.id === w.order) : undefined;
  if (w && wo && liveOrder(wo)) {
    if (w.workDone > 0) return refused(S.T.startedWork);
    return tryActions(x, [{ type: 'cancel_works', order: wo.id, cells: cell }], area, 1);
  }
  for (const o of s.worksOrders) {
    if (!liveOrder(o)) continue;
    if (o.path) {
      let before = 0;
      for (const p of o.path) {
        if (p.cell === i) {
          if (before < o.unitsDone) return refused(S.T.startedWork);
          return tryActions(x, [{ type: 'cancel_works', order: o.id, cells: cell }], area);
        }
        before += p.units;
      }
    }
    if (o.placement?.cell === i) {
      if (o.unitsDone > 0) return refused(S.T.startedWork);
      return tryActions(x, [{ type: 'cancel_works', order: o.id }], area, 1);
    }
  }
  if (s.roads.includes(i)) return refused(S.T.builtRoad);
  if (x.slice.startNetwork.routes.some((r) => r.kind === 'road' && r.cells.includes(i))) return refused(S.T.startRoad);
  if (s.structures.some((q) => q.cell === i)) return refused(S.T.builtStructure);
  const z = s.zones.find((q) => inRuns(q.runs, c[0], c[1]));
  if (z?.owner) return heldBy(x, z.owner);
  if (z) {
    const works = s.cellWorks.some((q) => q.zone === z.id) || s.fiscal.projects.some((p) => p.zone === z.id && p.cells);
    const kept = new Set([...cellsOfRuns(s.servicedLand, s.grid), ...parkCells(s)]);
    if (works || cellsOfRuns(z.runs, s.grid).some((q) => kept.has(q))) return refused(S.T.zoneHasWorks);
    return { kind: 'actions', actions: [{ type: 'remove_zone', zone: z.id }],
      preview: { area, cells: z.cellCount, orders: 0, bridges: 0, units: 0, budget: 0, forexUsd: 0, crewPerMonth: 0, months: 0, compensation: 0, byClass: {} } };
  }
  if (x.slice.startSites.some((q) => q.layer === 'settlement' && q.cell[0] === c[0] && q.cell[1] === c[1])) return refused(S.T.existingStock);
  return refused(S.T.nothingToErase);
}

/** What a gesture with this tool would do at the turn's start. */
function planGestureAt(x: Session, o: ToolOptions, g: PlanningGesture): Plan {
  const s = x.state;
  if (g.tool === 'select' || g.tool === 'bus') return { kind: 'none' };   // a click names a bus stop (toggleStop); the panel opens the line
  if (x.mode !== 'turn') return refused(S.T.turnStartOnly);
  if (!onGrid(s, g.from) || !onGrid(s, g.to)) return refused(S.T.offMap);
  // R11.1: name the common refusal in the UI's words instead of sim-core's raw cell index.
  const fromArea = playableAreaOf(s, idx(s, g.from)), toArea = playableAreaOf(s, idx(s, g.to));
  if (g.tool === 'zone' && !fromArea && !toArea) return refused(S.T.outsidePlayable);
  if (g.tool === 'road' && !fromArea && !toArea) return refused(S.T.outsidePlayable);
  if ((g.tool === 'power' || g.tool === 'station' || g.tool === 'facility') && !toArea) return refused(S.T.outsidePlayable);
  switch (g.tool) {
    case 'zone': {
      const runs = previewZone(s, x.queue, g.from[0], g.from[1], g.to[0], g.to[1], closedToZones(x));
      if (!runs.length && previewZone(s, x.queue, g.from[0], g.from[1], g.to[0], g.to[1]).length > 0) {
        return refused(railwayCells(x.slice.tick.network).has(idx(s, g.from)) ? S.VALIDATION_ERROR.cell_is_railway : S.VALIDATION_ERROR.cell_protected_site);
      }
      const holder = runs.length ? undefined : holderOf(s, idx(s, g.from)) ?? holderOf(s, idx(s, g.to));
      if (holder) return heldBy(x, holder.id);
      return zonePlan(x, o, { type: 'create_zone', use: o.use, runs,
        ...(o.use !== 'park' && o.intensity && o.intensity !== 'standard' ? { intensity: o.intensity } : {}),
        ...(o.use === 'residential' && o.housing === 'family' ? { housing: 'family' as const, ...(o.noServices || !x.slice.params.households?.families?.estates ? {} : { services: true }) } : {}) });
    }
    case 'road': {
      const path = g.path?.map(([cx, cy]): [number, number] => [cx, cy]) ?? roadWaypoints(g.from, g.to);
      const cls = o.roadClass && o.roadClass !== 'street' ? { class: o.roadClass } : {};
      const plan = tryActions(x, [{ type: 'build_road', path, ...cls }], playableAreaOf(s, idx(s, g.from)));
      if (plan.kind === 'actions' && !plan.preview.orders) plan.preview.joins = true;   // b&c §13.5
      return plan;
    }
    case 'power': case 'station': case 'facility': {
      const attach: [number, number] = g.attach ? [...g.attach] : attachFor(x, g.to).attach;
      if (g.attach) {
        const roads = roadChoices(x, g.to);
        // A placeholder is only a valid choice while there are no neighbouring roads.
        if (!(roads.length ? roads : [g.to]).some(([cx, cy]) => cx === attach[0] && cy === attach[1])) {
          return refused({ en: 'Road access changed. Pin the station again to choose a connection.',
            zh: '道路连接已变更。请重新选定电站位置并选择连接道路。' });
        }
      }
      const stKind = o.stationKind ?? 'power_station';
      const a: PlayerAction = g.tool === 'facility'
        ? { type: 'place_structure', kind: 'facility', facility: o.facility, cell: [g.to[0], g.to[1]], attach }
        : { type: 'place_structure', kind: g.tool === 'station' ? stKind : 'power_substation', cell: [g.to[0], g.to[1]], attach };
      const plan = tryActions(x, [a], playableAreaOf(s, idx(s, g.to)), 1);
      // R13 B3: the hover ghost's numbers: capacity, attachment and build months before the click
      if (plan.kind === 'actions' && s.grid) {
        const w = x.slice.params.works;
        const spec = g.tool === 'facility' ? w?.facilities[o.facility]
          : g.tool === 'station' ? (stKind === 'gas_turbine' ? w?.structures.gas_turbine : w?.structures.power_station)
          : w?.structures.power_substation;
        if (spec) {
          const capacity: L = g.tool === 'facility'
            ? facilityCapacity(o.facility, spec.capacity)
            : { zh: `${num(spec.capacity)} kW`, en: `${num(spec.capacity)} kW` };
          const fuelMonthly = g.tool === 'station' && (spec.fuel_per_month ?? 0) > 0
            ? Math.round(spec.fuel_per_month! * cityPrices(s)) : undefined;
          plan.preview.structure = { capacity, attach, attached: plan.preview.placements?.[0]?.source === 'built',
            months: plan.preview.months, ...(fuelMonthly !== undefined ? { monthly: fuelMonthly } : {}) };
          const area = playableAreaOf(s, idx(s, g.to));
          if (g.tool === 'facility' && area !== undefined) {
            const known = knownWays(x), gain = facilityGain(s, x.slice.params, o.facility, area, x.slice.tick.network, idx(s, g.to), o.facility === 'school' ? known.school : known.leisure, known.ways);
            const R = x.slice.params.needs?.reach?.[o.facility as FacilityType];
            if (R) plan.preview.structure.reach = R;
            if (takenIn(x, o.facility, idx(s, g.to))) plan.preview.structure.hosted = true;
            const grows = s.structures.some((q) => q.cell === idx(s, g.to) && q.facility === o.facility);
            if (grows) plan.preview.structure.grows = true;
            Object.assign(plan.preview.structure, { monthly: facilityMonthly(s, x.slice, o.facility, grows), ...(gain ? { people: gain.people } : {}) });
          }
        }
      }
      return plan;
    }
    case 'service': {
      const z = zonesNow(x).find((q) => inRuns(q.runs, g.from[0], g.from[1]));
      if (!z) return refused(S.T.notZoned);
      const click = g.from[0] === g.to[0] && g.from[1] === g.to[1];
      if (click) return tryActions(x, [{ type: 'commit_works', zone: z.id }], playableAreaOf(s, idx(s, g.from)));
      const [ax, bx] = [Math.min(g.from[0], g.to[0]), Math.max(g.from[0], g.to[0])];
      const [ay, by] = [Math.min(g.from[1], g.to[1]), Math.max(g.from[1], g.to[1])];
      const cells = cellsOfRuns(z.runs, s.grid).filter((c) => {
        const cx = c % s.grid.width, cy = Math.floor(c / s.grid.width);
        return cx >= ax && cx <= bx && cy >= ay && cy <= by;
      });
      if (!cells.length) return refused(S.T.nothingToService);
      return tryActions(x, [{ type: 'commit_works', zone: z.id, cells: runsOfCells(cells, s.grid.width) }], playableAreaOf(s, cells[0]!));
    }
    case 'erase': return erasePlan(x, g.to);
    case 'change': {
      if (!o.change) return { kind: 'none' };
      const m = markPart(x, o.change.zone, o.change.part ?? [], g.from, g.to);
      return 'what' in m ? refused(m.what) : { kind: 'actions', actions: [{ type: 'change_use', zone: o.change.zone, use: o.change.use ?? 'industrial', runs: m.runs }],
        preview: { ...summarize([], fromArea, cellsOfRuns(m.runs, s.grid).length), note: S.CHANGE.picked } };
    }
    case 'sell': {
      if (!o.sell) return { kind: 'none' };
      const m = markLot(x, o.sell.zone, o.sell.part ?? [], g.from, g.to);
      return 'what' in m ? refused(m.what) : { kind: 'actions', actions: [{ type: 'sell_land', zone: o.sell.zone, mode: 'auction', runs: m.runs }],
        preview: { ...summarize([], fromArea, cellsOfRuns(m.runs, s.grid).length), note: S.CHANGE.picked } };
    }
    case 'shape': return o.shape ? shapePlan(x, o.shape, g.from, g.to) : { kind: 'none' };
  }
}

/**
 * Zone the historical template's footprint, clipped as §11.1's, serviced unless Plan only. R11.1 keeps this
 * pure tool for tests and a later revision that can price a whole historical plan; the flyout no longer offers it.
 */
export function guidePlan(x: Session, o: ToolOptions, p: Precedent): Plan {
  if (x.mode !== 'turn') return refused(S.T.turnStartOnly);
  let a: PlayerAction & { type: 'create_zone' };
  try { a = templateZoneAction(x.state, p); } catch (e) { return refused(S.T.refused, (e as Error).message); }
  return zonePlan(x, o, { ...a, runs: clipZone(x.state, x.queue, a.runs, closedToZones(x)) });
}

/** Put a plan into the session: queue its actions, or remove the queued action it names. */
export function applyPlan(x: Session, plan: Plan): Session {
  if (plan.kind === 'actions') { let y = x; for (const a of plan.actions) y = enqueue(y, a); return y; }
  if (plan.kind === 'dequeue') return dequeue(x, plan.index);
  if (plan.kind === 'refused') return { ...x, error: plan.detail === undefined ? { what: plan.what } : { what: plan.what, detail: plan.detail } };
  return x;
}

/**
 * The actions a pace can be attached to: works orders, except a power station, which builds at its own pace
 * (§5.6, R8c). A station placement with a pace is refused by sim-core, so the UI never attaches one.
 */
export function isPacedAction(a: PlayerAction): boolean {
  if (a.type === 'place_structure' && isPowerStation(a.kind)) return false;
  return a.type === 'commit_works' || a.type === 'build_road' || a.type === 'place_structure';
}
/**
 * A gesture's actions and preview (§11.2). R9 (§5.6): at a pace other than normal, its works actions carry the pace,
 * and the preview gives the months saved and the extra yuan against the same orders at normal pace.
 */
export function planGesture(x: Session, o: ToolOptions, g: PlanningGesture): Plan {
  const plan = planGestureAt(x, o, g);
  if (plan.kind !== 'actions' || !o.pace || o.pace === 'normal' || !plan.actions.some(isPacedAction)) return plan;
  const actions = plan.actions.map((a) => (isPacedAction(a) ? { ...a, pace: o.pace } as PlayerAction : a));
  const p = previewOrders(x, actions);
  if (!p.ok) return p.code !== undefined ? refused(formatValidationError(x.state, p.code, p.meta, x.slice)) : refused(S.T.refused, p.error);
  const n = plan.preview, paced = summarize(p.orders, n.area, n.cells, n.note);
  if (p.placements.length) paced.placements = p.placements;
  if (n.structure) paced.structure = { ...n.structure, months: paced.months };
  return { kind: 'actions', actions, preview: { ...n, ...paced, pace: { monthsSaved: n.months - paced.months, extraYuan: paced.budget - n.budget } } };
}
