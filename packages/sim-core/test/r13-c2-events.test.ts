/**
 * R13 C2 (phase1-slice.md §5.3, §5.8): the situational gates, the protected-park designation and its edge-road rule,
 * the historical-flavour cards, the post-SEZ power relief and the 1983 corps conversion.
 */
import { describe, expect, it } from 'vitest';
import {
  Rng, anySituationHolds, applyTurnAction, cellsOfRuns, cloneState, createInitialState, createTickSteps, designateZone,
  firstOption, landmarkOpenCells, liveOrder, loadGame, openingProtectedCells, parseYM, post, runsOfCells, saveFromJson, saveGame, saveToJson,
  situationsHold, type CardInstance, type GameState, type SimEvent, type WorksOrder,
} from '../src/index.js';
import { content, events, initial, params, slice, UNGATED } from './fixtures.js';

const W = slice.init.areas.grid.width;
const cell = (x: number, y: number) => y * W + x;
const STEPS = createTickSteps(params, slice.tick);
const EVENTS = STEPS.find((s) => s.name === 'events')!;
const LIZHI = slice.tick.landmarks!.find((x) => x.id === 'lizhi-park')!;
const STATION_CELL = cell(369, 379);                       // the one park cell the historical Shennan Road can cross

/** A state at a date with every other event suppressed, so only `keep` can fire. */
function at(date: string, keep: readonly string[]): GameState {
  const s = cloneState(createInitialState(slice.init));
  s.date = parseYM(date);
  s.turn = 20;
  s.subStep = 0;
  s.pendingCards = [];
  s.answered = [];
  s.events.fired = events.filter((d) => !keep.includes(d.id)).map((d) => ({ id: d.id, date: s.date - 1 }));
  return s;
}

/** Run the events step once; returns the cards it raised. */
function fire(s: GameState): CardInstance[] {
  const cards: CardInstance[] = [];
  const log: SimEvent[] = [];
  EVENTS.run({
    state: s, rng: new Rng(7).stream('events'), events: log,
    raise: (c) => {
      const inst: CardInstance = { ...c, id: `${c.card}@test.${cards.length}`, raisedAt: s.date };
      s.pendingCards.push(inst);
      cards.push(inst);
      return inst;
    },
  });
  return cards;
}

/** Answer the first card for `card` with `option` and apply the answer through the events step. */
function answer(s: GameState, card: CardInstance, option: string): void {
  s.pendingCards = s.pendingCards.filter((c) => c.id !== card.id);
  s.answered = [{ card, option }];
  fire(s);
}

function serviceOrder(over: Partial<WorksOrder> = {}): WorksOrder {
  return { id: 500, kind: 'service', priority: 'normal', paused: false, committed: parseYM('1980-01'), stage: 'working',
    unitsTotal: 40, unitsDone: 0, budget: 0, spent: 0, zone: 1, ...over };
}
function stationBuilding(): WorksOrder {
  return { id: 501, kind: 'structure', priority: 'normal', paused: false, committed: parseYM('1980-01'), stage: 'working',
    unitsTotal: 720, unitsDone: 30, budget: 1_500_000, spent: 0,
    placement: { kind: 'power_station', cell: cell(356, 345), attach: cell(356, 346), capacity: 6000 } };
}
function firm(powerKw: number): GameState['firms'][number] {
  return { id: 900, archetype: 'investor.hk_processing', ownership: 'hk_processing', sector: 'factory', area: 1,
    premises: 'existing', jobs: 10, floorM2: 100, dormM2: 0, powerKw, waterM3Day: 1, accepted: parseYM('1979-01'),
    opens: parseYM('1979-01'), posted: 0, staffed: 0, output: 0 };
}

describe('R13 C2: the landmark content', () => {
  it('compiles Lizhi Park as a 24-cell park footprint with its bilingual name', () => {
    expect(LIZHI).toBeDefined();
    expect(LIZHI.use).toBe('park');
    expect(LIZHI.cells.length).toBe(24);
    expect(LIZHI.name).toEqual({ zh: '荔枝公园', en: 'Lizhi Park' });
    const civic = slice.tick.landmarks!.find((x) => x.id === 'municipal-civic')!;
    expect(civic.use).toBe('civic');
    expect(civic.cells.length).toBe(20);
    expect(civic.name).toEqual({ zh: '市政府院落', en: 'Municipal compound' });
    const oldTown = slice.tick.landmarks!.find((x) => x.id === 'shenzhenxu-old-town')!;
    expect(oldTown.openingProtected).toBe(true);
    expect(oldTown.cells.length).toBe(24);
  });

  it('protects shenzhenxu-old-town from turn 0 while allowing upgrades on existing start roads', () => {
    const s = cloneState(initial());
    post(s, 'grant', 'general', 5_000_000, 'test.fund');
    const ungated = createTickSteps(params, UNGATED);
    const prot = openingProtectedCells(slice.tick.landmarks);
    expect(prot.size).toBe(24);
    expect(prot.has(cell(385, 375))).toBe(true);   // Shenzhen Theatre
    expect(prot.has(cell(387, 376))).toBe(true);   // old-town core
    expect(() => applyTurnAction(s, { type: 'create_zone', use: 'industrial', runs: [[375, 385, 385]] }, ungated))
      .toThrow(/protected/);
    expect(() => applyTurnAction(s, { type: 'place_structure', kind: 'power_substation', cell: [385, 375], attach: [384, 375] }, ungated))
      .toThrow(/protected/);
    expect(() => applyTurnAction(s, { type: 'build_road', path: [[385, 375]] }, ungated))
      .toThrow(/protected/);
    // existing start road inside shenzhenxu-old-town can still be upgraded
    expect(() => applyTurnAction(s, { type: 'build_road', path: [[386, 375], [390, 375]], class: 'avenue' }, ungated))
      .not.toThrow();
  });
});

describe('R13 C2: site_free and the edge-road rule', () => {
  const free = (s: GameState) => situationsHold(s, [{ kind: 'site_free', arg: 'lizhi-park' }],
    { landmarks: slice.tick.landmarks, network: slice.startNetwork });

  it('is free at the start, and a road already on the footprint does not occupy it', () => {
    const s = cloneState(initial());
    expect(free(s)).toBe(true);
    s.roads = [STATION_CELL];
    expect(free(s)).toBe(true);
    expect(landmarkOpenCells(s, LIZHI, slice.startNetwork)!.length).toBe(23);
  });

  it('zones, structures and non-road works still occupy it', () => {
    const zoned = cloneState(initial());
    const park = LIZHI.cells.find((c) => c !== STATION_CELL)!;
    zoned.zones = [{ id: 1, use: 'reserve', runs: runsOfCells([park], W), cellCount: 1, area: 7,
      created: zoned.date, name: { kind: 'generic' } }];
    expect(free(zoned)).toBe(false);

    const built = cloneState(initial());
    built.structures = [{ id: 1, kind: 'power_substation', cell: LIZHI.cells[0]!, attach: LIZHI.cells[0]!,
      capacity: 2000, placed: built.date }];
    expect(free(built)).toBe(false);

    const works = cloneState(initial());
    works.cellWorks = [{ cell: LIZHI.cells[1]!, zone: 0, workTotal: 10, workDone: 0, stage: 'planned' }];
    expect(free(works)).toBe(false);
  });

  it('refuses a footprint more than half paved, so a road grid leaves no token park', () => {
    const s = cloneState(initial());
    s.roads = LIZHI.cells.slice(0, 13).sort((a, b) => a - b);   // 13 of 24
    expect(landmarkOpenCells(s, LIZHI, slice.startNetwork)).toBeUndefined();
    expect(free(s)).toBe(false);
  });
});

describe('R13 C2: the protected park', () => {
  it('designates the open cells, with a protected park zone and its bilingual name', () => {
    const s = cloneState(initial());
    s.roads = [STATION_CELL];
    const z = designateZone(s, { cells: landmarkOpenCells(s, LIZHI, slice.startNetwork)!, use: 'park', name: LIZHI.name });
    expect(z.use).toBe('park');
    expect(z.protected).toBe(true);
    expect(z.cellCount).toBe(23);
    expect(z.name).toEqual({ kind: 'custom', zh: '荔枝公园', en: 'Lizhi Park' });
    expect(cellsOfRuns(z.runs, s.grid)).not.toContain(STATION_CELL);
    expect(z.area).toBe(7);
  });

  it('cannot be edited, removed, renamed, formed or built over, and park is not a player use', () => {
    const s = cloneState(initial());
    const z = designateZone(s, { cells: LIZHI.cells, use: 'park', name: LIZHI.name });
    const acts = STEPS;
    for (const a of [
      { type: 'edit_zone', zone: z.id, add: runsOfCells([z.cellCount], W) },
      { type: 'remove_zone', zone: z.id },
      { type: 'rename_zone', zone: z.id, name: null },
    ]) expect(() => applyTurnAction(s, a as never, acts)).toThrow(/protected/);
    expect(() => applyTurnAction(s, { type: 'commit_works', zone: z.id }, acts)).toThrow(/protected/);
    expect(() => applyTurnAction(s, { type: 'create_zone', use: 'park', runs: runsOfCells([z.cellCount], W) }, acts))
      .toThrow(/park/i);
    // a structure on a park cell is refused at commit
    s.events.unlocked = ['power.substations'];
    const [px, py] = [z.runs[0]![1], z.runs[0]![0]];
    expect(() => applyTurnAction(s, { type: 'place_structure', kind: 'power_substation',
      cell: [px, py], attach: [px, py] }, acts)).toThrow(/protected/);
  });

  it('round-trips through a save with the protection intact', () => {
    const s = cloneState(initial());
    const z = designateZone(s, { cells: LIZHI.cells, use: 'park', name: LIZHI.name });
    const back = loadGame(saveFromJson(saveToJson(saveGame(s, new Rng(1), content))));
    const p = back.state.zones.find((x) => x.id === z.id)!;
    expect(p.use).toBe('park');
    expect(p.protected).toBe(true);
    expect(p.name).toEqual({ kind: 'custom', zh: '荔枝公园', en: 'Lizhi Park' });
  });
});

describe('R13 C2: Bamboo Garden’s conditional pair', () => {
  const both = ['event.bamboo_garden', 'event.bamboo_garden.spine'];

  it('reports and rewards a city with a commercial corridor', () => {
    const s = at('1981-01', both);
    const area = s.areas.find((a) => a.access === 'playable')!;
    const c = [...area.cells][0]!;
    s.zones = [{ id: 1, use: 'commercial', runs: runsOfCells([c], W), cellCount: 1, area: area.id,
      created: s.date, name: { kind: 'generic' } }];
    s.nextZoneId = 2;
    s.servicedLand = runsOfCells([c], W);
    const standing = s.leadership.leaders[0]!.standing;
    const cards = fire(s);
    expect(cards.map((x) => x.card)).toContain('event.bamboo_garden');
    expect(s.events.fired.some((f) => f.id === 'event.bamboo_garden')).toBe(true);
    expect(s.leadership.leaders[0]!.standing).toBe(standing + params.events['event.bamboo_garden']!.standing!);
    expect(s.events.modifiers?.some((m) => m.source === 'event.bamboo_garden' && m.target === 'investor_rate')).toBe(true);
    // the other variant can never follow it
    s.date += 1;
    const later = fire(s);
    expect(later.map((x) => x.card)).not.toContain('event.bamboo_garden.spine');
  });

  it('offers the commercial-spine directive when there is no corridor', () => {
    const s = at('1981-01', both);
    const card = fire(s).find((c) => c.card === 'event.bamboo_garden.spine')!;
    answer(s, card, 'plan_spine');
    expect(s.events.modifiers?.some((m) => m.source === 'event.bamboo_garden.spine' && m.target === 'investor_rate')).toBe(true);
    expect(s.events.fired.some((f) => f.id === 'event.bamboo_garden')).toBe(false);
  });
});

describe('R13 C2: the municipal compound and Lizhi Park', () => {
  const both = ['event.municipal_compound', 'event.municipal_compound.built'];

  it('leaves the park to the player when the footprint is free, and always sets the compound aside', () => {
    const s = at('1981-12', both);
    s.roads = [STATION_CELL];                              // the historical Shennan Road edge cell
    const cards = fire(s);
    const parkCard = cards.find((c) => c.card === 'event.municipal_compound')!;
    expect(parkCard.options).toEqual(['set_aside', 'keep_open']);
    const cost = s.fiscal.obligations.length;
    answer(s, parkCard, 'set_aside');
    expect(s.zones.some((x) => x.use === 'park')).toBe(false);          // zoning-and-redevelopment §3.3: they draw it
    expect(landmarkOpenCells(s, LIZHI, slice.tick.network)).not.toContain(STATION_CELL);
    const civic = s.zones.find((x) => x.use === 'civic')!;
    expect(civic.protected).toBe(true);
    expect(civic.cellCount).toBe(20);
    expect(civic.name).toEqual({ kind: 'custom', zh: '市政府院落', en: 'Municipal compound' });
    expect(() => applyTurnAction(s, { type: 'remove_zone', zone: civic.id }, STEPS)).toThrow(/protected/);
    expect(() => applyTurnAction(s, { type: 'create_zone', use: 'civic', runs: [[377, 384, 385]] }, STEPS)).toThrow(/civic/i);
    const back = loadGame(saveFromJson(saveToJson(saveGame(s, new Rng(1), content))));
    expect(back.state.zones.find((x) => x.id === civic.id)).toMatchObject({ use: 'civic', protected: true, cellCount: 20 });
    expect(s.fiscal.obligations.length).toBe(cost);
    // the built-over note cannot follow the park
    s.date += 1;
    expect(fire(s).map((c) => c.card)).not.toContain('event.municipal_compound.built');
  });

  it('sets aside municipal-civic even when Lizhi Park is kept open or already built over', () => {
    const kept = at('1981-12', both);
    const parkCard = fire(kept).find((c) => c.card === 'event.municipal_compound')!;
    answer(kept, parkCard, 'keep_open');
    expect(kept.zones.some((z) => z.use === 'park')).toBe(false);
    expect(kept.zones.find((z) => z.use === 'civic')).toMatchObject({ protected: true, cellCount: 20 });

    const s = at('1981-12', both);
    s.zones = [{ id: 1, use: 'industrial', runs: runsOfCells([LIZHI.cells[0]!], W), cellCount: 1, area: 7,
      created: s.date, name: { kind: 'generic' } }];
    s.nextZoneId = 2;
    const cards = fire(s);
    const builtCard = cards.find((c) => c.card === 'event.municipal_compound.built')!;
    expect(builtCard).toBeDefined();
    expect(cards.map((c) => c.card)).not.toContain('event.municipal_compound');
    expect(s.zones.some((z) => z.use === 'park')).toBe(false);
    answer(s, builtCard, 'noted');
    expect(s.zones.find((z) => z.use === 'civic')).toMatchObject({ protected: true, cellCount: 20 });
  });
});

describe('R13 C2: the second line and the 1982 programme', () => {
  it('turns the second-line fence into an order or trade posture', () => {
    const s = at('1982-06', ['event.second_line']);
    const card = fire(s)[0]!;
    expect(card.card).toBe('event.second_line');
    expect(card.options).toEqual(['order', 'trade']);
    answer(s, card, 'order');
    expect(s.events.modifiers?.some((m) => m.source === 'event.second_line' && m.target === 'scrutiny_gain')).toBe(true);

    const t = at('1982-06', ['event.second_line']);
    const tc = fire(t)[0]!;
    answer(t, tc, 'trade');
    expect(t.events.modifiers?.some((m) => m.source === 'event.second_line' && m.target === 'investor_rate')).toBe(true);
  });

  it('adds the construction-credit draw to the 1982 programme', () => {
    const s = at('1982-01', ['event.investment_programme']);
    const card = fire(s).find((c) => c.card === 'event.investment_programme')!;
    expect(card.card).toBe('event.investment_programme');
    expect(card.options).toEqual(['accept', 'decline', 'accept_credit']);
    expect(params.events['event.investment_programme']!.credit).toBeGreaterThan(0);
  });
});

describe('R13 C2: post-SEZ power relief', () => {
  it('fires only with a deficit and no station, and buys power on the line', () => {
    const s = at('1981-03', ['event.power_relief']);
    s.events.unlocked = ['investors.sez'];
    s.firms = [firm(100_000)];
    const card = fire(s)[0]!;
    expect(card.card).toBe('event.power_relief');
    expect(card.options).toEqual(['buy', 'station', 'noted']);
    answer(s, card, 'buy');
    expect(s.power.purchases.some((p) => p.kw === params.events['event.power_relief']!.kw)).toBe(true);
  });

  it('does not fire while a station is built or under construction', () => {
    const s = at('1981-03', ['event.power_relief']);
    s.events.unlocked = ['investors.sez'];
    s.firms = [firm(100_000)];
    s.worksOrders = [stationBuilding()];
    expect(fire(s).map((c) => c.card)).not.toContain('event.power_relief');
  });

  it('orders a city-funded station, and never a second one', () => {
    const s = at('1981-03', ['event.power_relief']);
    s.events.unlocked = ['investors.sez'];
    s.firms = [firm(100_000)];
    const card = fire(s)[0]!;
    answer(s, card, 'station');
    const station = s.worksOrders.find((o) => o.placement?.kind === 'power_station');
    expect(station).toBeDefined();
    expect(station!.budget).toBeGreaterThan(0);
    expect(station!.cofinanced).toBeUndefined();
    // a second station is refused even if a card somehow asks
    const before = s.worksOrders.filter((o) => o.placement?.kind === 'power_station').length;
    s.answered = [{ card: { ...card, id: 'second' }, option: 'station' }];
    fire(s);
    expect(s.worksOrders.filter((o) => o.placement?.kind === 'power_station').length).toBe(before);
  });
});

describe('R13 C2: the 1983 corps conversion', () => {
  const both = ['event.corps_transfer', 'event.corps_transfer.note'];

  it('converts a mobilized contingent into a permanent municipal team', () => {
    const s = at('1983-09', both);
    s.crew = [{ team: 'team.engineering_corps', crew: 900, from: parseYM('1982-10') }];
    const card = fire(s).find((c) => c.card === 'event.corps_transfer')!;
    expect(card.options).toEqual(['organize', 'market']);
    const standing = s.leadership.leaders[0]!.standing;
    answer(s, card, 'organize');
    expect(s.crew.some((a) => a.team === 'team.municipal_construction')).toBe(true);
    expect(s.fiscal.obligations.some((o) => o.createdBy === 'event.corps_transfer')).toBe(true);
    expect(s.leadership.leaders[0]!.standing).toBe(standing + 4);
    s.date += 1;
    expect(fire(s).map((c) => c.card)).not.toContain('event.corps_transfer.note');
  });

  it('records the transfer without a retention when the 1982 deployment was declined', () => {
    const s = at('1983-09', both);
    const cards = fire(s);
    expect(cards.map((c) => c.card)).toEqual(['event.corps_transfer.note']);
    expect(s.events.fired.some((f) => f.id === 'event.corps_transfer')).toBe(false);
    expect(s.crew.some((a) => a.team === 'team.municipal_construction')).toBe(false);
  });
});

describe('R13 C2: determinants and situations', () => {
  it('runs deterministically and leaves an unanswered card to the policy', () => {
    const a = at('1981-12', ['event.municipal_compound', 'event.municipal_compound.built']);
    const b = at('1981-12', ['event.municipal_compound', 'event.municipal_compound.built']);
    expect(fire(a).map((c) => c.card)).toEqual(fire(b).map((c) => c.card));
    expect(saveToJson(saveGame(a, new Rng(1), content))).toBe(saveToJson(saveGame(b, new Rng(1), content)));
    expect(a.pendingCards.length).toBeGreaterThan(0);
    expect(firstOption(a, a.pendingCards)[0]!.type).toBe('answer_card');
  });

  it('exports the any/all gate helpers', () => {
    const s = cloneState(initial());
    expect(situationsHold(s, [], {})).toBe(true);
    expect(anySituationHolds(s, [], {})).toBe(false);
    expect(anySituationHolds(s, [{ kind: 'power_shortage' }], {})).toBe(s.firms.reduce((n, f) => n + f.powerKw, 0) > 0);
    expect(liveOrder(serviceOrder())).toBe(true);
  });
});
