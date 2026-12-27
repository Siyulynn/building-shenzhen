import type { LoadKind } from '@sz/sim-core';
import type { L } from './strings.js';

export const CROWD_STYLES = ['lens', 'diorama'] as const;
export type CrowdStyle = (typeof CROWD_STYLES)[number];
export const DEFAULT_CROWD_STYLE: CrowdStyle = 'diorama';

export const CROWD_STYLE_LABEL: Readonly<Record<CrowdStyle, L>> = {
  lens: { zh: '出行图例', en: 'Trip Lens' },
  diorama: { zh: '实景微缩', en: 'Diorama' },
};

/** Cartographic trip colours (Trip Lens default & map key). Bright, because from far off a figure is a few pixels. */
export const TRIP_COLOUR: Readonly<Record<LoadKind, string>> = {
  work: '#5b9be6', school: '#ffd23f', goods: '#b06a35', leisure: '#5fce86', bus: '#e2442f',
};

/** Clothing and vehicle paint for the diorama: a designer's guess at the period, not a sourced record. */
export const PERIOD_SHIRTS = [
  '#4c6980', '#5a7891', '#7896ad', '#ede6d4', '#dfd8c6', '#7b8260', '#606b73', '#b35b49', '#d1a44e',
] as const;

export const PERIOD_VANS = ['#ebe4d3', '#54738a', '#738060', '#9e5244', '#d4a44e', '#656e75'] as const;
export const PERIOD_LORRIES = ['#5d6f51', '#516d82', '#68785a', '#6d7e8c', '#997147'] as const;
export const PERIOD_BUSES = ['#c44536', '#426b8c', '#c44536', '#52785d'] as const;
