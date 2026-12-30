/** Compare R21 against retaining ordinary traces on zoning alone.
 * Run the real live-city filters twice. No save edits or market changes. */
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error', cacheDir: '../../build/settlement-clearance-vite',
  ssr: { noExternal: /^@sz\// }, server: { middlewareMode: true, hmr: false },
  plugins: [{
    name: 'settlement-clearance', enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/old-town.ts')) return;
      const anchor = 'clearOfRoutes(slice).filter(stands)';
      assert.equal(code.split(anchor).length, 2, 'Update the ordinary trace filter');
      const setup = 'const s = scene.state, gone = developedCells(s);';
      assert.equal(code.split(setup).length, 2, 'Update clearance inputs');
      return code.replace(anchor, `clearOfRoutes(slice).filter(h => stands(h) ||
        (keep && (!window || window.has(h.cell)) && !blocked.has(h.cell)))`)
        .replace(setup, `const s = scene.state, gone = developedCells(s);
        const blocked = new Set([...cellsOfRuns(s.servicedLand, s.grid), ...s.roads,
          ...[...scene.building, ...scene.structures, ...s.cellWorks].map(x => x.cell)]);`)
        + '\nlet keep = false; export function retainOnZoning(value: boolean) { keep = value; }';
    },
  }],
});

try {
  const { fixtures } = await server.ssrLoadModule('/@fs/' + resolve('scripts/campaign-3d/fixtures.js').replaceAll('\\', '/'));
  const { slice, cases } = await fixtures();
  const { deriveLiveCity } = await server.ssrLoadModule('/src/live-city.ts');
  const { retainOnZoning } = await server.ssrLoadModule('/src/old-town.ts');
  const { corners } = await server.ssrLoadModule('/src/landmark-sites.ts');
  const { overlap } = await server.ssrLoadModule('/src/places.ts');
  const box = p => corners([-p.width / 2, -p.depth / 2, p.width / 2, p.depth / 2], -p.yaw, p.centre);
  const { cellsOfRuns, parkCells } = await server.ssrLoadModule('@sz/sim-core');
  for (const { name, scene, focus } of cases.filter(c => /^(hubei|yumin)-\d{4}$/.test(c.name))) {
    const width = scene.state.grid.width;
    retainOnZoning(false);
    const before = deriveLiveCity(scene, slice, focus);
    retainOnZoning(true);
    const after = deriveLiveCity(scene, slice, focus);
    const present = new Set(before.houses.map(h => h.id));
    const extra = after.houses.filter(h => !present.has(h.id));
    const cells = {};
    const parks = new Set(parkCells(scene.state));
    const zones = new Map(scene.state.zones.flatMap(z => cellsOfRuns(z.runs, scene.state.grid)
      .map(c => [c, { id: z.id, use: z.use, protected: !!z.protected }])));
    for (const h of extra) {
      const cell = [h.cell % width, Math.floor(h.cell / width)].join(',');
      const row = cells[cell] ??= { retained: 0, hubei: 0, zone: zones.get(h.cell), park: parks.has(h.cell),
        floor: (scene.state.floor ?? []).filter(r => r.cell === h.cell).reduce((sum, r) => sum + r.m2, 0), overlaps: [] };
      row.retained++;
      if (h.id.startsWith('hubei-candidate-fabric:')) row.hubei++;
      for (const p of after.plots) {
        if (overlap(box(h), box(p))) row.overlaps.push([h.id, p.id]);
      }
    }
    assert.equal(after.houses.length, before.houses.length + extra.length);
    assert.deepEqual(after.plots.map(p => p.id), before.plots.map(p => p.id));
    if (/^hubei-(1987|1988|1992)$/.test(name)) {
      assert.equal(cells['394,373']?.hubei, 22);
      assert.equal(cells['394,372']?.hubei, 5);
    }
    console.log(JSON.stringify({ name, extra: extra.length, cells }));
  }
} finally {
  await server.close();
}
