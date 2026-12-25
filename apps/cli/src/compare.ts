/**
 * The game beside the record (docs/design/systems/drift-report.md): what a played run gives for each calibration
 * target, year by year, and how far that is from the claims. A reading, never a pass or a fail.
 */
import { loadStore, loadTargets, targetValue, type Store, type Target } from '@sz/evidence';
import { TARGET_MEASURES, asCompared, parseYM, type GameState, type MeasureUnit, type MeasuredYear, type PlayRecord, type Slice } from '@sz/sim-core';
import { chart, esc } from './report.js';
import { ROOT } from './slice.js';

/** `gap` is the game over the record, less one: -0.2 is a fifth below it. */
export interface Point { year: number; game: number; record: number; gap: number }
export interface Row { target: Target; unit: MeasureUnit; checked: boolean; from: number; points: Point[] }
export interface Comparison { rows: Row[]; unmeasured: Target[] }

const calendarYear = (s: GameState) => {
  const year = Math.floor(s.scenario.start / 12);
  if (parseYM(`${year}-01`) !== s.scenario.start) throw new Error('drift: the run must open in January, to be read by whole years');
  return year;
};

export function compare(rec: PlayRecord, slice: Slice, claims: Store['claims'] = loadStore(ROOT).claims, targets = loadTargets(ROOT)): Comparison {
  const opening = calendarYear(rec.final);
  const years = Array.from({ length: Math.floor(rec.final.history.months.length / 12) }, (_, index): MeasuredYear => {
    const states = [...rec.quarterEnds, ...(rec.quarterEnds.includes(rec.final) ? [] : [rec.final])];
    return { index, state: states[index * 4 + 3]!, quarters: states.slice(index * 4, index * 4 + 4) };
  }).filter((y) => y.state);
  const rows: Row[] = [], unmeasured: Target[] = [];
  for (const target of targets) {
    const measure = TARGET_MEASURES[target.id];
    if (!measure) { unmeasured.push(target); continue; }
    const inside = years.filter((y) => opening + y.index >= target.years[0] && opening + y.index <= target.years[1]);
    if (inside.length < (target.compare === 'level' ? 1 : 2)) continue;       // the run doesn't reach these years
    const read = inside.map((y) => targetValue(claims, target, opening + y.index));
    const record = asCompared(read.map((r) => r.value), target.compare);
    const game = asCompared(inside.map((y) => measure.of(y, slice.params)), target.compare);
    const first = target.compare === 'level' ? 0 : 1;                         // the base year is 100 on both sides
    rows.push({
      target, unit: measure.unit, from: opening + inside[0]!.index,
      // a chain's first year is only the base, and its own rise isn't used
      checked: read.slice(target.compare === 'chain' ? 1 : 0).every((r) => r.checked),
      points: inside.slice(first).map((y, i) => {
        const g = game[i + first]!, r = record[i + first]!;
        return { year: opening + y.index, game: g, record: r, gap: g / r - 1 };
      }),
    });
  }
  const size = (r: Row) => Math.abs(last(r).gap);
  return { rows: rows.sort((a, b) => size(b) - size(a)), unmeasured };
}

const last = (r: Row): Point => r.points[r.points.length - 1]!;
const worst = (r: Row): Point => r.points.reduce((a, b) => (Math.abs(b.gap) > Math.abs(a.gap) ? b : a));

const show = (unit: MeasureUnit, v: number) => unit === 'share' ? `${(100 * v).toFixed(0)}%`
  : `${unit === 'yuan' ? '¥' : ''}${v >= 100 ? Math.round(v).toLocaleString('en-US') : v.toFixed(unit === 'number' ? 1 : 0)}`;
const signed = (gap: number) => `${gap >= 0 ? '+' : '-'}${Math.abs(100 * gap).toFixed(0)}%`;
/** Plain words for a gap. The limits only pick a word and a colour; nothing passes or fails on them. */
export const wordFor = (gap: number) => Math.abs(gap) <= 0.1 ? 'close' : Math.abs(gap) <= 0.25 ? 'off' : 'far off';
const title = (r: Row) => r.target.compare === 'level' ? r.target.name.en
  : `${r.target.name.en.replace(' (previous year = 100)', '')}, ${r.from} = 100`;

/** The console's short table: the largest gap first, checked figures before the rest. */
export function driftText({ rows, unmeasured }: Comparison): string {
  const table = (rs: readonly Row[]) => {
    const cells = rs.map((r) => { const p = last(r), w = worst(r); return [title(r), String(p.year), show(r.unit, p.game),
      show(r.unit, p.record), signed(p.gap), wordFor(p.gap), `${signed(w.gap)} in ${w.year}`]; });
    const all = [['', 'year', 'game', 'record', 'gap', '', 'widest gap'], ...cells];
    const widths = all[0]!.map((_, i) => Math.max(...all.map((c) => c[i]!.length)));
    return all.map((c) => `  ${c.map((x, i) => (i === 0 || i > 4 ? x.padEnd(widths[i]!) : x.padStart(widths[i]!))).join('  ')}`.trimEnd()).join('\n');
  };
  const checked = rows.filter((r) => r.checked), rest = rows.filter((r) => !r.checked);
  return [
    ...(checked.length ? [`Against figures a person has checked:\n${table(checked)}`] : []),
    ...(rest.length ? [`Against figures nobody has checked yet:\n${table(rest)}`] : []),
    `Not measured in the game yet: ${unmeasured.length} of the ${rows.length + unmeasured.length} targets.`,
  ].join('\n\n');
}

export function driftHtml({ rows, unmeasured }: Comparison, about: string): string {
  const card = (r: Row) => {
    const scale = r.unit === 'share' ? 100 : 1, base = r.target.compare === 'level' ? [] : [100];
    const years = [...(base.length ? [r.from] : []), ...r.points.map((p) => p.year)];
    return `<section><h3>${esc(title(r))}<small>${esc(r.target.name.zh)}</small></h3>
<p><b class="${wordFor(last(r).gap).replace(' ', '')}">${signed(last(r).gap)}, ${wordFor(last(r).gap)}</b> in ${last(r).year}<span class="key"><i class="g"></i>game <i class="r"></i>record</span></p>
${chart(r.unit === 'share' ? '%' : r.unit === 'yuan' ? '¥' : '', years.map((y) => `${y}-01`), [
    { name: '', values: [...base, ...r.points.map((p) => p.record * scale)], color: '#2f5d8a' },
    { name: '', values: [...base, ...r.points.map((p) => p.game * scale)], color: '#b3372b' }])}
<table><tr><th></th>${r.points.map((p) => `<th>${p.year}</th>`).join('')}</tr>
<tr><td>Game</td>${r.points.map((p) => `<td>${show(r.unit, p.game)}</td>`).join('')}</tr>
<tr><td>Record</td>${r.points.map((p) => `<td>${show(r.unit, p.record)}</td>`).join('')}</tr>
<tr><td>Gap</td>${r.points.map((p) => `<td class="${wordFor(p.gap).replace(' ', '')}">${signed(p.gap)}</td>`).join('')}</tr></table>
<p class="note">Read in the game as ${esc(r.target.game ?? 'nothing yet')}.</p>
${r.target.caution ? `<p class="note">${esc(r.target.caution)}</p>` : ''}</section>`;
  };
  const part = (heading: string, rs: readonly Row[]) => rs.length ? `<h2>${heading}</h2><div class="cards">${rs.map(card).join('\n')}</div>` : '';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>The game beside the record</title><style>
body{font:14px/1.45 system-ui,"Noto Sans SC",sans-serif;margin:24px auto;max-width:1080px;padding:0 16px;color:#222;background:#fbfaf7}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr));gap:16px}
section{background:#fff;border:1px solid #ddd8cc;border-radius:6px;padding:12px 16px;min-width:0;overflow-x:auto}
h1{font-size:22px}h2{font-size:17px;margin-top:28px}h3{font-size:15px;margin:0}h3 small{display:block;font-weight:400;color:#666}
p{margin:6px 0}svg{max-width:100%;height:auto}table{border-collapse:collapse;font-size:12px}td,th{padding:2px 6px;text-align:right}td:first-child{text-align:left}
.key{float:right;font-size:12px}.key i{display:inline-block;width:14px;height:3px;vertical-align:middle;margin:0 3px 0 8px}.key .g{background:#b3372b}.key .r{background:#2f5d8a}
.close{color:#2d6a3e}.off{color:#8a5a00}.faroff{color:#a3271c}.note{color:#666;font-size:12px}
.t{font-size:12px}.xl{font-size:10px;text-anchor:middle}.yl{font-size:10px;text-anchor:end}.lg{font-size:11px;text-anchor:end}.ax{stroke:#888}.grid{stroke:#eee}</style></head><body>
<h1>The game beside the record</h1><p>${esc(about)} The largest gap comes first. Within 10% is close, within 25% is off, and more is far off. Nothing here passes or fails.</p>
${part('Against figures a person has checked', rows.filter((r) => r.checked))}
${part('Against figures nobody has checked yet', rows.filter((r) => !r.checked))}
<h2>Not measured in the game yet</h2><p>${unmeasured.map((t) => esc(t.name.en)).join('; ')}.</p></body></html>
`;
}
