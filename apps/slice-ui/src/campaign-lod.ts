import type { OrthographicCamera } from 'three';
import type { Pair } from '@sz/spatial';
import { flat, type Height } from './campaign-relief.js';
import type { LiveCity, LivePlot } from './live-city.js';

// Camera-space metres, not a world-axis bounding box around the rotated viewport.
// The fixed view basis means only the translation and half-spans change on pan/zoom.
const pan = 40, caster = 64; // projection of roofs/stacks or their raking shadows

// Both the detailed model and the complementary pan preview must use the
// same cut. A tall shaft can be in view with its footprint off screen.
export const plotRadius = (p: LivePlot) =>
  Math.hypot(p.width, p.depth) / 2 + (p.form ? p.tower?.height ?? p.height : 0);
export const landmarkRadius = (l: LiveCity['landmarks'][number]) =>
  l.kit.startsWith('luohu-') ? 60 : l.size ? Math.hypot(l.size.width, l.size.depth) / 2 + l.size.height : 67;

export class CampaignLod {
  private readonly m;
  private readonly halfWidth;
  private readonly halfHeight;
  readonly band: 'near' | 'middle' | 'far';
  readonly scale: number;

  constructor(camera: OrthographicCamera, scale: number, private ground: Height = flat) {
    this.m = camera.matrixWorldInverse.elements.slice();
    this.halfWidth = camera.right;
    this.halfHeight = camera.top;
    this.scale = scale;
    this.band = scale < 1.5 ? 'far' : scale < 2.75 ? 'middle' : 'near';
  }

  retains(next: CampaignLod) {
    return this.band === next.band &&
      Math.abs(this.m[12]! - next.m[12]!) + Math.abs(this.halfWidth - next.halfWidth) <= pan &&
      Math.abs(this.m[13]! - next.m[13]!) + Math.abs(this.halfHeight - next.halfHeight) <= pan;
  }

  private offset([x, z]: Pair) {
    const m = this.m;
    return [Math.abs(m[0]! * x + m[8]! * z + m[12]!),
      Math.abs(m[1]! * x + m[5]! * this.ground(x, z) + m[9]! * z + m[13]!)] as const;
  }

  includes(point: Pair, radius: number) {
    const [u, v] = this.offset(point), margin = radius + caster + pan;
    return u <= this.halfWidth + margin && v <= this.halfHeight + margin;
  }

  // Ambient shade cannot cast a shadow. Only query wall bases which can enter
  // the view during a retained pan, allowing for the full height of the taper.
  seesWallBase(x: number, y: number, z: number, radius: number, taper: number) {
    const m = this.m;
    return Math.abs(m[0]! * x + m[4]! * y + m[8]! * z + m[12]!) <= this.halfWidth + pan + radius &&
      Math.abs(m[1]! * x + m[5]! * y + m[9]! * z + m[13]!) <= this.halfHeight + pan + radius + taper;
  }

  // Keep the silhouette in the guard band. Bound the cost of fine trim on large displays.
  detailed(plots: LivePlot[]) {
    if (this.band !== 'near') return new Set<LivePlot>();
    const ranked = plots.map(plot => {
      const [u, v] = this.offset(plot.centre);
      return { plot, distance: Math.max(u / (this.halfWidth + pan), v / (this.halfHeight + pan)) };
    });
    return new Set(ranked.filter(p => p.distance <= 1).sort((a, b) => a.distance - b.distance)
      .slice(0, 96).map(p => p.plot));
  }
}
