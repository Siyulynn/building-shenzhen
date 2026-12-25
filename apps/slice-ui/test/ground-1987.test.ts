/** The December 1987 satellite reading (docs/research/ground-1987.md): the file holds together and its layer draws. */
import { describe, expect, it } from 'vitest';
import { cellsOfRuns } from '@sz/sim-core';
import { newSession } from '../src/controller.js';
import { loadSlice, readBundled } from '../src/load.js';
import { sceneOf } from '../src/scene.js';
import { GROUND_COLOR, type GroundPhoto } from '../src/views.js';

const slice = loadSlice(), x = newSession(slice, 1);
const ground = JSON.parse(readBundled('data/reference/ground_1987.json')) as GroundPhoto & { areas: { id: number; built: number; cleared: number }[] };
const built = new Set(cellsOfRuns(ground.built, x.state.grid)), cleared = new Set(cellsOfRuns(ground.cleared, x.state.grid));

describe('the December 1987 photo', () => {
  it('counts each cell once, inside the areas the counts name', () => {
    expect([...built].filter((c) => cleared.has(c))).toEqual([]);
    for (const g of ground.areas) {
      const cells = [...x.state.areas.find((a) => a.id === g.id)!.cells];
      expect(cells.filter((c) => built.has(c)).length, `area ${g.id}`).toBe(g.built);
      expect(cells.filter((c) => cleared.has(c)).length, `area ${g.id}`).toBe(g.cleared);
    }
    expect(ground.areas.reduce((n, g) => n + g.built + g.cleared, 0)).toBe(built.size + cleared.size);
  });

  it('draws both readings on its own layer and nothing on the plan layer', () => {
    const at = (layer: 'ground_1987' | 'plan_1984', c: number) =>
      [...sceneOf(x, slice, { layer, guide: false, selected: null, plan: null, ground }).overlay.slice(c * 4, c * 4 + 4)];
    const b = [...built][0]!, c = [...cleared][0]!;
    expect(at('ground_1987', b)).toEqual(GROUND_COLOR.built);
    expect(at('ground_1987', c)).toEqual(GROUND_COLOR.cleared);
    expect(at('plan_1984', b)).toEqual([0, 0, 0, 0]);
  });
});
