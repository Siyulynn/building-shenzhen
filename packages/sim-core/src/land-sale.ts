/**
 * Selling the use of prepared, empty land (zoning-and-redevelopment.md §3.4): by agreement at a set price, or at an
 * auction. The lot becomes a block of its own when it is offered. The offer settles in the next month's construction
 * step, and the price goes to the land account once. Only an auction draws, two numbers a bidder.
 */
import { splitLot } from './change-use.js';
import { buildPrices, post } from './fiscal.js';
import { commercialTargetM2, developableCells, developableLand, familyMissing, inducedServiceJobs, zoneLandM2, zoneRoomM2, type GrowthContent } from './growth.js';
import { netLand } from './land.js';
import { intensityOf, type LandSaleParams, type SliceParams } from './params.js';
import { newFlatM2 } from './systems/common.js';
import type { CellRuns, GameState, LandSale, SaleMode, Zone } from './state.js';
import type { TickContext } from './step.js';
import { SimValidationError } from './validation.js';
import { zoneFrontage } from './network.js';
import { liveOrder, spatialViews } from './works.js';
import { cellsOfRuns, runsOfCells, type AvenueAt } from './zones.js';

export interface LandSaleContent extends GrowthContent { params: SliceParams }
export type SellLand = { type: 'sell_land'; zone: number; mode: SaleMode; runs?: CellRuns };

/** What a lot would fetch now, and why. Reading it changes nothing and pays nothing. */
export interface LandQuote {
  hectares: number; floorM2: number;                         // the floor its plan allows
  agreed: number; opening: number;                           // the set price, and where bidding opens
  low: number; high: number;                                 // where bidding ends in eight auctions of ten that find a buyer
  fail: number;                                              // the chance that nobody bids
  buyer: boolean;                                            // whether anyone would pay the set price
  purse: number;                                             // what buyers can still spend this year
  demand: number;                                            // 0 to 1: how much of the land open to builders they need
  wantedM2: number; freeM2: number;                          // the floor wanted this year, and the room builders get without paying
  busy: number;                                              // the share of the hectares around with buildings
  held?: 'purse' | 'unsold' | 'demand';                      // why no sale by agreement
}

const params = (w: LandSaleContent): LandSaleParams | undefined => w.params.land_sale;
const restingLot = (s: GameState, z: Zone, P: LandSaleParams) => z.unsold !== undefined && s.date < z.unsold + P.relist_months;
const sellable = (z: Zone) => (z.use === 'commercial' || z.use === 'residential') && !z.protected && !z.sale;

/** A block's hectares that may be sold: prepared, on a road, with nothing on them and no works under way. */
export function saleCells(s: GameState, z: Zone, w: LandSaleContent, ready = developableCells(s, w).get(z.id) ?? []): number[] {
  if (!sellable(z)) return [];
  const stands = new Set((s.floor ?? []).map((r) => r.cell)), live = new Set(s.worksOrders.filter(liveOrder).map((o) => o.id));
  const busy = new Set(s.cellWorks.filter((x) => x.order !== undefined && live.has(x.order) && x.stage !== 'serviced').map((x) => x.cell));
  return ready.filter((c) => !stands.has(c) && !busy.has(c));
}

/** Whether these cells form one piece. */
function onePiece(cells: readonly number[], width: number): boolean {
  const left = new Set(cells), next = [cells[0]!];
  left.delete(cells[0]!);
  while (next.length) {
    const c = next.pop()!;
    for (const n of [c - width, c + width, ...(c % width ? [c - 1] : []), ...((c + 1) % width ? [c + 1] : [])]) if (left.delete(n)) next.push(n);
  }
  return left.size === 0;
}

/** Whether a lot would reach a road by itself, and leave the rest of its block the road it has now. */
function lotAccess(s: GameState, z: Zone, w: LandSaleContent): (cells: readonly number[]) => 'lot_no_road' | 'lot_cuts_off' | undefined {
  const { roads } = spatialViews(s, w.network), all = cellsOfRuns(z.runs, s.grid), depth = w.network.maxFrontageDepth;
  const reached = zoneFrontage(roads, all, depth);
  return (cells) => {
    const own = zoneFrontage(roads, [...cells].sort((a, b) => a - b), depth), lot = new Set(cells);
    if (cells.some((c) => !own.has(c))) return 'lot_no_road';
    const rest = all.filter((c) => !lot.has(c)), still = zoneFrontage(roads, rest, depth);
    return rest.some((c) => reached.has(c) && !still.has(c)) ? 'lot_cuts_off' : undefined;
  };
}

/** One lot of up to `max` hectares a block can spare: the biggest found, growing from each free hectare in turn. */
export function suggestLot(s: GameState, z: Zone, w: LandSaleContent, max: number): number[] {
  const free = new Set(saleCells(s, z, w)), width = s.grid.width, check = lotAccess(s, z, w);
  let best: number[] = [];
  for (const start of [...free].sort((a, b) => a - b)) {
    if (check([start]) === 'lot_no_road') continue;
    const lot = [start];
    let good = check(lot) ? 0 : 1;                           // the longest prefix that leaves the rest its road
    for (let i = 0; i < lot.length && lot.length < max; i++) {
      const c = lot[i]!;
      for (const n of [...((c + 1) % width ? [c + 1] : []), c + width, ...(c % width ? [c - 1] : []), c - width]) {
        if (lot.length >= max || !free.has(n) || lot.includes(n) || check([...lot, n]) === 'lot_no_road') continue;
        lot.push(n);
        if (!check(lot)) good = lot.length;
      }
    }
    if (good > best.length) best = lot.slice(0, good);
    if (best.length === max) break;
  }
  return best.sort((a, b) => a - b);
}

/** What buyers may still spend: a share of a year's output, less what they paid in the last twelve months or have on offer. */
function purseNow(s: GameState, P: LandSaleParams): number {
  const year = s.history.gdp.slice(-12).reduce((a, b) => a + b, 0) * P.purse_share;
  const spent = (s.landSales ?? []).reduce((n, x) => n + (x.status === 'offered' || (x.status === 'sold' && x.date > s.date - 12) ? x.yuan ?? 0 : 0), 0);
  return Math.max(0, Math.floor(year - spent));
}

/** The floor wanted over the coming year on this kind of land, and the room builders have for it without buying. */
function market(s: GameState, use: Zone['use'], w: LandSaleContent): { wanted: number; free: number } {
  const p = w.params, G = p.growth!, land = developableLand(s, w, G);
  const kind = s.zones.filter((q) => q.use === use && !q.protected && (use === 'commercial' || q.housing === 'family'));
  const room = (q: Zone) => zoneRoomM2(s, q, land.get(q.id) ?? 0, G);
  const taken = kind.filter((q) => q.sale).reduce((n, q) => n + room(q), 0), free = kind.filter((q) => !q.sale).reduce((n, q) => n + room(q), 0);
  let wanted: number;
  if (use === 'commercial') {
    const O = G.offices, month = O ? ((s.history.gdp.at(-1) ?? 0) * O.output_share) / (p.construction.cost_per_m2.office * buildPrices(s, p.works)) : 0;
    const shops = s.blocks.flatMap((b) => b.cohorts).reduce((n, c) => n + (c.archetype === 'shop_market' && c.builder === 'private' && c.stage !== 'demolished' ? c.m2 : 0), 0);
    wanted = (s.growth.officeM2 ?? 0) + 12 * month + Math.max(0, commercialTargetM2(inducedServiceJobs(s, p), G) - shops);
  } else wanted = familyMissing(s, p) * newFlatM2(s, p) * params(w)!.family_buyers;
  return { wanted: Math.max(0, wanted - taken), free };
}

/**
 * An auction's odds. Each bidder comes with chance `demand` and values the lot evenly between spread.low and spread.high
 * of `mid`; the price is the second highest value.
 */
function auctionOdds(P: LandSaleParams, mid: number, demand: number) {
  const n = P.bidders.length, lo = mid * P.spread.low, hi = mid * P.spread.high;
  const over = (x: number) => demand * Math.min(1, Math.max(0, hi > lo ? (hi - x) / (hi - lo) : 0));   // one bidder comes and would pay more than x
  const under = (x: number) => { const q = over(x); return (1 - q) ** n + n * q * (1 - q) ** (n - 1); };   // at most one of them would
  return {
    none: (opening: number) => (1 - over(opening)) ** n,
    price: (share: number) => {
      let a = 0, b = hi;
      for (let i = 0; i < 40; i++) { const x = (a + b) / 2; if (under(x) < share) a = x; else b = x; }
      return (a + b) / 2;
    },
  };
}

/** Whether anyone would buy this kind of land now, before any lot is chosen (§3.4). `own` is a lot's room builders get for free today. */
export interface LandMarket { wantedM2: number; freeM2: number; demand: number; buyers: 'set_price' | 'auction' | 'none' }
export function landMarket(s: GameState, use: 'commercial' | 'residential', w: LandSaleContent, own = 0): LandMarket | undefined {
  const P = params(w);
  if (!P || !w.params.growth) return undefined;
  const { wanted, free } = market(s, use, w), demand = Math.min(1, wanted / Math.max(1, free + own));
  // a lot's price scales the same way in all three figures, so whether one would sell doesn't depend on where it is
  const fail = auctionOdds(P, P.auction_yuan_per_m2 * demand, demand).none(P.opening_yuan_per_m2);
  return { wantedM2: Math.floor(wanted), freeM2: Math.floor(free + own), demand,
    buyers: purseNow(s, P) <= 0 || fail > 0.95 ? 'none' : P.auction_yuan_per_m2 * demand >= P.agreed_yuan_per_m2 ? 'set_price' : 'auction' };
}

/** The value of a lot (§3.4): the record's prices, moved by building prices, the plan, the neighbourhood and demand. */
export function landQuote(s: GameState, zone: number, cells: readonly number[], w: LandSaleContent): LandQuote | undefined {
  const z = s.zones.find((q) => q.id === zone), P = params(w), G = w.params.growth;
  if (!z || !P || !G || !cells.length || (z.use !== 'commercial' && z.use !== 'residential')) return undefined;
  const weighted = zoneLandM2(s, z, cells, netLand(s, w.network), G) * intensityOf(G, z).far;
  const floorM2 = Math.floor(weighted * G.far[z.use]), own = z.use === 'residential' && z.housing !== 'family' ? floorM2 : 0;
  const { wanted, free } = market(s, z.use, w), demand = Math.min(1, wanted / Math.max(1, free + own));
  const width = s.grid.width, stands = new Set((s.floor ?? []).map((r) => r.cell)), lot = new Set(cells), near = new Set<number>();
  for (const c of cells) for (let dy = -P.near_cells; dy <= P.near_cells; dy++) for (let dx = -P.near_cells; dx <= P.near_cells; dx++) {
    const x = (c % width) + dx, y = Math.floor(c / width) + dy;
    if (x >= 0 && x < width && y >= 0 && y < s.grid.height && !lot.has(y * width + x)) near.add(y * width + x);
  }
  const busy = [...near].filter((c) => stands.has(c)).length / Math.max(1, near.size);
  const base = weighted * (buildPrices(s, w.params.works) / P.price_index) * (P.place.edge + P.place.busy * busy);
  const purse = purseNow(s, P), agreed = Math.round(base * P.agreed_yuan_per_m2), mid = base * P.auction_yuan_per_m2 * demand;
  const bids = auctionOdds(P, mid, demand), opening = Math.round(base * P.opening_yuan_per_m2);
  const cap = (n: number) => Math.round(Math.min(Math.max(n, opening), Math.max(purse, opening)));
  const held = restingLot(s, z, P) ? 'unsold' as const
    : purse < agreed ? 'purse' as const : mid < agreed ? 'demand' as const : undefined;
  return { hectares: cells.length, floorM2, agreed, opening, low: cap(bids.price(0.1)), high: cap(bids.price(0.9)),
    fail: purse < opening ? 1 : bids.none(opening), buyer: !held, purse,
    demand, wantedM2: Math.floor(wanted), freeM2: Math.floor(free + own), busy, ...(held ? { held } : {}) };
}

/** Offer a lot (§3.4): it becomes a block of its own at once and settles next month. */
export function applySellLand(s: GameState, a: SellLand, w: LandSaleContent, avenueAt?: AvenueAt): void {
  const z = s.zones.find((q) => q.id === a.zone), P = params(w);
  if (!z) throw new Error(`no zone ${a.zone}`);
  if (!P || !w.params.growth) throw new Error('selling land needs its params');
  if (a.mode !== 'agreed' && a.mode !== 'auction') throw new Error(`unknown sale ${String(a.mode)}`);
  if (z.sale) throw new SimValidationError('zone_sold', `zone ${z.id} is sold or on offer`, { zone: z.id });
  if (z.owner) throw new SimValidationError('held_by_neighbour', `zone ${z.id} is run by ${z.owner}`, { zone: z.id, neighbour: z.owner });
  if (z.protected) throw new SimValidationError('zone_protected', `zone ${z.id} is a protected site`, { zone: z.id });
  if (restingLot(s, z, P)) throw new SimValidationError('lot_unsold', `nobody bought zone ${z.id} at its last auction`, { zone: z.id });
  const all = cellsOfRuns(z.runs, s.grid), cells = a.runs ? [...new Set(cellsOfRuns(a.runs, s.grid))].sort((x, y) => x - y) : all;
  if (!cells.length || cells.length > P.max_hectares) throw new SimValidationError('lot_too_big', `a lot is 1 to ${P.max_hectares} hectares`, { zone: z.id, max: P.max_hectares });
  const free = new Set(saleCells(s, z, w)), bad = cells.find((c) => !free.has(c));
  if (bad !== undefined) throw new SimValidationError('lot_not_empty', `cell ${bad} is not empty, prepared land on a road in zone ${z.id}`, { cell: bad, zone: z.id });
  if (!onePiece(cells, s.grid.width)) throw new SimValidationError('lot_in_pieces', 'a lot is one piece of land', { zone: z.id });
  const access = lotAccess(s, z, w)(cells);
  if (access) throw new SimValidationError(access, `a lot in zone ${z.id} needs a road, and so does the rest of the block`, { zone: z.id });
  const q = landQuote(s, z.id, cells, w)!;
  const start = a.mode === 'agreed' ? q.agreed : q.opening;
  if (q.purse < start) throw new SimValidationError('buyers_spent', 'buyers have no money left for this lot this year', { zone: z.id, need: start, have: q.purse });
  if (a.mode === 'agreed' && !q.buyer) throw new SimValidationError('no_buyer', `nobody would pay the set price for zone ${z.id}`, { zone: z.id });
  const lot = cells.length === all.length ? z : splitLot(s, z, cells, avenueAt);
  lot.sale = 'offered';
  const id = Math.max(0, ...(s.landSales ?? []).map((x) => x.id)) + 1;
  // an auction holds back what bidding opens at, so two offers in one quarter can't spend the same money
  s.landSales = [...(s.landSales ?? []), { id, zone: lot.id, mode: a.mode, status: 'offered', date: s.date, hectares: cells.length, start, yuan: start }];
}

/** The month's settlements, in the order they were offered. A lot nobody bids for stays the city's. */
export function settleLandSales(ctx: TickContext, w: LandSaleContent): void {
  const s = ctx.state, P = params(w);
  if (!P || !s.landSales?.some((x) => x.status === 'offered')) return;
  for (const offer of s.landSales.filter((x) => x.status === 'offered')) {
    const lot = s.zones.find((q) => q.id === offer.zone)!, cells = cellsOfRuns(lot.runs, s.grid);
    const close = (x: Partial<LandSale>) => { s.landSales = s.landSales!.map((y) => (y.id === offer.id ? { ...y, date: s.date, ...x } : y)); };
    let price: number | undefined = offer.start, buyer = 0, bidders = 1;
    if (offer.mode === 'auction') {
      const q = landQuote(s, lot.id, cells, w)!, purse = q.purse + offer.start;
      // each bidder's own idea of the value, around what the lot is worth; the winner pays a step above the runner-up
      const mid = (q.agreed / P.agreed_yuan_per_m2) * P.auction_yuan_per_m2 * q.demand;
      const bids = P.bidders.map((_, i) => ({ i, comes: ctx.rng.float() < q.demand, value: P.spread.low + (P.spread.high - P.spread.low) * ctx.rng.float() }))
        .map((b) => ({ ...b, most: Math.min(purse, Math.round(mid * b.value)) })).filter((b) => b.comes && b.most >= offer.start).sort((a, b) => b.most - a.most || a.i - b.i);
      bidders = bids.length;
      buyer = bids[0]?.i ?? 0;
      price = bids.length ? Math.min(bids[0]!.most, bids.length > 1 ? bids[1]!.most + Math.round(offer.start * P.step) : offer.start) : undefined;
    }
    if (price === undefined) {
      delete lot.sale;
      lot.unsold = s.date;
      close({ status: 'unsold', bidders: 0, yuan: 0 });
    } else {
      lot.sale = 'sold';
      if (lot.use === 'residential') lot.housing = 'family';
      const yuan = post(s, 'land_sale', 'land', price, `land_sale.${offer.id}`);
      close({ status: 'sold', yuan, bidders, buyer: offer.mode === 'agreed' ? P.agreed_buyer : P.bidders[buyer]! });
    }
    ctx.events.push({ step: 'construction', kind: 'land_sale', detail: { sale: offer.id, zone: lot.id, sold: price !== undefined } });
  }
}

/** The runs of a lot, for the action. */
export const lotRuns = (s: GameState, cells: readonly number[]): CellRuns => runsOfCells([...cells].sort((a, b) => a - b), s.grid.width);
