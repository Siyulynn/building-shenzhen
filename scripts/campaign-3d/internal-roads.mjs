/** Part 3.5 Step 0. Run from the repo root with node scripts/campaign-3d/internal-roads.mjs.
 * Observe the existing Part 3 geometry in Vite's test process. No game module imports this file. */
import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error', cacheDir: '../../build/road-inventory-vite',
  ssr: { noExternal: /^@sz\// }, server: { middlewareMode: true, hmr: false },
  plugins: [{
    name: 'loading-lane-inventory', enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/src/campaign-aprons.ts')) return;
      function after(anchor, extra) {
        if (code.split(anchor).length !== 2) throw Error('Update inventory at ' + anchor);
        code = code.replace(anchor, () => anchor + '\n' + extra);
      }
      // Expose the actual accepted shape and predicates, not a parallel approximation.
      after('const reserved = [...paving, ...free.map(g => corners([-4, -1, 4, 1], 0, g))];',
        'if (!contextOnly) audit = { yards: lanes, clearance, reservations: reserved.slice(), roads: [...streets.values()].flat() };');
      return code + '\nexport let audit; export { cellsOfRuns, corners, overlap, touched, surface };';
    },
  }],
});
try {
  const { fixtures } = await server.ssrLoadModule('/@fs/' + resolve('scripts/campaign-3d/fixtures.js').replaceAll('\\', '/'));
  const { slice, cases } = await fixtures();
  const { deriveLiveCity } = await server.ssrLoadModule('/src/live-city.ts');
  const api = await server.ssrLoadModule('/src/campaign-aprons.ts');
  for (const name of ['overview', 'station', 'loading-lanes', 'wide-1988', 'guanghua-1992']) {
    const { scene } = cases.find(f => f.name === name);
    const { state } = scene, grid = state.grid, { width, height } = grid;
    const { frontageLayout, cellsOfRuns, corners, overlap, touched, surface } = api;
    const xy = c => [c % width, Math.floor(c / width)];
    const owners = new Map();
    for (const z of state.zones) for (const c of cellsOfRuns(z.runs, grid)) owners.set(c, owners.has(c) ? null : z);
    const served = new Set(cellsOfRuns(state.servicedLand, grid));
    // Include nearby roads and the three-cell entrance inset around each potential endpoint.
    const context = new Set();
    for (const c of owners.keys()) {
      const [x, y] = xy(c);
      for (let i = Math.max(x - 5, 0); i <= Math.min(x + 5, width - 1); i++)
        for (let j = Math.max(y - 5, 0); j <= Math.min(y + 5, height - 1); j++) context.add(j * width + i);
    }
    const city = deriveLiveCity(scene, slice, [0, 0], [...context].sort((a, b) => a - b));
    const painted = frontageLayout(scene, slice, city).links;
    const yards = api.audit?.yards ?? new Map();
    const industrial = new Set(city.plots.filter(p => p.builtUse === 'industrial' &&
      (p.stage === 'settled' || p.stage === 'extended')).map(p => p.cell));
    const busy = new Set([...city.plots.filter(p => p.stage === 'yard' || p.stage === 'frame'),
      ...scene.building, ...state.cellWorks.filter(w => w.stage !== 'serviced'),
      ...(state.floor ?? []).filter(f => f.building && f.m2 > 0)].map(p => p.cell));
    const date = Math.floor(state.date / 12) + '-' + String(state.date % 12 + 1).padStart(2, '0');
    const count = { date, industrial: industrial.size, yards: yards.size, drives: [...yards.values()].filter(y => y.drive).length,
      adjacent: 0, serviced: 0, anchored: 0, clear: 0, outlet: 0 };
    const reasons = {}, links = [], isolated = [];
    function pair(a, b) {
      count.adjacent++;
      const zone = owners.get(a);
      if (!zone || !owners.get(b)) return 'ambiguous or absent owner';
      if (zone !== owners.get(b)) return 'other zone';
      if (zone.protected) return 'protected';
      if (['reserve', 'park', 'civic'].includes(zone.use) || zone.services?.plots.some(c => c === a || c === b)) return 'reserved';
      if (!served.has(a) || !served.has(b)) return 'unserviced';
      count.serviced++;
      if (busy.has(a) || busy.has(b)) return 'active works';
      const A = yards.get(a), B = yards.get(b);
      if (!A || !B) return 'missing shared lane';
      count.anchored++;
      if (A.drive && B.drive) return 'both have drives';
      if (b !== a + width) return 'east-west boundary';
      // The shared strip is axis-aligned. Stop if its width or winding has changed.
      for (const { shared } of [A, B]) {
        const [[x0, z0], [x1, z1], [x2, z2], [x3, z3]] = shared;
        assert(x1 - x0 === 5 && x1 === x2 && x0 === x3 && z0 === z1 && z2 === z3 && z2 > z0);
      }
      const [x, start] = A.shared[2], [right, end] = B.shared[1];
      if (x !== right) return 'offset lanes';
      if (end <= start || end - start > 100) return 'length';
      const swept = corners([x - 5, start, x, end], 0, [0, 0]);
      const cells = touched(swept, width, height);
      if (cells.length !== 2 || !cells.includes(a) || !cells.includes(b)) return 'outside pair';
      const { clearance, roads, reservations } = api.audit;
      if (!clearance(swept)) return 'Part 3 clearance';
      if (roads.some(s => overlap(swept, s))) return 'road';
      if (reservations.some(s => overlap(swept, s))) return 'paving or gate';
      for (const u of [x - 5, x - 2.5, x]) {
        for (let z = start; z < end; z += 5) {
          const next = Math.min(z + 5, end);
          if (!(Math.abs(surface(u, next) - surface(u, z)) <= .1 * (next - z))) return 'grade';
        }
      }
      count.clear++;
      if (A.drive || B.drive) count.outlet++;
      links.push({ from: xy(a), to: xy(b), x: x - 2.5, start, end, drive: A.drive ? xy(a) : B.drive ? xy(b) : null });
    }
    for (const a of industrial) {
      const [x, y] = xy(a);
      const forward = [];
      if (x + 1 < width) forward.push(a + 1);
      if (y + 1 < height) forward.push(a + width);
      const orthogonal = [...forward];
      if (x > 0) orthogonal.push(a - 1);
      if (y > 0) orthogonal.push(a - width);
      if (!orthogonal.some(c => industrial.has(c))) isolated.push({ cell: xy(a), busy: busy.has(a) });
      if (yards.has(a) && !busy.has(a) && !orthogonal.some(c => yards.has(c))) isolated.push({ cell: xy(a), onlyLane: true });
      for (const b of forward) {
        if (!industrial.has(b)) continue;
        const reason = pair(a, b);
        if (reason) reasons[reason] = (reasons[reason] ?? 0) + 1;
      }
    }
    assert.equal(count.adjacent, links.length + Object.values(reasons).reduce((n, r) => n + r, 0));
    // Compare the bounded renderer query with the independent full-window inventory.
    assert.deepEqual(painted.map(l => l.cells), links.map(l =>
      [l.from, l.to].map(([x, z]) => z * width + x)).sort((a, b) => a[0] - b[0]), date);
    // Optimistic upper bound if every clear link survives, even through a chain of yards.
    const reached = new Set(links.filter(l => l.drive).map(l => String(l.drive)));
    const initial = reached.size;
    let previous;
    do {
      previous = reached.size;
      for (const { from, to } of links) {
        if (reached.has(String(from)) || reached.has(String(to))) reached.add(String(from)).add(String(to));
      }
    } while (previous !== reached.size);
    count.newYardsWithOutlet = reached.size - initial;
    // A changed camera or a new checkpoint must not silently invalidate the controls.
    for (const { name: view, focus, month } of cases) {
      if (month !== state.date) continue;
      const at = point => point && point[0] === focus[0] && point[1] === focus[1];
      if (view === 'loading-pair') assert(links.some(l => at(l.drive) && at(l.to)), view);
      if (view === 'loading-alone') assert(isolated.some(i => at(i.cell) && i.onlyLane), view);
      if (view === 'factory-alone') assert(isolated.some(i => at(i.cell) && i.busy === false), view);
    }
    console.log(JSON.stringify({ count, reasons, links, isolated }));
  }
} finally {
  await server.close();
}
