// Vendange. On the rotated triangle gx is a horizontal course, -gy the
// half-steps across it. A grape is one frosted package. Smoke preserves
// the dark air between berries, especially in the high waist of an eight.
import { add, clamp, hash, lerp, mix, secOf, smoothstep, TAU } from '../js/kit.js';

const DY = 2 * Math.sqrt(3);
const { sin, cos, abs } = Math;
const bud = [0.22, 0.72, 0], forest = [0, 0.31, 0.12];
const muscat = [0.45, 1, 0.24], honey = [1, 0.54, 0.13];
const damson = [0.21, 0.13, 1], berry = [1, 0.18, 0.65];
const flash = [1, 0.92, 0.6], saffron = [1, 0.31, 0];
const wick = [0.62, 0.19, 0], flame = [1, 0.45, 0];

// Shoulders sit directly under the clip. Taper the ends to hanging
// drops. Each hex digit marks one berry's abscissa on a staggered row.
const BUNCH = [
  '2468 1379 08a 19 0a 19 028a 1379 46',
  '46 357 246 57 46 57 46 57 2468',
  '2468 139 08a 79 68 35 24 13 02468a',
  '02468 79 68 57 468 79 08a 179 2468',
  '8 79 68 39 28 19 02468a 79 68',
  '02468a 13 02 1357 8 9 0a 19 2468',
  '468 35 24 13 02468 139 08a 1379 246',
  '02468a 19 8 79 68 57 46 35 24',
  '2468 19 0a 19 2468 19 0a 19 2468',
  '2468 19 0a 19 2468a 79 68 57 24',
].map(spec => spec.split(' ').flatMap((row, y) =>
  [...row].map(ch => ({ x: parseInt(ch, 16), y }))));

const grapePaint = Array.from({ length: 4 }, (_, s) =>
  Array.from({ length: 32 }, (_, j) => mix(s < 2 ? muscat : damson, s < 2 ? honey : berry, hash(j, s) * 0.9)));
const places = [[-13, 11], [1, 11], [-21, 21], [9, 21]];
const digits = m => [Math.floor(m / 600), Math.floor(m / 60) % 10, Math.floor(m / 10) % 6, m % 10];

// Half-step coordinates let the picking lights move seamlessly over the
// four interlocked boards. Interpolate only off-lattice fruit.
function light(ctx, x, y, c, power, r = 4.9) {
  if (power <= 0) return;
  const map = ctx.state.map;
  const lim = r * r;
  const x0 = Math.ceil(x - r / 2), x1 = x + r / 2;
  const y0 = Math.max(0, Math.ceil(y - r / DY)), y1 = Math.min(29, y + r / DY);
  for (let k = y0; k <= y1; ++k) {
    const dy = (k - y) * DY;
    for (let q = x0 + ((x0 - k) & 1); q <= x1; q += 2) {
      const i = map[k * 64 + 32 + q], dx = 2 * (q - x);
      const d = 1 - (dx * dx + dy * dy) / lim;
      if (d > 0 && i >= 0) add(ctx, i, c, power * d * d);
    }
  }
}

function hillside(ctx, t, age, hour) {
  const blaze = hour ? smoothstep(-1.6, 0, age) * smoothstep(2.2, 0.35, age) : 0;
  // Four gold sails catch the wind on the narrow summit. A gust
  // adds a full turn every hour, including the turn across midnight.
  const spin = t * TAU / 13 + (hour ? TAU * smoothstep(-1.6, 1.55, age) : 0);
  for (let i = 0; i < 4; ++i) {
    const a = spin + i * TAU / 4;
    for (let j = 1; j <= 4; ++j) {
      const b = a + 0.09 * j;
      light(ctx, j * 1.31 * cos(b), 4.65 + j * 0.75 * sin(b), flame, (0.1 + 0.14 * j) * (1 + 0.64 * blaze), 4.85);
    }
  }
  light(ctx, 0, 4.65, flash, 0.9);
  light(ctx, 0, 6.4, wick, 0.31);
  light(ctx, 0, 7.5, wick, 0.49);
  for (const side of [-1, 1]) {
    // Small bunches on the return of the trellis at each foot.
    const tip = -1 + side * 26;
    const swing = sin(t * 1.7 + side) * (0.46 + blaze);
    for (let j = 0; j < 3; ++j) {
      for (let k = 0; k < 3 - j; ++k) {
        light(ctx, tip + 2 * k - 2 + j + j * swing / 2, 27 + j,
          k % 2 ? berry : damson, 0.27 + 0.07 * sin(2 * t + j + k), 4.3);
      }
    }
    light(ctx, tip + 0.5, 26, bud, 0.51);
    light(ctx, tip - side * 1.35, 25.45, forest, 0.74);
  }
  for (const l of ctx.leds) {
    const y = l.gx, x = -l.gy;
    const k = abs(x + 1), side = x > 0 ? 1 : -1;
    const a = 0.71 + 0.26 * sin(k * 0.73 + 2.7 * t * side + y);
    const autumn = 1 + 0.25 * blaze;
    if (y < 8) {
      if (y === 0 || y === 7 || blaze > 0) add(ctx, l.i, saffron, (0.12 + 0.14 * blaze) * a * (y === 0 || y === 7 ? 1 : blaze));
    } else if ((y === 8 && k > 3) || (y === 10 && abs(x) >= 8)) {
      add(ctx, l.i, forest, a * 0.92);
    } else if (y === 9 || (y === 19 && k >= 15) || (y === 20 && k >= 11 && k <= 17)) {
      add(ctx, l.i, bud, a * 0.46 * autumn);
    } else if (y >= 15 && y <= 18 && k >= 16 + (y === 18 ? 1 : 0)) {
      add(ctx, l.i, forest, a * 0.7 * autumn);
    } else if (y >= 20 && y < 26 && k >= y) {
      add(ctx, l.i, k % 3 ? forest : bud, a * 0.5);
    }
  }

  // A winding lane between the lower triangles. A picking light carries
  // up the slope, dividing at the ridge into the four cut points.
  const phase = 1 - ((t % 5 + 5) % 5) / 5;
  for (let j = 0; j < 9; j++) {
    const y = 25 - 0.84 * j;
    light(ctx, -0.8 + 2.2 * cos(j * 0.73), y, wick, 0.21, 4.5);
  }
  const stop = 1 - smoothstep(0.35, 0.95, abs(age));
  light(ctx, -0.8 + 2.2 * cos(phase * 5.84), 25 - phase * 6.72, flash,
    0.55 * sin(Math.PI * phase) * (1 - stop));
  for (let s = 0; s < 4; s++) {
    const [ox, oy] = places[s];
    const clip = ox + 5;
    const moving = smoothstep(-1.4, -0.43, age);
    const pick = moving * smoothstep(0.12, -0.32, age);
    light(ctx, clip, oy - 1, bud, 0.44 + 0.12 * sin(t * 2.2 + s));
    if ((hour || s >= 2) && pick > 0)
      light(ctx, lerp(-1, clip, moving), lerp(19, oy - 1, moving) - 1.8 * sin(Math.PI * moving),
        flash, 0.79 * pick);
  }
}

function hamper(ctx, t, dt, hour) {
  const squash = smoothstep(-0.1, 0.48, dt) * smoothstep(1.1, 0.48, dt);
  for (let y = 26; y <= 29; y++) {
    const n = 32 - y;
    for (let j = 0; j <= n; j++) {
      const x = -n + 2 * j;
      const rim = y === 26 || y === 29 || j === 0 || j === n;
      const k = rim ? 0.59 : (j + y) % 2 ? 0.29 : 0.1;
      light(ctx, x, y + (29 - y) * squash * 0.16,
        rim ? flame : wick, k * (1 + 0.2 * squash), 4.1);
    }
  }
  for (let j = 0; j < 5; ++j) {
    const bounce = (hour ? 4.3 : 1.6) * sin(Math.PI * smoothstep(0.3 + j * 0.06, 1.22 + j * 0.07, dt));
    light(ctx, -4 + j * 2, 25 - (j % 2) * 0.72 - bounce,
      j % 2 ? berry : damson, 0.31 + 0.08 * cos(t * 4 - j), 4.4);
  }
}

function fruit(ctx, slot, digit, t, age, cut, old = false) {
  const [ox, oy] = places[slot], dark = slot >= 2;
  const paint = grapePaint[slot];
  const sway = 0.35 * sin(t * TAU / 6 + slot) + 0.14 * cos(3 * t + slot);
  const grapes = BUNCH[digit];
  for (let j = 0; j < grapes.length; j++) {
    const {x, y} = grapes[j], h = hash(j, slot), yy = y / 8;
    const glint = Math.max(0, cos(y * 0.58 + x * 0.29 - t * 1.8 + slot)) ** 8;
    const c = paint[j];
    const px = ox + x + sway * yy, py = oy + y;
    const w = 0.73 + 0.18 * h;
    if (old && age > -0.49) {
      // Release just before the boundary. The fruit falls along a
      // separate arc per berry, losing colour as it enters the basket.
      const u = clamp((age + 0.49 - h * 0.18) / (dark ? 0.77 : 0.92));
      const u2 = u * u * (2 - u);
      const gx = lerp(px, 8 * (h - 0.5), u2);
      const gy = lerp(py, 26, u2) - (2 + 3.1 * h) * sin(u * Math.PI);
      light(ctx, gx, gy, c, w * smoothstep(0.94, 0.15, u), 4.08 + 0.62 * sin(Math.PI * u));
      light(ctx, gx, gy, flash, 0.24 * glint * (1 - u), 4.03);
    } else {
      const u = cut && !old ? smoothstep(0.015 + 0.11 * h, 0.33 + yy * 0.33, age) : 1;
      if (u <= 0) continue;
      const cx = lerp(ox + 5, px, u), cy = lerp(oy - 1, py, u);
      light(ctx, cx, cy, c, w * u * u, 4.08);
      light(ctx, cx, cy, flash, u * (0.24 * glint + 0.31 * (1 - u)), 4.03);
    }
  }
}

export default {
  name: 'Vendange',
  blurb: 'Read the pale grapes for hours and the purple ones for minutes. Each ripe bunch tumbles into the basket, and at the hour the entire hillside takes part in the harvest.',
  layouts: ['tri-mountain'], look: 'smoke', brightness: 0.51, fps: 60, dither: true,
  init(ctx) {
    // Even rows have even half-steps. This table saves a spatial
    // search for every grape and includes the short ledge at row 15.
    const map = new Int16Array(30 * 64).fill(-1);
    for (const l of ctx.leds) map[64 * l.gx + 32 - l.gy] = l.i;
    ctx.state.map = map;
  },
  frame(ctx) {
    const { date, out } = ctx;
    const sec = secOf(date);
    const t = date.getTime() / 1000;
    const dt = sec < 30 ? sec : sec - 60;
    const next = (date.getHours() * 60 + date.getMinutes() + (sec >= 30 ? 1 : 0)) % 1440;
    const prev = digits((next + 1439) % 1440), curr = digits(next);
    const hour = next % 60 === 0;
    hillside(ctx, t, dt, hour);
    hamper(ctx, t, dt, hour);
    for (let s = 0; s < 4; ++s) {
      if ((hour || curr[s] !== prev[s]) && dt > -0.5 && dt < 0.7) {
        if (dt < 0.64) fruit(ctx, s, prev[s], t, dt, true, true);
        if (dt >= 0) fruit(ctx, s, curr[s], t, dt, true);
      } else fruit(ctx, s, dt < 0 ? prev[s] : curr[s], t, dt, false);
    }
    const dim = 1 - 0.51 * ctx.night;
    // Roll the skirts of overlapping spots down to black, retaining
    // the midtones of the grapes and their uninterrupted movement.
    for (let i = 0; i < out.length; ++i) {
      const v = Math.min(1, out[i]);
      out[i] = dim * v * smoothstep(0.024, 0.089, v);
    }
  },
};
