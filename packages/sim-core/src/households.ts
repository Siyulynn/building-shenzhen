/** Who the people of an area are, by stage of life (needs-and-mood.md §3). Derived from the groups; nothing is stored. */
import type { SliceParams } from './params.js';
import type { GameState, PopGroup } from './state.js';

export interface LifeStages { smallChildren: number; pupils: number; adults: number }

/** A group's people by stage. The children are part of `size`, so the three always sum to it. */
export function lifeStages(g: Pick<PopGroup, 'kind' | 'size'>, p: SliceParams): LifeStages {
  const smallChildren = Math.floor(g.size * (p.households?.small_children[g.kind] ?? 0));
  const pupils = Math.floor(g.size * (p.households?.pupils[g.kind] ?? 0));
  return { smallChildren, pupils, adults: g.size - smallChildren - pupils };
}

/** The same over every group in an area, or in the whole slice when no area is given. */
export function areaLifeStages(s: GameState, p: SliceParams, area?: number): LifeStages {
  const out: LifeStages = { smallChildren: 0, pupils: 0, adults: 0 };
  for (const g of s.pops) {
    if (area !== undefined && g.area !== area) continue;
    const x = lifeStages(g, p);
    out.smallChildren += x.smallChildren; out.pupils += x.pupils; out.adults += x.adults;
  }
  return out;
}
