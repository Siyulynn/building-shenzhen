import type { Pair } from '@sz/spatial';
import type { GroundGroup } from '../src/campaign-neighbourhoods.js';
import { SurfaceRole } from '../src/campaign-surfaces.js';

const box = (x0: number, z0: number, x1: number, z1: number): Pair[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/**
 * Invented ground either side of the horizon tile edge at x = 750 m, for the weather work to test against without
 * waiting for any accepted finish. Paint the groups' ground, then every `paving` piece as Paving, then `water`.
 */
export const seamGroups: GroundGroup[] = [
  // A court: its square, a walk that touches it, a trodden edge, and grass. The strip from x = 722 to 730 stays unpainted.
  { id: 'court:7', cell: 7, kind: 'court', plots: [], paving: [box(691, 91, 709, 109), box(709, 98.25, 722, 101.75)],
    margins: [box(687, 87, 713, 113)], planted: [box(713, 103, 722, 122)] },
  // A yard whose 5 m loading lane runs on across the edge and stops at a bank.
  { id: 'yard:7', cell: 7, kind: 'yard', plots: [], paving: [box(730, 45.5, 766, 50.5)],
    margins: [box(730, 38, 766, 56)], planted: [] },
];
export const seamWater = box(766, 30, 778, 70);
export const seamSamples: readonly (readonly [Pair, SurfaceRole])[] = [
  [[700, 100], SurfaceRole.Paving], [[716, 100], SurfaceRole.Paving], [[688, 100], SurfaceRole.Earth],
  [[716, 112], SurfaceRole.Vegetation], [[724, 100], SurfaceRole.Unknown],
  [[748, 48], SurfaceRole.Paving], [[752, 48], SurfaceRole.Paving], [[748, 40], SurfaceRole.Earth],
  [[752, 40], SurfaceRole.Earth], [[768, 48], SurfaceRole.Water],
];
