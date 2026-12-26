// Snapper. A novelty tilt card with three interlaced screen prints.
// The same two inks register the time on both ordinary views. A steeper
// tilt brings the secret print up from the lower edge of the card.
// All the illustration and lettering can live in flash as RGB565 assets.

import { Gfx, TAU, sin, cos, clamp, progress, ease, rand } from '../js/kit.js';

const BLUE = 0x082247, CYAN = 0x1ce4d4, PAPER = 0xfff8d4, LEMON = 0xffd124;
const SCALE = 0xff6231, RED = 0xe32339, RUST = 0xb91637;
const plate = () => new Gfx(160, 80);

function burst(g, x, y, n, c) {
  for (let k = 0; k < n; k++) {
    const a = TAU * k / n;
    const p = (u) => [x + 148 * cos(a + u), y + 148 * sin(a + u)];
    g.fillPolygon([[x, y], p(0), p(2.35 / n)], c);
  }
}

function spark(g, x, y, w, col) {
  g.fillPolygon([[x, y - w], [x + .23*w, y - 1], [x + .76*w, y], [x + .18*w, y + 1],
    [x, y + w], [x - .21*w, y + 1], [x - .8*w, y], [x - .15*w, y - 1]], col);
}

function bubble(g, x, y, r) {
  g.ring(x, y, r - 1.1, r, PAPER);
  if (r > 2.5) g.fillCircle(x - .3 * r, y - .43 * r, 1.1, PAPER);
}

// Draw one of the two exposures. The tail, cheek, fins and expression
// change as well as the attitude of the whole fish.
function jumper(g, leap) {
  const a = leap ? -.54 : .17, x = 42, y = leap ? 34 : 43;
  const u = cos(a), v = sin(a);
  const p = (i, j) => [x + i*u - j*v, y + i*v + j*u];
  const path = (pts) => pts.map(([i, j]) => p(i, j));
  function shape(pts, color, outline = 0) {
    const poly = path(pts);
    if (outline) g.stroke([...poly, poly[0]], outline * 2, BLUE);
    g.fillPolygon(poly, color);
  }
  const mark = (pts, color, w) => g.stroke(path(pts), w, color);

  const flick = leap ? 4 : -6;
  shape([[-14, -2], [-26, -10 + flick], [-37, -14 + flick], [-32, -4 + flick],
    [-27, 1 + flick], [-33, 6 + flick], [-37, 16 + flick], [-26, 12 + flick], [-14, 3]], RED, 2.1);
  mark([[-31, -9 + flick], [-22, -3 + flick]], 0xff9960, 1.8);
  mark([[-31, 11 + flick], [-21, 5 + flick]], 0xff9960, 1.8);
  shape([[-12, -8], [-17, -21], [-9, -19], [-8, -23], [-1, -22], [6, -18], [10, -12]], RED, 1.9);
  shape([[-4, 11], [-8, 22], [1, 20], [8, 13]], RED, 1.8);

  shape([[-21, -2], [-15, -6], [-8, -12], [3, -16], [13, -17], [21, -15],
    [28, -10], [32, -3], [31, 4], [27, 10], [22, 14], [11, 17],
    [3, 16], [-8, 12], [-16, 6], [-21, 4]], SCALE, 2.4);
  shape([[-21, -2], [-8, -12], [4, -16], [13, -17], [21, -15], [25, -12],
    [10, -12], [-4, -8], [-13, -2], [-21, 4]], RED);
  shape([[-13, 7], [-3, 9], [6, 8], [12, 5], [23, 3], [31, 0], [30, 5], [26, 11],
    [21, 14], [11, 17], [3, 16], [-7, 12]], PAPER);
  mark([[-4, -10], [3, -13], [10, -14]], 0xffbd60, 1.4);
  mark([[9, -7], [7, -3], [7, 2], [9, 8], [13, 11]], RUST, 1.55);
  for (const [i, j] of [[-11, 0], [-4, -4], [3, -7], [2, 1]]) {
    mark([[i - 1, j - 2], [i + .5, j - 1], [i + .5, j + 1], [i - 1, j + 2]], LEMON, 1.65);
  }

  const fin = leap ? 4 : -5;
  shape([[5, 4], [-6, 4 + fin], [-12, 8 + fin], [-3, 12 + fin], [3, 10 + fin], [6, 7]], RED, 1.7);
  mark([[-6, 8 + fin], [2, 6 + fin / 2]], 0xffb052, 1.55);

  if (leap) {
    g.fillCircle(...p(19, -6), 8.5, BLUE);
    g.fillCircle(...p(19, -6), 6.95, PAPER);
    g.fillCircle(...p(20.8, -6.4), 4.9, BLUE);
    g.fillCircle(...p(20, -8.6), 1.7, 0xffffff);
    g.fillCircle(...p(22.6, -5), .84, CYAN);
    shape([[18, 4], [26, 4], [33, -.4], [30, 7], [24, 10], [20, 8.6]], BLUE, .76);
    shape([[20, 6], [24, 5.8], [27, 7.1], [24, 9], [21, 8]], RED);
  } else {
    mark([[12, -6], [15, -9], [19, -9.5], [23, -6.2]], BLUE, 3.4);
    mark([[20, 6], [24, 8], [29, 6.2], [31.7, 3]], BLUE, 2.55);
  }
  g.fillCircle(...p(14.1, 3), 2.7, RED);
  mark([[13, 3], [15, 2.7]], 0xff9970, 1.2);
}

function water(g, leap) {
  const d = leap ? 0 : -4;
  const wave = (x, y, r) => {
    g.fillCircle(x, y, r + 1.4, PAPER);
    g.fillCircle(x, y + 1.8, r, 0x11bfcb);
  };
  for (let i = -2; i <= 16; i++) {
    const x = i * 10 + (leap ? 0 : 4), y = 70 + d + 2.7 * sin(i * 1.5);
    wave(x, y, 6.5 + 2 * rand(i));
  }
  g.fillRect(0, 71 + d, 160, 14, 0x11bfcb);
  for (let i = -2; i <= 16; i++) {
    const x = i * 10 + (leap ? 5 : 0);
    g.fillCircle(x, 80 + d + 2 * cos(i), 9.3, 0x0768a0);
    g.stroke([[x - 4, 73 + d], [x, 71 + d], [x + 5, 73 + d]], 1.4, CYAN);
  }
  const foam = leap ? [[5, 52], [12, 51], [17, 57], [44, 61], [50, 55], [58, 51]]
                    : [[18, 58], [24, 54], [32, 58], [70, 60], [78, 56], [82, 52]];
  for (const [x, y] of foam) {
    const dir = x < 40 ? 1 : -1;
    g.fillPolygon([[x - 2, y - 1], [x + 2, y], [x + dir * 5, y + 7]], PAPER);
    g.fillCircle(x, y, 2.2, PAPER);
  }
}

function advert(leap) {
  const g = plate();
  g.aa = true;
  g.gradient(0, 0, 160, 80, [0x00548a, 0x008bae, 0x1dbbc2], { angle: 142 });
  burst(g, 40, 34, 22, 0x009fbc);
  g.fillCircle(38, 36, 33.2, PAPER);
  g.fillCircle(38, 36, 31.3, LEMON);
  g.fillCircle(38, 38, 27, 0xffb713);
  for (let n = 0; n < 9; n++) {
    const y = 29 + 4 * n;
    const r = Math.sqrt(31 ** 2 - (y - 36) ** 2);
    g.hline(38 - r, y, r * 2, 0xf99019);
  }
  jumper(g, leap);
  water(g, leap);
  // The two angled sweeps of ink carry the upper and lower lines of type.
  for (const [x, y] of [[78, 6], [96, 44]]) {
    g.fillPolygon([[x - 8, y + 8], [x + 6, y + 1], [x + 61, y - 4], [x + 55, y + 20],
      [x + 62, y + 26], [x + 7, y + 31], [x - 14, y + 34], [x + 2, y + 25]], BLUE);
    g.fillPolygon([[x - 6, y + 35], [x + 17, y + 30], [x + 60, y + 27], [x + 50, y + 30]], RED);
    g.fillPolygon([[x - 10, y + 14], [x + 4, y + 11], [x + 1, y + 14]], PAPER);
    g.fillPolygon([[x - 4, y + 19], [x + 4, y + 17], [x + 2, y + 19]], PAPER);
  }
  spark(g, 149, 13, leap ? 7.4 : 4.5, LEMON);
  spark(g, 145, 25, leap ? 3 : 5.4, PAPER);
  spark(g, 8, 8, leap ? 4 : 6, PAPER);
  for (const [x, y, r] of leap ? [[75, 7, 3], [68, 3, 1.8], [68, 49, 3.5], [73, 55, 2]]
    : [[11, 10, 2.4], [76, 43, 4], [83, 38, 2]]) bubble(g, x, y, r);
  return g;
}

// The third exposure. Its grin fits exactly over the minute line. The
// top half only comes into view when the card is tipped very far back.
function shark() {
  const g = plate();
  g.aa = true;
  g.clear(0xff4e31);
  burst(g, 80, 62, 20, LEMON);
  g.fillPolygon([[62, 16], [77, 4], [94, -2], [90, 14]], BLUE);
  g.fillPolygon([[67, 16], [77, 6], [91, .3], [87, 15]], 0x1c73af);
  g.fillEllipse(80, 69, 75, 63, BLUE);
  g.fillEllipse(80, 69, 72.6, 60.5, 0x1983b8);
  g.fillEllipse(80, 66, 67, 51, 0x24bbd1);
  g.fillEllipse(80, 75, 68, 38, PAPER);
  for (const d of [-1, 1]) {
    const x = 80 + 38 * d;
    g.fillCircle(x, 23, 15.2, BLUE);
    g.fillCircle(x, 23, 13, PAPER);
    g.fillCircle(x - 3.4 * d, 24, 8, BLUE);
    g.fillCircle(x - 3.4 * d - 2.2, 20.5, 3.1, 0xffffff);
    g.fillEllipse(80 + 7 * d, 30, 2.6, 1.7, BLUE);
    g.thickLine(80 + d * 23, 10, x + d * 3, 6, 3.8, BLUE);
    spark(g, 80 + d * 69, 12, 7, PAPER);
    bubble(g, 80 + d * 65, 22, 3);
  }
  g.fillPolygon([[19, 37], [45, 41], [80, 42], [115, 41], [141, 37],
    [131, 56], [117, 70], [96, 77], [64, 77], [43, 70], [29, 56]], BLUE);
  g.fillEllipse(80, 65, 28, 9, RED);
  g.fillEllipse(70, 62, 9, 2.2, 0xff9a72);
  for (let k = -4; k <= 4; k++) {
    const x = 80 + k * 12.5, y = 43 - .19 * k * k;
    g.fillPolygon([[x - 6.1, y], [x + 6.1, y], [x - k * .66, y + 15 - .34 * k * k]], PAPER);
  }
  for (let k = -3; k <= 3; k++) {
    const x = 80 + k * 13, y = 75 - 1.02 * k * k;
    g.fillPolygon([[x - 6, y + .86 * k], [x + 6, y - .86 * k], [x - k * .91, y - 10]], PAPER);
  }
  return g;
}

// Slab-sided racing numerals drawn in a 20 by 26 box. Lean, optical
// overshoot and the two offset ink passes are baked into each stamp.
const zero = [[5, 0], [16, 0], [20, 4], [20, 21], [15, 26], [4, 26], [0, 22], [0, 5]];
const bowl = (y) => [[8, y], [13, y], [13, y + 5], [12, y + 6], [7, y + 6], [7, y + 1]];
const six = [[6, 0], [19, 0], [19, 5], [9, 5], [7, 7], [7, 10], [16, 10],
  [20, 14], [20, 22], [16, 26], [4, 26], [0, 22], [0, 6]];
const turn = (path) => path.map(([x, y]) => [20 - x, 26 - y]);
const TYPE = [
  [zero, [[9, 5], [13, 5], [13, 19], [11, 21], [7, 21], [7, 7]]],
  [[[2, 5], [10, 0], [15, 0], [15, 21], [20, 21], [20, 26], [1, 26], [1, 21], [8, 21], [8, 8], [2, 10]]],
  [[[0, 4], [4, 0], [16, 0], [20, 4], [20, 11], [7, 20], [20, 20], [20, 26],
    [0, 26], [0, 18], [13, 9], [13, 5], [7, 5], [7, 9], [0, 9]]],
  [[[0, 4], [4, 0], [15, 0], [20, 4], [20, 10], [16, 13], [20, 15], [20, 22],
    [15, 26], [4, 26], [0, 22], [0, 18], [7, 18], [7, 21], [13, 21], [13, 15], [5, 15],
    [5, 10], [13, 10], [13, 5], [7, 5], [7, 8], [0, 8]]],
  [[[9, 0], [17, 0], [17, 15], [21, 15], [21, 20], [17, 20], [17, 26], [10, 26],
    [10, 20], [-1, 20], [-1, 14]], [[4.5, 15], [10.9, 5.5], [10.9, 15]]],
  [[[1, 0], [20, 0], [20, 6], [7, 6], [7, 10], [16, 10], [20, 14], [20, 22], [16, 26],
    [4, 26], [0, 22], [0, 18], [7, 18], [7, 21], [13, 21], [13, 15], [0, 15]]],
  [six, bowl(15)],
  [[[0, 0], [20, 0], [20, 7], [10, 26], [2, 26], [13, 6], [6, 6], [6, 10], [0, 10]]],
  [[[4, 0], [16, 0], [20, 4], [20, 10], [17, 13], [20, 16], [20, 22], [16, 26], [4, 26],
    [0, 22], [0, 16], [3, 13], [0, 10], [0, 4]], bowl(4.6), bowl(15.2)],
  [turn(six), turn(bowl(15))],
].map(([outline, ...holes]) => {
  const stamp = new Gfx(30, 33);
  stamp.aa = true;
  function ink(dx, dy, c) {
    const place = (path) => path.map(([x, y]) => [x + dx + 6 - .196*y, y + dy + 2 - .086*x]);
    stamp.fillPolygon(place(outline), c);
    for (const cut of holes) stamp.fillPolygon(place(cut), BLUE);
  }
  ink(2.1, 3.2, RED);
  ink(1.35, 1.6, SCALE);
  ink(0, 0, PAPER);
  return stamp;
});

// Row views share the plate's storage. On the device these are pointers.
// The ribbed film has a pitch of three samples and the viewing angle
// varies down the card, so the changeover travels from flute to flute.
const rows = (image, n) => Array.from({ length: Math.ceil(80 / n) }, (_, i) => ({
  width: 160, height: Math.min(n, 80 - i * n), buf: image.buf.subarray(i*n*160, (i+1)*n*160),
}));
const DIVE = rows(advert(false), 3), LEAP = rows(advert(true), 3), BITE = rows(shark(), 3);

function print(g, f, tilt) {
  const sheet = plate();
  // The card bows at the end of its travel. That spreads the viewing
  // angles enough to reveal just the bottom half of the third image.
  const bend = .006 + .018 * progress(tilt, .43, .66);
  const angle = (i) => tilt + (i - 13) * bend + .013 * (rand(i, 37) - .5);
  for (let i = 0; i < LEAP.length; i++) {
    const w = progress(angle(i), -.066, .066);
    if (w < 1) sheet.draw(DIVE[i], 0, i*3);
    if (w > 0) sheet.draw(LEAP[i], 0, i*3, { a: w });
  }
  for (let i = 0; i < 2; i++) {
    sheet.draw(TYPE[f.hh[i]], 80 + 24*i, 6 - 2*i, { key: 0 });
    sheet.draw(TYPE[f.mm[i]], 98 + 24*i, 44 - 2*i, { key: 0 });
  }
  for (let i = 0; i < BITE.length; i++) {
    const w = progress(angle(i), .956, 1.026);
    if (w > 0) sheet.draw(BITE[i], 0, i*3, { a: w });
  }
  // The offscreen assembly costs real blits too.
  for (const k in sheet.cost) g.cost[k] += sheet.cost[k];
  return rows(sheet, 1);
}

function refract(g, image, tilt, s) {
  const pitch = .39 * tilt;
  const middle = 40 + 1.9 * sin(pitch), height = 39.52 * cos(pitch);
  const y0 = middle - height, y1 = middle + height;
  const gleam = .5 + .5 * sin(TAU * s / 4);
  g.clear(BLUE);
  const beam = 53 - 145 * tilt + 9 * sin(TAU * s / 5);
  for (let y = 0; y < 80; y++) {
    const edge = Math.min(y + 1 - y0, y1 - y);
    if (edge <= 0) continue;
    // Orthographic projection of a plate rocking about its long axis.
    // Interpolate adjacent scanlines to keep the motion subpixel smooth.
    const sy = 39.5 + (y + .5 - middle) * 40 / height;
    const i = clamp(Math.floor(sy), 0, 79);
    g.draw(image[i], 0, y);
    if (i < 79 && sy > i) g.draw(image[i + 1], 0, y, { a: sy - i });
    const rib = cos(TAU * sy / 3 - pitch * 4);
    const light = progress(18 - Math.abs(sy - 39 + 54 * tilt), 0, 18);
    if (rib < 0) g.hline(0, y, 160, BLUE, { a: -.125 * rib });
    else g.hline(0, y, 160, 0xe6ffff, { a: rib * (.074 + .15*light + .02*gleam) });
    // The bright window reflection breaks into dashes on the flutes.
    const x = beam - .5 * y;
    g.hline(x, y, 26 + .16 * y, 0xdeffff, { a: .099 + .043 * rib });
    g.hline(x + 31 + .16 * y, y, 3, 0xffffff, { a: .16 + .14 * rib });
    if (edge < 1.45) {
      const rim = y < 40 ? 0xb0f4ff : 0x1a6798;
      g.hline(0, y, 160, rim, { a: .8 * progress(1.45 - edge, 0, 1) });
      if (edge < .6) g.hline(0, y, 160, BLUE, { a: 1 - edge / .6 });
    }
  }
}

export default {
  name: 'Snapper',
  blurb: 'Hours sit above minutes on a fluted souvenir card. As it rocks, the fish jumps, a grin swallows the minutes and the whole shark surfaces on the hour.',
  fps: 40,
  frame(g, ctx) {
    const f = ctx.fields, s = f.sec, dt = s > 30 ? s - 60 : s;
    const big = s > 30 ? f.m === 59 : f.m === 0;
    const rock = .53 * sin(TAU * (s + 1.36) / 6) + .095 * sin(TAU * s / 4);
    const lift = ease.inOutQuad(progress(dt, -1.24, -.09)) *
      (1 - ease.inOutQuad(progress(dt, .09, 1.31)));
    const reveal = big ? ease.inOutQuad(progress(dt, -.79, -.14)) *
      (1 - ease.inOutQuad(progress(dt, .21, 1.02))) : 0;
    const tilt = rock + (1.02 - rock) * lift + .55 * reveal;
    ctx.lcd.backlight(1 - .67 * ctx.night);
    refract(g, print(g, f, tilt), tilt, s);
  },
};
