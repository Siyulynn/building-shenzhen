/**
 * What a run gives for each calibration target in one year (docs/design/systems/drift-report.md). The drift report and
 * the game's own screens share these. Nothing here knows the record's figures, and nothing in the sim reads it.
 */
import { isMigrant } from './enums.js';
import { priceOf } from './living.js';
import type { SliceParams, SpendingKind } from './params.js';
import type { GameState } from './state.js';

/**
 * One whole year of a run: its number from the opening (0 is the first), any state from its last month's end or later,
 * and the states at its four quarter ends.
 */
export interface MeasuredYear { index: number; state: GameState; quarters: readonly GameState[] }
export type MeasureUnit = 'yuan' | 'share' | 'index' | 'number';
/** `from`: `history` measures read any later state, so one running game or save is enough; `quarters` ones need the year's own states. */
export interface TargetMeasure { unit: MeasureUnit; from: 'history' | 'quarters'; of: (y: MeasuredYear, p: SliceParams) => number }
/** level: the value itself. growth: against the first year. chain: yearly rises, previous year = 100, multiplied up. */
export type CompareAs = 'level' | 'growth' | 'chain';

const sum = (xs: readonly number[]) => xs.reduce((n, x) => n + x, 0);
const mean = (xs: readonly number[]) => sum(xs) / xs.length;
/** A monthly history series summed over the year. */
const total = (y: MeasuredYear, series: readonly number[]) => sum(series.slice(y.index * 12, (y.index + 1) * 12));
const atEnd = (y: MeasuredYear, series: readonly number[]) => series[y.index * 12 + 11]!;

/** The rise in a price over the year, previous year = 100. */
const price = (kind: SpendingKind): TargetMeasure => ({ unit: 'index', from: 'history', of: (y, p) => {
  const start = y.state.scenario.start + y.index * 12, at = (date: number) => priceOf({ ...y.state, date }, p.living!, kind);
  return 100 * at(start + 12) / at(start);
} });
const townIncome = (s: GameState): number => {
  const groups = s.pops.filter((g) => (g.kind === 'urban_resident' || g.kind === 'skilled') && g.living);
  return sum(groups.map((g) => g.living!.month.income)) / 100 / sum(groups.map((g) => g.living!.size));   // kept in fen
};

/** A series as compared: a level is itself; growth and chained indexes become "first year = 100". */
export function asCompared(values: readonly number[], how: CompareAs): number[] {
  if (how === 'level') return [...values];
  if (how === 'growth') return values.map((v) => 100 * v / values[0]!);
  let at = 100;
  return values.map((v, i) => (i === 0 ? at : (at *= v / 100)));
}

/** How to read each target in the game. Keyed by the ids in data/calibration/targets_1979_1992.yaml. */
export const TARGET_MEASURES: Readonly<Record<string, TargetMeasure>> = {
  'target.prices.food': price('food'),
  'target.prices.clothing': price('goods'),
  'target.prices.daily_goods': price('goods'),
  'target.prices.services': price('services'),
  'target.pay.month': { unit: 'yuan', from: 'quarters', of: (y) => mean(y.quarters.map((s) => s.labour.wage.factory)) },
  'target.households.income': { unit: 'yuan', from: 'quarters', of: (y) => mean(y.quarters.map(townIncome)) },
  'target.people.temporary_share': { unit: 'share', from: 'history', of: (y) => atEnd(y, y.state.history.migrants) / atEnd(y, y.state.history.present) },
  'target.people.total': { unit: 'index', from: 'history', of: (y) => atEnd(y, y.state.history.present) },
  'target.services.pupils': { unit: 'number', from: 'quarters', of: (y) => {
    const settled = y.quarters[3]!.pops.filter((g) => !isMigrant(g.kind) && g.kind !== 'hk_manager');
    return 100 * sum(settled.map((g) => g.pupils ?? 0)) / sum(settled.map((g) => g.size));
  } },
  'target.economy.services_share': { unit: 'share', from: 'history', of: (y) => total(y, y.state.history.gdpSector.tertiary) / total(y, y.state.history.gdp) },
  'target.economy.industry_share': { unit: 'share', from: 'history', of: (y) => total(y, y.state.history.gdpSector.secondary) / total(y, y.state.history.gdp) },
  'target.budget.spending_over_revenue': { unit: 'share', from: 'history', of: (y) => {
    const h = y.state.history;
    return (total(y, h.obligationsPaid) + total(y, h.projectSpend)) / total(y, h.revenue);
  } },
  'target.power.per_person': { unit: 'number', from: 'history', of: (y) => total(y, y.state.history.electricity) / atEnd(y, y.state.history.present) },
  'target.buildings.floor': { unit: 'index', from: 'quarters', of: (y) =>
    sum(y.quarters[3]!.blocks.flatMap((b) => b.cohorts.filter((c) => c.stage === 'completed').map((c) => c.m2))) },
};
