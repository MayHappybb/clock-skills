// Spores. A tiny beetle uses a puffball as a springboard. Its spotted
// wing cases tell the hour and a puff from the pore blows out the minute.
import { ease, progress, lerp } from '../js/kit.js';
import { disc, polygon, line } from './menagerie-spans.js';

const { PI, sin, cos, round, abs } = Math;
const TAU = 2 * PI;

// A run of overlapping spore clusters. Each knot gives the centre and
// size of a cluster. The heaviest ones always sit at a lobe or free end.
const COLONIES = [
  [[11,4,3.9, 6,6,3.6, 4,13,3.5, 4,20,3.9, 6,26,3.4, 11,29,3.3,
    17,25,4, 19,16,3.4, 18,9,3.6, 15,5,3.2, 11,4,3.9]],
  [[4,10,4, 8,8,3.3, 13,4,3.4, 13,10,3.5, 12,20,4, 12,28,3.5],
   [6,29,2.8, 13,28,3.6, 18,29,3.2]],
  [[4,9,4, 7,5,3.6, 13,4,3.7, 18,7,3.3, 18,12,3.8, 14,16,3.2, 8,20,3.4,
    4,25,3.2, 4,29,3.4, 9,28,3.3, 18,28,4]],
  [[4,7,3.7, 10,4,3.4, 16,5,3.8, 18,9,3.2, 15,14,3.4, 9,16,3.1,
    15,17,3.3, 19,22,3.6, 17,26,3.7, 11,29,3.6, 5,27,4]],
  [[9,4,3.8, 4,13,3.4, 3,19,3.4, 19,19,3.1],[16,10,3.2, 15,22,3.3, 15,29,3.6]],
  [[17,4,3.7, 6,4,3.4, 4,15,3.1, 12,14,3.4, 17,16,3.5, 19,21,3.6,
    16,27,3.6, 10,29,3.7, 4,26,3.7]],
  [[16,4,3.8, 9,6,3.3, 5,12,3.4, 4,20,3.7, 6,26,3.4, 11,29,3.3,
    17,27,3.6, 19,21,3.4, 16,16,3.4, 10,15,3.2, 5,18,3.3]],
  [[4,6,4, 11,4,3.5, 19,5,3.6, 16,11,3.1, 11,19,3.3, 9,24,3.7, 9,28,4]],
  [[11,16,2.9, 5,12,3.2, 5,7,3.2, 10,4,3.5, 16,5,3.3, 18,10,3.2, 15,14,3,
    7,18,3.2, 4,22,3.5, 6,27,3.4, 12,29,3.4, 18,26,3.5, 19,21,3.2, 15,17,3.1, 11,16,2.9]],
  [[6,29,3.8, 13,27,3.3, 17,22,3.3, 18,14,3.7, 16,7,3.2, 11,4,3.4,
    5,6,3.5, 4,12,3.4, 7,17,3.5, 12,18,3.2, 17,15,3.2]],
];

// Fill longer stretches with smaller grains so the letter hangs together.
function scatter(knots) {
  const grains = [];
  for (let i = 3; i < knots.length; i += 3) {
    const [x, y, r, X, Y, R] = knots.slice(i - 3, i + 3);
    const count = Math.ceil(Math.hypot(X - x, Y - y) / 4.4);
    for (let j = i === 3 ? 0 : 1; j <= count; j++) {
      const u = j / count;
      grains.push([lerp(x, X, u) - 11, lerp(y, Y, u) - 16, lerp(r, R, u) - (j > 0 && j < count ? 0.35 : 0)]);
    }
  }
  return grains;
}
const spores = COLONIES.map((c) => c.flatMap(scatter));

function cloud(g, n, x, y, size, t, turn, wing, port = [0, 0], squash = 1) {
  // Positive turn is the front of the gust leaving the glass. A negative
  // value measures how much of the new cloud is still inside the puffball.
  let i = 0;
  const pits = [];
  for (const [u, v, r] of spores[n]) {
    const phase = i * 4.69 + t * 3.2;
    let cx = x + size * (u + (wing ? 0 : 0.58 * cos(phase))) * squash;
    let cy = y + size * (v + (wing ? 0 : 0.6 * sin(phase)));
    let rad = size * (r + (wing ? 0 : 0.38 * cos(phase)));
    if (turn > 0) {
      const a = progress(turn, 0.12 + 0.12 * sin(i * 7.2), 0.86 + 0.14 * cos(i * 3.76));
      cx += a * a * (58 + 20 * cos(i));
      cy += a * (-28 + 22 * sin(i));
      rad *= 1 - a;
    } else if (turn < 0) {
      const a = progress(1 + turn, 0.04 + 0.13 * (1 + sin(i * 3.21)), 0.88 + 0.12 * cos(i * 3.5));
      cx = lerp(port[0], cx, ease.outCubic(a));
      cy = lerp(port[1], cy, ease.inOutQuad(a)) - sin(PI * a) * (10 + 11 * sin(i * 4.5));
      rad *= a;
    }
    rad *= squash;
    disc(g, cx, cy, rad);
    if (!wing && i % 7 === 0) pits.push([cx - 0.7, cy - 0.7, rad * 0.37]);
    i++;
  }
  for (const [cx, cy, r] of pits) if (r > 0.65) disc(g, cx, cy, r, 0);
}

// Seed-shaped puffball. The leathery skin keeps its volume as it squashes.
function fungus(g, x, y, t, squeeze) {
  const h = 11.4 * (1 - squeeze * 0.36),
    w = 15.6 * (1 + squeeze * 0.33);
  const rx = x + 3.6,
    ry = y - h;
  const p = (u, v) => [rx + w * u, ry + h * v];
  const shell = [];
  for (let i = 0; i < 32; i++) {
    const a = (TAU * i) / 32;
    shell.push(p(cos(a) * (1 - 0.22 * sin(a)) * (i % 2 ? 1 : 1.09), sin(a) * (i % 2 ? 1 : 1.07)));
  }
  polygon(g, shell);
  polygon(
    g,
    shell.map(([u, v]) => [rx + 0.89 * (u - rx), ry + 0.87 * (v - ry)]),
    0
  );
  for (let i = 2; i < 16; i += 2) {
    const a = (TAU * i) / 32;
    const [u, v] = p(0.83 * cos(a), 0.93 * sin(a));
    line(g, u, v, u + 3 * cos(a), v + 3 * sin(a), 1.8);
  }
  // Clusters of persistent little warts on either side of the pore.
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 7;
    const [u, v] = p(0.68 * cos(a), 0.63 * sin(a) - 0.2);
    disc(g, u, v, i % 2 === 0 ? 2.2 : 1.45);
  }
  const tx = rx + w + 4,
    ty = ry - 4;
  const lip = 2 + 2 * squeeze + sin(t * 3);
  disc(g, rx - 1, ry - 4, 2.4);
  disc(g, rx + 5, ry - 5, 1.1);
  polygon(g, [p(0.66, -0.62), [tx, ty - lip - 3], [tx + 2, ty + lip], [tx - 6, ty + 6], p(0.59, 0.13)]);
  line(g, tx - 8, ty + 1, tx - 2, ty - 1, 2, 0);
  line(g, tx + 1, ty - lip - 2, tx + 3, ty + lip, 4.1);
  line(g, tx + 1, ty - lip - 1, tx + 3, ty + lip - 1, 1.9, 0);
  return [tx + 3, ty];
}

function beetle(g, x, y, t, hh, angle, flare, jump) {
  const look = sin(t * 1.3);
  g.fillEllipse(x, y + 3, 11, 11, 0);
  g.fillEllipse(x, y + 2, 10, 10);
  g.fillEllipse(x, y + 2, 8, 8, 0);
  for (let i = 0; i < 3; i++) g.hline(x - 6, y + 1 + i * 3, 12);
  for (const side of [-1, 1]) {
    const wiggle = sin(t * 3 + side * 0.63);
    const s = side;
    for (let i = 0; i < 3; i++) {
      const px = x + s * (23 + 3 * sin(i * 1.72)),
        py = y - 4 + i * 7;
      const toX = px + s * (3 + i),
        ty = py - 3 + 2 * wiggle;
      line(g, px - 5 * s, py + 2, toX, ty, 1.65);
      line(g, toX, ty, toX + 3 * s, ty + 4, 1.65);
      if (i === 2) {
        // Two long hind legs take the landing.
        line(g, x + 17 * s, y + 8, x + 18 * s, 38 + 3 * flare, 1.9);
        line(g, x + 18 * s, 38 + 3 * flare, x + 12 * s, 40 + 3 * flare, 1.9);
      }
    }
    const ant = x + s * (14 + 2 * wiggle),
      ty = y - 17 + 1.4 * cos(t * 1.67 + side * 0.25);
    line(g, x + s * 4, y - 12, ant, ty, 1.5);
    disc(g, ant, ty, 2.15);
  }

  const restless = flare > 0.6;
  // Each spotted wing cover hinges upwards and turns edge-on.
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1;
    const w = 1 - angle * 0.62,
      cx = x + side * (11.6 + 7 * angle),
      cy = y + 1 - angle * 5;
    const outline = [
      [-11, -11],
      [-8, -14],
      [-1, -14],
      [6, -12],
      [11, -7],
      [12, 1],
      [10, 8],
      [5, 12],
      [-2, 13],
      [-8, 12],
      [-11, 9],
    ];
    const panel = (s, c) =>
      polygon(
        g,
        outline.map(([u, v]) => [cx + side * (u * w * s - v * angle * 0.72), cy + v * s * 0.88 + u * angle * 0.3]),
        c
      );
    panel(1.12, 0);
    panel(1, 1);
    panel(0.84, 0);
    if (angle < 0.94) cloud(g, +hh[i], cx, cy - 0.25, 0.514, t, 0, true, undefined, 1 - angle);
    if (restless) {
      g.line(x + side * 8, y + 6, x + side * 16, y + 15);
    }
  }
  // The head is visible above the closed wing cases.
  const hy = y - 13 + 3 * flare;
  g.fillEllipse(x, hy, 10, 5.7);
  g.fillEllipse(x, hy, 8.5, 4.4, 0);
  for (const side of [-1, 1]) {
    const ex = x + side * 3.9,
      ey = hy - 0.5;
    if (t % 3.7 < 0.13 || (jump > 0.43 && !restless)) {
      g.line(ex - 2, ey, ex + 2, ey);
    } else {
      disc(g, ex, ey, restless ? 3.5 : 3.05);
      disc(g, ex + 0.8 * look, ey + 0.65, 1.35, 0);
    }
  }
}

function leaf(g, x, y, a, h) {
  const p = (u, v) => [x + u * cos(a) + v * sin(a), y + u * sin(a) - v * cos(a)];
  polygon(g, [p(0, 0), p(-2.3, h * 0.55), p(0, h), p(2.3, h * 0.36)]);
  g.line(...p(0, 0), ...p(0, h * 0.56), 0);
}

export default {
  name: 'Spore Bounce',
  blurb:
    'The hour rides on a beetle’s wings. One bounce on its puffball sends a fresh minute billowing from the pore.',
  module: '130-128x64',
  colour: 'white',
  bus: 'spi4',
  fps: 60,
  frame(g, { fields: f, date, oled, night }) {
    oled.contrast(119 - 97 * night);
    const t = date.getTime() / 1000,
      dt = f.sec > 30 ? f.sec - 60 : f.sec;
    const hour = dt < 0 ? f.m === 59 : f.m === 0;
    const midnight = hour && (dt < 0 ? f.h === 23 : f.h === 0);
    const flare = hour ? sin(PI * progress(dt, -0.86, 0.93)) ** 2 : 0;
    const angle = hour ? ease.inOutQuad(progress(abs(dt), 0.56, 0.04)) : 0;
    const jump = sin(PI * progress(dt, -1.18, -0.18));
    const squash = sin(PI * progress(dt, -0.25, 0.34)) ** 2;
    const tap = sin(t * 3.7);
    const center = 36 + 2.4 * sin(t * 1.49);
    const vent = fungus(g, center, 58.4, t, 0.1 * tap + 0.9 * squash);
    const rise = round(1.15 * tap - jump * 3.15 + squash * 5);
    beetle(g, center, 23 + rise, t, f.hh, angle, flare, jump);

    // Little test puffs throughout the minute.
    for (let i = 0; i < 6; i++) {
      const u = (i / 6 + t * 0.51) % 1;
      const x = vent[0] + 10 * u,
        y = vent[1] - u * 13 + 4 * sin(8 * u + i * 2);
      disc(g, x, y, 1.9 * sin(PI * u));
    }
    for (let i = 0; i < 2; i++) {
      const x = 85 + i * 25 + 1.6 * sin(t * 1.83 + i);
      const y = 40 - 16 * i + 2.6 * sin(t * 2.1 + i * 1.1);
      const wind =
        dt < 0 ? progress(dt, -0.65 + 0.08 * i, -0.08 + 0.07 * i) : -progress(dt, 0.69 + 0.1 * i, 0.014 + i * 0.05);
      cloud(g, +f.mm[i], x, y, 0.96, t, wind, false, vent);
    }

    // A few blades of sorrel rooted around the sac.
    for (const [x, h] of [
      [10, 13],
      [62, 10],
      [113, 12],
    ]) {
      const sway = 0.18 * sin(t * 2.42 + x);
      leaf(g, x, 59, -0.61 + sway, h * 0.76);
      leaf(g, x, 59, 0.12 + sway, h);
      leaf(g, x, 59, 0.85 + sway, h * 0.71);
      g.hline(x - 5, 59, 13);
    }
    // One or two seeds drift high enough to escape the cloud.
    for (let i = 0; i < 3; i++) {
      const a = (t / 5.5 + i * 0.36) % 1;
      const cx = 72 + i * 5 + a * 9 + 4 * sin(a * TAU + t * 1.6),
        cy = 23 - 23 * a;
      const r = (i === 1 ? 2.8 : 1.6) * sin(PI * a);
      disc(g, cx, cy, r);
      if (r > 2) disc(g, cx, cy, r - 1.45, 0);
    }
    if (hour && abs(dt) < 1) {
      for (let i = 0; i < (midnight ? 36 : 16); i++) {
        const p = progress(dt, -0.63 + (i % 6) * 0.093, 0.54 + (i % 5) * 0.102);
        if (p === 0 || p === 1) continue;
        const x = vent[0] + p * (((i * 37) % 124) - 56),
          y = vent[1] - p * (1 - p) * (83 + ((i * 29) % 136));
        const r = 2.4 * sin(PI * p);
        disc(g, x, y, r);
        if (midnight && i % 4 === 1) g.line(x - 2 * r, y, x + 2 * r, y).line(x, y - 2 * r, x, y + 2 * r);
      }
    }
    g.shift(round(3.35 * sin(t * 0.39)), round(2.55 * cos(t * 0.65)));
  },
};
