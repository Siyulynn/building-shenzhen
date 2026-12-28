import { describe, expect, it } from 'vitest';
import { frontageLayout, prepareLoadingTiles } from '../src/campaign-aprons.js';
import { corners } from '../src/landmark-sites.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice, readLater } from '../src/load.js';
import { overlap, touched } from '../src/places.js';
import { sessionFromSave, sessionToSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const slice = loadSlice();
const session = sessionFromSave(slice, await readLater('data/saves/shenzhen-1987-10-checkpoint.json')).session;
const view = { layer: 'land_use', guide: false, selected: null, plan: null } as const;
const scene = sceneOf(session, slice, view);
const { width, height } = scene.state.grid;
const north = 378 * width + 351, south = north + width;
function layout(cells?: number[], sc = scene) {
  return frontageLayout(sc, slice, deriveLiveCity(sc, slice, [351, 379], cells));
}

describe('Shangbu loading lanes in October 1987', () => {
  it('paints the same complete strip once from either side of a tile cut and after a save round trip', () => {
    // Ask for the southern side first, without the owner or any neighbouring cells.
    const tile = layout([south]);
    expect(tile.links).toHaveLength(1);
    const link = tile.links[0]!;
    expect(link.cells).toEqual([north, south]);
    expect(link.paving).toHaveLength(1);
    const strip = link.paving[0]!;
    expect(touched(strip, width, height)).toEqual([north, south]);
    expect(strip).toEqual(corners([35051, 37845.1, 35056, 37876.1], 0, [0, 0]));

    const reloaded = sceneOf(sessionFromSave(slice, sessionToSave(session)).session, slice, view);
    for (const result of [tile, layout([north]), layout([south, north]), layout(), layout([north], reloaded)]) {
      expect(result.links.filter(l => l.id === link.id)).toEqual([link]);
      expect(result.paving.filter(p => overlap(p, strip))).toEqual([strip]);
    }
  });

  it('agrees across a real 8 by 8 horizon boundary, with either tile loaded first', () => {
    const a = 375 * width + 350;
    const tile = (row: number) => Array.from({ length: 64 }, (_, i) =>
      (row + Math.floor(i / 8)) * width + 344 + i % 8);
    const fresh = () => ({ ...scene, state: { ...scene.state } });
    const expected = layout(undefined, fresh()).links.filter(l => l.cells[0] === a);
    expect(expected).toHaveLength(1);
    const batch = fresh();
    prepareLoadingTiles(batch, slice, deriveLiveCity(batch, slice, [0, 0], [...tile(368), ...tile(376)]));
    expect(layout(tile(376), batch).links.filter(l => l.cells[0] === a)).toEqual(expected);
    for (const rows of [[368, 376], [376, 368]]) {
      const sc = fresh();
      for (const row of rows) {
        const result = layout(tile(row), sc);
        expect(result.links.filter(l => l.cells[0] === a)).toEqual(expected);
      }
    }
  });

  it('keeps optional walls and stacks clear of all painted links', () => {
    const board = layout();
    expect(board.links.length).toBeGreaterThan(0);
    expect(board.yardDetails.length).toBeGreaterThan(0);
    for (const detail of board.yardDetails) {
      const [w, d] = detail.kind === 'wall' ? [6.5, .75] as const : [2.5, 1.7] as const;
      const footprint = corners([-w, -d, w, d], 0, detail.centre);
      expect(board.links.some(l => l.paving.some(p => overlap(footprint, p)))).toBe(false);
    }
  });

  it('keeps an isolated shared lane without drawing a stub or importing distant links', () => {
    const alone = layout([374 * width + 253]);
    expect(alone.doors.size).toBeGreaterThanOrEqual(2);
    expect(alone.paving.length).toBeGreaterThan(0);
    expect(alone.links).toEqual([]);
  });
});
