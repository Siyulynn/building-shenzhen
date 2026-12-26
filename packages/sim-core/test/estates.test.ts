/** Factory estates (buildings-and-construction.md §13.3): halls built ahead of their tenants, and the firms that take them. */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  Rng, SAVE_VERSION, createTickSteps, emptyHallsM2, isEstate, loadGame, saveFromJson, saveGame, saveToJson, step, takeHall, zoneBuiltM2,
  type Cohort, type GameState, type SliceParams,
} from '../src/index.js';
import { loadSlice, play } from '../../../apps/cli/src/slice.js';

const slice = loadSlice(), { params, content } = slice;
const copy = (s: GameState) => loadGame(saveFromJson(saveToJson(saveGame(s, new Rng(1), content)))).state;
const cohorts = (s: GameState) => s.blocks.flatMap((b) => b.cohorts);
const m2 = (s: GameState, f: (c: Cohort) => boolean) => cohorts(s).reduce((n, c) => n + (f(c) ? c.m2 : 0), 0);
const months = (from: GameState, n: number, p: SliceParams = params) => {
  const steps = createTickSteps(p, { ...slice.tick, gates: [] }), rng = new Rng(3);
  let s = copy(from);
  for (const end = s.date + n; s.date < end && !s.ended;) {
    s = step(s, s.pendingCards.map((c) => ({ type: 'answer_card' as const, instance: c.id, option: c.options.at(-1)! })), rng, steps).state;
  }
  return s;
};

let before: GameState, after: GameState;       // the scripted city in the summer of 1982 and in January 1984
beforeAll(() => {
  const run = play(slice, { policy: 'historical_prologue', seed: 1, quarters: 21 });
  before = run.quarterEnds.filter((s) => !s.events.unlocked.includes('industry.estates')).at(-1)!;
  after = run.final;
});

describe('factory estates', () => {
  it('wait for the news that opens them', () => {
    expect(m2(before, isEstate)).toBe(0);
    expect(after.events.unlocked).toContain('industry.estates');
    expect(m2(after, isEstate)).toBeGreaterThan(0);
  });

  it('stand on factory land, a whole hall at a time, and stop when enough are empty', () => {
    const E = params.growth!.estates!, many: SliceParams = structuredClone(params);
    many.growth!.estates!.ahead_months = 0.1;
    const s = months(after, 6, many), halls = (x: GameState) => m2(x, (c) => isEstate(c) && c.stage === 'under_construction' && (c.workDone ?? 0) < 6);
    expect(halls(s)).toBe(0);
    for (const c of cohorts(after).filter((x) => isEstate(x) && x.stage === 'under_construction')) {
      expect(c.m2).toBeGreaterThanOrEqual(E.min_m2);
      expect(after.zones.find((z) => z.id === c.zone)!.use).toBe('industrial');
    }
  });

  it('let to firms, which open sooner and bring no building money of their own', () => {
    const tenants = after.firms.filter((f) => f.rents);
    expect(tenants.length).toBeGreaterThan(0);
    for (const f of tenants) {
      expect(f.opens! - f.accepted!).toBe(params.growth!.estates!.fit_out_months);
      const own = after.floor!.filter((r) => r.firm === f.id);
      expect(own.filter((r) => r.use === 'factory').reduce((n, r) => n + r.m2, 0)).toBeCloseTo(f.floorM2, 3);
      expect(own.filter((r) => r.use === 'dormitory').reduce((n, r) => n + r.m2, 0)).toBeCloseTo(f.dormM2, 3);
    }
  });

  it('keeps the map and the stock of empty halls the same', () => {
    for (const z of after.zones) {
      const map = after.floor!.filter((r) => r.zone === z.id && r.use === 'factory' && r.builder === 'organisation' && !r.building && r.firm === undefined).reduce((n, r) => n + r.m2, 0);
      expect(map).toBeCloseTo(emptyHallsM2(after, z.id), 3);
    }
  });

  it('takes only what stands empty', () => {
    const s = copy(after), z = [...s.zones].sort((a, b) => emptyHallsM2(s, b.id) - emptyHallsM2(s, a.id))[0]!;
    const empty = emptyHallsM2(s, z.id), built = zoneBuiltM2(s, z.id);
    expect(empty).toBeGreaterThan(1000);
    takeHall(s, z.id, 1000, (r) => { r.firm = 999_999; delete r.builder; });
    expect(emptyHallsM2(s, z.id)).toBeCloseTo(empty - 1000, 3);
    expect(zoneBuiltM2(s, z.id)).toBeCloseTo(built - 1000, 3);
    expect(() => takeHall(s, z.id, empty, () => {})).toThrow(/short/);
  });

  it('open to a run saved after the decision, and not to an earlier one', () => {
    const old = (s: GameState) => {
      const raw = JSON.parse(saveToJson(saveGame({ ...s, events: { ...s.events, unlocked: s.events.unlocked.filter((k) => k !== 'industry.estates') } }, new Rng(1), content)));
      raw.header.version = 19;
      return loadGame(saveFromJson(JSON.stringify(raw)));
    };
    expect(SAVE_VERSION).toBe(20);
    expect(old(after).state.events.unlocked).toContain('industry.estates');
    expect(old(before).state.events.unlocked).not.toContain('industry.estates');
  });
});
