import type { Pair } from '@sz/spatial';
import { kit } from '../../snapshot-3d/src/parts.js';
import { corners, turn, type LandmarkSite } from './landmark-sites.js';
import type { Directory } from './places.js';
import { pavingExclusion } from './campaign-trees.js';

interface Clearance {
  planting: Pair[][];
  blocked: (x: number, z: number, margin: number) => boolean;
}
const cache = new WeakMap<readonly LandmarkSite[], Clearance>();

/** Board-local, independent of zoom. Reserve the whole approach for planting,
 * but leave forecourts, passages and space under elevated halls open to traffic. */
export function landmarkClearance(sites: readonly LandmarkSite[], directory: Pick<Directory, 'byId'>): Clearance {
  const known = cache.get(sites);
  if (known) return known;
  const solids: Pair[][] = [], planting: Pair[][] = [];
  for (const site of sites) {
    const place = directory.byId.get(site.id);
    if (!place || place.host || place.placement === 'area') continue;
    if (place.outline.length) planting.push(site.plot ?? [...place.outline]);
    for (const p of kit(site.kit)) {
      // Ground-reaching walls and piers only. Ignore base slabs, tilted roof
      // members, fascia and decks. Use the same piece transform as Kit.piece.
      if ((p.form !== 'box' && p.form !== 'drum') || p.tilt || p.y - p.h / 2 > .8 || p.y + p.h / 2 < 1.5) continue;
      const at = turn([p.x, p.z], site.yaw, site.centre);
      solids.push(corners([-p.w / 2, -p.d / 2, p.w / 2, p.d / 2], site.yaw + (p.yaw ?? 0), at));
    }
  }
  const result = { planting, blocked: pavingExclusion(solids) };
  cache.set(sites, result);
  return result;
}
