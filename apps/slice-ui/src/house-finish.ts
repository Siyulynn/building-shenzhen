import type { OldHouse } from './old-town.js';

const walls = ['#d9c8a8', '#c9b390', '#e0d3b8', '#b98d70', '#cfc0a2', '#c2a582', '#d4c5a6'];
const render = ['#e0d8c8', '#d8cbbb', '#cdd2cc', '#e4d8c0', '#c9bfb2', '#dbd1c6', '#d3cdbf'];
const tiles = ['#77736c', '#857a6e', '#6b6965', '#94715d', '#7d7873', '#8a6a59', '#716f69'];

// Retain a quarter of the traced palette's sRGB variation around the local finish.
function tint(base: string, swatch: string) {
  const a = parseInt(base.slice(1), 16), b = parseInt(swatch.slice(1), 16);
  const channel = (shift: number) => Math.round((3 * ((a >> shift) & 255) + ((b >> shift) & 255)) / 4);
  return '#' + ((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, '0');
}

export function houseFinish(h: OldHouse, base: { wall: string; roof: string }) {
  return {
    wall: tint(base.wall, (h.flat ? render : walls)[h.palette]!),
    roof: tint(base.roof, h.flat ? '#aba391' : tiles[(h.palette * 3 + h.floors) % tiles.length]!),
  };
}
