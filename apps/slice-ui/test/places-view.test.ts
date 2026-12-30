/** The square's list and the city register (docs/design/systems/campaign-landmarks.md). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { newSession } from '../src/controller.js';
import type { Lang } from '../src/lang.js';
import { loadSlice } from '../src/load.js';
import { placeDirectory } from '../src/places.js';
import { historyLine, NO_FILTERS, placeRows, renderNamedPlaces, type PlacesUi } from '../src/places-view.js';
import { initialUi, renderDrawer, renderInspector, type View } from '../src/render.js';
import { sessionFromSave } from '../src/saves.js';

const slice = loadSlice(), root = join(__dirname, '../../..');
const last = sessionFromSave(slice, readFileSync(join(root, 'data/saves/shenzhen-1992-01-checkpoint.json'), 'utf8')).session;
const view = (lang: Lang, places: PlacesUi = NO_FILTERS, x = last, held = false): View =>
  ({ slice, x, lang, placesHeld: held, ui: { ...initialUi(slice), drawer: 'places', places } });
const found = (places: Partial<PlacesUi>, lang: Lang = 'en') => placeRows(view(lang, { ...NO_FILTERS, ...places }), { ...NO_FILTERS, ...places }).map(p => p.id);
const text = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const dir = placeDirectory(last.state, slice);

describe('the register', () => {
  it('lists every place once, by district and then by name', () => {
    const rows = placeRows(view('en'), NO_FILTERS);
    expect(rows.map(p => p.id).sort()).toEqual(dir.places.map(p => p.id).sort());
    const areas = rows.map(p => p.area || Infinity);
    expect(areas).toEqual([...areas].sort((a, b) => a - b));
    expect(rows.filter(p => p.kind === 'heritage').map(p => p.id)).toEqual(['watchtower-far', 'watchtower-near', 'watchtower-west']);
  });

  it('searches in either language whatever the screen shows, and filters by district and kind', () => {
    for (const lang of ['en', 'zh'] as const) {
      expect(found({ query: '国贸' }, lang)).toEqual(['guomao']);
      expect(found({ query: ' GUOMAO ' }, lang)).toEqual(['guomao']);
    }
    expect(found({ kind: 'heritage' })).toHaveLength(3);
    const { area } = dir.byId.get('guomao')!;
    expect(found({ area })).toContain('guomao');
    expect(found({ area }).every(id => dir.byId.get(id)!.area === area)).toBe(true);
    expect(found({ query: 'nothing like it' })).toEqual([]);
    // The row a square asked for stays, whatever the filters say.
    expect(found({ query: 'nothing like it', focus: 'guomao' })).toEqual(['guomao']);
  });

  it.each(['en', 'zh'] as const)('reads in one language, with the places’ names in both (%s)', (lang) => {
    const html = renderDrawer(view(lang));
    expect(text(html)).toContain('国贸大厦 Guomao Tower');
    expect(text(html)).toContain(lang === 'en' ? 'Completed 29 December 1985' : '1985年12月29日建成');
    expect(html).not.toMatch(/undefined|NaN|\[object/);
    const none = renderDrawer(view(lang, { query: 'zzz' }));
    expect(none).toContain('data-act="placesClear"');
    expect(text(none)).toContain(lang === 'en' ? 'No place matches.' : '没有符合条件的场所。');
  });

  it('holds Locate while a draft is open, and says why', () => {
    const html = renderDrawer(view('en', NO_FILTERS, last, true));
    expect(html.match(/data-act="placeLocate"[^>]*disabled/g)).toHaveLength(dir.places.length);
    expect(html).toContain('id="places-held"');
    expect(renderDrawer(view('en'))).not.toContain('disabled');
  });

  it('gives a date no finer than its source', () => {
    const h = { event: 'completed', claim: 'x' } as const;
    expect(historyLine({ ...h, date: '1987', precision: 'year' }, 'en')).toBe('Completed 1987');
    expect(historyLine({ ...h, date: '1988-05', precision: 'month' }, 'en')).toBe('Completed May 1988');
    expect(historyLine({ ...h, date: '1988-05', precision: 'month' }, 'zh')).toBe('1988年5月建成');
  });

  it('escapes what the player types', () => {
    expect(renderDrawer(view('en', { query: '"><img src=x>' }))).not.toContain('<img');
  });
});

describe('the square', () => {
  const W = last.state.grid.width;
  it('has no list where nothing named stands', () => {
    const cell = [...Array(W).keys()].find(c => !dir.byCell.has(c))!;
    expect(renderNamedPlaces(view('en'), cell)).toBe('');
  });

  it('counts what stands on the square, and shows one building the same on each of its squares', () => {
    const tower = dir.byId.get('watchtower-near')!, shared = dir.byCell.get(tower.cell)!;
    expect(renderNamedPlaces(view('en'), tower.cell)).toContain(`Named places · ${shared.length}<`);
    expect(shared.length).toBeGreaterThan(1);
    for (const c of dir.byId.get('grand-theatre')!.cells) {
      expect(renderNamedPlaces(view('zh'), c)).toContain('data-act="placeRegister" data-id="grand-theatre"');
    }
  });

  it('puts shops under their building, and only names a building that stands on another square', () => {
    const hall = { ...dir.byId.get('guomao')!, id: 'hall', name: { zh: '楼', en: 'Hall' }, cells: [5], cell: 5 };
    const shop = (id: string, cells: number[]) => ({ ...hall, id, name: { zh: '店', en: `Shop ${id}` }, host: 'hall', placement: 'hosted' as const, cells, cell: cells[0]! });
    const places = [hall, shop('a', [5]), shop('b', [6])];
    const made = { places, byId: new Map(places.map(p => [p.id, p])), byCell: new Map([[5, places.slice(0, 2)], [6, places.slice(2)]]) };
    const both = renderNamedPlaces(view('en'), 5, made), alone = renderNamedPlaces(view('en'), 6, made);
    expect(both).toContain('Named places · 2<');
    expect(both).toMatch(/Hall<\/b>[^]*<ul><li><b>店 Shop a<\/b>[^]*<\/li><\/ul><\/li><\/ul>/);
    expect(alone).toContain('Named places · 1<');
    expect(text(alone)).toContain('In 楼 Hall');
  });

  it('is in the panel for a square with a building and for open ground', () => {
    const at = (x: typeof last, cell: number) => renderInspector({ ...view('en', NO_FILTERS, x), ui: { ...initialUi(slice), selected: { x: cell % W, y: Math.floor(cell / W) } } });
    expect(at(last, dir.byId.get('guomao')!.cell)).toContain('data-key="places"');
    const opening = newSession(slice, 1), bridge = placeDirectory(opening.state, slice).byId.get('luohu-rail-bridge')!;
    expect(at(opening, bridge.cell)).toContain('data-key="places"');
  });
});
