/** params/slice.yaml, parsed (phase1-slice.md §5.2, §8). Validated once; never stored in GameState. */
import type { YM } from './ym.js';
import type { Enforcement, HousingArchetype, ImportQuota, Intensity, MigrantKind, Ownership, PermitRegime, PopKind, NeedKind, Sector, ServiceNeed } from './enums.js';
import { PERIODS, TRIP_PURPOSES, type Period, type TripPurpose } from './traffic-state.js';
import { ENFORCEMENT_LEVELS, HOUSING_ARCHETYPES, IMPORT_QUOTAS, MIGRANT_KINDS, OWNERSHIPS, PERMIT_REGIMES, POP_KINDS, SECTORS, NEEDS, SERVICE_NEEDS } from './enums.js';

export interface SliceParams {
  eras: { id: string; structural_max_floors: number }[];
  labour: {
    participation: Record<PopKind, number>;
    fill_order: Record<Sector, PopKind[]>;
    wage_start: Record<Sector, number>;
    wage_floor: Record<Sector, number>;
    wage_speed: number;              // fallback speed for both directions when the split speeds are absent
    wage_speed_up?: number;          // R11b (§5.14): the market's upward response, faster than its downward one
    wage_speed_down?: number;
    construction_jobs_per_m2: number;
    turnover_month: number;          // R4 (§5.11): share of each job row's migrant holders who quit to idle each month
    jobs_per_crew_unit: number;      // R4 (§5.11): construction jobs per crew unit a project or works order uses
  };
  /** needs-and-mood.md §3: the share of a kind's people who are children, by stage. Absent = no children are counted. */
  households?: HouseholdParams;
  /** needs-and-mood.md §5, §6. Absent = no group is judged. */
  needs?: NeedsParams;
  /** bureaus.md: a bureau builds while a district's cover is under `cover`, where a new building fills `wanted` of its places, at most `at_once` under way, and all bureaus together for `income_share` of the last year's income. */
  bureaus?: { cover: number; wanted: number; at_once: number; income_share: number };
  living?: LivingParams;
  /** needs-and-mood §17: what people's lives change in the city; needs `living` and `needs`. Absent = shown only. */
  feedback?: FeedbackParams;
  /** traffic-and-logistics §8. Absent = no journeys are worked out. */
  traffic?: TrafficParams;
  migration: {
    inland_wage: number;
    inland_wage_growth_month?: number;   // R11b (§5.14): the outside benchmark's slower growth, so the gap widens
    base: Record<MigrantKind, number>;
    sector: Record<MigrantKind, Sector>;
    pull_sectors: Record<MigrantKind, Sector[]>;   // R4 (§5.11)
    K_vac: number; network_alpha: number; K_net: number; network_lag_months: number;
    permit_factor: Record<PermitRegime, number>;
    base_exit: number; unemployment_push: number; housing_push: number;
    spring: { away_months: number[]; away_share: number; nonreturn: number; nonreturn_unemployment: number };
  };
  housing: {
    m2_per_bed: Record<HousingArchetype, number>;
    flat_sizes?: readonly FlatSize[];                // needs-and-mood.md §4: compiled from content/slice/prices.yaml, never in params
    base_rent: number; rent_elasticity: number; crowding_floor: number; rent_speed: number; crowding_max: number;
    /** R11c (§5.14): worksite sheds, derived from construction jobs; absent = none. */
    sheds?: { beds_per_construction_job: number; scrutiny_per_1000: number };
    /** needs-and-mood §16: look for another room before leaving the city; absent = leave at once. */
    rehousing?: { less_crowded: number; rent_share: number };
  };
  village_build: {
    build_cost_per_m2: number; horizon_months: number; hurdle: number;
    p_enforce: Record<Enforcement, number>;
    response: number; max_start_m2_per_villager_month: number; duration_months: number;
    legal_floors: number; enforcement_max_floors: Record<Enforcement, number>;
  };
  zoning: {
    names: { min_overlap: number; max_offset_cells: number; max_scale_ratio: number;
      weights: { overlap: number; offset: number; scale: number } };
  };
  industry: {
    max_far: number; premises_jobs_per_area: number; premises_output_factor: number; order_index: number;
    by_ownership: Record<Ownership, OwnershipParams>;
  };
  investors: {
    offer_months: number;
    archetypes: Record<string, {
      rate_per_quarter: number; jobs: [number, number]; dorm_beds_per_job: number; build_months: number; ramp_months: number;
      tax_holiday_months?: number;     // M5a (§5.7): no value-added tax in a firm's first months open
    }>;
  };
  // M5a (§5.7)
  events: Record<string, { jobs?: number; cost?: number; scrutiny?: number; standing?: number; area?: number; factor?: number;
    months?: number; tax_holiday_months?: number; land_fee_factor?: number;
    [field: string]: number | undefined }>;   // R9 (§5.8): a modifier's factor and months, by the field names its effect gives
  readiness: {
    areas: number[];
    weights: { roads: number; serviced_land: number; water_power: number };
    road_reach_cells: number;
    full_at: { roads: number; serviced_land: number };
    standard_wave: { ownership: Ownership; jobs: number };
    first_wave: { min_cards: number; max_cards: number };
  };
  sez: { priorities: Record<string, Record<string, number>> };
  shekou: { capture_share: number };
  shortcut: { discipline_weight: number; rapport_on_decline: number; land_fee_factor: number; extra_tax_holiday_months: number };
  // M5b (§5.8)
  climate: {
    reform_wind: number; scrutiny_decay: number; failure_threshold: number; failure_quarters: number;
    permit_factor: Record<PermitRegime, number>;
    gain: { loose_permit: number; illegal_share: number; grey_land_per_100k: number; shortcut: number;
      shed_per_1000?: number;     // R11c (§5.14): the province notices crowded worksite sheds
      shed_city_people?: number };   // chapters.md §4: above this many people the beds count as a share of the city; absent = never
  };
  sweep: { cash_cost: number; mood_penalty: number; campaign_months: number; visible_cut: number; base_p: number };
  review: { pass_mark: number; standing_pass: number; standing_fail: number; scrutiny_relief: number; scrutiny_fail: number;
    /** R22 (§5.8): the Secretary's standing at or below which a failed review ends the run. */
    recall_at: number;
    /** R22: what a failed review costs over the next year: factors on the investor rate and the provincial grant. */
    fail_year: { investor_rate: number; grant: number; months: number } };
  fall: { base: number; k: number; threshold: number; freeze_months: number; scrutiny: number };
  // M4 (§5.6)
  fiscal: {
    start_regime: string;
    start_balances: { general: number; land: number; debt: number; forex_usd: number };
    provincial_base_grant_per_year: number;
    county_base_revenue_per_month: number;
    county_base_obligations_per_month: number;
    admin_per_resident_month: number; police_per_present_month: number; sanitation_per_m2_month: number;
    /** public-servants.md §2: city officials per settled resident. The administration line pays them, and its rest runs their offices. Absent = none are named. */
    officials_per_resident?: number;
    school_per_pupil_month?: number;         // fiscal-and-macro §6.1: per-pupil municipal education baseline; absent = 0
    collection_efficiency: number;
    reserve_months: number;
    forex: { retention_share: number; yuan_per_usd: number };
    short_loan: { revenue_multiple: number; rate_month: number; term_months: number };
    austerity_max_cut: number;
    loan: { principal: number; rate_month: number; grace_months: number; term_months: number; offer_months: number };
    cancel_penalty: number;
    /** R6 test: bought power, a monthly service obligation per kW. The network is assumed. */
    power_import: {
      yuan_per_kw_month: number; lead_months: number; max_kw: number;
      tiers?: { requires: string; max_kw: number }[];
    };   // R8c (§5.5): the city's purchased power; tiers raise the ceiling as grid links unlock
  };
  capacity: { local_crew: number; crew_per_m2: number };
  construction: { cost_per_m2: { standard_factory: number; dormitory: number; state_flats: number; shop_market: number; office: number } };
  projects: Record<string, ProjectParams>;
  teams: Record<string, { crew: number; mobilization_months: number; duration_months: number; cost_per_month: number }>;
  gdp: { base_va_per_job_month: Record<Sector, number>; follows_wages?: boolean;
    pay_share: Record<Sector, number>; firm_reference: Record<'factory' | 'services', number> };   // follows_wages: a job's value rises with its sector's wage (phase1-slice §5.14)
  works?: WorksParams;                   // R2 (buildings-and-construction §13.2): absent = no works actions
  neighbours?: Record<string, NeighbourParams>;   // semi-independent-zones.md §4: by content id; absent = none
  land_sale?: LandSaleParams;            // zoning-and-redevelopment §3.4: absent = land can't be sold
  growth?: GrowthParams;                 // R3 (buildings-and-construction §13.3): absent = no organic growth
  power: { consumption: { hours_month: number; firm_load_factor: number; kwh_person_month: number; kwh_job_month: number } };
  freight?: FreightParams;               // R8d (§5.12): absent, or without works.roads or gateways, = no freight limit
  trade?: TradeParams;                   // R10c (§5.13): absent = no customs
}

/** needs-and-mood.md §5, §6. Placeholders, not sourced. */
export interface NeedsParams {
  weights: Record<PopKind, Record<NeedKind, number>>;   // each kind's sum to 1; hk_manager's are all 0
  curve: { half: number; full: number; steepness: number };   // the score at half and at full cover, and the bend below half
  per_person: Record<Exclude<ServiceNeed, 'school'>, number>;   // asked for in a month by one person; schools count pupils
  start_coverage: Record<ServiceNeed, number>;          // what the opening services cover of the start's demand
  /** The opening schools take in more children, up to `full` times their first size, at most `growth_year` more a year. Absent: never. */
  /** public-servants.md §7: places lost for each share of staff cut, and gained for each share added. */
  staffing?: { loss: number; gain: number };
  old_schools?: { full: number; growth_year: number };
  leisure: { per_park_cell: number; per_trader: number };
  /** public-servants.md §3: the police the city always pays for cover `basic_cover` of what every area asks for. Crowding past a bed each, the jobless share and the illegal share of floor each add to what is asked. */
  safety: { basic_cover: number; pressure: { crowding: number; idle: number; illegal: number } };
  beta_per_km: Record<ServiceNeed, number>;             // how fast distance puts people off
  retry_km: number;                              // how far people a full place turned away go on to another one
  /** §7: how far people come to one of these along the roads. Absent, or a type left out: the whole area is as near as can be, and beta_per_km thins the rest. */
  reach?: Partial<Record<FacilityType, ServiceReach>>;
  expected_wage: Record<PopKind, number>;               // yuan a month at the start; grows with the inland wage
  fair_rent_share: number;                              // a renter's rent ÷ wage that counts as full cover
  matters_from: number;                                 // a need with at least this weight can be a group's worst
  bottleneck: number; mood_speed: number;
}

/** Everyone within `best_km` of road comes as readily as from next door, and nobody from `far_km` on. Jams count as extra kilometres. */
export interface ServiceReach { best_km: number; far_km: number }

/** What people buy, by kind of price (population-and-needs.md §4.2). */
export const SPENDING = ['food', 'goods', 'services'] as const;
export type SpendingKind = (typeof SPENDING)[number];
/** needs-and-mood.md §14. Placeholders, not sourced. */
export interface FeedbackParams {
  spending: { opening_share: number; local_share: number };
  migration: { weight: number; half_gain: number };
  mood: { neutral: number; family_arrival: number; family_exit: number; quit: number; output_loss: number };
  /** needs-and-mood.md §19: the school and clinic scores families expect, from `from` at living level `from_level` up to `to`; the weight of schools in it; and the share who leave, or don't come, when all of it is missing. */
  services?: { expect: { from_level: number; to_level: number; from: number; to: number }; school: number; family_exit: number; family_arrival: number };
}
/** One dated year of building prices, as a multiple of the year before. */
export interface BuildYear { from: YM; building: number }
/** In this month a town family's whole income is `times` its pay; between two of these it changes evenly (needs-and-mood.md §14). */
export interface BesidePay { from: YM; times: number }
/** From this month a new family flat takes `times` the opening's floor a person (needs-and-mood.md §4). */
export interface FlatSize { from: YM; times: number }
/** One dated year of prices: how many times dearer each kind is at its end than at its start. */
export type PriceYear = { from: YM } & Record<SpendingKind, number>;
export interface LivingParams {
  scale: { first: number; step: number };       // yuan a person a month at opening prices for level 1, and how much more each level costs
  baskets: { level: number; shares: Record<SpendingKind, number> }[];   // what people at a level spend on, by rising level
  price_growth_month: Record<SpendingKind, number>;
  beside_pay?: readonly BesidePay[];            // needs-and-mood.md §14: compiled from content/slice/prices.yaml, never in params
  price_years?: readonly PriceYear[];           // chapters.md §4: compiled from content/slice/prices.yaml, never in params
  food_min: number;                             // yuan of basic food a person a month, at opening prices
  in_kind: Record<PopKind, number>;             // yuan a person a month from rations and subsidies; follows food prices
  sent_home: Record<PopKind, number>;           // share of wages
  save_share: number;                           // of what is left after bills, food and money home
  buffer_release: number;                       // share of the savings a group will use in a month to keep up its usual life
  landlords_keep: number;                       // share of the village rent left after upkeep
  level_speed: number; expect_up: number; expect_down: number;   // shares of the gap closed a month
  neighbours: number;                           // how far a poorer group looks up at the area's average
  newcomers_expect: Record<PopKind, number>;    // the level they were used to at home, at the start
  home_growth_month: number;                    // levels a month that life at home improves
}

/** needs-and-mood.md §3, §4. Placeholders, not sourced. */
export interface HouseholdParams {
  small_children: Record<PopKind, number>;          // shares of a kind's people: at the start, and in each arriving family
  pupils: Record<PopKind, number>;
  /** Absent: children are counted from the shares, and no family is born, moves in or leaves. */
  families?: {
    small_years: number; school_years: number;      // years below school age, and of school age
    birth_month: number; death_month: number;       // per adult
    arrival_response: number;                       // share of the families wanted who can come in a month
    estates?: { levy: number; wanted: number };       // needs-and-mood §18: what builders pay on top of a flat's price for the block's school and clinic, and the share of one its flats must fill
    pull_sectors: Sector[];                         // whose vacancies draw families
    skilled_share: number;                          // of those drawn by state posts
    unemployment_push: number;                      // share of the unemployed who leave in a month, as a share of the group
    public_posts: { per_person: number; from_people: number };   // state posts per person present above `from_people`
    flats: { response: number; budget_share: number; build_months: number };   // what the city starts in a month
    /** Absent: no state organisation moves in. */
    organisations?: {
      growth_month: number;                         // posts that want to come in a month, as a share of the state posts here
      slows_at: number;                             // that share is halved once this many posts have come, a third at twice as many
      industry_share: number;                       // of their posts, those in factories and building: counted as industry in output
      waiting_months: number;                       // at most this many months' posts wait; the rest go to another city
      tax_rate: number;                             // the city's tax on the value added of their filled posts
      flats_response: number; build_months: number; // share of their missing flats they start in a month, and how long those take
    };
  };
}

/** Selling the use of land (zoning-and-redevelopment §3.4). */
export interface LandSaleParams {
  agreed_yuan_per_m2: number; opening_yuan_per_m2: number; auction_yuan_per_m2: number;   // per m² of land at the standard plan, at `price_index`
  price_index: number;                   // buildPrices in the month those prices are from
  purse_share: number;                   // of a year's output, what all buyers together can spend on land in a year
  max_hectares: number;
  relist_months: number;                 // after an auction without a buyer, how long nobody looks at the lot again
  family_buyers: number;                 // of the families without a flat, the share a developer can sell to
  near_cells: number; place: { edge: number; busy: number };   // price at the edge of town, and what buildings all around add
  spread: { low: number; high: number }; // each bidder's own value, as a share of the lot's
  step: number;                          // a bid's step, as a share of the opening price
  bidders: string[]; agreed_buyer: string;
}

/** Offices, hotels and warehouses (b&c §13.3). */
export interface OfficeParams {
  output_share: number;                  // of a month's output, what is put into them
  build_months: number;
  waiting_months: number;                // at most this many months' worth waits for land
  zone_share: { commercial: number; industrial: number };   // of a zone's floor, the most they take
  min_m2: number;                        // the smallest start
  opening_m2_per_job: number;            // what the opening town has for each job off the land
}

/** Factory estates (b&c §13.3): halls a development company puts up before a tenant signs. */
export interface EstateParams {
  ahead_months: number;                  // unlet floor, standing and building, at most this many months of the renting firms' demand
  build_months: number;
  fit_out_months: number;                // from a firm taking a hall to its opening
  zone_share: number;                    // of a factory zone's free room, the most a month's start may take
  min_m2: number;                        // the smallest start: one hall
  first_m2: number;                      // what the companies' first money puts up at once
  reinvest: number;                      // more under way for each m² they have finished: sales and loans on it
  prepare_cells_month: number;           // hectares of factory ground the companies prepare a month when room runs short; 0 = none
}

/** R3 organic growth (b&c §13.3). Placeholders, not sourced. */
export interface GrowthParams {
  pool_priority: 'high' | 'normal' | 'low';
  response: number;                      // share of a floor gap started in a month
  build_months: number;                  // shop and dormitory cohorts
  spend_share: number;                   // share of wages spent locally
  far: { industrial: number; commercial: number; residential: number };
  industrial: OrganicStream;
  collective?: OrganicStream;            // R10b (phase1-slice §5.13): local collectives, a second stream; absent = none
  commercial?: OrganicStream;            // R10c (§5.13): trading firms on commercial zones; absent = none
  offices?: OfficeParams;                // b&c §13.3: offices, hotels and warehouses; absent = none
  estates?: EstateParams;                // b&c §13.3: factory halls built ahead of their tenants; absent = none
  services: { spend_per_job_month: number; formal_share: number; m2_per_job: number; tax_rate: number };
  residential: { min_crowding: number };
  village_shops: { m2_per_job: number };
  land_cover?: LandCoverParams;          // R8a (phase1-slice §5.5): absent = every cell at factor 1, no compensation
  intensity?: Record<Intensity, IntensityFactors>;   // R8b (phase1-slice §5.3): absent = every tier at factor 1
}
/** A firm ownership's numbers (§5.5); R10c (§5.13): its sector and the share of its turnover bought abroad. */
export interface OwnershipParams {
  output_per_job_month: number; value_added_ratio: number; export_share: number;
  floor_m2_per_job: number; power_kw_per_job: number; water_m3_day_per_job: number;
  sector?: 'factory' | 'services';       // absent = factory
  import_share?: number;                 // absent = 0
}
/** R10c (§5.13): customs on firm inputs and commercial imports. Placeholders; local_share awaits a retention claim. */
export interface TradeParams {
  customs: { input_rate: number; import_rate: number; local_share: number };
  /** R10d (§5.13): by setting, the trading stream's demand factor, the importers' turnover factor, the share of the
   *  quota a month's imports may use, and scrutiny points a month while the quota falls. Absent = as R10c. */
  import_quota?: Record<ImportQuota, ImportQuotaParams>;
}
export interface ImportQuotaParams { demand_factor: number; turnover_factor: number; forex_share: number; scrutiny_gain: number }
/** R10d: the current setting's numbers; balanced when the run has no setting. */
export const quotaParams = (p: SliceParams, level: ImportQuota | undefined): ImportQuotaParams =>
  p.trade?.import_quota?.[level ?? 'balanced'] ?? { demand_factor: 1, turnover_factor: 1, forex_share: 1, scrutiny_gain: 0 };
/** One organic firm stream (b&c §13.3): small firms that build their own premises from banked demand. */
export interface OrganicStream {
  archetype: string; ownership: Ownership; firm_jobs: number;
  firm: { dorm_beds_per_job: number; build_months: number; ramp_months: number };   // the archetype's numbers
  floor_m2_per_month: number;
  min_utility_share: number;             // the area's utility share, with this firm and all sited ones open
  regime_factor: Record<string, number>; // by fiscal regime id; `default` for the rest
  max_backlog_m2?: number;               // R9 (b&c §13.3): no new organic firm in a zone with more floor under construction
  zone_use?: 'industrial' | 'commercial'; // R10c (§5.13): the zones it builds on; absent = industrial
  gateway_reach?: boolean;               // R10c: only in areas with a road path to a Hong Kong gateway
  priority_factor?: Record<string, number>;   // R10c: by the SEZ's first priority; `default` for the rest and before it
}
/** A zone intensity's multiples (§5.3): of the FAR, of a cell's formation money and work, and of a sited firm's power. */
export interface IntensityFactors { far: number; formation_cost: number; formation_work: number; power: number }
const UNIT_INTENSITY: IntensityFactors = { far: 1, formation_cost: 1, formation_work: 1, power: 1 };
/** The factors of a zone's tier (§5.3); no zone, no tier or no params block gives 1s. */
export const intensityOf = (G: GrowthParams | undefined, z?: { intensity?: Intensity }): IntensityFactors =>
  G?.intensity?.[z?.intensity ?? 'standard'] ?? UNIT_INTENSITY;
/** Per formable land-cover class (§5.5): formation cost and compensation, both multiples of works.service. */
export interface LandCoverParams {
  upland: LandCoverFactor; lowland_farm: LandCoverFactor; pond: LandCoverFactor; town: LandCoverFactor;
}
export interface LandCoverFactor { cost: number; compensation: number }

/** An organic firm stream's params (b&c §13.3; R10b, §5.13); `w` names it in the error. */
function validateStream(I: OrganicStream, w: string, p: SliceParams): void {
  const share = (n: unknown) => typeof n === 'number' && n >= 0 && n <= 1;
  if (typeof I?.archetype !== 'string' || !I.archetype || p.investors.archetypes[I.archetype]) {
    throw new Error(`params: ${w}.archetype must be an id of its own, not an investor card archetype`);
  }
  if (!(I.firm?.dorm_beds_per_job >= 0) || !Number.isInteger(I.firm.build_months) || I.firm.build_months < 1
    || !Number.isInteger(I.firm.ramp_months) || I.firm.ramp_months < 1) {
    throw new Error(`params: ${w}.firm needs dorm_beds_per_job >= 0 and whole build_months and ramp_months >= 1`);
  }
  if (!(OWNERSHIPS as readonly string[]).includes(I.ownership)) throw new Error(`params: ${w}.ownership ${I.ownership} is unknown`);
  if (!Number.isInteger(I.firm_jobs) || I.firm_jobs < 1) throw new Error(`params: ${w}.firm_jobs must be a positive integer`);
  if (!(I.floor_m2_per_month >= 0)) throw new Error(`params: ${w}.floor_m2_per_month must be >= 0`);
  if (!share(I.min_utility_share)) throw new Error(`params: ${w}.min_utility_share must be in [0, 1]`);
  if (I.max_backlog_m2 !== undefined && !(I.max_backlog_m2 >= 0)) throw new Error(`params: ${w}.max_backlog_m2 must be >= 0`);
  if (!(I.regime_factor?.default !== undefined)) throw new Error(`params: ${w}.regime_factor needs a default`);
  for (const [k, v] of Object.entries(I.regime_factor)) if (!(v >= 0)) throw new Error(`params: ${w}.regime_factor.${k} must be >= 0`);
  if (I.zone_use !== undefined && I.zone_use !== 'industrial' && I.zone_use !== 'commercial') {
    throw new Error(`params: ${w}.zone_use must be industrial or commercial`);
  }
  if (I.priority_factor !== undefined) {
    if (I.priority_factor.default === undefined) throw new Error(`params: ${w}.priority_factor needs a default`);
    for (const [k, v] of Object.entries(I.priority_factor)) if (!(v >= 0)) throw new Error(`params: ${w}.priority_factor.${k} must be >= 0`);
  }
  const sector = p.industry.by_ownership[I.ownership]?.sector ?? 'factory';
  if ((I.zone_use === 'commercial') !== (sector === 'services')) {
    throw new Error(`params: ${w}: a services ownership builds on commercial zones, a factory one on industrial zones`);
  }
}

/** How fast somebody else's land builds itself (semi-independent-zones.md §4). */
export interface NeighbourParams {
  start_months: number; public_road_months: number; public_road_pace: number; street_cells_month: number; prepare_cells_month: number;
  factories: OrganicStream;
  homes: { m2_month: number; min_m2: number; build_months: number; empty_beds: number };
  visitors: { per_month: number; backed: number; jobs_per_1000: number };
}
function validateNeighbour(N: NeighbourParams, w: string, p: SliceParams): void {
  const whole = (n: unknown, min: number) => Number.isInteger(n) && (n as number) >= min;
  if (!whole(N.start_months, 0) || !whole(N.public_road_months, 0)) throw new Error(`params: ${w} needs whole start_months and public_road_months`);
  if (!(N.public_road_pace > 0) || !(N.street_cells_month >= 0) || !(N.prepare_cells_month >= 0)) throw new Error(`params: ${w}: a pace is a positive number`);
  validateStream(N.factories, `${w}.factories`, p);
  if (!(N.homes?.m2_month >= 0) || !(N.homes.min_m2 > 0) || !whole(N.homes.build_months, 1) || !(N.homes.empty_beds >= 0)) throw new Error(`params: ${w}.homes`);
  if (!(N.visitors?.per_month >= 0) || !(N.visitors.backed >= 1) || !(N.visitors.jobs_per_1000 >= 0)) throw new Error(`params: ${w}.visitors`);
}

function validateLandSale(L: LandSaleParams): void {
  const bad = (what: string) => { throw new Error(`params: land_sale.${what}`); };
  const pos = (n: unknown) => typeof n === 'number' && n > 0;
  if (!(pos(L.agreed_yuan_per_m2) && L.opening_yuan_per_m2 >= L.agreed_yuan_per_m2 && L.auction_yuan_per_m2 >= L.opening_yuan_per_m2)) bad('the agreed, opening and auction prices must rise in that order, above 0');
  if (!pos(L.price_index) || !pos(L.place?.edge) || !(L.place.busy >= 0)) bad('price_index and place.edge must be > 0');
  for (const k of ['purse_share', 'family_buyers', 'step'] as const) if (!(L[k] >= 0 && L[k] <= 1)) bad(`${k} must be in [0, 1]`);
  for (const k of ['max_hectares', 'near_cells'] as const) if (!Number.isInteger(L[k]) || L[k] < 1) bad(`${k} must be a whole number of at least 1`);
  if (!Number.isInteger(L.relist_months) || L.relist_months < 0) bad('relist_months must be a whole number');
  if (!(L.spread?.low > 0 && L.spread.high > L.spread.low)) bad('spread needs 0 < low < high');
  if (!Array.isArray(L.bidders) || L.bidders.length < 2 || new Set(L.bidders).size !== L.bidders.length || !L.bidders.includes(L.agreed_buyer)) bad('bidders needs two or more names, agreed_buyer among them');
}

function validateGrowthParams(g: GrowthParams, p: SliceParams): void {
  const O = g.offices;
  if (O) {
    for (const [k, v] of [['output_share', O.output_share], ['zone_share.commercial', O.zone_share?.commercial], ['zone_share.industrial', O.zone_share?.industrial]] as const) {
      if (!(v >= 0 && v <= 1)) throw new Error(`params: growth.offices.${k} must be between 0 and 1`);
    }
    for (const k of ['build_months', 'waiting_months', 'min_m2'] as const) if (!(O[k] > 0)) throw new Error(`params: growth.offices.${k} must be positive`);
    if (!(O.opening_m2_per_job >= 0)) throw new Error('params: growth.offices.opening_m2_per_job must be >= 0');
  }
  const pos = (n: unknown) => typeof n === 'number' && n > 0;
  const share = (n: unknown) => typeof n === 'number' && n >= 0 && n <= 1;
  const H = g.estates;
  if (H) {
    if (!pos(H.ahead_months) || !pos(H.min_m2)) throw new Error('params: growth.estates.ahead_months and min_m2 must be > 0');
    if (!(H.first_m2 >= H.min_m2) || !(H.reinvest >= 0)) throw new Error('params: growth.estates needs first_m2 of at least one hall and reinvest >= 0');
    if (!(H.zone_share > 0 && H.zone_share <= 1)) throw new Error('params: growth.estates.zone_share must be in (0, 1]');
    if (!Number.isInteger(H.prepare_cells_month) || H.prepare_cells_month < 0) throw new Error('params: growth.estates.prepare_cells_month must be a whole number >= 0');
    for (const k of ['build_months', 'fit_out_months'] as const) if (!Number.isInteger(H[k]) || H[k] < 1) throw new Error(`params: growth.estates.${k} must be a positive integer`);
  }
  if (!['high', 'normal', 'low'].includes(g.pool_priority)) throw new Error('params: growth.pool_priority must be high, normal or low');
  if (!share(g.response) || !share(g.spend_share)) throw new Error('params: growth.response and growth.spend_share must be in [0, 1]');
  if (!Number.isInteger(g.build_months) || g.build_months < 1) throw new Error('params: growth.build_months must be a positive integer');
  need(g.far as unknown as Record<string, unknown>, ['industrial', 'commercial', 'residential'], 'growth.far');
  for (const k of ['industrial', 'commercial', 'residential'] as const) if (!pos(g.far[k])) throw new Error(`params: growth.far.${k} must be > 0`);
  validateStream(g.industrial, 'growth.industrial', p);
  if (g.collective !== undefined) {
    validateStream(g.collective, 'growth.collective', p);
    if (g.collective.archetype === g.industrial.archetype) throw new Error('params: growth.collective.archetype must differ from growth.industrial.archetype');
  }
  if (g.commercial !== undefined) {
    validateStream(g.commercial, 'growth.commercial', p);
    if ([g.industrial.archetype, g.collective?.archetype].includes(g.commercial.archetype)) {
      throw new Error('params: growth.commercial.archetype must differ from the other streams');
    }
  }
  if (!pos(g.services?.spend_per_job_month) || !share(g.services.formal_share) || !pos(g.services.m2_per_job)
    || !share(g.services.tax_rate)) {
    throw new Error('params: growth.services needs spend_per_job_month > 0, formal_share and tax_rate in [0, 1] and m2_per_job > 0');
  }
  if (!(g.residential?.min_crowding >= 0)) throw new Error('params: growth.residential.min_crowding must be >= 0');
  if (!pos(g.village_shops?.m2_per_job)) throw new Error('params: growth.village_shops.m2_per_job must be > 0');
  if (g.intensity !== undefined) {
    need(g.intensity as unknown as Record<string, unknown>, ['low', 'standard', 'high'], 'growth.intensity');
    for (const [k, v] of Object.entries(g.intensity)) {
      for (const f of ['far', 'formation_cost', 'formation_work', 'power'] as const) {
        if (!pos(v?.[f])) throw new Error(`params: growth.intensity.${k}.${f} must be > 0`);
      }
    }
    for (const f of ['far', 'formation_cost', 'formation_work', 'power'] as const) {
      if (g.intensity.standard[f] !== 1) throw new Error(`params: growth.intensity.standard.${f} must be 1`);
    }
  }
  if (g.land_cover !== undefined) {
    need(g.land_cover as unknown as Record<string, unknown>, ['upland', 'lowland_farm', 'pond', 'town'], 'growth.land_cover');
    for (const [k, f] of Object.entries(g.land_cover)) {
      if (!['upland', 'lowland_farm', 'pond', 'town'].includes(k)) throw new Error(`params: growth.land_cover.${k}: only formable classes have factors`);
      if (!pos(f?.cost) || !(f.compensation >= 0)) throw new Error(`params: growth.land_cover.${k} needs cost > 0 and compensation >= 0`);
    }
  }
}

/** A structure's or facility's works numbers (§13.2). */
export interface StructureWorksParams {
  units: number; yuan: number; capacity: number; forex_usd?: number;
  build_months?: number; fuel_per_month?: number;     // power stations: fixed build schedule and any recurring fuel cost
  staff?: number; service_per_place_month?: number;   // facilities only (R4.5): as project.school's
  grow?: { to: number; cost: number };                 // facilities only (needs-and-mood §7): it may reach `to` times its first size on its own plot, each step adding that size for `cost` of the price and work
  hosted?: boolean;                                   // facilities only (needs-and-mood §7): small enough for the ground floor of a block of homes or shops
}
/** The facility types a placed facility can be, and the area stock each feeds (b&c §13.2, R4.5). */
export const FACILITY_STOCK = { school: 'schoolPlaces', clinic: 'clinicVisits', hospital: 'clinicVisits', park: 'leisurePlaces',
  library: 'culturePlaces', cultural_centre: 'culturePlaces', police_station: 'policePosts' } as const;
export type FacilityType = keyof typeof FACILITY_STOCK;

export interface CellWorksParams { units_per_cell: number; yuan_per_cell: number }
/** R8d (§5.12): the road tiers, cheapest first. */
export const ROAD_CLASSES = ['track', 'street', 'avenue'] as const;
export type RoadClass = (typeof ROAD_CLASSES)[number];
export interface RoadClassParams { units_per_cell: number; capacity_t_month: number }
/** R8d (§5.12): freight through the gateways. Placeholders (design_note). */
/** traffic-and-logistics.md §8: how people and goods travel. PCU = passenger-car units, the room a vehicle takes on a road. */
export interface TrafficParams {
  access_reach_cells: number;        // how far from a zone's middle its road may be
  local_km: number;                  // the walk between two places that share an access point
  bike_from_km: number;              // people walk shorter trips and cycle longer ones
  bike_share?: Record<PopKind, number>;                              // who has a bicycle; the rest walk. Absent = everyone
  speed_kmh: { walk: number; bike: number; motor: Record<RoadClass, number> };
  capacity_pcu_hour: Record<RoadClass, number>;                       // one direction
  crossing: { share: number; delay_min: number };                     // of what its roads could bring; a free crossing's delay
  pcu: { bike: number; motor: number; truck: number };
  ride: { seats: number; wait_min: number; yuan_per_km: number; time_value: number };   // work-unit vans and hired rides; time_value: share of the wage
  bike_comfort_km: number; bike_tired_min_per_km: number; theta: number;
  truck_t: number;
  days_month: number; hours_day: Record<Period, number>; peak_share: Record<TripPurpose, number>;
  trips_month: Record<ServiceNeed, number>;                           // round trips per person served
  work_decay_per_km: number;
  passes: number; delay: { alpha: number; beta: number; vc_max: number };
  /** §8 step 2: what travel does to the city. Absent = journeys are shown only. */
  felt?: {
    budget_min: number;              // the longest journey to work anyone takes a job for, one way
    quit_far: number;                // the share of workers past it who give up the job each month
    decay_per_min: number;           // how much less likely a job is for each minute it is away
    tired_from_min: number; tired_per_min: number; tired_max: number;   // what a long journey takes off the work need
    late_per_min: number; late_max: number;                             // firms' output lost for each minute jams add to the way to work
    delivery_kappa: number;          // goods held up on a road over its capacity: share = 1 / (1 + kappa × the excess)
  };
  /** §8 step 3: the city's buses. Absent = no lines can be opened. */
  bus?: {
    price: number;                   // yuan for one bus
    staff_per_bus: number; upkeep_month: number;                        // drivers, conductors and mechanics at the state wage; fuel and parts
    seats: number;                   // riders one bus carries, standing included
    pcu: number;                     // the room a bus takes on a road
    dwell_min: number; layover_min: number;                             // at each stop; at the end of a round trip
    walk_km: number;                 // the furthest anyone walks to a stop
    fare_base: number; fare_per_km: number;                             // yuan
    ticket: number;                  // the share of the fare a commuter or pupil pays with a monthly ticket
  };
}
export interface FreightParams {
  yard_cells: number;                // a gateway's yard: road cells within this Manhattan distance of its cell
  t_per_crew_month: number;          // construction materials per crew unit at work, from the mainland
  by_archetype: Record<string, { t_per_yuan: number; mode: 'rail' | 'road'; input_ratio: number }>;
}
export interface WorksParams {
  build_years?: readonly BuildYear[];     // chapters.md §4: compiled from content/slice/prices.yaml, never in params
  /** R13 B2 (§5.6): the monthly crew a service order may put on each cell it can reach and still has work on. */
  crew_per_cell: number;
  /** R13 B2 (§5.6): the monthly crew a road order may put on its active front, or a structure on its site. */
  crew_per_front: number;
  maint_rate_year: number;           // R4 (phase1-slice §5.11): a done order's yearly maintenance, on its spending
  service: CellWorksParams; road: CellWorksParams; bridge: CellWorksParams;
  /** zoning §4.2: an upgrade under standing buildings costs this many times one on empty land; absent = 1 */
  retrofit_built?: number;
  /** zoning §4.3: what the city pays a factory to move, per m² of its hall, and the months its old hall takes to open as shops; absent = nobody moves */
  convert?: { move_yuan_per_m2: number; shop_months: number };
  /** zoning §3.3: laying out a hectare of park, and what it costs to keep; absent = the player can't lay out parks */
  park?: CellWorksParams & { staff_per_cell: number; upkeep_per_cell_month: number };
  /** land-reclamation.md: filling water; absent = nobody can */
  fill?: { wetland: FillParams; sea: FillParams; firm_cost: number; reserve_standing: number };
  roads?: { classes: Record<RoadClass, RoadClassParams> };   // R8d (§5.12): absent = every road a street, no capacity
  structures: {
    water_source: StructureWorksParams; power_source: StructureWorksParams;   // not offered from R8c; kept for old saves
    power_substation: StructureWorksParams;     // R8c (§5.5): distribution, kW through the road network
    power_station: StructureWorksParams & { build_months: number };   // R8c: generation for the city pool, built over years
    gas_turbine?: StructureWorksParams & { build_months: number; fuel_per_month?: number };   // mid-game fast peaking plant: forex + fuel cost
  };
  facilities: Record<string, StructureWorksParams>;
  // R9 (§5.6): a step's crew units per unit of work and its money per unit, times the normal rate; absent = normal only
  pace?: Record<'normal' | 'push' | 'all_out', { units: number; money: number }>;
}

/** land-reclamation.md: a kind of water's multiples of ordinary site formation, and the months new ground settles, left alone or firmed. */
export interface FillParams { cost: number; compensation: number; settle_months: number; firm_months: number }

function validateWorksParams(w: WorksParams): void {
  const whole = (n: unknown, min: number) => Number.isSafeInteger(n) && (n as number) >= min;
  if (!whole(w.crew_per_cell, 1)) throw new Error('params: works.crew_per_cell must be a whole number >= 1');
  if (!whole(w.crew_per_front, 1)) throw new Error('params: works.crew_per_front must be a whole number >= 1');
  if (!(w.maint_rate_year >= 0 && w.maint_rate_year <= 1)) throw new Error('params: works.maint_rate_year must be in [0, 1]');
  if (w.pace !== undefined) {
    for (const k of ['normal', 'push', 'all_out'] as const) {
      const v = w.pace[k];
      if (!(v && v.units > 0 && v.units <= 1 && v.money >= 1)) throw new Error(`params: works.pace.${k} needs units in (0, 1] and money >= 1`);
    }
    if (w.pace.normal.units !== 1 || w.pace.normal.money !== 1) throw new Error('params: works.pace.normal must be units 1, money 1');
  }
  for (const k of ['service', 'road', 'bridge'] as const) {
    if (!whole(w[k]?.units_per_cell, 1) || !whole(w[k]?.yuan_per_cell, 0)) {
      throw new Error(`params: works.${k} needs whole units_per_cell >= 1 and yuan_per_cell >= 0`);
    }
  }
  if (w.retrofit_built !== undefined && !(w.retrofit_built >= 1)) throw new Error('params: works.retrofit_built must be >= 1');
  if (w.convert !== undefined && !(w.convert.move_yuan_per_m2 >= 0 && whole(w.convert.shop_months, 1))) {
    throw new Error('params: works.convert needs move_yuan_per_m2 >= 0 and whole shop_months >= 1');
  }
  if (w.park !== undefined && !(whole(w.park.units_per_cell, 1) && whole(w.park.yuan_per_cell, 0) && w.park.staff_per_cell >= 0 && w.park.upkeep_per_cell_month >= 0)) {
    throw new Error('params: works.park needs whole units_per_cell >= 1 and yuan_per_cell >= 0, staff_per_cell and upkeep_per_cell_month >= 0');
  }
  if (w.fill !== undefined) {
    for (const kind of ['wetland', 'sea'] as const) {
      const f = w.fill[kind];
      if (!(f && f.cost > 0 && f.compensation >= 0 && whole(f.settle_months, 1) && whole(f.firm_months, 1) && f.firm_months <= f.settle_months)) {
        throw new Error(`params: works.fill.${kind} needs cost > 0, compensation >= 0 and whole firm_months <= settle_months, both >= 1`);
      }
    }
    if (!(w.fill.firm_cost >= 0 && w.fill.reserve_standing >= 0)) throw new Error('params: works.fill needs firm_cost and reserve_standing >= 0');
  }
  // one road order mixes road and bridge cells: the same yuan per unit keeps its pro-rata cost exact after a cancel
  if (w.road.yuan_per_cell * w.bridge.units_per_cell !== w.bridge.yuan_per_cell * w.road.units_per_cell) {
    throw new Error('params: works.road and works.bridge must cost the same per unit');
  }
  const kinds: [string, StructureWorksParams | undefined][] = [['structures.water_source', w.structures?.water_source],
    ['structures.power_source', w.structures?.power_source], ['structures.power_substation', w.structures?.power_substation],
    ['structures.power_station', w.structures?.power_station],
    ...(w.structures?.gas_turbine ? [['structures.gas_turbine', w.structures.gas_turbine] as [string, StructureWorksParams]] : []),
    ...Object.entries(w.facilities ?? {}).map(([k, v]) => [`facilities.${k}`, v] as [string, StructureWorksParams])];
  for (const [k, v] of kinds) {
    if (!v || !whole(v.units, 1) || !whole(v.yuan, 0) || !whole(v.capacity, 0) || (v.forex_usd !== undefined && !whole(v.forex_usd, 0))) {
      throw new Error(`params: works.${k} needs whole units >= 1, yuan, capacity and any forex_usd >= 0`);
    }
    const g = v.grow;
    if (g && !(whole(g.to, 1) && g.cost > 0 && g.cost <= 1 && k.startsWith('facilities.'))) throw new Error(`params: works.${k}.grow needs a whole size to reach and a cost above 0 and at most 1`);
  }
  if (w.roads !== undefined) {
    for (const k of ROAD_CLASSES) {
      const c = w.roads.classes?.[k];
      if (!c || !whole(c.units_per_cell, 1) || !whole(c.capacity_t_month, 1)) throw new Error(`params: works.roads.classes.${k} needs whole units_per_cell and capacity_t_month >= 1`);
    }
    const C = w.roads.classes;
    if (C.street.units_per_cell !== w.road.units_per_cell) throw new Error('params: works.roads.classes.street must keep the units_per_cell of works.road');
    if (!(C.track.units_per_cell < C.street.units_per_cell && C.street.units_per_cell < C.avenue.units_per_cell)
      || !(C.track.capacity_t_month < C.street.capacity_t_month && C.street.capacity_t_month < C.avenue.capacity_t_month)) {
      throw new Error('params: works.roads.classes must rise in units and capacity from track to avenue');
    }
  }
  if (!whole(w.structures.power_station.build_months, 1)) throw new Error('params: works.structures.power_station.build_months must be a whole number >= 1');
  if (w.structures.gas_turbine) {
    if (!whole(w.structures.gas_turbine.build_months, 1)) throw new Error('params: works.structures.gas_turbine.build_months must be a whole number >= 1');
    if (w.structures.gas_turbine.fuel_per_month !== undefined && !(w.structures.gas_turbine.fuel_per_month >= 0)) {
      throw new Error('params: works.structures.gas_turbine.fuel_per_month must be >= 0');
    }
  }
  for (const [k, v] of Object.entries(w.facilities ?? {})) {
    if (!Object.hasOwn(FACILITY_STOCK, k)) throw new Error(`params: works.facilities.${k} has no area stock to feed (known: ${Object.keys(FACILITY_STOCK).join(', ')})`);
    if ((v.staff !== undefined && !whole(v.staff, 0)) || (v.service_per_place_month !== undefined && !(v.service_per_place_month >= 0))) {
      throw new Error(`params: works.facilities.${k} needs whole staff and service_per_place_month >= 0`);
    }
  }
}

/** A project template's numbers (§5.6). Site preparation has budget_per_cell and crew_per_cell instead of budget and crew. */
export interface ProjectParams {
  budget?: number; budget_per_cell?: number;
  budget_per_m2?: number; m2_max?: number; m2_min?: number;   // R22 (§5.6): a village project, by the floor it covers
  no_build_months?: number; rehouse?: boolean; scrutiny_per_100?: number;   // village-choice §3: a clearance's ban on rebuilding; homes first; petitions per 100 people put out
  crew?: number; crew_per_cell?: number;
  work_months: number; maint_rate_year: number; forex_usd?: number;
  road_km?: number; water_m3_day?: number; power_kw?: number;
  school_places?: number; staff?: number; service_per_place_month?: number;
  gate?: GateWidening;                       // traffic-and-logistics §8, step 4: what a crossing project adds
}
/** Tonnes a month a project adds to a freight gateway, each way. */
export interface GateWidening { gateway: string; in: number; out: number }

function walk(v: unknown, path: string): void {
  if (v === null || v === undefined) throw new Error(`params: ${path} is not set`);
  if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`params: ${path} is not a finite number`);
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
  else if (typeof v === 'object') for (const [k, x] of Object.entries(v as Record<string, unknown>)) walk(x, `${path}.${k}`);
}

function need(obj: Record<string, unknown>, keys: readonly string[], path: string): void {
  for (const k of keys) if (!(k in obj)) throw new Error(`params: ${path}.${k} is missing`);
}

/** Throws on a null, a non-finite number or a missing enum key. Returns the params typed. */
export function validateParams(raw: unknown): SliceParams {
  walk(raw, 'params');
  const p = raw as SliceParams;
  if (!p.eras?.length) throw new Error('params: eras is empty');
  need(p.labour.participation, POP_KINDS, 'labour.participation');
  need(p.labour.fill_order, SECTORS, 'labour.fill_order');
  if (p.households) {
    const H = p.households;
    need(H.small_children, POP_KINDS, 'households.small_children');
    need(H.pupils, POP_KINDS, 'households.pupils');
    for (const k of POP_KINDS) {
      if (H.small_children[k] < 0 || H.pupils[k] < 0 || H.small_children[k] + H.pupils[k] + p.labour.participation[k] > 1) {
        throw new Error(`params: households: ${k}'s children and workers must be shares that sum to at most 1`);
      }
    }
  }
  const fam = p.households?.families;
  if (fam) {
    for (const [k, v] of [['small_years', fam.small_years], ['school_years', fam.school_years], ['flats.build_months', fam.flats.build_months]] as const) {
      if (!(v > 0)) throw new Error(`params: households.families.${k} must be positive`);
    }
    for (const [k, v] of [['birth_month', fam.birth_month], ['death_month', fam.death_month], ['arrival_response', fam.arrival_response],
      ['skilled_share', fam.skilled_share], ['unemployment_push', fam.unemployment_push], ['public_posts.per_person', fam.public_posts.per_person],
      ['flats.response', fam.flats.response], ['flats.budget_share', fam.flats.budget_share]] as const) {
      if (!(v >= 0 && v <= 1)) throw new Error(`params: households.families.${k} must be between 0 and 1`);
    }
    const O = fam.organisations;
    if (O) {
      for (const [k, v] of [['growth_month', O.growth_month], ['flats_response', O.flats_response], ['tax_rate', O.tax_rate], ['industry_share', O.industry_share]] as const) {
        if (!(v >= 0 && v <= 1)) throw new Error(`params: households.families.organisations.${k} must be between 0 and 1`);
      }
      for (const [k, v] of [['waiting_months', O.waiting_months], ['build_months', O.build_months], ['slows_at', O.slows_at]] as const) {
        if (!(v > 0)) throw new Error(`params: households.families.organisations.${k} must be positive`);
      }
    }
    const est = fam.estates;
    if (est && !(est.levy > 0 && est.levy < 1 && est.wanted > 0 && est.wanted <= 1)) throw new Error('params: households.families.estates needs a levy and a wanted share between 0 and 1');
    for (const k of fam.pull_sectors) if (!(SECTORS as readonly string[]).includes(k)) throw new Error(`params: households.families.pull_sectors names ${k}`);
  }
  if (p.bureaus) {
    const B = p.bureaus;
    if (!(B.cover > 0 && B.cover <= 1 && B.wanted > 0 && B.wanted <= 1 && Number.isInteger(B.at_once) && B.at_once >= 1 && B.income_share > 0 && B.income_share <= 1)) {
      throw new Error('params: bureaus needs cover, wanted and income_share in (0, 1] and a whole at_once >= 1');
    }
  }
  const N = p.needs;
  if (N) {
    if (!p.households) throw new Error('params: needs requires households');
    need(N.weights, POP_KINDS, 'needs.weights');
    need(N.expected_wage, POP_KINDS, 'needs.expected_wage');
    for (const k of POP_KINDS) {
      need(N.weights[k], NEEDS, `needs.weights.${k}`);
      const sum = NEEDS.reduce((n, x) => n + N.weights[k][x], 0);
      if (NEEDS.some((x) => N.weights[k][x] < 0) || !(Math.abs(sum - 1) < 1e-9 || (k === 'hk_manager' && sum === 0))) throw new Error(`params: needs.weights.${k} must sum to 1`);
      if (!(N.expected_wage[k] > 0)) throw new Error(`params: needs.expected_wage.${k} must be positive`);
    }
    need(N.start_coverage, SERVICE_NEEDS, 'needs.start_coverage');
    need(N.beta_per_km, SERVICE_NEEDS, 'needs.beta_per_km');
    if (!(N.retry_km >= 0)) throw new Error('params: needs.retry_km must be >= 0');
    for (const [k, r] of Object.entries(N.reach ?? {})) {
      if (!Object.hasOwn(FACILITY_STOCK, k)) throw new Error(`params: needs.reach.${k}: unknown facility`);
      if (!(r.best_km > 0 && r.far_km > r.best_km)) throw new Error(`params: needs.reach.${k}: best_km must be positive and below far_km`);
    }
    for (const k of SERVICE_NEEDS) if (!(N.start_coverage[k] >= 0 && N.beta_per_km[k] >= 0)) throw new Error(`params: needs: ${k}'s start coverage and distance factor must be >= 0`);
    if (N.staffing && !([N.staffing.loss, N.staffing.gain].every((x) => x >= 0 && x <= 1))) throw new Error('params: needs.staffing: loss and gain must be between 0 and 1');
    if (N.old_schools && !(N.old_schools.full >= 1 && N.old_schools.growth_year >= 0)) throw new Error('params: needs.old_schools: full must be >= 1 and growth_year >= 0');
    for (const k of ['health', 'leisure', 'culture', 'safety'] as const) if (!(N.per_person[k] > 0)) throw new Error(`params: needs.per_person.${k} must be positive`);
    if (!(N.safety && N.safety.basic_cover >= 0 && N.safety.basic_cover < 1 && ['crowding', 'idle', 'illegal'].every((k) => N.safety.pressure[k as 'idle'] >= 0))) {
      throw new Error('params: needs.safety needs basic_cover in [0, 1) and pressures >= 0');
    }
    if (!(N.curve.half > 0 && N.curve.half < N.curve.full && N.curve.full <= 1 && N.curve.steepness > 0)) throw new Error('params: needs.curve must rise from 0 through half and full to at most 1');
    if (!(N.leisure.per_park_cell >= 0 && N.leisure.per_trader >= 0 && N.fair_rent_share > 0)) throw new Error('params: needs: leisure must be >= 0 and fair_rent_share positive');
    for (const k of ['matters_from', 'bottleneck', 'mood_speed'] as const) if (!(N[k] >= 0 && N[k] <= 1)) throw new Error(`params: needs.${k} must be between 0 and 1`);
  }
  const TR = p.traffic;
  if (TR) {
    need(TR.capacity_pcu_hour, ROAD_CLASSES, 'traffic.capacity_pcu_hour');
    need(TR.speed_kmh.motor, ROAD_CLASSES, 'traffic.speed_kmh.motor');
    need(TR.hours_day, PERIODS, 'traffic.hours_day');
    need(TR.peak_share, TRIP_PURPOSES, 'traffic.peak_share');
    need(TR.trips_month, SERVICE_NEEDS, 'traffic.trips_month');
    const above: [string, number][] = [['speed_kmh.walk', TR.speed_kmh.walk], ['speed_kmh.bike', TR.speed_kmh.bike], ['crossing.share', TR.crossing.share], ['local_km', TR.local_km],
      ['ride.seats', TR.ride.seats], ['ride.time_value', TR.ride.time_value], ['theta', TR.theta], ['truck_t', TR.truck_t], ['days_month', TR.days_month], ['delay.beta', TR.delay.beta], ['delay.vc_max', TR.delay.vc_max],
      ...ROAD_CLASSES.flatMap((k): [string, number][] => [[`capacity_pcu_hour.${k}`, TR.capacity_pcu_hour[k]], [`speed_kmh.motor.${k}`, TR.speed_kmh.motor[k]]]),
      ...PERIODS.map((k): [string, number] => [`hours_day.${k}`, TR.hours_day[k]])];
    for (const [k, v] of above) if (!(v > 0 && Number.isFinite(v))) throw new Error(`params: traffic.${k} must be positive`);
    const F = TR.felt;
    if (F && !(F.budget_min > 0 && F.quit_far >= 0 && F.quit_far <= 1 && F.decay_per_min >= 0 && F.tired_from_min >= 0 && F.tired_per_min >= 0 && F.tired_max >= 0 && F.tired_max <= 1 && F.late_per_min >= 0 && F.late_max >= 0 && F.late_max < 1 && F.delivery_kappa >= 0)) {
      throw new Error('params: traffic.felt needs a positive budget, shares in [0, 1] and nothing below 0');
    }
    if (TR.bike_share) {
      need(TR.bike_share, POP_KINDS, 'traffic.bike_share');
      for (const k of POP_KINDS) if (!(TR.bike_share[k] >= 0 && TR.bike_share[k] <= 1)) throw new Error(`params: traffic.bike_share.${k} must be between 0 and 1`);
    }
    const BU = TR.bus;
    if (BU && !([BU.price, BU.seats, BU.walk_km, BU.pcu].every((v) => v > 0 && Number.isFinite(v))
      && [BU.staff_per_bus, BU.upkeep_month, BU.dwell_min, BU.layover_min, BU.fare_base, BU.fare_per_km, BU.ticket].every((v) => v >= 0 && Number.isFinite(v)))) {
      throw new Error('params: traffic.bus needs a positive price, seats, pcu and walk, and nothing below 0');
    }
    for (const k of TRIP_PURPOSES) if (!(TR.peak_share[k] >= 0 && TR.peak_share[k] <= 1)) throw new Error(`params: traffic.peak_share.${k} must be between 0 and 1`);
    if (!(Number.isSafeInteger(TR.passes) && TR.passes >= 1) || !(Number.isSafeInteger(TR.access_reach_cells) && TR.access_reach_cells >= 1)) throw new Error('params: traffic: passes and access_reach_cells must be whole numbers from 1');
    for (const v of [TR.pcu.bike, TR.pcu.motor, TR.pcu.truck, TR.ride.wait_min, TR.ride.yuan_per_km, TR.crossing.delay_min, TR.bike_from_km, TR.bike_comfort_km, TR.bike_tired_min_per_km, TR.work_decay_per_km, TR.delay.alpha,
      ...SERVICE_NEEDS.map((k) => TR.trips_month[k])]) if (!(v >= 0 && Number.isFinite(v))) throw new Error('params: traffic: loads, waits, fares and decay must be >= 0');
  }
  const FB = p.feedback;
  if (FB) {
    if (!p.living || !p.needs) throw new Error('params: feedback needs the living and needs blocks');
    const { spending: sp, mood: md } = FB;
    if (!(sp.opening_share > 0 && sp.local_share >= 0 && sp.local_share < 1)) throw new Error('params: feedback.spending needs opening_share > 0 and local_share in [0, 1)');
    if (!(FB.migration.weight >= 0 && FB.migration.half_gain > 0)) throw new Error('params: feedback.migration needs weight >= 0 and half_gain > 0');
    if (!(md.neutral > 0 && md.neutral <= 1) || ![md.family_arrival, md.family_exit, md.output_loss].every((x) => x >= 0 && x <= 1) || !(md.quit >= 0)) {
      throw new Error('params: feedback.mood needs neutral in (0, 1], shares in [0, 1] and quit >= 0');
    }
    const V = FB.services;
    if (V && !(V.expect.to_level > V.expect.from_level && [V.expect.from, V.expect.to, V.school, V.family_exit].every((x) => x >= 0 && x <= 1) && V.family_arrival >= 0)) {
      throw new Error('params: feedback.services needs to_level above from_level, shares in [0, 1] and family_arrival >= 0');
    }
  }
  const LV = p.living;
  if (LV) {
    if (!(LV.scale.first > 0 && LV.scale.step > 1)) throw new Error('params: living.scale needs first > 0 and step > 1');
    if (LV.baskets.length === 0 || LV.baskets.some((b, i) => i > 0 && !(b.level > LV.baskets[i - 1]!.level))) throw new Error('params: living.baskets must rise by level');
    for (const b of LV.baskets) if (SPENDING.some((k) => !(b.shares[k] >= 0)) || Math.abs(SPENDING.reduce((n, k) => n + b.shares[k], 0) - 1) > 1e-9) throw new Error(`params: living.baskets: level ${b.level}'s shares must add up to 1`);
    for (const k of SPENDING) if (!(LV.price_growth_month[k] > -1)) throw new Error(`params: living.price_growth_month.${k} must be above -1`);
    if (!(LV.food_min >= 0 && LV.home_growth_month >= 0)) throw new Error('params: living: food_min and home_growth_month must be >= 0');
    need(LV.in_kind, POP_KINDS, 'living.in_kind');
    need(LV.sent_home, POP_KINDS, 'living.sent_home');
    need(LV.newcomers_expect, POP_KINDS, 'living.newcomers_expect');
    for (const k of POP_KINDS) if (!(LV.newcomers_expect[k] >= 1 && LV.newcomers_expect[k] <= 30)) throw new Error(`params: living.newcomers_expect.${k} must be between 1 and 30`);
    for (const k of POP_KINDS) if (!(LV.in_kind[k] >= 0 && LV.sent_home[k] >= 0 && LV.sent_home[k] <= 1)) throw new Error(`params: living: ${k} needs in_kind >= 0 and sent_home between 0 and 1`);
    for (const k of ['save_share', 'buffer_release', 'landlords_keep', 'level_speed', 'expect_up', 'expect_down', 'neighbours'] as const) if (!(LV[k] >= 0 && LV[k] <= 1)) throw new Error(`params: living.${k} must be between 0 and 1`);
  }
  need(p.labour.wage_start, SECTORS, 'labour.wage_start');
  need(p.labour.wage_floor, SECTORS, 'labour.wage_floor');
  for (const s of SECTORS) for (const k of p.labour.fill_order[s]) {
    if (!(POP_KINDS as readonly string[]).includes(k)) throw new Error(`params: labour.fill_order.${s} names ${k}`);
  }
  if (!(p.labour.turnover_month >= 0 && p.labour.turnover_month <= 1)) throw new Error('params: labour.turnover_month must be in [0, 1]');
  if (!(p.labour.wage_speed >= 0)) throw new Error('params: labour.wage_speed must be >= 0');
  // R11b (§5.14): the split speeds and the nominal drift are optional, but each must be a number >= 0 when present
  for (const k of ['wage_speed_up', 'wage_speed_down'] as const) {
    if (p.labour[k] !== undefined && !(p.labour[k]! >= 0)) throw new Error(`params: labour.${k} must be >= 0`);
  }
  if (p.migration.inland_wage_growth_month !== undefined && !(p.migration.inland_wage_growth_month >= 0)) {
    throw new Error('params: migration.inland_wage_growth_month must be >= 0');
  }
  if (p.housing.sheds !== undefined && (!(p.housing.sheds.beds_per_construction_job >= 0)
    || !(p.housing.sheds.scrutiny_per_1000 >= 0))) {
    throw new Error('params: housing.sheds needs beds_per_construction_job and scrutiny_per_1000 >= 0');
  }
  if (!(p.labour.jobs_per_crew_unit >= 0)) throw new Error('params: labour.jobs_per_crew_unit must be >= 0');
  need(p.migration.base, MIGRANT_KINDS, 'migration.base');
  need(p.migration.sector, MIGRANT_KINDS, 'migration.sector');
  need(p.migration.pull_sectors, MIGRANT_KINDS, 'migration.pull_sectors');
  for (const k of MIGRANT_KINDS) for (const sec of p.migration.pull_sectors[k]) {
    if (!(SECTORS as readonly string[]).includes(sec)) throw new Error(`params: migration.pull_sectors.${k} names ${sec}`);
    if (!p.labour.fill_order[sec].includes(k)) throw new Error(`params: migration.pull_sectors.${k}: ${k} may not fill ${sec}`);
  }
  need(p.migration.permit_factor, PERMIT_REGIMES, 'migration.permit_factor');
  need(p.housing.m2_per_bed, HOUSING_ARCHETYPES, 'housing.m2_per_bed');
  for (const a of HOUSING_ARCHETYPES) if (p.housing.m2_per_bed[a] <= 0) throw new Error(`params: housing.m2_per_bed.${a} must be > 0`);
  need(p.village_build.p_enforce, ENFORCEMENT_LEVELS, 'village_build.p_enforce');
  need(p.village_build.enforcement_max_floors, ENFORCEMENT_LEVELS, 'village_build.enforcement_max_floors');
  if (!Number.isInteger(p.migration.network_lag_months) || p.migration.network_lag_months < 1) {
    throw new Error('params: migration.network_lag_months must be a positive integer');
  }
  if (!(p.housing.crowding_max >= 1)) throw new Error('params: housing.crowding_max must be >= 1');
  const rh = p.housing.rehousing;
  if (rh && !(rh.less_crowded >= 0 && rh.rent_share > 0 && rh.rent_share <= 1)) {
    throw new Error('params: housing.rehousing needs less_crowded >= 0 and rent_share in (0, 1]');
  }
  if (!Number.isInteger(p.village_build.duration_months) || p.village_build.duration_months < 1) {
    throw new Error('params: village_build.duration_months must be a positive integer');
  }
  const zn = p.zoning?.names;
  if (!zn) throw new Error('params: zoning.names is not set');
  if (!(zn.min_overlap > 0 && zn.min_overlap <= 1)) throw new Error('params: zoning.names.min_overlap must be in (0, 1]');
  if (!(zn.max_offset_cells > 0)) throw new Error('params: zoning.names.max_offset_cells must be > 0');
  if (!(zn.max_scale_ratio > 1)) throw new Error('params: zoning.names.max_scale_ratio must be > 1');
  for (const k of ['overlap', 'offset', 'scale'] as const) {
    if (!(zn.weights?.[k] >= 0)) throw new Error(`params: zoning.names.weights.${k} must be >= 0`);
  }
  const I = p.industry, V = p.investors;
  if (!I || !V) throw new Error('params: industry and investors must be set');
  need(I.by_ownership, OWNERSHIPS, 'industry.by_ownership');
  if (!(I.max_far > 0)) throw new Error('params: industry.max_far must be > 0');
  if (!(I.premises_output_factor > 0 && I.premises_output_factor <= 1)) throw new Error('params: industry.premises_output_factor must be in (0, 1]');
  if (!(Number.isInteger(I.premises_jobs_per_area) && I.premises_jobs_per_area >= 0)) {
    throw new Error('params: industry.premises_jobs_per_area must be a whole number >= 0');
  }
  if (!(I.order_index >= 0)) throw new Error('params: industry.order_index must be >= 0');
  for (const o of OWNERSHIPS) {
    const b = I.by_ownership[o];
    if (!(b.value_added_ratio >= 0 && b.value_added_ratio <= 1)) throw new Error(`params: industry.by_ownership.${o}.value_added_ratio must be in [0, 1]`);
    if (!(b.export_share >= 0 && b.export_share <= 1)) throw new Error(`params: industry.by_ownership.${o}.export_share must be in [0, 1]`);
    if (!(b.floor_m2_per_job > 0)) throw new Error(`params: industry.by_ownership.${o}.floor_m2_per_job must be > 0`);
    if (b.sector !== undefined && b.sector !== 'factory' && b.sector !== 'services') throw new Error(`params: industry.by_ownership.${o}.sector must be factory or services`);
    if (b.import_share !== undefined && !(b.import_share >= 0 && b.import_share <= 1)) throw new Error(`params: industry.by_ownership.${o}.import_share must be in [0, 1]`);
    for (const k of ['output_per_job_month', 'power_kw_per_job', 'water_m3_day_per_job'] as const) {
      if (!(b[k] >= 0)) throw new Error(`params: industry.by_ownership.${o}.${k} must be >= 0`);
    }
  }
  if (!Number.isInteger(V.offer_months) || V.offer_months <= 3) {
    throw new Error('params: investors.offer_months must be an integer above 3: an offer outlives a quarter (§5.5)');
  }
  for (const [id, a] of Object.entries(V.archetypes)) {
    const [lo, hi] = a.jobs;
    if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo < 1 || hi < lo) throw new Error(`params: investors.archetypes.${id}.jobs must be [min, max] integers`);
    for (const k of ['build_months', 'ramp_months'] as const) {
      if (!Number.isInteger(a[k]) || a[k] < 1) throw new Error(`params: investors.archetypes.${id}.${k} must be a positive integer`);
    }
    if (!(a.dorm_beds_per_job >= 0)) throw new Error(`params: investors.archetypes.${id}.dorm_beds_per_job must be >= 0`);
    if (!(a.rate_per_quarter >= 0 && a.rate_per_quarter <= 3)) throw new Error(`params: investors.archetypes.${id}.rate_per_quarter must be in [0, 3]`);
    if (a.tax_holiday_months !== undefined && !(Number.isInteger(a.tax_holiday_months) && a.tax_holiday_months >= 0)) {
      throw new Error(`params: investors.archetypes.${id}.tax_holiday_months must be a whole number >= 0`);
    }
  }
  for (const m of p.migration.spring.away_months) if (!Number.isInteger(m) || m < 0 || m > 11) throw new Error('params: spring.away_months are 0..11');
  validateFiscalParams(p);
  if (p.works !== undefined) validateWorksParams(p.works);
  if (p.freight !== undefined) {
    const F = p.freight;
    if (!Number.isSafeInteger(F.yard_cells) || F.yard_cells < 0) throw new Error('params: freight.yard_cells must be a whole number >= 0');
    if (!(F.t_per_crew_month >= 0)) throw new Error('params: freight.t_per_crew_month must be >= 0');
    for (const [k, v] of Object.entries(F.by_archetype ?? {})) {
      if (!(v?.t_per_yuan >= 0) || !(v.input_ratio >= 0) || (v.mode !== 'rail' && v.mode !== 'road')) {
        throw new Error(`params: freight.by_archetype.${k} needs t_per_yuan and input_ratio >= 0 and mode rail or road`);
      }
    }
  }
  if (p.growth !== undefined) validateGrowthParams(p.growth, p);
  for (const [k, n] of Object.entries(p.neighbours ?? {})) validateNeighbour(n, `neighbours.${k}`, p);
  if (p.land_sale !== undefined) validateLandSale(p.land_sale);
  if (p.trade !== undefined) {
    const c = p.trade.customs;
    for (const k of ['input_rate', 'import_rate', 'local_share'] as const) {
      if (!(c?.[k] >= 0 && c[k] <= 1)) throw new Error(`params: trade.customs.${k} must be in [0, 1]`);
    }
    const Q = p.trade.import_quota;
    if (Q !== undefined) for (const level of IMPORT_QUOTAS) {
      const q = Q[level];
      if (!q || !(q.demand_factor >= 0) || !(q.turnover_factor >= 0) || !(q.forex_share >= 0 && q.forex_share <= 1) || !(q.scrutiny_gain >= 0)) {
        throw new Error(`params: trade.import_quota.${level} needs demand_factor and turnover_factor >= 0, forex_share in [0, 1], scrutiny_gain >= 0`);
      }
    }
  }
  validateM5aParams(p);
  validateM5bParams(p);
  return p;
}

function validateM5bParams(p: SliceParams): void {
  const C = p.climate, S = p.sweep, R = p.review, F = p.fall;
  if (!C || !S || !R || !F) throw new Error('params: climate, sweep, review and fall must be set (§5.8)');
  need(C.permit_factor, PERMIT_REGIMES, 'climate.permit_factor');
  if (!(C.scrutiny_decay >= 0 && C.scrutiny_decay <= 1)) throw new Error('params: climate.scrutiny_decay must be in [0, 1]');
  if (!(C.failure_threshold > 0 && C.failure_threshold <= 100)) throw new Error('params: climate.failure_threshold must be in (0, 100]');
  if (!posIntM5(C.failure_quarters)) throw new Error('params: climate.failure_quarters must be a positive integer');
  need(C.gain, ['loose_permit', 'illegal_share', 'grey_land_per_100k', 'shortcut'], 'climate.gain');
  for (const [k, v] of Object.entries(C.gain)) if (!(v >= 0)) throw new Error(`params: climate.gain.${k} must be >= 0`);
  if (C.gain.shed_city_people !== undefined && !(C.gain.shed_city_people > 0)) throw new Error('params: climate.gain.shed_city_people must be > 0');
  for (const r of PERMIT_REGIMES) if (!(C.permit_factor[r] >= 0)) throw new Error(`params: climate.permit_factor.${r} must be >= 0`);
  if (!(C.reform_wind >= -1 && C.reform_wind <= 1)) throw new Error('params: climate.reform_wind must be in [-1, 1]');
  if (!posIntM5(S.campaign_months)) throw new Error('params: sweep.campaign_months must be a positive integer');
  if (!(S.visible_cut >= 0 && S.visible_cut <= 1) || !(S.cash_cost >= 0) || !(S.mood_penalty >= 0) || !(S.base_p >= 0)) {
    throw new Error('params: sweep has a bad cost, penalty, cut or base_p');
  }
  if (!(R.pass_mark > 0 && R.pass_mark <= 1)) throw new Error('params: review.pass_mark must be in (0, 1]');
  for (const k of ['standing_pass', 'standing_fail', 'scrutiny_relief', 'scrutiny_fail'] as const) {
    if (!(R[k] >= 0)) throw new Error(`params: review.${k} must be >= 0`);
  }
  if (!(R.recall_at >= 0 && R.recall_at <= 100)) throw new Error('params: review.recall_at must be in [0, 100]');
  const Y = R.fail_year;
  if (!Y || !(Y.investor_rate >= 0 && Y.investor_rate <= 1) || !(Y.grant >= 0 && Y.grant <= 1) || !posIntM5(Y.months)) {
    throw new Error('params: review.fail_year needs investor_rate and grant in [0, 1] and whole months');
  }
  if (!(F.scrutiny >= 0) || !(F.threshold >= 0)) throw new Error('params: fall.scrutiny and fall.threshold must be >= 0');
  if (!(F.base >= 0 && F.base <= 1) || !(F.k > 0) || !posIntM5(F.freeze_months)) throw new Error('params: fall needs base in [0, 1], k > 0, whole freeze_months');
}
const posIntM5 = (n: unknown) => Number.isInteger(n) && (n as number) >= 1;

function validateM5aParams(p: SliceParams): void {
  const R = p.readiness, Z = p.sez, K = p.shekou, S = p.shortcut;
  if (!p.events || !R || !Z || !K || !S) throw new Error('params: events, readiness, sez, shekou and shortcut must be set (§5.7)');
  for (const [id, e] of Object.entries(p.events)) {
    if (e.jobs !== undefined && !(Number.isInteger(e.jobs) && e.jobs >= 1)) throw new Error(`params: events.${id}.jobs must be a positive integer`);
    const bad = (k: string) => { throw new Error(`params: events.${id}.${k} is out of range`); };
    if (e.cost !== undefined && !(e.cost >= 0)) bad('cost');
    if (e.factor !== undefined && !(e.factor >= 0)) bad('factor');
    if (e.months !== undefined && !posIntM5(e.months)) bad('months');
    if (e.tax_holiday_months !== undefined && !(Number.isInteger(e.tax_holiday_months) && e.tax_holiday_months >= 0)) bad('tax_holiday_months');
    if (e.land_fee_factor !== undefined && !(e.land_fee_factor >= 0 && e.land_fee_factor <= 1)) bad('land_fee_factor');
    for (const k of ['scrutiny', 'standing'] as const) if (e[k] !== undefined && !Number.isFinite(e[k])) bad(k);
  }
  if (!R.areas?.length || R.areas.some((a) => !Number.isInteger(a))) throw new Error('params: readiness.areas must list area ids');
  for (const k of ['roads', 'serviced_land', 'water_power'] as const) {
    if (!(R.weights[k] >= 0)) throw new Error(`params: readiness.weights.${k} must be >= 0`);
  }
  if (!(R.weights.roads + R.weights.serviced_land + R.weights.water_power > 0)) throw new Error('params: readiness.weights must not all be 0');
  if (!(Number.isInteger(R.road_reach_cells) && R.road_reach_cells >= 0)) throw new Error('params: readiness.road_reach_cells must be a whole number');
  for (const k of ['roads', 'serviced_land'] as const) {
    if (!(R.full_at[k] > 0 && R.full_at[k] <= 1)) throw new Error(`params: readiness.full_at.${k} must be in (0, 1]`);
  }
  if (!(OWNERSHIPS as readonly string[]).includes(R.standard_wave.ownership)) throw new Error('params: readiness.standard_wave.ownership is unknown');
  if (!(R.standard_wave.jobs > 0)) throw new Error('params: readiness.standard_wave.jobs must be > 0');
  const W = R.first_wave;
  if (!Number.isInteger(W.min_cards) || !Number.isInteger(W.max_cards) || W.min_cards < 0 || W.max_cards < W.min_cards) {
    throw new Error('params: readiness.first_wave needs whole min_cards <= max_cards');
  }
  for (const [pr, mix] of Object.entries(Z.priorities)) {
    for (const [a, w] of Object.entries(mix)) {
      if (!(w >= 0)) throw new Error(`params: sez.priorities.${pr}.${a} must be >= 0`);
    }
  }
  if (!(K.capture_share >= 0 && K.capture_share <= 1)) throw new Error('params: shekou.capture_share must be in [0, 1]');
  if (!(S.discipline_weight >= 0) || !(S.rapport_on_decline >= 0)) throw new Error('params: shortcut weights must be >= 0');
  if (!(S.land_fee_factor >= 0 && S.land_fee_factor <= 1)) throw new Error('params: shortcut.land_fee_factor must be in [0, 1]');
  if (!(Number.isInteger(S.extra_tax_holiday_months) && S.extra_tax_holiday_months >= 0)) {
    throw new Error('params: shortcut.extra_tax_holiday_months must be a whole number >= 0');
  }
}

/**
 * R22 (§5.8): the same params with a failed review costing nothing next year and never ending the run. For the
 * comparison run that declines the loan (criterion 2), which must cover the same months, and for calendar tests.
 */
export const withoutReviewStakes = (p: SliceParams): SliceParams => ({ ...p,
  review: { ...p.review, standing_fail: 0, fail_year: { ...p.review.fail_year, investor_rate: 1, grant: 1 } } });

const posInt = (n: unknown) => Number.isInteger(n) && (n as number) >= 1;

function validateFiscalParams(p: SliceParams): void {
  const F = p.fiscal, C = p.capacity;
  if (!F || !C || !p.construction || !p.projects || !p.teams || !p.gdp) {
    throw new Error('params: fiscal, capacity, construction, projects, teams and gdp must be set (§5.6)');
  }
  need(F.start_balances, ['general', 'land', 'debt', 'forex_usd'], 'fiscal.start_balances');
  for (const [k, v] of Object.entries(F.start_balances)) {
    if (!(Number.isInteger(v) && v >= 0)) throw new Error(`params: fiscal.start_balances.${k} must be a whole number >= 0`);
  }
  for (const k of ['provincial_base_grant_per_year', 'county_base_revenue_per_month', 'county_base_obligations_per_month',
    'admin_per_resident_month', 'police_per_present_month', 'sanitation_per_m2_month', 'reserve_months'] as const) {
    if (!(F[k] >= 0)) throw new Error(`params: fiscal.${k} must be >= 0`);
  }
  if (F.officials_per_resident !== undefined && !(F.officials_per_resident >= 0 && F.officials_per_resident <= 1)) {
    throw new Error('params: fiscal.officials_per_resident must be in [0, 1]');
  }
  if (F.school_per_pupil_month !== undefined && !(F.school_per_pupil_month >= 0)) {
    throw new Error('params: fiscal.school_per_pupil_month must be >= 0');
  }
  for (const k of ['collection_efficiency', 'austerity_max_cut', 'cancel_penalty'] as const) {
    if (!(F[k] >= 0 && F[k] <= 1)) throw new Error(`params: fiscal.${k} must be in [0, 1]`);
  }
  if (!(F.forex.yuan_per_usd > 0) || !(F.forex.retention_share >= 0)) throw new Error('params: fiscal.forex needs yuan_per_usd > 0 and retention_share >= 0');
  if (!(F.power_import && F.power_import.yuan_per_kw_month >= 0)) throw new Error('params: fiscal.power_import.yuan_per_kw_month must be >= 0');
  if (!(Number.isSafeInteger(F.power_import.lead_months) && F.power_import.lead_months >= 0 && Number.isSafeInteger(F.power_import.max_kw)
    && F.power_import.max_kw >= 0)) throw new Error('params: fiscal.power_import needs whole lead_months and max_kw >= 0');
  for (const t of F.power_import.tiers ?? []) {
    if (typeof t?.requires !== 'string' || !t.requires || !Number.isSafeInteger(t.max_kw) || t.max_kw < 0) {
      throw new Error('params: fiscal.power_import.tiers needs requires and whole max_kw >= 0');
    }
  }
  if (!posInt(F.short_loan.term_months) || !(F.short_loan.rate_month >= 0) || !(F.short_loan.revenue_multiple >= 0)) {
    throw new Error('params: fiscal.short_loan needs term_months >= 1, rate_month >= 0 and revenue_multiple >= 0');
  }
  const L = F.loan;
  if (!(Number.isInteger(L.principal) && L.principal > 0) || !(L.rate_month >= 0) || !Number.isInteger(L.grace_months) || L.grace_months < 0
    || !posInt(L.term_months)) throw new Error('params: fiscal.loan has a bad term');
  if (!Number.isInteger(L.offer_months) || L.offer_months <= 3) {
    throw new Error('params: fiscal.loan.offer_months must be an integer above 3: the offer outlives a quarter (§5.6)');
  }
  if (!(Number.isInteger(C.local_crew) && C.local_crew >= 0)) throw new Error('params: capacity.local_crew must be a whole number');
  if (!(C.crew_per_m2 > 0)) throw new Error('params: capacity.crew_per_m2 must be > 0');
  for (const [id, t] of Object.entries(p.projects)) {
    const perCell = t.budget_per_cell !== undefined, perM2 = t.budget_per_m2 !== undefined;
    if (perM2 ? !(t.budget_per_m2! > 0 && posInt(t.crew) && posInt(t.m2_min) && posInt(t.m2_max) && t.m2_max! >= t.m2_min!)
      : perCell ? !(t.budget_per_cell! >= 0 && t.crew_per_cell! > 0) : !(t.budget! >= 0 && posInt(t.crew))) {
      throw new Error(`params: projects.${id} needs budget and a whole crew, budget_per_cell and crew_per_cell, or budget_per_m2, crew and whole m2_min <= m2_max`);
    }
    if (t.no_build_months !== undefined && !(Number.isInteger(t.no_build_months) && t.no_build_months >= 0)) throw new Error(`params: projects.${id}.no_build_months must be a whole number of months`);
    if (t.scrutiny_per_100 !== undefined && !(t.scrutiny_per_100 >= 0)) throw new Error(`params: projects.${id}.scrutiny_per_100 must be >= 0`);
    if (t.gate && !(typeof t.gate.gateway === 'string' && t.gate.in >= 0 && t.gate.out >= 0)) throw new Error(`params: projects.${id}.gate needs a gateway and tonnes >= 0`);
    if (!posInt(t.work_months)) throw new Error(`params: projects.${id}.work_months must be a positive integer`);
    if (!(t.maint_rate_year >= 0)) throw new Error(`params: projects.${id}.maint_rate_year must be >= 0`);
    for (const k of ['forex_usd', 'road_km', 'water_m3_day', 'power_kw', 'school_places', 'staff', 'service_per_place_month'] as const) {
      const v = t[k];
      if (v !== undefined && !(v >= 0)) throw new Error(`params: projects.${id}.${k} must be >= 0`);
    }
  }
  for (const [id, t] of Object.entries(p.teams)) {
    if (!posInt(t.crew) || !Number.isInteger(t.mobilization_months) || t.mobilization_months < 0 || !posInt(t.duration_months)
      || !(t.cost_per_month >= 0)) throw new Error(`params: teams.${id} has a bad crew, mobilization, duration or cost`);
  }
  need(p.construction.cost_per_m2, ['standard_factory', 'dormitory', 'state_flats', 'shop_market', 'office'], 'construction.cost_per_m2');
  for (const [k, v] of Object.entries(p.construction.cost_per_m2)) {
    if (!(v >= 0)) throw new Error(`params: construction.cost_per_m2.${k} must be >= 0`);
  }
  need(p.gdp.base_va_per_job_month, SECTORS, 'gdp.base_va_per_job_month');
  for (const k of SECTORS) if (!(p.gdp.base_va_per_job_month[k] >= 0)) throw new Error(`params: gdp.base_va_per_job_month.${k} must be >= 0`);
  need(p.gdp.pay_share, SECTORS, 'gdp.pay_share');
  for (const k of SECTORS) if (!(p.gdp.pay_share[k] > 0 && p.gdp.pay_share[k] <= 1)) throw new Error(`params: gdp.pay_share.${k} must be in (0, 1]`);
  need(p.gdp.firm_reference, ['factory', 'services'], 'gdp.firm_reference');
  for (const k of ['factory', 'services'] as const) if (!(p.gdp.firm_reference[k] > 0)) throw new Error(`params: gdp.firm_reference.${k} must be > 0`);
}

/** A sited firm's power in its zone (§5.3, R8b): the offer's kW × the zone tier's power factor, rounded. */
export const zonePowerKw = (G: GrowthParams | undefined, z: { intensity?: Intensity } | undefined, kw: number): number =>
  !z?.intensity || z.intensity === 'standard' ? kw : Math.round(kw * intensityOf(G, z).power);
