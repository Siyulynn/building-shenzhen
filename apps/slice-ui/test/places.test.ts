/** The directory of named places (docs/design/systems/campaign-landmarks.md). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseYM, type GameState } from '@sz/sim-core';
import { kit } from '../../snapshot-3d/src/parts.js';
import { newSession, type Session } from '../src/controller.js';
import { landmarkContent, landmarkSites, type Catalogue, type Hosted, type LandmarkSite } from '../src/landmark-sites.js';
import { deriveLiveCity } from '../src/live-city.js';
import { loadSlice } from '../src/load.js';
import { catalogueErrors, placeDirectory, resolvePlaces, touched } from '../src/places.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';

const root = join(__dirname, '../../..'), slice = loadSlice();
const saved = (d: string) => sessionFromSave(slice, readFileSync(join(root, `data/saves/shenzhen-${d}-checkpoint.json`), 'utf8')).session;
const early = saved('1984-01'), last = saved('1992-01');
const dated = (s: GameState, date: string): GameState => ({ ...s, date: parseYM(date) });
const W = early.state.grid.width, xy = (c: number) => [c % W, Math.floor(c / W)];

/** Two shops in one made-up building, turned a quarter, on the corner of four squares. */
const shop = (id: string, over: Partial<Hosted> = {}): Hosted => ({ id, name: { zh: `店${id}`, en: `Shop ${id}` }, kind: 'commerce', placement: 'hosted',
  tier: 'named', from: '1985-01', claims: ['test'], host: 'hall', edge: 'front', bays: [0, 12], storeys: [1, 2], ...over });
const hall = { id: 'hall', name: { zh: '楼', en: 'Hall' }, kind: 'commerce' as const, placement: 'standalone' as const, tier: 'named' as const, kit: 'none',
  from: '1980-01', at: [0, 0], claims: ['test'], uses: ['commercial'], floor_m2: 1, size: [40, 20, 12] };
const fixture = (...hosted: Hosted[]): Catalogue => ({ note: '', standing: [], earned: [hall], public: [], hosted });
const site = (over: Partial<LandmarkSite> = {}): LandmarkSite => ({ id: 'hall', name: hall.name, kit: 'none', centre: [38000, 38000], yaw: 0, cell: 380 * W + 380,
  cells: [380 * W + 380], size: { width: 40, depth: 20, height: 12 }, clearsSquares: false, stage: 'built', ...over });
const now = dated(early.state, '1986-01');

describe('the catalogue', () => {
  const claims = new Set(readdirSync(join(root, 'data/evidence/claims')).flatMap(f =>
    [...readFileSync(join(root, 'data/evidence/claims', f), 'utf8').matchAll(/^- id: "?([^"\s]+)"?/gm)].map(m => m[1]!)));
  it('is sound, and names every claim it leans on', () => expect(catalogueErrors(landmarkContent, claims)).toEqual([]));

  it('lets only the older entries empty whole squares', () => {
    expect([...landmarkContent.standing, ...landmarkContent.earned, ...landmarkContent.public].filter(l => l.clears_squares).map(l => l.id)).toEqual([
      'guomao', 'guoshang', 'haifengyuan', 'electronics-building', 'shanghai-hotel', 'development-center',
      'luohu-terminal', 'shenzhen-arena', 'science-museum', 'museum-old', 'grand-theatre', 'station-1991']);
  });

  it('gives each fixed landmark the ground its model stands on', () => {
    for (const { id, kit: kind, outline } of landmarkContent.standing) {
      const solid = kit(kind).filter(p => p.y + p.h / 2 > 1);
      // Eaves may hang past the walls. A part turned a quarter swaps its sides.
      const half = (p: (typeof solid)[number]) => Math.abs(Math.sin(p.yaw ?? 0)) > .5 ? [p.d / 2, p.w / 2] as const : [p.w / 2, p.d / 2] as const;
      const reach = [Math.min(...solid.map(p => p.x - half(p)[0])), Math.min(...solid.map(p => p.z - half(p)[1])),
        Math.max(...solid.map(p => p.x + half(p)[0])), Math.max(...solid.map(p => p.z + half(p)[1]))];
      reach.forEach((n, i) => expect(Math.abs(n - outline[i]!), `${id} side ${i}`).toBeLessThan(.9));
    }
  });

  it('says what is wrong with a bad entry', () => {
    const errors = (...h: Hosted[]) => catalogueErrors(fixture(...h)).join('\n');
    expect(errors(shop('a'), shop('b', { bays: [12, 24] }))).toBe('');
    expect(errors(shop('a'), shop('a', { bays: [12, 24] }))).toContain('a: this ID is used twice');
    expect(errors(shop('a', { host: 'gone' }))).toContain('host gone is not a building');
    expect(errors(shop('a', { host: 'b' }), shop('b', { host: 'a' }))).toContain('go round in a circle (a > b > a)');
    expect(errors(shop('a', { bays: [30, 41] }))).toContain('do not fit the front of hall, 40 m long');
    expect(errors(shop('a', { edge: 'left', bays: [0, 21] }))).toContain('20 m long');
    expect(errors(shop('a', { storeys: [2, 1] }))).toContain('are not a range');
    expect(errors(shop('a', { name: { zh: '', en: 'A' } }))).toContain('needs a Chinese and an English name');
    expect(errors(shop('a'), shop('b', { bays: [6, 18] }))).toContain('both claim the same bays');
    // Upstairs is free, a later lease is free, and an unknown storey is not.
    expect(errors(shop('a'), shop('b', { storeys: [3, 3] }))).toBe('');
    expect(errors(shop('a', { until: '1990-01' }), shop('b', { from: '1990-01' }))).toBe('');
    const { storeys: _, ...unknown } = shop('b');
    expect(errors(shop('a'), unknown)).toContain('both claim the same bays');
  });
});

describe('where a place stands', () => {
  it('counts a square only when some of the building is on it', () => {
    const box = (x: number, z: number, w: number, d: number): [number, number][] => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
    // Wall exactly on the line between two squares: no neighbour.
    expect(touched(box(500, 500, 100, 100), W, 700).map(xy)).toEqual([[5, 5]]);
    expect(touched(box(500, 500, 101, 100), W, 700).map(xy)).toEqual([[4, 5], [5, 5], [6, 5]]);
    // A square turned on its corner reaches four neighbours but none of the diagonal ones.
    expect(touched([[500, 440], [560, 500], [500, 560], [440, 500]], W, 700).map(xy)).toEqual([[5, 4], [4, 5], [5, 5], [6, 5], [5, 6]]);
    // Nothing off the map.
    expect(touched(box(0, 0, 150, 150), W, 700).map(xy)).toEqual([[0, 0], [1, 0], [0, 1], [1, 1]]);
  });

  it('puts two shops in one building without touching anything else', () => {
    const { byId, byCell, places } = resolvePlaces(now, [site()], fixture(shop('a'), shop('b', { bays: [28, 40] })));
    expect(places.map(p => p.id)).toEqual(['hall', 'a', 'b']);
    expect(byCell.get(380 * W + 380)).toHaveLength(3);
    const a = byId.get('a')!, b = byId.get('b')!;
    expect([a.frontage!.from, a.frontage!.to]).toEqual([[37980, 38010], [37992, 38010]]);
    expect(b.frontage!.to).toEqual([38020, 38010]);
    expect([a.host, a.site, a.outline]).toEqual(['hall', undefined, []]);
    // The building is the same with its shops and without.
    expect(resolvePlaces(now, [site()], fixture()).byId.get('hall')).toEqual(byId.get('hall'));
  });

  it('keeps shops on the same bays apart by storey', () => {
    const { byId } = resolvePlaces(now, [site()], fixture(shop('a', { storeys: [1, 1] }), shop('b', { storeys: [2, 3] })));
    expect([byId.get('a')!.frontage!.storeys, byId.get('b')!.frontage!.storeys]).toEqual([[1, 1], [2, 3]]);
    expect(byId.get('a')!.cells).toEqual(byId.get('b')!.cells);
  });

  it('turns a shop with its building, onto the squares its own bays use', () => {
    // Turned to face east on the line between two squares: one shop on each.
    const turned = site({ yaw: Math.PI / 2, centre: [38000, 38050] });
    const { byId } = resolvePlaces(now, [turned], fixture(shop('a'), shop('b', { bays: [28, 40] })));
    expect(byId.get('hall')!.cells.map(xy)).toEqual([[380, 380], [380, 381]]);
    expect([byId.get('a')!.cells.map(xy), byId.get('b')!.cells.map(xy)]).toEqual([[[380, 381]], [[380, 380]]]);
    const [x, z] = byId.get('a')!.target;
    expect(x).toBeCloseTo(38010);
    expect(z).toBeCloseTo(38064);
  });

  it('closes a shop whose building is missing, unfinished or not of its time', () => {
    const list = (sites: LandmarkSite[], s = now, h = shop('a')) => resolvePlaces(s, sites, fixture(h)).places.map(p => p.id);
    expect(list([])).toEqual([]);
    expect(list([site({ stage: 'works' })])).toEqual(['hall']);
    expect(list([site()], dated(early.state, '1984-12'))).toEqual(['hall']);
    expect(list([site()], now, shop('a', { until: '1986-01' }))).toEqual(['hall']);
    expect(list([site()])).toEqual(['hall', 'a']);
  });
});

describe('the city as it stands', () => {
  it('lists each building once, on squares it covers, wherever the save starts', () => {
    for (const x of [newSession(slice, 1), early, saved('1988-01'), last]) {
      const d = placeDirectory(x.state, slice), sites = landmarkSites(x.state, slice);
      expect(d.places.filter(p => !p.host).map(p => p.id)).toEqual(sites.map(l => l.id));
      for (const p of d.places) {
        expect(p.cells, p.id).toContain(p.cell);
        expect(new Set(p.cells).size, p.id).toBe(p.cells.length);
        for (const c of p.cells) expect(d.byCell.get(c), p.id).toContain(p);
        if (p.history) expect(parseYM(p.history.date.length === 4 ? `${p.history.date}-01` : p.history.date.slice(0, 7)), p.id).toBeLessThanOrEqual(x.state.date);
      }
      expect(placeDirectory(x.state, slice)).toBe(d);
    }
  });

  it('shows a building going up without giving away when it is finished', () => {
    const guomao = placeDirectory(early.state, slice).byId.get('guomao')!;
    expect(guomao.stage).toBe('works');
    expect(guomao.history).toBeUndefined();
    const done = placeDirectory(dated(early.state, '1986-01'), slice).byId.get('guomao')!;
    expect([done.stage, done.history?.date]).toEqual(['built', '1985-12-29']);
  });

  it('draws the station once at the edge of the board, even when its middle is outside', () => {
    const station = placeDirectory(last.state, slice).byId.get('station-1991')!;
    // 226 m long and 40 m deep, across the line between two columns of squares.
    expect(station.cells).toHaveLength(8);
    const rows = station.cells.map(c => xy(c)[1]!), col = xy(station.cell)[0]!;
    const x: Session = last, scene = sceneOf(x, slice, { layer: 'areas', guide: false, selected: null, plan: null });
    const drawn = (row: number) => deriveLiveCity(scene, slice, [col, row]).landmarks.filter(l => l.id === 'station-1991').length;
    // The board reaches 12 squares from its middle.
    expect(drawn(Math.min(...rows) - 12)).toBe(1);
    expect(drawn(Math.min(...rows) - 13)).toBe(0);
    expect(drawn(Math.max(...rows) + 12)).toBe(1);
    expect(drawn(rows[1]!)).toBe(1);
  });

  it('opens the first McDonald\u2019s in its building, on the old houses\u2019 ground and nobody else\u2019s', () => {
    const at = (date: string) => ({ ...last, state: dated(last.state, date) });
    const list = (date: string) => [...placeDirectory(at(date).state, slice).byId.keys()].filter(id => id.startsWith('guanghua'));
    expect([list('1990-06'), list('1990-07'), list('1990-10')]).toEqual([[], ['guanghua-building'], ['guanghua-building', 'guanghua-mcdonalds']]);
    const city = (date: string) => deriveLiveCity(sceneOf(at(date), slice, { layer: 'areas', guide: false, selected: null, plan: null }), slice, [386, 374]);
    const before = city('1990-06'), host = city('1990-07'), open = city('1990-10');
    const { plot, centre } = host.landmarks.find(l => l.id === 'guanghua-building')!;
    const gone = before.houses.filter(h => !host.houses.some(o => o.id === h.id));
    expect(gone.length).toBeGreaterThan(5);
    expect(gone.length).toBeLessThan(25);
    for (const h of gone) expect(h.market && Math.hypot(h.centre[0] - centre[0], h.centre[1] - centre[1]) < 45, h.id).toBe(true);
    expect(plot).toHaveLength(4);
    // The shop adds its signs and moves nothing: same houses, same plots, same building.
    expect([open.houses, open.plots]).toEqual([host.houses, host.plots]);
    const signs = open.landmarks.find(l => l.id === 'guanghua-mcdonalds')!, building = open.landmarks.find(l => l.id === 'guanghua-building')!;
    expect(building).toEqual(host.landmarks.find(l => l.id === 'guanghua-building'));
    expect([signs.centre, signs.yaw, signs.size]).toEqual([building.centre, building.yaw, undefined]);
    // Roads through the old town take the building, and its shop with it.
    const paved = dated(last.state, '1991-01');
    expect([...placeDirectory({ ...paved, roads: [...paved.roads, building.cell] }, slice).byId.keys()].filter(id => id.startsWith('guanghua'))).toEqual([]);
  });

  it('comes back the same after a save and a load', () => {
    const again = saved('1992-01');
    expect(placeDirectory(again.state, slice).places).toEqual(placeDirectory(last.state, slice).places);
  });
});
