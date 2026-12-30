/** The drift report (docs/design/systems/drift-report.md): it reads whole years, compares like with like, and blocks nothing. */
import { describe, expect, it } from 'vitest';
import { loadStore, loadTargets } from '@sz/evidence';
import { TARGET_MEASURES, runValue } from '@sz/sim-core';
import { compare, driftHtml, driftText, wordFor } from '../src/compare.js';
import { ROOT, loadSlice, play } from '../src/slice.js';

const slice = loadSlice(), targets = loadTargets(ROOT), store = loadStore(ROOT);
const rec = play(slice, { policy: 'historical_prologue', seed: 1, quarters: 14 });     // three whole years and two quarters
const found = compare(rec, slice, store.claims, targets);
const row = (id: string) => found.rows.find((r) => r.target.id === id)!;

describe('the drift report', () => {
  it('measures only targets that exist', () => {
    for (const id of Object.keys(TARGET_MEASURES)) expect(targets.map((t) => t.id)).toContain(id);
  });
  it('reads whole years only, and gives a number for each', () => {
    expect(row('target.pay.month').points.map((p) => p.year)).toEqual([1979, 1980, 1981]);
    for (const r of found.rows) for (const p of r.points) expect(Number.isFinite(p.gap), `${r.target.id} ${p.year}`).toBe(true);
  });
  it('compares levels, growth and chained prices as each target asks', () => {
    const h = rec.final.history;
    expect(row('target.pay.month').points[0]!.record).toBeCloseTo(833 / 12, 0);
    const people = row('target.people.total');
    expect(people.points.map((p) => p.year)).toEqual([1980, 1981]);
    expect(people.points[1]!.game).toBeCloseTo(100 * h.present[35]! / h.present[11]!, 6);
    expect(people.points[1]!.record).toBeCloseTo(100 * 131_300 / 71_400, 6);
    const food = row('target.prices.food').points[0]!;
    expect(food).toMatchObject({ year: 1981 });
    expect(food.record).toBeCloseTo(117.9, 6);
    expect(food.game).toBeCloseTo(117.9, 6);                  // content/slice/prices.yaml takes the record's year from 1980
  });
  it('reads the history measures from the last state alone, as a running game has it', () => {
    for (const [id, m] of Object.entries(TARGET_MEASURES)) if (m.from === 'history' || m.reading) {
      const year = { index: 1, quarters: rec.quarterEnds.slice(4, 8) };
      expect(runValue(id, rec.final, 1, slice.params), id).toBeCloseTo(m.of({ ...year, state: rec.quarterEnds[7]! }, slice.params), 9);
    }
  });
  it('leaves works paid with bank loans out of spending', () => {
    const s = rec.final, h = s.history, start = s.scenario.start;
    const year = (xs: readonly number[]) => xs.slice(0, 12).reduce((n, x) => n + x, 0);
    const loanPaid = -s.fiscal.ledger.filter((e) => e.type === 'project' && e.account === 'debt' && e.date < start + 12).reduce((n, e) => n + e.amount, 0);
    expect(loanPaid).toBeGreaterThan(0);
    expect(runValue('target.budget.spending_over_revenue', s, 0, slice.params))
      .toBeCloseTo((year(h.obligationsPaid) + year(h.projectSpend) - loanPaid) / year(h.revenue), 9);
  });
  it('keeps figures a person has checked apart from the rest', () => {
    expect(row('target.prices.food').checked).toBe(true);
    expect(row('target.pay.month').checked).toBe(true);
    expect(row('target.economy.services_share').checked).toBe(false);
  });
  it('names every measured target in both outputs, widest gap first', () => {
    const text = driftText(found), html = driftHtml(found, 'A test run.');
    for (const r of found.rows) expect(html).toContain(r.target.name.zh);
    expect(text).toContain('Against figures a person has checked:');
    expect(text).toContain('Average pay a month in the SEZ');
    const gaps = found.rows.map((r) => Math.abs(r.points.at(-1)!.gap));
    expect(gaps).toEqual([...gaps].sort((a, b) => b - a));
    expect([0.05, -0.2, 0.9].map(wordFor)).toEqual(['close', 'off', 'far off']);
  });
});
