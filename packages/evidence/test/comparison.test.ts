import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { COMPARISON_FILE, buildComparison, comparisonJson, loadStore } from '../src/index.js';

const ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const { claims } = loadStore(ROOT), rows = buildComparison(ROOT, claims);

describe('the player\'s comparison figures', () => {
  it('are up to date with the claims (npm run evidence:comparison)', () => {
    expect(readFileSync(join(ROOT, COMPARISON_FILE), 'utf8').replace(/\r\n/g, '\n')).toBe(comparisonJson(rows));
  });
  it('give the nation every year from 1979 to 1992, rising each year', () => {
    for (const r of rows.filter((x) => x.nation)) {
      const xs = Object.values(r.nation!).map((v) => v.value);
      expect(xs, r.id).toHaveLength(14);
      for (let i = 1; i < xs.length; i++) expect(xs[i], `${r.id} ${1979 + i}`).toBeGreaterThan(xs[i - 1]!);
    }
  });
});
