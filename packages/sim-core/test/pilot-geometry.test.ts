import { describe, expect, it } from 'vitest';
import { PILOT, type PilotEdge } from '../src/pilot/contract.js';
import { pilotStationAnchor, validateGeometry } from '../src/pilot/geometry.js';

const edge: PilotEdge = {
  a: [106, 70], b: [106, 130], id: 1, orderId: 4, from: 1, to: 2,
  built: false, connected: false, rootId: 1, span: [0, 60],
  unitsTotal: 1, unitsDone: 0, budget: 1, spent: 0,
};
const view = {
  scenario: { ...PILOT, allowedCells: [932, 933, 1863] }, // east and south, not southeast
  nodes: [{ id: 1, point: edge.a, gateway: true }, { id: 2, point: edge.b, gateway: false }],
  edges: [edge], stations: [],
};

describe('pilot metre geometry', () => {
  it('distinguishes shared slots, tangent reservations and positive-area incursions', () => {
    const parallel = (x: number) => validateGeometry(view, { kind: 'road', points: [[x, 80], [x, 120]] });
    expect(parallel(118).code).toBeUndefined();
    expect(parallel(117).code).toBe('overlap');
    expect(parallel(56).code).toBeUndefined();
    expect(parallel(55).code).toBe('excluded');
    expect(parallel(1e14).code).toBe('excluded');
  });

  it('checks the round end, not its bounding square, at a forbidden corner', () => {
    const cap = (x: number) => validateGeometry(view, { kind: 'road', points: [[x, 100], [x, 145]] });
    expect(cap(146).code).toBeUndefined();
    expect(cap(147).code).toBe('excluded');
  });

  it('uses the chamfer at a forbidden corner and keeps the projected entrance on refusal', () => {
    const station = (y: number) => validateGeometry(view, {
      kind: 'power_station', edgeId: 1, rotation: 3, anchor: [132, y],
    });
    expect(station(122).code).toBeUndefined();
    expect(station(123).code).toBeUndefined();
    expect(station(124)).toMatchObject({
      code: 'excluded', geometry: { connector: [[112, 124], [106, 124]], along: 54, dependency: 4 },
    });
    expect(pilotStationAnchor(edge, [95, 125.5], 3)).toEqual([132, 126]);
    expect(pilotStationAnchor(edge, [95, 200], 1)).toEqual([80, 130]);
    expect(pilotStationAnchor({ ...edge, b: [107, 130] }, [95, 120], 3)).toBeNull();
  });

  it('permits only declared interior joins and rejects backtracking and nonadjacent buffers', () => {
    const branch = { kind: 'road', points: [[70, 100], [106, 100], [140, 100]] } as const;
    expect(validateGeometry(view, branch).code).toBe('crossing');
    expect(validateGeometry(view, { ...branch, junctions: [1] }).code).toBeUndefined();
    expect(validateGeometry(view, { ...branch, junctions: [0] }).code).toBe('invalid_junction');
    expect(validateGeometry(view, { kind: 'road', points: [[60, 70], [90, 70], [80, 70]] }).code)
      .toBe('self_intersection');
    expect(validateGeometry(view, { kind: 'road', points: [[60, 70], [90, 70], [90, 81], [60, 81]] }).code)
      .toBe('self_intersection');
  });
});
