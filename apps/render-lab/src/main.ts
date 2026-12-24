import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createProceduralTextures } from './textures';
import { createStyleKit, type ArtStyle, type StyleKit } from './materials';
import { buildDemoScene, type DemoSceneState } from './sceneBuilder';

type CameraPreset = 'rooftop' | 'yumin' | 'aerial';

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number]; fov: number }> = {
  // Echoes the Jan 1984 Guoshang rooftop photograph looking across to Guomao & Luohu
  rooftop: {
    pos: [24.0, 41.8, 17.5],
    target: [-10.0, 21.0, -56.0],
    fov: 54,
  },
  // Focused eye-level / low-balcony viewpoint over Yumin Village & its fishponds
  yumin: {
    pos: [-146, 17.5, 62],
    target: [-104, 5.0, 12],
    fov: 44,
  },
  // High aerial viewpoint showing how Luohu & Yumin sit inside the terrain basin
  aerial: {
    pos: [98, 122, 145],
    target: [-35, 10, -45],
    fov: 44,
  },
};

const appEl = document.getElementById('app')!;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
appEl.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.5, 1600);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.495;
controls.maxDistance = 420;

// Lighting rig (updated per art style)
const hemiLight = new THREE.HemisphereLight(0xdde5e8, 0x7c6a58, 1.05);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff3de, 2.1);
sunLight.position.set(110, 145, 75);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 20;
sunLight.shadow.camera.far = 480;
const d = 175;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const textures = createProceduralTextures();

const params = new URLSearchParams(window.location.search);
const styleParam = params.get('style');
let currentStyle: ArtStyle =
  styleParam === 'realism' ? 'realism' : styleParam === 'maquette' ? 'maquette' : 'hybrid';
let currentCam: CameraPreset =
  params.get('cam') === 'yumin' ? 'yumin' : params.get('cam') === 'aerial' ? 'aerial' : 'rooftop';
if (params.get('hud') === '0') {
  const hud = document.getElementById('hud');
  if (hud) hud.style.display = 'none';
}

const demoState: DemoSceneState = {
  guomaoProgress: 0.62,
  stalled: false,
  villageDensity: 0.45,
  year1979: false,
};

let activeKit: StyleKit | null = null;
let activeWorld: THREE.Group | null = null;

function disposeGroup(group: THREE.Object3D): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      obj.geometry.dispose();
      if (obj instanceof THREE.LineSegments && obj.material instanceof THREE.Material) {
        obj.material.dispose();
      }
    }
  });
}

function rebuildScene(): void {
  if (activeWorld) {
    scene.remove(activeWorld);
    disposeGroup(activeWorld);
    activeWorld = null;
  }
  if (activeKit) {
    activeKit.dispose();
    activeKit = null;
  }

  activeKit = createStyleKit(currentStyle, textures);
  hemiLight.color.setHex(activeKit.hemiSky);
  hemiLight.groundColor.setHex(activeKit.hemiGround);
  hemiLight.intensity = activeKit.hemiIntensity;
  sunLight.color.setHex(activeKit.sunColor);
  sunLight.intensity = activeKit.sunIntensity;

  activeWorld = buildDemoScene(scene, activeKit, demoState);
  scene.add(activeWorld);
  updateUI();
}

function applyCamera(preset: CameraPreset): void {
  currentCam = preset;
  const p = CAMERA_PRESETS[preset];
  camera.fov = p.fov;
  camera.updateProjectionMatrix();
  camera.position.set(p.pos[0], p.pos[1], p.pos[2]);
  controls.target.set(p.target[0], p.target[1], p.target[2]);
  controls.update();
  updateUI();
}

// UI wiring
const btnRealism = document.getElementById('btn-style-realism')!;
const btnMaquette = document.getElementById('btn-style-maquette')!;
const btnHybrid = document.getElementById('btn-style-hybrid')!;
const btnRooftop = document.getElementById('btn-cam-rooftop')!;
const btnYumin = document.getElementById('btn-cam-yumin')!;
const btnAerial = document.getElementById('btn-cam-aerial')!;
const slProgress = document.getElementById('sl-progress') as HTMLInputElement;
const valProgress = document.getElementById('val-progress')!;
const slVillage = document.getElementById('sl-village') as HTMLInputElement;
const valVillage = document.getElementById('val-village')!;
const btn1979 = document.getElementById('btn-preset-1979')!;
const btn1984 = document.getElementById('btn-preset-1984')!;
const btnStalled = document.getElementById('btn-preset-stalled')!;
const badgeTitle = document.getElementById('badge-title')!;
const badgeZh = document.getElementById('badge-zh')!;
const hudEl = document.getElementById('hud')!;

function updateUI(): void {
  btnRealism.classList.toggle('active', currentStyle === 'realism');
  btnMaquette.classList.toggle('active', currentStyle === 'maquette');
  btnHybrid.classList.toggle('active', currentStyle === 'hybrid');
  btnRooftop.classList.toggle('active', currentCam === 'rooftop');
  btnYumin.classList.toggle('active', currentCam === 'yumin');
  btnAerial.classList.toggle('active', currentCam === 'aerial');

  btn1979.classList.toggle('active', demoState.year1979);
  btn1984.classList.toggle('active', !demoState.year1979 && !demoState.stalled);
  btnStalled.classList.toggle('active', !demoState.year1979 && demoState.stalled);

  slProgress.value = String(Math.round(demoState.guomaoProgress * 100));
  valProgress.textContent = demoState.year1979
    ? 'Not started'
    : demoState.stalled
      ? `${Math.round(demoState.guomaoProgress * 100)}% (Stalled)`
      : `${Math.round(demoState.guomaoProgress * 100)}%`;

  slVillage.value = String(Math.round(demoState.villageDensity * 100));
  valVillage.textContent = `${Math.round(demoState.villageDensity * 100)}%`;

  if (currentStyle === 'realism') {
    badgeTitle.textContent = 'Sample A · Restrained Stylized Realism';
    badgeZh.textContent = '克制写实风格';
  } else if (currentStyle === 'maquette') {
    badgeTitle.textContent = 'Sample B · Stylized Low-Poly / Maquette';
    badgeZh.textContent = '低多边形沙盘模型风格';
  } else {
    badgeTitle.textContent = 'Sample C · Hybrid (Illustrated Maquette)';
    badgeZh.textContent = '混合风格 · 建筑沙盘与手绘立面';
  }
}

btnRealism.addEventListener('click', () => {
  currentStyle = 'realism';
  rebuildScene();
});
btnMaquette.addEventListener('click', () => {
  currentStyle = 'maquette';
  rebuildScene();
});
btnHybrid.addEventListener('click', () => {
  currentStyle = 'hybrid';
  rebuildScene();
});
btnRooftop.addEventListener('click', () => applyCamera('rooftop'));
btnYumin.addEventListener('click', () => applyCamera('yumin'));
btnAerial.addEventListener('click', () => applyCamera('aerial'));

slProgress.addEventListener('input', () => {
  demoState.year1979 = false;
  demoState.guomaoProgress = Number(slProgress.value) / 100;
  rebuildScene();
});
slVillage.addEventListener('input', () => {
  demoState.villageDensity = Number(slVillage.value) / 100;
  rebuildScene();
});

btn1979.addEventListener('click', () => {
  demoState.year1979 = true;
  demoState.stalled = false;
  demoState.guomaoProgress = 0;
  demoState.villageDensity = 0.08;
  rebuildScene();
});
btn1984.addEventListener('click', () => {
  demoState.year1979 = false;
  demoState.stalled = false;
  demoState.guomaoProgress = 0.62;
  demoState.villageDensity = 0.45;
  rebuildScene();
});
btnStalled.addEventListener('click', () => {
  demoState.year1979 = false;
  demoState.stalled = true;
  demoState.guomaoProgress = 0.38;
  demoState.villageDensity = 0.85;
  rebuildScene();
});

window.addEventListener('keydown', (e) => {
  if (e.key === '1') {
    currentStyle = 'realism';
    rebuildScene();
  } else if (e.key === '2') {
    currentStyle = 'maquette';
    rebuildScene();
  } else if (e.key === '3') {
    currentStyle = 'hybrid';
    rebuildScene();
  } else if (e.key === 'h' || e.key === 'H') {
    hudEl.style.display = hudEl.style.display === 'none' ? 'block' : 'none';
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

rebuildScene();
applyCamera(currentCam);

function animate(): void {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
