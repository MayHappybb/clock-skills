// Library Run
// A toy bookmobile seen from a tracking shot. Trip distance drives the
// scenery, axles and suspension, so the whole vehicle can coast to a halt
// before swapping books. Hard pixels throughout, like a tin lithograph.
// Reading order: one wide, flat atlas and then two upright dictionaries.

import { TAU, sin, cos, mix, ease, progress, rand } from '../js/kit.js';

const ink = 0x281d34, rubber = 0x171733, cream = 0xffedb4, gold = 0xffba45;
const pine = 0x114151, teal = 0x148e8a, mint = 0x56d7ae;
const tomato = 0xe84335, red = 0x972445, rose = 0xff8160;
const step = (s, a, b) => ease.inOutQuad(progress(s, a, b));
const round = Math.round;

// Gilt spine lettering. Each line gives the inclusive runs of a 13-pixel
// metal sort. Hairlines are two pixels while the verticals are four.
// The dictionaries have the taller edition of the same type.
const cuts = [
  [ // 0
    [4,8], [2,10], [2,4,8,10], [1,4,8,11], [1,4,8,11],
    [0,3,9,12], [0,3,9,12], [0,3,9,12], [0,3,9,12], [0,3,9,12],
    [0,3,9,12], [0,3,9,12], [0,3,9,12], [0,3,9,12], [0,3,9,12],
    [1,4,8,11], [1,4,8,11], [2,4,8,10], [2,10], [4,8],
  ],
  [ // 1
    [7,8], [5,8], [2,8], [1,8], [1,2,5,8],
    [5,8], [5,8], [5,8], [5,8], [5,8],
    [5,8], [5,8], [5,8], [5,8], [5,8],
    [5,8], [5,8], [4,9], [1,11], [1,11],
  ],
  [ // 2
    [3,9], [1,10], [1,4,7,11], [0,3,8,11], [0,3,9,12],
    [1,2,9,12], [9,12], [8,11], [8,11], [7,10],
    [6,9], [5,8], [4,7], [3,6], [2,5,11,12],
    [2,4,11,12], [1,12], [1,12], [0,11], [0,11],
  ],
  [ // 3
    [2,8], [1,10], [1,3,7,11], [0,3,8,11], [1,2,8,11],
    [8,11], [8,11], [7,10], [5,9], [3,9],
    [6,10], [8,11], [9,12], [9,12], [1,2,9,12],
    [0,3,9,12], [0,3,8,11], [1,4,7,11], [1,10], [3,8],
  ],
  [ // 4
    [8,10], [7,10], [7,10], [6,10], [5,10],
    [5,6,7,10], [4,5,7,10], [3,4,7,10], [3,4,7,10], [2,3,7,10],
    [1,2,7,10], [1,2,7,10], [0,12], [0,12], [0,12],
    [7,10], [7,10], [7,10], [5,12], [5,12],
  ],
  [ // 5
    [2,11], [2,11], [2,10], [2,10], [1,3],
    [1,3], [1,3], [1,9], [1,10], [1,4,7,11],
    [8,11], [9,12], [9,12], [9,12], [1,2,9,12],
    [0,3,9,12], [0,3,8,11], [1,3,7,11], [1,10], [3,8],
  ],
  [ // 6
    [7,11], [5,11], [3,6], [2,5], [1,4],
    [1,4], [0,3], [0,3,6,9], [0,10], [0,5,7,11],
    [0,3,8,11], [0,3,9,12], [0,3,9,12], [0,3,9,12], [0,3,9,12],
    [1,4,9,12], [1,4,8,11], [2,5,7,11], [3,10], [4,8],
  ],
  [ // 7
    [1,12], [1,12], [1,12], [0,3,10,11], [0,2,9,11],
    [0,1,9,10], [8,10], [8,10], [7,9], [7,9],
    [6,9], [6,9], [5,8], [5,8], [5,8],
    [4,7], [4,7], [4,7], [4,7], [4,7],
  ],
  [ // 8
    [3,9], [2,10], [1,4,8,11], [0,3,9,12], [0,3,9,12],
    [0,3,9,12], [1,4,9,12], [1,6,8,11], [3,10], [4,9],
    [2,10], [1,4,6,11], [0,3,8,12], [0,3,9,12], [0,3,9,12],
    [0,3,9,12], [0,3,9,12], [1,4,8,11], [2,10], [3,9],
  ],
  [ // 9
    [4,8], [2,9], [1,5,7,10], [1,4,8,11], [0,3,8,11],
    [0,3,9,12], [0,3,9,12], [0,3,9,12], [0,3,9,12], [1,4,9,12],
    [1,5,7,12], [2,12], [3,6,9,12], [9,12], [8,11],
    [8,11], [7,10], [5,9], [1,7], [1,5],
  ],
];

function type(p, digit, x, y, w, h, skew, shimmer) {
  // Below six pixels adjacent stems merge, so turn the gilding out of view.
  if (w < 6) return;
  for (const shadow of [1, 0]) {
    for (let j = 0; j < h; j++) {
      const runs = cuts[digit][Math.floor(j * 20 / h)];
      const c = shadow ? ink : Math.abs(j - shimmer) < 1.7 ? 0xffffff
        : j > h * 0.8 ? 0xffca70 : 0xfff2bb;
      const start = x + shadow + skew(y + j);
      for (let i = 0; i < runs.length; i += 2) {
        const a = round(runs[i] * w / 13);
        const b = round((runs[i + 1] + 1) * w / 13);
        if (b > a) p.box(start + a, y + j + shadow, b - a, 1, c);
      }
    }
  }
}

// Drawing in vehicle coordinates keeps the rocker and deck aligned. The
// axles and their shadows stay on the road when the springs compress.
function body(g, dx, dy) {
  return {
    box(x, y, w, h, c) { g.fillRect(x + dx, y + dy, w, h, c); },
    cap(x, y, w, h, r, c) { g.fillRoundRect(x + dx, y + dy, w, h, r, c); },
    dot(x, y, r, c) { g.fillCircle(x + dx + 0.5, y + dy + 0.5, r, c); },
    oval(x, y, w, h, c) { g.fillEllipse(x + dx + 0.5, y + dy + 0.5, w, h, c); },
    line(x, y, u, v, c) { g.line(x + dx, y + dy, u + dx, v + dy, c); },
    shape(pts, c) { g.fillPolygon(pts.map(([x, y]) => [x + dx, y + dy]), c); },
    clip(x, y, w, h) { g.clip(x + dx, y + dy, w, h); },
    end() { g.unclip(); },
  };
}

// Distance in units of one trip. Three-second ramps bracket a coast at
// 1/54 trip per second. All scenery periods divide one trip exactly.
function trip(s) {
  const a = Math.min(s, 60 - s) - 1.5;
  const d = a <= 0 ? 0 : a < 3 ? a * a / 324 : (a - 1.5) / 54;
  return s > 30 ? 1 - d : d;
}

function countryside(g, u, t, night) {
  const pale = mix(0xffedc1, 0x8174b1, night);
  g.gradient(0, 0, 160, 64, [mix(0x53c8da, 0x282351, night), pale]);
  if (night > 0) {
    for (let i = 0; i < 25; i++) {
      g.pixel((191 * (u + rand(i, 2))) % 191, rand(i, 3) * 38, cream, { a: night });
    }
  }
  const cloud = mix(0xfff5da, 0x575688, night);
  for (const [ox, oy] of [[0, 4], [48, 9], [117, 2], [175, 15]]) {
    const x = (ox + u * 222 + 4 * cos(t)) % 222 - 24;
    g.fillEllipse(x, oy, 15, 4, cloud);
    g.fillCircle(x + 3, oy - 3, 6, cloud);
    g.fillCircle(x - 5, oy - 2, 5, cloud);
  }
  for (let i = 0; i < 10; i++) {
    const x = ((i / 10 + 2 * u) % 1) * 252 - 45;
    g.fillEllipse(x, 62, 42, 21 + rand(i, 6) * 12, mix(0x83be94, 0x414c73, night));
  }
  g.fillRect(0, 51, 160, 15, mix(0xcee076, 0x69806e, night));
  for (let i = 0; i < 6; i++) {
    const x = round(((i / 6 + u * 5) % 1) * 270) - 36;
    const h = round(15 + 17 * rand(i));
    g.fillRect(x - 2, 56 - h, 4, h + 6, mix(0x994441, 0x423554, night));
    g.fillEllipse(x, 54 - h, 10, 15, mix(0x2f8a70, 0x273859, night));
    g.fillEllipse(x - 3, 51 - h, 7, 11, mix(0x66b85d, 0x395670, night));
  }
  g.fillRect(0, 65, 160, 15, mix(0xc88258, 0x544054, night));
  g.fillRect(0, 65, 160, 2, mix(0xffd97e, 0x84625f, night));
  for (let i = 0; i < 24; i++) {
    const x = ((i / 24 + 11 * u) % 1) * 240 - 17;
    g.hline(x, 66 + Math.floor(rand(i, 3) * 13), 3 + i % 11,
      i % 2 ? mix(0xffc574, 0x956275, night) : mix(0xa4614d, 0x3e3453, night));
  }
}

function chassis(p, brake, night) {
  p.cap(5, 54, 150, 11, 3, ink);
  p.box(16, 60, 125, 6, ink);
  p.box(12, 56, 142, 6, pine);
  p.box(49, 5, 105, 54, ink);
  p.box(50, 6, 103, 52, 0x934147);
  p.box(52, 8, 99, 48, 0x461f35);
  p.box(49, 55, 105, 3, 0xce683a);
  p.box(50, 55, 103, 1, gold);
  p.box(48, 59, 106, 3, teal);
  p.box(52, 59, 99, 1, mint);
  p.cap(151, 51, 5, 7, 2, ink);
  p.box(152, 52, 3, 4, brake ? 0xff7551 : 0xb43048);
  p.box(152, 52, 3, 1, brake ? cream : rose);
  p.cap(147, 60, 11, 5, 2, ink);
  p.box(147, 61, 10, 2, 0xa9bda3);
  p.box(149, 61, 7, 1, cream);
  // The curved bonnet and timber cab.
  p.cap(13, 11, 38, 48, 9, ink);
  p.cap(15, 13, 34, 44, 7, teal);
  p.cap(17, 15, 30, 33, 5, cream);
  p.cap(18, 16, 28, 31, 5, pine);
  p.cap(19, 17, 26, 27, 5, mix(0x75afb1, 0x41648b, night));
  p.line(19, 30, 26, 17, 0xace5ce);
  p.line(21, 31, 28, 18, 0xace5ce);
  p.cap(11, 9, 40, 8, 4, ink);
  p.cap(12, 10, 38, 5, 3, mint);
  p.box(15, 12, 35, 3, teal);
  p.box(14, 15, 36, 1, pine);
  p.cap(5, 41, 43, 19, 6, ink);
  p.cap(6, 42, 43, 16, 5, teal);
  p.box(9, 42, 38, 2, mint);
  p.box(7, 46, 41, 1, cream);
  p.box(8, 47, 39, 1, gold);
  for (let i = 0; i < 4; i++) p.box(11 + i * 2, 50, 1, 6, pine);
  p.cap(3, 45, 6, 8, 2, ink);
  p.box(4, 46, 4, 6, gold);
  p.box(4, 46, 3, 4, 0xfff9d2);
  p.cap(2, 57, 17, 6, 2, ink);
  p.box(3, 58, 15, 3, 0x9bb8a6);
  p.box(4, 58, 11, 1, cream);
}

function axle(g, p, x, dx, turn) {
  p.clip(x - 15, 50, 30, 16);
  p.dot(x, 65, 13.7, ink);
  p.dot(x, 65, 12.7, tomato);
  p.dot(x, 66, 12, red);
  p.dot(x, 67, 11.7, rubber);
  p.end();
  const cx = x + dx + 0.5, cy = 66.5;
  g.fillCircle(cx, cy, 10.65, rubber);
  g.fillCircle(cx, cy, 8.6, 0x4a3646);
  g.fillCircle(cx, cy, 7.25, cream);
  g.fillCircle(cx, cy, 5.7, teal);
  g.fillCircle(cx, cy, 4.5, pine);
  for (let j = 0; j < 4; j++) {
    const a = j * TAU / 4 - turn;
    g.fillCircle(cx + 4.3 * cos(a), cy + 4.3 * sin(a), 1.07, mint);
  }
  g.fillCircle(cx, cy, 2.45, gold);
  g.fillRect(cx - 1.5, cy - 1.5, 2, 1, cream);
}

// A book fixed open on the roof. The slipstream turns the pages from
// left to right. At a stop the page lies flat against the right cover.
function roofBook(p, u) {
  for (const side of [-1, 1]) {
    const edge = 30 + side * 10;
    p.shape([[30, 5], [edge, 2], [edge, 8], [30, 11]], ink);
    p.shape([[30, 6], [edge - side, 3], [edge - side, 7], [30, 10]], tomato);
    p.shape([[30, 6], [edge - 2 * side, 3], [edge - 2 * side, 6], [30, 9]], cream);
  }
  const turn = (18 * u) % 1;
  if (turn < 0.035 || turn > 0.965) return;
  const x = 30 - 8 * cos(Math.PI * turn), y = 4 - 2.9 * sin(Math.PI * turn);
  p.shape([[30, 6], [x, y], [x, y + 2], [30, 8]], 0xfffbde);
  p.line(30, 6, x, y, 0xc67a4a);
  p.box(30, 7, 1, 3, gold);
}

// Feather tufts and spectacles follow the owl's gaze as it pulls in.
function owl(p, t, stop, bounce) {
  const look = round(2 * stop + sin(t));
  const x = 32 + look;
  const y = 29 + round(0.7 * sin(t * 2) - bounce - stop);
  p.clip(17, 13, 30, 32);
  p.oval(x + 1, y + 11, 10, 11, 0x854137);
  p.oval(x + 1, y + 12, 7, 9, cream);
  p.cap(x - 8, y + 6, 19, 5, 2, red);
  p.box(x - 7, y + 7, 17, 2, tomato);
  p.box(x + 5, y + 8, 4, 7, tomato);
  p.box(x + 5, y + 10, 4, 2, rose);
  p.oval(x, y, 12.1, 10, ink);
  for (const e of [-1, 1]) {
    p.shape([[x + e * 11, y], [x + e * 11, y - 12], [x, y - 6]], ink);
    p.shape([[x + e * 10, y], [x + e * 10, y - 10], [x, y - 5]], 0xb96238);
  }
  p.oval(x, y, 11, 9, 0xbe6a39);
  p.box(x - 1, y - 7, 3, 2, gold);
  p.dot(x, y - 4, 1, gold);
  const blink = cos(t * 2 + 0.74) > 0.978;
  for (const e of [-1, 1]) {
    const cx = x + e * 5;
    p.dot(cx, y, 5.85, ink);
    p.dot(cx, y, 4.74, 0xffd67c);
    p.dot(cx, y - 1, 3.9, 0xfff7d7);
    const eye = cx - 1 + round(stop * 2), ey = y + round(sin(t));
    if (blink) p.box(cx - 3, y, 6, 1, ink);
    else {
      p.oval(eye, ey, 2.6, 3, ink);
      p.box(eye - 1, ey - 2, 2, 2, 0xffffff);
    }
    p.box(cx - 1, y - 5, 3, 1, 0xffffff);
  }
  p.shape([[x - 3, y + 3], [x + 4, y + 3], [x, y + 8]], ink);
  p.shape([[x - 2, y + 3], [x + 3, y + 3], [x, y + 7]], gold);
  p.end();
  // Steering wheel and paws over the door sill.
  p.line(18, 36, 25, 44, ink);
  p.line(19, 36, 26, 44, ink);
  p.line(16, 42, 22, 39, ink);
  p.oval(24 + look, 40, 3.5, 2.8, ink);
  p.oval(24 + look, 39, 2.7, 1.9, 0xd78040);
  p.oval(38 + look, 43, 4.2, 3.5, ink);
  p.oval(38 + look, 43, 3.2, 2.5, 0xc36137);
  p.box(38 + look, 41, 2, 1, gold);
}

// The atlas lies on two slimmer volumes. The cover has two raised
// bands at either end and a tasselled ribbon protruding at the head.
function atlas(p, digits, t, bob, glint) {
  const y = 19 + bob;
  p.box(53, y - 6, 40, 7, ink);
  p.box(54, y - 5, 39, 5, 0x417992);
  p.box(57, y - 4, 36, 3, 0xffce7b);
  p.box(58, y - 3, 35, 1, 0xd27a47);
  p.box(52, 46, 42, 9, ink);
  p.box(53, 47, 40, 2, 0x2d8f8a);
  p.box(57, 47, 34, 1, mint);
  p.box(54, 50, 39, 4, 0xc56836);
  p.box(55, 51, 36, 2, 0xffdc96);
  p.cap(53, y, 43, 29, 3, ink);
  p.cap(54, y + 1, 41, 27, 3, red);
  p.box(56, y + 1, 37, 2, tomato);
  p.box(56, y + 3, 37, 1, rose);
  p.box(56, y + 25, 37, 2, 0x67203a);
  p.box(56, y + 24, 37, 1, 0xad3244);
  for (const x of [56, 91]) {
    p.box(x, y + 2, 2, 25, 0xb96e3f);
    p.box(x, y + 2, 1, 23, gold);
    p.box(x, y + 4, 2, 4, cream);
  }
  p.box(60, y + 3, 29, 1, 0x82213b);
  type(p, digits[0], 60, y + 4, 13, 20, () => 0, glint);
  type(p, digits[1], 76, y + 4, 13, 20, () => 0, glint - 3);
  const tail = 65 + round(1.5 * sin(3 * t));
  p.shape([[64, 50], [69, 50], [tail + 4, 57], [tail + 2, 55], [tail, 57]], tomato);
  p.box(65, 50, 1, 4, rose);
}

// Two dictionaries on swivels. At a half-turn the viewer sees just the
// deckled fore-edge with a red ribbon threaded between the leaves. Only
// the current minute ever supplies letterforms, on either side of :00.
function dictionary(p, i, digit, dt, change, sway, glint) {
  const x = 103 + 21 * i, y = i ? 20 : 17;
  const face = change ? step(Math.abs(dt), 0.035, i ? 0.68 : 0.86) : 1;
  const lift = change ? round(3 * sin(Math.PI * face)) : 0;
  const w = round(19 * face), paper = 19 - w;
  const left = x + (dt < 0 ? 0 : paper), edge = x + (dt < 0 ? w : 0);
  const skew = r => round((55 - r) * sway / 37);
  const cloth = digit % 2 ? 0x103772 : 0x12476a;
  const shine = digit % 2 ? 0x378dbe : 0x1a9a94;
  for (let r = y - lift; r <= 54 - lift; r++) {
    const d = skew(r), j = r - y + lift, k = 54 - r - lift;
    p.box(x - 1 + d, r, 21, 1, ink);
    if (j === 0 || k === 0) continue;
    if (paper) {
      p.box(edge + d, r, paper, 1, j % 5 ? 0xffdd95 : 0xffc065);
      p.box(edge + d + round(paper * 0.34), r, 1, 1, 0xd1824f);
      if (j < 15 && paper > 5) p.box(edge + d + round(paper * 0.56), r, 3, 1, tomato);
    }
    if (w > 1) {
      p.box(left + d, r, w, 1, cloth);
      p.box(left + d, r, Math.min(2, w), 1, shine);
      if (w > 5) p.box(left + d + 2, r, 1, 1, 0x3377a1);
      p.box(left + d + w - 1, r, 1, 1, pine);
      if (j === 1 || k === 1) p.box(left + d, r, w, 1, shine);
      if (j === 3 || j === 5 || k === 3 || k === 5) {
        p.box(left + d, r, w, 1, j === 3 || k === 5 ? cream : gold);
      }
    }
  }
  type(p, digit, left + round(w * 0.15), y + 8 - lift, round(w * 0.69), 23 - i * 3, skew, glint);
}

function shelf(p, f, t, dt, sway, jolt) {
  const glint = 10 + 24 * sin(t);
  for (const [x, y, c, light] of [[95, 25, teal, mint], [99, 17, 0xae5d44, gold], [144, 20, tomato, rose]]) {
    const shift = round(sway);
    p.shape([[x, 55], [x + shift, y], [x + shift + 5, y], [x + 5, 55]], c);
    p.line(x + 1, 54, x + 1 + shift, y, light);
    for (const v of [y + 3, y + 5, 49]) p.box(x + round(shift * (55 - v) / (55 - y)), v, 4, 1, gold);
  }
  atlas(p, f.hh, t, jolt, glint);
  const carry = f.m % 10 === (dt < 0 ? 9 : 0);
  for (let i = 0; i < 2; i++) {
    dictionary(p, i, +f.mm[i], dt, carry || i === 1, sway + (i ? -1 : 0), glint + i * 4);
  }
  // The wind-up key moves the dictionary turntable under the shelf.
  const a = TAU * step(dt, -0.82, 0.82);
  p.dot(101, 60, 3.75, ink);
  for (const sign of [-1, 1]) {
    const x = 101 + sign * 4 * cos(a), y = 60 + sign * 3 * sin(a);
    p.dot(x, y, 2.5, ink);
    p.dot(x, y, 1.7, gold);
  }
  p.dot(101, 60, 2.1, gold);
  p.dot(101, 60, 0.82, cream);
}

// The entire roller blind comes down for the hourly change of atlas.
// It carries the library's sign, an open book with winged covers.
function awning(p, t, dt, hour, stop) {
  const shut = hour * (step(dt, -1.15, -0.15) - step(dt, 0.25, 1.42));
  const y = 13 - round(4 * stop) + round(47 * shut);
  p.cap(46, 3, 111, 6, 3, ink);
  p.box(48, 4, 107, 2, gold);
  for (let i = 0; i < 11; i++) {
    const x = 46 + 10 * i;
    const hem = y + round((1 - stop) * sin(4 * t - 0.9 * i));
    const c = i % 2 ? cream : tomato;
    const shade = i % 2 ? 0xf3ac5f : red;
    p.cap(x, hem - 6, 11, 11, 5, ink);
    p.cap(x + 1, hem - 6, 10, 9, 4, shade);
    p.box(x + 1, 6, 10, hem - 6, c);
    p.box(x + 1, 6, 9, 2, i % 2 ? 0xfff8d7 : rose);
    p.box(x + 8, 8, 2, hem - 8, shade);
  }
  p.box(48, 3, 106, 1, ink);
  if (shut <= 0) return;
  p.clip(58, 7, 90, 50);
  const cy = y - 22;
  p.oval(101, cy, 25, 17, ink);
  p.oval(101, cy, 24, 16, gold);
  p.oval(101, cy, 22, 14, pine);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      p.cap(101 + side * (24 - i * 2) - 8, cy + 2 * i - 6, 16, 4, 2, gold);
      p.cap(101 + side * (24 - i * 2) - 7, cy + 2 * i - 6, 14, 2, 1, cream);
    }
    const book = (up, c) => p.shape([[101, cy - 4 + up], [101 + side * 11, cy - 8 + up],
      [101 + side * 11, cy + 4 + up], [101, cy + 8 + up]], c);
    book(2, tomato);
    book(0, cream);
    for (let j = 0; j < 3; j++) {
      p.line(101 + side * 3, cy - 2 + j * 3, 101 + side * 8, cy - 4 + j * 3, 0xbf7241);
    }
  }
  p.box(100, cy - 4, 2, 12, gold);
  p.end();
}

export default {
  name: 'Library Run',
  blurb: 'Find the hour on the red atlas and the minutes on the two blue dictionaries. The owl brakes for a book exchange every minute and rolls down the striped awning for a fresh atlas on the hour.',
  fps: 30,
  frame(g, ctx) {
    const { fields: f, night } = ctx;
    ctx.lcd.backlight(1 - 0.63 * night);
    const u = trip(f.sec), dt = f.sec < 30 ? f.sec : f.sec - 60;
    const t = f.sec * TAU / 6;
    const hour = f.m === (dt < 0 ? 59 : 0);
    const stop = 1 - step(Math.abs(dt), 1.3, 4.5);
    const brake = dt < 1.1 && dt > -3.6;
    const wheel = TAU * 40 * u;
    const jolt = round((0.95 * sin(wheel) + 0.3 * sin(wheel * 3)) * (1 - stop));
    const dx = round(1.4 * (1 - stop) * sin(t) - stop);
    const dy = jolt + round(stop * 0.51);
    const p = body(g, dx, dy);
    const sway = 1.2 + 1.45 * sin(wheel / 4) * (1 - stop) + sin(2 * t) * 0.48 - 2.2 * stop;

    countryside(g, u, t, night);
    g.fillEllipse(81 + dx, 75, 72, 3, 0x764256);
    g.fillEllipse(79 + dx, 74, 62, 2, 0x452641);
    chassis(p, brake, night);
    roofBook(p, u);
    axle(g, p, 30, dx, wheel);
    axle(g, p, 131, dx, wheel);
    owl(p, t, stop, jolt);
    shelf(p, f, t, dt, sway, -Math.max(0, jolt));
    awning(p, t, dt, hour, stop);
  },
};
