// Second Steeping
// A copper singing kettle and a willow-pattern cup. A different drawing
// language for each material: broad faceted reflections, hairline cobalt
// brush marks and rounded, translucent trails of vapour.
// The kettle, lid and numerals share one local coordinate system. One
// transformed point at the lip determines the jet's launch position.

import { TAU, sin, cos, mix, lerp, progress, ease, rand } from '../js/kit.js';

const AA = { aa: true };
const dark = 0x271023, russet = 0x792021, amber = 0xf68631;
const pale = 0xffeca9, white = 0xfff9de, fog = 0xb0e8f3;
const step = (s, a, b) => ease.inOutQuad(progress(s, a, b));
const cycle = x => x - Math.floor(x);

// Each path starts at a curl or a serif. Subsequent pairs are straight
// segments, groups of four are quadratic arcs. Flatten once to short
// strokes so we can bend the steam smoothly with height.
const pens = [
  [[[11, 1], [17, 1, 17, 11], [17, 26, 7, 26], [1, 26, 1, 16], [1, 1, 11, 1]]],
  [[[2, 6], [6, 6, 10, 1], [8, 25]], [[2, 26], [7, 24, 15, 26]]],
  [[[4, 8], [0, 6, 5, 2], [9, -1, 14, 2], [20, 6, 13, 14], [9, 18, 2, 25],
    [6, 23, 12, 25], [16, 27, 17, 22]]],
  [[[2, 5], [5, 0, 11, 1], [18, 2, 15, 8], [13, 12, 7, 13],
    [17, 10, 16, 18], [15, 26, 7, 26], [-1, 26, 3, 21]]],
  [[[12, 2], [1, 18], [17, 17]], [[14, 1], [12, 26]]],
  [[[17, 1], [13, 3, 5, 2], [3, 13], [8, 9, 13, 12], [19, 15, 14, 22],
    [12, 26, 6, 26], [-1, 25, 3, 21]]],
  [[[16, 2], [9, -1, 4, 8], [1, 13, 1, 19], [1, 26, 8, 26],
    [15, 26, 16, 18], [17, 10, 10, 11], [4, 11, 2, 17]]],
  [[[1, 6], [2, 0, 7, 2], [13, 3, 17, 1], [9, 10, 6, 26]]],
  [[[11, 1], [17, 1, 16, 7], [15, 11, 8, 13], [1, 15, 1, 20],
    [1, 26, 8, 26], [15, 26, 15, 20], [15, 16, 8, 13], [2, 10, 3, 6], [4, 1, 11, 1]]],
  [[[2, 25], [9, 28, 14, 19], [17, 13, 17, 7], [17, 1, 10, 1],
    [3, 1, 2, 9], [1, 17, 8, 16], [14, 16, 16, 10]]],
];

function flatten(path) {
  const out = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const [x, y] = out[out.length - 1], [a, b, c, d] = path[i];
    const curve = d !== undefined;
    const n = curve ? 5 : 2;
    for (let j = 1; j <= n; j++) {
      const u = j / n, v = 1 - u;
      out.push(curve ? [v * v * x + 2 * v * u * a + u * u * c,
        v * v * y + 2 * v * u * b + u * u * d] : [lerp(x, a, u), lerp(y, b, u)]);
    }
  }
  return out;
}
const type = pens.map(digit => digit.map(flatten));

function trace(g, pts, width, c, alpha = 1) {
  // Short runs avoid both oversized scan boxes and repeated blending at
  // every joint of a translucent stroke.
  for (let j = 0; j < pts.length - 1; j += 3) {
    g.stroke(pts.slice(j, j + 4), width, c, { a: alpha, aa: true });
  }
}

function turn(x, y, a, dx, dy) {
  const cs = cos(a), sn = sin(a);
  return (u, v) => [x + dx + cs * (u - x) - sn * (v - y), y + dy + sn * (u - x) + cs * (v - y)];
}

function kitchen(g, night, t) {
  const upper = mix(0x103546, 0x121b37, night);
  const lower = mix(0x29747e, 0x29385c, night);
  const grout = mix(0x173d4a, 0x181d38, night);
  // A coarse light field keeps the warm reflection seamless across
  // tile edges. Just 189 samples under the whole backsplash.
  const flame = 43 + 3 * sin(t), intensity = 0.54 + 0.06 * sin(5 * t);
  g.coarse((x, y) => {
    const u = x - flame, v = y - 62;
    const glow = 1 - (u * u + v * v) / 3150;
    const tile = mix(upper, lower, y / 62);
    return glow > 0 ? mix(tile, 0xd84625, glow * glow * intensity) : tile;
  }, { cell: 8, box: [0, 0, 160, 59] });
  for (let x = -8; x < 160; x += 24) {
    g.vline(x, 0, 59, grout);
    g.vline(x + 1, 0, 56, 0xb0d0c2, { a: 0.13 });
    for (let y = 7; y < 60; y += 24) {
      // Four tile corners make a small quatrefoil.
      g.fillEllipse(x, y, 1.4, 4.5, grout);
      g.fillEllipse(x, y, 4.5, 1.4, grout);
      g.fillCircle(x, y, 1.1, 0x64a39e, { a: 0.59 });
    }
  }
  for (let y = 7; y < 60; y += 24) {
    g.hline(0, y, 160, grout, { a: 0.63 });
    g.hline(0, y + 1, 160, 0x9dd5bc, { a: 0.10 });
  }
  g.gradient(0, 59, 160, 21, [0x54202a, 0xb15732, 0x8a3923, 0x491a27]);
  for (let i = 0; i < 16; i++) g.hline(160 * rand(i), 60 + rand(i, 8) * 19, 20, 0xffac54, { a: 0.18 });
  g.fillEllipse(48, 73, 47, 6, dark);
  g.fillEllipse(119, 72, 37, 5, 0x5f2123);
}

function fire(g, t, boil) {
  g.fillRoundRect(4, 68, 79, 11, 4, 0x121829, AA);
  g.fillRoundRect(6, 70, 75, 7, 2, 0x303c46, AA);
  g.hline(9, 71, 70, 0x728182);
  g.fillEllipse(43, 67, 32, 5, 0x0a1d32);
  for (let j = 0; j < 11; j++) {
    const x = 16 + 5.5 * j, y = 66.2 + 2 * sin(j * 0.31416);
    const wave = 0.5 + 0.5 * sin(17 * t + j * 4 + sin(j + t * 11));
    const tip = [x + 1.3 * cos(11 * t + j), y - 5 - (4 + 5 * boil) * wave];
    g.fillPolygon([[x - 3.4, y], tip, [x + 3.4, y]], 0x0174ed, AA);
    g.fillEllipse(x, y - 1.1, 2.3, 3.2 + wave, 0x2ce0fa, AA);
    g.fillCircle(x - 0.4, y - 1.9, 1.1 + wave, 0xd8fff5, AA);
  }
  for (const x of [9, 70]) {
    g.fillRoundRect(x, 64, 8, 8, 2, 0x1f1728, AA);
    g.hline(x + 1, 64, 6, 0x85533f);
  }
}

// Made in local coordinates. H is the wooden bail. The narrow spout has
// a crimped lip with a dark bore. The jet starts at its last highlight.
const handle = flatten([[13, 38], [14, 10, 31, 10], [54, 10], [71, 10, 72, 38]]);
function bail(g, pivot, fold, lift) {
  // Both feet are pinned. Foreshortening lowers the bail behind the
  // kettle before the hourly whistle, leaving the top clear for the lid.
  const rise = lerp(1.05 - 0.12 * lift, 0.12, fold);
  const p = (x, y) => pivot(x + (38 - y) * fold * 0.19, 38 - (38 - y) * rise);
  const arc = handle.map(v => p(...v));
  trace(g, arc, 7.4, dark);
  trace(g, arc, 4.8, 0x6a332c);
  trace(g, handle.map(([x, y]) => p(x - 0.8, y - 1.3)), 1.2, 0xb55d3b);
  for (const x of [26, 30, 54, 58]) {
    g.thickLine(...p(x, 7.2), ...p(x, 12.6), 1.6, amber, AA);
    g.fillCircle(...p(x, 8.1), 0.94, pale, AA);
  }
}

function spout(g, p) {
  const patch = (pts, c) => g.fillPolygon(pts.map(v => p(...v)), c, AA);
  patch([[65, 39], [76, 35], [80, 29], [83, 22], [95, 17], [98, 21],
    [92, 26], [87, 40], [80, 49], [69, 54]], dark);
  patch([[68, 39], [77, 36], [84, 23], [95, 19], [91, 26], [86, 39], [80, 47], [69, 52]], russet);
  patch([[67, 39], [78, 35], [84, 23], [94, 19], [88, 27], [82, 41], [71, 47]], amber);
  patch([[67, 39], [77, 36], [84, 23], [94, 19], [86, 26], [79, 38], [73, 41]], 0xffcf70);
  g.thickLine(...p(81, 31), ...p(85, 24), 1.5, white, AA);
  g.thickLine(...p(88, 23), ...p(96, 19), 4, amber, AA);
  g.thickLine(...p(89, 22), ...p(96, 18.7), 2.2, dark, AA);
  g.thickLine(...p(89, 21), ...p(95, 18.1), 0.95, pale, AA);
  g.fillCircle(...p(96, 20), 1.75, amber, AA);
  return p(96.4, 19.9);
}

// The hammered shell reflects a bright window, red wall and the blue
// burner. Each stripe follows a section of the lathed profile.
const profile = [[27, 17], [30, 24], [36, 29], [44, 32], [56, 34], [61, 33], [65, 28]];
const bands = [
  [-1, 0xb33823], [-0.94, 0xf56e2a], [-0.83, 0xffba4c], [-0.75, 0xff943a],
  [-0.66, 0xd64823], [-0.51, 0xa53121], [-0.2, 0x8b2725],
  [0.18, 0x721d24], [0.50, 0x9b2821], [0.68, 0xde5322],
  [0.78, 0xad2b1f], [0.91, 0x732332], [1, dark],
];

function copper(g, p, t, tilt) {
  const sweep = 0.04 * sin(3 * t) - 0.08 * tilt;
  const strip = (fraction, extra = 0) => profile.map(([y, r]) =>
    p(42 + (r + extra) * (fraction + sweep * (1 - fraction * fraction)), y));
  const left = strip(-1, 1.4), right = strip(1, 1.4);
  g.fillPolygon(left.concat(right.reverse()), dark, AA);
  // Draw broad ribbons from left to right, extending into the next
  // strip by a fraction so a rotated edge never leaves a hairline gap.
  for (let i = 0; i < bands.length - 1; i++) {
    const [at, c] = bands[i];
    const lo = strip(at), hi = strip(bands[i + 1][0] + 0.008);
    for (let j = 0; j < profile.length - 1; j++) {
      const shade = j < 2 ? mix(c, amber, 0.44 - 0.17 * j) : j > 3 ? mix(c, 0x490f2b, 0.22 * (j - 3)) : c;
      g.fillPolygon([lo[j], hi[j], hi[j + 1], lo[j + 1]], shade);
    }
  }
  const glint = -0.79 + sweep;
  trace(g, strip(glint).slice(1, 4), 2.3, 0xffe99c);
  g.fillCircle(...strip(glint)[4], 1.48, pale, AA);
  trace(g, strip(0.74).slice(2, 5), 1.4, 0xffaa48);
  for (const [y, w, c] of [[28, 19, dark], [30, 21, 0xffb33d],
    [62, 30, 0xff8738], [64, 28, 0x4d1922], [65, 26, 0x91bdcb]]) {
    g.thickLine(...p(42 - w, y), ...p(42 + w, y), 1.5, c, AA);
  }
  for (const x of [16, 68]) {
    g.fillCircle(...p(x, 36), 3.4, dark, AA);
    g.fillCircle(...p(x, 35.5), 2.45, amber, AA);
    g.fillCircle(...p(x - 0.6, 35), 1.3, pale, AA);
  }
}

// Condensation blown off the crown by the hourly whistle. The puffs
// swell and dissolve, while the heavier droplets describe short arcs.
function whistle(g, p, t, dt, pressure) {
  if (pressure <= 0) return;
  for (let i = 0; i < 11; i++) {
    const side = i % 2 ? 1 : -1;
    const u = cycle(1.35 * dt + rand(i, 1));
    const [x, y] = p(42 + side * 14, 26);
    const r = 1.6 + 5.4 * u;
    const a = pressure * 0.52 * sin(Math.PI * u);
    const px = x + side * u * (13 + 14 * rand(i, 4)) + sin(i + 5 * t);
    const py = y - 22 * u;
    g.fillCircle(px, py, r, fog, { aa: true, a });
    g.fillCircle(px - 0.5, py - r * 0.28, r * 0.66, white, { aa: true, a: a * 0.7 });
  }
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1;
    const u = (dt + 0.53 - rand(i, 8) * 0.68) / 0.95;
    if (u < 0 || u > 1) continue;
    const [x, y] = p(42 + side * 18, 26);
    const px = x + side * u * (18 + 27 * rand(i, 6));
    const py = y - (46 + 17 * rand(i)) * u + 75 * u * u;
    g.fillCircle(px, py, 1.4 + rand(i, 2), 0xaeeaed, { aa: true, a: (1 - u) * 0.83 });
    g.fillCircle(px - 0.38, py - 0.65, 0.91, white, { aa: true, a: 1 - u });
  }
}

// A polished acorn finial on a little domed lid. Steam unseats the left
// edge first. At the hour the lid jumps clear across the bail.
function lid(g, p, t, pressure, leap) {
  const jump = 8.0 * leap + (0.26 + 1.95 * pressure) * (0.5 + 0.5 * sin(t * 31));
  const a = 0.035 * sin(31 * t) * pressure + leap * 0.24;
  const q = turn(42, 27, a, leap * 1.8, -jump);
  const point = (x, y) => p(...q(x, y));
  const patch = (pts, c) => g.fillPolygon(pts.map(v => point(...v)), c, AA);
  patch([[20, 27], [25, 24], [32, 21], [52, 21], [60, 24], [64, 27]], dark);
  patch([[23, 27], [30, 23], [39, 21.7], [52, 22.4], [61, 27]], 0xd1451a);
  patch([[23, 27], [32, 23], [41, 22], [51, 27]], amber);
  g.thickLine(...point(27, 25.5), ...point(36, 23.4), 1.6, pale, AA);
  g.thickLine(...point(21, 27), ...point(63, 27), 2.6, russet, AA);
  g.thickLine(...point(22, 26.6), ...point(62, 26.6), 1.25, 0xffb042, AA);
  g.thickLine(...point(42, 19), ...point(42, 22), 5, dark, AA);
  g.thickLine(...point(39.5, 18), ...point(44.5, 18), 6.8, dark, AA);
  g.thickLine(...point(39.5, 17), ...point(44.5, 17), 3.1, 0x994126, AA);
  g.fillCircle(...point(40, 16.3), 1.2, pale, AA);
}

function enamel(g, p, hh, opacity) {
  if (opacity <= 0) return;
  for (let i = 0; i < 2; i++) {
    const strokes = type[hh[i]].map(path => path.map(([x, y]) =>
      p(22.7 + 22 * i + x * 0.95, 34 + y * 0.95)));
    for (const path of strokes) trace(g, path, 6.2, 0x651325, opacity);
    for (const path of strokes) trace(g, path, 4.15, 0xffe994, opacity);
  }
}

function porcelain(g, t, splash) {
  const cobalt = 0x215387;
  // A saucer and a bent thumb loop cast blue shadows in the white glaze.
  g.fillEllipse(121, 71, 34, 5.4, dark, AA);
  g.fillEllipse(121, 69.7, 35, 5.3, 0x91c9cd, AA);
  g.fillEllipse(121, 69, 34, 4.4, white, AA);
  g.fillEllipse(121, 69.5, 30, 3.8, cobalt, AA);
  g.fillEllipse(121, 69.2, 28, 2.4, 0xa2cfcc, AA);
  const loop = flatten([[141, 54], [150, 44, 155, 51], [160, 60, 139, 63]]);
  trace(g, loop, 6.8, dark);
  trace(g, loop, 5.2, 0x86bed2);
  trace(g, loop.map(([x, y]) => [x - 0.45, y - 0.9]), 2.5, white);
  // Foot and cup. The dark line below the rim belongs to the glaze.
  g.fillRoundRect(109, 65, 24, 6, 2.7, 0xc6e5d8, AA);
  g.hline(111, 70, 20, cobalt);
  g.fillPolygon([[96, 48], [146, 48], [143, 57], [138, 64], [132, 68],
    [111, 68], [104, 64], [99, 58]], 0x7bb2c5, AA);
  g.fillPolygon([[97, 49], [139, 49], [135, 59], [130, 65], [111, 67],
    [104, 63], [99, 57]], 0xc5e7de, AA);
  g.fillPolygon([[98, 49], [128, 49], [123, 62], [113, 65], [106, 63],
    [100, 57]], white, AA);
  // A cobalt sprig curls round the belly, with one blossom in reserve.
  trace(g, flatten([[102, 55], [110, 63, 120, 60], [131, 55, 140, 56]]), 1.3, cobalt);
  for (const [x, y, dx, dy] of [[107, 58, 1, -3], [110, 60, 2, -3],
    [115, 60, -3, 3], [120, 60, -2, 3], [130, 57, 3, 3], [135, 56, -3, -2]]) {
    g.thickLine(x, y, x + dx, y + dy, 2.2, cobalt, AA);
  }
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5;
    g.fillCircle(124 + 3.5 * sin(a), 59 - 3.5 * cos(a), 2.05, cobalt, AA);
  }
  g.fillCircle(124, 59, 2.1, amber, AA);
  g.fillCircle(123.4, 58.5, 1.1, pale, AA);
  g.fillEllipse(121, 49.3, 25, 4.4, cobalt, AA);
  g.fillEllipse(121, 48.2, 25.5, 4.1, pale, AA);
  g.fillEllipse(121, 48.2, 24.9, 3.3, white, AA);
  g.fillEllipse(121, 48, 23.7, 2.74, 0x713027, AA);
  g.fillEllipse(121, 49, 21.8, 1.97, 0xd76920, AA);
  g.fillEllipse(129 + 1.6 * sin(4 * t), 48.4, 9, 0.7, pale, AA);
  if (splash > 0) {
    for (let i = 0; i < 8; i++) {
      const a = cycle(t * 4 / TAU + rand(i));
      const x = 117 + (i % 2 ? -1 : 1) * a * (9 + 9 * rand(i, 9));
      const y = 48 - 4 * a * (1 - a) * (3 + 8 * rand(i, 3)) * splash;
      g.fillCircle(x, y, 1.1 + rand(i, 8), 0xfeb840, { aa: true, a: splash });
      g.fillCircle(x - 0.4, y - 0.6, 0.7, pale, { aa: true, a: splash });
    }
  }
}

// A free stream follows a parabola down to the cup. On righting the pot
// the tail of the stream breaks off, leaving the lowest part in the air.
function pour(g, lip, dt, t) {
  const head = progress(dt, -1.04, -0.66);
  const tail = progress(dt, 0.54, 1.01);
  if (head === tail) return;
  const jet = [];
  for (let i = 0; i <= 9; i++) {
    const u = lerp(tail, head, i / 9);
    jet.push([lerp(lip[0], 117, u) + 0.35 * sin(21 * t + i) * u, lerp(lip[1], 48, u * u)]);
  }
  trace(g, jet, 4.1, 0x9a3219);
  trace(g, jet, 3.1, amber);
  trace(g, jet.map(([x, y]) => [x + 0.48, y - 0.48]), 1.2, pale);
}

function plume(g, x, y, height, t, a) {
  if (a <= 0) return;
  let px = x, py = y;
  for (let j = 1; j <= 13; j++) {
    const u = j / 13;
    const nx = x + (2 + 7 * u) * sin(8 * u - 3 * t) * u;
    const ny = y - height * u;
    g.thickLine(px, py, nx, ny, 1 + u * 4, fog, { aa: true, a: a * (1 - u) });
    px = nx; py = ny;
  }
}

// Each minute is one breath. Old curls stretch and diffuse upward. Fresh
// ones first gather at the surface of the tea and rise as a pair.
function vapour(g, digits, t, dt, lift) {
  const amount = dt < 0 ? 1 - step(dt, -0.86, -0.04) : step(dt, 0.04, 1.13);
  const wind = 0.85 * sin(2 * t);
  for (let i = 0; i < 2; i++) {
    const x = 102 + 25 * i + (10 - 2 * i) * lift;
    plume(g, x + 8 - 4 * lift, 48, 23 + 4 * sin(t + i), t + 2 * i, 0.56);
    plume(g, x + 13, 17, 26, t + 3 * i, 0.37);
    if (amount <= 0) continue;
    const h = dt < 0 ? 1.22 - (1 - amount) * 0.2 : 0.32 + 0.9 * amount;
    const top = dt < 0 ? 7 - 23 * (1 - amount) : 40 - 33 * amount;
    const v = top + 0.85 * sin(t * 3 + 3 * i);
    const paths = type[digits[i]].map(path => path.map(([u, z]) => [
      x + u * (1.08 - 0.09 * lift) + wind + (0.7 + 4 * (1 - amount)) * sin(0.23 * z + 3 * t + 2 * i),
      v + z * h + 0.5 * sin(2 * t - 0.3 * u),
    ]));
    for (const path of paths) trace(g, path, 7.1, fog, 0.19 * amount);
    for (const path of paths) trace(g, path, 4.45, 0xb9edf2, 0.85 * amount);
    for (const path of paths) trace(g, path, 2.67, 0xfaffee, amount);
  }
}

export default {
  name: 'Second Steeping',
  blurb: 'The hours gleam on the kettle and a fresh minute rises from the cup with every pour. On the hour the handle folds back and the lid flies up.',
  fps: 30,
  frame(g, ctx) {
    const { fields: f, night } = ctx;
    ctx.lcd.backlight(1 - 0.63 * night);
    const t = f.sec * TAU / 6;
    const dt = f.sec < 30 ? f.sec : f.sec - 60;
    const hour = +(f.m === (dt < 0 ? 59 : 0));
    const lift = step(dt, -2.07, -0.61) - step(dt, 0.68, 2.12);
    const pressure = hour * (step(dt, -3.3, -0.4) - step(dt, 0.8, 2.65));
    const leap = hour * (step(dt, -0.51, 0) - step(dt, 0.18, 0.91));
    const splash = step(dt, -0.7, -0.44) - step(dt, 0.83, 1.23);
    const tilt = 0.277 * lift + 0.018 * sin(4 * t) + 0.012 * pressure * sin(22 * t);
    const p = turn(42, 45, tilt, 7.1 * lift, -3.5 * lift - 0.26 * sin(5 * t));

    kitchen(g, night, t);
    fire(g, t, lift);
    porcelain(g, t, splash);
    const fold = hour * (step(dt, -3.25, -1.57) - step(dt, 1.2, 2.93));
    bail(g, p, fold, lift);
    const lip = spout(g, p);
    copper(g, p, t, lift);
    enamel(g, p, f.hh, 1 - hour * (1 - step(Math.abs(dt), 0.04, 0.48)));
    if (pressure) {
      whistle(g, p, t, dt, pressure);
      for (const x of [31, 45, 54]) {
        plume(g, ...p(x, 27), 35, t + x, pressure * 0.84);
      }
    }
    lid(g, p, t, pressure, leap);
    plume(g, ...lip, 29, t, 0.64 * (1 - lift));
    pour(g, lip, dt, t);
    vapour(g, f.mm, t, dt, lift);
  },
};
