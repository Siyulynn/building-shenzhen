/**
 * Step B1 (docs/design/systems/campaign-3d-phase-b.md): what stands on a flat roof, and how a building site rises.
 * Pure and keyed to the building's own id, so a choice survives a reload, a pan and a change of detail.
 * The pieces are illustrative. They say nothing about a building's age, power or water.
 */
import type { FamilyId } from './campaign-architecture.js';

/** A box on the roof, in metres from the middle of the shell. `y` is its foot above the roof. */
export interface RoofPiece { part: 'stair' | 'tank' | 'lift' | 'vent'; x: number; z: number; y: number; w: number; h: number; d: number }

export const ROOF_TONES = { tank: '#9fb0b8', vent: '#8b9391' } as const;
/** Half the square that a clinic's cross or a station's board covers in the middle of a roof, with a margin. */
const MARK = 5;
const EDGE = 1;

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
