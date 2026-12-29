/** C3E. Named village plots, nearby traced fabric and the two camera cuts.
 * No state overrides. Vite observes rebuild decisions before the renderer drops that distinction. */
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { Vector3 } from 'three';

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error', cacheDir: '../../build/settlement-inventory-vite',
  ssr: { noExternal: /^@sz\// }, server: { middlewareMode: true, hmr: false },
  plugins: [{
    name: 'settlement-inventory', enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/live-city.ts')) return;
      function before(anchor, extra) {
        assert.equal(code.split(anchor).length, 2, 'Update settlement observer at ' + anchor);
        code = code.replace(anchor, () => extra + '\n' + anchor);
      }
      before('const height = Math.max(old, 3 * floors);', 'rebuilt.add(id);');
      before('city.plots = city.plots.filter(p => !p.id.startsWith', 'beforeTrace = city.plots;');
      return code + '\nexport const rebuilt = new Set<string>(); export let beforeTrace: LivePlot[];';
    },
  }],
});

function histogram(items, key) {
  const counts = {};
  for (const item of items) {
    const k = key(item);
    counts[k] = (counts[k] ?? 0) + 1;
  }
  return counts;
}

function summary(rows) {
  const standing = rows.filter(r => r.standing);
  return {
    total: rows.length, standing: standing.length, cells: histogram(rows, r => r.focus.join(',')),
    stages: histogram(rows, r => r.stage), families: histogram(rows, r => r.family),
    profiles: histogram(rows, r => r.profile), variants: histogram(standing, r => r.variant),
    storeys: histogram(standing, r => r.storeys), roofs: histogram(standing, r => r.roof),
    refits: standing.filter(r => r.refit).length, rebuilt: standing.filter(r => r.rebuilt).length,
    eligible: histogram(standing.filter(r => !r.exclusions.length), r => r.profile),
  };
}

try {
  const { fixtures } = await server.ssrLoadModule('/@fs/' + resolve('scripts/campaign-3d/fixtures.js').replaceAll('\\', '/'));
  const { slice, cases } = await fixtures();
  const live = await server.ssrLoadModule('/src/live-city.ts');
  const { resolveHouseArchitecture, resolvePlotArchitecture } = await server.ssrLoadModule('/src/campaign-architecture.ts');
  const { fabricLayout } = await server.ssrLoadModule('/src/pilot/fabric.ts');
  const { rooftop } = await server.ssrLoadModule('/src/campaign-rooftops.ts');
  const { cellsOfRuns, playableAreaOf } = await server.ssrLoadModule('@sz/sim-core');
  const { CampaignCamera } = await server.ssrLoadModule('/src/campaign-three.ts');
  const { surface, lookAt, eye } = await server.ssrLoadModule('/src/campaign-relief.ts');
  const { storey } = await server.ssrLoadModule('/src/campaign-houses.ts');
  const { plotRadius } = await server.ssrLoadModule('/src/campaign-lod.ts');
  const results = [];
  for (const village of ['yumin', 'hubei']) {
    const site = slice.startSites.find(s => s.id === 'site.' + village);
    const named = p => p.id.startsWith('site:' + site.id + ':');
    let previous = new Map(), opening;
    for (const f of cases.filter(c => c.name.startsWith(village + '-') && !c.name.endsWith('-close'))) {
      const { scene, focus, name } = f;
      const { grid, date, policy, zones, servicedLand, cellWorks } = scene.state;
      const xy = c => [c % grid.width, Math.floor(c / grid.width)];
      live.rebuilt.clear();
      const city = live.deriveLiveCity(scene, slice, focus);
      const plots = city.plots.filter(named);
      const traced = village === 'hubei' ? city.houses.filter(h => h.id.startsWith('hubei-candidate-fabric:')) : [];
      const protectedCells = new Set([...city.landmarks.flatMap(l => l.cells), ...scene.structures.map(s => s.cell),
        ...scene.building.map(b => b.cell), ...scene.planned]);
      const hosted = new Set(scene.structures.filter(s => s.hosted && s.built).map(s => s.cell));
      const models = [...plots, ...traced];
      const rows = models.map(p => {
        const trace = 'floors' in p, area = playableAreaOf(scene.state, p.cell);
        const arch = trace ? resolveHouseArchitecture(p, area) : resolvePlotArchitecture(p, area);
        const standing = trace || ['settled', 'extended'].includes(p.stage);
        const exclusions = [];
        if (trace) exclusions.push('trace');
        if (!standing) exclusions.push('construction');
        if (protectedCells.has(p.cell)) exclusions.push('reserved');
        if (p.refit) exclusions.push('refit');
        if (arch.profileId !== (village === 'yumin' ? 'yumin-low-houses' : 'hubei-rentals')) exclusions.push('profile');
        const layout = trace || p.form ? undefined : fabricLayout(p.id);
        const w = p.width * (layout?.w ?? 1), d = p.depth * (layout?.d ?? 1);
        const roofParts = layout && standing && p.roof === 'terrace'
          ? rooftop(p.id, arch.familyId, w, d, p.height, hosted.has(p.cell)).map(part => part.part) : [];
        // A renderer-only filter. It cannot identify an individual historical villa.
        const pilot = village === 'yumin' && !exclusions.length && p.stage === 'settled'
          && p.roof === 'terrace' && p.height === 6;
        return { id: p.id, cell: p.cell, focus: xy(p.cell), area, trace, standing, stage: trace ? 'existing' : p.stage,
          family: arch.familyId, profile: arch.profileId, variant: arch.variantId,
          roof: trace ? (p.flat ? 'flat' : 'pitched') : p.roof, storeys: trace ? p.floors : p.height / 3,
          refit: p.refit ?? null, rebuilt: trace ? !!p.flat : live.rebuilt.has(p.id), exclusions,
          width: w, depth: d, yaw: p.yaw, centre: p.centre, roofParts, pilot,
          frontFacing: -Math.sin(p.yaw) * eye[0] + Math.cos(p.yaw) * eye[2] > 0 };
      });
      const now = new Map(rows.map(r => [r.id, r]));
      assert.equal(now.size, rows.length);
      const views = [f, cases.find(c => c.name === name + '-close')].map(({ scale }) => {
        const camera = new CampaignCamera(focus, surface, lookAt);
        camera.resize(1280, 720);
        camera.zoom(scale / 1.24, grid);
        camera.jump(focus);
        const lod = camera.lod;
        const included = city.plots.filter(p => lod.includes(p.centre, plotRadius(p)));
        const detail = lod.detailed(included.filter(p => !p.form));
        const kept = models.filter(p => lod.includes(p.centre, 'floors' in p ? Math.hypot(p.width, p.depth) / 2 : plotRadius(p)));
        const available = kept.filter(p => !now.get(p.id).exclusions.length);
        // Project estimated roof centres, not per-pixel visibility or exact terrain footings.
        const positions = kept.map(p => {
          const r = now.get(p.id);
          const l = r.trace || p.form ? { x: 0, z: 0 } : fabricLayout(p.id);
          const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
          const x = p.centre[0] + c * p.width * l.x - s * p.depth * l.z;
          const z = p.centre[1] + s * p.width * l.x + c * p.depth * l.z;
          const v = new Vector3(x, surface(x, z) + (r.trace ? p.floors * storey : p.height), z).project(camera.camera);
          return { id: p.id, detailed: detail.has(p), pixel: [Math.round((1 + v.x) * 640), Math.round((1 - v.y) * 360)],
            inFrame: Math.abs(v.x) < 1 && Math.abs(v.y) < 1 };
        });
        return { scale, positions, named: kept.filter(named).length, traced: kept.filter(p => 'floors' in p).length,
          eligible: available.length, detailedFabric: available.filter(p => detail.has(p)).length };
      });
      assert.ok(rows.every(r => !r.trace || r.profile !== 'hubei-rentals'), 'A trace acquired a named rental profile');
      assert.ok(rows.every(r => r.trace || r.area === site.area), 'Named settlement crossed its area');
      const retained = rows.filter(r => previous.has(r.id));
      opening ??= now;
      const lost = [...opening.values()].filter(r => !now.has(r.id));
      const serviced = new Set(cellsOfRuns(servicedLand, grid));
      const absentSinceOpening = [...new Set(lost.map(r => r.cell))].map(cell => ({
        focus: xy(cell), named: lost.filter(r => !r.trace && r.cell === cell).length,
        traced: lost.filter(r => r.trace && r.cell === cell).length,
        serviced: serviced.has(cell), road: scene.roads.includes(cell),
        zones: zones.filter(z => cellsOfRuns(z.runs, grid).includes(cell)).map(z => [z.id, z.use]),
        works: cellWorks.filter(w => w.cell === cell).map(w => w.stage),
        structures: scene.structures.filter(p => p.cell === cell).map(p => p.kind),
        floorM2: (scene.state.floor ?? []).filter(r => r.cell === cell).reduce((n, r) => n + r.m2, 0),
        plotsInCell: histogram(city.plots.filter(p => p.cell === cell), p => p.builtUse ?? p.id.split(':')[1]),
      }));
      const pilots = rows.filter(r => r.pilot);
      results.push({ name, enforcement: policy.enforcement, absentSinceOpening,
        pilot: { count: pilots.length, frontFacing: pilots.filter(r => r.frontFacing).length,
          roofParts: histogram(pilots.flatMap(r => r.roofParts), key => key),
          inFrame: views.map(view => view.positions.filter(v => v.inFrame && now.get(v.id).pilot).length),
          detailed: views.map(view => view.positions.filter(v => v.detailed && now.get(v.id).pilot).length),
          byCell: histogram(pilots, r => r.focus.join(',')) }, date: [Math.floor(date / 12), date % 12 + 1], focus, area: site.area,
        ratio: scene.villages.get(site.area) ?? 0, beforeTrace: live.beforeTrace.filter(named).length,
        named: summary(rows.filter(r => !r.trace)), trace: summary(rows.filter(r => r.trace)),
        changes: { retained: retained.length, added: rows.length - retained.length, lost: previous.size - retained.length,
          changed: retained.filter(r => JSON.stringify(r) !== JSON.stringify(previous.get(r.id))).length,
          newlyRebuilt: retained.filter(r => !previous.get(r.id).rebuilt && r.rebuilt).length },
        views, rows });
      previous = now;
    }
  }
  assert.equal(results.length, 10);
  console.log(JSON.stringify(results, null, 2));
} finally {
  await server.close();
}
