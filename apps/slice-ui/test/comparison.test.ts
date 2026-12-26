/** The History drawer (docs/design/systems/run-comparison.md): whole years only, like beside like, and nothing about years not yet played. */
import { describe, expect, it } from 'vitest';
import { Rng, createInitialState, createTickSteps, playQuarters, policyNamed, readingOf, runValue, TARGET_MEASURES, type GameState } from '@sz/sim-core';
import { comparisonChip, comparisonView, renderComparison } from '../src/comparison.js';
import { loadSlice } from '../src/load.js';

const slice = loadSlice(), p = slice.params;
const rec = playQuarters(createInitialState(slice.init), new Rng(1), createTickSteps(p, slice.tick), policyNamed('historical_prologue', p, 1, slice.tick), 14);
const end = rec.final, c = comparisonView(end, slice)!, row = (id: string) => c.rows.find((r) => r.id === id)!;

describe('the run beside the record', () => {
  it('says nothing before the first whole year', () => {
    const s = rec.quarterEnds[2]!;
    expect(comparisonView(s, slice)).toBeUndefined();
    expect(comparisonChip(s, slice)).toEqual(['–', '–']);
    expect(renderComparison(s, slice, 'en')).toContain('After your first whole year');
  });
  it('shows the last whole year and gives no later year away', () => {
    expect(c.year).toBe(1981);
    for (const r of c.rows) expect(r.years.map((y) => y.year), r.id).toEqual([1979, 1980, 1981]);
    expect(renderComparison(end, slice, 'en')).not.toMatch(/>198[2-9]</);
  });
  it('gives every row the run\'s value and at least one to set it against', () => {
    for (const r of c.rows) {
      expect(Number.isFinite(r.now.you), r.id).toBe(true);
      expect(r.now.nation ?? r.now.shenzhen, r.id).toBeGreaterThan(0);
    }
  });
  it('reads figures the books give', () => {
    expect(row('output').now).toMatchObject({ nation: 489 });
    expect(row('output').now.shenzhen).toBeCloseTo(302_260_000 / 131_300, 0);
    expect(row('output').years[0]!.shenzhen).toBeUndefined();             // no 1979 figure: a gap, never a guess
    expect(row('pay').now.nation).toBeCloseTo(772 / 12, 2);
    expect(row('people').now.shenzhen).toBeCloseTo(131_300 / 71_400, 4);
    expect(row('people').years[0]).toMatchObject({ you: 1, shenzhen: 1 });
  });
  it('puts the nation\'s income on the same scale as the town families\' level', () => {
    const [i, l] = [row('income').now, row('level').now];
    expect(l.nation).toBeGreaterThan(1);
    expect(Math.sign(l.you! - l.nation!)).toBe(Math.sign(i.you! - i.nation!));
  });
  it('counts only rows where more is better', () => {
    expect(c.above.nation.of).toBe(4);
    expect(c.above.shenzhen.of).toBe(2);                                    // the income survey starts in 1985
    for (const id of ['newcomers', 'services', 'spending']) expect(row(id).more, id).toBe(false);
  });
});

describe('the quarter readings', () => {
  it('uses school access and leaves years before the first access sample blank', () => {
    const r = end.history.readings!, id = 'target.services.pupils';
    expect(runValue(id, end, 2, p)).toEqual(r.servedPupils![11]);
    expect(r.servedPupils![11]).toBeLessThan(r.pupils[11]!);
    const late = { ...end, history: { ...end.history, readings: { ...r, servedPupils: r.servedPupils!.slice(8) } } };
    expect(runValue(id, late, 1, p)).toBeUndefined();
    expect(runValue(id, late, 2, p)).toEqual(runValue(id, end, 2, p));
  });
  it('give a running game what the drift report reads from the year\'s own states', () => {
    for (const [id, m] of Object.entries(TARGET_MEASURES)) if (m.reading) for (const index of [0, 1, 2]) {
      expect(runValue(id, end, index, p), `${id} ${index}`).toBeCloseTo(m.of({ index, state: end, quarters: rec.quarterEnds.slice(index * 4, index * 4 + 4) }, p), 9);
    }
  });
  it('leave a gap, not a guess, where an older save kept none', () => {
    const bare: GameState = { ...end, history: { ...end.history, readings: undefined } };
    expect(readingOf(bare, 1, 'pay', 'mean')).toBeUndefined();
    const r = end.history.readings!, late = { from: r.from + 6, pay: r.pay.slice(2), income: r.income.slice(2), level: r.level.slice(2), pupils: r.pupils.slice(2) };
    const cut: GameState = { ...end, history: { ...end.history, readings: late } };
    expect(readingOf(cut, 0, 'pay', 'mean')).toBeUndefined();
    expect(readingOf(cut, 1, 'pay', 'mean')).toBe(readingOf(end, 1, 'pay', 'mean'));
    expect(renderComparison(bare, slice, 'zh')).toContain('短横');
  });
});
