/**
 * Deterministically generates the January 1984 checkpoint save (data/saves/shenzhen-1984-01-checkpoint.json)
 * by running `historical_prologue` (seed 1) through sim-core from 1979-01 to 1984-01 and wrapping the canonical
 * sz-save (current version) in the slice-ui save envelope (sz-slice-ui-save v2).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  Rng, createInitialState, createTickSteps, formatYM, playQuarters, policyNamed, saveGame, saveToJson,
} from '@sz/sim-core';
import { loadSlice, ROOT } from './slice.js';

export const CHECKPOINT_1984_REL = 'data/saves/shenzhen-1984-01-checkpoint.json';
const UI_SAVE_FORMAT = 'sz-slice-ui-save';
const UI_SAVE_VERSION = 2;

export function build1984CheckpointSave(seed = 1): { json: string; date: string; turn: number; zones: number; roads: number } {
  const slice = loadSlice();
  const steps = createTickSteps(slice.params, slice.tick);
  const rng = new Rng(seed);
  const rec = playQuarters(
    createInitialState(slice.init),
    rng,
    steps,
    policyNamed('historical_prologue', slice.params, seed, slice.tick),
    20,                                                  // the end of 1983: the visit comes with the next turn (chapters.md §2)
  );
  const end = rec.final;
  const sim = saveToJson(saveGame(end, rng, slice.content));
  const body = {
    format: UI_SAVE_FORMAT,
    version: UI_SAVE_VERSION,
    seed,
    sim,
    answers: {},
    queue: [],
    guidanceMode: 'low' as const,
  };
  return {
    json: JSON.stringify(body),
    date: formatYM(end.date),
    turn: end.turn,
    zones: end.zones.length,
    roads: end.roads.length,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = join(ROOT, CHECKPOINT_1984_REL);
  const built = build1984CheckpointSave(1);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, built.json + '\n', 'utf8');
  console.log(`wrote ${CHECKPOINT_1984_REL} (${built.date}, turn ${built.turn + 1}, ${built.zones} zones, ${built.roads} built road cells, ${(built.json.length / 1024).toFixed(1)} kB)`);
}
