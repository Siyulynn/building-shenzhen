/** needs-and-mood.md §3: children are part of the people already counted, never extra. */
import { describe, expect, it } from 'vitest';
import { areaLifeStages, lifeStages, validateParams } from '../src/index.js';
import { initial, params } from './fixtures.js';

describe('life stages', () => {
  it('sum to the people of every group, area and the slice', () => {
    const s = initial();
    for (const g of s.pops) {
      const x = lifeStages(g, params);
      expect(x.smallChildren + x.pupils + x.adults).toBe(g.size);
    }
    const all = areaLifeStages(s, params);
    expect(all.smallChildren + all.pupils + all.adults).toBe(s.pops.reduce((n, g) => n + g.size, 0));
    const byArea = [...new Set(s.pops.map((g) => g.area))].map((a) => areaLifeStages(s, params, a));
    expect(byArea.reduce((n, x) => n + x.pupils, 0)).toBe(all.pupils);
  });

  it('gives children to families and none to workers in dormitories', () => {
    expect(lifeStages({ kind: 'urban_resident', size: 1000 }, params).pupils).toBeGreaterThan(0);
    expect(lifeStages({ kind: 'migrant_factory', size: 1000 }, params)).toEqual({ smallChildren: 0, pupils: 0, adults: 1000 });
  });

  it('counts everyone as an adult without the params block', () => {
    const { households: _, ...rest } = params;
    expect(lifeStages({ kind: 'villager', size: 100 }, rest)).toEqual({ smallChildren: 0, pupils: 0, adults: 100 });
  });

  it('refuses shares that leave no room for the workers', () => {
    const bad = structuredClone(params);
    bad.households!.pupils.villager = 0.5;
    expect(() => validateParams(bad)).toThrow(/households/);
  });
});
