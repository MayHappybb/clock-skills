// A break between two shelves of staghorn coral. The two panels meet at
// the fish's gill. Its longest spines reach back across the join.
import { blitGrid, clamp, fract, hash, lerp, secOf, smoothstep as S } from '../js/kit.js';

const W = 128, H = 64;
const img = new Float32Array(W * H * 3);
const { sin, cos, min, max, sqrt, abs, floor, ceil } = Math;
const black = [0, 0, 0], ice = [0.88, 1, 0.95], water = [0, 0.32, 0.62];
const sun = [1, 0.62, 0.19], blush = [1, 0.29, 0.17], sand = [1, 0.74, 0.46];
const cherry = [0.77, 0.038, 0.046], garnet = [0.28, 0, 0.038], ruby = [0.48, 0, 0.077];
const ink = [0, 0, 0.045], indigo = [0.042, 0, 0.16], plum = [0.26, 0.043, 0.28];

function paint(p, c, a) {
  img[p] += a * (c[0] - img[p]);
  img[p + 1] += a * (c[1] - img[p + 1]);
  img[p + 2] += a * (c[2] - img[p + 2]);
}

// A dab or a rounded, tapered stroke in LED coordinates.
function stroke(x, y, u, v, r, q, c, a = 1) {
  const dx = u - x, dy = v - y, D = 1 / (dx * dx + dy * dy || 1);
  const m = max(r, q) + 0.55;
  const x0 = max(0, ceil(min(x, u) - m)), x1 = min(W - 1, floor(max(x, u) + m));
  const y0 = max(0, ceil(min(y, v) - m)), y1 = min(H - 1, floor(max(y, v) + m));
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const f = clamp(((i - x) * dx + (j - y) * dy) * D);
      const ax = i - x - dx * f, ay = j - y - dy * f;
      const d = r + (q - r) * f + 0.52 - sqrt(ax * ax + ay * ay);
      if (d > 0) paint(3 * (j * W + i), c, a * min(1, d));
    }
  }
}
function dot(x, y, r, c, a = 1) {
  stroke(x, y, x, y, r, r, c, a);
}

// The first path of each species starts at its holdfast. The tiny forked
// antlers are part of the cut: no two species have the same branching.
const horns = [
  [[0, 6, -1, 0, -5, -3, -6, -9, -5, -16, -2, -21, 2, -21, 5, -18, 6, -10, 5, -4, 2, -1, -1, 0],
   [-5, -13, -9, -16], [2, -21, 4.5, -24.5], [5, -5, 8.5, -7]],
  [[1, 6, 1, -5, 2, -14, 1, -21, -2, -18, -6, -16],
   [1, -1, -2, -1, -5, 0], [1, -1, 3, -1, 6, 0], [2, -12, 5, -15], [-4, -17, -6, -19]],
  [[-3, 6, -5.5, 0, -4, -5, 4, -12, 5.5, -16, 4, -20, 0, -22, -4, -20, -6, -17],
   [-5.5, 0, 1, -1, 6, 0], [3, -1, 6, -4], [0, -22, -1, -24], [5, -14, 8, -16]],
  [[-1, 6, 0, 0, 4, -2, 6, -6, 4, -10, -1, -11, 4, -15, 5, -19, 2, -21, -5, -21],
   [0, 0, -2, 0, -4, -1, -6, -4], [-3, -21, -5, -23], [4, -10, 7, -11], [4, -2, 7, -2]],
  [[4, 6, 4, 0, 3.75, -11, 4.5, -16],
   [1.5, -22, -3, -15, -6, -8, 1, -7, 7, -8], [-5, -11, -8, -13], [4, -13, 7, -16]],
  [[-2, 6, 0, 0, 5, -2.5, 6, -7, 4, -11, 0, -12, -5, -11, -4, -21, 1, -20.5, 6, -21.5],
   [0, 0, -1, 0, -3, -0.5, -5, -2], [-4, -17, -7, -19], [1, -21, 2, -24], [5, -9, 8, -9]],
  [[1, 6, 0, 0, -4, -2, -6, -7, -5, -14, -1, -20, 5, -22],
   [-5, -9, 0, -12, 4, -11, 6, -7, 5, -3, 2, -1, 0, 0], [-2, -18, -2, -22], [5, -4, 8, -6]],
  [[-3, 6, -3, -2, -1, -9, 6, -21, 1, -20.5, -5, -21.5, -6, -18],
   [2, -14, 6, -14.5], [-2, -5, -5, -8], [-2, -21, -3, -24]],
  [[0, 6, 0, 0, 4, -1, 6, -5, 5, -9, -3.5, -13, -5, -17, -3, -21, 1, -22, 5, -19, 5, -15, 3, -13, -4, -10, -6, -6, -5, -2, 0, 0],
   [-4, -19, -7, -21], [5, -6, 8, -8], [-4, -2, -7, -3]],
  [[-3, 6, -3, 0, 2, -2, 5, -7, 6, -14, 4, -20, 0, -22, -4, -21, -6, -17, -5, -13, -2, -10, 2, -10, 5, -12],
   [-4, -20, -5, -23], [5, -7, 8, -9], [1, -2, 1, 1]],
];
const buds = [0.86, 1, 0.69], polyp = [0.12, 0.89, 0.64], jade = [0, 0.46, 0.47];
const lipBlue = [0, 0.22, 0.32], sponge = [0.24, 0.27, 0.67];
const ledges = [[10, 29, 1.01], [31, 33, 0.97], [95, 52, 1.07], [116, 55, 1.18]];

// Accumulate distance to all the branches first so that their junctions
// round into a single carved surface. Only the upper tips sway in the tide.
const dist = new Float32Array(W * H);
function colony(slot, value, t, scale, kick) {
  const [cx, cy, height] = ledges[slot];
  const root = cx + horns[value][0][0] * sqrt(scale);
  stroke(cx, cy + 7, root, cy + 3 * scale, 2.65, 1.22, jade, 0.69);
  const x0 = max(0, cx - 14), x1 = min(W - 1, cx + 14);
  const y0 = max(0, cy - 35), y1 = min(H - 1, cy + 8);
  for (let j = y0; j <= y1; j++) dist.fill(8, j * W + x0, j * W + x1 + 1);
  if (scale < 0.016) return;
  const breadth = sqrt(scale);
  const wave = (y) => y * (0.027 * sin(t * 1.7 + 0.21 * y + slot) + kick * 0.15);
  for (let k = 0; k < horns[value].length; k++) {
    const path = horns[value][k];
    for (let n = 2; n < path.length; n += 2) {
      const ax = cx + breadth * path[n - 2] + wave(path[n - 1]) * scale;
      const ay = cy + height * path[n - 1] * scale;
      const bx = cx + breadth * path[n] + wave(path[n + 1]) * scale;
      const by = cy + height * path[n + 1] * scale;
      const dx = bx - ax, dy = by - ay, D = 1 / (dx * dx + dy * dy || 1);
      const x2 = min(x1, ceil(max(ax, bx) + 4)), y2 = min(y1, ceil(max(ay, by) + 4));
      const r = (path.length <= 6 && k > 0 ? 0.97 : 1.79) * breadth;
      for (let y = max(y0, floor(min(ay, by) - 4)); y <= y2; y++) {
        for (let x = max(x0, floor(min(ax, bx) - 4)); x <= x2; x++) {
          const f = clamp(((x - ax) * dx + (y - ay) * dy) * D);
          const a = x - ax - f * dx, b = y - ay - f * dy;
          const tip = n + 2 === path.length ? f * f * (r < 1.25 ? 0.36 : 0.08) : 0;
          const p = y * W + x;
          dist[p] = min(dist[p], sqrt(a * a + b * b) - r * (1 + tip));
        }
      }
    }
  }
  for (let y = y0; y <= y1; y++) {
    const light = S(cy + 5, cy - 9, y);
    for (let x = x0; x <= x1; x++) {
      const p = y * W + x, d = dist[p];
      if (d > 2) continue;
      paint(3 * p, black, S(2, 0.9, d));
      if (d > 0.55) continue;
      const bevel = y ? clamp((dist[p - W] - d) * 0.8) : 0.5;
      const tint = clamp(0.52 - d * 0.2 + bevel * 0.5);
      paint(3 * p, jade, clamp(0.55 - d));
      paint(3 * p, polyp, light * tint * clamp(0.52 - d));
      const flash = max(0, sin(4 * t + slot - y * 0.38 + x * 0.18));
      paint(3 * p, buds, light * (0.2 + bevel * 0.68 + 0.1 * flash) * clamp(0.5 - d));
    }
  }
  for (const path of horns[value]) {
    const dx = path[path.length - 2], dy = path[path.length - 1];
    dot(cx + breadth * dx + wave(dy) * scale - 0.32,
      cy + height * dy * scale - 0.44, 0.89 * breadth, ice);
  }
}

function reef(left, t) {
  const base = left ? 35 : 61, edge = left ? 45 : 48;
  for (let i = 0; i < edge; i++) {
    const x = left ? i : 127 - i;
    const lip = base + i * (left ? 0.17 : -0.095) + 1.3 * sin(i * 0.41) +
      0.9 * cos(i * 0.76) + 9 * S(edge - 9, edge, i);
    const end = lip + 6 + 6 * cos(i * 0.13) + 9 * S(25, 0, i);
    for (let y = floor(lip) - 1; y < min(64, ceil(end) + 2); y++) {
      const k = y - lip, facet = 1.3 * sin(i * 0.34 + k * 0.63);
      const c = k < 1.4 ? lipBlue : k < 3.8 + facet ? indigo : ink;
      paint(3 * (y * W + x), c, S(-1, 0.4, k) * S(end + 1, end - 2, y));
    }
  }
  for (let i = 0; i < 11; i++) {
    const x = left ? 4 * i : 127 - 4 * i;
    const y = base + i * (left ? 0.68 : -0.38) + 1.2 * sin(i * 1.6);
    const h = 2 + 3 * hash(i, 42), lean = 1.1 * sin(t * 2.4 + i * 5);
    const tip = x + lean + (hash(i) - 0.5) * 3;
    stroke(x, y + 1, tip, y - h, 1.3, 0.84, plum);
    stroke(x, y - 1, x - 2, y - h * 0.61, 0.9, 0.68, ruby);
    dot(tip, y - h, 0.88, i % 2 ? ruby : sponge);
    if (!(i % 3)) {
      stroke(tip, y - h + 1, tip + 2, y - h - 1, 0.61, 0.45, plum);
      dot(tip + 2, y - h - 1, 0.77, blush, 0.68);
    }
  }
}


// The spine runs from snout to caudal peduncle. The head sets the pose,
// the tail follows with increasing amplitude and a delayed beat.
function lion(x, y, tilt, t, gape, flare) {
  const c = cos(tilt), s = sin(tilt), beat = t * 3;
  const bend = (u) => u * u * sin(beat - 0.12 * u) * 0.00135 + 3.4 * S(23, 45, u);
  const mark = (u, v, a, b, r, q, dye, opacity = 1) => {
    stroke(x - c * u + s * v, y + s * u + c * v,
      x - c * a + s * b, y + s * a + c * b, r, q, dye, opacity);
  };
  const spot = (u, v, r, dye, opacity = 1) => dot(x - c * u + s * v, y + s * u + c * v, r, dye, opacity);

  // Each ray has a broad web, a jointed bony spine and bright bead-like
  // spots. Waves run out to the free ends and from ray to ray.
  function fin(kind, count) {
    const rays = [];
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1), arch = sin(f * Math.PI), ph = beat - 4.3 * f;
      let a, b, u, v;
      if (kind === 0) { // dorsal
        a = 11 + 24 * f; b = -3 - arch * 2;
        u = 11 + 38 * f + 2.4 * sin(ph) - 4 * flare;
        v = -18 - 15 * arch + 8 * f + 1.2 * sin(0.86 * ph) - 3 * flare;
      } else if (kind === 1) { // tail
        a = 38; b = (f - 0.5) * 4;
        u = 55 + 5 * arch + 2 * cos(ph);
        v = (f - 0.5) * 22 + 2.6 * sin(ph) + 7.4;
      } else { // enormous spotted pectoral train
        a = 17 + 5 * f; b = 6.5 - 1.8 * f;
        u = 16 + 34 * f + 3.4 * arch + 3.7 * cos(ph * 0.78) - 4 * flare;
        v = 27.8 - 22 * f + 4.6 * arch + 1.9 * sin(0.84 * ph) + 5 * flare * arch;
      }
      const pts = [];
      for (let j = 0; j <= 10; j++) {
        const k = j * 0.1;
        const wave = sin(k * Math.PI);
        const U = lerp(a, u, k) + wave * (kind === 2 ? -4 : -1.6) + k * k * sin(ph - 3 * k);
        const V = lerp(b, v, k) + sin(ph - 4 * k) * k * 1.35 + bend(min(U, 48));
        pts.push(U, V);
      }
      rays.push(pts);
      // Ink under the ribs, leaving clear water between the tips.
      for (let j = 0; j < 16; j += 2) {
        mark(pts[j], pts[j + 1], pts[j + 2], pts[j + 3], 1.95 - j * 0.072, 1.95 - j * 0.072,
          (i & 1) ? ink : garnet, 0.7 - j * 0.032);
      }
    }
    for (let i = 0; i < count; i++) {
      const pts = rays[i];
      const end = i % 3 === 2 && kind !== 1 ? 18 : 20;
      for (let j = 0; j < end; j += 2) {
        const pale = j > 6 && (j + i % 2 * 2) % 8 < 4;
        const bright = pale ? sand : j < 14 ? cherry : blush;
        const r = 1.07 - 0.036 * j;
        mark(pts[j], pts[j + 1], pts[j + 2], pts[j + 3], r, r - 0.08, bright, 0.92);
        if (kind !== 0 && j > 3 && j % 6 === 0) spot(pts[j], pts[j + 1], r, ink);
      }
      if ((i & 1) === 0) spot(pts[end], pts[end + 1], 0.6, sun);
    }
  }
  fin(0, 8);
  fin(1, 7);
  // Soft pelvic pair on the other side.
  for (let j = 0; j < 5; j++) {
    const v = 15 + 1.45 * sin(beat - j * 0.34);
    mark(11, 4, 8 + j * 2, v - j, 1.6, 0.5, j & 1 ? garnet : blush, 0.84);
  }

  // Inverse sample the moving silhouette so that the bands bend with
  // the body instead of sliding over it. Pale ribbons split as they turn.
  for (let j = max(0, floor(y) - 14); j < min(H, ceil(y) + 24); j++) {
    for (let i = max(0, floor(x) - 46); i < min(W, ceil(x) + 3); i++) {
      const u = (x - i) * c + (j - y) * s;
      if (u <= 0 || u > 42) continue;
      const v = (i - x) * s + (j - y) * c - bend(u);
      const r = u < 17 ? 9.5 * sqrt(1 - ((17 - u) / 17) ** 2)
        : 2.2 + 7.3 * S(40, 16, u);
      const d = v / r, p = 3 * (j * W + i);
      if (abs(v) > r + 1.5) continue;
      // Thin pale rays between broad pearl stripes, each with a dark red edge.
      const w = u + 1.72 * cos(3.1 * d + 0.2) - 1.4 * d + 0.0065 * u * u;
      const z = abs(fract((w + 1) / 9.8) - 0.5);
      const light = clamp(0.97 - 0.21 * d - d * d * 0.28);
      const alpha = S(r + 0.4, r - 0.5, abs(v));
      paint(p, black, S(r + 1.8, r + 0.44, abs(v)));
      paint(p, garnet, alpha * light);
      paint(p, cherry, alpha * light * S(0.25, 0.35, z));
      paint(p, sand, alpha * light * S(0.21, 0.115, z));
      if (d < -0.4) paint(p, sun, alpha * 0.29 * (-d - 0.4));
    }
  }
  fin(2, 9);

  // Gill, eyelash-like cirri, flicking chin tassels and a puckering jaw.
  mark(13, -4, 15, 0, 0.71, 0.95, garnet);
  mark(15, 0, 12, 5, 0.95, 0.45, garnet);
  for (let j = 0; j < 2; j++) {
    const wind = sin(t * 2.1 + j);
    mark(8 + j * 2, -5, 6 + j * 5 + wind, -11 - j * 2, 0.94, 0.5, blush);
    spot(6 + j * 5 + wind, -11 - j * 2, 0.78, sand);
    mark(3 + j * 2.5, 3, 3 + j * 3 + wind, 9 + j * 3, 0.86, 0.53, cherry);
    mark(3 + j * 3 + wind, 9 + j * 3, 5 + 4 * j + wind * 2, 10 + 3 * j, 0.6, 0.25, sand);
  }
  const open = 0.48 + 0.26 * sin(4 * t) + 2.7 * gape;
  mark(4, 0.6, -0.2, open - 0.4, 0.63, 0.5 + open * 0.51, black);
  mark(4, 2.3, -0.7, 0.4 + open * 1.45, 1.25, 0.81, blush);
  mark(4, -0.8, -0.8, -0.48, 1.36, 1.06, cherry);
  spot(-0.88, -0.67, 0.8, sand);
  spot(8.2, -2.9, 4.96, black);
  spot(8.2, -3, 4.05, sun);
  spot(7.6 - gape * 0.3, -3.1 + 0.58 * sin(1.22 * t), 2.91, black);
  spot(6.46, -4.7, 1.07, ice);
  spot(9, -2.1, 0.45, water);
}

function bubble(x, y, r, a) {
  const m = r + 0.88;
  for (let j = max(0, ceil(y - m)); j <= min(63, y + m); j++) {
    for (let i = max(0, ceil(x - m)); i <= min(127, x + m); i++) {
      const u = i - x, v = j - y, d = sqrt(u * u + v * v);
      const rim = clamp(0.85 - abs(d - r));
      if (rim > 0) paint(3 * (j * W + i), v < 0 ? water : jade, a * rim * 0.85);
    }
  }
  dot(x - 0.55 * r, y - 0.72 * r, min(1.05, r * 0.25 + 0.28), ice, a);
}

// The surface ripples are separable. Expand sin(x + phase) once per
// scanline, so that evaluating the light costs four multiplies per LED.
const rays = new Float32Array(4 * W);
for (let i = 0; i < W; i++) {
  rays[4 * i] = sin(0.24 * i);
  rays[4 * i + 1] = cos(0.24 * i);
  rays[4 * i + 2] = sin(0.52 * i);
  rays[4 * i + 3] = cos(0.52 * i);
}
function sea(t) {
  // Blue shafts falling diagonally out of a rippled patch of surface.
  img.fill(0);
  const tilt = 0.73 + 0.05 * sin(t);
  for (let j = 0; j < 54; j++) {
    const f = S(54, -8, j);
    const shift = tilt * j + 1.15 * sin(j * 0.23 + t);
    const a = shift * 0.24 + t * 0.91, b = shift * 0.52 - t;
    const sa = 0.34 * sin(a), ca = 0.34 * cos(a), sb = 0.18 * sin(b), cb = 0.18 * cos(b);
    const blue = 0.046 * S(0.26, 0.58, f);
    for (let i = 0; i < W; i++) {
      const k = 4 * i, p = (j * W + i) * 3;
      const shaft = 0.66 + rays[k] * ca + rays[k + 1] * sa + rays[k + 2] * cb + rays[k + 3] * sb;
      const v = f * S(38, 103, i + shift) * shaft;
      img[p + 1] = 0.112 * max(0, v - 0.15);
      img[p + 2] = 0.24 * v + blue;
    }
  }
  for (let k = 0; k < 38; k++) {
    const x = 128 * fract(hash(k, 31) + t / 38);
    const y = 68 * fract(hash(k, 12) - t / 17);
    dot(x, y, 0.38 + 0.24 * sin(t + k), water, 0.61);
  }
  for (let k = 0; k < 13; k++) {
    const x = 5 + 82 * hash(k, 6) + sin(t * 1.8 + 22 * k);
    const y = 72 * fract(hash(k) - t * (0.072 + hash(k, 4) * 0.11)) - 5;
    bubble(x, y, 0.61 + hash(k, 3) * 1.15, 0.6);
  }
}

// A little cleaning station above the right-hand reef.
function shrimp(x, y, t, a) {
  const bob = 0.7 * sin(t * 5);
  for (let i = 0; i < 2; i++) {
    stroke(x, y, x - 4, y - 3 + 2 * i, 0.41, 0.32, ice, a);
    stroke(x - 4, y - 3 + 2 * i, x - 10, y - 4 + i * 3 + bob, 0.31, 0.21, ice, a);
  }
  for (let i = 0; i < 4; i++) {
    stroke(x + 1 + i * 1.5, y, x + i + sin(i + t * 7), y + 3 - i * 0.3, 0.5, 0.27, sun, a);
  }
  stroke(x + 1, y, x + 6, y - 2, 1.7, 1.38, cherry, a);
  stroke(x + 6, y - 2, x + 9, y + bob, 1.4, 0.88, blush, a);
  stroke(x + 9, y + bob, x + 11, y - 1 + bob, 0.66, 1.34, sun, a);
  dot(x + 4, y - 1.55, 1.1, sand, a);
  dot(x, y - 0.8, 1.26, ice, a);
  dot(x - 0.4, y - 0.9, 0.75, black, a);
}


// The minute's single air pearl becomes a shower of spawn on the hour.
// The fry turn together above the parent's spines and cross the seam.
function brood(tau, t) {
  for (let i = 0; i < 13; i++) {
    const k = (tau + 0.75 - i * 0.115) / 3.4;
    if (k < 0 || k > 1) continue;
    const a = S(0, 0.16, k) * S(1, 0.88, k);
    const x = 140 - k * 162 + 14 * hash(i, 11);
    const y = 6 + 14 * hash(i, 9) + k * k * 41 + 4.6 * sin(i * 4 + k * 8);
    const flick = 1.1 * sin(t * 13 + i);
    stroke(x + 7, y - flick, x + 10, y + flick, 0.8, 2, blush, a);
    stroke(x, y, x + 6, y - flick * 0.3, 2.1, 1.1, cherry, a);
    stroke(x + 2, y - 2, x + 3, y + 1.3, 0.66, 0.76, sand, a);
    dot(x, y - 0.44, 0.92, ink, a);
    dot(x - 0.31, y - 0.76, 0.38, ice, a);
  }
}

function burst(j, tau, t, big) {
  const [x0, y0] = ledges[j];
  const size = big ? 28 : 16;
  for (let i = 0; i < size; i++) {
    const k = (tau + 0.46 - hash(i, j) * 0.37) / (1.58 + 0.68 * hash(j, i));
    if (k < 0 || k > 1) continue;
    const f = S(0, 0.11, k) * S(1, 0.32, k);
    const x = x0 + (hash(i, 5) - 0.5) * (10 + sqrt(k) * size * 1.8) + sin(t * 5 + i);
    const y = y0 - hash(i, 4) * 17 - k * (25 + 23 * hash(j, i));
    const r = 0.55 + hash(i, 2) * (big ? 2.55 : 1.5);
    if (big && i % 3 === 0) dot(x, y, r * 0.6, sun, f);
    else bubble(x, y, r, f);
  }
}

export default {
  name: 'Lionfish',
  blurb: 'Read the high reef for hours and the low reef for minutes. A puff from the lionfish folds the coral into buds, and a school of striped fry sweeps through on the hour.',
  // A close opal sheet blends the cream-and-red bands without closing
  // the black gaps between the free ends of the rays.
  layouts: ['hub-x2'], look: { look: 'opal', gap: 0.38 }, fps: 60, brightness: 0.48, dither: true,
  frame(ctx) {
    const { date } = ctx, t = date.getTime() / 1000;
    const h = date.getHours(), m = date.getMinutes(), sec = secOf(date);
    const time = [floor(h / 10), h % 10, floor(m / 10), m % 10];
    // Both sides of a boundary use the same signed time and change mask.
    const tau = sec > 30 ? sec - 60 : sec;
    const big = (m + (tau < 0 ? 1 : 0)) % 60 === 0;
    const carry = (m + (tau < 0 ? 1 : 0)) % 10 === 0;
    const breath = S(-2, -1.12, tau) * S(0.27, -0.83, tau);
    const rush = big ? S(-1.76, -0.19, tau) * S(4.36, 1.54, tau) : 0;
    const x = 80 + 3.55 * sin(t * 0.82) + 1.75 * cos(t * 2.1) + 3 * breath - 4 * rush;
    const y = 25.2 + 3.05 * sin(1.33 * t) + 1.85 * sin(0.51 * t) - 2.6 * breath + rush * 4;
    const angle = 0.245 + 0.072 * sin(1.64 * t) + 0.04 * cos(3.13 * t) - 0.147 * breath;

    sea(t);
    const hide = S(-1.88, -0.72, tau) * S(2.98, 1.19, tau);
    shrimp(97 + 10 * sin(1.21 * t) + hide * 42, 12 + 4.8 * cos(1.44 * t) - 4 * hide, t, 1 - hide);
    lion(x, y, angle, t, breath, rush);
    if (big && tau > -1 && tau < 4.54) brood(tau, t);

    reef(true, t);
    reef(false, t);
    for (let j = 0; j < 4; j++) {
      const active = big || j === 3 || (j === 2 && carry);
      const u = tau < 0 ? S(-0.02, -0.6, tau) : S(0, 0.52, tau);
      const spring = tau > 0.25 ? sin((tau - 0.25) * 12) * S(1.29, 0.25, tau) : 0;
      const curl = S(-0.7, -0.2, tau) * S(0.93, -0.2, tau);
      if (active && tau > -0.46 && tau < 2.4) burst(j, tau, t, big);
      colony(j, time[j], t, active ? u * (1 + 0.095 * spring) : 1, active ? curl : 0);
    }
    if (tau > -1.17 && tau < -0.36) {
      const f = S(-1.17, -0.49, tau);
      const v = S(-1.17, -0.92, tau) * S(-0.36, -0.52, tau);
      const end = carry ? 105 : 115;
      bubble(lerp(x, end, f), lerp(y, 39, f) - 5 * sin(Math.PI * f), 0.65 + f * 4, v);
    }
    blitGrid(ctx, img, 1 - 0.48 * ctx.night);
  },
};
