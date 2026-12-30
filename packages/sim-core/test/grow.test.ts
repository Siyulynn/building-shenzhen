/** needs-and-mood.md §7: a school or clinic is enlarged on its own plot. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  Rng, applyTurnAction, applyWorksAction, autoSite, canGrow, cloneState, createTickSteps, districtCover, liveOrder, loadGame, playQuarters, firstOption, runBureaus,
  saveFromJson, saveGame, validateParams, type GameState, type PlayerAction, type WorksContent,
} from '../src/index.js';
import { content, fullSlice as slice, readRepo } from './fixtures.js';

const P = slice.params, W = P.works!, steps = createTickSteps(P, slice.tick), base = W.facilities.school!;
const wc: WorksContent = { ...slice.tick, params: P, works: W, network: slice.tick.network! };
let saved: GameState;
const load = (year: string) => loadGame(saveFromJson((JSON.parse(readRepo(`data/saves/shenzhen-${year}-01-checkpoint.json`)) as { sim: string }).sim)).state;
beforeAll(() => { saved = load('1992'); });
const fresh = () => { const s = cloneState(saved); s.worksOrders = s.worksOrders.filter((o) => !liveOrder(o)); s.fiscal.balances.general += 50_000_000; return s; };
const xy = (s: GameState, c: number): [number, number] => [c % s.grid.width, Math.floor(c / s.grid.width)];
const on = (s: GameState, x: { cell: number; attach: number }, facility: string): PlayerAction => ({ type: 'place_structure', kind: 'facility', facility, cell: xy(s, x.cell), attach: xy(s, x.attach) });
const school = (s: GameState) => s.structures.find((x) => x.facility === 'school')!;
/** Finish the last order at once, by the construction step, with every crew. */
const finish = (s: GameState) => {
  const o = s.worksOrders.at(-1)!, build = steps.find((q) => q.name === 'construction')!;
  o.unitsDone = o.unitsTotal - 1; o.stage = 'working'; o.priority = 'high'; s.subStep = 1;
  for (let k = 0; k < 12 && liveOrder(o); k++) { build.run({ state: s, rng: new Rng(1), events: [] } as never); s.date++; }
  return o;
};

describe('enlarging a school', () => {
  it('is ordered by placing a school on it, and costs less than a new one', () => {
    const s = fresh(), x = school(s);
    applyWorksAction(s, wc, on(s, x, 'school'));
    const o = s.worksOrders.at(-1)!;
    expect(o.placement).toMatchObject({ cell: x.cell, attach: x.attach, grows: true, capacity: base.capacity });
    expect(o.unitsTotal).toBe(Math.round(base.units * base.grow!.cost));
    expect(o.budget).toBeCloseTo(base.yuan * base.grow!.cost * (o.price ?? 1), -1);
    expect(() => applyWorksAction(s, wc, on(s, x, 'school'))).toThrow(/full size or being enlarged/);
    expect(() => applyWorksAction(s, wc, on(s, x, 'clinic'))).toThrow(/already holds/);
  });
  it('adds one more school’s places, staff and costs to the same building, up to its limit', () => {
    const s = fresh(), x = school(s), area = s.areas.find((a) => a.cells.includes(x.cell))!, count = s.structures.length, places = area.facilities.schoolPlaces;
    for (let size = x.capacity / base.capacity; size < base.grow!.to; size++) {
      applyWorksAction(s, wc, on(s, x, 'school'));
      const o = finish(s);
      expect(o.stage).toBe('done');
      expect(school(s).capacity).toBe((size + 1) * base.capacity);
      const bills = s.fiscal.obligations.filter((q) => q.createdBy === `works.${o.id}`);
      expect(bills.find((q) => q.kind === 'payroll')!.perMonth).toBeCloseTo(base.staff! * s.labour.wage.state, 0);
      expect(bills.map((q) => q.kind).sort()).toEqual(['maintenance', 'payroll', 'service']);
    }
    expect(s.structures).toHaveLength(count);
    expect(school(s).id).toBe(x.id);
    expect(area.facilities.schoolPlaces - places).toBeCloseTo(school(s).capacity - x.capacity, 6);
    expect(canGrow(s, W, school(s))).toBe(false);
    expect(() => applyWorksAction(s, wc, on(s, x, 'school'))).toThrow(/full size/);
  });
  it('is still under way after saving and loading', () => {
    const s = load('1988');
    s.fiscal.balances.general += 50_000_000;
    applyWorksAction(s, wc, { ...on(s, school(s), 'school'), priority: 'high' } as PlayerAction);
    const again = loadGame(saveGame(s, new Rng(1), content)).state;
    expect(again.worksOrders.at(-1)).toEqual(s.worksOrders.at(-1));
    const end = playQuarters(again, new Rng(3), steps, firstOption, 3).final;
    expect(school(end).capacity).toBe(school(s).capacity + base.capacity);
  });
  it('is not for a police station or a hospital', () => {
    const s = fresh();
    for (const f of ['police_station', 'hospital']) {
      const x = s.structures.find((q) => q.facility === f)!;
      expect(canGrow(s, W, x)).toBe(false);
      expect(() => applyWorksAction(s, wc, on(s, x, f))).toThrow(/already holds/);
    }
  });
});

describe('who grows first', () => {
  it('one-click building and the bureaus enlarge a school or clinic before they start another', () => {
    const s = fresh(), clinics = s.structures.filter((x) => x.facility === 'clinic'), taken = new Set(clinics.map((x) => x.cell));
    const short = districtCover(s, slice.tick, P)!.health.filter((r) => clinics.some((c) => s.areas.find((a) => a.id === r.area)!.cells.includes(c.cell))).reduce((m, r) => (r.short > m.short ? r : m));
    const a = autoSite(s, slice.tick, P, 'clinic', short.area)!;
    expect(taken.has(a.cell[1] * s.grid.width + a.cell[0])).toBe(true);
    applyTurnAction(s, a, steps);
    expect(districtCover(s, slice.tick, P)!.health.find((r) => r.area === short.area)!.short).toBeLessThan(short.short);
    const b = fresh();
    b.policy.bureaus = { on: ['health'], reserveMonths: 0 };
    runBureaus(b, slice.tick, P, wc);
    expect(b.worksOrders.some((o) => o.bureau === 'health' && o.placement?.grows)).toBe(true);
  });
  it('has its limits checked', () => {
    for (const grow of [{ to: 0, cost: 0.8 }, { to: 2.5, cost: 0.8 }, { to: 3, cost: 0 }, { to: 3, cost: 1.2 }]) {
      expect(() => validateParams({ ...P, works: { ...W, facilities: { ...W.facilities, school: { ...base, grow } } } })).toThrow();
    }
  });
});
