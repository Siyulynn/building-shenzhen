import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function seededNoise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface ProceduralTextures {
  rawConcrete: THREE.CanvasTexture;
  guomaoFacade: THREE.CanvasTexture;
  beigeTowerFacade: THREE.CanvasTexture;
  danweiFacade: THREE.CanvasTexture;
  terrazzoRoof: THREE.CanvasTexture;
  redEarthRoad: THREE.CanvasTexture;
  asphaltRoad: THREE.CanvasTexture;
  tinRoof: THREE.CanvasTexture;
  clayTileRoof: THREE.CanvasTexture;
  safetyNet: THREE.CanvasTexture;
  redBanner: THREE.CanvasTexture;
  villageWall: THREE.CanvasTexture;
  // Clean illustrated-maquette textures (no muddy noise, crisp architectural linework)
  hybridGuomao: THREE.CanvasTexture;
  hybridBeigeTower: THREE.CanvasTexture;
  hybridDanwei: THREE.CanvasTexture;
  hybridTerrazzo: THREE.CanvasTexture;
  hybridRedEarth: THREE.CanvasTexture;
  hybridClayTile: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(): ProceduralTextures {
  const created: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Raw formwork concrete (weathered Guangdong humidity)
  const rawConcrete = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const rand = seededNoise(101);
    ctx.fillStyle = '#9b9a92';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const v = 138 + Math.floor((rand() - 0.5) * 34);
      ctx.fillStyle = `rgba(${v},${v - 2},${v - 7},0.35)`;
      ctx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 6, 2 + rand() * 4);
    }
    // Horizontal formwork seams & subtle rain streaks
    ctx.strokeStyle = 'rgba(62,60,54,0.32)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    for (let i = 0; i < 40; i++) {
      const x = rand() * 256;
      const g = ctx.createLinearGradient(x, 0, x, 256);
      g.addColorStop(0, 'rgba(55,58,52,0.16)');
      g.addColorStop(1, 'rgba(55,58,52,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 2 + rand() * 4, 80 + rand() * 140);
    }
    return track(finalizeTexture(c, 2, 2));
  })();

  // 2. Guomao under-construction facade (open concrete frame + dark shadow bays)
  const guomaoFacade = (() => {
    const [c, ctx] = makeCanvas(256, 512);
    const rand = seededNoise(202);
    ctx.fillStyle = '#7e8079';
    ctx.fillRect(0, 0, 256, 512);

    const cols = 6;
    const rows = 14;
    const cw = 256 / cols;
    const rh = 512 / rows;

    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      // Floor slab band
      ctx.fillStyle = '#97988f';
      ctx.fillRect(0, y, 256, rh * 0.28);
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        // Dark interior bay
        const shade = 34 + Math.floor(rand() * 18);
        ctx.fillStyle = `rgb(${shade},${shade + 5},${shade + 4})`;
        ctx.fillRect(x + cw * 0.16, y + rh * 0.28, cw * 0.68, rh * 0.64);
        // Occasional interior slab / rebar glint
        if (rand() > 0.6) {
          ctx.fillStyle = 'rgba(130,136,128,0.28)';
          ctx.fillRect(x + cw * 0.16, y + rh * 0.58, cw * 0.68, 2);
        }
      }
    }
    // Subtle bamboo/scaffolding vertical lines on upper bays
    ctx.strokeStyle = 'rgba(42,48,38,0.35)';
    ctx.lineWidth = 1;
    for (let x = 8; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    return track(finalizeTexture(c, 5, 1));
  })();

  // 3. Completed early-1980s Luohu beige/cream tower facade (like the tower right of Guomao)
  const beigeTowerFacade = (() => {
    const [c, ctx] = makeCanvas(256, 512);
    const rand = seededNoise(303);
    ctx.fillStyle = '#c4ba9e';
    ctx.fillRect(0, 0, 256, 512);

    const cols = 5;
    const rows = 16;
    const cw = 256 / cols;
    const rh = 512 / rows;

    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      ctx.fillStyle = '#b4a98c';
      ctx.fillRect(0, y, 256, 3);
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        // Recessed window + vertical pilaster
        ctx.fillStyle = '#535855';
        ctx.fillRect(x + cw * 0.18, y + rh * 0.24, cw * 0.64, rh * 0.56);
        // Subtle curtain / interior tint variation
        const tint = 68 + Math.floor(rand() * 28);
        ctx.fillStyle = `rgba(${tint},${tint + 4},${tint - 2},0.45)`;
        ctx.fillRect(x + cw * 0.22, y + rh * 0.28, cw * 0.56, rh * 0.44);
        // Window mullion
        ctx.fillStyle = '#9c9584';
        ctx.fillRect(x + cw * 0.49, y + rh * 0.24, 2, rh * 0.56);
      }
    }
    // Slight weathering streaks
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = 'rgba(72,66,54,0.08)';
      ctx.fillRect(rand() * 256, 0, 3 + rand() * 5, 512);
    }
    return track(finalizeTexture(c, 1, 1));
  })();

  // 4. 1980s danwei flats / walk-up facade
  const danweiFacade = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const rand = seededNoise(404);
    ctx.fillStyle = '#c9c4b4';
    ctx.fillRect(0, 0, 256, 256);
    const cols = 6;
    const rows = 6;
    const cw = 256 / cols;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        const y = r * rh;
        ctx.fillStyle = '#4c5250';
        ctx.fillRect(x + 7, y + 8, cw - 14, rh * 0.48);
        // Balcony concrete rail
        ctx.fillStyle = '#b4aea0';
        ctx.fillRect(x + 4, y + rh * 0.58, cw - 8, rh * 0.28);
        if (rand() > 0.72) {
          ctx.fillStyle = 'rgba(195,95,75,0.45)';
          ctx.fillRect(x + 10, y + rh * 0.44, 6, 6);
        }
      }
    }
    return track(finalizeTexture(c, 1, 1));
  })();

  // 5. Terrazzo tiled terrace floor (Guoshang rooftop foreground)
  const terrazzoRoof = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const rand = seededNoise(505);
    ctx.fillStyle = '#cbc6ba';
    ctx.fillRect(0, 0, 256, 256);
    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const dv = Math.floor((rand() - 0.5) * 14);
        ctx.fillStyle = `rgb(${202 + dv},${197 + dv},${186 + dv})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
    ctx.strokeStyle = 'rgba(110,106,96,0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 256; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    return track(finalizeTexture(c, 6, 14));
  })();

  // 6. Red laterite earth / muddy 1984 Shenzhen roadworks
  const redEarthRoad = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const rand = seededNoise(606);
    ctx.fillStyle = '#9c5a42';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const r = 136 + Math.floor((rand() - 0.5) * 44);
      const g = 78 + Math.floor((rand() - 0.5) * 28);
      const b = 56 + Math.floor((rand() - 0.5) * 20);
      ctx.fillStyle = `rgba(${r},${g},${b},0.42)`;
      ctx.fillRect(rand() * 256, rand() * 256, 3 + rand() * 8, 3 + rand() * 14);
    }
    // Tire ruts along road direction
    ctx.fillStyle = 'rgba(72,44,34,0.22)';
    ctx.fillRect(58, 0, 14, 256);
    ctx.fillRect(104, 0, 14, 256);
    ctx.fillRect(166, 0, 16, 256);
    return track(finalizeTexture(c, 2, 10));
  })();

  // 7. Dusty concrete/asphalt road
  const asphaltRoad = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const rand = seededNoise(707);
    ctx.fillStyle = '#928d82';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const v = 132 + Math.floor((rand() - 0.5) * 30);
      ctx.fillStyle = `rgba(${v},${v - 3},${v - 9},0.35)`;
      ctx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 5, 2 + rand() * 8);
    }
    // Red dust edges from construction traffic
    const lg = ctx.createLinearGradient(0, 0, 56, 0);
    lg.addColorStop(0, 'rgba(150,86,62,0.58)');
    lg.addColorStop(1, 'rgba(150,86,62,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, 56, 256);
    return track(finalizeTexture(c, 1, 10));
  })();

  // 8. Corrugated tin / asbestos sheet roof for worker sheds
  const tinRoof = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    const rand = seededNoise(808);
    ctx.fillStyle = '#8b887e';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 6) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x, 0, 2, 128);
      ctx.fillStyle = 'rgba(40,38,34,0.22)';
      ctx.fillRect(x + 3, 0, 2, 128);
    }
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = 'rgba(130,72,46,0.16)';
      ctx.fillRect(rand() * 128, rand() * 128, 4 + rand() * 10, 4 + rand() * 10);
    }
    return track(finalizeTexture(c, 2, 2));
  })();

  // 9. Southern Guangdong dark clay tile roof (Yumin & old villages)
  const clayTileRoof = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    const rand = seededNoise(909);
    ctx.fillStyle = '#4e4842';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = 'rgba(255,245,230,0.08)';
      ctx.fillRect(x, 0, 3, 128);
      ctx.fillStyle = 'rgba(20,18,16,0.26)';
      ctx.fillRect(x + 5, 0, 2, 128);
    }
    for (let y = 0; y < 128; y += 12) {
      ctx.fillStyle = 'rgba(20,18,16,0.22)';
      ctx.fillRect(0, y, 128, 1.5);
    }
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(92,86,74,${0.12 + rand() * 0.14})`;
      ctx.fillRect(rand() * 128, rand() * 128, 5, 5);
    }
    return track(finalizeTexture(c, 3, 3));
  })();

  // 10. Green safety mesh / bamboo scaffolding wrap
  const safetyNet = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = 'rgba(42, 86, 56, 0.72)';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = 'rgba(28, 54, 34, 0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 128; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.stroke();
    }
    return track(finalizeTexture(c, 4, 2));
  })();

  // 11. Vertical red construction banner (iconic 1980s Shenzhen site detail)
  const redBanner = (() => {
    const [c, ctx] = makeCanvas(64, 256);
    ctx.fillStyle = '#e7dfd3';
    ctx.fillRect(0, 0, 64, 256);
    ctx.fillStyle = '#b93126';
    ctx.fillRect(6, 6, 52, 244);
    ctx.fillStyle = '#f2e8d5';
    // Stylized vertical slogan glyphs
    const chars = ['安', '全', '生', '产', '保', '质', '保', '量'];
    ctx.font = 'bold 24px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, 32, 26 + idx * 29);
    });
    return track(finalizeTexture(c, 1, 1));
  })();

  // 12. Village brick & limewash wall
  const villageWall = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    const rand = seededNoise(1212);
    ctx.fillStyle = '#b8afa0';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 8) {
      ctx.fillStyle = 'rgba(92,84,74,0.16)';
      ctx.fillRect(0, y, 128, 1);
    }
    for (let i = 0; i < 300; i++) {
      const v = 165 + Math.floor((rand() - 0.5) * 36);
      ctx.fillStyle = `rgba(${v},${v - 8},${v - 16},0.28)`;
      ctx.fillRect(rand() * 128, rand() * 128, 6, 4);
    }
    return track(finalizeTexture(c, 2, 1));
  })();

  // 13. Hybrid: crisp architectural Guomao under-construction facade (no muddy noise)
  const hybridGuomao = (() => {
    const [c, ctx] = makeCanvas(256, 512);
    ctx.fillStyle = '#c8c3b6';
    ctx.fillRect(0, 0, 256, 512);
    const cols = 6;
    const rows = 14;
    const cw = 256 / cols;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      ctx.fillStyle = '#ded9cc';
      ctx.fillRect(0, y, 256, rh * 0.28);
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        ctx.fillStyle = '#3c4545';
        ctx.fillRect(x + cw * 0.16, y + rh * 0.28, cw * 0.68, rh * 0.62);
        // Subtle light-blue sky reflection stripe
        ctx.fillStyle = 'rgba(175,196,202,0.16)';
        ctx.fillRect(x + cw * 0.16, y + rh * 0.28, cw * 0.68, rh * 0.18);
      }
    }
    return track(finalizeTexture(c, 5, 1));
  })();

  // 14. Hybrid: crisp early-1980s Luohu beige tower facade
  const hybridBeigeTower = (() => {
    const [c, ctx] = makeCanvas(256, 512);
    ctx.fillStyle = '#e2d7be';
    ctx.fillRect(0, 0, 256, 512);
    const cols = 5;
    const rows = 16;
    const cw = 256 / cols;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      ctx.fillStyle = '#cfc3a7';
      ctx.fillRect(0, y, 256, 2);
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        ctx.fillStyle = '#586464';
        ctx.fillRect(x + cw * 0.2, y + rh * 0.24, cw * 0.6, rh * 0.54);
        ctx.fillStyle = '#d6ccb4';
        ctx.fillRect(x + cw * 0.49, y + rh * 0.24, 2, rh * 0.54);
      }
    }
    return track(finalizeTexture(c, 1, 1));
  })();

  // 15. Hybrid: crisp danwei / village rental facade
  const hybridDanwei = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = '#dfd8ca';
    ctx.fillRect(0, 0, 256, 256);
    const cols = 6;
    const rows = 6;
    const cw = 256 / cols;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        const y = r * rh;
        ctx.fillStyle = '#596362';
        ctx.fillRect(x + 8, y + 8, cw - 16, rh * 0.44);
        ctx.fillStyle = '#cbc3b2';
        ctx.fillRect(x + 5, y + rh * 0.56, cw - 10, rh * 0.28);
      }
    }
    return track(finalizeTexture(c, 1, 1));
  })();

  // 16. Hybrid: clean architectural terrazzo terrace grid
  const hybridTerrazzo = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = '#eae4d7';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(130,122,108,0.34)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    return track(finalizeTexture(c, 6, 14));
  })();

  // 17. Hybrid: clean terracotta laterite roadworks with subtle track lines
  const hybridRedEarth = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = '#c47555';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(148,78,52,0.22)';
    ctx.fillRect(54, 0, 16, 256);
    ctx.fillRect(102, 0, 14, 256);
    ctx.fillRect(168, 0, 18, 256);
    return track(finalizeTexture(c, 2, 10));
  })();

  // 18. Hybrid: crisp dark clay tile roof ribs
  const hybridClayTile = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#62574f';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = 'rgba(255,248,236,0.1)';
      ctx.fillRect(x, 0, 2, 128);
      ctx.fillStyle = 'rgba(30,26,22,0.22)';
      ctx.fillRect(x + 5, 0, 2, 128);
    }
    return track(finalizeTexture(c, 3, 3));
  })();

  return {
    rawConcrete,
    guomaoFacade,
    beigeTowerFacade,
    danweiFacade,
    terrazzoRoof,
    redEarthRoad,
    asphaltRoad,
    tinRoof,
    clayTileRoof,
    safetyNet,
    redBanner,
    villageWall,
    hybridGuomao,
    hybridBeigeTower,
    hybridDanwei,
    hybridTerrazzo,
    hybridRedEarth,
    hybridClayTile,
    dispose: () => created.forEach((t) => t.dispose()),
  };
}
