// A wash bay viewed from above. One strip each for the rear window,
// roof, windscreen and smiling bumper. The extra .4 mm at each join
// runs along the panel gaps on the car.
import { secOf, clamp, hash, fract, smoothstep as ease } from '../js/kit.js';

// Two cuts of the same soap lettering. The little one follows the back
// glass. The other is blown out to fit a pair of wide fan-shaped wipes.
const STEAM = [
  ['.oooo.','oo..oo','oo...o','o....o','o...oo','oo..oo','.oooo.'],
  ['..oo..','.ooo..','o.oo..','..oo..','..oo..','..oo..','.oooo.'],
  ['.oooo.','oo..oo','....oo','..ooo.','.oo...','oo...o','oooooo'],
  ['ooooo.','....oo','...oo.','..ooo.','....oo','o...oo','.oooo.'],
  ['...oo.','..ooo.','.o.oo.','o..oo.','oooooo','...oo.','...oo.'],
  ['oooooo','oo....','ooooo.','....oo','....oo','oo..oo','.oooo.'],
  ['..ooo.','.oo...','oo....','ooooo.','oo...o','oo...o','.oooo.'],
  ['oooooo','o...oo','....oo','...oo.','..oo..','.oo...','.oo...'],
  ['.oooo.','oo...o','oo..oo','.oooo.','oo..oo','o...oo','.oooo.'],
  ['.oooo.','o...oo','o...oo','.ooooo','....oo','...oo.','.ooo..'],
];
const SUDS = [
  ['..ooo..','.oo.oo.','oo...oo','oo....o','o....oo','oo...oo','.oo.oo.','..ooo..'],
  ['...oo..','..ooo..','.oooo..','o..oo..','...oo..','...oo..','..oooo.','.oooooo'],
  ['.ooooo.','oo...oo','.....oo','....oo.','..ooo..','.oo....','oo...oo','oooooo.'],
  ['.ooooo.','oo...oo','.....oo','..oooo.','....ooo','.....oo','oo...oo','.ooooo.'],
  ['....oo.','...ooo.','..o.oo.','.o..oo.','o...oo.','ooooooo','....oo.','....oo.'],
  ['.oooooo','.oo....','oo.....','oooooo.','.....oo','.....oo','oo...oo','.ooooo.'],
  ['...ooo.','.ooo...','oo.....','oooooo.','oo...oo','oo...oo','.oo.oo.','..ooo..'],
  ['ooooooo','oo...oo','....oo.','...oo..','..oo...','..oo...','.oo....','.oo....'],
  ['.ooooo.','oo...oo','.oo..oo','..oooo.','.oo..oo','oo...oo','oo...oo','.ooooo.'],
  ['..ooo..','.oo.oo.','oo...oo','oo...oo','.oooooo','.....oo','...ooo.','.ooo...'],
];

const LIVERIES = [
  { paint: [.91, 0, .04], trim: [1, .12, .18], stripe: [1, .84, .59] },  // rally
  { paint: [.93, .42, 0], trim: [1, .85, .06], stripe: [1, .98, .7] },  // cab
  { paint: [0, .18, .89], trim: [0, .54, 1], stripe: [.86, .97, 1] },    // rescue
  { paint: [.11, .73, 0], trim: [.52, .94, .09], stripe: [.03, .4, .16] }, // buggy
];
const DARK = [0, 0, 0], WHITE = [.94, 1, 1], REAR = [0, .79, 1], FRONT = [1, .77, .12];
const TONGUE = [1, .11, .19], ICE = [.21, .82, 1], TIRE = [.046, .07, .12], LAMP = [1, .93, .62];
const BLUE = [0, .16, .56], LILAC = [.35, .07, .9], RED = [1, 0, .08];
const bell = x => Math.max(0, 1 - x * x) ** 2;

// All painting is in 32-column coordinates. Interpolated specular cuts,
// foam and eye blinks stay sharp when the car trembles on the conveyor.
function color(img, p, c, a = 1) {
  img[p] = c[0] * a; img[p+1] = c[1] * a; img[p+2] = c[2] * a;
}
function over(img, p, c, a) {
  img[p] += (c[0] - img[p]) * a;
  img[p+1] += (c[1] - img[p+1]) * a;
  img[p+2] += (c[2] - img[p+2]) * a;
}

function body(img, t, model, turn, full) {
  const { paint, trim, stripe } = LIVERIES[model];
  const glance = .61 * Math.sin(1.37 * t);
  const blink = bell((fract(t / 5.25) - .76) * 27);
  const wink = full ? bell((turn - 1.14) / .18) : 0;
  const beacon = Math.sin(t * 9);
  for (let y = 0; y < 32; y++) for (let x = 4; x < 28; x++) {
    const p = 3 * (y * 32 + x), a = Math.abs(x - 15.5);
    const wheel = (y >= 3 && y <= 7) || (y >= 23 && y <= 27);
    const half = y === 0 ? 7 : y < 2 ? 9 : y < 11 ? 10 :
      y < 14 ? 9 : y < 15 ? 10 : y < 29 ? 11 : y === 29 ? 10 : y === 30 ? 9 : 7;
    if (a > half) {
      if (wheel) color(img, p, TIRE, .72 + .28 * Math.sin(y * 3 + t * 14));
      if (y === 13 || y === 14) color(img, p, y === 13 ? trim : paint, .72);
      continue;
    }
    const edge = a > half - 1;
    color(img, p, edge ? trim : paint, edge ? .65 : .88);
    // Racing bonnet and red rear lamps.
    if (y === 0 && a < 6) color(img, p, stripe, .53);
    if (y <= 2 && a > 6) color(img, p, RED, .69 + .3 * Math.sin(t * 3));
    if (y >= 1 && y <= 9 && a < 8 + (y > 1 && y < 9 ? 1 : 0)) color(img, p, DARK);
    if (y >= 14 && y <= 23 && a < (y === 14 ? 8 : 9)) color(img, p, DARK);
    if (y >= 10 && y <= 13) {
      if (a >= 7 && y >= 11) color(img, p, BLUE, a < 8 ? .52 : .18);
      if (model === 0 && a >= .6 && a < 3) color(img, p, stripe, .78);
      if (model === 1 && y > 10 && y < 13 && a < 7) color(img, p, (x + y) % 2 ? DARK : stripe);
      if (model === 2 && y > 10 && y < 13 && a < 5) {
        color(img, p, a < 1 ? WHITE : x < 16 ? RED : ICE, .6 + .4 * (x < 16 ? 1 : -1) * beacon);
      }
      if (model === 3 && Math.abs(a - (13.5 - y)) < 1.1) color(img, p, stripe);
    }
    if (y >= 24) {
      // The lamps are also the driver's eyes. An incoming car winks.
      const shut = Math.max(blink, x > 15 ? wink : 0);
      const r = (a - 6.5) ** 2 + (y - 26.5) ** 2;
      if (r < 5) {
        color(img, p, DARK);
        const opening = ease(.06, .6, 1 - shut);
        const d = (x - (x < 16 ? 9.34 : 21.66) - glance) ** 2 + (y - 26.34) ** 2;
        over(img, p, LAMP, opening * ease(.7, 1.98, d));
        if (y === 27) over(img, p, WHITE, shut);
      }
      if ((y === 28 && a >= 2 && a < 4) || (y === 29 && a < 3)) color(img, p, DARK);
      if (y === 30 && a < 2) color(img, p, TONGUE, .94);
      if ((y === 31 && a >= 3) || (y === 30 && a >= 6)) color(img, p, TIRE);
      if (y === 24 && a < 3 && model === 0) color(img, p, stripe, .75);
    }
    const glint = bell((x + y * .3 - (fract(t / 3.9) * 52 - 5)) / 1.73);
    if (edge && glint) over(img, p, WHITE, .72 * glint);
  }
}

function glass(img, t, n, rear, sweep) {
  const masks = rear ? STEAM : SUDS, tint = rear ? REAR : FRONT;
  const w = rear ? 6 : 7, h = rear ? 7 : 8;
  const c = Math.cos(sweep), s = Math.sin(sweep);
  for (let i = 0; i < 2; i++) {
    const mask = masks[i ? n % 10 : Math.floor(n / 10)];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const xx = (rear ? 9 : 8) + x + i * (w + 2);
      const yy = (rear ? 2 : 15) + y, p = 3 * (yy * 32 + xx);
      if (mask[y][x] !== '.') {
        const sheen = bell((Math.sin(t * 1.72 - xx * .29 + y * .67)) * 2.25);
        const round = x === 0 || mask[y][x-1] === '.' || y === 0 || mask[y-1][x] === '.';
        color(img, p, tint, .9);
        over(img, p, WHITE, (round ? .47 : .1) + .49 * sheen);
      }
      if (rear) continue;
      // Signed distance to one of two pivoted blades. Anything on the
      // swept side is obscured by liquid, including the instant they stop
      // at vertical. The hour and minute always come from this frame.
      const u = 8.6 - Math.abs(xx - 15.5), v = 23.5 - yy;
      const d = v * c - u * s;
      over(img, p, DARK, 1 - ease(-.19, .42, d));
      over(img, p, BLUE, .21 * (1 - ease(-2.25, -.61, d)));
      if (d < 1.2) {
        const foam = bell((d + 1.12) / 1.02) * ease(-.1, .44, c);
        over(img, p, LILAC, foam * (.7 + .28 * Math.cos(yy * 2 - t * 7)));
        over(img, p, ICE, .92 * bell(d / .74));
      }
    }
  }
  if (!rear) {
    for (let x = 7; x <= 24; x++) {
      const d = 8.6 - Math.abs(x - 15.5);
      const pivot = x === 7 || x === 24;
      color(img, 3 * (23 * 32 + x), pivot ? ICE : BLUE, pivot ? .53 : clamp(1 - d * s) * .42);
    }
  }
}

// A bilinear remap of the entire car preserves the dark counters. Its
// outline, wheelbase, roof lights and windows all ride the same chassis.
function roll(img, bay, dx, dy) {
  const x0 = Math.floor(dx), y0 = Math.floor(dy);
  const fx = dx - x0, fy = dy - y0;
  for (let y = 0; y < 32; y++) for (let x = 4; x < 28; x++) {
    const xx = x + x0, yy = y + y0;
    if (yy < -1 || yy > 31) continue;
    const p = 3 * (y * 32 + x), q = 3 * (yy * 32 + xx);
    for (let k = 0; k < 3; k++) {
      const v = img[p + k];
      if (yy >= 0) {
        bay[q+k] += v * (1 - fx) * (1 - fy);
        bay[q+k+3] += v * fx * (1 - fy);
      }
      if (yy < 31) {
        bay[q+k+96] += v * (1 - fx) * fy;
        bay[q+k+99] += v * fx * fy;
      }
    }
  }
}

// The vertical shafts carry spiral rows of bristles. Their tips part
// near a mirror and rotate towards the middle during the extra rinse.
function rollers(bay, t, close) {
  for (const side of [-1, 1]) {
    const top = 15.5 + 6.1 * Math.sin(t * 1.53 + side * 1.28) * (1 - close);
    const center = 15.5 + side * (13.76 - 9.93 * close);
    const span = 8.2 + 8.2 * close;
    for (let y = 0; y < 32; y++) {
      const v = y - top;
      const edge = clamp(span + .6 - Math.abs(v));
      const twist = v * 1.62 + t * 8 + side * .95;
      const radius = 2.51 + .56 * Math.cos(twist) + 1.65 * close;
      for (let x = 0; x < 32; x++) {
        const u = (x - center) * side, a = Math.abs(u), p = 3 * (32 * y + x);
        if (a >= radius + .6) continue;
        if (a < 1.19) over(bay, p, BLUE, (1 - edge) * .38 * ease(.0, .95, 1.19 - a));
        const tint = .5 + .5 * Math.cos(twist + u * .72);
        const k = clamp(radius + .56 - a) * edge;
        over(bay, p, BLUE, k);
        over(bay, p, LILAC, k * (1 - tint));
        over(bay, p, ICE, k * .88 * tint ** 3);
      }
    }
  }
}

function bubble(bay, x, y, r, a) {
  for (let v = Math.max(0, Math.floor(y-r-.7)); v <= Math.min(31, y+r+.7); v++) {
    for (let u = Math.max(0, Math.floor(x-r-.7)); u <= Math.min(31, x+r+.7); u++) {
      const dx = u - x, dy = v - y, d = Math.sqrt(dx*dx + dy*dy);
      const p = 3 * (32 * v + u);
      over(bay, p, REAR, a * .49 * bell((d - .64 * r) / .91));
      over(bay, p, WHITE, a * bell((d - .74 * r) / .83) * clamp(.71 - .32 * (dx + dy)));
    }
  }
}

function rinse(bay, t, close, wipe) {
  for (let j = 0; j < 22; j++) {
    const u = fract(t * (.26 + hash(j, 7) * .34) + hash(j, 2));
    const x = .8 + 5 * hash(j, 3) + .85 * Math.sin(u * 9 + j);
    const y = 34 - 38 * u;
    bubble(bay, j % 2 ? x : 31 - x, y, .53 + 1.35 * hash(j, 4), .43 + .47 * Math.sin(u * Math.PI));
  }
  const a = Math.max(close, .35 * wipe);
  if (!a) return;
  for (let j = 0; j < 24; j++) {
    const u = fract(t * 1.2 + hash(j, 4)), xx = hash(j, 3) * 2 - 1;
    const x = 15.5 + xx * (13.5 - 5 * u);
    const y = 22 + 9 * hash(j, 12) - u * (11 + 9 * close + 6 * hash(j, 2));
    bubble(bay, x, y, .5 + hash(j, 13) * (1 + close), a * Math.sin(Math.PI * u));
  }
}

export default {
  name: 'Suds Up',
  blurb: 'Read the misty rear window for hours and the soapy windscreen for minutes. The wipers clear a fresh pair, and a grinning new car takes the lane on the hour.',
  // A thin opal skin blends the exposed 2020 dies into bubble highlights.
  layouts: ['strip-x4'], look: {look: 'opal', gap: .28}, fps: 60, brightness: .46, dither: true,
  init(ctx) {
    const slots = new Uint16Array(1024);
    for (const l of ctx.leds) slots[(l.panel * 8 + l.row) * 32 + l.col] = 3 * l.i;
    ctx.state = { slots, car: new Float32Array(3072), bay: new Float32Array(3072) };
  },
  frame(ctx) {
    const { date, out } = ctx, { slots, car, bay } = ctx.state;
    const hh = date.getHours(), mm = date.getMinutes(), sec = secOf(date), t = date.getTime() * .001;
    const turn = sec < 30 ? sec : sec - 60;
    const full = (mm === 0 && sec < 30) || (mm === 59 && sec >= 30);
    const close = full ? bell(turn / .83) : 0;
    const wipe = full ? 0 : ease(0, .85, .85 - Math.abs(turn));
    const kick = full ? -.91 * bell((turn + .73) * 3.65) + .87 * bell((turn - .69) * 4.7) : 0;
    const travel = full ? 35 * (turn < 0 ? 1 : -1) * clamp(1 - Math.abs(turn) / .715) ** 2 : 0;
    car.fill(0);
    bay.fill(0);
    body(car, t, hh % 4, turn, full);
    glass(car, t, hh, true, 0);
    glass(car, t, mm, false, wipe * 1.89);
    roll(car, bay, .126 * Math.sin(2.18 * t), travel + kick + .105 * Math.sin(3.8 * t));
    rollers(bay, t, close);
    rinse(bay, t, close, wipe);
    const dim = (1 - .63 * ctx.night) * (1 - .2 * close);
    for (let j = 0; j < slots.length; j++) for (let k = 0; k < 3; k++) {
      const a = bay[3*j+k] * dim;
      out[slots[j]+k] = a * ease(.023, .079, a);
    }
  },
};
