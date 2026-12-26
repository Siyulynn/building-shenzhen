/**
 * Writes the bundled checkpoint saves (data/saves/) by running `historical_prologue` (seed 1) from January 1979 and
 * wrapping the canonical sz-save in the slice-ui save envelope (sz-slice-ui-save v2). The first two stop before their
 * chapter's last quarter, so its closing event is still to play; the third opens a chapter (chapters.md §2, §8), and
 * the last is where the game stops today, the city behind the 1992 chapter on the title screen.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  Rng, createInitialState, createTickSteps, formatYM, playQuarters, policyNamed, saveGame, saveToJson, type GameState,
} from '@sz/sim-core';
import { loadSlice, ROOT } from './slice.js';

/** The file, and the quarters played before it is written. */
export const CHECKPOINTS = [
  { file: 'data/saves/shenzhen-1984-01-checkpoint.json', quarters: 20 },
  { file: 'data/saves/shenzhen-1987-10-checkpoint.json', quarters: 35 },
  { file: 'data/saves/shenzhen-1988-01-checkpoint.json', quarters: 36 },
  { file: 'data/saves/shenzhen-1992-01-checkpoint.json', quarters: 52 },
] as const;
const UI_SAVE_FORMAT = 'sz-slice-ui-save';
const UI_SAVE_VERSION = 2;

export function buildCheckpointSave(quarters: number, seed = 1): { json: string; end: GameState } {
  const slice = loadSlice();
  const rng = new Rng(seed);
  const { final: end } = playQuarters(createInitialState(slice.init), rng, createTickSteps(slice.params, slice.tick),
    policyNamed('historical_prologue', slice.params, seed, slice.tick), quarters);
  const body = {
    format: UI_SAVE_FORMAT, version: UI_SAVE_VERSION, seed, sim: saveToJson(saveGame(end, rng, slice.content)),
    answers: {}, queue: [], guidanceMode: 'low' as const,
  };
  return { json: JSON.stringify(body), end };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const c of CHECKPOINTS) {
    const out = join(ROOT, c.file), { json, end } = buildCheckpointSave(c.quarters);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, json + '\n', 'utf8');
    console.log(`wrote ${c.file} (${formatYM(end.date)}, turn ${end.turn + 1}, ${end.zones.length} zones, ${end.roads.length} built road cells, ${(json.length / 1024).toFixed(1)} kB)`);
  }
}
