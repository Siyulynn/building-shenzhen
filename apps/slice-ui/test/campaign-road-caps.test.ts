import { describe, expect, it } from 'vitest';
import { Raycaster, Vector3 } from 'three';
import { newSession } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { sceneOf } from '../src/scene.js';
import { PAVEMENT, transport } from '../src/campaign-streets.js';
import { Trees } from '../src/campaign-trees.js';
import { Kit } from '../src/pilot/station-kit.js';

// A flat, clear hectare. Probe the actual instanced surfaces at the seam.
const slice = loadSlice();
const scene = sceneOf(newSession(slice, 1), slice, { layer: 'land_use', guide: false, selected: null, plan: null });
function cap(kind: 'track' | 'street' | 'avenue', direction: 'east' | 'north' | 'isolated', extend = false) {
  const width = scene.state.grid.width, cell = 50 * width + 50;
  const roads = direction === 'isolated' ? [cell] : [cell, cell + (direction === 'east' ? 1 : -width)];
  const state = { ...scene.state, roads, roadClass: { track: [], street: [], avenue: [], [kind]: roads } };
  const kit = new Kit(), trees = new Trees({ band: 'near', includes: () => true });
  const building = extend ? [{ cell: cell - 1, bridge: false }] : [];
  transport({ ...scene, state, roads, building }, slice, new Set([cell]), kit, trees, () => .8);
  const group = kit.finish();
  group.updateMatrixWorld();
  return (along: number, across: number) => {
    const [x, z] = direction === 'north' ? [across, -along] : [along, across];
    const ray = new Raycaster(new Vector3(5000 + x, 10, 5000 + z), new Vector3(0, -1, 0));
    return ray.intersectObject(group).map(hit => hit.point.y);
  };
}

describe('round road ends', () => {
  it.each(['track', 'street', 'avenue'] as const)('fills the corners of the %s approach without coincident faces', kind => {
    const hits = cap(kind, kind === 'street' ? 'north' : 'east'), r = PAVEMENT[kind]! / 2;
    // These are outside the drum but inside the approaching carriageway and shoulder.
    expect(hits(.85 * r, .9 * r)[0]).toBeGreaterThan(.5);
    expect(hits(.95 * r, r + 2.95)[0]).toBeGreaterThan(.3);
    // The overlapped half of the cap sits below the pavement. The free half stays round.
    const seam = hits(.4 * r, .25 * r).filter(h => h > .5);
    expect(seam).toHaveLength(2);
    expect(seam[0]! - seam[1]!).toBeGreaterThan(.02);
    expect(hits(-.85 * r, .9 * r).some(h => h > .5)).toBe(false);
  });

  it('fills the approach to a live road order across the round end', () => {
    const hits = cap('street', 'east', true);
    expect(hits(-7, 7)[0]).toBeGreaterThan(.5);
    expect(hits(-9, 10)[0]).toBeGreaterThan(.3);
    expect(hits(-4, 2).filter(h => h > .5)).toHaveLength(2);
  });

  it('draws an isolated round pad without a stray placeholder strip', () => {
    const hits = cap('street', 'isolated');
    expect(hits(3, 1)[0]).toBeGreaterThan(.5);
    expect(hits(7.5, 7.5).some(h => h > .5)).toBe(false);
  });
});
