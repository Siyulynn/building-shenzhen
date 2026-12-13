/** R15 controlled design fixture. Pairs are world metres unless labelled cell or local. */
import type { Pair } from '@sz/spatial';
import type { WorksOrder } from '../works.js';

export const PILOT = {
  bounds: { minX: 387, maxX: 394, minY: 369, maxY: 377 },
  gatewayCell: [390, 375], gateway: [39000, 37500],
  loadCell: [389, 374], load: [38900, 37400], demandKw: 1200,
  openingGeneral: 3_000_000,
  roadWidth: 12, snap: 8, roadEnd: [39000, 37100],
  stationAnchor: [39026, 37200], stationRotation: 3,
  localEntrance: [0, -20],
  localOutline: [
    [-25, -20], [25, -20], [30, -15], [30, 15], [25, 20],
    [-25, 20], [-30, 15], [-30, -15], [-25, -20],
  ],
} as const;

export interface PilotRoadProposal {
  kind: 'road';
  points: readonly Pair[];
  junctions?: readonly number[]; // proposed vertex indices, not edge IDs
}
export interface PilotStationProposal {
  kind: 'power_station';
  anchor: Pair;
  rotation: 0 | 1 | 2 | 3;
  edgeId: number;
}
export type PilotProposal = PilotRoadProposal | PilotStationProposal;
export type PilotCommand =
  | { kind: 'pause' | 'resume' | 'cancel'; orderId: number }
  | { kind: 'gateway'; online: boolean };
export type PilotInput =
  | { kind: 'commit'; proposal: PilotProposal }
  | { kind: 'control'; command: PilotCommand }
  | { kind: 'advance'; months: number };

export type PilotRefusal =
  | 'stale' | 'invalid_point' | 'too_short' | 'zero_length' | 'self_intersection'
  | 'invalid_junction' | 'crossing' | 'overlap' | 'excluded' | 'no_access'
  | 'invalid_rotation' | 'unknown_edge' | 'entrance_miss' | 'finance' | 'forex'
  | 'unknown_order' | 'not_live' | 'has_dependents';

export type PilotResult<S> =
  | { ok: true; session: S; orderId?: number }
  | { ok: false; session: S; code: PilotRefusal };

export interface PilotEstimate {
  units: number;
  cost: number; // yuan
  forexUsd: number;
  crewPerMonth: number;
  months: number;
}
export interface PilotStationGeometry extends PilotStationProposal {
  outline: readonly Pair[];
  entrance: Pair;
}
export interface PilotAttachment {
  connector: readonly [Pair, Pair]; // entrance → centreline
  along: number; // metres from edge start
  dependency: number; // road order ID
}
export type PilotPreview = PilotEstimate & { revision: number }
  & ({ ok: true } | { ok: false; code: PilotRefusal })
  & (PilotRoadProposal & { length: number; width: number }
    | PilotStationGeometry & Partial<PilotAttachment>);

export interface PilotNode {
  id: number;
  point: Pair;
  gateway: boolean;
}
export interface PilotEdge extends Pick<WorksOrder, 'unitsTotal' | 'unitsDone' | 'budget' | 'spent'> {
  id: number;
  from: number; to: number; // node IDs
  a: Pair; b: Pair;
  orderId: number;
  parentId?: number;
  rootId: number;
  span: Pair; // start and end metres along the original edge
  built: boolean;
  connected: boolean;
}
export interface PilotStation extends PilotStationGeometry, PilotAttachment {
  id: number;
  orderId: number;
  built: boolean;
  connected: boolean;
  capacityKw: number;
}
export type PilotOrder = Pick<WorksOrder,
  'id' | 'priority' | 'paused' | 'committed' | 'completed' | 'stage' | 'waiting' |
  'unitsTotal' | 'unitsDone' | 'budget' | 'spent' | 'crew'> & {
    kind: 'road' | 'structure';
    dependency?: number;
  };
export interface PilotScenario {
  allowedCells: readonly number[]; // strategic raster indices
  gateway: Pair;
  load: Pair;
  demandKw: number;
  roadEnd: Pair;
  stationAnchor: Pair;
  stationRotation: PilotStationProposal['rotation'];
}
export interface PilotView {
  revision: number;
  month: number; // elapsed order months
  scenario: PilotScenario;
  gatewayOnline: boolean;
  general: number;
  forexUsd: number;
  nodes: readonly PilotNode[];
  edges: readonly PilotEdge[];
  stations: readonly PilotStation[];
  queue: readonly PilotOrder[];
  power: { nameplateKw: number; connectedKw: number; deliveredKw: number };
}
