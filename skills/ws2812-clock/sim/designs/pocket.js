// An enamel hour dial in a chased case. The two boards don't share a
// pitch. The 4 mm octagon is a turned medallion and the 3 mm strip is a
// much finer hinged nameplate, with its own lettering and link spacing.
import { TAU, secOf, clamp, smoothstep as ease, mix, set } from '../js/kit.js';

// Ivory inlay. Paired cuts on the diagonals, broad downstrokes and
// split shoulders leave a black well even in the little bowl of the 9.
const IVORY = [
  ['.ooo.','oo..o','oo..o','o...o','o...o','o..oo','o..oo','.ooo.'],
  ['..oo.','.ooo.','o.oo.','..oo.','..oo.','..oo.','..oo.','.oooo'],
  ['.ooo.','o..oo','...oo','..oo.','.oo..','oo...','o...o','ooooo'],
  ['ooooo','...oo','..oo.','.ooo.','...oo','...oo','o..oo','.ooo.'],
  ['...oo','..ooo','.o.oo','o..oo','o..oo','ooooo','...oo','...oo'],
  ['ooooo','oo...','oo...','oooo.','...oo','...oo','o..oo','.ooo.'],
  ['..ooo','.o...','oo...','oooo.','oo..o','oo..o','oo..o','.ooo.'],
  ['ooooo','o..oo','...oo','..oo.','..oo.','.oo..','.oo..','.oo..'],
  ['.ooo.','oo..o','oo..o','.ooo.','o..oo','o..oo','o..oo','.ooo.'],
  ['.ooo.','o..oo','o..oo','o..oo','.oooo','...oo','..oo.','ooo..'],
];

// A second alphabet cut down into the height of a single strip. These
// wider bevels catch light along the left edges of the turquoise inlay.
const INLAY = [
  ['.oooo.','oo...o','o....o','o....o','o...oo','.oooo.'],
  ['..oo..','.ooo..','o.oo..','..oo..','..oo..','oooooo'],
  ['.oooo.','o...oo','...oo.','.ooo..','oo....','oooooo'],
  ['ooooo.','....oo','..ooo.','....oo','o...oo','.oooo.'],
  ['...oo.','..ooo.','.o.oo.','o..oo.','oooooo','...oo.'],
  ['oooooo','oo....','ooooo.','....oo','o...oo','.oooo.'],
  ['..ooo.','.o....','ooooo.','oo...o','oo...o','.oooo.'],
  ['oooooo','o...oo','...oo.','..oo..','.oo...','.oo...'],
  ['.oooo.','oo...o','.oooo.','o...oo','o...oo','.oooo.'],
  ['.oooo.','o...oo','o...oo','.ooooo','....o.','.ooo..'],
];

// The portrait is a tiny cloisonné cat. The stone eyes are set separately.
const CAT = [
  '..g........g..',
  '..gg......gg..',
  '.gpog....gopg.',
  '.gpooggggoopg.',
  '.goooaooaooog.',
  'goooooaaooooog',
  'go...oooo...og',
  'go...oiio...og',
  'g.oooiPPiooo.g',
  '..oIii..iiIo..',
  '.g.i.i..i.i.g.',
  '..g.iiiiii.g..',
  '....r.rr.r....',
  '.....r..r.....',
];
const COLORS = {
  g: [.89, .25, 0], a: [.38, .05, 0], o: [.76, .18, 0],
  p: [1, .12, .18], i: [.97, .67, .34], I: [1, .98, .85],
  P: [1, .1, .19], r: [.79, 0, .046],
};
const ENAMEL = [0, .068, .13], BRASS = [.56, .18, 0], EDGE = [.97, .62, .22];
const RUBY = [.96, 0, .12], JADE = [0, .8, .65], CREAM = [1, .84, .43];
const sq = x => x * x;
const bell = x => sq(Math.max(0, 1 - x * x));
const light = (x, t) => bell(Math.sin(x * .32 - t * 1.08) * 2);
const digit = (n, left) => left ? Math.floor(n / 10) : n % 10;

// Scattering a moving piece of enamel onto a board in board-local
// coordinates lets the two letter sizes turn on their actual hinges.
function dot(ctx, map, size, x, y, c, k = 1) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  for (let v = y0; v <= y0 + 1; v++) for (let u = x0; u <= x0 + 1; u++) {
    if (u < 0 || u >= size || v < 0 || v >= (size === 16 ? 16 : 8)) continue;
    const i = map[v * size + u];
    if (i < 0) continue;
    const a = k * (1 - Math.abs(x - u)) * (1 - Math.abs(y - v));
    const o = ctx.out, p = 3 * i;
    o[p] += a * c[0]; o[p + 1] += a * c[1]; o[p + 2] += a * c[2];
  }
}

function portrait(ctx, dial, t, show, turn) {
  const blink = bell((turn - .68) * 5.4);
  const wink = bell((turn - 1.29) * 4.5);
  const gaze = .74 * Math.sin(4 * turn);
  const bob = .13 * Math.sin(7 * turn);
  for (let y = 0; y < CAT.length; y++) for (let x = 0; x < 14; x++) {
    const color = COLORS[CAT[y][x]];
    if (color) dot(ctx, dial, 16, x + 1, y + 1 + bob, color, show);
  }
  for (const side of [-1, 1]) {
    const k = 1 - (side > 0 ? Math.max(wink, blink) : blink);
    const x = 7.5 + side * 3.5 + gaze;
    dot(ctx, dial, 16, x, 7 + bob + .75 * (1 - k), [1, 1, .92], show * k);
    dot(ctx, dial, 16, x, 8 + bob, JADE, show * (.17 + .83 * k));
    dot(ctx, dial, 16, x + side, 8 + bob, BRASS, show * .75 * (1 - k));
    for (let j = 0; j < 3; j++) {
      dot(ctx, dial, 16, 7.5 + side * (4.5 + j), 10 + j * .39 * Math.sin(t * 9), CREAM, show);
    }
  }
}

function watch(ctx, t, sec, hour, turn, show) {
  const { dial } = ctx.state;
  // Sixty seconds round the faceted rim. Adjacent lights share the bead,
  // including over twelve, and four garnet settings anchor the axes.
  for (const l of ctx.state.caseLeds) {
    const x = l.col - 7.5, y = l.row - 7.5;
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ax === 7.5 || ay === 7.5 || ax + ay === 10) {
      const a = Math.atan2(x, -y);
      const bead = bell(Math.sin((a - TAU * sec / 60) * .5) * 5.8);
      const glint = Math.pow(.5 + .5 * Math.cos(3 * a - 1.8 * t), 5);
      const cardinal = Math.min(ax, ay) === .5;
      const gold = mix(BRASS, EDGE, glint);
      set(ctx, l.i, mix(cardinal ? RUBY : gold, [1, 1, .94], bead), .62 + .38 * Math.max(glint, bead));
    } else if (ax + ay === 9 || ax === 6.5 || ay === 6.5) {
      set(ctx, l.i, ENAMEL);
    }
  }
  const face = 1 - show;
  if (show > 0) {
    portrait(ctx, dial, t, ease(0, .4, show), turn);
    // Occlude the cameo with the moving cover, leaving a shadow just
    // outside the metal and preserving the jewels on the rim.
    if (face > 0) for (const l of ctx.state.caseLeds) {
      const x = Math.abs(l.col - 7.5), y = Math.abs(l.row - 7.5);
      if (x + y >= 10 || x >= 7.5 || y >= 7.5) continue;
      const alpha = 1 - (1 - ease(-.2, 1.1, x - face * 6.5)) * (1 - ease(.85, 1, show)) * ease(0, .1, show);
      if (alpha < 1) for (let c = 0; c < 3; c++) ctx.out[l.i * 3 + c] *= alpha;
    }
  }
  if (face <= 0) return;
  for (let i = 0; i < 2; i++) {
    const g = IVORY[digit(hour, i === 0)];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) if (g[y][x] !== '.') {
      const xx = x + 2 + 7 * i;
      const shine = light(xx - .56 * y, t);
      const c = mix(CREAM, [1, 1, .94], shine);
      dot(ctx, dial, 16, 7.5 + (xx - 7.5) * face, 4 + y, c, face * (.88 + .12 * shine));
    }
  }
  // Fleurons above and below the hours, ending in a tiny swinging jewel.
  for (const side of [-1, 1]) {
    const y = 7.5 + 5.5 * side;
    for (let j = -3; j <= 3; j++) {
      dot(ctx, dial, 16, 7.5 + j * face, y - side * .28 * Math.abs(j), j ? BRASS : JADE, face * (j ? .5 : 1));
    }
    dot(ctx, dial, 16, 7.5 + Math.sin(t * 3) * face, y - side, JADE, face * .73);
  }
  // A brilliant sliver where the edge of the turning lid catches a lamp.
  if (show > 0) for (let y = 2; y <= 13; y++) {
    for (const s of [-1, 1]) dot(ctx, dial, 16, 7.5 + s * 6 * face, y, EDGE, 3.4 * show * face);
  }
}

// A long link and a foreshortened link alternate as the chain twists.
function links(ctx, t, cx, radius, lift) {
  const { plate } = ctx.state;
  for (const s of [-1, 1]) for (let x = 0; x < 32; x++) {
    const u = s * (x - cx) - radius;
    if (u <= -.6) continue;
    const open = ease(-.6, .6, u);
    const phase = (u + .28 * Math.sin(t * 3)) * Math.PI / 5;
    const h = 1.52 * Math.sin(phase);
    const center = 3.5 + Math.sin(u * .55) * (.9 + .7 * Math.sin(t * 2 + s)) - lift * .4 * u;
    const shine = light(x, t * s);
    dot(ctx, plate, 32, x, center - h, mix(BRASS, EDGE, shine), open * .73);
    dot(ctx, plate, 32, x, center + h, BRASS, open * .45);
  }
}

function tag(ctx, t, hour, minute, turn, stretch) {
  const { plate } = ctx.state;
  // Half a revolution before/after the tick. The two engravings are
  // back-to-back, so zero height is the only instant at which they swap.
  const tilt = Math.PI * ease(-.66, .66, turn);
  const height = Math.abs(Math.cos(tilt));
  const lift = Math.sin(tilt);
  const cx = 15.5 + (1 - stretch) * (.10 * Math.sin(t * 2.32) + .95 * lift);
  const radius = 9.55 + 5.95 * stretch;
  links(ctx, t, cx, radius, lift);
  for (let x = 0; x < 32; x++) {
    const d = radius - Math.abs(x - cx);
    if (d < -1) continue;
    const k = ease(-.95, .25, d), shine = light(x, -t);
    const edge = mix(BRASS, EDGE, shine);
    const r = Math.min(3.5, 1.4 + d);
    for (const side of [-1, 1]) {
      dot(ctx, plate, 32, x, 3.5 + side * r * height, edge, k * (.48 + .36 * lift));
    }
    if (d < 1.38) for (let y = -2; y <= 2; y++) {
      dot(ctx, plate, 32, x, 3.5 + y * height, edge, k * (1 - ease(.42, 1.38, d)) * (.85 - .4 * height));
    }
  }
  // On the hour the tag telescopes. It carries the hour engraving while
  // the locket is open, keeping the cat's whole cameo free of lettering.
  for (let j = 0; j < 2; j++) {
    if (j === 0 && stretch === 0) continue;
    const center = cx + (j ? stretch : -1) * 7.5;
    const value = j ? minute : hour;
    const width = j ? 1 : stretch;
    for (let i = 0; i < 2; i++) {
      const g = INLAY[digit(value, i === 0)];
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if (g[y][x] !== '.') {
        const tracking = j ? 1 - stretch : 0;
        const xx = center + (x + (7 + tracking) * i - 6 - tracking * .5) * width;
        const c = j ? mix(JADE, [.7, 1, .95], .38 + .60 * light(xx + y * .65, t)) : CREAM;
        dot(ctx, plate, 32, xx, 3.5 + height * (y - 2.5), c, height * width);
      }
    }
  }
  if (stretch > 0) for (const s of [-1, 1]) dot(ctx, plate, 32, cx, 3.5 + s * 1.5 * height, RUBY, stretch * height);
}

export default {
  name: 'Keepsake',
  blurb: 'Ivory hours sit inside a ring of chasing gold, with the minutes on a hinged jade tag. Each hour the tag unfolds to carry both while a cat in the locket steals a wink.',
  // Just enough opal to blend the clear strip's three dies into jade.
  layouts: ['oct-strip'], look: { look: 'opal', gap: .34 }, brightness: .66, fps: 60, dither: true,
  init(ctx) {
    const dial = new Int16Array(256).fill(-1), plate = new Int16Array(256);
    for (const l of ctx.leds) (l.panel ? plate : dial)[l.row * (l.panel ? 32 : 16) + l.col] = l.i;
    ctx.state = { dial, plate, caseLeds: ctx.leds.filter(l => !l.panel) };
  },
  frame(ctx) {
    const sec = secOf(ctx.date), hour = ctx.date.getHours(), minute = ctx.date.getMinutes();
    const t = ctx.date.getTime() * .001;
    const turn = sec < 30 ? sec : sec - 60;
    const full = (minute === 0 && sec < 30) || (minute === 59 && sec >= 30);
    const stretch = full ? ease(-1.63, -.91, turn) - ease(2.69, 3.54, turn) : 0;
    const cameo = full ? ease(-1.07, -.48, turn) - ease(2, 2.67, turn) : 0;
    watch(ctx, t, sec, hour, turn, cameo);
    tag(ctx, t, hour, minute, turn, stretch);
    const dim = 1 - .62 * ctx.night;
    // The solid cameo lights more of the octagon than the openwork does.
    // Ease down the lamp as it turns, and roll the stray penumbra to black
    // under the V5's low-PWM dead region.
    const lamp = 1 - .16 * cameo;
    for (let i = 0; i < ctx.out.length; i++) {
      const value = clamp(ctx.out[i]) * dim * (i < 3 * 196 ? lamp : 1);
      ctx.out[i] = value * ease(.019, .054, value);
    }
  },
};
