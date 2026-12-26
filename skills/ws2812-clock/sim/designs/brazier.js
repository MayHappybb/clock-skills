// Ember Relay • Two curved fire baskets share a single jumping coal.
// Use the two families of arcs as the drawing axes. U=20 is the foot
// of each bowl, V=20 its upper arch. A flame rises by reducing U-V.
// W=U+V-20 runs from the far rim towards the throat of each pot.
import { secOf, TAU, smoothstep as step, splat } from '../js/kit.js';

const { abs, min, max, floor, cos, sin } = Math;
const beam = (d, r) => step(r, 0, abs(d));

// Long curling tongues by the outside of each cup, smaller tightly
// rolled ones where the arc intersection angles open up. Pairs are
// (column, U-V). Each step follows one ring, or an upright row.
const long = [
  [[0,4, 0,-2, 1,-3, 1,-7, 3,-9, 5,-7, 5,5, 2,8, 0,6, 0,4]],
  [[0,-4, 3,-7, 3,-9, 3,7], [0,6, 2,8, 5,5]],
  [[0,-4, 0,-6, 3,-9, 5,-7, 5,-3, 2,0, 2,2, 0,4, 0,6, 2,8, 5,5]],
  [[0,-6, 3,-9, 5,-7, 5,-3, 2,0, 3,-1, 5,1, 5,5, 2,8, 0,6]],
  [[4,8, 4,-8, 2,-6, 2,-4, 0,-2, 0,2, 1,1, 2,2, 3,1, 4,2, 5,1]],
  [[5,-9, 3,-7, 2,-8, 0,-6, 0,0, 2,-2, 5,1, 5,5, 2,8, 0,6]],
  [[4,-8, 1,-5, 1,-3, 0,-2, 0,6, 2,8, 5,5, 5,1, 3,-1, 0,2]],
  [[0,-6, 1,-7, 2,-6, 3,-7, 4,-6, 5,-7, 5,-5, 3,-3, 3,-1, 2,0, 2,4, 1,5, 1,9]],
  [[2,0, 0,-2, 0,-6, 3,-9, 5,-7, 5,-3, 0,2, 0,6, 2,8, 5,5, 5,3, 2,0]],
  [[5,-1, 3,1, 0,-2, 0,-6, 3,-9, 5,-7, 5,3, 3,5, 3,7, 1,9]],
];
const short = [
  [[0,-2, 3,-5, 6,-2, 6,2, 3,5, 0,2, 0,-2]],
  [[1,-3, 4,-6, 4,2, 2,4], [2,4, 3,3, 4,4, 5,3]],
  [[0,-2, 0,-4, 2,-6, 5,-3, 5,-1, 1,3, 3,5, 6,2]],
  [[0,-4, 2,-6, 3,-5, 4,-6, 6,-4, 6,-2, 4,0, 5,1, 5,3, 3,5, 0,2], [2,0, 3,-1, 4,0]],
  [[0,-4, 0,0, 1,-1, 2,0, 3,-1, 4,0, 5,-1, 6,0], [4,-6, 4,4]],
  [[6,-4, 5,-5, 4,-4, 3,-5, 2,-4, 1,-5, 0,-4, 0,0, 1,-1, 2,0, 3,-1, 5,1, 5,3, 3,5, 1,3]],
  [[5,-5, 4,-6, 2,-4, 0,-2, 0,2, 3,5, 6,2, 6,0, 4,-2, 0,2]],
  [[0,-4, 1,-5, 2,-4, 3,-5, 4,-4, 5,-5, 6,-4, 6,-2, 3,1, 3,5]],
  [[3,-1, 1,-3, 1,-5, 3,-7, 5,-5, 5,-3, 0,2, 3,5, 6,2, 3,-1]],
  [[6,0, 4,2, 0,-2, 0,-4, 2,-6, 6,-2, 6,2, 3,5, 1,3]],
];

function wick(strokes) {
  const points = new Map();
  for (const a of strokes) for (let k = 2; k < a.length; k += 2) {
    const x = a[k - 2], y = a[k - 1], dx = a[k] - x, dy = a[k + 1] - y;
    const n = dx ? abs(dx) : abs(dy) / 2;
    for (let i = 0; i <= n; i++) {
      const w = x + dx * i / n, q = y + dy * i / n;
      points.set(24 * w + q, { w, q });
    }
  }
  const path = [...points.values()];
  const tip = path.reduce((a, b) => a.q < b.q ? a : b);
  const base = path.reduce((a, b) => a.q > b.q ? a : b);
  return { path, tip, base };
}
const outer = long.map(wick), inner = short.map(wick);
const slot = [
  { letters: outer, x: 1, y: -1, dir: 1 }, { letters: inner, x: 9, y: -1, dir: 1 },
  { letters: inner, x: 15, y: -1, dir: -1 }, { letters: outer, x: 6, y: 0, dir: -1 },
];

// Bilinear footprints on the actual intersecting circles. No interpolation
// through the empty space between the curved boards.
function light(map, field, side, w, q, weight) {
  const u = (20 + w + q) * 0.5, v = (20 + w - q) * 0.5;
  const x = floor(u), y = floor(v);
  for (let a = max(1, x); a <= min(20, x + 1); a++) {
    for (let b = max(1, y); b <= min(20, y + 1); b++) {
      const i = map[side * 441 + a * 21 + b];
      if (i < 0) continue;
      const k = (1 - abs(u - a)) * (1 - abs(v - b));
      field[i] = max(field[i], k * weight);
    }
  }
}

function ignite(state, s, value, t, snuff) {
  const { map, flame, jets } = state;
  const { letters, x, y, dir } = slot[s], { path, tip, base } = letters[value];
  const side = s >> 1;
  const gust = 0.9 * sin(TAU * t * 0.75 + s) + 0.56 * sin(TAU * t / 3 - s * 0.78);
  const lift = 1 - snuff;
  const fire = step(0.33, 0.69, lift);
  for (const p of path) {
    const w = x + p.w * dir, q = p.q + y;
    const wave = sin(q * 0.49 + TAU * t + s * 0.8);
    const head = step(4, -8, q);
    const u = w + (0.13 * gust + 0.10 * wave) * head;
    const v = q * lift + (18 - w) * snuff + wave * 0.26 * head;
    light(map, flame, side, u, v, fire * (1.24 - 0.16 * wave));
  }
  // The foot of a tall flame licks the coals along the curved grate.
  const foot = x + base.w * dir;
  const gap = 18 - foot - (base.q + y);
  for (let j = 1; j < gap; j++) {
    const a = j / gap, w = foot + 0.85 * sin(a * Math.PI) * gust;
    light(map, jets, side, w, base.q + y + j, fire * (0.14 + a * 0.58));
  }
  // Feed the plume from the highest bend of the actual numeral.
  const plume = 5.4 + 2.4 * sin(TAU * t / 1.5 + s) + 1.2 * sin(TAU * t * 1.75 - s);
  for (let j = 1; j <= 6; j++) {
    const w = x + tip.w * dir - 0.36 * j + gust * 0.51 * j;
    const q = tip.q + y - j * 1.42;
    light(map, jets, side, w, q, fire * step(plume + 1, 0, j) * 1.15);
  }
}

const WHITE = [1, 0.88, 0.56], COAL = [1, 0.2, 0.03], ICE = [0.11, 0.76, 1];
function jumper(ctx, t, dir, k) {
  for (let i = 4; i >= 0; i--) {
    const p = cos((t - i * 0.068) * TAU / 4) * dir;
    const x = 11.45 * p, y = 11.5 * p * p - 0.64;
    splat(ctx, x, y, 5.92 - i * 0.44, i ? (dir > 0 ? COAL : ICE) : WHITE, k * (i ? 0.47 - i * 0.08 : 1.15));
  }
}

export default {
  name: 'Ember Relay',
  blurb: 'Read the hours in the amber fire and minutes in blue. A coal leaps from cup to cup to relight the minute, and twin sparks race up the arches on the hour.',
  // A very close opal sheet makes the emitters read as flowing fire,
  // keeping the open counters of the tightly spaced inner tongues.
  layouts: ['arc-pair'], look: { look: 'opal', gap: 0.57 }, fps: 60, brightness: 0.5, dither: true,
  init({ state, leds, n }) {
    state.map = new Int16Array(882).fill(-1);
    state.jets = new Float32Array(n);
    state.flame = new Float32Array(n);
    state.rings = leds.map(l => {
      const u = l.panel ? l.v : l.u, v = l.panel ? l.u : l.v;
      state.map[l.panel * 441 + u * 21 + v] = l.i;
      return { u, v, w: l.w, side: l.panel };
    });
    state.neighbours = state.rings.map(({ u, v, side }) => {
      const k = side * 441 + u * 21 + v;
      return [-21, -1, 1, 21].map(dx => state.map[k + dx]).filter(j => j >= 0 && leds[j].panel === side);
    });
  },

  frame(ctx) {
    const { state, date, night, out } = ctx;
    const H = date.getHours(), M = date.getMinutes(), sec = secOf(date);
    const t = M * 60 + sec;
    const turn = sec > 30 ? sec - 60 : sec;
    const hour = t > 1800 ? t - 3600 : t;
    const change = step(0.74, 0, abs(turn));
    const both = step(0.74, 0, abs(hour));
    const twin = step(2.4, 1.21, abs(hour));
    const dim = 1 - 0.61 * night;
    state.jets.fill(0);
    state.flame.fill(0);
    ignite(state, 0, floor(H / 10), t, both);
    ignite(state, 1, H % 10, t, both);
    ignite(state, 2, floor(M / 10), t, change);
    ignite(state, 3, M % 10, t, change);

    for (let i = 0; i < state.rings.length; i++) {
      const { u, v, w, side } = state.rings[i];
      const q = u - v, snuff = side ? change : both;
      const flick = 0.5 + 0.28 * sin(1.6 * w + 0.87 * q + TAU * 1.25 * t)
        + 0.22 * cos(2.2 * w - 0.24 * q - TAU * 2.4 * t);
      const glow = state.jets[i];
      const c = state.flame[i];
      let halo = 0;
      const near = state.neighbours[i];
      for (let j = 0; j < near.length; j++) halo = max(halo, state.flame[near[j]]);
      const core = step(0.64, 1.23, c);
      const bed = u === 19 ? 0.41 + 0.59 * flick : u === 18 && w < 8 ? 0.64 * flick : 0;
      const gas = (0.66 + 0.34 * flick) * glow + bed;
      const heat = c + gas + 0.17 * halo * flick;
      const root = 0.4 * c + 0.26 * core + gas * 0.1;
      const tip = 0.11 * core;
      let R = side ? tip : heat;
      let G = side ? root + 0.18 * c : root;
      let B = side ? heat : tip;

      // Copper rim, set with cooler gaps between the rivets.
      if (u === 20) {
        const cut = w % 3 === 1 ? 0.5 : 0.2;
        R += cut;
        G += cut * 0.44;
      }
      const burst = snuff * beam(u - 18 + 2 * snuff, 4.5) * (0.62 + 0.38 * flick);
      R += burst * (side ? 0.31 : 1);
      G += burst * 0.76;
      B += burst * (side ? 1 : 0.21);

      // Once an hour the two coals cross. Two arcs of sparks peel
      // away at the junction and climb the unused upper rings.
      const age = hour + 1.03 - (20 - w) * 0.091;
      const streak = step(-0.17, 0, age) * step(1, 0, age) * step(17, 20, v);
      R += streak * (side ? 1 : 0.29);
      G += streak * 0.65;
      B += streak * (side ? 0.19 : 1);
      out[i * 3] = R;
      out[i * 3 + 1] = G;
      out[i * 3 + 2] = B;
    }
    // Two cinders peel away from each long tongue of fire.
    // They accelerate in the updraft and fade out before wrapping.
    for (let j = 0; j < 4; j++) {
      const s = j & 1, p = (t * 0.75 + j * 0.27) % 1;
      const x = 46 + 16.5 * p + 3.1 * sin(TAU * p + j);
      const y = -20.3 - 24 * p * p;
      const a = 0.59 * step(0, 0.44, p) * step(1, 0.67, p);
      splat(ctx, s ? x : -x, y, 4.91, s ? ICE : COAL, a);
    }
    jumper(ctx, t, 1, 1);
    if (twin) jumper(ctx, t, -1, twin);
    for (let i = 0; i < out.length; i++) out[i] = min(1, out[i]) * dim * step(0.016, 0.06, out[i]);
  },
};
