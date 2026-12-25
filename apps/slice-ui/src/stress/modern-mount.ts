/// <reference types="vite/client" />
/**
 * 2025 · Core Basin 3D: today's basin to look at, not to build in (main-menu-and-themes.md §6). It began as an engine
 * stress test, and that panel is still here, folded away.
 * Isolated from the campaign's sessions; shares `@sz/spatial` coordinates with the main app so the user
 * can jump directly from any modern vector spot into the rasterized 100 m comparison save at the exact cell.
 */
import * as T from 'three';
import type { Lang } from '../lang.js';
import type { XY } from '../tools.js';
import {
  buildModernScene, KEY_PINS, MODERN_PRESETS, reliefHeight,
  type ModernDataset, type ModernSceneRig, type ReliefMode,
} from './modern-scene.js';
import modernDatasetUrl from '../../public/modern/core-basin-modern.json?url';
import './modern.css';

export interface ModernMountOptions {
  lang: Lang;
  initialCell?: XY;
  onLang(lang: Lang): void;
  onCompare100m(cell: XY): void;
}

export function mountModernStress(opts: ModernMountOptions): void {
  const { onCompare100m } = opts;
  let lang = opts.lang;
  const tx = (en: string, zh: string) => (lang === 'zh' ? zh : en);

  const root = document.createElement('dialog');
  root.className = 'modern-stress';
  root.innerHTML = `
    <div class="ms-head">
      <button data-ms="exit"></button>
      <h2></h2><span class="ms-badge"></span>
      <button class="go" data-ms="compare100m"></button>
      <button data-ms="camMode"></button>
      <button data-ms="relief"></button>
      <button data-ms="lang"></button>
    </div>
    <div class="ms-main">
      <canvas class="ms-canvas"></canvas>
      <div class="ms-pins"></div>
      <nav class="ms-places"></nav>
      <details class="ms-panel"><summary></summary><div class="ms-engine"></div></details>
      <div class="ms-help"></div>
      <div class="ms-loading"></div>
    </div>
  `;
  document.body.append(root);
  root.showModal();

  const canvas = root.querySelector<HTMLCanvasElement>('.ms-canvas')!;
  const panel = root.querySelector<HTMLElement>('.ms-engine')!;
  const pinsHost = root.querySelector<HTMLElement>('.ms-pins')!;
  const loadingEl = root.querySelector<HTMLElement>('.ms-loading')!;
  const camBtn = root.querySelector<HTMLButtonElement>('[data-ms="camMode"]')!;
  const reliefBtn = root.querySelector<HTMLButtonElement>('[data-ms="relief"]')!;

  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene();
  scene.background = new T.Color('#bfd2db');
  scene.add(new T.HemisphereLight('#dfeeff', '#9c8c76', 1.1));
  const sun = new T.DirectionalLight('#fff0d4', 1.6);
  sun.position.set(-2000, 2600, -1500);
  scene.add(sun);

  const persp = new T.PerspectiveCamera(44, 1, 15, 22000);
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, -4000, 18000);
  let useOrtho = false;

  // Orbit state around world [x, z]
  const cam = {
    tx: opts.initialCell ? opts.initialCell[0] * 100 + 50 : MODERN_PRESETS[0]!.target[0],
    tz: opts.initialCell ? opts.initialCell[1] * 100 + 50 : MODERN_PRESETS[0]!.target[1],
    dist: MODERN_PRESETS[0]!.dist,
    yaw: MODERN_PRESETS[0]!.yaw,
    pitch: MODERN_PRESETS[0]!.pitch,
  };

  let dataset: ModernDataset | null = null;
  let rig: ModernSceneRig | null = null;
  let reliefMode: ReliefMode = 'real';
  let gradeSeparated = true;
  let showGrid = false;
  let showSlope = false;
  let showBridges = true;
  let showTunnels = true;
  let showBuildings = true;
  let showRail = true;
  let showPins = true;
  let disposed = false;
  let frameId = 0;
  let lastFpsTime = performance.now();
  let frameCount = 0;
  let fps = 0;

  const pinEls = KEY_PINS.map((p) => {
    const el = document.createElement('div');
    el.className = 'ms-pin';
    pinsHost.append(el);
    return { ...p, el };
  });

  /** Every fixed line of text, so the language can change in place. */
  function label(): void {
    const put = (sel: string, en: string, zh: string) => { root.querySelector(sel)!.textContent = tx(en, zh); };
    root.lang = lang === 'zh' ? 'zh-Hans' : 'en';
    put('h2', '2025 · Core Basin 3D', '2025 · 核心盆地三维');
    put('.ms-badge', 'View only · 8,312 buildings', '只看不建 · 8,312 栋建筑');
    put('[data-ms=exit]', '← Main menu', '← 主菜单');
    put('[data-ms=compare100m]', '⇄ Compare same spot in 100m Engine', '⇄ 切到 100m 引擎同位置对比');
    put('[data-ms=lang]', '中文', 'EN');
    put('.ms-help', 'Left-drag pan · Right-drag orbit · Scroll zoom · Click a landmark to jump', '左键拖动平移 · 右键拖动旋转 · 滚轮缩放 · 点击左侧地标跳转');
    put('.ms-panel summary', 'Layers & engine figures', '图层与引擎数据');
    camBtn.textContent = useOrtho ? tx('Camera: Fixed, as in play', '视角：同游戏内固定视角') : tx('Camera: Free Perspective', '视角：自由透视');
    reliefBtn.textContent = reliefMode === 'real' ? tx('Relief: True 1×', '地形：真实 1×')
      : reliefMode === 'engine' ? tx('Relief: Engine 2.4×', '地形：引擎 2.4× 夸张') : tx('Relief: Flat 0m', '地形：完全平坦');
    if (!dataset) loadingEl.textContent = tx('Loading today\'s core basin (8,312 buildings)…', '正在加载今日核心盆地（8,312 栋建筑）…');
    for (const p of pinEls) p.el.textContent = lang === 'zh' ? p.zh : p.en;
    root.querySelector('.ms-places')!.innerHTML = `<h3>${tx('Landmarks', '核心地标')}</h3>${MODERN_PRESETS.map((p) =>
      `<button data-preset="${p.id}">${lang === 'zh' ? p.zh : p.en}</button>`).join('')}`;
    updatePanel();
  }

  function currentCell(): XY {
    return [Math.round(cam.tx / 100), Math.round(cam.tz / 100)];
  }

  function activeCamera(): T.Camera {
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    const ty = reliefHeight(reliefMode)(cam.tx, cam.tz);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    if (useOrtho) {
      const halfH = cam.dist * 0.42;
      const halfW = halfH * (w / h);
      ortho.left = -halfW; ortho.right = halfW; ortho.top = halfH; ortho.bottom = -halfH;
      // Match campaign-three.ts's fixed isometric eye direction [1060, 1560, 2140]
      ortho.position.set(cam.tx + 1060, ty + 1560, cam.tz + 2140);
      ortho.lookAt(cam.tx, ty, cam.tz);
      ortho.updateProjectionMatrix();
      ortho.updateMatrixWorld();
      return ortho;
    }
    persp.aspect = w / h;
    persp.position.set(cam.tx + cam.dist * cp * sy, ty + cam.dist * sp, cam.tz + cam.dist * cp * cy);
    persp.lookAt(cam.tx, ty + 20, cam.tz);
    persp.updateProjectionMatrix();
    persp.updateMatrixWorld();
    return persp;
  }

  function rebuildRig(): void {
    if (!dataset) return;
    if (rig) {
      scene.remove(rig.root);
      rig.dispose();
    }
    rig = buildModernScene(dataset, reliefMode, gradeSeparated);
    rig.layers.buildings.visible = showBuildings;
    rig.layers.roadsBridges.visible = showBridges;
    rig.layers.roadsTunnels.visible = showTunnels;
    rig.layers.rail.visible = showRail;
    rig.layers.grid100.visible = showGrid;
    rig.facadeMat.uniforms.uSlopeHighlight!.value = showSlope ? 1.0 : 0.0;
    scene.add(rig.root);
  }

  function updatePanel(): void {
    if (!dataset) return;
    const a = dataset.audit;
    const [cx, cy] = currentCell();
    const info = renderer.info.render;
    panel.innerHTML = `
      <h3>${tx('Layers', '图层')}</h3>
      <div class="ms-toggles">
        <label><input type="checkbox" data-toggle="grid" ${showGrid ? 'checked' : ''}> ${tx('100m engine cell grid', '叠加当前 100m 引擎网格')}</label>
        <label><input type="checkbox" data-toggle="slope" ${showSlope ? 'checked' : ''}> ${tx('Highlight slope drops (>3m / >6m)', '高亮坡地落差（>3m 黄 / >6m 红）')}</label>
        <label><input type="checkbox" data-toggle="grade" ${gradeSeparated ? 'checked' : ''}> ${tx('3D grade-separated bridges', '三维高架/立交分层（取消即展平）')}</label>
        <label><input type="checkbox" data-toggle="tunnels" ${showTunnels ? 'checked' : ''}> ${tx('Tunnels (cyan underground)', '地下隧道（青色示意）')}</label>
        <label><input type="checkbox" data-toggle="rail" ${showRail ? 'checked' : ''}> ${tx('Rail & metro lines', '铁路与地铁线路')}</label>
        <label><input type="checkbox" data-toggle="buildings" ${showBuildings ? 'checked' : ''}> ${tx('Buildings (8,312)', '现代建筑体块（8,312）')}</label>
        <label><input type="checkbox" data-toggle="pins" ${showPins ? 'checked' : ''}> ${tx('Landmark pins', '地标标注')}</label>
      </div>
      <h3>${tx('Live Renderer Telemetry', '实时渲染指标')}</h3>
      <table class="ms-table">
        <tr><td>${tx('Focus cell', '当前网格')}</td><td data-stat="cell">${cx}, ${cy}</td></tr>
        <tr><td>${tx('Draw calls', 'Draw Calls')}</td><td data-stat="calls">${info.calls}</td></tr>
        <tr><td>${tx('Triangles', '三角形数')}</td><td data-stat="tris">${info.triangles.toLocaleString('en-US')}</td></tr>
        <tr><td>${tx('FPS', '帧率')}</td><td data-stat="fps">${fps}</td></tr>
      </table>
      <h3>${tx('What the 100 m engine cannot hold', '100 m 引擎装不下的部分')}</h3>
      <table class="ms-table">
        <tr><td>${tx('Area covered', '范围')}</td><td>${a.extent.widthKm} × ${a.extent.heightKm} km</td></tr>
        <tr><td>${tx('Buildings / >100m / max', '建筑 / 超百米 / 最高')}</td><td>${a.buildings.total.toLocaleString()} / ${a.buildings.over100m} / ${a.buildings.maxHeightM}m</td></tr>
        <tr><td>${tx('Road density', '路网密度')}</td><td>${a.roads.roadDensityKmPerKm2} km/km²</td></tr>
        <tr class="ms-warn"><td>${tx('Non-orthogonal roads', '非正交/曲线路段占比')}</td><td>${(a.roads.nonOrthogonalShare * 100).toFixed(1)}%</td></tr>
        <tr class="ms-warn"><td>${tx('Bridges / Tunnels', '高架桥 / 隧道')}</td><td>${a.roads.bridgeSegments} (${a.roads.bridgeKm}km) / ${a.roads.tunnelSegments}</td></tr>
        <tr class="ms-warn"><td>${tx('100m road×bldg collisions', '100m 路建同格冲突')}</td><td>${a.hectareCollisions.roadAndBuildingSameCell} / ${a.hectareCollisions.playableCoreCells}</td></tr>
        <tr class="ms-warn"><td>${tx('100m rail×road collisions', '100m 铁公同格冲突')}</td><td>${a.hectareCollisions.railAndRoadSameCell}</td></tr>
        <tr class="ms-warn"><td>${tx('Buildings slope >3m / >6m', '建筑基底落差 >3m / >6m')}</td><td>${a.buildings.slopeDropOver3m} / ${a.buildings.slopeDropOver6m}</td></tr>
      </table>
    `;
  }

  function updateLiveStats(): void {
    const cEl = panel.querySelector('[data-stat="cell"]');
    if (!cEl) return;
    const [cx, cy] = currentCell();
    cEl.textContent = `${cx}, ${cy}`;
    panel.querySelector('[data-stat="calls"]')!.textContent = String(renderer.info.render.calls);
    panel.querySelector('[data-stat="tris"]')!.textContent = renderer.info.render.triangles.toLocaleString('en-US');
    panel.querySelector('[data-stat="fps"]')!.textContent = String(fps);
  }

  const proj = new T.Vector3();
  function updatePins(camera: T.Camera): void {
    pinsHost.style.display = showPins ? '' : 'none';
    if (!showPins) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const hAt = reliefHeight(reliefMode);
    for (const p of pinEls) {
      proj.set(p.wx, hAt(p.wx, p.wz) + p.h + 18, p.wz).project(camera);
      if (proj.z < -1 || proj.z > 1) {
        p.el.style.display = 'none';
      } else {
        p.el.style.display = '';
        p.el.style.left = `${(proj.x * 0.5 + 0.5) * w}px`;
        p.el.style.top = `${(-proj.y * 0.5 + 0.5) * h}px`;
      }
    }
  }

  function resize(): void {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w && h) renderer.setSize(w, h, false);
  }

  function loop(): void {
    if (disposed) return;
    frameId = requestAnimationFrame(loop);
    const camera = activeCamera();
    renderer.render(scene, camera);
    updatePins(camera);
    frameCount++;
    const now = performance.now();
    if (now - lastFpsTime >= 500) {
      fps = Math.round((frameCount * 1000) / (now - lastFpsTime));
      frameCount = 0;
      lastFpsTime = now;
      updateLiveStats();
    }
  }

  // Pointer controls: left-drag pan, right-drag orbit, wheel zoom
  let drag: { btn: number; x: number; y: number } | null = null;
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { btn: e.button, x: e.clientX, y: e.clientY };
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    if (drag.btn === 2 && !useOrtho) {
      cam.yaw -= dx * 0.005;
      cam.pitch = Math.max(0.18, Math.min(1.42, cam.pitch + dy * 0.005));
    } else {
      const scale = cam.dist / Math.max(400, canvas.clientHeight);
      const yaw = useOrtho ? Math.atan2(1060, 2140) : cam.yaw;
      const rightX = Math.cos(yaw), rightZ = -Math.sin(yaw);
      const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw);
      cam.tx -= (dx * rightX - dy * fwdX) * scale;
      cam.tz -= (dx * rightZ - dy * fwdZ) * scale;
    }
  });
  const endDrag = () => { drag = null; canvas.classList.remove('dragging'); };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    cam.dist = Math.max(180, Math.min(9500, cam.dist * Math.exp(e.deltaY * 0.0012)));
  }, { passive: false });

  function close(): void {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frameId);
    ro.disconnect();
    rig?.dispose();
    renderer.dispose();
    root.close();
    root.remove();
  }

  root.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-ms], [data-preset]');
    if (!btn) return;
    if (btn.dataset.preset) {
      const p = MODERN_PRESETS.find((x) => x.id === btn.dataset.preset);
      if (p) {
        cam.tx = p.target[0]; cam.tz = p.target[1];
        cam.dist = p.dist; cam.yaw = p.yaw; cam.pitch = p.pitch;
      }
      return;
    }
    switch (btn.dataset.ms) {
      case 'exit': close(); break;
      case 'compare100m': {
        const cell = currentCell();
        close();
        onCompare100m(cell);
        break;
      }
      case 'camMode':
        useOrtho = !useOrtho;
        camBtn.setAttribute('aria-pressed', String(useOrtho));
        label();
        break;
      case 'lang':
        lang = lang === 'zh' ? 'en' : 'zh';
        label();
        opts.onLang(lang);
        break;
      case 'relief':
        reliefMode = reliefMode === 'real' ? 'engine' : reliefMode === 'engine' ? 'flat' : 'real';
        label();
        rebuildRig();
        break;
    }
  });

  root.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (!input.dataset.toggle || !rig) return;
    switch (input.dataset.toggle) {
      case 'grid': showGrid = input.checked; rig.layers.grid100.visible = showGrid; break;
      case 'slope': showSlope = input.checked; rig.facadeMat.uniforms.uSlopeHighlight!.value = showSlope ? 1.0 : 0.0; break;
      case 'grade': gradeSeparated = input.checked; rebuildRig(); break;
      case 'tunnels': showTunnels = input.checked; rig.layers.roadsTunnels.visible = showTunnels; break;
      case 'rail': showRail = input.checked; rig.layers.rail.visible = showRail; break;
      case 'buildings': showBuildings = input.checked; rig.layers.buildings.visible = showBuildings; break;
      case 'pins': showPins = input.checked; break;
    }
  });
  root.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

  label();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  void fetch(modernDatasetUrl)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<ModernDataset>;
    })
    .then((d) => {
      if (disposed) return;
      dataset = d;
      rebuildRig();
      loadingEl.remove();
      updatePanel();
      loop();
    })
    .catch((err) => {
      loadingEl.textContent = `Failed to load modern core-basin dataset: ${err instanceof Error ? err.message : String(err)}`;
    });
}
