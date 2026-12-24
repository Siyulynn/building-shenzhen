/** needs-and-mood.md §14: living levels from money after rent, expectations that follow, and nothing else moved. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  Rng, cloneState, createInitialState, createTickSteps, judgeLiving, levelOf, loadGame, playQuarters, policyNamed, priceIndex, saveGame, spendingPerHead,
  validateParams, villageRent, isMigrant, type GameState, type SliceParams,
} from '../src/index.js';
import { content, slice } from './fixtures.js';

const P = slice.params, L = P.living!;
const play = (p: SliceParams, quarters: number) => playQuarters(createInitialState(slice.init), new Rng(1),
  createTickSteps(p, slice.tick), policyNamed('historical_prologue', P, 1, slice.tick), quarters);
const judge = (s: GameState) => judgeLiving(P)({ state: s, events: [] } as unknown as Parameters<ReturnType<typeof judgeLiving>>[0]);
let full: ReturnType<typeof play>;
beforeAll(() => { full = play(P, slice.init.scenario.turns); });
const group = (s: GameState, kind: string, area = 1) => s.pops.find((g) => g.area === area && g.kind === kind)!;

describe('levels', () => {
  it('reach each whole level at its basket, and rise between them', () => {
    expect(levelOf(0, L.baskets)).toBe(0);
    L.baskets.forEach((cost, i) => expect(levelOf(cost, L.baskets)).toBe(i + 1));
    let was = -1;
    for (let y = 0; y < 300; y += 3) { const x = levelOf(y, L.baskets); expect(x).toBeGreaterThanOrEqual(was); expect(x).toBeLessThanOrEqual(5); was = x; }
  });
  it('stay between 0 and 5 all run, for everyone but the Hong Kong managers', () => {
    for (const s of full.quarterEnds) for (const g of s.pops) {
      if (g.size === 0 || g.kind === 'hk_manager') { expect(g.living).toBeUndefined(); continue; }
      if (!g.living) continue;
      for (const x of [g.living.level, g.living.expects]) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(5); }
    }
  });
  it('a raise that only matches prices buys nothing more', () => {
    const a = cloneState(full.quarterEnds[7]!), b = cloneState(a), g = group(a, 'migrant_factory'), h = group(b, 'migrant_factory');
    b.date += 12;
    const up = priceIndex(b, L) / priceIndex(a, L);
    h.wage *= up;
    for (const m of b.housing) m.rent *= up;
    expect(spendingPerHead(b, h, P)).toBeCloseTo(spendingPerHead(a, g, P), 8);
  });
  it('villagers live better than townspeople by the visit, on the rent they collect', () => {
    const at = (kind: string) => { const gs = full.final.pops.filter((g) => g.kind === kind && g.living); return gs.reduce((n, g) => n + g.living!.level * g.size, 0) / gs.reduce((n, g) => n + g.size, 0); };
    expect(at('villager')).toBeGreaterThan(at('urban_resident'));
    expect(at('migrant_factory')).toBeLessThan(at('urban_resident'));
  });
});

describe('village rent', () => {
  it('is shared by the tenants: a second person in a room costs the landlord nothing and halves the bill', () => {
    const s = cloneState(full.final), area = 1, before = villageRent(s, area, P);
    const n = s.pops.filter((g) => g.area === area && isMigrant(g.kind)).reduce((x, g) => x + g.size, 0);
    const m = s.housing.find((x) => x.area === area)!;
    expect(n).toBeGreaterThan(m.beds.rental);              // full rooms
    for (const g of s.pops) if (g.area === area && isMigrant(g.kind)) g.size *= 2;
    expect(villageRent(s, area, P)).toBe(before);
  });
  it('empty rooms earn nothing', () => {
    const s = cloneState(full.final);
    for (const g of s.pops) if (g.area === 1 && isMigrant(g.kind)) g.size = 0;
    expect(villageRent(s, 1, P)).toBe(0);
  });
});

describe('expectations', () => {
  const steady = () => { const s = cloneState(full.quarterEnds[7]!); const g = group(s, 'urban_resident'); g.living!.size = g.size; return { s, g }; };
  it('climb faster than they fall', () => {
    const gap = (from: number) => { const { s, g } = steady(); g.living!.expects = g.living!.level + from; const was = g.living!.expects; judge(s); return Math.abs(g.living!.expects - was); };
    expect(gap(-1)).toBeGreaterThan(gap(1));
  });
  it('drop when many newcomers arrive', () => {
    const a = steady(), b = steady();
    a.g.living!.expects = b.g.living!.expects = 4;
    b.g.living!.size = Math.round(b.g.size / 2);
    judge(a.s); judge(b.s);
    expect(b.g.living!.expects).toBeLessThan(a.g.living!.expects - 0.5);
  });
});

describe('the block', () => {
  it('changes nothing else in the city', () => {
    const { living: _living, ...rest } = P;
    const bare = (s: GameState) => { const x = cloneState(s); for (const g of x.pops) delete g.living; return x; };
    expect(bare(play(rest, 8).final)).toEqual(bare(play(P, 8).final));
  });
  it('survives a save', () => expect(loadGame(saveGame(full.final, new Rng(2), content)).state).toEqual(full.final));
  it('refuses baskets that do not rise', () => expect(() => validateParams({ ...P, living: { ...L, baskets: [18, 32, 30, 100, 180] } })).toThrow(/living.baskets/));
});
