/** traffic-and-logistics.md §3.2 and §8, step 3: the city's bus lines. */
import { describe, expect, it } from 'vitest';
import {
  PERIODS, Rng, SimValidationError, applyTurnAction, apartOf, busUpkeep, cloneState, createInitialState, createTickSteps, loadGame, moneyForProjects, playQuarters, policyNamed,
  roadClasses, roadJoins, runQuarter, saveFromJson, saveGame, saveToJson, trafficByCell, travelDistances, type GameState, type PlayerAction, type SliceParams,
} from '../src/index.js';
import { content, slice } from './fixtures.js';

const P = slice.params, T = P.traffic!, B = T.bus!, steps = createTickSteps(P, slice.tick), net = slice.tick.network!;
const start = playQuarters(createInitialState(slice.init), new Rng(1), steps, policyNamed('aggressive', P, 1, slice.tick), 12).quarterEnds.at(-1)!;
start.fiscal.balances.general += 2_000_000;             // this policy spends all it has
const answers = (s: GameState): PlayerAction[] => s.pendingCards.filter((c) => c.interrupting).map((c) => ({ type: 'answer_card', instance: c.id, option: c.options.at(-1)! }));
/** The road between two areas' old settlements, a stop every 700 m. */
const stops = (() => {
  const w = start.grid.width, roads = roadClasses(start, net), apart = apartOf(start);
  const near = (area: number) => { const p = start.traffic!.access.find((x) => x.area === area && x.zone === undefined)!.cell; const d = (c: number) => Math.abs((c % w) - (p % w)) + Math.abs(Math.floor(c / w) - Math.floor(p / w)); return [...roads.keys()].sort((a, b) => d(a) - d(b) || a - b)[0]!; };
  const from = near(2), to = near(5), prev = new Map([[from, -1]]);
  for (const c of prev.keys()) for (const n of roadJoins(roads, c, w, apart)) if (!prev.has(n)) prev.set(n, c);
  const path: number[] = []; for (let c = to; c >= 0; c = prev.get(c)!) path.push(c);
  const gap = Math.ceil(path.length / 11);
  return path.filter((_, i) => i === path.length - 1 || (i % gap === 0 && path.length - i > gap / 2));
})();
const open = (fleet: number, p: SliceParams = P) => { const s = cloneState(start); applyTurnAction(s, { type: 'create_bus_line', stops, fleet }, createTickSteps(p, slice.tick)); return s; };
/** The next quarter, one month at a time. */
const quarter = (s: GameState, p: SliceParams = P) => runQuarter(s, answers(s), new Rng(9), createTickSteps(p, slice.tick)).state;
const refusal = (s: GameState, a: PlayerAction) => { try { applyTurnAction(cloneState(s), a, steps); } catch (e) { return (e as SimValidationError).code; } return undefined; };

describe('opening and changing a line', () => {
  it('pays for the buses from money for projects, and their crews every month', () => {
    const s = open(4), paid = s.fiscal.ledger.filter((e) => e.ref === 'bus.1');
    expect(paid.reduce((n, e) => n + e.amount, 0)).toBe(-4 * B.price);
    expect(moneyForProjects(start, P) - moneyForProjects(s, P)).toBeGreaterThanOrEqual(4 * B.price);
    const due = s.fiscal.obligations.filter((o) => o.createdBy === 'buses');
    expect(due.map((o) => o.kind)).toEqual(['payroll', 'service']);
    expect(Math.abs(due.reduce((n, o) => n + o.perMonth, 0) - busUpkeep(s, P, 4))).toBeLessThanOrEqual(1);
  });
  it('keeps the buses of a line that shrinks or goes, and sends them out again for nothing', () => {
    const s = open(4), spent = s.fiscal.ledger.length;
    applyTurnAction(s, { type: 'edit_bus_line', line: 1, fleet: 1 }, steps);
    expect(s.buses!.spare).toBe(3);
    applyTurnAction(s, { type: 'remove_bus_line', line: 1 }, steps);
    expect(s.buses).toMatchObject({ spare: 4, lines: [] });
    expect(s.fiscal.obligations.some((o) => o.createdBy === 'buses')).toBe(false);
    applyTurnAction(s, { type: 'create_bus_line', stops, fleet: 4 }, steps);
    expect(s.buses).toMatchObject({ spare: 0, nextLineId: 3, lines: [{ id: 2, fleet: 4 }] });
    expect(s.fiscal.ledger.length).toBe(spent);
  });
  it('a stopped line costs nothing and keeps its buses', () => {
    const s = open(4);
    applyTurnAction(s, { type: 'edit_bus_line', line: 1, active: false }, steps);
    expect(s.buses).toMatchObject({ spare: 0, lines: [{ fleet: 4, active: false }] });
    expect(s.fiscal.obligations.some((o) => o.createdBy === 'buses')).toBe(false);
  });
  it('refuses with a reason the map can show', () => {
    const field = start.areas.find((a) => a.id === 2)!.cells.find((c) => !roadClasses(start, net).has(c))!;
    expect(refusal(start, { type: 'create_bus_line', stops: [stops[0]!], fleet: 1 })).toBe('bus_stops_count');
    expect(refusal(start, { type: 'create_bus_line', stops: [stops[0]!, stops[0]!], fleet: 1 })).toBe('bus_stops_count');
    expect(refusal(start, { type: 'create_bus_line', stops: [stops[0]!, field], fleet: 1 })).toBe('bus_stop_off_road');
    expect(refusal(start, { type: 'create_bus_line', stops, fleet: 0 })).toBe('bus_fleet_range');
    const poor = cloneState(start); poor.fiscal.balances.general = 0; poor.fiscal.balances.land = 0; poor.fiscal.balances.debt = 0;
    expect(refusal(poor, { type: 'create_bus_line', stops, fleet: 1 })).toBe('bus_money');
  });
});

describe('a month of service', () => {
  const plain = quarter(cloneState(start)), run = quarter(open(4)), month = run.traffic!.buses![0]!;
  it('makes as many trips as the buses and the round trip allow', () => {
    PERIODS.forEach((k, i) => {
      const minutes = T.hours_day[k] * T.days_month * 60;
      expect(month.runs[i]).toBe(Math.floor((4 * minutes) / month.cycle[i]!));
      expect(month.wait[i]).toBeCloseTo(minutes / (2 * month.runs[i]!), 2);
    });
    expect(month.path[0]).toBe(stops[0]);
    expect(month.path.at(-1)).toBe(stops.at(-1));
  });
  it('carries people who would have walked, cycled or taken a van, and takes their fares', () => {
    const riders = run.traffic!.commute.reduce((n, c) => n + (c.by.bus ?? 0), 0);
    expect(riders).toBeGreaterThan(100);
    expect(month.riders).toBeGreaterThan(0);
    expect(month.fares).toBeGreaterThan(month.riders * B.fare_base * B.ticket * 0.99);
    expect(run.fiscal.ledger.filter((e) => e.type === 'fare').at(-1)!.amount).toBe(month.fares);
    expect(run.traffic!.commute.every((c) => Math.abs(c.workers - c.by.walk - c.by.bike - c.by.ride - (c.by.bus ?? 0)) <= 2)).toBe(true);
  });
  it('puts the buses themselves on the road, full or empty', () => {
    const load = [...trafficByCell(run, P, 'peak').values()].reduce((n, c) => Math.max(n, c.byPurpose.bus), 0);
    expect(load).toBeCloseTo(month.runs[0]! * B.pcu, -1);
    expect([...trafficByCell(plain, P, 'peak').values()].every((c) => c.byPurpose.bus === 0)).toBe(true);
  });
  it('brings areas closer to each other', () => {
    expect(run.traffic!.saved!.length).toBeGreaterThan(0);
    const { saved: _, ...rest } = run.traffic!, before = travelDistances({ ...run, traffic: rest }, P, net, 'work'), after = travelDistances(run, P, net, 'work');
    const x = run.traffic!.saved!.find((q) => q.minutes[0]! > 0)!;
    expect(after.get(x.from)!.get(x.to)!).toBeLessThan(before.get(x.from)!.get(x.to)!);
  });
  it('never seats more than it has, and says who was left behind', () => {
    const small: SliceParams = { ...P, traffic: { ...T, bus: { ...B, seats: 5 } } }, m = quarter(open(1, small), small).traffic!.buses![0]!;
    expect(m.full).toBeLessThanOrEqual(1);
    expect(m.full).toBeGreaterThan(0.9);
    expect(m.refused).toBeGreaterThan(0);
  });
  it('stops running when no road joins its stops any more', () => {
    const s = open(2);
    s.buses!.lines[0]!.stops = [stops[0]!, start.areas.find((a) => a.id === 2)!.cells.find((c) => !roadClasses(start, net).has(c))!];
    expect(quarter(s).traffic!.buses![0]).toMatchObject({ severed: true, runs: [0, 0], riders: 0, fares: 0 });
  });
  it('leaves nothing behind in a city without buses', () => {
    expect(plain.buses).toBeUndefined();
    expect(plain.traffic!.buses).toBeUndefined();
    expect(plain.traffic!.saved).toBeUndefined();
    expect(plain.traffic!.commute.every((c) => c.by.bus === undefined)).toBe(true);
  });
  it('plays on the same from a save', () => {
    const back = loadGame(saveFromJson(saveToJson(saveGame(run, new Rng(9), content)))).state, a = quarter(back), b = quarter(run);
    expect([back.buses, back.traffic]).toEqual([run.buses, run.traffic]);
    expect([a.buses, a.traffic, a.fiscal]).toEqual([b.buses, b.traffic, b.fiscal]);
  });
});

describe('who has a bicycle', () => {
  it('the rest walk, so fewer cycle and the way to work is longer', () => {
    const { bike_share: _, ...all } = T, everyone = quarter(cloneState(start), { ...P, traffic: all }), some = quarter(cloneState(start));
    const mean = (s: GameState) => { const c = s.traffic!.commute, n = c.reduce((a, x) => a + x.workers, 0); return { bike: c.reduce((a, x) => a + x.by.bike, 0) / n, minutes: c.reduce((a, x) => a + x.minutes * x.workers, 0) / n }; };
    expect(mean(some).bike).toBeLessThan(mean(everyone).bike);
    expect(mean(some).minutes).toBeGreaterThan(mean(everyone).minutes);
  });
});
