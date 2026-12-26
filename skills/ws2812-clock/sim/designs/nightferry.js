// The straight edges of the three octagons meet exactly at the axle.
// The outer lights are painted on two round cabin windows. A paddle's
// wash foreshortens their reflections and then the letters themselves.
import { blitGrid, clamp, fract, secOf, smoothstep, TAU } from '../js/kit.js';

// Narrow steam-packet signwriting. A softer stroke of gold (o)
// rounds off the shoulders and picks out the left side of the uprights.
const SIGNS = [
  ['.###.', '#o.o#', '#o..#', '#o..#', '#o..#', '#o..#', '#o.o#', '.###.'],
  ['..#o.', '.##o.', '#.#o.', '..#o.', '..#o.', '..#o.', '..#o.', '.####'],
  ['.###.', '#..o#', '...o#', '...#o', '..#o.', '.#o..', '#o..o', '#####'],
  ['####o', '...o#', '...#o', '.##o.', '...#o', '...o#', '#..o#', '.###.'],
  ['...#.', '..##.', '.#o#.', '#o.#.', '#..#.', '#####', '...#.', '...#o'],
  ['#####', '#o...', '#o...', '####.', '...o#', '....#', '#..o#', '.###.'],
  ['..##o', '.#o..', '#o...', '####.', '#o.o#', '#o..#', '#o.o#', '.###.'],
  ['#####', 'o..o#', '...#o', '..o#.', '..#o.', '.o#..', '.#o..', '.#o..'],
  ['.###.', '#o.o#', '#o.o#', '.###.', '#o.o#', '#o..#', '#o.o#', '.###.'],
  ['.###.', '#o.o#', '#o..#', '#o.o#', '.####', '...o#', '..o#.', '.##..'],
].map(rows => Float32Array.from(rows.join(''), c => c === '#' ? 1 : c === 'o' ? 0.4 : 0));

const W = 48, rgb = new Float32Array(3 * W * 16), glass = new Float32Array(rgb.length);
const GOLD = [1, .65, .18], FOAM = [.22, .92, 1], COPPER = [1, .30, 0];
const AQUA = [0, .24, .40], DEEP = [0, .065, .20], RED = [1, .115, 0];
const sq = x => x * x;

function dot(x, y, c, a) {
  if (x < 0 || x >= W || y < 0 || y >= 16) return;
  const j = (x + W * y) * 3;
  rgb[j] += c[0] * a;
  rgb[j+1] += c[1] * a;
  rgb[j+2] += c[2] * a;
}

function bead(x, y, c, a) {
  // Clip after interpolation, so a reflection passing over the top
  // edge fades through its final fraction of a pixel.
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
  dot(i, j, c, a * (1-f) * (1-g));
  dot(i+1, j, c, a * f * (1-g));
  dot(i, j+1, c, a * (1-f) * g);
  dot(i+1, j+1, c, a * f * g);
}

// Two embossed rims. A passing bank light runs along the brass.
function cabin(x0, value, t, lift, flash) {
  const rocking = .18 * Math.sin(t * 1.73 + x0 * .058);
  for (let x = 0; x < 16; x++) {
    const dx = x - 7.5;
    const high = .55 + .35 * Math.sin(t * 1.92 - dx * .53);
    for (let y = 0; y <= 11; y++) {
      const r = Math.sqrt(dx * dx + sq(Math.min(y - 7.6 - rocking, 0)));
      const edge = clamp(1.05 - Math.abs(r - 7.45));
      if (edge > 0) dot(x0 + x, y, AQUA, edge * high);
    }
    if (Math.abs(dx) === 1.5 || Math.abs(dx) === 5.5) {
      bead(x0 + x, Math.max(0, 7.6 - Math.sqrt(55 - dx * dx)) + rocking,
        COPPER, .42 + flash * .45);
    }
    if (flash) {
      const glint = sq(.5 + .5 * Math.sin(t * 7 - x * .79));
      bead(x0 + x, 7.6 - Math.sqrt(57 - dx * dx) + rocking, GOLD, flash * glint);
    }
  }
  // A swell concertinas one painted window, never substituting a number
  // until the light has been pinched to a line at the minute boundary.
  const h = 1 - lift;
  for (let side = 0; side < 2; side++) {
    const g = SIGNS[side ? value % 10 : value / 10 | 0];
    for (let x = 0; x < 5; x++) {
      const X = x0 + 2 + x + side * 7;
      const glint = .11 * Math.sin(.45 * X + t * 2.05);
      for (let y = 0; y < 8; y++) {
        const a = g[x + y * 5];
        if (!a) continue;
        const Y = 3.04 + rocking + y * h;
        const v = (1 + glint - y * .036) * a * h;
        const j = Y | 0;
        dot(X, j, GOLD, v * (j+1-Y));
        dot(X, j+1, GOLD, v * (Y-j));
      }
    }
  }
}

// The wheel's axle is fixed. Keeping its polar map in two small lookup
// tables removes the per-spoke trigonometry from the 60 Hz update.
const radii = new Float32Array(240), angles = new Float32Array(240);
for (let i = 0; i < radii.length; i++) {
  const u = i % 16 - 7.5, v = (i >> 4) - 7.4;
  radii[i] = Math.hypot(u, v);
  angles[i] = Math.atan2(v, u);
}

function paddles(angle, flash) {
  // Six broad curved paddles and a red iron spider. The angular distance
  // to a blade is periodic at both ends, even with a fast turn of the wheel.
  for (let y = 0; y < 15; y++) for (let x = 16; x < 32; x++) {
    const i = y * 16 + x - 16, r = radii[i];
    if (r > 7.9) continue;
    const a = angles[i] - angle;
    const phase = fract(a * 6 / TAU + .5) - .5;
    const spoke = clamp(1.05 - Math.abs(phase) * r * 1.22);
    const rim = clamp(.85 - Math.abs(r - 5.28));
    const scoop = clamp(1.08 - Math.abs(r - 6.5)) *
                  clamp(1.9 - Math.abs(phase + (r - 6.5) * .07) * r);
    dot(x, y, RED, Math.max(spoke * clamp(6.7 - r), rim * .82) * .88);
    dot(x, y, COPPER, scoop);
    dot(x, y, GOLD, scoop * clamp(r - 5.95) * (.88 + flash));
    dot(x, y, GOLD, clamp(1.62 - r));
    dot(x, y, AQUA, clamp(.62 - Math.abs(r - 7.8)));
  }
  bead(23.5 + 1.6 * Math.cos(angle), 7.4 + 1.6 * Math.sin(angle), FOAM, .85);
}

function river(t, rise, both, flash) {
  // Distort a reflected strip of the actual cabin lights at the changing
  // waterline. Read only rows above the waterline, before colouring them in.
  glass.set(rgb);
  for (let x = 0; x < W; x++) {
    const d = Math.abs(x - 23.5);
    const ripple = Math.sin(t * 4.2 - d * .84) + .53 * Math.sin(t * 7 + x * 1.33);
    const wake = x < 24 && !both ? 0 : smoothstep(5, 10, d) * rise;
    const line = 12.22 + .48 * ripple - wake * (9 - .46 * ripple);
    for (let y = 15; y >= 2; y--) {
      const depth = y - line;
      if (depth < -1) break;
      const j = 3 * (y * W + x);
      const wave = clamp(depth + .85);
      const v = Math.max(0, line - 1 - Math.abs(depth * 1.5)), u = clamp(x + ripple * 1.4, 0, 46.999);
      const source = 3 * ((v|0) * W + (u|0)), a = fract(u), b = fract(v);
      const light = .35 + .32 * Math.sin(t * 5.72 - x * 1.26 + y * 4.78);
      for (let c = 0; c < 3; c++) {
        const i = source + c, k = i + 3 * W;
        const mirror = (glass[i] * (1-a) + glass[i+3] * a) * (1-b) +
                       (glass[k] * (1-a) + glass[k+3] * a) * b;
        rgb[j+c] = rgb[j+c] * (1 - wave) + mirror * wave * light * .62;
      }
      dot(x, y, DEEP, wave * (.54 + light * .71));
      dot(x, y, AQUA, wave * light);
      dot(x, y, FOAM, clamp(1 - Math.abs(depth)) * (.23 + .32 * wake + .13 * ripple + .11 * flash));
    }
  }
}

export default {
  name: 'Delta Belle',
  blurb: 'Read the hours and minutes in the cabin windows either side of the paddle wheel. Its wake washes over the right window each minute and both windows on the hour.',
  // Smoked glass leaves air between the fine spokes while the frosted
  // packages soften the little reflections at the four-millimetre pitch.
  layouts: ['oct-trio'], look: 'smoke', fps: 60, brightness: .47, dither: true,
  frame(ctx) {
    const { date } = ctx, t = date.getTime() / 1000;
    const s = secOf(date), m = date.getMinutes();
    const age = s > 30 ? s - 60 : s;
    const both = s > 30 ? m === 59 : m === 0;
    const rise = 1 - smoothstep(.02, .79, Math.abs(age));
    const flash = both ? 1 - smoothstep(.08, 2.2, Math.abs(age)) : 0;
    // An integral number of extra turns allows evaluation from any instant.
    const angle = .20 + TAU * (fract(t / 6) + smoothstep(-1, 1, age) + (both ? smoothstep(-2, 2, age) : 0));
    rgb.fill(0);
    cabin(0, date.getHours(), t, both ? rise : 0, flash);
    cabin(32, m, t, rise, flash);
    paddles(angle, flash);
    river(t, rise, both, flash);
    // Spray thrown from the paddles describes little ballistic arcs.
    for (let side = -1; side <= 1; side += 2) for (let i = 0; i < 7; i++) {
      const f = fract(t * 1.26 + i / 7);
      const k = (i % 3 + 1) / 3;
      const u = 4.4 + f * (2.2 + k * 1.7 + rise * flash * 4);
      const v = 12 - (2 * k + flash * 9) * f * (1-f) * 4 + f;
      bead(23.5 + side * u, v, FOAM, Math.sin(f * Math.PI) * (.35 + flash * .38));
    }
    // Suppress the near-black colour channels where V5 dies go dark.
    const level = 1 - .55 * ctx.night;
    for (let j = 0; j < rgb.length; j++) {
      const v = clamp(rgb[j]) * level;
      rgb[j] = v * smoothstep(.023, .069, v);
    }
    blitGrid(ctx, rgb);
  },
};
