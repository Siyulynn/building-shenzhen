/** Named buildings in the game's 3D view (docs/design/landmarks.md). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { parseYM, railwayCells, type GameState } from '@sz/sim-core';
import { kit } from '../../snapshot-3d/src/parts.js';
import { newSession, type Session } from '../src/controller.js';
import { landmarkContent, landmarkSites, NEIGHBOURHOOD, REACH } from '../src/landmark-sites.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const root = join(__dirname, '../../..'), slice = loadSlice();
const late = sessionFromSave(slice, readFileSync(join(root, 'data/saves/shenzhen-1984-01-checkpoint.json'), 'utf8')).session;
const on = (x: Session, date: string): Session => ({ ...x, state: { ...x.state, date: parseYM(date) } });
const ids = (s: GameState) => landmarkSites(s, slice).map(l => l.id);
const kinds = [...landmarkContent.standing.map(l => l.kit), ...landmarkContent.earned.map(l => l.kit), ...landmarkContent.public.map(l => l.kit), ...landmarkContent.hosted.flatMap(l => l.kit ?? []), 'guomao-works:0', 'guomao-works:1', 'station-1991-works:0', 'station-1991-works:1'];

it('opens in 1979 with only what already stood there', () => {
  expect(ids(newSession(slice, 1).state)).toEqual(['luohu-rail-bridge', 'wenjindu-crossing', 'shenzhen-theatre',
    'watchtower-near', 'watchtower-far', 'watchtower-west']);
});

it('gives a landmark a square only where the player has built enough of the right kind', () => {
  // The date alone never raises one.
  expect(ids(on(newSession(slice, 1), '1990-01').state).filter(id => landmarkContent.earned.some(l => l.id === id))).toEqual([]);
  const { state } = late, sites = landmarkSites(state, slice).filter(l => l.size);
  expect(sites.map(l => l.id)).toEqual(['guomao', 'guoshang', 'haifengyuan', 'electronics-building']);
  expect(sites[0]!.kit).toMatch(/^guomao-works:/);
  expect(new Set(sites.map(l => l.cell)).size).toBe(sites.length);
  expect(landmarkSites(on(late, '1986-01').state, slice).find(l => l.id === 'guomao')!.kit).toBe('guomao-tower');
  expect(ids(on(late, '1986-01').state)).toContain('shanghai-hotel');
  const small = { ...state, firms: [], blocks: [] };
  expect(landmarkSites(small, slice).filter(l => l.size)).toEqual([]);
  expect(REACH).toBeLessThan(4);
});

it('puts public buildings on open ground only beside a built-up neighbourhood', () => {
  const all = landmarkContent.public.map(l => l.id), publicIds = (s: GameState) => ids(s).filter(id => all.includes(id));
  expect(publicIds(on(newSession(slice, 1), '1992-01').state)).toEqual([]);
  expect(publicIds(late.state)).toEqual([]);
  expect(publicIds(on(late, '1986-01').state)).toEqual(['luohu-terminal', 'shenzhen-arena']);
  const { state } = on(late, '1992-01'), sites = landmarkSites(state, slice);
  expect(publicIds(state)).toEqual(all);
  const squares = sites.filter(l => l.size).flatMap(l => l.cells);
  expect(new Set(squares).size).toBe(squares.length);
  const station = sites.find(l => l.id === 'station-1991')!, others = squares.filter(c => !station.cells.includes(c));
  const busy = new Set([...state.roads, ...state.structures.map(x => x.cell), ...slice.startNetwork.routes.flatMap(r => r.cells)]);
  expect(others.filter(c => busy.has(c))).toEqual([]);
  // It stands beside the track, west of the road that ends at the old station, and its works come first.
  expect(station.cells).toHaveLength(3);
  const rail = railwayCells(slice.startNetwork), W = state.grid.width;
  expect(station.cells.every(c => rail.has(c - 1) && c % W === 386)).toBe(true);
  expect(landmarkSites(on(late, '1988-10').state, slice).find(l => l.id === 'station-1991')).toBeUndefined();
  expect(landmarkSites(on(late, '1989-01').state, slice).find(l => l.id === 'station-1991')!.kit).toBe('station-1991-works:0.000');
  expect(NEIGHBOURHOOD).toBeGreaterThan(REACH);
});

it('replaces the ordinary buildings on its square and leaves the others alone', () => {
  const scene = sceneOf(late, slice, { layer: 'areas', guide: false, selected: null, plan: null });
  const city = deriveLiveCity(scene, slice, [387, 381]), squares = new Set(city.landmarks.filter(l => l.size).map(l => l.cell));
  expect(squares.size).toBe(3);
  expect(city.plots.some(p => squares.has(p.cell))).toBe(false);
  expect(city.plots.length).toBeGreaterThan(100);
});

it('draws each kit to its stated height, inside one square and the triangle budget', () => {
  const tris = { box: 12, roof: 6, drum: 64, tree: 20 };
  for (const kind of kinds) {
    const parts = kit(kind);
    expect(parts.reduce((n, p) => n + tris[p.form], 0), kind).toBeLessThan(kind === 'shenzhen-theatre' ? 2600 : 2000);
    for (const p of parts) expect([p.x, p.y, p.z, p.w, p.h, p.d, p.tilt].every(Number.isFinite), kind).toBe(true);
  }
  for (const { kit: kind, size } of landmarkContent.earned) {
    const parts = kit(kind);
    expect(Math.max(...parts.map(p => p.y + p.h / 2)), kind).toBeCloseTo(size[2]!, 0);
    for (const p of parts) expect(Math.max(Math.abs(p.x) + p.w / 2, Math.abs(p.z) + p.d / 2), kind).toBeLessThan(50);
  }
  for (const { kit: kind, size, span } of landmarkContent.public) {
    const parts = kit(kind);
    expect(Math.abs(Math.max(...parts.map(p => p.y + p.h / 2)) - size[2]!), kind).toBeLessThan(.6);
    for (const p of parts) {
      expect(Math.abs(p.x) + (p.yaw ? 0 : p.w / 2), kind).toBeLessThanOrEqual(span[0]! * 50);
      expect(Math.abs(p.z) + (p.tilt || p.yaw ? 0 : p.d / 2), kind).toBeLessThanOrEqual(span[1]! * 50);
    }
  }
});

it('cites a claim in the register for every landmark', () => {
  const dir = join(root, 'data/evidence/claims');
  const known = new Set(readdirSync(dir).flatMap(f => [...readFileSync(join(dir, f), 'utf8').matchAll(/^- id: "?([^"\s]+)"?/gm)].map(m => m[1]!)));
  for (const l of [...landmarkContent.standing, ...landmarkContent.earned, ...landmarkContent.public, ...landmarkContent.hosted]) {
    expect(l.claims.length, l.id).toBeGreaterThan(0);
    for (const c of l.claims) expect(known.has(c), c).toBe(true);
  }
});
