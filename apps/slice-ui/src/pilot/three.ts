import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PILOT, type PilotScenario, type PilotStationGeometry } from '@sz/sim-core';
import { cellCentrePlan, cellIndex, planToWorld, SHENZHEN, type Pair } from '@sz/spatial';
import type { Lang } from '../lang.js';
import { Kit, stationKit } from './station-kit.js';
import type { Factory, Snapshot } from './types.js';

const paper = '#fff5dc', ink = '#34494b', draft = '#087e7b', blocked = '#ba4031';
const queued = '#a56815', asphalt = '#505958', live = '#247342';
const cell = SHENZHEN.cell_m;
const { bounds, roadWidth } = PILOT;
const centre = (x: number, y: number) => planToWorld(cellCentrePlan(x, y), cell);

function terrain(scenario: PilotScenario) {
  const kit = new Kit(), allowed = new Set(scenario.allowedCells);
  const [cx, cz] = centre((bounds.minX + bounds.maxX) / 2, (bounds.minY + bounds.maxY) / 2);
  const w = (bounds.maxX - bounds.minX + 1) * cell, d = (bounds.maxY - bounds.minY + 1) * cell;
  kit.box('#ad9779', cx, -5, cz, w + 3, 9, d + 3);
  for (let j = bounds.minY; j <= bounds.maxY; j++) {
    for (let i = bounds.minX; i <= bounds.maxX; i++) {
      const [x, z] = centre(i, j);
      const open = allowed.has(cellIndex(i, j, SHENZHEN));
      kit.box(open ? '#e6dbbc' : '#c5bea4', x, -0.5, z, cell - 1, 1, cell - 1);
      if (open) {
        // Faint quarter-hectare-side registration marks, below all reservations.
        for (const offset of [-cell / 4, 0, cell / 4]) {
          kit.box('#d6cca9', x + offset, 0, z, 0.38, 0.04, cell - 2);
          kit.box('#d6cca9', x, 0, z + offset, cell - 2, 0.04, 0.38);
        }
      } else if (x !== scenario.load[0] || z !== scenario.load[1]) {
        for (let n = -4; n <= 4; n++) {
          kit.box('#b5ae94', x + n * 10, 0, z + n * 10, 1.1, 0.05,
            (cell - 3 - Math.abs(n) * 20) * Math.SQRT2, -Math.PI / 4);
        }
        // Small stands on the excluded tiles only; no implied roads across the site.
        const seed = (i * 13 + j * 7) % 11;
        for (let n = 0; n < seed; n++) {
          const tx = x + (seed * 21 + n * 17) % 68 - 34, tz = z + (seed * 7 + n * 31) % 64 - 32;
          kit.drum('#776348', tx, 2, tz, 0.7, 4);
          kit.drum(n % 2 ? '#859569' : '#728962', tx, 6, tz, 4 + n % 3, 8 + n % 4, 0.4);
        }
      }
    }
  }
  // The load is a small works compound, wholly inside its reserved hectare.
  const [x, z] = scenario.load;
  kit.box('#c6bba1', x, 0, z, cell - 2, 0.2, cell - 2);
  for (const dz of [-26, 1, 28]) {
    kit.box('#ce9476', x - 6, 4, z + dz, 60, 8, 18);
    for (let dx = -33; dx < 24; dx += 6) {
      kit.box(ink, x + dx, 5, z + dz, 4, 3, 18.3);
      kit.box('#637c7c', x + dx, 8.8, z + dz, 0.3, 0.55, 20);
    }
    kit.box('#92a5a0', x - 6, 8.3, z + dz, 62, 0.8, 20);
    kit.box('#dce1c7', x - 6, 9.3, z + dz, 54, 1.4, 3);
  }
  kit.drum(ink, x + 35, 7, z - 26, 2, 14);
  kit.drum('#bd6747', x + 35, 16, z - 26, 6, 6);
  kit.drum(ink, x + 35, 20, z - 26, 6.5, 2, 0.15);
  return kit.finish();
}

function positionKit(model: T.Group, station: PilotStationGeometry) {
  model.position.set(station.anchor[0], 0, station.anchor[1]);
  model.rotation.y = -station.rotation * Math.PI / 2;
}

function works(state: Snapshot) {
  const group = new T.Group(), kit = new Kit();
  const { view, selected } = state;
  const dependency = view.stations.find(s => s.orderId === selected)?.dependency;
  for (const edge of view.edges) {
    const { a, b, built, orderId } = edge;
    if (orderId === selected || orderId === dependency) {
      kit.stripe('#f9cb64', a, b, 0.09, roadWidth + 6);
    }
    kit.stripe(built ? asphalt : '#dcb979', a, b, 0.19, roadWidth);
    if (built) {
      kit.stripe(paper, a, b, 0.31, 0.7, 7);
    } else {
      const t = edge.unitsDone / edge.unitsTotal;
      if (t > 0) kit.stripe('#8c785c', a, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
        0.28, roadWidth);
      kit.stripe(queued, a, b, 0.38, roadWidth * 0.55, 9);
    }
  }
  for (const node of view.nodes) {
    const [x, z] = node.point;
    kit.drum(node.gateway && !view.gatewayOnline ? blocked : ink, x, 0.27, z, roadWidth / 2, 0.5);
    kit.drum(paper, x, 0.55, z, 3.6, 0.13);
  }
  for (const s of view.stations) {
    const order = view.queue.find(o => o.id === s.orderId);
    const progress = s.built ? 1 : order ? order.unitsDone / order.unitsTotal : 0;
    const model = stationKit(progress, s.connected);
    positionKit(model, s);
    group.add(model);
    const color = s.connected ? live : s.built ? asphalt : queued;
    for (let i = 1; i < s.outline.length; i++) {
      const a = s.outline[i - 1]!, b = s.outline[i]!;
      if (selected === s.orderId) kit.stripe('#ffcf5e', a, b, 0.45, 5);
      kit.stripe(color, a, b, 0.58, 2.2, s.built ? 0 : 5);
    }
    kit.stripe(paper, ...s.connector, 0.68, 6);
    kit.stripe(color, ...s.connector, 0.8, 3);
  }
  group.add(kit.finish());
  return group;
}

function release(group: T.Group) {
  group.removeFromParent();
  const materials = new Set<T.Material>();
  group.traverse(obj => {
    if (obj instanceof T.InstancedMesh) {
      obj.dispose();
      obj.geometry.dispose();
      materials.add(obj.material);
    }
  });
  materials.forEach(m => m.dispose());
}

export const createThree: Factory = (host, send) => {
  const renderer = new T.WebGLRenderer({ antialias: true });
  const canvas = renderer.domElement, overlay = document.createElement('canvas');
  const ctx = overlay.getContext('2d')!;
  overlay.style.pointerEvents = 'none';
  overlay.setAttribute('aria-hidden', 'true');
  host.append(canvas, overlay);
  const scene = new T.Scene();
  scene.background = new T.Color('#e3d9c6');
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  const controls = new OrbitControls(camera, canvas);
  controls.screenSpacePanning = false;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = Math.PI * 0.4;
  controls.minZoom = 0.38;
  controls.maxZoom = 12;
  const sun = new T.DirectionalLight('#fff2d6', 2.05);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -640, right: 640, top: 640, bottom: -640, near: 10, far: 2300 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.38;
  sun.shadow.radius = 3;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  scene.add(new T.HemisphereLight('#fffcf1', '#dac9af', 1.85), sun, sun.target);

  let state: Snapshot, lang: Lang, width = 1, height = 1, frame = 0;
  let board: T.Group | undefined, assets: T.Group | undefined;
  const ghosts = [stationKit(1, false, draft), stationKit(1, false, blocked)];
  scene.add(...ghosts);
  const project = ([x, z]: Pair, elevation = 0): Pair => {
    const p = new T.Vector3(x, elevation, z).project(camera);
    return [(1 + p.x) * width / 2, (1 - p.y) * height / 2];
  };
  const targets: { point: Pair; x: number; y: number; w: number; h: number }[] = [];

  // Screen-space ink keeps nodes, doors and the narrow connector legible at site scale.
  function annotations() {
    const { view, preview, tool } = state;
    const { gateway, load, roadEnd } = view.scenario;
    const text = (en: string, zh: string) => lang === 'zh' ? zh : en;
    const scale = camera.zoom * width / (camera.right - camera.left);
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    targets.length = 0;
    function path(points: readonly Pair[], color: string, size: number) {
      ctx.beginPath();
      points.forEach((p, i) => i ? ctx.lineTo(...project(p)) : ctx.moveTo(...project(p)));
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.stroke();
    }
    function dot(point: Pair, color: string, radius: number) {
      ctx.beginPath();
      ctx.arc(...project(point), radius, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = paper;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    const occupied: { x: number; y: number; w: number; h: number }[] = [];
    function label(point: Pair, title: string, color: string, offset: number, hit = false) {
      const [px, py] = project(point);
      if (px < 0 || px > width || py < 0 || py > height) return;
      ctx.font = '600 12px system-ui, sans-serif';
      const w = Math.ceil(ctx.measureText(title).width) + 16, h = 24;
      const x = Math.max(4, Math.min(width - w - 4, px - w / 2));
      for (const dy of [offset, -offset, offset + Math.sign(offset) * 28, -offset - Math.sign(offset) * 28]) {
        const y = py + dy - h / 2;
        if (y < 3 || y + h > height - 3 || occupied.some(r =>
          x < r.x + r.w + 3 && x + w + 3 > r.x && y < r.y + r.h + 3 && y + h + 3 > r.y)) continue;
        occupied.push({ x, y, w, h });
        if (hit) targets.push({ point, x, y, w, h });
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 5);
        ctx.fill();
        ctx.fillStyle = paper;
        ctx.fillText(title, x + 8, y + 16);
        break;
      }
    }
    const guide = tool === 'road' && !view.edges.length;
    for (const { point, gateway: start } of view.nodes) {
      if (!start) dot(point, ink, 4);
    }
    if (preview?.kind === 'road') {
      const color = preview.ok || preview.points.length < 2 ? draft : blocked;
      path(preview.points, color, Math.max(3, preview.width * scale));
      ctx.setLineDash([6, 5]);
      path(preview.points, paper, 1.4);
      ctx.setLineDash([]);
      preview.points.forEach(p => dot(p, color, 5));
    }
    if (preview?.kind === 'power_station') {
      const color = preview.ok ? draft : blocked;
      const edge = view.edges.find(e => e.id === preview.edgeId);
      if (edge) path([edge.a, edge.b], '#f6cd68', 2.5);
      path(preview.outline, color, 2.5);
      if (preview.connector) {
        path(preview.connector, paper, 6);
        path(preview.connector, color, 3);
      }
      dot(preview.entrance, color, 5);
    }
    for (const s of view.stations) {
      const color = s.connected ? live : s.built ? asphalt : queued;
      path(s.connector, paper, 5);
      path(s.connector, color, 2.5);
      dot(s.entrance, color, 3.5);
    }
    function marker(point: Pair, color: string, title: string, dy: number) {
      const [x, y] = project(point);
      dot(point, color, 11);
      dot(point, paper, 3);
      targets.push({ point, x: x - 12, y: y - 12, w: 24, h: 24 });
      occupied.push({ x: x - 12, y: y - 12, w: 24, h: 24 });
      label(point, title, color, dy, true);
    }
    marker(gateway, view.gatewayOnline ? ink : blocked,
      `解放路 Jiefang Rd · ${view.gatewayOnline ? text('Gateway', '接入点') : text('Offline', '离线')}`, 31);
    if (guide) marker(roadEnd, draft, text('Road end', '道路终点'), -31);
    if (preview?.kind === 'power_station') {
      label(preview.anchor, `${text('Station draft', '电站草案')} · ${preview.rotation * 90}°`,
        preview.ok ? draft : blocked, -25 - scale * 45);
    } else if (preview?.kind === 'road' && preview.points.length > 1) {
      const snap = state.guide === 'axis' ? text('Axis snap', '轴线吸附') : text('Draft', '草案');
      label(preview.points.at(-1)!, `${preview.ok ? snap : text('Blocked', '受阻')} · ${preview.length} m`,
        preview.ok ? draft : blocked, 31);
    }
    for (const s of view.stations) {
      const order = view.queue.find(o => o.id === s.orderId);
      const status = s.connected ? text('Supplying', '供电中') : s.built ? text('Offline', '离线')
        : order?.paused ? text('Paused', '暂停') : order ? `${Math.floor(100 * order.unitsDone / order.unitsTotal)}%`
        : text('Queued', '排队');
      label(s.anchor, `${text('Station', '发电站')} #${s.orderId} · ${status}`,
        s.connected ? live : s.built ? asphalt : queued, -25 - scale * 45);
    }
    label(load, `${text('Load', '负荷')} · ${view.power.deliveredKw}/${view.scenario.demandKw} kW`,
      view.power.deliveredKw ? live : ink, 18 + scale * 43);
  }

  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!state) return;
      renderer.render(scene, camera);
      annotations();
    });
  }
  let cameraFrame = Symbol();
  let down: PointerEvent | undefined;
  function cameraChanged() {
    cameraFrame = Symbol();
    down = undefined;
    schedule();
  }
  controls.addEventListener('change', cameraChanged);
  function resize() {
    cameraFrame = Symbol();
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    const ratio = Math.min(2, window.devicePixelRatio);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    overlay.width = width * ratio;
    overlay.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const scale = Math.min(width / 520, height / 560);
    camera.right = width / scale / 2;
    camera.left = -camera.right;
    camera.top = height / scale / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    schedule();
  }
  function reset() {
    const { gateway, roadEnd } = state?.view.scenario ?? PILOT;
    controls.target.set((gateway[0] + roadEnd[0]) / 2, 0, (gateway[1] + roadEnd[1]) / 2);
    camera.position.copy(controls.target).add(new T.Vector3(-340, 950, 700));
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    controls.update();
    schedule();
  }
  resize();
  reset();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  const raycaster = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function pick(e: PointerEvent): Pair | undefined {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    if (state.tool === 'road') {
      const hit = targets.find(r => x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h);
      if (hit) return hit.point;
    }
    camera.updateMatrixWorld();
    raycaster.setFromCamera(new T.Vector2(2 * x / rect.width - 1, 1 - 2 * y / rect.height), camera);
    const p = raycaster.ray.intersectPlane(ground, new T.Vector3());
    return p ? [p.x, p.z] : undefined;
  }
  const events = new AbortController(), options = { signal: events.signal };
  canvas.addEventListener('pointerdown', e => {
    down = e.isPrimary && e.button === 0 ? e : undefined;
  }, options);
  canvas.addEventListener('pointermove', e => {
    if (down && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 4) down = undefined;
    if (e.buttons || !e.isPrimary || state.tool === 'inspect' || state.pinned) return;
    const point = pick(e);
    if (point) send({ kind: 'move', point });
  }, options);
  canvas.addEventListener('pointerup', e => {
    if (down?.pointerId !== e.pointerId) return;
    down = undefined;
    const point = pick(e);
    if (point) send({ kind: 'click', point, pointer: {
      pixel: [e.clientX, e.clientY], time: e.timeStamp, frame: cameraFrame,
    } });
  }, options);
  canvas.addEventListener('pointercancel', cameraChanged, options);
  canvas.addEventListener('pointerleave', () => send({ kind: 'leave' }), options);

  return {
    update(next, language) {
      if (!board) {
        board = terrain(next.view.scenario);
        scene.add(board);
        const [x, z] = centre((bounds.minX + bounds.maxX) / 2, (bounds.minY + bounds.maxY) / 2);
        sun.target.position.set(x, 0, z);
        sun.position.set(x - 550, 900, z + 380);
      }
      if (state?.view !== next.view || state.selected !== next.selected) {
        if (assets) release(assets);
        assets = works(next);
        scene.add(assets);
        renderer.shadowMap.needsUpdate = true;
      }
      const p = next.preview;
      ghosts.forEach((model, i) => {
        model.visible = p?.kind === 'power_station' && i === (p.ok ? 0 : 1);
        if (model.visible && p?.kind === 'power_station') positionKit(model, p);
      });
      state = next;
      lang = language;
      canvas.setAttribute('aria-label', lang === 'zh' ? '3D 建设' : '3D construction');
      canvas.style.cursor = state.tool === 'inspect' ? 'pointer' : 'crosshair';
      schedule();
    },
    reset,
    focus([x, z]) {
      camera.position.sub(controls.target);
      controls.target.set(x, 0, z);
      camera.position.add(controls.target);
      camera.zoom = 3.2;
      camera.updateProjectionMatrix();
      controls.update();
      schedule();
    },
    dispose() {
      observer.disconnect();
      events.abort();
      controls.removeEventListener('change', cameraChanged);
      controls.dispose();
      cancelAnimationFrame(frame);
      if (board) release(board);
      if (assets) release(assets);
      ghosts.forEach(release);
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
      overlay.remove();
    },
  };
};
