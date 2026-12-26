/** The land cover as the city has changed it: filled water is dry ground, and water it may fill can be zoned (land-reclamation.md). */
import { fillableNow, landCoverAt, landCoverNow, type GameState, type LandCover, type Slice } from '@sz/sim-core';
import * as S from './strings.js';
import type { L } from './strings.js';

const NOW = new WeakMap<GameState, { base: LandCover; now: LandCover }>();
/** Kept per state, like the views' other maps: a turn makes a new state. */
export function landNow(s: GameState, slice: Slice): LandCover | undefined {
  const lc = slice.tick.landcover;
  if (!lc) return undefined;
  let kept = NOW.get(s);
  if (kept?.base !== lc) NOW.set(s, kept = { base: lc, now: landCoverNow(s, lc) });
  return kept.now;
}
/** What a cell's ground is called now. */
export function groundLabel(s: GameState, slice: Slice, cell: number): L | undefined {
  const lc = slice.tick.landcover, cover = lc && landCoverAt(lc, cell);
  if (!cover) return undefined;
  return S.LAND_COVER[fillableNow(s, lc, cell) ?? (s.filled?.includes(cell) ? 'filled' : cover)] ?? { zh: cover, en: cover };
}
