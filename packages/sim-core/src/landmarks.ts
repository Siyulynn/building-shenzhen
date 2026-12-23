/**
 * R13 C2 (phase1-slice.md §5.3): named historic sites the map can set aside, compiled from the design map's
 * `context` records (`data/starts/slice_historical_zones.json`). Content, never state: an event that designates one
 * copies only the resulting zone into `GameState`.
 */
import type { LandUse } from './enums.js';
import { LAND_USES } from './enums.js';
import type { AreasContent, LocalizedString } from './state.js';
import { cellsOfRuns } from './zones.js';

/** A named footprint the game may designate or protect from the opening. `use` is absent for yards and opening cores. */
export interface Landmark {
  id: string; name: LocalizedString;
  use?: LandUse;
  openingProtected?: true;
  cells: readonly number[];
}

interface RawLandmark {
  id?: unknown; name?: { zh?: unknown; en?: unknown }; kind?: unknown; runs?: unknown; protected?: unknown;
}

const SETTABLE: Readonly<Record<string, LandUse>> = { park: 'park', civic: 'civic' };

/** Union of cells protected from new zoning/clearing/structures from opening (phase1-slice.md §5.3). */
export function openingProtectedCells(landmarks?: readonly Landmark[]): ReadonlySet<number> {
  const out = new Set<number>();
  for (const lm of landmarks ?? []) if (lm.openingProtected) for (const c of lm.cells) out.add(c);
  return out;
}

/** Validate the design map's `context` list and compile each footprint to sorted cell indices. */
export function compileLandmarks(raw: unknown, areas: AreasContent): Landmark[] {
  const list = (raw as { context?: unknown } | undefined)?.context;
  if (list === undefined) return [];
  if (!Array.isArray(list)) throw new Error('historical zones: context must be a list');
  const playableCells = new Set(areas.areas.filter((a) => a.access === 'playable')
    .flatMap((a) => cellsOfRuns(a.runs, areas.grid)));
  const playable = (c: number) => playableCells.has(c);
  const seen = new Set<string>();
  return (list as RawLandmark[]).map((r, i) => {
    if (typeof r?.id !== 'string' || !r.id) throw new Error(`context[${i}]: id is missing`);
    if (seen.has(r.id)) throw new Error(`historical zones: duplicate context id ${r.id}`);
    seen.add(r.id);
    if (typeof r.name?.zh !== 'string' || typeof r.name?.en !== 'string') throw new Error(`${r.id}: name needs zh and en`);
    if (typeof r.kind !== 'string') throw new Error(`${r.id}: kind is missing`);
    if (r.protected !== undefined && typeof r.protected !== 'boolean') throw new Error(`${r.id}: protected must be boolean`);
    const cells = cellsOfRuns(r.runs, areas.grid);
    if (!cells.length) throw new Error(`${r.id}: the footprint has no cell inside the grid`);
    const use = (LAND_USES as readonly string[]).includes(r.kind) ? (r.kind as LandUse) : SETTABLE[r.kind];
    if ((use !== undefined || r.protected) && cells.some((c) => !playable(c))) {
      throw new Error(`${r.id}: a settable or protected site must lie inside the playable areas`);
    }
    return {
      id: r.id, name: { zh: r.name.zh, en: r.name.en },
      ...(use !== undefined ? { use } : {}),
      ...(r.protected ? { openingProtected: true as const } : {}),
      cells,
    };
  });
}
