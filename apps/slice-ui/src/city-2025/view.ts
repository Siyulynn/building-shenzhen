/// <reference types="vite/client" />
/**
 * 2025 · Luohu to Shekou: today's city to look at, not to build in (docs/design/systems/city-2025.md). It shares the
 * campaign's coordinates and nothing else. Districts load nearest first, so the view opens before the far ones arrive.
 */
import * as T from 'three';
import type { Lang } from '../lang.js';
import type { XY } from '../tools.js';
import { contains, readDistrict, readGround, readRoads, type AreaLimits, type BaseFile, type Building, type CityIndex, type DistrictFile, type Ground, type Point } from './data.js';
import { buildLandmarks, LANDMARKS, replaced } from './landmarks.js';
import { PLACES, TAGS } from './places.js';
import { buildDistrict, buildGrid, buildGround, buildRoads, buildSheets, discard, facade, footing, thin, type BuildingGroup, type RoadLayers } from './scene.js';
import './view.css';

const FILES = import.meta.glob('../../public/city-2025/*.json', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const fileOf = (name: string) => FILES[`../../public/city-2025/${name}.json`]!;
async function read<R>(name: string): Promise<R> {
  const r = await fetch(fileOf(name));
  if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
  return r.json() as Promise<R>;
}

/** The squares the 100 m comparison city covers; elsewhere it has nothing to show. */
const ENGINE = { x0: 334, x1: 428, y0: 313, y1: 395 };
type Layer = 'buildings' | 'roads' | 'under' | 'tags' | 'guess' | 'grid';

export interface CityOptions {
  lang: Lang;
  initialCell?: XY;
  onLang(lang: Lang): void;
  onCompare100m(cell: XY): void;
}

export function openCity2025(opts: CityOptions): void {
  let lang = opts.lang;
  const tx = (en: string, zh: string) => (lang === 'zh' ? zh : en);
  const root = document.createElement('dialog');
  root.className = 'city-2025';
  root.innerHTML = `
    <div class="ms-head"><button data-ms="exit"></button><h2></h2><span class="ms-badge"></span>
      <button class="go" data-ms="engine"></button><button data-ms="lang"></button></div>
    <div class="ms-main"><canvas class="ms-canvas"></canvas><div class="ms-pins"></div><nav class="ms-places"></nav>
      <div class="ms-panel"><div data-part="area"></div><div data-part="layers"></div></div>
      <div class="ms-pick" hidden></div><div class="ms-help"></div><div class="ms-credit"></div><div class="ms-loading"></div></div>`;
  document.body.append(root);
  root.showModal();
  const $ = <E extends HTMLElement>(sel: string) => root.querySelector<E>(sel)!;
  const canvas = $<HTMLCanvasElement>('.ms-canvas');

  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(), sky = new T.Color('#cfdde4');
  scene.background = sky;
  scene.fog = new T.Fog(sky, 2400, 16000);
  scene.add(new T.HemisphereLight('#eef5fb', '#a89c86', 1.9));
  const sun = new T.DirectionalLight('#ffeccc', 1.7);
  sun.position.set(-.5, .72, .48);
  scene.add(sun);
  const camera = new T.PerspectiveCamera(42, 1, 5, 40000), material = facade();

  const first = PLACES.find((p) => p.id === (opts.initialCell ? 'luohu' : 'futian'))!;
  const cam = { x: first.at[0], z: first.at[1], dist: first.dist, yaw: first.yaw, pitch: first.pitch };
  if (opts.initialCell) { cam.x = opts.initialCell[0] * 100; cam.z = opts.initialCell[1] * 100; }

  let index: CityIndex | undefined, ground: Ground | undefined, roads: RoadLayers | undefined, grid: T.LineSegments | undefined;
  let districtsIn = 0, frame = 0, closed = false, dirty = true, areaShown = -1, failed: string | undefined;
  const on: Record<Layer, boolean> = { buildings: true, roads: true, under: false, tags: true, guess: false, grid: false };
  const groups: BuildingGroup[] = [], bins = new Map<number, Building[]>(), all: Building[] = [];
  let landmarks: T.Object3D | undefined;
  const tags = TAGS.map((t) => { const el = document.createElement('div'); el.className = 'ms-pin'; $('.ms-pins').append(el); return { ...t, el }; });

  const cell = (): XY => [Math.round(cam.x / 100), Math.round(cam.z / 100)];
  const inEngine = () => { const [x, y] = cell(); return x >= ENGINE.x0 && x <= ENGINE.x1 && y >= ENGINE.y0 && y <= ENGINE.y1; };
  const nearest = (): AreaLimits | undefined => {
    if (!index) return undefined;
    const d = [...index.districts].sort((a, b) => Math.hypot(a.at[0] - cam.x, a.at[1] - cam.z) - Math.hypot(b.at[0] - cam.x, b.at[1] - cam.z))[0]!;
    return index.limits.find((l) => l.id === d.id);
  };

  /** Every line of text, so the language can change in place. */
  function label(): void {
    const put = (sel: string, en: string, zh: string) => { $(sel).textContent = tx(en, zh); };
    root.lang = lang === 'zh' ? 'zh-Hans' : 'en';
    put('h2', '2025 · Luohu to Shekou', '2025 · 从罗湖到蛇口');
    put('.ms-badge', `View only${index ? ` · ${index.buildings.toLocaleString('en-US')} buildings` : ''}`, `只看不建${index ? ` · ${index.buildings.toLocaleString('en-US')} 栋建筑` : ''}`);
    put('[data-ms=exit]', '← Main menu', '← 主菜单');
    put('[data-ms=engine]', 'See this spot in the game\'s style', '用游戏画面看此处');
    put('[data-ms=lang]', '中文', 'EN');
    put('.ms-help', 'Drag to move · right-drag to turn · scroll to zoom · click a building for its height', '左键拖动平移 · 右键拖动旋转 · 滚轮缩放 · 点击建筑看高度');
    put('.ms-credit', '© OpenStreetMap contributors (ODbL) · Overture Maps · building outlines: Shi et al. 2023 (CC BY 4.0) · relief: Copernicus DEM © DLR, Airbus, ESA',
      '© OpenStreetMap 贡献者（ODbL）· Overture Maps · 建筑轮廓：Shi 等 2023（CC BY 4.0）· 地形：Copernicus DEM © DLR、Airbus、ESA');
    for (const t of tags) t.el.textContent = lang === 'zh' ? t.zh : t.en;
    $('.ms-places').innerHTML = `<h3>${tx('Places', '地点')}</h3>${PLACES.map((p) => `<button data-place="${p.id}">${lang === 'zh' ? p.zh : p.en}</button>`).join('')}`;
    const box = (id: Layer, en: string, zh: string) => `<label><input type="checkbox" data-layer="${id}" ${on[id] ? 'checked' : ''}> ${tx(en, zh)}</label>`;
    $('[data-part=layers]').innerHTML = `<h3>${tx('Show', '显示')}</h3><div class="ms-toggles">${[
      box('buildings', 'Buildings', '建筑'), box('roads', 'Roads and rail', '道路与铁路'), box('under', 'Tunnels and metro', '隧道与地铁'), box('tags', 'Names', '名称'),
      box('guess', 'Which heights are guesses', '哪些高度是估计'), box('grid', 'The game\'s 100 m squares', '游戏的100米方格'),
    ].join('')}</div><p class="ms-key" ${on.guess ? '' : 'hidden'}><i class="known"></i>${tx('on the map', '地图有记录')} <i class="guess"></i>${tx('a guess', '估计')}</p>`;
    areaShown = -1;
    $('.ms-pick').hidden = true;
    loading();
    dirty = true;
  }

  function loading(): void {
    const el = $('.ms-loading'), total = index?.districts.length ?? 0;
    el.hidden = !failed && !!index && districtsIn === total;
    el.classList.toggle('small', !!ground && !failed);
    el.textContent = failed ? tx(`The 2025 city could not load: ${failed}`, `2025 城市加载失败：${failed}`)
      : ground ? tx(`Loading districts ${districtsIn} / ${total}`, `正在加载片区 ${districtsIn} / ${total}`) : tx('Loading the 2025 city…', '正在加载2025城市…');
  }

  /** How much of the area under the camera is built today. The same figures check the earlier cities (city-2025.md §5). */
  function areaPanel(): void {
    const a = nearest();
    const go = $<HTMLButtonElement>('[data-ms=engine]');
    go.disabled = !inEngine();
    go.title = go.disabled ? tx('The game\'s version covers Luohu and Shangbu only for now', '游戏画面版目前只覆盖罗湖与上步一带') : '';
    if (!a || a.id === areaShown) return;
    areaShown = a.id;
    const row = (en: string, zh: string, v: string) => `<tr><td>${tx(en, zh)}</td><td>${v}</td></tr>`, pct = (v: number) => `${Math.round(v * 100)}%`;
    $('[data-part=area]').innerHTML = `<h3>${lang === 'zh' ? a.name.zh : a.name.en}</h3><table class="ms-table">
      ${row('Dry land', '陆地面积', `${(a.land_ha / 100).toFixed(1)} km²`)}${row('Buildings', '建筑', a.buildings.toLocaleString('en-US'))}
      ${row('Under buildings', '建筑占地', pct(a.under_buildings))}${row('Under main roads', '主要道路占地', pct(a.under_main_roads))}
      ${row('Parks and woods', '公园与林地', pct(a.green))}${row('Heights on the map', '有高度记录', pct(a.measured_heights / a.buildings))}</table>`;
  }

  function place(): void {
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight), y = ground?.at(cam.x, cam.z) ?? 0;
    camera.aspect = w / h;
    camera.near = Math.max(3, cam.dist * .02);
    camera.position.set(cam.x + cam.dist * Math.cos(cam.pitch) * Math.sin(cam.yaw), y + cam.dist * Math.sin(cam.pitch), cam.z + cam.dist * Math.cos(cam.pitch) * Math.cos(cam.yaw));
    const floor = (ground?.at(camera.position.x, camera.position.z) ?? 0) + 25;
    if (camera.position.y < floor) camera.position.y = floor;
    camera.lookAt(cam.x, y + 30, cam.z);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const fogFar = Math.max(16000, cam.dist * 2.6);
    (scene.fog as T.Fog).near = fogFar * .15; (scene.fog as T.Fog).far = fogFar;
    material.uniforms.uFogFar!.value = fogFar;
    for (const g of groups) thin(g, camera.position);
  }

  const at = new T.Vector3();
  function placeTags(): void {
    const w = canvas.clientWidth, h = canvas.clientHeight, taken: [number, number, number][] = [];
    $('.ms-pins').hidden = !on.tags;
    if (!on.tags || !ground) return;
    for (const t of tags) {
      at.set(t.at[0], ground.at(t.at[0], t.at[1]) + t.h + 15, t.at[1]);
      const d = at.distanceTo(camera.position);
      at.project(camera);
      const x = (at.x * .5 + .5) * w, y = (-at.y * .5 + .5) * h, half = 14 + (t.el.textContent?.length ?? 0) * (lang === 'zh' ? 7 : 4);
      const show = at.z < 1 && y > 84 && Math.abs(at.x) < 1.05 && Math.abs(at.y) < 1.05 && d < (t.far ? 30000 : 6500) && !taken.some(([a, b, c]) => Math.abs(a - x) < c + half && Math.abs(b - y) < 22);
      t.el.hidden = !show;
      if (!show) continue;
      taken.push([x, y, half]);
      t.el.style.left = `${x}px`; t.el.style.top = `${y}px`;
    }
  }

  /** Draws only when something moved, so an idle view costs nothing. */
  function loop(): void {
    if (closed) return;
    frame = requestAnimationFrame(loop);
    if (!dirty) return;
    dirty = false;
    place();
    renderer.render(scene, camera);
    placeTags();
    areaPanel();
  }

  function apply(): void {
    for (const g of groups) g.visible = on.buildings;
    if (landmarks) landmarks.visible = on.buildings;
    if (roads) { roads.ground.visible = roads.raised.visible = roads.rail.visible = on.roads; roads.under.visible = on.under; }
    material.uniforms.uGuess!.value = on.guess ? 1 : 0;
    if (grid) { scene.remove(grid); discard(grid); grid = undefined; }
    if (on.grid && ground) { grid = buildGrid(ground, [cam.x, cam.z]); scene.add(grid); }
    dirty = true;
  }

  // ---- which building is under the pointer ----
  const binOf = (x: number, z: number) => Math.floor(z / 100) * 10000 + Math.floor(x / 100);
  function remember(list: readonly Building[]): void {
    for (const b of list) {
      all.push(b);
      const xs = b.ring.map((p) => p[0]), zs = b.ring.map((p) => p[1]);
      for (let z = Math.floor(Math.min(...zs) / 100); z <= Math.floor(Math.max(...zs) / 100); z++) for (let x = Math.floor(Math.min(...xs) / 100); x <= Math.floor(Math.max(...xs) / 100); x++) {
        const k = z * 10000 + x, bin = bins.get(k);
        if (bin) bin.push(b); else bins.set(k, [b]);
      }
    }
  }
  function pick(px: number, py: number): Building | undefined {
    const box = canvas.getBoundingClientRect(), ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((px - box.left) / box.width * 2 - 1, 1 - (py - box.top) / box.height * 2), camera);
    const { origin: o, direction: d } = ray.ray, step = 3;
    const start = d.y < 0 ? Math.max(0, (o.y - 640) / -d.y) : 0;
    for (let t = start; t < start + 12000; t += step) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      if (y < ground!.at(x, z)) return undefined;
      for (const b of bins.get(binOf(x, z)) ?? []) {
        if (!contains(b.ring, x, z)) continue;
        const { mid } = footing(b.ring, ground!);
        if (y <= mid + b.top && y >= mid + b.foot - 3) return b;
      }
    }
    return undefined;
  }
  function showPick(b: Building | undefined, x: number, y: number): void {
    const el = $('.ms-pick'), box = canvas.getBoundingClientRect();
    el.hidden = !b;
    if (!b) return;
    const kinds: [string, string][] = [['Tall tower', '超高层'], ['Offices or shops', '办公或商业'], ['Homes', '住宅'], ['Urban village', '城中村'], ['Factory or warehouse', '厂房或仓库'], ['Public building', '公共建筑']];
    const mark = LANDMARKS.find((m) => contains(b.ring, m.at[0], m.at[1])), whole = b.name ? all.filter((q) => q.name?.zh === b.name!.zh && Math.hypot(q.ring[0]![0] - b.ring[0]![0], q.ring[0]![1] - b.ring[0]![1]) < 150) : [b];
    const top = Math.round(mark?.top ?? Math.max(...whole.map((q) => q.top)));   // a tower comes in parts
    const title = document.createElement('b'), line = document.createElement('span');
    title.textContent = (mark ?? b.name)?.[lang] ?? tx(...kinds[b.kind]!);
    line.textContent = b.guessed && !mark ? tx(`about ${top} m, a guess`, `约 ${top} 米（估计）`) : tx(`${top} m`, `${top} 米`);
    el.replaceChildren(title, line);
    el.style.left = `${Math.min(x - box.left + 12, box.width - 220)}px`; el.style.top = `${y - box.top + 12}px`;
  }

  // ---- pointer and keys ----
  let drag: { turn: boolean; x: number; y: number; moved: number } | null = null;
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { turn: e.button === 2 || e.shiftKey, x: e.clientX, y: e.clientY, moved: 0 };
    canvas.classList.add('dragging');
    $('.ms-pick').hidden = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.turn) { cam.yaw -= dx * .005; cam.pitch = Math.max(.12, Math.min(1.5, cam.pitch + dy * .005)); } else slide(-dx, -dy);
    dirty = true;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (drag && !drag.turn && drag.moved < 5 && ground) showPick(pick(e.clientX, e.clientY), e.clientX, e.clientY);
    drag = null; canvas.classList.remove('dragging');
  });
  canvas.addEventListener('pointercancel', () => { drag = null; canvas.classList.remove('dragging'); });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * .0012)); }, { passive: false });
  function zoom(by: number): void { cam.dist = Math.max(180, Math.min(26000, cam.dist * by)); $('.ms-pick').hidden = true; dirty = true; }
  function slide(right: number, down: number): void {
    const s = cam.dist * .78 / Math.max(300, canvas.clientHeight), c = Math.cos(cam.yaw), n = Math.sin(cam.yaw), g = index?.grid;
    cam.x += (right * c + down * n) * s; cam.z += (-right * n + down * c) * s;
    if (g) { cam.x = Math.max(100 * g.x, Math.min(100 * (g.x + g.w - 1), cam.x)); cam.z = Math.max(100 * g.z, Math.min(100 * (g.z + g.h - 1), cam.z)); }
    dirty = true;
  }
  root.addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    const move: Record<string, [number, number]> = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] };
    const by = move[e.key];
    if (by) slide(...by);
    else if (e.key === '+' || e.key === '=') zoom(.85);
    else if (e.key === '-') zoom(1.18);
    else if (e.key === 'q' || e.key === 'e') { cam.yaw += e.key === 'q' ? .12 : -.12; dirty = true; } else return;
    e.preventDefault();
  });

  function close(): void {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    watch.disconnect();
    discard(scene);
    renderer.dispose();
    root.close();
    root.remove();
  }
  root.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-ms], [data-place]');
    const p = b && PLACES.find((q) => q.id === b.dataset.place);
    if (p) { Object.assign(cam, { x: p.at[0], z: p.at[1], dist: p.dist, yaw: p.yaw, pitch: p.pitch }); $('.ms-pick').hidden = true; dirty = true; }
    if (b?.dataset.ms === 'exit') close();
    if (b?.dataset.ms === 'lang') { lang = lang === 'zh' ? 'en' : 'zh'; label(); opts.onLang(lang); }
    if (b?.dataset.ms === 'engine') { const c = cell(); close(); opts.onCompare100m(c); }
  });
  root.addEventListener('change', (e) => {
    const box = e.target as HTMLInputElement, id = box.dataset.layer as Layer | undefined;
    if (!id) return;
    on[id] = box.checked;
    $('.ms-key').hidden = !on.guess;
    apply();
  });

  const watch = new ResizeObserver(() => {
    if (canvas.clientWidth && canvas.clientHeight) renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    dirty = true;
  });
  watch.observe(canvas);

  async function load(): Promise<void> {
    const [i, base] = await Promise.all([read<CityIndex>('index'), read<BaseFile>('base')]);
    if (closed) return;
    index = i;
    const g = ground = readGround(i.grid, base.relief);
    scene.add(buildGround(g), buildSheets(base, g));
    roads = buildRoads(readRoads(base.roads), g);
    scene.add(roads.ground, roads.raised, roads.rail, roads.under);
    landmarks = buildLandmarks(g, material);
    scene.add(landmarks);
    apply(); label();
    const far = (at: Point) => Math.hypot(at[0] - cam.x, at[1] - cam.z);
    for (const left = [...i.districts]; left.length && !closed;) {
      left.sort((a, b) => far(b.at) - far(a.at));           // the nearest to wherever the camera is by now
      const list = readDistrict(await read<DistrictFile>(`district-${left.pop()!.id}`));
      if (closed) return;
      const group = buildDistrict(list.filter((b) => !replaced(b)), g, material);
      groups.push(group); scene.add(group);
      remember(list);
      districtsIn++;
      apply(); loading();
      await new Promise((r) => setTimeout(r));              // let a frame through
    }
  }

  label();
  loop();
  load().catch((error: unknown) => { console.error(error); failed = error instanceof Error ? error.message : String(error); loading(); });
}
