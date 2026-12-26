import { expect, it } from 'vitest';
import {
  Rng, addObligation, baselineDue, cityFlatCostPerM2, createTickSteps, fiscalFlows,
  payProject, post, saleWorks, step, takeConstructionLoan,
} from '../src/index.js';
import { buildable, fiscal, initial, params, precedents } from './fixtures.js';

const steps = createTickSteps(params, { precedents, buildable, fiscal });

it('counts every yuan spent on projects once, including purchases outside the construction step', () => {
  const s = initial();
  post(s, 'land_fee', 'land', 50, 'test.land');
  takeConstructionLoan(s, 100, { rateMonth: 0.1, graceMonths: 0, termMonths: 2 });
  post(s, 'loan', 'general', 200, 'loan.2');
  post(s, 'loan', 'general', -40, 'repay.2');
  post(s, 'import', 'forex', -20, 'works.1');
  payProject(s, params, 120, 'family_flats');
  payProject(s, params, 100, 'bus.1');
  addObligation(s, { kind: 'arrears', createdBy: 'arrears', from: s.date + 1, until: s.date + 1, perMonth: 25, index: 'none' });
  const r = step(s, [], new Rng(1), steps);
  if (r.status !== 'advanced') throw Error(r.status);
  expect(r.state.history.projectSpend).toEqual([220]);
  expect(fiscalFlows(r.state, s.date, s.date)).toEqual({
    projects: { general: 70, debt: 100, land: 50 }, projectSpend: 220, shortBorrowing: 200,
    constructionBorrowing: 100, prepaid: 40, principalDue: 0, interestDue: 0, arrearsDue: 0,
  });
  expect(fiscalFlows(r.state, s.date + 1, s.date + 1)).toMatchObject({
    projectSpend: 0, shortBorrowing: 0, constructionBorrowing: 0, prepaid: 0, principalDue: 50, interestDue: 10, arrearsDue: 25,
  });
});

it('trimming services does not discount grid contracts or fuel', () => {
  const s = initial();
  s.events.modifiers = [{ source: 'test', target: 'service_budget', factor: 0.8, until: s.date }];
  s.worksOrders.push({ id: 1, kind: 'structure', placement: { kind: 'gas_turbine', cell: 1, attach: 2, capacity: 10000 },
    committed: s.date, priority: 'normal', paused: false, budget: 1, spent: 1, unitsDone: 1, unitsTotal: 1, stage: 'done' });
  for (const createdBy of ['power_import', 'works.1', 'clinic']) {
    addObligation(s, { kind: 'service', createdBy, from: s.date, perMonth: 1000, index: 'none' });
  }
  const noGrant = { ...fiscal, regimes: fiscal.regimes.map(r => ({ ...r, grantSchedule: [{ from: s.date, factor: 0 }] })) };
  const r = step(s, [], new Rng(1), createTickSteps(params, { precedents, buildable, fiscal: noGrant }));
  if (r.status !== 'advanced') throw Error(r.status);
  const paid = (ref: string) => -r.state.fiscal.ledger.find((e) => e.ref === ref)!.amount;
  expect(paid('power_import')).toBe(1000);
  expect(paid('works.1')).toBe(1000);
  expect(paid('clinic')).toBe(800);
});

it('prices city flats at building prices and schedules office cleaning independently of baseline scale', () => {
  const s = initial(), p = { ...params, works: { ...params.works!, build_years: [{ from: s.date - 12, building: 2 }] } };
  expect(cityFlatCostPerM2(s, p)).toBe(2 * p.construction.cost_per_m2.state_flats);
  for (const b of s.blocks) b.cohorts = b.cohorts.filter(c => c.archetype !== 'office');
  s.blocks[0]!.cohorts.push({ ...s.blocks[0]!.cohorts[0]!, stage: 'completed', archetype: 'office', m2: 10_000 });
  const r = { ...fiscal.regimes[0]!, baselineScale: [{ from: s.date, factor: 1 }] };
  const clean = { ...r, officeSanitationFrom: s.date };
  expect(baselineDue(s, p, clean) - baselineDue(s, p, r)).toBe(10_000 * p.fiscal.sanitation_per_m2_month);
});

it('works count as paid with land-sale money only once the land account\'s other money has run out', () => {
  const s = initial(), other = s.fiscal.balances.land + 50;
  post(s, 'land_sale', 'land', 1000, 'land_sale.1');
  post(s, 'land_fee', 'land', 50, 'test.land');
  post(s, 'project', 'land', -(other + 300), 'works.1');
  expect(saleWorks(s, s.date, s.date)).toBe(300);
  post(s, 'land_fee', 'land', 80, 'test.land');
  post(s, 'project', 'land', -100, 'works.2');
  expect(saleWorks(s, s.date, s.date)).toBe(320);
  expect(saleWorks(s, s.date + 1, s.date + 1)).toBe(0);
});
