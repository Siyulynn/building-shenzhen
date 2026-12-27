import { describe, expect, it } from 'vitest';
import type { FamilyId } from '../src/campaign-architecture.js';
import { pouredFloors, rooftop } from '../src/campaign-rooftops.js';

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
