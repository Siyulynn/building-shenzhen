/** traffic-and-logistics.md §8, step 1: journeys on the real roads, shown and not yet felt. */
import { describe, expect, it } from 'vitest';
import {
  ROAD_CLASSES, Rng, LAND_COVER_CLASSES, areaDistances, bikeSlowness, cloneState, deliveryShare, lateLoss, roadClasses, setRoadClass, travelDistances, workScore, TRIP_PURPOSES, accessPoints, assign, createInitialState, createTickSteps, freightContent, loadGame, playQuarters, policyNamed,
  roadGraph, saveFromJson, saveGame, saveToJson, slowness, spread, trafficByCell, type Flow, type GameState, type RoadClass, type SliceParams,
} from '../src/index.js';
import { content, slice } from './fixtures.js';

const P = slice.params, T = P.traffic!, W = 20;
const off: SliceParams = { ...P }; delete off.traffic;
const { felt: F, ...quiet } = T, shown: SliceParams = { ...P, traffic: quiet };   // step 1 alone
const play = (p: SliceParams, policy: string, quarters: number) =>
  playQuarters(createInitialState(slice.init), new Rng(1), createTickSteps(p, slice.tick), policyNamed(policy, p, 1, slice.tick), quarters).quarterEnds.at(-1)!;
const without = (s: GameState) => { const { traffic: _, ...rest } = s; return rest; };
const run = play(P, 'historical_prologue', 12);
const at = (x: number, y: number) => y * W + x;
const roads = (cells: readonly number[], k: RoadClass = 'street') => new Map(cells.map((c) => [c, k]));
const line = (x0: number, x1: number, y: number) => Array.from({ length: x1 - x0 + 1 }, (_, i) => at(x0 + i, y));
const none = (links: number) => TRIP_PURPOSES.map(() => new Float64Array(links));

describe('the road graph', () => {
  it('keeps crossings, ends, class changes and stops, and joins everything between into stretches', () => {
    const cross = roads([...line(0, 8, 5), at(4, 3), at(4, 4), at(4, 6)]);
    cross.set(at(7, 5), 'avenue'); cross.set(at(8, 5), 'avenue');
    const g = roadGraph(cross, W, undefined, [at(2, 5)]);
    expect(g.cells).toEqual([at(4, 3), at(0, 5), at(2, 5), at(4, 5), at(6, 5), at(7, 5), at(8, 5), at(4, 6)].sort((a, b) => a - b));
    expect(g.degree[g.at.get(at(4, 5))!]).toBe(4);
    expect(new Set(g.stretches.flatMap((x) => x.cells))).toEqual(new Set(cross.keys()));
    expect(g.stretches.find((x) => x.cells.includes(at(6, 5)) && x.cells.includes(at(7, 5)))!.class).toBe('street');   // the narrower of the two
  });
  it('does not join roads kept apart', () => {
    const g = roadGraph(roads(line(0, 3, 5)), W, new Set([2 * at(1, 5)]), []);
    expect(g.stretches).toHaveLength(2);
  });
  it('gives a ring with no crossing one node', () => {
    const ring = [...line(1, 3, 1), ...line(1, 3, 3), at(1, 2), at(3, 2)];
    expect(roadGraph(roads(ring), W, undefined, []).cells).toEqual([at(1, 1)]);
  });
});

describe('assignment', () => {
  // two equal ways round a ring between opposite corners, and twice what one of them can carry
  const ring = [...line(1, 5, 1), ...line(1, 5, 5), ...[2, 3, 4].flatMap((y) => [at(1, y), at(5, y)])];
  const g = roadGraph(roads(ring), W, undefined, [at(1, 1), at(5, 5)]);
  const hours = 100, flow = (from: number, to: number): Flow[] => [{ from, to, purpose: 0, pcu: 2 * T.capacity_pcu_hour.street * hours }];
  const shares = (passes: number) => { const x = assign(g, { ...T, passes }, hours, flow(0, 1), none(4)); return [x.load[0]![0]!, x.load[0]![2]!].map((v) => v / (2 * T.capacity_pcu_hour.street * hours)); };
  it('splits twin roads 60 to 40 after five passes and evenly after twenty', () => {
    expect(shares(5).map((x) => +x.toFixed(6)).sort()).toEqual([0.4, 0.6]);
    expect(shares(20).map((x) => +x.toFixed(6))).toEqual([0.5, 0.5]);
  });
  it('leaves fixed loads where they are and counts them in the delay', () => {
    const fixed = none(4); fixed[0]![0] = T.capacity_pcu_hour.street * hours;
    const x = assign(g, T, hours, [], fixed);
    expect(x.load[0]![0]).toBe(fixed[0]![0]);
    expect(x.slow[0]).toBeCloseTo(1 + T.delay.alpha);
    expect(x.slow[1]).toBe(1);
  });
  it('slows no further past the cap', () => { expect(slowness(100, 1, T.delay)).toBe(slowness(T.delay.vc_max, 1, T.delay)); });
  it('a wider road is quicker under the same load', () => {
    const time = (k: RoadClass) => assign(roadGraph(roads(line(0, 9, 5), k), W, undefined, []), T, hours, flow(0, 1), none(2)).minutes(0, 1);
    expect(time('avenue')).toBeLessThan(time('street'));
    expect(time('street')).toBeLessThan(time('track'));
  });
});

describe('spreading people over homes and jobs', () => {
  it('keeps everyone, fills jobs in proportion, and puts people nearer their work', () => {
    const from = new Map([[0, 1], [1, 1]]), to = new Map([[0, 3], [1, 3]]);
    const pairs = spread(100, from, to, (a, b) => (a === b ? 1 : 0.2));
    expect(pairs.reduce((n, x) => n + x.n, 0)).toBeCloseTo(100);
    expect(pairs.filter((x) => x.b === 0).reduce((n, x) => n + x.n, 0)).toBeCloseTo(50);
    expect(pairs.find((x) => x.a === 0 && x.b === 0)!.n).toBeGreaterThan(pairs.find((x) => x.a === 0 && x.b === 1)!.n);
  });
  it('says so when no way joins them', () => { expect(spread(10, new Map([[0, 1]]), new Map([[1, 1]]), () => 0)).toEqual([]); });
});

describe('a month of traffic in the slice', () => {
  it('changes nothing else in the city while it is only shown', () => {
    expect(without(play(shown, 'historical_prologue', 12))).toEqual(play(off, 'historical_prologue', 12));
    expect(without(play(shown, 'aggressive', 10))).toEqual(play(off, 'aggressive', 10));
  }, 60_000);
  it('sends every worker to work or says no road leads there', () => {
    const t = run.traffic!, held = (area: number) => run.labour.held.filter((h) => h.home === area).reduce((n, h) => n + h.n, 0);
    for (const c of t.commute) {
      // step 5 matched them; the month's moves come after it, so a home may have changed hands since but not its count
      expect(Math.abs(c.workers + c.cutOff - held(c.area))).toBeLessThanOrEqual(1);
      expect(Math.abs(c.by.walk + c.by.bike + c.by.ride - c.workers)).toBeLessThanOrEqual(2);
      if (c.workers) expect(c.minutes).toBeGreaterThan(0);
    }
  });
  it('loads every stretch with finite, non-negative traffic, and lorries both ways', () => {
    const t = run.traffic!;
    expect(t.roads.length).toBeGreaterThan(20);
    for (const r of t.roads) { expect(ROAD_CLASSES).toContain(r.class); for (const x of [...r.pcu.flat(2), ...r.slow.flat()]) expect(Number.isFinite(x) && x >= 0).toBe(true); }
    const goods = TRIP_PURPOSES.indexOf('goods'), total = (dir: number) => t.roads.reduce((n, r) => n + r.pcu[1]![dir]![goods]!, 0);
    expect(total(0) + total(1)).toBeGreaterThan(0);
  });
  it('fills the rush hour more than the rest of the day, and people more than goods', () => {
    const peak = trafficByCell(run, P, 'peak'), rest = trafficByCell(run, P, 'off_peak');
    const top = (m: typeof peak) => Math.max(...[...m.values()].map((x) => x.ratio));
    expect(top(peak)).toBeGreaterThan(top(rest));
    for (const x of [...peak.values(), ...rest.values()]) expect(TRIP_PURPOSES.reduce((n, q) => n + x.byPurpose[q], 0)).toBe(x.pcu);
  });
  it('sending every lorry off peak leaves the rush hour to everyone else', () => {
    const goods = (share: number) => { const q = { ...P, traffic: { ...T, peak_share: { ...T.peak_share, goods: share } } }; return play(q, 'historical_prologue', 6).traffic!; };
    const load = (t: NonNullable<GameState['traffic']>) => t.roads.flatMap((r) => r.pcu[0]!.map((d) => d[TRIP_PURPOSES.indexOf('goods')]!)).reduce((a, b) => a + b, 0);
    expect(load(goods(1))).toBeGreaterThan(0);
    expect(load(goods(0))).toBe(0);
  }, 60_000);
  it('never moves a place journeys start from when the city around it grows', () => {
    const fc = freightContent(P, slice.tick.network, slice.tick.gateways)!, was = play(P, 'historical_prologue', 5).traffic!.access;
    const now = new Map(run.traffic!.access.map((x) => [x.id, x]));
    for (const x of was) expect(now.get(x.id)).toEqual(x);
    expect(accessPoints(run, fc)).toEqual({ access: run.traffic!.access, nextAccessId: run.traffic!.nextAccessId });
  });
  it('plays on the same after a save and a load', () => {
    const rng = new Rng(3), back = loadGame(saveFromJson(saveToJson(saveGame(run, rng, content))));
    expect(back.state.traffic).toEqual(run.traffic);
    const go = (s: GameState, r: Rng) => playQuarters(s, r, createTickSteps(P, slice.tick), policyNamed('historical_prologue', P, 1, slice.tick), 2).final.traffic;
    expect(go(back.state, back.rng)).toEqual(go(run, rng));
  });
});

describe('what travel does to the city (step 2)', () => {
  const labourOf = (p: SliceParams) => createTickSteps(p, slice.tick).find((x) => x.name === 'labour')!;
  const travelOf = (p: SliceParams) => createTickSteps(p, slice.tick).find((x) => x.name === 'needs')!;
  const go = (s: GameState, st: { run(c: any): void }) => { const x = cloneState(s); st.run({ state: x, events: [], rng: new Rng(5).stream('test'), raise: () => { throw new Error('no card'); } }); return x; };
  /** Every road as slow as it gets, or free. */
  const jam = (s: GameState, slow: number, delay: number) => { const x = cloneState(s); x.traffic!.roads = x.traffic!.roads.map((r) => ({ ...r, slow: r.slow.map((d) => d.map(() => slow)) })); x.traffic!.crossings = x.traffic!.crossings.map((c) => ({ ...c, delay: c.delay.map(() => delay) })); return x; };
  const away = (s: GameState) => s.labour.held.filter((h) => h.home !== h.area).reduce((n, h) => n + h.n, 0);

  it('measures free roads by their length, and jammed ones as longer, never slower than pushing the bicycle', () => {
    const N = slice.tick.network, free = jam(run, 1, T.crossing.delay_min), full = jam(run, 21, T.crossing.delay_min);
    const km = areaDistances(run, N), a = travelDistances(free, P, N, 'work'), b = travelDistances(full, P, N, 'work'), most = T.speed_kmh.bike / T.speed_kmh.walk;
    let pairs = 0;
    for (const [from, row] of km) for (const [to, d] of row) if (to !== from) { pairs++; expect(a.get(from)!.get(to)).toBeCloseTo(d); expect(b.get(from)!.get(to)).toBeCloseTo(d * most); }
    expect(pairs).toBeGreaterThan(5);
    expect(bikeSlowness(1.5, T)).toBe(1.5);
  });
  it('conserves workers and never fills a post twice, jammed or not', () => {
    for (const s of [run, jam(run, 21, 6)]) {
      const x = go(s, labourOf(P));
      for (const r of x.labour.jobs) {
        expect(r.filled).toBeLessThanOrEqual(r.jobs);
        expect(x.labour.held.filter((h) => h.area === r.area && h.sector === r.sector).reduce((n, h) => n + h.n, 0)).toBe(r.filled);
      }
      for (const g of x.pops) expect(Object.values(g.employed).reduce((n, k) => n + k, 0)).toBeLessThanOrEqual(g.size);
    }
  });
  it('makes people give up jobs the jams have put out of reach', () => {
    const near = { ...P, traffic: { ...T, felt: { ...F!, budget_min: 20 } } };
    expect(away(run)).toBeGreaterThan(0);
    expect(away(go(jam(run, 21, 6), labourOf(near)))).toBeLessThan(away(go(jam(run, 1, 0.3), labourOf(near))));
  });
  it('takes a job no road leads to away before anyone is paid', () => {
    const x = cloneState(run), h = x.labour.held.find((q) => q.home !== q.area)!;
    h.area = 6; h.sector = 'services';                           // Huangbeiling: no road at all
    const y = go(x, labourOf(P));
    expect(y.labour.held.some((q) => q.home !== 6 && q.area === 6)).toBe(false);
  });
  it('tires people whose way to work is long', () => {
    const g = run.pops.find((q) => q.kind === 'urban_resident' && q.needs)!, at = (minutes: number) => { const x = cloneState(run); x.traffic!.commute = x.traffic!.commute.map((c) => ({ ...c, minutes })); return workScore(x, g, P); };
    expect(at(F!.tired_from_min)).toBeCloseTo(at(5));
    expect(at(F!.tired_from_min + 10)).toBeCloseTo(at(5) * (1 - 10 * F!.tired_per_min));
    expect(at(500)).toBeCloseTo(at(5) * (1 - F!.tired_max));
  });
  it('costs firms goods and working time in a jam, and widening the jammed road wins them back', () => {
    // the historical city jams at the old town by 1983; the same month with that road wide
    const busy = play(P, 'historical_prologue', 17), wide = cloneState(busy), classes = roadClasses(busy, slice.tick.network!);
    for (const c of classes.keys()) setRoadClass(wide, c, 'avenue');
    const a = go(busy, travelOf(P)).traffic!, b = go(wide, travelOf(P)).traffic!;
    const late = (t: typeof a) => Math.max(0, ...t.late.map((x) => x.minutes)), held = (t: typeof a) => Math.min(1, ...t.delivery.map((x) => x.share));
    expect(late(a)).toBeGreaterThan(1.2); expect(late(b)).toBeLessThan(late(a) / 3);
    expect(held(a)).toBeLessThan(0.95); expect(held(b)).toBeGreaterThan(held(a));
    const worst = a.late.reduce((x, y) => (y.minutes > x.minutes ? y : x));
    expect(lateLoss(a, T, worst.area)).toBeCloseTo(Math.min(F!.late_max, F!.late_per_min * worst.minutes));
    expect(lateLoss(a, quiet, worst.area)).toBe(0);
    const d = a.delivery[0]!, at = a.access.find((x) => x.id === d.at)!;
    expect(deliveryShare(a, at.area!, at.zone, d.gateway)).toBe(d.share);
    expect(deliveryShare(undefined, 1, undefined, d.gateway)).toBe(1);
  }, 60_000);
  it('never walks across water: with none but wet land off the roads, more workers are cut off', () => {
    const lc = slice.tick.landcover!, wet = { ...lc, classOf: lc.classOf.slice().fill(LAND_COVER_CLASSES.indexOf('water')) };
    const cut = (landcover: typeof lc) => go(run, createTickSteps(P, { ...slice.tick, landcover }).find((x) => x.name === 'needs')!).traffic!.commute.reduce((n, c) => n + c.cutOff, 0);
    expect(cut(wet)).toBeGreaterThan(cut(lc));
  });
});
