/**
 * Part 5 · Architecture across neighbourhoods and periods (docs/design/systems/campaign-architecture.md).
 *
 * Pure renderer-only catalog, deterministic resolver, validator and inventory report shared by
 * detailed (campaign-model.ts, fabric-three.ts) and distant (campaign-distance.ts) drawing.
 * Zero simulation state changes, zero save fields and zero RNG consumption.
 */
import { playableAreaOf, type Slice } from '@sz/sim-core';
import { houseFinish, refitWallTone } from './house-finish.js';
import { dongmenStyle } from './dongmen-style.js';
import type { LiveCity, LivePlot } from './live-city.js';
import type { Scene } from './map.js';
import type { OldHouse } from './old-town.js';

export type FamilyId =
  | 'construction_works'
  | 'dongmen_market'
  | 'commercial_podium'
  | 'commercial_shop'
  | 'industrial_shed'
  | 'industrial_block'
  | 'planned_court'
  | 'planned_row'
  | 'settlement_rental'
  | 'settlement_house'
  | 'generic_shell';

export type BandMode = 'punched' | 'ribbon' | 'curtain';
export type CoveragePriority = 'traced' | 'subarea' | 'area' | 'generic';

export interface BilingualName {
  readonly zh: string;
  readonly en: string;
}

export interface ArchitectureVariant {
  readonly id: string;
  readonly familyId: FamilyId;
  readonly weight: number;
  readonly wall: string;
  readonly trim: string;
  readonly glazing: string;
  readonly roof: string;
  readonly accent: string;
  readonly podiumWall?: string;
  readonly towerWall?: string;
  readonly towerGlazing?: string;
  readonly bayM: number;
  readonly floorM: number;
  readonly winWidthRatio: number;
  readonly winHeightRatio: number;
  readonly bandMode: BandMode;
  /** Ground-floor glazed/shopfront podium band height in metres (0 = none). */
  readonly podiumBandM: number;
  /** Repeat interval (in bays) for vertical stairwell landing strips on planned housing (0 = none). */
  readonly stairBay: number;
  /** Distinct cornice/parapet break above a podium or terrace roof. */
  readonly parapetBreak: boolean;
  /** Artistic interpretation recorded separately from historical claims. */
  readonly artisticChoice: string;
}

export interface BuildingFamily {
  readonly id: FamilyId;
  readonly name: BilingualName;
  readonly compatibleUses: readonly ('commercial' | 'industrial' | 'residential' | 'neutral' | 'settlement')[];
  readonly compatibleForms: readonly ('ordinary' | 'block' | 'podium' | 'rental' | 'market')[];
  readonly eligibleStages: readonly ('yard' | 'frame' | 'settled' | 'extended')[];
  readonly neutralVariantId: string;
  readonly bayModules: readonly number[];
  readonly roofOptions: readonly ('gable' | 'terrace' | 'monitor' | 'lean')[];
  readonly frontageOptions: readonly ('plain' | 'shopfront' | 'loading' | 'arcade' | 'court_entry')[];
}

export interface LocalProfile {
  readonly id: string;
  readonly name: BilingualName;
  readonly priority: CoveragePriority;
  readonly areaIds?: readonly number[];
  readonly sitePrefix?: string;
  readonly requiresTracedMarket?: true;
  readonly compatibleFamilies: readonly FamilyId[];
  readonly variantWeights: Readonly<Record<string, number>>;
  readonly claimIds: readonly string[];
  readonly uncertainties: readonly string[];
  readonly artisticChoices: readonly string[];
}

export interface DatedTreatment {
  readonly id: string;
  readonly targetFamily: FamilyId;
  readonly evidenceIds: readonly string[];
  readonly fromMonth: number;
  readonly toMonth: number;
  readonly layer: 'shopfront' | 'facade' | 'roof';
  readonly fallbackVariantId: string;
  readonly requiresRecordedIdentity: true;
}

export interface ArchitectureCatalog {
  readonly version: number;
  readonly families: readonly BuildingFamily[];
  readonly variants: readonly ArchitectureVariant[];
  readonly profiles: readonly LocalProfile[];
  readonly datedTreatments: readonly DatedTreatment[];
}

export interface ResolvedArchitecture {
  readonly familyId: FamilyId;
  readonly variantId: string;
  readonly profileId: string;
  readonly bayM: number;
  readonly floorM: number;
  readonly winWidthRatio: number;
  readonly winHeightRatio: number;
  readonly bandMode: BandMode;
  readonly podiumBandM: number;
  readonly stairBay: number;
  readonly parapetBreak: boolean;
  readonly wall: string;
  readonly trim: string;
  readonly glazing: string;
  readonly roof: string;
  readonly accent: string;
  readonly podiumWall: string;
  readonly towerWall: string;
  readonly towerGlazing: string;
  readonly farWall: string;
  readonly farRoof: string;
  readonly retrofitShopfront: boolean;
  readonly evidenceClaims: readonly string[];
  readonly fallbackReason?: string;
  readonly stableKey: string;
  readonly seed: number;
}

// Fixed renderer salt: never depends on date, camera, draw order or zone plan.
const SALT = 'sz-arch-v1';

function hash32(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function hash01(key: string): number {
  return (hash32(key) + 0.5) / 4294967296;
}

/**
 * Independent per-variant weighted selection (exponential racing).
 * Adding a new variant to a profile never scrambles choices among unrelated shells,
 * and input array ordering has zero effect on the chosen variant.
 */
function pickVariant(key: string, candidates: readonly { id: string; weight: number }[]): string {
  let bestId = candidates[0]!.id;
  let bestScore = Infinity;
  for (const { id, weight } of candidates) {
    const u = Math.max(1e-9, hash01(`${SALT}:${key}:var:${id}`));
    const score = -Math.log(u) / weight;
    if (score < bestScore || (score === bestScore && id < bestId)) {
      bestScore = score;
      bestId = id;
    }
  }
  return bestId;
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/** Blend two sRGB hex colours in linear light (matching Three.js Color / WallBatch GPU mixing). */
export function linearHexMix(a: string, b: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped <= 0) return a;
  if (clamped >= 1) return b;
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) => {
    const la = srgbToLinear(((pa >> shift) & 255) / 255);
    const lb = srgbToLinear(((pb >> shift) & 255) / 255);
    return Math.round(Math.max(0, Math.min(1, linearToSrgb(la * (1 - clamped) + lb * clamped))) * 255);
  };
  return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0');
}

export function hasIndustrialGables(arch: ResolvedArchitecture, p: LivePlot): boolean {
  return arch.familyId === 'industrial_shed' && p.roof !== 'terrace';
}

/** Local ±X walls span the shell's depth. Keep their eligibility identical across the board edge. */
export function solidEndWall(depth: number, bayM: number, podiumBandM: number, gable = false): boolean {
  return gable || (depth < bayM * 1.15 && podiumBandM <= 0);
}

/** Shared glazing diffuse blend factor between WallBatch GPU shading and CPU distant averages. */
export const WALL_GLASS_MIX = 0.88;
/** Ribbon horizontal open glazing span in WallBatch (`[0.065, 0.935]`). */
export const RIBBON_OPEN_X = 0.87;
/** Curtain-wall horizontal open glazing span between vertical structural fins (`[0.10, 0.90]`). */
export const CURTAIN_OPEN_X = 0.80;
/** Curtain-wall vertical open glazing span between narrow floor spandrels (`[0.12, 0.88]`). */
export const CURTAIN_OPEN_Y = 0.76;

/**
 * Exact area-averaged glazing fraction of a large wall in WallBatch (`campaign-walls.ts`).
 * Returns 0 for solid/unfinished shells (`winWidthRatio <= 0.01 || winHeightRatio <= 0.01`).
 */
export function wallMeanGlassFraction(bandMode: BandMode, winWidthRatio: number, winHeightRatio: number): number {
  if (winWidthRatio <= 0.01 || winHeightRatio <= 0.01) return 0;
  const wEff = Math.min(0.92, Math.max(0.10, winWidthRatio));
  const hEff = Math.min(0.88, Math.max(0.10, winHeightRatio));
  if (bandMode === 'curtain') return CURTAIN_OPEN_X * CURTAIN_OPEN_Y;
  if (bandMode === 'ribbon') return RIBBON_OPEN_X * hEff;
  return wEff * hEff;
}

/**
 * Linear-light far wall colour matching WallBatch when all periodic bay/floor detail fades out.
 * Shared by resolvePlotArchitecture (farWall) and campaign-distance.ts (towers & distant masses).
 */
export function farWallColor(
  wall: string,
  glazing: string,
  bandMode: BandMode,
  winWidthRatio: number,
  winHeightRatio: number,
): string {
  const frac = wallMeanGlassFraction(bandMode, winWidthRatio, winHeightRatio);
  const weight = Math.min(0.9, frac * WALL_GLASS_MIX);
  return weight <= 0 ? wall : linearHexMix(wall, glazing, weight);
}

export const FAMILIES: readonly BuildingFamily[] = [
  {
    id: 'construction_works',
    name: { zh: '在建工地', en: 'Active construction works' },
    compatibleUses: ['commercial', 'industrial', 'residential', 'neutral', 'settlement'],
    compatibleForms: ['ordinary', 'block', 'podium', 'rental'],
    eligibleStages: ['yard', 'frame'],
    neutralVariantId: 'works.neutral',
    bayModules: [4.0],
    roofOptions: ['terrace'],
    frontageOptions: ['plain'],
  },
  {
    id: 'dongmen_market',
    name: { zh: '东门墟市商铺', en: 'Dongmen market shophouses' },
    compatibleUses: ['commercial', 'settlement'],
    compatibleForms: ['market'],
    eligibleStages: ['settled', 'extended'],
    neutralVariantId: 'dongmen.traced',
    bayModules: [3.6, 4.2],
    roofOptions: ['gable'],
    frontageOptions: ['arcade', 'shopfront'],
  },
  {
    id: 'commercial_podium',
    name: { zh: '商业裙楼与大厦', en: 'Commercial podiums and blocks' },
    compatibleUses: ['commercial'],
    compatibleForms: ['block', 'podium'],
    eligibleStages: ['settled', 'extended'],
    neutralVariantId: 'comm_podium.neutral',
    bayModules: [3.4, 3.8, 4.2],
    roofOptions: ['terrace'],
    frontageOptions: ['shopfront'],
  },
  {
    id: 'commercial_shop',
    name: { zh: '普通临街商业', en: 'Street-front commercial buildings' },
    compatibleUses: ['commercial'],
    compatibleForms: ['ordinary'],
    eligibleStages: ['settled', 'extended'],
    neutralVariantId: 'comm_shop.neutral',
    bayModules: [3.2, 3.6],
    roofOptions: ['terrace', 'gable', 'lean'],
    frontageOptions: ['shopfront'],
  },
  {
    id: 'industrial_shed',
    name: { zh: '工业厂房与车间', en: 'Industrial sheds and workshops' },
    compatibleUses: ['industrial'],
    compatibleForms: ['ordinary'],
    eligibleStages: ['settled', 'extended'],
    neutralVariantId: 'ind_shed.neutral',
    bayModules: [4.6, 5.4, 6.0],
    roofOptions: ['monitor', 'gable', 'lean', 'terrace'],
    frontageOptions: ['loading', 'shopfront'],
  },
  {
    id: 'industrial_block',
    name: { zh: '多层标准厂房', en: 'Multi-storey factory blocks' },
    compatibleUses: ['industrial'],
    compatibleForms: ['block'],
    eligibleStages: ['settled', 'extended'],
    neutralVariantId: 'ind_block.neutral',
    bayModules: [4.8, 5.6],
    roofOptions: ['terrace'],
    frontageOptions: ['loading', 'shopfront'],
  },
  {
    id: 'planned_court',
    name: { zh: '组团围合住宅', en: 'Planned courtyard housing' },
    compatibleUses: ['residential'],
    compatibleForms: ['ordinary', 'block'],
    eligibleStages: ['settled', 'extended'],
    neutralVariantId: 'court.neutral',
    bayModules: [2.8, 3.1],
    roofOptions: ['terrace', 'gable'],
    frontageOptions: ['court_entry'],
  },
  {
    id: 'planned_row',
    name: { zh: '成片条式住宅', en: 'Planned residential walk-ups' },
    compatibleUses: ['residential'],
    compatibleForms: ['ordinary', 'block', 'podium'],
    eligibleStages: ['settled', 'extended'],
    neutralVariantId: 'row.neutral',
    bayModules: [3.0, 3.3],
    roofOptions: ['terrace', 'gable'],
    frontageOptions: ['plain', 'court_entry'],
  },
  {
    id: 'settlement_rental',
    name: { zh: '城中村改建楼房', en: 'Rebuilt village rental housing' },
    compatibleUses: ['settlement', 'residential'],
    compatibleForms: ['rental'],
    eligibleStages: ['settled', 'extended'],
    neutralVariantId: 'rental.neutral',
    bayModules: [2.6, 3.0],
    roofOptions: ['terrace'],
    frontageOptions: ['plain'],
  },
  {
    id: 'settlement_house',
    name: { zh: '村落传统民居', en: 'Settlement low houses' },
    compatibleUses: ['settlement'],
    compatibleForms: ['ordinary'],
    eligibleStages: ['settled', 'extended'],
    neutralVariantId: 'village_house.neutral',
    bayModules: [2.6, 3.0],
    roofOptions: ['gable', 'terrace', 'lean'],
    frontageOptions: ['plain'],
  },
  {
    id: 'generic_shell',
    name: { zh: '通用建筑', en: 'Generic building shell' },
    compatibleUses: ['commercial', 'industrial', 'residential', 'neutral', 'settlement'],
    compatibleForms: ['ordinary', 'block', 'podium', 'rental'],
    eligibleStages: ['settled', 'extended'],
    neutralVariantId: 'generic.neutral',
    bayModules: [3.4],
    roofOptions: ['terrace', 'gable', 'lean', 'monitor'],
    frontageOptions: ['plain'],
  },
];

export const VARIANTS: readonly ArchitectureVariant[] = [
  // Construction works (preserves existing yard / frame construction look)
  {
    id: 'works.neutral', familyId: 'construction_works', weight: 1,
    wall: '#b5a68e', trim: '#928977', glazing: '#4b5c60', roof: '#928977', accent: '#87684c',
    bayM: 4.0, floorM: 3.3, winWidthRatio: 0, winHeightRatio: 0, bandMode: 'punched',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Raw concrete slab and end-wall frames during construction.',
  },
  // Dongmen traced shophouses (defers detailed frontage styling to dongmenStyle)
  {
    id: 'dongmen.traced', familyId: 'dongmen_market', weight: 1,
    wall: '#d9c8a8', trim: '#764536', glazing: '#344344', roof: '#77736c', accent: '#b85a43',
    bayM: 3.8, floorM: 3.1, winWidthRatio: 0.52, winHeightRatio: 0.54, bandMode: 'punched',
    podiumBandM: 2.8, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Traced Dongmen market rows use dongmenStyle for arcade vs side shopfront distinction.',
  },

  // Commercial podiums & dense blocks — neutral + Luohu local variants
  {
    id: 'comm_podium.neutral', familyId: 'commercial_podium', weight: 1,
    wall: '#d2c7b4', trim: '#aaa28f', glazing: '#4b5c60', roof: '#aaa28f', accent: '#526d67',
    podiumWall: '#cec3af', towerWall: '#d6ccb9', towerGlazing: '#546c75',
    bayM: 3.6, floorM: 3.3, winWidthRatio: 0.62, winHeightRatio: 0.48, bandMode: 'punched',
    podiumBandM: 3.2, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Generic commercial concrete block outside evidenced core districts.',
  },
  {
    id: 'comm_podium.luohu_cream', familyId: 'commercial_podium', weight: 2.2,
    wall: '#ded8cc', trim: '#c7beaa', glazing: '#395461', roof: '#afa99d', accent: '#35776f',
    podiumWall: '#e2dccf', towerWall: '#e2dcd0', towerGlazing: '#456a79',
    bayM: 3.8, floorM: 3.4, winWidthRatio: 0.72, winHeightRatio: 0.52, bandMode: 'ribbon',
    podiumBandM: 4.2, stairBay: 0, parapetBreak: true,
    artisticChoice: 'Pale cream-tiled podium with broad glazed commercial base and parapet cornice break (Luohu streetscape).',
  },
  {
    id: 'comm_podium.luohu_maroon', familyId: 'commercial_podium', weight: 1.5,
    wall: '#dcd0c4', trim: '#a18e85', glazing: '#3b4e5a', roof: '#aba197', accent: '#8e453b',
    podiumWall: '#d6cbc0', towerWall: '#dfd7cc', towerGlazing: '#4c6573',
    bayM: 3.6, floorM: 3.4, winWidthRatio: 0.68, winHeightRatio: 0.5, bandMode: 'ribbon',
    podiumBandM: 4.0, stairBay: 0, parapetBreak: true,
    artisticChoice: 'Maroon-trimmed tile podium base under regular pale upper commercial bays (1991 stock-rush/Luohu palette).',
  },
  {
    id: 'comm_podium.luohu_glass', familyId: 'commercial_podium', weight: 1.2,
    wall: '#d7dedd', trim: '#b7c0be', glazing: '#365666', roof: '#a6aaa6', accent: '#486d78',
    podiumWall: '#e3e4dc', towerWall: '#a8b4b5', towerGlazing: '#3c5d6d',
    bayM: 3.2, floorM: 3.5, winWidthRatio: 0.76, winHeightRatio: 0.58, bandMode: 'curtain',
    podiumBandM: 4.4, stairBay: 0, parapetBreak: true,
    artisticChoice: 'Cooler blue-grey glazed commercial tower over a broad stone-clad podium.',
  },

  // Ordinary street-front commercial buildings — neutral + Luohu local variants
  {
    id: 'comm_shop.neutral', familyId: 'commercial_shop', weight: 1,
    wall: '#d3c4a7', trim: '#aba28f', glazing: '#3d4c4d', roof: '#6f6c66', accent: '#627c75',
    bayM: 3.4, floorM: 3.3, winWidthRatio: 0.56, winHeightRatio: 0.46, bandMode: 'punched',
    podiumBandM: 2.9, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Generic low-to-mid commercial building.',
  },
  {
    id: 'comm_shop.luohu_podium', familyId: 'commercial_shop', weight: 2.0,
    wall: '#e5dccb', trim: '#c6baa3', glazing: '#374f5b', roof: '#a59e8d', accent: '#36756d',
    bayM: 3.6, floorM: 3.4, winWidthRatio: 0.68, winHeightRatio: 0.5, bandMode: 'ribbon',
    podiumBandM: 3.6, stairBay: 0, parapetBreak: true,
    artisticChoice: 'Broader glazed commercial ground floor with crisp horizontal fascia and parapet cornice in Luohu.',
  },
  {
    id: 'comm_shop.luohu_warm', familyId: 'commercial_shop', weight: 1.3,
    wall: '#d7cdbf', trim: '#a39287', glazing: '#3b4d55', roof: '#96877a', accent: '#974f3d',
    bayM: 3.5, floorM: 3.4, winWidthRatio: 0.64, winHeightRatio: 0.48, bandMode: 'ribbon',
    podiumBandM: 3.5, stairBay: 0, parapetBreak: true,
    artisticChoice: 'Warm terracotta-trimmed shopfront base with regular upper bays in Luohu.',
  },

  // Industrial sheds — neutral + Shangbu/Bagualing
  {
    id: 'ind_shed.neutral', familyId: 'industrial_shed', weight: 1,
    wall: '#c7bea9', trim: '#928d82', glazing: '#475658', roof: '#626b6d', accent: '#586969',
    bayM: 4.8, floorM: 3.6, winWidthRatio: 0.64, winHeightRatio: 0.36, bandMode: 'ribbon',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Generic industrial workshop shell.',
  },
  {
    id: 'ind_shed.shangbu_grey', familyId: 'industrial_shed', weight: 2.2,
    wall: '#c4c7c1', trim: '#8d9492', glazing: '#3d4f54', roof: '#556268', accent: '#4d6166',
    bayM: 5.4, floorM: 3.8, winWidthRatio: 0.74, winHeightRatio: 0.4, bandMode: 'ribbon',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Shangbu/Bagualing cool-grey cement-plaster workshop with wide structural bays and long window ribbons.',
  },
  {
    id: 'ind_shed.shangbu_ochre', familyId: 'industrial_shed', weight: 1.4,
    wall: '#c8c3b7', trim: '#9a9180', glazing: '#415052', roof: '#5e6664', accent: '#586866',
    bayM: 5.0, floorM: 3.8, winWidthRatio: 0.72, winHeightRatio: 0.38, bandMode: 'ribbon',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Shangbu utilitarian pale-ochre plaster workshop with continuous horizontal glazing.',
  },

  // Multi-storey industrial blocks — neutral + Shangbu/Bagualing
  {
    id: 'ind_block.neutral', familyId: 'industrial_block', weight: 1,
    wall: '#c9c2b2', trim: '#979184', glazing: '#49585a', roof: '#98948a', accent: '#5a6b6b',
    bayM: 5.0, floorM: 3.5, winWidthRatio: 0.68, winHeightRatio: 0.4, bandMode: 'ribbon',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Generic multi-storey factory building.',
  },
  {
    id: 'ind_block.shangbu_standard', familyId: 'industrial_block', weight: 2.4,
    wall: '#c7cbc6', trim: '#8f9694', glazing: '#3b4d53', roof: '#8f9694', accent: '#4d6166',
    bayM: 5.6, floorM: 3.6, winWidthRatio: 0.78, winHeightRatio: 0.42, bandMode: 'ribbon',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Shangbu/Bagualing standard multi-storey electronics/light-industry factory with long banded windows.',
  },
  {
    id: 'ind_block.shangbu_warm', familyId: 'industrial_block', weight: 1.4,
    wall: '#cbc8bc', trim: '#9d9584', glazing: '#3f5054', roof: '#999284', accent: '#566968',
    bayM: 5.2, floorM: 3.6, winWidthRatio: 0.74, winHeightRatio: 0.4, bandMode: 'ribbon',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Warm-stone standard multi-storey factory block in Shangbu/Bagualing.',
  },

  // Planned residential courts — neutral + Yuanling local variants
  {
    id: 'court.neutral', familyId: 'planned_court', weight: 1,
    wall: '#d4c8b0', trim: '#b0a896', glazing: '#475657', roof: '#aba391', accent: '#758272',
    bayM: 3.1, floorM: 3.1, winWidthRatio: 0.54, winHeightRatio: 0.45, bandMode: 'punched',
    podiumBandM: 0, stairBay: 4, parapetBreak: false,
    artisticChoice: 'Generic planned housing court with regular stair bays.',
  },
  {
    id: 'court.shangbu_cream', familyId: 'planned_court', weight: 2.2,
    wall: '#dad5c9', trim: '#c5bca8', glazing: '#465859', roof: '#b7b09f', accent: '#5f7d6e',
    bayM: 2.9, floorM: 3.0, winWidthRatio: 0.52, winHeightRatio: 0.46, bandMode: 'punched',
    podiumBandM: 0, stairBay: 3, parapetBreak: true,
    artisticChoice: 'Yuanling-inspired pale plaster walk-up court with repeating vertical stair-landing bays and aligned roof trim.',
  },
  {
    id: 'court.shangbu_sage', familyId: 'planned_court', weight: 1.5,
    wall: '#d3d7cd', trim: '#b4bab0', glazing: '#435558', roof: '#a7aea5', accent: '#627a6c',
    bayM: 3.0, floorM: 3.0, winWidthRatio: 0.52, winHeightRatio: 0.46, bandMode: 'punched',
    podiumBandM: 0, stairBay: 3, parapetBreak: true,
    artisticChoice: 'Muted sage-grey planned court walk-up with repeating stair columns and crisp eaves.',
  },

  // Planned residential rows & mid-rise flats — neutral + Yuanling
  {
    id: 'row.neutral', familyId: 'planned_row', weight: 1,
    wall: '#d0c7b7', trim: '#ada492', glazing: '#495758', roof: '#a89f8d', accent: '#6d806b',
    podiumWall: '#cfc1a7', towerWall: '#d6cbb7', towerGlazing: '#506368',
    bayM: 3.2, floorM: 3.1, winWidthRatio: 0.54, winHeightRatio: 0.44, bandMode: 'punched',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Generic residential row / dormitory block.',
  },

  // Settlement rebuilt rental housing — neutral + Yumin/Hubei
  {
    id: 'rental.neutral', familyId: 'settlement_rental', weight: 1,
    wall: '#dfd8ca', trim: '#b5ada0', glazing: '#556160', roof: '#aba391', accent: '#7c8b8a',
    bayM: 2.8, floorM: 3.0, winWidthRatio: 0.58, winHeightRatio: 0.44, bandMode: 'ribbon',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Generic tiled rebuilt village rental house with stair head and water tank.',
  },
  {
    id: 'rental.hubei_tile', familyId: 'settlement_rental', weight: 2.0,
    wall: '#e4ddd0', trim: '#c0b8aa', glazing: '#526060', roof: '#b1a998', accent: '#8ca0a8',
    bayM: 2.6, floorM: 3.0, winWidthRatio: 0.6, winHeightRatio: 0.44, bandMode: 'ribbon',
    podiumBandM: 0, stairBay: 0, parapetBreak: true,
    artisticChoice: 'Hubei/Yumin pale ceramic-tiled village rental walk-up keeping compatible rooftop stair head and tank.',
  },
  {
    id: 'rental.hubei_blush', familyId: 'settlement_rental', weight: 1.3,
    wall: '#dbd0c6', trim: '#b5a89d', glazing: '#545f60', roof: '#aaa194', accent: '#8b9ea6',
    bayM: 2.7, floorM: 3.0, winWidthRatio: 0.58, winHeightRatio: 0.44, bandMode: 'ribbon',
    podiumBandM: 0, stairBay: 0, parapetBreak: true,
    artisticChoice: 'Warm off-white/blush ceramic tile variation on rebuilt village rental blocks.',
  },

  // Settlement low houses — neutral + Yumin/Hubei
  {
    id: 'village_house.neutral', familyId: 'settlement_house', weight: 1,
    wall: '#cfc3ae', trim: '#9d907d', glazing: '#4a4943', roof: '#766f66', accent: '#87684c',
    bayM: 2.8, floorM: 3.1, winWidthRatio: 0.46, winHeightRatio: 0.42, bandMode: 'punched',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Vernacular lime-washed village house under grey tile.',
  },
  {
    id: 'village_house.yumin_low', familyId: 'settlement_house', weight: 2.0,
    wall: '#dccdb0', trim: '#aba08b', glazing: '#454844', roof: '#79685a', accent: '#7c6248',
    bayM: 2.8, floorM: 3.1, winWidthRatio: 0.48, winHeightRatio: 0.42, bandMode: 'punched',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Yumin low house with warm tile or a muted trim-coloured two-storey terrace.',
  },

  // Generic neutral fallback
  {
    id: 'generic.neutral', familyId: 'generic_shell', weight: 1,
    wall: '#c5b9a4', trim: '#989082', glazing: '#485657', roof: '#8f8b81', accent: '#6b7774',
    podiumWall: '#c5b9a4', towerWall: '#c5b9a4', towerGlazing: '#526368',
    bayM: 3.4, floorM: 3.3, winWidthRatio: 0.54, winHeightRatio: 0.44, bandMode: 'punched',
    podiumBandM: 0, stairBay: 0, parapetBreak: false,
    artisticChoice: 'Neutral fallback shell for areas without distinct evidenced architectural treatment.',
  },
];

export const LOCAL_PROFILES: readonly LocalProfile[] = [
  {
    id: 'dongmen-market',
    name: { zh: '东门/深圳墟传统墟市', en: 'Dongmen / Shenzhenxu market rows' },
    priority: 'traced',
    requiresTracedMarket: true,
    compatibleFamilies: ['dongmen_market'],
    variantWeights: { 'dongmen.traced': 1 },
    claimIds: [
      'phase2.dongmen.plan_1988_unexecuted',
      'phase2.photo.dongmen.renmin_erhengjie_streetscape',
      'phase2.landmark.guanghua_mcdonalds.three_storeys',
      'phase2.landmark.guanghua_mcdonalds.exterior_signage_1990',
    ],
    uncertainties: [
      'Renmin Erhengjie photograph is undated; paired upper window colours and canvas hues carry no construction date.',
      '1988 conservation plan went unexecuted; surviving shop shells remain intact through January 1992.',
    ],
    artisticChoices: [
      'Continuous masonry arcade edge on main rows; intermittent canvas awnings and narrower upper openings on side rows.',
    ],
  },
  {
    id: 'luohu-commercial',
    name: { zh: '罗湖商业裙楼与街面', en: 'Luohu commercial podiums and frontage' },
    priority: 'area',
    areaIds: [2],
    compatibleFamilies: ['commercial_podium', 'commercial_shop'],
    variantWeights: {
      'comm_podium.luohu_cream': 2.2,
      'comm_podium.luohu_maroon': 1.5,
      'comm_podium.luohu_glass': 1.2,
      'comm_shop.luohu_podium': 2.0,
      'comm_shop.luohu_warm': 1.3,
    },
    claimIds: [
      'phase2.district.luohu.guomao_podium_atrium',
      'phase2.photo.1991.stock_buying_rush',
    ],
    uncertainties: [
      'Guomao atrium and dimensions remain unique to the landmark; bay rhythm on ordinary commercial blocks is an architectural interpretation.',
    ],
    artisticChoices: [
      'Broader glazed bases, cream and maroon-trimmed podium finishes, and crisp parapet breaks.',
    ],
  },
  {
    id: 'shangbu-industrial',
    name: { zh: '上步/八卦岭工业厂区', en: 'Shangbu / Bagualing industrial workshops' },
    priority: 'area',
    areaIds: [7],
    compatibleFamilies: ['industrial_shed', 'industrial_block'],
    variantWeights: {
      'ind_shed.shangbu_grey': 2.2,
      'ind_shed.shangbu_ochre': 1.4,
      'ind_block.shangbu_standard': 2.4,
      'ind_block.shangbu_warm': 1.4,
    },
    claimIds: [
      'phase2.district.bagualing.industrial_zone',
    ],
    uncertainties: [
      'No sourced 1985–1990 exterior photo of a Shangbu/Bagualing loading yard yet; yard finishes stay generic.',
    ],
    artisticChoices: [
      'Wider structural bay modules, continuous horizontal window ribbons, cool-grey and warm-stone utilitarian plaster.',
    ],
  },
  {
    id: 'shangbu-planned-courts',
    name: { zh: '上步规划住宅院落', en: 'Shangbu planned courts' },
    priority: 'area',
    areaIds: [7],
    compatibleFamilies: ['planned_court'],
    variantWeights: {
      'court.shangbu_cream': 2.2,
      'court.shangbu_sage': 1.5,
    },
    claimIds: [
      'phase2.district.yuanling.connected_walkways',
      'phase2.district.yuanling.estate_scale',
    ],
    uncertainties: [
      'Sources disagree on Yuanling multi-storey block count (112 vs 120); no invented block count or later Lianhua bicycle undercroft is borrowed here.',
    ],
    artisticChoices: [
      'Repeating vertical stair-landing bays, aligned roof parapets and pale cream/sage plaster finishes.',
    ],
  },
  {
    id: 'yumin-low-houses',
    name: { zh: '渔民村低层住宅', en: 'Yumin low houses' },
    priority: 'subarea',
    areaIds: [2],
    sitePrefix: 'site:site.yumin:',
    compatibleFamilies: ['settlement_house'],
    variantWeights: { 'village_house.yumin_low': 2.0 },
    claimIds: ['phase1.housing.yumin.villas.1984_02'],
    uncertainties: ['Site coverage is approximate. No later dense redevelopment is inferred.'],
    artisticChoices: ['Warm plaster on existing low houses.'],
  },
  {
    id: 'hubei-rentals',
    name: { zh: '湖贝改建民宅', en: 'Hubei rebuilt houses' },
    priority: 'subarea',
    areaIds: [1],
    sitePrefix: 'site:site.hubei:',
    compatibleFamilies: ['settlement_rental'],
    variantWeights: { 'rental.hubei_tile': 2.0, 'rental.hubei_blush': 1.3 },
    claimIds: ['phase2.district.hubei.village_and_market'],
    uncertainties: ['Nearby traced candidate roofs alone do not identify the village.'],
    artisticChoices: ['Pale tile on existing rebuilt forms.'],
  },
  {
    id: 'generic-fallback',
    name: { zh: '通用城区风貌', en: 'Generic district fallback' },
    priority: 'generic',
    compatibleFamilies: [
      'construction_works',
      'commercial_podium',
      'commercial_shop',
      'industrial_shed',
      'industrial_block',
      'planned_court',
      'planned_row',
      'settlement_rental',
      'settlement_house',
      'generic_shell',
    ],
    variantWeights: {
      'works.neutral': 1,
      'comm_podium.neutral': 1,
      'comm_shop.neutral': 1,
      'ind_shed.neutral': 1,
      'ind_block.neutral': 1,
      'court.neutral': 1,
      'row.neutral': 1,
      'rental.neutral': 1,
      'village_house.neutral': 1,
      'generic.neutral': 1,
    },
    claimIds: [],
    uncertainties: [
      'Used for areas without specific pre-1992 architectural evidence (including Futian, OCT and outlying districts).',
    ],
    artisticChoices: [
      'Neutral earth-plaster and grey-slate baseline palette with no speculative post-1992 skyline finishes.',
    ],
  },
];

// Exact building age propagation belongs to Part 6; Guanghua's 1990 signage is owned by Part 2.5.
export const DATED_TREATMENTS: readonly DatedTreatment[] = [];

export const ARCHITECTURE_CATALOG: ArchitectureCatalog = {
  version: 1,
  families: FAMILIES,
  variants: VARIANTS,
  profiles: LOCAL_PROFILES,
  datedTreatments: DATED_TREATMENTS,
};

const familyById = new Map(FAMILIES.map(f => [f.id, f]));
const variantById = new Map(VARIANTS.map(v => [v.id, v]));

/** Validate the architecture catalog: unique IDs, references, bilingual names, weights, intervals, overlaps and claim IDs. */
export function architectureErrors(
  catalog: ArchitectureCatalog = ARCHITECTURE_CATALOG,
  knownClaims?: ReadonlySet<string>,
): string[] {
  const errors: string[] = [];
  const famIds = new Set<string>();
  const varMap = new Map<string, ArchitectureVariant>();
  const profIds = new Set<string>();
  const datedIds = new Set<string>();

  for (const v of catalog.variants) {
    if (varMap.has(v.id)) errors.push(`duplicate variant id: ${v.id}`);
    varMap.set(v.id, v);
    if (!Number.isFinite(v.weight) || v.weight <= 0) errors.push(`invalid weight on variant ${v.id}`);
    if (!Number.isFinite(v.bayM) || v.bayM <= 0) errors.push(`invalid bayM on variant ${v.id}`);
    if (!Number.isFinite(v.floorM) || v.floorM <= 0) errors.push(`invalid floorM on variant ${v.id}`);
  }

  for (const f of catalog.families) {
    if (famIds.has(f.id)) errors.push(`duplicate family id: ${f.id}`);
    famIds.add(f.id);
    if (!f.name.zh.trim() || !f.name.en.trim()) errors.push(`missing bilingual name on family ${f.id}`);
    const fallback = varMap.get(f.neutralVariantId);
    if (!fallback) errors.push(`missing neutral variant ${f.neutralVariantId} on family ${f.id}`);
    else if (fallback.familyId !== f.id) errors.push(`mismatched neutral variant family on ${f.id}`);
  }

  for (const v of catalog.variants) {
    if (!famIds.has(v.familyId)) errors.push(`variant ${v.id} references unknown family ${v.familyId}`);
  }

  // Reject ambiguous equal-priority overlaps for the same (priority, area/traced, site, family).
  const coverage = new Map<string, string>();
  for (const p of catalog.profiles) {
    if (profIds.has(p.id)) errors.push(`duplicate profile id: ${p.id}`);
    profIds.add(p.id);
    if (!p.name.zh.trim() || !p.name.en.trim()) errors.push(`missing bilingual name on profile ${p.id}`);
    for (const fId of p.compatibleFamilies) {
      if (!famIds.has(fId)) errors.push(`profile ${p.id} references unknown family ${fId}`);
      const scopes = p.areaIds?.length ? p.areaIds.map(String) : [p.requiresTracedMarket ? 'traced' : 'all'];
      for (const scope of scopes) {
        const slot = `${p.priority}|${scope}|${p.sitePrefix ?? ''}|${fId}`;
        const prev = coverage.get(slot);
        if (prev) errors.push(`ambiguous equal-priority overlap on ${slot}: ${prev} vs ${p.id}`);
        else coverage.set(slot, p.id);
      }
    }
    for (const [vId, w] of Object.entries(p.variantWeights)) {
      const v = varMap.get(vId);
      if (!v) errors.push(`profile ${p.id} references unknown variant ${vId}`);
      else if (!p.compatibleFamilies.includes(v.familyId)) {
        errors.push(`profile ${p.id} weights incompatible variant ${vId} (${v.familyId})`);
      }
      if (!Number.isFinite(w) || w <= 0) errors.push(`profile ${p.id} has non-positive weight for ${vId}`);
    }
    if (knownClaims) {
      for (const claimId of p.claimIds) {
        if (!knownClaims.has(claimId)) errors.push(`profile ${p.id} references unknown claim ${claimId}`);
      }
    }
  }

  for (const d of catalog.datedTreatments) {
    if (datedIds.has(d.id)) errors.push(`duplicate dated treatment id: ${d.id}`);
    datedIds.add(d.id);
    if (!famIds.has(d.targetFamily)) errors.push(`dated treatment ${d.id} references unknown family ${d.targetFamily}`);
    if (!varMap.has(d.fallbackVariantId)) errors.push(`dated treatment ${d.id} references unknown fallback ${d.fallbackVariantId}`);
    if (!Number.isFinite(d.fromMonth) || !Number.isFinite(d.toMonth) || d.fromMonth > d.toMonth) {
      errors.push(`dated treatment ${d.id} has invalid interval [${d.fromMonth}, ${d.toMonth}]`);
    }
    if (!d.evidenceIds.length) errors.push(`dated treatment ${d.id} has no evidence IDs`);
    if (knownClaims) {
      for (const claimId of d.evidenceIds) {
        if (!knownClaims.has(claimId)) errors.push(`dated treatment ${d.id} references unknown claim ${claimId}`);
      }
    }
  }

  return errors;
}

/** Classify a live plot into its physical building family purely from real built shell properties. */
export function familyOfPlot(p: LivePlot): FamilyId {
  if (p.stage === 'yard' || p.stage === 'frame') return 'construction_works';
  if (p.form === 'rental') return 'settlement_rental';
  if (!p.builtUse && p.id.startsWith('site:')) return 'settlement_house';
  if (p.builtUse === 'commercial') return p.form ? 'commercial_podium' : 'commercial_shop';
  if (p.builtUse === 'industrial') return p.form === 'block' ? 'industrial_block' : 'industrial_shed';
  if (p.builtUse === 'residential') return p.court ? 'planned_court' : 'planned_row';
  return 'generic_shell';
}

const PRIORITY_RANK: Readonly<Record<CoveragePriority, number>> = {
  traced: 0,
  subarea: 1,
  area: 2,
  generic: 3,
};

function selectProfile(
  familyId: FamilyId,
  areaId: number | undefined,
  opts: { tracedMarket?: boolean; id: string },
): { profile: LocalProfile; fallbackReason?: string } {
  let matched: LocalProfile | undefined;
  let matchedRank = Infinity;
  for (const profile of LOCAL_PROFILES) {
    if (!profile.compatibleFamilies.includes(familyId)) continue;
    if (profile.requiresTracedMarket && !opts.tracedMarket) continue;
    if (profile.sitePrefix && !opts.id.startsWith(profile.sitePrefix)) continue;
    if (profile.areaIds && (areaId === undefined || !profile.areaIds.includes(areaId))) continue;
    const rank = PRIORITY_RANK[profile.priority];
    if (rank < matchedRank) {
      matched = profile;
      matchedRank = rank;
    }
  }
  if (matched && matched.priority !== 'generic') return { profile: matched };
  const fallback = LOCAL_PROFILES.find(p => p.priority === 'generic')!;
  const areaHasAnyProfile = areaId !== undefined && LOCAL_PROFILES.some(p => p.areaIds?.includes(areaId));
  const fallbackReason = familyId === 'construction_works'
    ? 'construction_stage'
    : !areaId
      ? 'outside_playable_area'
      : areaHasAnyProfile
        ? 'no_local_treatment_for_family'
        : 'no_local_profile_for_area';
  return { profile: fallback, fallbackReason };
}

// Select once across all cleared approaches before camera culling. A mixed cell
// can support a single illustrative shopfront, never a converted factory row.
export function mixedDoors(doors: ReadonlySet<LivePlot>) {
  const chosen = new Map<number, LivePlot>();
  for (const p of doors) {
    if (!p.mixedFrontage || p.builtUse !== 'industrial' || p.stage === 'yard' || p.stage === 'frame') continue;
    const previous = chosen.get(p.cell);
    if (!previous || p.id < previous.id) chosen.set(p.cell, p);
  }
  return new Set(chosen.values());
}

const yuminTerraces = true;

/** Share the same exclusions across detailed shells, motion previews and the horizon.
 * Other district details only need them when drawing the live model. */
export function architectureReservations(sc: Scene, city: LiveCity, plots: readonly LivePlot[] = city.plots,
  otherDetail?: (p: LivePlot) => boolean): ReadonlySet<number> | undefined {
  if (!plots.some(p => (yuminTerraces && p.id.startsWith('site:site.yumin:')) || otherDetail?.(p))) return undefined;
  return new Set([
    ...city.landmarks.flatMap(site => site.cells), ...sc.structures.map(s => s.cell),
    ...sc.building.map(b => b.cell), ...sc.planned,
  ]);
}

/**
 * Pure deterministic appearance resolver for a LivePlot.
 * Never reads camera, current month, zone plan, road class or array order.
 */
export function resolvePlotArchitecture(p: LivePlot, areaId: number | undefined, selectedDoor = false,
  reserved?: ReadonlySet<number>): ResolvedArchitecture {
  const familyId = familyOfPlot(p);
  const { profile, fallbackReason } = selectProfile(familyId, areaId, { id: p.id });
  const family = familyById.get(familyId)!;
  const candidates = Object.entries(profile.variantWeights)
    .filter(([vId]) => variantById.get(vId)?.familyId === familyId)
    .map(([id, weight]) => ({ id, weight }));

  // Planned courts and shed rows share a base variant rhythm per cell while varying minor seed per shell.
  const rhythmKey = p.court ? `cell:${p.cell}:court:${familyId}` : p.sheds ? `cell:${p.cell}:sheds:${familyId}` : p.id;
  const variantId = candidates.length ? pickVariant(rhythmKey, candidates) : family.neutralVariantId;
  const v = variantById.get(variantId) ?? variantById.get(family.neutralVariantId)!;
  const seed = hash01(`${SALT}:${p.id}:seed`);
  const retrofitShopfront = selectedDoor && profile.id === 'shangbu-industrial' && p.mixedFrontage === 'commercial';
  const settlementRefit = familyId === 'settlement_house' && p.refit === 'facade';
  const wall = settlementRefit ? refitWallTone(v.wall, p.palette) : v.wall;
  const glazing = settlementRefit ? '#33474d' : v.glazing;

  // Representative distant wall and roof tones match WallBatch's linear-light far mean across the board edge.
  const baseWall = p.form && p.form !== 'rental' ? (v.podiumWall ?? wall) : wall;
  const farWall = p.stage === 'yard' || p.stage === 'frame'
    ? wall
    : farWallColor(baseWall, glazing, v.bandMode, v.winWidthRatio, v.winHeightRatio);
  // A finish on an existing form, including the opening example. No inference of rebuild date.
  const mutedTerrace = yuminTerraces && profile.id === 'yumin-low-houses' && p.stage === 'settled'
    && p.roof === 'terrace' && p.height === 6 && !p.refit && !reserved?.has(p.cell);
  const roof = mutedTerrace ? v.trim : v.roof;
  const farRoof = p.roof === 'terrace' ? roof : linearHexMix(roof, '#5b6160', 0.12);

  return {
    familyId,
    variantId: v.id,
    profileId: profile.id,
    bayM: v.bayM,
    floorM: v.floorM,
    winWidthRatio: v.winWidthRatio,
    winHeightRatio: v.winHeightRatio,
    bandMode: v.bandMode,
    podiumBandM: v.podiumBandM,
    stairBay: v.stairBay,
    parapetBreak: v.parapetBreak,
    wall,
    trim: v.trim,
    glazing,
    roof,
    accent: v.accent,
    podiumWall: v.podiumWall ?? wall,
    towerWall: v.towerWall ?? wall,
    towerGlazing: v.towerGlazing ?? glazing,
    farWall,
    farRoof,
    retrofitShopfront,
    evidenceClaims: retrofitShopfront ? [...profile.claimIds, 'phase2.district.shangbu.organic_retrofit'] : profile.claimIds,
    ...(fallbackReason ? { fallbackReason } : {}),
    stableKey: `${p.id}|${familyId}|${profile.id}|${v.id}${settlementRefit ? '|facade' : mutedTerrace ? '|muted-terrace' : ''}`,
    seed,
  };
}

const REFIT_FASCIAS = ['#2f5a5c', '#8b3e34', '#3b536b', '#763b40', '#385e4e', '#4b5563'] as const;

/** Pure deterministic appearance resolver for a traced OldHouse (Dongmen market or nearby settlement). */
export function resolveHouseArchitecture(h: OldHouse, areaId: number | undefined): ResolvedArchitecture {
  const familyId: FamilyId = h.market ? 'dongmen_market' : h.flat ? 'settlement_rental' : 'settlement_house';
  const { profile, fallbackReason } = selectProfile(familyId, areaId, { tracedMarket: h.market, id: h.id });
  const family = familyById.get(familyId)!;
  const candidates = Object.entries(profile.variantWeights)
    .filter(([vId]) => variantById.get(vId)?.familyId === familyId)
    .map(([id, weight]) => ({ id, weight }));
  const variantId = candidates.length ? pickVariant(h.id, candidates) : family.neutralVariantId;
  const v = variantById.get(variantId) ?? variantById.get(family.neutralVariantId)!;
  const { wall, roof } = houseFinish(h, v);
  const market = dongmenStyle(h);
  const seed = hash01(`${SALT}:${h.id}:seed`);
  const marketRefitTrim = h.market && h.refit
    ? REFIT_FASCIAS[hash32(`${SALT}:${h.id}:refit-fascia`) % REFIT_FASCIAS.length]!
    : undefined;
  const glazing = h.market && h.refit
    ? (h.refit === 'parapet' ? '#2c4654' : '#31464d')
    : (!h.market && !h.flat && h.refit === 'facade' ? '#33474d' : v.glazing);

  return {
    familyId,
    variantId: v.id,
    profileId: profile.id,
    bayM: v.bayM,
    floorM: v.floorM,
    winWidthRatio: v.winWidthRatio,
    winHeightRatio: v.winHeightRatio,
    bandMode: v.bandMode,
    podiumBandM: market ? 2.8 : 0,
    stairBay: 0,
    parapetBreak: (h.market && h.refit === 'parapet') || v.parapetBreak,
    wall,
    trim: marketRefitTrim ?? market?.fascia ?? v.trim,
    glazing,
    roof,
    accent: market?.cloth ?? v.accent,
    podiumWall: wall,
    towerWall: wall,
    towerGlazing: glazing,
    farWall: wall,
    farRoof: roof,
    retrofitShopfront: false,
    evidenceClaims: profile.claimIds,
    ...(fallbackReason ? { fallbackReason } : {}),
    stableKey: `${h.id}|${familyId}|${profile.id}|${v.id}${h.refit ? `|${h.refit}` : ''}`,
    seed,
  };
}

export interface ArchitectureInventory {
  readonly totalShells: number;
  readonly byArea: Readonly<Record<string, number>>;
  readonly byFamily: Readonly<Record<string, number>>;
  readonly byForm: Readonly<Record<string, number>>;
  readonly byStage: Readonly<Record<string, number>>;
  readonly byProfile: Readonly<Record<string, number>>;
  readonly byFallbackReason: Readonly<Record<string, number>>;
}

function inc(map: Record<string, number>, key: string) {
  map[key] = (map[key] ?? 0) + 1;
}

/** Inventory report across a resolved LiveCity (campaign-architecture.md Step 1). */
export function architectureInventory(sc: Scene, _slice: Slice, city: LiveCity): ArchitectureInventory {
  const byArea: Record<string, number> = {};
  const byFamily: Record<string, number> = {};
  const byForm: Record<string, number> = {};
  const byStage: Record<string, number> = {};
  const byProfile: Record<string, number> = {};
  const byFallbackReason: Record<string, number> = {};

  const reserved = architectureReservations(sc, city);
  for (const p of city.plots) {
    const areaId = playableAreaOf(sc.state, p.cell);
    const resolved = resolvePlotArchitecture(p, areaId, false, reserved);
    inc(byArea, areaId === undefined ? 'none' : String(areaId));
    inc(byFamily, resolved.familyId);
    inc(byForm, p.form ?? (p.court ? 'court' : p.sheds ? 'sheds' : 'ordinary'));
    inc(byStage, p.stage);
    inc(byProfile, resolved.profileId);
    if (resolved.fallbackReason) inc(byFallbackReason, resolved.fallbackReason);
  }
  for (const h of city.houses) {
    const areaId = playableAreaOf(sc.state, h.cell);
    const resolved = resolveHouseArchitecture(h, areaId);
    inc(byArea, areaId === undefined ? 'none' : String(areaId));
    inc(byFamily, resolved.familyId);
    inc(byForm, h.market ? (h.arcade ? 'market_main' : h.streetShop ? 'market_side' : 'market_interior') : h.flat ? 'traced_flat' : 'traced_pitched');
    inc(byStage, 'settled');
    inc(byProfile, resolved.profileId);
    if (resolved.fallbackReason) inc(byFallbackReason, resolved.fallbackReason);
  }

  return {
    totalShells: city.plots.length + city.houses.length,
    byArea,
    byFamily,
    byForm,
    byStage,
    byProfile,
    byFallbackReason,
  };
}
