// Crown Jewel • Across the two boards the columns alternate by half a
// pitch. Each table gives corners in columns and half-pitches. The long
// brilliant cuts fit the tall central facets. The small baguettes use a
// different alphabet, sloping inwards to fit the shoulders of the stone.
import { secOf, TAU, smoothstep as step } from '../js/kit.js';

const { sin, cos, abs, min, max, floor, PI } = Math;
const inner = [
  [[1,-8, 2,-9, 4,-7, 4,5, 1,8, 0,7, 0,-7, 1,-8]],
  [[0,-5, 3,-8, 3,6, 2,7], [1,8, 2,7, 3,8, 4,7]],
  [[0,-5, 0,-7, 2,-9, 4,-7, 4,-3, 0,1, 0,7, 2,9, 4,7, 4,5]],
  [[0,-7, 2,-9, 4,-7, 4,-3, 1,0, 2,-1, 4,1, 4,7, 2,9, 0,7]],
  [[3,8, 3,-8, 1,-6, 1,-4, 0,-3, 0,1, 1,2, 4,-1]],
  [[4,-9, 3,-8, 2,-9, 1,-8, 0,-7, 0,-1, 2,-3, 4,-1, 4,5, 1,8, 0,7]],
  [[4,-7, 3,-8, 0,-5, 0,7, 2,9, 4,7, 4,1, 2,-1, 0,1]],
  [[0,-5, 0,-7, 2,-9, 4,-7, 4,-5, 3,-4, 3,-2, 2,-1, 2,3, 1,4, 1,8]],
  [[1,0, 0,-1, 0,-7, 2,-9, 4,-7, 4,-3, 2,-1, 0,1, 0,7, 2,9, 4,7, 4,1, 2,-1]],
  [[4,-1, 2,1, 0,-1, 0,-7, 2,-9, 4,-7, 4,5, 1,8, 0,7]],
];
const shoulder = [
  [[1,-6, 3,-4, 3,4, 1,6, 0,5, 0,-5, 1,-6]],
  [[0,-3, 2,-5, 2,3, 1,4, 2,5, 3,4]],
  [[0,-3, 0,-5, 1,-6, 3,-4, 3,-2, 0,1, 0,5, 1,4, 2,5, 3,4]],
  [[0,-5, 1,-6, 3,-4, 3,-2, 1,0, 3,2, 3,4, 1,6, 0,5]],
  [[0,-5, 0,1, 1,2, 3,0], [2,-3, 2,5]],
  [[3,-4, 1,-6, 0,-5, 0,-1, 1,-2, 3,0, 3,4, 1,6, 0,5]],
  [[2,-5, 0,-3, 0,5, 1,6, 3,4, 3,0, 2,-1, 0,1]],
  [[0,-3, 0,-5, 1,-6, 3,-4, 3,-2, 2,-1, 2,1, 1,2, 1,6]],
  [[1,0, 0,-1, 0,-5, 1,-6, 3,-4, 3,-2, 0,1, 0,5, 1,6, 3,4, 3,2, 1,0]],
  [[3,0, 2,1, 0,-1, 0,-5, 1,-6, 3,-4, 3,2, 0,5]],
];
const left = [
  [[2,-6, 3,-5, 3,5, 2,6, 0,4, 0,-4, 2,-6]],
  [[0,-4, 2,-6, 2,4, 1,5], [2,4, 3,5]],
  [[0,-2, 0,-4, 2,-6, 3,-5, 3,-1, 0,2, 0,4, 1,5, 2,4, 3,5]],
];

function carve(paths) {
  const dots = new Map();
  for (const path of paths) for (let j = 2; j < path.length; j += 2) {
    const x = path[j - 2], y = path[j - 1];
    const dx = path[j] - x, dy = path[j + 1] - y;
    const n = max(abs(dx), abs(dy) / 2);
    for (let i = 0; i <= n; i++) {
      const u = x + dx * i / n, v = y + dy * i / n;
      dots.set(u * 32 + v, { x: u, y: v });
    }
  }
  return [...dots.values()];
}
const letters = [left, inner, inner, shoulder].map(set => set.map(carve));
const starts = [4, 9, 16, 22];

function cut(state, slot, digit, t, spread, tilt) {
  const right = slot > 1;
  const { map, ink } = state;
  const turn = spread * PI * 0.5;
  const c = cos(turn), s = sin(turn);
  for (const p of letters[slot][digit]) {
    const x = starts[slot] + p.x, y = p.y;
    const f = min(x, 29 - x);
    // The stone cleaves along its long axis. The facets counter-rotate
    // about the two gold claws, hiding their cuts as they go edge-on.
    const half = y < 0 ? -1 : 1;
    const u = x + (right ? 1 : -1) * f * (1 - c) * 0.15;
    const v = y * c + half * f * s * 0.81 + (right ? 1 : 0) + tilt * f;
    const glint = step(0.73, 1, cos(x * 0.61 - y * 0.33 - TAU * t / 4));
    const a = (0.73 + 0.27 * glint) * step(0.04, 0.54, c);
    for (let j = max(0, Math.ceil(u - 1.16)); j <= min(29, floor(u + 1.16)); j++) {
      const first = j + 2 * floor((v - j) / 2);
      for (let k = first; k <= first + 2; k += 2) {
        const led = map[(k + 16) * 30 + j];
        if (!(led >= 0)) continue;
        const r = 0.25 * (3 * (u - j) ** 2 + (v - k) ** 2);
        const q = max(0, 1 - r);
        ink[led] = max(ink[led], q * q * a);
      }
    }
  }
}

export default {
  name: 'Crown Jewel',
  blurb: 'Read hours on the left of the ruby spindle and minutes on the right. The stone splits to turn a fresh facet into view each minute, revealing a gold star on the hour.',
  // The fine girdle of the stone needs separate facets with a dark edge.
  layouts: ['tri-diamond'], look: 'smoke', fps: 60, brightness: 0.435, dither: true,
  init({ state, n, leds }) {
    state.map = new Int16Array(32 * 30).fill(-1);
    state.ink = new Float32Array(n);
    for (const l of leds) state.map[(l.gy + 16) * 30 + l.gx] = l.i;
  },

  frame({ state, date, night, out, leds }) {
    const h = date.getHours(), m = date.getMinutes(), sec = secOf(date);
    const t = m * 60 + sec;
    const turn = sec > 30 ? sec - 60 : sec;
    const hour = t > 1800 ? t - 3600 : t;
    const open = step(0.74, 0, abs(turn)), both = step(0.74, 0, abs(hour));
    const blaze = step(-1.4, -0.04, hour) * step(2.9, 0.33, hour);
    const tilt = 0.022 * sin(TAU * t / 6);
    // Let the purple facets go dark as the star flares, to limit both
    // glare and dissipation in the small triangular boards.
    const dim = (1 - 0.62 * night) * (1 - 0.12 * both);
    const star = both ** 1.5;
    state.ink.fill(0);
    cut(state, 0, floor(h / 10), t, both, tilt);
    cut(state, 1, h % 10, t, both, tilt);
    cut(state, 2, floor(m / 10), t, open, tilt);
    cut(state, 3, m % 10, t, open, tilt);

    for (const { i, gx, gy } of leds) {
      const right = gx > 14, x = min(gx, 29 - gx), y = gy - (right ? 1 : 0);
      const spread = right ? open : both;
      // Reflections change much faster on the sloping edge facets than
      // on the dark, broad face that carries the cuts.
      const z = y / (x + 0.5);
      const face = Math.asin(z) * 6 - TAU * t / 5 + spread * PI;
      const gleam = step(0.74, 1, cos(0.50 * x - 0.23 * y - TAU * t / 4));
      const side = 0.5 + 0.5 * cos(face + (right ? PI : 0));
      const edge = x - abs(y);
      const rim = edge === 0 ? 1 : edge === 2 ? 0.43 : 0;
      const facet = (0.14 + 0.36 * side + 0.17 * gleam) * rim * (1 - 0.65 * spread);
      let R = facet * (right ? 0.92 : 0.47);
      let G = 0;
      let B = facet * (right ? 0.73 : 1);
      if (x === 14) {
        const spin = cos(TAU * t / 3 + (right ? PI : 0));
        const stone = step(5, 0, abs(y));
        R += stone * (0.68 + spin * 0.32);
        B += stone * (0.35 - spin * 0.22);
        G += stone * gleam * 0.25;
      }
      if (x < 3) {
        const prong = x === 0 || edge > 0 ? 0.22 : 0.6;
        R = prong + 0.62 * gleam;
        G = prong * 0.37 + 0.51 * gleam;
        B = 0.25 * gleam;
      }

      // The lower facet turns up in the cleft. Its moving highlight
      // travels back to the claws as the setting locks closed.
      const crease = step(0.21, 0, abs(abs(z) - spread * 0.77));
      const arc = spread * crease;
      const streak = (0.2 + 0.51 * abs(z)) * blaze * step(2.4, 0, abs(14 - x - abs(hour) * 10));
      R += spread * (0.06 + 0.59 * arc) + streak;
      G += spread * 0.32 * arc + streak * 0.56;
      B += spread * (0.09 + 0.32 * side) + 0.24 * streak;
      if (star > 0) {
        const dx = 0.866 * (gx - 14.5), dy = 0.5 * (gy - 0.5);
        const radius = Math.sqrt(dx * dx + dy * dy);
        const spin = cos(3 * (Math.atan2(dx, dy) + hour * 1.5)) ** 8;
        const gold = step(1, -0.42, radius - (2.58 + 4 * spin) * star) * step(0, 0.12, star);
        const core = step(2.6, 0, radius);
        R += gold;
        G += gold * (0.58 + 0.58 * core);
        B = B * (1 - gold) + gold * core;
      }
      const k = state.ink[i];
      // The small outer stones leave little room for a margin.
      // Keep reflections here saturated and clear of the pale numerals.
      const shade = x >= 3 && x <= 8 ? 0.74 + 0.26 * spread : 1;
      R *= shade;
      B *= shade;
      out[i * 3] = dim * min(1, R + k * (right ? 1.27 : 0.54));
      out[i * 3 + 1] = dim * min(1, G + k * (right ? 1.08 : 1.18));
      out[i * 3 + 2] = dim * min(1, B + k * (right ? 0.89 : 1.37));
    }
  },
};
