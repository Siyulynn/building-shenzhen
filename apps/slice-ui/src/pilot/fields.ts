import * as T from 'three';

// A single contact print under the entire site. Parcel boundaries are scenery,
// independent of the precise exclusion mask and the ground plane used for picks.
export function fields(width: number, depth: number, cell: number,
  excluded: readonly [number, number][], loadX: number, loadZ: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = depth * 2;
  const c = canvas.getContext('2d')!;
  c.scale(2, 2);
  let seed = 37;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const tones = ['#b4b476', '#c8b17d', '#a6ad74', '#cebf8a', '#aba570', '#b9ad76', '#a5a978'];
  c.fillStyle = '#8c925e';
  c.fillRect(0, 0, width, depth);
  c.save();
  c.translate(width / 2, depth / 2);
  c.rotate(-0.21);
  // Interlocking, skewed strips with shared banks and changing furrow direction.
  const span = Math.hypot(width, depth) / 2;
  const bank = (y: number) => (x: number) =>
    y + 13 * Math.sin(x / 100 + y / 97) + 2 * Math.sin(x / 23 + y / 65);
  for (let y = -span; y < span;) {
    const next = y + 41 + rand() * 65;
    const top = bank(y), bottom = bank(next);
    let skew = 0;
    for (let x = -span; x < span;) {
      const end = x + 31 + rand() * 103, tilt = rand() * 32 - 16;
      c.save();
      c.beginPath();
      for (let i = 0; i <= 12; i++) {
        const u = x + (end - x) * i / 12;
        c.lineTo(u, top(u));
      }
      for (let i = 12; i >= 0; i--) {
        const u = x + skew + (end + tilt - x - skew) * i / 12;
        c.lineTo(u, bottom(u));
      }
      c.closePath();
      c.fillStyle = tones[Math.floor(rand() * tones.length)]!;
      c.fill();
      c.strokeStyle = '#797e50';
      c.lineWidth = 1 + rand() * 2;
      c.stroke();
      c.clip();
      c.translate(x, y);
      c.rotate(rand() < 0.32 ? 1.53 : Math.atan2(skew - tilt, next - y));
      for (let i = -170; i < 170; i += 2.4 + rand()) {
        c.fillStyle = rand() < 0.5 ? '#61573726' : '#fff4b930';
        c.fillRect(i, -180, 0.6 + rand(), 360);
      }
      c.restore();
      skew = tilt;
      x = end;
    }
    y = next;
  }
  c.restore();

  // Keep the planning hatch on unavailable land; no tall props on buildable ground.
  for (const [x, z] of excluded) {
    c.save();
    c.translate(x - cell / 2, z - cell / 2);
    c.fillStyle = '#405c49a6';
    c.fillRect(0, 0, cell, cell);
    c.beginPath();
    c.rect(0, 0, cell, cell);
    c.clip();
    c.strokeStyle = '#e2d7ad50';
    c.beginPath();
    for (let i = -cell; i < cell; i += 20) {
      c.moveTo(i, cell);
      c.lineTo(i + cell, 0);
    }
    c.stroke();
    c.restore();
  }
  c.save();
  c.translate(loadX, loadZ);
  c.fillStyle = '#af956d';
  c.fillRect(-43, -43, 86, 86);
  for (const z of [-26, 1, 28]) {
    c.fillStyle = '#887254';
    c.fillRect(-38, z - 10, 64, 21);
    c.fillStyle = '#cdb58a';
    c.fillRect(-40, z + 11, 71, 4);
  }
  c.fillRect(27, -39, 6, 79);
  c.restore();
  // Broken highlights and broad damp patches; mipmaps average the grain at site scale.
  for (let i = 0; i < 27000; i++) {
    const size = i < 1800 ? 16 : 1.3;
    c.fillStyle = rand() < 0.5 ? '#433b2220' : '#fff3ba25';
    c.beginPath();
    c.ellipse(rand() * width, rand() * depth, rand() * size, rand() * size * 0.5, -0.21, 0, 2 * Math.PI);
    c.fill();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const ground = new T.Mesh(new T.PlaneGeometry(width, depth), new T.MeshStandardMaterial({ map }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  return ground;
}
