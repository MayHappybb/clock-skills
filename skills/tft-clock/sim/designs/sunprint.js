// Catching Sunbeams. A painted clock seen across the kitchen, the kitten itself
// somewhere out of frame. Saffron, cobalt and burnt orange belong to the
// glaze. The purple of the cast shadow belongs to the room.
// The wall is one immutable RGB565 background (25 KiB in flash). The
// slats sweep over the fired dial but behind the raised clock hands.

import { Gfx, TAU, sin, cos, rand, progress, ease, mix } from '../js/kit.js';

const INK = 0x103776, BLUE = 0x027a9a, CLAY = 0xde4a19, IVORY = 0xfff9d0;
const C = 120, D = 40;
const around = (a, r, tangent = 0) => [C + sin(a) * r + cos(a) * tangent, D - cos(a) * r + sin(a) * tangent];
const arcTime = (s, period) => TAU * s / period;

// A pointed brush dab with a little curl to one side.
function petal(g, x, y, a, w, h, c) {
  const ux = sin(a), uy = -cos(a);
  const p = (i, j) => [x + ux * h * i - uy * w * j, y + uy * h * i + ux * w * j];
  g.fillPolygon([p(0, 0), p(.21, -.67), p(.56, -.82), p(1, .22), p(.57, 1), p(.2, .89)], c);
}

function glaze() {
  const g = new Gfx(160, 80);
  g.aa = true;
  g.clear(0xc57731);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
    const x = i * 40, y = j * 40;
    g.gradient(x + 1, y + 1, 39, 39, [0xffba12, 0xffea76, 0xffc217], { angle: 55 + 55 * rand(i, j) });
    g.stroke([[x + 1.5, y + 37], [x + 1.5, y + 2], [x + 36, y + 1.5]], 1.6, IVORY, { a: .6 });
    g.stroke([[x + 2, y + 39], [x + 39, y + 39], [x + 39, y + 3]], 1.6, 0xc56414, { a: .55 });
    // Short, irregular strokes of transparent yellow overglaze.
    for (let n = 0; n < 46; n++) {
      const u = x + 2 + 29 * rand(i, j, n), v = y + 4 + 32 * rand(n + 99, i, j);
      g.thickLine(u, v, u + rand(n, i) * 6, v - 2, .35 + rand(j, n), n % 2 ? CLAY : IVORY, { a: .12 });
    }
    // Quarter flowers across the joints. Leave the cat's profile clear.
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const ox = x + 20 + 20 * sx, oy = y + 20 + 20 * sy;
      if (ox <= 80 && oy === 40) continue;
      const a = Math.PI * (sy > 0 ? -.25 : -.75) * sx;
      for (const k of [-1, 1]) petal(g, ox - 2 * sx, oy - 2 * sy, a + k * .41, 1.35, 10.5, BLUE);
      petal(g, ox - 3 * sx, oy - 3 * sy, a, 2, 8, CLAY);
      g.fillCircle(ox - 3 * sx, oy - 3 * sy, 1.9, INK);
      g.fillCircle(ox - 10 * sx, oy - 10 * sy, .97, INK);
    }
  }

  // The hand-painted dial fits the four tiles on the right.
  g.fillCircle(C, D, 37.8, INK);
  g.fillCircle(C, D, 36.9, 0x159496);
  g.fillCircle(C, D, 35, IVORY);
  g.ring(C, D, 33.1, 34.1, CLAY);
  g.fillCircle(C, D, 22.3, 0xffdb50);
  for (let n = 0; n < 60; n++) {
    const a = arcTime(n, 60);
    if (n % 5) g.fillCircle(...around(a, 31), .65 + .18 * rand(n), INK);
    else if (n % 15) {
      petal(g, ...around(a, 23.5), a, 2.3, 8.5, INK);
      g.fillCircle(...around(a, 30.8), 1.1, BLUE);
    }
    if (n % 5 === 0) petal(g, ...around(a, 5), a, 2.6, 14 + 3 * rand(n), 0xffbe21);
    if (n % 2 === 0) g.fillCircle(...around(a, 36.1), .66, IVORY);
  }
  // Small blue brush numerals, with a turned-up foot on the 2.
  const letter = (x, y, path) => g.stroke(path.map(([u, v]) => [x + u, y + v]), 1.85, INK);
  letter(115, 9.3, [[0, 1.4], [2.2, 0], [2.1, 6.7]]);
  letter(119.8, 9.3, [[0, 1.4], [1.3, 0], [3.6, 0], [4.4, 1.8], [0, 6.6], [4.2, 6.6], [4.7, 6]]);
  letter(145, 36.6, [[0, .3], [3.8, 0], [1.5, 3], [4, 3.4], [4.5, 5.3], [3.1, 7], [1.2, 7], [0, 6.2]]);
  const six = [[4, 0], [2, .7], [.2, 3.1], [0, 5.5], [1.2, 7], [3.3, 7], [4.5, 5.5], [4, 3.5], [2.7, 3], [.2, 4]];
  letter(117.8, 63.5, six);
  letter(94.9, 43.5, six.map(([x, y]) => [-x, -y]));
  for (const x of [80, 120]) {
    g.vline(x, 3, 74, 0xc06420, { a: .25 });
    g.vline(x + 1, 3, 74, 0xfffdcc, { a: .37 });
  }
  g.hline(81, 40, 79, 0xc06420, { a: .19 });
  g.hline(81, 41, 79, 0xffffff, { a: .31 });
  return g;
}
const TILES = glaze();

function blinds(g, s, pull, lifted) {
  // Light reflected off the underside of each slat makes a narrow hot
  // edge. Pulling hard gathers all the slats at the top of the window.
  const angle = -.2 + .026 * sin(arcTime(s, 20));
  const drift = 6.1 * sin(arcTime(s, 12)) + 2.3 * sin(arcTime(s, 5));
  const pitch = 18 - lifted * 15;
  const w = (5.1 + sin(arcTime(s, 6)) + 11.3 * pull) * (1 - .88 * lifted);
  for (let k = -2; k < 9; k++) {
    const y = -4 + k * pitch + drift * (1 - lifted) - 24 * lifted;
    const v = y + 160 * angle;
    if (v > 82 || y + w < -2) continue;
    g.fillPolygon([[-2, y], [162, v], [162, v + w], [-2, y + w]], 0x7c2443, { a: .42 + .14 * pull });
    g.thickLine(-2, y + w + .66, 162, v + w + .66, 1.23, 0xfffed0, { a: .67 });
  }
}

function kitten(g, s, shade, reach, tug, jump, cx, cy) {
  // A single projected silhouette. Animate the tail from its root
  // outwards, with a phase delay at the tip.
  const wave = arcTime(s, 4);
  g.fillPolygon([[-1, 72], [78, 67], [82, 82], [-1, 82]], shade);
  const sway = sin(wave), tip = sin(wave - 1.4);
  let x = 31, y = 65;
  const sweep = (ax, ay, bx, by, ex, ey, from) => {
    const sx = x, sy = y;
    for (let n = 1; n <= 8; n++) {
      const u = n / 8, v = 1 - u;
      const cubic = (p, q, r, e) => v*v*v*p + 3*v*v*u*q + 3*v*u*u*r + u*u*u*e;
      const xx = cubic(sx, ax, bx, ex), yy = cubic(sy, ay, by, ey);
      g.thickLine(x, y, xx, yy, 6.3 - (from + n) * .14, shade);
      x = xx; y = yy;
    }
  };
  sweep(10, 70, 6 + 4 * sway, 57, 10 + 3 * sway, 47 + 3 * tip, 0);
  sweep(14 + 2 * sway, 37 + 3 * tip, 11 + 9 * tip, 31 - 2 * sway, 9 + 5 * tip, 27 + 4 * sway + 4 * tip, 8);

  const lean = 2.1 * sin(arcTime(s, 7.5)) + 2.3 * reach;
  const hx = 39.5 + lean, hy = 30 - 3 * reach + 4 * tug - 6 * jump + .65 * sin(wave);
  const twitch = progress(sin(arcTime(s, 5)), .86, 1) * sin(arcTime(s, 1.5));
  g.fillEllipse(35 + lean * .35, 58, 14.2, 14, shade);
  g.fillPolygon([[21, 59], [23, 49], [29, 40], [hx - 7.2, hy - 1], [hx + 6, hy + 3],
    [49 + lean, 44], [48, 55], [51, 67], [55, 69], [29, 70]], shade);
  g.fillEllipse(51, 67.5, 6, 2.9, shade);
  const head = (path) => path.map(([u, v]) => [hx + u, hy + v]);
  g.fillEllipse(hx, hy, 12, 10.6, shade);
  g.fillPolygon(head([[-11, -4], [-13 - 2 * twitch, -17 + 2 * twitch], [-3, -10],
    [3, -9], [10 + 2 * twitch, -17], [10, -5], [12, -3], [16, -.7],
    [15, 2], [10, 7], [4, 9], [-4, 8]]), shade);
  for (let k = -1; k <= 1; k++) {
    g.thickLine(hx + 10, hy + 2, hx + 19.8, hy + 1 + 3.1 * k, .83, shade);
    g.thickLine(hx - 4, hy + 1, hx - 17, hy + 1 + 3.9 * k, .85, shade);
  }
  // A sliver of light between the eyelids.
  const eye = 1 - .92 * progress(cos(arcTime(s - 2.1, 6)), .989, 1);
  g.fillPolygon(head([[4, -4], [9, -4.8], [8, -4 + 3.9 * eye], [6, -4 + 3.5 * eye]]), 0xffda58);
  g.fillEllipse(hx + 8, hy - 3 + .65 * eye, .72, 1.9 * eye, shade);

  // The near paw follows a different arc from the wrist.
  const px = 54 + reach * (cx - 55), py = 52 + reach * (cy - 51);
  const elbowX = 48 + 8 * reach, elbowY = 50 - 10 * reach + 5 * tug;
  g.thickLine(42 + lean, 44, elbowX, elbowY, 8.5, shade);
  g.thickLine(elbowX, elbowY, px, py, 5.8, shade);
  g.fillEllipse(px, py, 4.8, 3.8, shade);
  for (let n = 0; n < 3; n++) g.fillCircle(px + 1.2 + 1.75 * n, py - 2 + n * 1.6, 1.64, shade);
}

function hands(g, f) {
  const minute = arcTime(f.m + f.sec / 60, 60);
  const hour = arcTime(f.h12 + (f.m + f.sec / 60) / 60, 12);
  // A broad leaf and a slender lance. Offset shadows and a cream
  // hairline keep the hands distinct even when they coincide.
  for (const [a, len, width, ink] of [[minute, 28.8, 2.1, 0x063c70], [hour, 18.8, 3.6, 0x151e48]]) {
    const hand = (w, r) => [[-3.8, 0], [0, -w * .58], [len * .64, -w], [r, 0],
      [len * .64, w], [0, w * .58]].map(([u, v]) => around(a, u, v));
    g.fillPolygon(hand(width + .9, len + 1).map(([x, y]) => [x + 1, y + 1.2]), 0x592641, { a: .46 });
    g.fillPolygon(hand(width + .85, len + 1.6), IVORY);
    g.fillPolygon(hand(width, len), ink);
  }
  const sec = arcTime(f.sec, 60);
  g.thickLine(...around(sec, -7.5), ...around(sec, 26), 1.12, 0xee4821);
  g.fillCircle(...around(sec, 25), 1.8, CLAY);
  g.fillCircle(C, D, 3.7, IVORY);
  g.fillCircle(C, D, 2.85, INK);
  g.fillCircle(C - .1, D - .25, 1.65, 0xff8c16);
}

export default {
  name: 'Catching Sunbeams',
  blurb: 'The short blue leaf marks hours and the long point marks minutes on the kitchen tiles. A kitten tugs the blind shut each minute and hoists it clear at the hour.',
  fps: 40,

  frame(g, ctx) {
    const f = ctx.fields, s = f.sec, dt = s > 30 ? s - 60 : s;
    const big = s > 30 ? f.m === 59 : f.m === 0;
    const rise = (a, b) => ease.inOutQuad(progress(dt, a, b));
    const grip = rise(-1.4, -.74) * (1 - rise(.15, .81));
    const pull = rise(-.76, -.025) * (1 - rise(.07, .57));
    const lift = big ? rise(-.57, .08) * (1 - rise(.98, 2.3)) : 0;
    const ring = progress(dt, .07, .29) * (1 - progress(dt, .29, 2.6)) ** 2;
    const slip = sin(arcTime(dt - .07, .84));
    const cx = 67 + 5 * sin(arcTime(s, 7.5)) + 9 * ring * slip;
    const cy = 24 - 2.1 * cos(arcTime(s, 3.75)) + (big ? 26 : 14) * pull - 2.4 * ring * slip;
    const bat = .62 * ease.inOutQuad(progress(-sin(arcTime(s, 7.5)), .21, .99));
    const shade = mix(0x36203e, 0x141640, ctx.night);

    g.aa = true;
    ctx.lcd.backlight(1 - .63 * ctx.night);
    g.draw(TILES, 0, 0);
    blinds(g, s, pull, lift);
    g.thickLine(67, -1, cx, cy - 1, 1.3, shade);
    g.fillCircle(cx, cy - 4, 1.7, shade);
    g.fillPolygon([[cx - 1.2, cy - 3], [cx + 1.2, cy - 3], [cx + 4.4, cy + 5], [cx - 4.4, cy + 5]], shade);
    g.fillEllipse(cx, cy + 5, 4.4, 1.3, shade);
    kitten(g, s, shade, bat + grip * (1 - bat), pull, big ? grip * (1 - pull) : 0, cx, cy);
    if (ctx.night) g.fillRect(0, 0, 160, 80, 0x3143ad, { a: .18 * ctx.night });
    hands(g, f);
  },
};
