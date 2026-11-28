import {existsSync, readFileSync} from 'node:fs';
import {beforeAll, describe, expect, it} from 'vitest';
import {decode, type Grid, type Meta} from '../src/grid';
import {ARCH, corners, type Building} from '../src/procgen/fabric';
import {bbox, normals, type P} from '../src/procgen/geom';
import type {RawMap} from '../src/procgen/gis';
import {readRelief, type ReliefPatch} from '../src/procgen/ground';
import {buildingParts, buildScene} from '../src/procgen/mesh';
import {Corridors} from '../src/procgen/network';
import {planBasin, type BasinPlan, type GenCfg} from '../src/procgen/plan';
import gen from '../basin-gen.json';
import map from '../core-basin-gis.json';
import {footprintCoverage} from './coverage';

const cfg = gen as unknown as GenCfg, raw = map as unknown as RawMap;
const townId = 'shenzhenxu-fabric', northId = 'town-north-fabric', hubeiId = 'hubei-candidate-fabric';
const gridFile = (f: string) => new URL('../public/grid/' + f, import.meta.url);
const prepared = existsSync(gridFile('grid.bin'));
const reliefFile = gridFile('core-relief.json');
const relief = prepared && existsSync(reliefFile)
  ? readRelief(JSON.parse(readFileSync(reliefFile, 'utf8')) as ReliefPatch) : undefined;

function atlasGrid(): Grid {
  if (prepared) {
    const bin = (f: string) => {
      const b = readFileSync(gridFile(f));
      return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
    };
    return decode(JSON.parse(readFileSync(gridFile('meta.json'), 'utf8')) as Meta,
      bin('grid.bin'), bin('water1979.bin'), bin('change_79_84.bin'));
  }
  const meta: Meta = {width: 931, height: 686, cell_m: 100, crs: 'EPSG:32650', origin_top_left: [164400, 2533900]};
  const n = meta.width * meta.height, g = decode(meta, new ArrayBuffer(n * 6), new ArrayBuffer(n), new ArrayBuffer(n));
  for (let r = 0; r < meta.height; r++) for (let c = 0; c < meta.width; c++) {
    const hill = Math.max(0, Math.sin(c / 9) * Math.cos(r / 7)) * 45 + Math.max(0, 360 - r) * 0.4;
    g.elevation[r * meta.width + c] = Math.round(3 + hill);
  }
  return g;
}

// Both the building footprint and the kernel's lane patches are convex. A shared edge is legal.
function overlaps(p: P[], q: P[]) {
  for (const ring of [p, q]) for (const [i, [x, z]] of ring.entries()) {
    const [x1, z1] = ring[(i + 1) % ring.length]!;
    const len = Math.hypot(x1 - x, z1 - z);
    if (!len) continue;
    const project = ([a, b]: P) => ((a - x) * (z - z1) + (b - z) * (x1 - x)) / len;
    const a = p.map(project), b = q.map(project);
    if (Math.max(...a) <= Math.min(...b) + 1e-7 || Math.max(...b) <= Math.min(...a) + 1e-7) return false;
  }
  return true;
}

describe(`September 1980 Shenzhenxu fabric (${prepared ? 'prepared grid' : 'synthetic grid'})`, () => {
  let g: Grid, plan: BasinPlan, town: Building[];
  beforeAll(() => {
    g = atlasGrid();
    plan = planBasin(g, raw, cfg, relief);
    const parts = new Set(plan.basin.cover.filter(a => a.parent === townId).map(a => a.id));
    town = plan.buildings.filter(b => parts.has(b.parent));
  }, 60000);

  it('fills at least 64.6% of the full envelope and builds 1.5 times as densely as its neighbours', () => {
    const density = (parent: string) => {
      let built = 0, envelope = 0;
      for (const part of plan.basin.cover.filter(a => a.parent === parent)) {
        const result = footprintCoverage(plan.buildings.filter(b => b.parent === part.id), part.poly);
        built += result.builtM2; envelope += result.envelopeM2;
      }
      return built / envelope;
    };
    const xu = density(townId), north = density(northId), hubei = density(hubeiId);
    const detail = `Shenzhenxu ${xu}, Town North ${north}, Hubei ${hubei}`;
    console.info(detail);
    expect(xu, detail).toBeGreaterThanOrEqual(.646);
    expect(xu, detail).toBeGreaterThanOrEqual(1.5 * (north + hubei) / 2);
  });

  it('faces its interior rows south and reserves arcades and two-to-three storeys for main frontages', () => {
    const interior = town.filter(b => b.role === 'row' || b.role === 'courtyard');
    const south = interior.filter(b => Math.cos(b.a) >= Math.cos(Math.PI / 12) - 1e-10).length / interior.length;
    const counts = {frontage_main: 0, frontage_street: 0, row: 0, courtyard: 0};
    for (const b of town) {
      expect(b.role, b.key).toBeDefined();
      counts[b.role!]++;
      if (b.role === 'frontage_main') {
        expect(b.arcade).toBe(true);
        expect([2, 3]).toContain(b.floors);
      } else expect(b.arcade).toBeUndefined();
    }
    console.info({south, counts});
    expect(south).toBeGreaterThanOrEqual(.85);
    expect(counts.frontage_main).toBeGreaterThan(0);
    expect(counts.frontage_street).toBeGreaterThan(0);
  });

  it('keeps all town footprints out of road buffers, meshed street ribbons and kernel lanes', () => {
    const roads = new Corridors(), setback = cfg.settlement.street_setback_m;
    for (const [id, road] of Object.entries(cfg.roads)) roads.add(plan.basin.lines.get(id)!.points, road.width / 2 + setback, id);
    const ribbonQuads = plan.net.ribbons.filter(r => cfg.roads[r.id]).flatMap(r => {
      const sides = normals(r.points).map(([nx, nz], i) => {
        const [x, z] = r.points[i]!, width = r.half + setback;
        return [[x + nx * width, z + nz * width], [x - nx * width, z - nz * width]] as [P, P];
      });
      return sides.slice(1).map(([a, b], i) => [sides[i]![0], sides[i]![1], b, a]);
    });
    expect(plan.xuLanes.length).toBeGreaterThan(0);
    const ribbons = ribbonQuads.map(ring => ({ring, box: bbox(ring)}));
    const lanes = plan.xuLanes.map(lane => ({...lane, box: bbox(lane.ring)}));
    for (const b of town) {
      const ring = corners(b.x, b.z, b.a, b.w, b.d);
      const [x0, z0, x1, z1] = bbox(ring);
      const hits = ({ring: other, box: [l, t, r, s]}: (typeof ribbons)[number]) =>
        x0 < r && x1 > l && z0 < s && z1 > t && overlaps(other, ring);
      expect(roads.hitsFootprint(b.x, b.z, b.w, b.d, b.a), b.key).toBe(false);
      expect(ribbons.some(hits), b.key).toBe(false);
      expect(lanes.find(hits)?.id, b.key).toBeUndefined();
    }
  });

  it('keeps every other settlement byte-identical to the legacy generator with the same detail masks', () => {
    const legacy = planBasin(g, raw, {...cfg, settlement: {...cfg.settlement, shenzhenxu: undefined}}, relief);
    const records = (p: BasinPlan, id: string) => JSON.stringify({
      buildings: p.buildings.filter(b => b.parent === id),
      trees: p.trees.filter(t => t.key.startsWith(id + '/')),
    });
    for (const a of plan.basin.cover.filter(a => a.kind === 'settlement' && a.parent !== townId))
      expect(records(plan, a.id), a.id).toBe(records(legacy, a.id));
  });

  it('keeps the core scene within 120 draw calls including the shadow pass', () => {
    for (const clear of [new Set<string>(), new Set(cfg.masks.map(m => m.id))]) {
      const scene = buildScene(plan, {clear});
      try {
        const visible = scene.group.children.length;
        const shadow = scene.group.children.filter(c => c.castShadow).length;
        console.info({clear: [...clear], visible, shadow});
        expect(visible + shadow).toBeLessThanOrEqual(120);
      } finally {
        scene.dispose();
      }
    }
  });
});

it('builds a flush upper floor over a recessed arcade and shares the pier at the party wall', () => {
  const bay: Building = {key: 'a', parent: 'test', arch: 'lingnan_block', role: 'frontage_main',
    x: 0, z: 0, a: 0, w: 4, d: 12, floors: 2, base: 3, foot: 1, tone: 0, masks: [], arcade: true};
  const parts = buildingParts([bay, {...bay, x: 4, key: 'b', arcadeDepth: 4},
    {...bay, x: 8, key: 'c', role: 'frontage_street', arcade: undefined}]);
  const [first, top, second, , plain] = parts.walls.get(bay.arch)!;
  expect(first!.z + first!.d / 2).toBe(3);
  expect(second!.z + second!.d / 2).toBe(2);
  expect(top!.z + top!.d / 2).toBe(6);
  expect(top!.y).toBe(bay.base + ARCH[bay.arch].storey);
  expect(plain!.d).toBe(12);
  const piers = parts.boxes.filter(b => b.w === .36 && b.d === .36);
  expect(piers.map(p => p.x)).toEqual([-2, 2, 6]);
});
