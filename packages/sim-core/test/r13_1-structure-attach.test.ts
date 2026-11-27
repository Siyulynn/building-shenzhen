/** R13.1: a structure order that stalled for want of a road attaches to a road built beside it later. */
import { describe, expect, it } from 'vitest';
import { constructionFinance, orderMonth, parseYM, takeConstructionLoan, type WorksOrder } from '../src/index.js';
import { initial, slice } from './fixtures.js';

const neighbours = (cell: number, width: number, height: number): number[] => {
  const x = cell % width, out: number[] = [];
  if (x > 0) out.push(cell - 1);
  if (x + 1 < width) out.push(cell + 1);
  if (cell >= width) out.push(cell - width);
  if (cell < width * (height - 1)) out.push(cell + width);
  return out;
};

describe('R13.1 — a later road unblocks a waiting structure', () => {
  it('attaches to a four-neighbour road and lets the order use crews again', () => {
    const wc = { params: slice.params, works: slice.params.works!, network: slice.startNetwork };
    const s = initial(), W = s.grid.width, H = s.grid.height;
    const startRoads = new Set(slice.startNetwork.routes.filter((r) => r.kind === 'road').flatMap((r) => r.cells));
    const zoned = new Set(s.zones.flatMap((z) => z.runs.flatMap(([y, x0, x1]) => Array.from({ length: x1 - x0 + 1 }, (_, k) => y * W + x0 + k))));
    const playable = (c: number) => s.areas.some((a) => a.access === 'playable' && a.cells.includes(c));
    let cell: number | undefined, attach: number | undefined;
    for (const a of s.areas.filter((x) => x.access === 'playable')) {
      for (const c of a.cells) {
        if (startRoads.has(c) || zoned.has(c)) continue;
        const free = neighbours(c, W, H).find((n) => !startRoads.has(n) && playable(n));
        if (free !== undefined) { cell = c; attach = free; break; }
      }
      if (cell !== undefined) break;
    }
    expect(cell).toBeDefined();
    expect(attach).toBeDefined();

    const units = slice.params.works!.structures.power_station.units;
    const order: WorksOrder = {
      id: 901, kind: 'structure', priority: 'normal', paused: false, committed: s.date, stage: 'working',
      unitsTotal: units, unitsDone: 0, budget: 1_500_000, spent: 0,
      placement: { kind: 'power_station', cell: cell!, attach: attach!, capacity: 6_000 },
    };
    s.worksOrders = [order];
    expect(orderMonth(s, wc).usable(order)).toBe(0);
    expect(order.placement!.attach).toBe(attach);

    // a road is built on the neighbouring cell later: the next month's pass attaches and works
    s.roads = [attach!];
    expect(orderMonth(s, wc).usable(order)).toBeGreaterThan(0);
    expect(order.placement!.attach).toBe(attach);
  });
});

describe('R13.1 — the verdict bank-share window', () => {
  it('includes a credit draw taken in 1982-01, the first month of the trailing two years', () => {
    const s = initial();
    s.date = parseYM('1982-01');
    s.fiscal.regime = 'regime.contracting_1980s';
    takeConstructionLoan(s, 300_000, { rateMonth: 0.005, graceMonths: 18, termMonths: 60 }, 'line');
    s.fiscal.ledger.push({ date: parseYM('1982-06'), type: 'project', account: 'general', amount: -600_000, ref: 'test' });
    const lastMonth = parseYM('1983-12');
    const fin = constructionFinance(s, lastMonth - 23, lastMonth);
    expect(lastMonth - 23).toBe(parseYM('1982-01'));
    expect(fin.line).toBe(300_000);
    expect(fin.total).toBe(600_000);
    expect(fin.share).toBeCloseTo(0.5, 6);
  });
});
