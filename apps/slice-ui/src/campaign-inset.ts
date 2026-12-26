import { landCoverAt, type Slice } from '@sz/sim-core';
import { SHENZHEN, pickPlan, worldToPlan } from '@sz/spatial';
import { reaches } from './campaign-river.js';
import type { Scene } from './map.js';
import type { XY } from './tools.js';
import { landNow } from './land-now.js';
import { railLine } from './railway.js';
import './campaign-inset.css';

const width = 236, height = 153, scale = 2.1;

/** Hold the basin still until the camera approaches its margin, then follow it. */
export function insetFrame([x, y]: XY) {
  const cx = Math.max(x - 36, Math.min(x + 36, 381));
  const cy = Math.max(y - 21, Math.min(y + 21, 368));
  const left = cx - width / (2 * scale), top = cy - height / (2 * scale);
  return {
    left, top,
    project: ([u, v]: XY): XY => [(u - left) * scale, (v - top) * scale],
    unproject: ([u, v]: XY): XY => [u / scale + left, v / scale + top],
  };
}

type Frame = ReturnType<typeof insetFrame>;

function drawSheet(g: CanvasRenderingContext2D, frame: Frame, scene: Scene, slice: Slice) {
  const grid = scene.state.grid, cover = landNow(scene.state, slice);
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.fillStyle = '#d3c4a6';
  g.fillRect(0, 0, width, height);
  const [right, bottom] = frame.unproject([width, height]);
  for (let y = Math.max(0, Math.floor(frame.top)); y < Math.min(bottom, grid.height); y++) {
    for (let x = Math.max(0, Math.floor(frame.left)); x < Math.min(right, grid.width); x++) {
      const c = y * grid.width + x, land = cover && landCoverAt(cover, c);
      if (!land) continue;
      g.fillStyle = scene.zones[c * 4 + 3] ? '#c9a881' : land === 'hill' ? '#d0cfa9'
        : land === 'water' || land === 'pond' ? '#adcbbe' : land === 'village' ? '#b6a189'
        : land === 'town' ? '#80624c' : '#f3ebd2';
      g.fillRect(...frame.project([x, y]), scale + .4, scale + .4);
    }
  }
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#6a9d94';
  for (const reach of reaches) {
    g.beginPath();
    g.lineWidth = Math.max(1.25, reach.half * 2 * scale / SHENZHEN.cell_m);
    for (const p of reach.line) g.lineTo(...frame.project(worldToPlan(p, SHENZHEN.cell_m)));
    g.stroke();
  }
  const centre = (c: number) => frame.project([c % grid.width + .5, Math.floor(c / grid.width) + .5]);
  g.fillStyle = '#685344';
  for (const cell of scene.roads) {
    const [x, y] = centre(cell);
    g.fillRect(x - scale / 2, y - scale / 2, scale, scale);
  }
  for (const route of slice.startNetwork.routes) {
    const rail = route.kind === 'railway';
    g.beginPath();
    if (rail) for (const p of railLine(slice).points) g.lineTo(...frame.project(p));
    else for (const c of route.cells) g.lineTo(...centre(c));
    g.lineWidth = rail ? 1.4 : 2.2;
    g.strokeStyle = '#493c32';
    g.stroke();
    if (rail) g.setLineDash([1, 3]);
    g.strokeStyle = rail ? '#493c32' : '#fff7df';
    g.lineWidth = rail ? 4 : 1;
    g.stroke();
    g.setLineDash([]);
  }
  g.font = 'bold 12px Georgia';
  g.fillStyle = '#293b35';
  g.fillText('↑ N', 6, 15);
}

export function createInset(city: HTMLElement, slice: Slice, jump: (target: XY) => void) {
  const panel = document.createElement('section'), label = document.createElement('span');
  const back = document.createElement('button'), map = document.createElement('canvas');
  const sheet = document.createElement('canvas');
  map.width = sheet.width = width * 2;
  map.height = sheet.height = height * 2;
  const g = map.getContext('2d')!;
  panel.id = 'city-inset';
  panel.append(label, back, map);
  panel.hidden = city.hidden;
  city.after(panel);

  let state: Scene['state'] | undefined, frame: Frame | undefined, selection: XY | undefined;
  let press: { id: number; x: number; y: number } | undefined;
  const cancel = () => { press = undefined; };
  map.onpointerdown = e => {
    if (e.button || !e.isPrimary) return cancel();
    map.setPointerCapture(e.pointerId);
    press = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const moved = (e: PointerEvent) => !press || e.pointerId !== press.id || Math.hypot(e.clientX - press.x, e.clientY - press.y) >= 4;
  map.onpointermove = e => { if (moved(e)) cancel(); };
  map.onpointercancel = map.onlostpointercapture = cancel;
  map.onpointerup = e => {
    const tap = !moved(e);
    cancel();
    if (!tap || !frame || !state) return;
    const r = map.getBoundingClientRect();
    const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
    if (u < 0 || v < 0 || u >= 1 || v >= 1) return;
    const hit = pickPlan(frame.unproject([u * width, v * height]), state.grid);
    if (hit) jump([hit.x, hit.y]);
  };
  back.onclick = () => { if (selection) jump(selection); };

  return {
    setActive(on: boolean) { panel.hidden = !on; cancel(); },
    dispose() { panel.remove(); },
    paint(scene: Scene, focus: XY, footprint: XY[]) {
      const lang = document.documentElement.lang;
      if (panel.lang !== lang) {
        panel.lang = lang;
        const zh = lang.startsWith('zh');
        label.textContent = zh ? '盆地 · 点击平移' : 'Basin · Click to pan';
        back.textContent = zh ? '返回选区' : 'Selection';
      }
      selection = scene.selected ? [scene.selected.x, scene.selected.y] : undefined;
      back.hidden = !selection;
      const next = insetFrame(focus);
      if (!frame || scene.state !== state || next.left !== frame.left || next.top !== frame.top) {
        state = scene.state;
        frame = next;
        drawSheet(sheet.getContext('2d')!, frame, scene, slice);
      }
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.drawImage(sheet, 0, 0, width, height);
      if (footprint.length) {
        g.beginPath();
        for (const p of footprint) g.lineTo(...frame.project(p));
        g.closePath();
        g.strokeStyle = '#fffae7'; g.lineWidth = 4; g.stroke();
        g.strokeStyle = '#a82a1c'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#ab281520'; g.fill();
      }
      if (selection) {
        g.beginPath();
        g.arc(...frame.project([selection[0] + .5, selection[1] + .5]), 3.5, 0, Math.PI * 2);
        g.fillStyle = '#24476b'; g.fill();
        g.strokeStyle = '#fff9df'; g.lineWidth = 1.5; g.stroke();
      }
    },
  };
}
