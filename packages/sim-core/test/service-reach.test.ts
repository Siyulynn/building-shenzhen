/** needs-and-mood.md §7: where a school, clinic or hospital stands decides who comes, and a clinic moves into a finished block. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  Rng, catchment, cellsOfRuns, createInitialState, createTickSteps, facilityGain, hostCells, hostedCells, ownPlots, playQuarters, policyNamed,
  reachAt, sameService, serviceWays, travelDistances, validateParams, type GameState,
} from '../src/index.js';
import { fullSlice as slice } from './fixtures.js';

const P = slice.params, R = P.needs!.reach!, net = slice.tick.network;
let run: ReturnType<typeof playQuarters>, s: GameState;
beforeAll(() => {
  run = playQuarters(createInitialState(slice.init), new Rng(1), createTickSteps(P, slice.tick), policyNamed('historical_prologue', P, 1, slice.tick), 32);
  s = run.final;
});
const steps = (a: number, b: number) => Math.abs((a % s.grid.width) - (b % s.grid.width)) + Math.abs(Math.floor(a / s.grid.width) - Math.floor(b / s.grid.width));
const gain = (x: GameState, facility: string, cell: number) => facilityGain(x, P, facility, serviceWays(x, P, net)!.areaOf(cell)!, net, cell)!.people;

describe('how far people come', () => {
  it('everyone from close by, fewer from further, nobody from the edge on', () => {
    for (const r of Object.values(R)) {
      expect(reachAt(r!, 0)).toBe(1);
      expect(reachAt(r!, r!.best_km)).toBe(1);
      expect(reachAt(r!, (r!.best_km + r!.far_km) / 2)).toBeCloseTo(0.5);
      expect(reachAt(r!, r!.far_km)).toBe(0);
    }
  });
  it('a school far from the homes of its district serves fewer than one among them', () => {
    const ways = serviceWays(s, P, net)!, short = catchment(s, P, 'school', travelDistances(s, P, net, 'school'), ways).short;
    const homes = short.filter((x) => x.n > 0).sort((a, b) => b.n - a.n)[0]!.at, here = ways.homes[homes]!;
    const cells = Array.from(s.areas.find((a) => a.id === here.area)!.cells, (c) => [c, ways.km(homes, c)] as const).filter(([, km]) => Number.isFinite(km));
    const near = cells.reduce((m, x) => (x[1] < m[1] ? x : m)), far = cells.reduce((m, x) => (x[1] > m[1] ? x : m));
    expect(far[1]).toBeGreaterThan(near[1]);
    expect(gain(s, 'school', near[0])).toBeGreaterThanOrEqual(gain(s, 'school', far[0]));
  });
  it('a jam on the way makes the way longer, never shorter', () => {
    const free = structuredClone(s); free.traffic!.crossings.forEach((c) => { c.delay = c.delay.map(() => 0) as typeof c.delay; });
    const held = structuredClone(free); held.traffic!.crossings.forEach((c) => { c.delay = c.delay.map(() => 10) as typeof c.delay; });
    const a = serviceWays(free, P, net)!, b = serviceWays(held, P, net)!;
    let longer = 0;
    a.homes.forEach((_, i) => s.structures.filter((x) => x.facility).forEach((x) => {
      const was = a.km(i, x.cell), now = b.km(i, x.cell);
      if (!Number.isFinite(was)) return;
      expect(now).toBeGreaterThanOrEqual(was - 1e-9);
      if (now > was + 1e-9) longer++;
    }));
    if (free.traffic!.crossings.length) expect(longer).toBeGreaterThan(0);
  });
  it('is off without the reach params: people are counted by district, as before', () => {
    const { reach: _r, ...needs } = P.needs!;
    expect(serviceWays(s, { ...P, needs }, net)).toBeUndefined();
  });
  it('refuses a best distance past the farthest one', () => {
    expect(() => validateParams({ ...P, needs: { ...P.needs!, reach: { school: { best_km: 5, far_km: 5 } } } })).toThrow();
  });
});

describe('a clinic inside a block', () => {
  it('moves into a finished block, which keeps its homes and shops', () => {
    const clinics = s.structures.filter((x) => x.facility === 'clinic'), inside = hostedCells(s, P.works), hosts = hostCells(s);
    expect(clinics.filter((x) => inside.has(x.cell)).length).toBeGreaterThan(0);
    for (const c of inside) { expect(hosts.has(c)).toBe(true); expect((s.floor ?? []).some((r) => r.cell === c && r.m2 > 0)).toBe(true); }
    expect(s.structures.some((x) => x.facility !== 'clinic' && inside.has(x.cell))).toBe(false);
  });
  it('any other public building keeps its square to itself: nothing is prepared or built there', () => {
    const plots = ownPlots(s, P.works), built = new Set((s.floor ?? []).filter((r) => r.m2 > 0).map((r) => r.cell));
    expect(plots.size).toBeGreaterThan(10);
    const doubled = [...plots].filter((c) => built.has(c) || (cellsOfRuns(s.servicedLand, s.grid).includes(c)));
    expect(doubled).toEqual([]);
  });
});

describe('the scripted city', () => {
  it('has no row of clinics and hospitals, and no two schools side by side', () => {
    const gaps = (test: (f: string) => boolean) => {
      const cells = s.structures.filter((x) => x.facility && test(x.facility)).map((x) => x.cell);
      return cells.map((c) => Math.min(...cells.filter((d) => d !== c).map((d) => steps(c, d))));
    };
    expect(Math.min(...gaps((f) => sameService(f, 'clinic')))).toBeGreaterThan(3);
    expect(Math.min(...gaps((f) => f === 'school'))).toBeGreaterThan(1);
  });
});
