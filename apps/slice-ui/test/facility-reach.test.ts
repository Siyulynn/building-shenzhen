/** needs-and-mood.md §7: the map shows who would come to a school or clinic before it is placed. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hostCells } from '@sz/sim-core';
import { loadSlice } from '../src/load.js';
import { facilityReach, takenIn } from '../src/facility-reach.js';
import { sessionFromSave } from '../src/saves.js';

const slice = loadSlice();
const { session } = sessionFromSave(slice, readFileSync(new URL('../../../data/saves/shenzhen-1988-01-checkpoint.json', import.meta.url), 'utf8'));
const school = session!.state.structures.find((x) => x.facility === 'school')!.cell;

describe('the reach shown before placing', () => {
  it('is full beside the building and fades along the roads', () => {
    const near = [...facilityReach(session!, 'school', school)!.values()];
    expect(Math.max(...near)).toBe(1);
    expect(near.some((x) => x > 0 && x < 1)).toBe(true);
    expect(near.every((x) => x > 0 && x <= 1)).toBe(true);
  });
  it('is wider for a hospital than for a clinic, and absent for a library', () => {
    expect(facilityReach(session!, 'hospital', school)!.size).toBeGreaterThan(facilityReach(session!, 'clinic', school)!.size);
    expect(facilityReach(session!, 'library', school)).toBeUndefined();
  });
  it('is quick enough to follow the pointer', () => {
    facilityReach(session!, 'hospital', school);
    const from = performance.now();
    for (let i = 0; i < 5; i++) facilityReach(session!, 'hospital', school + i);
    expect((performance.now() - from) / 5).toBeLessThan(100);
  });
  it('says a block takes in a clinic, never a school', () => {
    const cell = [...hostCells(session!.state)][0]!;
    expect(takenIn(session!, 'clinic', cell)).toBe(true);
    expect(takenIn(session!, 'school', cell)).toBe(false);
  });
});
