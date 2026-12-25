// Lays houses inside the outlines of the settlements beside the market town. Scenery only, at `lead`: the outlines are
// September 1980 image picks, and no house, lane or yard here is a trace (city-building.md R21).
// From the project root: node apps/slice-ui/src/old-town-layout.mjs   rewrites xu-around.json from its own outlines.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Lanes in plan units (100 m), from the market outward. `keep`: how closely houses line it, 0 to 1.
const lane = (keep, ...points) => ({ keep, points });
const PLACES = {
  'town-north-fabric': {
    seed: 11, spurs: true,
    lanes: [
      lane(1, [387.95, 372.24], [388, 371.2], [388.45, 370.1], [388.2, 369], [388.75, 367.8], [388.6, 366.6], [389.1, 365.3]),
      lane(.95, [388.05, 371.05], [387.3, 370.7], [386.6, 370.95], [386.05, 370.75]),
      lane(.95, [388.42, 370.2], [389.2, 370.4], [390, 369.85], [390.6, 369.2]),
      lane(.85, [388.25, 369.1], [387.4, 368.9], [386.7, 368.25], [386.1, 368.1]),
      lane(.8, [388.7, 367.95], [389.6, 368.15], [390.4, 367.65], [391.15, 367.7]),
      lane(.65, [388.62, 366.75], [387.7, 366.95], [387, 366.35], [386.25, 366.5]),
      lane(.6, [388.85, 366], [389.8, 366.15], [390.7, 365.7]),
      lane(.85, [387.3, 370.7], [387.05, 369.8], [387.4, 368.9]),
      lane(.8, [389.2, 370.4], [389.45, 369.3], [389.6, 368.15]),
    ],
    // Yards with long sheds: centre, turn, sheds, shed length in metres.
    yards: [[[390.2, 368.75], .22, 3, 38], [[387.7, 368.05], -.2, 3, 34], [[389.75, 366.95], .1, 4, 30], [[386.55, 367.35], .35, 2, 36]],
  },
  'hubei-candidate-fabric': {
    seed: 23, spurs: false,
    // 南坊: about 180 by 120 m with three long lanes and eight cross lanes (shenzhenxu-fabric-open-questions.md §3).
    comb: { at: [393.88, 374.5], yaw: -.07, wide: 180, deep: 120, long: 3, cross: 8 },
    lanes: [
      lane(.85, [393.85, 373.85], [393.68, 373.2], [393.85, 372.55], [393.5, 371.85]),
      lane(.7, [393.72, 373.1], [394.2, 372.95], [394.6, 373.3]),
      lane(.8, [393.95, 375.15], [393.7, 375.55], [394.1, 375.95]),
      lane(.7, [393.8, 375.5], [393.1, 375.5], [392.5, 375.55]),
      lane(.7, [394.0, 375.55], [394.5, 375.45], [394.95, 375.3]),
    ],
    yards: [],
  },
  'rail-market-edge': {
    seed: 37, spurs: true,
    lanes: [
      lane(.85, [384.5, 376.1], [384.75, 377], [384.4, 378], [384.75, 379], [384.7, 380.4]),
      lane(.85, [384.75, 377], [385.5, 377.2], [386.2, 377.6], [387, 377.8]),
      lane(.75, [384.45, 378.1], [385.3, 378.4], [386, 378.3], [386.8, 378.5]),
      lane(.7, [384.72, 379.2], [385.4, 379.5], [386, 379.3]),
    ],
    yards: [[[384.25, 378.6], 1.5, 2, 34]],
  },
  'xiangxi-fabric': {
    seed: 41, spurs: true,
    lanes: [
      lane(.95, [392.1, 380.1], [392.9, 380.5], [393.7, 380.3], [394.6, 380.9], [395.6, 381]),
      lane(.85, [393.7, 380.3], [393.6, 379.8], [393.75, 379.3]),
      lane(.85, [392.9, 380.5], [392.7, 381.3], [393, 382]),
      lane(.85, [394.1, 380.6], [393.9, 381.5], [394.4, 382.3], [394.6, 382.95]),
      lane(.7, [393.9, 381.5], [394.7, 381.7], [395.4, 382]),
    ],
    yards: [[[392.35, 380.95], .3, 2, 26]],
  },
};

function mulberry(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Smooth noise from 0 to 1, about one hump every `size` metres. */
function noise(seed, size) {
  const at = (i, j) => mulberry(Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ seed)();
  const ease = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const u = x / size, v = y / size, i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j);
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  };
}
function inside([x, y], ring) {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) odd = !odd;
  }
  return odd;
}
/** A line through the points, sampled about every 4 m. */
function curve(points) {
  const out = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [p, a, b, q] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
    const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push([0, 1].map((e) => .5 * (2 * a[e] + (b[e] - p[e]) * t + (2 * p[e] - 5 * a[e] + 4 * b[e] - q[e]) * t * t + (3 * a[e] - p[e] - 3 * b[e] + q[e]) * t ** 3)));
    }
  }
  out.push(points.at(-1));
  return out;
}
const corners = ({ x, y, yaw, w, d }, grow = 0) => {
  const c = Math.cos(yaw), s = Math.sin(yaw), a = w / 2 + grow, b = d / 2 + grow;
  return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + c * u - s * v, y + s * u + c * v]);
};
function overlap(a, b) {
  for (const box of [a, b]) for (let i = 0; i < 2; i++) {
    const p = box[i], q = box[i + 1], nx = q[1] - p[1], ny = p[0] - q[0];
    const span = (r) => { const v = r.map(([x, y]) => x * nx + y * ny); return [Math.min(...v), Math.max(...v)]; };
    const [a0, a1] = span(a), [b0, b1] = span(b);
    if (a1 <= b0 || b1 <= a0) return false;
  }
  return true;
}

/** Houses as xu-around.json rows [x, y, turn, width, depth, floors], and the lanes between them, in plan units. */
export function layOut(id, ring, marketRing) {
  const place = PLACES[id], rand = mulberry(place.seed), patch = noise(place.seed, 85), fray = noise(place.seed + 1, 38);
  const between = (a, b) => a + (b - a) * rand();
  const metres = (r) => r.map(([x, y]) => [x * 100, y * 100]);
  const edge = metres(ring), market = metres(marketRing);
  const boxes = [], kept = [], houses = [], lanes = [];
  const centre = [0, 1].map((e) => edge.reduce((n, p) => n + p[e], 0) / edge.length);
  // The outline is a blurred photo edge: the houses stop short of it by an uneven margin.
  const fits = (p) => {
    const ragged = 1 + .02 + .16 * fray(p[0], p[1]);
    return inside([centre[0] + (p[0] - centre[0]) * ragged, centre[1] + (p[1] - centre[1]) * ragged], edge) && !inside(p, market);
  };
  const onLane = (box, clear) => {
    const mid = [(box[0][0] + box[2][0]) / 2, (box[0][1] + box[2][1]) / 2], far = Math.hypot(box[0][0] - mid[0], box[0][1] - mid[1]);
    const [ax, ay] = [box[1][0] - box[0][0], box[1][1] - box[0][1]], [bx, by] = [box[3][0] - box[0][0], box[3][1] - box[0][1]];
    const al = Math.hypot(ax, ay), bl = Math.hypot(bx, by);
    return lanes.some((l) => l.line.some(([x, y]) => {
      const dx = x - mid[0], dy = y - mid[1];
      if (Math.hypot(dx, dy) > far + l.half + clear) return false;
      const u = Math.max(0, Math.abs(dx * ax + dy * ay) / al - al / 2), v = Math.max(0, Math.abs(dx * bx + dy * by) / bl - bl / 2);
      return Math.hypot(u, v) < l.half + clear;
    }));
  };
  function put(h, { clear = .4, apart = .25, free = false } = {}) {
    const box = corners(h), wide = corners(h, apart);
    if (!box.every(free ? (p) => inside(p, edge) && !inside(p, market) : fits) || kept.some((y) => overlap(box, y)) || onLane(box, clear)) return false;
    if (boxes.some((b) => Math.hypot(b[0][0] - box[0][0], b[0][1] - box[0][1]) < 60 && overlap(wide, b))) return false;
    boxes.push(box);
    houses.push([h.x / 100, h.y / 100, h.yaw, h.w / 100, h.d / 100, h.floors].map((n, i) => Number(n.toFixed(i < 2 ? 6 : 4))));
    return true;
  }

  // Lanes first, so no house stands on one.
  for (const l of place.lanes) lanes.push({ line: curve(metres(l.points)), half: 1.7, keep: l.keep });
  if (place.spurs) for (const l of [...lanes]) for (let i = 8, side = rand() < .5 ? 1 : -1; i < l.line.length - 6; i += Math.floor(between(6, 11)), side = -side) {
    const [x, y] = l.line[i], [u, v] = l.line[i + 1], turn = Math.atan2(v - y, u - x) + side * between(1.2, 1.85), long = between(32, 85), bend = between(-.35, .35);
    const line = curve([[x, y], [x + Math.cos(turn) * long / 2, y + Math.sin(turn) * long / 2],
      [x + Math.cos(turn) * long / 2 + Math.cos(turn + bend) * long / 2, y + Math.sin(turn) * long / 2 + Math.sin(turn + bend) * long / 2]]);
    if (!line.every(fits) || lanes.some((o) => o !== l && o.line.some(([a, b]) => line.some(([c, d]) => Math.hypot(a - c, b - d) < 9)))) continue;
    lanes.push({ line, half: 1.1, keep: l.keep * .92 });
  }
  for (const [at, yaw, sheds, long] of place.yards) {
    const [x, y] = [at[0] * 100, at[1] * 100], step = 15, deep = sheds * step;
    for (let i = 0; i < sheds; i++) {
      const v = (i - (sheds - 1) / 2) * step;
      put({ x: x - Math.sin(yaw) * v, y: y + Math.cos(yaw) * v, yaw, w: long * between(.86, 1), d: between(7.5, 9), floors: rand() < .3 ? 2 : 1 }, { free: true });
    }
    kept.push(corners({ x, y, yaw, w: long + 7, d: deep + 5 }));
  }
  if (place.comb) comb(place.comb);

  // Then houses along both sides of each lane, up to four deep.
  for (const { line, half, keep } of [...lanes]) if (keep) for (const side of [1, -1]) {
    let run = Math.floor(between(4, 11));
    for (let i = 0, spare = between(0, 5); i < line.length - 1;) {
      const w = between(6.5, 11), d = between(8, 12.5);
      let long = spare, j = i;
      while (j < line.length - 1 && long < w / 2) { long += Math.hypot(line[j + 1][0] - line[j][0], line[j + 1][1] - line[j][1]); j++; }
      const [x, y] = line[Math.min(j, line.length - 1)], a = line[Math.max(0, j - 2)], b = line[Math.min(line.length - 1, j + 2)];
      const along = Math.atan2(b[1] - a[1], b[0] - a[0]), yaw = along + (side > 0 ? Math.PI : 0) + between(-.05, .05);
      const out = [-Math.sin(along) * side, Math.cos(along) * side], thick = keep * (.55 + .9 * patch(x, y));
      if (rand() < thick) {
        let back = half + between(.6, 1.6);
        for (let row = 0; row < 4 && (!row || rand() < thick * [1, .95, .75, .5][row]); row++) {
          const depth = row ? between(7, 11) : d, wide = row ? w * between(.75, 1) : w, slip = row ? between(-1.5, 1.5) : 0;
          const r = back + depth / 2;
          put({ x: x + out[0] * r + Math.cos(along) * slip, y: y + out[1] * r + Math.sin(along) * slip, yaw: yaw + (row && rand() < .16 ? Math.PI / 2 : 0) + (row ? between(-.07, .07) : 0),
            w: wide, d: depth, floors: rand() < (row ? .3 : .55) ? 2 : 1 });
          back += depth + between(1.2, 3.2);
        }
      }
      // A run of houses, then a gap for a path, a yard or a vegetable plot.
      let go = w + (--run > 0 ? between(.2, .8) : between(4, 13));
      if (run <= 0) run = Math.floor(between(4, 11));
      while (go > 0 && i < line.length - 1) { go -= Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); i++; }
      spare = -go;
    }
  }

  /** A village laid out at once: rows of houses facing south, a hall in the front row, and lanes at even steps. */
  function comb({ at, yaw, wide, deep, long, cross }) {
    const c = Math.cos(yaw), s = Math.sin(yaw), spot = (u, v) => [at[0] * 100 + c * u - s * v, at[1] * 100 + s * u + c * v];
    const col = wide / (long + 1), row = deep / (cross + 1);
    const straight = (a, b) => ({ line: curve([spot(...a), spot((a[0] + b[0]) / 2 + between(-.25, .25), (a[1] + b[1]) / 2 + between(-.25, .25)), spot(...b)]), half: .95, keep: 0 });
    for (let i = 1; i <= long; i++) lanes.push(straight([-wide / 2 + i * col, -deep / 2], [-wide / 2 + i * col, deep / 2]));
    for (let j = 1; j <= cross; j++) lanes.push(straight([-wide / 2, -deep / 2 + j * row], [wide / 2, -deep / 2 + j * row]));
    for (let j = 0; j <= cross; j++) for (let i = 0; i <= long; i++) {
      const v = -deep / 2 + (j + .5) * row, hall = j === cross && i === 1, end = -wide / 2 + (i + 1) * col - 1.4;
      for (let u = -wide / 2 + i * col + 1.4; u < end - 4;) {
        const w = Math.min(end - u, hall ? 13 : between(6.8, 9.6)), last = end - u - w < 4 ? end - u : w;
        // An old village has fallen houses and small yards in its rows.
        if (hall || rand() > .07 + (i === 0 || i === long ? .1 : 0)) {
          const [x, y] = spot(u + last / 2, v + between(-.35, .35));
          put({ x, y, yaw: yaw + between(-.02, .02), w: last - .3, d: row - 2.7 - between(0, 1), floors: hall || rand() < .35 ? 2 : 1 }, { clear: .1, apart: 0, free: true });
        }
        u += last;
      }
    }
  }
  const round = (n) => Number(n.toFixed(4));
  return { houses, lanes: lanes.map(({ line, half }) => ({ half: round(half / 100), points: line.filter((_, i) => i % 2 === 0 || i === line.length - 1).map((p) => p.map((n) => round(n / 100))) })) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
  const around = read('xu-around.json'), market = read('xu.json').ring;
  for (const s of around.settlements) {
    Object.assign(s, layOut(s.id, s.ring, market));
    console.log(s.id, s.houses.length, 'houses', s.lanes.length, 'lanes');
  }
  around.note = { en: 'Illustrative scenery. The settlement outlines are read from a September 1980 image. The lanes and houses inside them are generated.',
    zh: '示意景观。聚落范围按一九八〇年九月影像判读，范围内的巷道与房屋为程序生成。' };
  writeFileSync(new URL('xu-around.json', import.meta.url), JSON.stringify(around));
}
