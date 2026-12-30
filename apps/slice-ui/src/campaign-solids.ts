import type { Pair } from '@sz/spatial';
import { kit } from '../../snapshot-3d/src/parts.js';
import { corners, turn, type LandmarkSite } from './landmark-sites.js';
import type { Directory } from './places.js';
import { pavingExclusion } from './campaign-trees.js';
import type { Shade } from './campaign-night.js';
import type { LiveCity } from './live-city.js';
import { fabricLayout } from './pilot/fabric.js';

/** The lamp map uses actual building walls, leaving unbuilt yards and side courts open.
 * Only needed when baking evening light. The live board's halo includes its neighbours. */
export function lampWalls(city: LiveCity, other: readonly Shade[]): Shade[] {
  const { plots, houses } = city.halo ?? city;
  const walls: Shade[] = [...other, ...houses];
  for (const p of plots) {
    if (p.stage === 'yard' || p.stage === 'frame') continue;
    if (p.form) { walls.push(p); continue; }
    const l = fabricLayout(p.id), { yaw, width, depth } = p;
    const at = (u: number, v: number) => turn([u, v], -yaw, p.centre);
    walls.push({ centre: at(width * l.x, depth * l.z), yaw, width: width * l.w, depth: depth * l.d });
    if (p.stage === 'extended') {
      const front = depth * (l.z + l.d / 2), length = depth * l.annex;
      walls.push({ centre: at(width * l.court, front - length / 2 + .46), yaw, width: width * .205, depth: length });
    }
  }
  return walls;
}

interface Clearance {
  walls: Shade[];
  planting: Pair[][];
  blocked: (x: number, z: number, margin: number) => boolean;
}
const cache = new WeakMap<readonly LandmarkSite[], Clearance>();

/** Board-local, independent of zoom. Reserve the whole approach for planting,
 * but leave forecourts, passages and space under elevated halls open to traffic. */
export function landmarkClearance(sites: readonly LandmarkSite[], directory: Pick<Directory, 'byId'>): Clearance {
  const known = cache.get(sites);
  if (known) return known;
  const walls: Shade[] = [], solids: Pair[][] = [], planting: Pair[][] = [];
  for (const site of sites) {
    const place = directory.byId.get(site.id);
    if (!place || place.host || place.placement === 'area') continue;
    if (place.outline.length) planting.push(site.plot ?? [...place.outline]);
    for (const p of kit(site.kit)) {
      // Ground-reaching walls and piers only. Ignore base slabs, tilted roof
      // members, fascia and decks. Use the same piece transform as Kit.piece.
      if ((p.form !== 'box' && p.form !== 'drum') || p.tilt || p.y - p.h / 2 > .8 || p.y + p.h / 2 < 1.5) continue;
      const at = turn([p.x, p.z], site.yaw, site.centre);
      walls.push({ centre: at, yaw: -site.yaw - (p.yaw ?? 0), width: p.w, depth: p.d });
      solids.push(corners([-p.w / 2, -p.d / 2, p.w / 2, p.d / 2], site.yaw + (p.yaw ?? 0), at));
    }
  }
  const result = { walls, planting, blocked: pavingExclusion(solids) };
  cache.set(sites, result);
  return result;
}
