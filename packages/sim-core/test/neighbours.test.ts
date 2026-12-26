/** Land inside the city that somebody else runs (docs/design/systems/semi-independent-zones.md). */
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import {
  Rng, SimValidationError, applyTurnAction, cellsOfRuns, cloneState, compileNeighbours, createTickSteps, heldCells, holderOf, loadGame,
  neighbourPace, neighbourWaitsForPower, openArea, parseYM, publicRoadDone, saveFromJson, saveGame, saveToJson, step, visitors, zoneBuiltM2,
  type CellRuns, type GameState, type PlayerAction,
} from '../src/index.js';
import { fullSlice, initial, readRepo } from './fixtures.js';
import { checkInvariants } from './invariants.js';

const { params, content, startNetwork: NET } = fullSlice, DEF = fullSlice.tick.neighbours![0]!, P = params.neighbours!.oct!;
const JOIN = 'event.western_land_opens', PLAN = 'event.oct_plan', PARK = 'event.oct_tourist_park', OPENS = 'event.oct_splendid_china';
const only = (...ids: string[]) => createTickSteps(params, { ...fullSlice.tick, gates: undefined, events: fullSlice.tick.events.filter((e) => ids.includes(e.id)) });
const allSteps = only(JOIN, PLAN, PARK, OPENS);

/** The opening city moved to a month, with none of its cards. */
function at(ym: string): GameState {
  const s = initial(), shift = parseYM(ym) - s.date;
  s.date += shift;
  s.scenario = { ...s.scenario, start: s.scenario.start + shift };
  s.pendingCards = [];
  return s;
}
/** Months on from a state, answering every card with the option named for it, or its first. */
function run(s: GameState, months: number, answers: Record<string, string> = {}, steps = allSteps): GameState {
  const rng = new Rng(1), end = s.date + months;
  let now = s;
  while (now.date < end) {
    const acts: PlayerAction[] = now.pendingCards.map((c) => ({ type: 'answer_card', instance: c.id, option: answers[c.card] ?? c.options[0]! }));
    const r = step(now, acts, rng, steps);
    now = r.state;
  }
  return now;
}
const joined = run(at('1986-01'), 2);
const built = run(joined, 12), withRoad = run(joined, 12, { [PLAN]: 'public_road' });
const xy = (s: GameState, c: number): [number, number] => [c % s.grid.width, Math.floor(c / s.grid.width)];
const one = (s: GameState, c: number): CellRuns => { const [x, y] = xy(s, c); return [[y, x, x]]; };
const code = (s: GameState, a: PlayerAction) => {
  try { applyTurnAction(cloneState(s), a, allSteps); } catch (e) { return e instanceof SimValidationError ? e.code : (e as Error).message; }
  return 'accepted';
};

describe('the content', () => {
  const areas = fullSlice.init.areas, raw = () => parse(readRepo('content/slice/neighbours.yaml')) as Record<string, any>[];
  it('is Overseas Chinese Town on its recorded 4.8 km2, blocks and streets inside its edge', () => {
    expect(DEF.id).toBe('oct');
    expect(Math.abs(DEF.edge.length - 480)).toBeLessThan(20);
    expect(DEF.blocks.map((b) => b.use)).toEqual(['industrial', 'industrial', 'residential', 'residential', 'park']);
  });
  it('refuses a block outside the edge, two blocks on one cell, a crooked street and missing params', () => {
    const bad = (change: (r: Record<string, any>) => void, p = params) => () => { const r = raw(); change(r[0]!); return compileNeighbours(r, areas, p); };
    expect(bad((r) => { r.blocks[0].runs = [[0, 0, 1]]; })).toThrow(/outside the edge/);
    expect(bad((r) => { r.blocks[1].runs = r.blocks[0].runs; })).toThrow(/in another block/);
    expect(bad((r) => { r.streets = [[[250, 380], [252, 382]]]; })).toThrow(/orthogonal/);
    expect(bad(() => {}, { ...params, neighbours: {} })).toThrow(/is not set/);
  });
});

describe('the rule: roads and nothing else', () => {
  it('holds its edge from the month the land opens, before it has built anything', () => {
    expect(joined.neighbours).toHaveLength(1);
    expect(heldCells(joined).size).toBe(DEF.edge.length);
    expect(joined.neighbours![0]!.starts).toBeUndefined();
    expect(joined.zones.some((z) => z.owner)).toBe(false);
  });
  it('refuses zones and structures there by name, and lets a road through', () => {
    const cell = DEF.blocks[1]!.cells[0]!, [x, y] = xy(joined, cell);
    expect(code(joined, { type: 'create_zone', use: 'industrial', runs: one(joined, cell) })).toBe('held_by_neighbour');
    expect(code(joined, { type: 'place_structure', kind: 'facility', facility: 'clinic', cell: [x, y], attach: [x, y + 1] } as PlayerAction)).toBe('held_by_neighbour');
    const [rx, ry] = DEF.publicRoad.path[0]!;
    expect(code(joined, { type: 'build_road', path: [[rx, ry], [rx, ry - 4]] })).toBe('accepted');
  });
  it('refuses to change, prepare, sell or remove its blocks', () => {
    const z = built.zones.find((q) => q.owner === 'oct' && q.use === 'industrial')!, free = z.runs[0]!;
    for (const a of [{ type: 'remove_zone', zone: z.id }, { type: 'commit_works', zone: z.id }, { type: 'edit_zone', zone: z.id, intensity: 'standard' },
      { type: 'change_use', zone: z.id, use: 'commercial' }, { type: 'sell_land', zone: z.id, runs: [free], mode: 'agreed' }] as PlayerAction[]) expect([a.type, code(built, a)]).toEqual([a.type, 'held_by_neighbour']);
  });
  it('leaves the player any block already standing on its edge', () => {
    const s = at('1986-01');
    openArea(s, params, fullSlice.tick.newLand!, 11, NET);
    const cell = DEF.blocks[0]!.cells[5]!;
    applyTurnAction(s, { type: 'create_zone', use: 'industrial', runs: one(s, cell) }, allSteps);
    const after = run(s, 2);
    expect(holderOf(after, cell)).toBeUndefined();
    expect(heldCells(after).size).toBe(DEF.edge.length - 1);
    expect(after.zones.find((z) => !z.owner && cellsOfRuns(z.runs, after.grid).includes(cell))).toBeDefined();
  });
});

describe('it builds for itself', () => {
  it('lays streets and prepares ground without an order, a crew or a yuan from the city', () => {
    const own = new Set(built.zones.filter((z) => z.owner === 'oct').flatMap((z) => cellsOfRuns(z.runs, built.grid)));
    const ready = cellsOfRuns(built.servicedLand, built.grid).filter((c) => own.has(c));
    expect(built.neighbours![0]!.starts).toBeGreaterThan(parseYM('1986-08'));
    expect(ready.length).toBeGreaterThan(5);
    expect(built.neighbours![0]!.streets.length).toBeLessThan(DEF.streets.length);
    expect(built.worksOrders).toHaveLength(0);
    expect(built.cellWorks).toHaveLength(0);
    // the same city without it: the city's projects cost the same
    const spent = (s: GameState) => s.fiscal.ledger.filter((l) => l.ref?.startsWith('works.')).reduce((n, l) => n + l.amount, 0);
    expect(spent(built)).toBe(0);
  });
  it('builds with its own crews, never the city\'s', () => {
    const cohorts = built.blocks.flatMap((b) => b.cohorts).filter((c) => built.zones.find((z) => z.id === c.zone)?.owner === 'oct');
    expect(cohorts.length).toBeGreaterThan(0);
    expect(cohorts.every((c) => c.builder === 'organisation')).toBe(true);
  });
  it('builds no factory without power, and says that power is what it waits for', () => {
    const dark = cloneState(joined);
    for (const a of dark.areas) a.utilities = { waterCap: a.utilities.waterCap, powerCap: 0 };
    const later = run(dark, 12), g = { network: NET, buildable: fullSlice.tick.buildable };
    const own = (s: GameState) => s.firms.filter((f) => s.zones.find((z) => z.id === f.zone)?.owner === 'oct').length;
    expect(own(later)).toBe(0);
    expect(own(built)).toBeGreaterThan(0);
    expect(neighbourWaitsForPower(later, params, g, later.neighbours![0]!)).toBe(true);
  });
  it('asked for a public road: the city pays for an avenue, and it starts later', () => {
    const n = withRoad.neighbours![0]!, o = withRoad.worksOrders.find((q) => q.kind === 'road')!;
    expect(n.starts).toBe(built.neighbours![0]!.starts! + P.public_road_months);
    expect(o.budget).toBeGreaterThan(0);
    expect(publicRoadDone(withRoad, n, NET)).toBe(false);
    expect(neighbourPace(withRoad, n, P, NET)).toBe(1);
    const done = cloneState(withRoad);
    done.roads = [...new Set([...done.roads, ...n.publicRoad!])].sort((a, b) => a - b);
    expect(neighbourPace(done, done.neighbours![0]!, P, NET)).toBe(P.public_road_pace);
  });
  it('keeps people, money and firms straight, month by month', () => {
    const rng = new Rng(2);
    let now = built;
    for (let i = 0; i < 6; i++) {
      const acts: PlayerAction[] = now.pendingCards.map((c) => ({ type: 'answer_card', instance: c.id, option: c.options[0]! }));
      const r = step(now, acts, rng, allSteps);
      if (r.status !== 'advanced') { now = r.state; continue; }
      const seen = (s: GameState) => ({ ...s, blocks: s.blocks.filter((b) => b.area <= 7) });
      checkInvariants(seen(now), seen(r.state), r.events);
      now = r.state;
    }
  });
});

describe('Splendid China', () => {
  const eve = (backed: boolean) => {
    const s = cloneState(built);
    const shift = parseYM('1989-11') - s.date;
    s.date += shift; s.scenario = { ...s.scenario, start: s.scenario.start + shift };
    s.pendingCards = [];
    if (backed) s.neighbours![0]!.backed = true;
    return run(s, 1, {}, only(OPENS));
  };
  it('opens in November 1989, brings visitors and jobs, more if the city backed it', () => {
    const plain = eve(false), backed = eve(true);
    expect(visitors(built, params, built.neighbours![0]!)).toEqual({ people: 0, jobs: 0 });
    const a = visitors(plain, params, plain.neighbours![0]!), b = visitors(backed, params, backed.neighbours![0]!);
    expect(a.people).toBe(P.visitors!.per_month);
    expect(b.people).toBe(Math.round(P.visitors!.per_month * P.visitors!.backed));
    expect(b.jobs).toBeGreaterThan(a.jobs);
    const park = plain.zones.find((z) => z.use === 'park' && z.owner === 'oct')!;
    expect(park.name).toMatchObject({ zh: '锦绣中华' });
    expect(zoneBuiltM2(plain, park.id)).toBe(0);
  });
});

describe('saves', () => {
  it('comes back from a save as it was', () => {
    const back = loadGame(saveFromJson(saveToJson(saveGame(built, new Rng(1), content)))).state;
    expect(back.neighbours).toEqual(built.neighbours);
    expect(back.zones).toEqual(built.zones);
  });
  it('a run already past February 1986 keeps the land, and none of the later cards come', () => {
    const old = at('1986-07');
    openArea(old, params, fullSlice.tick.newLand!, 11, NET);
    old.events.fired.push({ id: JOIN, date: parseYM('1986-02') } as GameState['events']['fired'][number]);
    const later = run(old, 5);
    expect(later.neighbours).toBeUndefined();
    expect(later.events.fired.map((f) => f.id)).not.toContain(PLAN);
    expect(code(later, { type: 'create_zone', use: 'industrial', runs: one(later, DEF.blocks[1]!.cells[0]!) })).toBe('accepted');
  });
});
