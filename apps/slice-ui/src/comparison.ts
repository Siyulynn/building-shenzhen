/**
 * The run beside the record (docs/design/systems/run-comparison.md): a short list of figures for the last whole year,
 * next to the national average and the real Shenzhen. A reading only; nothing in the sim knows of it.
 */
import { asCompared, levelAtIncome, readingOf, runValue, TARGET_MEASURES, type CompareAs, type GameState, type LocalizedString, type MeasureUnit, type Slice } from '@sz/sim-core';
import { pick, type Lang } from './lang.js';
import { readBundled } from './load.js';
import * as S from './strings.js';

interface RecordValue { value: number; checked: boolean }
interface ListedRow {
  id: string; target?: string; derived?: string; compare: CompareAs; more: boolean; digits: number;
  name: LocalizedString; note: LocalizedString; shenzhen: Record<string, RecordValue>; nation?: Record<string, RecordValue>;
}
const LIST = JSON.parse(readBundled('data/reference/run_comparison.json')) as ListedRow[];

export type Side = 'you' | 'nation' | 'shenzhen';
export const SIDES: readonly Side[] = ['you', 'nation', 'shenzhen'];
export interface ComparisonYear { year: number; you?: number; nation?: number; shenzhen?: number }
export interface ComparisonRow {
  id: string; name: LocalizedString; note: LocalizedString; more: boolean; unit: MeasureUnit | 'times'; digits: number;
  years: ComparisonYear[]; now: ComparisonYear;
  unchecked: boolean;                                      // a figure shown for this year that no person has checked yet
}
export interface Comparison { year: number; rows: ComparisonRow[]; above: Record<'nation' | 'shenzhen', { met: number; of: number }> }

/** Undefined until the run has a whole calendar year behind it. Years past the last one are never read, so nothing is given away. */
export function comparisonView(s: GameState, slice: Slice): Comparison | undefined {
  const p = slice.params, count = Math.floor(s.history.months.length / 12), first = Math.floor(s.scenario.start / 12);
  if (count < 1 || s.scenario.start % 12 !== 0) return undefined;
  const years = Array.from({ length: count }, (_, i) => first + i);
  const incomes = LIST.find((r) => r.id === 'income')!;
  const rows = LIST.map((r): ComparisonRow => {
    const living = r.derived === 'living_level', from = living ? incomes : r;
    const record = (of: Record<string, RecordValue> | undefined, i: number) => {
      const v = of?.[years[i]!]?.value;
      return v === undefined || !living ? v : p.living && levelAtIncome({ ...s, date: s.scenario.start + i * 12 + 6 }, p.living, v);
    };
    const raw: Record<Side, (number | undefined)[]> = {
      you: years.map((_, i) => (living ? readingOf(s, i, 'level', 'mean') : runValue(r.target!, s, i, p))),
      nation: years.map((_, i) => record(from.nation, i)), shenzhen: years.map((_, i) => record(from.shenzhen, i)),
    };
    const side = (k: Side) => {                             // growth is told as a multiple of the first year
      const xs = raw[k];
      return r.compare === 'growth' && xs.every((x) => x !== undefined) ? asCompared(xs as number[], 'growth').map((x) => x / 100) : xs;
    };
    const [you, nation, shenzhen] = SIDES.map(side) as [typeof raw.you, typeof raw.you, typeof raw.you];
    const table = years.map((year, i) => ({ year, you: you[i], nation: nation[i], shenzhen: shenzhen[i] }));
    const now = table[count - 1]!;
    return {
      id: r.id, name: r.name, note: r.note, more: r.more, digits: r.digits, years: table, now,
      unit: r.compare === 'growth' ? 'times' : r.target ? TARGET_MEASURES[r.target]!.unit : 'number',
      unchecked: [from.nation?.[now.year], from.shenzhen[now.year]].some((v) => v && !v.checked),
    };
  });
  const above = (k: 'nation' | 'shenzhen') => {
    const both = rows.filter((r) => r.more && r.now.you !== undefined && r.now[k] !== undefined);
    return { met: both.filter((r) => against(r, k)! >= 0).length, of: both.length };
  };
  return { year: years[count - 1]!, rows, above: { nation: above('nation'), shenzhen: above('shenzhen') } };
}

/** Above (1), level (0) or below (-1), judged on the figures as they are shown, so two equal figures never read as a gap. */
export function against(r: Pick<ComparisonRow, 'unit' | 'digits' | 'now'>, k: 'nation' | 'shenzhen'): -1 | 0 | 1 | undefined {
  const { you } = r.now, them = r.now[k];
  if (you === undefined || them === undefined) return undefined;
  if (show(r, you) === show(r, them)) return 0;
  return you > them ? 1 : -1;
}

/** The chip's two values: how many of the comparable rows stand above each. */
export function comparisonChip(s: GameState, slice: Slice): readonly [string, string] {
  const c = comparisonView(s, slice), of = (x: { met: number; of: number } | undefined) => (x?.of ? `${x.met} / ${x.of}` : '–');
  return [of(c?.above.nation), of(c?.above.shenzhen)];
}

const show = (r: Pick<ComparisonRow, 'unit' | 'digits'>, v: number | undefined): string => v === undefined ? '–'
  : r.unit === 'share' ? `${(100 * v).toFixed(0)}%` : `${r.unit === 'yuan' ? '¥' : r.unit === 'times' ? '×' : ''}${
    v.toLocaleString('en-US', { minimumFractionDigits: r.digits, maximumFractionDigits: r.digits })}`;
const NAME: Readonly<Record<Side, LocalizedString>> = { you: S.T.cmpYou!, nation: S.T.cmpNation!, shenzhen: S.T.cmpShenzhen! };

/** Three lines on one scale from zero; each point names its value on hover, and the table under it has them all. */
function chart(r: ComparisonRow, lang: Lang): string {
  const W = 360, H = 112, left = 6, right = 54, top = 14, bottom = 16, n = r.years.length;
  const all = r.years.flatMap((y) => SIDES.flatMap((k) => y[k] ?? [])), hi = Math.max(...all);
  if (n < 2 || !(hi > 0)) return '';
  const x = (i: number) => left + (i / (n - 1)) * (W - left - right), y = (v: number) => H - bottom - (v / hi) * (H - top - bottom);
  const line = (k: Side) => {
    const at = r.years.flatMap((q, i) => (q[k] === undefined ? [] : [{ i, year: q.year, v: q[k]! }]));
    if (!at.length) return '';
    return `<g class="cmp-${k}"><path d="${at.map((a, j) => `${j ? 'L' : 'M'}${x(a.i).toFixed(1)} ${y(a.v).toFixed(1)}`).join('')}"/>${at.map((a) =>
      `<g class="pt"><circle class="hit" cx="${x(a.i).toFixed(1)}" cy="${y(a.v).toFixed(1)}" r="9"/><circle cx="${x(a.i).toFixed(1)}" cy="${y(a.v).toFixed(1)}" r="${a.i === n - 1 ? 4 : 2}"/><title>${
        a.year} · ${pick(NAME[k], lang)} · ${show(r, a.v)}</title></g>`).join('')}</g>`;
  };
  return `<svg class="cmp-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${pick(r.name, lang)}">
    <path class="axis" d="M${left} ${H - bottom}H${W - right}M${left} ${top}H${W - right}"/><text x="${W - right + 8}" y="${top + 4}">${show(r, hi)}</text><text x="${W - right + 8}" y="${H - bottom + 4}">0</text>
    <text x="${left}" y="${H - 3}">${r.years[0]!.year}</text><text x="${W - right}" y="${H - 3}" text-anchor="end">${r.years[n - 1]!.year}</text>
    ${line('nation')}${line('shenzhen')}${line('you')}</svg>`;
}

export function renderComparison(s: GameState, slice: Slice, lang: Lang): string {
  const t = (l: LocalizedString | undefined) => pick(l!, lang), c = comparisonView(s, slice);
  if (!c) return `<div class="muted">${t(S.T.cmpNotYet)}</div>`;
  const word = (r: ComparisonRow) => !r.more || r.now.you === undefined ? '' : (['nation', 'shenzhen'] as const).flatMap((k) => {
    const d = against(r, k), nation = k === 'nation';
    if (d === undefined) return [];
    if (d === 0) return [`<span class="muted">= ${t(nation ? S.T.cmpLevelNation : S.T.cmpLevelShenzhen)}</span>`];
    return [`<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${
      t(nation ? (d > 0 ? S.T.cmpAboveNation : S.T.cmpBelowNation) : (d > 0 ? S.T.cmpAboveShenzhen : S.T.cmpBelowShenzhen))}</span>`];
  }).join(' ');
  const shown = (more: boolean) => (more ? SIDES : SIDES.filter((k) => k !== 'nation'));   // no national figure for what the city is like
  const row = (r: ComparisonRow) => `<details class="cmp${r.more ? '' : ' pair'}" data-key="cmp-${r.id}"><summary><span class="what">${t(r.name)}${r.unchecked ? '*' : ''}<small>${word(r)}</small></span>${
    shown(r.more).map((k) => `<b class="cmp-${k}">${show(r, r.now[k])}</b>`).join('')}</summary>
    <div class="cmp-body">${chart(r, lang)}<div class="muted">${t(r.note)}</div>
    <table class="multi"><tr><td></td>${shown(r.more).map((k) => `<td class="n">${t(NAME[k])}</td>`).join('')}</tr>${r.years.map((y) =>
      `<tr><td>${y.year}</td>${shown(r.more).map((k) => `<td class="n">${show(r, y[k])}</td>`).join('')}</tr>`).join('')}</table></div></details>`;
  const head = (more: boolean) => `<div class="cmp-head${more ? '' : ' pair'}"><span>${c.year}</span>${shown(more).map((k) => `<span class="cmp-${k}"><i></i>${t(NAME[k])}</span>`).join('')}</div>`;
  return `<div class="hint">${t(S.T.cmpHint)}</div>
    <h2>${t(S.T.cmpLiving)}</h2>${head(true)}${c.rows.filter((r) => r.more).map(row).join('')}
    <h2>${t(S.T.cmpCity)}</h2>${head(false)}${c.rows.filter((r) => !r.more).map(row).join('')}
    ${c.rows.every((r) => r.now.you !== undefined) ? '' : `<div class="muted">${t(S.T.cmpMissing)}</div>`}
    ${c.rows.some((r) => r.unchecked) ? `<div class="muted">${t(S.T.cmpUnchecked)}</div>` : ''}`;
}
