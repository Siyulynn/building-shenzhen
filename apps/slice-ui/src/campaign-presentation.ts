/**
 * 3D live-view presentation state and precedence (docs/design/systems/campaign-3d.md §2).
 * Pure, headless derivation from session/UI inputs: never mutates the player's stored preference.
 */
import type { Tool } from './tools.js';
import type { OverlayLayer } from './views.js';

export type CityPresentation = 'city' | 'planning';
export type PresentationReason = 'lesson' | 'draft' | 'tool' | 'inspector';

export interface PresentationInputs {
  /** Session-local 3D preference, initially 'city'. */
  preference: CityPresentation;
  /** Independent chosen map layer, initially 'land_use' (Plan). */
  layer: OverlayLayer;
  /** Active tool in the UI. */
  tool: Tool;
  /** True only while player actions/tools are active (turn start). */
  turnMode: boolean;
  /** Active or suspended draft tool, if any. */
  draftTool?: Tool | null;
  /** Active point-review tool ('road' | 'station'), if any. */
  reviewTool?: 'road' | 'station' | null;
  /** Active guided step or one-time lesson, if any. */
  tutorial?: { step: number; tip?: string; cells?: readonly unknown[] } | null;
  /** Explicit layer required by an inspector focus, if any. */
  inspectorLayer?: OverlayLayer | null;
}

export interface ResolvedPresentation {
  /** Effective 3D presentation: 'city' hides zone/analysis wash; 'planning' shows one layer + legend. */
  mode: CityPresentation;
  /** Effective map layer rendered when mode === 'planning'. */
  layer: OverlayLayer;
  /** True when the effective presentation is Plan ('land_use') with zone fills and perimeters. */
  showZones: boolean;
  /** True when an active task forces Planning (disabling City while active). */
  forced: boolean;
  /** Why Planning is forced, shown beside the active control. */
  reason?: PresentationReason;
  /** Which toggle button would hide required information and must be disabled. */
  disabled?: CityPresentation;
}

/** Tools whose legal extent requires the Plan (land_use) wash and zone boundaries. */
export const PLAN_TOOLS: ReadonlySet<Tool> = new Set(['zone', 'service', 'shape', 'change', 'sell']);

/** Guided tips that point at zoning actions and require Plan (land_use). */
const PLAN_TIPS: ReadonlySet<string> = new Set(['parks', 'denser', 'convert', 'land-sale']);

/** Whether a guided step or tip requires the Plan layer. */
export function lessonRequiresLayer(tutorial?: PresentationInputs['tutorial']): OverlayLayer | null {
  if (!tutorial) return null;
  if (tutorial.step === 3) return 'land_use';
  if (tutorial.tip && PLAN_TIPS.has(tutorial.tip)) return 'land_use';
  return null;
}

/**
 * Resolve effective 3D presentation in strict precedence order:
 * 1. Active task (draft, review, build tool, inspector focus, or lesson) requiring a layer.
 * 2. Player explicitly opened an analysis layer (anything other than 'land_use').
 * 3. Player's session preference ('planning' or 'city').
 */
export function resolveCityPresentation(inputs: PresentationInputs): ResolvedPresentation {
  // 1. Active tasks requiring a specific layer (checked in order of immediacy so nested states unwind cleanly)
  if (inputs.draftTool && PLAN_TOOLS.has(inputs.draftTool)) {
    return { mode: 'planning', layer: 'land_use', showZones: true, forced: true, reason: 'draft', disabled: 'city' };
  }
  if (inputs.turnMode && PLAN_TOOLS.has(inputs.tool)) {
    return { mode: 'planning', layer: 'land_use', showZones: true, forced: true, reason: 'tool', disabled: 'city' };
  }
  if (inputs.inspectorLayer) {
    return {
      mode: 'planning',
      layer: inputs.inspectorLayer,
      showZones: inputs.inspectorLayer === 'land_use',
      forced: true,
      reason: 'inspector',
      disabled: 'city',
    };
  }
  const lessonLayer = lessonRequiresLayer(inputs.tutorial);
  if (lessonLayer) {
    return {
      mode: 'planning',
      layer: lessonLayer,
      showZones: lessonLayer === 'land_use',
      forced: true,
      reason: 'lesson',
      disabled: 'city',
    };
  }

  // 2. Player explicitly opened an analysis layer (carried across camera switch; City closes it)
  if (inputs.layer !== 'land_use') {
    return { mode: 'planning', layer: inputs.layer, showZones: false, forced: false };
  }

  // 3 & 4. Session preference (Planning shows Plan; City hides zone wash and permanent outlines)
  if (inputs.preference === 'planning') {
    return { mode: 'planning', layer: 'land_use', showZones: true, forced: false };
  }
  return { mode: 'city', layer: 'land_use', showZones: false, forced: false };
}
