import { PILOT, type PilotOrder } from '@sz/sim-core';
import { cellIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import type { Lang } from '../lang.js';
import { derivePilotFabric, fabricLayout } from './fabric.js';
import type { Factory, Snapshot } from './types.js';

const paper = '#fffdf2', ink = '#253c44', asphalt = '#48565d', teal = '#007970';
const blocked = '#b63a2c', ochre = '#99600c', green = '#23743d', selected = '#305aba';
const { minX, maxX, minY, maxY } = PILOT.bounds;
const cell = SHENZHEN.cell_m;
const roofTones = ['#9da49e', '#ac9485', '#929fa8', '#bc927d', '#a3a69a', '#98a6a4'];
const nw = planToWorld([minX, minY], cell);
const se = planToWorld([maxX + 1, maxY + 1], cell);
const middle = (a: Pair, b: Pair): Pair => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export const createPlan: Factory = (host, send) => {
  const canvas = document.createElement('canvas');
  canvas.style.touchAction = 'none';
  host.append(canvas);
  const ctx = canvas.getContext('2d')!;
  let width = 0, height = 0, zoom = 1, centre = middle(nw, se);
  let fitting = true;
  let frame = Symbol();
  let state: Snapshot | undefined, lang: Lang = 'en';
  let drag: { id: number; start: Pair; origin: Pair; moved: boolean } | undefined;
  const t = (en: string, zh: string) => lang === 'en' ? en : zh;
  const screen = ([x, y]: Pair): Pair =>
    [width / 2 + (x - centre[0]) * zoom, height / 2 + (y - centre[1]) * zoom];
  const world = ([x, y]: Pair): Pair =>
    [centre[0] + (x - width / 2) / zoom, centre[1] + (y - height / 2) / zoom];
  const targetVisible = (s: Snapshot) => s.tool === 'road' && !s.view.edges.length;

  function path(points: readonly Pair[]) {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...screen(p));
  }

  function stroke(color: string, size = 1, dash: number[] = []) {
    ctx.lineWidth = size;
    ctx.strokeStyle = color;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function dot(p: Pair, radius: number, fill: string, border: string, size = 2) {
    ctx.beginPath();
    ctx.arc(...screen(p), radius, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
    stroke(border, size);
  }

  function terrain(allowed: readonly number[]) {
    ctx.fillStyle = '#e4dfce';
    ctx.fillRect(0, 0, width, height);
    const [x0, y0] = screen(nw), [x1, y1] = screen(se);
    const side = cell * zoom;
    const land = new Set(allowed);
    ctx.fillStyle = '#f7f4e6';
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.beginPath();
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (land.has(cellIndex(x, y, SHENZHEN))) continue;
        const [a, b] = screen(planToWorld([x, y], cell));
        ctx.fillStyle = '#dedfd4';
        ctx.fillRect(a, b, side, side);
        for (let i = 0; i < side * 2; i += 9) {
          ctx.moveTo(a + Math.max(0, i - side), b + Math.min(side, i));
          ctx.lineTo(a + Math.min(side, i), b + Math.max(0, i - side));
        }
      }
    }
    stroke('#bdc4ba');
    for (const divisions of side >= 70 ? [4, 1] : [1]) {
      ctx.beginPath();
      for (let i = 0; i <= (maxX - minX + 1) * divisions; i++) {
        const x = x0 + side * i / divisions;
        ctx.moveTo(x, y0); ctx.lineTo(x, y1);
      }
      for (let i = 0; i <= (maxY - minY + 1) * divisions; i++) {
        const y = y0 + side * i / divisions;
        ctx.moveTo(x0, y); ctx.lineTo(x1, y);
      }
      stroke(divisions === 1 ? '#aebcb5' : '#dce1d7');
    }
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    stroke('#718582', 1.5);
  }

  let fabricView: Snapshot['view'] | undefined;
  let plots: ReturnType<typeof derivePilotFabric> = [];
  function neighbourhood(view: Snapshot['view']) {
    if (fabricView !== view) {
      plots = derivePilotFabric(view);
      fabricView = view;
    }
    let visible = false;
    for (const plot of plots) {
      const [x, y] = screen(plot.centre);
      const w = plot.width * zoom, d = plot.depth * zoom;
      const radius = Math.hypot(w, d) / 2;
      if (x < -radius || x > width + radius || y < -radius || y > height + radius) continue;
      visible = true;
      const detail = Math.min(w, d) >= 14;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(plot.yaw);
      // Unit plot, with its street frontage at the bottom.
      ctx.scale(w, d);
      ctx.translate(-0.5, -0.5);
      ctx.fillStyle = '#d7c9ac8c';
      ctx.fillRect(0, 0, 1, 1);
      const site = fabricLayout(plot.id);
      if (plot.stage === 'extended') {
        ctx.fillStyle = '#858d85';
        ctx.fillRect(0.5 + site.court - 0.125, 0.5 + site.z + site.d / 2 + 0.46 / plot.depth - site.annex,
          0.25, site.annex);
      }
      ctx.translate(0.5 + site.x - site.w / 2, 0.5 + site.z - site.d / 2);
      ctx.scale(site.w, site.d);
      if (detail) {
        ctx.fillStyle = '#fffbea';
        ctx.fillRect(0.36, 1, 0.28, 0.4);
        ctx.fillStyle = '#a89e86';
        ctx.fillRect(0, 1.36, 0.36, 0.04);
        ctx.fillRect(0.64, 1.36, 0.36, 0.04);
      }
      if (plot.stage === 'frame') {
        ctx.fillStyle = '#ab9579';
        for (const a of [0, 0.46, 0.92]) ctx.fillRect(a, 0, 0.08, 1);
        for (const b of [0, 0.46, 0.92]) ctx.fillRect(0, b, 1, 0.08);
      } else if (plot.stage !== 'yard') {
        ctx.fillStyle = '#514a3c38';
        ctx.fillRect(0.04, 0.06, 1, 1);
        ctx.fillStyle = roofTones[plot.palette]!;
        ctx.fillRect(0, 0, 1, 1);
        if (detail) {
          ctx.fillStyle = '#fffbea50';
          if (plot.roof === 'terrace') {
            ctx.fillRect(0.08, 0.08, 0.84, 0.84);
          } else if (plot.roof === 'lean') {
            for (let i = 1; i < 6; i++) ctx.fillRect(i / 6, 0, 0.02, 1);
          } else {
            ctx.fillRect(0, 0, 1, 0.5);
            ctx.fillStyle = '#625d514d';
            ctx.fillRect(0, 0.5, 1, 0.05);
            if (plot.roof === 'monitor') {
              ctx.fillStyle = '#ede9db';
              ctx.fillRect(0.1, 0.42, 0.8, 0.16);
            }
          }
        }
      }
      ctx.restore();
    }
    return visible;
  }

  function draw() {
    if (!state || !width || !height) return;
    const { view, preview, points, guide, tool } = state;
    const { gateway, load, roadEnd, demandKw } = view.scenario;
    canvas.style.cursor = drag?.moved ? 'grabbing' : tool === 'inspect' ? 'pointer' : 'crosshair';
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    terrain(view.scenario.allowedCells);
    const showFabricKey = neighbourhood(view);

    // Screen-space annotations keep the footprints and road widths in metres.
    const occupied: DOMRect[] = [];
    function label(p: Pair, text: string, color: string, left = false, gap = 17) {
      const [x, y] = screen(p);
      if (x < 0 || y < 0 || x > width || y > height) return;
      const w = Math.min(width - 8, ctx.measureText(text).width + 14);
      const sides = [x + gap, x - gap - w];
      if (left) sides.reverse();
      if (sides.every(a => a < 3 || a + w > width - 3)) {
        sides.push(clamp(x - w / 2, 4, width - w - 4));
      }
      for (const offset of [0, -28, 28, -56, 56]) {
        for (const a of sides) {
          const b = y + offset - 11;
          if (!offset && a <= x && a + w >= x) continue;
          if (a < 3 || a + w > width - 3 || b < 3 || b + 22 > height - 3) continue;
          if (occupied.some(r => a < r.right + 4 && a + w > r.left - 4 &&
            b < r.bottom + 4 && b + 22 > r.top - 4)) continue;
          occupied.push(new DOMRect(a, b, w, 22));
          ctx.beginPath();
          ctx.moveTo(x, y); ctx.lineTo(clamp(x, a, a + w), b + 11);
          stroke(color);
          ctx.beginPath();
          ctx.roundRect(a, b, w, 22, 4);
          ctx.fillStyle = paper;
          ctx.fill();
          stroke(color);
          ctx.fillStyle = color;
          ctx.fillText(text, a + 7, b + 11, w - 14);
          return;
        }
      }
    }

    const orders = new Map(view.queue.map(o => [o.id, o]));
    const dependency = preview?.kind === 'power_station' ? preview.dependency :
      view.stations.find(s => s.orderId === state?.selected)?.dependency;
    const status = (order: PilotOrder | undefined, built: boolean) => {
      if (built) return t('Built', '已建');
      const pct = order?.unitsTotal ? Math.floor(100 * order.unitsDone / order.unitsTotal) : 0;
      const name = order?.paused ? t('Paused', '已暂停') : order?.waiting ? t('Waiting', '等待中') :
        pct ? t('Building', '施工中') : t('Queued', '已排队');
      return `${name} ${pct}%`;
    };
    const roadWidth = PILOT.roadWidth * zoom;
    for (const edge of view.edges) {
      path([edge.a, edge.b]);
      if (edge.orderId === state.selected || edge.orderId === dependency) {
        stroke(edge.orderId === state.selected ? selected : teal, roadWidth + 7);
        stroke(paper, roadWidth + 3);
      }
      if (edge.built) {
        stroke(asphalt, roadWidth);
        stroke(paper, 1, [6, 6]);
      } else {
        stroke('#edcf95', roadWidth);
        ctx.lineCap = 'butt';
        stroke(ochre, roadWidth, [10, 5]);
        ctx.lineCap = 'round';
      }
    }
    for (const node of view.nodes) if (!node.gateway) dot(node.point, 4, paper, ink);

    const starting = preview?.kind === 'road' && preview.points.length === 1;
    const draft = preview && !preview.ok && !starting ? blocked : teal;
    if (tool === 'road') {
      const vertices = preview?.kind === 'road' ? preview.points : points;
      path(vertices);
      stroke(draft, (preview?.kind === 'road' ? preview.width : PILOT.roadWidth) * zoom);
      stroke(paper, 1, [3, 5]);
      for (const p of vertices) dot(p, 4, paper, draft);
    }

    const stationDraft = preview?.kind === 'power_station' ? preview : undefined;
    for (const s of [...view.stations, ...(stationDraft ? [stationDraft] : [])]) {
      const placed = 'orderId' in s;
      const color = !placed ? draft : !s.built ? ochre : s.connected && view.power.deliveredKw ? green : asphalt;
      path(s.outline);
      ctx.fillStyle = paper;
      ctx.fill();
      ctx.fillStyle = color + '42';
      ctx.fill();
      if (placed && s.orderId === state.selected) stroke(selected, 7);
      stroke(color, 2.5, placed && !s.built ? [6, 4] : []);
      if (s.connector) {
        path(s.connector);
        stroke(paper, 5);
        stroke(color, 3);
      }
      dot(s.entrance, 4, color, paper, 1.5);
      const name = !placed ? (s.ok ? t('Draft', '草案') : t('Blocked', '受阻')) :
        color === green ? t('Supplying', '供电中') : status(orders.get(s.orderId), s.built);
      const id = placed ? `#${s.orderId} ` : '';
      label(s.anchor, `${id}${t('Power station', '发电站')} · ${name}`, color,
        s.entrance[0] > s.anchor[0], 30 * zoom + 8);
      if (!placed || s.orderId === state.selected) {
        const attached = s.connector ? t('Attached', '已连接') : t('Detached', '未连接');
        label(s.entrance, `${t('Entrance', '入口')} · ${attached}`, color, s.entrance[0] <= s.anchor[0]);
      }
    }

    const online = view.gatewayOnline ? ink : blocked;
    dot(gateway, 12, paper, online, 2.5);
    dot(gateway, 6, online, paper, 1);
    label(gateway, `解放路 Jiefang Rd · ${view.gatewayOnline ? t('Gateway', '接入点') : t('Offline', '离线')}`, online);
    if (targetVisible(state)) {
      dot(roadEnd, 11, '#ffffff80', teal);
      dot(roadEnd, 3, teal, paper, 1);
      label(roadEnd, t('Road target', '道路目标点'), teal);
    }
    const loadColor = view.power.deliveredKw ? green : ink;
    dot(load, 7, loadColor, paper);
    label(load, `${t('Load', '负荷')} · ${view.power.deliveredKw}/${demandKw} kW`, loadColor, true);

    if (preview?.kind === 'road') {
      const tip = preview.points.at(-1);
      const hint = guide === 'node' ? t('Node snap', '节点吸附') : guide === 'axis' ? t('Axis snap', '轴线吸附') : '';
      const name = preview.ok ? t('Draft', '草案') : t('Blocked', '受阻');
      const text = starting ? hint || t('Start', '起点') :
        [hint, name, `${Math.round(preview.length)} m`].filter(Boolean).join(' · ');
      if (tip) label(tip, text, draft, true);
    }
    const labeled = new Set<number>();
    for (const edge of view.edges) {
      if (labeled.has(edge.orderId)) continue;
      const p = middle(edge.a, edge.b);
      const [x, y] = screen(p);
      if (x < 0 || x > width || y < 0 || y > height) continue;
      labeled.add(edge.orderId);
      const prefix = edge.orderId === dependency ? t('Access road', '依赖道路') : t('Road', '道路');
      label(p, `#${edge.orderId} ${prefix} · ${status(orders.get(edge.orderId), edge.built)}`,
        edge.orderId === state.selected ? selected : edge.built ? asphalt : ochre, true);
    }

    const metres = zoom > 3 ? 10 : zoom > 1.4 ? 25 : 100;
    const length = metres * zoom;
    ctx.fillStyle = paper;
    ctx.fillRect(10, height - 35, length + 70, 25);
    ctx.fillStyle = ink;
    ctx.fillRect(18, height - 22, length, 2);
    ctx.fillRect(18, height - 27, 2, 7);
    ctx.fillRect(16 + length, height - 27, 2, 7);
    ctx.fillText(`${metres} m`, 26 + length, height - 22);
    if (showFabricKey) {
      const key = t('Illustrative neighbourhood', '周边街区示意');
      ctx.font = '11px system-ui, sans-serif';
      const x = length + 84, w = ctx.measureText(key).width + 32;
      if (x + w < width - 10 && !occupied.some(r =>
        r.bottom > height - 39 && r.right > x && r.left < x + w)) {
        ctx.fillStyle = paper;
        ctx.fillRect(x, height - 35, w, 25);
        ctx.fillStyle = roofTones[0]!;
        ctx.fillRect(x + 7, height - 26, 10, 7);
        ctx.fillStyle = '#586864';
        ctx.fillText(key, x + 23, height - 22);
      }
    }
  }

  function reset() {
    frame = Symbol();
    fitting = true;
    centre = middle(nw, se);
    zoom = Math.max(0.1, Math.min((width - 32) / (se[0] - nw[0]), (height - 32) / (se[1] - nw[1])));
    draw();
  }
  function resize() {
    frame = Symbol();
    width = host.clientWidth;
    height = host.clientHeight;
    canvas.width = Math.round(width * devicePixelRatio);
    canvas.height = Math.round(height * devicePixelRatio);
    if (fitting) reset(); else draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  function local(e: MouseEvent): Pair {
    const rect = canvas.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }
  function point(pixel: Pair) {
    // Clicking a named marker picks that point; free drawing retains metre-based sim snapping.
    if (state?.tool === 'road') {
      const { gateway, roadEnd } = state.view.scenario;
      for (const marker of targetVisible(state) ? [gateway, roadEnd] : [gateway]) {
        const [x, y] = screen(marker);
        if (Math.hypot(x - pixel[0], y - pixel[1]) <= 12) return marker;
      }
    }
    return world(pixel);
  }
  canvas.onpointerdown = e => {
    if (drag || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, start: local(e), origin: centre, moved: false };
  };
  canvas.onpointermove = e => {
    const pos = local(e);
    if (!drag) return send({ kind: 'move', point: point(pos) });
    if (drag.id !== e.pointerId) return;
    const dx = pos[0] - drag.start[0], dy = pos[1] - drag.start[1];
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    fitting = false;
    centre = [drag.origin[0] - dx / zoom, drag.origin[1] - dy / zoom];
    draw();
  };
  canvas.onpointerup = e => {
    if (drag?.id !== e.pointerId) return;
    const moved = drag.moved;
    drag = undefined;
    const pos = local(e);
    if (moved) {
      frame = Symbol();
      send({ kind: 'move', point: point(pos) });
    } else {
      send({ kind: 'click', point: point(pos), pointer: { pixel: pos, time: e.timeStamp, frame } });
    }
    draw();
  };
  canvas.onlostpointercapture = e => {
    if (drag?.id !== e.pointerId) return;
    drag = undefined;
    send({ kind: 'leave' });
    draw();
  };
  canvas.onpointerleave = () => { if (!drag) send({ kind: 'leave' }); };
  canvas.onwheel = e => {
    e.preventDefault();
    if (drag) return;
    frame = Symbol();
    fitting = false;
    const pos = local(e), before = world(pos);
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1);
    zoom = clamp(zoom * Math.exp(-delta * 0.0018), 0.1, 8);
    const after = world(pos);
    centre = [centre[0] + before[0] - after[0], centre[1] + before[1] - after[1]];
    send({ kind: 'move', point: point(pos) });
    draw();
  };
  return {
    update(snapshot, language) {
      state = snapshot;
      lang = language;
      canvas.setAttribute('aria-label', t('Construction plan', '施工平面图'));
      draw();
    },
    focus(p) {
      frame = Symbol();
      fitting = false;
      centre = p;
      zoom = Math.max(zoom, 2);
      draw();
    },
    reset,
    dispose() {
      observer.disconnect();
      canvas.remove();
    },
  };
};
