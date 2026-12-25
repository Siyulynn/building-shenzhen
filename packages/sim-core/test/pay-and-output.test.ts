/** phase1-slice §5.14: pay is a part of what a job turns out, so output per person can be set beside the record. */
import { describe, expect, it } from 'vitest';
import { Rng, createInitialState, createTickSteps, playQuarters, policyNamed, type GameState, type SliceParams } from '../src/index.js';
import { slice } from './fixtures.js';

const run = (p: SliceParams, policy: string) => playQuarters(createInitialState(slice.init), new Rng(1), createTickSteps(p, slice.tick),
  policyNamed(policy, p, 1, slice.tick), slice.init.scenario.turns).quarterEnds;
const payOverOutput = (s: GameState) => s.labour.held.reduce((n, h) => n + h.n * s.labour.wage[h.sector], 0) / s.history.gdp.at(-1)!;

describe('pay against output', () => {
  // firms earn more or less than an ordinary one, and unhappy workers are paid but make less (needs-and-mood §17)
  it.each(['historical_prologue', 'aggressive', 'cautious'])('%s: pay stays near its share of what the city makes', (policy) => {
    const share = slice.params.gdp.pay_share.services;
    for (const s of run(slice.params, policy)) {
      expect(payOverOutput(s)).toBeGreaterThan(share * 0.85);
      expect(payOverOutput(s)).toBeLessThan(share * 1.3);
    }
  });
  it('the sectors add up to the whole, and a smaller pay share means more output and nothing else', () => {
    const p = slice.params, half = Object.fromEntries(Object.entries(p.gdp.pay_share).map(([k, v]) => [k, v / 2])) as typeof p.gdp.pay_share;
    const a = run(p, 'cautious').at(-1)!, b = run({ ...p, gdp: { ...p.gdp, pay_share: half } }, 'cautious').at(-1)!, h = a.history;
    h.gdp.forEach((v, i) => {
      expect(h.gdpSector.primary[i]! + h.gdpSector.secondary[i]! + h.gdpSector.tertiary[i]!).toBeCloseTo(v, 4);
      expect(b.history.gdp[i]! / v).toBeCloseTo(2, 9);
    });
    expect(b.fiscal).toEqual(a.fiscal);
    expect(b.pops).toEqual(a.pops);
  });
});
