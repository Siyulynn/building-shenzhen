import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadStore, loadTargets, targetValue, type Target } from '../src/index.js';

const ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const targets = loadTargets(ROOT);
const { claims } = loadStore(ROOT);
const valueOf = (t: Target, year: number) => targetValue(claims, t, year).value;

describe('calibration targets, 1979 to 1992', () => {
  it('have unique ids and names in both languages', () => {
    expect(new Set(targets.map((t) => t.id)).size).toBe(targets.length);
    for (const t of targets) expect(Object.keys(t.name), t.id).toEqual(['en', 'zh']);
  });

  it.each(targets.map((t) => [t.id, t] as const))('%s has a claim for every year it covers', (_id, t) => {
    expect(['level', 'growth', 'chain']).toContain(t.compare);
    for (let year = t.years[0]; year <= t.years[1]; year++) expect(valueOf(t, year), String(year)).toBeGreaterThan(0);
  });

  it('gives the shares and rates worked out by hand from the books', () => {
    const at = (id: string, year: number) => valueOf(targets.find((t) => t.id === id)!, year);
    expect(at('target.services.beds', 1979)).toBeCloseTo(3.61, 2);      // 258 beds, 71,400 people
    expect(at('target.economy.industry_share', 1983)).toBeCloseTo(0.5034, 4); // the book prints 50.34
    expect(at('target.households.food_share', 1985)).toBeCloseTo(0.475, 3);
    expect(at('target.pay.month', 1983)).toBeCloseTo(134.2, 1);
    expect(at('target.economy.industry_share', 1991)).toBeCloseTo(0.624, 3); // the book prints 62.4
    expect(at('target.budget.spending_over_revenue', 1987)).toBeCloseTo(0.796, 3); // 69,688 over 87,521
  });

  it('never mixes output from before and after the service-industry census', () => {
    for (const t of targets) {
      const kinds = new Set([t.series, t.plus ?? [], t.per ?? []].flat().filter((s) => s.startsWith('phase2.gdp')).map((s) => s.startsWith('phase2.gdp_revised')));
      expect(kinds.size, t.id).toBeLessThanOrEqual(1);
    }
  });

  it('never uses the later population series beside the 1980s books', () => {
    expect(JSON.stringify(targets)).not.toContain('later_series');
  });
});
