/**
 * Single exhaustive physical classification of floor records shared by the block inspector
 * (block-view.ts) and the 3D live city (live-city.ts).
 */
import type { FloorRecord, FloorUse, LandUse } from '@sz/sim-core';

export type BuiltUse = 'industrial' | 'commercial' | 'residential';
export type ShellUse = BuiltUse | 'neutral';

/** Stable tie-break order for dominant completed use, independent of the zone's planned use. */
export const BUILT_USE_ORDER: readonly BuiltUse[] = ['industrial', 'commercial', 'residential'];

/**
 * Resolve the inspector's effective FloorUse label for a record.
 * Factory blocks only take the warehouses among `office` records (b&c §13.3).
 */
export function inspectorFloorUse(use: FloorUse, planned?: LandUse): FloorUse {
  return use === 'office' && planned === 'industrial' ? 'warehouse' : use;
}

/** Exhaustive mapping from every FloorUse value to its physical bucket. */
export function classifyFloorUse(use: FloorUse, planned?: LandUse, firm?: number): BuiltUse | 'firm_dorm' | 'vacant' {
  const resolved = inspectorFloorUse(use, planned);
  switch (resolved) {
    case 'factory':
    case 'workshop':
    case 'warehouse':
      return 'industrial';
    case 'shop':
    case 'office':
      return 'commercial';
    case 'residential_rental':
    case 'residential_owner':
      return 'residential';
    case 'dormitory':
      return firm !== undefined ? 'firm_dorm' : 'residential';
    case 'vacant':
      return 'vacant';
    default: {
      const neverUse: never = resolved;
      return neverUse;
    }
  }
}

export interface FloorSummary {
  completed: Record<BuiltUse, number>;
  completedFirmDorm: number;
  completedVacant: number;
  building: Record<BuiltUse, number>;
  buildingFirmDorm: number;
  buildingVacant: number;
}

export function emptyFloorSummary(): FloorSummary {
  return {
    completed: { industrial: 0, commercial: 0, residential: 0 },
    completedFirmDorm: 0,
    completedVacant: 0,
    building: { industrial: 0, commercial: 0, residential: 0 },
    buildingFirmDorm: 0,
    buildingVacant: 0,
  };
}

export function addFloorRecord(target: FloorSummary, r: FloorRecord, planned?: LandUse): void {
  if (r.m2 <= 0) return;
  const bucket = classifyFloorUse(r.use, planned, r.firm);
  if (r.building) {
    if (bucket === 'firm_dorm') target.buildingFirmDorm += r.m2;
    else if (bucket === 'vacant') target.buildingVacant += r.m2;
    else target.building[bucket] += r.m2;
  } else {
    if (bucket === 'firm_dorm') target.completedFirmDorm += r.m2;
    else if (bucket === 'vacant') target.completedVacant += r.m2;
    else target.completed[bucket] += r.m2;
  }
}

export function mergeFloorSummaries(target: FloorSummary, src: FloorSummary): void {
  for (const u of BUILT_USE_ORDER) {
    target.completed[u] += src.completed[u];
    target.building[u] += src.building[u];
  }
  target.completedFirmDorm += src.completedFirmDorm;
  target.completedVacant += src.completedVacant;
  target.buildingFirmDorm += src.buildingFirmDorm;
  target.buildingVacant += src.buildingVacant;
}

function rankUses(totals: Record<BuiltUse, number>): { primary?: BuiltUse; secondary?: BuiltUse; secondaryShare: number; sum: number } {
  let primary: BuiltUse | undefined;
  let primaryM2 = 0;
  let secondary: BuiltUse | undefined;
  let secondaryM2 = 0;
  let sum = 0;
  for (const u of BUILT_USE_ORDER) {
    const m2 = totals[u];
    sum += m2;
    if (m2 > primaryM2) {
      secondary = primary;
      secondaryM2 = primaryM2;
      primary = u;
      primaryM2 = m2;
    } else if (m2 > secondaryM2) {
      secondary = u;
      secondaryM2 = m2;
    }
  }
  return {
    primary,
    secondary: secondaryM2 > 0 ? secondary : undefined,
    secondaryShare: sum > 0 && secondaryM2 > 0 ? secondaryM2 / sum : 0,
    sum,
  };
}

export interface CellFloorResolution {
  shell?: ShellUse;
  secondary?: BuiltUse;
  secondaryShare: number;
  constructionOnly: boolean;
  completedM2: number;
  buildingM2: number;
}

/**
 * Determine the physical building shell for a cell from completed and under-construction floor.
 * Completed floor always takes precedence over work in progress; ties break by BUILT_USE_ORDER
 * (independent of the zone's planned use). Vacant records preserve a known shell or fall back
 * to a neutral shell instead of housing.
 */
export function resolveCellFloor(
  cell: FloorSummary | undefined,
  zone: FloorSummary,
  planned: LandUse,
): CellFloorResolution {
  const isBuiltPlan = (u: LandUse): u is BuiltUse => u === 'industrial' || u === 'commercial' || u === 'residential';
  const zComp = rankUses(zone.completed);
  const zBuild = rankUses(zone.building);
  const zCompTotal = zComp.sum + zone.completedFirmDorm + zone.completedVacant;
  const zBuildTotal = zBuild.sum + zone.buildingFirmDorm + zone.buildingVacant;

  if (cell) {
    const cComp = rankUses(cell.completed);
    const cBuild = rankUses(cell.building);
    const cCompTotal = cComp.sum + cell.completedFirmDorm + cell.completedVacant;
    const cBuildTotal = cBuild.sum + cell.buildingFirmDorm + cell.buildingVacant;

    if (cComp.primary) {
      return {
        shell: cComp.primary,
        secondary: cComp.secondary,
        secondaryShare: cComp.secondaryShare,
        constructionOnly: false,
        completedM2: cCompTotal,
        buildingM2: cBuildTotal,
      };
    }
    if (cell.completedFirmDorm > 0) {
      return {
        shell: zComp.primary ?? 'residential',
        secondaryShare: 0,
        constructionOnly: false,
        completedM2: cCompTotal,
        buildingM2: cBuildTotal,
      };
    }
    if (cell.completedVacant > 0) {
      return {
        shell: zComp.primary ?? 'neutral',
        secondaryShare: 0,
        constructionOnly: false,
        completedM2: cCompTotal,
        buildingM2: cBuildTotal,
      };
    }
    if (cBuildTotal > 0) {
      const shell: ShellUse = cBuild.primary
        ?? (cell.buildingFirmDorm > 0 ? (zComp.primary ?? 'residential') : 'neutral');
      return {
        shell,
        secondaryShare: 0,
        constructionOnly: true,
        completedM2: 0,
        buildingM2: cBuildTotal,
      };
    }
  }

  // Cell itself has no FloorRecord yet: inherit zone's completed or building shell, or fall back to plan on empty/legacy zones.
  if (zCompTotal > 0) {
    return {
      shell: zComp.primary ?? (zone.completedFirmDorm > 0 ? 'residential' : 'neutral'),
      secondaryShare: 0,
      constructionOnly: false,
      completedM2: zCompTotal,
      buildingM2: zBuildTotal,
    };
  }
  if (zBuildTotal > 0) {
    return {
      shell: zBuild.primary ?? (zone.buildingFirmDorm > 0 ? 'residential' : 'neutral'),
      secondaryShare: 0,
      constructionOnly: true,
      completedM2: 0,
      buildingM2: zBuildTotal,
    };
  }
  return {
    shell: isBuiltPlan(planned) ? planned : undefined,
    secondaryShare: 0,
    constructionOnly: false,
    completedM2: 0,
    buildingM2: 0,
  };
}
