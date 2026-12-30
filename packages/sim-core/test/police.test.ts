/** public-servants.md §3: basic police everyone gets and the city always pays, and stations that look after the people around them. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  Rng, catchment, cloneState, createInitialState, createTickSteps, facilityGain, firstOption, loadGame, playQuarters, policyNamed, safetyPressure, saveGame,
  saveFromJson, scoreNeeds, serviceWays, travelDistances, validateParams, type GameState,
} from '../src/index.js';
import { content, fullSlice as slice, readRepo } from './fixtures.js';

const P = slice.params, N = P.needs!, net = slice.tick.network;
let s: GameState;
/** The scripted city's own save of January 1992: a test further on checks that its stations are there. */
beforeAll(() => { s = loadGame(saveFromJson((JSON.parse(readRepo('data/saves/shenzhen-1992-01-checkpoint.json')) as { sim: string }).sim)).state; });
const bare = () => {
  const x = cloneState(s);
  x.structures = x.structures.filter((f) => f.facility !== 'police_station');
  for (const a of x.areas) a.facilities.policePosts = 0;
  for (const o of x.needs!.start) o.safety = 0;
  x.fiscal.austerity = 0;
  return x;
};
const cover = (x: GameState) => catchment(x, P, 'safety', travelDistances(x, P, net, 'leisure'), serviceWays(x, P, net)).ratio;
const judge = (x: GameState) => { scoreNeeds(P, net)({ state: x, events: [] } as unknown as Parameters<ReturnType<typeof scoreNeeds>>[0]); return x; };

describe('the basic police', () => {
  it('cover the same share everywhere with no station, and less once the city stops paying in full', () => {
    const x = bare();
    for (const r of cover(x).values()) expect(r).toBeCloseTo(N.safety.basic_cover, 9);
    x.fiscal.austerity = 0.2;
    for (const r of cover(x).values()) expect(r).toBeCloseTo(N.safety.basic_cover * 0.8, 9);
  });
  it('are paid for by a city that never builds a station', () => {
    const idle = (perHead: number) => {
      const q = { ...P, fiscal: { ...P.fiscal, police_per_present_month: perHead } };
      return playQuarters(createInitialState(slice.init), new Rng(1), createTickSteps(q, slice.tick), firstOption, 2).final;
    };
    const paid = (x: GameState) => -x.fiscal.ledger.filter((e) => e.type === 'obligation').reduce((n, e) => n + e.amount, 0);
    const now = idle(P.fiscal.police_per_present_month), free = idle(0);
    expect(now.structures.some((f) => f.facility === 'police_station')).toBe(false);
    expect(paid(now)).toBeGreaterThan(paid(free));
  });
});

describe('a station', () => {
  it('raises safety most where it stands', () => {
    const x = bare(), ways = serviceWays(x, P, net)!, before = cover(x);
    const home = [...ways.homes].sort((a, b) => (x.areas.find((q) => q.id === a.area)!.cells.length) - (x.areas.find((q) => q.id === b.area)!.cells.length))[0]!;
    x.structures.push({ ...s.structures.find((f) => f.facility === 'police_station')!, id: 99999, cell: home.cell, area: home.area } as GameState['structures'][number]);
    x.areas.find((a) => a.id === home.area)!.facilities.policePosts = P.works!.facilities.police_station!.capacity;
    const rise = [...cover(x)].map(([a, r]) => [a, r - before.get(a)!] as const);
    const here = rise.find(([a]) => a === home.area)![1];
    expect(here).toBeGreaterThan(0.05);
    for (const [, up] of rise) expect(up).toBeGreaterThanOrEqual(-1e-9);
    expect(Math.min(...rise.map(([, up]) => up))).toBeLessThan(here / 4);
  });
  it('is worth the people it would look after, up to its capacity', () => {
    const x = bare(), home = serviceWays(x, P, net)!.homes[0]!, gain = facilityGain(x, P, 'police_station', home.area, net, home.cell)!;
    expect(gain.need).toBe('safety');
    expect(gain.people).toBeGreaterThan(0);
    expect(gain.people).toBeLessThanOrEqual(P.works!.facilities.police_station!.capacity);
  });
  it('is something the scripted city builds', () => {
    expect(s.structures.filter((f) => f.facility === 'police_station').length).toBeGreaterThan(0);
  });
});

describe('what safety asks for', () => {
  it('rises with crowding and illegal floor, and not with where people come from', () => {
    const area = s.areas.find((a) => a.access === 'playable')!.id, was = safetyPressure(s, P, area);
    const crowded = cloneState(s); crowded.housing.find((h) => h.area === area)!.crowding = 3;
    expect(safetyPressure(crowded, P, area)).toBeGreaterThan(was);
    const illegal = cloneState(s); illegal.areas.find((a) => a.id === area)!.illegalFloorShare = 1;
    expect(safetyPressure(illegal, P, area)).toBeGreaterThan(was);
    expect(Object.keys(N.safety.pressure).sort()).toEqual(['crowding', 'idle', 'illegal']);
  });
  it('is judged between 0 and 1, and is never what a group misses most', () => {
    for (const g of judge(cloneState(s)).pops) if (g.needs?.safety !== undefined) { expect(g.needs.safety).toBeGreaterThanOrEqual(0); expect(g.needs.safety).toBeLessThanOrEqual(1); }
    for (const w of Object.values(N.weights)) expect(w.safety).toBeLessThan(N.matters_from);
  });
  it('refuses basic police who cover everything', () => {
    expect(() => validateParams({ ...P, needs: { ...N, safety: { ...N.safety, basic_cover: 1 } } })).toThrow('basic_cover');
  });
});

it('a save from before the stations loads, with the basic police alone', () => {
  const old = saveGame(cloneState(s), new Rng(1), content);
  old.header.version = 20;
  for (const x of (old.body.state as GameState).needs!.start) delete (x as Partial<typeof x>).safety;
  expect(loadGame(old).state.needs!.start.every((x) => x.safety === 0)).toBe(true);
});
