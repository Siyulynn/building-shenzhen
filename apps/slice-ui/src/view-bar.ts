import type { Lang } from './lang.js';
import type { XY } from './tools.js';

/** A suspended plan lives in this panel, not in the tooltip that follows the mouse. */
export function viewBar(lang: Lang, city: boolean, loading: boolean, failed: boolean, focus: XY | null,
  review: string | null): string {
  const t = (en: string, zh: string) => lang === 'zh' ? zh : en;
  const toggle = loading ? t('Cancel loading', '取消加载') : city ? t('2D plan', '二维规划') : t('3D city', '三维城市');
  const jump = focus ? `<button data-act="jump">${t('Locate', '定位')} ${focus.join(',')}</button>` : '';
  const zoom = city ? `<span class="zoom"><button data-act="mapZoomOut" aria-label="${t('Zoom out', '缩小')}">−</button>
    <button data-act="mapZoomIn" aria-label="${t('Zoom in', '放大')}">+</button></span>` : '';
  const status = loading ? t('Opening city…', '正在打开城市…')
    : failed ? t('3D unavailable. Continue on the plan or retry.', '三维视图不可用。请继续使用规划图或重试。')
    : city ? t('Scenery, buildings and activity are illustrative. Select a cell for records.', '地貌、建筑和活动均为示意。点选网格查看记录。')
    : !focus ? t('Select a cell or press V while drawing.', '点选网格，或在绘制时按 V。') : '';
  const legend = city ? `<div class="street-key">
    <span>${t('Built', '已建')}</span><span>${t('In progress', '在建')}</span><span>${t('Queued', '待提交')}</span></div>
    <div class="city-note">${t('Right-drag to pan · Scroll to zoom', '右键拖动平移 · 滚轮缩放')}</div>
    <div class="city-note credit">${t('Relief: modern heights, low hills raised', '地形：现代高程，低丘已夸张')}. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</div>` : '';
  return `<div class="viewbar">
    <button data-act="switchView" aria-keyshortcuts="V" ${!city && !focus && !loading ? 'disabled' : ''}>${toggle} · V</button>${jump}${zoom}</div>
    ${status ? `<div role="status" class="${failed ? 'err' : 'city-note'}">${status}</div>` : ''}
    ${review === null ? legend : ''}
    ${review === null ? '' : `<section class="city-draft"><header><b>${t('Draft on hold', '草案已暂停')}</b>
      <div><button class="go" data-act="finishDraft">${t('Finish', '完成')}</button>
      <button data-act="cancelDraft">${t('Cancel', '取消')} · Esc</button></div></header>${review}</section>`}`;
}
