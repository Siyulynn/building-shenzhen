import type { ResolvedArchitecture } from './campaign-architecture.js';
import type { LivePlot } from './live-city.js';
import { fabricLayout } from './pilot/fabric.js';

/** Local metres from the shell centre and eave, shared by both live detail paths. */
export interface HallCrown {
  readonly kind: 'continuous' | 'split';
  readonly runs: readonly (readonly [number, number])[];
  readonly halfDepth: number;
  readonly top: number;
  readonly capThickness: number;
  readonly recessHeight: number;
}

/** Only finished Shangbu factory rows. A dense block can also carry the sheds flag. */
export function hallCrown(p: LivePlot, arch: ResolvedArchitecture, protectedHost: boolean): HallCrown | undefined {
  if (protectedHost || arch.profileId !== 'shangbu-industrial' || arch.familyId !== 'industrial_shed'
    || arch.retrofitShopfront || p.builtUse !== 'industrial' || !p.sheds || p.roof !== 'monitor'
    || p.form || p.tower || p.mixedFrontage || p.refit || p.court
    || (p.stage !== 'settled' && p.stage !== 'extended')) return;

  const layout = fabricLayout(p.id);
  const w = p.width * layout.w, d = p.depth * layout.d;
  if (![w, d, p.height, p.yaw, ...p.centre].every(Number.isFinite) || p.height <= 0 || w < 2 * d) return;
  const halfDepth = .08 * d;
  if (halfDepth <= 1.75 / 2) return; // Must be broader than the original detailed cap.

  // The detailed cap tops out at ridge + .61 + .19/2, below the middle model's +.95.
  const rise = Math.min(2.6, .12 * d), top = rise + .705, capThickness = .18;
  // Embed the opaque recess 4 cm below the steepest possible sheet at the cap edge.
  const bottom = rise - .24 * halfDepth - .04;
  if (bottom <= 0) return;
  return {
    kind: 'continuous', runs: [[-.35 * w, .35 * w]], halfDepth, top, capThickness,
    recessHeight: top - capThickness - bottom,
  };
}
