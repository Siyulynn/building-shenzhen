import * as THREE from 'three';
import type { StyleKit } from './materials';

export interface DemoSceneState {
  guomaoProgress: number; // 0..1
  stalled: boolean;
  villageDensity: number; // 0..1
  year1979: boolean;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function addWithEdges(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  kit: StyleKit,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);

  if (kit.useEdgeLines) {
    const edges = new THREE.EdgesGeometry(geo, 28);
    const lineMat = new THREE.LineBasicMaterial({
      color: kit.edgeColor,
      transparent: true,
      opacity: kit.edgeOpacity,
    });
    const line = new THREE.LineSegments(edges, lineMat);
    mesh.add(line);
  }
  return mesh;
}

function buildSkyDome(kit: StyleKit): THREE.Mesh {
  const geo = new THREE.SphereGeometry(900, 24, 16);
  const pos = geo.attributes.position;
  if (!pos) throw new Error('Missing sky geometry positions');
  const colors: number[] = [];
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp((y + 120) / 680, 0, 1);
    c.copy(kit.skyBottom).lerp(kit.skyTop, Math.pow(t, 0.75));
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide,
    fog: false,
  });
  return new THREE.Mesh(geo, mat);
}

function buildTerrainAndHills(root: THREE.Group, kit: StyleKit): void {
  // Base ground plane (local high-res patch)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100), kit.materials.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  root.add(ground);

  // Subtle maquette grid lines on the ground plane
  if (kit.style === 'maquette' || kit.style === 'hybrid') {
    const grid = new THREE.GridHelper(900, 36, 0xbab1a0, 0xd1c9b8);
    grid.position.y = 0.04;
    const gm = grid.material as THREE.Material;
    gm.transparent = true;
    gm.opacity = kit.style === 'maquette' ? 0.32 : 0.16;
    root.add(grid);
  }

  // Main Luohu corridor road (runs along Z from +80 to -320, slightly angled)
  const roadGroup = new THREE.Group();
  roadGroup.position.set(2, 0.08, -80);

  // Dusty paved lane (east side, closer to Guoshang)
  const paved = new THREE.Mesh(new THREE.PlaneGeometry(14, 420), kit.materials.road);
  paved.rotation.x = -Math.PI / 2;
  paved.position.set(5, 0.02, 0);
  paved.receiveShadow = true;
  roadGroup.add(paved);

  // Wide red-earth road-widening & construction strip (west side, directly under Guomao)
  const redStrip = new THREE.Mesh(new THREE.PlaneGeometry(24, 420), kit.materials.redEarth);
  redStrip.rotation.x = -Math.PI / 2;
  redStrip.position.set(-13, 0.01, 0);
  redStrip.receiveShadow = true;
  roadGroup.add(redStrip);

  // Cross road heading toward Yumin Village / Luohu station
  const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(260, 12), kit.materials.road);
  crossRoad.rotation.x = -Math.PI / 2;
  crossRoad.position.set(-40, 0.03, -68);
  crossRoad.receiveShadow = true;
  roadGroup.add(crossRoad);

  root.add(roadGroup);

  // Shenzhen River strip on the south/west edge near Yumin Village
  const river = new THREE.Mesh(new THREE.PlaneGeometry(520, 38), kit.materials.water);
  river.rotation.x = -Math.PI / 2;
  river.rotation.z = 0.14;
  river.position.set(-140, 0.06, 98);
  river.receiveShadow = true;
  root.add(river);

  // Distant coastal hills (Wutong / Luohu north-east & HK border ridges)
  const hillSpecs = [
    { x: -240, z: -360, r: 170, h: 68, mat: kit.materials.hillsMid },
    { x: -40, z: -420, r: 220, h: 95, mat: kit.materials.hillsFar },
    { x: 210, z: -380, r: 240, h: 125, mat: kit.materials.hillsFar },
    { x: 350, z: -200, r: 190, h: 88, mat: kit.materials.hillsMid },
    { x: -340, z: -180, r: 165, h: 58, mat: kit.materials.hillsFar },
    { x: -210, z: 240, r: 210, h: 74, mat: kit.materials.hillsFar },
    { x: 110, z: 290, r: 240, h: 85, mat: kit.materials.hillsFar },
  ];

  for (const h of hillSpecs) {
    if (kit.style === 'maquette' || kit.style === 'hybrid') {
      // Stepped architectural contour hills!
      const layers = kit.style === 'hybrid' ? 6 : 5;
      for (let i = 0; i < layers; i++) {
        const frac = 1 - i / layers;
        const lh = h.h / layers;
        const geo = new THREE.CylinderGeometry(h.r * frac * 0.8, h.r * frac, lh, kit.style === 'hybrid' ? 14 : 10);
        const m = addWithEdges(root, geo, h.mat, kit, false, true);
        m.position.set(h.x, i * lh + lh * 0.5 - 1, h.z);
        m.scale.set(1.3, 1, 0.85);
      }
    } else {
      const geo = new THREE.ConeGeometry(h.r, h.h, 14, 3);
      const pos = geo.attributes.position;
      if (pos) {
        for (let i = 0; i < pos.count; i++) {
          const y = pos.getY(i);
          if (y > h.h * 0.28) pos.setY(i, h.h * 0.28 + (y - h.h * 0.28) * 0.35);
        }
        geo.computeVertexNormals();
      }
      const mesh = new THREE.Mesh(geo, h.mat);
      mesh.position.set(h.x, h.h * 0.34, h.z);
      mesh.scale.set(1.45, 1, 0.85);
      mesh.receiveShadow = true;
      root.add(mesh);
    }
  }
}

function buildGuoshangTerrace(root: THREE.Group, kit: StyleKit, state: DemoSceneState): void {
  if (state.year1979) return;
  // Foreground right rooftop terrace (camera stands here at ~y=38)
  const g = new THREE.Group();
  g.position.set(27, 0, -2);

  // Main building body beneath the terrace
  const body = addWithEdges(g, new THREE.BoxGeometry(22, 36, 76), kit.materials.beigePodium, kit);
  body.position.set(6, 18, 0);

  // Rooftop tiled deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(16, 0.6, 74), kit.materials.terrazzoFloor);
  deck.position.set(3, 36.3, 0);
  deck.receiveShadow = true;
  g.add(deck);

  // West-facing parapet wall (receding along the right side of the reference photo)
  const parapet = addWithEdges(g, new THREE.BoxGeometry(0.95, 1.05, 74), kit.materials.beigePodium, kit);
  parapet.position.set(-4.5, 37.0, 0);

  // Protruding stepped vertical architectural bays along Guoshang's west face (visible in photo)
  for (let i = 0; i < 4; i++) {
    const bay = addWithEdges(g, new THREE.BoxGeometry(3.2, 35.6, 5.2), kit.materials.beigePodium, kit);
    bay.position.set(-6.2, 18.2, -10 - i * 15);
  }

  root.add(g);
}

function buildTowerCrane(
  parent: THREE.Object3D,
  kit: StyleKit,
  mastHeight: number,
  jibYaw: number
): void {
  const crane = new THREE.Group();

  // Mast lattice (stylized modular steel sections)
  const mast = addWithEdges(
    crane,
    new THREE.BoxGeometry(1.8, mastHeight, 1.8),
    kit.materials.craneSteel,
    kit
  );
  mast.position.y = mastHeight / 2;

  // Cross-bracing rings along mast
  for (let y = 4; y < mastHeight; y += 5) {
    const collar = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.28, 2.15), kit.materials.darkMetal);
    collar.position.y = y;
    crane.add(collar);
  }

  // Rotating upper jib assembly
  const head = new THREE.Group();
  head.position.y = mastHeight;
  head.rotation.y = jibYaw;

  // Operator cab
  const cab = addWithEdges(head, new THREE.BoxGeometry(2.6, 2.6, 2.6), kit.materials.vehicleWhite, kit);
  cab.position.set(0.8, 1.4, 0.8);

  // Apex mast
  const apex = addWithEdges(head, new THREE.ConeGeometry(1.1, 7.5, 4), kit.materials.craneSteel, kit);
  apex.position.y = 6.2;

  // Main boom jib
  const jib = addWithEdges(head, new THREE.BoxGeometry(36, 1.4, 1.4), kit.materials.craneSteel, kit);
  jib.position.set(-10, 3.0, 0);

  // Counter-jib + concrete counterweights
  const counterJib = addWithEdges(head, new THREE.BoxGeometry(12, 1.1, 1.4), kit.materials.craneSteel, kit);
  counterJib.position.set(10, 3.0, 0);
  const weight = addWithEdges(head, new THREE.BoxGeometry(3.5, 2.4, 2.2), kit.materials.guomaoSlab, kit);
  weight.position.set(14.5, 2.4, 0);

  // Tension cables (thin rods)
  const cableMat = kit.materials.darkMetal;
  const cable1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 24, 6), cableMat);
  cable1.position.set(-11, 6.4, 0);
  cable1.rotation.z = Math.PI / 2 - 0.28;
  head.add(cable1);

  const cable2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 13, 6), cableMat);
  cable2.position.set(6, 6.2, 0);
  cable2.rotation.z = -Math.PI / 2 + 0.48;
  head.add(cable2);

  // Hanging hook cable
  const hookLine = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 16, 5), cableMat);
  hookLine.position.set(-19, -5.5, 0);
  head.add(hookLine);

  crane.add(head);
  parent.add(crane);
}

function buildGuomaoSite(root: THREE.Group, kit: StyleKit, state: DemoSceneState): void {
  const site = new THREE.Group();
  site.position.set(-22, 0, -48);

  if (state.year1979 || state.guomaoProgress <= 0.02) {
    // 1979: open red earth + a few low sheds/ponds
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), kit.materials.redEarth);
    lot.rotation.x = -Math.PI / 2;
    lot.position.y = 0.06;
    lot.receiveShadow = true;
    site.add(lot);
    root.add(site);
    return;
  }

  // Podium / foundation excavation
  const podium = addWithEdges(site, new THREE.BoxGeometry(30, 5.5, 28), kit.materials.guomaoSlab, kit);
  podium.position.set(0, 2.75, 0);

  // Rising Guomao chamfered octagonal tower (max ~76m in scale, ~62% = ~48m in Jan 1984)
  const totalFloors = Math.max(3, Math.round(state.guomaoProgress * 22));
  const floorH = 2.9;
  const towerH = totalFloors * floorH;

  const towerGeo = new THREE.CylinderGeometry(12.2, 12.2, towerH, 8);
  towerGeo.rotateY(Math.PI / 8);
  const tower = addWithEdges(site, towerGeo, kit.materials.guomaoCore, kit);
  tower.position.set(0, 5.5 + towerH / 2, 0);

  // Exterior horizontal concrete slab bands for clear structural rhythm
  for (let f = 0; f <= totalFloors; f += 2) {
    const slabGeo = new THREE.CylinderGeometry(12.55, 12.55, 0.42, 8);
    slabGeo.rotateY(Math.PI / 8);
    const slab = new THREE.Mesh(slabGeo, kit.materials.guomaoSlab);
    slab.position.set(0, 5.5 + f * floorH, 0);
    slab.castShadow = true;
    slab.receiveShadow = true;
    site.add(slab);
  }

  // Top slipform crown + green safety mesh netting (signature 1984 photo feature!)
  if (state.guomaoProgress < 0.98) {
    const netH = state.stalled ? 3.2 : 7.8;
    const netGeo = new THREE.CylinderGeometry(13.1, 13.1, netH, 8, 1, true);
    netGeo.rotateY(Math.PI / 8);
    const net = new THREE.Mesh(netGeo, kit.materials.safetyNet);
    net.position.set(0, 5.5 + towerH - netH * 0.25, 0);
    site.add(net);

    // Protruding bamboo / steel scaffolding poles above the top slab
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.2, 5), kit.materials.darkMetal);
      pole.position.set(Math.cos(a) * 12.9, 5.5 + towerH + 1.8, Math.sin(a) * 12.9);
      site.add(pole);
    }
  }

  // Iconic vertical red construction banners on the east/south-east flank (hidden if stalled)
  if (!state.stalled && towerH > 16) {
    const bannerH = Math.min(24, towerH * 0.52);
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(2.1, bannerH), kit.materials.redBanner);
    banner.position.set(12.2, 5.5 + towerH * 0.48, 3.8);
    banner.rotation.y = Math.PI / 2 - 0.15;
    site.add(banner);
  }

  // Tall tower crane right beside Guomao (matching the photo's right-of-Guomao crane!)
  const craneH = 5.5 + towerH + 9.5;
  const craneX = 14.5;
  const craneZ = 4.5;
  const craneHolder = new THREE.Group();
  craneHolder.position.set(craneX, 0, craneZ);
  buildTowerCrane(craneHolder, kit, craneH, state.stalled ? 0.8 : -0.25);
  site.add(craneHolder);

  root.add(site);
}

function buildAdjacentCompletedTower(root: THREE.Group, kit: StyleKit, state: DemoSceneState): void {
  if (state.year1979) return;
  // The completed tall beige-tiled tower right of Guomao in the 1984 photograph
  const t = new THREE.Group();
  t.position.set(-15, 0, -102);

  // 2-storey cantilevered podium base
  const p1 = addWithEdges(t, new THREE.BoxGeometry(24, 3.8, 22), kit.materials.beigePodium, kit);
  p1.position.y = 1.9;
  const p2 = addWithEdges(t, new THREE.BoxGeometry(27, 4.4, 24), kit.materials.beigePodium, kit);
  p2.position.y = 6.0;

  // Slender main tower shaft
  const shaft = addWithEdges(t, new THREE.BoxGeometry(15.5, 48, 14.5), kit.materials.beigeTower, kit);
  shaft.position.y = 8.2 + 24;

  // Vertical architectural corner fins
  for (const sx of [-7.9, 7.9]) {
    for (const sz of [-7.4, 7.4]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 48, 0.9), kit.materials.beigePodium);
      fin.position.set(sx, 8.2 + 24, sz);
      t.add(fin);
    }
  }

  // Rooftop mechanical penthouse
  const crown = addWithEdges(t, new THREE.BoxGeometry(9.5, 4.8, 8.5), kit.materials.beigePodium, kit);
  crown.position.y = 56.2 + 2.4;

  root.add(t);
}

function buildConstructionShedsAndVehicles(root: THREE.Group, kit: StyleKit, state: DemoSceneState): void {
  // Foreground corrugated-tin worker sheds below left of Guoshang (visible at bottom-left of photo)
  const shedSpecs = [
    { x: -16, z: -12, w: 12, d: 6.5, h: 3.4, ry: 0.08 },
    { x: -24, z: -20, w: 14, d: 6.0, h: 3.2, ry: -0.05 },
    { x: -14, z: -24, w: 9.5, d: 5.2, h: 3.0, ry: 0.12 },
    { x: -29, z: -10, w: 11, d: 5.5, h: 3.1, ry: 0.03 },
    { x: -18, z: -3, w: 10.5, d: 5.8, h: 3.2, ry: -0.08 },
  ];

  const count = state.year1979 ? 2 : shedSpecs.length;
  for (let i = 0; i < count; i++) {
    const s = shedSpecs[i];
    if (!s) continue;
    const g = new THREE.Group();
    g.position.set(s.x, 0, s.z);
    g.rotation.y = s.ry;

    const wall = addWithEdges(g, new THREE.BoxGeometry(s.w, s.h, s.d), kit.materials.shedWall, kit);
    wall.position.y = s.h / 2;

    // Pitched corrugated roof
    const roof = addWithEdges(g, new THREE.BoxGeometry(s.w + 0.8, 0.35, s.d + 0.8), kit.materials.shedRoof, kit);
    roof.position.y = s.h + 0.2;
    roof.rotation.z = 0.06;
    root.add(g);
  }

  // Period white minibuses & red/grey trucks parked along the road (matching bottom-center of photo)
  const vehicles = state.year1979
    ? [{ x: 5, z: -26, accent: false, ry: 0.02 }]
    : [
        { x: 2.5, z: -6, accent: false, ry: 0.18 },
        { x: 5.4, z: -5.2, accent: false, ry: 0.14 },
        { x: 8.2, z: -4.6, accent: false, ry: 0.1 },
        { x: 7.0, z: -13, accent: true, ry: -0.04 },
        { x: 1.5, z: -28, accent: false, ry: 0.05 },
        { x: -1.5, z: -42, accent: true, ry: -0.1 },
        { x: 4.0, z: -56, accent: false, ry: 0.02 },
      ];

  for (const v of vehicles) {
    const vg = new THREE.Group();
    vg.position.set(v.x, 0, v.z);
    vg.rotation.y = v.ry;
    const body = addWithEdges(
      vg,
      new THREE.BoxGeometry(2.1, 1.9, 4.6),
      v.accent ? kit.materials.vehicleAccent : kit.materials.vehicleWhite,
      kit
    );
    body.position.y = 1.25;
    // Dark window band
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.65, 3.8), kit.materials.darkMetal);
    win.position.set(0, 1.6, 0.1);
    vg.add(win);
    root.add(vg);
  }
}

function buildYuminVillage(root: THREE.Group, kit: StyleKit, state: DemoSceneState): void {
  // Positioned south-west toward the Shenzhen River: Yumin Village (渔民村) + Fishponds
  const yumin = new THREE.Group();
  yumin.position.set(-112, 0, 26);

  // Rectangular fishponds (iconic 1979–84 Yumin landscape)
  const ponds = [
    { x: -24, z: 22, w: 34, d: 22 },
    { x: 18, z: 26, w: 32, d: 20 },
    { x: -30, z: -6, w: 26, d: 18 },
  ];
  for (const p of ponds) {
    // Mud/stone bund around pond
    const bund = new THREE.Mesh(new THREE.BoxGeometry(p.w + 3, 0.35, p.d + 3), kit.materials.ground);
    bund.position.set(p.x, 0.12, p.z);
    bund.receiveShadow = true;
    yumin.add(bund);

    const water = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d), kit.materials.water);
    water.rotation.x = -Math.PI / 2;
    water.position.set(p.x, 0.32, p.z);
    water.receiveShadow = true;
    yumin.add(water);
  }

  // Small wooden fishing boats moored on the main pond
  for (const b of [
    { x: -18, z: 18, ry: 0.4 },
    { x: 12, z: 23, ry: -0.3 },
  ]) {
    const boat = addWithEdges(yumin, new THREE.BoxGeometry(1.4, 0.55, 4.4), kit.materials.shedWall, kit);
    boat.position.set(b.x, 0.45, b.z);
    boat.rotation.y = b.ry;
  }

  // Village lanes & house grid
  const rand = seededRand(1984);
  const density = state.year1979 ? 0.08 : state.villageDensity;

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const px = -10 + col * 11.5 + (rand() - 0.5) * 1.2;
      const pz = -30 + row * 10.5 + (rand() - 0.5) * 1.0;

      // Determine whether this plot is still an old 1-2F pitched-tile house or upgraded/added rental floors
      const isUpgraded = rand() < density;

      if (!isUpgraded) {
        // Traditional 1979–80 low brick/plaster village house with dark pitched clay-tile roof
        const w = 7.2 + rand() * 1.6;
        const d = 6.2 + rand() * 1.4;
        const h = 3.4 + (rand() > 0.65 ? 2.4 : 0);
        const house = addWithEdges(yumin, new THREE.BoxGeometry(w, h, d), kit.materials.villageWall, kit);
        house.position.set(px, h / 2, pz);

        const roofGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.2, 4);
        roofGeo.rotateY(Math.PI / 4);
        const roof = addWithEdges(yumin, roofGeo, kit.materials.villageRoof, kit);
        roof.position.set(px, h + 1.1, pz);
        roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
      } else {
        // 1984+ village self-build / multi-storey rental block (rises with villageDensity)
        const floors = 2 + Math.floor(density * 4.2 + rand() * 1.6);
        const w = 7.8 + rand() * 1.4;
        const d = 7.0 + rand() * 1.4;
        const h = floors * 2.9;

        const block = addWithEdges(yumin, new THREE.BoxGeometry(w, h, d), kit.materials.villageRental, kit);
        block.position.set(px, h / 2, pz);

        // Rooftop parapet & water tank
        const cap = addWithEdges(yumin, new THREE.BoxGeometry(w + 0.3, 0.7, d + 0.3), kit.materials.parapet, kit);
        cap.position.set(px, h + 0.35, pz);

        if (floors >= 4) {
          // Protruding rebar stubs hinting at future illegal floors
          const stub = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 2.4), kit.materials.guomaoSlab);
          stub.position.set(px + 1.2, h + 1.3, pz - 1.0);
          yumin.add(stub);
        }
      }
    }
  }

  // Clusters of subtropical banyan / coastal trees along pond bunds
  for (let i = 0; i < 18; i++) {
    const tx = -44 + rand() * 96;
    const tz = -34 + rand() * 76;
    if (tx > -36 && tx < -8 && tz > 10 && tz < 34) continue;
    const tr = 2.0 + rand() * 1.8;
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 2.6, 6), kit.materials.shedWall);
    trunk.position.y = 1.3;
    tree.add(trunk);
    const canopyGeo =
      kit.style === 'maquette' ? new THREE.IcosahedronGeometry(tr, 0) : new THREE.DodecahedronGeometry(tr, 1);
    const canopy = addWithEdges(tree, canopyGeo, kit.materials.foliage, kit);
    canopy.position.y = 3.2 + tr * 0.5;
    canopy.scale.y = 0.78;
    yumin.add(tree);
  }

  root.add(yumin);
}

function buildBackgroundLuohuFabric(root: THREE.Group, kit: StyleKit, state: DemoSceneState): void {
  const rand = seededRand(8401);
  const fabric = new THREE.Group();

  // Midground & background Luohu blocks stretching north/west toward Dongmen & Shangbu
  const zones = [
    { x0: -130, x1: -48, z0: -250, z1: -75, density: 28 },
    { x0: 20, x1: 140, z0: -260, z1: -75, density: 26 },
    { x0: -45, x1: 20, z0: -270, z1: -135, density: 22 },
  ];

  for (const z of zones) {
    for (let i = 0; i < z.density; i++) {
      const bx = z.x0 + rand() * (z.x1 - z.x0);
      const bz = z.z0 + rand() * (z.z1 - z.z0);
      const w = 10 + rand() * 14;
      const d = 8 + rand() * 12;

      const isEarlyHighrise = !state.year1979 && rand() > 0.87;
      const isFactory = !state.year1979 && rand() > 0.68;

      let h: number;
      let mat: THREE.Material;
      if (isEarlyHighrise) {
        h = 22 + rand() * 20;
        mat = kit.materials.beigeTower;
      } else if (isFactory) {
        h = 8 + rand() * 6;
        mat = kit.materials.factory;
      } else {
        h = state.year1979 ? 4 + rand() * 4 : 6 + rand() * 11 * (0.6 + state.villageDensity * 0.6);
        mat = rand() > 0.45 ? kit.materials.danwei : kit.materials.villageWall;
      }

      const b = addWithEdges(fabric, new THREE.BoxGeometry(w, h, d), mat, kit);
      b.position.set(bx, h / 2, bz);
      b.rotation.y = (rand() - 0.5) * 0.14;

      if (!isEarlyHighrise && !isFactory && h < 8) {
        const roof = addWithEdges(fabric, new THREE.BoxGeometry(w + 0.5, 0.7, d + 0.5), kit.materials.villageRoof, kit);
        roof.position.set(bx, h + 0.35, bz);
        roof.rotation.y = b.rotation.y;
      }
    }
  }

  // Scattered distant greenery patches
  for (let i = 0; i < 45; i++) {
    const tx = -160 + rand() * 320;
    const tz = -260 + rand() * 210;
    if (Math.abs(tx) < 35 && tz > -120) continue;
    const r = 2.4 + rand() * 2.6;
    const canopyGeo =
      kit.style === 'maquette' ? new THREE.IcosahedronGeometry(r, 0) : new THREE.DodecahedronGeometry(r, 1);
    const t = new THREE.Mesh(canopyGeo, kit.materials.foliage);
    t.position.set(tx, r * 0.7, tz);
    t.scale.y = 0.72;
    fabric.add(t);
  }

  root.add(fabric);
}

export function buildDemoScene(scene: THREE.Scene, kit: StyleKit, state: DemoSceneState): THREE.Group {
  const root = new THREE.Group();

  scene.background = kit.fogColor.clone();
  scene.fog = new THREE.FogExp2(kit.fogColor.getHex(), kit.fogDensity);

  root.add(buildSkyDome(kit));
  buildTerrainAndHills(root, kit);
  buildGuoshangTerrace(root, kit, state);
  buildGuomaoSite(root, kit, state);
  buildAdjacentCompletedTower(root, kit, state);
  buildConstructionShedsAndVehicles(root, kit, state);
  buildYuminVillage(root, kit, state);
  buildBackgroundLuohuFabric(root, kit, state);

  return root;
}
