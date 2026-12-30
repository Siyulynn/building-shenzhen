/** C3A renderer audit. Counts camera candidates (including the caster margin), not historical buildings. */
import { createServer } from 'vite';
import { resolve } from 'node:path';

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error', cacheDir: '../../build/shangbu-inventory-vite',
  ssr: { noExternal: /^@sz\// }, server: { middlewareMode: true, hmr: false },
});
try {
  const { fixtures } = await server.ssrLoadModule('/@fs/' + resolve('scripts/campaign-3d/fixtures.js').replaceAll('\\', '/'));
  const { slice, cases } = await fixtures();
  const { deriveLiveCity } = await server.ssrLoadModule('/src/live-city.ts');
  const { frontageLayout } = await server.ssrLoadModule('/src/campaign-aprons.ts');

  const { fabricLayout } = await server.ssrLoadModule('/src/pilot/fabric.ts');
  const { playableAreaOf, cellsOfRuns } = await server.ssrLoadModule('@sz/sim-core');
  const { hallCrown } = await server.ssrLoadModule('/src/campaign-industrial-form.ts');
  const { resolvePlotArchitecture, mixedDoors } = await server.ssrLoadModule('/src/campaign-architecture.ts');
  const { CampaignCamera } = await server.ssrLoadModule('/src/campaign-three.ts');
  const { surface, lookAt } = await server.ssrLoadModule('/src/campaign-relief.ts');
  const rows = [];
  for (const name of ['shangbu-1984', 'shangbu-1987', 'shangbu-1988', 'shangbu-1992', 'shangbu-far', 'yards-ordinary', 'loading-pair',
      'loading-alone', 'courts-ordinary', 'luohu-1988', 'wide-1988', 'guanghua-1992', ...cases.filter(f => f.name.startsWith('hall-')).map(f => f.name)]) {
    const { scene, focus, scale } = cases.find(f => f.name === name);
    const city = deriveLiveCity(scene, slice, focus), layout = frontageLayout(scene, slice, city);
    const camera = new CampaignCamera(focus, surface, lookAt);
    camera.resize(1280, 720);
    camera.zoom(scale / 1.24, scene.state.grid);
    camera.jump(focus);
    const lod = camera.lod;
    const groups = new Set(layout.groups.filter(g => g.kind === 'yard').flatMap(g => g.plots));
    const hosts = new Set(scene.structures.filter(s => s.hosted && s.built).map(s => s.cell));
    const shopDoors = mixedDoors(layout.doors);
    const excluded = new Set([...city.landmarks.flatMap(l => l.cells), ...scene.structures.map(s => s.cell),
      ...scene.building.map(b => b.cell), ...scene.planned]);
    const visible = city.plots.filter(p => lod.includes(p.centre, Math.hypot(p.width, p.depth) / 2 + (p.form ? p.tower?.height ?? p.height : 0)));
    const near = lod.detailed(visible.filter(p => !p.form));
    const row = { name, scale, admitted: [], detailed: 0, blocked: 0, shed: 0, monitor: 0, block: 0, yardShed: 0, yardBlock: 0, mixed: 0, outside: 0, longRow: 0, example: null };
    for (const p of visible) {
      const a = resolvePlotArchitecture(p, playableAreaOf(scene.state, p.cell), shopDoors.has(p));
      if (hallCrown(p, a, false)) {
        if (excluded.has(p.cell) || shopDoors.has(p)) row.blocked++;
        else {
          row.admitted.push(p.id);
          if (near.has(p)) row.detailed++;
        }
      }
      if (!['industrial_shed', 'industrial_block'].includes(a.familyId)) continue;
      if (a.profileId !== 'shangbu-industrial') { row.outside++; continue; }
      if (hosts.has(p.cell) || p.tower) continue;
      const block = a.familyId === 'industrial_block';
      row[block ? 'block' : 'shed']++;
      if (!block && p.roof === 'monitor') row.monitor++;
      // Upper bound before checking roof fit and reserved footprints. The resolver owns acceptance.
      if (!block && p.sheds && !p.form && !p.mixedFrontage && p.roof === 'monitor') {
        const layout = fabricLayout(p.id);
        if (p.width * layout.w >= 2 * p.depth * layout.d) {
          row.longRow++;
          row.example ??= p.id;
        }
      }
      if (groups.has(p)) row[block ? 'yardBlock' : 'yardShed']++;
      if (p.mixedFrontage) row.mixed++;
    }
    rows.push(row);
  }
  const byCheckpoint = [];
  for (const name of ['overview', 'shangbu-1984', 'shangbu-1987', 'shangbu-1988', 'shangbu-1992']) {
    const { scene } = cases.find(f => f.name === name);
    const cells = new Set();
    for (const z of scene.state.zones) for (const cell of cellsOfRuns(z.runs, scene.state.grid)) {
      if (playableAreaOf(scene.state, cell) === 7) cells.add(cell);
    }
    const city = deriveLiveCity(scene, slice, [0, 0], [...cells].sort((a, b) => a - b));
    const row = { name, shed: 0, block: 0, mixed: 0, firstBlockCell: null };
    for (const p of city.plots) {
      const a = resolvePlotArchitecture(p, playableAreaOf(scene.state, p.cell));
      if (a.profileId !== 'shangbu-industrial') continue;
      if (a.familyId === 'industrial_block') {
        row.block++;
        row.firstBlockCell ??= [p.cell % scene.state.grid.width, Math.floor(p.cell / scene.state.grid.width)];
      } else if (a.familyId === 'industrial_shed') row.shed++;
      if (p.mixedFrontage) row.mixed++;
    }
    byCheckpoint.push(row);
  }
  console.log(JSON.stringify({ cameraCandidates: rows, zonedArea7: byCheckpoint }, null, 2));
} finally {
  await server.close();
}
