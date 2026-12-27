import type { OldHouse } from './old-town.js';

// Illustrative colour and rhythm only. The traced frontage and its cleared
// projection remain the responsibility of old-town and campaign-market.
const canvas = ['#b85a43', '#cb9c50', '#5e9387', '#d8c59b', '#994b3f', '#779396', '#c48859'];
const fascias = {
  main: ['#764536', '#654334', '#6b4036', '#795044'],
  side: ['#594032', '#4f4939', '#634d3a', '#475049'],
};

/** Same ID variation as the existing canvas and counter. */
function shopKey(id: string) {
  let key = 0;
  for (const ch of id) key = Math.imul(key ^ ch.charCodeAt(0), 16777619);
  return (key ^ (key >>> 16)) >>> 0;
}

export function dongmenStyle(p: OldHouse) {
  if (!p.market || (!p.arcade && !p.streetShop)) return undefined;
  const key = shopKey(p.id);
  const family: keyof typeof fascias = p.arcade ? 'main' : 'side';
  // Scale the existing upper opening pair. Wider frontages leave a little
  // more wall at the ends without shrinking the openings on narrow shops.
  const inset = Math.min(.06, Math.max(0, p.width - 3.8) * .06);
  return {
    key,
    family,
    cloth: canvas[key % canvas.length]!,
    fascia: fascias[family][(key >>> 9) % fascias[family].length]!,
    span: (p.arcade ? 1.03 : .89) + .02 * ((key >>> 11) % 4) - inset,
    slope: p.arcade && p.floors > 1 ? .04 : .18 + .045 * ((key >>> 5) % 5),
  };
}
