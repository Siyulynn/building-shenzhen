/**
 * zoning-and-redevelopment.md, step 3: a new plan for a built block or part of it, and paying its factories to move so
 * their halls become shops.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  Rng, applyTurnAction, cellsOfRuns, conversionQuote, createTickSteps, loadGame, moneyForProjects, placedSupply, runsOfCells, saveFromJson,
  saveGame, saveToJson, step, zoneBuiltM2, type GameState, type PlayerAction, type WorksContent,
} from '../src/index.js';
import { loadSlice, play } from '../../../apps/cli/src/slice.js';

const slice = loadSlice(), { params, content } = slice, tick = { ...slice.tick, gates: [] };
const STEPS = createTickSteps(params, tick);
const wc: WorksContent = { params, works: params.works!, network: tick.network!, ...(tick.buildable ? { buildable: tick.buildable } : {}) };
const copy = (s: GameState) => loadGame(saveFromJson(saveToJson(saveGame(s, new Rng(1), content)))).state;
const apply = (s: GameState, a: PlayerAction) => applyTurnAction(s, a, STEPS);
const zone = (s: GameState, id: number) => s.zones.find((z) => z.id === id)!;
const cellsOf = (s: GameState, id: number) => cellsOfRuns(zone(s, id).runs, s.grid);
const stock = (s: GameState, archetype: string) => s.blocks.flatMap((b) => b.cohorts).filter((c) => c.archetype === archetype && c.stage !== 'demolished').reduce((n, c) => n + c.m2, 0);
const records = (s: GameState, use: string) => (s.floor ?? []).filter((r) => r.use === use).reduce((n, r) => n + r.m2, 0);
const months = (s: GameState, n: number) => {
  const rng = new Rng(3);
  for (let k = 0; k < n && !s.ended;) {
    const r = step(s, s.pendingCards.map((c) => ({ type: 'answer_card' as const, instance: c.id, option: c.options.at(-1)! })), rng, STEPS);
    if (r.state.date > s.date) k += r.state.date - s.date;
    s = r.state;
  }
  return s;
};

let base: GameState, id: number;       // the scripted city in October 1986, and its factory block with the most floor
beforeAll(() => {
  base = play(slice, { policy: 'historical_prologue', seed: 1, quarters: 31 }).final;
  id = base.zones.filter((z) => z.use === 'industrial').sort((a, b) => zoneBuiltM2(base, b.id) - zoneBuiltM2(base, a.id))[0]!.id;
});
/** The part of the block with the first few built hectares. */
const part = (s: GameState, n = 4) => {
  const built = new Set((s.floor ?? []).filter((r) => r.use === 'factory' && !r.building).map((r) => r.cell));
  return cellsOf(s, id).filter((c) => built.has(c)).slice(0, n).sort((a, b) => a - b);
};
const runs = (s: GameState, cells: readonly number[]) => runsOfCells(cells, s.grid.width);

describe('a new plan', () => {
  it('leaves every building, firm and yuan where it was', () => {
    const s = copy(base), built = zoneBuiltM2(s, id);
    apply(s, { type: 'change_use', zone: id, use: 'commercial' });
    expect(zone(s, id).use).toBe('commercial');
    expect([zoneBuiltM2(s, id), s.firms, s.blocks, s.fiscal.obligations.length]).toEqual([built, base.firms, base.blocks, base.fiscal.obligations.length]);
  });

  it('tells family flats from worker rooms, and drops the difference with the use', () => {
    const s = copy(base);
    apply(s, { type: 'change_use', zone: id, use: 'residential', housing: 'family' });
    expect(zone(s, id).housing).toBe('family');
    expect(() => apply(s, { type: 'change_use', zone: id, use: 'residential', housing: 'family' })).toThrow(/already/);
    apply(s, { type: 'change_use', zone: id, use: 'residential' });
    expect(zone(s, id).housing).toBeUndefined();
    expect(() => apply(s, { type: 'change_use', zone: id, use: 'commercial', housing: 'family' })).toThrow();
  });

  it('refuses parks, civic land, protected sites and a change to nothing', () => {
    const s = copy(base), before = JSON.stringify(s);
    expect(() => apply(s, { type: 'change_use', zone: id, use: 'industrial' })).toThrow(/already/);
    expect(() => apply(s, { type: 'change_use', zone: id, use: 'park' })).toThrow();
    expect(() => apply(s, { type: 'change_use', zone: id, use: 'civic' })).toThrow();
    expect(() => apply(s, { type: 'change_use', zone: s.zones.find((z) => z.use === 'park')!.id, use: 'commercial' })).toThrow();
    expect(() => apply(s, { type: 'change_use', zone: s.zones.find((z) => z.protected)!.id, use: 'commercial' })).toThrow();
    expect(JSON.stringify(s)).toBe(before);
  });
});

describe('splitting a built block', () => {
  it('takes the land with what stands on it, and counts every square metre once', () => {
    const s = copy(base), cells = part(s, 6), all = s.zones.reduce((n, z) => n + zoneBuiltM2(s, z.id), 0), size = zone(s, id).cellCount;
    const onPart = s.floor!.filter((r) => cells.includes(r.cell)).reduce((n, r) => n + r.m2, 0);
    apply(s, { type: 'change_use', zone: id, use: 'industrial', runs: runs(s, cells) });
    const made = s.zones.at(-1)!;
    expect([made.cellCount, zone(s, id).cellCount]).toEqual([6, size - 6]);
    expect(zoneBuiltM2(s, made.id)).toBeCloseTo(onPart);
    expect(s.zones.reduce((n, z) => n + zoneBuiltM2(s, z.id), 0)).toBeCloseTo(all);
    expect(s.firms.some((f) => f.zone === made.id)).toBe(true);
    // a firm draws its power where it stands: the same firms ask for the same power
    const draw = (q: GameState) => [...placedSupply(q, wc, () => true).values()].reduce((n, x) => n + x.power, 0);
    expect(draw(s)).toBeCloseTo(draw(base), -1);
  });

  it('moves independent builders\' floor with its hectare', () => {
    const s = copy(base), z = s.zones.filter((q) => q.use === 'commercial' && !q.intensity).sort((a, b) => zoneBuiltM2(s, b.id) - zoneBuiltM2(s, a.id))[0]!;
    const cells = cellsOf(s, z.id).filter((c) => s.floor!.some((r) => r.cell === c)).slice(0, 2), shops = stock(s, 'shop_market');
    const moved = s.floor!.filter((r) => r.firm === undefined && cells.includes(r.cell)).reduce((n, r) => n + r.m2, 0);
    apply(s, { type: 'change_use', zone: z.id, use: 'commercial', runs: runs(s, cells) });
    const made = s.zones.at(-1)!.id;
    expect(s.blocks.flatMap((b) => b.cohorts).filter((c) => c.zone === made).reduce((n, c) => n + c.m2, 0)).toBeCloseTo(moved);
    expect(stock(s, 'shop_market')).toBeCloseTo(shops);
  });

  it('refuses cells of another block and the whole of its own', () => {
    const s = copy(base), other = s.zones.find((z) => z.id !== id)!;
    expect(() => apply(s, { type: 'change_use', zone: id, use: 'commercial', runs: other.runs })).toThrow(/hold/);
    expect(() => apply(s, { type: 'change_use', zone: id, use: 'commercial', runs: zone(s, id).runs })).toThrow(/part/);
  });
});

describe('turning factories into shops', () => {
  const change = (s: GameState, cells = part(s)): PlayerAction => ({ type: 'change_use', zone: id, use: 'commercial', runs: runs(s, cells), convert: true });

  it('keeps the floor, moves the firms, frees the rooms and bills the city', () => {
    const s = copy(base), money = { ...s.fiscal.balances }, [halls, shops, rooms] = ['standard_factory', 'shop_market', 'dormitory'].map((k) => stock(s, k));
    const made = s.nextZoneId;
    apply(s, change(s));
    const moved = s.firms.filter((f) => base.firms.find((b) => b.id === f.id)!.opens !== f.opens), m2 = moved.reduce((n, f) => n + f.floorM2, 0);
    expect(moved.length).toBeGreaterThan(0);
    expect(moved.every((f) => f.opens === undefined && f.dormM2 === 0 && zone(s, f.zone!).use === 'industrial' && f.area === zone(s, f.zone!).area)).toBe(true);
    // the old halls count once, as shops being fitted out; the new ones are under construction
    expect(stock(s, 'shop_market')).toBeCloseTo(shops! + m2);
    expect(stock(s, 'standard_factory')).toBeCloseTo(halls!);
    expect(stock(s, 'dormitory')).toBeCloseTo(rooms!);
    expect(records(s, 'shop')).toBeCloseTo(records(base, 'shop') + m2);
    expect(records(s, 'dormitory')).toBeCloseTo(records(base, 'dormitory'));
    const owed = s.fiscal.obligations.filter((o) => o.createdBy === `change_use.${made}`);
    expect(owed).toHaveLength(1);
    expect(owed[0]!.perMonth).toBeGreaterThan(m2 * params.works!.convert!.move_yuan_per_m2 * 0.9);
    expect(s.fiscal.balances).toEqual(money);                 // due next month
    expect(s.firms.length).toBe(base.firms.length);
  });

  it('quotes what it then does, and changes nothing by quoting', () => {
    const s = copy(base);
    apply(s, { type: 'change_use', zone: id, use: 'commercial', runs: runs(s, part(s)) });
    const made = s.zones.at(-1)!.id, before = JSON.stringify(s), q = conversionQuote(s, made, wc)!;
    expect(JSON.stringify(s)).toBe(before);
    expect(q.queueMonths).toBeGreaterThan(q.shopMonths);      // October 1986: the builders have a queue
    expect(q.to.reduce((n, x) => n + x.firms, 0)).toBe(q.firms);
    apply(s, { type: 'change_use', zone: made, use: 'commercial', convert: true });
    expect(s.fiscal.obligations.at(-1)!.perMonth).toBe(q.yuan);
    expect(s.firms.filter((f) => f.zone === made && f.sector === 'factory' && f.opens !== undefined)).toEqual([]);
    expect(() => apply(s, { type: 'change_use', zone: made, use: 'commercial', convert: true })).toThrow(/no open factory/);
  });

  it('opens the shops and the moved factories again', () => {
    const s = copy(base), at = s.date;
    apply(s, change(s, part(s, 1)));
    const made = s.zones.at(-1)!.id, moved = s.firms.filter((f) => f.opens === undefined && base.firms.find((b) => b.id === f.id)!.opens !== undefined).map((f) => f.id);
    const later = months(s, 18);
    expect(later.date).toBeGreaterThan(at + 6);
    expect(later.blocks.flatMap((b) => b.cohorts).some((c) => c.zone === made && c.archetype === 'shop_market' && c.stage === 'completed')).toBe(true);
    expect(later.floor!.some((r) => r.zone === made && r.use === 'shop' && !r.building)).toBe(true);
    const back = later.firms.filter((f) => moved.includes(f.id));
    expect(back.filter((f) => f.opens !== undefined).length).toBeGreaterThan(moved.length / 2);
    for (const f of back) expect(later.floor!.filter((r) => r.firm === f.id).reduce((n, r) => n + r.m2, 0)).toBeCloseTo(f.floorM2);
  }, 60_000);

  it('moves nobody when there is no factory land for them, and leaves the state alone', () => {
    const s = copy(base);
    for (const z of s.zones) if (z.use === 'industrial' && z.id !== id) z.use = 'reserve';
    const work = copy(s), before = JSON.stringify(s.firms);
    expect(() => apply(work, { type: 'change_use', zone: id, use: 'commercial', convert: true })).toThrow(/more prepared factory land/);
    expect(JSON.stringify(s.firms)).toBe(before);
  });

  it('doesn\'t restart a tax holiday', () => {
    const s = copy(base), cell = part(s, 1), firm = s.floor!.find((r) => r.cell === cell[0] && r.firm !== undefined && r.use === 'factory')!.firm!;
    const f = s.firms.find((q) => q.id === firm)!;
    f.opens = s.date - 5;
    f.terms = { taxHolidayMonths: 12 };
    apply(s, change(s, cell));
    expect(f.terms.taxHolidayMonths).toBe(7);
  });

  it('survives a save, and plays on the same from it', () => {
    const s = copy(base);
    apply(s, change(s));
    const a = months(copy(s), 3), b = months(s, 3);
    expect(saveToJson(saveGame(a, new Rng(1), content))).toBe(saveToJson(saveGame(b, new Rng(1), content)));
    expect(Number.isFinite(moneyForProjects(a, params))).toBe(true);
  });
});
