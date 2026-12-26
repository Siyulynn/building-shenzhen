/** Loads the slice's content and params from the repository for the tests (sim-core itself does no file IO). */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse } from 'yaml';
import { compileSlice, createInitialState, throughChapter, type GameState, type SliceParams } from '../src/index.js';

export const ROOT = resolve(__dirname, '../../..');
export const sha256 = (t: string) => createHash('sha256').update(t.replace(/\r\n/g, '\n'), 'utf8').digest('hex');
export const readRepo = (p: string) => readFileSync(join(ROOT, p), 'utf8');

/** The slice as the CLI and the UI load it (§5.9). */
export const fullSlice = compileSlice(readRepo, parse, sha256);
/** The first chapter alone (chapters.md §2): the systems' tests and history checks end with the January 1984 visit. */
export const slice = throughChapter(fullSlice, 'chapter.first');
export const areasJson = slice.init.areas;
export const scenario = slice.init.scenario;
export const start = slice.init.start;
/**
 * The shipped params without births, family moves, new public posts, city flats and growing schools (needs-and-mood §3, §4, §7), so the tests
 * of the other systems still start from a town at rest. Whole runs (m6a, the goldens) and families.test.ts use `slice.params`.
 */
const { families: _families, ...childShares } = slice.params.households!;
const { old_schools: _growing, ...needs } = slice.params.needs!;
export const params: SliceParams = { ...slice.params, households: childShares, needs };
export const precedents = slice.tick.precedents!;
export const investors = slice.tick.investors!;
export const buildable = slice.tick.buildable!;
export const fiscal = slice.tick.fiscal!;
export const events = slice.tick.events;
/** M5a's four events alone (§5.7): M5a's tests run on them, so M5b's beats leave their runs as they were. */
export const M5A_EVENTS = ['event.first_processing_contract', 'event.shekou_works', 'event.readiness_check', 'event.sez_established'];
export const eventsM5a = events.filter((d) => M5A_EVENTS.includes(d.id));
export const targets = slice.tick.targets!;
export const leaders = slice.init.leaders;
export const content = slice.content;
export const MONTHS = scenario.turns * scenario.months_per_turn;

/** R9 (§5.8): the slice's tick content without the tool gates, for tests that build before the prologue opens a tool. */
export const UNGATED = { ...slice.tick, gates: undefined };

export const initial = (): GameState => createInitialState({ scenario, areas: areasJson, start, params });
