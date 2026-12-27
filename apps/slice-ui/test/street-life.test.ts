/** docs/design/systems/street-life.md: the figures are last month's journeys, capped, and change nothing. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import type { GameState } from '@sz/sim-core';
import { PAVEMENT } from '../src/campaign-streets.js';
import { StreetClock, zoomBoost } from '../src/campaign-crowd.js';
import { noise } from '../src/campaign-ground.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { type Figure, type Lane, MOST_DRAWN, isDrawn, keepShare, poseOf, streetLife } from '../src/street-life.js';

const slice = loadSlice();
const session = sessionFromSave(slice, readFileSync(join(__dirname, '../../../data/saves/shenzhen-1984-01-checkpoint.json'), 'utf8')).session;
const lifeOf = (state: GameState) =>
  streetLife(sceneOf({ ...session, state }, slice, { layer: 'land_use', guide: false, selected: null, plan: null }), slice, noise);

it('leaves the state alone and gives the same figures every time', () => {
  const before = structuredClone(session.state), a = lifeOf(session.state);
  expect(a.figures.length).toBeGreaterThan(MOST_DRAWN);
  expect(session.state).toEqual(before);
  expect(lifeOf(session.state)).toEqual(a);
});

it('has nobody to show before the first month of journeys', () => {
  const state = structuredClone(session.state);
  delete state.traffic;
  expect(lifeOf(state).figures).toEqual([]);
});

it('makes a jammed road fuller and slower, and leaves the others alone', () => {
  const state = structuredClone(session.state), byTraffic = [...state.traffic!.roads].sort((a, b) => b.pcu[0]![0]![0]! - a.pcu[0]![0]![0]!);
  const on = (s: GameState, road: (typeof byTraffic)[number]) => {
    const life = lifeOf(s), cells = new Set(road.cells);
    const shared = (l: number[]) => l.filter((c) => cells.has(c)).length / l.length;
    const cyclists = life.figures.filter((f) => f.kind === 'bike');
    const [here, there] = [cyclists.filter((f) => shared(life.lanes[f.lane]!.cells) > .9), cyclists.filter((f) => !shared(life.lanes[f.lane]!.cells))];
    const pace = here.reduce((n, f) => n + f.speed, 0) / here.length;
    return { here: here.length, there: there.length, pace };
  };
  const road = byTraffic.find((r) => on(state, r).here > 20)!, free = on(state, road);   // the busiest that cyclists keep to
  road.slow = road.slow.map((p) => p.map(() => 2));
  const jammed = on(state, road);
  expect(free.here).toBeGreaterThan(20);
  expect(jammed.here / free.here).toBeGreaterThan(1.7);
  expect(jammed.pace / free.pace).toBeLessThan(.6);
  expect(Math.abs(jammed.there / free.there - 1)).toBeLessThan(.01);   // whole figures, so a few round the other way
});

it('thins only people and bicycles, down to the most that may be drawn', () => {
  const { figures } = lifeOf(session.state), keep = keepShare(figures), drawn = figures.filter((f) => isDrawn(f, keep));
  expect(keep).toBeLessThan(1);
  expect(Math.abs(drawn.length - MOST_DRAWN)).toBeLessThan(MOST_DRAWN * .1);
  const vehicles = (l: typeof figures) => l.filter((f) => f.kind !== 'walker' && f.kind !== 'bike').length;
  expect(vehicles(drawn)).toBe(vehicles(figures));
});

it('keeps everyone on the road, on the right, moving forwards', () => {
  const life = lifeOf(session.state);
  for (const f of life.figures) {
    const l = life.lanes[f.lane]!, a = poseOf(life, f, 5), b = poseOf(life, f, 5.2);
    const off = Math.min(...l.points.slice(1).map((q, i) => {
      const p = l.points[i]!, dx = q[0] - p[0], dz = q[1] - p[1], n = dx * dx + dz * dz;
      const t = Math.max(0, Math.min(1, ((a.x - p[0]) * dx + (a.z - p[1]) * dz) / n));
      return Math.hypot(a.x - p[0] - dx * t, a.z - p[1] - dz * t);
    }));
    expect(off).toBeLessThanOrEqual(l.half + 1.5);
    const step = [b.x - a.x, b.z - a.z] as const, along = step[0] * Math.sin(a.yaw) + step[1] * Math.cos(a.yaw);
    if (a.yaw === b.yaw && Math.hypot(...step) < 10) expect(along).toBeGreaterThan(0);
  }
  // heading +z, the right-hand side is -x
  const one = { lanes: [{ points: [[0, 0], [0, 100]] as [number, number][], at: [0, 100], length: 100, half: 8, cells: [1, 1] }], figures: [], stands: 1 };
  expect(poseOf(one, { kind: 'bus', trip: 'bus', lane: 0, start: 50, side: 0, speed: 0, rank: 0 }, 0).x).toBeLessThan(0);
});

it('slices old-town streets by stretch without duplicating them and keeps walkers inside shopfronts', () => {
  const life = lifeOf(session.state);
  const oldLanes = life.lanes.filter((l) => l.oldTown);
  expect(oldLanes.length).toBeGreaterThan(0);
  // No two old-town lanes should map different stretches onto the exact same start+end polyline endpoints
  const spans = oldLanes.map((l) => `${Math.round(l.points[0]![0])},${Math.round(l.points[0]![1])}->${Math.round(l.points.at(-1)![0])},${Math.round(l.points.at(-1)![1])}`);
  expect(new Set(spans).size).toBe(spans.length);
  // Every walker on a narrow old-town street stays strictly inside the street half-width (no house clipping)
  for (const f of life.figures) {
    if (f.kind !== 'walker') continue;
    const l = life.lanes[f.lane]!;
    if (!l.oldTown) continue;
    const a = poseOf(life, f, 3);
    const off = Math.min(...l.points.slice(1).map((q, i) => {
      const p = l.points[i]!, dx = q[0] - p[0], dz = q[1] - p[1], n = dx * dx + dz * dz;
      const t = Math.max(0, Math.min(1, ((a.x - p[0]) * dx + (a.z - p[1]) * dz) / n));
      return Math.hypot(a.x - p[0] - dx * t, a.z - p[1] - dz * t);
    }));
    expect(off).toBeLessThanOrEqual(l.half);
  }
});

it('stops asking a slow computer, and tries again when the view is reopened', () => {
  const clock = new StreetClock();
  for (let i = 0; i <= 25; i++) clock.step(i * 50);
  expect(clock.still).toBe(false);
  expect(clock.due(25 * 50 + 10)).toBe(false);
  for (let i = 1; i <= 25; i++) clock.step(1250 + i * 400);
  expect(clock.still).toBe(true);
  clock.pause();
  expect(clock.still).toBe(false);
});

it('draws the trip lens larger as the view widens, and the diorama close to life size', () => {
  for (const kind of ['walker', 'bike', 'van', 'lorry', 'bus'] as const) {
    expect(zoomBoost('lens', kind, 5)).toBe(1);
    expect(zoomBoost('lens', kind, 1.24)).toBeGreaterThan(2);
    expect(zoomBoost('lens', kind, .48)).toBeGreaterThan(zoomBoost('lens', kind, 1.24));
    expect(zoomBoost('diorama', kind, .48)).toBeLessThan(1.8);
  }
});

it('suppresses whole walkers across the actual slab and crossing arm, leaving the open side of a T alone', () => {
  const wide = PAVEMENT.avenue! / 2;
  const junction = { x: 0, z: 0, half: wide, west: wide, east: wide, south: 8, north: 0 };
  const lane: Lane = { points: [[-50, 0], [50, 0]], at: [0, 100], length: 100, half: wide,
    cells: [0, 0], junctions: [junction] };
  const life = { lanes: [lane], figures: [], stands: 1 };
  const walker: Figure = { kind: 'walker', trip: 'work', start: 50, lane: 0, side: 1, speed: 1, rank: 0 };
  for (const side of [0, .5, 1]) {
    expect(poseOf(life, { ...walker, side }, 8)).toMatchObject({ suppressed: true, size: 1 });
    expect(poseOf(life, { ...walker, side }, 8.5)).toMatchObject({ suppressed: false, size: 1 });
  }
  lane.points.reverse();
  expect(poseOf(life, walker, 0)).toMatchObject({ suppressed: false, size: 1 });
  lane.points = [[0, -50], [0, 50]];
  lane.half = 8;
  expect(poseOf(life, walker, wide - 1)).toMatchObject({ suppressed: true, size: 1 });
  expect(poseOf(life, walker, wide + 1)).toMatchObject({ suppressed: false, size: 1 });
  expect(poseOf(life, { ...walker, kind: 'bike' }, 0).suppressed).toBe(false);
  expect(poseOf(life, { ...walker, kind: 'van' }, 0).suppressed).toBe(false);
});
