/** The railway track (docs/design/systems/railway.md): where it runs, and what may not stand on it. */
import { describe, expect, it } from 'vitest';
import {
  applyTurnAction, cloneState, createInitialState, createTickSteps, playableAreaOf, railwayAxis, railwayCells, roadClasses, SimValidationError,
  type PlayerAction,
} from '../src/index.js';
import { areasJson, params, scenario, start, UNGATED } from './fixtures.js';

const steps = createTickSteps(params, UNGATED), network = UNGATED.network!;
const fresh = () => createInitialState({ scenario, areas: areasJson, start, params });
const refusal = (a: PlayerAction, s = fresh()) => {
  try { applyTurnAction(s, a, steps); return undefined; } catch (e) { return e instanceof SimValidationError ? e.code : (e as Error).message; }
};
const road = (...path: [number, number][]): PlayerAction => ({ type: 'build_road', path });

describe('the railway track', () => {
  it('runs from the border to the edge of the playable land', () => {
    const s = fresh(), line = network.routes.find((r) => r.kind === 'railway')!.cells, W = s.grid.width;
    expect(playableAreaOf(s, line.at(-1)!)).toBe(6);
    expect(playableAreaOf(s, line.at(-1)! - W)).toBe(0);
    expect(new Set(line).size).toBe(line.length);
  });

  it('knows which way the track runs through each square', () => {
    const W = fresh().grid.width, axis = railwayAxis(network, W);
    expect([...axis.keys()].sort()).toEqual([...railwayCells(network)].sort());
    expect(axis.get(370 * W + 383)).toBe('y');
    expect(axis.get(379 * W + 384)).toBe('bend');
  });

  it('refuses a block on the track', () => {
    expect(refusal({ type: 'create_zone', use: 'industrial', runs: [[360, 382, 384]] })).toBe('cell_is_railway');
    expect(refusal({ type: 'create_zone', use: 'industrial', runs: [[360, 381, 382]] })).toBeUndefined();
  });

  it('lets a road straight over the track, and refuses one that runs along, turns or stops on it', () => {
    // from Guangshen Road, one square east of the track
    expect(refusal(road([384, 367], [379, 367]))).toBeUndefined();
    expect(refusal(road([384, 367], [383, 367]))).toBe('road_along_railway');
    expect(refusal(road([384, 367], [383, 367], [383, 370], [380, 370]))).toBe('road_along_railway');
  });

  it('still widens a road over the track that stood there already', () => {
    const s = fresh(), W = s.grid.width;
    expect(roadClasses(s, network).has(363 * W + 383)).toBe(true);
    expect(refusal({ ...road([384, 363], [381, 363]), class: 'avenue' } as PlayerAction, cloneState(s))).not.toBe('road_along_railway');
  });
});
