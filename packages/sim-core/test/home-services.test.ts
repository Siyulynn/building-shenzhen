/** needs-and-mood.md §18: a family block that brings its own school and clinic. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  Rng, applyTurnAction, applyWorksAction, applyZoneAction, cellsOfRuns, cloneState, createTickSteps, estateLevy, estateNeeds, liveOrder, loadGame, netLand, ownPlots, payEstate, runEstates,
  saveFromJson, validateParams, type GameState, type WorksContent, type Zone,
} from '../src/index.js';
import { fullSlice as slice, readRepo } from './fixtures.js';

const P = slice.params, W = P.works!, E = P.households!.families!.estates!, steps = createTickSteps(P, slice.tick);
const wc: WorksContent = { ...slice.tick, params: P, works: W, network: slice.tick.network! };
let saved: GameState;
beforeAll(() => { saved = loadGame(saveFromJson((JSON.parse(readRepo('data/saves/shenzhen-1992-01-checkpoint.json')) as { sim: string }).sim)).state; });
const flats = (s: GameState, z: Zone) => s.blocks.reduce((n, b) => n + b.cohorts.reduce((k, c) => k + (c.zone === z.id && c.archetype === 'state_flats' ? c.m2 : 0), 0), 0);
/** The 1992 city with no public buildings, and its family block with the most flats switched on. */
const fresh = (): { s: GameState; z: Zone } => {
  const s = cloneState(saved);
  s.worksOrders = s.worksOrders.filter((o) => !liveOrder(o));
  s.structures = s.structures.filter((x) => x.kind !== 'facility');
  const z = s.zones.filter((q) => q.housing === 'family' && !q.sale && !q.owner).sort((a, b) => flats(s, b) - flats(s, a))[0]!;
  applyZoneAction(s, { type: 'edit_zone', zone: z.id, services: true }, () => true);
  return { s, z: s.zones.find((q) => q.id === z.id)! };
};
const run = (s: GameState) => runEstates(s, slice.tick, P, wc);
/** Leave a corner of the block empty, so that it still has room for a school. */
const clear = (s: GameState, z: Zone, keep = 4) => { const c = new Set(cellsOfRuns(z.runs, s.grid).slice(keep)); s.floor = s.floor!.filter((r) => !c.has(r.cell)); };
const finish = (s: GameState, id: number) => {
  const o = s.worksOrders.find((q) => q.id === id)!, build = steps.find((q) => q.name === 'construction')!;
  o.unitsDone = o.unitsTotal - 1; o.stage = 'working'; o.priority = 'high'; s.subStep = 1;
  for (let k = 0; k < 12 && liveOrder(o); k++) { build.run({ state: s, rng: new Rng(1), events: [] } as never); s.date++; }
  return o;
};

describe('a block that brings its own services', () => {
  it('is only a family block, and is set when it is drawn or later', () => {
    const { s, z } = fresh();
    expect(z.services).toEqual({ on: true, fund: 0, plots: [] });
    const dorm = s.zones.find((q) => q.use === 'residential' && q.housing !== 'family' && !q.owner && !q.protected)!, before = JSON.stringify(dorm);
    expect(() => applyZoneAction(s, { type: 'edit_zone', zone: dorm.id, services: true }, () => true)).toThrow(/only a family block/);
    expect(JSON.stringify(dorm)).toBe(before);
  });
  it('takes a share on top of the flats’ price, until the fund holds the next school and clinic', () => {
    const { s, z } = fresh();
    expect(estateLevy(s, P, z)).toBe(E.levy);
    const paid = payEstate(s, P, z, 1000);
    expect(paid).toBeGreaterThan(0);
    expect(z.services!.fund).toBe(paid);
    z.services!.fund = estateNeeds(s, P, z).reduce((n, x) => n + x.yuan, 0);
    expect(payEstate(s, P, z, 1000)).toBe(0);
    z.services!.fund = 0; z.services!.on = false;
    expect(payEstate(s, P, z, 1000)).toBe(0);
  });
  it('keeps a roadside plot in the block, where nothing else can be built', () => {
    const { s, z } = fresh();
    clear(s, z); run(s);
    const [plot] = z.services!.plots;
    expect(z.services!.plots).toHaveLength(1);
    expect(cellsOfRuns(z.runs, s.grid)).toContain(plot);
    expect(ownPlots(s, W).has(plot!)).toBe(true);
    expect(netLand(s, wc.network)(plot!)).toBe(0);
    run(s);
    expect(z.services!.plots).toEqual([plot]);
    expect(s.worksOrders.filter(liveOrder)).toHaveLength(0);        // no money yet
  });
  it('orders a school and a clinic from the fund, at no cost to the city, and then makes them bigger', () => {
    const { s, z } = fresh();
    clear(s, z); z.services!.fund = 50_000_000;
    const needs = estateNeeds(s, P, z), money = s.fiscal.balances.general;
    run(s); run(s);
    const live = s.worksOrders.filter(liveOrder);
    expect(live.map((o) => o.placement!.facility).sort()).toEqual(['clinic', 'school']);
    expect(live.every((o) => o.budget === 0 && o.estate! > 0)).toBe(true);
    expect(50_000_000 - z.services!.fund).toBe(live.reduce((n, o) => n + o.estate!, 0));
    expect(live.reduce((n, o) => n + o.estate!, 0)).toBe(needs.reduce((n, x) => n + x.yuan, 0));
    expect(s.fiscal.balances.general).toBe(money);
    const school = finish(s, live.find((o) => o.placement!.facility === 'school')!.id);
    expect(school).toMatchObject({ stage: 'done', spent: 0 });
    // the city staffs and keeps up what it did not pay for
    expect(s.fiscal.obligations.filter((q) => q.createdBy === `works.${school.id}`).map((q) => q.kind).sort()).toEqual(['maintenance', 'payroll', 'service']);
    run(s);
    expect(s.worksOrders.filter(liveOrder).find((o) => o.placement!.facility === 'school')?.placement).toMatchObject({ cell: school.placement!.cell, grows: true });
  });
  it('puts the money back when an order is cancelled before work starts', () => {
    const { s, z } = fresh();
    clear(s, z); z.services!.fund = 50_000_000; run(s);
    applyWorksAction(s, wc, { type: 'cancel_works', order: s.worksOrders.at(-1)!.id });
    expect(z.services!.fund).toBe(50_000_000);
  });
  it('frees an unused plot when it is switched off, and keeps the fund', () => {
    const { s, z } = fresh();
    clear(s, z); z.services!.fund = 1000; run(s);
    applyTurnAction(s, { type: 'edit_zone', zone: z.id, services: false }, steps);
    expect(s.zones.find((q) => q.id === z.id)!.services).toEqual({ on: false, fund: 1000, plots: [] });
  });
  it('leaves the fund with the old part when a block is split, and drops it with the homes', () => {
    const { s, z } = fresh();
    clear(s, z); z.services!.fund = 1000; run(s);
    const plot = z.services!.plots[0]!, w = s.grid.width, run1 = [Math.floor(plot / w), plot % w, plot % w] as [number, number, number], had = new Set(s.zones.map((q) => q.id));
    applyTurnAction(s, { type: 'change_use', zone: z.id, use: 'commercial', runs: [run1] }, steps);
    const part = s.zones.find((q) => !had.has(q.id))!;
    expect(part.services).toBeUndefined();
    expect(s.zones.find((q) => q.id === z.id)!.services).toEqual({ on: true, fund: 1000, plots: [] });
    applyTurnAction(s, { type: 'change_use', zone: z.id, use: 'commercial' }, steps);
    expect(s.zones.find((q) => q.id === z.id)!.services).toBeUndefined();
  });
  it('needs a share between nothing and all', () => {
    const bad = structuredClone(P); bad.households!.families!.estates!.levy = 1.2;
    expect(() => validateParams(bad)).toThrow(/estates/);
  });
});
