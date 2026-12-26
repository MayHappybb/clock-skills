// The triangle points west. Its long edges are the two vanes of a
// weathercock's tail, carrying gilt hours above verdigris minutes.
import { clamp, TAU, smoothstep, secOf } from '../js/kit.js';

// A cut feather. Points live on alternate half-rows in adjacent columns.
// The notches follow a 30-degree barb. Wide feet turn back up the shaft.
// No character needs a horizontal line.
const plume = [
  [[2,0],[3,1],[4,2],[4,4],[4,6],[4,8],[4,10],[3,11],[3,13],[2,14],[1,13],[0,12],[0,10],[0,8],[0,6],[0,4],[1,3],[1,1]],
  [[0,4],[1,3],[2,2],[2,0],[2,4],[2,6],[2,8],[2,10],[2,12],[0,14],[1,13],[3,13],[4,14]],
  [[0,4],[0,2],[1,1],[2,0],[3,1],[4,2],[4,4],[3,5],[3,7],[2,8],[1,9],[1,11],[0,12],[0,14],[1,13],[2,12],[3,13],[4,12]],
  [[0,2],[1,1],[2,0],[3,1],[4,2],[4,4],[3,5],[2,6],[3,7],[4,8],[4,10],[4,12],[3,13],[2,14],[1,13],[0,12],[0,10]],
  [[2,0],[1,1],[1,3],[0,4],[0,6],[0,8],[1,7],[2,8],[3,7],[4,8],[4,2],[4,4],[4,6],[4,10],[4,12],[4,14]],
  [[4,0],[3,1],[2,0],[1,1],[0,2],[0,4],[0,6],[1,5],[2,6],[3,7],[4,8],[4,10],[4,12],[3,13],[2,14],[1,13],[0,12]],
  [[4,0],[3,1],[2,2],[1,3],[0,4],[0,6],[0,8],[0,10],[0,12],[1,13],[2,14],[3,13],[4,12],[4,10],[4,8],[3,7],[2,6],[1,5]],
  [[0,4],[0,2],[1,1],[2,0],[3,1],[4,0],[4,2],[4,4],[3,5],[3,7],[3,9],[2,10],[2,12],[2,14]],
  [[2,0],[3,1],[4,2],[4,4],[3,5],[2,6],[1,7],[0,8],[0,10],[0,12],[1,13],[2,14],[3,13],[4,12],[4,10],[4,8],[3,7],[1,5],[0,4],[0,2],[1,1]],
  [[0,14],[1,13],[2,12],[3,11],[4,10],[4,8],[4,6],[4,4],[4,2],[3,1],[2,0],[1,1],[0,2],[0,4],[0,6],[1,7],[2,8],[3,7]],
];
const gold = [1, .53, .05], mint = [.09, 1, .71], sun = [1, .94, .51], ice = [.48, .95, 1];
const bronze = [.47, .17, 0], shade = [.23, .064, 0], green = [0, .35, .39];
const comb = [1, .068, .04], plum = [.72, 0, .11], wing = [.19, .18, .71];

// Axial coordinates u = column, v = (half-row - u) / 2. Splitting
// a little rhombus in two gives the three nearest LEDs and their exact
// barycentric weights, even where four boards interlock.
function lamp(ctx, u, v, colour, a) {
  if (u < 0 || u > 29 || v > 1 || v < -29) return;
  const led = ctx.state.idx[u * 32 + v + 29];
  if (led < 0) return;
  const k = led * 3, o = ctx.out;
  o[k] += a * colour[0]; o[k + 1] += a * colour[1]; o[k + 2] += a * colour[2];
}
function dot(ctx, x, y, c, a = 1) {
  const v = (y - x) / 2, i = Math.floor(x), j = Math.floor(v);
  const p = x - i, q = v - j;
  if (p + q < 1) {
    lamp(ctx, i, j, c, a * (1 - p - q));
    lamp(ctx, i + 1, j, c, a * p);
    lamp(ctx, i, j + 1, c, a * q);
  } else {
    lamp(ctx, i + 1, j + 1, c, a * (p + q - 1));
    lamp(ctx, i + 1, j, c, a * (1 - q));
    lamp(ctx, i, j + 1, c, a * (1 - p));
  }
}

// The arrow points all the way out of the left tip of the triangle.
// Its pole carries a shorter pair of compass points on a swinging crossbar.
function spindle(ctx, sec, t, big) {
  const ph = TAU * sec / 5;
  const gust = smoothstep(1.35, .12, Math.abs(t)) * (big ? 1 : .45);
  const tilt = .026 * Math.sin(ph) + gust * .13 * Math.sin(7 * t);
  for (let x = 0; x < 30; x++) {
    const y = tilt * x;
    const shine = Math.max(0, Math.cos(x * .28 - 2 * ph)) ** 14;
    dot(ctx, x, y + (x & 1), x <= 3 ? gold : bronze, .57 + .4 * shine);
    if (x < 4) {
      dot(ctx, x, y + x, gold, .68);
      dot(ctx, x, y - x, gold, .68);
    }
    if (x > 23) {
      dot(ctx, x, y - (x - 24), bronze, .8);
      dot(ctx, x, y + (x - 24), bronze, .8);
    }
  }
  for (let y = 2; y <= 14; y += 2)
    dot(ctx, 14, y, y === 12 ? sun : bronze, .69);
  const yaw = .6 * Math.sin(ph) + gust * 2.34 * Math.sin(7 * t);
  for (let j = -5; j <= 2; j++) {
    const x = 14 + j * Math.cos(yaw * .61), y = 8 + j * .57 * Math.sin(yaw);
    dot(ctx, x, y, j === -5 ? gold : shade, .93);
    if (j === -4) {
      dot(ctx, x, y - 2, bronze);
      dot(ctx, x, y + 2, bronze);
    }
  }
  dot(ctx, 14, 2, sun, .93);
}

const crest = [[9,-9],[10,-10],[11,-11],[11,-9],[12,-10],[13,-11],[13,-13],[14,-10],[14,-12]];
const head = [[8,-6],[9,-5],[10,-8],[10,-6],[10,-4],[11,-7],[11,-5],[12,-6],[9,-3],[10,-2],[11,-3],[12,-8]];
const body = [[11,-1],[12,-2],[12,-4],[13,-5],[13,-3],[13,-1],[14,-6],[14,-4],[14,-2],[15,-5],[15,-3],[15,-1],[16,-6],[16,-4],[16,-8],[15,-7]];
const flight = [[12,-4],[13,-5],[13,-3],[14,-4],[15,-5],[15,-7],[15,-9]];
function rooster(ctx, sec, t, big) {
  const beat = sec * TAU / 3;
  const crow = smoothstep(1.04, .14, Math.abs(t)) * (big ? 1 : .36);
  const nod = .4 * Math.sin(beat) - crow * 1.24;
  const headX = .22 * Math.cos(beat) + .77 * crow;
  const flap = .28 * Math.sin(beat * 2) + crow * (1 + Math.sin(t * 13));
  for (const [x,y] of body) dot(ctx, x, y, y < -2 ? green : bronze, x === 16 ? .47 : .91);
  for (const [x,y] of head) dot(ctx, x + headX, y + nod, bronze, .92);
  for (const [x,y] of crest) dot(ctx, x + headX + .21 * Math.sin(beat * 2 + x), y + nod, comb, .99);
  for (const [x,y] of flight) {
    const lift = (x - 12) * flap * .74;
    dot(ctx, x - lift * .26, y - lift, y < -4 ? mint : wing, .66);
  }
  dot(ctx, 7 + headX, -5 + nod, gold, .93);
  dot(ctx, 6 + headX, -6 + nod, gold, .77);
  dot(ctx, 7 + headX, -3 + nod + 2 * crow, bronze);
  dot(ctx, 8 + headX, -2 + .32 * Math.sin(beat * 3), plum);
  dot(ctx, 8 + headX, -4 + nod, comb, .89);
  const blink = smoothstep(0, .12, Math.abs(sec % 4 - 3.42));
  dot(ctx, 9 + headX, -7 + nod, ice, blink);
  if (big && Math.abs(t) < 1.3) {
    for (let j = 0; j < 3; j++) {
      const p = clamp((t + 1.3 - .4 * j) / 1.74);
      dot(ctx, 6 - p * 5, -3.8 * (1 - p), sun, Math.sin(p * Math.PI));
    }
  }
}

function vane(ctx, slot, n, sec, t, active, big) {
  const hour = slot < 2, outer = slot % 2;
  const x0 = outer ? 24 : 17, y0 = hour ? -x0 : x0 - 12;
  const metal = hour ? gold : mint, edge = hour ? sun : ice;
  const age = active ? Math.abs(t) : 4;
  const phase = TAU * sec / 3 + slot * .78;

  // Pale supporting quills follow the two sloping edges. Wind runs from
  // the arrowhead to the wide tail, lifting the ends of the feathers.
  if (outer) {
    for (let i = 0; i < 8; i++) {
      const wave = .5 + .5 * Math.sin(i * .7 - phase * 2);
      const x = 21 + i, y = (hour ? -1 : 1) * (i + 1) + (hour ? 0 : 2);
      dot(ctx, x, y, hour ? bronze : green, .31 + .46 * wave);
    }
  }
  for (const [u,v] of plume[n]) {
    const x = x0 + u, y = y0 + v;
    const far = Math.abs(y - 1) / 25;
    const ripple = Math.sin(phase - x * .5) * .34;
    const lift = 1 - smoothstep(.05, .46 + far * .29, age);
    const twist = Math.sin(lift * Math.PI);
    const dx = (t < 0 ? 1 : -1) * (6 + outer * 2) * lift;
    const dy = (hour ? 1 : -1) * (lift * (4 + 9 * far) + twist * 1.8);
    const shine = Math.max(0, Math.sin(2 * phase - x * .63 - y * .4)) ** 10;
    const a = (1 - smoothstep(.17, .78, lift)) * (.84 + .11 * shine);
    dot(ctx, x + dx, y + dy + ripple, metal, a);
    dot(ctx, x + dx, y + dy + ripple, edge, a * (.56 * shine + .35 * twist));
  }
  if (age < 1.4) for (let i = 0; i < 5; i++) {
    const p = clamp((t + 1.35 - i * .16) / 1.9);
    const x = 4 + p * 28;
    const y = (hour ? -1 : 1) * (x * .63 + (i - 2) * 1.9 + 3 * Math.sin(7 * p));
    dot(ctx, x, y, edge, Math.sin(Math.PI * p) * (big ? .77 : .45));
  }
}

export default {
  name: 'Weathercock',
  blurb: 'Gilt hours ride the upper tail feathers, green copper minutes the lower. A gust ruffles the vane each minute and the rooster crows on the hour.',
  // Opal softens the brass into a single outline, with a shallow gap to
  // preserve the separate barbs of the hour and minute feathers.
  layouts: ['tri-big'], look: { look: 'opal', gap: .35 },
  fps: 60, brightness: .52, dither: true,
  init(ctx) {
    const idx = ctx.state.idx = new Int16Array(32 * 30).fill(-1);
    for (const led of ctx.leds) idx[led.gx * 32 + (led.gy - led.gx) / 2 + 29] = led.i;
  },
  frame(ctx) {
    const h = ctx.date.getHours(), m = ctx.date.getMinutes(), sec = secOf(ctx.date);
    const t = sec > 30 ? sec - 60 : sec;
    const next = (m + (t < 0 ? 1 : 0)) % 60;
    const big = next === 0;
    const digits = [Math.floor(h / 10), h % 10, Math.floor(m / 10), m % 10];
    spindle(ctx, sec, t, big);
    rooster(ctx, sec, t, big);
    for (let s = 0; s < 4; s++) {
      const active = big || s === 3 || (s === 2 && next % 10 === 0);
      vane(ctx, s, digits[s], sec, t, active, big);
    }
    // Thin out the faint tails of the barycentric filter. A frosted
    // package contributes its own halo and a V5 loses the lowest levels.
    const dim = 1 - .6 * ctx.night;
    for (let k = 0; k < ctx.out.length; k++) {
      const v = clamp(ctx.out[k]);
      ctx.out[k] = v * smoothstep(.044, .102, v) * dim;
    }
  },
};
