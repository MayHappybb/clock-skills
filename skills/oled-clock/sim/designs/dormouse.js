// Catnap in a teacup. A mouse snores the minutes in great curls of
// warm breath. The porcelain below carries the same curls in miniature.
import { ease, lerp, progress, sprite } from '../js/kit.js';
import { polygon, disc, line as roundLine } from './menagerie-spans.js';

const { PI, sin, cos, round, abs } = Math;
const TAU = 2 * PI;

// Open, looping strokes in a 22 x 32 cell. The first pair is a starting
// point. Each following group of three pairs draws one cubic curl.
const CURLS = [
  [[14,3, 5,-1,0,14,4,24, 7,33,17,31,19,18, 20,10,18,4,14,3]],
  [[4,10, 9,11,14,-3,14,6, 14,18,9,29,5,29, 3,29,14,25,18,29]],
  [[4,9, 2,0,21,-1,18,10, 16,17,4,18,3,29, 6,23,15,32,19,26]],
  [[4,8, 6,-2,23,2,17,10, 15,13,11,15,9,15, 19,13,23,23,14,29, 9,32,2,28,4,24]],
  [[10,3, 8,10,5,15,2,20, 5,22,14,17,20,20],[17,9, 14,17,14,25,14,29]],
  [[19,3, 14,5,11,1,6,4, 6,8,5,11,4,15, 21,8,24,25,13,29, 8,31,3,28,4,24]],
  [[18,4, 8,-1,1,19,5,26, 10,34,20,28,19,20, 18,13,10,12,5,19]],
  [[4,8, 4,-1,13,7,19,3, 19,10,8,16,8,27, 8,30,11,30,12,28]],
  [[10,15, 23,9,18,0,10,3, 0,7,8,13,13,17, 24,24,15,32,7,29, 0,26,4,19,10,15]],
  [[4,28, 16,35,21,12,17,6, 12,-2,2,4,3,12, 4,19,12,20,17,13]],
];

function sample(path) {
  const dots = [];
  let x = path[0],
    y = path[1],
    length = 0;
  for (let p = 2; p < path.length; p += 6) {
    const [x1, y1, x2, y2, x3, y3] = path.slice(p, p + 6);
    const bez = (a, b, c, d, t) => a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3;
    for (let k = p === 2 ? 0 : 1; k <= 28; k++) {
      const t = k / 28,
        u = bez(x, x1, x2, x3, t),
        v = bez(y, y1, y2, y3, t);
      const prev = dots[dots.length - 1];
      const dl = prev ? Math.hypot(u - prev.x, v - prev.y) : 0;
      const down = dl === 0 ? 0 : (v - prev.y) / dl;
      length += dl;
      dots.push({ x: u, y: v, thick: 1.68 + 0.75 * abs(down), s: length });
    }
    x = x3;
    y = y3;
  }
  return dots.map(({ x, y, thick, s }) => ({ x: x - 11, y: y - 16, r: thick, s: s / length }));
}
const lettering = CURLS.map((paths) => paths.map(sample));

function vapor(g, n, cx, cy, size, steam, t) {
  for (const path of lettering[n])
    for (const dot of path) {
      const { x, y, r, s } = dot;
      const wave = steam * sin(y * 0.24 - t * 3 + cx);
      const w = r + 0.4 * cos(TAU * (s * 2 - t * 0.52)) * steam;
      const finial = n !== 0 && n !== 8 ? 1.2 * progress(abs(s - 0.5), 0.43, 0.5) : 0;
      disc(g, cx + (x + 0.74 * wave) * size, cy + (y + 0.28 * wave) * size, (w + finial) * size);
    }
}

const paw = sprite(`
  ..#####..
  .#######.
  #########
  ##.##.###
  ##.##.##.
  ...##....
`);
const lid = sprite(`
  #.......#
  .##....##
  .#######.
  ...####..
`);
const eye = sprite(`
  ...####..
  ..######.
  .#####.##
  .####...#
  .#####.##
  .########
  ..######.
  ....###..
`);
const snout = sprite(`
  ..####.
  .######
  #.#####
  ######.
  .####..
  ..##...
`);
const forelock = sprite(`
  .....##......##
  ..###..#...##.#
  .##.....###..#
  ##..........#
`);

// Draw the tail in three curves. Its tip curls back as the mouse inhales.
function tail(g, t, lift) {
  let x = 41,
    y = 23;
  const pts = [
    [x, y, 71, 12, 66, 58, 91, 56],
    [91, 56, 116, 56, 114, 39, 100, 41],
    [100, 41, 91, 43, 96, 52, 102, 47],
  ];
  for (let i = 0; i < pts.length; i++) {
    const [a, b, c, d, e, f, h, j] = pts[i];
    for (let k = 1; k <= 22; k++) {
      const u = k / 22,
        v = 1 - u,
        s = (i + u) / 3;
      const xx =
        v * v * v * a +
        3 * v * v * u * c +
        3 * v * u * u * e +
        u * u * u * h +
        5 * s * sin(t * 2.2 + s * 7) +
        lift * s * 13;
      const yy =
        v * v * v * b +
        3 * v * v * u * d +
        3 * v * u * u * f +
        u * u * u * j +
        2 * s * sin(t * 3.1 - 7 * s) -
        lift * s * 16;
      roundLine(g, x, y, xx, yy, 3.7 - 2.3 * s);
      x = xx;
      y = yy;
    }
  }
}

function ear(g, x, y, r, wiggle) {
  disc(g, x, y, r + 1.4, 0);
  disc(g, x, y, r);
  disc(g, x + 0.4, y + 0.7, r - 2.1, 0);
  g.arc(x + wiggle, y + 1, r - 5.7, r - 4, -1.88, 1.43);
}

function mouse(g, t, breath, jump, peek, sneeze) {
  const x = round(2.4 * sin(t * 0.89) + sneeze * 2),
    y = round(1.45 * breath - jump * 3.6 + 1.5 * sneeze);
  const flick = sin(5 * t) * sin(1.46 * t) ** 10;
  if (jump > 0.01) {
    g.fillEllipse(38, 25 + y * 0.46, 15, 9);
    g.fillEllipse(38, 25 + y * 0.46, 13, 8, 0);
  }
  ear(g, 46 + x, 12 + y, 7.3, 0);
  const head = [
    [18, 30],
    [22, 20],
    [33, 10],
    [42, 8],
    [50, 10],
    [55, 15],
    [64, 17],
    [64, 21],
    [56, 25],
    [42, 30],
  ];
  const hull = (s, c) =>
    polygon(
      g,
      head.map(([a, b]) => [x + 41 + (a - 41) * s, y + 20 + (b - 20) * s]),
      c
    );
  hull(1.13, 0);
  hull(1, 1);
  hull(0.85, 0);
  g.fillEllipse(38 + x, 23 + y, 14, 7, 0);
  ear(g, x + 26 + flick, y + 13 + 2 * flick, 10, 1.35 * flick);
  g.blit(forelock, x + 32, y + 6);
  if (peek > 0.5) {
    disc(g, 44 + x, 17 + y, 5, 0);
    g.blit(eye, 39 + x, 13 + y);
    g.line(40 + x, 11 + y, 45 + x, 10 + y);
  } else {
    g.blit(lid, 38 + x, 15 + y + breath);
    g.line(x + 40, y + 12, x + 43, y + 12);
  }
  // A soft muzzle, nose, and twitching whiskers.
  g.fillEllipse(x + 55, y + 21, 7, 4);
  g.fillEllipse(x + 53, y + 19, 5, 4, 0);
  g.blit(snout, 60 + x, 15 + y);
  const twitch = sin(t * 6);
  for (let i = 0; i < 2; i++) {
    g.line(56 + x, y + 20 + i * 2, 70 + x, y + 19 + i * 6 + twitch);
  }
  disc(g, x + 59, y + 24, 1.5 + 2 * sneeze, 0);
  g.hline(37 + x, 22 + y, 3).hline(42 + x, 22 + y, 3);
  return [x + 65, y + 18];
}

function crockery(g, t, spin, hour, dt, jump) {
  // Saucer and handle. The handle echoes the last curl in the tail.
  g.fillEllipse(43, 56, 34, 4.2).fillEllipse(43, 55, 29, 3, 0);
  g.hline(24, 60, 38);
  g.ring(15, 36, 8.1, 10.8);
  g.arc(14, 35, 3.4, 5.2, -1.7, 1.2);
  const wobble = round(jump * 3 * sin(dt * 12));
  const bowl = [
    [14, 26],
    [68, 26],
    [66, 40],
    [61, 51],
    [52, 55],
    [52, 57],
    [30, 57],
    [30, 55],
    [21, 51],
    [17, 43],
  ];
  const hull = (s, c) =>
    polygon(
      g,
      bowl.map(([x, y]) => {
        const u = (x - 41) * s;
        return [41 + u + ((56 - y) * wobble) / 24, 41 + (y - 41) * s + (u * wobble) / 26];
      }),
      c
    );
  hull(1.1, 0);
  hull(1, 1);
  hull(0.89, 0);
  g.line(16 + wobble, 29 - wobble, 65 + wobble, 29 + wobble);
  g.line(23, 51, 32, 54).line(32, 54, 50, 54).line(50, 54, 59, 51);
  for (let i = 0; i < 2; i++) {
    // A swing round the porcelain. Letters turn edge-on at the rim.
    const a = (i - 0.5) * 0.73 + spin * 1.97;
    if (abs(a) < PI / 2) {
      const x = 41 + 23 * sin(a) + wobble;
      const y = 41 + wobble * sin(a);
      vapor(g, +hour[i], x, y, 0.66 * cos(a), 0, t);
    }
  }
  for (const side of [-1, 1]) {
    const x = 41 + side * 19 + wobble,
      y = 38 + side * wobble;
    if (abs(spin) < 0.02) {
      polygon(g, [
        [x, y + 2],
        [x - side * 2, y - 2],
        [x, y - 5],
        [x + side * 2, y - 2],
      ]);
      g.pixel(x - side * 2, y + 6);
    }
    const px = round(37 + 13 * side + wobble + 1.6 * cos(t * 2.12)),
      py = round(23 + wobble * side * 0.6 - jump * 6 + 1.04 * sin(t * 2.13 + side));
    g.fillEllipse(px + 4, py + 2.5, 6, 4, 0).blit(paw, px, py);
  }
}

function puff(g, x, y, r) {
  if (r < 0.5) return;
  disc(g, x, y, r);
  if (r > 2.3) disc(g, x + 0.45, y + 0.35, r - 1.4, 0);
}

export default {
  name: 'Forty Winks',
  blurb:
    'A dormouse snores the minutes in curls of warm breath. On the hour it wakes with a start and sends the teacup spinning.',
  module: '096-128x64',
  colour: 'yellow',
  bus: 'spi10',
  fps: 60,
  frame(g, { fields: f, date, oled, night }) {
    oled.contrast(127 - 103 * night);
    const t = date.getTime() / 1000,
      dt = f.sec > 30 ? f.sec - 60 : f.sec;
    const hour = dt < 0 ? f.m === 59 : f.m === 0;
    const midnight = hour && (dt < 0 ? f.h === 23 : f.h === 0);
    const jump = hour ? sin(PI * progress(dt, -0.65, 0.79)) ** 2 : 0;
    const spin = hour ? (dt < 0 ? -1 : 1) * ease.inOutQuad(progress(abs(dt), 0.73, 0.025)) : 0;
    const snore = sin((t * TAU) / 3.72);
    const sneeze = sin(PI * progress(dt, -0.34, 0.53));
    const peek = Math.max(jump * 2, sin(t * 0.31) ** 60);
    tail(g, t, jump);
    const [noseX, noseY] = mouse(g, t, snore, jump, peek, sneeze);
    crockery(g, t, spin, f.hh, dt, jump);
    for (let i = 0; i < 2; i++) {
      const cx = 86 + i * 25 + 1.15 * sin(t * 1.6 + i),
        cy = 20 + (i ? 0 : 2) + 1.8 * cos(t * 1.78 + i * 2);
      const rise = dt < 0 ? ease.inQuad(progress(dt, -0.91 + 0.13 * i, -0.12 + 0.1 * i)) : 0;
      const grow = dt < 0 ? 1 : progress(dt, 0.02 + i * 0.09, 0.71 + i * 0.09);
      const p = ease.outCubic(grow),
        x = lerp(noseX, cx, p) + rise * 10;
      const y = lerp(noseY, cy, p) - rise * 42 - 2.6 * sin(PI * grow);
      const r = 0.93 * (1 + 0.024 * snore) * (1 + 0.17 * rise) * ease.outBack(grow);
      if (r > 0 && rise < 1) vapor(g, +f.mm[i], x, y, r, 1, t);
      if (rise > 0 && rise < 1) {
        for (let k = -1; k <= 1; k++)
          puff(g, x + 8 * k + 3 * sin(8 * rise + k), y + 17 + 8 * rise * k, 3.6 * sin(PI * rise));
      }
    }
    // The little rings lead the eye from the twitching nose to the big curls.
    for (let i = 0; i < 2; i++) {
      const p = (t / 3.4 + i * 0.5) % 1;
      const x = noseX + 2 + 3 * p + sin(TAU * p),
        y = noseY - 4 - 11 * p;
      puff(g, x, y, 3.3 * sin(p * PI) * (1 - sneeze));
    }
    if (midnight && abs(dt) < 1.18) {
      for (let i = 0; i < 6; i++) {
        const p = progress(dt, -0.67 + i * 0.087, 0.68 + i * 0.087);
        const x = 57 + 71 * p,
          y = 18 + (i % 3) * 5 - 13 * sin(PI * p);
        const r = round(4 * sin(PI * p));
        if (r)
          g.line(x - r, y, x + r, y)
            .line(x, y - r, x, y + r)
            .fillCircle(x, y, r * 0.53);
      }
    }
    g.shift(round(3.9 * sin(t * 0.43)), round(2.55 * sin(t * 0.514)));
  },
};
