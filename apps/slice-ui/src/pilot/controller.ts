import {
  PILOT, advancePilot, commitPilot, controlPilot, createPilot, inspectPilot, pilotStationAnchor, previewPilot, savePilot,
  type PilotEdge, type PilotProposal, type PilotSession, type PilotView, type Slice,
} from '@sz/sim-core';
import type { Pair } from '@sz/spatial';
import type { ClickSample, Intent, Snapshot } from './types.js';

const distance = (a: Pair, b: Pair) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function nearest<T extends { id: number }>(items: readonly T[], measure: (item: T) => number, limit = Infinity) {
  let best: T | undefined;
  for (const item of items) {
    const d = measure(item);
    if (d < limit || (d === limit && (!best || item.id < best.id))) {
      best = item;
      limit = d;
    }
  }
  return best;
}

function roadAt(view: PilotView, point: Pair, limit?: number) {
  return nearest(view.edges, ({ a, b }: PilotEdge) => {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const projection = ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / (dx * dx + dz * dz);
    const t = Math.max(0, Math.min(1, projection));
    return distance(point, [a[0] + t * dx, a[1] + t * dz]);
  }, limit);
}

function orderAt(view: PilotView, point: Pair) {
  // The closed station outline is convex. Include boundary clicks in either winding.
  for (const station of view.stations) {
    let positive = false, negative = false;
    for (let i = 1; i < station.outline.length; i++) {
      const a = station.outline[i - 1]!, b = station.outline[i]!;
      const cross = (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]);
      positive ||= cross > 0;
      negative ||= cross < 0;
    }
    if (!positive || !negative) return station.orderId;
  }
  return roadAt(view, point, PILOT.roadWidth / 2 + PILOT.snap)?.orderId;
}

function vertex(view: PilotView, cursor: Pair, last?: Pair): { point: Pair; guide?: Snapshot['guide'] } {
  const node = nearest(view.nodes, n => distance(n.point, cursor), PILOT.snap);
  if (node) return { point: node.point, guide: 'node' };
  if (distance(cursor, view.scenario.roadEnd) <= PILOT.snap) return { point: view.scenario.roadEnd, guide: 'axis' };
  const [x, z] = cursor;
  if (last) {
    const dx = Math.abs(x - last[0]), dz = Math.abs(z - last[1]);
    if (Math.min(dx, dz) <= PILOT.snap) {
      return { point: dx <= dz ? [last[0], Math.round(z)] : [Math.round(x), last[1]], guide: 'axis' };
    }
  }
  return { point: [Math.round(x), Math.round(z)] };
}

const rotations = [0, 1, 2, 3] as const;
const stationSnapMetres = Math.abs(PILOT.localEntrance[1]);

export class PilotController {
  private session: PilotSession;
  private view: PilotView;
  private tool: Snapshot['tool'] = 'road';
  private points: readonly Pair[] = [];
  private readonly picks: Pair[] = [];
  private lastClick?: ClickSample;
  private rotation: Snapshot['rotation'] = 0;
  private pin?: Pair;
  private hover?: Pair;
  private selected?: number;
  private refusal?: Snapshot['refusal'];
  private guide?: Snapshot['guide'];

  constructor(slice: Slice, session = createPilot(slice)) {
    this.session = session;
    this.view = inspectPilot(this.session);
  }

  save(): string {
    return savePilot(this.session);
  }

  location(orderId: number): Pair | undefined {
    const station = this.view.stations.find(s => s.orderId === orderId);
    if (station) return station.anchor;
    const edge = this.view.edges.find(e => e.orderId === orderId);
    if (edge) return [(edge.a[0] + edge.b[0]) / 2, (edge.a[1] + edge.b[1]) / 2];
  }

  private roadVertex(cursor: Pair) {
    const last = this.points.at(-1);
    // Re-snapping the original pick against its own axis-snapped point can create a short spur.
    if (last && !distance(this.picks.at(-1)!, cursor)) {
      return { point: last, guide: this.guide };
    }
    return vertex(this.view, cursor, last);
  }

  private draft(hover?: Pair): { proposal?: PilotProposal; guide?: Snapshot['guide'] } {
    if (this.tool === 'road') {
      const last = this.points.at(-1);
      const next = hover && this.roadVertex(hover);
      const points = next && (!last || distance(last, next.point)) ? [...this.points, next.point] : this.points;
      return { proposal: points.length ? { kind: 'road', points } : undefined, guide: next ? next.guide : this.guide };
    }
    const near = this.pin ?? hover;
    if (this.tool !== 'station' || !near) return {};
    const edge = roadAt(this.view, near);
    // Limit attraction to the cursor's side; never jump through the street on rotation.
    const fit = (rotation: Snapshot['rotation']) => {
      const anchor = edge && pilotStationAnchor(edge, near, rotation);
      return anchor && distance(anchor, near) <= stationSnapMetres ? anchor : undefined;
    };
    const anchor = fit(this.rotation);
    return {
      proposal: { kind: 'power_station', anchor: anchor ?? near, edgeId: edge?.id ?? -1, rotation: this.rotation },
      guide: anchor ? 'attached' : edge && rotations.some(fit) ? 'rotate' : 'nearer',
    };
  }

  snapshot(): Snapshot {
    const { proposal, guide } = this.draft(this.hover);
    const preview = proposal && previewPilot(this.session, proposal);
    const fixed = proposal?.kind === 'road' ? proposal.points.length === this.points.length : !!this.pin;
    return {
      view: this.view, tool: this.tool, points: this.points, rotation: this.rotation, pinned: !!this.pin,
      preview, guide, canCommit: fixed && !!preview?.ok, selected: this.selected, refusal: this.refusal,
    };
  }

  private clear() {
    this.points = [];
    this.picks.length = 0;
    this.pin = this.hover = this.guide = undefined;
  }

  dispatch(intent: Intent): void {
    if (intent.kind !== 'move' && intent.kind !== 'click') this.lastClick = undefined;
    if (intent.kind !== 'leave' && intent.kind !== 'move') this.refusal = undefined;
    switch (intent.kind) {
      case 'tool':
        if (this.tool !== intent.tool) this.clear();
        this.tool = intent.tool;
        return;
      case 'move':
        if (!this.pin) this.hover = intent.point;
        return;
      case 'leave':
        this.hover = undefined;
        return;
      case 'click':
        this.hover = undefined;
        if (this.tool === 'inspect') this.selected = orderAt(this.view, intent.point);
        else if (this.tool === 'station') this.pin = intent.point;
        else {
          const { point, guide } = this.roadVertex(intent.point);
          const previous = this.lastClick, current = intent.pointer;
          this.lastClick = current;
          const last = this.points.at(-1);
          if (last && !distance(last, point)) {
            // Marker hit areas are wider than a click. Require the same pixel and camera too.
            if (previous && current && current.frame === previous.frame &&
                current.time - previous.time <= 500 && !distance(current.pixel, previous.pixel)) {
              this.dispatch({ kind: 'commit' });
            }
            return;
          }
          this.points = [...this.points, point];
          this.picks.push(intent.point);
          this.guide = guide;
        }
        return;
      case 'select':
        this.selected = intent.orderId;
        return;
      case 'rotate':
        if (this.tool === 'station') this.rotation = rotations[(this.rotation + 1) % 4]!;
        return;
      case 'undo':
        this.hover = this.pin = this.guide = undefined;
        this.points = this.points.slice(0, -1);
        this.picks.pop();
        return;
      case 'clear':
        this.clear();
        return;
      case 'commit': {
        // Enter may arrive with the pointer still over the map. Never buy the rubber-band segment.
        this.hover = undefined;
        const { proposal } = this.draft();
        if (!proposal) return;
        const preview = previewPilot(this.session, proposal);
        if (!preview.ok) {
          this.refusal = preview.code;
          return;
        }
        const result = commitPilot(this.session, proposal, preview.revision);
        if (!result.ok) {
          this.refusal = result.code;
          return;
        }
        this.session = result.session;
        this.selected = result.orderId;
        this.clear();
        this.tool = 'inspect';
        break;
      }
      case 'control': {
        const result = controlPilot(this.session, intent.command);
        if (!result.ok) {
          this.refusal = result.code;
          return;
        }
        this.session = result.session;
        break;
      }
      case 'advance':
        this.session = advancePilot(this.session, intent.months);
        break;
    }
    this.view = inspectPilot(this.session);
    if (!this.view.queue.some(order => order.id === this.selected)) this.selected = undefined;
  }
}
