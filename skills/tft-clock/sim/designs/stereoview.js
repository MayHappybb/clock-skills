// Grand Tour. Paired hand-tinted travel photographs behind an old brass
// stereoscope. Each animated layer has one depth, so the two eyes see
// different occlusions of the same moving train or steamer.
//
// The engraved faceplate and printer's sorts are static RGB565 art.
// Render them once here, or bake them into flash for a firmware build.

import { Gfx, TAU, sin, cos, mix, scale, rand, progress, ease } from '../js/kit.js';

const GOLD = 0xe7a953, IVORY = 0xffefbe, INK = 0x151929;
const LEFT = 39, RIGHT = 121;
const angle = (s, period) => TAU * s / period;

// Radial cross-section of the turned brass. The light reflected by a
// bevel is strongest on one side and reverses on the inner lip.
function housing() {
  const g = new Gfx(160, 80);
  g.paint((x, y, i, j) => {
    const u = x - (x < 80 ? LEFT : RIGHT), v = y - 40;
    const r = Math.sqrt(u*u + v*v);
    if (r < 30.8) return 0; // transparent aperture
    if (r > 38.4) {
      const grain = sin(y * 2 + sin(x * .14 + y * .4) + .7 * sin(x * .35));
      return mix(0x301124, 0x984026, .4 + .24 * grain + .16 * rand(i, j) - .0025 * y);
    }
    const a = Math.atan2(v, u);
    const reflection = (phase) => {
      const w = .5 + .27 * cos(phase) + .19 * cos(3*phase + .3) + .1 * sin(7*phase);
      const col = mix(0x57210f, GOLD, w * 1.3);
      return mix(col, 0xfff4ac, progress(w, .69, .97));
    };
    const b = reflection(a + 2.12), c = reflection(a - 1.11);
    if (r < 31.8) return 0x161123;
    if (r < 32.8) return scale(c, .75);
    if (r < 33.8) return b;
    if (r < 34.9) return mix(0x311d22, b, .17);
    if (r < 36.7) return scale(b, .73 + .22 * cos(a * 90));
    if (r < 37.65) return mix(b, IVORY, .23);
    return 0x200f1a;
  }, undefined, { dither: true });

  g.aa = true;
  for (const x of [6, 154]) for (const y of [6, 74]) {
    g.fillCircle(x, y + .7, 3.3, 0x180e18);
    g.fillCircle(x, y, 2.75, GOLD);
    g.fillCircle(x - .35, y - .4, 2.05, 0xffda83);
    const d = x + y > 100 ? -1 : 1;
    g.thickLine(x - 1.53, y - d, x + 1.53, y + d, 1.12, 0x6c301c);
  }
  // Recess for the advance lever in the bridge between the eyepieces.
  g.fillRoundRect(76.8, 7, 6.4, 66, 3.2, 0xb26e34);
  g.fillRoundRect(78, 8, 4, 64, 2, 0x130f1b);
  for (const y of [4, 76]) for (const d of [-1, 1]) {
    const x = 80 + d*13;
    g.stroke([[x, y], [x - d*3, y], [x - d*5, y + (y < 40 ? 2 : -2)]], 1, GOLD);
    g.fillCircle(x + d*2, y, 1.2, GOLD);
  }
  return g;
}
const FRAME = housing();

// Ball terminals and bracket serifs on a 16 by 24 body.
// Work in white on black while cutting the counters, then make a dark
// letter with a narrow buff keyline and a burnt-sienna relief edge.
function castNumeral(d) {
  const g = new Gfx(20, 28);
  g.aa = true;
  const oval = (x, y, w, h, c = 0xffffff) => g.fillEllipse(x + 2, y + 1, w, h, c);
  const form = (p, c = 0xffffff) => g.fillPolygon(p.map(([x, y]) => [x + 2, y + 1]), c);
  switch (d) {
    case 0:
      oval(8, 12, 8.1, 12.1);
      oval(8, 12, 3.45, 9.55, 0);
      break;
    case 1:
      form([[1, 4.1], [6, 2.4], [9.1, 0], [11, 0], [11, 20.3], [12.2, 21.5],
        [16, 22], [16, 24], [.5, 24], [.5, 22], [4.6, 21.4], [5.8, 20.1], [5.8, 5.8], [1, 6.6]]);
      break;
    case 2:
      form([[.4, 6.8], [1.4, 3.7], [4, 1.1], [7.9, 0], [12, .7], [15, 3], [16, 6.3],
        [15.4, 10], [13.7, 12.4], [10.7, 14.9], [4.5, 19.8], [11.6, 19.8], [13.2, 19],
        [14.3, 16.4], [16.4, 16.4], [15.4, 24], [0, 24], [0, 21.3], [4, 16.9], [9, 12.3],
        [10.8, 9], [10.8, 5.4], [9.6, 3], [7.8, 2.4], [5.1, 3], [3.5, 5.4]]);
      oval(3.2, 7.1, 2.8, 2.74);
      break;
    case 3:
      form([[1, 5], [2.7, 2], [6.4, 0], [11, .2], [14.2, 2], [15.4, 5.2], [14.7, 8.4],
        [10.7, 11.2], [14.3, 12.7], [16.1, 16.1], [15.5, 20], [13, 22.7], [9.4, 24],
        [5.2, 23.8], [1.6, 22.2], [.2, 19], [3, 18], [5.2, 20.9], [7.9, 21.6], [10, 20.6],
        [11, 18.2], [10.7, 15.6], [9, 13.6], [5, 13], [5, 10.4], [9, 9.3], [10.5, 7.4],
        [10.4, 4.7], [9, 2.7], [6.6, 2.5], [4.5, 4.2], [3.2, 6]]);
      oval(3.6, 5.8, 2.7, 2.58);
      oval(3, 18.4, 2.87, 2.7);
      break;
    case 4:
      form([[9.5, 0], [13.3, 0], [13.3, 14.7], [16.8, 14.7], [16.8, 17.7], [13.3, 17.7],
        [13.3, 21.3], [16, 22.1], [16, 24], [5, 24], [5, 22.1], [8.5, 21.3], [8.5, 17.7], [-.4, 17.7], [-.4, 14.1]]);
      form([[2.6, 14.7], [8.7, 5.2], [8.7, 14.7]], 0);
      break;
    case 5:
      form([[2.1, 0], [15.1, 0], [14.1, 4.3], [4.8, 4.3], [4, 9.8], [7.6, 8.4],
        [11.3, 8.8], [14.4, 10.7], [16, 14], [15.8, 18.3], [14, 21.4], [10.6, 23.6],
        [6.2, 24], [2, 22.4], [.2, 18.6], [4, 18.7], [5.5, 21], [8, 21.5], [10.1, 20.2],
        [11, 17.4], [10.7, 13.6], [8.6, 11.3], [5.4, 11.2], [3, 13.3], [.7, 12.6]]);
      oval(3.1, 18.4, 2.8, 2.7);
      break;
    case 6: case 9:
      form([[0, 15.7], [.4, 10], [2.3, 4.6], [5.4, 1.1], [9.6, 0], [13, .8], [15, 3.4],
        [12.2, 4.9], [10.2, 2.7], [8, 2.6], [6.1, 4.5], [4.8, 8], [4.4, 15.7]]);
      oval(8, 16, 8.1, 8.1);
      oval(8, 16, 3.4, 5.55, 0);
      oval(12.6, 4.1, 2.67, 2.58);
      break;
    case 7:
      form([[.3, 0], [16, 0], [16, 2.85], [12.2, 9.4], [10.6, 14.4], [10.2, 21.5],
        [8.9, 23.6], [6.5, 24], [4.8, 22.4], [4.8, 19.3], [6, 15.3], [8.6, 10.4],
        [12.6, 4.3], [4.6, 4.3], [3, 5.3], [2.3, 8.8], [0, 8.8]]);
      break;
    case 8:
      oval(8, 6.4, 7.4, 6.5);
      oval(8, 16.9, 8.2, 7.1);
      oval(8, 6.1, 3.3, 3.72, 0);
      oval(8, 17.1, 3.7, 4.39, 0);
      break;
  }
  const stamp = new Gfx(20, 28);
  const mask = (x, y) => (d === 9 ? g.get(19 - x, 25 - y) : g.get(x, y)) & 255;
  for (let y = 0; y < 28; y++) for (let x = 0; x < 20; x++) {
    const w = mask(x, y);
    let c = 0;
    if (mask(x - 1, y - 1) > 90) c = 0xa15232;
    else if (mask(x + 1, y) + mask(x, y + 1) > 120) c = 0xfff8d5;
    if (w) c = mix(c || IVORY, mix(0x132438, 0x382033, y / 28), w / 255);
    if (c) stamp.pixel(x, y, c);
  }
  return stamp;
}
const TYPE = Array.from({ length: 10 }, (_, d) => castNumeral(d));

// Journeys alternate at the top of the hour. Tint, peaks and the
// direction of travel change with each card on the strip.
const TINTS = [
  [0x66accc, 0xffe5ae, 0xffd0a2, 0x5a82a1, 0x254566],
  [0xd77f80, 0xffd9a0, 0xfffbcb, 0x387589, 0x214660],
  [0x78b8b6, 0xffeaaf, 0xffcb66, 0xb04c3c, 0x53243b],
];

function alpine(g, x, y, seed, mid) {
  for (let k = -2; k <= 2; k++) {
    const px = x + k * 19 + 8 * rand(seed, k);
    const py = y + 33 + 9 * rand(seed + 5, k);
    g.fillPolygon([[px - 17, py + 16], [px, py], [px + 16, py + 16]], 0x7590b6);
    g.fillPolygon([[px, py], [px + 16, py + 16], [px + 3, py + 16], [px - 1, py + 6]], 0x465b90);
    g.fillPolygon([[px - 8, py + 8], [px, py], [px + 7, py + 7], [px + 2, py + 5],
      [px + 1, py + 8], [px - 2, py + 5]], 0xfff6db);
  }
  g.fillPolygon([[mid - 45, y + 37], [mid - 18, y + 45], [mid + 7, y + 53],
    [mid + 34, y + 40], [mid + 47, y + 39], [mid + 47, y + 69], [mid - 45, y + 69]], 0x38747e);
  g.fillPolygon([[mid - 22, y + 69], [mid - 11, y + 54], [mid - 2, y + 51],
    [mid + 19, y + 51], [mid, y + 56], [mid - 12, y + 69]], 0xa1daca);
}

function mesas(g, x, y, seed, mid) {
  for (let j = -2; j <= 2; j++) {
    const u = x + 18*j + 5 * rand(j, seed) - 4;
    const v = y + 36 + rand(j, seed + 17) * 9;
    const w = 4 + rand(j, seed + 31) * 9;
    g.fillPolygon([[u - 8, v + 18], [u - 2, v + 8], [u, v], [u + w, v],
      [u + w + 1, v + 9], [u + w + 8, v + 18]], 0xdd794c);
    g.fillPolygon([[u + w - 4, v], [u + w, v], [u + w + 1, v + 9], [u + w + 8, v + 18],
      [u + w - 9, v + 18], [u + w - 2, v + 10]], 0xa0413f);
    g.thickLine(u, v, u + w, v, 1.1, 0xffc268);
  }
  g.fillPolygon([[mid - 45, y + 46], [mid - 21, y + 48], [mid + 20, y + 57],
    [mid + 44, y + 43], [mid + 42, y + 72], [mid - 45, y + 72]], 0x9b393a);
  g.fillPolygon([[mid - 30, y + 48], [mid + 10, y + 56], [mid + 35, y + 45],
    [mid + 30, y + 53], [mid + 10, y + 59]], 0xf29a51);
}

function estuary(g, x, y, seed, mid, s) {
  for (const d of [-1, 1]) {
    const at = x + d * (10 + 12 * rand(seed, d));
    g.fillPolygon([[at, y + 49], [at + d*7, y + 43], [at + d*8, y + 39],
      [at + d*24, y + 34], [at + d*26, y + 50]], 0x68608b);
    g.fillPolygon([[at + d, y + 51], [at + d*19, y + 42], [at + d*25, y + 50]], 0x394669);
  }
  for (let k = 0; k < 21; k++) {
    const v = y + 50 + rand(k, 7) * 19;
    const u = mid - 34 + rand(k, 19) * 68 + 2 * sin(angle(s, 4) + k);
    g.hline(u, v, 1 + 6 * rand(4, k), IVORY, { a: .48 + .27 * sin(angle(s, 3) + k) });
  }
}

// Repeated arches are drawn as individual piers, leaving the space
// between them open to the far valley.
function crossing(g, x, y, ink, west) {
  g.fillRect(x - 46, y + 55, 92, 2, ink);
  g.hline(x - 46, y + 55, 92, 0xeead69, { a: .6 });
  for (let k = -4; k < 4; k++) {
    const u = x + k * 11 + 5.5;
    if (west) {
      g.thickLine(u - 5.5, y + 56, u + 3, y + 70, 1.3, ink);
      g.thickLine(u + 5.5, y + 56, u - 3, y + 70, 1.3, ink);
      g.thickLine(u, y + 56, u, y + 72, 2, ink);
    } else {
      g.fillPolygon([[u - 6, y + 56], [u + 6, y + 56], [u + 2.7, y + 58], [u + 1.3, y + 60],
        [u + 1.8, y + 72], [u - 1.8, y + 72], [u - 1.3, y + 60], [u - 2.7, y + 58]], ink);
    }
  }
}

function steam(g, x, y, s, d, boat, tint) {
  const u = (i) => x + d * i;
  const box = (i, j, w, h, c) => g.fillRect(u(d > 0 ? i : i + w), y + j, w, h, c);
  for (let n = 0; n < 5; n++) {
    const age = (s * 2 + n) % 5;
    g.fillCircle(u(-1.6 * age), y - 1.23 * age, .82 + .54 * age, 0xfff9e7, { a: .83 * (1 - age / 5) });
  }
  if (boat) {
    g.fillPolygon([[u(-17), y + 8], [u(13), y + 8], [u(9), y + 12], [u(-14), y + 12]], INK);
    box(-12, 5, 18, 3, 0xffedc7);
    box(-9, 3, 12, 2, INK);
    for (let j = -10; j < 6; j += 3) box(j, 6, 2, 1, 0x30516b);
    for (const i of [-6, 0]) {
      box(i - 1, -1, 3, 5, 0xdb4325);
      box(i - 1, -1, 3, 1, INK);
    }
    g.thickLine(u(7), y + 7, u(7), y - 4, 1, INK);
    g.fillPolygon([[u(7), y - 4], [u(2), y - 3], [u(7), y - 2]], 0xdc3b26);
    g.thickLine(u(-19), y + 12, u(11), y + 12, 1, IVORY);
  } else {
    box(-12, 3, 16, 4, INK);
    box(-10, 1, 5, 4, tint);
    box(-11, 0, 7, 1, INK);
    box(-9, 2, 2, 2, IVORY);
    box(-1, 0, 2, 4, INK);
    box(-2, 0, 4, 1, INK);
    box(3, 4, 1, 1, IVORY);
    for (let k = 0; k < 2; k++) {
      const i = -12 * k - 24;
      box(i, 1, 11, 6, tint);
      box(i, 1, 11, 1, INK);
      for (let j = 1; j < 10; j += 3) box(i + j, 3, 2, 2, IVORY);
    }
    box(-36, 7, 40, 1, 0x181829);
    for (const wheel of [-8, -4, 0]) g.fillCircle(u(wheel), y + 7.3, 1.52, INK);
  }
}

function foreground(g, near, y, seed, scene) {
  for (const d of [-1, 1]) {
    const x = near + d * (18 + 4 * rand(seed, d));
    g.fillPolygon([[x - 20*d, y + 72], [x + 4*d, y + 56], [x + 26*d, y + 52],
      [x + 27*d, y + 80], [x - 20*d, y + 80]], INK);
    if (scene === 1) {
      // Mooring posts and sagging hawsers.
      g.thickLine(x, y + 65, x, y + 54, 2.5, INK);
      g.stroke([[x, y + 55], [x + d*4, y + 56], [x + d*13, y + 52]], 1.1, INK);
    } else if (scene === 2) {
      g.thickLine(x, y + 65, x, y + 47, 3.3, INK);
      for (const j of [-1, 1]) g.stroke([[x, y + 56 - 1.5*j], [x + 4*j, y + 55 - 1.5*j],
        [x + 4*j, y + 51 - 1.5*j]], 2.3, INK);
    } else {
      for (let n = 0; n < 3; n++) {
        const px = x + d * (6*n - 5), py = y + 51 - 5*n + 5 * rand(n, d);
        g.fillPolygon([[px - 5, y + 67], [px - 2, py + 9], [px - 4, py + 10], [px, py],
          [px + 4, py + 10], [px + 2, py + 9], [px + 5, y + 67]], INK);
      }
    }
  }
}

function view(g, center, y, eye, seed, s, label) {
  if (y > 70 || y + 80 < 9) return;
  const scene = (Math.floor(seed / 60) + 2) % 3;
  const [top, sun, haze, far, ink] = TINTS[scene];
  // Convergence is at the peaks. The near objects move farther and
  // have crossed disparity. Both eyes use the same seed and phase.
  const parallax = 2.5 * sin(angle(s, 12)) + .8 * sin(angle(s, 5)) - eye * 1.2;
  const x = center + (rand(seed, 5) - .5) * 11;
  const mid = center + parallax * .75;
  const near = center + parallax * 2.4;
  const d = seed % 2 ? 1 : -1;
  // Enter the next destination already under way. The full train is
  // clear of both apertures before the track wraps around.
  const track = mid + d * (-53 + 126 * (((s + 5) % 10) / 10));
  g.clip(center - 31, y, 62, 80);
  g.gradient(center - 31, y, 62, 80, [[0, top], [.29, sun], [.56, haze], [.61, far], [1, ink]]);
  const sunX = center - .37 * parallax + d * 18;
  g.fillCircle(sunX, y + 36, 8.8, 0xfff6c6);
  for (let i = 0; i < 5; i++) {
    const u = center + ((s * 3 + i * 21) % 90) - 45 - .5 * parallax;
    g.fillEllipse(u, y + 11 + rand(seed, i) * 28, 6 + 5*rand(i, seed), 1.42, 0xfffadd, { a: .57 });
  }
  if (scene === 0) alpine(g, x, y, seed, mid);
  else if (scene === 1) estuary(g, x, y, seed, mid, s);
  else mesas(g, x, y, seed, mid);
  if (scene !== 1) crossing(g, mid, y, INK, scene === 2);
  steam(g, track, y + (scene === 1 ? 47 + .5 * sin(angle(s, 3)) : 47), s, d, scene === 1,
    scene === 0 ? 0xc62926 : 0x146069);
  foreground(g, near, y, seed, scene);
  if (label) for (let i = 0; i < 2; i++) g.draw(TYPE[label[i]], center - 20 + 20*i, y + 16, { key: 0 });
  g.unclip();
}

// The inner edge of each diaphragm blade follows a shrinking octagon.
// The outer edge lags, so the leaves also appear to rotate as they close.
function iris(g, c, shut, dir) {
  if (shut <= 0) return;
  const r = 34 * (1 - shut);
  const point = (n, edge) => {
    const a = n * TAU / 8 + dir * (edge ? .46 : 1.3) * shut;
    const radius = edge ? 38 : r;
    return [c + radius * sin(a), 40 - radius * cos(a)];
  };
  for (let n = 0; n < 8; n++) {
    const c1 = mix(0x142234, 0x604656, .5 + .46 * sin(n * TAU / 8 + shut * 1.9));
    g.fillPolygon([point(n, false), point(n + 1, false), point(n + 1, true), point(n, true)], c1, { aa: false });
  }
  for (let n = 0; n < 8; n++) {
    g.thickLine(...point(n, false), ...point(n, true), 1.42, 0x090f1e);
    g.thickLine(...point(n + .08, false), ...point(n + .08, true), 1, 0xf6c787, { a: .21 });
    if (r > .2) g.thickLine(...point(n, false), ...point(n + 1, false), 1, 0xb38755);
  }
}

function sight(g, c, eye, label, seed, dy, s, shut, next) {
  g.clip(c - 31, 9, 62, 62);
  const join = 80 - dy;
  if (join < 71 && join + 12 > 9) {
    // A little strip of embossed mount between the prints.
    g.gradient(c - 31, join, 62, 12, [0x462024, 0xffedb0, 0xc28348, 0xffd692, 0x451927]);
    for (let k = -3; k <= 3; k++) {
      const x = c + k * 10;
      g.fillPolygon([[x - 3, join + 6], [x, join + 3], [x + 3, join + 6], [x, join + 9]], INK);
      g.fillCircle(x, join + 6, 1, GOLD);
    }
  }
  view(g, c, -dy, eye, seed, s, next ? null : label);
  view(g, c, 92 - dy, eye, (seed + 1) % 1440, s, next ? label : null);
  iris(g, c, shut, eye);
  // Vignetting and a curved window reflection in the cover glass.
  const arc = 5.52 + .15 * sin(angle(s, 12)) - .01 * eye;
  g.ring(c, 40, 28, 32, 0x162039, { a: .19 });
  g.ring(c, 40, 29.7, 32, 0x101029, { a: .46 });
  g.arc(c, 40, 26, 28.6, arc - .53, arc + .21, 0xfaffef, { a: .54 });
  g.arc(c, 40, 25, 28, arc + .29, arc + .44, 0xfaffef, { a: .75 });
  g.arc(c, 40, 27, 29.4, arc - 3.5, arc - 3, 0x88f8ff, { a: .3 });
  g.unclip();
}

function lever(g, dt, s) {
  const pull = ease.inOutQuad(progress(dt, -1.06, .17)) *
    (1 - ease.outBack(progress(dt, .23, 1.32)));
  const y = 17 + 45 * pull;
  g.thickLine(80, 40, 80, y, 4.6, 0x28101d);
  g.thickLine(80, 40, 80, y, 3.3, GOLD);
  g.thickLine(79.4, 40, 79.4, y, .82, IVORY);
  g.fillCircle(80, 40, 3.2, 0x692d19);
  g.fillCircle(80, 40, 2.4, GOLD);
  g.fillCircle(79.5, 39.7, 1.3, 0xffdf80);
  g.fillCircle(80, y + 1, 6.45, 0x1d1017);
  g.fillCircle(80, y, 5.6, GOLD);
  g.fillCircle(80, y, 4.8, 0x7d1722);
  g.fillCircle(79.4, y - .8, 3.83, 0xe74322);
  g.fillEllipse(78.37 + .34 * sin(angle(s, 6)), y - 2.26, 1.6, 1.1, 0xffe3ae);
}

export default {
  name: 'Grand Tour',
  blurb: 'Read hours on the left and minutes on the right. A red lever feeds the stereoscope a fresh card each minute and twin shutters reveal a new landscape on the hour.',
  fps: 36,
  frame(g, ctx) {
    const f = ctx.fields, s = f.sec, dt = s > 30 ? s - 60 : s;
    const next = dt >= 0;
    const seed = (f.h * 60 + f.m + (next ? 1439 : 0)) % 1440;
    // 92 px pitch, 37 px to the point where neither caption is inside
    // the apertures. Match the two velocities at that exact boundary.
    const travel = !next ? 37 * ease.inQuad(progress(dt, -.814, 0))
      : 37 + 55 * ease.outQuad(progress(dt, 0, 1.21));
    const shutter = seed % 60 === 59
      ? ease.inOutQuad(progress(dt, -1.13, -.04)) * (1 - ease.inOutQuad(progress(dt, .11, 1.46))) : 0;
    ctx.lcd.backlight(1 - .64 * ctx.night);
    g.aa = true;
    sight(g, LEFT, -1, f.hh, seed, Math.round(travel), s, shutter, next);
    sight(g, RIGHT, 1, f.mm, seed, Math.round(travel), s, shutter, next);
    g.draw(FRAME, 0, 0, { key: 0 });
    // A travelling glint links the bevels to the movement of the head.
    const a = 5.65 + .39 * sin(angle(s, 12)) + .12 * sin(angle(s, 5));
    for (const x of [LEFT, RIGHT]) {
      g.arc(x, 40, 34.7, 37.5, a - .19, a, 0xffefbc, { a: .35 });
      g.arc(x, 40, 32.1, 33.7, a - 3.14, a - 2.84, 0xf9ffd5, { a: .37 });
    }
    lever(g, dt, s);
  },
};
