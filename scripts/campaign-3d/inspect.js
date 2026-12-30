// Browser-only city inspection checks for scripts/campaign-3d/probe.js.
// Never imported by production builds.
import { SHENZHEN } from '@sz/spatial';
import { deriveLiveCity } from '/src/live-city.ts';
import { surface } from '/src/campaign-relief.ts';
import { frontageLayout } from '/src/campaign-aprons.ts';
import { marketFronts } from '/src/campaign-market.ts';
import { lampWalls } from '/src/campaign-solids.ts';
import { overlap, placeDirectory } from '/src/places.ts';
import { corners, turn } from '/src/landmark-sites.ts';
import { fabricLayout } from '/src/pilot/fabric.ts';
import { kit as landmarkParts } from '/../../apps/snapshot-3d/src/parts.ts';

/** Repeatable tour across opening, 1984, Oct 1987, 1988 and 1992 checkpoints. */
export const TOUR_STOPS = [
  'dongmen-arcades',
  'station',
  'crossing',
  'shangbu-1984',
  'yumin-1984',
  'hubei-1984',
  'luohu-1984',
  'loading-lanes',
  'loading-pair',
  'dongmen-arcades-1987',
  'clearance-planned',
  'clearance-north',
  'luohu-1988',
  'wide-1988',
  'luohu-frontage',
  'dongmen-arcades-1992',
  'guanghua-1992',
  'blocks-1992',
  'yumin-1992-close',
  'hubei-1992-close',
];

const halfSpan = (scale) => ({
  rx: 1280 / (2 * scale) + 120,
  rz: 720 / (2 * scale) * 1.45 + 120,
});

function visibleRect(centre, scale, pt, radius = 0) {
  const { rx, rz } = halfSpan(scale);
  return Math.abs(pt[0] - centre[0]) <= rx + radius && Math.abs(pt[1] - centre[1]) <= rz + radius;
}

function boxCorners(cx, cz, w, d, yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const out = [];
  for (const [u, v] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]) {
    out.push([cx + c * u - s * v, cz + s * u + c * v]);
  }
  return out;
}

/**
 * Inspect visible base corners against terrain, reserved doorway clearances,
 * and hosted signs against their host building.
 * Excludes intentional elevated decks/bridges, stilts, overlapping kit pieces and foundations.
 */
export function inspectStop(scene, slice, focus, scale, emitted, name) {
  const city = deriveLiveCity(scene, slice, focus);
  const worldCentre = [focus[0] * SHENZHEN.cell_m, focus[1] * SHENZHEN.cell_m];
  const issues = [];
  const directory = placeDirectory(scene.state, slice);
  const { lod, houses, plots, landmarks } = emitted;
  if (!lod) throw Error('Tour return did not rebuild the model');
  const renderedHouses = new Set(houses.map(h => h.id));
  const renderedPlots = new Set(plots.map(p => p.id));
  const renderedLandmarks = new Set(landmarks.map(l => l.id));
  const radius = p => Math.hypot(p.width, p.depth) / 2;
  for (const h of city.houses) {
    if (lod.includes(h.centre, radius(h)) && !renderedHouses.has(h.id)) issues.push({ kind: 'missing-house', id: h.id });
  }
  for (const p of city.plots) {
    if (lod.includes(p.centre, radius(p)) && !renderedPlots.has(p.id)) issues.push({ kind: 'missing-plot', id: p.id });
  }
  for (const l of city.landmarks) {
    if (l.size && !l.kit.startsWith('luohu-') && lod.includes(l.centre, radius(l.size)) && !renderedLandmarks.has(l.id))
      issues.push({ kind: 'missing-landmark', id: l.id });
  }

  // Use the final instance transform of the unit house wall (local y in [0,1]).
  // Plot and sized landmark seats may have a separate centred support box.
  const maxGap = { house: 0, plot: 0, landmark: 0 };
  const check = (kind, id, pts, low, high, tolerance, minHeight) => {
    const ys = pts.map(([x, z]) => surface(x, z));
    const gap = Math.max(0, low - Math.min(...ys));
    if (![gap, high].every(Number.isFinite)) throw Error('Invalid footing ' + id);
    maxGap[kind] = Math.max(maxGap[kind], gap);
    if (gap > tolerance + .05) issues.push({ kind: kind + '-float', id, gap });
    if (minHeight && high < Math.max(...ys) + minHeight) issues.push({ kind: kind + '-buried', id, high });
  };
  for (const { id, matrix: m } of houses) {
    const pts = [-.5, .5].flatMap(u => [-.5, .5].map(v =>
      [m[12] + m[0] * u + m[8] * v, m[14] + m[2] * u + m[10] * v]));
    check('house', id, pts, m[13], m[13] + m[5], 0, 1.5);
  }
  const plotById = new Map(city.plots.map(p => [p.id, p]));
  let landmarksChecked = 0;
  for (const f of [...plots, ...landmarks]) {
    const p = f.level === undefined ? undefined : plotById.get(f.id);
    const kind = p ? 'plot' : 'landmark';
    if (!p) {
      const place = directory.byId.get(f.id);
      if (place?.site?.kit.startsWith('luohu-') || ['feature', 'hosted'].includes(place?.placement)) continue;
      landmarksChecked++;
    }
    const { id, x, z, w, d, yaw, seat, support: m } = f;
    const level = f.level ?? seat;
    const pts = boxCorners(x, z, w, d, yaw);
    if (m && (Math.abs(m[13] + m[5] / 2 - level) > .05 ||
        Math.hypot(m[12] - x, m[14] - z) > .05 ||
        Math.hypot(m[0], m[2]) < w - .05 || Math.hypot(m[8], m[10]) < d - .05))
      issues.push({ kind: 'detached-plinth', id });
    check(kind, id, pts, m ? m[13] - m[5] / 2 : level, level + (p?.height ?? 0),
      p && lod.band === 'far' ? 1.8 : .5, p && p.stage !== 'yard' ? .5 : 0);
  }

  // 2. Clearance of reserved doorways (market fronts + frontageLayout doors).
  const layout = frontageLayout(scene, slice, city);
  const market = marketFronts(scene, slice, city);
  const reservedPlots = directory.places
    .filter(p => (p.site?.plot?.length || p.outline.length) && p.placement !== 'hosted')
    .map(p => ({ id: p.id, shape: p.site?.plot ?? p.outline }));

  let marketFrontsChecked = 0;
  for (const [house, depth] of market.shops) {
    if (!visibleRect(worldCentre, scale, house.centre, house.width)) continue;
    marketFrontsChecked++;
    const apron = corners([-0.49 * house.width, house.depth / 2, 0.49 * house.width, house.depth / 2 + depth], -house.yaw, house.centre);
    for (const res of reservedPlots) {
      if (overlap(apron, res.shape)) {
        issues.push({ kind: 'market-invades-reserved', house: house.id, reserved: res.id });
      }
    }
  }

  let doorsChecked = 0;
  const solidWalls = lampWalls(city, []);
  const wallShapes = solidWalls.map(w => ({
    centre: w.centre,
    radius: Math.hypot(w.width, w.depth) / 2,
    shape: corners([-w.width / 2, -w.depth / 2, w.width / 2, w.depth / 2], -w.yaw, w.centre),
  }));
  for (const p of layout.doors) {
    if (!visibleRect(worldCentre, scale, p.centre, Math.hypot(p.width, p.depth))) continue;
    doorsChecked++;
    const fl = p.form ? undefined : fabricLayout(p.id);
    const axis = p.width * (fl?.x ?? 0);
    const front = p.depth * (fl ? fl.z + fl.d / 2 : 0.5);
    const half = Math.min(p.width * (fl?.w ?? 1) * 0.3, 2.5);
    // Probe a 1.8 m clear doorway strip starting 0.25 m outside the door face.
    const strip = corners([axis - half, front + 0.25, axis + half, front + 2.05], -p.yaw, p.centre);
    const mid = turn([axis, front + 1.15], -p.yaw, p.centre);
    const ownW = p.width * (fl?.w ?? 1), ownD = p.depth * (fl?.d ?? 1);
    const ownC = turn([p.width * (fl?.x ?? 0), p.depth * (fl?.z ?? 0)], -p.yaw, p.centre);
    for (const w of wallShapes) {
      // Skip the source plot's own shell and annex.
      if (Math.hypot(w.centre[0] - ownC[0], w.centre[1] - ownC[1]) < 0.5) continue;
      if (Math.hypot(w.centre[0] - p.centre[0], w.centre[1] - p.centre[1]) < Math.max(ownW, ownD) * 0.6) continue;
      if (Math.hypot(w.centre[0] - mid[0], w.centre[1] - mid[1]) > w.radius + 4) continue;
      if (overlap(strip, w.shape)) {
        issues.push({ kind: 'doorway-blocked', plot: p.id, by: w.centre });
        break;
      }
    }
  }

  // 3. Hosted signs against their host building.
  let hostedChecked = 0;
  for (const p of directory.places) {
    if (p.placement !== 'hosted') continue;
    if (!visibleRect(worldCentre, scale, p.centre, 40)) continue;
    hostedChecked++;
    const host = p.host ? directory.byId.get(p.host) : undefined;
    if (!host || host.stage !== 'built' || !host.site?.size) {
      issues.push({ kind: 'hosted-missing-host', id: p.id, host: p.host });
      continue;
    }
    const { width: hw, depth: hd, height: hh } = host.site.size;
    if (p.site?.kit) {
      const pieces = landmarkParts(p.site.kit);
      if (!pieces.length) issues.push({ kind: 'hosted-empty-kit', id: p.id, kit: p.site.kit });
      for (const piece of pieces) {
        const halfX = piece.w / 2, halfZ = piece.d / 2;
        const distX = Math.max(0, Math.abs(piece.x) - halfX - hw / 2);
        const distZ = Math.max(0, Math.abs(piece.z) - halfZ - hd / 2);
        const horizGap = Math.hypot(distX, distZ);
        const lowY = piece.y - piece.h / 2, highY = piece.y + piece.h / 2;
        if (horizGap > 2.5 || lowY < -0.5 || highY > hh + 3.5) {
          issues.push({ kind: 'hosted-sign-detached', id: p.id, host: host.id, horizGap, lowY, highY, hostHeight: hh });
        }
      }
    }
  }

  const loadingLinks = layout.links.filter(link => link.path.some(pt => visibleRect(worldCentre, scale, pt))).length;
  if (name === 'loading-pair' && !loadingLinks) issues.push({ kind: 'missing-loading-link' });
  if (name === 'guanghua-1992' && !hostedChecked) issues.push({ kind: 'missing-hosted-sign' });
  if (name === 'dongmen-arcades' && !marketFrontsChecked) issues.push({ kind: 'missing-arcades' });
  return {
    counts: { houses: houses.length, plots: plots.length, loadingLinks, landmarks: landmarksChecked, marketFronts: marketFrontsChecked, doors: doorsChecked, hosted: hostedChecked },
    maxGap,
    issues,
  };
}
