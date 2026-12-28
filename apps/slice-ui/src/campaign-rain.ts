/**
 * Step B3A (docs/design/systems/campaign-b3a-weather.md, "Rain motion"): falling streaks, and nothing else about rain.
 * One batch of short lines round the camera's focus, moved by the shader. Wet surfaces do not need it, and it never
 * touches the city, a shadow, a click or the simulation.
 */
import * as T from 'three';
import { eye } from './campaign-relief.js';

/** Streaks in the picture at any zoom or window size. */
export const STREAKS = 900;
/** Sizes on the screen, in CSS pixels, so a wide view does not fill with rain. */
const LENGTH = 20, RISE = 220, FALL = 620, MARGIN = 40;
const run = Math.hypot(eye[0], eye[2]), full = Math.hypot(run, eye[1]);

/** An even, repeatable scatter: across, away and how far through its fall, each in [0, 1). Both ends of a streak match. */
export function scatter(count: number) {
  const seeds = new Float32Array(count * 2 * 3);
  for (let i = 0; i < count; i++) for (let end = 0; end < 2; end++) {
    // Steps of the plastic number's powers fill the box evenly at any count.
    seeds.set([(i * .8191725134) % 1, (i * .6710436067) % 1, (i * .5497004779) % 1], (i * 2 + end) * 3);
  }
  return seeds;
}

/** The box of air that fills the picture, in metres: across, away from the camera, and up. */
export function airBox(halfWidth: number, halfHeight: number, scale: number) {
  const rise = RISE / scale, spare = MARGIN / scale;
  // Air at the top of the box appears higher in the picture than the ground under it, so the near edge must reach further.
  return { across: 2 * (halfWidth + spare), away: 2 * (halfHeight + spare) * full / eye[1] + 2 * rise * run / eye[1], rise };
}

export class Rain {
  readonly lines: T.LineSegments<T.BufferGeometry, T.ShaderMaterial>;
  private uniforms = {
    uFocus: { value: new T.Vector3() }, uBox: { value: new T.Vector3(1, 1, 1) },
    uPhase: { value: 0 }, uLength: { value: 1 }, uStrength: { value: 0 },
  };

  constructor() {
    const geometry = new T.BufferGeometry();
    // Places in the box of air, not metres. The shader turns them into a spot in the world.
    geometry.setAttribute('position', new T.BufferAttribute(scatter(STREAKS), 3));
    geometry.setAttribute('aEnd', new T.BufferAttribute(Float32Array.from({ length: STREAKS * 2 }, (_, i) => i % 2), 1));
    const material = new T.ShaderMaterial({
      uniforms: this.uniforms, transparent: true, depthWrite: false,
      vertexShader: /* glsl */ `
        uniform vec3 uFocus, uBox;
        uniform float uPhase, uLength;
        attribute float aEnd;
        varying float vFade;
        const vec2 ACROSS = vec2(${(eye[2] / run).toFixed(6)}, ${(-eye[0] / run).toFixed(6)});
        const vec2 AWAY = vec2(${(-eye[0] / run).toFixed(6)}, ${(-eye[2] / run).toFixed(6)});
        void main() {
          // Fixed to the ground, so a pan moves past the rain. Each streak wraps outside the picture.
          vec2 focus = vec2(dot(uFocus.xz, ACROSS), dot(uFocus.xz, AWAY));
          vec2 plan = (fract(position.xy - focus / uBox.xy) - 0.5) * uBox.xy;
          float left = 1.0 - fract(position.z + uPhase);
          vec2 at = uFocus.xz + plan.x * ACROSS + plan.y * AWAY;
          float up = left * uBox.z + aEnd * uLength;
          at += ACROSS * up * 0.12;
          vFade = smoothstep(0.0, 0.12, left) * (1.0 - smoothstep(0.8, 1.0, left)) * (0.35 + 0.65 * (1.0 - aEnd));
          gl_Position = projectionMatrix * viewMatrix * vec4(at.x, uFocus.y + up, at.y, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uStrength;
        varying float vFade;
        void main() {
          gl_FragColor = vec4(vec3(0.80, 0.86, 0.90), vFade * uStrength);
          #include <colorspace_fragment>
        }`,
    });
    this.lines = new T.LineSegments(geometry, material);
    this.lines.frustumCulled = false;
    this.lines.visible = false;
    this.lines.renderOrder = 3;
  }

  /** `strength` 0 hides the batch, so it costs no draw at all. */
  step(seconds: number, strength: number, camera: T.OrthographicCamera, scale: number) {
    const u = this.uniforms;
    this.lines.visible = strength > 0;
    if (!this.lines.visible) return;
    const { across, away, rise } = airBox(camera.right, camera.top, scale);
    u.uFocus.value.copy(camera.position).sub(_eye);
    u.uBox.value.set(across, away, rise);
    u.uLength.value = LENGTH / scale;
    // Reduced here, where numbers are exact however long the game has run.
    u.uPhase.value = seconds * FALL / RISE % 1;
    u.uStrength.value = .42 * strength;
  }

  dispose() {
    this.lines.removeFromParent();
    this.lines.geometry.dispose();
    this.lines.material.dispose();
  }
}
const _eye = new T.Vector3(...eye);
