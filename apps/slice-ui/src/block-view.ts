/**
 * One zone read as a block (zoning-and-redevelopment.md §6.1): what is planned, what stands there, how much more may be
 * built and what holds builders back. It reads the simulation's own figures and changes nothing.
 */
import {
  cellsOfRuns, cityPrices, effectiveTier, estateNeeds, liveOrder, mayHaveServices, type EstateNeed, emptyHallsM2, ESTATES_KEY, floorAt, intensityOf, landTiers, officeCapM2, landMarket, saleCells, type LandMarket, zoneLandM2, zoneRoomM2, type FloorUse, type GameState, type LandUse, type Slice,
} from '@sz/sim-core';
import * as S from './strings.js';
import type { L } from './strings.js';
import { inspectorFloorUse } from './floor-class.js';
import { areaName, cellConstraint, constraintContext, isGrowthUse, zoneName, type CellConstraint } from './views.js';

export interface FloorLine { use: L; built: number; building: number }
export interface BlockView {
  zone: number; name: L; area: L; hectares: number;
  plan: L; density?: L;
  onSite: FloorLine[]; estimated: boolean; mismatch?: L;
  prepared?: { done: number; total: number };   // hectares, for a use that is built on
  settling?: { hectares: number; ready: number };   // land-reclamation.md: filled ground not yet firm, and when the last of it is
  room?: { left: number; limit: number; full: boolean };
  companyGround?: true;                                               // estate companies may prepare some of it themselves
  emptyHalls?: number;                                                // finished factory floor an estate company has yet to let, in m²
  offices?: { used: number; most: number; can: L; full: L; rest: L };   // what offices, hotels and warehouses hold here, and the most they may
  reason: L;
  sellable?: number;                             // hectares that could be sold now; absent before land sales open
  market?: LandMarket;                           // whether anyone would buy such land now, prepared or not (zoning §3.4)
  sale?: { status: 'offered' | 'sold' | 'unsold'; yuan: number; date: number; mode: string; buyer?: string };   // zoning §3.4
  estate?: { on: boolean; fund: number; plot: boolean; needs: EstateNeed[] };   // needs-and-mood §18: its own school and clinic; plot: one waits, empty
  park?: { open: number; total: number; people: number; upkeep: number };   // hectares, people served, yuan a month
  reserved?: true;                               // nobody builds here, so an empty site is not worth saying
  here: { floor: FloorLine[]; limit?: number };  // the selected hectare alone
}

/** The floor each planned use is meant for; anything else standing there is worth a word. */
const MEANT_FOR: Readonly<Record<string, readonly FloorUse[]>> = {
  industrial: ['factory', 'dormitory', 'workshop', 'warehouse', 'office'], commercial: ['shop', 'dormitory', 'office'],
  residential: ['residential_rental', 'residential_owner', 'dormitory'],
};
/** Less of the limit than this left, and the block counts as nearly full. */
const NEARLY_FULL = 0.05;

/** Factory blocks only take the warehouses among them (b&c §13.3). */
const lines = (s: GameState, cells: ReadonlySet<number>, planned: LandUse): { floor: FloorLine[]; uses: FloorUse[]; estimated: boolean } => {
  const at = [...floorAt(s, cells)].sort((a, b) => b[1].built + b[1].building - a[1].built - a[1].building);
  return { floor: at.map(([use, x]) => ({ use: S.FLOOR_USE[inspectorFloorUse(use, planned)]!, built: x.built, building: x.building })),
    uses: at.map(([use]) => use), estimated: at.some(([, x]) => x.estimated) };
};

/** What laid-out hectares cost to keep a month: gardeners at the state wage, and plants and repairs at today's prices. */
export const parkUpkeep = (s: GameState, P: NonNullable<NonNullable<Slice['params']['works']>['park']>, cells: number): number =>
  cells * (P.staff_per_cell * s.labour.wage.state + P.upkeep_per_cell_month * cityPrices(s));

export function blockView(s: GameState, slice: Slice, cell: number): BlockView | undefined {
  const k = constraintContext(s, slice), z = k.zoneAt.get(cell);
  if (!z) return undefined;
  const cells = cellsOfRuns(z.runs, s.grid), all = lines(s, new Set(cells), z.use), here = lines(s, new Set([cell]), z.use);
  const v: BlockView = {
    zone: z.id, name: zoneName(s, slice, z.id), area: areaName(s, z.area), hectares: cells.length,
    plan: (z.housing === 'family' ? S.HOUSING_FOR.family : S.PLANNED_FOR[z.use])!,
    onSite: all.floor, estimated: all.estimated, reason: S.BLOCK.open, here: { floor: here.floor },
  };
  if (z.protected) { v.reserved = true; v.reason = S.BLOCK.protected; return v; }
  if (z.use === 'park') {
    const open = cells.filter((c) => k.park.has(c)).length, P = slice.params.works?.park;
    v.reserved = true;
    v.park = { open, total: cells.length, people: open * (slice.params.needs?.leisure.per_park_cell ?? 0),
      upkeep: P ? parkUpkeep(s, P, open || cells.length) : 0 };
    v.reason = open ? (open < cells.length ? S.PARK.partly : S.PARK.running) : cells.some((c) => k.spatial.frontage.has(c)) ? S.PARK.onlyPlan : S.PARK.noGate;
    return v;
  }
  if (!isGrowthUse(z.use)) { v.reserved = true; v.reason = S.BLOCK.reserve; return v; }
  v.density = S.INTENSITY[z.intensity ?? 'standard']!;
  const meant = MEANT_FOR[z.use]!, other = all.uses.find((u) => !meant.includes(u));
  if (other) v.mismatch = S.FLOOR_USE[other]!;

  const G = slice.params.growth;
  if (!G) return v;
  const ready = k.developable.get(z.id) ?? [], tiers = landTiers(s);
  if (s.events.unlocked.includes('land.sales') && slice.params.land_sale) v.sellable = saleCells(s, z, { params: slice.params, network: slice.startNetwork }, ready).length;
  if (slice.params.households?.families?.estates && mayHaveServices(z)) {
    const taken = new Set([...s.structures, ...s.worksOrders.flatMap((o) => (liveOrder(o) && o.placement ? [o.placement] : []))].map((x) => x.cell));
    v.estate = { on: !!z.services?.on, fund: z.services?.fund ?? 0, plot: !!z.services?.plots.some((c) => !taken.has(c)), needs: estateNeeds(s, slice.params, z) };
  }
  const last = z.sale || z.unsold !== undefined ? s.landSales?.filter((x) => x.zone === z.id).at(-1) : undefined;
  if (last && (last.status !== 'unsold' || s.date < last.date + (slice.params.land_sale?.relist_months ?? 0))) {
    v.sale = { status: last.status, yuan: last.yuan, date: last.date, mode: last.mode, ...(last.buyer ? { buyer: last.buyer } : {}) };
  }
  const usable = cells.filter((c) => { const r = cellConstraint(s, slice, c).rung; return k.served.has(c) || (r !== 'unbuildable' && !k.spatial.roads.component.has(c)); });
  v.prepared = { done: usable.filter((c) => k.served.has(c)).length, total: usable.length };
  const wet = cells.flatMap((c) => k.settling.get(c) ?? []);
  if (wet.length) v.settling = { hectares: wet.length, ready: Math.max(...wet.map((x) => x.ready)) };
  if (v.sellable !== undefined && !z.sale && (v.sellable > 0 || v.prepared.done < v.prepared.total) && (z.use === 'commercial' || z.use === 'residential')) {
    // a workers' block changes hands as family land, so its own room counts among what builders have for free: one hectare's worth here
    const own = z.use === 'residential' && z.housing !== 'family' ? 10_000 * G.far.residential * intensityOf(G, z).far : 0;
    v.market = landMarket(s, z.use, { params: slice.params, network: slice.startNetwork }, own);
  }
  const landM2 = zoneLandM2(s, z, ready, k.land, G), left = zoneRoomM2(s, z, landM2, G);
  const limit = Math.floor(landM2 * G.far[z.use] * intensityOf(G, z).far);
  v.room = { left, limit, full: limit > 0 && left < limit * NEARLY_FULL };
  const most = Math.floor(officeCapM2(z, landM2, G)), used = floorAt(s, new Set(cells)).get('office'), officeM2 = used ? used.built + used.building : 0;
  if (most > 0 && !z.sale) v.offices = { used: officeM2, most, ...(z.use === 'industrial' ? { can: S.BLOCK.warehousesCan, full: S.BLOCK.warehousesFull, rest: S.BLOCK.keptFactories } : { can: S.BLOCK.officesCan, full: S.BLOCK.officesFull, rest: S.BLOCK.keptShops }) };
  const halls = z.use === 'industrial' ? Math.round(emptyHallsM2(s, z.id)) : 0;
  if (halls > 0) v.emptyHalls = halls;
  if (z.use === 'industrial' && G.estates?.prepare_cells_month && s.events.unlocked.includes(ESTATES_KEY)
    && usable.some((c) => !k.served.has(c) && k.spatial.frontage.has(c))) v.companyGround = true;
  if (k.served.has(cell)) {
    v.here.limit = Math.floor(k.land(cell) * G.far[z.use] * intensityOf(G, { intensity: effectiveTier(z, tiers.get(cell)) }).far);
  }

  // all the ground there is has been prepared, or is only waiting to settle
  const waits = wet.length > 0 && v.prepared.done + wet.length >= v.prepared.total;
  if (!ready.length) {
    v.reason = waits ? S.BLOCK.settling : v.prepared.done === 0 && usable.some((c) => k.spatial.frontage.has(c)) ? S.BLOCK.unprepared : S.BLOCK.noRoad;
  } else if (v.room.full || left === 0) {
    v.reason = waits ? S.BLOCK.settling : v.prepared.done < v.prepared.total ? S.BLOCK.prepareMore : S.BLOCK.atLimit;
  } else {
    // the same ladder the cell inspector reads, over the land that is ready
    const held = (rung: CellConstraint['rung']) => ready.some((c) => cellConstraint(s, slice, c).rung === rung);
    if (held('utility')) v.reason = S.BLOCK.power;
    else if (held('low_demand')) {
      v.reason = z.use === 'industrial' ? S.BLOCK.fewFirms : z.use === 'commercial' ? (officeM2 < most ? S.BLOCK.fewShoppersOffices : S.BLOCK.fewShoppers)
        : z.housing === 'family' ? S.BLOCK.noFamilies : S.BLOCK.bedsEnough;
    }
  }
  return v;
}
