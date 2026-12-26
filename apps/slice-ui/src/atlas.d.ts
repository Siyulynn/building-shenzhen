import type { Scene } from './map.js';
import type { HistoricalRoad, HistoricalZone } from './views.js';
import type { Slice } from '@sz/sim-core';
export type Subject = 'city' | 'land' | 'net' | 'area';
export function prepareAtlas(scene: Scene, slice: Slice, modern: boolean):
  (ctx: CanvasRenderingContext2D, width: number, height: number, scale: number, cx: number, cy: number,
   subject: Subject, plan: { zones: readonly HistoricalZone[]; roads: readonly HistoricalRoad[] } | null, grid: boolean, selected: Scene['selected'], overlay: HTMLCanvasElement | null,
   /** Cell marks that belong over the land but under the place names. */
   beforeLabels?: () => void) => void;
