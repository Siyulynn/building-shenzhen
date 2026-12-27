/**
 * Headless decision policies (phase1-slice.md §5.8, §10): they answer every pending card, so a run never pauses.
 */
import { DEFICIT_CARD, LOAN_CARD, contractLive, moneyForProjects } from './fiscal.js';
import { SHORTCUT_CARD } from './investors.js';
import type { SliceParams } from './params.js';
import { Rng } from './rng.js';
import { cellsOfRuns, runsOfCells, zoneCellsAllowed } from './zones.js';
import { landmarkOpenCells } from './events.js';
import type { Intensity, LandUse } from './enums.js';
import { isFinished, type CardInstance, type GameState, type PlayerAction } from './state.js';
import { firstOption, type DecisionPolicy } from './step.js';
import type { TickContent } from './ticks.js';
import { gateAllows, planAt, planLandSale, planWorks, planZones, type DesignZonePlan, type MapPlan } from './mapPlan.js';
import { DESIGN_PLAN_ZONES } from './designPlan.js';
import { TARGET_BLOCKS, TARGET_ROADS } from './targetPlan.js';

/** The co-financing card of the prologue's briefing, and the prologue's first-project card (content/slice/events.yaml). */
export const COFINANCING_CARD = 'event.cofinancing';
export const FIRST_PROJECT_CARD = 'event.first_project';

const answer = (c: CardInstance, option: string): PlayerAction => ({ type: 'answer_card', instance: c.id, option });
/** An investor's card carries its offer; a shortcut's carries one too, but is its own kind. */
const isInvestor = (c: CardInstance) => c.card !== SHORTCUT_CARD && c.payload?.offer !== undefined;
/** R13 C2: the new optional-cost cards' no-commitment answers, for the policies that decline anything dear. */
const DECLINE_EXTRA: Readonly<Record<string, string>> = Object.freeze({
  'event.municipal_compound': 'keep_open', 'event.power_relief': 'noted', 'event.corps_transfer': 'market',
  'event.bamboo_garden.spine': 'noted',
});

/** Decline every investor, shortcut, co-financing and loan; otherwise the first option (or a new card's keep-open). */
export const declineAll: DecisionPolicy = (_s, pending) => pending.map((c) =>
  answer(c, (isInvestor(c) || c.card === SHORTCUT_CARD || c.card === LOAN_CARD || c.card === COFINANCING_CARD)
    && c.options.includes('decline') ? 'decline' : DECLINE_EXTRA[c.card] && c.options.includes(DECLINE_EXTRA[c.card]!)
    ? DECLINE_EXTRA[c.card]! : c.options[0]!));

/**
 * The scripted plan for the prologue snapshot (§9.1): its first project is the road toward Luohu, now its own
 * turn-0 action (R9: the survey card commits nothing); investors go into
 * existing premises when they fit, else are declined; it takes the loan and the co-financing; and in its first month
 * it draws a 12-cell industrial zone in Shangbu (area 7) and commits a power line there and the zone's site
 * preparation. It applies no template zone.
 */
export const historicalPrologue: DecisionPolicy = (s: GameState, pending) => {
  const out = pending.map((c) => {
    if (isInvestor(c)) return answer(c, c.options.find((o) => o.startsWith('accept:premises:')) ?? 'decline');
    if (c.card === SHORTCUT_CARD) return answer(c, 'decline');
    if (c.card === LOAN_CARD) return answer(c, 'take');
    if (s.turn >= THIRD_CHAPTER && c.card === 'event.review_budget' && c.options.includes('balanced')) return answer(c, 'balanced');
    if (c.card === COFINANCING_CARD && c.options.includes('accept')) return answer(c, 'accept');
    return answer(c, c.options[0]!);
  });
  if (s.turn === 0 && s.subStep === 0 && s.zones.length === 0) {
    const area = s.areas.find((a) => a.id === 7)!;
    const zone = s.nextZoneId;
    out.push(
      { type: 'commit_project', template: 'project.road_link', area: 2 },   // Luohu crossing and Yumin, as the card did before R9
      { type: 'create_zone', use: 'industrial', runs: runsOfCells([...area.cells.slice(0, 12)], s.grid.width) },
      { type: 'commit_project', template: 'project.power_line', area: 7 },
      { type: 'commit_project', template: 'project.site_preparation', zone },
    );
  }
  // The Q1 budget briefing: after the loan, prepare a second block so the prologue spends as a city that is building.
  if (s.turn === 4 && s.subStep === 0 && s.zones.length === 1) {
    const area = s.areas.find((a) => a.id === 7)!;
    const zone = s.nextZoneId;
    out.push(
      { type: 'create_zone', use: 'industrial', runs: runsOfCells([...area.cells.slice(12, 24)], s.grid.width) },
      { type: 'commit_project', template: 'project.site_preparation', zone },
    );
  }
  return out;
};

// ---- M6a (§5.9): the CLI's policies ----

/** The option `want` if the card has it, else its first option. */
const pick = (c: CardInstance, want?: string) => (want !== undefined && c.options.includes(want) ? want : c.options[0]!);
const firstAccept = (c: CardInstance) => c.options.find((o) => o.startsWith('accept:'));

/** Cards the cautious player answers against the first option: it never borrows, never takes a grey option. */
export const CAUTIOUS_CHOICES: Readonly<Record<string, string>> = Object.freeze({
  'event.permit_choice': 'strict', 'event.temporary_residence': 'strict', 'event.sweep': 'no_sweep',
  'event.review_budget': 'trim',                     // free cash rather than borrow for works
  'event.corps_advance': 'quarters',                 // R9: the sheds are the first option now; quarters draw no scrutiny
  'event.municipal_compound': 'keep_open', 'event.power_relief': 'noted', 'event.corps_transfer': 'market',
  'event.bamboo_garden.spine': 'noted', 'event.second_line': 'order',   // R13 C2: no civic cost, no new station
  [LOAN_CARD]: 'decline', [COFINANCING_CARD]: 'decline', [DEFICIT_CARD]: 'austerity',
});

/** The cautious player's card answers (§5.9): investors go into existing premises, else a fully serviced zone. */
export const cautiousAnswers: DecisionPolicy = (s: GameState, pending) => pending.map((c) => {
  if (isInvestor(c)) {
    const zoneOk = (o: string) => {
      const z = s.zones.find((x) => `accept:zone:${x.id}` === o);
      return !!z && (z.servicedShare ?? 1) >= 1;
    };
    return answer(c, c.options.find((o) => o.startsWith('accept:premises:')) ?? c.options.find(zoneOk) ?? 'decline');
  }
  if (c.card === SHORTCUT_CARD) return answer(c, 'decline');
  return answer(c, pick(c, CAUTIOUS_CHOICES[c.card]));
});

/** Cards the aggressive player answers against the first option: every grey option, every loan. */
export const AGGRESSIVE_CHOICES: Readonly<Record<string, string>> = Object.freeze({
  'event.permit_choice': 'loose', 'event.temporary_residence': 'standard', 'event.typhoon': 'defer',
  'event.corps_advance': 'tents', 'event.fire': 'noted', 'event.escapes': 'noted', 'event.petition': 'noted',
  'event.readiness_check': 'rush', 'event.sweep': 'sweep', 'event.corps_deployment': 'accept',
  'event.review_budget': 'protect',
  'event.investment_programme': 'decline',        // R11a: it never borrows on the construction line
  // R13 C2: it keeps land for building, builds its own station, converts the corps and trades through the line
  'event.municipal_compound': 'keep_open', 'event.power_relief': 'station', 'event.corps_transfer': 'organize',
  'event.bamboo_garden.spine': 'plan_spine', 'event.second_line': 'trade',
  [COFINANCING_CARD]: 'accept', [LOAN_CARD]: 'take', [DEFICIT_CARD]: 'borrow_short',
  // R9 (§5.8): it backs the slogan, answers the storm in public and only transmits the rectification
  'event.1981q1.slogan': 'endorse', 'event.1982q1.concession_storm': 'public', 'event.1983q4.rectification': 'transmit',
});
/** The aggressive player's card answers: every investor and shortcut at its first site, every grey option. */
export const aggressiveAnswers: DecisionPolicy = (_s, pending) => {
  // A shortcut card takes its offer itself when the tick resolves the answer (§5.7): answering the underlying
  // offer in the same call removes it from pendingCards first, so the shortcut fails. Leave that offer to the card.
  const offered = new Set(pending.filter((c) => c.card === SHORTCUT_CARD && firstAccept(c))
    .map((c) => c.payload?.offerCard).filter((id): id is string => typeof id === 'string'));
  return pending.flatMap((c) => {
    if (offered.has(c.id)) return [];
    if (isInvestor(c) || c.card === SHORTCUT_CARD) return [answer(c, firstAccept(c) ?? pick(c))];
    return [answer(c, pick(c, AGGRESSIVE_CHOICES[c.card]))];
  });
};
/** The historical player's card answers: historicalPrologue's (premises or decline, the loan, the co-financing). */
export const historicalAnswers: DecisionPolicy = (s, pending) => historicalPrologue(s, pending)
  .filter((a) => a.type === 'answer_card');

// ---- R6 (§5.9): the map-first plans ----

/** The cautious plan: one small industrial zone and a dormitory block in Shangbu, a quarter of the crews, little power. */
export const CAUTIOUS_PLAN: MapPlan = Object.freeze<MapPlan>({
  zones: [{ use: 'industrial', area: 7, cells: 12 }, { use: 'residential', area: 7, cells: 4 }],
  roads: [[[385, 370], [389, 370]]], crew_share: 0.25, room_ahead_m2: 10_000, service_crews: 40,
  utilities: { headroom_jobs: 100, max_sources: 2, import_kw: 500, import_from_turn: 4 }, facilities: [['clinic', 7]], teams: [], reserve: 300_000,
  get then() { return { from_turn: SECOND_CHAPTER, plan: CAUTIOUS_SECOND }; },
});
/**
 * R8d (§5.12): the corridor from Shangbu to the Luohu yard, along the Guangshen and Jianshe roads, as an avenue: in
 * three legs, each committed when the money covers it, once the plan's outbound roads are built.
 */
const CORRIDOR_UPGRADES: MapPlan['upgrades'] = [
  { path: [[378, 352], [380, 352], [380, 363]], class: 'avenue' }, { path: [[380, 363], [384, 363], [384, 375]], class: 'avenue' },
  { path: [[384, 376], [386, 376], [386, 390]], class: 'avenue' }];
/**
 * R9 (§5.9): a street into Luohu (area 2) east from Jianshe Road, then north: where the co-financed substation
 * goes. A design road (design_note), not a historical alignment; built beside the Shangbu road from the first turn.
 */
const LUOHU_STREET: MapPlan['roads'][number] = [[387, 384], [397, 384], [397, 377]];
/** R9 (§5.9): the aggressive plan's second Luohu street, east from Jianshe Road along the next block north (design_note). */
const LUOHU_LANE: MapPlan['roads'][number] = [[387, 380], [396, 380]];
/**
 * The aggressive plan: industrial zones in Shangbu (area 7) and Sungang (area 5), dormitories in Shangbu, shops in
 * the market town; a road south through Shangbu and one east into Dongmen–Wenjindu (area 4); half the crews on
 * servicing; power and water a year ahead; a school; both pool teams.
 */
export const AGGRESSIVE_PLAN: MapPlan = Object.freeze<MapPlan>({
  zones: [{ template: 'precedent.zone.shangbu_industrial' }, { use: 'residential', area: 7, cells: 8 }, { use: 'commercial', area: 1, cells: 4 },
    { use: 'industrial', area: 5, cells: 16 }, { use: 'commercial', area: 2, cells: 8 }],   // R10c: Luohu's trading street
  roads: [[[365, 351], [365, 372], [355, 372]], [[355, 373], [355, 376], [349, 376]], [[355, 371], [355, 369], [351, 369]], LUOHU_STREET, LUOHU_LANE],
  upgrades: CORRIDOR_UPGRADES.map((u) => ({ ...u, from_turn: 12 })),   // R8d: from turn 12, once it has met the limit
  crew_share: 0.5, room_ahead_m2: 40_000, service_crews: 40,           // R13 B2: its pre-R13 servicing pace
  credit_share: 0.4,                                     // R11a: the push leans on the bank harder
  utilities: { headroom_jobs: 300, max_sources: 8, import_kw: 1000, import_from_turn: 8, station_turn: 9 }, facilities: [['school', 1], ['clinic', 1], ['hospital', 1]],
  teams: ['team.outside_soe'], reserve: 0,               // R9 (§5.6): the corps is an event's arrival, never a contract
  borrow_until_turn: 3, roads_at_once: 3,
  get then() { return { from_turn: SECOND_CHAPTER, plan: AGGRESSIVE_SECOND }; },
});
/**
 * R12 (§5.9): the visit's design-map zones the historical plan draws, from the turn their evidence or a design note
 * allows, and the cells formed by the visit. The dates follow the sites' claims (docs/design/r12-core-basin.md): the
 * Luohu servicing estimate, Shangbu's factory completions, the Hubei and Huangbeiling photographs, and Bagualing's
 * first works, so only a few cells are formed at the visit. The graded works are partly formed: earthworks in progress,
 * not finished land. Cells, not dates, are the plan's budget: the extents are a design note. `service_weight` lets the
 * economic core take several fronts before housing and works.
 */
const HISTORICAL_DESIGN: readonly (readonly [string, number, number, number, number])[] = [
  ['shangbu-factories', 0, 56, 6, 2],                 // from the opening; the first zone's factories
  ['luohu-support', 0, 12, 4, 2],                     // Luohu's trading frontage, from the first servicing package
  ['luohu-high', 0, 12, 4, 2],                        // the commercial core, once its avenue and gate allow
  ['shangbu-housing', 4, 37, 4, 2],                   // the housing blocks, from when housing can be zoned
  ['luohu-housing', 4, 24, 4, 2],                     // the rest of the Luohu package
  ['hubei-housing', 8, 32, 4, 2],                     // the Hubei frontage
  ['shangbu-works', 12, 8, 2, 1],                     // earthworks north of the factories
  ['huangbeiling-works', 12, 15, 3, 1],               // the eastern works
  ['luohu-works', 12, 3, 1, 1],                       // Guomao's site, floors starting
  ['bagualing', 18, 6, 2, 1],                         // earthworks begun, named later
  ['shangbu-edge', 0, 0, 0, 0]];                      // retained farm: never formed
/** The design zones the historical plan builds family flats in (needs-and-mood §4): a design note, not a sourced use. */
const FAMILY_ZONES: readonly string[] = ['luohu-housing', 'shangbu-housing', 'hubei-housing'];
const designZones = (list: readonly (readonly [string, number, number, number, number])[]): DesignZonePlan[] =>
  list.map(([id, from_turn, service, rate, weight]) => {
    const z = DESIGN_PLAN_ZONES.find((x) => x.id === id);
    if (!z) throw new Error(`no design zone ${id}`);
    return { id, use: z.use, intensity: z.intensity, ...(FAMILY_ZONES.includes(id) ? { housing: 'family' as const } : {}), runs: z.runs, from_turn, service, service_rate: rate, service_weight: weight };
  });
/**
 * R12 (§5.9): the design map's roads, as orthogonal paths inside the playable areas, off the design zones, so that
 * each zone the plan draws touches a road (frontage grows inward from a zone's own road-side cells). A design note:
 * the routes' claims cite the roads, not these cells.
 * - Shennan Road west to Shangbu, one row north of the design line, which lies outside area 7; its south edge borders
 *   Lizhi Park, and R13 C2's designation keeps the road cells and sets the park aside around them (§5.3);
 * - Shennan East toward Huangbeiling, from the old town's south frontage;
 * - Huaqiang Road north through Shangbu, to the Sungang road;
 * - two Luohu streets standing in for the design's proxy grid: north–south beside the east commercial blocks, and
 *   east from Jianshe Road along the housing's south side;
 * - the Sungang road to Bagualing, along the free row south of it.
 * Shennan East fronts the Hubei housing and the Huangbeiling works, so the design's Wenjin link is not built.
 */
const DESIGN_ROADS: MapPlan['roads'] = [
  [[375, 380], [349, 380]],
  [[389, 377], [395, 377], [395, 376]],
  [[400, 375], [405, 375], [405, 374], [412, 374]],
  [[354, 379], [354, 365]],
  [[387, 378], [388, 378], [388, 383]],
  [[395, 378], [395, 383]],
  [[387, 388], [394, 388]],
  [[354, 364], [376, 364], [376, 362], [379, 362]],
];
/** R12 design-plan upgrades: Shennan West, Shennan East (upgrading the sand track from the town, so the avenue meets it), Renmin South and the Wenjindu road. */
const DESIGN_AVENUES: NonNullable<MapPlan['upgrades']> = [
  { path: DESIGN_ROADS[0]!, class: 'avenue' },
  { path: DESIGN_ROADS[1]!, class: 'avenue' },
  { path: [[396, 376], [400, 376]], class: 'avenue' },
  { path: DESIGN_ROADS[2]!, class: 'avenue' },
  { path: DESIGN_ROADS[4]!, class: 'avenue' },
  { path: [[391, 375], [396, 375]], class: 'avenue' },     // the town link
  { path: [[400, 377], [400, 381]], class: 'street' },
];
/** Police stations wait until the second chapter's last year: before it the budget has no room for more upkeep (public-servants.md §3). */
const STATIONS_FROM = 33;
const HISTORICAL_FACILITIES: MapPlan['facilities'] = [['school', 2], ['clinic', 2], ['clinic', 7], ['hospital', 7]];
/**
 * The historical plan: R12 (§5.9) the visit's design map, its zones (HISTORICAL_DESIGN) and its roads (DESIGN_ROADS);
 * sixteen servicing fronts so the zones are formed side by side, with the economic core weighted; a school in Luohu.
 */
export const HISTORICAL_PLAN: MapPlan = Object.freeze<MapPlan>({
  zones: designZones(HISTORICAL_DESIGN),
  roads: DESIGN_ROADS,
  upgrades: [...CORRIDOR_UPGRADES!.map((u) => ({ ...u, from_turn: 4 })), ...DESIGN_AVENUES],
  crew_share: 1, room_ahead_m2: 30_000, small_zones_first: true, service_fronts: 16, service_crews: 40,   // R13 B2: the calibrated pace
  credit_share: 0.4,                                                      // R11a: the bank funds about two fifths of the works
  import_quota: { level: 'open', from_turn: 16 },                         // R11: loosen import approval from its turn 16
  utilities: { headroom_jobs: 200, max_sources: 8, import_kw: 1000, import_from_turn: 2, station_turn: 2, station_area: 7 }, 
  facilities: HISTORICAL_FACILITIES,   // R12: in Luohu; the design plan zones nothing in the town
  teams: ['team.outside_soe'], reserve: 750_000,          // R12: the station's first year is kept back until it is placed
  borrow_until_turn: 3, roads_at_once: 3,
  get then() { return { from_turn: SECOND_CHAPTER, plan: HISTORICAL_SECOND }; },
});

// ---- chapters.md §5: what the scripted players build once the first chapter's plan stands (design notes, not history) ----

/** The first turn after the closing visit of the first chapter. */
const SECOND_CHAPTER = 21;
/** The first turn of the third chapter (chapters.md §10). */
const THIRD_CHAPTER = 36;
/** The zone had 14 hospitals for 599,600 people at the end of the second chapter (phase2.health.sez.hospitals, phase2.pop.sez.total). */
const PEOPLE_PER_HOSPITAL = 43_000;
/**
 * The historical player's second plan: it finishes the design map's zones, then opens factory and housing land in
 * Sungang, Luohu, Huangbeiling and the town's edge as the last block fills. Three servicing fronts, led by the room left,
 * replace the first plan's cell budget. New zones come every other turn: a turn that draws one orders no servicing.
 */
const HISTORICAL_LATER: MapPlan = {
  zones: [
    { use: 'residential', area: 2, cells: 40, from_turn: 21, housing: 'family' }, { use: 'industrial', area: 5, cells: 60, from_turn: 21 },
    // offices, hotels and warehouses (b&c §13.3): areas 2, 3, 7 and 4, then Futian once it has joined
    { use: 'commercial', area: 2, cells: 40, from_turn: 21 }, { use: 'commercial', area: 3, cells: 40, from_turn: 21 },
    { use: 'commercial', area: 7, cells: 40, from_turn: 21 }, { use: 'commercial', area: 4, cells: 40, from_turn: 21 },
    { use: 'commercial', area: 10, cells: 50, from_turn: 29 },
    { use: 'residential', area: 5, cells: 40, from_turn: 27 }, { use: 'residential', area: 7, cells: 40, from_turn: 29 },
    { use: 'commercial', area: 3, cells: 24, from_turn: 23 }, { use: 'residential', area: 4, cells: 60, from_turn: 25, housing: 'family' },
    { use: 'industrial', area: 5, cells: 60, from_turn: 27 }, { use: 'residential', area: 5, cells: 60, from_turn: 29 },
    { use: 'residential', area: 3, cells: 50, from_turn: 31, housing: 'family' }],
  // the last street opens area 4's north side to the family zone there
  roads: [...DESIGN_ROADS, [[405, 373], [405, 368]]], upgrades: DESIGN_AVENUES, crew_share: 1, room_ahead_m2: 60_000, small_zones_first: true, services_at_once: 3,
  credit_share: 0.4,
  utilities: { headroom_jobs: 400, max_sources: 40, delivery_fronts: 3, import_kw: 1500, import_from_turn: 2, station_turn: 2, station_area: 7, max_stations: 3, station_headroom_kw: 6000 },
  facilities: HISTORICAL_FACILITIES, facilities_by_need: 3, stations_from_turn: STATIONS_FROM, school_plan: { target: 1, parallel: 5, more: { from_turn: 29, parallel: 6 }, set_aside: 3 }, people_per_hospital: PEOPLE_PER_HOSPITAL,
  teams: ['team.outside_soe'], reserve: 1_000_000, roads_at_once: 3,
  import_quota: { level: 'balanced', from_turn: 25 },          // open approval kept the province's eye on the city until it lost its post
};
/**
 * chapters.md §10: streets off the old Guangzhou road into the Futian plain and the ground around Shahe, where the
 * photo of the start shows fields. Design roads (design_note), not alignments of the time.
 */
const FUTIAN_STREETS: MapPlan['roads'] = [
  [[332, 379], [332, 366]], [[318, 379], [318, 366]], [[332, 381], [332, 390]],
  [[346, 379], [346, 366]], [[318, 381], [318, 390]], [[304, 380], [304, 368]], [[252, 384], [252, 372]]];
/** South from the Futian streets to the goods yard at Huanggang. */
const HUANGGANG_ROAD: MapPlan['roads'][number] = [[332, 391], [332, 396], [344, 396], [344, 401]];
/** The old Guangzhou road through Futian, widened from the east: the plain's goods all leave by it. */
const FUTIAN_AVENUES: NonNullable<MapPlan['upgrades']> = [
  { path: [[348, 380], [332, 380]], class: 'avenue' }, { path: [[332, 380], [318, 380]], class: 'avenue' }];
/** The third plan before the target plans: the aggressive player still follows it. The city goes west into Futian, a factory block and homes for its workers at a time. */
const FUTIAN_FIRST: MapPlan = {
  ...HISTORICAL_LATER,
  zones: [
    { use: 'industrial', area: 10, cells: 60, from_turn: 36 }, { use: 'residential', area: 10, cells: 60, from_turn: 36 },
    { use: 'industrial', area: 10, cells: 60, from_turn: 36 }, { use: 'commercial', area: 10, cells: 40, from_turn: 38 },
    { use: 'residential', area: 10, cells: 60, from_turn: 38, housing: 'family' },
    { use: 'industrial', area: 10, cells: 60, from_turn: 40 }, { use: 'residential', area: 10, cells: 60, from_turn: 42 },
    { use: 'industrial', area: 11, cells: 60, from_turn: 42 }, { use: 'residential', area: 11, cells: 60, from_turn: 44 },
    { use: 'industrial', area: 11, cells: 60, from_turn: 44 }, { use: 'commercial', area: 11, cells: 40, from_turn: 44 },
    { use: 'commercial', area: 10, cells: 40, from_turn: 46 }, { use: 'residential', area: 10, cells: 60, from_turn: 46, housing: 'family' }],
  roads: [...DESIGN_ROADS, ...FUTIAN_STREETS, HUANGGANG_ROAD],
  upgrades: [...DESIGN_AVENUES, ...FUTIAN_AVENUES, { path: [[332, 380], [332, 390]], class: 'avenue' }, { path: HUANGGANG_ROAD, class: 'avenue' }],
  crossing: { template: 'project.wenjindu_bridge', from_turn: 36 },
  land_sales: { from_turn: 36, max_fail: 0.3 },                // pays for the schools
  room_ahead_m2: 100_000, services_at_once: 4,
  facilities_by_need: 3, stations_from_turn: STATIONS_FROM, school_plan: { target: 1.08, parallel: 6, set_aside: 2 }, people_per_hospital: PEOPLE_PER_HOSPITAL,
  utilities: { ...HISTORICAL_LATER.utilities, delivery_fronts: 4, import_kw: 6000, max_sources: 60, max_stations: 5, station_headroom_kw: 10_000 },
};

/** A block of the target plan, or the part of it inside a box [x0, y0, x1, y1], drawn at one turn. `use` differs where shops line a block of homes. */
const block = (id: string, from_turn: number, more: { housing?: 'family'; use?: LandUse; intensity?: Intensity; box?: readonly [number, number, number, number] } = {}): DesignZonePlan => {
  const b = TARGET_BLOCKS.find((x) => x.id === id);
  if (!b) throw new Error(`no target block ${id}`);
  const { box, ...rest } = more;
  const runs = !box ? b.runs : b.runs.filter(([y]) => y >= box[1] && y <= box[3])
    .map(([y, a, c]): [number, number, number] => [y, Math.max(a, box[0]), Math.min(c, box[2])]).filter(([, a, c]) => a <= c);
  return { id, use: b.use, ...rest, runs, from_turn, once: true };
};
const street = (...ids: string[]) => ids.map((id) => {
  const r = TARGET_ROADS.find((x) => x.id === id);
  if (!r) throw new Error(`no target road ${id}`);
  return [...r.path];
});
const FIRST_STREETS = street('sungang', 'wenjin', 'hongling');
const SECOND_STREETS = [...FIRST_STREETS, ...street('futian', 'shangbu')];
/** The historical player's second plan: the same pace and mix as before, laid out on the target plan's blocks and streets. */
const HISTORICAL_SECOND_PLAN: MapPlan = {
  ...HISTORICAL_LATER,
  zones: [
    // each turn's order takes one block, in this order: the large ones first, while the first chapter's savings last
    // central Luohu is drawn for tall buildings: more than twenty were started there (atlas.photo.szlzp.1521)
    block('hubei', 21, { use: 'commercial', intensity: 'high', box: [391, 371, 398, 376] }), block('hubei', 21, { housing: 'family' }), block('southhongling', 21, { use: 'commercial', box: [374, 381, 384, 384] }),
    block('caiwuwei', 21, { intensity: 'high' }), block('luohucore', 21, { intensity: 'high' }), block('southhongling', 21, { housing: 'family' }), block('bagualing', 21),
    // Luohu's homes are for workers: the only land for their dormitories before the third plan, with two or more to a rented bed
    block('hongshops', 23), block('hongling', 23, { use: 'commercial', box: [374, 371, 383, 373] }), block('luohuhousing', 23), block('yuanling', 28, { housing: 'family' }),
    block('shuibei', 24, { box: [391, 351, 398, 355] }), block('cuizhu', 33, { use: 'commercial', box: [389, 364, 392, 370] }),
    // one row of shops on the main road, every plot on the street, so the first land auctions have something to sell
    block('southshangbu', 32, { box: [345, 382, 366, 384] }), block('southshangbu', 33, { use: 'commercial', box: [345, 381, 366, 381] })],
  roads: [...DESIGN_ROADS, [[405, 373], [405, 368]], ...FIRST_STREETS], roads_in_stretches: true, roads_at_once: 1, small_zones_first: false, credit_share: 0.1,
};
/** The historical player's third plan: west into Futian, a factory block and homes for its workers at a time, on the target plan's ground. */
const HISTORICAL_THIRD: MapPlan = {
  ...FUTIAN_FIRST,
  zones: [
    // on equal need the first in this list is made ready first: workplaces beside standing streets, then homes for their workers
    block('shuibei', 36), block('seg', 36), block('bagualing', 36), block('hongling', 36), block('baishaling', 36), block('lianhua123', 36),
    block('sungangwh', 36), block('chegongmiao', 36), block('cuizhu', 36), block('bijiashan', 36), block('southshangbu', 36),
    block('meilinind', 40), block('bibo', 40), block('yijing', 40), block('meilinwest', 40), block('buxinind', 40), block('tianbeieast', 40, { housing: 'family' }), block('xiangmieast', 40),
    block('shahe', 44), block('qingshuihe', 44), block('zhuzilin', 44), block('buxin', 44, { housing: 'family' })],
  roads: [...DESIGN_ROADS, ...street('futian'), ...FIRST_STREETS],
  roads_in_stretches: true, small_zones_first: false, credit_share: 0.6, works_share: 0.4, roads_at_once: 1,
  crossing: { template: 'project.wenjindu_bridge', from_turn: 38 },      // half a year after the first Futian blocks: both at once took the bank's whole line
  // a road is widened only when none waits to be built: so Futian Road is an avenue when the Huanggang yard opens, and the inner streets follow
  upgrades: [{ path: street('futian')[0]!, class: 'avenue' }, ...FUTIAN_AVENUES, ...DESIGN_AVENUES],
};
/** The inner streets of the new blocks, once the avenue to the goods yard is under way. */
const HISTORICAL_THIRD_STREETS: MapPlan = {
  ...HISTORICAL_THIRD, roads: [...HISTORICAL_THIRD.roads, ...street('shangbu', 'caitian', 'nigang', 'hongli', 'huanggang', 'buji')],
};
// two public buildings at once until the streets of turn 29, three after: the budget has no room for a third beside the first schools
const HISTORICAL_SECOND: MapPlan = { ...HISTORICAL_SECOND_PLAN, facilities_by_need: 2, then: { from_turn: 29, plan: {
  ...HISTORICAL_SECOND_PLAN, roads: [...HISTORICAL_SECOND_PLAN.roads, ...SECOND_STREETS], then: { from_turn: THIRD_CHAPTER, plan: {
    ...HISTORICAL_THIRD, then: { from_turn: 47, plan: HISTORICAL_THIRD_STREETS } } } } } };

/** The cautious player adds one factory block and one housing block, and never borrows. */
const CAUTIOUS_SECOND: MapPlan = {
  zones: [{ use: 'industrial', area: 7, cells: 24, from_turn: 21 }, { use: 'residential', area: 7, cells: 16, from_turn: 21 },
    { use: 'commercial', area: 2, cells: 8, from_turn: 25 }],
  roads: CAUTIOUS_PLAN.roads, crew_share: 0.5, room_ahead_m2: 30_000,
  utilities: { headroom_jobs: 200, max_sources: 4, import_kw: 500, import_from_turn: 4 },
  facilities: [['clinic', 7]], facilities_by_need: 1, stations_from_turn: STATIONS_FROM, teams: [], reserve: 1_500_000,
};
/** The aggressive player opens factories and trade first and housing late, on the bank's money. */
const AGGRESSIVE_SECOND: MapPlan = {
  zones: [{ use: 'industrial', area: 5, cells: 80, from_turn: 21 }, { use: 'commercial', area: 2, cells: 30, from_turn: 21 },
    { use: 'industrial', area: 7, cells: 60, from_turn: 23 }, { use: 'residential', area: 5, cells: 40, from_turn: 25 },
    { use: 'residential', area: 7, cells: 40, from_turn: 27 }, { use: 'industrial', area: 4, cells: 60, from_turn: 29 }],
  roads: AGGRESSIVE_PLAN.roads, upgrades: AGGRESSIVE_PLAN.upgrades!, crew_share: 1, room_ahead_m2: 80_000, credit_share: 0.5,
  utilities: { headroom_jobs: 500, max_sources: 16, import_kw: 1500, import_from_turn: 8, station_turn: 9, station_area: 7, max_stations: 6, station_headroom_kw: 6000 },
  then: { from_turn: THIRD_CHAPTER, plan: {
    ...FUTIAN_FIRST,
    roads: [...AGGRESSIVE_PLAN.roads, ...FUTIAN_STREETS, HUANGGANG_ROAD],
    upgrades: [...AGGRESSIVE_PLAN.upgrades!, ...FUTIAN_AVENUES, { path: HUANGGANG_ROAD, class: 'avenue' }],
    utilities: { ...FUTIAN_FIRST.utilities, delivery_fronts: 5, station_headroom_kw: 6000 },
    facilities: AGGRESSIVE_PLAN.facilities, facilities_by_need: 1, stations_from_turn: STATIONS_FROM, school_plan: { target: 0.6, parallel: 1 },
    credit_share: 0.5, reserve: 0,
  } },
  facilities: AGGRESSIVE_PLAN.facilities, facilities_by_need: 2, stations_from_turn: STATIONS_FROM, teams: ['team.outside_soe'], reserve: 0, roads_at_once: 3,
};

/**
 * A map-first policy (§5.9): `answers` answers the cards; in its first month it gives `first` and draws the plan's
 * zones, and at each later turn's start it gives the plan's works (mapPlan.ts). Nothing goes through M4's projects.
 * R9 (§5.8): what a tool gate holds back waits for it: a gated zone is drawn, and `first`'s enforcement level set, at
 * the first turn's start its gate is open.
 */
export function mapPolicy(answers: DecisionPolicy, plans: MapPlan, p: SliceParams, tick: TickContent,
  first: readonly PlayerAction[] = []): DecisionPolicy {
  return (s, pending) => {
    const out = answers(s, pending), plan = planAt(plans, s.turn);
    // past the last turn only answers are accepted (§5.1): a closing card can still be pending
    if (s.subStep !== 0 || isFinished(s)) return out;
    const firsts = first.filter((a) => gateAllows(s, tick, a));
    if (s.turn === 0 && s.zones.length === 0) return [...out, ...firsts, ...planZones(s, tick, plan), ...(plan.borrow_until_turn !== undefined ? planWorks(s, tick, p, plan) : [])];
    // R9: an enforcement level the gate held back at the start, given once it opens (nothing else sets it); R10d: the
    // import quota likewise
    const held = firsts.filter((a) => (a.type === 'set_enforcement' && a.level !== s.policy.enforcement)
      || (a.type === 'set_import_quota' && a.level !== (s.policy.importQuota ?? 'balanced')));
    // R11 (§5.14): a plan may loosen or tighten import approval at a named turn, once its gate is open
    const quota: PlayerAction[] = [];
    const q = plan.import_quota;
    if (q && s.turn >= q.from_turn && (s.policy.importQuota ?? 'balanced') !== q.level) {
      const a: PlayerAction = { type: 'set_import_quota', level: q.level };
      if (gateAllows(s, tick, a)) quota.push(a);
    }
    // R10c (§5.13): a turn that zones new land leaves servicing to the next turn, so the new zones are weighed with the rest
    const zones = planZones(s, tick, plan, true);
    return [...out, ...held, ...quota, ...zones, ...planLandSale(s, tick, p, plan), ...planWorks(s, tick, p, plan, zones.length > 0)];
  };
}

/** Never borrows and never takes a grey option; strict permits and high enforcement; the cautious plan. */
export const cautious = (p: SliceParams, tick: TickContent): DecisionPolicy =>
  mapPolicy(cautiousAnswers, CAUTIOUS_PLAN, p, tick, [{ type: 'set_enforcement', level: 'high' }]);
/** Takes every grey option, the loan and the co-financing; loose permits and low enforcement; the aggressive plan. */
export const aggressive = (p: SliceParams, tick: TickContent): DecisionPolicy =>
  mapPolicy(aggressiveAnswers, AGGRESSIVE_PLAN, p, tick, [{ type: 'set_enforcement', level: 'low' },
    { type: 'set_import_quota', level: 'open' }]);                 // R10d (§5.13): once its news beat opens it
/**
 * zoning-and-redevelopment §3.3: the historical player draws the orchard as a park and lays it out, once the tool opens
 * and while the ground is still free. The zone comes first, so its id is the next one.
 */
function drawPark(s: GameState, tick: TickContent): PlayerAction[] {
  const lm = tick.landmarks?.find((x) => x.id === 'lizhi-park');
  if (!lm || s.subStep !== 0 || isFinished(s) || !s.events.unlocked.includes('tools.parks') || s.zones.some((z) => z.use === 'park' && !z.owner)) return [];
  const free = cellsOfRuns(zoneCellsAllowed(s, runsOfCells([...lm.cells].sort((a, b) => a - b), s.grid.width)), s.grid);
  const open = new Set(landmarkOpenCells(s, lm, tick.network));
  const cells = free.filter((c) => open.has(c));
  const draw: PlayerAction = { type: 'create_zone', use: 'park', runs: runsOfCells(cells, s.grid.width) };
  return cells.length * 2 > lm.cells.length && gateAllows(s, tick, draw) ? [draw, { type: 'commit_works', zone: s.nextZoneId }] : [];
}
/** historicalPrologue's answers with the historical plan: the CLI's historical_prologue (§5.9). */
export const historical = (p: SliceParams, tick: TickContent): DecisionPolicy => {
  const plan = mapPolicy(historicalAnswers, HISTORICAL_PLAN, p, tick);
  return (s, pending) => [...drawPark(s, tick), ...plan(s, pending)];
};

/** A uniformly random option for each pending card, from its own generator (never the sim's streams). */
export function randomPolicy(seed: number): DecisionPolicy {
  const rng = new Rng(seed).stream('random_policy');
  return (_s, pending) => pending.map((c) => answer(c, c.options[rng.int(c.options.length)]!));
}

export const POLICY_NAMES = ['default', 'decline_all', 'historical_prologue', 'cautious', 'aggressive', 'random'] as const;
export type PolicyName = (typeof POLICY_NAMES)[number];
/**
 * §10's policies by name. A random policy draws from `seed`. The map-first ones (cautious, aggressive,
 * historical_prologue) read the slice's tick content: the start network, the buildable layer and the precedents.
 */
export function policyNamed(name: string, p: SliceParams, seed = 1, tick?: TickContent): DecisionPolicy {
  const map = () => {
    if (!tick?.network) throw new Error(`policy ${name} plays from the map: it needs the slice's tick content`);
    return tick;
  };
  switch (name as PolicyName) {
    case 'default': return firstOption;
    case 'decline_all': return declineAll;
    case 'historical_prologue': return historical(p, map());
    case 'cautious': return cautious(p, map());
    case 'aggressive': return aggressive(p, map());
    case 'random': return randomPolicy(seed);
    default: throw new Error(`unknown policy ${name}; one of ${POLICY_NAMES.join(', ')}`);
  }
}
