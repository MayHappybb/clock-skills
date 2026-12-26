// Trunk Call. The hour is sewn into an elephant's saddlecloth. One very
// flexible trunk coils twice for the minutes. Each coil is a single trip
// from the bottom of the figure back to its baseline. In a straightened
// trunk all ten trips have identical endpoints, including at midnight.
import { progress, ease } from '../js/kit.js';
import { wave, beat, path, trace, ink } from './_ink.js';

const KNOTS = [
  'M7 28 C2 28 0 22 0 14 Q0 0 10 0 Q20 0 20 14 C20 23 18 28 13 28 L7 28 13 28',
  'M3 28 L11 28 11 0 3 6 11 0 11 28 18 28',
  'M0 28 C5 19 20 16 20 8 C20 -2 4 -3 0 6 C4 -3 20 -2 20 8 C20 16 5 19 0 28 L20 28',
  'M0 24 C5 30 20 30 20 20 Q20 13 7 13 C24 13 23 0 11 0 Q4 0 1 4 Q4 0 11 0 C23 0 24 13 7 13 Q20 13 20 20 Q20 26 13 28',
  'M15 28 L15 0 0 19 21 19 15 19 15 28',
  'M0 24 C5 31 20 29 20 19 Q20 9 1 12 L3 0 19 0 3 0 1 12 Q20 9 20 19 Q20 26 13 28',
  'M7 28 C-3 25 -2 8 14 0 C-2 8 -3 25 7 28 C19 32 26 13 11 12 Q2 12 0 19 Q0 27 10 28',
  'M5 28 C7 16 14 9 20 0 L0 0 20 0 C14 9 7 16 5 28',
  'M6 28 C-6 25 1 14 9 14 C21 14 24 0 10 0 C-3 0 0 11 10 14 C24 18 22 28 11 28 L6 28 12 28',
  'M5 28 C22 21 26 0 10 0 C-4 0 -3 18 9 17 Q18 17 20 8 Q20 21 5 28',
].map(s => {
  const points = path(s)[0];
  // Equal arclength stations along each route. The inverse fold takes
  // this flexible cord into a shallow drinking arc, without a jump.
  const dist = [0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    dist.push(dist[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  let j = 1;
  return Array.from({ length: 110 }, (_, i) => {
    const s = i * dist[dist.length - 1] / 109;
    while (j < dist.length - 1 && dist[j] < s) j++;
    const u = (s - dist[j - 1]) / (dist[j] - dist[j - 1]);
    return points[j].map((n, k) => u * n + (1 - u) * points[j - 1][k]);
  });
});

// The hour monogram has cut jewel corners and a small diamond foot.
const GOLD = [
  'M6 0 L11 4 11 14 6 18 1 14 1 4 Z',
  'M1 5 L7 0 7 18 M2 18 L11 18',
  'M1 4 L5 0 9 0 11 3 11 6 1 16 1 18 11 18',
  'M1 0 L11 0 5 8 11 11 11 15 8 18 3 18 1 16',
  'M9 18 L9 0 0 12 12 12',
  'M11 0 L2 0 1 8 8 8 11 11 11 15 8 18 3 18 1 16',
  'M9 0 L1 8 1 15 5 18 8 18 11 15 11 11 8 8 2 8',
  'M1 0 L11 0 4 18',
  'M6 0 L11 4 11 6 1 12 1 15 6 18 11 15 11 12 1 6 1 4 Z',
  'M3 18 L11 10 11 3 8 0 4 0 1 3 1 7 4 10 11 10',
].map(path);
const HIDE = path('M7 50 C3 44 1 30 7 22 Q11 16 28 17 C39 7 53 11 54 27 L53 36 Q49 43 44 45 L41 54 31 54 31 47 19 47 18 54 7 54 Z');
const EAR = path('M38 22 Q30 11 15 20 Q8 28 24 40 Q39 51 38 26');
const TUSK = path('M47 35 Q53 39 63 32 Q55 43 47 39 Z');
const CAPE = path('M7 18 Q9 13 16 13 L33 13 Q38 13 38 18 L38 42 32 45 23 42 14 45 7 42 Z');

function elephant(g, X, Y, t, h, hour, tau) {
  const head = 1.6 * wave(t, 3);
  const pose = (x, y) => [X + x, Y + y + (x > 38 ? head * (x - 38) / 16 : 0)];
  const tail = X + 3 + 2.3 * wave(t, 2);
  g.line(X + 9, Y + 23, tail, Y + 30).line(tail, Y + 30, tail - 1, Y + 40);
  g.fillEllipse(tail - 1, Y + 40, 1.5, 2.8);
  ink(g, HIDE, pose, 0); trace(g, HIDE, pose, 1.7);
  for (const bx of [8, 32]) {
    for (let i = 0; i < 3; i++) g.fillCircle(X + bx + 1 + i * 3, Y + 53, 1.4);
  }
  const eye = pose(46, 26), blink = (t + .36) % 4 < .18;
  const wink = hour && Math.abs(tau) < .7;
  if (blink || wink) {
    g.line(eye[0] - 2, eye[1], eye[0], eye[1] - 1).line(eye[0], eye[1] - 1, eye[0] + 2, eye[1]);
  } else {
    g.fillCircle(...eye, 2.6);
    g.fillCircle(eye[0] + .6, eye[1], 1.2, 0);
  }
  trace(g, EAR, (x, y) => [X + x + (40 - x) * .23 * wave(t, 2), Y + y + head * .35]);
  ink(g, TUSK, (a, b) => pose(a, b + (a - 47) * .15 * wave(t, 4)));
  g.line(X + 44, Y + 33, X + 47, Y + 34 + head).line(X + 47, Y + 34 + head, X + 49, Y + 33 + head);
  const lift = hour ? ease.inOutCubic(1 - progress(Math.abs(tau), 0, .76)) : 0;
  const cape = (x, y) => [X + x + Math.max(y - 15, 0) * .04 * wave(t, 4),
    Y + 13 + (y - 13) * (1 - lift) + .8 * wave(t, 3, x / 9)];
  ink(g, CAPE, cape, 0);
  trace(g, CAPE, cape);
  for (const x of [7, 14, 23, 32, 38]) {
    const [a, b] = cape(x, x === 14 || x === 32 ? 45 : 42);
    g.fillCircle(a + .9 * wave(t, 2), b + 1, 1.4);
  }
  if (lift < .96) {
    for (let i = 0; i < 2; i++) trace(g, GOLD[h[i]], (x, y) => cape(11 + i * 14 + x * .79, 18 + y * 1.05),
      3.15 * (1 - lift));
  }
  return pose(53, 27);
}

// Stamp a tube along the re-sampled centreline, with a fold in its skin at
// the lower turns. These few creases travel with the same sections of trunk.
function coil(g, digit, x, y, fold, t) {
  const points = KNOTS[digit].map(([u, v], i) => {
    const w = i / 109;
    return [x + u * (1 - fold) + w * 21 * fold + .7 * wave(t, 3, v / 12),
      y + v * (1 - fold) + fold * (35 + 2 * Math.sin(Math.PI * w))];
  });
  for (const [a, b] of points) {
    for (let py = Math.ceil(b - 3.5); py <= b + 2.5; py++) {
      const dx = Math.sqrt(Math.max(0, 9 - (py + .5 - b) ** 2));
      const l = Math.ceil(a - .5 - dx), r = Math.floor(a - .5 + dx);
      g.hline(l, py, r - l + 1);
    }
  }
  return [points[0], points[109]];
}

function loop(g, a, b, sag) {
  const [x0, y0] = a, [x1, y1] = b;
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const x = x0 + (x1 - x0) * u;
    const y = y0 + (y1 - y0) * u + 4 * sag * u * (1 - u);
    g.fillCircle(x, y, 1.65);
    if (i === 11 || i === 17) g.pixel(x, y + 1, 0);
  }
}

export default {
  name: 'Trunk Call',
  blurb: 'An elephant wears the hour on its saddlecloth and ties its trunk into the minutes. It takes a sip at each change and showers itself on the hour.',
  module: '130-128x64', colour: 'white', bus: 'spi4', fps: 60,
  frame(g, { fields: f, night, oled }) {
    const { t, hour, tau } = beat(f);
    const fold = ease.inOutQuad(1 - progress(Math.abs(tau), .04, .89));
    const x = 1 + 2 * wave(t, 12), y = 4 + 3.6 * wave(t, 20);
    const start = elephant(g, x, y, t, f.hh, hour, tau);
    const dx = 2.1 * wave(t, 15);
    const y1 = 9 + 3.6 * wave(t, 6), y2 = 9 + 3.5 * wave(t, 6, 1.6);
    const [a, b] = coil(g, f.mm[0], 64 + dx, y1, fold, t);
    const [c, d] = coil(g, f.mm[1], 95 + dx, y2, fold, t);
    const tipX = 122 + 1.7 * wave(t, 5), tipY = 28 + 3 * wave(t, 3) + 25 * fold;
    loop(g, start, a, 12);
    loop(g, b, c, 6 * (1 - fold));
    loop(g, d, [tipX, tipY], 9 * (1 - fold));
    g.fillEllipse(tipX, tipY, 2.8, 2).hline(tipX - 1, tipY - 1, 3, 0);
    for (let i = 0; i < 6; i++)
      g.hline(59 + i * 10 + 3 * wave(t, 3, i), 55 + 3 * wave(t, 2, i), 5 + 3 * wave(t, 4, i));
    // The drinking ripple breaks outward from the exact point of contact.
    if (tau > -.19 && tau < .71) {
      const a = (tau + .19) / .9;
      g.fillEllipse(tipX, 54, 18 * a, 4 * a);
      g.fillEllipse(tipX, 54, Math.max(.1, 18 * a - 2), 3 * a, 0);
      for (let i = 0; i < 4; i++)
        g.fillCircle(tipX + a * (6 - 8 * i), 54 - (30 + 5 * i) * a * (1 - a), 1.45 * (1 - a));
    }
    if (hour) {
      for (let i = 0; i < 15; i++) {
        const u = (tau - .65 - .04 * i) / 1.32;
        if (u > 0 && u < 1)
          g.fillCircle(122 - u * (69 + i * 2), 29 - (130 + i * .2) * u * (1 - u) - u * 12, 1.1 + i % 3 * .37);
      }
    }
    oled.contrast(173 - 142 * night);
  },
};
