import { describe, expect, it } from 'vitest';
import { AmbientBounds, collectOccluders, bakeAmbientPatch, bakeSelectiveGround, PATCH_SIZE, PATCH_SPAN_M, VectorAmbientIndex, type Occluder } from '../src/campaign-ambient.js';
import type { LiveCity } from '../src/live-city.js';

describe('campaign-ambient', () => {
  it('filters distant shells without losing a halo blocker or the snapped ground field', () => {
    const house = (id: string, x: number, z: number) => ({
      id, cell: 0, plan: [0, 0] as const, centre: [x, z] as const, yaw: 0, width: 10, depth: 10,
      floors: 4, palette: 0, market: false, arcade: false,
    });
    const city: LiveCity = {
      cells: [], plots: [], houses: [], entrances: [], landmarks: [],
      halo: { cells: [], plots: [], houses: [
        house('blocker', 100, 132), house('lane-a', 295, 100), house('lane-b', 295, 114),
        house('distant', 600, 600),
      ] },
    };
    const all = collectOccluders(city);
    const bounds = new AmbientBounds();
    bounds.include(100, 100, 0);
    const local = collectOccluders(city, [], bounds);
    expect(local.map(o => o.id)).toEqual(['h:blocker']);
    const query = (list: Occluder[]) => new VectorAmbientIndex(list).wallOpenness(100, all[0]!.ground, 100, 0, 1, 'self');
    expect(query(local)).toBeLessThan(1);
    expect(query(local)).toBe(query(all));

    const focus = [103.2, 100] as const;
    bounds.includePatch(focus);
    const expanded = collectOccluders(city, [], bounds);
    expect(expanded).toHaveLength(3);
    const field = bakeSelectiveGround(expanded, focus);
    expect(field).not.toBeNull();
    const reference = bakeSelectiveGround(all, focus)!.data;
    expect(field!.data.every((v, i) => v === reference[i])).toBe(true);
  });

  it('vector OBB query ignores the source shell (zero self-shading) and darkens narrow alleys vs open sky', () => {
    const occ: Occluder[] = [
      { id: 'h:self', centre: [0, 0], yaw: 0, width: 10, depth: 8, top: 10, ground: 0, height: 10 },
      // Facing neighbour 4 m across a narrow lane on +Z (self front is z = +4, neighbour back is z = +8).
      { id: 'h:across', centre: [0, 12], yaw: 0, width: 16, depth: 8, top: 10, ground: 0, height: 10 },
    ];
    const index = new VectorAmbientIndex(occ);
    // Open side (-Z) faces nothing: must stay near 1.0 even with self right behind it.
    const openSide = index.wallOpenness(0, 0, -4, 0, -1, 'h:self');
    // Facing neighbour 4 m across a narrow lane on +Z (self front is z = +4, neighbour back is z = +8).
    const alleySide = index.wallOpenness(0, 0, 4, 0, 1, 'h:self');
    expect(openSide).toBe(1);
    expect(alleySide).toBeLessThan(0.75);
    expect(alleySide).toBeGreaterThanOrEqual(0.34);

    // Continuous street wall (40 m wide) blocks all five hemisphere rays cleanly.
    const rowIndex = new VectorAmbientIndex([
      occ[0]!,
      { id: 'h:row', centre: [0, 12], yaw: 0, width: 40, depth: 8, top: 10, ground: 0, height: 10 },
    ]);
    const rowOpen = rowIndex.wallOpenness(0, 0, 4, 0, 1, 'h:self');
    expect(rowOpen).toBeLessThan(alleySide);
    expect(rowOpen).toBeLessThan(0.62);
  });

  it('bounded 256x256 local patch anchors to world metres and shades alleys while keeping open ground bright', () => {
    const city: LiveCity = {
      cells: [],
      entrances: [],
      landmarks: [],
      plots: [],
      houses: [
        { id: 'a', cell: 0, centre: [100, 100], yaw: 0, width: 20, depth: 8, floors: 3, palette: 0, flat: false, market: true, arcade: true, streetShop: true },
        { id: 'b', cell: 0, centre: [100, 112], yaw: 0, width: 20, depth: 8, floors: 3, palette: 0, flat: false, market: true, arcade: true, streetShop: true },
      ],
    };
    const p1 = bakeAmbientPatch(city, [100, 106]);
    const p2 = bakeAmbientPatch(city, [101, 106]);
    expect(p1.size).toBe(PATCH_SIZE);
    expect(p1.box[2]).toBe(PATCH_SPAN_M);
    // Small pan within the 6.25 m snap keeps the exact same world-metre origin.
    expect(p1.box).toEqual(p2.box);

    const sampleAt = (wx: number, wz: number) => {
      const i = Math.floor((wx - p1.box[0]) / (PATCH_SPAN_M / PATCH_SIZE));
      const j = Math.floor((wz - p1.box[1]) / (PATCH_SPAN_M / PATCH_SIZE));
      return p1.data[4 * (j * PATCH_SIZE + i)]! / 255;
    };
    const alley = sampleAt(100, 106); // right in the 4 m lane between houses a and b
    const open = sampleAt(180, 180);  // open ground 80 m away
    expect(open).toBeGreaterThan(0.95);
    expect(alley).toBeLessThan(open - 0.25);
  });

  it('selects opposing shells only, including rotated alleys, and excludes open edges', () => {
    const house: Occluder = { id: 'a', centre: [0, -6], yaw: 0, width: 20, depth: 8, top: 10, ground: 0, height: 10 };
    const other: Occluder = { ...house, id: 'b', centre: [0, 6] };
    expect(bakeSelectiveGround([], [0, 0])).toBeNull();
    expect(bakeSelectiveGround([house], [0, 0])).toBeNull();
    expect(bakeSelectiveGround([house, { ...other, id: 'a' }], [0, 0])).toBeNull();
    expect(bakeSelectiveGround([house, { ...other, centre: [0, 25] }], [0, 0])).toBeNull();
    for (const yaw of [0, Math.PI / 4, Math.PI / 2]) {
      const pair = [house, other].map((o): Occluder => ({
        ...o, yaw, centre: [-Math.sin(yaw) * o.centre[1], Math.cos(yaw) * o.centre[1]],
      }));
      const lane = bakeSelectiveGround(pair, [0, 0])!;
      const middle = 4 * (PATCH_SIZE / 2 * (PATCH_SIZE + 1));
      expect(lane.data[middle]).toBeLessThan(190);
      expect(lane.data[middle + 4 * 12]).toBe(255);
      expect(bakeSelectiveGround(pair, [500, 0])).toBeNull();
    }
  });
});
