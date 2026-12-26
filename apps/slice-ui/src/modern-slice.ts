/**
 * The game's content with 2025's ground under it: filled-in coast is land, levelled hills are flat, and the city covers
 * the old fields. Only the inspect-only 2025 city uses it (docs/design/systems/city-2025.md §6); no game runs on it.
 */
import { compileLandCover, type AreasContent, type LandCoverContent, type Slice } from '@sz/sim-core';

export function modernSlice(slice: Slice, ground: LandCoverContent): Slice {
  const landcover = compileLandCover(ground, slice.init.areas as AreasContent);
  return { ...slice, tick: { ...slice.tick, landcover, buildable: { ...slice.tick.buildable!, cells: landcover.formable } } };
}
