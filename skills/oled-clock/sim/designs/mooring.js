// The wall of each floating can is a cylinder. Its number and diagonal
// stripes turn with the steel, while the highlight stays on the sunward side.
import { progress } from '../js/kit.js';

const { PI, cos, sin, sqrt, abs, floor } = Math;
const smooth = (a, b, v) => { const u = progress(v, a, b); return u * u * (3 - 2 * u); };

// Broad marine stencils with the little bridges that hold their centres.
// Each stroke begins at a point, then runs straight or round a quadratic.
const loop = (y, r, h) => [
  [7, y - h], [7 + r, y - h, 7 + r, y], [7 + r, y + h, 7, y + h],
  [7 - r, y + h, 7 - r, y], [7 - r, y - h, 7, y - h],
];
const strokes = [
  [loop(10,5,8)],
  [[[2,6],[7.5,2],[8,2],[8,18]], [[3.5,18],[12,18]]],
  [[[2,6],[2,2,7,2],[12,2,12,6],[12,8.5,6.5,12],[2,15,2,18],[12.5,18]]],
  [[[2.5,3],[4,2,7,2],[11.7,2,11.7,6],[11.7,9.5,6,9.5],[12,9.5,12,14],
    [12,18,6.6,18],[3,18,2,16]]],
  [[[8.4,1.8],[1.6,12],[1.6,13.7],[12.5,13.7]], [[10.2,2],[10.2,18]]],
  [[[12,2],[3.3,2],[2.6,9.5],[4.4,8.5,7,8.5],[12,8.5,12,13.3],
    [12,18,6.5,18],[3,18,2,16.5]]],
  [loop(13.3,5,4.7), [[10.5,2],[2,2.5,2,13]]],
  [[[1.6,2],[12,2],[12,3],[5,11,4.5,18]]],
  [loop(6,4.6,4),loop(13.8,5,4.2)],
];
strokes[9] = strokes[6].map(path => path.map(p => p.map((v, k) => (k % 2 ? 20 : 14) - v)));

// Roll the paint onto a 4x master once, for stable subpixel resampling.
function stencil(paths, digit) {
  const buf = new Uint8Array(56 * 80);
  for (const path of paths) {
    let [x, y] = path[0];
    for (const seg of path.slice(1)) {
      const sx = x, sy = y, count = seg.length === 4 ? 6 : 1;
      const [a, b, c = a, d = b] = seg;
      for (let j = 1; j <= count; j++) {
        const u = j / count, v = 1 - u;
        const X = v * v * sx + 2 * u * v * a + u * u * c, Y = v * v * sy + 2 * u * v * b + u * u * d;
        const n = Math.max(1, Math.ceil(6 * Math.hypot(X - x, Y - y)));
        for (let k = 0; k <= n; k++) {
          const px = 4 * (x + (X - x) * k / n);
          const py = 4 * (y + (Y - y) * k / n);
          for (let iy = Math.max(0, floor(py - 8)); iy < Math.min(80, py + 8); iy++) {
            const r = sqrt((digit === 8 || digit === 4 ? 50 : 61) - (iy + .5 - py) ** 2);
            if (!(r > 0)) continue;
            const l = Math.max(0, Math.ceil(px - r - .5)), h = Math.min(56, Math.ceil(px + r - .5));
            buf.fill(1, iy * 56 + l, iy * 56 + h);
          }
        }
        x = X; y = Y;
      }
    }
  }
  for (let y = 0; y < 80; y++) {
    if (digit === 0 || (digit === 8 && (y < 24 || y > 54)) || (digit === 6 && y >= 52) || (digit === 9 && y < 28))
      buf.fill(0, y * 56 + 25, y * 56 + 31);
  }
  return buf;
}
const masters = strokes.map(stencil);
function paint(d, x, y) {
  if (x < 0 || x >= 14 || y < 0 || y >= 20) return false;
  return masters[d][floor(y * 4) * 56 + floor(x * 4)];
}

// Under the waterline, the broad links alternate with the ones edge on.
function rode(g, x, y, lean) {
  for (let i = 0; y < 69; i++) {
    const a = lean * cos(i * .28);
    const C = cos(a), S = sin(a);
    const nx = x + 5.8 * S, ny = y + 5.8 * C;
    if (i % 2) {
      g.line(x, y, nx, ny);
      g.line(x + 1, y, nx + 1, ny);
    } else {
      let px, py;
      for (let k = 0; k <= 16; k++) {
        const u = 2.45 * sin(k * PI / 8), v = 3.7 * cos(k * PI / 8) + 3;
        const X = x + S * v + C * u, Y = y + C * v - S * u;
        if (k) g.line(px, py, X, Y);
        px = X; py = Y;
      }
    }
    x = nx; y = ny;
  }
}

// Ray hit on the can. At local abscissa u the near side is z in front
// of the axle. Taking z out of the image height recovers world height.
// Azimuth unrolls the painted strip, including its diagonal safety bands.
function hull(g, b) {
  const { x, y, R, h, pitch, roll, spin, value, scale } = b;
  const cr = cos(roll), sr = sin(roll);
  const sp = sin(pitch), cp = cos(pitch);
  const left = Math.max(0, floor(x - R - 8)), right = Math.min(128, x + R + 8);
  const top = Math.max(0, floor(y - h - R * (sp + abs(sr)) - 3));
  const bottom = Math.min(64, y + h + R * (sp + abs(sr)) + 3);

  for (let j = top; j < bottom; j++) {
    for (let i = left; i < right; i++) {
      const u = (i + .5 - x) * cr + (j + .5 - y) * sr;
      if (abs(u) >= R) continue;
      const v = (j + .5 - y) * cr - (i + .5 - x) * sr;
      const z = sqrt(R * R - u * u);
      const row = (v - z * sp) / cp;
      if (row > h || v < -h * cp - z * sp) continue;
      let light = false;
      if (row < -h) {
        // The rim and a reflection inside the lid.
        const depth = (v + h * cp) / sp;
        const r2 = depth * depth + u * u;
        light = (r2 > (R - 2) ** 2 || (r2 < (R - 5) ** 2 && abs(depth + u * .32) < 4 && u < -2));
      } else if (abs(row) > h - 1.1 || abs(u) > R - 1.2) {
        light = true;
      } else {
        const phi = Math.asin(u / R);
        const a = phi - spin;
        const s = a * R / scale;
        const t = row / scale + 10;
        if (abs(s) < 16) {
          light = paint(value[s < 0 ? 0 : 1], s + (s < 0 ? 15.5 : -1.5), t);
        } else if (abs(s) > 19.4 && abs(row) < h - 3.4) {
          light = cos(a * 10 + row * .53) > .46;
        }
        if (phi < -1.14 && phi > -1.23) light = true;
      }
      g.buf[128 * j + i] = light ? 1 : 0;
    }
  }
}

function hardware(g, b, T, crest) {
  const { x, y, h, roll, small } = b;
  const P = (u, v) => [x + u * cos(roll) - (v - h) * sin(roll), y + u * sin(roll) + (v - h) * cos(roll)];
  const bar = (u, v, s, t, c = 1) => g.line(...P(u, v), ...P(s, t), c);
  // A mooring eye welded to the farther float. In front, a lantern cage.
  if (small) {
    const p = P(0, -2.5);
    g.fillCircle(...p, 4, 0); g.ring(...p, 2.4, 4);
    bar(-6, 0, 6, 0);
    bar(-7, 1, 7, 1);
    return;
  }
  for (const side of [-1, 1]) {
    bar(side * 11, 0, side * 4, -10);
    bar(side * 6, 0, side * 4, -10);
    bar(side * 11, 0, side * 4, -5);
  }
  bar(-12, 0, 12, 0);
  bar(-13, 1, 13, 1);
  bar(-6, -9, 6, -9);
  bar(-4, -10, -4, -14);
  bar(4, -10, 4, -14);
  bar(-5, -14, 5, -14);
  bar(-3, -15, 3, -15);
  bar(-1, -16, 1, -16);
  const [lx, ly] = P(0, -11.6);
  const a = T * 1.61;
  const flare = Math.max(0, cos(a)) ** 9;
  g.fillCircle(lx, ly, 1.6 + flare + crest);
  // A slow rotating fan, foreshortened as the lens faces the observer.
  for (const v of [-.14, .06]) {
    const x0 = sin(a), slope = .2 * cos(a) + v;
    const d = 34 + 13 * crest;
    if (abs(x0) > .14) g.line(lx + x0 * 8, ly + slope * 8, lx + x0 * d, ly + d * slope);
  }
  if (flare + crest > .1) {
    for (let k = 0; k < 12; k++) {
      const theta = k * PI / 6;
      const r = 7 + 6 * flare + 8 * crest;
      if (sin(theta) > .6) continue;
      g.line(lx + 7 * cos(theta), ly + 7 * sin(theta), lx + r * cos(theta), ly + r * sin(theta));
    }
  }
}

// A travelling crest and a short, broken reflection. Each band's depth
// and speed are different, so the two cans come into and out of phase.
function swell(g, b, T, crest) {
  const { x, y, h, R, pitch, roll, small } = b;
  const level = y + h + R * sin(pitch);
  const top = small ? 0 : 45, end = small ? 67 : 128;
  for (let i = top; i < end; i++) {
    const f = i - x;
    const phase = f * .26 - T * 2.6;
    const a = .95 * sin(phase) + .42 * sin(1.9 * phase + T) + crest * 2.2 * sin(phase * .53);
    const yy = level + f * sin(roll) * .58 + a;
    if (abs(f) < R + 4) g.vline(i, yy, 2, 0);
    if (abs(f) < R + 5 || sin(phase * .69) > .25) g.pixel(i, yy);
    if (cos(phase * .4) > .06) g.pixel(i, yy + 2);
    if (cos(phase + .6) > .42) g.pixel(i, yy + 5 + .72 * sin(phase));
  }
}

export default {
  name: 'Tide Marks',
  blurb: 'The far buoy marks hours and the near beacon marks minutes. The tide spins fresh stencils into view, and on the hour a swell lifts both moorings.',
  module: '096-128x64',
  colour: 'blue',
  bus: 'spi10',
  fps: 60,
  driver: 'full',

  frame(g, { date, fields: f, oled, night }) {
    const T = date.getTime() * .001;
    const q = f.sec < 30 ? f.sec : f.sec - 60;
    const hour = f.m === (q < 0 ? 59 : 0);
    const crest = hour ? smooth(1.5, .03, abs(q)) : 0;
    for (const small of [true, false]) {
      const wave = T * (small ? 1.96 : 1.53) + (small ? .4 : 0);
      const speed = small ? 1.22 : .96;
      const advance = 2 * PI * (smooth(-speed, speed, q) - (q < 0 ? 0 : 1));
      const b = {
        small,
        x: (small ? 28 : 92) + 2.4 * sin(wave * .46) + 1.3 * sin(wave),
        y: (small ? 24 : 37.2) + 2.7 * cos(wave) + 1.2 * sin(wave * .65) - (small ? 2.8 : 4.5) * crest,
        R: small ? 23 : 29, h: small ? 13.8 : 16.2, scale: small ? .98 : 1.16,
        roll: .125 * sin(wave) + .052 * sin(wave * .63) + crest * (small ? -.3 : .3),
        pitch: .154 + .042 * cos(wave),
        spin: .157 * cos(wave * .84) + (small ? (hour ? -advance : 0) : advance),
        value: small ? f.hh : f.mm,
      };
      rode(g, b.x, b.y + b.h - 3, .43 * sin(wave * .7) + (small ? .3 : -.3));
      hull(g, b);
      hardware(g, b, T, crest);
      swell(g, b, T, crest);
    }
    oled.contrast(164 - 127 * night);
  },
};
