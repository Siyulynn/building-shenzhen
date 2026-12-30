/** C3C. Commercial shells in Area 2 (Luohu) and Area 3 (control).
 * Run from repo root. Counts are live game shells with the same clearance halo as neighbourhoods.mjs. */
import { createServer } from 'vite';
import { resolve } from 'node:path';

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error', cacheDir: '../../build/luohu-inventory-vite',
  ssr: { noExternal: /^@sz\// }, server: { middlewareMode: true, hmr: false },
});
function histogram(list, key) {
  const counts = {};
  for (const item of list) {
    const k = key(item);
    counts[k] = (counts[k] ?? 0) + 1;
  }
  return counts;
}
try {
  const { fixtures } = await server.ssrLoadModule('/@fs/' + resolve('scripts/campaign-3d/fixtures.js').replaceAll('\\', '/'));
  const { slice, cases } = await fixtures();
  const { deriveLiveCity } = await server.ssrLoadModule('/src/live-city.ts');
  const { frontageLayout } = await server.ssrLoadModule('/src/campaign-aprons.ts');
  const { resolvePlotArchitecture } = await server.ssrLoadModule('/src/campaign-architecture.ts');
  const { cellsOfRuns, playableAreaOf } = await server.ssrLoadModule('@sz/sim-core');
  const result = [];
  for (const name of ['overview', 'station', 'loading-lanes', 'wide-1988', 'guanghua-1992']) {
    const { scene } = cases.find(f => f.name === name);
    const { grid: { width, height }, date } = scene.state;
    const xy = c => [c % width, Math.floor(c / width)];
    const area = c => playableAreaOf(scene.state, c);
    const all = new Set();
    for (const z of scene.state.zones) for (const c of cellsOfRuns(z.runs, scene.state.grid)) {
      const [x, y] = xy(c);
      for (let j = Math.max(y - 5, 0); j <= Math.min(y + 5, height - 1); j++)
        for (let i = Math.max(x - 5, 0); i <= Math.min(x + 5, width - 1); i++) all.add(j * width + i);
    }
    const city = deriveLiveCity(scene, slice, [0, 0], [...all].sort((a, b) => a - b));
    const layout = frontageLayout(scene, slice, city);
    const landmarks = new Set(city.landmarks.flatMap(site => site.cells));
    const structures = new Set(scene.structures.map(s => s.cell));
    const hosted = new Set(scene.structures.filter(s => s.hosted).map(s => s.cell));
    const works = new Set([...scene.building.map(b => b.cell), ...scene.planned]);
    for (const district of [2, 3]) {
      const commercial = city.plots.filter(p => area(p.cell) === district && p.builtUse === 'commercial');
      const standing = commercial.filter(p => p.stage === 'settled' || p.stage === 'extended');
      const arch = new Map(standing.map(p => [p, resolvePlotArchitecture(p, district)]));
      const candidates = standing.filter(p => p.form).map(p => {
        const a = arch.get(p), t = p.tower;
        const excluded = [];
        if (landmarks.has(p.cell)) excluded.push('landmark');
        if (structures.has(p.cell)) excluded.push(hosted.has(p.cell) ? 'hosted' : 'structure');
        if (works.has(p.cell)) excluded.push('works');
        if (p.mixedFrontage || p.refit || a.retrofitShopfront) excluded.push('retrofit');
        return {
          id: p.id, focus: xy(p.cell), cell: p.cell, centre: p.centre, form: p.form,
          family: a.familyId, profile: a.profileId, variant: a.variantId, door: layout.doors.has(p), excluded,
          base: [p.width, p.depth, p.height], shaft: t && [t.width, t.depth, t.height - p.height],
          top: t?.height ?? p.height, setbacks: t && [(p.width - t.width) / 2, (p.depth - t.depth) / 2],
        };
      });
      const summary = list => {
        const range = values => values.length ? [Math.min(...values), Math.max(...values)] : null;
        const open = list.filter(p => !p.excluded.length);
        return {
          count: list.length, exclusions: histogram(list.flatMap(p => p.excluded), reason => reason),
          unprotected: open.length, cells: new Set(open.map(p => p.cell)).size,
          doors: open.filter(p => p.door).length, variants: histogram(open, p => p.variant),
          topM: range(open.map(p => p.top)), baseHeightM: range(open.map(p => p.base[2])),
          setbacksM: range(open.flatMap(p => p.setbacks ?? [])),
          above90m: open.filter(p => p.top > 90).length,
        };
      };
      result.push({
        date: `${Math.floor(date / 12)}-${String(date % 12 + 1).padStart(2, '0')}`, district,
        stages: histogram(commercial, p => p.stage), standing: standing.length,
        families: histogram(standing, p => arch.get(p).familyId), forms: histogram(standing, p => p.form ?? 'fabric'),
        towers: summary(candidates.filter(p => p.form === 'podium' && p.shaft)),
        blocks: summary(candidates.filter(p => p.form === 'block' && !p.shaft)),
        candidates,
      });
    }
  }
  console.log(JSON.stringify(result, null, 2));
} finally {
  await server.close();
}
