/**
 * Part 7A · Basic daylight and atmosphere (docs/design/systems/campaign-daylight.md).
 * Only explicit Auto reads the campaign month and pending cards. No wall clock or simulation RNG.
 */

export type DaylightPresetId = 'reference' | 'clear-fill' | 'clear-depth' | 'golden-harbour' | 'golden-afternoon' | 'coastal-morning' | 'evening' | 'overcast' | 'rain';

export interface DaylightPreset {
  readonly id: DaylightPresetId;
  readonly background: string;
  readonly fog: string;
  readonly sky: string;
  readonly ground: string;
  readonly hemiIntensity: number;
  readonly sun: string;
  readonly sunIntensity: number;
  readonly fogNearScale: number;
  readonly fogFarScale: number;
  /** Lit windows and street lamps (campaign-night.ts). */
  readonly night?: true;
  /** How wet the ground, decks and roofs look, 0 to 1 (campaign-weather.ts). Absent means dry. */
  readonly wetness?: number;
  /** How strongly falling rain shows, 0 to 1 (campaign-rain.ts). It never decides whether surfaces are wet. */
  readonly streaks?: number;
}

export interface FogPlanes {
  readonly near: number;
  readonly far: number;
}

/**
 * Named daylight treatments for side-by-side comparison in the runner.
 * Only DEFAULT_DAYLIGHT ships in the live production scene.
 */
export const DAYLIGHT_PRESETS: Readonly<Record<DaylightPresetId, DaylightPreset>> = {
  // Exact reproduction of the shared 75fbb66 campaign-three.ts lighting and fog setup.
  reference: {
    id: 'reference',
    background: '#c0cfca',
    fog: '#c7d9de',
    sky: '#d2e5ff',
    ground: '#c4ab8c',
    hemiIntensity: 1.15,
    sun: '#ffe3b6',
    sunIntensity: 3.9,
    fogNearScale: 0.27,
    fogFarScale: 5.7,
  },
  // Spec candidate 1: matched background/fog, less amber direct sun, slightly more sky fill.
  'clear-fill': {
    id: 'clear-fill',
    background: '#c7d9de',
    fog: '#c7d9de',
    sky: '#d2e5ff',
    ground: '#c4ab8c',
    hemiIntensity: 1.25,
    sun: '#ffeacf',
    sunIntensity: 3.7,
    fogNearScale: 0.27,
    fogFarScale: 5.7,
  },
  // Spec candidate 2: candidate 1 with stronger distance separation (far = d + 5.0s).
  'clear-depth': {
    id: 'clear-depth',
    background: '#c7d9de',
    fog: '#c7d9de',
    sky: '#d2e5ff',
    ground: '#c4ab8c',
    hemiIntensity: 1.25,
    sun: '#ffeacf',
    sunIntensity: 3.7,
    fogNearScale: 0.27,
    fogFarScale: 5.0,
  },
  // Warm golden-afternoon key with cool-sky shadow fill and soft warm-silver aerial haze.
  'golden-harbour': {
    id: 'golden-harbour',
    background: '#d8cdc0',
    fog: '#d8cdc0',
    sky: '#a8ccff',
    ground: '#bd9a7a',
    hemiIntensity: 1.45,
    sun: '#ffd8a4',
    sunIntensity: 3.45,
    fogNearScale: 0.16,
    fogFarScale: 4.1,
  },
  // Scenic golden afternoon: warm sunlit key, cool-sky shadow fill, luminous warm coastal haze.
  'golden-afternoon': {
    id: 'golden-afternoon',
    background: '#e4d1ba',
    fog: '#e4d1ba',
    sky: '#a2caff',
    ground: '#cda985',
    hemiIntensity: 1.55,
    sun: '#ffd8a3',
    sunIntensity: 3.72,
    fogNearScale: 0.08,
    fogFarScale: 3.35,
  },
  // Crisp subtropical coastal morning: warm sunlit roofs, deeper cool-sky fill, pale sea-mist depth.
  'coastal-morning': {
    id: 'coastal-morning',
    background: '#c9dbe3',
    fog: '#c9dbe3',
    sky: '#aad2ff',
    ground: '#ccb08e',
    hemiIntensity: 1.42,
    sun: '#ffebd0',
    sunIntensity: 3.55,
    fogNearScale: 0.20,
    fogFarScale: 4.5,
  },
  // Step B4A, blue hour: low cool light from the same side as the sun, so the shadows drawn for the day still fit.
  evening: {
    id: 'evening',
    background: '#3d4f73',
    fog: '#3d4f73',
    sky: '#86a8f0',
    ground: '#5c5f7c',
    hemiIntensity: 1.2,
    sun: '#b9c3ee',
    sunIntensity: .9,
    fogNearScale: 0.08,
    fogFarScale: 4.5,
    night: true,
  },
  // Step B3A: a dry, even grey sky. The sun keeps its direction, so the shadows drawn for the day still fit, only fainter.
  overcast: {
    id: 'overcast',
    background: '#bcc7cb',
    fog: '#bcc7cb',
    sky: '#e4ebef',
    ground: '#a3a398',
    hemiIntensity: 2.15,
    sun: '#eef1f0',
    sunIntensity: 1.05,
    fogNearScale: 0.10,
    fogFarScale: 3.6,
  },
  // Step B3A: the same sky, a little darker, with closer haze.
  rain: {
    id: 'rain',
    background: '#9fadb4',
    fog: '#9fadb4',
    sky: '#d9e3ea',
    ground: '#969a93',
    hemiIntensity: 1.9,
    sun: '#e6ecef',
    sunIntensity: 0.7,
    fogNearScale: 0.12,
    fogFarScale: 2.9,
    wetness: 1,
    streaks: 1,
  },
};

export const DAYLIGHT_PRESET_IDS: readonly DaylightPresetId[] = [
  'reference',
  'clear-fill',
  'clear-depth',
  'golden-harbour',
  'golden-afternoon',
  'coastal-morning',
  'evening',
  'overcast',
  'rain',
];

/** Steady light used by Day, the default choice in Settings. */
export const DEFAULT_DAYLIGHT: DaylightPresetId = 'golden-afternoon';

/**
 * The player's choice in Settings, View, in the order shown (campaign-b3a-weather.md, "One choice in Settings").
 * It changes the 3D picture only and has no simulation effect. Auto varies gently by turn and hooks active
 * typhoon events to Overcast.
 */
export const TIMES_OF_DAY = ['auto', 'day', 'overcast', 'rain', 'evening'] as const;
export type TimeOfDay = typeof TIMES_OF_DAY[number];
const DEFAULT_TIME: TimeOfDay = 'day';
/** Auto must be explicitly selected. Missing and unsupported choices keep steady daylight. */
export const timeOfDay = (value: unknown): TimeOfDay => TIMES_OF_DAY.find(t => t === value) ?? DEFAULT_TIME;

export const TYPHOON_EVENT_ID = 'event.typhoon';
export interface WeatherStateContext {
  readonly date: number;
  readonly pendingCards?: readonly { readonly card: string }[];
}

/** True while a typhoon event card is active in the current turn state. */
export function hasActiveTyphoon(state?: WeatherStateContext): boolean {
  return !!state?.pendingCards?.some((c) => c.card === TYPHOON_EVENT_ID);
}

/**
 * Deterministic renderer-only weather preset for Auto mode.
 * Opening (January 1979) and missing state start clear; an active typhoon hooks to Overcast;
 * subsequent turns vary gently across sunny, overcast and rain (slightly wetter in May–Sep).
 */
export function autoDaylight(state?: WeatherStateContext): DaylightPresetId {
  if (!state) return DEFAULT_DAYLIGHT;
  if (hasActiveTyphoon(state)) return 'overcast';
  if (state.date <= 1979 * 12) return DEFAULT_DAYLIGHT;
  let h = (state.date * 2654435761) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  const u = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  const month = ((state.date % 12) + 12) % 12; // 0 = Jan, 4..8 = May..Sep
  const summer = month >= 4 && month <= 8;
  if (u < (summer ? 0.16 : 0.08)) return 'rain';
  if (u < (summer ? 0.40 : 0.26)) return 'overcast';
  return DEFAULT_DAYLIGHT;
}

export const daylightFor = (time: TimeOfDay, state?: WeatherStateContext): DaylightPresetId =>
  time === 'auto' ? autoDaylight(state) : time === 'day' ? DEFAULT_DAYLIGHT : time;

const TIME_KEY = 'sz.slice-ui.time-of-day';
export function readStoredTime(storage: () => Storage = () => localStorage): TimeOfDay {
  try { return timeOfDay(storage().getItem(TIME_KEY)); } catch { return DEFAULT_TIME; }
}
export function storeTime(time: TimeOfDay, storage: () => Storage = () => localStorage): void {
  try { storage().setItem(TIME_KEY, time); } catch { /* storage blocked: the choice lasts this page only */ }
}

/** Fallback span (metres) used only if the very first camera span is non-positive or non-finite. */
const DEFAULT_SPAN = 400;

export function isDaylightPresetId(value: string): value is DaylightPresetId {
  return Object.prototype.hasOwnProperty.call(DAYLIGHT_PRESETS, value);
}

export function daylightPreset(id: DaylightPresetId = DEFAULT_DAYLIGHT): DaylightPreset {
  return DAYLIGHT_PRESETS[id] ?? DAYLIGHT_PRESETS[DEFAULT_DAYLIGHT];
}

/** Reference initialization planes for a given camera distance and preset. */
export function initialFogPlanes(distance: number, preset: DaylightPreset): FogPlanes {
  const safeDistance = Number.isFinite(distance) && distance > 0 ? distance : 2000;
  const near = safeDistance - preset.fogNearScale * DEFAULT_SPAN;
  const far = safeDistance + preset.fogFarScale * DEFAULT_SPAN;
  return Number.isFinite(near) && Number.isFinite(far) && near < far
    ? { near, far }
    : { near: safeDistance - 0.27 * DEFAULT_SPAN, far: safeDistance + 5.7 * DEFAULT_SPAN };
}

/**
 * Compute continuous orthographic fog planes from camera distance `d` and viewport ground `span`.
 * Requires finite positive `distance` and `span` and strictly ordered `near < far`; otherwise
 * preserves `lastValid` (or falls back to reference initialization).
 */
export function fogPlanes(
  distance: number,
  span: number,
  preset: DaylightPreset,
  lastValid?: FogPlanes,
): FogPlanes {
  if (Number.isFinite(distance) && distance > 0 && Number.isFinite(span) && span > 0) {
    const near = distance - preset.fogNearScale * span;
    const far = distance + preset.fogFarScale * span;
    if (Number.isFinite(near) && Number.isFinite(far) && near < far) {
      return { near, far };
    }
  }
  if (lastValid && Number.isFinite(lastValid.near) && Number.isFinite(lastValid.far) && lastValid.near < lastValid.far) {
    return lastValid;
  }
  return initialFogPlanes(distance, preset);
}
