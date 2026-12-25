/**
 * The CLI's tests (phase1-slice.md §5.9): the golden runs match their files, the same arguments give the same
 * run.json bytes, and the report names every band.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { crossRunChecks, formatYM, isBand, moneyForProjects, parseYM } from '@sz/sim-core';
import { exitFindings, reportHtml } from '../src/report.js';
import {
  GOLDEN_POLICIES, ROOT, analyse, goldenPath, goldenSummary, goldenText, loadBands, loadClaims, loadFirstChapter, runJson,
} from '../src/slice.js';

const slice = loadFirstChapter();

describe('M6a: the golden runs', () => {
  const summaries = GOLDEN_POLICIES.map((p) => goldenSummary(slice, p));
  it.each(GOLDEN_POLICIES.map((p, k) => [p, k] as const))('%s, seed 1 matches its file', (policy, k) => {
    const file = readFileSync(join(ROOT, goldenPath(policy)), 'utf8').replace(/\r\n/g, '\n');
    // on a mismatch: npm run golden:update, and say what moved and why in the commit (AGENTS.md)
    expect(goldenText(summaries[k]!)).toBe(file);
  });
  it('the policies end differently (criterion 1), and the cross-run readiness check is decided', () => {
    const x = crossRunChecks(summaries);
    expect(x.responds).toBe(true);
    expect(['pass', 'fail', 'not_checkable']).toContain(x.readinessMovesWave);
  });
});

describe('M6a: the CLI', () => {
  const claims = loadClaims(), bands = loadBands();
  const o = { policy: 'aggressive', seed: 1, quarters: slice.init.scenario.turns };
  const { rec, a: first } = analyse(slice, o, claims, bands);
  it('the same arguments give a byte-identical run.json', () => {
    expect(runJson(analyse(slice, o, claims, bands).a)).toBe(runJson(first));
  });
  it('checks criteria 1–5 and the report names every band', () => {
    const c = first.checks;
    expect(c.c1.reachedVisit).toBe(true);
    expect(c.c4.turns.length).toBe(6);
    expect(c.c2.years.length).toBe(4);
    const ids = [...bands.snapshot, ...bands.checkpoint].filter(isBand).map((b) => b.id);
    expect(c.c3.bands.map((b) => b.id)).toEqual(ids);
    const html = reportHtml(first, 123);
    for (const id of ids) expect(html).toContain(id);
    expect(html).toContain('[UNVERIFIED]');
  });
  it('samples every closed month through the visit and separates recurring pressure from project pressure', () => {
    expect(rec.projectMoney.map((m) => m.date)).toEqual(rec.final.history.months);
    expect(first.series.moneyForProjects).toHaveLength(60);
    rec.quarterEnds.forEach((s, i) => expect(first.series.moneyForProjects[i * 3 + 2]).toBe(moneyForProjects(s, slice.params)));
    const { c2, c4 } = first.checks;
    expect(c2.years[1]).toMatchObject({ minMonth: parseYM('1981-11'), minMoneyForProjects: -1_126_458 });
    expect(c2.years.filter((y) => y.tradeoff)).toHaveLength(3);
    expect(c2.years[3]).toMatchObject({ pass: true, close: false, tight: false, tradeoff: false });
    expect(c2.loan).toMatchObject({ status: 'pass', recurringSqueezed: true, worst: { difference: -845_114 } });
    expect(c4).toMatchObject({ everyTurn: true, firstContract: { timing: 'on_time', at: '1979-05', turn: 1 } });
    expect(c4.turns[1]!.cards.map((c) => c.card)).toEqual(['fiscal.project_loan', 'investor.hk_processing', 'event.escapes', 'leader.shortcut']);
  });
  it('reports the actual low and the repayment window even when all plausibility bands pass', () => {
    const { a } = analyse(slice, { ...o, policy: 'historical_prologue' }, claims, bands);
    const { c2 } = a.checks;
    expect(a.checks.c3.passed).toBe(22);
    expect(c2.years[0]).toMatchObject({ minMonth: parseYM('1980-10'), minMoneyForProjects: -787, tight: true, close: true });
    expect(c2.loan.years[1]).toMatchObject({ graceInterest: 144000, repayment: 0, lineService: 10048 });
    const eligible = c2.loan.years.flatMap((y) => y.months);
    expect(eligible).toHaveLength(32);
    expect(formatYM(eligible[0]!.date)).toBe('1981-05');
    expect(eligible.filter((m) => m.difference < 0)).toHaveLength(21);
    expect(c2.loan.worst).toMatchObject({ date: parseYM('1982-11'), difference: -1130579 });
    expect(c2).toMatchObject({ result: 'pass', everyYear: true, loan: { squeezed: true } });
    const html = reportHtml(a, 0);
    for (const text of ['-787', '1980-10', '-1,130,579', 'First contract: on_time']) expect(html).toContain(text);
    expect(exitFindings(a.checks)).toContain('C2 PASS');
  }, 20_000);
  it('does not promote a pending end-of-run card, an acknowledgement or missing years into evidence', () => {
    const { a } = analyse(slice, { ...o, policy: 'cautious', quarters: 2 }, claims, bands);
    const { c2, c4 } = a.checks;
    expect(c2).toMatchObject({ result: 'incomplete', everyYear: false, loan: { status: 'unexercised' } });
    expect(c4).toMatchObject({ result: 'incomplete', everyTurn: false, complete: false, opening: { uptake: ['create_zone'] },
      firstContract: { timing: 'on_time', raisedAt: '1979-04' } });
    expect(c4.turns[0]).toMatchObject({ cards: [], mapChoice: true, covered: true });
    expect(c4.turns[1]).toMatchObject({ complete: true, covered: true });
    expect(c4.turns[1]!.cards.map((c) => c.card)).toEqual(['investor.hk_processing', 'event.escapes', 'event.petition', 'leader.shortcut']);
    expect(c4.turns[2]).toMatchObject({ complete: false, covered: false });
    expect(reportHtml(a, 0)).toContain('2/6 covered (2 complete).');
    expect(reportHtml(a, 0)).not.toContain('Unmet turns');
  });
});
