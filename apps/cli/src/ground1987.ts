/**
 * Compares the land a run has built on by the end of December 1987 with the satellite photo of 8 December 1987
 * (data/reference/ground_1987.json, docs/research/ground-1987.md). A reading, not a check: it passes or fails nothing.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cellsOfRuns, landCoverAt, type CellRuns, type GameState, type Slice } from '@sz/sim-core';
import { loadSlice, play, ROOT } from './slice.js';

interface Ground { areas: { id: number; cells: number; built: number; cleared: number }[]; built: CellRuns; cleared: CellRuns }

/** Cells the game shows as used: formed land, roads, works under way, and the town and yards that stood in 1979. */
export function usedCells(s: GameState, slice: Slice): { used: Set<number>; villages: Set<number> } {
  const used = new Set([...cellsOfRuns(s.servicedLand, s.grid), ...s.roads, ...s.cellWorks.map((w) => w.cell),
    ...s.structures.map((x) => x.cell)]);
  const villages = new Set<number>();
  for (const a of s.areas) for (const c of a.cells) {
    const k = landCoverAt(slice.tick.landcover!, c);
    if (k === 'village') villages.add(c);
    else if (k === 'town' || k === 'transport_yard') used.add(c);
  }
  return { used, villages };
}

const slice = loadSlice(), ground = JSON.parse(readFileSync(join(ROOT, 'data/reference/ground_1987.json'), 'utf8')) as Ground;
for (const policy of process.argv.slice(2).length ? process.argv.slice(2) : ['historical_prologue', 'aggressive']) {
  const s = play(slice, { policy, seed: 1, quarters: 36 }).final;
  const photo = new Set([...cellsOfRuns(ground.built, s.grid), ...cellsOfRuns(ground.cleared, s.grid)]);
  const { used, villages } = usedCells(s, slice);
  console.log(`\n${policy}: cells of one hectare`);
  console.table(Object.fromEntries(ground.areas.map((g) => {
    const cells = [...s.areas.find((a) => a.id === g.id)!.cells], count = (f: (c: number) => boolean) => cells.filter(f).length;
    return [slice.init.areas.areas.find((a) => a.id === g.id)!.name.en, {
      photo: g.built + g.cleared, game: count((c) => used.has(c)), villages: count((c) => villages.has(c) && !used.has(c)),
      both: count((c) => photo.has(c) && (used.has(c) || villages.has(c))),
    }];
  })));
}
