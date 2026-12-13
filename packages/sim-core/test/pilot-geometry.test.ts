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
  it('limits junction overlap to rays at least 30 degrees apart, including both split halves', () => {
    const branch = (dx: number) => validateGeometry(view, {
      kind: 'road', points: [edge.a, [106 + dx, 110]],
    });
    expect(branch(1).code).toBe('overlap');
    // tan(30°) is irrational: 23/40 and 24/40 bracket it on the integer grid.
    expect(branch(23).code).toBe('overlap');
    expect(branch(24).code).toBeUndefined();
    const tee = { kind: 'road', points: [[106, 100], [140, 100]], junctions: [0] } as const;
    expect(validateGeometry(view, tee).code).toBeUndefined();
    // The T only authorises contact at its own node. A later return must still clear the trunk.
    expect(validateGeometry(view, { ...tee, points: [...tee.points, [140, 130], [117, 130]] }).code)
      .toBe('overlap');
    for (const y of [80, 120]) {
      expect(validateGeometry(view, {
        kind: 'road', points: [[107, y], [106, 100]], junctions: [1],
      }).code).toBe('overlap');
    }
    expect(validateGeometry(view, {
      kind: 'road', points: [[60, 70], [90, 70], [61, 71]],
    }).code).toBe('self_intersection');
  });

  it('reports the earliest order then asset ID across slots and legs', () => {
    const conflict = (orderId: number, id: number, bend: boolean) => {
      const near: PilotEdge = { ...edge, a: [70, 60], b: [70, 90], orderId, id };
      return validateGeometry({ ...view, edges: [near, edge] }, {
        kind: 'road', points: bend ? [[60, 100], [88, 100], [140, 100]] : [[60, 100], [140, 100]],
      }).code;
    };
    for (const bend of [false, true]) {
      expect(conflict(5, 2, bend)).toBe('crossing');
      expect(conflict(4, 2, bend)).toBe('crossing');
      expect(conflict(3, 2, bend)).toBe('overlap');
    }
  });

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
