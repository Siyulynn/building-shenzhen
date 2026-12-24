/**
 * Modern main roads on the 100 m grid. The raster knows which cells hold a road, not which of them a road connects.
 * This reads the mapped lines for that, and folds a road mapped as two carriageways into one line of cells.
 */
import { pairKey } from '@sz/sim-core';

export interface MappedRoad { p: [number, number][]; c: string }
const RANK: Record<string, number> = { motorway: 3, trunk: 3, primary: 3, secondary: 2, tertiary: 2 };
const STEP_M = 5, TWIN_M = 60, TWIN_DEG = 20;

export function modernRoads(roads: readonly MappedRoad[], ranks: ReadonlyMap<number, number>, fixed: ReadonlySet<number>, W: number) {
  const cellOf = (x: number, z: number) => Math.round(z / 100) * W + Math.round(x / 100);
  const samples = new Map<number, { x: number; z: number; deg: number; rank: number }[]>();
  const links = new Map<number, Set<number>>();
  const link = (a: number, b: number) => {
    if (a === b || !ranks.has(a) || !ranks.has(b)) return;
    for (const [m, n] of [[a, b], [b, a]] as const) links.set(m, (links.get(m) ?? new Set()).add(n));
  };
  for (const { p, c } of roads) {
    const rank = RANK[c];
    if (!rank) continue;
    let last: number | undefined;
    for (let i = 1; i < p.length; i++) {
      const [x0, z0] = p[i - 1]!, [x1, z1] = p[i]!, length = Math.hypot(x1 - x0, z1 - z0);
      const n = Math.max(1, Math.ceil(length / STEP_M)), deg = (Math.atan2(z1 - z0, x1 - x0) * 180 / Math.PI + 180) % 180;
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n, cell = cellOf(x, z);
        if (length) samples.set(cell, [...samples.get(cell) ?? [], { x, z, deg, rank }]);
        if (last !== undefined && last !== cell) {
          const dx = cell % W - last % W;
          if (Math.abs(cell - last) === 1 || Math.abs(cell - last) === W) link(last, cell);
          else for (const corner of [last + dx, cell - dx]) if (ranks.has(corner)) { link(last, corner); link(corner, cell); break; }
        }
        last = cell;
      }
    }
  }
  const kept = new Set(ranks.keys());
  const beside = (c: number) => [c - W, c - 1, c + 1, c + W];
  const near = (a: { x: number; z: number; deg: number; rank: number }, n: number) => (samples.get(n) ?? []).some((b) => {
    const turn = Math.abs(a.deg - b.deg);
    return b.rank === a.rank && Math.min(turn, 180 - turn) < TWIN_DEG && Math.hypot(a.x - b.x, a.z - b.z) < TWIN_M;
  });
  // cells beside `c` that carry the same road as part of it does: the two carriageways count as one road while folding
  const twins = new Map<number, number[]>([...kept].map((c) => [c, beside(c).filter((n) => kept.has(n) && !links.get(c)?.has(n)
    && (samples.get(c) ?? []).some((a) => near(a, n)))]));
  const real = (c: number) => [...links.get(c) ?? []].filter((n) => kept.has(n));
  const twin = (c: number) => beside(c).filter((n) => kept.has(n) && (twins.get(c)!.includes(n) || twins.get(n)!.includes(c)));
  const meets = (c: number) => [...new Set([...real(c), ...twin(c)])];
  // The shorter of two carriageways goes first. Its neighbours must still meet without it.
  const order = [...kept].filter((c) => !fixed.has(c)).sort((a, b) => (samples.get(a)?.length ?? 0) - (samples.get(b)?.length ?? 0) || a - b);
  const cut = new Set<number>();                                 // cells that lost a real neighbour
  let folded = 0;
  for (const c of order) {
    const by = beside(c).filter((n) => kept.has(n) && ranks.get(n)! >= ranks.get(c)!);
    if (!by.length || !(samples.get(c) ?? []).every((a) => by.some((n) => near(a, n)))) continue;
    const need = meets(c), x = c % W, y = Math.floor(c / W);
    if ((links.get(c)?.size ?? 0) < 2 || need.some((n) => meets(n).filter((m) => m !== c).length < 2)) continue;   // an end stays, and none is made
    const seen = new Set([need[0]!]), queue = [need[0]!];
    for (const q of queue) for (const n of meets(q)) {
      // only the twin beside it may carry the road on, not a detour or a back street
      if (n === c || seen.has(n) || Math.abs(n % W - x) > 1 || Math.abs(Math.floor(n / W) - y) > 1) continue;
      if (ranks.get(n)! < ranks.get(c)! && !need.includes(n)) continue;
      seen.add(n); queue.push(n);
    }
    if (!need.every((n) => seen.has(n))) continue;
    for (const n of real(c)) cut.add(n);
    kept.delete(c); folded++;
  }
  // an end joins the roads beside it, as a drawn road's end does; a line cut by folding goes on in its twin
  const apart = new Set<number>();
  for (const c of kept) for (const n of [c + 1, c + W]) {
    if (!kept.has(n) || (fixed.has(c) && fixed.has(n)) || links.get(c)?.has(n)) continue;
    if (real(c).length < 2 || real(n).length < 2 || (twin(c).includes(n) && (cut.has(c) || cut.has(n)))) continue;
    apart.add(pairKey(c, n));
  }
  return { cells: kept, apart, folded };
}
