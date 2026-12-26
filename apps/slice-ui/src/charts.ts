/**
 * Lightweight inline SVG charts, segmented bars, and gauges for the HUD drawers.
 * Pure functions from sim-derived numbers and localized strings to HTML strings.
 * Strict language purity: never emit English Latin words (>= 2 letters) in zh mode
 * except shared unit abbreviations (kW, GDP, USD).
 */
import type { Lang } from './lang.js';
import type { L } from './strings.js';
import { num, pct } from './views.js';

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ESC[c]!);
const pick = (l: L, lang: Lang) => (lang === 'zh' ? l.zh : l.en);

/** Compact axis number that never leaks English letters into Chinese mode. */
export function compactAxis(n: number, lang: Lang, money = false): string {
  const sign = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  const pre = money ? '¥' : '';
  if (lang === 'zh') {
    if (abs >= 1e8) return `${sign}${pre}${(abs / 1e8).toFixed(1)}亿`;
    if (abs >= 1e4) return `${sign}${pre}${(abs / 1e4).toFixed(abs >= 1e6 ? 0 : 1)}万`;
    return `${sign}${pre}${num(abs)}`;
  }
  if (abs >= 1e6) return `${sign}${pre}${(abs / 1e6).toFixed(abs >= 1e7 ? 0 : 1)}M`;
  if (abs >= 1e3) return `${sign}${pre}${(abs / 1e3).toFixed(abs >= 1e5 ? 0 : 1)}k`;
  return `${sign}${pre}${num(abs)}`;
}

export interface LineSeries {
  label: L;
  values: readonly number[];
  color: string;
  dashed?: boolean;
  fill?: boolean;
}

/**
 * Dual-line (or single-line) SVG trend chart over the last `windowMonths` entries of history.
 * Returns '' when fewer than 2 points exist so turn-0 drawers stay clean.
 */
export function trendChart(
  series: readonly LineSeries[],
  lang: Lang,
  opts: { title: L; money?: boolean; windowMonths?: number; months?: readonly number[] },
): string {
  const win = opts.windowMonths ?? 36;
  const trimmed = series.map((s) => ({ ...s, data: s.values.slice(-win) }));
  const len = Math.max(...trimmed.map((s) => s.data.length), 0);
  if (len < 2) return '';

  const all = trimmed.flatMap((s) => s.data);
  const rawMax = Math.max(...all, 0);
  const rawMin = Math.min(...all, 0);
  const span = Math.max(1, rawMax - rawMin);
  const padTop = rawMax + span * 0.08;
  const padBot = rawMin < 0 ? rawMin - span * 0.06 : 0;
  const range = Math.max(1, padTop - padBot);

  const W = 336, H = 86, Lpad = 4, Rpad = 4, Tpad = 6, Bpad = 6;
  const plotW = W - Lpad - Rpad, plotH = H - Tpad - Bpad;
  const xAt = (i: number, n: number) => Lpad + (n <= 1 ? 0 : (i / (n - 1)) * plotW);
  const yAt = (v: number) => Tpad + (1 - (v - padBot) / range) * plotH;

  const gridYs = [0, 0.5, 1].map((f) => Tpad + f * plotH);
  const zeroY = padBot < 0 && padTop > 0 ? yAt(0) : undefined;

  const paths = trimmed.map((s) => {
    const pts = s.data.map((v, i) => `${xAt(i, s.data.length).toFixed(1)},${yAt(v).toFixed(1)}`);
    const poly = `<polyline fill="none" stroke="${s.color}" stroke-width="1.9"${s.dashed ? ' stroke-dasharray="4 2.5"' : ''} points="${pts.join(' ')}"/>`;
    if (!s.fill) return poly;
    const baseY = yAt(Math.max(0, padBot)).toFixed(1);
    const areaPts = `${xAt(0, s.data.length).toFixed(1)},${baseY} ${pts.join(' ')} ${xAt(s.data.length - 1, s.data.length).toFixed(1)},${baseY}`;
    return `<polygon fill="${s.color}" fill-opacity="0.11" points="${areaPts}"/>${poly}`;
  }).join('');

  const legend = trimmed.map((s) => {
    const lastVal = s.data[s.data.length - 1] ?? 0;
    return `<span class="chart-leg"><i style="background:${s.color}${s.dashed ? ';opacity:.75' : ''}"></i>${esc(pick(s.label, lang))} <b>${esc(compactAxis(lastVal, lang, opts.money))}</b></span>`;
  }).join('');

  const firstYm = opts.months?.slice(-win)[0];
  const lastYm = opts.months?.slice(-win).at(-1);
  const spanLabel = firstYm !== undefined && lastYm !== undefined
    ? `${Math.floor(firstYm / 12)}–${Math.floor(lastYm / 12)}`
    : '';

  return `<div class="chart-box">
    <div class="chart-head"><span class="chart-title">${esc(pick(opts.title, lang))}</span><span class="muted">${esc(compactAxis(rawMax, lang, opts.money))}${spanLabel ? ` · ${esc(spanLabel)}` : ''}</span></div>
    <div class="chart-legs">${legend}</div>
    <svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(pick(opts.title, lang))}">
      ${gridYs.map((y) => `<line x1="${Lpad}" y1="${y.toFixed(1)}" x2="${W - Rpad}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.13" stroke-width="1"/>`).join('')}
      ${zeroY !== undefined ? `<line x1="${Lpad}" y1="${zeroY.toFixed(1)}" x2="${W - Rpad}" y2="${zeroY.toFixed(1)}" stroke="currentColor" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="2 2"/>` : ''}
      ${paths}
    </svg>
  </div>`;
}

export interface BarSegment {
  label: L;
  value: number;
  color: string;
  text?: string;
}

/** Proportional horizontal stacked bar with a compact legend underneath. */
export function stackedBar(
  segments: readonly BarSegment[],
  lang: Lang,
  opts?: { title?: L; showPct?: boolean; money?: boolean },
): string {
  const active = segments.filter((s) => s.value > 0);
  const total = active.reduce((a, s) => a + s.value, 0);
  if (total <= 0) return '';
  const bars = active.map((s) => {
    const w = (100 * s.value) / total;
    const tip = `${pick(s.label, lang)}: ${s.text ?? (opts?.showPct ? pct(s.value / total) : compactAxis(s.value, lang, opts?.money))}`;
    return `<span class="sbar-seg" style="width:${w.toFixed(2)}%;background:${s.color}" title="${esc(tip)}"></span>`;
  }).join('');
  const legs = active.map((s) => {
    const val = s.text ?? (opts?.showPct ? pct(s.value / total) : compactAxis(s.value, lang, opts?.money));
    return `<span class="chart-leg"><i style="background:${s.color}"></i>${esc(pick(s.label, lang))} <b>${esc(val)}</b></span>`;
  }).join('');
  return `<div class="chart-box">
    ${opts?.title ? `<div class="chart-head"><span class="chart-title">${esc(pick(opts.title, lang))}</span></div>` : ''}
    <div class="sbar">${bars}</div>
    <div class="chart-legs">${legs}</div>
  </div>`;
}

/** Power supply vs. sited demand meter with import line ceiling callout. */
export function powerGauge(
  pw: { local: number; imported: number; onOrder: number; stations: number; sited: number },
  maxImportKw: number,
  lang: Lang,
  labels: { local: L; imported: L; stations: L; onOrder: L; demand: L; cap: L },
): string {
  const supply = pw.local + pw.imported + pw.stations;
  const totalWithOrder = supply + pw.onOrder;
  const scale = Math.max(1, totalWithOrder, pw.sited);
  const wOf = (n: number) => `${((100 * Math.max(0, n)) / scale).toFixed(2)}%`;
  const demandLeft = `${Math.min(100, (100 * pw.sited) / scale).toFixed(1)}%`;
  const deficit = pw.sited > supply;
  const usedImport = pw.imported + pw.onOrder;

  return `<div class="chart-box power-gauge">
    <div class="chart-head">
      <span class="chart-title">${esc(num(supply))} / ${esc(num(pw.sited))} kW</span>
      <span class="${deficit ? 'down' : 'up'}">${esc(pick(labels.cap, lang))} ${esc(num(usedImport))} / ${esc(num(maxImportKw))} kW</span>
    </div>
    <div class="sbar gauge-bar">
      ${pw.local > 0 ? `<span class="sbar-seg" style="width:${wOf(pw.local)};background:#5d7f5a" title="${esc(pick(labels.local, lang))}: ${num(pw.local)} kW"></span>` : ''}
      ${pw.imported > 0 ? `<span class="sbar-seg" style="width:${wOf(pw.imported)};background:#3c6e9c" title="${esc(pick(labels.imported, lang))}: ${num(pw.imported)} kW"></span>` : ''}
      ${pw.stations > 0 ? `<span class="sbar-seg" style="width:${wOf(pw.stations)};background:#b97c2e" title="${esc(pick(labels.stations, lang))}: ${num(pw.stations)} kW"></span>` : ''}
      ${pw.onOrder > 0 ? `<span class="sbar-seg sbar-striped" style="width:${wOf(pw.onOrder)};background:#7ba4c7" title="${esc(pick(labels.onOrder, lang))}: ${num(pw.onOrder)} kW"></span>` : ''}
      ${pw.sited > 0 ? `<b class="gauge-mark" style="left:${demandLeft}" title="${esc(pick(labels.demand, lang))}: ${num(pw.sited)} kW"></b>` : ''}
    </div>
    <div class="chart-legs">
      <span class="chart-leg"><i style="background:#5d7f5a"></i>${esc(pick(labels.local, lang))} <b>${num(pw.local)}</b></span>
      <span class="chart-leg"><i style="background:#3c6e9c"></i>${esc(pick(labels.imported, lang))} <b>${num(pw.imported)}</b></span>
      ${pw.stations > 0 ? `<span class="chart-leg"><i style="background:#b97c2e"></i>${esc(pick(labels.stations, lang))} <b>${num(pw.stations)}</b></span>` : ''}
      ${pw.onOrder > 0 ? `<span class="chart-leg"><i style="background:#7ba4c7"></i>${esc(pick(labels.onOrder, lang))} <b>+${num(pw.onOrder)}</b></span>` : ''}
    </div>
  </div>`;
}

/** Annual review projected score meter with pass-mark tick. */
export function reviewGauge(score: number, passMark: number, lang: Lang, labels: { projected: L; passMark: L }): string {
  const clamped = Math.max(0, Math.min(1, score));
  const mark = Math.max(0, Math.min(1, passMark));
  const ok = score >= passMark;
  return `<div class="chart-box review-gauge">
    <div class="chart-head">
      <span class="chart-title">${esc(pick(labels.projected, lang))} <b class="${ok ? 'up' : 'down'}">${score.toFixed(2)}</b></span>
      <span class="muted">${esc(pick(labels.passMark, lang))} ${passMark.toFixed(2)}</span>
    </div>
    <div class="sbar gauge-bar">
      <span class="sbar-seg" style="width:${(clamped * 100).toFixed(1)}%;background:${ok ? '#4c7c48' : '#b23b2c'}"></span>
      <b class="gauge-mark" style="left:${(mark * 100).toFixed(1)}%"></b>
    </div>
  </div>`;
}
