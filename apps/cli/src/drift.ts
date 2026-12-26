/**
 * npm run drift [-- --policy P --seed N --chapter chapter.second]: plays the scripted run and shows it beside the record. It is the last part
 * of `npm run check`, so every game change gets one. `--chapter` stops at the end of a chapter and compares its last year. It always exits 0, whatever it finds.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { throughChapter } from '@sz/sim-core';
import { compare, driftHtml, driftText } from './compare.js';
import { limits2025, limitsText } from './limits2025.js';
import { ROOT, loadSlice, play } from './slice.js';

const flag = (name: string, fallback: string) => {
  const k = process.argv.indexOf(`--${name}`);
  return k >= 0 ? process.argv[k + 1] ?? fallback : fallback;
};
try {
  const chapter = flag('chapter', ''), slice = chapter ? throughChapter(loadSlice(), chapter) : loadSlice(), policy = flag('policy', 'historical_prologue'), seed = Number(flag('seed', '1'));
  const run = play(slice, { policy, seed, quarters: slice.init.scenario.turns }), found = compare(run, slice);
  const about = `The scripted run "${policy}", seed ${seed}.`, dir = join(ROOT, 'build', 'drift');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'report.html'), driftHtml(found, about));
  console.log(`The game beside the record. ${about} It blocks nothing.\n\n${driftText(found)}\n\nwrote ${join(dir, 'report.html')}`);
  console.log(`\n${limitsText(limits2025(run.final, slice))}`);
} catch (e) {
  console.error(`drift: no report this time (nothing is blocked): ${(e as Error).stack}`);
}
