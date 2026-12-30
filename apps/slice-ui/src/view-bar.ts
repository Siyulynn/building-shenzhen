import type { ResolvedPresentation } from './campaign-presentation.js';
import type { Lang } from './lang.js';
import { pick } from './lang.js';
import {
  CROWD_STYLES, CROWD_STYLE_LABEL, DEFAULT_CROWD_STYLE, TRIP_COLOUR, type CrowdStyle,
} from './street-colours.js';
import { CITY_VIEW, OVERLAYS, PLACES, TRIP } from './strings.js';
import type { XY } from './tools.js';

export interface CityBarOptions {
  presentation?: ResolvedPresentation;
  layerSelect?: string;
  planningLegend?: string;
  showHint?: boolean;
  /** The register of named places is open. */
  placesOpen?: boolean;
  /** The 2025 reference city is on show. */
  modern?: boolean;
}

const REASON_KEY = {
  tool: 'reasonTool',
  draft: 'reasonDraft',
  lesson: 'reasonLesson',
  inspector: 'reasonInspector',
} as const;

/** A suspended plan lives in this panel, not in the tooltip that follows the mouse. */
export function viewBar(lang: Lang, city: boolean, loading: boolean, failed: boolean, focus: XY | null,
  review: string | null, moving = false, crowdStyle: CrowdStyle = DEFAULT_CROWD_STYLE,
  opts: CityBarOptions = {}): string {
  const t = (en: string, zh: string) => lang === 'zh' ? zh : en;
  const p = opts.presentation, modern = !!opts.modern;
  const toggle = loading ? t('Cancel loading', '取消加载') : city ? t('2D plan', '二维规划') : t('3D city', '三维城市');
  const jump = focus ? `<button data-act="jump">${t('Locate', '定位')} ${focus.join(',')}</button>` : '';
  const zoom = `<div class="atlas-zoom"><button data-act="mapZoomIn" aria-label="${t('Zoom in', '放大')}">+</button>
    <button data-act="mapZoomOut" aria-label="${t('Zoom out', '缩小')}">−</button></div>`;
  const status = loading ? t('Opening city…', '正在打开城市…')
    : failed ? t('3D unavailable. Continue on the plan or retry.', '三维视图不可用。请继续使用规划图或重试。')
    : '';
  const reason = p?.forced && p.reason ? pick(CITY_VIEW[REASON_KEY[p.reason]], lang) : '';
  const modePair = city && !loading && !failed && p ? `<div class="city-view-pair" role="group" aria-label="${pick(CITY_VIEW.group, lang)}">
    <button type="button" data-act="cityView" data-view="city" aria-pressed="${p.mode === 'city'}"${p.disabled === 'city' ? ' disabled' : ''}${reason && p.disabled === 'city' ? ` title="${reason}"` : ''}>${pick(CITY_VIEW.city, lang)}</button>
    <button type="button" data-act="cityView" data-view="planning" aria-pressed="${p.mode === 'planning'}"${p.disabled === 'planning' ? ' disabled' : ''}>${pick(CITY_VIEW.planning, lang)}</button>
    ${reason ? `<span class="view-reason" role="status">${reason}</span>` : ''}
  </div>` : '';
  const hint = city && !loading && !failed && opts.showHint && !p?.forced && review === null
    ? `<div role="status" class="atlas-status city-note city-hint"><span>${pick(CITY_VIEW.hint, lang)}</span>
      <button type="button" data-act="dismissCityHint">${pick(CITY_VIEW.dismissHint, lang)}</button></div>`
    : '';
  const styleButtons = CROWD_STYLES.map((st) =>
    `<button data-act="crowdStyle" data-style="${st}" aria-pressed="${st === crowdStyle}">${CROWD_STYLE_LABEL[st][lang]}</button>`).join('');
  const layerLabel = p?.mode === 'planning'
    ? (p.showZones ? pick(CITY_VIEW.planning, lang) : pick(OVERLAYS[p.layer] ?? CITY_VIEW.planning, lang))
    : '';
  const legend = city ? `<details class="atlas-key"><summary>${t('☷ Key', '☷ 图例')}${layerLabel ? ` · ${layerLabel}` : ''}</summary><section>
    ${opts.layerSelect ?? ''}
    ${p?.mode === 'planning' && opts.planningLegend ? opts.planningLegend : ''}
    <div class="city-note">${t('Scenery, buildings and activity are illustrative. Select a cell for records.', '地貌、建筑和活动均为示意。点选网格查看记录。')}</div>
    <div class="street-key">
    <span>${t('Built', '已建')}</span><span>${t('In progress', '在建')}</span><span>${t('Queued', '待提交')}</span></div>
    ${moving ? `<div class="city-note">${t('People and vehicles: last month’s rush hour', '街上的人和车：上月高峰')}</div>
    <div class="crowd-styles" role="group" aria-label="${t('Street life style', '街景样式')}">${styleButtons}</div>
    ${crowdStyle === 'lens' ? `<div class="trip-key">${(Object.keys(TRIP_COLOUR) as (keyof typeof TRIP_COLOUR)[]).map((k) =>
      `<span><i style="background:${TRIP_COLOUR[k]}"></i>${TRIP[k]![lang]}</span>`).join('')}</div>` : ''}` : ''}
    <div class="city-note">${t('Right-drag to pan · Scroll to zoom', '右键拖动平移 · 滚轮缩放')}</div>
    <div class="city-note">${t('Keys: WASD or arrows to pan · + and − to zoom', '键盘：WASD或方向键平移 · +、−缩放')}</div>
    <div class="city-note">${t('Relief: modern heights, low hills raised', '地形：现代高程，低丘已夸张')}</div></section></details>` : '';
  return `<div class="viewbar">
    ${jump}
    ${modePair}
    <div class="camera-pair"><button ${city || loading ? 'data-act="switchView" aria-keyshortcuts="V"' : 'disabled'} aria-pressed="${!city}">${loading ? toggle : '2D'}</button>
      <button ${city || loading ? 'disabled' : 'data-act="switchView" aria-keyshortcuts="V"'} aria-pressed="${city}">3D · V</button></div>
    ${modern || review !== null ? '' : `<div class="camera-pair"><button data-act="drawer" data-drawer="places" aria-pressed="${!!opts.placesOpen}">${pick(PLACES.register, lang)}</button></div>`}</div>
    ${zoom}
    <div class="atlas-credit">${city || modern ? '' : t('Water', '水域') + ' · USGS Landsat 3 MSS ⸱ '}Produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.${modern ? ' ⸱ © OpenStreetMap contributors (ODbL) · Overture Maps · Shi et al. 2023 (CC BY 4.0)' : ''}</div>
    ${status ? `<div role="status" class="atlas-status ${failed ? 'err' : 'city-note'}">${status}</div>` : hint}
    ${review === null ? legend : ''}
    ${review === null ? '' : `<section class="city-draft"><header><b>${t('Draft on hold', '草案已暂停')}</b>
      <div><button class="go" data-act="finishDraft">${t('Finish', '完成')}</button>
      <button data-act="cancelDraft">${t('Cancel', '取消')} · Esc</button></div></header>${review}</section>`}`;
}
