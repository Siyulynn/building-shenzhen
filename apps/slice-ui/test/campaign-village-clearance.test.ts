import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { runsOfCells, type CellWork, type GameState } from '@sz/sim-core';
import { ground, noise } from '../src/campaign-ground.js';
import { createSurfaceGrid, surfaceWriter, SurfaceRole } from '../src/campaign-surfaces.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import type { Scene } from '../src/map.js';
import { neighborhoodLife } from '../src/neighborhood-life.js';
import { oldHouses, villageClearance } from '../src/old-town.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { poseOf } from '../src/street-life.js';

const slice = loadSlice();
const session = sessionFromSave(slice, readFileSync(
  new URL('../../../data/saves/shenzhen-1987-10-checkpoint.json', import.meta.url), 'utf8')).session;
const { state } = session, width = state.grid.width;
const north = 372 * width + 394, south = north + width;
const cells = [north, south];
const scene = (change: Partial<GameState> = {}) => sceneOf({ ...session, state: { ...state, ...change } },
  slice, { layer: 'land_use', guide: false, selected: null, plan: null });
const work = (cell: number, workDone: number): CellWork => ({
  cell, zone: 14, workTotal: 10, workDone, stage: workDone ? 'servicing' : 'planned', order: state.nextOrderId,
});
const works = (...records: CellWork[]) => scene({ cellWorks: [...state.cellWorks, ...records] });

function village(sc: Scene) {
  const city = deriveLiveCity(sc, slice, [394, 372], cells);
  const ids = (cell: number) => ({
    trace: city.houses.filter(h => h.cell === cell && h.id.startsWith('hubei-candidate-fabric:')).map(h => h.id),
    site: city.plots.filter(p => p.cell === cell && p.id.startsWith('site:')).map(p => p.id),
  });
  // Isolate clipped lane strokes because the underlying town ground is itself Earth.
  const lanes = createSurfaceGrid(39350, 37150, 100, 200);
  ground(undefined, sc, slice, city, lanes.left, lanes.top, 100, 200, .8, {
    run() {}, polygon() {}, stroke() {},
    clip: allows => ({ ...surfaceWriter(lanes, allows), polygon() {} }),
  });
  const cut = lanes.data.length / 2;
  return {
    north: { ...ids(north), lanes: lanes.data.slice(0, cut) },
    south: { ...ids(south), lanes: lanes.data.slice(cut) },
  };
}

it('keeps Hubei traces, generic and named homes and lanes until each cell starts servicing', () => {
  const idle = village(scene());
  expect(idle.north.trace).toHaveLength(5);
  expect(idle.south.trace).toHaveLength(22);
  expect(idle.north.site.filter(id => id.startsWith('site:cover-1:'))).toHaveLength(13);
  expect(idle.south.site.filter(id => id.startsWith('site:site.hubei:'))).toHaveLength(4);
  for (const half of [idle.north, idle.south]) expect(half.lanes).toContain(SurfaceRole.Earth);

  const rezoned = scene({ zones: state.zones.map(z => z.id === 14 ? { ...z, use: 'residential' } : z) });
  expect(village(rezoned)).toEqual(idle);
  const planned = works(work(north, 0), work(south, 0));
  expect(planned.planned).toEqual(expect.arrayContaining(cells));
  expect(village(planned)).toEqual(idle);
  for (const [first, other] of [[north, south], [south, north]] as const) {
    const active = work(first, 1);
    const mixed = village(works(active, work(other, 0)));
    const cleared = first === north ? mixed.north : mixed.south;
    expect(cleared.site).toHaveLength(0);
    expect(cleared.trace).toHaveLength(0);
    expect(cleared.lanes).not.toContain(SurfaceRole.Earth);
    if (first === north) expect(mixed.south).toEqual(idle.south);
    else expect(mixed.north).toEqual(idle.north);
    // Cancelling detaches a partly worked cell and drops the untouched record.
    delete active.order;
    expect(village(works(active))).toEqual(mixed);
  }
});

it('keeps formed, occupied and protected land clear, while a hosted sign alone takes no village land', () => {
  const runs = runsOfCells([north], width);
  const base = scene();
  const zone = state.zones.find(z => z.id === 14)!;
  const cleared: Scene[] = [
    scene({ servicedLand: runs, zones: [] }),
    scene({ parkLand: runs }),
    scene({ roads: [...state.roads, north] }),
    scene({ floor: [{ cell: north, zone: zone.id, use: 'shop', m2: 10, building: true }] }),
    scene({ zones: [{ ...zone, runs, cellCount: 1, use: 'park', protected: true }] }),
    { ...base, building: [{ cell: north, bridge: false }] },
    { ...base, structures: [{ cell: north, kind: 'facility', built: true }] },
  ];
  for (const sc of cleared) expect(villageClearance(sc).has(north)).toBe(true);
  expect(villageClearance({ ...base, structures: [{ cell: north, kind: 'shop', built: true, hosted: true }] }).has(north)).toBe(false);
});

it('keeps the separate Dongmen market clearance rule on zoning alone', () => {
  const market = oldHouses(scene(), slice).find(h => h.market)!;
  const zone = { ...state.zones.find(z => z.id === 14)!, runs: runsOfCells([market.cell], width), cellCount: 1 };
  const zoned = scene({ zones: [zone] });
  expect(villageClearance(zoned).has(market.cell)).toBe(false);
  expect(oldHouses(zoned, slice).some(h => h.id === market.id)).toBe(false);
});

it('keeps people on the village lanes that still stand, and off a cell once work starts there', () => {
  const walkers = (sc: Scene) => {
    const life = neighborhoodLife(sc, slice, deriveLiveCity(sc, slice, [394, 372]), noise);
    // Lanes meet at the edge of a cell, so count people from 2 m inside it.
    const on = (cell: number) => life.figures.filter(f => [0, 9, 25].some(t => {
      const p = poseOf(life, f, t);
      return Math.abs(p.x - cell % width * 100) < 48 && Math.abs(p.z - Math.floor(cell / width) * 100) < 48;
    })).length;
    return { north: on(north), south: on(south) };
  };
  const idle = walkers(scene());
  expect(idle.north).toBeGreaterThan(0);
  expect(idle.south).toBeGreaterThan(0);
  expect(walkers(works(work(north, 0), work(south, 0)))).toEqual(idle);
  const northern = walkers(works(work(north, 1), work(south, 0)));
  expect(northern.north).toBe(0);
  expect(northern.south).toBeGreaterThan(0);
  const southern = walkers(works(work(north, 0), work(south, 1)));
  expect(southern.south).toBe(0);
  expect(southern.north).toBeGreaterThan(0);
});
