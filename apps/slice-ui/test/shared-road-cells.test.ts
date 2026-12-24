/** Buildings beside a road in its own cell (buildings-and-construction §13.4). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { addServicedLand, applyTurnAction, cellsOfRuns, netLand, roadClasses, roadJoins, roadLandM2, zoneBuiltM2 } from '@sz/sim-core';
import { newSession } from '../src/controller.js';
import { planGesture } from '../src/tools.js';
import { cellCentrePlan, cellFromIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { deriveLiveCity } from '../src/live-city.js';
import { centrelines, PAVEMENT } from '../src/campaign-streets.js';
import { currentJoins, sampleLine } from '../src/road-geometry.js';

const slice = loadSlice();
/** A straight line samples to its two ends, so fill in between. */
const dense = (ps: Pair[]) => ps.slice(1).flatMap((b, i) => Array.from({ length: 21 }, (_, k): Pair =>
  [ps[i]![0] + (b[0] - ps[i]![0]) * k / 20, ps[i]![1] + (b[1] - ps[i]![1]) * k / 20]));

it('tells the player at the road tool when buildings need the land', () => {
  const opts = { use: 'industrial', planOnly: false, facility: '', roadClass: 'street' } as const;
  const x = newSession(slice, 1), state = structuredClone(x.state);
  const zone = planGesture(x, opts, { tool: 'zone', from: [384, 384], to: [388, 386] });
  if (zone.kind !== 'actions') throw new Error('no zone');
  for (const a of zone.actions) applyTurnAction(state, a, x.steps);
  const z = state.zones[0]!;
  state.worksOrders = []; state.cellWorks = [];
  addServicedLand(state, z.runs);
  const road = (m2: number) => {
    const s = structuredClone(state);
    s.blocks.find(b => b.area === z.area)!.cohorts.push({ era: 0, use: 'factory', archetype: 'standard_factory', m2,
      stage: 'completed', legality: 'permitted', zone: z.id, builder: 'private' });
    expect(zoneBuiltM2(s, z.id)).toBe(m2);
    return planGesture({ ...x, state: s, turnStart: s, queue: [] }, opts, { tool: 'road', from: [385, 385], to: [383, 385] });
  };
  expect(road(1000)).toMatchObject({ kind: 'actions' });
  const no = road(cellsOfRuns(z.runs, state.grid).length * 10000);
  expect(no.kind).not.toBe('actions');
  expect(JSON.stringify(no)).toMatch(/buildings/i);
  expect(JSON.stringify(no)).toMatch(/建筑|房/);
});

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
  const { pieces, links } = centrelines(scene, slice, roads, roads);
  const { state } = session, land = netLand(state, slice.startNetwork), classes = roadClasses(state, slice.startNetwork);
  expect(state.roadsApart!.length).toBeGreaterThan(100);
  for (const [a, b] of state.roadsApart!) expect(links.get(a)!.includes(b) || links.get(b)!.includes(a)).toBe(false);
  // the rules take one arm of land for every join drawn
  for (const [c, ns] of links) expect(land(c)).toBe(10000 - roadLandM2(slice.startNetwork.roadWidthM![classes.get(c)!], ns.length));
  const lines = new Map(pieces.map(p => [p.cell, p]));
  for (const plot of beside) {
    const [ox, oz] = planToWorld(cellCentrePlan(...cellFromIndex(plot.cell, scene.state.grid)), SHENZHEN.cell_m);
    const c = Math.cos(plot.yaw), s = Math.sin(plot.yaw), piece = lines.get(plot.cell)!;
    const local = ([x, z]: Pair) => [c * (x - plot.centre[0]) + s * (z - plot.centre[1]), c * (z - plot.centre[1]) - s * (x - plot.centre[0])] as const;
    for (const u of [-.5, .5]) for (const v of [-.5, .5]) {
      const x = plot.centre[0] + c * plot.width * u - s * plot.depth * v, z = plot.centre[1] + s * plot.width * u + c * plot.depth * v;
      expect(Math.max(Math.abs(x - ox), Math.abs(z - oz))).toBeLessThanOrEqual(50);
    }
    for (const line of piece.lines) for (const p of dense(sampleLine(line))) {
      const [u, v] = local(planToWorld(p, SHENZHEN.cell_m) as Pair);
      const gap = Math.hypot(Math.max(0, Math.abs(u) - plot.width / 2), Math.max(0, Math.abs(v) - plot.depth / 2));
      expect(gap).toBeGreaterThanOrEqual(PAVEMENT[piece.kind]! / 2);
    }
  }
});
