import { describe, expect, it } from 'vitest';
import { doorstep } from '../src/campaign-aprons.js';
import { corners } from '../src/landmark-sites.js';
import type { LivePlot } from '../src/live-city.js';
import { fabricLayout } from '../src/pilot/fabric.js';
import { overlap } from '../src/places.js';

const shop: LivePlot = {
  id: 'shop', cell: 0, centre: [0, 0], width: 20, depth: 10, yaw: 0,
  stage: 'settled', form: 'block', builtUse: 'commercial', roof: 'terrace', palette: 0, height: 12,
};
const street = corners([-50, 30, 50, 52], 0, [0, 0]);
const clear = () => true;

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
});
