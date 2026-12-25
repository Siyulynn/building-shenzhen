/**
 * What stands on each hectare (zoning-and-redevelopment.md §2 and §5): every zone building's floor lies on cells and
 * adds up to the stock, and neither floor nor prepared land is forgotten when the plan above it is redrawn.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  Rng, applyTurnAction, cellsOfRuns, createTickSteps, developableLand, floorAt, landTiers, loadGame, placeFloor, saveFromJson,
  saveGame, saveToJson, setLandTier, zoneBuiltM2, zoneRoomM2, type GameState,
} from '../src/index.js';
import { play } from '../../../apps/cli/src/slice.js';
import { UNGATED, content, params, slice } from './fixtures.js';

const G = params.growth!, STEPS = createTickSteps(params, UNGATED);
const g = { network: UNGATED.network!, ...(UNGATED.buildable ? { buildable: UNGATED.buildable } : {}) };
const copy = (s: GameState) => loadGame(saveFromJson(saveToJson(saveGame(s, new Rng(1), content)))).state;
const room = (s: GameState, id: number) => zoneRoomM2(s, s.zones.find((z) => z.id === id)!, developableLand(s, g, G).get(id)!, G);

let s: GameState;                                          // the scripted city in January 1984
beforeAll(() => { s = play(slice, { policy: 'historical_prologue', seed: 1, quarters: 18 }).final; });

/** Every zone's records add up to its firms and independent builders, by use and by whether they are finished. */
function reconcile(q: GameState): void {
  for (const z of q.zones) {
    const want = new Map<string, number>(), have = new Map<string, number>();
    const add = (m: Map<string, number>, use: string, building: boolean, m2: number) => { if (m2) m.set(`${use}|${building}`, (m.get(`${use}|${building}`) ?? 0) + m2); };
    const sites = new Map(q.blocks.flatMap((b) => b.cohorts.filter((c) => c.firm !== undefined).map((c) => [`${c.firm}|${c.use}`, c] as const)));
    for (const f of q.firms) if (f.zone === z.id) for (const [use, m2] of [[f.sector === 'services' ? 'shop' : 'factory', f.floorM2], ['dormitory', f.dormM2]] as const) {
      add(want, use, sites.has(`${f.id}|${use}`), m2);
    }
    for (const b of q.blocks) for (const c of b.cohorts) if (c.zone === z.id && c.firm === undefined) add(want, c.use, c.stage !== 'completed', c.m2);
    for (const r of q.floor!) if (r.zone === z.id) add(have, r.use, r.building === true, r.m2);
    expect([...have].sort()).toEqual([...want].sort());
    const cells = new Set(cellsOfRuns(z.runs, q.grid));
    expect(q.floor!.filter((r) => r.zone === z.id).every((r) => cells.has(r.cell) && Number.isInteger(r.m2) && r.m2 > 0)).toBe(true);
  }
}

describe('floor by hectare', () => {
  it('adds up to the stock of floor in every zone, in one place each', () => {
    expect(s.floor!.length).toBeGreaterThan(100);
    reconcile(s);
    expect(s.floor!.some((r) => r.estimated)).toBe(false);
    expect(new Set(s.floor!.filter((r) => r.firm !== undefined).map((r) => r.firm)).size).toBe(s.firms.filter((f) => f.zone !== undefined).length);
  });

  it('keeps each cell within what its zone allows, on land that is prepared', () => {
    const served = new Set(cellsOfRuns(s.servicedLand, s.grid));
    const zone1 = s.zones.find((z) => z.id === 1)!;
    const all = [...floorAt(s, new Set(cellsOfRuns(zone1.runs, s.grid))).values()].reduce((n, x) => n + x.built + x.building, 0);
    expect(all).toBe(zoneBuiltM2(s, 1));
    for (const r of s.floor!) expect(served.has(r.cell)).toBe(true);
  });

  it('is still there when the zone is removed and drawn again', () => {
    const q = copy(s), z = q.zones.find((x) => x.id === 1)!, before = room(q, 1), built = zoneBuiltM2(q, 1);
    expect(built).toBeGreaterThan(200_000);
    const { use, runs } = z;
    applyTurnAction(q, { type: 'remove_zone', zone: 1 }, STEPS);
    applyTurnAction(q, { type: 'create_zone', use, runs }, STEPS);
    const id = q.zones.at(-1)!.id;
    expect(id).not.toBe(1);
    expect([zoneBuiltM2(q, id), room(q, id)]).toEqual([built, before]);
  });

  it('gives an older save its floor back, marked as an estimate', () => {
    const save = saveGame(s, new Rng(1), content);
    const { floor: _floor, landTier: _tier, ...old } = save.body.state as GameState;
    const q = loadGame({ ...save, header: { ...save.header, version: 14 }, body: { ...save.body, state: old } }).state;
    expect(q.floor).toBeUndefined();
    placeFloor(q, g, G);
    reconcile(q);
    expect(q.floor!.every((r) => r.estimated)).toBe(true);
    for (const z of q.zones) expect([zoneBuiltM2(q, z.id), room(q, z.id)]).toEqual([zoneBuiltM2(s, z.id), room(s, z.id)]);
    const once = saveToJson(saveGame(q, new Rng(1), content));
    placeFloor(q, g, G);                                   // nothing left to place
    expect(saveToJson(saveGame(q, new Rng(1), content))).toBe(once);
  });
});

describe('the tier land was prepared for', () => {
  it('caps a denser plan until the land is prepared again, and a thinner plan caps denser land', () => {
    const q = copy(s), z = q.zones.find((x) => x.id === 1)!, standard = room(q, 1) + zoneBuiltM2(q, 1);
    const total = () => room(q, 1) + zoneBuiltM2(q, 1);
    z.intensity = 'high';
    expect(total()).toBe(standard);
    setLandTier(q, cellsOfRuns(z.runs, q.grid), 'high');
    expect(total()).toBe(Math.floor(standard * G.intensity!.high.far));
    z.intensity = 'low';
    expect(developableLand(q, g, G).get(1)! * G.far.industrial * G.intensity!.low.far).toBeCloseTo(standard * G.intensity!.low.far);
  });

  it('is read from the zones when an older save loads, as the run recorded it', () => {
    expect(s.landTier!.low.length).toBeGreaterThan(0);
    const save = saveGame(s, new Rng(1), content);
    const { landTier: _tier, ...old } = save.body.state as GameState;
    const back = loadGame({ ...save, header: { ...save.header, version: 14 }, body: { ...save.body, state: old } }).state;
    expect(back.landTier).toEqual(s.landTier);
    expect(landTiers(back).get(cellsOfRuns(s.landTier!.low, s.grid)[0]!)).toBe('low');
  });
});
