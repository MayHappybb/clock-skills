// The Still Hunter. The hour hangs over the lake. It casts a broken
// reflection that reads as the minute, until a great bill hits the water.
import { ease, lerp, progress } from '../js/kit.js';
import { polygon, disc, line as roundLine } from './menagerie-spans.js';

const { sin, cos, round, abs, PI } = Math;

// Calligraphy in horizontal bands. Each knot gives the row and both ends
// of its chord. A little hook at a free end echoes the shape of the beak.
const FORMS = [
  [[0,8,13, 1,5,16, 4,2,18, 9,1,19, 15,1,18, 19,2,16, 21,4,14, 22,7,11]],
  [[0,11,14, 1,9,14, 4,1,14, 5,0,14, 6,7,14, 7,8,14, 18,7,13, 20,4,15, 22,0,18]],
  [[0,6,14, 1,3,17, 3,1,19, 6,0,19, 7,0,18, 8,1,17, 9,11,16, 11,9,15, 14,5,11, 17,2,8, 21,0,17, 22,0,16],
   [17,14,19, 18,4,19, 22,0,16]],
  [[0,6,14, 1,3,17, 4,0,19, 6,1,18, 7,12,17, 9,9,15, 10,6,13, 11,5,16, 13,9,19, 14,12,19, 19,10,18, 22,7,13],
   [16,0,4, 17,1,5, 18,1,7, 19,2,15, 21,4,15, 22,7,13]],
  [[0,11,16, 3,9,16, 9,4,16, 13,0,16, 14,0,20, 16,0,19, 17,10,16, 20,10,16, 22,12,17]],
  [[0,3,19, 2,3,18, 4,2,16, 5,2,7, 8,2,6, 9,1,15, 11,1,18, 12,1,19, 13,11,19, 15,13,19, 18,12,18, 21,10,15, 22,6,13],
   [16,0,4, 18,1,5, 19,1,15, 21,4,15, 22,6,13]],
  [[0,12,18, 1,8,16, 4,4,11, 8,2,7, 9,1,14, 10,1,17, 12,1,19, 17,1,19, 20,3,17, 22,7,14]],
  [[0,2,20, 4,1,18, 5,0,7, 6,0,5, 7,0,4, 8,0,3],
   [4,14,19, 7,12,17, 12,8,14, 18,4,10, 21,4,9, 22,4,10]],
  [[0,7,14, 2,3,17, 4,2,19, 7,2,18, 10,6,14, 12,3,17, 15,0,19, 18,1,19, 21,4,16, 22,7,13]],
];
const CUTS = [
  [[3,10,12, 5,8,14, 9,7,14, 16,6,12, 19,8,10]], [],
  [[3,7,11, 4,5,12, 8,4,12]],
  [[3,7,11, 4,5,12, 6,4,12]],
  [[5,10,11, 13,3,10]], [],
  [[12,8,12, 14,6,13, 18,7,13, 20,9,11]], [],
  [[3,8,13, 6,7,13, 9,10,12], [12,8,10, 15,5,13, 18,6,13, 20,8,11]],
];
function chords(curves, row) {
  let bits = 0;
  for (const curve of curves) {
    for (let i = 3; i < curve.length; i += 3) {
      const a = curve[i - 3],
        b = curve[i];
      if (row < a || row > b) continue;
      const u = (row - a) / (b - a);
      const left = round(lerp(curve[i - 2], curve[i + 1], u));
      const right = round(lerp(curve[i - 1], curve[i + 2], u));
      bits |= (1 << right) - (1 << left);
      break;
    }
  }
  return bits;
}
const letters = FORMS.map((curves, n) =>
  Array.from({ length: 23 }, (_, i) => chords(curves, i) & ~chords(CUTS[n], i))
);
letters[9] = letters[6]
  .slice()
  .reverse()
  .map((row) => {
    let bits = 0;
    for (let i = 0; i < 20; i++) bits |= ((row >> i) & 1) << (19 - i);
    return bits;
  });

// The wave runs left from the point of impact. Each glint is carried
// sideways, then fades into a narrow streak before the next one arrives.
function water(g, n, x, y, reflect, t, clear) {
  for (let i = 0; i < 23; i++) {
    const row = letters[n][i];
    const ripple = reflect ? 0.92 * sin(t * 3 + i * 0.62) + 0.36 * sin(t * 5.3 - i * 1.45) : 0;
    const age = clear ? progress(clear, 0.31 * (1 - x / 52) + 0.05 * sin(i * 0.77), 0.85 + 0.13 * sin(i * 0.4)) : 0;
    const bend = age ? sin(i * 2.26 + t * 6) * age * age : 0;
    const dx = round(ripple + 27 * bend);
    if (age >= 0.9 || (age > 0.45 && i % 3 !== 0)) continue;
    const yy = y + round(lerp(i, reflect ? 9 : 23, age * age));
    for (let j = 0; j < 20; j++)
      if ((row >> j) & 1) {
        g.pixel(x + dx + j, yy);
        if (age > 0.36) g.hline(x + dx + j, yy, 3);
      }
  }
}

function ripple(g, x, y, r, amplitude) {
  const w = r * amplitude;
  if (w < 1) return;
  g.line(x - w, y, x - w * 0.44, y + 1)
    .line(x - w * 0.44, y + 1, x + w * 0.48, y + 1)
    .line(x + w * 0.48, y + 1, x + w, y);
}

function legs(g, t, dip) {
  for (let i = 0; i < 2; i++) {
    const step = (t / 4.7 + i * 0.5) % 1;
    const lift = sin(progress(step, 0.66, 1) * PI);
    const x = 99 + 9 * i,
      knee = x + 3 + 3 * lift,
      heel = x + 12 * (step - 0.5 - ease.inOutQuad(progress(step, 0.66, 1)));
    const y = 51 - 5 * lift;
    roundLine(g, x, 33 + dip, knee, 42, 2.95 - i * 0.55);
    roundLine(g, knee, 42, heel, y, 2.2);
    roundLine(g, heel, y, heel - 6, y + 0.5, 1.7);
    ripple(g, heel - 2, 51 + i, 9, 1 - lift);
  }
}

// Neck folds back into the shoulders as the bill comes down.
function body(g, x, y, t, dip, flap) {
  const sh = round(2.4 * dip + 1.65 * sin(t * 2.68));
  const oval = [
    [x - 2, y + 4],
    [x + 9, y],
    [103, 20 + sh],
    [112, 23 + sh],
    [119, 28 + sh],
    [124, 40 + sh],
    [118, 38 + sh],
    [118, 42 + sh],
    [109, 39 + sh],
    [101, 40 + sh],
    [93, 38 + sh],
    [88, 33 + sh],
    [88, 28 + sh],
  ];
  polygon(g, oval);
  polygon(
    g,
    oval.map(([a, b]) => [102 + (a - 102) * 0.87, 29 + (b - 29) * 0.86]),
    0
  );
  // Fan of white flight feathers. The outermost one sweeps up first.
  const feather = (x, y) => {
    const a = flap * 1.14;
    return [100 + x * cos(a) + y * sin(a), 27 + sh + y * cos(a) - x * sin(a)];
  };
  const stroke = (path, c = 1) =>
    polygon(
      g,
      path.map((p) => feather(...p)),
      c
    );
  stroke([
    [-4, 0],
    [1, -3],
    [9, -3],
    [17, 2],
    [24, 11],
    [15, 8],
    [19, 12],
    [9, 10],
    [0, 7],
    [-4, 4],
  ]);
  stroke(
    [
      [0, 0],
      [6, -1],
      [12, 1],
      [20, 8],
      [7, 3],
      [13, 8],
      [1, 4],
    ],
    0
  );
  g.line(90, 30 + sh, 95, 35 + sh).line(91, 29 + sh, 96, 34 + sh);
}

function head(g, cx, cy, a, t, dip, gape, stunned) {
  const c = cos(a),
    s = sin(a);
  const p = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
  const fill = (v, c = 1) =>
    polygon(
      g,
      v.map((q) => p(...q)),
      c
    );
  const line = (u, v, x, y, c) => g.line(...p(u, v), ...p(x, y), c);
  // A bristly crest and a deep black hood.
  const bristle = 1.6 * sin(t * 3.8) + dip * 2;
  const hood = [
    [-10, 1],
    [-10, -4],
    [-6, -9],
    [2, -11],
    [9, -9],
    [13, -5],
    [14, -1],
    [13, 4],
    [11, 7],
    [14, 12],
    [9, 11],
    [10, 15],
    [4, 13],
    [-1, 13],
    [-5, 8],
  ];
  fill([
    [1, -8],
    [8, -13 + bristle],
    [7, -9],
    [17, -10 + bristle],
    [11, -6],
    [21, -4 + bristle],
    [12, -1],
  ]);
  fill(hood);
  fill(
    hood.map(([x, y]) => [x * 0.81 + 0.5, y * 0.81 + 0.4]),
    0
  );
  for (let i = 0; i < 3; i++) line(6 + i * 1.7, 5 - i * 1.8, 8 + i * 1.4, 7 - i * 1.7);
  // A massive wooden-shoe profile with a dark nostril and a hooked nail.
  const bill = [
    [-9, -2],
    [-17, -1],
    [-24, 3],
    [-30, 7],
    [-32, 12],
    [-31, 16],
    [-28, 12],
    [-20, 12],
    [-11, 10],
    [-5, 6],
  ];
  fill(bill);
  fill(
    [
      [-26, 8],
      [-20, 3],
      [-14, 2],
      [-10, 4],
      [-15, 4],
      [-21, 5],
    ],
    0
  );
  fill(
    [
      [-30, 10],
      [-21, 8],
      [-15, 8],
      [-18, 9],
      [-25, 10],
    ],
    0
  );
  fill([
    [-29, 13 + gape * 8],
    [-20, 14 + gape * 5],
    [-11, 12 + gape * 2],
    [-4, 7],
    [-6, 14],
    [-16, 17 + gape * 3],
    [-25, 17 + gape * 6],
  ]);
  // Small, fierce eye under a heavy brow.
  const [ex, ey] = p(0, -1);
  disc(g, ex, ey, 5.5, 0);
  if (t % 5.16 < 0.145) {
    line(-4, 0, 3, 0);
    line(-3, 1, 3, 1);
  } else {
    disc(g, ex, ey, stunned ? 5.3 : 4.5);
    disc(g, ex - 1 + dip, ey + 1, 2.25, 0);
  }
  if (!stunned) {
    fill(
      [
        [-6, -5],
        [5, -7],
        [-4, 0],
      ],
      0
    );
    roundLine(g, ...p(-6, -3), ...p(4, -7), 1.65);
  }
  return p(-29, 14 + 4 * gape);
}

function fish(g, x, y, size, a, t) {
  const c = cos(a) * size,
    s = sin(a) * size;
  const p = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const tail = 1.15 * sin(12 * t);
  const v = [
    [-7, 0],
    [-4, -3],
    [0, -3],
    [3, -5],
    [3, -2],
    [5, -1],
    [10, tail - 4],
    [9, tail],
    [10, tail + 4],
    [5, 1],
    [0, 3],
    [-4, 2],
  ];
  polygon(
    g,
    v.map(([u, v]) => p(u * 1.21, v * 1.48)),
    0
  );
  polygon(
    g,
    v.map((q) => p(...q))
  );
  disc(g, ...p(-3, -0.6), size * 1.15, 0);
}

export default {
  name: 'The Still Hunter',
  blurb:
    'The hour casts a rippling reflection that tells the minute. A shoebill plunges for a fish and sends a wave through the light.',
  module: '130-128x64',
  colour: 'blue',
  bus: 'spi4',
  fps: 60,
  frame(g, { fields: f, date, oled, night }) {
    oled.contrast(126 - 101 * night);
    // Signed seconds from the nearest catch. Zero falls in the splash.
    const t = date.getTime() / 1000,
      dt = f.sec > 30 ? f.sec - 60 : f.sec;
    const hour = dt < 0 ? f.m === 59 : f.m === 0;
    const midnight = hour && (dt < 0 ? f.h === 23 : f.h === 0);
    const dip = ease.inQuad(progress(dt, -0.96, -0.63)) * (1 - ease.inOutCubic(progress(dt, 0.01, 0.74)));
    const gape = sin(PI * progress(dt, -1.06, -0.55)) + 0.45 * sin(PI * progress(dt, 0.33, 0.91));
    const wave = dt < 0 ? progress(dt, -0.64, -0.02) : progress(dt, 0.65, 0.02);
    const wing = hour ? sin(PI * progress(dt, -0.91, 0.95)) ** 2 : 0;
    const dx = round(2.9 * cos(t * 0.57));
    const dy = round(2.7 * sin(t * 0.47));
    // The far bank and a few short highlights on the water.
    g.hline(3 + dx, 31, 19)
      .hline(27 + dx, 31, 19)
      .hline(48 + dx, 31, 9);
    for (let i = 0; i < 4; i++) {
      const x = round(((t * (1.5 + i * 0.7) + i * 13) % 74) + 57);
      g.hline(x, 54 + ((i * 5) % 8), 4 + i);
    }
    for (let i = 0; i < 2; i++) {
      const x = 8 + 25 * i + dx;
      water(g, +f.hh[i], x, 5, 0, t, hour ? wave : 0);
      water(g, +f.mm[i], x + round(1.4 * sin(t * 1.18)), 36, 1, t, wave);
    }
    const x = 92 + 3.65 * sin(t * 1.5) - dip * 2;
    const y = 15 + 1.65 * sin(t * 2.2) + dip * 10;
    const angle = -0.08 + 0.1 * sin(t * 1.25) - dip * 0.54;
    legs(g, t, 2 * dip);
    body(g, x, y, t, dip, wing);
    const tip = head(g, x, y, angle, t, dip, gape, wing > 0.56);
    // Reflected legs break into short glints in the foreground.
    for (let i = 0; i < 9; i++) {
      const v = 52 + i;
      for (let u = 85; u < 124; u++)
        if (g.get(u, 50 - i * 2) && i % 3 !== 1) {
          g.pixel(u + round(3 * sin(t * 3 + i * 2)), v);
        }
    }
    const approach = progress(dt, -2, -0.68),
      follow = progress(dt, -0.7, -0.62);
    const swimX = 73 + 8 * sin(t * 1.65),
      swimY = 45 + 3.5 * sin(t * 2.26);
    if (dt < 0.81) {
      const x = lerp(lerp(swimX, 68, approach), tip[0], follow);
      const y = lerp(lerp(swimY, 50, approach), tip[1] - (hour ? 3 : 0), follow);
      const r = (0.98 + (hour ? 0.56 : 0) * approach) * (1 - ease.inCubic(progress(dt, 0.5, 0.81)));
      fish(g, x, y, r, 0.2 * cos(t * 3.4) + 1.3 * follow, t);
    } else {
      const p = ease.outCubic(progress(dt, 1.23, 3.67));
      fish(g, lerp(139, swimX, p), swimY, p * 0.98, 0.2 * cos(t * 3.4), t);
    }
    // A fan of ballistic spray and the expanding ring below it.
    if (abs(dt) < 1.2) {
      for (let i = 0; i < (hour ? 14 : 8); i++) {
        const p = progress(dt, -0.68 + 0.05 * (i % 3), 0.25 + 0.05 * (i % 6));
        const x = 69 + (i % 2 ? 1 : -1) * p * (16 + ((i * 7) % 21));
        const y = 51 - p * (1 - p) * (35 + ((i * 27) % 49)) * (hour ? 1.6 : 1);
        if (p > 0 && p < 1) disc(g, x, y, 1.7 - 0.6 * p);
      }
      for (let i = 0; i < 2; i++) {
        const p = progress(dt, -0.66 + i * 0.14, 0.58 + i * 0.2);
        if (p > 0 && p < 1) ripple(g, 68, 52 + i * 3, 48, 4 * p * (1 - p));
      }
    }
    if (midnight && abs(dt) < 1.7) {
      // Two smaller fish go sailing over the crest of the wave.
      for (let i = 0; i < 2; i++) {
        const u = progress(dt, -0.87 + i * 0.41, 0.46 + i * 0.39);
        if (u > 0 && u < 1) fish(g, 109 - 92 * u, 51 - 40 * sin(u * PI), sin(u * PI), u * 2.4 - 1.2, t);
      }
    }
    g.shift(round(3 * sin(t * 0.38)), dy);
  },
};
