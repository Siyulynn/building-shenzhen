import type { Lang } from './lang.js';
import {
  CROWD_STYLES, CROWD_STYLE_LABEL, DEFAULT_CROWD_STYLE, TRIP_COLOUR, type CrowdStyle,
} from './street-colours.js';
import { TRIP } from './strings.js';
import type { XY } from './tools.js';

/** A suspended plan lives in this panel, not in the tooltip that follows the mouse. */
export function viewBar(lang: Lang, city: boolean, loading: boolean, failed: boolean, focus: XY | null,
  review: string | null, moving = false, crowdStyle: CrowdStyle = DEFAULT_CROWD_STYLE, modern = false): string {
  const t = (en: string, zh: string) => lang === 'zh' ? zh : en;
  const toggle = loading ? t('Cancel loading', '取消加载') : city ? t('2D plan', '二维规划') : t('3D city', '三维城市');
  const jump = focus ? `<button data-act="jump">${t('Locate', '定位')} ${focus.join(',')}</button>` : '';
  const zoom = `<div class="atlas-zoom"><button data-act="mapZoomIn" aria-label="${t('Zoom in', '放大')}">+</button>
    <button data-act="mapZoomOut" aria-label="${t('Zoom out', '缩小')}">−</button></div>`;
  const status = loading ? t('Opening city…', '正在打开城市…')
    : failed ? t('3D unavailable. Continue on the plan or retry.', '三维视图不可用。请继续使用规划图或重试。')
    : '';
  const styleButtons = CROWD_STYLES.map((st) =>
    `<button data-act="crowdStyle" data-style="${st}" aria-pressed="${st === crowdStyle}">${CROWD_STYLE_LABEL[st][lang]}</button>`).join('');
  const legend = city ? `<details class="atlas-key"><summary>${t('☷ Key', '☷ 图例')}</summary><section>
    <div class="city-note">${t('Scenery, buildings and activity are illustrative. Select a cell for records.', '地貌、建筑和活动均为示意。点选网格查看记录。')}</div>
    <div class="street-key">
    <span>${t('Built', '已建')}</span><span>${t('In progress', '在建')}</span><span>${t('Queued', '待提交')}</span></div>
    ${moving ? `<div class="city-note">${t('People and vehicles: last month’s rush hour', '街上的人和车：上月高峰')}</div>
    <div class="crowd-styles" role="group" aria-label="${t('Street life style', '街景样式')}">${styleButtons}</div>
    ${crowdStyle === 'lens' ? `<div class="trip-key">${(Object.keys(TRIP_COLOUR) as (keyof typeof TRIP_COLOUR)[]).map((k) =>
      `<span><i style="background:${TRIP_COLOUR[k]}"></i>${TRIP[k]![lang]}</span>`).join('')}</div>` : ''}` : ''}
    <div class="city-note">${t('Right-drag to pan · Scroll to zoom', '右键拖动平移 · 滚轮缩放')}</div>
    <div class="city-note">${t('Relief: modern heights, low hills raised', '地形：现代高程，低丘已夸张')}</div></section></details>` : '';
  return `<div class="viewbar">
    ${jump}
    <div class="camera-pair"><button ${city || loading ? 'data-act="switchView" aria-keyshortcuts="V"' : 'disabled'} aria-pressed="${!city}">${loading ? toggle : '2D'}</button>
      <button ${city || loading ? 'disabled' : 'data-act="switchView" aria-keyshortcuts="V"'} aria-pressed="${city}">3D · V</button></div></div>
    ${zoom}
    <div class="atlas-credit">${city || modern ? '' : t('Water', '水域') + ' · USGS Landsat 3 MSS ⸱ '}Produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.${modern ? ' ⸱ © OpenStreetMap contributors (ODbL) · Overture Maps · Shi et al. 2023 (CC BY 4.0)' : ''}</div>
    ${status ? `<div role="status" class="atlas-status ${failed ? 'err' : 'city-note'}">${status}</div>` : ''}
    ${review === null ? legend : ''}
    ${review === null ? '' : `<section class="city-draft"><header><b>${t('Draft on hold', '草案已暂停')}</b>
      <div><button class="go" data-act="finishDraft">${t('Finish', '完成')}</button>
      <button data-act="cancelDraft">${t('Cancel', '取消')} · Esc</button></div></header>${review}</section>`}`;
}
