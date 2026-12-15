import type { XY } from './tools.js';

export interface PointSample {
  x: number; y: number; time: number; pointerType: string; frame: symbol;
}

/** A cell can cover many pixels. Only a repeat at the original screen position
 * on an unchanged camera may stand in for the explicit Queue button. */
export class RoadClicks {
  private last?: { at: XY; sample: PointSample };

  clear() { delete this.last; }

  confirm(at: XY, sample: PointSample): boolean {
    const prev = this.last;
    this.last = { at, sample };
    if (!prev || prev.at[0] !== at[0] || prev.at[1] !== at[1]) return false;
    const p = prev.sample;
    if (p.frame !== sample.frame || p.pointerType !== sample.pointerType ||
        p.x !== sample.x || p.y !== sample.y || sample.time < p.time || sample.time - p.time > 500) return false;
    this.clear();
    return true;
  }
}
