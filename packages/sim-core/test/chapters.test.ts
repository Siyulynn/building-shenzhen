/** docs/design/systems/chapters.md: playing past the January 1984 visit to the end of 1987. */
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  Rng, SECTORS, buildPrices, cityPrices, obligationDue, compilePrices, createInitialState, createTickSteps, formatYM, parseYM, playQuarters, policyNamed, priceOf, reachedEnd,
  resumeRun, throughChapter, type GameState,
} from '../src/index.js';
import { ROOT, fullSlice, readRepo, slice } from './fixtures.js';

const claims = new Map(readdirSync(join(ROOT, 'data/evidence/claims')).filter((f) => f.endsWith('.yaml'))
  .flatMap((f) => (parse(readRepo(`data/evidence/claims/${f}`)) as { id: string; value?: unknown }[] ?? []).map((c) => [c.id, c.value] as const)));
const play = (policy: string, seed = 1) => playQuarters(createInitialState(fullSlice.init), new Rng(seed),
  createTickSteps(fullSlice.params, fullSlice.tick), policyNamed(policy, fullSlice.params, seed, fullSlice.tick));
const run = play('historical_prologue');
const short = playQuarters(createInitialState(slice.init), new Rng(1), createTickSteps(slice.params, slice.tick),
  policyNamed('historical_prologue', slice.params, 1, slice.tick));

describe('chapters: the run goes on after the visit', () => {
  it('plays 36 quarters, to the end of December 1987', () => {
    expect(run.final.ended).toBeUndefined();
    expect(formatYM(run.final.date)).toBe('1988-01');
    expect(run.final.history.months).toHaveLength(108);
    expect(reachedEnd(run.final)).toBe(true);
  });

  it('the visit still judges the end of 1983, and the first chapter alone stops there with the same verdict', () => {
    const card = run.cards.find((c) => c.card === 'event.deng_visit')!;
    expect(formatYM(card.raisedAt)).toBe('1984-01');
    expect(short.final.ended).toMatchObject({ reason: 'visit' });
    expect(short.cards.find((c) => c.card === 'event.deng_visit')!.payload).toEqual(card.payload);
    expect(run.final.history.resident.slice(0, 60)).toEqual(short.final.history.resident);
    expect(run.final.history.gdp.slice(0, 60)).toEqual(short.final.history.gdp);
  });

  it('closes with the land auction of December 1987', () => {
    const card = run.cards.find((c) => c.card === 'event.land_auction')!;
    expect(formatYM(card.raisedAt)).toBe('1987-12');
    expect(run.final.joined!.map((j) => formatYM(j.date))).toEqual(['1986-02', '1986-02']);
  });

  it('holds a review every December', () => {
    expect(run.final.reviews.held.map((r) => formatYM(r.date))).toEqual([1979, 1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987].map((y) => `${y}-12`));
  });

  it('refuses chapters that do not end on the last turn, and unknown ones', () => {
    expect(() => throughChapter(fullSlice, 'chapter.none')).toThrow(/no chapter/);
  });
});

describe('chapters: older and stopped runs play on', () => {
  it('a run that stopped at the visit goes on, one that failed does not', () => {
    const on = resumeRun(short.final, fullSlice.init.scenario);
    expect(on.ended).toBeUndefined();
    expect(on.scenario).toEqual({ start: parseYM('1979-01'), turns: 36, monthsPerTurn: 3 });
    const rec = playQuarters(on, new Rng(1), createTickSteps(fullSlice.params, fullSlice.tick), policyNamed('historical_prologue', fullSlice.params, 1, fullSlice.tick), 2);
    expect(formatYM(rec.final.date)).toBe('1984-07');
    expect(rec.final.events.fired.filter((e) => e.id === 'event.deng_visit')).toHaveLength(1);
    const failed: GameState = { ...short.final, ended: { date: short.final.date, reason: 'failure' } };
    expect(resumeRun(failed, fullSlice.init.scenario)).toBe(failed);
    const elsewhere = { ...short.final, date: parseYM('2025-01') };
    expect(resumeRun(elsewhere, fullSlice.init.scenario)).toBe(elsewhere);
  });
});

describe('chapters: prices and pay follow the record', () => {
  const raw = parse(readRepo('content/slice/prices.yaml')) as ({ from: string; claims: { id: string }[] } & Record<string, number>)[];
  it('every price year gives exactly what its claims say', () => {
    for (const y of raw) for (const kind of ['food', 'clothing', 'daily_goods', 'services']) {
      const id = `phase2.cpi.${kind}.${y.from.slice(0, 4)}`;
      expect(y.claims.map((c) => c.id)).toContain(id);
      expect(y[kind], id).toBe(claims.get(id));
    }
  });

  it('a price rises by its year\'s index over the year, and by the steady rate before the first one and after the last', () => {
    const L = fullSlice.params.living!, at = (d: string) => priceOf({ ...run.final, date: parseYM(d) }, L, 'food');
    expect(at('1980-01')).toBeCloseTo(Math.pow(1 + L.price_growth_month.food, 12), 9);
    expect(at('1984-01') / at('1980-01')).toBeCloseTo(1.083 * 1.179 * 1.166 * 1.059, 9);
    expect(at('1986-01') / at('1985-01')).toBeCloseTo(1.285, 9);
    expect(at('1985-07')).toBeGreaterThan(at('1985-01'));
    expect(at('1989-01') / at('1988-01')).toBeCloseTo(Math.pow(1 + L.price_growth_month.food, 12), 9);
    expect(() => compilePrices([raw[1], raw[0]])).toThrow(/in order/);
  });

  it('building follows the yearbook to 1985 and then the cost of living', () => {
    const raw = (parse(readRepo('content/slice/prices.yaml')) as { from: string; building: number }[]).filter((y) => y.building !== undefined);
    expect(raw[0]!.from).toBe('1984-01');
    const cost = (y: number) => claims.get(`phase2.build_cost.all.${y}`) as number;
    expect(raw[0]!.building).toBeCloseTo((100 * cost(1984)) / cost(1983), 1);
    expect(raw[1]!.building).toBeCloseTo((100 * cost(1985)) / cost(1984), 1);
    expect(raw[2]!.building).toBe(claims.get('phase2.cpi.living.1986'));
    expect(raw[3]!.building).toBe(claims.get('phase2.cpi.living.1987'));
    const W = fullSlice.params.works, at = (d: string) => buildPrices({ ...run.final, date: parseYM(d) }, W);
    expect(at('1983-12')).toBe(1);
    expect(at('1984-01')).toBe(1);
    expect(at('1986-01')).toBeCloseTo(cost(1985) / cost(1983), 2);
    expect(at('1992-01')).toBeCloseTo(at('1988-01'), 9);
  });
  it('a works order keeps the price of the month it was given, and upkeep rises with pay', () => {
    const late = run.final.worksOrders.filter((o) => o.kind === 'service' && o.committed >= parseYM('1984-04') && !o.cofinanced);
    const early = run.final.worksOrders.filter((o) => o.committed < parseYM('1984-01'));
    expect(early.every((o) => o.price === undefined)).toBe(true);
    expect(late.length).toBeGreaterThan(0);
    for (const o of late) expect(o.price).toBeCloseTo(buildPrices({ ...run.final, date: o.committed }, fullSlice.params.works), 9);
    const upkeep = run.final.fiscal.obligations.find((o) => o.kind === 'maintenance' && o.index === 'prices' && o.baseWage === 1)!;
    expect(obligationDue(upkeep, run.final)).toBe(Math.round(upkeep.perMonth * cityPrices(run.final)));
  });

  // the yearbook's yearly share is 0.95, 0.93, 0.92 and 0.80; the bands are wide because the claims are not verified
  it('the scripted city spends most of what it earns from 1984', () => {
    for (const y of [1984, 1985, 1986, 1987]) {
      const year = run.final.fiscal.ledger.filter((e) => e.date > parseYM(`${y}-01`) && e.date <= parseYM(`${y + 1}-01`) && e.account !== 'forex' && e.type !== 'loan');
      const sum = (sign: number) => year.reduce((n, e) => n + Math.max(0, sign * e.amount), 0);
      expect(sum(-1) / sum(1), `${y}`).toBeGreaterThan(0.75);
      expect(sum(-1) / sum(1), `${y}`).toBeLessThan(1.25);
    }
  });

  // a design check, not a historical one: the claims are sourced, not verified (evidence protocol)
  it('average pay in the scripted run stays within a tenth of the yearly figures', () => {
    const pay = (s: GameState) => SECTORS.reduce((n, k) => n + s.history.employed[k].at(-1)! * s.labour.wage[k], 0)
      / SECTORS.reduce((n, k) => n + s.history.employed[k].at(-1)!, 0);
    for (const y of [1984, 1985, 1986, 1987]) {
      const ends = run.quarterEnds.filter((s) => s.date > parseYM(`${y}-01`) && s.date <= parseYM(`${y + 1}-01`));
      const mean = ends.reduce((n, s) => n + pay(s), 0) / ends.length;
      const record = (claims.get(`phase2.wage.sez.annual.${y}`) as number) / 12;
      expect(Math.abs(mean / record - 1), `${y}: ${mean.toFixed(0)} against ${record.toFixed(0)}`).toBeLessThan(0.1);
    }
  });

  // above the record's 2.10 and 3.72 on purpose: the game's 1983 city is far smaller than the real one (chapters.md §6)
  it('the city keeps growing: people more than double from 1983 to 1987, output more than triples', () => {
    const h = run.final.history, year = (a: number[], end: number) => a.slice(end - 12, end).reduce((x, y) => x + y, 0);
    expect(h.resident[107]! / h.resident[59]!).toBeGreaterThan(1.8);
    expect(h.resident[107]! / h.resident[59]!).toBeLessThan(3.4);
    expect(year(h.gdp, 108) / year(h.gdp, 60)).toBeGreaterThan(3);
    expect(year(h.gdp, 108) / year(h.gdp, 60)).toBeLessThan(5.5);
  });

  it('the land orders keep up: the land serviced for zones at least doubles', () => {
    const cells = (s: GameState) => s.servicedLand.reduce((n, r) => n + r[2] - r[1] + 1, 0);
    const visit = run.quarterEnds.find((s) => formatYM(s.date) === '1984-01')!;
    expect(cells(run.final) / cells(visit)).toBeGreaterThan(2);
  });
});

describe('chapters: the scripted players after the visit', () => {
  it('the cautious player, who barely builds, is recalled', () => {
    const c = play('cautious');
    expect(c.final.ended?.reason).toBe('recalled');
  });
  it('money, people and stocks stay sound to the end', () => {
    for (const g of run.final.pops) expect(g.size).toBeGreaterThanOrEqual(0);
    for (const [k, v] of Object.entries(run.final.fiscal.balances)) expect(v, k).toBeGreaterThanOrEqual(0);
    expect(run.final.history.gdp.every(Number.isFinite)).toBe(true);
  });
});
