/**
 * Changing what a block is for (zoning-and-redevelopment.md §4.3): a new plan for a whole block or for part of it, and
 * paying the factories that stand there to move so their halls become shops. Floor, firms and rooms follow the land they
 * stand on when a block is split. No draw.
 */
import { USE_OF, type HousingFor, type LandUse } from './enums.js';
import { addObligation, buildPrices } from './fiscal.js';
import { emptyHallsM2, takeHall } from './floor.js';
import { developableLand, zoneRoomM2, type GrowthContent } from './growth.js';
import type { SliceParams } from './params.js';
import { liveOrder } from './works.js';
import type { BlockStock, CellRuns, Cohort, Firm, FloorRecord, FloorUse, GameState, Zone } from './state.js';
import { archetypeParams, isOpen } from './systems/industry.js';
import { cohortCrew, crewPool, pooledCohort } from './systems/projects.js';
import { SimValidationError } from './validation.js';
import { cellsOfRuns, checkHigh, checkHousing, runsOfCells, setCells, type AvenueAt } from './zones.js';

export interface ChangeUseContent extends GrowthContent { params: SliceParams }
export type ChangeUse = { type: 'change_use'; zone: number; use: LandUse; housing?: HousingFor; runs?: CellRuns; convert?: true };

/** What turning a block's factories into shops takes, and what it does to them. */
export interface ConversionQuote {
  firms: number; jobs: number; m2: number;                   // open factories that would move, and the floor, empty estate halls too, that turns into shops
  yuan: number;                                              // what the city pays them to move, due next month
  shopMonths: number;                                        // until the shops open
  queueMonths: number;                                       // to finish every building under way and this, with today's builders
  closedMonths: number;                                      // the longest any of them is shut, with builders to spare
  to: { zone: number; firms: number }[];                     // where they go
  shortM2: number;                                           // factory room still missing; above 0 nobody moves
  building: number;                                          // factories still going up, which stay
}

const COMPLETE = (c: Cohort) => c.stage === 'completed';

/** The factories a conversion moves: open, on this block's land, in halls built for them. */
const movable = (s: GameState, zone: number): Firm[] => s.firms
  .filter((f) => f.zone === zone && f.sector === 'factory' && f.floorM2 > 0 && isOpen(f, s.date))
  .sort((a, b) => b.floorM2 - a.floorM2 || a.id - b.id);

/** Where each factory would go: its own area first, then the block with the most room. */
function destinations(s: GameState, z: Zone, w: ChangeUseContent): { moves: Map<Firm, Zone>; shortM2: number } {
  const G = w.params.growth!, land = developableLand(s, w, G), moves = new Map<Firm, Zone>();
  const room = s.zones.filter((q) => q.id !== z.id && q.use === 'industrial' && !q.protected && s.blocks.some((b) => b.area === q.area))
    .map((q) => ({ q, left: zoneRoomM2(s, q, land.get(q.id) ?? 0, G) }));
  let shortM2 = 0;
  for (const f of movable(s, z.id)) {
    const fits = room.filter((r) => r.left >= f.floorM2)
      .sort((a, b) => Number(b.q.area === f.area) - Number(a.q.area === f.area) || b.left - a.left || a.q.id - b.q.id)[0];
    if (!fits) { shortM2 += f.floorM2; continue; }
    fits.left -= f.floorM2;
    moves.set(f, fits.q);
  }
  return { moves, shortM2 };
}

/** Crew-months left in every building that shares the city's builders. */
const backlog = (s: GameState, p: SliceParams) => s.blocks.flatMap((b) => b.cohorts).filter((c) => c.stage === 'under_construction' && pooledCohort(c))
  .reduce((n, c) => n + cohortCrew(c, p, s) * ((c.workTotal ?? 1) - (c.workDone ?? 0)), 0);

/** The price and the consequences of converting a block, before anything is ordered. */
export function conversionQuote(s: GameState, zone: number, w: ChangeUseContent): ConversionQuote | undefined {
  const z = s.zones.find((q) => q.id === zone), C = w.params.works?.convert;
  if (!z || !C || !w.params.growth) return undefined;
  const firms = movable(s, zone), { moves, shortM2 } = destinations(s, z, w);
  const crewOf = (floor: number) => Math.ceil(floor * w.params.capacity.crew_per_m2);
  const moved = firms.reduce((n, f) => n + f.floorM2, 0), m2 = moved + emptyHallsM2(s, zone), to = new Map<number, number>();
  for (const q of moves.values()) to.set(q.id, (to.get(q.id) ?? 0) + 1);
  return {
    firms: firms.length, jobs: firms.reduce((n, f) => n + f.jobs, 0), m2,
    yuan: Math.round(moved * C.move_yuan_per_m2 * buildPrices(s, w.params.works)),
    shopMonths: C.shop_months, queueMonths: Math.ceil((backlog(s, w.params) + firms.reduce((n, f) => n + crewOf(f.floorM2) * (C.shop_months + archetypeParams(w.params, f.archetype).build_months), 0))
      / Math.max(1, crewPool(s, w.params))), closedMonths: firms.reduce((n, f) => Math.max(n, archetypeParams(w.params, f.archetype).build_months), 0),
    to: [...to].map(([id, n]) => ({ zone: id, firms: n })), shortM2,
    building: s.firms.filter((f) => f.zone === zone && f.sector === 'factory' && !isOpen(f, s.date)).length,
  };
}

/** Take this much finished floor of a kind out of a block's stock; the caller puts it back as something else. */
function takeFinished(b: BlockStock, m2: number, match: (c: Cohort) => boolean): void {
  let left = m2;
  for (const c of b.cohorts) {
    if (left <= 0) break;
    if (!COMPLETE(c) || !match(c)) continue;
    const take = Math.min(left, c.m2);
    c.m2 -= take; left -= take;
  }
  if (left > 1e-6) throw new Error(`area ${b.area} is ${left} m² short of the floor to convert`);
  b.cohorts = b.cohorts.filter((c) => c.m2 > 0);
}

/** Pay a block's factories to move: they rebuild elsewhere, their halls turn into shops and their workers' rooms stay. */
function convert(s: GameState, z: Zone, w: ChangeUseContent): void {
  const quote = conversionQuote(s, z.id, w);
  if (!quote) throw new Error('changing buildings needs the works and growth params');
  if (!quote.firms) throw new SimValidationError('nothing_to_convert', `zone ${z.id} has no open factory to move`, { zone: z.id });
  if (quote.shortM2 > 0) {
    throw new SimValidationError('no_room_to_move', `the factories of zone ${z.id} need ${quote.shortM2} m² more prepared factory land`, { zone: z.id, need: quote.shortM2 });
  }
  const due = s.date + quote.shopMonths, halls = new Map<BlockStock, number>();
  for (const [f, dest] of destinations(s, z, w).moves) {
    const from = s.blocks.find((b) => b.area === f.area)!, to = s.blocks.find((b) => b.area === dest.area)!;
    const months = archetypeParams(w.params, f.archetype).build_months;
    takeFinished(from, f.floorM2, (c) => c.archetype === 'standard_factory' && c.zone === undefined);
    halls.set(from, (halls.get(from) ?? 0) + f.floorM2);
    if (f.dormM2 > 0) {
      // the rooms and the people in them stay: they are the block's now, not the firm's
      takeFinished(from, f.dormM2, (c) => c.archetype === 'dormitory' && c.zone === undefined);
      from.cohorts.push({ era: from.cohorts[0]?.era ?? 0, use: USE_OF.dormitory, stage: 'completed', legality: 'permitted', m2: f.dormM2,
        archetype: 'dormitory', builder: 'work_unit', zone: z.id });
    }
    to.cohorts.push({ era: to.cohorts[0]?.era ?? 0, use: USE_OF.standard_factory, stage: 'under_construction', legality: 'permitted', m2: f.floorM2,
      archetype: 'standard_factory', due: s.date + months - 1, workDone: 0, workTotal: months, firm: f.id });
    to.events.push({ date: s.date, kind: 'start', use: USE_OF.standard_factory, m2: f.floorM2, builder: 'investor' });
    for (const r of s.floor ?? []) if (r.firm === f.id) {
      delete r.firm;
      r.zone = z.id;
      if (r.use === 'dormitory') r.builder = 'work_unit';
      else Object.assign(r, { use: USE_OF.shop_market, builder: 'private', building: true, due } satisfies Partial<FloorRecord>);
    }
    if (f.terms?.taxHolidayMonths) {                         // a move doesn't start the tax holiday again
      const left = f.terms.taxHolidayMonths - (s.date - f.opens!);
      if (left > 0) f.terms.taxHolidayMonths = left; else delete f.terms.taxHolidayMonths;
    }
    Object.assign(f, { area: dest.area, zone: dest.id, dormM2: 0, posted: 0, staffed: 0, output: 0 });
    delete f.opens;
  }
  const empty = emptyHallsM2(s, z.id), stock = s.blocks.find((b) => b.area === z.area);   // an estate's empty halls turn too
  if (empty > 0 && stock) {
    takeHall(s, z.id, empty, (r) => Object.assign(r, { use: USE_OF.shop_market, builder: 'private', building: true, due } satisfies Partial<FloorRecord>));
    halls.set(stock, (halls.get(stock) ?? 0) + empty);
  }
  for (const [b, m2] of halls) {
    b.cohorts.push({ era: b.cohorts[0]?.era ?? 0, use: USE_OF.shop_market, stage: 'under_construction', legality: 'permitted', m2, archetype: 'shop_market',
      builder: 'private', zone: z.id, due, workDone: 0, workTotal: quote.shopMonths });
    b.events.push({ date: s.date, kind: 'start', use: USE_OF.shop_market, m2, builder: 'private' });
  }
  if (quote.yuan > 0) addObligation(s, { kind: 'compensation', perMonth: quote.yuan, index: 'none', from: s.date + 1, until: s.date + 1, createdBy: `change_use.${z.id}` });
}

/** Give part of a block a zone of its own. Whatever stands there goes with the land; a firm goes with most of its floor. */
export function splitLot(s: GameState, z: Zone, cells: readonly number[], avenueAt?: AvenueAt): Zone {
  const part = new Set(cells), rest = cellsOfRuns(z.runs, s.grid).filter((c) => !part.has(c));
  const live = new Set(s.worksOrders.filter(liveOrder).map((o) => o.id));
  for (const w of s.cellWorks) if (part.has(w.cell) && w.order !== undefined && live.has(w.order) && w.stage !== 'serviced') {
    throw new SimValidationError('cell_has_works', `cell ${w.cell} already has works underway`, { cell: w.cell });
  }
  if (z.intensity === 'high') { checkHigh(s, cells, avenueAt); checkHigh(s, rest, avenueAt); }
  // the part cut off starts without services of its own; its plots go free
  const { template: _, runs: __, services: ___, ...same } = z;
  if (z.services) z.services.plots = z.services.plots.filter((c) => !part.has(c));
  const made: Zone = { ...same, id: s.nextZoneId++, runs: [], created: s.date, name: { kind: 'generic' } };
  setCells(s, made, [...cells].sort((a, b) => a - b));
  setCells(s, z, rest);
  s.zones.push(made);
  for (const w of s.cellWorks) if (w.zone === z.id && part.has(w.cell)) w.zone = made.id;

  const here = new Map<number, number>();                    // each firm's floor on the part, less its floor on the rest
  for (const r of s.floor ?? []) if (r.firm !== undefined && r.zone === z.id) here.set(r.firm, (here.get(r.firm) ?? 0) + (part.has(r.cell) ? r.m2 : -r.m2));
  for (const f of s.firms) if (f.zone === z.id && (here.get(f.id) ?? 0) > 0) f.zone = made.id;
  const kinds = new Map<string, { r: FloorRecord; m2: number }>();
  for (const r of s.floor ?? []) {
    if (r.zone !== z.id) continue;
    if (r.firm !== undefined) { if ((here.get(r.firm) ?? 0) > 0) r.zone = made.id; continue; }
    if (!part.has(r.cell)) continue;
    r.zone = made.id;
    const key = `${r.use}|${r.builder}|${r.building ? r.due : ''}`, k = kinds.get(key);
    if (k) k.m2 += r.m2; else kinds.set(key, { r, m2: r.m2 });
  }
  for (const { r, m2 } of kinds.values()) moveCohorts(s, z.id, made.id, r, m2);
  return made;
}

/** The stock behind independent builders' floor: the same m² changes zone, whole cohorts or part of one. */
function moveCohorts(s: GameState, from: number, to: number, r: { use: FloorUse; builder?: string; building?: true; due?: number }, m2: number): void {
  let left = m2;
  for (const b of s.blocks) for (const c of [...b.cohorts]) {
    if (left <= 0) return;
    if (c.zone !== from || c.firm !== undefined || c.use !== r.use || c.builder !== r.builder
      || (r.building ? c.stage !== 'under_construction' || c.due !== r.due : !COMPLETE(c))) continue;
    const take = Math.min(left, c.m2);
    left -= take;
    if (take === c.m2) { c.zone = to; continue; }
    const extra = c.extraM2 ? Math.round(c.extraM2 * take / c.m2) : 0;
    b.cohorts.push({ ...c, m2: take, zone: to, ...(c.extraM2 ? { extraM2: extra } : {}) });
    c.m2 -= take;
    if (c.extraM2) c.extraM2 -= extra;
  }
}

/** Apply `change_use`: split the part off if one is named, give it its plan, then pay for the conversion if asked. */
export function applyChangeUse(s: GameState, a: ChangeUse, w: ChangeUseContent, avenueAt?: AvenueAt): void {
  let z = s.zones.find((q) => q.id === a.zone);
  if (!z) throw new Error(`no zone ${a.zone}`);
  if (z.owner) throw new SimValidationError('held_by_neighbour', `zone ${z.id} is run by ${z.owner}`, { zone: z.id, neighbour: z.owner });
  if (z.protected) throw new SimValidationError('zone_protected', `zone ${z.id} is a protected site`, { zone: z.id });
  if (z.sale) throw new SimValidationError('zone_sold', `zone ${z.id} is sold or on offer`, { zone: z.id });
  if (!['industrial', 'commercial', 'residential', 'reserve'].includes(a.use)) {
    throw new SimValidationError(a.use === 'park' ? 'park_kind_fixed' : 'zone_use_reserved', `a block can't be turned into ${a.use}`, { zone: z.id });
  }
  if (z.use === 'park') throw new SimValidationError('park_kind_fixed', 'a park stays a park', { zone: z.id });
  if (a.convert && a.use !== 'commercial') throw new Error('only shops can be made out of factories');
  if (a.runs) {
    const own = new Set(cellsOfRuns(z.runs, s.grid)), cells = [...new Set(cellsOfRuns(a.runs, s.grid))];
    if (!cells.length || cells.some((c) => !own.has(c))) throw new Error(`zone ${z.id} doesn't hold those cells`);
    if (cells.length === own.size) throw new Error('name a part of the zone, or leave runs out for all of it');
    z = splitLot(s, z, cells, avenueAt);
  } else if (!a.convert && a.use === z.use && (a.housing ?? 'workers') === (z.housing ?? 'workers')) throw new Error(`zone ${z.id} is already ${a.use}`);
  z.use = a.use;
  if (checkHousing(a.housing, a.use) === 'family') z.housing = 'family'; else { delete z.housing; delete z.services; }
  if (a.convert) convert(s, z, w);
}

/** The cells of a block a player may split off now: those with no works under way. */
export function splittable(s: GameState, zone: number): CellRuns {
  const z = s.zones.find((q) => q.id === zone);
  if (!z) return [];
  const live = new Set(s.worksOrders.filter(liveOrder).map((o) => o.id));
  const busy = new Set(s.cellWorks.filter((w) => w.order !== undefined && live.has(w.order) && w.stage !== 'serviced').map((w) => w.cell));
  return runsOfCells(cellsOfRuns(z.runs, s.grid).filter((c) => !busy.has(c)), s.grid.width);
}
