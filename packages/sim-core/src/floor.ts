/**
 * What stands on each hectare (zoning-and-redevelopment.md §2 and §5). Firms and cohorts stay the stock of floor;
 * these records say which cells hold it, so floor and prepared land stay put when the plan above them changes.
 * No draw and no money: floor is packed on the fewest cells, those nearest a road first.
 */
import { buildableNow } from './fill.js';
import { INTENSITIES, USE_OF, type Intensity } from './enums.js';
import { netLand, type CellLand } from './land.js';
import { intensityOf, type GrowthParams } from './params.js';
import type { StartNetwork } from './sites.js';
import type { Cohort, FloorRecord, FloorUse, GameState, Zone } from './state.js';
import { spatialViews } from './works.js';
import { cellsOfRuns, runsOfCells } from './zones.js';

// ---- the tier a cell was prepared for ----

/** Record the tier these cells are now prepared for, in place of an earlier one. Standard is the default and is not stored. */
export function setLandTier(s: GameState, cells: readonly number[], tier: Intensity): void {
  if (!cells.length || (tier === 'standard' && !s.landTier)) return;
  const now = new Set(cells);
  const list = (k: 'low' | 'high') => {
    const rest = cellsOfRuns(s.landTier?.[k] ?? [], s.grid).filter((c) => !now.has(c));
    return runsOfCells((k === tier ? [...rest, ...now] : rest).sort((a, b) => a - b), s.grid.width);
  };
  s.landTier = { low: list('low'), high: list('high') };
}

/** The tier of each serviced cell not at standard. */
export function landTiers(s: GameState): Map<number, Intensity> {
  return new Map((['low', 'high'] as const).flatMap((k) => cellsOfRuns(s.landTier?.[k] ?? [], s.grid).map((c) => [c, k] as const)));
}

/** The lower of a zone's planned tier and what its cell was prepared for: what may stand there now. */
export function effectiveTier(z: Pick<Zone, 'intensity'>, prepared: Intensity | undefined): Intensity {
  return INTENSITIES[Math.min(INTENSITIES.indexOf(z.intensity ?? 'standard'), INTENSITIES.indexOf(prepared ?? 'standard'))]!;
}

/**
 * The part of these serviced cells' land that doesn't count at the zone's planned tier, because it was prepared for a
 * lower one, in m² of land. Zero for a zone whose land was all prepared under its present plan.
 */
export function tierShortfallM2(s: GameState, z: Zone, cells: readonly number[], land: CellLand, G: GrowthParams | undefined): number {
  const planned = z.intensity ?? 'standard';
  if (!G || planned === 'low' || (planned === 'standard' && !s.landTier?.low.length)) return 0;
  const tiers = landTiers(s), full = intensityOf(G, z).far;
  let short = 0;
  for (const c of cells) {
    const tier = effectiveTier(z, tiers.get(c));
    if (tier !== planned) short += land(c) * (1 - intensityOf(G, { intensity: tier }).far / full);
  }
  return short;
}

// ---- floor by cell ----

/**
 * The floor of everything built or building on a zone's land: its firms' factories and dormitories and its organic
 * cohorts, plus floor an earlier zone left on its cells, less its own floor that now lies outside it.
 */
export function zoneBuiltM2(s: GameState, zone: number): number {
  let m2 = 0;
  for (const f of s.firms) if (f.zone === zone) m2 += f.floorM2 + f.dormM2;
  for (const b of s.blocks) for (const c of b.cohorts) if (c.zone === zone && c.firm === undefined && c.stage !== 'demolished') m2 += c.m2;
  const z = s.zones.find((q) => q.id === zone);
  if (!z || !s.floor?.length) return m2;
  const cells = new Set(cellsOfRuns(z.runs, s.grid));
  for (const r of s.floor) if ((r.zone === zone) !== cells.has(r.cell)) m2 += r.zone === zone ? -r.m2 : r.m2;
  return m2;
}

/** A cohort finished: its floor on the map is no longer a building site. */
export function finishFloor(s: GameState, c: Cohort): void {
  if (!s.floor || (c.firm === undefined && c.zone === undefined)) return;
  for (const r of s.floor) {
    if (!r.building || r.use !== c.use) continue;
    if (c.firm !== undefined ? r.firm === c.firm : r.zone === c.zone && r.builder === c.builder && r.due === c.due) {
      delete r.building; delete r.due;
    }
  }
}

/** Independent builders' finished floor of one kind on one cell is one record. A firm keeps its own. */
function merged(floor: readonly FloorRecord[]): FloorRecord[] {
  const out: FloorRecord[] = [], at = new Map<string, FloorRecord>();
  for (const r of floor) {
    if (r.firm !== undefined || r.building) { out.push(r); continue; }
    const key = `${r.cell}|${r.zone}|${r.use}|${r.builder}|${r.estimated ?? ''}`, same = at.get(key);
    if (same) same.m2 += r.m2; else { at.set(key, r); out.push(r); }
  }
  return out;
}

/** A hall an estate company built that no firm has taken yet (b&c §13.3). */
export const isEstate = (c: Cohort): boolean => c.archetype === 'standard_factory' && c.builder === 'organisation' && c.firm === undefined && c.zone !== undefined;
const isEstateRecord = (r: FloorRecord) => r.use === USE_OF.standard_factory && r.builder === 'organisation' && r.firm === undefined;

/** Finished estate floor waiting for a tenant in a zone, in m². */
export const emptyHallsM2 = (s: GameState, zone: number): number => s.blocks.reduce((n, b) =>
  n + b.cohorts.reduce((k, c) => k + (c.zone === zone && c.stage === 'completed' && isEstate(c) ? c.m2 : 0), 0), 0);

/** Take finished empty hall out of a zone's estate stock; the caller says whose it becomes. The records' m² pass through `give`. */
export function takeHall(s: GameState, zone: number, m2: number, give: (r: FloorRecord) => void): void {
  let left = m2;
  for (const b of s.blocks) {
    for (const c of b.cohorts) {
      if (left <= 0) break;
      if (c.zone !== zone || c.stage !== 'completed' || !isEstate(c)) continue;
      const take = Math.min(left, c.m2);
      c.m2 -= take; left -= take;
    }
    b.cohorts = b.cohorts.filter((c) => c.m2 > 0);
  }
  if (left > 1e-6) throw new Error(`zone ${zone} is ${left} m² short of empty hall`);
  let map = m2;
  for (const r of [...s.floor ?? []]) {
    if (map <= 0) return;
    if (r.zone !== zone || r.building || !isEstateRecord(r)) continue;
    const take = Math.min(map, r.m2);
    map -= take;
    if (take < r.m2) { r.m2 -= take; const part = { ...r, m2: take }; s.floor!.push(part); give(part); } else give(r);
  }
}

type Part = Omit<FloorRecord, 'cell'>;
export interface FloorContent { network: StartNetwork; buildable?: { cells: Uint32Array } }

/**
 * Give every zone building that has no place yet its cells. New floor is placed in the month it starts. A save from
 * before these records has none, so all of its floor is placed at once and marked `estimated`.
 */
export function placeFloor(s: GameState, g: FloorContent, G: GrowthParams): void {
  const estimated = s.floor === undefined;
  const floor = s.floor ??= [];
  const zones = new Set(s.zones.map((z) => z.id));
  const firms = new Set<string>(), lots = new Set<string>();
  const lot = (c: { zone?: number; use: FloorUse; builder?: string; due?: number }) => `${c.zone}|${c.use}|${c.builder}|${c.due}`;
  for (const r of floor) if (r.firm !== undefined) firms.add(`${r.firm}|${r.use}`); else if (r.building) lots.add(lot(r));

  const jobs = new Map<number, Part[][]>();
  const add = (zone: number, parts: Part[]) => {
    const real = parts.filter((x) => x.m2 > 0).map((x) => (estimated ? { ...x, estimated: true as const } : x));
    if (real.length) jobs.set(zone, [...(jobs.get(zone) ?? []), real]);
  };
  const sites = new Set(s.blocks.flatMap((b) => b.cohorts.flatMap((c) => (c.firm !== undefined && c.stage === 'under_construction' ? [`${c.firm}|${c.use}`] : []))));
  for (const f of s.firms) {
    if (f.zone === undefined || !zones.has(f.zone)) continue;
    const zone = f.zone;
    add(zone, ([[USE_OF[f.sector === 'services' ? 'shop_market' : 'standard_factory'], f.floorM2], [USE_OF.dormitory, f.dormM2]] as const)
      .filter(([use]) => !firms.has(`${f.id}|${use}`)).map(([use, m2]) => ({ zone, use, m2, firm: f.id, ...(sites.has(`${f.id}|${use}`) ? { building: true as const } : {}) })));
  }
  for (const b of s.blocks) for (const c of b.cohorts) {
    if (c.zone === undefined || c.firm !== undefined || c.stage === 'demolished' || !zones.has(c.zone)) continue;
    const building = c.stage !== 'completed';
    if (building ? lots.has(lot(c)) : !estimated) continue;
    add(c.zone, [{ zone: c.zone, use: c.use, m2: c.m2, ...(c.builder ? { builder: c.builder } : {}),
      ...(building ? { building: true as const, ...(c.due !== undefined ? { due: c.due } : {}) } : {}) }]);
  }
  if (jobs.size) {
    const land = netLand(s, g.network), { frontage } = spatialViews(s, g.network), tiers = landTiers(s);
    const served = new Set(cellsOfRuns(s.servicedLand, s.grid)), buildable = g.buildable && new Set(buildableNow(s, g.buildable).cells);
    const used = new Map<number, number>();
    for (const r of floor) used.set(r.cell, (used.get(r.cell) ?? 0) + r.m2);
    for (const [id, list] of jobs) {
      const z = s.zones.find((q) => q.id === id)!, far = (G.far as Partial<Record<string, number>>)[z.use] ?? 1;
      const inZone = cellsOfRuns(z.runs, s.grid);
      const near = (c: number) => frontage.get(c)?.depth ?? Infinity;
      const cells = inZone.filter((c) => land(c) > 0 && (!buildable || buildable.has(c)))
        .sort((a, b) => (near(a) === near(b) ? 0 : near(a) - near(b)) || a - b);
      const ready = cells.filter((c) => served.has(c) && frontage.has(c)), rest = cells.filter((c) => !ready.includes(c));
      const room = (c: number) => Math.max(0, Math.floor(land(c) * far
        * intensityOf(G, { intensity: served.has(c) ? effectiveTier(z, tiers.get(c)) : z.intensity ?? 'standard' }).far) - (used.get(c) ?? 0));
      for (const parts of list) {
        let left = parts.reduce((n, x) => n + x.m2, 0);
        const put = (cell: number, most: number) => {
          for (const x of parts) {
            const m2 = Math.min(x.m2, most);
            if (m2 <= 0) continue;
            floor.push({ cell, ...x, m2 });
            x.m2 -= m2; most -= m2; left -= m2;
            used.set(cell, (used.get(cell) ?? 0) + m2);
          }
        };
        // prepared land first; the mayor's shortcut (phase1-slice §5.7) may build ahead of it
        for (const pool of [ready, rest]) {
          if (left <= 0) break;
          const whole = pool.find((c) => room(c) >= left);
          if (whole !== undefined) put(whole, left);
          else for (const c of [...pool].sort((a, b) => room(b) - room(a))) { if (left <= 0) break; put(c, room(c)); }
        }
        if (left > 0) put(cells[0] ?? inZone[0]!, left);      // rounding, or more floor than the plan allows
      }
    }
  }
  s.floor = merged(floor);
}

/** What stands on a cell, by use: finished and still being built, in m². */
export function floorAt(s: GameState, cells: ReadonlySet<number>): Map<FloorUse, { built: number; building: number; estimated: boolean }> {
  const out = new Map<FloorUse, { built: number; building: number; estimated: boolean }>();
  for (const r of s.floor ?? []) {
    if (!cells.has(r.cell)) continue;
    const x = out.get(r.use) ?? { built: 0, building: 0, estimated: false };
    x[r.building ? 'building' : 'built'] += r.m2;
    x.estimated ||= r.estimated === true;
    out.set(r.use, x);
  }
  return out;
}
