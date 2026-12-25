/** needs-and-mood.md §14: monthly budgets that balance, the 1 to 30 scale, expectations that follow, and nothing else moved. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  FEN, Rng, SPENDING, cloneState, costOf, createInitialState, createTickSteps, judgeLiving, levelOf, loadGame, playQuarters, policyNamed, priceOf, pricesAt,
  saveGame, settleMonth, validateParams, villageRent, isMigrant, type GameState, type SliceParams,
} from '../src/index.js';
import { content, slice } from './fixtures.js';

const P = slice.params, L = P.living!;
const play = (p: SliceParams, quarters: number) => playQuarters(createInitialState(slice.init), new Rng(1),
  createTickSteps(p, slice.tick), policyNamed('historical_prologue', P, 1, slice.tick), quarters);
const judge = (s: GameState, p = P) => judgeLiving(p)({ state: s, events: [] } as unknown as Parameters<ReturnType<typeof judgeLiving>>[0]);
let full: ReturnType<typeof play>;
beforeAll(() => { full = play(P, slice.init.scenario.turns); });
const group = (s: GameState, kind: string, area = 1) => s.pops.find((g) => g.area === area && g.kind === kind)!;
const mean = (s: GameState, kind: string) => {
  const gs = s.pops.filter((g) => g.kind === kind && g.living);
  return gs.reduce((n, g) => n + g.living!.level * g.size, 0) / gs.reduce((n, g) => n + g.size, 0);
};

describe('the scale', () => {
  it('each level costs a fifth more than the one below, from 1 to 30', () => {
    for (const x of [1, 5, 13, 22.5, 30]) expect(levelOf(costOf(x, L), L)).toBeCloseTo(x, 9);
    expect(costOf(6, L) / costOf(5, L)).toBeCloseTo(1.2, 9);
    expect([levelOf(0, L), levelOf(1e9, L)]).toEqual([1, 30]);
  });
  it('prices what people buy: food prices weigh more on the poor', () => {
    const s = cloneState(full.final);
    expect(priceOf(s, L, 'food')).toBeGreaterThan(priceOf(s, L, 'goods'));
    expect(pricesAt(s, L, 3)).toBe(pricesAt(s, L, 5));           // flat below the first basket and above the last
    expect(pricesAt(s, L, 30)).toBe(pricesAt(s, L, 22));
    expect(pricesAt(s, L, 5)).toBeGreaterThan(pricesAt(s, L, 13));
  });
});

describe('one month’s budget', () => {
  const rules = { save_share: 1 / 6, buffer_release: 0.2 };
  it('pays bills, food and home before the rest', () => {
    expect(settleMonth({ opening: 10, income: 90, rent: 20, food: 30, home: 10, usual: 0 }, rules))
      .toEqual({ opening: 10, income: 90, rent: 20, food: 30, home: 10, other: 25, closing: 15, unpaid: 0, hungry: 0 });
  });
  it('goes hungry rather than into the red, and sends nothing home', () => {
    expect(settleMonth({ opening: 0, income: 40, rent: 20, food: 30, home: 10, usual: 0 }, rules))
      .toEqual({ opening: 0, income: 40, rent: 20, food: 20, home: 0, other: 0, closing: 0, unpaid: 0, hungry: 10 });
    expect(settleMonth({ opening: 0, income: 15, rent: 20, food: 30, home: 10, usual: 0 }, rules)).toMatchObject({ unpaid: 5, hungry: 30, closing: 0 });
  });
  it('draws on savings only to soften a fall', () => {
    const calm = settleMonth({ opening: 100, income: 60, rent: 0, food: 30, home: 0, usual: 40 }, rules);
    const fall = settleMonth({ opening: 100, income: 30, rent: 0, food: 30, home: 0, usual: 80 }, rules);
    expect(calm.closing).toBeGreaterThan(100);
    expect(fall.other).toBe(20);
    expect(fall.closing).toBe(80);
  });
});

describe('every month of a run', () => {
  it('balances to the fen, with nothing below zero', () => {
    for (const s of full.quarterEnds) for (const g of s.pops) {
      if (g.size === 0 || g.kind === 'hk_manager') { expect(g.living).toBeUndefined(); continue; }
      if (!g.living) continue;
      const { level, expects, month: b } = g.living;
      for (const x of Object.values(b)) { expect(Number.isInteger(x)).toBe(true); expect(x).toBeGreaterThanOrEqual(0); }
      expect(b.rent + b.food + b.home + b.other + b.closing).toBe(b.opening + b.income);
      for (const x of [level, expects]) { expect(x).toBeGreaterThanOrEqual(1); expect(x).toBeLessThanOrEqual(30); }
    }
  });
  it('villagers live better than townspeople by the visit, on the rent they collect; factory workers live worse', () => {
    expect(mean(full.final, 'villager')).toBeGreaterThan(mean(full.final, 'urban_resident'));
    expect(mean(full.final, 'migrant_factory')).toBeLessThan(mean(full.final, 'urban_resident'));
  });
  it('newcomers bring no savings, and leavers take their share', () => {
    const at = () => { const s = cloneState(full.quarterEnds[11]!), g = group(s, 'urban_resident'); g.underSix[0] = 0; g.living!.size = g.size; return { s, g }; };
    const same = at(), grown = at(), shrunk = at(), had = same.g.living!.month.closing;
    grown.g.underSix[0] = grown.g.living!.size; grown.g.size *= 2;
    shrunk.g.living!.size = shrunk.g.size * 2;
    for (const x of [same, grown, shrunk]) judge(x.s);
    expect(had).toBeGreaterThan(0);
    expect(same.g.living!.month.opening).toBe(had);
    expect(grown.g.living!.month.opening).toBe(had);
    expect(shrunk.g.living!.month.opening).toBe(Math.floor(had / 2));
  });
});

describe('prices and pay rising together', () => {
  it('change nothing real', () => {
    const flat: SliceParams = { ...P, living: { ...L, price_years: [], home_growth_month: 0, price_growth_month: Object.fromEntries(SPENDING.map((k) => [k, 0.01])) as typeof L.price_growth_month } };
    const a = cloneState(full.quarterEnds[11]!), b = cloneState(a), up = Math.pow(1.01, 12);
    b.date += 12;
    for (const g of b.pops) {
      g.wage *= up;
      if (g.living) g.living.month.closing = Math.round(g.living.month.closing * up);
    }
    for (const m of b.housing) m.rent *= up;
    judge(a, flat); judge(b, flat);
    let n = 0;
    a.pops.forEach((g, i) => {
      if (!g.living) return;
      n++;
      expect(b.pops[i]!.living!.level).toBeCloseTo(g.living.level, 3);
      expect(b.pops[i]!.living!.expects).toBeCloseTo(g.living.expects, 3);
    });
    expect(n).toBeGreaterThan(5);
  });
});

describe('village rent', () => {
  it('is shared by the tenants: a second person in a room halves the bill', () => {
    const s = cloneState(full.final), before = villageRent(s, 1, P);
    const n = s.pops.filter((g) => g.area === 1 && isMigrant(g.kind)).reduce((x, g) => x + g.size, 0);
    expect(n).toBeGreaterThan(s.housing.find((x) => x.area === 1)!.beds.rental);              // full rooms
    for (const g of s.pops) if (g.area === 1 && isMigrant(g.kind)) g.size *= 2;
    expect(villageRent(s, 1, P)).toBe(before);
    for (const g of s.pops) if (g.area === 1 && isMigrant(g.kind)) g.size = 0;
    expect(villageRent(s, 1, P)).toBe(0);                                                     // empty rooms earn nothing
  });
  it('reaches the villagers only as far as the tenants could pay it', () => {
    const s = cloneState(full.final), poor = cloneState(full.final);
    for (const g of poor.pops) if (g.area === 1 && isMigrant(g.kind)) { g.wage = 0; if (g.living) g.living.month.closing = 0; }
    judge(s); judge(poor);
    expect(group(poor, 'migrant_factory').living!.month.unpaid).toBeGreaterThan(0);
    const wages = (x: GameState) => { const g = group(x, 'villager'); return Math.round(Object.values(g.employed).reduce((n, j) => n + j, 0) * g.wage * FEN); };
    expect(group(poor, 'villager').living!.month.income).toBe(wages(poor));
    expect(group(s, 'villager').living!.month.income).toBeGreaterThan(wages(s));
  });
});

describe('expectations', () => {
  const steady = () => { const s = cloneState(full.quarterEnds[7]!); const g = group(s, 'urban_resident'); g.underSix[0] = 0; g.living!.size = g.size; return { s, g }; };
  it('climb faster than they fall', () => {
    const gap = (from: number) => { const { s, g } = steady(); g.living!.expects = g.living!.level + from; const was = g.living!.expects; judge(s); return Math.abs(g.living!.expects - was); };
    expect(gap(-3)).toBeGreaterThan(gap(3));
  });
  it('drop when many newcomers arrive', () => {
    const a = steady(), b = steady();
    a.g.living!.expects = b.g.living!.expects = 15;
    b.g.underSix[0] = Math.round(b.g.size / 2);
    judge(a.s); judge(b.s);
    expect(b.g.living!.expects).toBeLessThan(a.g.living!.expects - 2);
  });
});

describe('the block', () => {
  it('changes nothing else in the city', () => {
    const { feedback: _f, ...off } = P, { living: _living, ...rest } = off;    // shown only, with needs-and-mood §17 off
    const bare = (s: GameState) => { const x = cloneState(s); for (const g of x.pops) delete g.living; delete x.history.readings; return x; };
    expect(bare(play(rest, 8).final)).toEqual(bare(play(off, 8).final));
  });
  it('survives a save, and a copy shares nothing with it', () => {
    expect(loadGame(saveGame(full.final, new Rng(2), content)).state).toEqual(full.final);
    const copy = cloneState(full.final), g = copy.pops.find((x) => x.living)!;
    g.living!.month.closing += 1;
    expect(copy).not.toEqual(full.final);
  });
  it('a save from before the budgets starts them afresh', () => {
    const save = saveGame(full.final, new Rng(2), content), body = save.body as unknown as { state: GameState };
    const old = { ...save, header: { ...save.header, version: 13 }, body: { ...save.body, state: { ...body.state, pops: body.state.pops.map((g) => ({ ...g, living: { level: 2, expects: 2, size: g.size } })) } } };
    expect(loadGame(old as unknown as typeof save).state.pops.every((g) => g.living === undefined)).toBe(true);
  });
  it('refuses broken baskets and scales', () => {
    const bad = (living: Partial<typeof L>) => () => validateParams({ ...P, living: { ...L, ...living } });
    expect(bad({ scale: { first: 12, step: 1 } })).toThrow(/living.scale/);
    expect(bad({ baskets: [{ level: 5, shares: { food: 0.5, goods: 0.2, services: 0.2 } }] })).toThrow(/add up to 1/);
    expect(bad({ baskets: [...L.baskets].reverse() })).toThrow(/rise by level/);
  });
});
