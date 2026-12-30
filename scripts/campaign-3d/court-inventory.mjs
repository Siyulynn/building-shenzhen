/** C3B. Area 7 is a style boundary, not a surveyed Yuanling estate.
 * Run from repo root. Counts are live game shells with the same clearance halo as neighbourhoods.mjs. */
import { createServer } from 'vite';
import { resolve } from 'node:path';

const server = await createServer({
  root: 'apps/slice-ui', logLevel: 'error', cacheDir: '../../build/court-inventory-vite',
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
  const { resolvePlotArchitecture, solidEndWall } = await server.ssrLoadModule('/src/campaign-architecture.ts');
  const { rooftop, eligibleCourt, courtStairs } = await server.ssrLoadModule('/src/campaign-rooftops.ts');
  const { fabricLayout } = await server.ssrLoadModule('/src/pilot/fabric.ts');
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
    const plots = city.plots.filter(p => area(p.cell) === 7 && p.builtUse === 'residential');
    const arch = new Map(plots.map(p => [p, resolvePlotArchitecture(p, 7)]));
    const courts = plots.filter(p => arch.get(p).profileId === 'shangbu-planned-courts');
    const rows = plots.filter(p => arch.get(p).familyId === 'planned_row');
    const linearRows = rows.filter(p => p.id.includes(':rows:'));
    const marked = new Set(scene.structures.filter(s => s.hosted && s.built).map(s => s.cell));
    const excluded = new Set([...city.landmarks.flatMap(site => site.cells), ...scene.structures.map(s => s.cell),
      ...scene.building.map(b => b.cell), ...scene.planned]);
    const groups = new Map(layout.groups.filter(g => g.kind === 'court' && area(g.cell) === 7).map(g => [g.cell, g]));
    const standing = new Map();
    for (const p of courts) {
      if (!standing.has(p.cell)) standing.set(p.cell, []);
      standing.get(p.cell).push(p);
    }
    const endDepth = p => p.depth * (p.form ? 1 : fabricLayout(p.id).d);
    const floors = p => Math.round(p.height / arch.get(p).floorM);
    // Existing stair heads fit the 3.5 px cut at ordinary zoom. Count before any C3B changes.
    const admitted = new Set();
    const heads = new Map(courts.map(p => {
      const w = p.width * (p.form ? 1 : fabricLayout(p.id).w);
      const pieces = p.roof === 'terrace' ? rooftop(p.id, arch.get(p).familyId, w, endDepth(p), p.height, marked.has(p.cell)) : [];
      if (eligibleCourt(p, arch.get(p), excluded.has(p.cell)) && courtStairs(pieces, w, endDepth(p)) !== pieces) admitted.add(p);
      return [p, pieces.filter(r => r.part === 'stair' && Math.max(r.w, r.d) * 2.1 >= 3.5).length];
    }));
    const walkups = courts.filter(p => floors(p) >= 4 && floors(p) <= 7);
    const count = fn => courts.filter(fn).length;
    const candidates = [];
    let adjacentPairs = 0, outwardMouths = 0;
    for (const [cell, members] of standing) {
      const g = groups.get(cell), [x, z] = xy(cell);
      const status = g ? g.plots.length === 4 ? 'full' : 'partial' : members.length === 1 ? 'lone' : 'blocked';
      const neighbours = [cell - width, cell + width, ...(x ? [cell - 1] : []), ...(x + 1 < width ? [cell + 1] : [])].filter(n => groups.has(n));
      if (g) {
        adjacentPairs += neighbours.filter(n => n > cell).length;
        outwardMouths += g.paving.filter(shape => shape.some(([u, v]) =>
          Math.abs(u - x * 100) >= 49.9 || Math.abs(v - z * 100) >= 49.9)).length;
      }
      candidates.push({ cell, excluded: excluded.has(cell), focus: [x, z], status, adjacent: neighbours.map(xy), variant: arch.get(members[0]).variantId,
        ids: members.map(p => p.id), trialIds: members.filter(p => admitted.has(p)).map(p => p.id),
        stairHeads: members.map(p => heads.get(p)), storeys: members.map(floors), forms: members.map(p => p.form ?? 'fabric'),
        doors: members.filter(p => layout.doors.has(p)).length, sharedDoors: g?.plots.length ?? 0 });
    }
    const control = list => list[0] && { focus: xy(list[0].cell), id: list[0].id };
    result.push({
      date: `${Math.floor(date / 12)}-${String(date % 12 + 1).padStart(2, '0')}`,
      allArea7CourtStages: histogram(plots.filter(p => p.court), p => p.stage),
      plannedRows: { count: rows.length, variants: histogram(rows, p => arch.get(p).variantId), linearLayout: linearRows.length,
        example: control(linearRows) },
      courts: { count: courts.length, forms: histogram(courts, p => p.form ?? 'fabric'),
        variants: histogram(courts, p => arch.get(p).variantId), roofs: histogram(courts, p => p.roof),
        facadeStoreys: histogram(courts, floors), withStairHeads: count(p => heads.get(p) > 0),
        stairHeads: [...heads.values()].reduce((a, b) => a + b, 0), fourToSeven: walkups.length,
        fourToSevenWithHeads: walkups.filter(p => heads.get(p) > 0).length,
        excludedShells: count(p => excluded.has(p.cell)), excludedCells: candidates.filter(c => c.excluded).length,
        unprotectedWalkupsWithHeads: walkups.filter(p => !excluded.has(p.cell) && heads.get(p) > 0).length,
        trialBuildings: admitted.size, trialStairs: [...admitted].reduce((n,p) => n + heads.get(p), 0),
        stairBay: histogram(courts, p => arch.get(p).stairBay),
        solidWallBatchEnds: 2 * count(p => solidEndWall(endDepth(p), arch.get(p).bayM, arch.get(p).podiumBandM)),
        totalEnds: courts.length * 2, withDoor: count(p => layout.doors.has(p)),
        sharedDoors: candidates.reduce((sum, c) => sum + c.sharedDoors, 0) },
      cells: histogram(candidates, c => c.status), accepted: groups.size, adjacentPairs, outwardMouths, candidates,
    });
  }
  console.log(JSON.stringify(result, null, 2));
} finally {
  await server.close();
}
