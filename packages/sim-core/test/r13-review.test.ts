/** R13 B4: the annual review's projects_completed counts the year's project-equivalents (phase1-slice.md §5.8). */
import { describe, expect, it } from 'vitest';
import { indicatorValue, type GameState, type Ownership, type Project, type WorksOrder } from '../src/index.js';
import { initial, params } from './fixtures.js';

const order = (id: number, stage: WorksOrder['stage'], budget: number, completed?: number): WorksOrder => ({
  id, kind: 'service', priority: 'normal', paused: false, committed: 0, stage,
  unitsTotal: 40, unitsDone: stage === 'done' ? 40 : 0, budget, spent: 0, zone: 1, ...(completed !== undefined ? { completed } : {}),
});
const project = (id: number, stage: Project['stage'], budget: number, completed?: number): Project => ({
  id, template: 'project.school', kind: 'school', area: 1, priority: 'normal', stage,
  crew: 20, workTotal: 8, workDone: stage === 'done' ? 8 : 4, crewBank: 0, budget, spent: 0,
  committed: 0, ...(completed !== undefined ? { completed } : {}),
} as Project);

describe('R13 B4: projects_completed is fair to active builders', () => {
  it('counts a finished project once and an unfinished one by its paid share this year', () => {
    const s = initial(), end = s.date;
    s.fiscal.projects = [project(1, 'done', 100, end), project(2, 'building', 1000)];
    s.worksOrders = [order(1, 'done', 100, end), order(2, 'working', 1000), order(3, 'working', 1000)];
    s.fiscal.ledger = [
      { date: end, type: 'project', account: 'general', amount: -250, ref: 'project.2' },
      { date: end, type: 'project', account: 'general', amount: -500, ref: 'works.2' },
      { date: end - 13, type: 'project', account: 'general', amount: -500, ref: 'works.3' },   // last year: not counted
    ];
    // 1 done project + 0.25 of the live project + 1 done order + 0.5 of the live order; the old rule gave 2
    expect(indicatorValue(s, params, 'projects_completed')).toBeCloseTo(2.75, 6);
  });

  it('a live 24-month station contributes its year of work, not zero', () => {
    const s = initial(), end = s.date;
    const station = order(1, 'working', 1_500_000);
    station.kind = 'structure';
    station.placement = { kind: 'power_station', cell: 1, attach: 2, capacity: 6000 };
    station.unitsTotal = 720; station.unitsDone = 360;
    s.worksOrders = [station];
    s.fiscal.ledger = [{ date: end, type: 'project', account: 'debt', amount: -750_000, ref: 'works.1' }];
    expect(indicatorValue(s, params, 'projects_completed')).toBeCloseTo(0.5, 6);
  });

  it('a co-financed order with no budget counts its built share while live', () => {
    const s = initial();
    const co = order(1, 'working', 0);
    co.cofinanced = true; co.unitsDone = 20;
    s.worksOrders = [co];
    expect(indicatorValue(s, params, 'projects_completed')).toBeCloseTo(0.5, 6);
  });

  it('foreign_firm_jobs counts only the four foreign and Hong Kong ownerships', () => {
    const ownedFirm = (id: number, ownership: Ownership, posted: number): GameState['firms'][number] => ({
      id, archetype: `investor.${ownership}`, ownership, sector: 'factory', area: 1, premises: 'new_factory',
      jobs: posted, floorM2: 100, dormM2: 0, powerKw: 1, waterM3Day: 1, accepted: 23748,
      posted, staffed: 0, output: 0,
    });
    const s = initial();
    const foreign: Ownership[] = ['hk_processing', 'joint_venture', 'foreign_owned', 'overseas_chinese'];
    const domestic: Ownership[] = ['inland_soe', 'local_collective', 'trading_company'];
    s.firms = [
      ...foreign.map((o, i) => ownedFirm(i + 1, o, (i + 1) * 10)),
      ...domestic.map((o, i) => ownedFirm(10 + i, o, 1000)),
    ];
    expect(indicatorValue(s, params, 'foreign_firm_jobs')).toBe(10 + 20 + 30 + 40);
  });
});
