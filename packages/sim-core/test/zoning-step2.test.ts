/**
 * zoning-and-redevelopment.md, step 2: a denser plan and its paid upgrade, a block's shape, and parks the player lays out.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  HIGH_INTENSITY_KEY, Rng, applyTurnAction, cellsOfRuns, createTickSteps, developableLand, landTiers, loadGame, orderMonth, parkCells, post,
  previewWorks, runsOfCells, saveFromJson, saveGame, saveToJson, serviceCapacity, setLandTier, spatialViews, zoneBuiltM2, zoneRoomM2,
  type GameState, type PlayerAction, type WorksContent, type WorksOrder,
} from '../src/index.js';
import { play } from '../../../apps/cli/src/slice.js';
import { UNGATED, content, params, slice } from './fixtures.js';

const G = params.growth!, W = params.works!, STEPS = createTickSteps(params, UNGATED);
const g = { network: UNGATED.network!, ...(UNGATED.buildable ? { buildable: UNGATED.buildable } : {}) };
const wc: WorksContent = { params, works: W, ...g, landcover: UNGATED.landcover! };
const copy = (s: GameState) => loadGame(saveFromJson(saveToJson(saveGame(s, new Rng(1), content)))).state;
const apply = (s: GameState, a: PlayerAction) => applyTurnAction(s, a, STEPS);
const zone = (s: GameState, id: number) => s.zones.find((z) => z.id === id)!;
const cellsOf = (s: GameState, id: number) => cellsOfRuns(zone(s, id).runs, s.grid);
const room = (s: GameState, id: number) => zoneRoomM2(s, zone(s, id), developableLand(s, g, G).get(id)!, G);
const last = (s: GameState): WorksOrder => s.worksOrders.at(-1)!;
/** Work an order to its end with money and crews to spare. */
function finish(s: GameState, o: WorksOrder): void {
  post(s, 'grant', 'general', 50_000_000, 'test.fund');
  for (let k = 0; k < 200 && (o.stage === 'queued' || o.stage === 'working'); k++) orderMonth(s, wc).work(o, 100_000, []);
}

let base: GameState;                                       // the scripted city in January 1984
let built: number;                                         // its standard factory block with the most floor
beforeAll(() => {
  base = play(slice, { policy: 'historical_prologue', seed: 1, quarters: 18 }).final;
  built = base.zones.filter((z) => z.use === 'industrial' && !z.intensity).sort((a, b) => zoneBuiltM2(base, b.id) - zoneBuiltM2(base, a.id))[0]!.id;
});
/** The same city with that block prepared and planned at low, so it has a step up that needs no avenue. */
const atLow = (): GameState => {
  const s = copy(base), z = zone(s, built);
  z.intensity = 'low';
  setLandTier(s, cellsOf(s, built), 'low');
  return s;
};

describe('making a block denser', () => {
  it('is free as a plan and adds no room until the ground is upgraded', () => {
    const s = atLow(), before = room(s, built), firms = s.firms.length, money = { ...s.fiscal.balances }, orders = s.worksOrders.length;
    apply(s, { type: 'edit_zone', zone: built, intensity: 'standard' });
    expect([room(s, built), s.firms.length, s.fiscal.balances, s.worksOrders.length]).toEqual([before, firms, money, orders]);
  });

  it('costs the step between the two tiers, more under buildings, and the old room stays usable meanwhile', () => {
    const s = atLow(), before = room(s, built);
    apply(s, { type: 'edit_zone', zone: built, intensity: 'standard' });
    const owed = s.fiscal.obligations.filter((o) => o.kind === 'compensation').length;
    apply(s, { type: 'commit_works', zone: built, upgrade: true });
    const o = last(s), I = G.intensity!;
    expect(o).toMatchObject({ kind: 'service', upgrade: true, zone: built });
    expect(o.rateFactor ?? 1).toBeCloseTo((I.standard.formation_cost - I.low.formation_cost) / (I.standard.formation_work - I.low.formation_work));
    expect(s.fiscal.obligations.filter((x) => x.kind === 'compensation')).toHaveLength(owed);     // the land is already the city's
    const stands = new Set(s.floor!.map((r) => r.cell));
    const works = s.cellWorks.filter((w) => w.order === o.id), under = works.filter((w) => stands.has(w.cell)), empty = works.filter((w) => !stands.has(w.cell));
    expect(under.length).toBeGreaterThan(0);
    if (empty.length) expect(Math.max(...under.map((w) => w.workTotal))).toBeGreaterThan(Math.min(...empty.map((w) => w.workTotal)));
    expect(room(s, built)).toBe(before);
    finish(s, o);
    expect(o.stage).toBe('done');
    expect(cellsOf(s, built).some((c) => landTiers(s).has(c) && works.some((w) => w.cell === c))).toBe(false);
    expect(room(s, built)).toBeGreaterThan(before);
    expect(() => apply(s, { type: 'commit_works', zone: built, upgrade: true })).toThrow(/already prepared/);
  });

  it('gives nothing back for a lower plan, and charges nothing to return to what the ground was prepared for', () => {
    const s = copy(base), before = room(s, built);
    apply(s, { type: 'edit_zone', zone: built, intensity: 'low' });
    expect(room(s, built)).toBeLessThanOrEqual(before);
    apply(s, { type: 'edit_zone', zone: built, intensity: 'standard' });
    expect(room(s, built)).toBe(before);
    expect(() => apply(s, { type: 'commit_works', zone: built, upgrade: true })).toThrow(/already prepared/);
  });

  it('still needs its unlock and an avenue to go high', () => {
    const s = copy(base);
    s.events.unlocked = s.events.unlocked.filter((k) => k !== HIGH_INTENSITY_KEY);
    expect(() => apply(s, { type: 'edit_zone', zone: built, intensity: 'high' })).toThrow(/not available yet/);
  });

  it('cancels cleanly: the ground keeps its old tier and the save loads', () => {
    const s = atLow(), before = room(s, built);
    apply(s, { type: 'edit_zone', zone: built, intensity: 'standard' });
    apply(s, { type: 'commit_works', zone: built, upgrade: true });
    apply(s, { type: 'cancel_works', order: last(s).id });
    expect(room(copy(s), built)).toBe(before);
    apply(s, { type: 'commit_works', zone: built, upgrade: true });
    expect(last(s).stage).toBe('queued');
  });
});

describe('changing the shape of a block', () => {
  it('keeps every hectare with a building in it', () => {
    const s = copy(base), full = s.floor!.find((r) => r.zone === built)!.cell;
    expect(() => apply(s, { type: 'edit_zone', zone: built, remove: runsOfCells([full], s.grid.width) })).toThrow(/has a building/);
    const bare = s.zones.flatMap((z) => cellsOf(s, z.id).filter((c) => !z.protected && z.cellCount > 1 && !s.floor!.some((r) => r.cell === c)).map((c) => ({ z, c })))[0]!;
    const n = bare.z.cellCount;
    apply(s, { type: 'edit_zone', zone: bare.z.id, remove: runsOfCells([bare.c], s.grid.width) });
    expect(zone(s, bare.z.id).cellCount).toBe(n - 1);
  });

  it('never turns a block into a park or a park into a block', () => {
    const s = copy(base);
    expect(() => apply(s, { type: 'edit_zone', zone: built, use: 'park' })).toThrow(/block of its own/);
  });
});

describe('parks', () => {
  const LIZHI = slice.tick.landmarks!.find((x) => x.id === 'lizhi-park')!;
  const EVENTS = STEPS.find((x) => x.name === 'events')!;
  const fire = (s: GameState) => EVENTS.run({ state: s, rng: new Rng(7).stream('events'), events: [],
    raise: (c) => { const inst = { ...c, id: `${c.card}@t`, raisedAt: s.date }; s.pendingCards.push(inst); return inst; } });
  /** The scripted city in January 1982, with the tool just opened and its own park not drawn yet. */
  let early: GameState;
  beforeAll(() => { early = play(slice, { policy: 'historical_prologue', seed: 1, quarters: 12 }).final; });
  /** The orchard drawn as a park, on whatever of it is still free. */
  const drawn = () => {
    const s = copy(early), taken = new Set(s.zones.flatMap((z) => cellsOf(s, z.id)));
    const cells = LIZHI.cells.filter((c) => !taken.has(c)).sort((a, b) => a - b);
    expect(cells.length).toBeGreaterThan(12);
    apply(s, { type: 'create_zone', use: 'park', runs: runsOfCells(cells, s.grid.width) });
    return { s, id: s.zones.at(-1)!.id, cells };
  };
  const leisure = (s: GameState) => [...serviceCapacity(s, params, 'leisure').values()].reduce((a, b) => a + b, 0);

  it('plans one for nothing, and a plan serves nobody', () => {
    const { s } = drawn();
    expect(s.fiscal.obligations.length === early.fiscal.obligations.length && s.worksOrders.length === early.worksOrders.length).toBe(true);
    expect(s.fiscal.balances).toEqual(early.fiscal.balances);
    expect(leisure(s)).toBe(leisure(early));
  });

  it('opens it hectare by hectare, with visitors, upkeep and no building land', () => {
    const { s, id, cells } = drawn();
    apply(s, { type: 'commit_works', zone: id });
    const o = last(s), n = s.cellWorks.filter((w) => w.order === o.id).length, served = JSON.stringify(s.servicedLand);
    expect(o).toMatchObject({ park: true, unitsTotal: n * W.park!.units_per_cell });
    // one entrance is enough, however deep the park
    expect(cells.some((c) => spatialViews(s, g.network).frontage.has(c))).toBe(true);
    const before = s.fiscal.obligations.length;
    finish(s, o);
    expect(o.stage).toBe('done');
    expect(parkCells(s).size).toBe(n);
    expect(leisure(s) - leisure(early)).toBeGreaterThan(0);
    expect(s.fiscal.obligations.slice(before).map((x) => x.kind)).toEqual(expect.arrayContaining(['payroll', 'service', 'maintenance']));
    expect(JSON.stringify(s.servicedLand)).toBe(served);
    expect(() => apply(s, { type: 'commit_works', zone: id })).toThrow(/no cells left/);
    expect(parkCells(copy(s))).toEqual(parkCells(s));
  });

  it('stays a park whatever happens to the plan', () => {
    const { s, id } = drawn();
    apply(s, { type: 'commit_works', zone: id });
    finish(s, last(s));
    const open = [...parkCells(s)], serves = leisure(s), one = runsOfCells([open[0]!], s.grid.width);
    expect(() => apply(s, { type: 'edit_zone', zone: id, remove: one })).toThrow(/open park/);
    apply(s, { type: 'remove_zone', zone: id });
    expect(leisure(s)).toBe(serves);
    expect(() => apply(s, { type: 'create_zone', use: 'industrial', runs: one })).toThrow(/open park/);
  });

  it('waits for an entrance when no road reaches it', () => {
    const s = copy(early), { frontage } = spatialViews(s, g.network), W0 = s.grid.width, roads = new Set([...s.roads, ...g.network.routes.flatMap((r) => r.cells)]);
    const taken = new Set(s.zones.flatMap((z) => cellsOf(s, z.id)));
    const far = [...UNGATED.buildable!.cells].find((c) => !taken.has(c) && !frontage.has(c) && s.areas.some((a) => a.access === 'playable' && a.cells.includes(c))
      && ![-3, -2, -1, 0, 1, 2, 3].some((dy) => [-3, -2, -1, 0, 1, 2, 3].some((dx) => roads.has(c + dy * W0 + dx))))!;
    apply(s, { type: 'create_zone', use: 'park', runs: runsOfCells([far], W0) });
    apply(s, { type: 'commit_works', zone: s.zones.at(-1)!.id });
    expect(orderMonth(s, wc).usable(last(s))).toBe(0);
  });

  it('is priced by the preview before anything is ordered', () => {
    const { s, id } = drawn();
    const p = previewWorks(s, W, [{ type: 'commit_works', zone: id }], apply, UNGATED.landcover, UNGATED.network);
    expect(p.ok && p.orders[0]!.budget).toBeGreaterThan(0);
    expect(s.worksOrders).toEqual(early.worksOrders);
  });

  it('brings the name and the province’s goodwill when it opens on most of the orchard, and only once', () => {
    const { s, id } = drawn();
    s.pendingCards = [];
    fire(s);
    expect(s.events.fired.some((f) => f.id === 'event.lizhi_park_opens')).toBe(false);
    apply(s, { type: 'commit_works', zone: id });
    finish(s, last(s));
    s.date += 1;
    const standing = s.leadership.leaders.map((l) => l.standing);
    fire(s);
    expect(zone(s, id).name).toEqual({ kind: 'custom', zh: '荔枝公园', en: 'Lizhi Park' });
    expect(s.leadership.leaders.map((l) => l.standing)).toEqual(standing.map((x) => Math.min(100, x + params.events['event.lizhi_park_opens']!.standing!)));
    expect(s.events.modifiers?.filter((m) => m.source === 'event.lizhi_park_opens')).toHaveLength(1);
    s.date += 1;
    fire(s);
    expect(s.events.fired.filter((f) => f.id === 'event.lizhi_park_opens')).toHaveLength(1);
  });
});
