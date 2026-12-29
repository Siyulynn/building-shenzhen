import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { cellCentrePlan, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import { terrainStrips, type TerrainRect } from '../src/campaign-ground.js';
import { StreetClock } from '../src/campaign-crowd.js';
import { lookAt, surface } from '../src/campaign-relief.js';
import { CampaignCamera } from '../src/campaign-three.js';

const W = 1280, H = 720;
const world = (x: number, y: number) => planToWorld(cellCentrePlan(x, y), SHENZHEN.cell_m);
function screen(view: CampaignCamera, [x, z]: Pair): Pair {
  const p = new Vector3(x, surface(x, z), z).project(view.camera);
  return [(1 + p.x) * W / 2, (1 - p.y) * H / 2];
}

describe('smooth 3D camera navigation', () => {
  it('keeps a single grabbed ground anchor under the cursor across multi-step drags on hills', () => {
    for (const focus of [[388, 375], [440, 335], [448, 338]] as const) {
      const view = new CampaignCamera([...focus], surface, lookAt);
      view.resize(W, H);
      const grabbed = world(focus[0] + 1, focus[1] - 1);
      const start = screen(view, grabbed);
      const anchor = view.grab(start);
      expect(anchor).not.toBeNull();
      for (const to of [[500, 300], [760, 420], [640, 200], [580, 390]] as const) {
        expect(view.dragTo(anchor, [...to], SHENZHEN)).toBe(false);
        const now = screen(view, grabbed);
        expect(Math.hypot(now[0] - to[0], now[1] - to[1])).toBeLessThan(1.5);
      }
    }
  });

  it('reports map-edge clamping from dragTo', () => {
    const view = new CampaignCamera([1, 1], surface, lookAt);
    view.resize(W, H);
    const anchor = view.grab([640, 360]);
    expect(view.dragTo(anchor, [1200, 700], SHENZHEN)).toBe(true);
    expect(view.focus[0]).toBeGreaterThanOrEqual(0);
    expect(view.focus[1]).toBeGreaterThanOrEqual(0);
  });

  it('partitions overlapping terrain rects into disjoint keep + strips with 1-cell seam margin', () => {
    const area = (r: TerrainRect) => r.w * r.h;
    const base: TerrainRect = { left: 37450, top: 36850, w: 2500, h: 2500 };

    // Identical rect: full reuse, zero strips to repaint.
    const same = terrainStrips(base, base);
    expect(same).toEqual({ keep: base, strips: [] });

    // 2-cell right pan: keeps 22 cols, repaints 3-col right strip (including 1-cell seam overlap).
    const right = terrainStrips(base, { left: base.left + 200, top: base.top, w: 2500, h: 2500 });
    expect(right).not.toBeNull();
    expect(right!.keep).toEqual({ left: base.left + 200, top: base.top, w: 2200, h: 2500 });
    expect(right!.strips).toEqual([{ left: base.left + 2400, top: base.top, w: 300, h: 2500 }]);

    // Diagonal pan (right + down, left + up): keep + strips tile `next` with zero overlap or gap.
    for (const [dx, dy] of [[200, 100], [-300, 200], [-100, -400], [500, -300]] as const) {
      const next: TerrainRect = { left: base.left + dx, top: base.top + dy, w: 2500, h: 2500 };
      const plan = terrainStrips(base, next);
      expect(plan).not.toBeNull();
      const parts = [plan!.keep, ...plan!.strips];
      const total = parts.reduce((n, r) => n + area(r), 0);
      expect(total).toBe(area(next));
      // Verify every part lies inside `next` and no two parts overlap.
      for (let i = 0; i < parts.length; i++) {
        const a = parts[i]!;
        expect(a.w).toBeGreaterThan(0);
        expect(a.h).toBeGreaterThan(0);
        expect(a.left).toBeGreaterThanOrEqual(next.left);
        expect(a.top).toBeGreaterThanOrEqual(next.top);
        expect(a.left + a.w).toBeLessThanOrEqual(next.left + next.w);
        expect(a.top + a.h).toBeLessThanOrEqual(next.top + next.h);
        for (let j = i + 1; j < parts.length; j++) {
          const b = parts[j]!;
          const ox = Math.min(a.left + a.w, b.left + b.w) - Math.max(a.left, b.left);
          const oy = Math.min(a.top + a.h, b.top + b.h) - Math.max(a.top, b.top);
          expect(ox <= 0 || oy <= 0).toBe(true);
        }
      }
    }

    // Large jump: falls back to full bake (`null`).
    expect(terrainStrips(base, { left: base.left + 2000, top: base.top + 2000, w: 2500, h: 2500 })).toBeNull();
  });

  it('suspends StreetClock across drags without falsely marking the machine slow', () => {
    const clock = new StreetClock();
    clock.step(100);
    clock.suspend();
    // 500 ms drag gap would normally count as a slow frame (> 150 ms and < 2000 ms).
    clock.step(600);
    expect(clock.still).toBe(false);
    // Repeated drag pauses never trip `still`.
    for (let i = 0; i < 25; i++) {
      clock.suspend();
      clock.step(1000 + i * 400);
    }
    expect(clock.still).toBe(false);
  });

  it('keeps all campaign-3d probe anchors intact in campaign-three.ts', () => {
    const src = readFileSync(new URL('../src/campaign-three.ts', import.meta.url), 'utf8');
    const anchors = [
      'function paint(now: number) {',
      'const land = new T.Group().add(terrain(scene, slice, city));',
      'visible = { lod, model: cityModel(scene, slice, board.city, lod, life.rail) };',
      'renderer.shadowMap.needsUpdate = true;',
      'ink = planningInk(scene, slice, board.cells, draw, zoning, ghost, lod, presentation);',
      'renderer.render(world, view.camera);',
    ];
    for (const anchor of anchors) {
      expect(src.split(anchor), anchor).toHaveLength(2);
    }
  });
});
