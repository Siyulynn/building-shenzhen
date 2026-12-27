/** The slice's game state (phase1-slice.md §5, §5.1, §5.2). Later milestones add modules from their specs. */
import type { Neighbour } from './neighbours.js';
import type { SettlingCell } from './fill.js';
import {
  HOUSING_ARCHETYPES, POP_KINDS, REGISTRATION, SECTORS, USE_OF, isMigrant,
  type BuildingArchetype, type Enforcement, type HousingArchetype, type HousingFor, type ImportQuota, type Intensity, type LandUse, type MigrantKind, type Ownership,
  type PermitRegime, type PopKind, type Sector, type NeedKind, type ServiceNeed,
} from './enums.js';
import { cloneFiscal, initialFiscal, type FiscalState, type Priority, type TeamMode } from './fiscal.js';
import type { RoadClass, SliceParams } from './params.js';
import { bedsByPool } from './systems/common.js';
import { parseYM, type YM } from './ym.js';
import { openingBeats } from './opening.js';
import type { EventContent } from './events.js';
import type { PowerState } from './power.js';
import type { Modifier } from './modifiers.js';
import { cloneTraffic, type TrafficState } from './traffic-state.js';
import { cloneBuses, type BusState } from './buses.js';
import type { Bureau, BureauPolicy } from './enums.js';
import { cloneOrder, type CellWork, type WorksPace, type PlacedStructure, type StructureKind, type WorksOrder } from './works.js';

export interface LocalizedString { zh: string; en: string }

/** playable; card_only (Shekou, Nantou); or closed: shut land an open_area event makes playable (new-land.md). */
export type AreaAccess = 'playable' | 'card_only' | 'closed';
/** phase1-slice.md §5. Utilities, facilities and the service gap start at zero until their systems arrive. */
export interface SliceArea {
  id: number; key: string; name: LocalizedString; cells: Uint32Array;
  access: AreaAccess;
  flag?: 'shekou_enclave';
  utilities: { waterCap: number; powerCap: number };
  facilities: { schoolPlaces: number; clinicVisits: number; leisurePlaces: number; culturePlaces: number; policePosts: number };
  illegalFloorShare: number;
  serviceGap: number;
  roadKm: number;              // completed city roads in the area (M4, §5.6)
}

export type Queue6 = [number, number, number, number, number, number];
/** phase1-slice.md §5, §5.2. All counts are integers; size === stayedSixMonths + Σ underSix. */
/** needs-and-mood §14: a group's shadow budget for a month, whole group, in fen. opening + income = rent + food + home + other + closing. */
export interface MonthBudget {
  opening: number; income: number;
  rent: number; food: number; home: number; other: number;   // paid: rent, basic food, money sent home, everything else
  closing: number;
  unpaid: number; hungry: number;                            // rent and basic food they could not pay for
}
export interface PopGroup {
  area: number; kind: PopKind; registration: 'local' | 'nonlocal' | 'hmt';
  size: number; stayedSixMonths: number; underSix: Queue6; present: number;
  employed: Record<Sector, number>; wage: number; savings: number; mood: number;
  smallChildren?: number; pupils?: number;   // needs-and-mood §3: part of size, never extra; absent = estimated from the params' shares
  needs?: Partial<Record<NeedKind, number>>;   // needs-and-mood §5: this month's scores, 0..1; absent = not judged yet
  living?: { level: number; expects: number; size: number; month: MonthBudget };   // needs-and-mood §14: levels 1..30, and the size and budget they were last judged at
}
/**
 * needs-and-mood §5: what the opening services can serve in a month, by area; fixed on the area's first month in the city.
 * Only its schools grow (§7), from `firstSchool` places; absent until they first do.
 */
export interface NeedsState { start: ({ area: number; firstSchool?: number } & Record<ServiceNeed, number>)[] }

// buildings §2.2, with the cohort's archetype and due month (M2), and its work counters and firm (M3b, §5.5)
export type FloorUse = 'residential_rental' | 'residential_owner' | 'dormitory' | 'shop' | 'workshop' | 'factory'
  | 'office' | 'warehouse' | 'vacant';
export type Stage = 'planned' | 'under_construction' | 'stalled' | 'completed' | 'demolished';
export type Legality = 'permitted' | 'unpermitted_tolerated' | 'marked_illegal' | 'condemned';
export type BlockEventKind = 'start' | 'complete' | 'add_floors' | 'change_use' | 'stall' | 'resume' | 'demolish'
  | 'legalise' | 'mark_illegal';
export interface Cohort { era: number; use: FloorUse; stage: Stage; legality: Legality; m2: number;
  archetype: BuildingArchetype; due?: YM;
  workDone?: number; workTotal?: number;   // months of work done and needed, while under construction
  crewBank?: number;                       // pool crew units banked toward its next month of work (M4, §5.6)
  firm?: number;                           // the firm whose factory or dormitory this is, until completion
  builder?: OrganicBuilder;                // R3 (b&c §13.3): an organic cohort's builder; absent: BUILDER_OF[archetype]
  extraM2?: number;                        // of a family flat's m²: what makes it roomier than the opening's, and so adds no beds (needs-and-mood §4)
  zone?: number }                          // R3: the zone an organic cohort was built in, kept if the zone is edited
/** R3 (b&c §13.3): who built an organic cohort. Private and work-unit builds draw on the pool; village ones never do. */
export type OrganicBuilder = 'private' | 'work_unit' | 'village_household' | 'city' | 'organisation'   // the last two: family flats (needs-and-mood §4)
  | 'developer';                                                  // zoning-and-redevelopment §3.4: flats on land it bought
/**
 * zoning-and-redevelopment §5: floor on one cell. `zone` is the zone it was built under, kept if the plan changes.
 * `due` tells one independent builder's site from another; `estimated` marks floor placed after the fact.
 */
export interface FloorRecord { cell: number; zone: number; use: FloorUse; m2: number; firm?: number; builder?: OrganicBuilder;
  building?: true; due?: YM; estimated?: true }
/** §5 there: serviced cells prepared for a tier other than standard. */
export type LandTier = Record<'low' | 'high', CellRuns>;
export interface BlockEvent { date: YM; kind: BlockEventKind; use?: FloorUse; m2: number; builder: string }
export interface BlockStock {
  blockId: number; cell: number; area: number; village?: number;
  cohorts: Cohort[]; events: BlockEvent[]; rightsSummary: { title: string; share: number }[];
}

export interface JobRow { area: number; sector: Sector; jobs: number; filled: number }
/** R4 (§5.11): n workers of the (home, kind) group hold jobs in (area, sector). Sorted; only n > 0 is kept. */
export interface HeldJobs { home: number; kind: PopKind; area: number; sector: Sector; n: number }
export interface LabourMarket {
  wage: Record<Sector, number>;
  jobs: JobRow[];
  baseJobs: { area: number; sector: Sector; jobs: number }[];
  held: HeldJobs[];
  servicePosts: ServicePosts[];   // R4 (§5.11): this month's service posts by area, in area order
  organisations?: Organisations;  // needs-and-mood §4: absent = none has come or wants to
  jobValue?: number;              // chapters.md §4: how many times more a firm's job turns out than at the start; absent = 1
}
/** needs-and-mood §4: state organisations: the posts of those that moved in, by area, and of those waiting for flats. */
export interface Organisations { posts: { area: number; posts: number }[]; waiting: number }
/** R4 (§5.11): service posts from spending, added to an area's services row. */
export interface ServicePosts { area: number; formal: number; informal: number }
export interface HousingMarket {
  area: number;
  beds: { local: number; rental: number };
  occupants: { local: number; rental: number };
  crowding: number;
  rent: number;
  turnedAway: number;         // R4 (§5.11): this month's arrivals who found no bed, split by vacancies; not people
  // §16 there: last month's moves between areas, and who left the city from here and why; absent = none
  movedIn?: number; movedOut?: number; leftNoRoom?: number; leftNoWork?: number; leftUnhappy?: number; leftServices?: number;
  waiting?: number;           // needs-and-mood §4: people whose family would come for an open post here if it had a flat; not people yet
}
export interface MigrationState { stockLag: Record<MigrantKind, number[]> }
export interface AutoPowerPolicy { enabled: boolean; maxBudgetShare: number }
export interface AutoRepayPolicy { enabled: boolean; reserveMonths: number }
export interface PolicyLevers {
  permitRegime: PermitRegime; enforcement: Enforcement;
  importQuota?: ImportQuota;              // R10d (§5.13): absent = balanced, so older saves need no migration
  autoPower?: AutoPowerPolicy;            // Track 3: standing policy to auto-buy imported power up to budget share
  autoRepay?: AutoRepayPolicy;            // Track 3: standing policy to auto-repay loans above reserve buffer
  bureaus?: BureauPolicy;                 // bureaus.md: which bureaus order their own everyday buildings, and the reserve they leave
  staffing?: number;                      // public-servants.md §7: staff in public buildings, as a share of the usual number; absent = 1
  autoCrews?: boolean;                    // Track 3: standing policy to assign idle pool crews to active works
}

/** Row runs [y, x0, x1], inclusive, sorted by y then x0, disjoint: plain JSON (§5.3). */
export type CellRuns = [number, number, number][];
export type ZoneName = { kind: 'generic' } | { kind: 'precedent'; precedent: string } | { kind: 'custom'; zh: string; en: string };
/** phase1-slice.md §5.3. The player's plan; village households ignore it. */
export interface Zone {
  id: number;                 // from nextZoneId, never reused
  use: LandUse;
  runs: CellRuns; cellCount: number;
  area: number;               // the playable area holding most of its cells (ties: lower id)
  created: YM;
  template?: string;          // the precedent it was applied from: a record of what the player did
  intensity?: Intensity;      // R8b (§5.3): absent = standard
  servicedShare?: number;     // §5.5 hook: the share of its buildable cells serviced (三通一平), 0-1; absent = 1. Set by M4
  housing?: HousingFor;       // needs-and-mood §4: residential zones only; absent = workers' dormitories
  services?: { on: boolean; fund: number; plots: number[] };   // needs-and-mood §18: family blocks that bring their own school and clinic; the fund in yuan, the cells kept for schools, built on or not
  sale?: 'offered' | 'sold';  // zoning-and-redevelopment §3.4: absent = the city's; a sold block keeps its plan
  unsold?: YM;                // the same: when nobody bought it at an auction
  owner?: string;             // semi-independent-zones.md: whose block it is; absent = the city's. Always protected too
  protected?: true;           // R13 C2 (§5.3): a designated park, set aside by an event; absent = an ordinary zone
  name: ZoneName;
}

/** zoning-and-redevelopment §3.4. By agreement at a set price, or at an auction. */
export type SaleMode = 'agreed' | 'auction';
/** One lot offered: `yuan` is what was paid, `start` where bidding opened, `buyer` a bidder's id in the params. */
export interface LandSale {
  id: number; zone: number; mode: SaleMode; status: 'offered' | 'sold' | 'unsold'; date: YM; hectares: number;
  start: number; yuan: number; bidders?: number; buyer?: string;
}

/** phase1-slice.md §5.5. A firm is a fact on the ground: it keeps its area when its zone is edited or removed. */
export interface Firm {
  id: number;                     // from nextFirmId, never reused
  archetype: string; ownership: Ownership; sector: FirmSector;   // R10c (§5.13): the ownership's sector
  area: number; zone?: number; premises: 'new_factory' | 'existing';
  jobs: number; floorM2: number; dormM2: number; powerKw: number; waterM3Day: number;
  accepted: YM; opens?: YM;        // set when its factory completes (the month after acceptance in existing premises)
  posted: number; staffed: number; output: number;   // this month's: jobs posted, jobs filled, gross output (yuan)
  terms?: FirmTerms;               // M5a (§5.7): absent = no tax holiday, the full land-use fee
  origin?: 'organic';              // R3 (b&c §13.3): built with no card; absent = a card or an event's offer
  rents?: true;                    // b&c §13.3: its factory is a hall an estate company built
}
/** R10c (§5.13): the labour row a firm posts in, and its GDP sector: factory (secondary) or services (tertiary). */
export type FirmSector = 'factory' | 'services';
/** A firm's incentives (§5.7): its tax holiday, its land-use fee factor, and the leader whose shortcut sited it. */
export interface FirmTerms { taxHolidayMonths?: number; landFeeFactor?: number; shortcut?: string }

/** M5a (§5.7): fired events and unlock keys; the SEZ's opening; Shekou's tally; the leaders. */
/** R9 (§5.6): a permanent crew arrival, from an event's crew_arrival: the team, its crew units a month, from when. */
export interface CrewArrival { team: string; crew: number; from: YM }
/** R9 (§5.8): `modifiers`, the timed modifiers, is absent when there are none. */
export interface EventsState { fired: { id: string; date: YM }[]; unlocked: string[]; modifiers?: Modifier[] }
export interface SezState { opened?: YM; priority?: string; readiness?: number; waveCards?: number }
/** new-land §4: an area that opened: when, and the people who were already living there. They joined; they did not move in. */
export interface JoinedArea { area: number; date: YM; people: number }
export interface ShekouState { captured: number; jobs: number; carry: number }
export type LeaderRole = 'secretary' | 'mayor';
/** leadership §2.1, the Phase 1 subset. Fictional composites (AGENTS.md). */
export interface Leader { id: string; name: LocalizedString; role: LeaderRole; traits: string[]; disciplineRisk: number; rapport: number;
  standing: number }                                    // M5b (§5.8): with superiors, 0..100
/** bench: the replacements a fall from grace draws on (§5.8), by role. */
export interface LeadershipState { leaders: Leader[]; entangled: { leader: string; ref: string; date: YM }[]; bench: Leader[] }
/** content/slice/leaders.yaml, compiled. A record with replacementFor is on the bench, not in the start pair. */
export interface LeaderContent { id: string; name: LocalizedString; role: LeaderRole; traits: string[]; rapport: number;
  replacementFor?: LeaderRole }

/** M5b (§5.8): the climate, the sweep, the reviews, falls from grace and the Hong Kong order shock. */
export interface Climate { reformWind: number; scrutiny: number; overQuarters: number }
export interface Sweep { until?: YM }                 // a campaign runs from its answer's month through until
export interface ReviewRecord { index: number; date: YM; lightweight: boolean; score: number; pass: boolean; caught: boolean;
  vetoed?: string; items: { indicator: string; value: number; score: number }[] }
export interface ReviewsState { held: ReviewRecord[]; vetoes: { date: YM; reason: string }[] }
export interface FallRecord { date: YM; leader: string; replacedBy: string; entangled: boolean }
export interface OrdersState { factor: number; until?: YM }
export const LEADER_TRAITS = ['deal_maker', 'cautious'] as const;

export interface CardInstance { id: string; card: string; options: string[]; interrupting: boolean; raisedAt: YM;
  payload?: Record<string, unknown>; expires?: YM }
/** An answered card awaiting its system's tick (§5.5): kept through a paused call, cleared after the tick. */
export interface AnsweredCard { card: CardInstance; option: string }
export type PlayerAction =
  | { type: 'answer_card'; instance: string; option: string }
  | { type: 'set_enforcement'; level: Enforcement }
  | { type: 'set_import_quota'; level: ImportQuota }        // R10d (§5.13)
  | { type: 'set_permit_regime'; regime: PermitRegime }
  | { type: 'set_auto_power'; enabled: boolean; maxBudgetShare?: number }
  | { type: 'set_auto_repay'; enabled: boolean; reserveMonths?: number }
  | { type: 'set_auto_crews'; enabled: boolean }
  | { type: 'set_staffing'; share: number }
  | { type: 'set_bureaus'; on: Bureau[]; reserveMonths?: number }
  | { type: 'create_zone'; use: LandUse; runs: CellRuns; template?: string; intensity?: Intensity; housing?: HousingFor; services?: boolean }
  | { type: 'edit_zone'; zone: number; add?: CellRuns; remove?: CellRuns; use?: LandUse; intensity?: Intensity; housing?: HousingFor; services?: boolean }
  // zoning-and-redevelopment §4.3: a new plan for a block, or for the part named in `runs`; `convert` pays its factories to move
  | { type: 'sell_land'; zone: number; mode: SaleMode; runs?: CellRuns }   // zoning-and-redevelopment §3.4
  | { type: 'change_use'; zone: number; use: LandUse; housing?: HousingFor; runs?: CellRuns; convert?: true }
  | { type: 'remove_zone'; zone: number }
  | { type: 'rename_zone'; zone: number; name: LocalizedString | null }
  // M4 (§5.6): owned by the finance step
  | { type: 'commit_project'; template: string; area?: number; zone?: number; priority?: Priority }
  | { type: 'set_project_priority'; project: number; priority: Priority }
  | { type: 'cancel_project'; project: number }
  | { type: 'contract_team'; team: string; mode: TeamMode; project?: number }
  | { type: 'buy_power'; kw: number; area?: number }   // R8c: city-level; an old action's area is ignored
  | { type: 'draw_credit'; amount: number }            // R11a (§5.14): draw on the regime's construction line
  | { type: 'repay_loans'; amount: number }             // R22 (§5.6): repay principal early from money for projects
  // R2 (buildings-and-construction §13.2): owned by the construction step, with works params, fiscal and network
  | { type: 'commit_works'; zone: number; cells?: CellRuns; priority?: Priority; pace?: WorksPace; crew?: number; upgrade?: true }   // upgrade: raise prepared land to the block's planned density (zoning §4.2)
  | { type: 'firm_ground'; zone: number }              // land-reclamation.md: pay so new ground settles sooner
  | { type: 'build_road'; path: [number, number][]; class?: RoadClass; priority?: Priority; pace?: WorksPace }   // R8d: class defaults to street
  | { type: 'place_structure'; kind: StructureKind; cell: [number, number]; attach: [number, number]; facility?: string; priority?: Priority; pace?: WorksPace }
  | { type: 'cancel_works'; order: number; cells?: CellRuns }
  | { type: 'set_works_paused'; order: number; paused: boolean }
  | { type: 'set_works_priority'; order: number; priority: Priority }
  | { type: 'set_works_crews'; order: number; crews: number }          // R11.2: this order's monthly crew allocation
  | { type: 'set_works_pace'; order: number; pace: WorksPace }         // R9 (§5.6): re-prices the unworked units
  // traffic-and-logistics §3.2: stops are road cells in the order the bus serves them
  | { type: 'create_bus_line'; stops: number[]; fleet: number }
  | { type: 'edit_bus_line'; line: number; stops?: number[]; fleet?: number; active?: boolean }
  | { type: 'remove_bus_line'; line: number };
export type SubStep = 0 | 1 | 2;
export interface ActionLogEntry { date: YM; subStep: SubStep; action: PlayerAction }

export interface History {
  months: YM[];
  registered: number[]; resident: number[]; present: number[]; migrants: number[];
  jobs: Record<Sector, number[]>; employed: Record<Sector, number[]>;
  rentalBeds: number[]; crowding: number[]; rent: number[]; underConstructionM2: number[]; illegalShare: number[];
  inflow: number[]; outflow: number[];
  firmJobs: number[]; firmStaffed: number[]; output: number[]; exports: number[]; valueAdded: number[];
  // M4 (§5.6): nominal yuan per month
  gdp: number[]; revenue: number[]; obligationsDue: number[]; baselineDue: number[]; obligationsPaid: number[];
  projectSpend: number[]; reserve: number[]; debtOutstanding: number[]; austerity: number[];
  // R4 (§5.11): accessible vacancies, turned-away arrivals, service posts and crew construction posts
  vacancies: number[]; turnedAway: number[]; servicePosts: number[]; constructionPosts: number[];
  // R8d (§5.12): unmet freight tonnes a month by `gateway:direction`, aligned with months; absent until freight runs
  freightUnmet?: Record<string, number[]>;
  // run-comparison.md §3: what only a quarter end's state can tell, kept so a running game can look back; `from` is the
  // first one's month. Absent until the first quarter end, and in older saves
  readings?: QuarterReadings;
  // R9.2 (§5.5): the month's electricity consumption in kWh, aligned with months; required from save v8
  electricity: number[];
  // R10a (§5.13): the month's value added by sector, aligned with months; construction is a part of secondary. From save v9
  gdpSector: SectorSeries;
}
export interface QuarterReadings { from: YM; pay: number[]; income: number[]; level: number[]; pupils: number[]; servedPupils?: number[] }
export interface SectorSeries { primary: number[]; secondary: number[]; tertiary: number[]; construction: number[] }

export interface GameState {
  date: YM;
  turn: number;
  subStep: SubStep;
  scenario: { start: YM; turns: number; monthsPerTurn: number; endsWith?: string };   // endsWith: chapters.md §2, the event that stops the run
  grid: { width: number; height: number };
  areas: SliceArea[];
  pops: PopGroup[];
  blocks: BlockStock[];
  /** `noBuildUntil` (village-choice §3): after a clearance villagers start no floor before this month. */
  villagePlots: { area: number; footprintM2: number; noBuildUntil?: YM }[];
  labour: LabourMarket;
  housing: HousingMarket[];
  migration: MigrationState;
  policy: PolicyLevers;
  zones: Zone[];              // id order
  nextZoneId: number;
  firms: Firm[];              // id order
  nextFirmId: number;
  needs?: NeedsState;         // needs-and-mood §5; absent until the first month, and in older saves
  traffic?: TrafficState;     // traffic-and-logistics §8: last month's journeys; absent until the first month, and in older saves
  buses?: BusState;           // traffic-and-logistics §3.2: the city's bus lines; absent until the first one
  fiscal: FiscalState;        // M4 (§5.6)
  servicedLand: CellRuns;     // serviced cells (三通一平), sorted runs
  landTier?: LandTier;        // zoning-and-redevelopment §5: absent = all standard
  parkLand?: CellRuns;        // §3.3 there: landscaped park cells, sorted runs; they stay a park whatever the plan says. Absent = none
  filled?: number[];          // land-reclamation.md: water cells that are land now, sorted; absent = none
  settling?: SettlingCell[];  // and those of them not yet firm enough to build on, by cell; absent = none
  floor?: FloorRecord[];      // the same section: absent = a save from before the records, not placed yet
  landSales?: LandSale[];     // §3.4 there: every lot offered, in order; absent = none
  cellWorks: CellWork[];      // R1 (b&c §13.1): one per committed cell, sorted by cell; empty until R2 writes them
  structures: PlacedStructure[];   // R1: placed sources and facilities, id order
  nextStructureId: number;
  roads: number[];            // R2 (b&c §13.2): built road cells, sorted; start-network roads stay content
  worksOrders: WorksOrder[];  // R2: municipal works orders, id order
  nextOrderId: number;
  requisitioned: number[];    // R8a (§5.5): cells whose land compensation is owed or paid, sorted; required from save v6
  power: PowerState;          // R8c (§5.5): the city's purchased power; required from save v6
  crew: CrewArrival[];        // R9 (§5.6): permanent crew arrivals, sorted by from, then team; required from save v7
  roadClass?: Record<RoadClass, number[]>;   // R8d (§5.12): class overrides, sorted cells; absent: start route class, else street
  roadsApart?: [number, number][];           // b&c §13.5: touching road cells that don't join, low cell first, sorted; absent: none
  // R3 (b&c §13.3): m² of industrial demand banked toward the next organic firm; R10b (§5.13): the collectives' bank, absent = 0;
  // R10c: the trading firms' bank; officeM2: offices wanted that have no land yet
  growth: { carry: number; collectiveCarry?: number; commercialCarry?: number; officeM2?: number };
  events: EventsState;        // M5a (§5.7)
  sez: SezState;
  neighbours?: Neighbour[];       // semi-independent-zones.md: land somebody else runs, in joining order; absent = none
  joined?: JoinedArea[];          // new-land §4: the areas opened during the run; absent = none
  shekou: ShekouState;
  leadership: LeadershipState;
  climate: Climate;           // M5b (§5.8)
  sweep: Sweep;
  reviews: ReviewsState;
  falls: FallRecord[];
  orders: OrdersState;
  ended?: { date: YM; reason: 'failure' | 'recalled' | 'visit' };   // R22 (§5.8): recalled after failed reviews   // the run ended early: by the climate or the closing visit
  pendingCards: CardInstance[];
  answered: AnsweredCard[];
  actionLog: ActionLogEntry[];
  history: History;
}

/** content/slice/scenario.yaml, parsed. */
export interface ScenarioContent {
  start: string; turns: number; months_per_turn: number;
  ends_with?: string;                                  // chapters.md §2: the chapter-end event that stops the run here
  chapters?: readonly ChapterContent[];
}
/** One chapter (chapters.md §2): the run plays on past every one but the last. */
export interface ChapterContent { id: string; name: LocalizedString; turns: number; ends_with?: string }

/** data/starts/slice_areas.json (pipeline/m1_areas.py), parsed. */
export interface AreasContent {
  format: number;
  areas_sha256: string;
  grid: { width: number; height: number; cell_m: number; origin_top_left: [number, number]; crs: string };
  areas: {
    id: number; key: string; name: LocalizedString; access: AreaAccess; flag?: 'shekou_enclave';
    proxy_subdistricts: string[]; cell_count: number; runs: [number, number, number][];
  }[];
}

/** content/slice/start_1979.yaml, parsed (§5.2). */
export interface StartContent {
  policy: { permit_regime: PermitRegime; enforcement: Enforcement };
  era: string;
  rights: { title: string; share: number }[];
  areas: StartArea[];
  /** new-land §3: what waits in the closed areas; nothing in the state until an open_area effect brings it in. */
  closed_areas?: ClosedArea[];
}
export interface ClosedArea extends StartArea { road?: [number, number, number][] }   // its old main road, as row runs
export interface StartArea {
    area: number;
    pops: Partial<Record<PopKind, number>>;
    base_jobs: Record<Sector, number>;
    housing_m2: Record<HousingArchetype, number>;
    village_footprint_m2: number;
    utilities: { water_m3_day: number; power_kw: number };   // spare capacity for new industry (§5.5)
}

export const AREAS_FORMAT = 1;

/** Expand row runs [y, x0, x1] (inclusive) into sorted cell indices y * width + x. */
export function cellsFromRuns(runs: [number, number, number][], width: number): Uint32Array {
  let n = 0;
  for (const [, x0, x1] of runs) n += x1 - x0 + 1;
  const out = new Uint32Array(n);
  let k = 0;
  for (const [y, x0, x1] of runs) for (let x = x0; x <= x1; x++) out[k++] = y * width + x;
  return out.sort();
}

const zeroBySector = (): Record<Sector, number> =>
  Object.fromEntries(SECTORS.map((s) => [s, 0])) as Record<Sector, number>;
const seriesBySector = (): Record<Sector, number[]> =>
  Object.fromEntries(SECTORS.map((s) => [s, []])) as unknown as Record<Sector, number[]>;
const isCount = (n: unknown) => typeof n === 'number' && Number.isInteger(n) && n >= 0;

export function emptyHistory(): History {
  return { months: [], registered: [], resident: [], present: [], migrants: [], jobs: seriesBySector(),
    employed: seriesBySector(), rentalBeds: [], crowding: [], rent: [], underConstructionM2: [], illegalShare: [],
    inflow: [], outflow: [], firmJobs: [], firmStaffed: [], output: [], exports: [], valueAdded: [],
    gdp: [], revenue: [], obligationsDue: [], baselineDue: [], obligationsPaid: [], projectSpend: [], reserve: [],
    debtOutstanding: [], austerity: [], vacancies: [], turnedAway: [], servicePosts: [], constructionPosts: [],
    electricity: [], gdpSector: { primary: [], secondary: [], tertiary: [], construction: [] } };
}

/** content/slice/leaders.yaml (§5.7): the pair, fictional, with the Phase 1 traits. */
export function compileLeaders(raw: unknown): LeaderContent[] {
  if (!Array.isArray(raw)) throw new Error('leaders: expected a list');
  const seen = new Set<string>();
  const out = raw.map((r: Record<string, any>, i): LeaderContent => {
    if (typeof r?.id !== 'string' || !r.id) throw new Error(`leaders[${i}]: id is missing`);
    if (seen.has(r.id)) throw new Error(`leaders: duplicate id ${r.id}`);
    seen.add(r.id);
    if (r.fictional !== true) throw new Error(`${r.id}: leaders are fictional composites; set fictional: true`);
    if (typeof r.name?.zh !== 'string' || typeof r.name?.en !== 'string') throw new Error(`${r.id}: name needs zh and en`);
    if (r.role !== 'secretary' && r.role !== 'mayor') throw new Error(`${r.id}: role must be secretary or mayor`);
    const traits = Array.isArray(r.traits) ? r.traits : [];
    for (const t of traits) if (!(LEADER_TRAITS as readonly string[]).includes(t)) throw new Error(`${r.id}: unknown trait ${t}`);
    if (!(typeof r.rapport === 'number' && r.rapport >= -100 && r.rapport <= 100)) throw new Error(`${r.id}: rapport must be in [-100, 100]`);
    if (r.replacement_for !== undefined && r.replacement_for !== r.role) {
      throw new Error(`${r.id}: replacement_for must be its own role (${r.role})`);
    }
    return { id: r.id, name: { zh: r.name.zh, en: r.name.en }, role: r.role as LeaderRole, traits: [...traits], rapport: r.rapport,
      ...(r.replacement_for ? { replacementFor: r.replacement_for as LeaderRole } : {}) };
  });
  // one Secretary and one Mayor in office (leadership §6); the bench holds the rest
  for (const role of ['secretary', 'mayor'] as const) {
    if (out.filter((l) => l.role === role && !l.replacementFor).length > 1) throw new Error(`leaders: more than one ${role} in office`);
  }
  return out;
}

/** An area's state record before anything happens in it. */
export function sliceAreaOf(a: AreasContent['areas'][number], width: number): SliceArea {
  const cells = cellsFromRuns(a.runs, width);
  if (cells.length !== a.cell_count) throw new Error(`area ${a.id}: runs give ${cells.length} cells, not ${a.cell_count}`);
  return {
    id: a.id, key: a.key, name: { zh: a.name.zh, en: a.name.en }, cells, access: a.access,
    ...(a.flag ? { flag: a.flag } : {}),
    utilities: { waterCap: 0, powerCap: 0 },
    facilities: { schoolPlaces: 0, clinicVisits: 0, leisurePlaces: 0, culturePlaces: 0, policePosts: 0 },
    illegalFloorShare: 0,
    serviceGap: 0,
    roadKm: 0,
  };
}

/** What a start row puts in an area: its people, base jobs, houses, village plot and housing market (§5.2, new-land §3). */
export function startStocks(area: SliceArea, s: StartArea, rights: StartContent['rights'], era: number, params: SliceParams) {
  const pops: PopGroup[] = [];
  const baseJobs: LabourMarket['baseJobs'] = [];
  for (const kind of POP_KINDS) {
    const n = s.pops[kind] ?? 0;                           // a start file may leave out a kind nobody belongs to yet
    if (!isCount(n)) throw new Error(`start area ${area.id}: pops.${kind} must be a count`);
    if (n === 0) continue;
    pops.push({ area: area.id, kind, registration: REGISTRATION[kind], size: n, stayedSixMonths: n,
      underSix: [0, 0, 0, 0, 0, 0], present: n, employed: zeroBySector(), wage: 0, savings: 0, mood: 0.5 });
  }
  for (const sector of SECTORS) {
    const j = s.base_jobs[sector];
    if (!isCount(j)) throw new Error(`start area ${area.id}: base_jobs.${sector} must be a count`);
    baseJobs.push({ area: area.id, sector, jobs: j });
  }
  const cohorts: Cohort[] = [];
  for (const arch of HOUSING_ARCHETYPES) {
    const m2 = s.housing_m2[arch];
    if (!(m2 >= 0)) throw new Error(`start area ${area.id}: housing_m2.${arch} must be >= 0`);
    if (m2 > 0) cohorts.push({ era, use: USE_OF[arch], stage: 'completed', legality: 'permitted', m2, archetype: arch });
  }
  // the offices, hotels and warehouses the opening's people off the land work in (b&c §13.3)
  const offices = Math.round((params.growth?.offices?.opening_m2_per_job ?? 0) * SECTORS.reduce((n, k) => n + (k === 'farming_fishing' ? 0 : s.base_jobs[k]), 0));
  if (offices > 0) cohorts.push({ era, use: USE_OF.office, stage: 'completed', legality: 'permitted', m2: offices, archetype: 'office' });
  const u = s.utilities;
  if (!u || !(u.water_m3_day >= 0) || !(u.power_kw >= 0)) throw new Error(`start area ${area.id}: utilities need water_m3_day and power_kw >= 0`);
  const block: BlockStock = { blockId: area.id, cell: area.cells[0] ?? 0, area: area.id, cohorts, events: [],
    rightsSummary: rights.map((r) => ({ ...r })) };
  // the market as housing (step 7) would compute it, with rent at its target, so the start is at rest (§5.2)
  const beds = bedsByPool(block, params);
  const occupants = {
    local: pops.reduce((a, p) => a + (isMigrant(p.kind) ? 0 : p.size), 0),
    rental: pops.reduce((a, p) => a + (isMigrant(p.kind) ? p.size : 0), 0),
  };
  const crowding = occupants.rental / Math.max(1, beds.rental);
  const H = params.housing;
  const housing: HousingMarket = { area: area.id, beds, occupants, crowding,
    rent: H.base_rent * Math.pow(Math.max(crowding, H.crowding_floor), H.rent_elasticity), turnedAway: 0 };
  return { pops, baseJobs, block, villagePlot: { area: area.id, footprintM2: s.village_footprint_m2 }, housing,
    utilities: { waterCap: u.water_m3_day, powerCap: u.power_kw } };
}

export function createInitialState(content: {
  scenario: ScenarioContent; areas: AreasContent; start: StartContent; params: SliceParams;
  leaders?: readonly LeaderContent[];                        // M5a (§5.7): without them, no shortcut is offered
  events?: EventContent;                                     // R7 (§5.8): the turn-0 beats fire here; without, in month 1
}): GameState {
  const { scenario, areas, start, params } = content;
  if (scenario.months_per_turn !== 3) throw new Error('the slice has three monthly sub-steps per turn (§2)');
  if (!Number.isInteger(scenario.turns) || scenario.turns <= 0) throw new Error('scenario.turns must be a positive integer');
  if (areas.format !== AREAS_FORMAT) throw new Error(`slice_areas.json format ${areas.format}, expected ${AREAS_FORMAT}`);
  const startYM = parseYM(scenario.start);
  if (startYM % 3 !== 0) throw new Error(`the start month ${scenario.start} is not the first month of a quarter`);
  const era = params.eras.findIndex((e) => e.id === start.era);
  if (era < 0) throw new Error(`start era ${start.era} is not in params.eras`);

  const seen = new Set<number>();
  const sliceAreas: SliceArea[] = areas.areas.map((a) => {
    if (seen.has(a.id)) throw new Error(`duplicate area id ${a.id}`);
    seen.add(a.id);
    return sliceAreaOf(a, areas.grid.width);
  });

  const pops: PopGroup[] = [];
  const blocks: BlockStock[] = [];
  const villagePlots: GameState['villagePlots'] = [];
  const baseJobs: LabourMarket['baseJobs'] = [];
  const housing: HousingMarket[] = [];
  const startAreas = new Map(start.areas.map((s) => [s.area, s]));
  for (const area of sliceAreas) {                           // state order = AREA_ORDER
    const s = startAreas.get(area.id);
    if (!s) continue;
    if (area.access !== 'playable') throw new Error(`area ${area.id} is ${area.access} and has no pops (§6.1)`);
    const x = startStocks(area, s, start.rights, era, params);
    pops.push(...x.pops);
    baseJobs.push(...x.baseJobs);
    blocks.push(x.block);
    villagePlots.push(x.villagePlot);
    housing.push(x.housing);
    area.utilities = x.utilities;
  }
  for (const s of start.areas) if (!seen.has(s.area)) throw new Error(`start names unknown area ${s.area}`);

  const lagLen = params.migration.network_lag_months;
  const stockOf = (k: MigrantKind) => pops.filter((p) => p.kind === k).reduce((a, p) => a + p.size, 0);
  const s: GameState = {
    date: startYM,
    turn: 0,
    subStep: 0,
    scenario: { start: startYM, turns: scenario.turns, monthsPerTurn: scenario.months_per_turn,
      ...(scenario.ends_with ? { endsWith: scenario.ends_with } : {}) },
    grid: { width: areas.grid.width, height: areas.grid.height },
    areas: sliceAreas,
    pops,
    blocks,
    villagePlots,
    labour: { wage: { ...params.labour.wage_start }, jobs: [], baseJobs, held: [], servicePosts: [] },
    housing,
    migration: { stockLag: {
      migrant_factory: Array(lagLen).fill(stockOf('migrant_factory')),
      migrant_construction: Array(lagLen).fill(stockOf('migrant_construction')),
    } },
    policy: { permitRegime: start.policy.permit_regime, enforcement: start.policy.enforcement },
    zones: [],
    nextZoneId: 1,
    firms: [],
    nextFirmId: 1,
    fiscal: initialFiscal(params),
    servicedLand: [],
    floor: [],
    cellWorks: [],
    structures: [],
    nextStructureId: 1,
    roads: [],
    worksOrders: [],
    nextOrderId: 1,
    requisitioned: [],
    power: { purchases: [] },
    crew: [],
    growth: { carry: 0 },
    events: { fired: [], unlocked: [] },
    sez: {},
    shekou: { captured: 0, jobs: 0, carry: 0 },
    leadership: {
      leaders: (content.leaders ?? []).filter((l) => !l.replacementFor).map(toLeader),
      entangled: [],
      bench: (content.leaders ?? []).filter((l) => l.replacementFor).map(toLeader),
    },
    climate: { reformWind: params.climate.reform_wind, scrutiny: 0, overQuarters: 0 },
    sweep: {},
    reviews: { held: [], vetoes: [] },
    falls: [],
    orders: { factor: 1 },
    pendingCards: [],
    answered: [],
    actionLog: [],
    history: emptyHistory(),
  };
  if (content.events) openingBeats(s, content.events);
  return s;
}

const toLeader = (l: LeaderContent): Leader => ({ id: l.id, name: { ...l.name }, role: l.role, traits: [...l.traits],
  disciplineRisk: 0, rapport: l.rapport, standing: 50 });

/** Cards are plain JSON; the payload is copied whole. */
const copyCard = (c: CardInstance): CardInstance => ({ ...c, options: [...c.options],
  ...(c.payload ? { payload: JSON.parse(JSON.stringify(c.payload)) as Record<string, unknown> } : {}) });

const copyBySector = <T>(r: Record<Sector, T>, f: (v: T) => T): Record<Sector, T> =>
  Object.fromEntries(SECTORS.map((s) => [s, f(r[s])])) as Record<Sector, T>;

/**
 * A copy that step() may change. Area cells are shared: nothing writes them. Append-only logs (the action log,
 * block events, history series) copy the array but share entries, which are never changed after they are written.
 */
export function cloneState(s: GameState): GameState {
  const h = s.history;
  return {
    ...s,
    scenario: { ...s.scenario },
    grid: { ...s.grid },
    areas: s.areas.map((a) => ({ ...a, name: { ...a.name }, utilities: { ...a.utilities }, facilities: { ...a.facilities } })),
    pops: s.pops.map((p) => ({ ...p, underSix: [...p.underSix] as Queue6, employed: { ...p.employed }, ...(p.needs ? { needs: { ...p.needs } } : {}),
      ...(p.living ? { living: { ...p.living, month: { ...p.living.month } } } : {}) })),
    ...(s.needs ? { needs: { start: s.needs.start.map((x) => ({ ...x })) } } : {}),
    ...(s.traffic ? { traffic: cloneTraffic(s.traffic) } : {}),
    ...(s.buses ? { buses: cloneBuses(s.buses) } : {}),
    blocks: s.blocks.map((b) => ({ ...b, cohorts: b.cohorts.map((c) => ({ ...c })), events: [...b.events],
      rightsSummary: b.rightsSummary.map((r) => ({ ...r })) })),
    villagePlots: s.villagePlots.map((v) => ({ ...v })),
    labour: { wage: { ...s.labour.wage }, ...(s.labour.jobValue !== undefined ? { jobValue: s.labour.jobValue } : {}), jobs: s.labour.jobs.map((j) => ({ ...j })), ...(s.labour.organisations ? { organisations: { waiting: s.labour.organisations.waiting, posts: s.labour.organisations.posts.map((x) => ({ ...x })) } } : {}),
      baseJobs: s.labour.baseJobs.map((j) => ({ ...j })),
      held: s.labour.held.map((h) => ({ ...h })), servicePosts: s.labour.servicePosts.map((x) => ({ ...x })) },
    housing: s.housing.map((m) => ({ ...m, beds: { ...m.beds }, occupants: { ...m.occupants } })),
    migration: { stockLag: { migrant_factory: [...s.migration.stockLag.migrant_factory],
      migrant_construction: [...s.migration.stockLag.migrant_construction] } },
    policy: {
      ...s.policy,
      ...(s.policy.autoPower ? { autoPower: { ...s.policy.autoPower } } : {}),
      ...(s.policy.bureaus ? { bureaus: { on: [...s.policy.bureaus.on], reserveMonths: s.policy.bureaus.reserveMonths } } : {}),
      ...(s.policy.autoRepay ? { autoRepay: { ...s.policy.autoRepay } } : {}),
    },
    zones: s.zones.map((z) => ({ ...z, ...(z.services ? { services: { ...z.services, plots: [...z.services.plots] } } : {}), runs: z.runs.map((r) => [...r] as CellRuns[number]), name: { ...z.name } })),
    firms: s.firms.map((f) => ({ ...f, ...(f.terms ? { terms: { ...f.terms } } : {}) })),
    fiscal: cloneFiscal(s.fiscal),
    servicedLand: s.servicedLand.map((r) => [...r] as CellRuns[number]),
    ...(s.landTier ? { landTier: { low: s.landTier.low.map((r) => [...r] as CellRuns[number]), high: s.landTier.high.map((r) => [...r] as CellRuns[number]) } } : {}),
    ...(s.parkLand ? { parkLand: s.parkLand.map((r) => [...r] as CellRuns[number]) } : {}),
    ...(s.filled ? { filled: [...s.filled] } : {}),
    ...(s.settling ? { settling: s.settling.map((x) => ({ ...x })) } : {}),
    ...(s.floor ? { floor: s.floor.map((r) => ({ ...r })) } : {}),
    ...(s.landSales ? { landSales: s.landSales.map((x) => ({ ...x })) } : {}),
    ...(s.neighbours ? { neighbours: s.neighbours.map((n) => ({ ...n, runs: n.runs.map((r) => [...r] as CellRuns[number]), streets: [...n.streets],
      ...(n.publicRoad ? { publicRoad: [...n.publicRoad] } : {}), bank: { ...n.bank } })) } : {}),
    cellWorks: s.cellWorks.map((w) => ({ ...w })),
    structures: s.structures.map((x) => ({ ...x })),
    roads: [...s.roads],
    worksOrders: s.worksOrders.map(cloneOrder),
    requisitioned: [...s.requisitioned],
    power: { purchases: s.power.purchases.map((x) => ({ ...x })) },
    crew: s.crew.map((x) => ({ ...x })),
    ...(s.roadClass ? { roadClass: { track: [...s.roadClass.track], street: [...s.roadClass.street], avenue: [...s.roadClass.avenue] } } : {}),
    ...(s.roadsApart ? { roadsApart: s.roadsApart.map(([a, b]): [number, number] => [a, b]) } : {}),
    growth: { ...s.growth },
    events: { fired: [...s.events.fired], unlocked: [...s.events.unlocked],   // fired entries are never changed
      ...(s.events.modifiers ? { modifiers: s.events.modifiers.map((m) => ({ ...m })) } : {}) },
    sez: { ...s.sez },
    ...(s.joined ? { joined: s.joined.map((j) => ({ ...j })) } : {}),
    shekou: { ...s.shekou },
    leadership: { leaders: s.leadership.leaders.map((l) => ({ ...l, name: { ...l.name }, traits: [...l.traits] })),
      entangled: [...s.leadership.entangled],
      bench: s.leadership.bench.map((l) => ({ ...l, name: { ...l.name }, traits: [...l.traits] })) },
    climate: { ...s.climate },
    sweep: { ...s.sweep },
    reviews: { held: [...s.reviews.held], vetoes: [...s.reviews.vetoes] },   // records are never changed after they are written
    falls: [...s.falls],
    orders: { ...s.orders },
    ...(s.ended ? { ended: { ...s.ended } } : {}),
    pendingCards: s.pendingCards.map(copyCard),
    answered: s.answered.map((a) => ({ card: copyCard(a.card), option: a.option })),
    actionLog: [...s.actionLog],
    history: {
      months: [...h.months], registered: [...h.registered], resident: [...h.resident], present: [...h.present],
      migrants: [...h.migrants], jobs: copyBySector(h.jobs, (a) => [...a]), employed: copyBySector(h.employed, (a) => [...a]),
      rentalBeds: [...h.rentalBeds], crowding: [...h.crowding], rent: [...h.rent],
      underConstructionM2: [...h.underConstructionM2], illegalShare: [...h.illegalShare],
      inflow: [...h.inflow], outflow: [...h.outflow],
      firmJobs: [...h.firmJobs], firmStaffed: [...h.firmStaffed], output: [...h.output], exports: [...h.exports],
      valueAdded: [...h.valueAdded],
      gdp: [...h.gdp], revenue: [...h.revenue], obligationsDue: [...h.obligationsDue], baselineDue: [...h.baselineDue],
      obligationsPaid: [...h.obligationsPaid], projectSpend: [...h.projectSpend], reserve: [...h.reserve],
      debtOutstanding: [...h.debtOutstanding], austerity: [...h.austerity],
      vacancies: [...h.vacancies], turnedAway: [...h.turnedAway], servicePosts: [...h.servicePosts],
      constructionPosts: [...h.constructionPosts], electricity: [...h.electricity],
      gdpSector: { primary: [...h.gdpSector.primary], secondary: [...h.gdpSector.secondary], tertiary: [...h.gdpSector.tertiary],
        construction: [...h.gdpSector.construction] },
      ...(h.freightUnmet ? { freightUnmet: Object.fromEntries(Object.entries(h.freightUnmet).map(([k, v]) => [k, [...v]])) } : {}),
      ...(h.readings ? { readings: { from: h.readings.from, pay: [...h.readings.pay], income: [...h.readings.income], level: [...h.readings.level],
        pupils: [...h.readings.pupils], ...(h.readings.servedPupils ? { servedPupils: [...h.readings.servedPupils] } : {}) } } : {}),
    },
  };
}

/** The scenario is over after its last turn, or once it has ended early (§5.8: the failure state, the closing visit). */
export function isFinished(s: GameState): boolean {
  return s.turn >= s.scenario.turns || s.ended !== undefined;
}

/** The run reached the end it was playing for: its last turn, or the event that closes its chapter (chapters.md §2). */
export const reachedEnd = (s: GameState): boolean =>
  s.ended ? s.ended.reason === 'visit' : s.turn >= s.scenario.turns;

