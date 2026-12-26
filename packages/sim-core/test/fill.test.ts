/** land-reclamation.md: filling wetland, settling, firming, the reserve and older saves. */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  Rng, SimValidationError, applyTurnAction, bridgeAt, buildableNow, cellsOfRuns, cloneState, compileFill, createTickSteps, fillableNow,
  firmQuote, landCoverAt, loadGame, previewWorks, runsOfCells, saleCells, saveFromJson, saveGame, saveToJson, spatialViews, step, type GameState, type PlayerAction,
} from '../src/index.js';
import { loadSlice } from '../../../apps/cli/src/slice.js';

const slice = loadSlice(), { params, content } = slice, STEPS = createTickSteps(params, slice.tick), W = params.works!, lc = slice.tick.landcover!;
const file = JSON.parse(readFileSync(new URL('../../../data/saves/shenzhen-1988-01-checkpoint.json', import.meta.url), 'utf8')) as { sim: string };
const apply = (s: GameState, a: PlayerAction) => applyTurnAction(s, a, STEPS);
const code = (f: () => void): string | undefined => { try { f(); } catch (e) { return e instanceof SimValidationError ? e.code : String(e); } return undefined; };
const month = (s: GameState): GameState => {
  const r = step(s, s.pendingCards.map((c) => ({ type: 'answer_card' as const, instance: c.id, option: c.options.at(-1)! })), new Rng(3), STEPS);
  if (r.status !== 'advanced') throw new Error(r.status);
  return r.state;
};
const preview = (s: GameState, actions: PlayerAction[]) => {
  const p = previewWorks(s, W, actions, apply, lc, slice.startNetwork);
  if (!p.ok) throw new Error(p.error);
  return p;
};
const at = (x: number, y: number) => y * 931 + x;
const BLOCK = [329, 330, 331, 332].map((x) => at(x, 407)), RESERVE = [317, 318, 319, 320].map((x) => at(x, 416));
/** A block over these cells, with a road joined to the network along its north side. */
function withBlock(from: GameState, cells: readonly number[], use: 'residential' | 'park' = 'residential'): GameState {
  const s = cloneState(from), g = s.grid.width, ends = new Set(cells.map((c) => c - g).filter((c) => !cells.includes(c))), back = new Map<number, number>();
  const queue = [...spatialViews(s, slice.startNetwork).roads.component.keys()];
  const seen = new Set(queue), zoned = new Set(s.zones.flatMap((z) => cellsOfRuns(z.runs, s.grid)));
  let hit: number | undefined;
  for (let i = 0; i < queue.length && hit === undefined; i += 1) for (const n of [queue[i]! - g, queue[i]! + g, queue[i]! - 1, queue[i]! + 1]) {
    if (seen.has(n) || zoned.has(n) || cells.includes(n) || landCoverAt(lc, n) === undefined) continue;
    seen.add(n); back.set(n, queue[i]!); queue.push(n);
    if (ends.has(n)) { hit = n; break; }
  }
  const road = [...ends];
  for (let c = hit; c !== undefined && back.has(c); c = back.get(c)) road.push(c);
  s.roads = [...new Set([...s.roads, ...road])].sort((a, b) => a - b);
  apply(s, { type: 'create_zone', use, runs: runsOfCells([...cells], g) } as PlayerAction);
  return s;
}
const zoneId = (s: GameState) => s.zones.at(-1)!.id;

let opening: GameState, open: GameState;       // January 1988 before the month runs, and after
beforeAll(() => {
  opening = loadGame(saveFromJson(file.sim)).state;
  open = month(opening);
  open.fiscal.balances.general += 50_000_000;     // the city's purse is not what these tests are about
});

describe('what can be filled', () => {
  it('lists only water, each cell once, and the reserve inside it', () => {
    const { kinds, reserve } = lc.fill!, of = (kind: string) => [...kinds].filter(([, k]) => k === kind).map(([c]) => c).sort((a, b) => a - b),
      raw = { opens: { wetland: 'x', sea: 'y' }, wetland: runsOfCells(of('wetland'), 931), sea: runsOfCells(of('sea'), 931) };
    expect([of('wetland').length, of('sea').length, reserve.size]).toEqual([154, 2710, 41 + 178]);
    expect(compileFill(raw, slice.init.areas, lc).kinds.size).toBe(kinds.size);
    const farm = lc.formable.find((c) => landCoverAt(lc, c) === 'lowland_farm')!;
    expect(() => compileFill({ ...raw, wetland: runsOfCells([farm], 931) }, slice.init.areas, lc)).toThrow(/not water/);
    expect(() => compileFill({ ...raw, reserve: runsOfCells([farm], 931) }, slice.init.areas, lc)).toThrow(/reserve/);
  });

  it('opens in January 1988, for older saves too, and not before', () => {
    const early = withBlock(opening, BLOCK), order: PlayerAction = { type: 'commit_works', zone: zoneId(early) };
    expect(code(() => apply(early, order))).toBe('zone_no_formable');
    expect(fillableNow(opening, lc, BLOCK[0]!)).toBeUndefined();
    expect(fillableNow(open, lc, BLOCK[0]!)).toBe('wetland');
    const old = (s: GameState) => { const save = saveFromJson(saveToJson(saveGame(s, new Rng(1), content))); return loadGame({ ...save, header: { ...save.header, version: 16 } }).state; };
    const locked = cloneState(open);
    locked.events.unlocked = locked.events.unlocked.filter((k) => k !== 'tools.fill');
    expect(old(locked).events.unlocked).toContain('tools.fill');
    expect(old(opening).events.unlocked).not.toContain('tools.fill');
  });

  it('never fills other water, and lays no park on it', () => {
    const sea = lc.classOf.findIndex((_, c) => landCoverAt(lc, c) === 'water' && !lc.fill!.kinds.has(c));
    expect(fillableNow(open, lc, sea)).toBeUndefined();
    const s = withBlock(open, BLOCK, 'park');
    expect(code(() => apply(s, { type: 'commit_works', zone: zoneId(s) }))).toBe('zone_no_formable');
  });
});

describe('filling a block', () => {
  let s: GameState, zone: number, done: GameState;
  beforeAll(() => {
    s = withBlock(open, BLOCK); zone = zoneId(s);
    let t = cloneState(s);
    apply(t, { type: 'commit_works', zone });
    for (let k = 0; k < 24 && (t.filled?.length ?? 0) < BLOCK.length; k += 1) t = month(t);
    done = t;
  });

  it('is priced before the order, at about ¥105,000 a hectare', () => {
    const e = preview(s, [{ type: 'commit_works', zone }]).orders[0]!;
    expect(e.fill).toEqual({ cells: 4, reserve: 0, settle: 6 });
    expect(e.byClass).toEqual({ wetland: 4 });
    expect((e.budget + e.compensation) / 4 / 1000).toBeGreaterThan(95);
    expect((e.budget + e.compensation) / 4 / 1000).toBeLessThan(115);
  });

  it('makes land that settles before it is prepared land', () => {
    expect(done.filled).toEqual(BLOCK);
    expect(done.settling!.map((x) => x.cell)).toEqual(expect.arrayContaining([BLOCK.at(-1)]));
    const ready = Math.max(...done.settling!.map((x) => x.ready)), served = (q: GameState) => cellsOfRuns(q.servicedLand, q.grid).filter((c) => BLOCK.includes(c)).length;
    expect(ready).toBeGreaterThanOrEqual(done.date + 5);
    expect(saleCells(done, done.zones.at(-1)!, { params, network: slice.startNetwork }).length).toBeLessThan(BLOCK.length);
    expect(code(() => apply(cloneState(done), { type: 'commit_works', zone, cells: runsOfCells([BLOCK.at(-1)!], 931) }))).toBe('cell_already_formed');
    let t = done;
    while (t.date <= ready) { expect(served(t)).toBeLessThan(BLOCK.length); t = month(t); }
    expect(served(t)).toBe(BLOCK.length);
    expect(t.settling).toBeUndefined();
  });

  it('is ordinary ground from then on: buildable, with no bridge over it', () => {
    expect(buildableNow(open, slice.tick.buildable)).toBe(slice.tick.buildable);
    expect([...buildableNow(done, slice.tick.buildable)!.cells]).toEqual(expect.arrayContaining(BLOCK));
    expect([bridgeAt(open, lc, BLOCK[0]!), bridgeAt(done, lc, BLOCK[0]!)]).toEqual([true, false]);
  });

  it('survives saving and loading', () => {
    const back = loadGame(saveFromJson(saveToJson(saveGame(done, new Rng(1), content)))).state;
    expect([back.filled, back.settling]).toEqual([done.filled, done.settling]);
  });

  it('can be firmed for half the works price again, once', () => {
    const t = cloneState(done), q = firmQuote(t, zone, W)!, budget = preview(s, [{ type: 'commit_works', zone }]).orders[0]!.budget;
    expect(q.yuan / q.cells.length / (budget / BLOCK.length)).toBeGreaterThan(0.45);
    expect(q.yuan / q.cells.length / (budget / BLOCK.length)).toBeLessThan(0.6);
    expect(preview(t, [{ type: 'firm_ground', zone }]).relocation).toBe(q.yuan);
    apply(t, { type: 'firm_ground', zone });
    expect(Math.max(...t.settling!.map((x) => x.ready))).toBe(t.date + 2);
    expect(code(() => apply(t, { type: 'firm_ground', zone }))).toBe('nothing_to_firm');
    const u = month(month(month(t)));
    expect(cellsOfRuns(u.servicedLand, u.grid)).toEqual(expect.arrayContaining(BLOCK));
  });
});

it('filling the mangrove reserve costs both leaders standing', () => {
  const run = (cells: readonly number[]) => {
    let t = withBlock(open, cells);
    const zone = zoneId(t), reserve = preview(t, [{ type: 'commit_works', zone }]).orders[0]!.fill!.reserve;
    apply(t, { type: 'commit_works', zone });
    for (let k = 0; k < 24 && (t.filled?.length ?? 0) < cells.length; k += 1) t = month(t);
    return { reserve, date: t.date, filled: t.filled, standing: t.leadership.leaders.map((l) => l.standing) };
  };
  const inside = run(RESERVE), outside = run(BLOCK);
  expect([inside.reserve, outside.reserve]).toEqual([4, 0]);
  expect(inside.filled).toEqual(RESERVE);
  expect(inside.date).toBe(outside.date);
  inside.standing.forEach((v, i) => expect(outside.standing[i]! - v).toBeCloseTo(4 * W.fill!.reserve_standing, 6));
});

describe('filling the sea', () => {
  // two rows of Shenzhen Bay at Shahe's shore, and a patch further out that touches no land
  const SHORE = [389, 390].flatMap((y) => [227, 228, 229].map((x) => at(x, y))), FAR = [395, 396].flatMap((y) => [240, 241].map((x) => at(x, y)));
  let sea: GameState;
  beforeAll(() => { sea = cloneState(open); sea.events.unlocked.push('tools.fill_sea'); });

  it('opens on its own key, for saves past February 1990 too', () => {
    expect([fillableNow(open, lc, SHORE[0]!), fillableNow(sea, lc, SHORE[0]!)]).toEqual([undefined, 'sea']);
    const news = slice.tick.events.find((e) => e.id === 'news.1990q1.three_districts')!;
    expect(news.effects).toContainEqual({ kind: 'unlock', key: 'tools.fill_sea' });
    const old = cloneState(open);
    const load = (s: GameState) => { const save = saveFromJson(saveToJson(saveGame(s, new Rng(1), content))); return loadGame({ ...save, header: { ...save.header, version: 17 } }).state.events.unlocked; };
    expect(load(old)).not.toContain('tools.fill_sea');
    old.events.fired.push({ ...old.events.fired[0]!, id: 'news.1990q1.grid_expand' });
    expect(load(old)).toContain('tools.fill_sea');
  });

  it('covers every cell the two satellite photos show as filled', () => {
    const coast = JSON.parse(readFileSync(new URL('../../../data/reference/west_coast.json', import.meta.url), 'utf8')) as { dates: { filled: [number, number, number][] }[] };
    for (const d of coast.dates) expect(cellsOfRuns(d.filled, { width: 931, height: 686 } as never).filter((c) => lc.fill!.kinds.get(c) !== 'sea')).toEqual([]);
  });

  it('goes outward from land or finished fill only', () => {
    const z = (s: GameState, cells: number[]) => { const t = cloneState(s); apply(t, { type: 'create_zone', use: 'industrial', runs: runsOfCells(cells, 931) } as PlayerAction); return t; };
    const order = (s: GameState, cells?: number[]) => code(() => apply(s, { type: 'commit_works', zone: zoneId(s), ...(cells ? { cells: runsOfCells(cells, 931) } : {}) }));
    expect(order(z(sea, SHORE))).toBeUndefined();
    expect(order(z(sea, FAR))).toBe('fill_from_shore');
    expect(order(z(sea, SHORE), [SHORE[4]!])).toBe('fill_from_shore');
    const filled = cloneState(sea);
    filled.filled = [at(240, 394)];
    expect(order(z(filled, FAR))).toBeUndefined();
  });

  it('costs more than wetland and settles for two years, or six months once firmed', () => {
    let t = withBlock(sea, SHORE);
    const zone = zoneId(t), e = preview(t, [{ type: 'commit_works', zone }]).orders[0]!;
    expect(e.fill).toEqual({ cells: 6, reserve: 0, settle: 24 });
    expect((e.budget + e.compensation) / 6 / 1000).toBeGreaterThan(135);
    expect((e.budget + e.compensation) / 6 / 1000).toBeLessThan(160);
    apply(t, { type: 'commit_works', zone });
    for (let k = 0; k < 36 && (t.filled?.length ?? 0) < SHORE.length; k += 1) t = month(t);
    expect(t.filled).toEqual(SHORE);
    expect(Math.max(...t.settling!.map((x) => x.ready))).toBeGreaterThanOrEqual(t.date + 23);
    apply(t, { type: 'firm_ground', zone });
    expect(Math.max(...t.settling!.map((x) => x.ready))).toBe(t.date + 6);
  });
});
