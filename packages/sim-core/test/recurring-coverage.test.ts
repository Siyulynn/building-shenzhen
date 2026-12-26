import { expect, it } from 'vitest';
import { Rng, addObligation, createTickSteps, indicatorValue, modifierFactor, runQuarter, scoreReview } from '../src/index.js';
import { events, fullSlice, initial, params } from './fixtures.js';

it('scores general revenue against twelve months of bills before cuts and counts overdue bills once', () => {
  const s = initial(), h = s.history;
  h.months = Array.from({ length: 13 }, (_, i) => s.date + i);
  s.date += 13;
  h.revenue = [10_000, ...Array(12).fill(95)];
  h.obligationsDue = [10_000, ...Array(12).fill(100)];
  h.obligationsPaid = Array(13).fill(80);
  for (const offset of [0, 1, 2, 13]) {
    const from = h.months[0]! + offset;
    addObligation(s, { kind: 'arrears', perMonth: 20, index: 'none', from, until: from, createdBy: 'arrears' });
    if (offset < 13) h.obligationsDue[offset]! += 20;
  }
  expect(indicatorValue(s, params, 'recurring_coverage')).toBeCloseTo(0.95);
  const targets = fullSlice.tick.targets!;
  expect(targets[8]!.indicators.some(x => x.indicator === 'forex_earned_usd')).toBe(true);
  for (const t of targets.slice(9, 13)) {
    expect(t.indicators.some(x => x.indicator === 'forex_earned_usd')).toBe(false);
    const item = scoreReview(s, params, t).items.find(x => x.indicator === 'recurring_coverage');
    expect(item?.score).toBeCloseTo(2 / 3);
  }
  h.obligationsDue.fill(0);
  s.fiscal.obligations = [];
  expect(indicatorValue(s, params, 'recurring_coverage')).toBe(1);
});

it('offers the middle service budget and applies both temporary costs', () => {
  const s = initial(), rng = new Rng(1);
  s.date += 9;
  s.turn = 3;
  const steps = createTickSteps(params, { events: events.filter(d => d.id === 'event.review_budget') });
  const offer = runQuarter(s, [], rng, steps).state;
  const card = offer.pendingCards.find(c => c.card === 'event.review_budget')!;
  expect(card.options).toEqual(['trim', 'balanced', 'protect']);
  const after = runQuarter(offer, [{ type: 'answer_card', instance: card.id, option: 'balanced' }], rng, steps).state;
  expect(modifierFactor(after, 'service_budget')).toBe(0.95);
  expect(modifierFactor(after, 'reserve_months')).toBe(2);
  expect(after.events.modifiers?.map(m => m.until)).toEqual([offer.date + 3, offer.date + 3]);
});
