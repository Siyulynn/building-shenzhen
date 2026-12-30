// Capture-only experiment. Repaint the first wide view twice with the same
// depth, camera and detail. No atlas writes or changes to the running game.
import * as T from 'three';
import { surfacesOf, noise } from '/src/campaign-ground.ts';
import { wildRgb } from '/src/campaign-horizon.ts';
import { river } from '/src/campaign-river.ts';
import { landNow } from '/src/land-now.ts';
import { landCoverAt } from '@sz/sim-core';
import { SHENZHEN } from '@sz/spatial';

function paint(scene, slice, left, top, width) {
  const cell = SHENZHEN.cell_m;
  const x0 = Math.floor(left / cell), z0 = Math.floor(top / cell);
  const n = Math.ceil(width / cell) + 2;
  const coarse = document.createElement('canvas');
  coarse.width = coarse.height = n;
  const brush = coarse.getContext('2d'), image = brush.createImageData(n, n);
  const cover = landNow(scene.state, slice), {at} = surfacesOf(scene, slice);
  const {width: cols, height: rows} = scene.state.grid;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = x0 + i, z = z0 + j;
    const known = cover && x >= 0 && z >= 0 && x < cols && z < rows && landCoverAt(cover, z * cols + x);
    const [r,g,b,a = 255] = known ? at(x, z) : wildRgb(x * cell, z * cell);
    // Representative field colour for transparent wash over paddy plots.
    const p = a / 255;
    image.data.set([r*p + 172*(1-p), g*p + 178*(1-p), b*p + 101*(1-p), 255], 4*(j*n+i));
  }
  brush.putImageData(image, 0, 0);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.ceil(width / 20);
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / width, canvas.height / width);
  ctx.translate(-left, -top);
  ctx.drawImage(coarse, (x0-.5)*cell, (z0-.5)*cell, n*cell, n*cell);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3d7888';
  for (const line of river(noise).lines) for (let i = 1; i < line.length; i++) {
    const a = line[i-1], b = line[i];
    if (b.half < .5 || b.x < left-cell || b.z < top-cell || b.x > left+width+cell || b.z > top+width+cell) continue;
    ctx.lineWidth = 2*b.half;
    ctx.beginPath();
    ctx.moveTo(a.x, a.z);
    ctx.lineTo(b.x, b.z);
    ctx.stroke();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function study(renderer, world, camera, mesh, scene, slice, images) {
  if (!mesh.visible) throw Error('Expected an exposed backdrop');
  const original = mesh.material, geometry = mesh.geometry;
  const mask = new T.MeshBasicMaterial({color: 0xff00ff, fog: false, depthWrite: false});
  const clone = geometry.clone();
  const pos = clone.attributes.position, left = pos.getX(0), top = pos.getZ(0);
  const width = pos.getX(pos.count-1) - left;
  const uv = new T.BufferAttribute(new Float32Array(pos.count * 2), 2);
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i)-left)/width, 1-(pos.getZ(i)-top)/width);
  clone.setAttribute('uv', uv);
  clone.computeVertexNormals();
  const map = paint(scene, slice, left, top, width);
  const candidate = new T.MeshStandardMaterial({map, depthWrite: false});
  try {
    mesh.material = mask;
    renderer.render(world, camera);
    images.mask = renderer.domElement.toDataURL();
    mesh.geometry = clone;
    mesh.material = candidate;
    renderer.render(world, camera);
    images.study = renderer.domElement.toDataURL();
  } finally {
    mesh.material = original;
    mesh.geometry = geometry;
    clone.dispose();
    map.dispose();
    candidate.dispose();
    mask.dispose();
  }
}
