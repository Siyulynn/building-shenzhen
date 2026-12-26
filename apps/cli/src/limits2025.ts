/**
 * A sanity check on any earlier city: no area should be more built up than it is in 2025 (docs/design/systems/city-2025.md §5).
 * The 2025 figures come from `pipeline/city_2025.py`. It blocks nothing.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CELL_M2, cellsOfRuns, LAND_COVER_CLASSES, netLand, roadClasses, type GameState, type Slice } from '@sz/sim-core';
import { ROOT } from './slice.js';

interface Limit { id: number; name: { zh: string; en: string }; land_ha: number; built_ha: number; under_main_roads: number }
export interface LimitRow { id: number; name: string; built: number; builtMax: number; roads: number; roadsMax: number; over: ('built' | 'roads')[] }

/** A hectare counts as built from 500 m² of building on both sides, so a zone counts no more hectares than its floor fills. */
export const BUILT_M2 = 500;

export function limits2025(s: GameState, slice: Slice): LimitRow[] {
  const { limits } = JSON.parse(readFileSync(join(ROOT, 'apps/slice-ui/public/city-2025/index.json'), 'utf8')) as { limits: Limit[] };
  const land = netLand(s, slice.startNetwork), roads = roadClasses(s, slice.startNetwork), cover = slice.tick.landcover;
  const floor = new Map<number, number>();
  for (const b of s.blocks) for (const c of b.cohorts) if (c.zone !== undefined && c.stage === 'completed') floor.set(c.zone, (floor.get(c.zone) ?? 0) + c.m2);
  return s.areas.filter((a) => a.access === 'playable').flatMap((a) => {
    const top = limits.find((l) => l.id === a.id);
    if (!top) return [];
    const cells = new Set(a.cells), zoned = new Set<number>();
    let built = 0;
    for (const z of s.zones) {
      const own = cellsOfRuns(z.runs, s.grid).filter((c) => cells.has(c));
      for (const c of own) zoned.add(c);
      built += Math.min(own.length, Math.floor((floor.get(z.id) ?? 0) * own.length / z.cellCount / BUILT_M2));
    }
    if (cover) for (const c of a.cells) if (!zoned.has(c) && ['village', 'town'].includes(LAND_COVER_CLASSES[cover.classOf[c]!]!)) built++;
    let paved = 0;
    for (const c of roads.keys()) if (cells.has(c)) paved += CELL_M2 - land(c);
    const row = { id: a.id, name: top.name.en, built, builtMax: top.built_ha, roads: Math.round(paved / CELL_M2), roadsMax: Math.round(top.under_main_roads * top.land_ha) };
    return [{ ...row, over: [...(row.built > row.builtMax ? ['built' as const] : []), ...(row.roads > row.roadsMax ? ['roads' as const] : [])] }];
  });
}

export function limitsText(rows: readonly LimitRow[]): string {
  const line = (r: LimitRow) => `  ${r.name.padEnd(34)}${`${r.built} / ${r.builtMax}`.padStart(14)}${`${r.roads} / ${r.roadsMax}`.padStart(14)}  ${r.over.length ? `MORE THAN 2025: ${r.over.join(', ')}` : ''}`;
  return [`Hectares against today's city`, `  ${'game / 2025'.padEnd(34)}${'built on'.padStart(14)}${'main roads'.padStart(14)}`, ...rows.map((r) => line(r).trimEnd())].join('\n');
}
