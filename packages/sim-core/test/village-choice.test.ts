/** The village choice (docs/design/systems/village-choice.md §3): clear now, or rehouse first. */
import { describe, expect, it } from 'vitest';
import {
  Rng, cloneState, clearanceTrial, createInitialState, createTickSteps, declineAll, isMigrant, loadGame, saveFromJson, saveGame, saveToJson,
  step, upgradableM2, type Cohort, type GameState, type PlayerAction, type SimEvent, type SliceParams,
} from '../src/index.js';
import { bedsByPool, groupFor, villageM2 } from '../src/systems/common.js';
import { content, params, slice } from './fixtures.js';
import { checkLedger, checkPeople } from './invariants.js';

const CLEAR = 'project.village_clearance', REHOUSE = 'project.village_rehousing', AREA = 2;
const steps = (p: SliceParams = params) => createTickSteps(p, slice.tick);
const commit = (template: string, area = AREA): PlayerAction => ({ type: 'commit_project', template, area });
const project = (s: GameState) => s.fiscal.projects.at(-1)!;
const block = (s: GameState, area = AREA) => s.blocks.find((b) => b.area === area)!;
const tenants = (s: GameState, area = AREA) => s.pops.reduce((n, g) => n + (g.area === area && isMigrant(g.kind) ? g.size : 0), 0);

/** A village with 4,000 m² of illegal rental floor, all of it full, and `elsewhere` m² of empty dormitory in the next area. */
function village(elsewhere = 0): GameState {
  const s = createInitialState(slice.init);
  s.fiscal.balances.general += 5_000_000;
  const rooms = (area: number, c: Pick<Cohort, 'use' | 'legality' | 'm2' | 'archetype' | 'builder'>) => {
    const b = block(s, area);
    b.cohorts.push({ era: 0, stage: 'completed', ...c });
    s.housing.find((m) => m.area === area)!.beds = bedsByPool(b, params);
    s.areas.find((a) => a.id === area)!.illegalFloorShare = 0;
  };
  rooms(AREA, { use: 'residential_rental', legality: 'unpermitted_tolerated', m2: 4000, archetype: 'village_rental' });
  if (elsewhere > 0) rooms(1, { use: 'dormitory', legality: 'permitted', m2: elsewhere, archetype: 'dormitory', builder: 'work_unit' });
  const g = groupFor(s, AREA, 'migrant_factory'), more = bedsByPool(block(s), params).rental - tenants(s);
  g.size += more; g.stayedSixMonths += more; g.present += more; g.wage ||= 60;
  return s;
}
function run(s: GameState, months: number, first: PlayerAction[] = [], p = params): { s: GameState; events: SimEvent[] } {
  const rng = new Rng(3), events: SimEvent[] = [], st = steps(p);
  for (let k = 0; k < months; k++) {
    const r = step(s, [...declineAll(s, s.pendingCards), ...(k === 0 ? first : [])], rng, st);
    if (r.status !== 'advanced') throw new Error(r.status);
    checkPeople(s, r.state, r.events); checkLedger(s, r.state);
    events.push(...r.events); s = r.state;
  }
  return { s, events };
}

describe('clear it now', () => {
  const start = village(), m2 = upgradableM2(start, AREA), houses = villageM2(block(start), ['completed']) - m2;
  const { s } = run(start, 3, [commit(CLEAR)]);
  it('pulls down exactly the illegal floor it was priced for, and never the villagers\' own houses', () => {
    expect(project(s)).toMatchObject({ kind: 'village_clearance', stage: 'done', m2, budget: m2 * params.projects[CLEAR]!.budget_per_m2!, spent: m2 * params.projects[CLEAR]!.budget_per_m2! });
    expect(block(s).events.filter((e) => e.kind === 'demolish').reduce((n, e) => n + e.m2, 0)).toBe(m2);
    expect(villageM2(block(s), ['completed'])).toBeGreaterThanOrEqual(houses);
    expect(s.fiscal.obligations.some((o) => o.createdBy === `project.${project(s).id}`)).toBe(false);
  });
  it('counts who lost a room and who petitions', () => {
    expect(project(s).people).toBeGreaterThan(0);
    expect(project(s).moved).toBeUndefined();
    const calm = { ...params, projects: { ...params.projects, [CLEAR]: { ...params.projects[CLEAR]!, scrutiny_per_100: 0 } } };
    expect(s.climate.scrutiny).toBeGreaterThan(run(village(), 3, [commit(CLEAR)], calm).s.climate.scrutiny);
  });
  it('stops villagers building there until the ban ends', () => {
    const until = s.villagePlots.find((v) => v.area === AREA)!.noBuildUntil!;
    expect(until).toBe(project(s).completed! + params.projects[CLEAR]!.no_build_months!);
    const starts = (x: GameState) => block(x).events.filter((e) => e.kind === 'start' && e.builder === 'village_household' && e.date > project(s).completed!).length;
    const crowded = (x: GameState) => { x.housing.find((m) => m.area === AREA)!.rent = 40; return x; };
    expect(starts(run(crowded(cloneState(s)), 1).s)).toBe(0);
    const free = crowded(cloneState(s));
    delete free.villagePlots.find((v) => v.area === AREA)!.noBuildUntil;
    expect(starts(run(free, 1).s)).toBeGreaterThan(0);
  });
});

describe('rehouse first', () => {
  it('waits, with everyone still in their rooms, while there is nowhere to go', () => {
    const start = village(), before = upgradableM2(start, AREA);
    // no other room in the city
    for (const b of start.blocks) if (b.area !== AREA) {
      b.cohorts = b.cohorts.filter((c) => c.use !== 'residential_rental' && c.use !== 'dormitory');
      start.housing.find((m) => m.area === b.area)!.beds = bedsByPool(b, params);
    }
    const { s } = run(start, 4, [commit(REHOUSE)]);
    expect(project(s)).toMatchObject({ stage: 'building', waiting: 'rooms', spent: project(s).budget });
    expect(upgradableM2(s, AREA)).toBeGreaterThanOrEqual(before);
    expect(s.villagePlots.find((v) => v.area === AREA)!.noBuildUntil).toBeUndefined();
  });
  it('moves everyone who would lose a room, then clears', () => {
    // free rooms, and a one-month job, so the start town's few jobs don't decide who can pay
    const quick = { ...params, projects: { ...params.projects, [REHOUSE]: { ...params.projects[REHOUSE]!, work_months: 1 } } };
    const start = village(20_000);
    start.housing.find((m) => m.area === 1)!.rent = 0;
    const trial = clearanceTrial(start, params, AREA, upgradableM2(start, AREA), slice.tick.network);
    expect(trial.people).toBeGreaterThan(0);
    expect(trial.unplaced).toBe(0);
    const { s, events } = run(start, 1, [commit(REHOUSE)], quick);
    expect(project(s)).toMatchObject({ stage: 'done', people: 0, moved: trial.people });
    expect(events.filter((e) => e.step === 'construction' && e.kind === 'move').reduce((n, e) => n + (e.detail!.n as number), 0)).toBe(project(s).moved);
  });
  it('the trial changes nothing', () => {
    const s = village(20_000), was = JSON.stringify(s);
    clearanceTrial(s, params, AREA, 4000, slice.tick.network);
    expect(JSON.stringify(s)).toBe(was);
  });
});

it('an area has one village project at a time, and a save keeps the ban and the counts', () => {
  const { s } = run(village(), 1, [commit(REHOUSE)]);
  expect(() => run(s, 1, [commit(CLEAR)])).toThrow(/already has a village project/);
  const done = run(village(), 3, [commit(CLEAR)]).s;
  const back = loadGame(saveFromJson(saveToJson(saveGame(done, new Rng(1), content))));
  expect(back.state.villagePlots).toEqual(done.villagePlots);
  expect(back.state.fiscal.projects).toEqual(done.fiscal.projects);
});
