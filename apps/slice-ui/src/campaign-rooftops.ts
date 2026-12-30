/**
 * Step B1 (docs/design/systems/campaign-3d-phase-b.md): what stands on a flat roof, and how a building site rises.
 * Pure and keyed to the building's own id, so a choice survives a reload, a pan and a change of detail.
 * The pieces are illustrative. They say nothing about a building's age, power or water.
 */
import type { FamilyId, ResolvedArchitecture } from './campaign-architecture.js';
import type { LivePlot } from './live-city.js';

/** A box on the roof, in metres from the middle of the shell. `y` is its foot above the roof. */
export interface RoofPiece { part: 'stair' | 'tank' | 'lift' | 'vent'; x: number; z: number; y: number; w: number; h: number; d: number }

export const ROOF_TONES = { tank: '#9fb0b8', vent: '#8b9391' } as const;
/** Half the square that a clinic's cross or a station's board covers in the middle of a roof, with a margin. */
const MARK = 5;
const EDGE = 1;

/** C3C - split a finished Luohu block's original parapet in place, in local metres from the wall top. */
export function luohuCap(p: LivePlot, arch: ResolvedArchitecture, protectedCell: boolean) {
  if (protectedCell || arch.profileId !== 'luohu-commercial' || arch.familyId !== 'commercial_podium' || !arch.parapetBreak
    || p.builtUse !== 'commercial' || p.form !== 'block' || p.tower || p.mixedFrontage || p.refit || arch.retrofitShopfront
    || (p.stage !== 'settled' && p.stage !== 'extended')) return undefined;
  const w = p.width + 1.15, d = p.depth + 1.15, inset = 1;
  if (!(w > 2 * inset && d > 2 * inset)) return undefined;
  const step = .35, lip = .88 - step;
  return [
    { color: '#797872', w, d, h: lip, y: -.06 + lip / 2 },
    // Sink the inset into the lip. A thin floating plate casts shadow stripes across its own top.
    { color: arch.roof, w: w - 2 * inset, d: d - 2 * inset, h: .82, y: .41 },
  ] as const;
}

/** C3B compares completed walk-up fabric only. Eligibility does not depend on visible neighbours. */
export function eligibleCourt(p: LivePlot, arch: ResolvedArchitecture, protectedCell: boolean): boolean {
  const floors = Math.round(p.height / arch.floorM);
  return !protectedCell && arch.profileId === 'shangbu-planned-courts' && arch.familyId === 'planned_court'
    && p.builtUse === 'residential' && !!p.court && p.roof === 'terrace' && !p.form && !p.tower
    && !p.mixedFrontage && !p.refit && !arch.retrofitShopfront
    && (p.stage === 'settled' || p.stage === 'extended') && floors >= 4 && floors <= 7;
}

/** Preserve the whole original roof if any wider stair cap would touch a tank or leave too little edge. */
export function courtStairs(pieces: RoofPiece[], w: number, d: number): RoofPiece[] {
  if (!Number.isFinite(w) || !Number.isFinite(d) || !pieces.some(r => r.part === 'stair')) return pieces;
  const lip = .12; // The detailed fabric cap extends 12 cm beyond each side of its enclosure.
  // A standard 18 m lot leaves 10.98 m of roof and 3.0744 m behind the stair centre.
  const next = pieces.map(r => r.part === 'stair' ? { ...r, w: 4.8, d: 3.8, h: 2.05 } : r);
  for (const [i, r] of next.entries()) {
    if (![r.x, r.z, r.y, r.w, r.d, r.h, pieces[i]!.h].every(Number.isFinite)
      || r.w <= 0 || r.d <= 0 || r.h <= 0 || r.h > pieces[i]!.h) return pieces;
    const edge = r.part === 'stair' ? lip : 0;
    const halfW = r.w / 2 + edge, halfD = r.d / 2 + edge;
    if (Math.abs(r.x) + halfW + EDGE > w / 2 || Math.abs(r.z) + halfD + EDGE > d / 2) return pieces;
    for (let j = 0; j < i; j++) {
      const other = next[j]!, otherLip = other.part === 'stair' ? lip : 0;
      if (Math.abs(r.x - other.x) < halfW + other.w / 2 + otherLip
        && Math.abs(r.z - other.z) < halfD + other.d / 2 + otherLip) return pieces;
    }
  }
  return next;
}

function roll(id: string, salt: string) {
  let k = 2166136261;
  for (const c of `${id}:${salt}`) k = Math.imul(k ^ c.charCodeAt(0), 16777619);
  k = Math.imul(k ^ (k >>> 16), 0x85ebca6b);
  k = Math.imul(k ^ (k >>> 13), 0xc2b2ae35);
  return ((k ^ (k >>> 16)) >>> 0) / 4294967296;
}

/** The pieces on one flat roof. `marked` keeps the middle clear for a clinic or police station in this block. */
export function rooftop(id: string, family: FamilyId, w: number, d: number, height: number, marked = false): RoofPiece[] {
  const pick = roll(id, 'roof'), side = roll(id, 'roof-side') < .5 ? 1 : -1;
  if (pick < .16 || w < 6 || d < 6) return [];
  const out: RoofPiece[] = [];
  const add = (part: RoofPiece['part'], x: number, z: number, pw: number, h: number, pd: number, y = 0) => {
    if (Math.abs(x) + pw / 2 > w / 2 - EDGE || Math.abs(z) + pd / 2 > d / 2 - EDGE) return;
    if (marked && Math.abs(x) - pw / 2 < MARK && Math.abs(z) - pd / 2 < MARK) return;
    out.push({ part, x, z, y, w: pw, h, d: pd });
  };
  const back = -d * .22;
  switch (family) {
    case 'planned_court':
    case 'planned_row': {
      // One stair head for each staircase of a walk-up, and a tank beside some of them.
      const stairs = Math.max(1, Math.min(4, Math.round(w / 18)));
      for (let i = 0; i < stairs; i++) {
        const x = ((i + .5) / stairs - .5) * w;
        add('stair', x, back, 3.2, 2.4, 3.6);
        if (roll(id, `tank:${i}`) < .55) add('tank', x + side * 4, back, 2.2, 1.7, 2.2);
      }
      break;
    }
    case 'industrial_block':
    case 'industrial_shed': {
      // A goods lift at one end, and a row of ventilators on some roofs.
      if (height >= 12) add('lift', side * w * .36, back, 5, 3.6, 4.6);
      else add('stair', side * w * .36, back, 3.2, 2.3, 3.4);
      if (pick > .5) for (let i = 0; i < Math.min(5, Math.floor(w / 9)); i++) add('vent', side * (w * .2 - i * 7), d * .18, 1.7, 1.3, 1.7);
      break;
    }
    case 'commercial_podium':
    case 'commercial_shop': {
      if (height >= 20) add('lift', side * w * .16, back * .8, 6, 3.8, 5);
      else add('stair', side * w * .24, back, 3.2, 2.4, 3.4);
      if (pick > .45) add('tank', -side * w * .24, back, 2.8, 2, 2.6);
      if (pick > .7) for (const x of [-.08, .1]) add('vent', -side * w * x, d * .2, 2, 1.2, 1.6);
      break;
    }
    case 'construction_works':
    case 'dongmen_market':
    case 'settlement_rental':
      break;                                             // drawn with their own shells
    default:
      add('stair', side * w * .22, back, 2.8, 2.2, 3);
      if (pick > .6) add('tank', -side * w * .24, back, 2, 1.6, 2);
  }
  return out;
}

export const SITE = { earth: '#a98660', slab: '#b7b0a2', column: '#a49b8b', bamboo: '#a98a55', brick: '#ae7357' } as const;

/** The floors poured so far on a frame, as heights above the ground slab. The recorded stage gives no finer progress. */
export function pouredFloors(height: number): number[] {
  const storeys = Math.max(1, Math.round(height / 3.3)), poured = Math.max(1, Math.min(6, Math.round(storeys * .84)));
  return Array.from({ length: poured }, (_, i) => (i + 1) * height * .84 / poured);
}
