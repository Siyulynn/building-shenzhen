/**
 * Schema enums for the slice (phase1-slice.md §5, §5.2). Systems iterate over these constant arrays, never over a
 * record's keys: a save sorts keys, and iteration order must not change after a load.
 */
export const POP_KINDS = ['villager', 'urban_resident', 'migrant_factory', 'migrant_construction', 'hk_manager', 'skilled'] as const;
export type PopKind = (typeof POP_KINDS)[number];

export const MIGRANT_KINDS = ['migrant_factory', 'migrant_construction'] as const;
export type MigrantKind = (typeof MIGRANT_KINDS)[number];
export const isMigrant = (k: PopKind): k is MigrantKind => k === 'migrant_factory' || k === 'migrant_construction';

export const REGISTRATION: Record<PopKind, 'local' | 'nonlocal' | 'hmt'> = {
  villager: 'local', urban_resident: 'local', migrant_factory: 'nonlocal', migrant_construction: 'nonlocal', hk_manager: 'hmt', skilled: 'local',
};

/** Kinds that live as families: they have children, live in owner housing and never sleep in the rental pool (needs-and-mood §3). */
export const FAMILY_KINDS = ['villager', 'urban_resident', 'skilled'] as const;
/** The family kinds that move for work and need a family flat; villagers stay in their own houses. */
export const FLAT_KINDS = ['urban_resident', 'skilled'] as const;
export type FlatKind = (typeof FLAT_KINDS)[number];
/** Who a residential zone is for (needs-and-mood §4). Absent on a zone means workers. */
export const HOUSING_FOR = ['workers', 'family'] as const;
export type HousingFor = (typeof HOUSING_FOR)[number];

/** Job sectors, in the order labour matching fills them. */
export const SECTORS = ['state', 'farming_fishing', 'factory', 'construction', 'services'] as const;
export type Sector = (typeof SECTORS)[number];

/** The housing archetypes: they supply beds (§5.2). */
export const HOUSING_ARCHETYPES = ['village_house', 'state_flats', 'village_rental', 'dormitory'] as const;
export type HousingArchetype = (typeof HOUSING_ARCHETYPES)[number];
/**
 * §5's building archetypes: the housing ones, the standard factory (标准厂房), the shop or market (§5.5), and `office`:
 * offices, hotels and warehouses (写字楼、宾馆、仓库; b&c §13.3).
 */
export const BUILDING_ARCHETYPES = [...HOUSING_ARCHETYPES, 'standard_factory', 'shop_market', 'office'] as const;
export type BuildingArchetype = (typeof BUILDING_ARCHETYPES)[number];
export const isHousing = (a: BuildingArchetype): a is HousingArchetype => (HOUSING_ARCHETYPES as readonly string[]).includes(a);
/** Which bed pool an archetype supplies: local (no rent) or rental (migrants, with rent). */
export const POOL: Record<HousingArchetype, 'local' | 'rental'> = {
  village_house: 'local', state_flats: 'local', village_rental: 'rental', dormitory: 'rental',
};
export const VILLAGE_ARCHETYPES: readonly BuildingArchetype[] = ['village_house', 'village_rental'];
/** buildings §2.2 floor use for each building archetype. */
export const USE_OF = {
  village_house: 'residential_owner', state_flats: 'residential_owner', village_rental: 'residential_rental', dormitory: 'dormitory',
  standard_factory: 'factory', shop_market: 'shop', office: 'office',
} as const satisfies Record<BuildingArchetype, string>;
/** Who completes a cohort of each archetype in the slice (§5.5): its builder is read from the archetype. */
export const BUILDER_OF: Record<BuildingArchetype, string> = {
  village_house: 'village_household', village_rental: 'village_household', state_flats: 'city',
  dormitory: 'investor', standard_factory: 'investor', shop_market: 'investor', office: 'organisation',
};

export const PERMIT_REGIMES = ['loose', 'standard', 'strict'] as const;
export const ENFORCEMENT_LEVELS = ['low', 'medium', 'high'] as const;
export type PermitRegime = (typeof PERMIT_REGIMES)[number];
export type Enforcement = (typeof ENFORCEMENT_LEVELS)[number];
/** R10d (phase1-slice §5.13): the standing import quota setting. */
export const IMPORT_QUOTAS = ['strict', 'balanced', 'open'] as const;
export type ImportQuota = (typeof IMPORT_QUOTAS)[number];

/** Zone uses (phase1-slice.md §5.3): buildings §2.2's plannedUse. R8b dropped `public`: facilities are placed directly.
 *  R13 C2 adds `park`, and the municipal-compound update adds `civic`: protected sites designated by events, never painted. */
export const LAND_USES = ['industrial', 'residential', 'commercial', 'reserve', 'park', 'civic'] as const;
export type LandUse = (typeof LAND_USES)[number];
/** The uses a player may zone; `park` and `civic` are designated by events (§5.3). */
export const PLAYER_LAND_USES = ['industrial', 'residential', 'commercial', 'reserve'] as const;
export type PlayerLandUse = (typeof PLAYER_LAND_USES)[number];
/** Zone intensity (§5.3, R8b): absent on a zone means standard. */
export const INTENSITIES = ['low', 'standard', 'high'] as const;
export type Intensity = (typeof INTENSITIES)[number];
/** The unlock key that offers `high` (§5.3); `news.1982q4.storm_passes` sets it (R9, §2.1). */
export const HIGH_INTENSITY_KEY = 'intensity.high';

/**
 * Firm ownership (§5.5, §5.7): the first two before the SEZ; joint ventures, foreign and overseas Chinese firms with it;
 * R10b (§5.13): local collectives (集体), small domestic-sales workshops that grow organically; R10c: trading companies
 * (商业贸易公司), service-sector firms that import and sell at home.
 */
export const OWNERSHIPS = ['hk_processing', 'inland_soe', 'joint_venture', 'foreign_owned', 'overseas_chinese', 'local_collective',
  'trading_company'] as const;
export type Ownership = (typeof OWNERSHIPS)[number];
/** R9.3 (§5.13): the foreign-invested ownerships: Hong Kong processing, joint ventures, wholly foreign and overseas Chinese. */
export const FOREIGN_OWNERSHIPS: readonly Ownership[] = ['hk_processing', 'joint_venture', 'foreign_owned', 'overseas_chinese'];
export const isForeignOwnership = (o: Ownership): boolean => FOREIGN_OWNERSHIPS.includes(o);

/** needs-and-mood.md §5: what a group judges the city by. The last five are services, shared between areas by catchment. */
export const NEEDS = ['work', 'housing', 'school', 'health', 'leisure', 'culture', 'safety'] as const;
export type NeedKind = (typeof NEEDS)[number];
export const SERVICE_NEEDS = ['school', 'health', 'leisure', 'culture', 'safety'] as const;
export type ServiceNeed = (typeof SERVICE_NEEDS)[number];

/** bureaus.md: the city bureaus that may order everyday public buildings by themselves, and how many months of bills they leave. */
export const BUREAUS = ['education', 'health', 'police'] as const;
export type Bureau = (typeof BUREAUS)[number];
export interface BureauPolicy { on: Bureau[]; reserveMonths: number }
export const MAX_BUREAU_RESERVE = 24;
/** public-servants.md §7: how far the player may move the staff of public buildings from the usual number. */
export const MIN_STAFFING = 0.7, MAX_STAFFING = 1.3;
export const DEFAULT_BUREAU_RESERVE = 3;
