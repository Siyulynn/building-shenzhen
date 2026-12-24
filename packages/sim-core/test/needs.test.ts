/** needs-and-mood.md §5, §6, §9: needs are scored from the month, mood follows them, and nothing else moves. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  NEEDS, Rng, SERVICE_NEEDS, areaDistances, catchment, cloneState, createInitialState, createTickSteps, loadGame, needCurve, playQuarters, policyNamed, saveGame,
  scoreNeeds, targetMood, validateParams, worstNeed, type GameState, type SliceParams,
} from '../src/index.js';
import { content, slice } from './fixtures.js';

const P = slice.params, N = P.needs!;
const play = (p: SliceParams, quarters: number, seed = 1) => playQuarters(createInitialState(slice.init), new Rng(seed),
  createTickSteps(p, slice.tick), policyNamed('historical_prologue', P, seed, slice.tick), quarters);
const judge = (s: GameState, p = P) => scoreNeeds(p, slice.tick.network)({ state: s, events: [] } as unknown as Parameters<ReturnType<typeof scoreNeeds>>[0]);

let full: ReturnType<typeof play>;
beforeAll(() => { full = play(P, slice.init.scenario.turns); });

describe('the curve', () => {
  it('rises from 0 to 1 through half and full cover, steepest while cover is thin', () => {
    expect(needCurve(0, N.curve)).toBe(0);
    expect(needCurve(0.5, N.curve)).toBeCloseTo(N.curve.half);
    expect(needCurve(1, N.curve)).toBeCloseTo(N.curve.full);
    let was = -1;
    for (let r = 0; r <= 12; r += 0.1) { const x = needCurve(r, N.curve); expect(x).toBeGreaterThanOrEqual(was); expect(x).toBeLessThanOrEqual(1); was = x; }
  });
});

describe('over a whole run', () => {
  it('keeps every score and mood between 0 and 1, and judges everyone but the Hong Kong managers', () => {
    for (const s of full.quarterEnds) {
      for (const g of s.pops) {
        expect(g.mood).toBeGreaterThanOrEqual(0); expect(g.mood).toBeLessThanOrEqual(1);
        expect(g.needs !== undefined).toBe(g.size > 0 && g.kind !== 'hk_manager');
        for (const k of NEEDS) if (g.needs?.[k] !== undefined) { expect(g.needs[k]).toBeGreaterThanOrEqual(0); expect(g.needs[k]).toBeLessThanOrEqual(1); }
      }
      for (const a of s.areas) { expect(a.serviceGap).toBeGreaterThanOrEqual(0); expect(a.serviceGap).toBeLessThanOrEqual(1); }
    }
  });
  it('serves no more than is asked for', () => {
    const s = full.quarterEnds.at(-1)!, d = areaDistances(s, slice.tick.network);
    for (const k of SERVICE_NEEDS) {
      const c = catchment(s, P, k, d);
      for (const [a, n] of c.served) expect(n).toBeLessThanOrEqual(c.demand.get(a)! + 1e-6);
      expect(c.flows.reduce((n, f) => n + f.n, 0)).toBeCloseTo([...c.served.values()].reduce((a, b) => a + b, 0));
    }
  });
  it('changes nothing else: the same run without needs ends in the same city', () => {
    const { needs: _needs, ...rest } = P;
    const bare = (s: GameState) => { const x = cloneState(s); delete x.needs; for (const g of x.pops) { delete g.needs; g.mood = 0; } for (const a of x.areas) a.serviceGap = 0; return x; };
    expect(bare(play(rest, 8).final)).toEqual(bare(play(P, 8).final));
  });
  it('starts close to rest and falls as the city outgrows the services of 1979', () => {
    const mood = (s: GameState) => { const gs = s.pops.filter((g) => g.kind === 'villager'); return gs.reduce((n, g) => n + g.mood * g.size, 0) / gs.reduce((n, g) => n + g.size, 0); };
    expect(mood(full.quarterEnds[0]!)).toBeGreaterThan(0.65);
    expect(Math.abs(mood(full.quarterEnds[1]!) - mood(full.quarterEnds[0]!))).toBeLessThan(0.03);
    expect(mood(full.quarterEnds.at(-1)!)).toBeLessThan(mood(full.quarterEnds[0]!) - 0.1);
  });
  it('survives a save', () => {
    expect(loadGame(saveGame(full.final, new Rng(2), content)).state).toEqual(full.final);
  });
});

describe('what a building can do', () => {
  const settled = () => { const s = cloneState(full.quarterEnds[3]!); s.fiscal.austerity = 0; return s; };
  const town = (s: GameState) => s.pops.find((g) => g.area === 1 && g.kind === 'urban_resident')!;
  it('a school lifts schooling and nothing else', () => {
    const a = settled(), b = settled();
    b.areas.find((x) => x.id === 1)!.facilities.schoolPlaces += 2000;
    judge(a); judge(b);
    expect(town(b).needs!.school).toBeGreaterThan(town(a).needs!.school! + 0.05);
    for (const k of NEEDS) if (k !== 'school') expect(town(b).needs![k]).toBe(town(a).needs![k]);
  });
  it('ten parks cannot make up for the rest', () => {
    const a = settled(), b = settled();
    b.needs!.start.find((x) => x.area === 1)!.leisure += 1e6;
    judge(a); judge(b);
    const g = town(b);
    expect(g.needs!.leisure).toBeGreaterThan(0.99);
    expect(worstNeed(g, P)).not.toBe('leisure');
    const gain = targetMood(g, P) - targetMood(town(a), P);
    expect(gain).toBeLessThanOrEqual(N.weights.urban_resident.leisure + N.bottleneck);
    expect(targetMood(g, P)).toBeLessThan(0.85);
  });
  it('an area no road reaches gets nothing from the others', () => {
    const s = settled(), d = areaDistances(s, slice.tick.network);
    const alone = [...d].filter(([, row]) => row.size === 1).map(([a]) => a);
    expect(alone).toContain(6);
    const before = catchment(s, P, 'school', d).ratio.get(6);
    s.areas.find((x) => x.id === 1)!.facilities.schoolPlaces += 5000;
    expect(catchment(s, P, 'school', d).ratio.get(6)).toBe(before);
  });
  it('cuts to city spending cut its services', () => {
    const a = settled(), b = settled();
    b.fiscal.austerity = 0.2;
    judge(a); judge(b);
    expect(town(b).needs!.health).toBeLessThan(town(a).needs!.health!);
  });
});

describe('the params', () => {
  it('refuse weights that do not sum to 1', () => {
    const bad = { ...P, needs: { ...N, weights: { ...N.weights, villager: { ...N.weights.villager, work: 0.9 } } } };
    expect(() => validateParams(bad)).toThrow(/needs.weights.villager/);
  });
});
