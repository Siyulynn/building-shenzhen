/** needs-and-mood.md §5, §6, §9: needs are scored from the month, mood follows them, and nothing else moves. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  FACILITY_STOCK, NEEDS, Rng, SERVICE_NEEDS, areaDistances, catchment, cloneState, createInitialState, createTickSteps, facilityGain, loadGame, needCurve, playQuarters, policyNamed, safetyPressure, saveGame,
  scoreNeeds, serviceCapacity, targetMood, validateParams, worstNeed, type GameState, type SliceParams,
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
    const { felt: _t, ...traffic } = P.traffic!, { feedback: _f, needs: _needs, ...rest } = { ...P, traffic };      // shown only, with §17 and the old schools' bills off
    const bare = (s: GameState) => { const x = cloneState(s); delete x.needs; delete x.traffic; delete x.history.readings?.servedPupils;   // no needs, no journeys or places counted at school or the clinic
      for (const g of x.pops) { delete g.needs; g.mood = 0; } for (const a of x.areas) a.serviceGap = 0; return x; };
    expect(bare(play(rest, 8).final)).toEqual(bare(play({ ...rest, needs: { ...N, old_schools: undefined } }, 8).final));
  });
  it('starts close to rest and falls as the city outgrows the services of 1979', () => {
    const mood = (s: GameState) => { const gs = s.pops.filter((g) => g.kind === 'villager'); return gs.reduce((n, g) => n + g.mood * g.size, 0) / gs.reduce((n, g) => n + g.size, 0); };
    expect(mood(full.quarterEnds[0]!)).toBeGreaterThan(0.58);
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
  it('every facility type raises its own need, and the preview matches what one brings', () => {
    for (const [type, spec] of Object.entries(P.works!.facilities)) {
      const a = settled(), b = settled(), gain = facilityGain(a, P, type, 1, slice.tick.network)!;
      b.areas.find((x) => x.id === 1)!.facilities[FACILITY_STOCK[type as keyof typeof FACILITY_STOCK]] += spec.capacity;
      const d = areaDistances(a, slice.tick.network), served = (s: GameState) => [...catchment(s, P, gain.need, d).served].reduce((x, [area, y]) => x + y / (gain.need === 'safety' ? safetyPressure(s, P, area) : 1), 0);
      expect(gain.people).toBe(Math.round((served(b) - served(a)) / (gain.need === 'school' ? 1 : N.per_person[gain.need])));
      expect(gain.people).toBeGreaterThan(0);
      judge(a); judge(b);
      expect(town(b).needs![gain.need]).toBeGreaterThan(town(a).needs![gain.need]!);
    }
  });
  it('gains nobody once the need is met, or outside the playable land', () => {
    const s = settled();
    for (const a of s.areas) a.facilities.clinicVisits += 1e6;
    expect(facilityGain(s, P, 'clinic', 1, slice.tick.network)!.people).toBe(0);
    expect(facilityGain(s, P, 'clinic', 999, slice.tick.network)).toBeUndefined();
  });
  it('merchants at work serve leisure, and austerity does not touch them', () => {
    const at = (s: GameState) => serviceCapacity(s, P, 'leisure').get(1)!;
    const busy = () => { const s = cloneState(full.quarterEnds[11]!); s.fiscal.austerity = 0; return s; };
    const s = busy(), before = at(s);
    s.labour.servicePosts.find((x) => x.area === 1)!.informal = 0;
    s.labour.servicePosts.find((x) => x.area === 1)!.formal = 0;
    const alone = at(s);
    expect(before).toBeGreaterThan(alone);
    const cut = busy(); cut.fiscal.austerity = 0.2;
    expect(at(cut)).toBeCloseTo(alone * 0.8 + (before - alone));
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
  it('sends people a full place turns away to one with room nearby, and no further', () => {
    const s = settled(), ids = [1, 2];
    for (const g of s.pops) if (g.area !== 1) g.size = 0;                       // only the town asks
    s.needs!.start = [];
    for (const a of s.areas) a.facilities.schoolPlaces = 0;
    const [here, near] = ids.map((id) => s.areas.find((a) => a.id === id)!), at = (km: number) => new Map([[1, new Map([[1, 0], [2, km]])]]);
    const asked = catchment(s, P, 'school', at(1)).demand.get(1)!;
    here!.facilities.schoolPlaces = Math.floor(asked / 2); near!.facilities.schoolPlaces = Math.ceil(asked);
    const close = catchment(s, P, 'school', at(N.retry_km)), far = catchment(s, P, 'school', at(N.retry_km + 1));
    expect(close.served.get(1)).toBeCloseTo(asked, 6);
    expect(close.ratio.get(1)).toBeGreaterThanOrEqual(1 - 1e-9);
    expect(far.served.get(1)!).toBeLessThan(asked * 0.6);
    for (const c of [close, far]) for (const [area, cap] of serviceCapacity(s, P, 'school')) {
      expect(c.flows.filter((x) => x.to === area).reduce((n, x) => n + x.n, 0)).toBeLessThanOrEqual(cap + 1e-6);
    }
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

describe('the opening services', () => {
  const yearLater = () => {
    const s = createInitialState(slice.init);
    judge(s);
    s.date = s.scenario.start + 12;
    return s;
  };

  it('schools take in more each year while children go without, up to their full size, and the city pays', () => {
    const s = yearLater(), x = s.needs!.start[0]!, first = x.school, bills = s.fiscal.obligations.length;
    judge(s);
    expect(x.school).toBe(Math.round(first * (1 + N.old_schools!.growth_year)));
    expect(s.fiscal.obligations.length).toBeGreaterThan(bills);
    for (let k = 2; k < 30; k++) { s.date += 12; judge(s); }
    expect(x.school).toBeLessThanOrEqual(Math.round(first * N.old_schools!.full));
  });

  it('schools stay as they are where every child has a place, and between the yearly steps', () => {
    const s = yearLater();
    for (const a of s.areas) a.facilities.schoolPlaces += 50_000;
    const before = s.needs!.start.map((x) => x.school);
    judge(s);
    expect(s.needs!.start.map((x) => x.school)).toEqual(before);
    for (const a of s.areas) a.facilities.schoolPlaces = 0;
    s.date += 1;
    judge(s);
    expect(s.needs!.start.map((x) => x.school)).toEqual(before);
  });

  it('come with an area that joins the city later', () => {
    const s = createInitialState(slice.init), late = s.areas.find((a) => a.access === 'playable' && s.pops.some((g) => g.area === a.id && g.size > 0))!;
    late.access = 'closed';
    judge(s);
    expect(s.needs!.start.some((x) => x.area === late.id)).toBe(false);
    late.access = 'playable';
    judge(s);
    expect(s.needs!.start.find((x) => x.area === late.id)!.school).toBeGreaterThan(0);
  });
});

describe('the params', () => {
  it('refuse weights that do not sum to 1', () => {
    const bad = { ...P, needs: { ...N, weights: { ...N.weights, villager: { ...N.weights.villager, work: 0.9 } } } };
    expect(() => validateParams(bad)).toThrow(/needs.weights.villager/);
  });
});
