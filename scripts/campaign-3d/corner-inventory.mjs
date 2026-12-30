/** C3D. Read the actual accepted shop doors and street polygons in the test process only. */
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error', cacheDir: '../../build/corner-inventory-vite',
  ssr: { noExternal: /^@sz\// }, server: { middlewareMode: true, hmr: false },
  plugins: [{
    name: 'corner-inventory', enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/campaign-aprons.ts')) return;
      const anchor = 'const reserved = [...paving, ...free.map(g => corners([-4, -1, 4, 1], 0, g))];';
      assert.equal(code.split(anchor).length, 2, 'Update the corner inspection hook');
      return code.replace(anchor, () => anchor + `
        if (!contextOnly) audit = { city, streets, clearance, lot, neighbours, blocked,
          links: centrelines(scene, slice, roads, halo.cells).links };`)
        + '\nexport let audit; export { facade, corners, overlap, clipToStreet, fabricLayout };';
    },
  }],
});

// Same local +depth face as campaign-houses. A positive dot product is
// necessary for visibility, though it cannot rule out occlusion by neighbours.
function facing(yaw, side, [x, , z]) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return { frontFacing: -s * x + c * z > 0, sideFacing: side * (c * x + s * z) > 0 };
}

// A two-arm bend is one street. Require a shared T or crossing and independent
// arms. A polygon may be in the junction cell itself or its immediate approach.
function junction(a, b, links, width) {
  for (const cell of [a, ...(links.get(a) ?? [])]) {
    const arms = links.get(cell) ?? [];
    if (arms.length < 3 || (b !== cell && !arms.includes(b))) continue;
    if (a !== cell && b !== cell && (a === b || a + b === 2 * cell)) continue;
    if (arms.every(n => Math.abs(n - cell) === width || Math.abs(n - cell) === 1)) return cell;
  }
}

// A true junction, a bend, opposite approaches and neighbouring detached roads.
const network = new Map([[10, [11]], [11, [10, 12, 21]], [12, [11]], [21, [11, 22]], [22, [21]]]);
assert.equal(junction(10, 21, network, 10), 11);
assert.equal(junction(11, 22, network, 10), undefined);
assert.equal(junction(10, 12, network, 10), undefined);
assert.equal(junction(12, 22, network, 10), undefined);

function survey(scene, city, doors, api, area, eye, reach) {
  const { facade, corners, overlap, clipToStreet, fabricLayout } = api;
  if (doors.size) assert.ok(api.audit?.city === city, 'Stale frontage layout');
  const { streets, clearance, lot, neighbours, blocked, links } = api.audit ?? {};
  const { width } = scene.state.grid;
  const xy = c => [c % width, Math.floor(c / width)];
  const protectedCells = new Set([...city.landmarks.flatMap(l => l.cells), ...scene.structures.map(s => s.cell),
    ...scene.building.map(b => b.cell), ...scene.planned]);
  const count = { standing: 0, doors: 0, unprotected: 0, touches: 0, front: 0, both: 0, junction: 0, clear: 0 };
  const candidates = [], nearMisses = [];
  for (const p of city.plots) {
    if (p.builtUse !== 'commercial' || !['settled', 'extended'].includes(p.stage)) continue;
    count.standing++;
    if (!doors.has(p)) continue;
    count.doors++;
    if (protectedCells.has(p.cell) || blocked.has(p.cell) || p.mixedFrontage || p.refit || p.court || p.sheds) continue;
    count.unprotected++;
    const roads = neighbours.flatMap(n => (streets.get(p.cell + n) ?? []).map(shape => ({ shape, cell: p.cell + n })));
    const shapes = roads.map(r => r.shape);
    const box = rect => corners(rect, -p.yaw, p.centre);
    const valid = shape => clearance(shape, lot.get(p));
    const { axis, front, width: span } = facade(p);
    const fabric = p.form ? undefined : fabricLayout(p.id);
    const depth = p.depth * (fabric?.d ?? 1);
    // Stop at the first shoulder, even if it is a bridge or faces the wrong way.
    function hit(strip, angle) {
      const d = clipToStreet(shapes, strip, reach);
      if (d === reach || d < 2.5 || !valid(strip(d))) return [];
      const contact = strip(d + .05);
      return roads.flatMap(({ shape, cell }) => {
        if (scene.bridges.has(cell) || blocked.has(cell) || !overlap(shape, contact)) return [];
        const [[x, z], [u, v]] = shape;
        const yaw = Math.atan2(v - z, u - x);
        return Math.abs(Math.cos(angle - yaw)) >= Math.cos(Math.PI / 6) ? [{ cell, d, yaw }] : [];
      });
    }
    const frontStrip = d => box([axis - 2, front, axis + 2, front + d]);
    if (shapes.some(r => overlap(frontStrip(reach), r))) count.touches++;
    const fronts = hit(frontStrip, p.yaw);
    if (!fronts.length) continue;
    count.front++;
    let both = false, best;
    for (const sign of [-1, 1]) {
      if (p.stage === 'extended' && fabric?.side === sign) continue; // own annex is inside the exempt lot
      const edge = axis + sign * span / 2;
      const side = (d, length) => box([Math.min(edge, edge + sign * d), front - length,
        Math.max(edge, edge + sign * d), front]);
      if (depth < 4) continue;
      const sides = hit(d => side(d, 4), p.yaw + Math.PI / 2);
      for (const f of fronts) for (const s of sides) {
        if (Math.abs(Math.cos(f.yaw - s.yaw)) > .5) continue;
        both = true;
        const node = junction(f.cell, s.cell, links, width);
        if (node === undefined || scene.bridges.has(node) || blocked.has(node)) continue;
        // Check the entire wrap, including the outer corner, separately from the two sight lines.
        const wrap = box([Math.min(axis, edge + sign * 1.8), front, Math.max(axis, edge + sign * 1.8), front + 1.8]);
        const clear = valid(wrap) && !shapes.some(road => overlap(wrap, road));
        const record = { id: p.id, focus: xy(p.cell), area: area(p.cell), form: p.form ?? 'fabric',
          side: sign, ...facing(p.yaw, sign, eye), frontM: +f.d.toFixed(2), sideM: +s.d.toFixed(2), frontCell: xy(f.cell),
          sideCell: xy(s.cell), junction: xy(node), halfWidthM: +(span / 2).toFixed(2), clear };
        if (!best || (clear && !best.clear) || (clear === best.clear && s.d < best.sideM)) best = record;
      }
    }
    if (both) count.both++;
    if (best) count.junction++;
    if (best?.clear) candidates.push(best);
    else if (best) nearMisses.push(best);
  }
  count.clear = candidates.length;
  count.bothFacing = candidates.filter(r => r.frontFacing && r.sideFacing).length;
  return { reach, count, candidates, nearMisses };
}

// Dongmen has a different shop emitter. Use its traced streets, accepted
// projections and actual houses. Cross lanes reserve space but are not streets.
function marketSurvey(scene, slice, city, api, market, marketFronts, world, directory, solids, eye) {
  const { corners, overlap, clipToStreet } = api;
  const { places } = directory;
  const { shops, thresholds } = marketFronts(scene, slice, city);
  const active = market.heldStreets(market.heldRoads(scene));
  const roads = active.flatMap(({ line }, street) => line.slice(1).map((end, i) => {
    const a = world(line[i]), b = world(end);
    const dx = b[0] - a[0], dz = b[1] - a[1], yaw = Math.atan2(dz, dx);
    return { street, yaw, shape: corners([0, -market.TRACED_HALF, Math.hypot(dx, dz), market.TRACED_HALF], -yaw, a) };
  }));
  const shoulders = roads.map(r => r.shape);
  const protectedCells = new Set([...scene.structures, ...scene.building, ...scene.state.cellWorks].map(s => s.cell));
  for (const cell of scene.planned) protectedCells.add(cell);
  for (const l of city.landmarks) for (const cell of l.cells) protectedCells.add(cell);
  const occupied = [...city.houses, ...city.plots].map(p => ({
    id: p.id, shape: corners([-p.width / 2, -p.depth / 2, p.width / 2, p.depth / 2], -p.yaw, p.centre),
  }));
  const reserved = [...thresholds, ...market.marketLanes.map(l => l.map(world)),
    ...places.map(p => p.site?.plot ?? p.outline).filter(shape => shape.length)];
  const count = { streets: active.length, market: city.houses.filter(h => h.market).length, shops: shops.size, front: 0, both: 0 };
  const candidates = [];
  for (const h of shops.keys()) {
    const box = rect => corners(rect, -h.yaw, h.centre);
    const face = h.depth / 2, half = h.width / 2;
    function nearest(strip, yaw) {
      const d = clipToStreet(shoulders, strip, 42);
      if (d === 42) return;
      const touch = strip(d + .05);
      const hit = roads.find(r => overlap(touch, r.shape) && Math.abs(Math.cos(r.yaw - yaw)) >= Math.cos(Math.PI / 6));
      return hit && { street: hit.street, d };
    }
    const f = nearest(d => box([-1, face, 1, face + d]), h.yaw);
    if (!f) continue;
    count.front++;
    for (const sign of [-1, 1]) {
      const side = d => box([sign < 0 ? -half - d : half, face - Math.min(3, h.depth),
        sign < 0 ? -half : half + d, face]);
      const s = nearest(side, h.yaw + Math.PI / 2);
      if (!s || s.street === f.street) continue;
      count.both++;
      const approach = box([-1, face, 1, face + f.d]);
      const lateral = side(s.d);
      const reasons = [];
      const landmarks = city.landmarks.filter(l => l.cells.includes(h.cell)).map(l => l.id);
      const inCell = places.filter(p => p.cells.includes(h.cell)).map(p => p.id);
      const intervening = places.filter(p => {
        const footprint = p.site?.plot ?? p.outline;
        return footprint.length && (overlap(lateral, footprint) || overlap(approach, footprint));
      }).map(p => p.id);
      if (protectedCells.has(h.cell)) reasons.push('protected');
      if (intervening.length) reasons.push('place');
      if (solids.some(shape => overlap(lateral, shape) || overlap(approach, shape))) reasons.push('solid');
      const visible = facing(h.yaw, sign, eye);
      if (!visible.frontFacing) reasons.push('hidden front');
      if (!visible.sideFacing) reasons.push('hidden side');
      if (h.refit) reasons.push('refit');
      if (s.d < .2) reasons.push('no trim space');
      if (occupied.some(p => p.id !== h.id && (overlap(lateral, p.shape) || overlap(approach, p.shape))))
        reasons.push('building');
      if (reserved.some(shape => overlap(side(.2), shape))) reasons.push('reserved');
      candidates.push({ id: h.id, side: sign, ...visible, frontM: +f.d.toFixed(2), sideM: +s.d.toFixed(2),
        focus: h.plan.map(Math.floor), centre: h.centre, yaw: h.yaw, width: h.width, depth: h.depth,
        landmarks, inCell, intervening, reasons });
    }
  }
  count.open = candidates.filter(p => !p.reasons.includes('building')).length;
  count.clear = candidates.filter(p => !p.reasons.length).length;
  return { count, candidates };
}

try {
  const { fixtures } = await server.ssrLoadModule('/@fs/' + resolve('scripts/campaign-3d/fixtures.js').replaceAll('\\', '/'));
  const { slice, cases } = await fixtures();
  const { deriveLiveCity } = await server.ssrLoadModule('/src/live-city.ts');
  const api = await server.ssrLoadModule('/src/campaign-aprons.ts');
  const { cellsOfRuns, playableAreaOf } = await server.ssrLoadModule('@sz/sim-core');
  const market = await server.ssrLoadModule('/src/old-town.ts');
  const { marketFronts } = await server.ssrLoadModule('/src/campaign-market.ts');
  const { eye } = await server.ssrLoadModule('/src/campaign-relief.ts');
  const { landmarkClearance } = await server.ssrLoadModule('/src/campaign-solids.ts');
  const { placeDirectory } = await server.ssrLoadModule('/src/places.ts');
  const { planToWorld, SHENZHEN } = await server.ssrLoadModule('@sz/spatial');
  const result = [];
  for (const name of ['overview', 'station', 'loading-lanes', 'wide-1988', 'guanghua-1992']) {
    const { scene } = cases.find(c => c.name === name);
    const { grid, date, zones } = scene.state;
    const all = new Set();
    const centres = new Set([...zones.flatMap(zone => cellsOfRuns(zone.runs, grid)), ...market.marketRows.map(h => h.cell)]);
    for (const c of centres) {
      const x = c % grid.width, y = Math.floor(c / grid.width);
      for (let j = Math.max(y - 5, 0); j <= Math.min(y + 5, grid.height - 1); j++)
        for (let i = Math.max(x - 5, 0); i <= Math.min(x + 5, grid.width - 1); i++) all.add(j * grid.width + i);
    }
    const city = deriveLiveCity(scene, slice, [0, 0], [...all].sort((a, b) => a - b));
    const { doors } = api.frontageLayout(scene, slice, city);
    const scans = [42, 70].map(reach => survey(scene, city, doors, api, c => playableAreaOf(scene.state, c), eye, reach));
    const directory = placeDirectory(scene.state, slice);
    const solids = landmarkClearance(city.landmarks, directory).walls.map(w =>
      api.corners([-w.width / 2, -w.depth / 2, w.width / 2, w.depth / 2], -w.yaw, w.centre));
    const traced = marketSurvey(scene, slice, city, api, market, marketFronts,
      p => planToWorld(p, SHENZHEN.cell_m), directory, solids, eye);
    result.push({ date: [Math.floor(date / 12), date % 12 + 1], scans, traced });
  }
  console.log(JSON.stringify(result, null, 2));
} finally {
  await server.close();
}
