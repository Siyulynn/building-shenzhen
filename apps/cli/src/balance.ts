/** R20 seed-1 balance sweep: cautious, aggressive, historical_prologue, balanced (historicalAnswers × aggressive plan). */
import {
  AGGRESSIVE_PLAN, Rng, SHORTCUT_CARD, createInitialState, createTickSteps, exitChecks, formatYM, historicalAnswers, mapPolicy,
  playMeasured, runSummary, withoutReviewStakes, type DecisionPolicy, type ExitChecks, type MeasuredPlay, type RunSummary, type Slice,
} from '@sz/sim-core';
import { analyse, declineLoan, loadBands, loadClaims, loadFirstChapter } from './slice.js';
interface Diag { rec: MeasuredPlay; summary: RunSummary; checks: ExitChecks }
const SEED = 1, FOREIGN = new Set(['hk_processing', 'joint_venture', 'foreign_owned', 'overseas_chinese']);

function balanced(slice: Slice, opening: ExitChecks['c4']['opening']): Diag {
  const quarters = slice.init.scenario.turns;
  const run = (wrap: (p: DecisionPolicy) => DecisionPolicy = (p) => p, params = slice.params) => playMeasured(createInitialState(slice.init),
    new Rng(SEED), createTickSteps(params, slice.tick), wrap(mapPolicy(historicalAnswers, AGGRESSIVE_PLAN, slice.params, slice.tick)), slice.params, quarters);
  const rec = run(), without = run(declineLoan, withoutReviewStakes(slice.params));
  const checks = exitChecks(rec, without, loadBands(), loadClaims(), slice.params, slice.tick, opening);
  const summary = runSummary(rec, { policy: 'balanced', seed: SEED, quarters }, slice.params, slice.tick.fiscal!, slice.content, slice.tick);
  return { rec, summary, checks };
}
function row({ rec, summary: s, checks: c }: Diag) {
  const fc = c.c4.firstContract, opp = rec.opportunities.find((o) => o.id === fc.id);
  const loans = c.c2.loan.years.flatMap((y) => y.months);
  const cards = new Map(rec.cards.filter((x) => x.card === SHORTCUT_CARD).map((x) => [x.id, x]));
  const attempts = rec.final.actionLog.filter(({ action: a }) => a.type === 'answer_card' && cards.has(a.instance)
    && a.option.startsWith('accept:')).length;
  const success = rec.final.firms.filter((f) => f.terms?.shortcut !== undefined).length;
  const credited = rec.final.reviews.held.filter((r) => !r.lightweight).at(-1)?.items.find((i) => i.indicator === 'foreign_firm_jobs')?.value;
  const filtered = rec.final.firms.reduce((a, f) => a + (FOREIGN.has(f.ownership) ? f.posted : 0), 0);
  const yp = s.years.at(-1), v = s.verdict;
  const years = c.c2.years.map((y) => {
    const r = rec.final.reviews.held.find((x) => x.index === y.review);
    return {
      year: formatYM(y.date).slice(0, 4), values: Object.fromEntries((r?.items ?? []).map((i) => [i.indicator, i.value])),
      score: r?.score ?? null, pass: r?.pass ?? null, ...(r?.vetoed ? { veto: r.vetoed } : {}),
      min: y.minMoneyForProjects, trade: y.tradeoff,
    };
  });
  return {
    years, trades: c.c2.years.filter((y) => y.tradeoff === true).length,
    prologue: {
      covered: c.c4.turns.filter((t) => t.covered).length, turns: c.c4.turns.length,
      missed: c.c4.turns.filter((t) => t.complete && !t.covered).map((t) => t.turn),
      timing: fc.timing, expectedTurn: fc.expectedTurn ?? null, raisedAt: fc.raisedAt ?? null, presentedAt: fc.at ?? null,
      turn: fc.turn ?? null, answer: opp?.answer ?? null, answeredAt: opp?.answeredAt === undefined ? null : formatYM(opp.answeredAt),
    },
    loan: { lower: loans.filter((m) => m.difference < 0).length, count: loans.length,
      worst: c.c2.loan.worst ? { diff: c.c2.loan.worst.difference, at: formatYM(c.c2.loan.worst.date) } : null },
    shortcuts: { attempts, success },
    final: {
      credited: credited ?? null, filtered, residents: yp?.residents ?? null, gdp: yp?.gdp ?? null,
      debt: v?.ledger.debtOutstanding ?? yp?.debt ?? null, fiscal84: v?.fiscalTest.balance ?? null,
      bands: { pass: c.c3.passed, fail: c.c3.failed, other: c.c3.other,
        failed: c.c3.bands.filter((b) => b.result === 'fail').map((b) => b.id) },
      scrutiny: rec.final.climate.scrutiny,
    },
  };
}
const slice = loadFirstChapter(), quarters = slice.init.scenario.turns;
const first = analyse(slice, { policy: 'cautious', seed: SEED, quarters });
const rows: [string, Diag][] = [['cautious', { rec: first.rec, summary: first.a.summary, checks: first.a.checks }]];
for (const policy of ['aggressive', 'historical_prologue'] as const) {
  const { rec, a } = analyse(slice, { policy, seed: SEED, quarters });
  rows.push([policy, { rec, summary: a.summary, checks: a.checks }]);
}
rows.push(['balanced', balanced(slice, first.a.checks.c4.opening)]);
for (const [policy, d] of rows) console.log(JSON.stringify({ policy, ...row(d) }));
