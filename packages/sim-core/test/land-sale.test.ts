/** zoning-and-redevelopment.md §3.4: selling prepared, empty land by agreement or at an auction, from December 1987. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  Rng, SimValidationError, addServicedLand, applyTurnAction, cellsOfRuns, cloneState, createTickSteps, gateRefusal, landQuote, loadGame, lotRuns, officeCapM2, saleCells, saveFromJson,
  saveGame, saveToJson, step, suggestLot, zoneBuiltM2, zoneLandM2, netLand, type GameState, type LandSaleContent, type PlayerAction,
} from '../src/index.js';
import { loadSlice, play } from '../../../apps/cli/src/slice.js';

const slice = loadSlice(), { params, content } = slice, STEPS = createTickSteps(params, slice.tick);
const w: LandSaleContent = { params, network: slice.tick.network!, ...(slice.tick.buildable ? { buildable: slice.tick.buildable } : {}) };
const copy = (s: GameState, version?: number) => {
  if (version === undefined) return cloneState(s);
  const save = saveFromJson(saveToJson(saveGame(s, new Rng(1), content)));
  return loadGame({ ...save, header: { ...save.header, version } }).state;
};
const apply = (s: GameState, a: PlayerAction) => applyTurnAction(s, a, STEPS);
const month = (s: GameState, seed = 3) => {
  const r = step(s, s.pendingCards.map((c) => ({ type: 'answer_card' as const, instance: c.id, option: c.options.at(-1)! })), new Rng(seed), STEPS);
  if (r.status !== 'advanced') throw new Error(r.status);
  return r.state;
};
const zone = (s: GameState, id: number) => s.zones.find((z) => z.id === id)!;
const code = (f: () => void): string | undefined => { try { f(); } catch (e) { return e instanceof SimValidationError ? e.code : String(e); } return undefined; };
const premiums = (s: GameState) => s.fiscal.ledger.filter((e) => e.type === 'land_sale').reduce((n, e) => n + e.amount, 0);

let base: GameState, shops: number, homes: number;            // the scripted city of January 1988
beforeAll(() => {
  base = play(slice, { policy: 'historical_prologue', seed: 1, quarters: 36 }).final;
  // the script leaves no homes to sell by then: make its housing land ready in full, as a player could
  for (const z of base.zones) if (z.use === 'residential') addServicedLand(base, z.runs);
  const most = (use: string) => base.zones.filter((z) => z.use === use)
    .sort((a, b) => suggestLot(base, b, w, 2).length - suggestLot(base, a, w, 2).length || saleCells(base, b, w).length - saleCells(base, a, w).length)[0]!.id;
  shops = most('commercial'); homes = most('residential');
});
const lot = (s: GameState, id: number, n: number) => suggestLot(s, zone(s, id), w, n);
const sell = (s: GameState, id: number, mode: 'agreed' | 'auction', n = 1) => apply(s, { type: 'sell_land', zone: id, mode, runs: lotRuns(s, lot(s, id, n)) });
/** Families short of flats, so developers have someone to sell to. */
const needy = (s: GameState, waiting = 80000) => { s.housing.find((m) => m.area === zone(s, homes).area)!.waiting = waiting; return s; };

describe('who may sell, and what', () => {
  it('opens with the first land auction, for older saves too', () => {
    expect(base.events.unlocked).toContain('land.sales');
    const s = copy(base);
    s.events.unlocked = s.events.unlocked.filter((k) => k !== 'land.sales');
    const a: PlayerAction = { type: 'sell_land', zone: shops, mode: 'agreed', runs: lotRuns(s, lot(s, shops, 1)) };
    expect(gateRefusal(s, slice.tick.gates!, a)).toMatch(/Selling land/);
    expect(copy(s, 15).events.unlocked).toContain('land.sales');
    s.events.fired = s.events.fired.filter((f) => f.id !== 'event.land_auction');
    expect(copy(s, 15).events.unlocked).not.toContain('land.sales');
  });

  it('takes only empty, prepared land in one piece, up to five hectares, for shops or homes', () => {
    const s = copy(base), z = zone(s, shops), free = saleCells(s, z, w), built = cellsOfRuns(z.runs, s.grid).find((c) => !free.includes(c))!;
    const at = (cells: number[], id = shops) => code(() => apply(copy(base), { type: 'sell_land', zone: id, mode: 'agreed', runs: lotRuns(s, cells) }));
    expect(at([built])).toBe('lot_not_empty');
    const apart = free.find((c) => { const d = Math.abs(c - free[0]!); return d > 1 && d !== s.grid.width; })!;
    expect(at([free[0]!, apart])).toBe('lot_in_pieces');
    const factory = s.zones.find((q) => q.use === 'industrial')!;
    expect(at(cellsOfRuns(factory.runs, s.grid).slice(0, 1), factory.id)).toBe('lot_not_empty');
    const z2 = s.zones.map((q) => ({ q, inner: saleCells(s, q, w).filter((c) => code(() => apply(copy(base), { type: 'sell_land', zone: q.id, mode: 'auction', runs: lotRuns(s, [c]) })) === 'lot_no_road') })).find((x) => x.inner.length);
    expect(z2).toBeDefined();                                  // land behind the front row needs the front row
    const big = cellsOfRuns(z.runs, s.grid).slice(0, 6);
    expect(at(big)).toBe('lot_too_big');
  });
});

describe('the price', () => {
  it('costs and changes nothing to read', () => {
    const s = copy(base), before = saveToJson(saveGame(s, new Rng(1), content));
    landQuote(s, shops, lot(s, shops, 1), w);
    expect(saveToJson(saveGame(s, new Rng(1), content))).toBe(before);
  });

  it('is near the 1987 record where builders want the land', () => {
    const q = landQuote(base, shops, lot(base, shops, 1), w)!;
    expect(q.demand).toBe(1);
    expect(q.fail).toBeLessThan(0.01);
    const agreed = params.land_sale!.agreed_yuan_per_m2;
    expect(q.agreed / 1e4).toBeGreaterThan(agreed * 0.8); expect(q.agreed / 1e4).toBeLessThan(agreed * 1.6);
    expect(q.opening).toBeGreaterThan(q.agreed); expect(q.low).toBeGreaterThan(q.opening); expect(q.high).toBeGreaterThan(q.low);
  });

  it('falls with the free land builders can use instead', () => {
    const s = needy(copy(base), 56000), cells = lot(s, homes, 1), before = landQuote(s, homes, cells, w)!;
    needy(s, 10000);
    const after = landQuote(s, homes, cells, w)!;
    expect(before.demand).toBeLessThan(1);
    expect(after.high).toBeLessThan(before.high);
    expect(after.fail).toBeGreaterThan(before.fail);
    expect(after.agreed).toBe(before.agreed);
  });

  it('never passes what buyers have to spend in a year', () => {
    const q = landQuote(base, shops, lot(base, shops, 3), w)!;
    expect(q.purse).toBe(Math.floor(base.history.gdp.slice(-12).reduce((a, b) => a + b, 0) * params.land_sale!.purse_share));
    expect(q.high).toBeLessThanOrEqual(q.purse);
    let s = copy(base);
    sell(s, shops, 'agreed');
    expect(landQuote(s, shops, lot(s, shops, 1), w)!.purse).toBe(q.purse - s.landSales![0]!.yuan);
    s = month(s);
    expect(landQuote(s, shops, lot(s, shops, 1), w)!.purse).toBeLessThan(q.purse);
    s.landSales = [{ ...s.landSales![0]!, yuan: 1e9 }];
    expect(code(() => sell(s, shops, 'auction'))).toBe('buyers_spent');
  });
});

describe('a sale', () => {
  it('by agreement pays the quoted price once, into the land account', () => {
    let s = copy(base);
    const q = landQuote(s, shops, lot(s, shops, 1), w)!, land = s.fiscal.balances.land;
    sell(s, shops, 'agreed');
    expect([premiums(s), s.fiscal.balances.land]).toEqual([0, land]);
    s = month(s);
    expect(s.landSales).toMatchObject([{ status: 'sold', mode: 'agreed', yuan: q.agreed, buyer: params.land_sale!.agreed_buyer }]);
    expect(premiums(s)).toBe(q.agreed);
    s = month(copy(s));
    expect(premiums(s)).toBe(q.agreed);
  });

  it('at an auction ends between the opening price and the money buyers have, the same for the same seed', () => {
    const run = (seed: number) => { const s = copy(base); sell(s, shops, 'auction'); return month(s, seed).landSales![0]!; };
    const all = [1, 2, 3, 4, 5, 6].map(run), purse = landQuote(base, shops, lot(base, shops, 1), w)!.purse;
    for (const x of all) { expect(x.status).toBe('sold'); expect(x.yuan).toBeGreaterThanOrEqual(x.start); expect(x.yuan).toBeLessThanOrEqual(purse); expect(params.land_sale!.bidders).toContain(x.buyer); }
    expect(new Set(all.map((x) => x.yuan)).size).toBeGreaterThan(1);
    expect(run(4)).toEqual(all[3]);
  });

  it('that nobody bids for pays nothing, leaves the land with the city, and waits a year', () => {
    let s = copy(base);
    expect(landQuote(s, homes, lot(s, homes, 1), w)).toMatchObject({ fail: 1, buyer: false, held: 'demand' });
    expect(code(() => sell(copy(base), homes, 'agreed'))).toBe('no_buyer');
    sell(s, homes, 'auction');
    s = month(s);
    const x = s.landSales![0]!;
    expect(x).toMatchObject({ status: 'unsold', yuan: 0, bidders: 0 });
    expect(premiums(s)).toBe(0);
    expect(zone(s, x.zone).sale).toBeUndefined();
    expect(code(() => apply(s, { type: 'sell_land', zone: x.zone, mode: 'auction' }))).toBe('lot_unsold');
    apply(s, { type: 'change_use', zone: x.zone, use: 'commercial' });        // the city may still replan it
    s.date += 12;
    expect(landQuote(s, x.zone, cellsOfRuns(zone(s, x.zone).runs, s.grid), w)!.held).not.toBe('unsold');
  });

  it('keeps its plan: no other use, density, shape, road or second sale', () => {
    let s = copy(base);
    sell(s, shops, 'agreed');
    const id = s.landSales![0]!.zone, tries: PlayerAction[] = [
      { type: 'change_use', zone: id, use: 'residential' }, { type: 'edit_zone', zone: id, intensity: 'low' }, { type: 'remove_zone', zone: id },
      { type: 'sell_land', zone: id, mode: 'auction' }, { type: 'commit_works', zone: id, upgrade: true }];
    for (const a of tries) expect(code(() => apply(s, a))).toBe('zone_sold');
    s = month(s);
    for (const a of tries) expect(code(() => apply(s, a))).toBe('zone_sold');
    apply(s, { type: 'rename_zone', zone: id, name: { zh: '新地', en: 'New lot' } });
  });
});

describe('what the buyer builds', () => {
  it('fills a shop lot before free land, with offices as well', () => {
    let s = copy(base);
    sell(s, shops, 'agreed');
    const id = s.landSales![0]!.zone;
    for (let k = 0; k < 2; k++) s = month(s);
    const z = zone(s, id), land = zoneLandM2(s, z, cellsOfRuns(z.runs, s.grid), netLand(s, w.network), params.growth);
    expect(zoneBuiltM2(s, id)).toBeGreaterThan(0.95 * officeCapM2(z, land, params.growth!));
    expect(officeCapM2(z, land, params.growth!)).toBeGreaterThan(officeCapM2({ ...z, sale: undefined } as never, land, params.growth!));
  });

  it('puts up family flats the city does not pay for', () => {
    let s = needy(copy(base));
    const q = landQuote(s, homes, lot(s, homes, 2), w)!;
    expect(q.buyer).toBe(true);
    sell(s, homes, 'agreed', 2);
    const id = s.landSales![0]!.zone;
    s = month(s);
    expect(zone(s, id).housing).toBe('family');
    const flats = s.blocks.flatMap((b) => b.cohorts).filter((c) => c.zone === id);
    expect(flats.length).toBeGreaterThan(0);
    expect(flats.every((c) => c.builder === 'developer' && c.archetype === 'state_flats')).toBe(true);
    expect(flats.reduce((n, c) => n + c.m2, 0)).toBeLessThanOrEqual(q.floorM2);
  });
});

it('plays on the same after a reload in the middle of an offer', () => {
  const s = copy(base);
  sell(s, shops, 'auction');
  expect(saveToJson(saveGame(month(copy(s)), new Rng(1), content))).toBe(saveToJson(saveGame(month(s), new Rng(1), content)));
});

describe('saving a city that has sold land', () => {
  it('loads with the lot, its price and its owner intact', () => {
    const s = copy(base), lot = suggestLot(s, zone(s, shops), w, 1);
    apply(s, { type: 'sell_land', zone: shops, mode: 'agreed', runs: lotRuns(s, lot) });
    const after = month(s);
    expect(after.landSales?.at(-1)?.status).toBe('sold');
    const json = saveToJson(saveGame(after, new Rng(1), content));
    expect(loadGame(saveFromJson(json)).state).toEqual(after);
  });
});
