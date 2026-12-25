import { describe, expect, it } from 'vitest';
import { formatYM, moneyForProjects, type PlayRecord } from '@sz/sim-core';
import { openingProbe } from '../src/opening.js';
import { loadSlice, play } from '../src/slice.js';

const slice = loadSlice();

describe('R14: paired prologue choices', () => {
  it('completes both streets and counts the long street’s second month of spending', () => {
    expect(openingProbe(slice, 1, play)).toEqual({
      proven: true,
      alternatives: [
        { path: [[372, 354], [372, 353]], completed: true, spend: 60000, moneyForProjects: 517915 },
        { path: [[372, 357], [372, 353]], completed: true, spend: 150000, moneyForProjects: 427696 },
      ],
    });
  });

  it('records the interrupting first contract once at its pause in the quarter it is raised', () => {
    const rec = play(slice, { policy: 'cautious', seed: 1, quarters: 3 });
    const offers = rec.opportunities.filter((c) => c.id === rec.firstContractId);
    expect(offers).toHaveLength(1);
    expect(offers[0]).toMatchObject({ turn: 1, answer: 'accept:premises:1' });
    expect(formatYM(offers[0]!.raisedAt)).toBe('1979-04');
    expect(formatYM(offers[0]!.at)).toBe('1979-05');
    expect(formatYM(offers[0]!.answeredAt!)).toBe('1979-05');
    expect(formatYM(rec.opportunities.find((c) => c.card === 'event.permit_choice')!.at)).toBe('1979-08');
  });

  it('the first processing contract changes jobs and exports when answered in May, within its April quarter', () => {
    const options = { policy: 'cautious', seed: 1, quarters: 3 };
    const accepted = play(slice, options);
    const first = accepted.cards.find((c) => c.card === 'investor.hk_processing')!;
    expect(formatYM(first.raisedAt)).toBe('1979-04');
    const declined = play(slice, options, (policy) => (s, pending) => policy(s, pending).map((a) =>
      a.type === 'answer_card' && a.instance === first.id && a.option.startsWith('accept:')
        ? { ...a, option: 'decline' } : a));

    function outcome({ final: s }: PlayRecord) {
      const answers = s.actionLog.flatMap(({ date, action }) => action.type === 'answer_card' && action.instance === first.id
        ? [[formatYM(date), action.option]] : []);
      return { answers, firms: s.firms.length, posts: s.history.firmJobs.at(-1), money: moneyForProjects(s, slice.params),
        exportsUsd: s.history.exports.reduce((sum, x) => sum + x, 0) / slice.params.fiscal.forex.yuan_per_usd };
    }
    expect(outcome(accepted)).toEqual({ answers: [['1979-05', 'accept:premises:1']], firms: 10, posts: 210,
      money: 911763, exportsUsd: expect.closeTo(100245.33, 1) });
    expect(outcome(declined)).toEqual({ answers: [['1979-05', 'decline']], firms: 9, posts: 90,
      money: 909381, exportsUsd: 960 });
  });
});
