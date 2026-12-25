/** Offices, hotels and warehouses (buildings-and-construction §13.3). */
import { describe, expect, it } from 'vitest';
import {
  Rng, addServicedLand, applyZoneAction, createTickSteps, runMonths, validateParams,
  type BuildingArchetype, type CellRuns, type GameState, type TickContent,
} from '../src/index.js';
import { TARGET_MEASURES } from '../src/measures.js';
import { shedBedsOf, shedScrutiny } from '../src/systems/common.js';
import { initial, params, slice } from './fixtures.js';
import { checkInvariants, walk } from './invariants.js';

const TICK: TickContent = { network: slice.tick.network!, buildable: slice.tick.buildable!, fiscal: slice.tick.fiscal! };
const STEPS = createTickSteps(params, TICK), O = params.growth!.offices!, G = params.growth!;
const { offices: _offices, ...noOffices } = G;
const NONE = createTickSteps(validateParams({ ...params, growth: noOffices }), TICK);
const CONNECTED: CellRuns = [351, 352, 353].map((y) => [y, 361, 364]);   // 12 cells south of the Guangshen road
const floor = (s: GameState, zone?: number) => s.blocks.flatMap((b) => b.cohorts)
  .filter((c) => c.archetype === 'office' && c.zone === zone).reduce((n, c) => n + c.m2, 0);
function landed(use: 'commercial' | 'industrial' | 'residential'): GameState {
  const s = initial();
  s.fiscal.regime = 'regime.contracting_1980s';
  for (const a of s.areas) a.utilities = { powerCap: a.utilities.powerCap + 50_000, waterCap: a.utilities.waterCap + 10_000 };
  applyZoneAction(s, { type: 'create_zone', use, runs: CONNECTED });
  addServicedLand(s, CONNECTED);
  return s;
}
const run = (s: GameState, months: number, steps = STEPS) => runMonths(s, months, new Rng(1), undefined, steps);

describe('offices, hotels and warehouses', () => {
  it('stand in the opening town, by its jobs off the land', () => {
    const s = initial(), jobs = s.labour.baseJobs.reduce((n, j) => n + (j.sector === 'farming_fishing' ? 0 : j.jobs), 0);
    expect(floor(s)).toBeGreaterThan(0);
    expect(floor(s) / jobs).toBeCloseTo(O.opening_m2_per_job, 0);
  });

  it('wait for land, up to a year of it, and start once some is formed', () => {
    const s = run(initial(), 30);
    expect(floor(s, 1)).toBe(0);
    const waiting = s.growth.officeM2!;
    expect(waiting).toBeGreaterThan(0);
    expect(run(s, 1).growth.officeM2!).toBeLessThan(waiting * 1.1);      // full: it follows output, it no longer piles up
    applyZoneAction(s, { type: 'create_zone', use: 'commercial', runs: CONNECTED });
    addServicedLand(s, CONNECTED);
    const t = run(s, 1);
    expect(floor(t, 1)).toBeGreaterThan(0);
    expect(t.growth.officeM2!).toBeLessThan(waiting);
  });

  it('take their share of a commercial or industrial zone and no more, and none of a housing zone', () => {
    for (const use of ['commercial', 'industrial'] as const) {
      const end = walk(landed(use), 36, new Rng(1), STEPS, (b, a, e) => checkInvariants(b, a, e));
      expect(floor(end, 1), use).toBeGreaterThan(0);
      expect(floor(end, 1), use).toBeLessThanOrEqual(12 * 10_000 * G.far[use] * O.zone_share[use]);
    }
    expect(floor(run(landed('residential'), 24), 1)).toBe(0);
  });

  it('bring no posts and cost the city nothing', () => {
    const a = run(landed('commercial'), 6), b = run(landed('commercial'), 6, NONE);
    expect(floor(a, 1)).toBeGreaterThan(0);
    expect(floor(b, 1)).toBe(0);
    // the builders draw a few migrants, whose baseline services the city pays; nothing else differs
    const paid = (s: GameState) => s.fiscal.ledger.filter((e) => e.type === 'project');
    expect(paid(a)).toEqual(paid(b));
    expect(a.firms.map((f) => f.jobs)).toEqual(b.firms.map((f) => f.jobs));
  });

  it("their builders' camps are not held against the city", () => {
    const s = initial(), block = s.blocks[0]!;
    const site = (archetype: BuildingArchetype) => { const t = structuredClone(s);
      t.blocks[0]!.cohorts.push({ ...block.cohorts[0]!, archetype, stage: 'under_construction', m2: 200_000 }); return t; };
    expect(shedBedsOf(site('office').blocks[0]!, params)).toBeGreaterThan(0);
    expect(shedScrutiny(site('office'), params)).toBe(shedScrutiny(s, params));
    expect(shedScrutiny(site('shop_market'), params)).toBeGreaterThan(shedScrutiny(s, params));
  });

  it("count in the floor compared with the record; the villagers' own floor does not", () => {
    const s = initial(), of = (t: GameState) => TARGET_MEASURES['target.buildings.floor']!.of({ quarters: [t, t, t, t], state: t } as never, params);
    const more = (archetype: BuildingArchetype) => { const t = structuredClone(s);
      t.blocks[0]!.cohorts.push({ era: t.blocks[0]!.cohorts[0]!.era, use: 'office', stage: 'completed', legality: 'permitted', archetype, m2: 1000 }); return of(t) - of(s); };
    expect(more('office')).toBe(1000);
    expect(more('village_house')).toBe(0);
  });
});
