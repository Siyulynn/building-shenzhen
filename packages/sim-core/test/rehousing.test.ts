/** needs-and-mood §16 (population-and-needs §5.3): another home in the city before leaving it. */
import { describe, expect, it } from 'vitest';
import { Rng, createInitialState, createTickSteps, isMigrant, moveHome, playQuarters, policyNamed, reachClasses, rehome, step,
  type GameState, type PopGroup, type SimEvent, type SliceParams } from '../src/index.js';
import { labourForce } from '../src/systems/common.js';
import { slice } from './fixtures.js';
import { checkPeople } from './invariants.js';

const P = slice.params, STEPS = createTickSteps(P, slice.tick);
/** Two quarters in: people have jobs and savings, and no card waits. */
const start = () => {
  const s = structuredClone(playQuarters(createInitialState(slice.init), new Rng(3), STEPS, policyNamed('historical_prologue', P, 3, slice.tick), 2).quarterEnds.at(-1)!);
  s.pendingCards = [];
  return s;
};
const jobs = (g: PopGroup) => Object.values(g.employed).reduce((a, b) => a + b, 0);
const group = (s: GameState, area: number, kind: PopGroup['kind'] = 'migrant_factory') => s.pops.find((g) => g.area === area && g.kind === kind)!;
const people = (s: GameState) => s.pops.reduce((n, g) => n + g.size, 0);
const purse = (s: GameState) => s.pops.reduce((n, g) => n + (g.living?.month.closing ?? 0), 0);
/** Many people in one area and plenty of beds in another. */
const crowd = (s: GameState, area: number, n: number, roomy?: { area: number; beds: number }) => {
  const g = group(s, area);
  g.size += n; g.present += n; g.stayedSixMonths += n;
  if (roomy) s.blocks.find((b) => b.area === roomy.area)!.cohorts.push({ era: 1979, use: 'dormitory', stage: 'completed', legality: 'permitted',
    m2: roomy.beds * P.housing.m2_per_bed.dormitory, archetype: 'dormitory' });
};
const month = (s: GameState, p: SliceParams = P) => {
  const r = step(s, [], new Rng(5), createTickSteps(p, slice.tick));
  if (r.status !== 'advanced') throw new Error(r.status);
  return r;
};
const moved = (events: SimEvent[]) => events.reduce((n, e) => n + (e.kind === 'move' ? (e.detail!.n as number) : 0), 0);
const capped = (events: SimEvent[]) => events.reduce((n, e) => n + (e.detail?.reason === 'crowding_cap' ? (e.detail.outflow as number) : 0), 0);

describe('moving home inside the city', () => {
  it('takes people, jobs, time in the city and savings along, and loses none', () => {
    const s = start(), g = group(s, 1), was = { people: people(s), purse: purse(s), jobs: s.pops.reduce((n, x) => n + jobs(x), 0) };
    expect(g.living!.month.closing).toBeGreaterThan(0);
    for (const n of [1, 7, g.size - 8]) expect(moveHome(s, g, 4, n, P)).toBe(n);
    expect(g.size).toBe(0);
    expect(people(s)).toBe(was.people);
    expect(purse(s)).toBe(was.purse);
    // whole workers on both sides: a move may cost one job to rounding, no more
    const kept = s.pops.reduce((n, x) => n + jobs(x), 0);
    expect(was.jobs - kept).toBeLessThanOrEqual(3);
    expect(s.labour.jobs.reduce((n, r) => n + r.filled, 0)).toBe(kept);
    for (const x of s.pops) {
      expect(x.size).toBe(x.stayedSixMonths + x.underSix.reduce((a, b) => a + b, 0));
      expect(jobs(x)).toBeLessThanOrEqual(labourForce(x, P));
      for (const sec of Object.keys(x.employed) as (keyof typeof x.employed)[]) {
        expect(s.labour.held.filter((h) => h.home === x.area && h.kind === x.kind && h.sector === sec).reduce((a, h) => a + h.n, 0)).toBe(x.employed[sec]);
      }
    }
  });

  it('people whose room is gone go to free rooms in another area before anyone leaves', () => {
    const s0 = start();
    crowd(s0, 1, 1500, { area: 7, beds: 3000 });
    s0.housing.find((m) => m.area === 7)!.rent = 0.1;            // few of them have work yet, so only a cheap room will do
    const r = month(s0), at = r.state.housing.find((m) => m.area === 7)!;
    checkPeople(s0, r.state, r.events);
    expect(moved(r.events)).toBeGreaterThan(500);
    expect(at.movedIn).toBeGreaterThan(500);
    expect(capped(r.events)).toBe(0);
  });
  it('without it they left the city at once', () => {
    const s0 = start(), { rehousing: _r, ...housing } = P.housing;
    crowd(s0, 1, 1500, { area: 7, beds: 3000 });
    const r = month(s0, { ...P, housing });
    expect(moved(r.events)).toBe(0);
    expect(capped(r.events)).toBeGreaterThan(500);
  });
  it('with no free room anywhere, they leave', () => {
    const s0 = start();
    for (const m of s0.housing) if (m.area !== 6) crowd(s0, m.area, 1500);
    const r = month(s0);
    checkPeople(s0, r.state, r.events);
    expect(moved(r.events)).toBe(0);
    expect(capped(r.events)).toBeGreaterThan(5000);
    expect(r.state.housing.reduce((n, m) => n + (m.leftNoRoom ?? 0), 0)).toBeGreaterThanOrEqual(capped(r.events));
  });

  const seek = (change: (s: GameState) => void, forced = true, classes?: Map<number, number>) => {
    const s = start();
    s.housing.find((m) => m.area === 7)!.beds.rental = 3000;
    change(s);
    const g = group(s, 1), events: SimEvent[] = [];
    const left = rehome({ state: s, events } as never, 'housing', [{ g, n: 50, forced }], classes ?? reachClasses(s, slice.tick.network), P);
    return { moved: moved(events), left: left.reduce((n, x) => n + x.n, 0) };
  };
  it('a room must be joined by road and affordable', () => {
    expect(seek(() => {})).toEqual({ moved: 50, left: 0 });
    const s = start(), apart = new Map(s.housing.map((m) => [m.area, m.area]));
    expect(seek(() => {}, true, apart)).toEqual({ moved: 0, left: 50 });
    expect(seek((x) => { for (const m of x.housing) m.rent = 50; })).toEqual({ moved: 0, left: 50 });
  });
  it('people pushed out by crowding only move somewhere clearly less crowded', () => {
    // home has spare beds of its own here, so nowhere is roomier by enough
    expect(seek((s) => { s.housing.find((m) => m.area === 1)!.beds.rental = 5000; }, false)).toEqual({ moved: 0, left: 50 });
    expect(seek((s) => { s.housing.find((m) => m.area === 1)!.beds.rental = 80; }, false)).toEqual({ moved: 50, left: 0 });
  });

  it.each(['historical_prologue', 'aggressive', 'cautious'])('%s: every month adds up', (policy) => {
    let before: GameState | undefined, moves = 0;
    const steps = STEPS.map((st, i) => ({ ...st, run: (ctx: Parameters<typeof st.run>[0]) => {
      if (i === 0) before = structuredClone(ctx.state);
      st.run(ctx);
      if (st.name === 'statistics') { checkPeople(before!, ctx.state, ctx.events); moves += moved(ctx.events); }
    } }));
    playQuarters(createInitialState(slice.init), new Rng(1), steps, policyNamed(policy, P, 1, slice.tick), slice.init.scenario.turns);
    expect(moves).toBeGreaterThan(0);
    expect(before!.pops.some((g) => isMigrant(g.kind))).toBe(true);
  });
});
