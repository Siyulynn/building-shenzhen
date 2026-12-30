/** bureaus.md: bureaus the player switches on order schools, clinics and police stations by themselves, within limits. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  BUREAU_BUILDS, Rng, applyTurnAction, autoSite, bureauMoney, cloneState, createTickSteps, districtCover, liveOrder, loadGame, pricedWorks, runBureaus, saveFromJson,
  saveGame, validateParams, type Bureau, type GameState, type WorksContent,
} from '../src/index.js';
import { content, fullSlice as slice, readRepo } from './fixtures.js';

const P = slice.params, wc: WorksContent = { ...slice.tick, params: P, works: P.works!, network: slice.tick.network! };
const ALL: Bureau[] = ['education', 'health', 'police'];
let saved: GameState;
beforeAll(() => { saved = loadGame(saveFromJson((JSON.parse(readRepo('data/saves/shenzhen-1992-01-checkpoint.json')) as { sim: string }).sim)).state; });
/** The city without its schools, clinics and stations, and with money. */
const bare = (on: Bureau[] = ALL, reserveMonths = 0): GameState => {
  const s = cloneState(saved);
  s.structures = s.structures.filter((f) => !['school', 'clinic', 'police_station'].includes(f.facility ?? ''));
  s.worksOrders = s.worksOrders.filter((o) => !liveOrder(o));
  s.fiscal.balances.general += 50_000_000;
  s.policy.bureaus = { on, reserveMonths };
  return s;
};
const ordered = (s: GameState) => s.worksOrders.filter((o) => o.bureau);

describe('the bureaus', () => {
  it('order nothing until the player switches one on', () => {
    const s = bare([]);
    const before = JSON.stringify(s);
    runBureaus(s, slice.tick, P, wc);
    expect(JSON.stringify(s)).toBe(before);
    expect(saved.policy.bureaus).toBeUndefined();
  });
  it('each order only their own kind of building', () => {
    for (const b of ALL) {
      const s = bare([b]);
      runBureaus(s, slice.tick, P, wc);
      expect(ordered(s).length).toBeGreaterThan(0);
      for (const o of ordered(s)) expect([o.bureau, o.placement?.facility]).toEqual([b, BUREAU_BUILDS[b]]);
    }
  });
  it('leave the reserve alone and keep to their share of a year’s income', () => {
    const s = bare(), income = s.history.revenue.slice(-12).reduce((n, x) => n + x, 0);
    runBureaus(s, slice.tick, P, wc);
    const spent = ordered(s).reduce((n, o) => n + o.budget, 0);
    expect(spent).toBeGreaterThan(0);
    expect(spent).toBeLessThanOrEqual(P.bureaus!.income_share * income);
    const poor = bare(ALL, 24);
    poor.fiscal.balances.general = 0; poor.fiscal.balances.land = 0;
    expect(bureauMoney(poor, P)).toBe(0);
    runBureaus(poor, slice.tick, P, wc);
    expect(ordered(poor)).toHaveLength(0);
  });
  it('are the same after saving and loading, and the same again on a second run', () => {
    const build = createTickSteps(P, slice.tick).find((q) => q.name === 'construction')!;
    const run = (s: GameState) => { s.subStep = 0; build.run({ state: s, rng: new Rng(7), events: [] } as never); return s; };
    const s = bare();
    const again = loadGame(saveGame(s, new Rng(7), content)).state;
    expect(again.policy.bureaus).toEqual(s.policy.bureaus);
    expect(ordered(run(again))).toEqual(ordered(run(s)));
    expect(ordered(s).length).toBeGreaterThan(0);
  });
  it('take orders from the player, and refuse nonsense', () => {
    const s = cloneState(saved), steps = createTickSteps(P, slice.tick);
    applyTurnAction(s, { type: 'set_bureaus', on: ['health'], reserveMonths: 6 }, steps);
    expect(s.policy.bureaus).toEqual({ on: ['health'], reserveMonths: 6 });
    expect(() => applyTurnAction(s, { type: 'set_bureaus', on: ['navy' as Bureau] }, steps)).toThrow();
    expect(() => applyTurnAction(s, { type: 'set_bureaus', on: [], reserveMonths: -1 }, steps)).toThrow();
  });
});

describe('build one here', () => {
  it('finds a place inside the district that the city accepts, and leaves less need behind', () => {
    const s = bare(), W = pricedWorks(P.works!, 1);
    expect(W.facilities.school).toBeDefined();
    for (const b of ALL) {
      const worst = districtCover(s, slice.tick, P)![b].reduce((m, r) => (r.short > m.short ? r : m));
      const a = autoSite(s, slice.tick, P, BUREAU_BUILDS[b], worst.area)!;
      expect(a, b).toBeDefined();
      expect(s.areas.find((x) => x.id === worst.area)!.cells).toContain(a.cell[1] * s.grid.width + a.cell[0]);
      applyTurnAction(s, a, createTickSteps(P, slice.tick));
      expect(districtCover(s, slice.tick, P)![b].find((r) => r.area === worst.area)!.short).toBeLessThan(worst.short);
    }
  });
  it('says so when a district is closed', () => {
    const closed = saved.areas.find((a) => a.access !== 'playable')!;
    expect(autoSite(saved, slice.tick, P, 'school', closed.id)).toBeUndefined();
  });
});

describe('their settings', () => {
  it('are shares, and a whole number of buildings at once', () => {
    for (const bad of [{ cover: 0 }, { income_share: 2 }, { at_once: 1.5 }]) {
      expect(() => validateParams({ ...P, bureaus: { ...P.bureaus!, ...bad } })).toThrow();
    }
  });
});
