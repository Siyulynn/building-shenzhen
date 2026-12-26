/**
 * Power, one city pool (phase1-slice.md §5.5, R8c). Supply is the inherited local plant (each area's
 * `utilities.powerCap`, raised by M4's power lines), the purchased power that has arrived, and finished power stations.
 * Delivery to an area is its local plant plus what substations deliver to its zones along the roads (`placedSupply`).
 * When the areas' deliverable need is more than the pool, the pool is shared pro rata to it. Pure: derived each time
 * from state, never stored.
 */
import type { SliceParams } from './params.js';
import type { GameState, PlayerAction } from './state.js';
import { addObligation, cityPrices, obligationDue } from './fiscal.js';
import { isPowerStation } from './works.js';
import type { YM } from './ym.js';
import { SimValidationError } from './validation.js';

/** The city's purchased power: each purchase joins the pool from `from` (R8c). Absent before R8c's saves. */
export interface PowerState { purchases: { kw: number; from: YM }[] }

/** Purchased kW that has arrived, and the kW still on order. */
export function importedKw(s: GameState): { arrived: number; pending: number } {
  let arrived = 0, pending = 0;
  for (const x of s.power.purchases) { if (x.from <= s.date) arrived += x.kw; else pending += x.kw; }
  return { arrived, pending };
}

/**
 * R9.2 (§5.5): the month's electricity consumption in kWh. A reporting series, not a constraint: firm load is
 * `staffed / jobs` of each open firm's connected kW, at a load factor, plus households and the base economy's jobs.
 * A job that turns out more (`labour.jobValue`) does it with more machines, so jobs use power in step with it; in the
 * record a yuan of output takes about as much power every year (drift-report).
 * Pure: derived each time from state and params, never stored except as the month's history entry.
 */
export function electricityMonthly(s: GameState, p: SliceParams): number {
  const C = p.power.consumption;
  let firmKw = 0, firmStaffed = 0;
  for (const f of s.firms) {
    if (f.opens === undefined || f.opens > s.date || f.jobs <= 0) continue;
    const share = Math.min(1, Math.max(0, (f.staffed ?? 0) / f.jobs));
    firmKw += f.powerKw * share;
    firmStaffed += f.staffed ?? 0;
  }
  const present = s.pops.reduce((a, g) => a + g.present, 0);
  const filled = s.labour.jobs.reduce((a, r) => a + r.filled, 0);
  const baseJobs = Math.max(0, filled - firmStaffed);
  return (C.hours_month * C.firm_load_factor * firmKw + baseJobs * C.kwh_job_month) * (s.labour.jobValue ?? 1) + present * C.kwh_person_month;
}

export interface PowerPool { local: number; imported: number; stations: number; total: number }
/** The city pool now (§5.5): local plant + arrived purchases + finished stations, in kW. */
export function powerPool(s: GameState): PowerPool {
  const local = s.areas.reduce((n, a) => n + a.utilities.powerCap, 0);
  const imported = importedKw(s).arrived;
  const stations = s.structures.reduce((n, x) => n + (isPowerStation(x.kind) ? x.capacity : 0), 0);
  return { local, imported, stations, total: local + imported + stations };
}

/**
 * Each area's power share, 0..1 (§5.5): `need` is the area's firm kW, `delivered` what substations deliver to it.
 * An area can take at most its local plant plus its delivery; the pool is shared pro rata to what the areas can take.
 * An area with no need reads 1.
 */
export function poolShares(s: GameState, need: ReadonlyMap<number, number>,
  delivered?: ReadonlyMap<number, { power: number }>, pool = powerPool(s).total): Map<number, number> {
  const take = areaTakes(s, need, delivered);
  const f = poolFactor(take, pool);
  const out = new Map<number, number>();
  for (const [area, n] of need) out.set(area, n > 0 ? Math.min(1, ((take.get(area) ?? 0) * f) / n) : 1);
  return out;
}

/** What each area with need can take (§5.5): its need, at most its local plant plus its delivery. */
export function areaTakes(s: GameState, need: ReadonlyMap<number, number>,
  delivered?: ReadonlyMap<number, { power: number }>): Map<number, number> {
  const take = new Map<number, number>();
  for (const [area, n] of need) {
    if (!(n > 0)) continue;
    const a = s.areas.find((x) => x.id === area);
    take.set(area, Math.min(n, Math.max(0, (a?.utilities.powerCap ?? 0) + (delivered?.get(area)?.power ?? 0))));
  }
  return take;
}
/** The pool's pro-rata factor, 0..1 (§5.5): 1 while the areas' takes fit in the pool. */
export function poolFactor(take: ReadonlyMap<number, number>, pool: number): number {
  let sum = 0;
  for (const v of take.values()) sum += v;
  return sum > pool ? Math.max(0, pool) / sum : 1;
}

/** The current power-import line limit in kW: base `max_kw` raised by any unlocked grid-expansion tiers. */
export function powerImportMaxKw(s: GameState, p: SliceParams): number {
  const I = p.fiscal.power_import;
  let max = I.max_kw;
  for (const t of I.tiers ?? []) if (s.events.unlocked.includes(t.requires) && t.max_kw > max) max = t.max_kw;
  return max;
}

/**
 * `buy_power { kw }` (§5.6): a city purchase, arriving after `lead_months`, owing `kw × yuan_per_kw_month` a month
 * from then as a permanent `service` obligation indexed to city prices. Refused past the active line limit
 * (`powerImportMaxKw`), counting purchases still on order. An old action's `area` is ignored: purchased power is the city's.
 */
export function buyPower(s: GameState, p: SliceParams, a: PlayerAction & { type: 'buy_power' }): void {
  const I = p.fiscal.power_import;
  if (!Number.isInteger(a.kw) || a.kw <= 0) throw new Error('buy_power needs a whole kw > 0');
  const maxKw = powerImportMaxKw(s, p);
  const { arrived, pending } = importedKw(s);
  if (arrived + pending + a.kw > maxKw) {
    throw new SimValidationError('power_import_cap',
      `the line carries at most ${maxKw} kW; ${arrived + pending} kW is bought or on order`,
      { max: maxKw, used: arrived + pending });
  }
  const from = s.date + I.lead_months;
  s.power = { purchases: [...s.power.purchases, { kw: a.kw, from }] };
  const px = cityPrices(s);
  const perMonth = Math.round(a.kw * I.yuan_per_kw_month * px);
  if (perMonth > 0) addObligation(s, { kind: 'service', perMonth, index: 'prices', baseWage: px, from, createdBy: 'power_import' });
}

export interface AutoPowerQuote {
  gapKw: number;
  roomKw: number;
  existingCostMonth: number;
  budgetCapMonth: number;
  buyKw: number;
  status: 'covered' | 'buying' | 'at_cap' | 'budget_capped';
}

/** Trailing average monthly revenue (up to 3 months), for budget-cap checks. */
function trailingMonthlyRevenue(s: GameState): number {
  const rev = s.history.revenue.slice(-3);
  return rev.length ? rev.reduce((a, b) => a + b, 0) / rev.length : 0;
}

/** Pure quote of what the auto-buy power standing policy would order this month. */
export function autoPowerQuote(s: GameState, p: SliceParams, monthlyRevenue?: number): AutoPowerQuote {
  const I = p.fiscal.power_import;
  const imp = importedKw(s);
  const pool = powerPool(s).total + imp.pending;
  const sited = s.firms.reduce((n, f) => n + f.powerKw, 0);
  const gapKw = Math.max(0, Math.ceil(sited - pool));
  const roomKw = Math.max(0, powerImportMaxKw(s, p) - (imp.arrived + imp.pending));
  const share = s.policy.autoPower?.maxBudgetShare ?? 0.15;
  const rev = monthlyRevenue ?? trailingMonthlyRevenue(s);
  const budgetCapMonth = Math.round(rev * share);
  let existingCostMonth = 0;
  for (const o of s.fiscal.obligations) {
    if (o.createdBy === 'power_import' && (o.until === undefined || o.until >= s.date)) {
      existingCostMonth += obligationDue(o, s);
    }
  }
  if (gapKw <= 0) return { gapKw: 0, roomKw, existingCostMonth, budgetCapMonth, buyKw: 0, status: 'covered' };
  if (roomKw <= 0) return { gapKw, roomKw: 0, existingCostMonth, budgetCapMonth, buyKw: 0, status: 'at_cap' };
  const rawWant = roomKw < 500 ? roomKw : Math.min(roomKw, Math.ceil(gapKw / 500) * 500);
  const unitCost = I.yuan_per_kw_month * cityPrices(s);
  const remainingBudget = Math.max(0, budgetCapMonth - existingCostMonth);
  let budgetKw = unitCost > 0 ? Math.floor(remainingBudget / unitCost) : rawWant;
  if (budgetKw >= 500) budgetKw = Math.floor(budgetKw / 500) * 500;
  else if (budgetKw >= 100) budgetKw = Math.floor(budgetKw / 100) * 100;
  else budgetKw = 0;
  const buyKw = Math.min(rawWant, budgetKw);
  return { gapKw, roomKw, existingCostMonth, budgetCapMonth, buyKw, status: buyKw > 0 ? 'buying' : 'budget_capped' };
}

/** Monthly standing policy hook: auto-purchase imported power to cover a deficit within ceiling and budget share. */
export function autoBuyPower(s: GameState, p: SliceParams, monthlyRevenue: number): number {
  if (!s.policy.autoPower?.enabled) return 0;
  const q = autoPowerQuote(s, p, monthlyRevenue);
  if (q.buyKw <= 0) return 0;
  buyPower(s, p, { type: 'buy_power', kw: q.buyKw });
  return q.buyKw;
}
