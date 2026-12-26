import type { History } from './landmark-sites.js';
import { pick, type Lang } from './lang.js';
import { placeDirectory, type Directory, type Place } from './places.js';
import { esc, type View } from './render.js';
import * as S from './strings.js';
import type { L } from './strings.js';
import { areaName } from './views.js';

// Named places in the square's panel and in the city register (docs/design/systems/campaign-landmarks.md).

/** The register's own state: what is typed and picked, and where it was opened from. */
export interface PlacesUi {
  query: string; area?: number; kind?: string;
  /** The row asked for from a square. It shows even when the filters would hide it. */
  focus?: string;
  /** The square's panel to go back to. */
  from?: { x: number; y: number; scroll: number; id: string };
  /** A place that was gone by the time the player asked to see it. */
  gone?: L;
}
export const NO_FILTERS: PlacesUi = { query: '' };

const P = S.PLACES;
const area = (v: View, id: number): L => (id ? areaName(v.x.state, id) : P.elsewhere);
const label = (p: Place) => S.place(p.name);
const where = (v: View, p: Place) => `${p.cell % v.x.state.grid.width},${Math.floor(p.cell / v.x.state.grid.width)}`;

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** The real date, no finer than the source gives it. */
export function historyLine(h: History, lang: Lang): string {
  const [y, m, d] = h.date.split('-').map(Number) as [number, number?, number?], what = pick(P[h.event], lang);
  const when = lang === 'zh' ? `${y}年${m ? `${m}月` : ''}${d ? `${d}日` : ''}` : [d, m && EN_MONTHS[m - 1], y].filter(Boolean).join(' ');
  return lang === 'zh' ? `${when}${what}` : `${what} ${when}`;
}

function facts(v: View, p: Place): string {
  const t = (l: L) => esc(pick(l, v.lang));
  return `<div class="muted">${t(P.kinds[p.kind])} · ${t(p.stage === 'works' ? P.works : P.shown)}</div>
    ${p.history ? `<div class="muted">${t(P.history)} · ${esc(historyLine(p.history, v.lang))}</div>` : ''}`;
}

/** The square's list. '' when nothing named stands on it. A building seen only through its tenant is named, not counted. */
export function renderNamedPlaces(v: View, cell: number, { byCell, byId }: Directory = placeDirectory(v.x.state, v.slice)): string {
  const here = byCell.get(cell) ?? [];
  if (!here.length) return '';
  const t = (l: L) => esc(pick(l, v.lang)), on = new Set(here.map(p => p.id));
  const item = (p: Place) => `<li><b>${t(label(p))}</b>${p.host && !on.has(p.host) ? `<div class="muted">${t(P.inside)} ${t(label(byId.get(p.host)!))}</div>` : ''}${facts(v, p)}
    <button class="quiet" data-act="placeRegister" data-id="${esc(p.id)}">${t(P.viewInRegister)}</button></li>`;
  const tenants = (id: string) => here.filter(p => p.host === id).map(item).join('');
  return `<details class="places" data-key="places"><summary>${t(P.named)} · ${here.length}</summary><ul>${here.filter(p => !p.host || !on.has(p.host)).map(p => {
    const inside = tenants(p.id);
    return inside ? item(p).replace(/<\/li>$/, `<ul>${inside}</ul></li>`) : item(p);
  }).join('')}</ul></details>`;
}

const plain = (s: string) => s.normalize('NFKC').toLocaleLowerCase('en').trim();
/** The rows to show: filtered in either language, by area, then by name in the player's language, then by ID. */
export function placeRows(v: View, ui: PlacesUi): Place[] {
  const { places } = placeDirectory(v.x.state, v.slice), q = plain(ui.query), order = new Intl.Collator(v.lang === 'zh' ? 'zh-Hans' : 'en');
  return places.filter(p => p.id === ui.focus || ((!q || plain(p.name.zh).includes(q) || plain(p.name.en).includes(q))
    && (ui.area === undefined || p.area === ui.area) && (!ui.kind || p.kind === ui.kind)))
    // Land outside every area comes last.
    .sort((a, b) => (a.area || Infinity) - (b.area || Infinity) || 0
      || order.compare(pick(a.name, v.lang), pick(b.name, v.lang)) || (a.id < b.id ? -1 : 1));
}

export function renderPlaceRows(v: View): string {
  const ui = v.ui.places, t = (l: L) => esc(pick(l, v.lang)), { byId, places } = placeDirectory(v.x.state, v.slice), rows = placeRows(v, ui);
  const filtered = ui.query.trim() || ui.area !== undefined || ui.kind;
  const clear = filtered ? `<button class="quiet" data-act="placesClear">${t(P.clear)}</button>` : '';
  if (!rows.length) return `<p class="muted">${t(places.length ? P.noMatch : P.none)}</p>${clear}`;
  let last: number | undefined;
  return `<div class="muted" role="status">${rows.length} / ${places.length} ${clear}</div>${rows.map(p => {
    const head = p.area === last ? '' : `<h3>${t(area(v, p.area))}</h3>`;
    last = p.area;
    return `${head}<div class="card place${p.id === ui.focus ? ' sel' : ''}" data-place="${esc(p.id)}" tabindex="-1"><b>${t(label(p))}</b>
      ${p.host ? `<div class="muted">${t(P.inside)} ${t(label(byId.get(p.host)!))}</div>` : ''}${facts(v, p)}
      <button data-act="placeLocate" data-id="${esc(p.id)}" aria-label="${esc(`${pick(P.locate, v.lang)} ${pick(label(p), v.lang)}`)}" ${v.placesHeld ? 'disabled aria-describedby="places-held"' : ''}>${t(P.locate)} ${where(v, p)}</button></div>`;
  }).join('')}`;
}

export function drawerPlaces(v: View): string {
  const ui = v.ui.places, t = (l: L) => esc(pick(l, v.lang)), { places } = placeDirectory(v.x.state, v.slice);
  const areas = [...new Set([...places.map(p => p.area), ...(ui.area === undefined ? [] : [ui.area])])].sort((a, b) => (a || Infinity) - (b || Infinity));
  const kinds = (Object.keys(P.kinds) as (keyof typeof P.kinds)[]).filter(k => k === ui.kind || places.some(p => p.kind === k));
  const option = (value: string | number, name: L, on: boolean) => `<option value="${value}"${on ? ' selected' : ''}>${t(name)}</option>`;
  return `${ui.from ? `<button data-act="placesBack">← ${t(P.back)} ${ui.from.x},${ui.from.y}</button>` : ''}
    <div class="hint">${t(P.help)}</div>
    ${v.placesHeld ? `<div class="hint" id="places-held">${t(P.held)}</div>` : ''}${ui.gone ? `<div class="err" role="status">${t(ui.gone)}${v.lang === 'zh' ? '' : ' '}${t(P.gone)}</div>` : ''}
    <div class="place-filters"><input type="search" data-ui="placeQuery" value="${esc(ui.query)}" placeholder="${t(P.search)}" aria-label="${t(P.search)}" autocomplete="off">
      <select data-ui="placeArea" aria-label="${t(P.area)}">${option('', P.allAreas, ui.area === undefined)}${areas.map(a => option(a, area(v, a), a === ui.area)).join('')}</select>
      <select data-ui="placeKind" aria-label="${t(P.kind)}">${option('', P.allKinds, !ui.kind)}${kinds.map(k => option(k, P.kinds[k], k === ui.kind)).join('')}</select></div>
    <div id="placeRows">${renderPlaceRows(v)}</div>`;
}
