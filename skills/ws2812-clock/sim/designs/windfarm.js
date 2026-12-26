// Wind Farm – the apex of the four triangles is the sky, the broad
// foot a field of wheat. The boards mesh tooth to tooth on 4 mm pitch.
import { TAU, clamp, smoothstep, secOf, add, fract } from '../js/kit.js';

const ROW = Math.sqrt(12), CX = -2, CY = 6 * ROW;
const RUST = [1, .045, 0], GOLD = [1, .48, 0], STRAW = [1, .86, .32], FLAX = [.52, 1, 0];
const TEAL = [0, .64, .63], BLUE = [0, .24, .91], PEARL = [.62, .95, 1];

// Rows across all four interlocking triangles alternate by half a pitch.
// The small lookup lets the wind-borne seeds and foil tips cross
// an edge without allocating a neighbourhood for each one.
function map(ctx) {
  const grid = ctx.state.grid = new Int16Array(32 * 30).fill(-1);
  for (const p of ctx.leds) {
    const row = Math.round(p.y / ROW) + 7;
    const x0 = -64 + 2 * (row & 1);
    grid[32 * row + Math.round((p.x - x0) / 4)] = p.i;
  }
}
function splat(ctx, x, y, radius, colour, power) {
  const last = Math.min(29, (y + radius) / ROW + 7);
  const { out } = ctx, grid = ctx.state.grid;
  for (let row = Math.max(0, Math.ceil((y - radius) / ROW + 7)); row <= last; row++) {
    const dx = x + 64 - 2 * (row & 1), dy = y - ROW * (row - 7);
    const end = Math.min(31, (dx + radius) / 4);
    for (let col = Math.max(0, Math.ceil((dx - radius) / 4)); col <= end; col++) {
      const off = grid[32 * row + col] * 3;
      if (off < 0) continue;
      const v = 1 - ((dx - 4 * col) ** 2 + dy * dy) / (radius * radius);
      if (v <= 0) continue;
      const a = v * v * power;
      out[off] += colour[0] * a;
      out[off + 1] += colour[1] * a;
      out[off + 2] += colour[2] * a;
    }
  }
}

// Each pair is a tuft, in half-columns and rows on the field. Even
// rows take even x, odd take odd. The top of each sheaf leans downwind.
const SHEAVES = [
  [-2,0, 0,0, 2,0, 3,1, 4,2, 5,3, 4,4, 3,5, 2,6, 1,7, -1,7, -3,7, -4,6, -5,5, -4,4, -5,3, -4,2, -3,1],
  [-4,2, -3,1, -1,1, 0,0, 1,1, 0,2, -1,3, 0,4, -1,5, 0,6, -3,7, -1,7, 1,7, 3,7],
  [-4,2, -3,1, -2,0, 0,0, 2,0, 3,1, 4,2, 3,3, 2,4, 0,4, -1,5, -2,6, -5,7, -3,7, -1,7, 1,7, 3,7, 4,6],
  [-4,0, -2,0, 0,0, 2,0, 3,1, 4,2, 3,3, 1,3, -1,3, 2,4, 3,5, 2,6, 1,7, -1,7, -3,7, -4,6],
  [0,0, -1,1, -2,2, -3,3, -4,4, -2,4, 0,4, 2,4, 4,4, 4,0, 3,1, 4,2, 3,3, 1,5, 2,6, 1,7],
  [4,0, 2,0, 0,0, -2,0, -3,1, -4,2, -3,3, -1,3, 1,3, 3,3, 4,4, 3,5, 2,6, 1,7, -1,7, -3,7, -4,6],
  [4,0, 2,0, 0,0, -1,1, -2,2, -3,3, -4,4, -5,5, -4,6, -3,7, -1,7, 1,7, 2,6, 3,5, 2,4, 1,3, -1,3],
  [-3,1, -2,0, 0,0, 2,0, 4,0, 5,1, 4,2, 3,3, 2,4, 1,5, 0,6, -1,7],
  [-2,0, 0,0, 2,0, 3,1, 4,2, 3,3, 2,4, 0,4, -2,4, -3,3, -4,2, -3,1, -3,5, -4,6, -3,7, -2,8, 0,8, 2,8, 3,7, 4,6, 3,5],
  [-4,2, -3,1, -2,0, 0,0, 2,0, 3,1, 4,2, 3,3, 2,4, 0,4, -2,4, -3,3, 1,5, 0,6, -1,7, -3,7, -5,7],
];

function wheat(ctx, minute, t, turn, big) {
  const arrived = smoothstep(.035, .62, Math.abs(turn));
  for (let d = 0; d < 2; d++) {
    const tufts = SHEAVES[d ? minute % 10 : Math.floor(minute / 10)];
    for (let j = 0; j < tufts.length; j += 2) {
      const x = (d ? 14 : -18) + tufts[j] * 2;
      const y = ROW * (14 + tufts[j + 1]);
      const ripple = Math.cos(t * 3.1 - x * .18 + y * .11);
      const sheen = (.5 + .5 * Math.sin(t * 2.7 - x * .135 + y * .08)) ** 3;
      const w = arrived * (1 + (1 - arrived) * (.46 * Math.sin(j * .9) - .015 * x));
      const p = 1 - w;
      const target = turn < 0 ? 37 : -41;
      const bend = (.65 + ripple * .58) * (1 - .078 * tufts[j + 1]);
      const a = (big ? 1.85 : 1.06) * p;
      const X = (x + bend) * w + p * target + p * Math.sin(a * TAU + j * .95) * 14;
      const Y = y * w + p * 55 - Math.sin(p * Math.PI) * (11 + 4 * Math.cos(j * 2.6)) + p * 11 * Math.cos(a * TAU + j * .95);
      const power = w * (.85 + .15 * ripple);
      splat(ctx, X, Y, 4.15 - 1.1 * p, FLAX, power * (1 - .5 * sheen));
      splat(ctx, X + .9 + bend, Y - 1.1, 3.54 - .46 * p, STRAW, power * (.4 + .7 * sheen));
    }
  }
}

// Each rotor has three swept, tapered foils. A gust accelerates the
// blades by a whole number of third-turns. When it passes they carry
// on at the same angle and speed, without resetting a phase.
function turbine(ctx, x, y, radius, angle, large, gale) {
  const mast = large ? .2 : .54;
  for (let d = 3; d + y < 77; d += 2) {
    const sway = Math.sin(d * .07) * gale;
    splat(ctx, x + sway, y + d, 3.65, BLUE, mast);
  }
  for (let k = 0; k < 3; k++) {
    const a = angle + k * TAU / 3, dx = Math.cos(a), dy = Math.sin(a);
    const n = large ? 12 : 7;
    for (let j = 1; j <= n; j++) {
      const f = j / n, r = f * radius;
      const bow = r * (.29 - f * f * .32);
      const px = x + r * dx - bow * dy;
      const py = y + r * dy + bow * dx;
      const q = large ? .31 : .49;
      const width = 3.65 + f * (1 - f) * 5.5;
      splat(ctx, px, py, width, f > .8 ? TEAL : BLUE, q);
      if (f > .4) splat(ctx, px + dy, py - dx, 3.25, PEARL, (.08 + .19 * f + .32 * gale) * (large ? .68 : 1));
    }
  }
  splat(ctx, x, y, large ? 5.3 : 4.25, PEARL, 1.08);
}

function pasture(ctx, t, gale, silver) {
  for (const led of ctx.leds) {
    const { x, y, i } = led;
    const abs = Math.abs(x + 2);
    if (abs > 27 && y >= 60) {
      // The triangular corners are the two banks of the valley.
      const wave = Math.sin(t * 2.36 - .14 * x + .16 * y);
      const upper = 75 - (abs - 26) * .42 + 1.4 * wave;
      const green = smoothstep(upper - 2, upper + 3, y);
      add(ctx, i, [0, 1, .22], green * (.24 + .14 * wave));
      add(ctx, i, FLAX, green * smoothstep(upper + 3, upper + .8, y) * (.4 + .29 * wave));
    }
    if (y < -3) {
      // A warm disk at the tip, with cirrus sliding across its face.
      const r = Math.hypot(x, y + 12);
      const cloud = .5 + .5 * Math.cos(.31 * x - t * 2.5 + y * .52);
      const hot = smoothstep(8.3, 4.7, r) * (.54 + .33 * cloud);
      add(ctx, i, [1, .19, .09], hot * (1 - silver));
      add(ctx, i, PEARL, hot * silver);
      add(ctx, i, [0, .22, 1], .19 * cloud);
    }
    if (y > 30 && y < 48 && abs > 24) {
      const wind = .5 + .5 * Math.sin(.26 * x + .76 * y - t * 4);
      add(ctx, i, BLUE, (.14 + gale * .26) * wind ** 3);
    }
  }
}

// Loose chaff drifts up the slope and passes behind the clock.
function seeds(ctx, t, gale, silver) {
  for (let j = 0; j < 11; j++) {
    const f = fract(t * .27 + .382 * j);
    const x = -55 + f * 110;
    const y = 55 - Math.sin(f * Math.PI) * (60 + 13 * Math.sin(j * 1.1)) + Math.sin(7 * f + j) * 3;
    const free = smoothstep(24, 28, Math.hypot(x - CX, y - CY));
    const strength = free * (.28 + gale * .4) * Math.sin(f * Math.PI);
    splat(ctx, x, y, 4.19, TEAL, strength * (1 - silver));
    if (silver) splat(ctx, x, y, 4.19, PEARL, strength * silver);
  }
}

// The hourly gust carries two curling lines of chaff up the flanks.
// At midnight the two eddies pick up the moon's cold reflection.
function streamers(ctx, turn, silver) {
  const strength = 1 - smoothstep(.03, .93, Math.abs(turn));
  if (!strength) return;
  for (let side = -1; side <= 1; side += 2) {
    const cx = CX + side * 39;
    for (let j = 0; j < 34; j++) {
      const f = j / 33;
      const r = 28 - 19 * f;
      const a = f * 5.6 + .47 + turn * 1.95;
      const curve = .5 - .5 * Math.cos(Math.PI * f);
      const x = cx * (1 - curve) + curve * (CX + side * r * Math.cos(a));
      const y = 57 * (1 - curve) + curve * (CY - r * Math.sin(a)) - 10 * Math.sin(f * Math.PI);
      const v = (.55 + .38 * Math.cos(12 * f - turn * 11)) * strength;
      splat(ctx, x, y, 4.11, silver ? PEARL : STRAW, v);
    }
  }
}

function vane(ctx, hour, t, turn) {
  const h = hour % 12;
  const length = smoothstep(0, .65, Math.abs(turn));
  const a = h * TAU / 12, nx = Math.sin(a), ny = -Math.cos(a);
  // The windsock is in front of the rotor. Blanking the blue beneath
  // it keeps the orange stripes visible even when a foil catches up.
  for (const p of ctx.leds) {
    const dx = p.x - CX, dy = p.y - CY;
    const r = dx * nx + dy * ny;
    if (r < 0 || r > CY + 6) continue;
    const d = Math.abs(dx * ny - dy * nx);
    const cover = 1 - length * smoothstep(8, 3.8, d) * smoothstep(CY + 6, CY + 2, r);
    const i = p.i * 3;
    ctx.out[i] *= cover; ctx.out[i + 1] *= cover; ctx.out[i + 2] *= cover;
  }
  for (let j = 0; j < 12; j++) {
    const angle = j * TAU / 12, major = j % 3 === 0;
    const x = CX + CY * Math.sin(angle), y = CY - CY * Math.cos(angle);
    splat(ctx, x, y, major ? 4 : 3.8, TEAL, (major ? .96 : .65) * (j === h ? 1 - length : 1));
    if (j === h) splat(ctx, x, y, 5.4, GOLD, length * 1.33);
  }
  for (let k = 0; k < 14; k++) {
    const f = k / 13;
    const arm = length * (2 + 17 * f);
    const sag = Math.sin(f * Math.PI) * (1.18 + Math.cos(7 * t - 9 * f) * 1.16);
    const x = CX + nx * arm - ny * sag, y = CY + ny * arm + nx * sag;
    splat(ctx, x, y, 6.35 - 2.5 * f, k % 6 < 3 ? GOLD : RUST, .66 * length);
  }
  splat(ctx, CX, CY, 4.65, PEARL, 1.48);
}

export default {
  name: 'Wind Farm',
  blurb: 'A gold windsock points to one of twelve hours. Wheat spells the minutes below, and an hourly gust whirls the seeds up the slope.',
  layouts: ['tri-mountain'], fps: 60, brightness: .6, dither: true,
  // A thin opal layer softens the swept blades without closing the 8.
  look: { look: 'opal', gap: .84 },
  init: map,
  frame(ctx) {
    const { date, t, out } = ctx;
    const s = secOf(date), turn = s < 30 ? s : s - 60;
    const m = date.getMinutes(), big = m === (turn < 0 ? 59 : 0);
    const midnight = big && date.getHours() === (turn < 0 ? 23 : 0);
    const gale = big ? 1 - smoothstep(0, 1.38, Math.abs(turn)) : 0;
    const gust = smoothstep(-1.35, 1.2, turn);
    const phase = 1.24 * t + .42 * Math.sin(.62 * t) + .12 * Math.sin(t * 1.26);
    const spin = (big ? TAU : TAU / 3) * gust;
    pasture(ctx, t, gale, midnight ? gale : 0);
    seeds(ctx, t, gale, midnight ? gale : 0);
    turbine(ctx, -41, 57, 10.2, 1.36 * phase + spin, false, gale);
    turbine(ctx, 37, 57, 10.2, 1.47 * phase + spin + .7, false, gale);
    turbine(ctx, CX, CY, 15.2 + 7 * gale, phase + spin - .26, true, gale);
    if (big) streamers(ctx, turn, midnight);
    vane(ctx, date.getHours(), t, big ? turn : 1);
    wheat(ctx, m, t, turn, big);
    // Match exposure on all four slopes, including during a gust.
    // 91 channels at .60 duty plus idle is 0.73 A per triangle.
    let peak = 0;
    const toe = .026 + .045 * ctx.night;
    for (const p of ctx.layout.panels) {
      let load = 0;
      for (let j = p.start * 3; j < (p.start + p.count) * 3; j++) {
        out[j] = clamp(out[j]) * smoothstep(toe, toe + .062, out[j]);
        load += out[j];
      }
      peak = Math.max(peak, load);
    }
    const gain = Math.min(1 - .6 * ctx.night, 91 / Math.max(1, peak));
    for (let i = 0; i < out.length; i++) out[i] *= gain;
  },
};
