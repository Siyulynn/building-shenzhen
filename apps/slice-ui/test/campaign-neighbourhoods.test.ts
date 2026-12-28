import { describe, expect, it } from 'vitest';
import type { Pair } from '@sz/spatial';
import { frontageLayout } from '../src/campaign-aprons.js';
import { laneEarth, paintFrontage } from '../src/campaign-ground.js';
import { courtLawns, MARGIN, paintNeighbourhoods, shedFront, treated, wornEdges } from '../src/campaign-neighbourhoods.js';
import { createSurfaceGrid, sampleSurface, surfaceWriter, SurfaceRole } from '../src/campaign-surfaces.js';
import { riverClearance } from '../src/campaign-river.js';
import { corners } from '../src/landmark-sites.js';
import { deriveLiveCity, type LiveCity } from '../src/live-city.js';
import { loadSlice, readLater } from '../src/load.js';
import { overlap, touched } from '../src/places.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { seamGroups, seamSamples, seamWater } from './neighbourhood-fixture.js';

const clear = () => true;
/** The two rectangles a lawn's L is made of. */
const arms = ([a, b, c, d, e, f]: readonly Pair[]): Pair[][] => {
  const q: Pair = [f![0], d![1]];
  return [[a!, b!, c!, q], [e!, f!, q, d!]];
};
const doors: Pair[] = [[100, 168], [132, 200], [100, 232], [68, 200]]; // north, east, south, west of (100, 200)

describe('the shapes of shared ground', () => {
  it('wears both long sides of a lane, turned or not, and drops only a side that is blocked', () => {
    const lane = corners([-2.5, 0, 2.5, 30], .3, [50, 60]), sides = wornEdges(lane, clear);
    expect(sides).toHaveLength(2);
    for (const s of sides) {
      expect(overlap(s, lane)).toBe(false);
      const [a, b, c] = s as [Pair, Pair, Pair];
      expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeCloseTo(MARGIN);
      expect(Math.hypot(c[0] - b[0], c[1] - b[1])).toBeCloseTo(30);
    }
    expect(wornEdges(lane, s => !overlap(s, sides[0]!))).toEqual([sides[1]]);
    expect(wornEdges(lane, () => false)).toEqual([]);
  });

  it('falls back to a narrower edge where the full one does not fit', () => {
    const lane = corners([0, 0, 5, 30], 0, [0, 0]), wall = corners([6.5, 0, 9, 30], 0, [0, 0]);
    const xs = wornEdges(lane, s => !overlap(s, wall)).map(s => Math.max(...s.map(p => p[0])));
    expect(xs).toEqual([0, 6]);
  });

  it('plants a corner only between two finished walks, clear of the paved square', () => {
    const centre: Pair = [100, 200], square = corners([-9, -9, 9, 9], 0, centre);
    const lawns = courtLawns(centre, doors, clear);
    expect(lawns).toHaveLength(4);
    for (const l of lawns) {
      const at = l.map(([x, z]): Pair => [Math.abs(x - 100), Math.abs(z - 200)]);
      expect(at.every(([x, z]) => x >= 2.75 && z >= 2.75 && Math.max(x, z) >= 9 + MARGIN)).toBe(true);
      for (const arm of arms(l)) expect(overlap(arm, square)).toBe(false);
    }
    expect(courtLawns(centre, doors.slice(0, 3), clear)).toEqual(lawns.filter(l => l[2]![0] > 100));
    expect(courtLawns(centre, [doors[0]!, doors[2]!], clear)).toEqual([]);
    expect(courtLawns(centre, doors, () => false)).toEqual([]);
  });

  it('keeps yard ground off the next row', () => {
    const next = corners([-40, 22, 40, 40], 0, [0, 0]);
    const [front] = shedFront(-28, 49, 9, s => !overlap(s, next));
    expect(front![0]).toEqual([-28, 9.5]);
    expect(front![2]).toEqual([49, 21]);
    expect(shedFront(-28, 49, 9, () => false)).toEqual([]);
  });
});

describe('roles handed to the weather work', () => {
  const paint = (left: number, width: number) => {
    const grid = createSurfaceGrid(left, -50, width, 800), writer = surfaceWriter(grid);
    paintNeighbourhoods(undefined, seamGroups, .8, writer);
    paintFrontage(undefined, seamGroups.flatMap(g => g.paving as Pair[][]), writer);
    writer.polygon(SurfaceRole.Water, seamWater);
    return grid;
  };
  it('gives the same roles on one sheet and on two tiles that meet in the lane', () => {
    const whole = paint(-50, 1600), west = paint(-50, 800), east = paint(750, 800);
    for (const [[x, z], role] of seamSamples) {
      expect([x, z, sampleSurface(whole, x, z)]).toEqual([x, z, role]);
      expect(sampleSurface(x < 750 ? west : east, x, z)).toBe(role);
    }
    for (let row = 0; row < 200; row++) {
      expect(whole.data.subarray(row * 400, row * 400 + 200)).toEqual(west.data.subarray(row * 200, row * 200 + 200));
      expect(whole.data.subarray(row * 400 + 200, row * 400 + 400)).toEqual(east.data.subarray(row * 200, row * 200 + 200));
    }
  });
  it('leaves a walk between 4 m samples unlabelled instead of widening it', () => {
    const grid = createSurfaceGrid(-50, -50, 200, 200), writer = surfaceWriter(grid);
    paintFrontage(undefined, [corners([4.2, 10, 7.7, 40], 0, [0, 0])], writer);
    expect(grid.data.some(Boolean)).toBe(false);
    paintFrontage(undefined, [corners([-1.75, 10, 1.75, 40], 0, [0, 0])], writer);
    expect(sampleSurface(grid, 0, 20)).toBe(SurfaceRole.Paving);
    expect(sampleSurface(grid, 4, 20)).toBe(SurfaceRole.Unknown);
  });
  it('follows a village lane from end to end and never into the river', () => {
    const lane: [Pair, Pair, Pair] = [[35000, 37000], [35050, 37010], [35100, 36990]];
    const pieces = laneEarth(lane);
    expect(pieces[0]![0]).toEqual(lane[0]);
    expect(pieces.at(-1)![1]).toEqual(lane[2]);
    pieces.slice(1).forEach((p, i) => expect(p[0]).toEqual(pieces[i]![1]));
    let wet: Pair | undefined;
    for (let x = 37000; x < 40000 && !wet; x += 20) for (let z = 37000; z < 41000 && !wet; z += 20)
      if (riverClearance(x, z) < 0) wet = [x, z];
    expect(wet).toBeDefined();
    const [x, z] = wet!;
    for (const ends of laneEarth([[x - 50, z], [x, z], [x + 50, z]])) for (const p of ends) expect(riverClearance(...p)).toBeGreaterThan(0);
  });
});

const slice = loadSlice();
const session = sessionFromSave(slice, await readLater('data/saves/shenzhen-1987-10-checkpoint.json')).session;
const scene = sceneOf(session, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
const { width, height } = scene.state.grid;
const board = deriveLiveCity(scene, slice, [355, 376]), layout = frontageLayout(scene, slice, board);
const plain = (l: ReturnType<typeof frontageLayout>) => new Map(l.groups.map(g => [g.id, {
  plots: g.plots.map(p => p.id).sort(), margins: g.margins, planted: g.planted }]));

describe('Shangbu in October 1987', () => {
  it('groups finished courts and yards only, by reference to the paving they already had', () => {
    const kinds = layout.groups.map(g => g.kind);
    expect(kinds).toContain('court');
    expect(kinds).toContain('yard');
    expect(new Set(layout.groups.map(g => g.id)).size).toBe(layout.groups.length);
    for (const g of layout.groups) {
      expect(g.plots.length).toBeGreaterThan(1);
      for (const p of g.plots) {
        expect(p.cell).toBe(g.cell);
        expect(['settled', 'extended']).toContain(p.stage);
        expect(layout.doors.has(p)).toBe(true);
      }
      for (const piece of g.paving) expect(layout.paving).toContain(piece);
      expect(g.kind === 'yard' ? g.planted : []).toEqual([]);
    }
    // Buildings outside a group keep their own traces.
    const own = treated(layout.groups);
    expect(board.plots.some(p => layout.doors.has(p) && !own.has(p))).toBe(true);
  });

  it('keeps every shape in its own square, off other buildings, with the grass off every walk', () => {
    for (const g of layout.groups) {
      for (const s of [...g.margins, ...g.planted]) expect(touched(s, width, height)).toEqual([g.cell]);
      const others = board.plots.filter(p => p.cell === g.cell && !g.plots.includes(p))
        .map(p => corners([-p.width / 2, -p.depth / 2, p.width / 2, p.depth / 2], -p.yaw, p.centre));
      if (g.kind === 'yard') for (const s of g.margins) expect(others.some(o => overlap(o, s))).toBe(false);
      for (const lawn of g.planted) for (const arm of arms(lawn)) for (const piece of g.paving)
        expect(overlap(arm, piece)).toBe(false);
    }
  });

  it('decides the same whatever the order of the buildings', () => {
    const shuffled: LiveCity = { ...board, plots: [...board.plots].reverse() };
    const again = plain(frontageLayout(scene, slice, shuffled));
    const key = (shapes: readonly Pair[][]) => shapes.map(s => JSON.stringify(s)).sort();
    for (const [id, g] of plain(layout)) {
      const other = again.get(id)!;
      expect(other.plots).toEqual(g.plots);
      expect(key(other.margins)).toEqual(key(g.margins));
      expect(key(other.planted)).toEqual(key(g.planted));
    }
    expect(again.size).toBe(layout.groups.length);
  });

  it('matches the board from every horizon tile, though a tile knows no neighbours', () => {
    const tiles = new Map<string, number[]>();
    for (const c of board.cells) {
      const k = `${Math.floor(c % width / 8)},${Math.floor(Math.floor(c / width) / 8)}`;
      if (!tiles.has(k)) tiles.set(k, []);
      tiles.get(k)!.push(c);
    }
    const expected = plain(layout), found = new Map<string, unknown>();
    for (const cells of [...tiles.values()].reverse()) {
      const city = deriveLiveCity(scene, slice, [0, 0], cells);
      for (const [id, g] of plain(frontageLayout(scene, slice, city))) found.set(id, g);
    }
    expect(found).toEqual(expected);
  });
});
