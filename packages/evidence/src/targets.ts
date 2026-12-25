// The calibration targets (data/calibration/targets_1979_1992.yaml) read from their claims, one value a year.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import type { Store } from './store.js';

export interface Target {
  id: string; name: { en: string; zh: string }; series: string | string[]; plus?: string; per?: string | string[]; scale?: number;
  years: [number, number]; compare: 'level' | 'growth' | 'chain'; game: string | null; caution?: string;
}
/** A target in one year; `checked` when a person has verified every claim behind it. */
export interface TargetValue { value: number; checked: boolean }

export const TARGETS_FILE = 'data/calibration/targets_1979_1992.yaml';
export const loadTargets = (root: string): Target[] => parse(readFileSync(join(root, TARGETS_FILE), 'utf8')) as Target[];

/** One target's value in one year. Throws when no usable claim covers the year. */
export function targetValue(claims: Store['claims'], t: Target, year: number): TargetValue {
  let checked = true;
  const read = (series: string | string[]): number => {
    for (const prefix of [series].flat()) {
      const claim = claims.get(`${prefix}.${year}`)?.value;
      if (!claim || claim.status === 'rejected' || claim.status === 'superseded') continue;
      checked &&= claim.status === 'verified';
      return Number(claim.value);
    }
    throw new Error(`${t.id}: no claim ${[series].flat().join(' or ')} for ${year}`);
  };
  const value = ((read(t.series) + (t.plus ? read(t.plus) : 0)) / (t.per ? read(t.per) : 1)) * (t.scale ?? 1);
  return { value, checked };
}
