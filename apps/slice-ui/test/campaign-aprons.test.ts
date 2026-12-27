import { describe, expect, it } from 'vitest';
import type { Pair } from '@sz/spatial';
import { bicycleShelter, courtBenches, doorstep, forecourt, forecourtTrees, industrialDetails, schoolApproach, sharedPaving } from '../src/campaign-aprons.js';
import { corners } from '../src/landmark-sites.js';
import { Trees } from '../src/campaign-trees.js';
import type { LivePlot } from '../src/live-city.js';
import { fabricLayout } from '../src/pilot/fabric.js';
import { overlap } from '../src/places.js';

const shop: LivePlot = {
  id: 'shop', cell: 0, centre: [0, 0], width: 20, depth: 10, yaw: 0,
  stage: 'settled', form: 'block', builtUse: 'commercial', roof: 'terrace', palette: 0, height: 12,
};
const street = corners([-50, 30, 50, 52], 0, [0, 0]);
const clear = () => true;

describe('school approaches', () => {
  const road = corners([189, 50, 211, 150], 0, [0, 0]);
  const streets = new Map([[12, [road]]]);
  it('joins the east gate to its recorded shoulder and leaves the pavement clear', () => {
    const [path] = schoolApproach(11, 12, 10, streets, clear);
    expect(path![0]![0]).toBeCloseTo(137);
    expect(path![0]![1]).toBeCloseTo(104);
    expect(path![2]![0]).toBeCloseTo(189, 1);
    expect(overlap(path!, road)).toBe(false);
  });
  it('ignores unrelated roads and leaves no stub when obstructed or the attached road misses the gate', () => {
    expect(schoolApproach(11, 21, 10, streets, clear)).toEqual([]);
    expect(schoolApproach(11, 12, 10, streets, () => false)).toEqual([]);
    const miss = corners([189, 120, 211, 150], 0, [0, 0]);
    expect(schoolApproach(11, 12, 10, new Map([[12, [miss]]]), clear)).toEqual([]);
  });
});

describe('commercial landmark forecourts', () => {
  const tower = {
    kind: 'commerce', placement: 'standalone', stage: 'built', yaw: Math.PI / 2, target: [20, 40],
    outline: corners([-25, -10, 25, 10], Math.PI / 2, [10, 40]),
  } as const;
  const road = corners([100, 0, 118, 80], 0, [0, 0]);
  it('starts at the rotated front, stops at the shoulder and keeps only the pad when blocked', () => {
    const [pad, approach] = forecourt(tower, [road], clear);
    expect(pad![0]![0]).toBeCloseTo(20);
    expect(overlap(tower.outline, pad!)).toBe(false);
    expect(approach![2]![0]).toBeCloseTo(100, 1);
    expect(overlap(road, approach!)).toBe(false);
    const obstacle = corners([65, 30, 68, 50], 0, [0, 0]);
    expect(forecourt(tower, [road], path => !overlap(path, obstacle))).toEqual([pad]);
    expect(forecourt(tower, [], clear)).toEqual([pad]);
    expect(forecourt(tower, [road], () => false)).toEqual([]);
  });
  it('skips works, bridge features, embedded hosts and their tenants', () => {
    expect(forecourt({ ...tower, stage: 'works' }, [road], clear)).toEqual([]);
    for (const placement of ['feature', 'embedded', 'hosted'] as const)
      expect(forecourt({ ...tower, placement }, [road], clear)).toEqual([]);
  });
});

describe('compound paving', () => {
  it('keeps paired loads off the lane and wall segments off gates, rejecting steep or occupied ground', () => {
    const centre: Pair = [100, 200], flat = () => 0;
    const details = industrialDetails(centre, [], clear, flat);
    expect(details.map(d => d.kind)).toEqual(['wall', 'wall', 'stack', 'stack']);
    expect(industrialDetails(centre, [], clear, flat)).toEqual(details);
    const gate = corners([-4, -1, 4, 1], 0, details[0]!.centre);
    const lane = corners([-45, -2.5, 45, 2.5], 0, [100, details[2]!.centre[1]]);
    const shifted = industrialDetails(centre, [gate, lane], clear, flat);
    expect(shifted.map(d => d.kind)).toEqual(['wall', 'stack', 'stack']);
    for (const { centre: point, kind } of shifted) {
      const base = corners(kind === 'wall' ? [-6, -.25, 6, .25] : [-2, -1.2, 2, 1.2], 0, point);
      expect(base.every(([x, z]) => Math.abs(x - 100) < 50 && Math.abs(z - 200) < 50)).toBe(true);
      expect(overlap(base, gate) || overlap(base, lane)).toBe(false);
    }
    expect(industrialDetails(centre, [], () => false, flat)).toEqual([]);
    expect(industrialDetails(centre, [], clear, x => .1 * x)).toEqual([]);
  });

  it('tries the other corners after a late walk or obstruction and skips steep courts', () => {
    const centre: Pair = [100, 200], flat = () => 0;
    const square = corners([-9, -9, 9, 9], 0, centre);
    const first = bicycleShelter(centre, [square], clear, flat)!;
    expect(bicycleShelter(centre, [square], clear, flat)).toEqual(first);
    const walk = corners([-2, -5, 2, 5], 0, first);
    const fallback = bicycleShelter(centre, [square, walk], clear, flat);
    expect(fallback).toBeDefined();
    expect(fallback).not.toEqual(first);
    expect(bicycleShelter(centre, [square, walk], clear, flat)).toEqual(fallback);
    const offsets = [0, 100, 200, 300, 400, 500].map(x => {
      const [u, v] = bicycleShelter([x, 0], [], clear, flat)!;
      return [u - x, v].join(',');
    });
    expect(new Set(offsets).size).toBeGreaterThan(1);
    expect(bicycleShelter(centre, [], () => false, flat)).toBeUndefined();
    expect(bicycleShelter(centre, [], clear, x => .1 * x)).toBeUndefined();
  });

  it('keeps the seats on opposite edges clear of paths, shelter, buildings and slopes', () => {
    const centre: Pair = [100, 200], flat = () => 0;
    const walk = corners([-7, -16, -3, -8], 0, centre);
    const shelter = corners([2, 9, 11, 12.5], 0, centre);
    const seats = courtBenches(centre, [walk, shelter], clear, flat);
    expect(seats).toEqual([[105, 189.5], [95, 210.5]]);
    expect(courtBenches(centre, [walk, shelter], base => base[0]![0] < 100, flat)).toEqual([seats[1]]);
    expect(courtBenches(centre, [], clear, x => .1 * x)).toEqual([]);
  });

  it('joins inward doors to the same central court and suppresses a blocked court', () => {
    const rows: LivePlot[] = [
      { ...shop, builtUse: 'residential', court: true, centre: [0, -39], width: 62, depth: 14 },
      { ...shop, builtUse: 'residential', court: true, centre: [-39, 0], width: 46, depth: 14, yaw: -Math.PI / 2 },
    ];
    const { paving, doors } = sharedPaving(rows, [0, 0], clear);
    expect(doors.size).toBe(2);
    expect(paving[0]![0]![1]).toBe(-32);
    expect(paving[0]![2]![1]).toBe(-9);
    expect(paving[1]![2]![0]).toBeCloseTo(-9);
    expect(paving[2]).toEqual(corners([-9, -9, 9, 9], 0, [0, 0]));
    expect(sharedPaving(rows, [0, 0], s => !overlap(s, corners([-2, -2, 2, 2], 0, [0, 0]))).doors.size).toBe(0);
  });

  it.each([-2, 2])('fits three dense loading bays and a side lane with shift %i', shift => {
    const rows: LivePlot[] = [-32, 0, 32].map(z => ({
      ...shop, centre: [shift, z], width: 88, depth: 20, builtUse: 'industrial', sheds: true,
    }));
    const walls = rows.map(p => corners([-44, -10, 44, 10], 0, p.centre));
    const { paving, doors } = sharedPaving(rows, [0, 0], shape => !walls.some(w => overlap(shape, w)));
    expect(doors.size).toBe(3);
    expect(paving).toHaveLength(7);
    expect(paving.flat().every(([x, z]) => Math.abs(x) <= 50 && Math.abs(z) <= 50)).toBe(true);
    for (const i of [1, 3, 5]) expect(overlap(paving[i]!, paving[6]!)).toBe(true);
  });

  it('clips the loading lane to the nearer shoulder, tries the opposite end if blocked and never paints a stub', () => {
    const rows: LivePlot[] = [-32, 0, 32].map(z => ({
      ...shop, centre: [2, z], width: 88, depth: 20, builtUse: 'industrial', sheds: true,
    }));
    const roads = [corners([-60, 90, 0, 110], 0, [0, 0]), corners([-60, -110, 0, -82], 0, [0, 0])];
    const inside = (shape: Pair[]) => shape.every(([, z]) => Math.abs(z) <= 50);
    const { paving, gates } = sharedPaving(rows, [0, 0], inside, roads, clear);
    expect(gates).toHaveLength(1);
    expect(gates[0]![1]).toBeCloseTo(85, 1);
    // A narrow opening can admit a drive without enough room to build piers.
    const narrow = sharedPaving(rows, [0, 0], inside, roads, path => path[1]![0] - path[0]![0] <= 5);
    expect(narrow.gates).toEqual([]);
    expect(narrow.paving).toEqual(paving);
    expect(paving).toHaveLength(8);
    expect(paving[7]![0]![1]).toBe(49.5);
    expect(paving[7]![2]![1]).toBeCloseTo(90, 1);
    expect(overlap(paving[7]!, roads[0]!)).toBe(false);
    const north = sharedPaving(rows, [0, 0], inside, roads, path => path[0]![1] < 0);
    expect(north.gates[0]![1]).toBeCloseTo(-77, 1);
    expect(north.paving[7]![0]![1]).toBeCloseTo(-82, 1);
    expect(north.paving[7]![2]![1]).toBe(-19.5);
    const yard = sharedPaving(rows, [0, 0], inside).paving;
    expect(sharedPaving(rows, [0, 0], inside, roads, () => false).paving).toEqual(yard);
    expect(sharedPaving(rows, [0, 0], inside, [corners([-60, 120, 0, 140], 0, [0, 0])], clear).paving).toEqual(yard);
  });
});

describe('commercial aprons and industrial yards', () => {
  it('starts on the offset façade of an ordinary shed and leaves the annex clear', () => {
    const { form, ...ordinary } = shop;
    const l = fabricLayout(ordinary.id);
    const [pad] = doorstep({ ...ordinary, stage: 'extended', builtUse: 'industrial' }, [], clear);
    expect(pad![0]![1]).toBeCloseTo(ordinary.depth * (l.z + l.d / 2));
    expect((pad![0]![0] + pad![1]![0]) / 2).toBeCloseTo(ordinary.width * l.x);
    const court = ordinary.width * l.court;
    const annex = corners([court - ordinary.width * .1025, -3, court + ordinary.width * .1025, 2.46], 0, [0, 0]);
    expect(overlap(pad!, annex)).toBe(false);
  });

  it('connects the middle of the wall to the verge without paving the street', () => {
    const [pad, drive] = doorstep(shop, [street], clear);
    expect(pad).toEqual([[-8, 5], [8, 5], [8, 10], [-8, 10]]);
    expect(drive![0]).toEqual([-2, 10]);
    expect(drive![2]![1]).toBeCloseTo(30, 1);
    expect(overlap(drive!, street)).toBe(false);
  });

  it('turns with the building and clips the yard against a close street', () => {
    const road = corners([-15, -30, -8, 30], 0, [0, 0]);
    const shapes = doorstep({ ...shop, yaw: Math.PI / 2 }, [road], clear);
    expect(shapes).toHaveLength(1);
    expect(shapes[0]![2]![0]).toBeCloseTo(-8, 1);
    expect(overlap(road, shapes[0]!)).toBe(false);
  });

  it('leaves only a yard at an isolated factory or where a neighbour blocks the drive', () => {
    const factory: LivePlot = { ...shop, builtUse: 'industrial', stage: 'extended' };
    const neighbour = corners([-1, 18, 1, 23], 0, [0, 0]);
    const isolated = doorstep(factory, [], clear);
    expect(isolated).toEqual([[[-9, 5], [9, 5], [9, 15], [-9, 15]]]);
    expect(doorstep(factory, [street], shape => !overlap(shape, neighbour))).toEqual(isolated);
    expect(doorstep(factory, [street], () => false)).toEqual([]);
  });

  it('skips incomplete shells and other uses', () => {
    expect(doorstep({ ...shop, stage: 'frame' }, [street], clear)).toEqual([]);
    expect(doorstep({ ...shop, builtUse: 'residential' }, [street], clear)).toEqual([]);
  });

  it('batches forecourt trees before reserving their locations for other trees and poles', () => {
    const pad = corners([-8, 0, 8, 5], 0, [0, 0]);
    const shade = forecourtTrees([0, 0], 0, 8, 5, [pad], clear, () => 0);
    const lod = { band: 'near', includes: () => true } as const;
    const trees = new Trees(lod, [], [], [pad], shade);
    expect(trees.standing).toHaveLength(2);
    for (const { centre, radius } of shade) {
      expect(trees.open(0, ...centre, 1)).toBe(false);
      trees.add(...centre, radius);
    }
    expect(trees.standing).toHaveLength(2);
    const blocked = corners([-12, 0, -8, 6], 0, [0, 0]);
    const middle = new Trees({ ...lod, band: 'middle' }, [], [], [pad, blocked], shade);
    expect(middle.standing.map(t => t.x)).toEqual([shade[1]!.centre[0]]);
    const far = new Trees({ ...lod, band: 'far' }, [], [], [pad], shade);
    expect(far.standing).toHaveLength(0);
    expect(far.open(0, ...shade[0]!.centre, 1)).toBe(false);
  });

  it('places flanking shade trees beside commercial forecourts while respecting clearance and slope', () => {
    const flat = () => 0;
    const pad = corners([-8, 0, 8, 5], 0, [0, 0]);
    const trees = forecourtTrees([0, 0], 0, 8, 5, [pad], clear, flat);
    expect(trees).toHaveLength(2);
    expect(trees[0]!.centre[0]).toBeCloseTo(-10.4);
    expect(trees[1]!.centre[0]).toBeCloseTo(10.4);
    for (const t of trees) {
      expect(overlap(corners([-2.1, -2.1, 2.1, 2.1], 0, t.centre), pad)).toBe(false);
    }
    const blockedLeft = corners([-12, 0, -8, 6], 0, [0, 0]);
    const oneSide = forecourtTrees([0, 0], 0, 8, 5, [pad, blockedLeft], clear, flat);
    expect(oneSide).toHaveLength(1);
    expect(oneSide[0]!.centre[0]).toBeCloseTo(10.4);
    expect(forecourtTrees([0, 0], 0, 8, 2, [pad], clear, flat)).toEqual([]);
    expect(forecourtTrees([0, 0], 0, 8, 5, [pad], clear, x => .2 * x)).toEqual([]);
  });
});
