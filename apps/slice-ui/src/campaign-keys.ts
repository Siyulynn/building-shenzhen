/** Keys that move the 3D camera. Physical positions, so WASD stays one hand's block on any layout or IME. */
const MOVES: Readonly<Record<string, readonly [number, number]>> = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};

type Press = Pick<KeyboardEvent, 'code' | 'key'>;

/** Which way the held keys point, right and down on the screen. Opposite keys cancel. A diagonal is no faster. */
export class CameraKeys {
  private held = new Set<string>();
  get way(): readonly [number, number] {
    let x = 0, y = 0;
    for (const code of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) {
      const [dx, dy] = MOVES[code]!;
      // W and the up arrow together are still one step up.
      if ([...this.held].some(h => MOVES[h]![0] === dx && MOVES[h]![1] === dy)) { x += dx; y += dy; }
    }
    return x && y ? [x * Math.SQRT1_2, y * Math.SQRT1_2] : [x, y];
  }
  /** True when the key is one of ours. */
  press({ code }: Press) { if (!MOVES[code]) return false; this.held.add(code); return true; }
  lift({ code }: Press) { return this.held.delete(code); }
  clear() { this.held.clear(); }
}

/** The same step as the zoom buttons, or nothing. */
export function zoomKey({ code, key }: Press): number | undefined {
  if (key === '+' || key === '=' || code === 'NumpadAdd') return 1.25;
  if (key === '-' || key === '_' || code === 'NumpadSubtract') return 1 / 1.25;
  return undefined;
}
