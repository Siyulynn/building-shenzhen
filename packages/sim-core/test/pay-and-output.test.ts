/** phase1-slice §5.14: a job outside the firms is worth what it costs, so pay and output stay in step. */
import { describe, expect, it } from 'vitest';
import { Rng, createInitialState, createTickSteps, playQuarters, policyNamed, type GameState, type SliceParams } from '../src/index.js';
import { slice } from './fixtures.js';

const run = (p: SliceParams, policy: string) => playQuarters(createInitialState(slice.init), new Rng(1), createTickSteps(p, slice.tick),
  policyNamed(policy, p, 1, slice.tick), slice.init.scenario.turns).quarterEnds;
const payOverOutput = (s: GameState) => s.labour.held.reduce((n, h) => n + h.n * s.labour.wage[h.sector], 0) / s.history.gdp.at(-1)!;

describe('pay against output', () => {
  // the factories' own margins are thin by 1983, and unhappy workers are paid but make less (needs-and-mood §17)
  it.each(['historical_prologue', 'aggressive', 'cautious'])('%s: pay stays close to what the city makes', (policy) => {
    for (const s of run(slice.params, policy)) expect(payOverOutput(s)).toBeLessThan(1.15);
  });
  it('without the switch, output stands still while wages rise', () => {
    const { follows_wages: _follows, ...gdp } = slice.params.gdp;
    expect(payOverOutput(run({ ...slice.params, gdp }, 'cautious').at(-1)!)).toBeGreaterThan(1.5);
  });
});
