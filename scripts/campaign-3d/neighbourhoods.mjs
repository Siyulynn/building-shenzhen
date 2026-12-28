/** C1 step 0 and 4. Run from the repo root with node scripts/campaign-3d/neighbourhoods.mjs.
 * Counts the shared ground the live layout accepts in and around every zone, and where housing courts could open outwards.
 * No game module imports this file. */
import { createServer } from 'vite';
import { resolve } from 'node:path';

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error', cacheDir: '../../build/neighbourhood-inventory-vite',
  ssr: { noExternal: /^@sz\// }, server: { middlewareMode: true, hmr: false },
});
/** Square metres covered, counting an overlap once. Samples the middle of each metre. */
function area(shapes) {
  const seen = new Set();
  for (const shape of shapes) {
    const zs = shape.map(p => p[1]);
    for (let z = Math.floor(Math.min(...zs)); z < Math.max(...zs); z++) {
      const cuts = [];
      shape.forEach(([x0, z0], i) => {
        const [x1, z1] = shape[(i + 1) % shape.length];
        if ((z0 <= z + .5) !== (z1 <= z + .5)) cuts.push(x0 + (z + .5 - z0) * (x1 - x0) / (z1 - z0));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 1; i < cuts.length; i += 2)
        for (let x = Math.ceil(cuts[i - 1] - .5); x < cuts[i] - .5; x++) seen.add(z * 1e6 + x);
    }
  }
  return seen.size;
}
try {
  const { fixtures } = await server.ssrLoadModule('/@fs/' + resolve('scripts/campaign-3d/fixtures.js').replaceAll('\\', '/'));
  const { slice, cases } = await fixtures();
  const { deriveLiveCity } = await server.ssrLoadModule('/src/live-city.ts');
  const { frontageLayout } = await server.ssrLoadModule('/src/campaign-aprons.ts');
  const { overlap } = await server.ssrLoadModule('/src/places.ts');
  const { cellsOfRuns } = await server.ssrLoadModule('@sz/sim-core');
  const done = p => p.stage === 'settled' || p.stage === 'extended';
  const rows = [];
  for (const name of ['overview', 'station', 'loading-lanes', 'wide-1988', 'guanghua-1992']) {
    const { scene } = cases.find(f => f.name === name), { width, height } = scene.state.grid;
    // Every zone, with room round it for the roads, walls and entrances its clearances read.
    const all = new Set();
    for (const z of scene.state.zones) for (const c of cellsOfRuns(z.runs, scene.state.grid)) {
      const x = c % width, y = Math.floor(c / width);
      for (let j = Math.max(y - 5, 0); j <= Math.min(y + 5, height - 1); j++)
        for (let i = Math.max(x - 5, 0); i <= Math.min(x + 5, width - 1); i++) all.add(j * width + i);
    }
    const city = deriveLiveCity(scene, slice, [0, 0], [...all].sort((a, b) => a - b)), layout = frontageLayout(scene, slice, city);
    const { date } = scene.state, cells = list => new Set(list.map(p => p.cell));
    const row = { date: `${Math.floor(date / 12)}-${String(date % 12 + 1).padStart(2, '0')}` };
    for (const [kind, flag] of [['court', 'court'], ['yard', 'sheds']]) {
      const groups = layout.groups.filter(g => g.kind === kind), own = city.plots.filter(p => p[flag] && done(p));
      const standing = new Map();
      for (const p of own) standing.set(p.cell, (standing.get(p.cell) ?? 0) + 1);
      const taken = cells(groups);
      const each = f => groups.reduce((n, g) => n + area(f(g)), 0);
      row[kind] = {
        cells: standing.size, accepted: groups.length,
        full: groups.filter(g => g.plots.length === (kind === 'court' ? 4 : 3)).length,
        alone: [...standing].filter(([c, n]) => !taken.has(c) && n < 2).length,
        blocked: [...standing].filter(([c, n]) => !taken.has(c) && n > 1).length,
        pavedM2: each(g => g.paving), wornM2: each(g => g.margins), plantedM2: each(g => g.planted),
        example: groups[0] && [groups[0].cell % width, Math.floor(groups[0].cell / width)],
      };
    }
    // Shop aprons that already meet a neighbour's, which one finish could join without paving a gap.
    const shops = city.plots.filter(p => p.builtUse === 'commercial' && done(p)), grouped = new Set(layout.groups.flatMap(g => g.paving));
    const loose = layout.paving.filter(p => !grouped.has(p)), near = new Map();
    loose.forEach((p, i) => {
      const k = `${Math.floor(p[0][0] / 100)},${Math.floor(p[0][1] / 100)}`;
      near.set(k, [...near.get(k) ?? [], i]);
    });
    let meeting = 0;
    for (const list of near.values()) for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
      // A pad and its own drive touch along an edge. Overlap means two approaches share ground.
      if (overlap(loose[list[a]], loose[list[b]])) meeting++;
    }
    row.shops = { standing: shops.length, withApron: shops.filter(p => layout.doors.has(p)).length, meeting };
    row.works = { yard: city.plots.filter(p => p.stage === 'yard').length, frame: city.plots.filter(p => p.stage === 'frame').length };
    // An outward mouth is paving that leaves the court's own square away from every door.
    const courts = new Map(layout.groups.filter(g => g.kind === 'court').map(g => [g.cell, g]));
    const mouths = g => g.paving.filter(p => p.some(([x, z]) =>
      Math.abs(x - g.cell % width * 100) >= 49.9 || Math.abs(z - Math.floor(g.cell / width) * 100) >= 49.9)).length;
    let pairs = 0;
    for (const c of courts.keys()) for (const d of [c + 1, c + width]) if (courts.has(d) && (d !== c + 1 || d % width)) pairs++;
    row.courtLinks = { adjacentPairs: pairs, outwardMouths: [...courts.values()].reduce((n, g) => n + mouths(g), 0) };
    rows.push(row);
  }
  console.log(JSON.stringify(rows, null, 1).replace(/\n {3,}/g, ' '));
} finally {
  await server.close();
}
