import type { OldHouse } from './old-town.js';

const walls = ['#d9c8a8', '#c9b390', '#e0d3b8', '#b98d70', '#cfc0a2', '#c2a582', '#d4c5a6'];
const render = ['#e0d8c8', '#d8cbbb', '#cdd2cc', '#e4d8c0', '#c9bfb2', '#dbd1c6', '#d3cdbf'];
const tiles = ['#77736c', '#857a6e', '#6b6965', '#94715d', '#7d7873', '#8a6a59', '#716f69'];
// Fresh render and pale tile for refurbished shells. An artistic choice: no source dates one of these fronts.
// Kept lighter and cooler than the old lime walls, because most fronts the camera sees stand in shade.
const refitWalls = ['#fbf4e4', '#cfe8dd', '#f6e3cf', '#d3e2ef', '#fbeecb', '#c6e4e0', '#f2dcd6'];
const refitTiles = ['#72797e', '#80827d', '#6e757b', '#8d796c', '#7c7e7b', '#86786e', '#757b7a'];

function mixHex(base: string, swatch: string, weight: number) {
  const a = parseInt(base.slice(1), 16), b = parseInt(swatch.slice(1), 16);
  const channel = (shift: number) => Math.round(((a >> shift) & 255) * (1 - weight) + ((b >> shift) & 255) * weight);
  return '#' + ((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, '0');
}

// Retain a quarter of the traced palette's sRGB variation around the local finish.
function tint(base: string, swatch: string) {
  return mixHex(base, swatch, 0.25);
}

/** Blend an existing low-house wall colour toward the refurbished finish. */
export function refitWallTone(baseWall: string, palette: number, weight = 0.8) {
  return mixHex(baseWall, refitWalls[Math.abs(palette) % refitWalls.length]!, weight);
}

export function houseFinish(h: OldHouse, base: { wall: string; roof: string }) {
  if (!h.flat && h.refit) {
    const weight = h.refit === 'parapet' ? 1 : 0.85;
    const roofWeight = h.refit === 'parapet' ? 0.5 : 0.3;
    return {
      wall: mixHex(base.wall, refitWalls[h.palette % refitWalls.length]!, weight),
      roof: mixHex(base.roof, refitTiles[(h.palette * 3 + h.floors) % refitTiles.length]!, roofWeight),
    };
  }
  return {
    wall: tint(base.wall, (h.flat ? render : walls)[h.palette]!),
    roof: tint(base.roof, h.flat ? '#aba391' : tiles[(h.palette * 3 + h.floors) % tiles.length]!),
  };
}
