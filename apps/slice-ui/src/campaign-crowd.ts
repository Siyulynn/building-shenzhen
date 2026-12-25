import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface } from './campaign-relief.js';
import type { CampaignLod } from './campaign-lod.js';
import { TRIP_COLOUR } from './street-colours.js';
import { FIGURES, MOST_DRAWN, isDrawn, keepShare, poseOf, type Figure, type FigureKind, type StreetLife } from './street-life.js';

// Plain silhouettes in the colour of the trip: [x, y, z, width, height, length, shade]. Metres, facing +z, drawn a
// little over life size like the rest of the city's props. The body comes first: from far off only the first two are drawn.
type Block = readonly [number, number, number, number, number, number, number];
const rider: Block[] = [[0, 1.9, -.1, .8, 1.2, .6, 1], [0, 2.8, 0, .55, .55, .55, .7]];
const BLOCKS: Readonly<Record<FigureKind, readonly Block[]>> = {
  walker: [[0, 1.8, 0, .9, 1.2, .65, 1], [0, .6, 0, .6, 1.2, .5, .5], [0, 2.7, 0, .55, .55, .55, .7]],
  bike: [...rider, [0, .6, 1, .16, 1.1, 1.1, .3], [0, .6, -1, .16, 1.1, 1.1, .3], [0, 1.1, 0, .2, .25, 1.8, .4]],
  van: [[0, 1.6, 0, 2.4, 1.6, 5.2, 1], [0, .6, 0, 2.2, .6, 4.6, .3], [0, 1.9, 2.2, 2.2, .7, 1, .4]],
  lorry: [[0, 2.1, -1.2, 2.7, 2.2, 5.6, 1], [0, .7, 0, 2.3, .7, 7.6, .3], [0, 1.9, 2.9, 2.5, 2, 1.9, .75], [0, 2.3, 3.4, 2.3, .7, 1, .35]],
  bus: [[0, 2.2, 0, 2.8, 2.6, 11, 1], [0, .7, 0, 2.5, .7, 10.4, .3], [0, 2.5, 0, 2.9, .8, 9.6, .35]],
};
const TWO_BOXES = 72;   // in indices
/** Seen from further off they are drawn larger, or nobody could see them at all. */
const LARGER = { near: 1, middle: 1.4, far: 3 } as const;

function solid(blocks: readonly Block[]) {
  const parts = blocks.map(([x, y, z, w, h, d, shade]) => {
    const g = new T.BoxGeometry(w, h, d).translate(x, y, z);
    g.setAttribute('color', new T.Float32BufferAttribute(new Array(g.getAttribute('position').count * 3).fill(shade), 3));
    return g;
  });
  const whole = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return whole;
}

/** The moving layer: one instanced mesh per kind, with no shadows, so a step costs a few hundred matrices and no rebuild. */
export class Crowd {
  readonly group = new T.Group();
  private material = new T.MeshLambertMaterial({ vertexColors: true });
  private meshes = Object.fromEntries(FIGURES.map((k) => {
    const m = new T.InstancedMesh(solid(BLOCKS[k]), this.material, MOST_DRAWN);
    m.setColorAt(0, new T.Color());
    m.count = 0;
    m.frustumCulled = false;
    this.group.add(m);
    return [k, m];
  })) as unknown as Record<FigureKind, T.InstancedMesh>;
  private near: Figure[] = [];
  private keep = 1;
  private life: StreetLife | undefined;
  private bridges: ReadonlySet<number> = new Set();
  private onBoard: ReadonlySet<number> = new Set();
  get busy() { return this.near.length > 0; }
  get drawn() { return FIGURES.reduce((n, k) => n + this.meshes[k].count, 0); }

  /** Choose who could be seen from here. Call it when the city or the camera's view changes. */
  look(life: StreetLife, bridges: ReadonlySet<number>, onBoard: ReadonlySet<number>, lod: CampaignLod) {
    [this.life, this.bridges, this.onBoard] = [life, bridges, onBoard];
    const seen = life.lanes.map((l) => l.points.some((p, i) => onBoard.has(l.cells[i]!) && lod.includes(p, 60)));
    this.near = life.figures.filter((f) => seen[f.lane]);
    this.keep = keepShare(this.near.filter((f) => { const p = poseOf(life, f, 0); return onBoard.has(p.cell) && lod.includes([p.x, p.z], 60); }));
  }

  /** Put everyone where they are after `seconds`. */
  step(seconds: number, lod: CampaignLod) {
    const at = new T.Object3D(), tint = new T.Color(), larger = LARGER[lod.band];
    const count = Object.fromEntries(FIGURES.map((k) => [k, 0])) as Record<FigureKind, number>;
    let all = 0;
    for (const f of this.near) {
      if (all >= MOST_DRAWN) break;
      if (!isDrawn(f, this.keep)) continue;
      const p = poseOf(this.life!, f, seconds);
      if (!this.onBoard.has(p.cell) || !lod.includes([p.x, p.z], 0)) continue;
      const mesh = this.meshes[f.kind], i = count[f.kind]++;
      at.position.set(p.x, surface(p.x, p.z) + (this.bridges.has(p.cell) ? 2.8 : .6), p.z);
      at.rotation.y = p.yaw;
      at.scale.setScalar(Math.max(.01, p.size) * larger);
      at.updateMatrix();
      mesh.setMatrixAt(i, at.matrix);
      mesh.setColorAt(i, tint.set(TRIP_COLOUR[f.trip]));
      all++;
    }
    for (const k of FIGURES) {
      const m = this.meshes[k];
      m.count = count[k];
      m.geometry.setDrawRange(0, lod.band === 'far' ? TWO_BOXES : Infinity);
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor!.needsUpdate = true;
    }
  }

  dispose() {
    this.group.removeFromParent();
    for (const k of FIGURES) { this.meshes[k].geometry.dispose(); this.meshes[k].dispose(); }
    this.material.dispose();
  }
}

/** How often the figures move, and how slow a computer may be before they stand still instead. */
const EVERY_MS = 50, TOO_SLOW_MS = 150, TRIES = 20;
/** The figures' own clock. It asks for a frame only when one is due, and gives up on a computer that cannot keep up. */
export class StreetClock {
  seconds = 0;
  private last: number | undefined;
  private slow = 0;
  get still() { return this.slow >= TRIES; }
  /** True when a step is due at `now`. */
  due(now: number) { return this.last === undefined || now - this.last >= EVERY_MS; }
  step(now: number) {
    const gap = this.last === undefined ? 0 : now - this.last;
    this.last = now;
    // a long gap is a hidden tab or a rebuilt city, not a slow computer
    if (gap > TOO_SLOW_MS && gap < 2000) this.slow++;
    else if (gap && this.slow) this.slow--;
    this.seconds += Math.min(gap, 250) / 1000;
  }
  /** Coming back to the 3D view gives a slow computer another try. */
  pause() { this.last = undefined; this.slow = 0; }
}
