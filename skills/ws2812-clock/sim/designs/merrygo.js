// Viewed down the spindle of a carousel. The arms of the cross each
// frame a different stretch of the same continuous circular ride.
import { blitGrid, clamp, fract, hash, secOf, smoothstep as ease, TAU } from '../js/kit.js';

const N = 192, O = 95.5;
const { abs, ceil, cos, floor, min, max, sin, sqrt } = Math;
const img = new Float32Array(3 * N * N);
const night = [0, 0, 0], brass = [0.6, 0.21, 0.038], gold = [1, 0.63, 0.13];
const lemon = [1, 0.87, 0.42], white = [1, 0.96, 0.79], ivory = [1, 0.76, 0.52];
const scarlet = [0.92, 0.044, 0.046], ruby = [0.43, 0, 0.05], rose = [0.96, 0.14, 0.24];
const aqua = [0, 0.55, 0.63], mint = [0.24, 1, 0.89], teal = [0, 0.24, 0.3];
const ink = [0, 0, 0.092], blue = [0, 0.073, 0.17], plum = [0.21, 0, 0.119];

function pigment(p, c, a) {
  img[p] += (c[0] - img[p]) * a;
  img[p + 1] += (c[1] - img[p + 1]) * a;
  img[p + 2] += (c[2] - img[p + 2]) * a;
}

// Round-ended carving strokes. The base and tip can be different widths.
function cut(x, y, u, v, r, s, c, alpha = 1) {
  const L = u - x, M = v - y, R = max(r, s) + 0.54;
  const a0 = max(0, ceil(min(x, u) - R)), a1 = min(N - 1, floor(max(x, u) + R));
  const b0 = max(0, ceil(min(y, v) - R)), b1 = min(N - 1, floor(max(y, v) + R));
  // Four corners of the bounding box are empty on the five-panel cross.
  // As a horse rounds the bend, whole strokes disappear into those gaps.
  const outside = a1 < 64 || a0 >= 128;
  if (outside && (b1 < 64 || b0 >= 128)) return;
  const inv = 1 / (L * L + M * M || 1);
  for (let j = b0; j <= b1; j++) {
    const arm = j < 64 || j >= 128;
    const left = arm ? max(a0, 64) : a0, right = arm ? min(a1, 127) : a1;
    for (let i = left; i <= right; i++) {
      const t = clamp(((i - x) * L + (j - y) * M) * inv);
      const dx = i - x - t * L, dy = j - y - t * M;
      const d2 = dx * dx + dy * dy;
      if (d2 >= R * R) continue;
      const f = r + (s - r) * t + 0.54 - sqrt(d2);
      if (f > 0) pigment(3 * (j * N + i), c, alpha * min(1, f));
    }
  }
}
function bead(x, y, r, c, a = 1) {
  cut(x, y, x, y, r, r, c, a);
}
function star(x, y, r, c, a = 1) {
  cut(x, y - r, x, y + r, 0.57, 0.57, c, a);
  cut(x - r * 0.8, y, x + r * 0.8, y, 0.57, 0.57, c, a);
  bead(x, y, r * 0.36, c, a);
}

// A little set of spur serifs. The forked flags, V-shaped waist and
// curling feet echo the carve of the horses. x = -2..2, y = -4..4.
const gilt = [
  [[0, -4, 2, -2.5, 2, 2.5, 0, 4, -2, 2.5, -2, -2.5, 0, -4]],
  [[-1.8, -2.4, 0.5, -4.1, 0.5, 3.7], [-1.5, 4, 1.8, 4]],
  [[-2.2, -2.2, -1.3, -3.8, 0.8, -4, 2.1, -2.6, 1.8, -0.7, -2.2, 3.8, 1.9, 3.8, 2.2, 2.4]],
  [[-2.1, -3, -0.3, -4, 2, -3.2, 1.7, -1.4, 0, -0.2, 2.2, 1.2, 2.1, 2.8, 0.6, 4, -1.8, 3.4, -2, 2.4], [-0.7, -0.2, 0.1, -0.2]],
  [[1.2, 4, 1.2, -4, -2.4, 1.4, 2.6, 1.4], [-0.2, 4, 2.3, 4]],
  [[2, -4, -1.7, -4, -2, -0.2, 0.7, -0.9, 2.3, 0.6, 2, 2.9, 0.6, 4, -1.6, 3.6, -2.2, 2.5]],
  [[1.6, -4, -0.5, -3.6, -2.1, -1.5, -2.1, 2.2, -0.4, 4, 1.5, 3.5, 2.2, 1.6, 1.3, -0.1, -0.3, -0.5, -2, 0.7]],
  [[-2.3, -2.7, -2, -3.9, 2.3, -3.9, 0, 0, -0.8, 4], [-1.5, 0, 1.4, 0]],
  [[0, 0, -2.1, -1.5, -1.8, -3.2, 0, -4, 1.9, -3, 2, -1.5, 0, 0, -2.2, 1.7, -1.9, 3.2, 0, 4, 2, 3.2, 2.2, 1.5, 0, 0]],
  [[-1.9, 4, 0.4, 3.5, 2.1, 1.5, 2.1, -2.4, 0.5, -4, -1.5, -3.5, -2.2, -1.7, -1.3, 0.1, 0.3, 0.5, 2, -0.6]],
];

const face = new Float32Array(img.length);
const radius = new Float32Array(N * N), angle = new Float32Array(N * N);
const surface = [];
let made = false;

// Cache the enamel dial and its position map once. Only the moving canopy
// and gallery floor are sampled in polar coordinates during the ride.
function enamel() {
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = x - O, v = y - O;
      if (abs(u) > 32 && abs(v) > 32) continue;
      const p = y * N + x, r = sqrt(u * u + v * v);
      const theta = Math.atan2(u, -v);
      radius[p] = r;
      angle[p] = theta / TAU;
      if (r > 41.25) {
        surface.push(p);
      } else if (r > 39.3) {
        pigment(3 * p, brass, 0.9);
        if (r < 40.1) pigment(3 * p, gold, 0.96);
      } else if (r < 34.8) {
        const lobe = cos(theta * 12) * 0.5 + 0.5;
        pigment(3 * p, blue, 0.35 + 0.6 * lobe * ease(33, 8, r));
        if (r < 22.5 && abs(r - 20 - lobe * 1.9) < 0.48) pigment(3 * p, teal, 0.64);
      }
    }
  }
  for (let i = 0; i < 60; i++) {
    const theta = TAU * i / 60, u = sin(theta), v = -cos(theta);
    if (i % 5) {
      cut(O + 37 * u, O + 37 * v, O + 38 * u, O + 38 * v, 0.48, 0.72, ivory);
    } else {
      const x = O + 29 * u, y = O + 29 * v;
      const h = i / 5 || 12;
      if (i % 15 === 0) star(O + 37 * u, O + 37 * v, 1.85, lemon);
      else bead(O + 37 * u, O + 37 * v, 1.29, gold);
      for (let k = 0; k < (h > 9 ? 2 : 1); k++) {
        const j = h > 9 ? (k ? h - 10 : 1) : h;
        const cx = x + (h > 9 ? (k ? 3.51 : -3.65) : 0);
        for (const path of gilt[j]) {
          for (let p = 2; p < path.length; p += 2) {
            cut(cx + path[p - 2], y + path[p - 1], cx + path[p], y + path[p + 1],
              0.76, 0.85, i % 15 ? ivory : white);
          }
        }
      }
    }
  }
  face.set(img);
  made = true;
}

function canopy(turn, t, festival) {
  for (let j = 0; j < surface.length; j++) {
    const p = surface[j], r = radius[p];
    const f = (angle[p] - turn) * 16;
    const u = fract(f), dart = 1 - (u + u - 1) ** 2;
    const hem = 49.1 + 3.4 * dart;
    if (r <= hem) {
      const c = u > 0.48 ? scarlet : ivory;
      pigment(3 * p, c, (0.34 + 0.44 * dart) * (0.89 + 0.11 * festival));
      if (u < 0.06 || r > hem - 1.14) pigment(3 * p, brass, 0.89);
      if (r > hem - 0.82) pigment(3 * p, gold, 0.72);
    } else if (r < 94.7) {
      pigment(3 * p, (floor(f) & 1) ? plum : ink, (0.36 + dart * 0.094) * ease(54, 57, r));
      if (abs(r - 91.4) < 0.8) pigment(3 * p, brass, 0.72);
      if (abs(r - 94) < 0.61) pigment(3 * p, ruby, 0.8);
    }
  }
  // Bulbs along the pelmet and outer rail travel in opposite directions.
  for (let i = 0; i < 32; i++) {
    const a = (i / 32 + turn) * TAU;
    const g = 0.77 + 0.23 * cos(4 * a + 5 * t);
    const R = (i & 1) ? 53.6 : 50;
    bead(O + R * sin(a), O - R * cos(a), (i & 1) ? 1.31 : 0.9, white, g);
  }
  for (let i = 0; i < 88; i++) {
    const a = i * TAU / 88;
    const g = 0.44 + 0.55 * (0.5 + 0.5 * sin(i * Math.PI / 2 + 5 * t + 12 * festival));
    bead(O + 91.7 * sin(a), O - 91.7 * cos(a), 1.06, (i & 1) ? gold : white, g);
  }
}

// The hands are two ornamental telescoping horse poles. A pin of the
// same colour lights up in the receiving socket throughout the change.
function lance(bearing, long, length, t) {
  const u = sin(bearing), v = -cos(bearing);
  const tip = long ? 37.3 : 21.7, L = tip * length;
  const line = (x, y, a, b, w, q, col, alpha = 1) => cut(O + u * y - v * x, O + v * y + u * x,
    O + u * b - v * a, O + v * b + u * a, w, q, col, alpha);
  const base = long ? mint : gold, cream = long ? white : lemon;
  if (long) {
    line(0, tip, 0, tip, 2.15, 2.15, night);
    line(0, tip, 0, tip, 1.62, 1.62, mint);
  }
  line(0, 0, 0, L, long ? 2.95 : 3.65, 2.28, night);
  line(0, 0, 0, L, long ? 1.73 : 2.73, long ? 0.97 : 1.12, base);
  if (L < 6) return;
  for (let i = 0; i < 8; i++) {
    const k = 5 * i + fract(t * 0.65) * 5;
    if (k < L - 3) line(-1, k - 1, 1, k + 1, 0.57, 0.57, cream, ease(L - 3, L - 5, k));
  }
  const tipLight = ease(6, 11, L);
  if (long) {
    line(0, L - 5, 0, L, 2.05, 0.45, mint, tipLight);
    line(0, L - 5, 0, L - 4, 0.76, 0.38, white, tipLight);
  } else {
    line(0, L - 6.5, 0, L, 4.1, 0.74, night, tipLight);
    line(0, L - 6, 0, L, 3.42, 0.43, lemon, tipLight);
    line(0, L - 6, 0, L - 3, 1.8, 0.16, scarlet, tipLight);
  }
}

function dial(t, h, m, sec, tau, hour) {
  const show = tau < 0 ? ease(0, -0.57, tau)
    : ease(0, 0.36, tau) + 0.068 * sin(13 * (tau - 0.24)) * ease(0.24, 0.36, tau) * ease(1.2, 0.36, tau);
  const bearing = TAU * m / 60;
  // A ring of lamplight runs out through the fringe as the pole lands.
  if (tau > 0.21 && tau < 1.27) {
    const k = (tau - 0.21) / 1.06;
    for (let i = -4; i <= 4; i++) {
      const a = bearing + i * 0.077;
      const bright = sin(Math.PI * clamp(k * 1.61 - abs(i) * 0.14));
      const r = 39 + 17 * k;
      star(O + r * sin(a), O - r * cos(a), 3 * bright, white, bright);
    }
  }
  lance(bearing, true, show, t);
  lance(TAU * ((h % 12) + (m + sec / 60) / 60) / 12, false, hour ? show : 1, t);
  bead(O, O, 5.6, night);
  bead(O, O, 4.63, brass);
  bead(O, O, 3.83, lemon);
  bead(O, O, 2.94, scarlet);
  bead(O - 0.91, O - 1.04, 1.18, white);
}


// Each animal has its own lacquer, mane, blanket and reins. The lighter
// colour is enamel on its near side, the darker is its underside.
const coats = [
  [ivory, [0.54, 0.22, 0.14], ruby, rose, aqua],
  [[0.49, 0.87, 0.97], teal, [0.16, 0.043, 0.31], [0.73, 0.27, 0.92], scarlet],
  [[1, 0.4, 0.16], [0.43, 0.087, 0.046], ruby, gold, teal],
  [[0.94, 0.58, 0.83], plum, blue, aqua, ruby],
  [[0.68, 0.65, 1], [0.19, 0.116, 0.52], teal, mint, rose],
  [[1, 0.56, 0.24], [0.56, 0.109, 0.04], ruby, scarlet, teal],
  [[0.48, 0.99, 0.71], teal, [0.26, 0.05, 0.39], [0.83, 0.25, 0.64], ruby],
  [white, brass, ruby, scarlet, aqua],
  [[1, 0.62, 0.68], plum, [0.13, 0.05, 0.54], [0.55, 0.33, 1], aqua],
];

function pole(a, t, jump) {
  const u = sin(a), v = -cos(a);
  const r = 91 - 2.5 * jump;
  cut(O + u * 50, O + v * 50, O + u * r, O + v * r, 1.2, 1.18, brass);
  for (let i = 0; i < 11; i++) {
    const s = 50 + 4 * i + 4 * fract(t * 0.8);
    if (s < r - 1) {
      cut(O + (s - 1) * u - v, O + (s - 1) * v + u,
        O + (s + 1) * u + v, O + (s + 1) * v - u, 0.7, 0.7, lemon, ease(50, 52, s) * ease(r - 1, r - 3, s));
    }
  }
  bead(O + r * u, O + r * v, 1.82, gold);
  bead(O + r * u, O + r * v, 1, scarlet);
}

function galloper(a, i, t, jump, flight) {
  const [coat, shade, mane, lock, silk] = coats[i];
  const beat = t * 5.7 + i * 1.63, gallop = sin(beat);
  const lift = 1.55 * gallop + 2.7 * jump - flight * 1.3;
  const r = 72.2 + lift;
  const nod = 0.052 * sin(beat + 0.75) - 0.19 * jump;
  const cx = O + r * sin(a), cy = O - r * cos(a);
  const u = cos(a + nod), v = sin(a + nod);
  const stroke = (x, y, x1, y1, w, w1, c, alpha = 1) =>
    cut(cx + x * u - y * v, cy + x * v + y * u,
      cx + x1 * u - y1 * v, cy + x1 * v + y1 * u, w, w1, c, alpha);
  const dot = (x, y, s, c) => bead(cx + x * u - y * v, cy + x * v + y * u, s, c);
  const shape = (x, y, x1, y1, w, w1, c) => {
    stroke(x, y, x1, y1, w + 0.86, w1 + 0.86, night);
    stroke(x, y, x1, y1, w, w1, c);
  };

  // A gallop in four phases. Hind legs push off in succession, forelegs
  // reach and fold, with a dark pair beyond the barrel for depth.
  function leg(front, near) {
    const p = beat + (near ? 0 : 1.43) + (front ? 0 : Math.PI);
    const X = front ? 7 : -8;
    const stretch = 0.47 + 0.43 * sin(p) + 0.33 * jump;
    const kneeX = X + (front ? 4 + 3 * stretch : 2 - 6 * stretch);
    const kneeY = 10 - stretch * (front ? 6.5 : 3.8) + 0.78 * cos(p);
    const ankle = kneeX + (front ? -5.4 + 9.6 * stretch : -4.5 - 1.8 * stretch);
    const footY = kneeY + 5.75 - 1.62 * stretch + sin(p + 0.41);
    const toe = ankle + (front ? 1.5 : -0.3);
    const color = near ? coat : shade;
    stroke(X, 1, kneeX, kneeY, 3.32, 2.01, night);
    stroke(kneeX, kneeY, ankle, footY, 1.98, 1.71, night);
    stroke(X, 1, kneeX, kneeY, 2.59, 1.24, color);
    stroke(kneeX, kneeY, ankle, footY, 1.32, 1.08, color);
    stroke(ankle, footY - 0.51, toe, footY + 1.5, 1.16, 1.64, brass);
    stroke(ankle - 0.69, footY - 0.61, ankle + 0.74, footY - 0.93, 0.6, 0.72, lemon);
  }
  leg(true, false);
  leg(false, false);

  // The tail separates into three painted locks, lagging the saddle.
  const wave = sin(beat - 0.82);
  for (let j = 0; j < 3; j++) {
    const b = j * 2 - 3;
    const tx = -24 - j + 0.96 * cos(beat - 1.7 + j);
    const ty = b + 2.1 * sin(beat - 1.91 + j * 0.41);
    stroke(-10, -2, -17, b - 1 + wave, 2.2, 2.01, mane);
    stroke(-17, b - 1 + wave, -21, b + 1 + wave, 2.01, 1.88, mane);
    stroke(-21, b + 1 + wave, tx, ty, 1.86, 0.51, mane);
    stroke(-10, -2.8, -17, b - 1.81 + wave, 0.73, 0.76, lock);
    stroke(-17, b - 1.81 + wave, -21, b + 0.23 + wave, 0.75, 0.96, lock);
    stroke(-21, b + 0.23 + wave, tx, ty, 0.96, 0.29, lock);
  }

  shape(-8, 0, 7, 0, 6.17, 6.43, shade);
  stroke(-8, -0.7, 7, -0.85, 5.66, 5.63, coat);
  leg(false, true);
  leg(true, true);

  // Arched neck, wind-swept mane and the two pointed wooden ears.
  const head = -10 + 0.73 * sin(beat + 1.14);
  stroke(6, 0, 10.27, head + 0.2, 6.21, 4.17, coat);
  for (let j = 0; j < 4; j++) {
    const k = 11 - j * 2;
    const y = head - 2 + j * 2.2;
    const b = 1.41 * sin(beat + j * 0.65);
    stroke(k, y, k - 5, y - 1.11, 2.11, 2.23, mane);
    stroke(k - 5, y - 1.11, k - 10, y + 1.25 + b, 2.27, 0.52, mane);
    stroke(k, y - 1.11, k - 6, y - 1.95, 0.94, 0.71, lock);
    stroke(k - 6, y - 1.95, k - 10, y + b, 0.79, 0.22, lock);
  }
  shape(10, head - 1.55, 9, head - 7.8, 2.14, 0.31, coat);
  stroke(10, head - 3.25, 9.42, head - 6, 1, 0.17, rose);
  stroke(12, head - 2, 14.35, head - 7, 1.81, 0.36, shade);
  stroke(10, head + 1.17, 15, head, 4.46, 4.3, coat);
  stroke(15, head, 21.02, head + 4.65, 4.22, 2.65, coat);
  stroke(20.47, head + 3.48, 20, head + 5.72, 2.52, 2.12, ivory);
  stroke(15, head - 3.51, 19.37, head + 0.6, 1.22, 0.41, white);
  stroke(11.5, head - 2.9, 13, head + 2.81, 0.76, 0.75, silk);
  stroke(19.72, head + 1.83, 17.75, head + 5.47, 0.94, 0.91, silk);
  dot(21.5, head + 3.4, 0.81, night);
  dot(15.2, head - 0.57, 1.92, night);
  dot(15.9, head - 1.4, 0.69, white);
  dot(12.36, head, 0.96, lemon);
  stroke(17.75, head + 5, 12.24, 0.37, 0.49, 0.59, brass);
  stroke(12.24, 0.37, 3, -4, 0.63, 0.73, silk);
  dot(17.75, head + 5, 1.26, gold);

  // Gilded blanket, scalloped hem, hanging stirrup.
  stroke(-6, -1.51, 3, -1.51, 3.78, 3.81, brass);
  for (let k = 0; k < 3; k++) {
    dot(-6.13 + 4.69 * k, 1.72, 2.48, gold);
    dot(-6.13 + 4.69 * k, 0.8, 2.1, silk);
  }
  stroke(-6, -2, 3, -2, 3.08, 3.29, silk);
  stroke(-6, -5.8, 3, -5.8, 1.38, 1.34, mane);
  stroke(-7, -7, -3, -5.73, 1.26, 0.9, brass);
  stroke(3.8, -7, 2.6, -5, 1, 1, gold);
  stroke(-1.55, -3.47, -1.55, 3.25, 0.61, 0.74, brass);
  dot(-1.55, 4.16, 1.83, gold);
  dot(-1.55, 4.16, 0.92, shade);
  dot(8.2, 1.5, 1.89, silk);
  dot(8.2, 1.5, 0.81, lemon);
  if (flight > 0) {
    // On the hour a hinge in each saddle opens a fan of flying feathers.
    const flap = 0.78 + 0.22 * sin(beat + 0.36);
    for (let j = 0; j < 6; j++) {
      const f = j / 5, x = -1 - (15 - 8.44 * f) * flight;
      const y = -3 - (5 + 11.42 * f) * flight * flap;
      stroke(-1, -2, x, y, 3.1 * flight, flight * 1.3, brass, flight);
      stroke(-1, -2, x, y, 2.5 * flight, flight * 0.84, j % 2 ? lemon : white, flight);
    }
    dot(-1, -2, 2.12 * flight, silk);
    dot(-1, -2, 1.12 * flight, lemon);
  }
}

function ride(turn, t, tau, hour, flight) {
  const jump = ease(-0.58, -0.02, tau) * ease(0.89, 0.14, tau);
  for (let i = 0; i < coats.length; i++) {
    const a = TAU * (turn + i / coats.length);
    // An entire horse fits through each 64-LED aperture. The leading and
    // trailing horses are clipped by the two adjacent corners.
    pole(a, t, jump);
    galloper(a, i, t, jump, flight);
  }
  if (hour) {
    for (let j = 0; j < 80; j++) {
      const k = (tau + 0.54 - hash(22, j) * 2.38) / 2.25;
      if (k <= 0 || k >= 1) continue;
      const distance = 46 + 59 * (2 * k - k * k);
      const a = TAU * hash(j, 18) + k * 1.57;
      const scale = sin(Math.PI * k);
      star(O + distance * sin(a), O - distance * cos(a), 1.9 * scale,
        j % 2 ? white : gold, scale);
    }
  }
}


export default {
  name: 'Gallopers',
  blurb: 'The short gold pole shows the hour. The long mint pole springs into a new socket every minute, and on the hour the horses unfold their wings for a flying lap.',
  // Close opal brings out the painted coats and the polished gold trim.
  layouts: ['hub-cross'], look: { look: 'opal', gap: 0.28 }, fps: 60, brightness: 0.48, dither: true,
  init() { if (!made) enamel(); },
  frame(ctx) {
    img.set(face);
    const { date } = ctx, h = date.getHours(), m = date.getMinutes(), sec = secOf(date);
    const tau = sec > 30 ? sec - 60 : sec, hour = m === (tau < 0 ? 59 : 0);
    const t = date.getTime() / 1000;
    const lap = hour ? ease(-1.33, 3.58, tau) : 0;
    const flight = hour ? ease(-0.96, -0.12, tau) * ease(3.72, 2.22, tau) : 0;
    // Nine mounts against four apertures means one is always in full
    // view. An extra revolution rejoins the normal ride exactly.
    const turn = fract((t - 18) / 24) + lap;
    canopy(turn, t, flight);
    ride(turn, t, tau, hour, flight);
    dial(t, h, m, sec, tau, hour);
    blitGrid(ctx, img, 1 - 0.39 * ctx.night);
  },
};
