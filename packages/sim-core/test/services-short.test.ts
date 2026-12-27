/** needs-and-mood.md §19: families expect better schools and clinics as they get richer, and act when they don't get them. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  FLAT_KINDS, Rng, cloneState, expectedService, households, indicatorValue, loadGame, saveFromJson, servicesMet, servicesShort, servicesShortOf, validateParams, type GameState, type PopKind,
} from '../src/index.js';
import { fullSlice as slice, readRepo } from './fixtures.js';

const P = slice.params, F = P.feedback!.services!;
let saved: GameState;
beforeAll(() => { saved = loadGame(saveFromJson((JSON.parse(readRepo('data/saves/shenzhen-1988-01-checkpoint.json')) as { sim: string }).sim)).state; });
const isFamily = (k: PopKind) => (FLAT_KINDS as readonly PopKind[]).includes(k);
/** The city with every family's school and clinic score set to one number, and everyone content enough otherwise. */
const at = (score: number) => {
  const s = cloneState(saved);
  for (const m of s.housing) delete m.leftServices;
  for (const g of s.pops) if (g.needs) { g.mood = 0.9; g.needs = { ...g.needs, ...(g.needs.school !== undefined ? { school: score } : {}), health: score }; }
  return s;
};
const families = (s: GameState) => s.pops.reduce((n, g) => n + (isFamily(g.kind) ? g.size : 0), 0);

describe('schools and clinics that fall short', () => {
  it('are judged against a standard that rises with the living level', () => {
    expect(expectedService(F.expect.from_level - 3, P)).toBe(F.expect.from);
    expect(expectedService(F.expect.to_level + 5, P)).toBe(F.expect.to);
    expect(expectedService((F.expect.from_level + F.expect.to_level) / 2, P)).toBeCloseTo((F.expect.from + F.expect.to) / 2, 9);
  });
  it('trouble only the families in flats, and nobody when all is met', () => {
    for (const g of at(1).pops) expect(servicesShort(g, P)).toBe(0);
    expect(servicesMet(at(1), P)).toBe(1);
    const s = at(0.1);
    for (const g of s.pops) if (g.size > 0 && g.needs) expect(servicesShort(g, P) > 0).toBe(isFamily(g.kind));
    expect(servicesShortOf(s, P, s.areas.map((a) => a.id))).toBeGreaterThan(0);
  });
  it('send families away and keep others from coming, and count the leavers', () => {
    const month = (score: number) => { const s = at(score); households(P, slice.tick.network)({ state: s, rng: new Rng(3).stream('needs'), events: [], raise: () => { throw new Error('no card'); } } as never); return s; };
    const good = month(1), bad = month(0.1), left = (s: GameState) => s.housing.reduce((n, m) => n + (m.leftServices ?? 0), 0);
    expect(left(good)).toBe(0);
    expect(left(bad)).toBeGreaterThan(0);
    expect(families(bad)).toBeLessThan(families(good));
  });
  it('lower the review line, from the sixth review on', () => {
    expect(indicatorValue(at(0.1), P, 'services_met')).toBeLessThan(indicatorValue(at(0.6), P, 'services_met'));
    const has = slice.tick.targets!.map((t) => t.indicators.some((i) => i.indicator === 'services_met'));
    expect(has).toEqual(has.map((_, k) => k >= 5));
  });
  it('need shares between nothing and all', () => {
    const bad = structuredClone(P); bad.feedback!.services!.expect.to_level = 1;
    expect(() => validateParams(bad)).toThrow(/feedback.services/);
  });
});
