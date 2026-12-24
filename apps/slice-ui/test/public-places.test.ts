/** Lizhi Park, the municipal compound and the school in 3D (city-building.md, "Public places"). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { cellsOfRuns, type GameState } from '@sz/sim-core';
import { noise } from '../src/campaign-ground.js';
import { civicPlaces, facing, lake } from '../src/civic-scenery.js';
import { newSession } from '../src/controller.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';

const slice = loadSlice();
const late = sessionFromSave(slice, readFileSync(join(__dirname, '../../../data/saves/shenzhen-1984-01-checkpoint.json'), 'utf8')).session.state;
const cellAt = (s: GameState, x: number, z: number) => Math.round(z / 100) * s.grid.width + Math.round(x / 100);
const ground = (s: GameState, use: string) => new Set(s.zones.filter(z => z.protected && z.use === use).flatMap(z => [...cellsOfRuns(z.runs, s.grid)]));

it('draws nothing at the opening, before any land is set aside', () => {
  const s = newSession(slice, 1).state;
  expect(s.zones.some(z => z.protected)).toBe(false);
  expect(s.structures).toEqual([]);
  const p = civicPlaces(s, slice, noise);
  expect([p.park.size, p.civic.size, p.boxes.length, p.trees.length]).toEqual([0, 0, 0, 0]);
});

it('keeps the compound and the orchard on their own ground', () => {
  const p = civicPlaces(late, slice, noise), park = ground(late, 'park'), civic = ground(late, 'civic');
  expect([park.size, civic.size]).toEqual([24, 20]);
  const count = (part: string) => p.boxes.filter(b => b.part === part).length;
  expect([count('office'), count('wing'), count('dorm')]).toEqual([1, 1, 5]);
  for (const b of p.boxes) for (const u of [-.5, .5]) for (const v of [-.5, .5]) expect(civic.has(cellAt(late, b.x + u * b.w, b.z + v * b.d))).toBe(true);
  const orchard = p.trees.filter(t => t.lychee);
  expect(orchard.length).toBeGreaterThan(200);
  expect(orchard.length).toBeLessThan(24 * 30);
  for (const t of orchard) expect(park.has(cellAt(late, t.x, t.z))).toBe(true);
  for (const [x, z] of lake) expect(park.has(cellAt(late, x, z))).toBe(true);
});

it('faces the compound to Shennan Road, south of it', () => {
  const { boxes } = civicPlaces(late, slice, noise), office = boxes.find(b => b.part === 'office')!;
  expect(office.w).toBeGreaterThan(office.d);
  for (const b of boxes.filter(b => b.part === 'dorm')) expect(b.z).toBeLessThan(office.z);
  expect(boxes.find(b => b.part === 'wing')!.x).toBeGreaterThan(office.x);
});

it('draws the compound alone when the park was turned down, and gives way to a road', () => {
  const noPark = { ...late, zones: late.zones.filter(z => z.use !== 'park') };
  const p = civicPlaces(noPark, slice, noise);
  expect([p.park.size, p.paths.length, p.trees.filter(t => t.lychee).length]).toEqual([0, 0, 0]);
  expect(p.boxes.some(b => b.part === 'office')).toBe(true);
  const office = p.boxes.find(b => b.part === 'office')!, cut = cellAt(late, office.x, office.z);
  expect(civicPlaces({ ...noPark, roads: [...late.roads, cut] }, slice, noise).civic.has(cut)).toBe(false);
});

it('keeps left and right for every side a building can face', () => {
  for (const f of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) {
    const { at } = facing(0, 0, [f[0], f[1]]), [rx, rz] = at(1, 0), [vx, vz] = at(0, 1);
    expect([vx, vz].map(n => n + 0)).toEqual([f[0], f[1]].map(n => n + 0));
    expect(rx * vz - rz * vx).toBe(1);
  }
});
