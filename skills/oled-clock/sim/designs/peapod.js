// Sweet Peas. Each seed has a seat along a pod's seam and a destination
// in its numeral. A spring wave flings them out from stem to tip.
import { ease, progress, lerp } from '../js/kit.js';
const { sin, cos, PI, round } = Math;
const TAU = 2 * PI;

// Seed centres, clockwise around the bowls. Keep an open counter at
// the little scale too, with extra room at the waists of 6, 8 and 9.
const SEEDS = [
  [[6,0],[10,1],[12,4],[12,8],[12,12],[10,15],[6,16],[2,15],[0,12],[0,8],[0,4],[2,1]],
  [[1,4],[4,2],[7,0],[7,4],[7,8],[7,12],[7,16],[3,16],[11,16]],
  [[0,3],[3,0],[7,0],[11,1],[12,5],[9,8],[5,10],[2,12],[0,16],[4,16],[8,16],[12,16]],
  [[0,1],[4,0],[8,0],[11,2],[11,6],[8,8],[4,8],[11,10],[11,14],[8,16],[4,16],[0,15]],
  [[10,16],[10,12],[10,8],[10,4],[10,0],[6,1],[4,4],[2,7],[0,10],[4,10],[7,10],[14,10]],
  [[12,0],[8,0],[4,0],[0,0],[0,4],[0,8],[4,7],[8,7],[11,8],[12,12],[10,15],[6,16],[2,15]],
  [[10,0],[6,1],[3,3],[1,6],[0,10],[1,14],[5,16],[9,16],[12,13],[12,9],[9,7],[5,7]],
  [[0,2],[3,0],[7,0],[11,0],[11,4],[9,7],[7,10],[6,13],[6,16]],
  [[6,0],[10,1],[11,4],[9,7],[5,8],[2,6],[1,3],[2,0],[0,11],[2,15],[6,16],[10,15],[12,11]],
  [[2,16],[6,15],[9,13],[11,10],[12,6],[11,2],[7,0],[3,0],[0,3],[0,7],[3,9],[7,9]],
];

// A tiny hilum is punched into each pea. The highlights do not swim as
// the pods rock because the dimple is drawn in the local seed frame.
function pea(g, x, y, radius) {
  x = round(x); y = round(y);
  g.fillCircle(x + .5, y + .5, radius);
  if (radius > 1.8) g.pixel(x, y, 0);
}

export const digitSheetSize = { w: 213, h: 48 };
export function drawDigitSheet(g) {
  for (const s of [1, .94]) {
    for (let n = 0; n < 10; n++) {
      for (const [x, y] of SEEDS[n])
        pea(g, 5 + 21 * n + x * s, (s === 1 ? 4 : 29) + y * s, 2.25 * s);
    }
  }
}

// Local coordinates point out from the joint at the stem. The left
// pod hangs from its seam. The right one rests on a curved lower lip.
function pod(g, cx, cy, side, text, t, u, big) {
  const hours = side < 0, change = !hours || big;
  const rhythm = t * TAU / 5 + side * .8;
  const turn = change ? 1 - ease.inOutQuad(progress(Math.abs(u), .04, .77)) : 0;
  const bounce = sin(PI * progress(u, .14, 1.55));
  const flick = change ? bounce : 0;
  const tilt = .065 * sin(rhythm) + side * .12 * turn - .12 * flick;
  const s = hours ? .94 : 1;
  const seam = x => cy + x * tilt + side * (12.6 - 8.9 * (x / 26) ** 6 - 6 * turn);
  // The two thin lines at the tip become a fleshy, scalloped valve.
  for (let i = -26; i <= 26; i++) {
    const p = Math.abs(i) / 26, x = cx + i;
    const yy = seam(i);
    const wide = (.88 + .18 * sin(.59 * i + rhythm)) * (1 - p ** 6);
    const thickness = .6 + (1.9 + turn * 2) * wide;
    const start = round(yy), end = round(yy + side * thickness);
    g.vline(x, Math.min(start, end), Math.abs(end - start) + 1);
    if (wide > .5 && (i & 7) < 6) g.pixel(x, start + side, 0);
    if (turn > 0) {
      const lip = yy - side * 9 * turn * (1 - p ** 3);
      g.vline(x, round(lip), round(2 * turn));
    }
  }

  // Full-sized seeds line the seam when the pod swells shut. Both
  // departing numerals have returned to the valve by the minute.
  if (turn > 0) {
    for (let k = -3; k <= 3; k++) {
      const xx = k * 6 + 1.3 * sin(6 * u + k * .3);
      pea(g, cx + xx, seam(xx) - 4.3 * side * turn, 2.6 * turn);
    }
  }
  for (let j = 0; j < 2; j++) {
    const seeds = SEEDS[text[j]];
    const offset = (j ? 10.7 : -10.7) * s;
    for (let k = 0; k < seeds.length; k++) {
      const [a, b] = seeds[k];
      const local = offset + (a - 6) * s;
      const along = (side * local + 18) / 36;
      const wiggle = sin(1.5 * rhythm + .28 * local + b * .11);
      const y = cy + (b - 8) * s + local * tilt - side * .9 + .33 * wiggle;
      const arrive = u > 0;
      const delay = arrive ? .16 * along : .16 * (1 - along);
      const v = change ? progress(Math.abs(u), .08 + delay, .77 + delay) : 1;
      const z = arrive ? ease.outBack(v) : ease.inOutQuad(v);
      const arc = sin(PI * v);
      const xx = lerp(local * .92, local, z) + 4 * arc * cos(k * 2.65);
      const flight = 3 + 2.6 * sin(k * 1.37);
      const yy = lerp(seam(local) - side * 3, y, z) - arc * side * flight;
      const r = (hours ? 2.1 : 2.28) * ease.outQuad(v);
      if (r > .1) pea(g, cx + xx, yy, r);
    }
  }

  const tx = cx - 26 * side, ty = seam(-26 * side);
  leaf(g, tx, ty, side < 0 ? 2.08 : -1.07, 7.4);
  // A second little lip at the end of the pod.
  const ex = cx + 26 * side, ey = seam(26 * side);
  const curl = 1.4 * sin(rhythm * 2.5);
  g.thickLine(ex, ey, ex + side * 1.2, ey - 3 * side, 1.6);
  g.line(ex + side, ey - 3 * side, ex - side * 1.6 + curl, ey - 8 * side);
  return [tx, ty];
}

function leaf(g, x, y, a, size) {
  const dx = cos(a), dy = sin(a);
  const point = (u, v) => [x + size * (u * dx - v * dy), y + size * (u * dy + v * dx)];
  g.fillPolygon([point(0, 0), point(.22, -.25), point(.56, -.29),
    point(1, 0), point(.79, .21), point(.42, .27), point(.13, .18)]);
  g.line(...point(0, 0), ...point(.57, -.02), 0);
}

function tendril(g, x, y, phase) {
  let px = x, py = y;
  for (let i = 1; i <= 32; i++) {
    const a = PI * (2.7 + .16 * sin(phase)) * i / 32;
    const r = 6 - .14 * i;
    const nx = x - r * sin(a), ny = y - 6 + r * cos(a);
    g.line(px, py, nx, ny);
    px = nx; py = ny;
  }
}

function blossom(g, x, y, t, amount) {
  for (let i = 0; i < 5; i++) {
    const a = t + TAU * i / 5;
    g.fillCircle(x + 5 * amount * cos(a), y + 5 * amount * sin(a), 3.55 * amount);
  }
  g.fillCircle(x, y, 3.6 * amount, 0);
  g.fillCircle(x, y, 2.1 * amount);
}

export default {
  name: 'Sweet Peas',
  blurb: 'Hours hang from the left pod and minutes sprout from the right. The peas tumble back into their pod before it springs open again, and a flower blooms on the hour.',
  module: '091-128x32', colour: 'white', bus: 'i2c400', fps: 45, driver: 'dirty',
  frame(g, { fields: f, night, oled }) {
    oled.contrast(150 - 116 * night);
    const t = f.sec, u = t > 30 ? t - 60 : t;
    const big = u < 0 ? f.m === 59 : f.m === 0;
    const breeze = t * TAU / 4;
    const bloom = big ? 1 - ease.inOutQuad(progress(Math.abs(u), .45, 2.5)) : 0;
    const dx = 2.1 * sin(breeze / 3), dy = 1.3 * sin(breeze * .8);
    const base = 64 + dx + 1.6 * sin(breeze * .4);
    const top = 63.2 + dx + 2.75 * cos(breeze);
    const y = 13.7 + .8 * cos(2 * breeze);
    const [ax, ay] = pod(g, round(29 + dx), 16.8 + dy, -1, f.hh, t, u, big);
    const [bx, by] = pod(g, round(98 + dx), 14.2 - dy, 1, f.mm, t, u, big);

    g.thickLine(base, 33, top, y, 1.8);
    g.thickLine(ax, ay, base, 26, 1.6);
    g.thickLine(bx, by, base, 27, 1.7);
    leaf(g, top, y + 5, -.57 + .28 * sin(breeze), 10.5);
    leaf(g, base, 28, 2.9 - .28 * cos(2 * breeze), 9);
    tendril(g, top, y, breeze);
    if (bloom > 0) blossom(g, top, y - 4, u * 2.3, bloom);
  },
};
