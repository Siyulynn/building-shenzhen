/** docs/design/systems/street-life.md: the figures are last month's journeys, capped, and change nothing. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { landCoverAt, type GameState } from '@sz/sim-core';
import { planToWorld, SHENZHEN } from '@sz/spatial';
import { StreetClock, zoomBoost } from '../src/campaign-crowd.js';
import { noise } from '../src/campaign-ground.js';
import { riverClearance } from '../src/campaign-river.js';
import { centrelines, PAVEMENT } from '../src/campaign-streets.js';
import { landNow } from '../src/land-now.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { combineStreetLife, neighborhoodLife, neighborhoodLifeSteps } from '../src/neighborhood-life.js';
import { fabricLayout } from '../src/pilot/fabric.js';
import { sampleLine } from '../src/road-geometry.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { type Figure, type Lane, MOST_DRAWN, isDrawn, keepShare, poseOf, streetLife } from '../src/street-life.js';

const slice = loadSlice();
const session = sessionFromSave(slice, readFileSync(join(__dirname, '../../../data/saves/shenzhen-1984-01-checkpoint.json'), 'utf8')).session;
const sceneFor = (state: GameState) =>
  sceneOf({ ...session, state }, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
const lifeOf = (state: GameState) => streetLife(sceneFor(state), slice, noise);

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
    const maxHalf = l.halves ? Math.max(...l.halves) : l.half;
    expect(off).toBeLessThanOrEqual(maxHalf + 2.2);
    const step = [b.x - a.x, b.z - a.z] as const, along = step[0] * Math.sin(a.yaw) + step[1] * Math.cos(a.yaw);
    if (a.yaw === b.yaw && Math.hypot(...step) < 10) expect(along).toBeGreaterThan(0);
  }
  // heading +z, the right-hand side is -x
  const one = { lanes: [{ points: [[0, 0], [0, 100]] as [number, number][], at: [0, 100], length: 100, half: 8, cells: [1, 1] }], figures: [], stands: 1 };
  expect(poseOf(one, { kind: 'bus', trip: 'bus', lane: 0, start: 50, side: 0, speed: 0, rank: 0 }, 0).x).toBeLessThan(0);
});

it('tracks the drawn road geometry (including eased curves) and keeps vehicles on pavement and walkers on shoulders', () => {
  const rank = ['track', 'street', 'avenue'];
  for (const file of ['shenzhen-1984-01-checkpoint.json', 'shenzhen-1988-01-checkpoint.json', 'shenzhen-1992-01-checkpoint.json']) {
    const saved = sessionFromSave(slice, readFileSync(join(__dirname, '../../../data/saves/' + file), 'utf8')).session;
    const sc = sceneOf(saved, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
    const roads = new Set([...slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells), ...sc.roads]);
    const { pieces, links, kind } = centrelines(sc, slice, roads, roads);
    const life = streetLife(sc, slice, noise);
    const W = sc.state.grid.width;

    const segsByCell = new Map<number, [[number, number], [number, number], number][]>();
    for (const p of pieces) {
      const ns = links.get(p.cell) ?? [];
      const spans = ns.map((n) => (PAVEMENT[rank.indexOf(kind(n)) < rank.indexOf(kind(p.cell)) ? kind(n) : kind(p.cell)] ?? 16) / 2);
      const arr: [[number, number], [number, number], number][] = [];
      p.lines.forEach((l, li) => {
        const h = ns.length === 2 ? (PAVEMENT[p.kind] ?? 16) / 2 : (spans[li] ?? (PAVEMENT[p.kind] ?? 16) / 2);
        const pts = sampleLine(l).map((q) => planToWorld(q, SHENZHEN.cell_m));
        for (let i = 1; i < pts.length; i++) arr.push([pts[i - 1]!, pts[i]!, h]);
      });
      segsByCell.set(p.cell, arr);
    }
    // Minimum signed distance outside drawn pavement (`d - h <= 0` means on pavement; `0 < d - h <= 3` means on shoulder).
    const signedToPavement = (x: number, z: number, cell: number, ownCellOnly = false) => {
      let bestSigned = Infinity, bestDist = Infinity;
      const offsets = ownCellOnly ? [0] : [-1, 0, 1];
      for (const dy of offsets) for (const dx of offsets) {
        for (const [a, b, h] of segsByCell.get(cell + dx + dy * W) ?? []) {
          const ux = b[0] - a[0], uz = b[1] - a[1], l2 = ux * ux + uz * uz;
          const t = l2 ? Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / l2)) : 0;
          const d = Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t);
          if (d < bestDist) bestDist = d;
          if (d - h < bestSigned) bestSigned = d - h;
        }
      }
      return { dist: bestDist, signed: bestSigned };
    };

    for (const l of life.lanes) {
      if (l.oldTown || l.footpath) continue;
      for (let i = 0; i < l.points.length; i++) {
        const { dist } = signedToPavement(l.points[i]![0], l.points[i]![1], l.cells[i]!);
        expect(dist, `${file} lane point ${i}`).toBeLessThan(0.2);
      }
    }

    for (const f of life.figures) {
      const l = life.lanes[f.lane]!;
      if (l.oldTown || l.footpath) continue;
      const p = poseOf(life, f, 10);
      const { dist, signed } = signedToPavement(p.x, p.z, p.cell);
      const isJunction = (links.get(p.cell)?.length ?? 0) >= 3;
      if (f.kind === 'walker') {
        if (p.bridge) expect(signed).toBeLessThanOrEqual(0.1);
        else if (!isJunction) {
          const own = signedToPavement(p.x, p.z, p.cell, true);
          if (own.signed < Infinity) {
            expect(own.signed, `${file} walker inside carriageway`).toBeGreaterThanOrEqual(0.3);
            expect(own.signed, `${file} walker off shoulder`).toBeLessThanOrEqual(2.5);
          }
        }
      } else if (f.kind === 'bike') {
        expect(signed, `${file} bike off road`).toBeLessThanOrEqual(0.2);
      } else {
        expect(signed, `${file} ${f.kind} off road`).toBeLessThanOrEqual(0.1);
        if (!isJunction) expect(dist, `${file} ${f.kind} on centerline`).toBeGreaterThanOrEqual(0.5);
      }
    }
  }
});

it('populates neighborhood walkways among buildings without clipping walls, water, or highways', () => {
  const saved = sessionFromSave(slice, readFileSync(join(__dirname, '../../../data/saves/shenzhen-1988-01-checkpoint.json'), 'utf8')).session;
  const sc = sceneOf(saved, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
  const before = structuredClone(sc.state);
  const landcover = landNow(sc.state, slice);
  const W = sc.state.grid.width;

  // Test both the Shennan-west residential/village district and Shenzhen Market / Luohu core.
  for (const focus of [[380, 377], [388, 375]] as [number, number][]) {
    const city = deriveLiveCity(sc, slice, focus);
    const local = neighborhoodLife(sc, slice, city, noise);
    expect(local.lanes.length).toBeGreaterThan(20);
    expect(local.figures.length).toBeGreaterThan(40);
    // Deterministic across repeated calls
    expect(neighborhoodLife(sc, slice, city, noise)).toEqual(local);
    // A drag prepares the same walkers in many small steps.
    const steps = neighborhoodLifeSteps(sc, slice, city, noise);
    let count = 1, step = steps.next();
    for (; !step.done; step = steps.next()) count++;
    expect(count).toBeGreaterThan(20);
    expect(step.value).toEqual(local);

    const halo = city.halo ?? city;
    const boxesByCell = new Map<number, { cx: number; cz: number; hw: number; hd: number; c: number; s: number }[]>();
    const addBox = (cell: number, b: { cx: number; cz: number; hw: number; hd: number; c: number; s: number }) => {
      let arr = boxesByCell.get(cell);
      if (!arr) { arr = []; boxesByCell.set(cell, arr); }
      arr.push(b);
    };
    for (const p of halo.plots) {
      const c = Math.cos(p.yaw), sn = Math.sin(p.yaw);
      if ((p.court || p.sheds) && !p.form) {
        const l = fabricLayout(p.id);
        const u = p.width * l.x, v = p.depth * l.z;
        addBox(p.cell, { cx: p.centre[0] + c * u - sn * v, cz: p.centre[1] + sn * u + c * v, hw: (p.width * l.w) / 2, hd: (p.depth * l.d) / 2, c, s: sn });
      } else {
        addBox(p.cell, { cx: p.centre[0], cz: p.centre[1], hw: p.width / 2, hd: p.depth / 2, c, s: sn });
      }
    }
    for (const h of halo.houses) {
      addBox(h.cell, { cx: h.centre[0], cz: h.centre[1], hw: h.width / 2, hd: h.depth / 2, c: Math.cos(h.yaw), s: Math.sin(h.yaw) });
    }

    let wallHits = 0, waterHits = 0;
    for (const f of local.figures) {
      expect(f.kind).toBe('walker');
      expect(local.lanes[f.lane]!.footpath).toBe(true);
      for (const t of [0, 9, 25]) {
        const p = poseOf(local, f, t);
        if (!p.groundLevel) wallHits++;
        if (riverClearance(p.x, p.z) <= 2.5) waterHits++;
        if (landcover && p.cell >= 0) {
          const cov = landCoverAt(landcover, p.cell);
          if (cov === 'water' || cov === 'pond') waterHits++;
        }
        const cx = p.cell % W, cy = Math.floor(p.cell / W);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          for (const b of boxesByCell.get((cy + dy) * W + (cx + dx)) ?? []) {
            const dxp = p.x - b.cx, dzp = p.z - b.cz;
            if (Math.abs(b.c * dxp + b.s * dzp) < b.hw - 0.1 && Math.abs(b.c * dzp - b.s * dxp) < b.hd - 0.1) wallHits++;
          }
        }
      }
    }
    expect(wallHits).toBe(0);
    expect(waterHits).toBe(0);

    // Combining with road streetLife preserves all lanes and offsets figure lane indices cleanly.
    const roads = streetLife(sc, slice, noise);
    const merged = combineStreetLife(roads, local);
    expect(merged.lanes.length).toBe(roads.lanes.length + local.lanes.length);
    expect(merged.figures.length).toBe(roads.figures.length + local.figures.length);
  }
  expect(sc.state).toEqual(before);

  // Without traffic state, neighborhoodLife returns empty too.
  const noTraffic = structuredClone(sc.state);
  delete noTraffic.traffic;
  const emptySc = sceneOf({ ...saved, state: noTraffic }, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
  const emptyCity = deriveLiveCity(emptySc, slice, [388, 375]);
  expect(neighborhoodLife(emptySc, slice, emptyCity, noise).figures).toEqual([]);
  expect(W).toBeGreaterThan(0);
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

it('leaves no walker on the drawn pavement of a real junction', () => {
  for (const file of ['shenzhen-1984-01-checkpoint.json', 'shenzhen-1992-01-checkpoint.json']) {
    const saved = sessionFromSave(slice, readFileSync(join(__dirname, '../../../data/saves/' + file), 'utf8')).session;
    const life = streetLife(sceneFor(saved.state), slice, noise);
    let hidden = 0, standing = 0;
    for (const f of life.figures) {
      if (f.kind !== 'walker') continue;
      for (const j of life.lanes[f.lane]!.junctions ?? []) for (const t of [0, 7, 19]) {
        const p = poseOf(life, f, t), x = p.x - j.x, z = p.z - j.z;
        const onSlab = Math.abs(x) < j.half && Math.abs(z) < j.half;
        if (!onSlab) continue;
        if (p.suppressed) hidden++; else standing++;
      }
    }
    expect(hidden, file).toBeGreaterThan(0);
    expect(standing, file).toBe(0);
  }
});
