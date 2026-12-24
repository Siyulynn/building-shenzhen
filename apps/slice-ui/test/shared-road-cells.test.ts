/** Buildings beside a road in its own cell (buildings-and-construction §13.4). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { roadJoins } from '@sz/sim-core';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { deriveLiveCity } from '../src/live-city.js';
import { centrelines, PAVEMENT } from '../src/campaign-streets.js';
import { currentJoins, sampleLine } from '../src/road-geometry.js';

const slice = loadSlice();

it('draws the width the rules take', () => {
  for (const [k, w] of Object.entries(slice.startNetwork.roadWidthM!)) expect(PAVEMENT[k]! + 6).toBeCloseTo(w, 9);
});

it('joins the same cells in the rules and in the drawing', () => {
  const cells = new Set(slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells)), W = SHENZHEN.width;
  for (const [c, ns] of currentJoins(cells, W)) expect(new Set(roadJoins(cells, c, W))).toEqual(new Set(ns));
});

it('lines the modern roads with buildings that stay in their cell and off the pavement', () => {
  const { session } = sessionFromSave(slice, readFileSync(join(__dirname, '../public/modern/shenzhen-modern-100m-stress.json'), 'utf8'));
  const scene = sceneOf(session, slice, { layer: 'areas', guide: false, selected: { x: 378, y: 376 }, plan: null });
  const roads = new Set([...slice.startNetwork.routes.filter(r => r.kind === 'road').flatMap(r => r.cells), ...scene.roads]);
  const city = deriveLiveCity(scene, slice, [378, 376]), beside = city.plots.filter(p => roads.has(p.cell));
  expect(beside.length).toBeGreaterThan(200);
  const { pieces } = centrelines(scene, slice, roads, new Set(beside.map(p => p.cell)));
  const lines = new Map(pieces.map(p => [p.cell, p]));
  for (const plot of beside) {
    const [ox, oz] = planToWorld(cellCentrePlan(...cellFromIndex(plot.cell, scene.state.grid)), SHENZHEN.cell_m);
    const c = Math.cos(plot.yaw), s = Math.sin(plot.yaw), piece = lines.get(plot.cell)!;
    const local = ([x, z]: Pair) => [c * (x - plot.centre[0]) + s * (z - plot.centre[1]), c * (z - plot.centre[1]) - s * (x - plot.centre[0])] as const;
    for (const u of [-.5, .5]) for (const v of [-.5, .5]) {
      const x = plot.centre[0] + c * plot.width * u - s * plot.depth * v, z = plot.centre[1] + s * plot.width * u + c * plot.depth * v;
      expect(Math.max(Math.abs(x - ox), Math.abs(z - oz))).toBeLessThanOrEqual(50);
    }
    for (const line of piece.lines) for (const p of sampleLine(line)) {
      const [u, v] = local(planToWorld(p, SHENZHEN.cell_m) as Pair);
      const gap = Math.hypot(Math.max(0, Math.abs(u) - plot.width / 2), Math.max(0, Math.abs(v) - plot.depth / 2));
      expect(gap).toBeGreaterThanOrEqual(PAVEMENT[piece.kind]! / 2);
    }
  }
});
