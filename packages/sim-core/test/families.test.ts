/** needs-and-mood.md §3, §4: families are born, grow up, move in and out, and live in flats the city pays for. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  FLAT_KINDS, POP_KINDS, Rng, households, applyZoneAction, createInitialState, createTickSteps, flatBeds, lifeStages, loadGame, policyNamed, publicPosts, statePosts, adminPerResident, baselineDue, cityPrices, organisationPeople,
  saveGame, type DecisionPolicy, type GameState, type PlayerAction, type SimEvent, type SliceParams,
} from '../src/index.js';
import { gdpBySector, playQuarters } from '../src/index.js';
import { labourForce } from '../src/systems/common.js';
import { content, slice } from './fixtures.js';

const P = slice.params, F = P.households!.families!;
const fresh = () => createInitialState(slice.init);
/** A whole scripted run, with the plan's family zones kept or turned into workers' housing. */
function run(name: string, familyZones: boolean, seed = 1): GameState {
  const base = policyNamed(name, P, seed, slice.tick), steps = createTickSteps(P, slice.tick), rng = new Rng(seed);
  const policy: DecisionPolicy = (s, pending) => base(s, pending).map((a): PlayerAction => {
    if (familyZones || a.type !== 'create_zone') return a;
    const { housing: _, ...rest } = a;
    return rest;
  });
  return playQuarters(fresh(), rng, steps, policy, slice.init.scenario.turns).final;
}
const people = (s: GameState, kinds: readonly string[]) => s.pops.reduce((n, g) => n + (kinds.includes(g.kind) ? g.size : 0), 0);
const flatSpend = (s: GameState) => s.fiscal.ledger.reduce((n, e) => n - (e.ref === 'family_flats' ? e.amount : 0), 0);

/** One month of the families pass on a start state, with some state posts open in area 1. */
function month(s: GameState, openPosts: number, p: SliceParams = P, seed = 1): SimEvent[] {
  s.labour.jobs = [{ area: 1, sector: 'state', jobs: openPosts, filled: 0 }];
  const events: SimEvent[] = [];
  households(p, slice.tick.network)({ state: s, events, rng: new Rng(seed).stream('needs'), raise: () => { throw new Error('no cards here'); } } as unknown as Parameters<ReturnType<typeof households>>[0]);
  return events;
}
const { organisations: _none, ...without } = F;
const still: SliceParams = { ...P, households: { ...P.households!, families: { ...without, birth_month: 0, death_month: 0, unemployment_push: 0 } } };

describe('growing up', () => {
  it('leaves the 1979 labour force where it was', () => {
    const s = fresh();
    for (const g of s.pops) {
      const x = lifeStages(g, P);
      expect(Math.abs(labourForce({ ...g, smallChildren: x.smallChildren, pupils: x.pupils }, P) - labourForce(g, P))).toBeLessThanOrEqual(1);
    }
  });
  it('turns small children into pupils and pupils into adults, with nobody added or lost', () => {
    const s = fresh(), before = s.pops.map((g) => ({ size: g.size, ...lifeStages(g, still) }));
    month(s, 0, still);
    s.pops.forEach((g, i) => {
      const x = lifeStages(g, still), was = before[i]!;
      expect(g.size).toBe(was.size);
      expect(x.smallChildren).toBeLessThanOrEqual(was.smallChildren);
      expect(x.adults).toBeGreaterThanOrEqual(was.adults);
    });
  });
});

describe('moving in', () => {
  it('brings whole families for open posts, never more than the free flats', () => {
    const s = fresh(), free = flatBeds(s, 1, P), town = people(s, FLAT_KINDS);
    const events = month(s, 5000, still);
    const came = people(s, FLAT_KINDS) - town;
    expect(came).toBeGreaterThan(0);
    expect(events.filter((e) => e.detail!.reason === 'family_arrival').reduce((n, e) => n + (e.detail!.inflow as number), 0)).toBe(came);
    expect(flatBeds(s, 1, P).people).toBeLessThanOrEqual(free.beds);
    expect(lifeStages(s.pops.find((g) => g.area === 1 && g.kind === 'skilled')!, P).pupils).toBeGreaterThan(0);
    expect(s.housing.find((m) => m.area === 1)!.waiting).toBeGreaterThan(0);
  });
  it('stops when no post is open, and forgets who was waiting', () => {
    const s = fresh();
    month(s, 5000, still);
    const town = people(s, FLAT_KINDS);
    month(s, 0, still);
    expect(people(s, FLAT_KINDS)).toBe(town);
    expect(s.housing.every((m) => m.waiting === undefined)).toBe(true);
  });
  it('adds public posts only above the 1979 town', () => {
    const s = fresh();
    expect([...publicPosts(s, P).values()].reduce((a, b) => a + b, 0)).toBe(0);
    s.pops.find((g) => g.kind === 'migrant_factory')!.size += 10_000;
    expect([...publicPosts(s, P).values()].reduce((a, b) => a + b, 0)).toBe(Math.floor(F.public_posts.per_person * 10_000));
  });
});

describe('family zones', () => {
  const runs = [[381, 390, 391]] as [number, number, number][];
  it('are a choice only residential zones have, and go when the use changes', () => {
    const s = fresh();
    expect(() => applyZoneAction(s, { type: 'create_zone', use: 'industrial', runs, housing: 'family' })).toThrow(/residential/);
    applyZoneAction(s, { type: 'create_zone', use: 'residential', runs, housing: 'family' });
    expect(s.zones[0]!.housing).toBe('family');
    applyZoneAction(s, { type: 'edit_zone', zone: s.zones[0]!.id, housing: 'workers' });
    expect(s.zones[0]!.housing).toBeUndefined();
    applyZoneAction(s, { type: 'edit_zone', zone: s.zones[0]!.id, housing: 'family' });
    applyZoneAction(s, { type: 'edit_zone', zone: s.zones[0]!.id, use: 'commercial' });
    expect(s.zones[0]!.housing).toBeUndefined();
  });

  let withFlats: GameState, without: GameState;
  beforeAll(() => { withFlats = run('historical_prologue', true); without = run('historical_prologue', false); });
  it('house more families than the same plan without them, and cost the city money', () => {
    expect(people(withFlats, FLAT_KINDS)).toBeGreaterThan(people(without, FLAT_KINDS) + 500);
    expect(flatSpend(withFlats)).toBeGreaterThan(0);
    expect(flatSpend(without)).toBe(0);
    // state organisations build most of the flats, and the city pays for none of theirs
    const theirs = withFlats.blocks.flatMap((b) => b.cohorts).filter((c) => c.builder === 'organisation');
    expect(theirs.reduce((n, c) => n + c.m2, 0)).toBeGreaterThan(0);
    const built = withFlats.blocks.flatMap((b) => b.cohorts).filter((c) => c.builder === 'city');
    expect(built.length).toBeGreaterThan(0);
    // each start is paid once, rounded to the yuan
    expect(Math.abs(flatSpend(withFlats) - built.reduce((n, c) => n + c.m2, 0) * P.construction.cost_per_m2.state_flats)).toBeLessThanOrEqual(60);
  });
  it('survive a save, with their children and flats', () => {
    const { state } = loadGame(saveGame(withFlats, new Rng(9), content));
    expect(state).toEqual(withFlats);
  });
});

describe('state organisations', () => {
  const O = F.organisations!;
  const calm: SliceParams = { ...still, households: { ...still.households!, families: { ...still.households!.families!, organisations: O } } };
  /** A month with the state posts all filled, so only the organisations can bring anyone. */
  const full = (s: GameState, p = calm) => {
    s.labour.jobs = [{ area: 1, sector: 'state', jobs: 5000, filled: 5000 }];
    const events: SimEvent[] = [];
    households(p, slice.tick.network)({ state: s, events, rng: new Rng(1).stream('needs'), raise: () => { throw new Error('no cards here'); } } as unknown as Parameters<ReturnType<typeof households>>[0]);
    return events;
  };
  const posts = (s: GameState) => s.labour.organisations!.posts.reduce((n, x) => n + x.posts, 0);

  it('bring a post, its holder and the family together, into free flats only', () => {
    const s = fresh(), town = people(s, FLAT_KINDS);
    const events = full(s), came = people(s, FLAT_KINDS) - town;
    expect(posts(s)).toBeGreaterThan(0);
    expect(events.filter((e) => e.detail!.reason === 'organisation').reduce((n, e) => n + (e.detail!.inflow as number), 0)).toBe(came);
    const want = organisationPeople(posts(s), P);
    expect(Math.abs(came - want.urban_resident - want.skilled)).toBeLessThanOrEqual(s.areas.length);
    for (const m of s.housing) { const x = flatBeds(s, m.area, P); if (events.some((e) => e.detail!.area === m.area && e.detail!.reason === 'organisation')) expect(x.people).toBeLessThanOrEqual(x.beds); }
    expect([...publicPosts(s, P).values()].reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(posts(s));
  });
  it('wait when the flats run out, up to a limit', () => {
    const s = fresh();
    for (let i = 0; i < 60; i++) full(s);
    const arrived = posts(s);
    expect(s.labour.organisations!.waiting).toBe(Math.ceil((5000 * O.growth_month * O.waiting_months) / (1 + arrived / O.slows_at)));   // the more that have come, the fewer still want to
    full(s);
    expect(posts(s)).toBe(arrived);
  });
  it('are partly factories and builders: that share of their posts counts as industry, and the total stays', () => {
    const s = fresh();
    full(s);
    const none = { ...calm, households: { ...calm.households!, families: { ...calm.households!.families!, organisations: { ...O, industry_share: 0 } } } };
    const a = gdpBySector(s, none), b = gdpBySector(s, calm), moved = (posts(s) * O.industry_share * s.labour.wage.state) / P.gdp.pay_share.state;
    expect(b.secondary - a.secondary).toBeCloseTo(moved, 6);
    expect(a.tertiary - b.tertiary).toBeCloseTo(moved, 6);
    expect(b.construction).toBe(a.construction);
  });
  it('stay away without their params', () => {
    const s = fresh();
    full(s, still);
    expect(s.labour.organisations).toBeUndefined();
  });
});

describe('a save from before families', () => {
  it('loads, and its children start from the shares', () => {
    const save = saveGame(fresh(), new Rng(1), content);
    save.header.version = 9;
    for (const a of (save.body.state as GameState).areas) { delete (a.facilities as Partial<typeof a.facilities>).leisurePlaces; delete (a.facilities as Partial<typeof a.facilities>).culturePlaces; }
    const { state } = loadGame(save);
    expect(state.areas.every((a) => a.facilities.leisurePlaces === 0 && a.facilities.culturePlaces === 0)).toBe(true);
    expect(state.pops.every((g) => g.smallChildren === undefined)).toBe(true);
    month(state, 0);
    expect(state.pops.filter((g) => g.kind === 'villager').every((g) => (g.pupils ?? 0) > 0)).toBe(true);
    expect(POP_KINDS).toContain('skilled');
  });
});

/** public-servants.md §2: every state post has one employer, and officials are paid once. */
describe('who pays for state posts', () => {
  const { officials: _o, ...flat } = P.fiscal, old: SliceParams = { ...P, fiscal: flat };
  const O = P.fiscal.officials!;
  it('splits the state posts without losing or adding any', () => {
    const s = fresh();
    s.labour.organisations = { posts: [{ area: 1, posts: 700 }], waiting: 0 };
    const x = statePosts(s, P), jobs = s.labour.jobs.length ? s.labour.jobs : s.labour.baseJobs;
    expect(x.officials + x.services + x.organisations + x.other).toBe(jobs.reduce((n, r) => n + (r.sector === 'state' ? r.jobs : 0), 0));
    expect(x.organisations).toBe(700);
    expect(x.officials).toBeGreaterThan(0);
    expect(statePosts(s, old).officials).toBe(0);
  });
  it('charges the officials in place of the flat line, never beside it', () => {
    const s = fresh(), residents = s.pops.reduce((n, g) => n + g.stayedSixMonths, 0);
    expect(adminPerResident(s, old)).toBe(P.fiscal.admin_per_resident_month);
    const bill = residents * O.per_resident * (s.labour.wage.state + O.office_month * cityPrices(s));
    const flatBill = residents * P.fiscal.admin_per_resident_month * cityPrices(s);
    expect(Math.abs(baselineDue(s, P) - baselineDue(s, old) - (bill - flatBill))).toBeLessThanOrEqual(1);
    const doubled = { ...P, fiscal: { ...P.fiscal, admin_per_resident_month: 2 } };
    expect(baselineDue(s, doubled)).toBe(baselineDue(s, P));
  });
});
