import { describe, expect, it } from 'vitest';
import { lampMap, type Shade } from '../src/campaign-night.js';
import { lampWalls, landmarkClearance } from '../src/campaign-solids.js';
import { corners, type LandmarkSite } from '../src/landmark-sites.js';
import type { LiveCity, LivePlot } from '../src/live-city.js';
import { marketRows } from '../src/old-town.js';
import type { Place } from '../src/places.js';
import { fabricLayout } from '../src/pilot/fabric.js';

function light(walls: Shade[], x = 0, z = 0) {
  const { data, box } = lampMap([{ id: 'test', cell: 0, at: [x - 2.8, z], over: [1, 0] }], () => 0, () => 1, walls);
  return (u: number, v: number) => data[4 * (Math.floor((z + v - box[1]) * 512 / box[2]) * 512
    + Math.floor((x + u - box[0]) * 512 / box[2]))]!;
}

describe('Evening ground obstruction', () => {
  it('cuts off a ray through a narrow angled pier, leaving the front and the way beside it lit', () => {
    const at = light([{ centre: [2, 0], yaw: .42, width: .2, depth: 2 }]);
    expect(at(1, 0)).toBeGreaterThan(0);
    expect(at(12, 0)).toBe(0);
    expect(at(8, 10)).toBeGreaterThan(0);
    expect(at(-10, 0)).toBeGreaterThan(0);
  });

  it('finds the middle buckets of very long buildings, including across negative coordinates', () => {
    const at = light([{ centre: [-1, 5], yaw: 0, width: 610, depth: 2 }], -150, 0);
    expect(at(0, 10)).toBe(0);
    expect(at(0, -10)).toBeGreaterThan(0);
  });

  it('uses the actual shifted shell and annex, traced houses and halo, leaving open yards and frames clear', () => {
    const p: LivePlot = { cell: 0, centre: [0, 0], yaw: Math.PI / 2, width: 20, depth: 30, height: 7,
      id: 'shed', roof: 'gable', stage: 'extended', palette: 0 };
    const house = marketRows[0]!;
    const city: LiveCity = { cells: [], houses: [], plots: [], landmarks: [], entrances: [],
      halo: { cells: [0], houses: [house], plots: [p, { ...p, stage: 'yard' }, { ...p, stage: 'frame' }] } };
    const walls = lampWalls(city, []), shape = fabricLayout(p.id);
    expect(walls).toHaveLength(3);
    expect(walls[0]).toBe(house);
    expect(walls[1]!.centre[0]).toBeCloseTo(-30 * shape.z);
    expect(walls[1]!.centre[1]).toBeCloseTo(20 * shape.x);
    expect(walls[2]!.centre[1]).toBeCloseTo(20 * shape.court);
  });

  it('uses the station walls without closing its forecourt', () => {
    const id = 'station-1991';
    const site: LandmarkSite = { id, name: { zh: id, en: id }, kit: id, centre: [0, 0], yaw: 0,
      cell: 1, cells: [1], clearsSquares: false, stage: 'built' };
    const place: Place = { ...site, area: 0, kind: 'transport', placement: 'standalone',
      outline: corners([-100, -30, 100, 30], 0, site.centre), target: site.centre };
    const { walls } = landmarkClearance([site], { byId: new Map([[id, place]]) });
    expect(light(walls, 80, 0)(4, 0)).toBe(0);
    expect(light(walls, 80, 25)(4, 0)).toBeGreaterThan(0);
  });
});
