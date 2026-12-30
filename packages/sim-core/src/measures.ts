/**
 * What a run gives for each calibration target in one year (docs/design/systems/drift-report.md). The drift report and
 * the game's own screens share these. Nothing here knows the record's figures, and nothing in the sim reads it.
 */
import { isMigrant } from './enums.js';
import { fiscalFlows, saleWorks } from './fiscal.js';
import { priceOf } from './living.js';
import { isVillageFloor } from './systems/common.js';
import type { SliceParams, SpendingKind } from './params.js';
import type { GameState, QuarterReadings } from './state.js';

/**
 * One whole year of a run: its number from the opening (0 is the first), any state from its last month's end or later,
 * and the states at its four quarter ends.
 */
export interface MeasuredYear { index: number; state: GameState; quarters: readonly GameState[] }
export type MeasureUnit = 'yuan' | 'share' | 'index' | 'number';
/** `from`: `history` measures read any later state, so one running game or save is enough; `quarters` ones need the year's own states, or what the history kept of them (`runValue`). */
export interface TargetMeasure {
  unit: MeasureUnit; from: 'history' | 'quarters'; of: (y: MeasuredYear, p: SliceParams) => number;
  reading?: Reading; over?: 'mean' | 'end';       // a `quarters` one the history also keeps: which, and how the year is read
}
/** What the history keeps of each quarter end (state.ts QuarterReadings). */
export type Reading = Exclude<keyof QuarterReadings, 'from' | 'servedPupils'>;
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
/** Townspeople and skilled families, whom the household surveys cover; `per` is a group's own total. */
const townMean = (s: GameState, per: (v: NonNullable<GameState['pops'][number]['living']>) => number): number => {
  const groups = s.pops.filter((g) => (g.kind === 'urban_resident' || g.kind === 'skilled') && g.living);
  return groups.length ? sum(groups.map((g) => per(g.living!))) / sum(groups.map((g) => g.living!.size)) : 0;
};
/** The readings of one state. The statistics step records them at each quarter end; the targets below read the same ones. */
export const READINGS: Readonly<Record<Reading, (s: GameState) => number>> = {
  pay: (s) => s.labour.wage.factory,
  income: (s) => townMean(s, (v) => v.month.income) / 100,                                  // kept in fen
  level: (s) => townMean(s, (v) => v.level * v.size),
  pupils: (s) => {
    const settled = s.pops.filter((g) => !isMigrant(g.kind) && g.kind !== 'hk_manager'), size = sum(settled.map((g) => g.size));
    return size > 0 ? 100 * sum(settled.map((g) => g.pupils ?? 0)) / size : 0;
  },
};
const ofReadings = (xs: readonly number[], over: 'mean' | 'end') => (over === 'mean' ? mean(xs) : xs[xs.length - 1]!);
const quarterly = (unit: MeasureUnit, reading: Reading, over: 'mean' | 'end'): TargetMeasure =>
  ({ unit, from: 'quarters', reading, over, of: (y) => ofReadings(y.quarters.map(READINGS[reading]), over) });

/** A year of a reading from the history alone; undefined when the run didn't keep the whole year (an older save). */
export function readingOf(s: GameState, index: number, reading: Reading, over: 'mean' | 'end'): number | undefined {
  const r = s.history.readings;
  if (!r) return undefined;
  const at = (s.scenario.start + index * 12 + 2 - r.from) / 3, xs = r[reading].slice(Math.max(0, at), at + 4);
  return at >= 0 && xs.length === 4 ? ofReadings(xs, over) : undefined;
}

/** A target's value in one whole year of a running game or a save, which hold only their latest state. */
export function runValue(id: string, s: GameState, index: number, p: SliceParams): number | undefined {
  const m = TARGET_MEASURES[id];
  if (!m || index < 0 || s.history.months.length < (index + 1) * 12) return undefined;
  if (m.from === 'history') {
    const value = m.of({ index, state: s, quarters: [] }, p);
    return Number.isFinite(value) ? value : undefined;
  }
  return m.reading ? readingOf(s, index, m.reading, m.over!) : undefined;
}

/** A series as compared: a level is itself; growth and chained indexes become "first year = 100". */
export function asCompared(values: readonly number[], how: CompareAs): number[] {
  if (how === 'level') return [...values];
  if (how === 'growth') return values.map((v) => 100 * v / values[0]!);
  let at = 100;
  return values.map((v, i) => (i === 0 ? at : (at *= v / 100)));
}

const outputPerPerson: TargetMeasure = { unit: 'yuan', from: 'history', of: (y) => total(y, y.state.history.gdp) / atEnd(y, y.state.history.present) };
const outputShare = (sector: 'secondary' | 'tertiary'): TargetMeasure =>
  ({ unit: 'share', from: 'history', of: (y) => total(y, y.state.history.gdpSector[sector]) / total(y, y.state.history.gdp) });

/** Finished floor, without the villagers' own houses, rooms and shops. */
const townFloor: TargetMeasure = { unit: 'index', from: 'quarters', of: (y) =>
  sum(y.quarters[3]!.blocks.flatMap((b) => b.cohorts.filter((c) => c.stage === 'completed' && !isVillageFloor(c)).map((c) => c.m2))) };

/** How to read each target in the game. Keyed by the ids in data/calibration/targets_1979_1992.yaml. */
export const TARGET_MEASURES: Readonly<Record<string, TargetMeasure>> = {
  'target.prices.food': price('food'),
  'target.prices.clothing': price('goods'),
  'target.prices.daily_goods': price('goods'),
  'target.prices.services': price('services'),
  'target.pay.month': quarterly('yuan', 'pay', 'mean'),
  'target.households.income': quarterly('yuan', 'income', 'mean'),
  'target.people.temporary_share': { unit: 'share', from: 'history', of: (y) => atEnd(y, y.state.history.migrants) / atEnd(y, y.state.history.present) },
  'target.people.total': { unit: 'index', from: 'history', of: (y) => atEnd(y, y.state.history.present) },
  'target.services.pupils': { unit: 'number', from: 'history', of: ({ state, index }) => {
    const r = state.history.readings;
    if (!r?.servedPupils) return NaN;
    const quarter = (state.scenario.start + index * 12 + 11 - r.from) / 3;
    return r.servedPupils[quarter - r.pay.length + r.servedPupils.length] ?? NaN;
  } },
  'target.economy.output_per_person': outputPerPerson, 'target.economy.output_per_person_revised': outputPerPerson,
  'target.economy.services_share': outputShare('tertiary'), 'target.economy.services_share_revised': outputShare('tertiary'),
  'target.economy.industry_share': outputShare('secondary'), 'target.economy.industry_share_revised': outputShare('secondary'),
  'target.budget.spending_over_revenue': { unit: 'share', from: 'history', of: (y) => {
    const h = y.state.history, start = y.state.scenario.start + y.index * 12, end = start + 11;
    // the record's budget leaves out works paid with bank loans and land sales (drift-report.md); the repayments stay in
    const apart = fiscalFlows(y.state, start, end).projects.debt + saleWorks(y.state, start, end);
    return (total(y, h.obligationsPaid) + total(y, h.projectSpend) - apart) / total(y, h.revenue);
  } },
  'target.power.per_person': { unit: 'number', from: 'history', of: (y) => total(y, y.state.history.electricity) / atEnd(y, y.state.history.present) },
  'target.buildings.floor': townFloor, 'target.buildings.floor_from_1988': townFloor,
};
