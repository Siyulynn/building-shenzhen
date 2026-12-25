/** Closed land and the event that opens it (docs/design/systems/new-land.md). */
import { describe, expect, it } from 'vitest';
import {
  Rng, applyTurnAction, areaGrid, compileNewLand, createTickSteps, freightContent, freightNetwork, landCoverAt, loadGame,
  openArea, parseYM, publicPosts, saveFromJson, saveGame, saveToJson, step, type GameState, type StartContent,
} from '../src/index.js';
import { content, initial, params, readRepo, slice } from './fixtures.js';
import { checkPeople } from './invariants.js';

const LAND = slice.tick.newLand!;
const EVENT = 'event.western_land_opens';
const NET = slice.startNetwork;
const people = (s: GameState) => s.pops.reduce((n, g) => n + g.size, 0);
const waiting = LAND.closed.reduce((n, c) => n + Object.values(c.pops).reduce((a, b) => a + b, 0), 0);

/** data/reference/west_coast.json: `filled` rows are [row, first cell, last cell]. */
interface Coast { dates: { date: string; filled: [number, number, number][] }[] }

/** A run one month before the event, with only that event left to fire. */
function eve() {
  const events = slice.tick.events.filter((e) => e.id === EVENT);
  const steps = createTickSteps(params, { ...slice.tick, events });
  const s = initial();
  const shift = parseYM('1986-02') - s.date;
  s.date += shift;
  s.scenario = { ...s.scenario, start: s.scenario.start + shift };
  s.pendingCards = [];
  return { s, steps };
}

describe('closed land', () => {
  it('is on the map with its ground, but nobody in it counts and nothing can be built there', () => {
    const s = initial(), grid = areaGrid(s);
    for (const id of [10, 11]) {
      const a = s.areas.find((x) => x.id === id)!;
      expect(a.access).toBe('closed');
      expect(s.pops.some((g) => g.area === id) || s.blocks.some((b) => b.area === id)).toBe(false);
      expect([...a.cells].every((c) => grid[c] === -1)).toBe(true);
      const farm = a.cells.find((c) => landCoverAt(slice.tick.landcover!, c) === 'lowland_farm')!;
      const [x, y] = [farm % s.grid.width, Math.floor(farm / s.grid.width)];
      expect(() => applyTurnAction(s, { type: 'create_zone', use: 'industrial', runs: [[y, x, x]] }, createTickSteps(params, slice.tick))).toThrow();
    }
  });

  it('villagers in all areas stay under the SEZ\'s 35,600 agricultural people of 1979', () => {
    const farmers = [...slice.init.start.areas, ...LAND.closed].reduce((n, a) => n + (a.pops.villager ?? 0), 0);
    expect(farmers).toBeLessThan(35600);
  });

  it('refuses two rows for one closed area, and a road that leaves its area', () => {
    const start = slice.init.start;
    const bad = (closed_areas: StartContent['closed_areas']) => () => compileNewLand(slice.init.areas, { ...start, closed_areas });
    expect(bad([...start.closed_areas!, start.closed_areas![0]!])).toThrow(/each closed area once/);
    expect(bad([{ ...start.closed_areas![0]!, road: [[0, 0, 1]] }, start.closed_areas![1]!])).toThrow(/leaves it/);
  });
});

describe('Nanshan and Houhai', () => {
  const s = initial();
  const area = s.areas.find((a) => a.id === 12)!;

  it('is mapped and closed, with no row and no event that opens it yet', () => {
    expect(area.access).toBe('closed');
    expect(LAND.closed.map((c) => c.area)).toEqual([10, 11]);
    expect(s.pops.some((g) => g.area === 12) || s.blocks.some((b) => b.area === 12)).toBe(false);
    expect([...area.cells].every((c) => areaGrid(s)[c] === -1)).toBe(true);
  });

  it('its villages stand on village ground inside it', () => {
    const own = slice.startSites.filter((v) => v.area === 12);
    expect(own).toHaveLength(6);
    const cells = new Set(area.cells);
    for (const v of own) expect(cells.has(v.cell[1] * s.grid.width + v.cell[0])).toBe(true);
  });

  it('the ground filled from the sea was sea or mud in 1979 and only grows from 1987 to 1992', () => {
    const coast = JSON.parse(readRepo('data/reference/west_coast.json')) as Coast;
    const filled = (i: number) => coast.dates[i]!.filled
      .flatMap(([y, x0, x1]) => Array.from({ length: x1 - x0 + 1 }, (_, k) => y * s.grid.width + x0 + k));
    const early = filled(0), late = new Set(filled(1));
    for (const id of [8, 9, 12]) {
      const cells = new Set(s.areas.find((a) => a.id === id)!.cells);
      expect(early.some((c) => cells.has(c))).toBe(true);
    }
    expect(early.every((c) => late.has(c))).toBe(true);
    expect(late.size).toBeGreaterThan(early.length);
    expect([...late].every((c) => ['water', 'tidal_flat'].includes(landCoverAt(slice.tick.landcover!, c)!))).toBe(true);
  });
});

describe('open_area', () => {
  it('brings in both areas when the event fires: people, jobs, houses and road, once, as people who joined', () => {
    const { s, steps } = eve();
    const r = step(s, [], new Rng(1), steps);
    if (r.status !== 'advanced') throw new Error(r.status);
    const opened = r.events.filter((e) => e.kind === 'area_opened').map((e) => e.detail);
    expect(opened).toEqual([{ area: 10, people: 9300, by: EVENT }, { area: 11, people: 2500, by: EVENT }]);
    expect(r.state.joined!.reduce((n, j) => n + j.people, 0)).toBe(waiting);
    expect(r.state.areas.filter((a) => a.access === 'playable')).toHaveLength(9);
    expect(r.state.pops.map((g) => g.area)).toEqual(r.state.pops.map((g) => g.area).sort((a, b) => a - b));
    // the villagers work their fields in the first month, and nobody there has left
    const farm = r.state.labour.jobs.find((j) => j.area === 10 && j.sector === 'farming_fishing')!;
    expect(farm.filled).toBeGreaterThan(3000);
    // an area already open stays as it is
    const again = structuredClone(r.state);
    expect(openArea(again, params, LAND, 10, NET)).toBeUndefined();
    expect(people(again)).toBe(people(r.state));
  });

  it('keeps the books of people straight for a year after it opens', () => {
    const { s } = eve();
    for (const id of [10, 11]) openArea(s, params, LAND, id, NET);
    const steps = createTickSteps(params, { ...slice.tick, events: [] });
    let now = s;
    const rng = new Rng(3);
    for (let i = 0; i < 12; i++) {
      const r = step(now, [], rng, steps);
      if (r.status !== 'advanced') throw new Error(r.status);
      // checkPeople compares village floor with the start state's blocks, which hold the open areas only
      checkPeople(now, { ...r.state, blocks: r.state.blocks.filter((b) => b.area <= 7) }, r.events);
      now = r.state;
    }
    expect(now.pops.filter((g) => g.area === 10).reduce((n, g) => n + g.size, 0)).toBeGreaterThan(8000);
  });

  it('creates no new state posts for the people who joined', () => {
    const s = initial();
    const posts = (x: GameState) => [...publicPosts(x, params).values()].reduce((a, b) => a + b, 0);
    const before = posts(s);
    openArea(s, params, LAND, 10, NET);
    expect(posts(s)).toBe(before);
  });

  it('touches the old Guangzhou road at once; Shahe is reached once the avenue through Shangbu joins the road west', () => {
    const s = initial();
    openArea(s, params, LAND, 10, NET);
    openArea(s, params, LAND, 11, NET);
    const fc = freightContent(params, NET, slice.tick.gateways)!;
    const gate = fc.gateways.find((g) => g.faces === 'hong_kong')!;
    expect(freightNetwork(s, fc).path(10, gate).capacity).toBeGreaterThan(0);
    expect(freightNetwork(s, fc).path(11, gate).capacity).toBe(0);
    const W = s.grid.width;
    for (let x = 349; x <= 375; x++) s.roads.push(380 * W + x);
    s.roads.sort((a, b) => a - b);
    expect(freightNetwork(s, fc).path(11, gate).capacity).toBeGreaterThan(0);
  });

  it('opens in a save from before the areas existed, and survives saving', () => {
    const { s, steps } = eve();
    s.areas = s.areas.filter((a) => a.access !== 'closed');
    const r = step(s, [], new Rng(1), steps);
    if (r.status !== 'advanced') throw new Error(r.status);
    expect(r.state.areas.map((a) => a.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    const back = loadGame(saveFromJson(saveToJson(saveGame(r.state, new Rng(1), content)))).state;
    expect(back.joined).toEqual(r.state.joined);
    expect(back.areas.find((a) => a.id === 10)!.access).toBe('playable');
    expect(areaGrid(back)[back.areas.find((a) => a.id === 11)!.cells[0]!]).toBe(11);
  });
});
