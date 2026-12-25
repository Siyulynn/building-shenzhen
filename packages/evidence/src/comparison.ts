// The History panel's figures (docs/design/systems/run-comparison.md): the short list's names joined to their claims.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import type { Store } from './store.js';
import { loadTargets, targetValue, type Target } from './targets.js';

interface Listed {
  id: string; target?: string; derived?: string; nation?: { series: string; scale?: number }; more?: boolean; digits?: number;
  name: { en: string; zh: string }; note: { en: string; zh: string };
}
/** One year's figure; `checked` when a person has verified it. */
export interface RecordValue { value: number; checked: boolean }
export interface ComparisonRow {
  id: string; target?: string; derived?: string; compare: Target['compare']; more: boolean; digits: number;
  name: Listed['name']; note: Listed['note']; shenzhen: Record<string, RecordValue>; nation?: Record<string, RecordValue>;
}

export const COMPARISON_LIST = 'data/calibration/player_comparison.yaml';
export const COMPARISON_FILE = 'data/reference/run_comparison.json';
const FIRST = 1979, LAST = 1992;

export function buildComparison(root: string, claims: Store['claims']): ComparisonRow[] {
  const targets = new Map(loadTargets(root).map((t) => [t.id, t]));
  const tidy = (v: { value: number; checked: boolean }): RecordValue => ({ value: Number(v.value.toPrecision(6)), checked: v.checked });
  return (parse(readFileSync(join(root, COMPARISON_LIST), 'utf8')) as Listed[]).map((r) => {
    const target = r.target ? targets.get(r.target) : undefined;
    if (!target && !r.derived) throw new Error(`${r.id}: no target ${r.target}`);
    const years = (of: Target) => Object.fromEntries(Array.from({ length: of.years[1] - of.years[0] + 1 }, (_, i) =>
      [String(of.years[0] + i), tidy(targetValue(claims, of, of.years[0] + i))]));
    return {
      id: r.id, ...(r.target ? { target: r.target } : {}), ...(r.derived ? { derived: r.derived } : {}),
      compare: target?.compare ?? 'level', more: r.more ?? false, digits: r.digits ?? 0, name: r.name, note: r.note,
      shenzhen: target ? years(target) : {},
      ...(r.nation && target ? { nation: years({ ...target, id: `${r.id}, the nation`, plus: undefined, per: undefined, scale: 1, years: [FIRST, LAST], ...r.nation }) } : {}),
    };
  });
}
export const comparisonJson = (rows: ComparisonRow[]) => `${JSON.stringify(rows, null, 1)}\n`;
