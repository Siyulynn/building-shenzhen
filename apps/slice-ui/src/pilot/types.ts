import type { Pair } from '@sz/spatial';
import type { PilotCommand, PilotPreview, PilotRefusal, PilotView } from '@sz/sim-core';
import type { Lang } from '../lang.js';

export type Tool = 'road' | 'station' | 'inspect';
export interface Snapshot {
  view: PilotView;
  tool: Tool;
  points: readonly Pair[]; // fixed road vertices
  rotation: 0 | 1 | 2 | 3;
  pinned: boolean; // station location fixed by click
  preview?: PilotPreview;
  canCommit: boolean;
  selected?: number; // order ID
  refusal?: PilotRefusal;
  guide?: 'axis' | 'node' | 'rotate' | 'attached' | 'nearer';
}
export interface ClickSample {
  pixel: Pair;
  time: number;
  frame: symbol; // unique to a renderer and its current camera pose
}
export type Intent =
  | { kind: 'tool'; tool: Tool }
  | { kind: 'move'; point: Pair }
  | { kind: 'click'; point: Pair; pointer?: ClickSample }
  | { kind: 'undo' | 'clear' | 'rotate' | 'commit' | 'leave' }
  | { kind: 'select'; orderId: number }
  | { kind: 'control'; command: PilotCommand }
  | { kind: 'advance'; months: number };

export interface Renderer {
  update(snapshot: Snapshot, lang: Lang): void;
  focus(point: Pair): void;
  reset(): void;
  dispose(): void;
}
export type Factory = (host: HTMLElement, send: (intent: Intent) => void) => Renderer;
