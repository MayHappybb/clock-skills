// On tri-ribbon the columns of each board have been turned into rows.
// One more light fits in every row down the track. Both sets of gates
// lean out along those seams, leaving the middle triangle for the race.
import { TAU, clamp, smoothstep as ease, lerp, fract, secOf, hash } from '../js/kit.js';

// Bent lengths of hurdle tape, laid out on a five by ten jig. The inside
// pair of frames sits farther down the track and gets the shorter legs.
const FORMS = [
  [[1,0, 4,0, 5,1, 5,9, 4,10, 1,10, 0,9, 0,1, 1,0]],
  [[.3,2.3, 2.6,0, 3,0, 3,10], [.8,10, 5,10]],
  [[0,1.7, 1.1,0, 4,0, 5,1.1, 5,3.5, .15,8.8, 0,10, 5,10]],
  [[.1,0, 4,0, 5,1.1, 5,3.5, 3.7,4.8, 1.8,4.8], [3.7,4.8, 5,6, 5,8.9, 3.9,10, .9,10, 0,8.9]],
  [[3.7,.25, 0,5.55, 0,6.35, 5,6.35], [3.65,0, 3.65,10]],
  [[5,0, .2,0, 0,4.6, 3.8,4.6, 5,5.8, 5,8.8, 3.9,10, .9,10, 0,8.9]],
  [[4.7,.1, 2.7,.1, 0,3.8, 0,9, 1,10, 4,10, 5,8.9, 5,6.1, 4,5, 0,5]],
  [[0,1.7, 0,0, 5,0, 5,1.2, 1.24,8.7, 1.24,10]],
  [[1.1,0, 3.9,0, 5,1, 5,3.6, 3.8,4.9, 1.2,4.9, 0,3.6, 0,1, 1.1,0],
   [1.2,4.9, 0,6.2, 0,9, 1,10, 4,10, 5,9, 5,6.2, 3.8,4.9]],
  [[.6,10, 2.4,10, 5,6.3, 5,1, 4,0, 1,0, 0,1, 0,3.9, 1,5, 5,5]],
];

const PITCH = Math.sqrt(3) / 2;
const RED = [.93, .035, 0], HOT = [1, .16, 0], PINK = [1, 0, .27];
const COOL = [0, .61, 1], INK = [0, 0, 0], WHITE = [1, .96, .7];
const TRACK = [0, .10, .30], MINT = [0, .98, .53];
const LEMON = [1, .76, 0], APRICOT = [1, .38, .04], VIOLET = [.46, .13, 1];
const bell = x => Math.max(0, 1 - x * x) ** 2;

// Iterate only the short spans touched by a capsule. Keep the strongest
// coverage at bends in the tape so those corners don't flare white.
function stroke(ctx, x0, y0, x1, y1, w, color, alpha = 1) {
  const { rows, mask } = ctx.state, { out } = ctx;
  const r = w / 2, dt = r + .49;
  const dx = x1 - x0, dy = (y1 - y0) * PITCH, inv = 1 / (dx * dx + dy * dy || 1);
  const xMin = Math.min(x0, x1) - dt, xMax = Math.max(x0, x1) + dt;
  const ya = Math.max(0, Math.ceil(Math.min(y0, y1) - dt / PITCH));
  const yb = Math.min(14, Math.floor(Math.max(y0, y1) + dt / PITCH));
  for (let y = ya; y <= yb; y++) {
    const start = 7 - y * .5, oy = (y - y0) * PITCH;
    const end = Math.min(32 + y, Math.floor(xMax - start));
    for (let j = Math.max(0, Math.ceil(xMin - start)); j <= end; j++) {
      const ox = j + start - x0;
      const u = clamp((ox * dx + oy * dy) * inv);
      const d = Math.sqrt((ox - u * dx) ** 2 + (oy - u * dy) ** 2);
      const k = alpha * ease(-.48, .48, r - d), i = rows[y][j];
      if (!color) { mask[i] = Math.max(mask[i], k); continue; }
      const p = 3 * i;
      out[p] += k * (color[0] - out[p]);
      out[p + 1] += k * (color[1] - out[p + 1]);
      out[p + 2] += k * (color[2] - out[p + 2]);
    }
  }
}

function gate(ctx, t, turn, slot, value, fold) {
  const outer = slot === 0 || slot === 3;
  const side = slot < 2 ? -1 : 1;
  const cx = 23 + side * (outer ? 17.6 : 9.45);
  const w = outer ? 4.9 : 4.25, h = outer ? 9.7 : 8;
  const foot = outer ? 11.3 : 11;
  const hit = outer ? -.33 : -.50, spring = outer ? .016 : .142;
  let height = 1;
  if (fold) {
    if (turn < 0) height = 1 - ease(hit, hit + .308, turn);
    else {
      const u = clamp((turn - spring) / .54);
      // The foot stops against the rail. The bar overshoots and comes
      // back a second time under the pull of its return spring.
      height = ease(0, .57, u) + .106 * bell((u - .61) * 4.4) - .034 * bell((u - .85) * 6.7);
    }
  }
  const wave = fract(t / 2 - .23 - (outer ? .12 : 0));
  height *= 1 - .058 * bell((wave - .19) * 9) + .023 * bell((wave - .31) * 10);
  const hinge = foot + 1.35;
  const width = (outer ? 1.29 : 1.12) * (.8 + .2 * height);
  const lean = side * (outer ? .36 : .25);
  const posY = y => hinge - (1.35 + h * (1 - y / 10)) * height;
  const posX = (x, y) => cx + (x / 5 - .5) * w + (posY(y) - foot) * lean + 1.3 * side * (1 - height);

  for (let s of [-1, 1]) {
    const x = cx + s * (w * .5 - .3);
    stroke(ctx, x, 13.1, x + .6 * side, foot + .46, .94, TRACK, .9);
    stroke(ctx, x - .52, 13.1, x + .52, 13.1, .84, COOL, .7);
  }
  const mask = ctx.state.mask;
  mask.fill(0);
  if (height > 0) for (const path of FORMS[value]) for (let j = 2; j < path.length; j += 2) {
    stroke(ctx, posX(path[j-2], path[j-1]), posY(path[j-1]),
      posX(path[j], path[j+1]), posY(path[j+1]), width, null);
  }
  const { xs, ys } = ctx.state, out = ctx.out, base = side < 0 ? LEMON : MINT;
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    const u = (ys[i] + xs[i] * side * .52) * .235 - t * .36;
    const white = ease(.23, .85, Math.cos(TAU * u));
    const k = mask[i] * ease(0, .45, height);
    const p = 3 * i;
    out[p]   += k * (lerp(base[0], 1, white) - out[p]);
    out[p+1] += k * (lerp(base[1], 1, white) - out[p+1]);
    out[p+2] += k * (lerp(base[2], 1, white) - out[p+2]);
  }
  if (height < .89) {
    const a = ease(0, .89, .89 - height);
    stroke(ctx, cx - w * .53, hinge, cx + w * .53, hinge, 1.15, base, a);
  }
}

function lanes(ctx, t) {
  const { rows } = ctx.state;
  for (let j = 0; j < 47; j++) {
    const p = rows[14][j] * 3;
    const k = .28 + .6 * ease(-.5, .7, Math.cos(TAU * (j / 4 + t * 2)));
    ctx.out[p + 1] = .25 * k;
    ctx.out[p + 2] = .72 * k;
  }
  // Perspective fence. Its rail passes the centre at the crest of the hop.
  const u = fract(t / 2), x = 30 - u * 14;
  const a = ease(0, .21, u) * ease(0, .21, 1 - u);
  for (const s of [-1, 1]) {
    stroke(ctx, x + s, 10.9 - s * .41, x + s, 13.6 - s * .41, .94, RED, a);
  }
  stroke(ctx, x - 1.52, 11.35, x + 1.56, 10.3, 1.14, PINK, a);
  stroke(ctx, x - .4, 11, x + .4, 10.67, 1.1, WHITE, a);
}

// Draw a running hare in profile. The hind leg unfolds on takeoff, the
// two ears trail the arc on different delays, and the scarf flaps back.
function hare(ctx, t, turn, side, alpha) {
  const f = fract(t / 2);
  const stride = Math.sin(TAU * f * 4);
  const jump = Math.max(0, 1 - ((f - .5) / .32) ** 2);
  const sprint = ease(-.67, -.04, turn) - ease(.015, .591, turn);
  const dash = ease(-.89, -.595, turn) - ease(.54, .94, turn);
  const direction = side * (1 - 2 * ease(-.1, .055, turn) + 2 * ease(.539, .719, turn));
  const scale = .96 - .34 * sprint;
  const x = 23 + side * (19.72 * sprint + .16 * Math.sin(TAU * f * 2) - .23);
  const y = lerp(10.54 - 4.45 * jump - (1 - jump) * .54 * stride ** 2,
    9.36 - 3.86 * Math.sin(Math.PI * sprint) + .52 * stride, dash);
  const extension = jump * (1 - dash) + dash;
  const tail = .58 * Math.sin(TAU * f * 5);
  const fur = side > 0 ? APRICOT : VIOLET;
  const cap = side > 0 ? PINK : COOL;
  const draw = (x0, y0, x1, y1, width, c, a = 1) =>
    stroke(ctx, x + x0 * direction * scale, y + y0 * scale, x + x1 * direction * scale, y + y1 * scale, width * scale, c, alpha * a);
  // Wind and a rolling puff of chalk under the paws.
  for (let j = 0; j < 3; j++) {
    const u = fract(t * 1.75 + j / 3);
    draw(-2.3 - 2.3 * u, 2 + .44 * j, -2.55 - 2.3 * u, 2 + .44 * j,
      1.22 - u, WHITE, (1 - extension) * .66 * (1 - u) * ease(0, .12, u));
  }
  draw(-1.1, -.88, -3.35 - extension, tail - 1.53, .88, cap);
  draw(-1, 0, -2.1 + stride * (1 - extension), 1.93, 1.35, HOT);
  draw(-2.1 + stride * (1 - extension), 1.93, -1.4 - 2.76 * extension, 2.66 - 1.3 * extension, 1.3, WHITE);
  draw(1.2, .02, 1.3 - stride + 2.4 * extension, 2.5 - 1.3 * extension, 1.26, WHITE);
  draw(-1.31, -.1, .68, -.23, 3.32, cap);
  draw(-3.4, -.41 + tail * .36, -3.4, -.41 + tail * .36, 1.75, WHITE);
  // Large ears on separate hinges keep the silhouette clear on 15 rows.
  const rake = extension * 1.02;
  draw(1.42, -3.28, 1.36 - rake * .42, -7.92 + 1.77 * rake, 1.81, fur);
  draw(.9, -3.36, -2.27 - rake * .29, -6.89 + tail * .66 + rake, 1.74, fur);
  draw(-.13, -3.92, -2.01 - rake * .29, -6.44 + tail * .66 + rake, .62, RED);
  draw(1.53, -2.52, 2.22, -2.27, 4.23, fur);
  draw(1.72, -.8, 3.59, -1.17, 1.77, WHITE);
  draw(1.98, -2.98, 1.98, -2.72, 1.89, INK);
  // At the reversal the head turns through a front view. Widen the
  // shoulders and part the ears as the lengthwise projection narrows.
  const front = (1 - Math.abs(direction)) * alpha;
  if (front > 0) {
    for (const s of [-1, 1]) {
      stroke(ctx, x, y - 3 * scale, x + 1.26 * s * scale, y - 6.2 * scale, 1.44 * scale, fur, front);
      stroke(ctx, x + s * scale, y - 2.7 * scale, x + s * scale, y - 2.5 * scale, scale, INK, front);
    }
    stroke(ctx, x - scale, y, x + scale, y, 2 * scale, cap, front);
  }
  draw(4.09, -1.89, 4.09, -1.89, .97, RED);
}

function finish(ctx, t, turn) {
  const a = ease(-1.1, -.68, turn) - ease(2.1, 3.2, turn);
  if (!a) return;
  for (let j = 0; j < 19; j++) {
    const u = fract(.54 * t + hash(j, 1));
    const x = 23 + 9.4 * (hash(j, 7) - .5) + Math.sin(t * 6 + j);
    stroke(ctx, x, -1 + 15 * u, x + .34 * Math.sin(t * 11 + j), -.64 + 15 * u,
      .96, [COOL, LEMON, PINK][j % 3], a * .86 * ease(0, .1, Math.min(u, 1 - u)));
  }
  // Two chequered pennants in the vanishing point.
  for (const s of [-1, 1]) {
    const x = 23 + s * 2.68;
    stroke(ctx, x, 5.6, x + .36 * s, .27, .75, COOL, a * .59);
    for (let i = 0; i < 4; i++) {
      const xx = x + (i + .36) * s, y = .25 * Math.sin(t * 8 - i);
      for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) {
        stroke(ctx, xx, j + y, xx, j + y, 1.12, WHITE, a);
      }
    }
  }
}

export default {
  name: 'Hare Hurdles',
  blurb: 'Read the striped gates from left to right, gold for hours and mint for minutes. A hare flattens the minute gates on its turn and races a violet rival down both lanes on the hour.',
  // The frosted 3227s behind smoke leave black air between the leaping
  // paws and the rails, even at the narrow end of each triangle.
  layouts: ['tri-ribbon'], look: 'smoke', brightness: .381, dither: true, fps: 60,
  init(ctx) {
    const rows = Array.from({length: 15}, (_, y) => new Int16Array(33 + y));
    const xs = new Float32Array(ctx.n), ys = new Float32Array(ctx.n);
    for (const l of ctx.leds) {
      const x = l.x / 4 + 7, y = Math.round(l.y / (4 * PITCH)) + 7;
      rows[y][Math.round(x - 7 + y / 2)] = l.i;
      xs[l.i] = x;
      ys[l.i] = y;
    }
    ctx.state = {rows, xs, ys, mask: new Float32Array(ctx.n)};
  },
  frame(ctx) {
    const { date } = ctx;
    const sec = secOf(date), hour = date.getHours(), minute = date.getMinutes();
    const t = date.getTime() * .001, turn = sec < 30 ? sec : sec - 60;
    const full = (minute === 0 && sec < 30) || (minute === 59 && sec >= 30);
    const digits = [Math.floor(hour / 10), hour % 10, Math.floor(minute / 10), minute % 10];
    lanes(ctx, t);
    for (let i = 0; i < 4; i++) gate(ctx, t, turn, i, digits[i], i >= 2 || full);
    if (full) {
      finish(ctx, t, turn);
      const rival = ease(-.82, -.53, turn) - ease(.38, .67, turn);
      if (rival) hare(ctx, t, turn, -1, rival);
    }
    hare(ctx, t, turn, 1, 1);
    const dim = 1 - .586 * ctx.night;
    for (let i = 0; i < ctx.out.length; i++) {
      const k = ctx.out[i] * dim;
      ctx.out[i] = k * ease(.02, .07, k);
    }
  },
};
