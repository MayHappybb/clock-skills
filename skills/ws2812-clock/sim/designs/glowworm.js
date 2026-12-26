// A vertical section of a limestone cave. Four larvae curl inside
// pendants of water. Every changing pendant pinches off into the pool.
import { blitGrid, clamp, fract, hash, lerp, secOf, smoothstep as S, TAU } from '../js/kit.js';

const W = 64, H = 192, POOL = 169;
const { abs, sin, cos, sqrt, max, min, floor, ceil } = Math;
const img = new Float32Array(W * H * 3);
const black = [0, 0, 0], white = [1, 1, 0.91];
const dark = [0, 0, 0.041], amethyst = [0.14, 0, 0.36], cobalt = [0, 0.13, 0.78];
const blue = [0, 0.49, 1], ice = [0.56, 1, 1], cyan = [0, 0.96, 1];
const lagoon = [0, 0.68, 0.59], lime = [0.52, 1, 0.18], mint = [0.85, 1, 0.52];
const peach = [1, 0.48, 0.19], yellow = [1, 0.71, 0.082], hot = [1, 0.19, 0.041];
const rose = [0.89, 0.063, 0.25], violet = [0.63, 0.22, 0.98];

function wash(p, c, a) {
  img[p] += (c[0] - img[p]) * a;
  img[p + 1] += (c[1] - img[p + 1]) * a;
  img[p + 2] += (c[2] - img[p + 2]) * a;
}
function oval(x, y, rx, ry, c, a = 1) {
  if (a <= 0 || rx <= 0 || ry <= 0) return;
  const left = max(0, ceil(x - rx - 1)), right = min(63, floor(x + rx + 1));
  const top = max(0, ceil(y - ry - 1)), bottom = min(H - 1, floor(y + ry + 1));
  const ratio = rx * rx / (ry * ry);
  for (let j = top; j <= bottom; j++) {
    const d = (j - y) * (j - y) * ratio;
    for (let i = left; i <= right; i++) {
      const f = rx + 0.51 - sqrt(d + (i - x) * (i - x));
      if (f > 0) wash(3 * (j * W + i), c, min(1, f) * a);
    }
  }
}
function dot(x, y, r, c, a = 1) {
  oval(x, y, r, r, c, a);
}
function cord(x, y, u, v, r, q, c, a = 1) {
  const n = ceil(max(abs(x - u), abs(y - v)) * 1.27);
  for (let i = 0; i <= n; i++) {
    const k = i / (n || 1);
    dot(lerp(x, u, k), lerp(y, v, k), lerp(r, q, k), c, a);
  }
}

// Head first. Each body is a single curve, even the looped four.
// The shoulders of the 6 and 9 are quite different at this scale.
const curl = [
  [0, -10, 5, -7, 6.1, -1, 5.5, 6, 2.5, 10, -2.7, 10, -5.8, 5, -6, -2, -4.5, -8, -1, -10],
  [-4.5, -6, -1, -9.2, 1.5, -10, 1.5, -4.5, 1.5, 6, 1.5, 9.5, 6, 10],
  [-5.3, -6.7, -2.7, -10, 2.2, -10, 5.6, -7, 5.6, -2, 1, 2.2, -4.7, 6.8, -5.5, 9.7, 1, 9.8, 6.1, 9.1],
  [-4.9, -7.9, -1.3, -10, 3.2, -9.7, 5.3, -6.5, 4.2, -2.9, -0.9, -0.6, 3.9, 0.8, 6, 4, 5, 8, 1, 10.1, -3.2, 9.6, -6, 7],
  [3.2, 9, 3.75, -2.1, 3.4, -10, 0.8, -8.7, -7, 2, -5.5, 3.2, 0, 3.1, 7.7, 3],
  [5.3, -9.7, -0.3, -10, -4.7, -9.9, -5.4, -5.7, -5.5, -0.9, -0.2, -1.9, 4.4, -0.7, 6, 3.8, 4.5, 8.5, -0.2, 10, -5.7, 8.4],
  [4.3, -9, -0.6, -10, -4.8, -6.1, -6, 1.3, -5.3, 6.5, -1.9, 9.8, 3.1, 9.5, 6.1, 6, 5.5, 1.5, 1.2, -1.2, -3.5, 0, -5.8, 2],
  [-5.2, -9, -0.8, -10.2, 5.6, -10, 4.1, -5.3, 0.4, 1, -1.3, 5.9, -1.7, 10.4],
  [-0.8, -0.3, 4.1, -3.1, 5.1, -7, 1.9, -10.4, -2.9, -10.1, -5.4, -6.8, -4.3, -2.9, 3, 1.1, 6.1, 5, 4.1, 9.2, -0.1, 10.2, -4.8, 8.5, -6, 4.3, -3.4, 1.1, 0.5, 0],
  [-4.7, 9, 0.1, 9.9, 4, 7.1, 5.8, 0.9, 5.4, -5.8, 2.8, -9.7, -2.1, -10, -5.5, -7.4, -6, -2.9, -3, 0.9, 1.8, 1.1, 5.5, -1.9],
];

// Catmull-Rom to equal distances so that the luminous segments crawl at
// the same speed through both the tight curls and the straight strokes.
function body(points) {
  const out = [points[0], points[1]];
  let lastX = points[0], lastY = points[1], carry = 0;
  for (let i = 0; i < points.length - 2; i += 2) {
    const axis = (k, f) => {
      const a = points[max(0, i - 2) + k], b = points[i + k];
      const c = points[i + 2 + k], d = points[min(points.length - 2, i + 4) + k];
      return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
    };
    for (let j = 1; j <= 20; j++) {
      const x = axis(0, j / 20), y = axis(1, j / 20);
      const distance = Math.hypot(x - lastX, y - lastY);
      while (carry + distance >= 1.21) {
        const f = (1.21 - carry) / distance;
        out.push(lerp(lastX, x, f), lerp(lastY, y, f));
        carry -= 1.21;
      }
      carry += distance;
      lastX = x;
      lastY = y;
    }
  }
  out.push(lastX, lastY);
  return new Float32Array(out);
}
const worms = curl.map(body);
const X = new Float32Array(100), Y = new Float32Array(100), R = new Float32Array(100);

function worm(slot, digit, x, y, sx, sy, t) {
  const warm = slot < 2;
  const edge = warm ? lagoon : blue, mid = warm ? lime : cyan, gleam = warm ? mint : ice;
  const path = worms[digit], n = path.length / 2;
  const size = min(sx, sy);
  if (size < 0.07) return;
  for (let i = 0; i < n; i++) {
    const p = i / n, phase = i * 0.19 - t * 2.05;
    X[i] = x + sx * (path[i * 2] + 0.43 * sin(phase));
    Y[i] = y + sy * (path[i * 2 + 1] + 0.39 * cos(phase * 0.81));
    R[i] = size * (1.91 + 0.22 * sin(phase * 1.3) + (i % 3 ? 0 : 0.3) - S(0.85, 1, p) * 0.81);
  }
  for (let i = n - 1; i >= 0; i--) dot(X[i], Y[i], R[i] + 0.94 * size, edge, 0.57);
  for (let i = n - 1; i >= 0; i--) dot(X[i], Y[i], R[i], mid);
  for (let i = n - 2; i >= 0; i -= 3) {
    const glint = sin(i * 0.21 - t * 3.1);
    dot(X[i] - size * 0.31, Y[i] - size * 0.6, R[i] * 0.62, gleam, 0.61 + glint * 0.38);
  }
  // The head looks down toward the caver and blinks on its own rhythm.
  const hx = X[0], hy = Y[0], blink = abs(sin(0.76 * t + slot * 2));
  const eye = S(0.012, 0.105, blink);
  oval(hx, hy, 4.28 * size, 3.74 * size, edge);
  oval(hx, hy - 0.26 * size, 3.84 * size, 3.29 * size, gleam);
  for (let s = -1; s <= 1; s += 2) {
    const ex = hx + size * (s * 1.64 + 0.29 * cos(t * 1.91));
    const ey = hy + size * (warm ? 0.13 : -0.41);
    oval(ex, ey, 1.16 * size, (0.43 + 1.09 * eye) * size, black);
    dot(ex - size * 0.29, ey - size * 0.76, 0.36 * size * eye, white);
  }
}

// A pear profile narrowed at the top, with a caustic at the base and
// a second reflection on the opposite wall. Leave dark water inside.
function pendant(x, y, sx, sy, t, warm) {
  if (sx <= 0.01 || sy <= 0.01) return;
  const a = warm ? lagoon : blue, b = warm ? cyan : violet;
  const glintY = sin(t * 2);
  for (let j = max(0, ceil(y - 25 * sy)); j <= min(H - 1, y + 17.7 * sy); j++) {
    const v = (j - y) / sy, h = v / (v < 0 ? 25 : 17.7);
    const radius = 14.82 * sx * sqrt(max(0, 1 - h * h)) * (v < 0 ? 1 + 0.55 * h * h * h : 1);
    const glint = S(5, 0.5, abs(v + 8 + glintY));
    const foot = S(12.5, 17.5, v);
    const sheen = 0.5 + 0.21 * cos(v * 0.29 + 0.8 * t);
    const coverage = S(-25, -23.4, v) * S(17.7, 16.27, v);
    for (let i = max(0, ceil(x - radius - 2)); i <= min(63, x + radius + 2); i++) {
      const d = radius - abs(i - x), p = 3 * (j * W + i);
      if (d < -1.7) continue;
      wash(p, dark, d >= 0.2 ? coverage : coverage * S(-1.8, 0.2, d));
      // Across most of a droplet only the dark water is visible.
      if (d >= 5 && !foot) continue;
      if (d > 0) wash(p, b, coverage * ((1 - S(1, 5, d)) * 0.21 + foot * 0.26));
      if (d < 2) wash(p, a, coverage * (1 - S(0, 2, abs(d))) * sheen);
      if (glint && i < x) wash(p, ice, glint * S(1.68, 0.2, abs(d - 1.35)) * 0.9);
      if (foot > 0.1) wash(p, ice, coverage * foot * 0.59);
    }
  }
}
const homes = [[17, 34], [46, 54], [17, 118], [46, 142]];

// Wet facets of the rock. Break the dark into a few clean enamel colours
// rather than filling the unlit cave with near-black PWM values.
const basalt = [0, 0, 0.12], slate = [0.061, 0, 0.19], lapis = [0, 0.089, 0.25];
const stone = new Float32Array(img.length);
function cliff(y, side) {
  const u = y * 0.072 + 3.5 * side;
  return 3.8 + 2 * sin(u) + 1.6 * sin(2.8 * u) + 5.6 * S(36, 0, y) + 4.8 * S(135, 169, y);
}
for (let y = 0; y < POOL; y++) {
  for (let side = 0; side < 2; side++) {
    const lip = cliff(y, side);
    for (let i = 0; i < lip; i++) {
      const p = (y * W + (side ? W - 1 - i : i)) * 3;
      const split = fract(y * 0.061 + i * 0.18 - side * 0.29);
      const c = lip - i < 1.2 ? lapis : split < 0.4 ? slate : basalt;
      stone[p] = c[0]; stone[p + 1] = c[1]; stone[p + 2] = c[2];
    }
  }
}
for (let i = 0; i < W; i++) {
  const length = 6 + 6 * sin(i * 0.42) ** 6 + 7 * hash(i, 701) + sin(i * 0.23) * 4;
  for (let j = 0; j < length; j++) {
    const p = (j * W + i) * 3;
    const c = j < length * 0.5 ? basalt : i % 3 ? slate : lapis;
    stone[p] = c[0]; stone[p + 1] = c[1]; stone[p + 2] = c[2];
  }
}

// A thin vertical filament has at most two lit LEDs on each raster line.
function fibre(x, y, c, a) {
  if (x < 0 || x > 62 || y < 0 || y > H - 1) return;
  const l = floor(x), p = 3 * (W * y + l);
  wash(p, c, a * (1 - x + l));
  wash(p + 3, c, a * (x - l));
}
const nets = [[4, 145], [9, 83], [12, 48], [16, 66], [20, 158], [24, 31],
  [27, 62], [30, 20], [34, 147], [38, 28], [41, 50], [49, 104], [53, 88], [57, 133], [60, 103]];

function cave(t, tau, flood) {
  img.set(stone);
  for (let n = 0; n < nets.length; n++) {
    const [x, length] = nets[n];
    const sway = 1.91 * sin(t * 1.09 + n);
    const c = n % 3 === 0 ? blue : n % 3 === 1 ? lagoon : violet;
    const pulse = (tau + 0.59 - 0.17 * sin(n * 2)) * 81;
    for (let y = 7; y < length; y++) {
      const u = x + sway * y / length;
      const a = S(13, 0, abs(y - pulse)) * flood;
      fibre(u, y, c, 0.29 + 0.46 * a);
      if ((y + 3 * n) % 10 === 0) {
        const light = 0.4 + 0.26 * sin(t * 2.71 - y * 0.26 + 7 * n);
        dot(u, y, 0.77 + a * 0.6, c, light);
      }
    }
    oval(x + sway, length, 1, 1.62, c, 0.83);
    dot(x + sway - 0.21, length - 0.53, 0.47, ice);
    const k = fract(t / (5 + hash(n, 4) * 4) + hash(n, 59)) * 3.4;
    if (k < 1) {
      const y = length + (POOL - length) * k * k;
      oval(x + sway, y, 0.77, 1.29 + k, c, S(0, 0.09, k) * S(1, 0.92, k));
    }
  }
  // A haze of insects in the shaft, brightest as the cave wakes up.
  for (let i = 0; i < 63; i++) {
    const x = 3 + 57 * hash(i, 47) + 1.6 * cos(t * 1.07 + i);
    const y = 2 + 162 * hash(i, 82) + 2.4 * sin(t * 0.88 + i);
    const a = 0.54 + 0.4 * sin(3 * t + i * 10);
    dot(x, y, 0.37 + flood * 0.58, i % 3 ? blue : cyan, a);
  }
}

// A seated rappel. The upper hand locks onto the loaded rope, the lower
// feeds the loose end past the harness. The lamp pivots with the helmet.
function explorer(t, tau, flood) {
  const swing = sin(t * 0.66);
  const kick = S(-0.57, -0.02, tau) * S(1.06, 0.22, tau);
  const x = 26.8 + 6.7 * swing - 3.6 * kick;
  const y = 84.3 + 5.3 * swing + 2.04 * cos(t * 1.81) - 4.8 * kick;
  const arm = y - 11.5 - 2.01 * sin(2.11 * t) - 2.4 * kick;
  const line = x + 8;
  const torch = 0.29 + 0.74 * sin(t * 0.92) + 0.58 * flood;
  const lampX = x + 3, lampY = y - 10.6;
  const dx = cos(torch), dy = sin(torch);
  for (let j = max(0, floor(lampY) - 28); j <= min(POOL, lampY + 46); j++) {
    for (let i = max(0, floor(lampX) - 15); i < W; i++) {
      const r = (i - lampX) * dx + (j - lampY) * dy;
      if (r < 0 || r > 51) continue;
      const q = abs((j - lampY) * dx - (i - lampX) * dy);
      const wedge = S(2 + r * 0.24, r * 0.14, q) * S(49, 4, r);
      if (wedge > 0) wash(3 * (W * j + i), mint, 0.42 * wedge);
    }
  }
  for (let j = 0; j < arm; j++) {
    fibre(31 + (line - 31) * j / arm, j, peach, 0.91);
  }
  cord(line, arm - 1, line - 3, y + 2, 0.61, 0.59, yellow);
  for (let j = ceil(y + 1); j < POOL; j++) {
    const u = (j - y) / (POOL - y);
    fibre(line - 3 + (32 - line) * u + 2.71 * u * sin(u * 7 - t * 1.51), j, peach, 0.58);
  }
  // Pack, far leg and boot.
  const bend = 1.93 * sin(t * 2.09) - 2.5 * kick;
  oval(x - 6.4, y - 2.7, 3.3, 5.7, amethyst);
  cord(x - 8.21, y - 4.8, x - 7.71, y - 1.2, 0.92, 0.92, violet);
  cord(x + 1, y + 1, x + 8, y + 1.2 + bend, 2.17, 1.76, rose);
  cord(x + 8, y + 1.2 + bend, x + 10, y + 6 + bend, 1.81, 1.44, rose);
  cord(x + 10, y + 6 + bend, x + 12, y + 5.39 + bend, 1.78, 1.19, blue);

  // Orange oversuit and harness straps.
  cord(x - 1.3, y - 6, x, y + 1, 4.11, 4.39, hot);
  cord(x - 4, y - 4.3, x + 2, y + 1.2, 0.91, 0.72, black);
  cord(x - 4, y + 0.2, x + 2, y - 0.42, 0.89, 0.86, dark);
  dot(x + 2, y + 0.45, 1.26, white);
  cord(x - 0.39, y + 2, x + 4, y + 4.21, 2.31, 2.08, hot);
  cord(x + 4, y + 4.21, x + 4.9 + bend, y + 10, 1.98, 1.68, peach);
  cord(x + 5 + bend, y + 10.49, x + 7.58 + bend, y + 11.11, 1.9, 1.48, cobalt);

  cord(x + 1, y - 3, line - 1, y - 5, 2.17, 1.68, hot);
  cord(line - 1, y - 5, line, arm, 1.66, 1.3, peach);
  dot(line, arm, 1.71, white);
  cord(x - 4.5, y - 4.5, x - 1.4, y - 2.1, 1.69, 1.38, yellow);
  dot(x + 0.9, y - 1.49, 1.42, white);

  // Helmet shell, chin, visor and carbide lamp.
  const hx = x - 2, hy = y - 10.42;
  oval(hx, hy, 6.68, 6.46, black);
  oval(hx, hy - 0.91, 6.11, 5.74, yellow);
  oval(hx + 0.96, hy + 1.34, 5.1, 3.72, dark);
  oval(hx + 1.64, hy + 1.18, 4.18, 2.77, lapis);
  cord(hx - 4.3, hy - 3.26, hx - 2.02, hy - 5.27, 0.81, 0.56, white);
  const open = S(0.04, 0.16, abs(sin(1.7 * t)));
  for (let k = 0; k < 2; k++) {
    oval(hx + 0.55 + k * 3.24, hy + 1.16 + dy * 0.75, 0.68, 0.42 + open, ice);
  }
  cord(hx - 6.18, hy - 1.3, hx + 5.3, hy - 1.48, 0.85, 0.93, hot);
  dot(lampX, lampY - 1, 2.12, black);
  dot(lampX, lampY - 1, 1.59, white);
  dot(lampX + 0.68, lampY - 1, 2.69, yellow, 0.34);
}


// A shy cave salamander surfaces briefly in the light. The feathery
// external gills rock independently in the current.
function salamander(t, tau) {
  const emerge = S(0.18, 1.27, tau) * S(4.62, 3.21, tau);
  if (emerge <= 0) return;
  const x = 28.5 + 1.65 * sin(t * 1.8);
  const y = 211 - 39.5 * emerge + 1.13 * cos(4.5 * tau);
  const cheek = [1, 0.41, 0.58], blush = [1, 0.72, 0.84];
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 3; i++) {
      const u = side * (8 + i * 1.4), v = (i - 1) * 4.6;
      const dx = side * (11 - 1.6 * abs(i - 1));
      const dy = (i - 1) * 6.6 - 1.2 + 1.86 * sin(3.82 * t - i);
      cord(x + u, y + v, x + u + dx, y + v + dy, 2.1, 0.93, rose);
      for (let j = 1; j <= 3; j++) {
        const a = x + u + dx * j / 3, b = y + v + dy * j / 3;
        cord(a, b, a + side * 0.76, b - 2.65, 1, 0.37, cheek);
        cord(a, b, a + side * 2.2, b + 1.8, 1, 0.53, rose);
      }
    }
  }
  oval(x, y + 11, 8, 10, cheek);
  oval(x, y, 14.8, 9.87, blush);
  const eyelid = S(0.03, 0.16, abs(tau - 2.48));
  for (let s = -1; s <= 1; s += 2) {
    oval(x + 8 * s, y - 2, 2.44, 0.64 + 2.09 * eyelid, dark);
    dot(x + 8 * s - 0.62, y - 3.3, 0.81 * eyelid, white);
    oval(x + 10 * s, y + 1.55, 2, 0.88, cheek);
    cord(x, y + 3.2, x + 3.26 * s, y + 1.5, 0.64, 0.55, dark);
    const wave = s > 0 ? S(1.18, 1.6, tau) * S(3.21, 2.83, tau) : 0;
    const wrist = x + 8.34 * s + wave * (3.4 + 1.82 * sin(tau * 10.61));
    cord(x + 6 * s, y + 11, wrist, y + 10 - 5.72 * wave, 1.85, 1.53, cheek);
    oval(wrist, y + 10 - 5.72 * wave, 3.3, 1.87, blush);
  }
}

// Broken reflections of the cave walls and rope, with streaks of
// coloured light directly beneath the two hanging columns.
function pool(t, flood) {
  for (let y = POOL; y < H; y++) {
    const d = y - POOL;
    const u = 6 * sin(t * 2.51 + d * 1.87) + d * 0.32 * cos(t * 1.85 - 0.63 * d);
    const v = POOL - 1 - floor(0.62 * d);
    const ripple = 0.45 + 0.33 * sin(4.71 * t - d * 2.39);
    for (let x = 0; x < W; x++) {
      const p = 3 * (y * W + x);
      const r = 3 * (v * W + clamp(floor(x + u), 0, W - 1));
      const q = 1 - d / 31;
      const poolLight = S(9, 0, abs((x < 32 ? 17 : 46) - x - u)) * ripple;
      img[p] = img[r] * ripple;
      img[p + 1] = min(1, (img[r + 1] * ripple + 0.12 * flood + 0.37 * poolLight) * q);
      img[p + 2] = min(1, 0.097 + (img[r + 2] * ripple + 0.08 + 0.26 * flood + 0.53 * poolLight) * q);
    }
  }
  for (let i = 0; i < 21; i++) {
    const x = hash(i, 72) * 64 + 3 * sin(t * 2.14 + i);
    const y = POOL + hash(73, i) * 21;
    const r = (1.45 + 4.66 * hash(i, 29)) * (0.7 + 0.3 * sin(t * 2.33 + i));
    oval(x, y, r, 0.55, i % 3 ? blue : cyan, 0.56);
  }
  cord(0, 166, 5, 189, 3.5, 4, slate);
  cord(4, 192, 16, 190, 5, 1, dark);
  cord(64, 166, 59, 190, 4, 5.4, basalt);
  cord(59, 191, 44, 191, 4, 1.33, dark);
}

const cx = (i, t) => homes[i][0] + 0.93 * sin(0.91 * t + i * 1.61);
const cy = (i, t) => homes[i][1] + 0.87 * sin(1.14 * t - i * 2.5);
const acceleration = 198;
function rain(i, t, tau, flood) {
  // The neck closes just before the minute. From there the pearl is in
  // free fall, its release point evaluated at the moment of pinching off.
  const dt = tau + 0.05;
  if (dt < -0.23 || dt > 2.9) return;
  const t0 = t - dt;
  const start = cy(i, t0) + 11.12;
  const target = POOL + 3 + (i * 3) % 7;
  const fall = (sqrt(16 * 16 + 2 * acceleration * (target - start)) - 16) / acceleration;
  const base = cx(i, t0);
  const c = i < 2 ? lime : cyan;
  const k = S(-0.23, -0.02, dt);
  if (dt < fall) {
    const y = start + dt * (16 + dt * acceleration * 0.5);
    const radius = 4.18 * k * S(fall, fall - 0.055, dt);
    oval(base, y, radius, radius * 1.36, c);
    dot(base - 0.74, y + 0.71, radius * 0.67, white);
    for (let p = 1; p <= 4; p++) {
      dot(base + sin(i + p), y - 4 * p, 1.7 - p * 0.25, c, k * 0.76);
    }
  }
  const age = dt - fall;
  oval(base, target, 2.7 + 14 * abs(age), 1.4, white, S(-0.062, 0, age) * S(0.31, 0, age));
  if (age <= 0 || age > 1.43) return;
  for (let j = 0; j < 17; j++) {
    const speed = (21 + 42 * hash(i, j)) * (1 + 0.39 * flood);
    const x = base + age * (hash(101, j, i) - 0.5) * 63;
    const y = target - age * (speed - age * 81);
    if (y < target + 0.2) dot(x, y, 0.75 + 0.84 * hash(i, j, 5), j % 3 ? c : white, S(1.24, 0.4, age));
  }
  for (let j = 0; j < 2; j++) {
    const k = age - 0.18 * j;
    if (k < 0) continue;
    const r = 27 * sqrt(k);
    for (let n = 0; n < 50; n++) {
      const a = TAU * n / 50;
      dot(base + r * sin(a), target + 0.24 * r * cos(a) + 1.6 * j, 0.58, c, S(1.17, 0.09, k));
    }
  }
}

function hanging(i, digit, t, tau, active) {
  const x = cx(i, t), home = cy(i, t);
  const warm = i < 2;
  let sx = 1, sy = 1, y = home;
  if (active && tau > -1.36 && tau < 1.8) {
    if (tau < 0) {
      const draw = S(-1.36, -0.41, tau);
      const loose = S(-0.55, -0.052, tau);
      sx = (1 - 0.11 * draw) * (1 - loose);
      sy = (1 + 0.12 * draw) * (1 - loose);
      y += draw * 2.62 + 8.5 * loose;
    } else {
      const expand = S(0, 0.48, tau);
      const rebound = sin(13 * (tau - 0.36)) * S(0.36, 0.48, tau) * S(1.74, 0.5, tau);
      sx = expand * (1 - 0.049 * rebound);
      sy = expand * (1 + 0.063 * rebound);
      y -= 25 * (1 - sy);
    }
  }
  const apex = y - 25 * sy;
  for (let j = 2; j <= apex; j++) {
    const amount = j / (apex || 1);
    const x1 = lerp(homes[i][0], x, amount);
    fibre(x1, j, warm ? lagoon : blue, 0.72);
    if ((j % 9) === 0) dot(x1, j, 0.79, ice, 0.46 + 0.37 * sin(t * 2.6 - j * 0.27));
  }
  if (sx < 0.061) return;
  pendant(x, y, sx, sy, t + i, warm);
  worm(i, digit, x, y, sx, sy, t + i);
}

export default {
  name: 'Glowworm Grotto',
  blurb: 'Read the lime glowworms for hours and the blue pair for minutes. A new drop forms each minute, and the splash on the hour wakes a waving cave salamander.',
  // A close sheet gathers the thin luminous silks into pearl threads.
  layouts: ['hub-tall3'], look: { look: 'opal', gap: 0.36 }, fps: 60, brightness: 0.49, dither: true,
  frame(ctx) {
    const { date } = ctx, t = date.getTime() / 1000;
    const h = date.getHours(), m = date.getMinutes(), sec = secOf(date);
    const digits = [floor(h / 10), h % 10, floor(m / 10), m % 10];
    const tau = sec > 30 ? sec - 60 : sec;
    const next = m + (tau < 0 ? 1 : 0);
    const hour = next % 60 === 0;
    const first = hour ? 0 : next % 10 === 0 ? 2 : 3;
    const flood = hour ? S(-1.14, 0.54, tau) * S(4.7, 2.41, tau) : 0;
    cave(t, tau, flood);
    explorer(t, tau, flood);
    pool(t, flood);
    for (let i = first; i < 4; i++) rain(i, t, tau, flood);
    if (hour) salamander(t, tau);
    // Draw the lowest threads first. The upper pendants occlude them.
    for (let i = 3; i >= 0; i--) hanging(i, digits[i], t, tau, i >= first);
    blitGrid(ctx, img, 1 - ctx.night * 0.41);
  },
};
