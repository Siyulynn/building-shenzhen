/** needs-and-mood.md §3, §4: families are born, grow up, move in and out, and live in flats the city pays for. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  FLAT_KINDS, POP_KINDS, Rng, households, applyZoneAction, createInitialState, createTickSteps, flatBeds, lifeStages, loadGame, policyNamed, publicPosts,
  saveGame, type DecisionPolicy, type GameState, type PlayerAction, type SimEvent, type SliceParams,
} from '../src/index.js';
import { playQuarters } from '../src/index.js';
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
const still: SliceParams = { ...P, households: { ...P.households!, families: { ...F, birth_month: 0, death_month: 0, unemployment_push: 0 } } };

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

describe('a save from before families', () => {
  it('loads, and its children start from the shares', () => {
    const save = saveGame(fresh(), new Rng(1), content);
    save.header.version = 9;
    const { state } = loadGame(save);
    expect(state.pops.every((g) => g.smallChildren === undefined)).toBe(true);
    month(state, 0);
    expect(state.pops.filter((g) => g.kind === 'villager').every((g) => (g.pupils ?? 0) > 0)).toBe(true);
    expect(POP_KINDS).toContain('skilled');
  });
});
