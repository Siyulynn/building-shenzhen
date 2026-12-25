import type { LoadKind } from '@sz/sim-core';

/** What each figure on the streets is out for. The 3D view and the map key share these. */
export const TRIP_COLOUR: Readonly<Record<LoadKind, string>> = {
  work: '#5b9be6', school: '#ffd23f', goods: '#b06a35', leisure: '#5fce86', bus: '#e2442f',
};
