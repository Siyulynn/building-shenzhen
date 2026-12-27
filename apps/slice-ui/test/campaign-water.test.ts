/** Part 7B · Water and banks (docs/design/systems/campaign-water.md). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cloneState, landCoverAt, type GameState } from '@sz/sim-core';
import type { Pair } from '@sz/spatial';
import { surfacesOf } from '../src/campaign-ground.js';
import { paintRivers, reaches, river, riverClearance } from '../src/campaign-river.js';
import { MARK_REACH, marksIn, type Mark, type WaterRole } from '../src/campaign-water.js';
import { loadSlice } from '../src/load.js';
import { sessionFromSave } from '../src/saves.js';
import { sceneOf } from '../src/scene.js';
import { noise } from '../src/town-ground.js';

const slice = loadSlice(), W = 931, cover = slice.tick.landcover!;
const session = sessionFromSave(slice, readFileSync(join(__dirname, '../../../data/saves/shenzhen-1984-01-checkpoint.json'), 'utf8')).session;
const sceneWith = (change?: (s: GameState) => void) => {
  const state = cloneState(session.state);
  change?.(state);
  return sceneOf({ ...session, state }, slice, { layer: 'land_use', guide: false, selected: null, plan: null });
};
const scene = sceneWith(), now = surfacesOf(scene, slice);
type Box = [number, number, number, number];
const box = (x0: number, z0: number, x1: number, z1: number): Box => [x0 * 100 - 50, z0 * 100 - 50, (x1 - x0 + 1) * 100, (z1 - z0 + 1) * 100];
const coverAt = (x: number, z: number) => landCoverAt(cover, Math.round(z / 100) * W + Math.round(x / 100));
const on = (surfaces: typeof now, role: WaterRole, b: Box) =>
  marksIn(role, b, (x, z) => surfaces.water(x, z) === role && riverClearance(x, z) > 12 && !surfaces.deck(x, z, 4));
const along = ({ line: [a, b, c] }: Mark) => Array.from({ length: 21 }, (_, i): Pair => {
  const t = i / 20, f = (n: 0 | 1) => (1 - t) ** 2 * a[n] + 2 * t * (1 - t) * b[n] + t * t * c[n];
  return [f(0), f(1)];
});
const touches = (m: Mark, [l, t, w, h]: Box) => along(m).some(([x, z]) => x >= l && x <= l + w && z >= t && z <= t + h);
const places = { water: box(417, 338, 430, 350), pond: box(305, 404, 320, 414), tidal_flat: box(274, 394, 284, 400) } as const;

describe('still water', () => {
  it.each(['water', 'pond', 'tidal_flat'] as const)('keeps every stroke on its own water: %s', role => {
    const marks = on(now, role, places[role]);
    expect(marks.length).toBeGreaterThan(5);
    for (const m of marks) for (const p of along(m)) {
      expect(coverAt(...p)).toBe(role);
      expect(Math.hypot(p[0] - m.line[1][0], p[1] - m.line[1][1])).toBeLessThan(MARK_REACH);
    }
  });

  it('gives tiles the same strokes as one picture, across their corners too', () => {
    const [l, t, w, h] = places.water, whole = on(now, 'water', places.water), key = (m: Mark) => m.line.join();
    const tiles = [0, 1].flatMap(i => [0, 1].map((j): Box => [l + i * w / 2, t + j * h / 2, w / 2, h / 2]));
    let split = 0;
    for (const tile of tiles) {
      const own = new Set(on(now, 'water', tile).filter(m => touches(m, tile)).map(key));
      expect(own).toEqual(new Set(whole.filter(m => touches(m, tile)).map(key)));
    }
    for (const m of whole) if (tiles.filter(b => touches(m, b)).length > 1) split++;
    expect(split).toBeGreaterThan(0);
  });

  it('keeps a lone pond inside its square and joins neighbouring ones without a bank', () => {
    expect(coverAt(28400, 35600)).toBe('pond');
    expect(now.water(28400, 35600)).toBe('pond');
    for (const [x, z] of [[28356, 35600], [28444, 35600], [28400, 35556], [28400, 35644], [28460, 35600]] as const) expect(now.water(x, z)).toBeUndefined();
    let joined = 0;
    for (let c = 404 * W + 305; c < 414 * W; c++) {
      const x = c % W * 100, z = Math.floor(c / W) * 100, wet = (a: number, b: number) => coverAt(x + a, z + b) === 'pond';
      if (![0, 100].every(a => [-100, 0, 100].every(b => wet(a, b)))) continue;
      expect(now.water(x + 50, z)).toBe('pond');
      joined++;
    }
    expect(joined).toBeGreaterThan(0);
  });

  it('leaves no stroke on filled land or on works, and keeps those on the water beside it', () => {
    const area = box(326, 404, 336, 410), cells = [329, 330, 331, 332].map(x => 407 * W + x);
    const here = (m: Mark) => along(m).some(([x, z]) => cells.includes(Math.round(z / 100) * W + Math.round(x / 100)));
    expect(cells.every(c => landCoverAt(cover, c) === 'water')).toBe(true);
    const before = on(now, 'water', area);
    expect(before.some(here)).toBe(true);
    const after = on(surfacesOf(sceneWith(s => { s.filled = [...cells]; }), slice), 'water', area);
    expect(after.some(here)).toBe(false);
    expect(after.length).toBeGreaterThan(0);
    const old = new Set(before.map(m => m.line.join()));
    for (const m of after) expect(old.has(m.line.join())).toBe(true);
  });
});

describe('the painted river', () => {
  const { marks } = river(noise);

  it('runs its strokes along the channel, inside the middle band and once at a join', () => {
    expect(marks.length).toBeGreaterThan(100);
    for (const m of marks) for (const [i, p] of m.line.entries()) {
      expect(riverClearance(...p)).toBeLessThan(-2);
      const q = m.line[i + 1];
      if (!q) continue;
      // The trace's own direction at the nearest piece of any reach, bends smoothed.
      const near = reaches.flatMap(r => r.line.slice(1).map((b, k) => ({ a: r.line[k]!, b }))).map(({ a, b }) => {
        const d: Pair = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l / l));
        return { far: Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]), cos: Math.abs((q[0] - p[0]) * d[0] + (q[1] - p[1]) * d[1]) / l / Math.hypot(q[0] - p[0], q[1] - p[1]) };
      }).filter(s => s.far < 60);
      expect(Math.max(...near.map(s => s.cos))).toBeGreaterThan(.8);
    }
  });

  // Records what is stroked, with the width and colour at the time.
  function record(open: (x: number, z: number) => boolean, deck: (x: number, z: number) => boolean, b: Box) {
    const strokes: { color: string; width: number; at: Pair[] }[] = [];
    let at: Pair[] = [];
    const ctx = { strokeStyle: '', lineWidth: 0, save() {}, restore() {}, beginPath() { at = []; }, moveTo(x: number, z: number) { at.push([x, z]); },
      lineTo(x: number, z: number) { at.push([x, z]); }, stroke() { strokes.push({ color: ctx.strokeStyle, width: ctx.lineWidth, at }); } };
    paintRivers(ctx as unknown as CanvasRenderingContext2D, ...b, noise, { open, deck });
    return { bands: strokes.slice(0, -2), fine: strokes.slice(-2).flatMap(s => s.at) };
  }
  const near = box(376, 384, 392, 398), none = () => false;

  it('keeps strokes off the railway crossing and leaves the channel whole beneath it', () => {
    const under = (p: Pair) => now.deck(...p, 0), plain = record(none, none, near), kept = record(none, (x, z) => now.deck(x, z, 4), near);
    expect(plain.fine.some(under)).toBe(true);
    expect(kept.fine.some(under)).toBe(false);
    expect(kept.fine.length).toBeGreaterThan(plain.fine.length / 2);
    expect(kept.bands).toEqual(plain.bands);
  });

  it('gives way to open water in the record, with no bank across it', () => {
    const mouth = (x: number) => x < 38200, out = record(mouth, none, near);
    expect([...out.bands.flatMap(s => s.at), ...out.fine].every(([x]) => !mouth(x))).toBe(true);
    expect(out.bands.length).toBeGreaterThan(0);
  });

  it('meets no recorded open water today, so the whole trace is drawn', () => {
    for (const line of river(noise).lines) for (const { x, z } of line) expect(now.water(x, z)).not.toBe('water');
  });
});
