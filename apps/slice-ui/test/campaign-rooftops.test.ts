import { describe, expect, it } from 'vitest';
import { fabricLayout } from '../src/pilot/fabric.js';
import type { LivePlot } from '../src/live-city.js';
import { resolvePlotArchitecture, type FamilyId } from '../src/campaign-architecture.js';
import { courtStairs, eligibleCourt, luohuCap, pouredFloors, rooftop, type RoofPiece } from '../src/campaign-rooftops.js';

const families: FamilyId[] = ['planned_court', 'planned_row', 'industrial_block', 'industrial_shed', 'commercial_podium',
  'commercial_shop', 'generic_shell', 'dongmen_market', 'settlement_rental', 'construction_works'];
const ids = Array.from({ length: 200 }, (_, i) => `z7:cell-${i}:${i % 4}`);

describe('Phase B1 rooftops and building sites', () => {
  it('keeps every piece inside the roof, on any size of building', () => {
    for (const family of families) for (const id of ids) for (const [w, d, h] of [[5, 5, 6], [9, 8, 9], [40, 14, 24], [88, 28, 12], [30, 28, 80]] as const) {
      for (const r of rooftop(id, family, w, d, h)) {
        expect(Math.abs(r.x) + r.w / 2).toBeLessThan(w / 2);
        expect(Math.abs(r.z) + r.d / 2).toBeLessThan(d / 2);
      }
    }
  });

  it('leaves some roofs empty, varies the rest and gives one building the same roof every time', () => {
    for (const family of ['planned_row', 'industrial_block', 'commercial_podium', 'generic_shell'] as const) {
      const roofs = ids.map(id => JSON.stringify(rooftop(id, family, 40, 16, 24)));
      expect(roofs.filter(r => r === '[]').length).toBeGreaterThan(10);
      expect(new Set(roofs).size).toBeGreaterThan(3);
      expect(ids.map(id => JSON.stringify(rooftop(id, family, 40, 16, 24)))).toEqual(roofs);
    }
  });

  it("never covers a clinic's cross or a station's board", () => {
    let shown = 0;
    for (const family of families) for (const id of ids) for (const [w, d] of [[40, 14], [22, 18], [88, 28]] as const) {
      for (const r of rooftop(id, family, w, d, 24, true)) {
        shown++;
        expect(Math.abs(r.x) - r.w / 2 >= 3.7 || Math.abs(r.z) - r.d / 2 >= 3.7).toBe(true);
      }
    }
    expect(shown).toBeGreaterThan(0);
  });

  it('pours evenly spaced floors that stop below the finished height', () => {
    for (const h of [3, 6, 12, 21, 33]) {
      const floors = pouredFloors(h);
      expect(floors.length).toBeGreaterThan(0);
      expect(floors.at(-1)!).toBeCloseTo(h * .84);
      expect([...floors].sort((a, b) => a - b)).toEqual(floors);
    }
  });
});

describe('C3B courtyard stair enclosures', () => {
  const p: LivePlot = {
    id: 'zone:3:346687:court:0', cell: 346687, centre: [35500, 37161], yaw: 0, palette: 0,
    width: 62, depth: 18, height: 18, builtUse: 'residential', stage: 'settled', court: true, roof: 'terrace',
  };
  const arch = resolvePlotArchitecture(p, 7);
  const stair: RoofPiece = { part: 'stair', x: 0, z: 0, y: 0, w: 3.2, h: 2.4, d: 3.6 };
  const tank: RoofPiece = { part: 'tank', x: 4, z: 0, y: 0, w: 2.2, h: 1.7, d: 2.2 };

  it('limits the trial to four through seven storeys of finished local fabric', () => {
    expect(eligibleCourt({ ...p, height: 12 }, arch, false)).toBe(true);
    expect(eligibleCourt({ ...p, height: 21, stage: 'extended', yaw: Math.PI / 2 }, arch, false)).toBe(true);
    expect(eligibleCourt(p, arch, true)).toBe(false);
    expect(eligibleCourt(p, resolvePlotArchitecture(p, 2), false)).toBe(false);
    expect(eligibleCourt(p, { ...arch, familyId: 'planned_row' }, false)).toBe(false);
    expect(eligibleCourt(p, { ...arch, retrofitShopfront: true }, false)).toBe(false);
    const exclusions: Partial<LivePlot>[] = [
      { height: 9 }, { height: 24 }, { stage: 'yard' }, { stage: 'frame' }, { roof: 'lean' },
      { court: undefined }, { builtUse: 'industrial' }, { form: 'block' }, { refit: 'facade' },
      { tower: { width: 9, depth: 8, height: 22 } }, { mixedFrontage: 'commercial' },
    ];
    for (const change of exclusions) expect(eligibleCourt({ ...p, ...change }, arch, false)).toBe(false);
  });

  it('keeps stair centres, tank objects, empty roofs and input order intact', () => {
    const pieces = [stair, tank];
    const next = courtStairs(pieces, 20, 14);
    expect(next).toEqual([{ ...stair, w: 4.8, d: 3.8, h: 2.05 }, tank]);
    expect(next[1]).toBe(tank);
    expect(stair.w).toBe(3.2);
    expect(courtStairs([tank, stair], 20, 14)).toEqual([tank, next[0]]);
    expect(courtStairs([], 20, 14)).toEqual([]);
  });

  it('fits the actual 18 m court lot after fabric setbacks and leaves the tank side clear', () => {
    const layout = fabricLayout(p.id), w = p.width * layout.w, d = p.depth * layout.d;
    const pieces = rooftop(p.id, 'planned_court', w, d, p.height);
    const changed = courtStairs(pieces, w, d);
    expect(changed).not.toBe(pieces);
    expect(changed.filter(r => r.part === 'stair')).toHaveLength(2);
    for (const r of changed) expect(Math.abs(r.z) + r.d / 2 + .12).toBeLessThanOrEqual(d / 2 - 1);
  });

  it('allows an exact fit including the lip and rejects a whole conflicting roof', () => {
    const single = [stair];
    expect(courtStairs(single, 7.04, 6.04)).not.toBe(single);
    expect(courtStairs(single, 7.039, 6.04)).toBe(single);
    expect(courtStairs(single, 7.04, 6.039)).toBe(single);
    expect(courtStairs(single, 20, NaN)).toBe(single);
    for (const other of [{ ...tank, x: 3.55 }, { ...stair, x: 4.99 }, { ...stair, x: 7, h: 2 }]) {
      const pieces = [stair, other];
      expect(courtStairs(pieces, 24, 14)).toBe(pieces);
    }
  });
});

describe('C3C Luohu commercial parapets', () => {
  const p: LivePlot = {
    id: 'luohu-block', cell: 1, centre: [100, 100], yaw: .37, palette: 0,
    width: 34, depth: 25, height: 32, roof: 'terrace', builtUse: 'commercial', stage: 'settled', form: 'block',
  };
  const arch = resolvePlotArchitecture(p, 2);

  it('keeps the stepped plate within the existing parapet with a recessed lip and a thick shadow caster', () => {
    const [lip, plate] = luohuCap(p, arch, false)!;
    expect(lip.w).toBeCloseTo(p.width + 1.15);
    expect(lip.d).toBeCloseTo(p.depth + 1.15);
    expect(lip.y - lip.h / 2).toBeCloseTo(-.06);
    expect(plate.y + plate.h / 2).toBeCloseTo(.82);
    expect(plate.y - plate.h / 2).toBeCloseTo(0);
    expect(lip.y + lip.h / 2).toBeCloseTo(.82 - .35);
    expect(plate.w).toBeCloseTo(lip.w - 2);
    expect(plate.d).toBeCloseTo(lip.d - 2);
    expect(plate.color).toBe(arch.roof);
    expect(luohuCap({ ...p, stage: 'extended', yaw: 0 }, arch, false)).toEqual([lip, plate]);
  });

  it('excludes protected cells, Area 3, unfinished plots, refits and tower pairs', () => {
    expect(luohuCap(p, arch, true)).toBeUndefined();
    expect(luohuCap(p, resolvePlotArchitecture(p, 3), false)).toBeUndefined();
    expect(luohuCap(p, { ...arch, familyId: 'commercial_shop' }, false)).toBeUndefined();
    expect(luohuCap(p, { ...arch, parapetBreak: false }, false)).toBeUndefined();
    expect(luohuCap(p, { ...arch, retrofitShopfront: true }, false)).toBeUndefined();
    const tower = { width: 20, depth: 16, height: 70 };
    const exclusions: Partial<LivePlot>[] = [
      { tower }, { form: 'podium', tower }, { form: undefined }, { stage: 'yard' }, { stage: 'frame' },
      { builtUse: 'industrial' }, { refit: 'facade' }, { mixedFrontage: 'commercial' }, { width: .5 },
    ];
    for (const change of exclusions) expect(luohuCap({ ...p, ...change }, arch, false)).toBeUndefined();
  });
});
