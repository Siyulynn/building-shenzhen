import { describe, expect, it, vi } from 'vitest';
import { OrthographicCamera } from 'three';
import { CampaignLod } from '../src/campaign-lod.js';
import { Crowd } from '../src/campaign-crowd.js';
import { landmarkClearance } from '../src/campaign-solids.js';
import { pavingExclusion } from '../src/campaign-trees.js';
import { corners, turn, type LandmarkSite } from '../src/landmark-sites.js';
import type { Place } from '../src/places.js';
import type { StreetLife } from '../src/street-life.js';

function fixture(kit: string, yaw = 0, host?: string) {
  const site: LandmarkSite = { id: kit, name: { zh: kit, en: kit }, kit, centre: [0, 0], yaw,
    cell: 1, cells: [1], clearsSquares: false, stage: 'built' };
  const place: Place = { ...site, area: 0, kind: 'commerce', placement: host ? 'hosted' : 'embedded',
    outline: corners([-14, -12, 14, 12], yaw, site.centre), target: site.centre, ...(host ? { host } : {}) };
  const sites = [site], directory = { byId: new Map([[site.id, place]]) };
  return () => landmarkClearance(sites, directory);
}

describe('Landmark walls and open approaches', () => {
  it('reserves planting space while leaving the rotated arcade open between piers', () => {
    const yaw = .74, read = fixture('guanghua-building', yaw);
    const result = read(), { blocked, planting } = result;
    expect(read()).toBe(result);
    const arcade = turn([-12.5, 3], yaw, [0, 0]);
    expect(pavingExclusion(planting)(...arcade, 0)).toBe(true);
    expect(blocked(...arcade, .4)).toBe(false);
    expect(blocked(...turn([-10, 3], yaw, [0, 0]), .4)).toBe(true);
    expect(blocked(...turn([-13.55, 0], yaw, [0, 0]), 0)).toBe(true);
    const signs = fixture('guanghua-shop-signs', yaw, 'guanghua-building')();
    expect(signs.planting).toEqual([]);
    expect(signs.blocked(0, 0, .4)).toBe(false);
  });

  it('distinguishes bridge piers from decks and station walls from forecourts', () => {
    const bridge = fixture('luohu-footbridge')().blocked;
    expect(bridge(0, 0, .4)).toBe(false);
    expect(bridge(0, 4, .4)).toBe(true);
    const station = fixture('station-1991')().blocked;
    expect(station(80, 0, .4)).toBe(true);
    expect(station(80, 25, .4)).toBe(false);
  });

  it('a hidden walker resumes on the same lane, while bridge traffic stays visible', () => {
    const noop = () => {};
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({
      clearRect: noop, beginPath: noop, roundRect: noop, fill: noop, fillRect: noop,
      createRadialGradient: () => ({ addColorStop: noop }),
    }) }) });
    try {
      const crowd = new Crowd(undefined, () => 0), lod = new CampaignLod(new OrthographicCamera(), 2);
      const life: StreetLife = { stands: 1,
        lanes: [{ points: [[-12, 0], [12, 0]], half: 1, length: 24, cells: [1, 1], at: [0, 24] }],
        figures: [{ kind: 'walker', trip: 'work', lane: 0, side: 0, start: 12, speed: 1, rank: 0 }] };
      const board = new Set([1]), { blocked } = fixture('watchtower')();
      crowd.look(life, new Set(), board, lod, blocked);
      crowd.step(0, lod);
      expect(crowd.drawn).toBe(0);
      crowd.step(8, lod);
      expect(crowd.drawn).toBe(1);
      crowd.look(life, board, board, lod, blocked);
      crowd.step(0, lod);
      expect(crowd.drawn).toBe(1);
      crowd.dispose();
    } finally { vi.unstubAllGlobals(); }
  });
});
