import type { Group, Mesh } from 'three';
import type { DaylightPreset } from './campaign-daylight.js';
import type { SurfaceGrid } from './campaign-surfaces.js';

/** One consumer per view. Replace the whole board/slot synchronously, including zeroes.
 * Dress new receivers before Evening. Release retained resources on view teardown. */
export interface SurfaceConsumer {
  board(grid: SurfaceGrid, land: Mesh): void;
  horizon(land: Mesh): void;
  resetHorizon(): void;
  tile(grid: SurfaceGrid, slotX: number, slotZ: number): void;
  model(group: Group): void;
  /** The light in use, given once before the first receiver and again whenever it changes. */
  daylight?(preset: DaylightPreset): void;
  dispose(): void;
}
