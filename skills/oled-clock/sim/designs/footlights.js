// Footlights. A little proscenium with the hour in a rising fan above
// the stage. The broad minute figures echo the cut crystal of the fan.
// Two tied curtains breathe in the draught. As they close each tie slides
// down its own fold so the hem lags the leading edge. On the hour a tiny
// master of ceremonies steps forward and doffs his hat before they reopen.
import { ease, progress, sprite } from '../js/kit.js';
import { path, ink, beat, wave } from './_ink.js';

// Stage lettering. Oblique facets and triangular spurs, repeated as the
// serrations in the light above the stage and the folds of the drapes.
const FACET = [
  'M0 6 L14 0 28 6 28 24 14 30 0 24 Z M9 7 L9 23 14 26 19 23 19 7 14 4 Z',
  'M1 10 L16 0 21 0 21 24 27 29 2 29 11 24 11 8 1 15 Z',
  'M0 12 L0 6 14 0 28 6 28 13 6 24 22 23 28 19 28 29 0 29 0 22 19 10 19 7 14 4 9 7 9 12 4 10 Z',
  'M0 10 L0 1 28 1 28 4 15 13 28 17 28 24 14 30 0 24 0 18 9 22 9 24 14 26 19 23 19 18 6 14 18 6 6 6 Z',
  'M19 0 L24 0 24 17 28 15 28 23 24 22 24 26 27 29 12 29 16 26 16 22 0 22 0 17 Z M16 8 L6 17 16 17 Z',
  'M2 1 L27 1 23 7 8 7 8 12 15 10 28 16 28 24 14 30 0 24 0 18 9 22 9 24 14 26 19 23 19 17 14 14 2 18 Z',
  'M24 0 L9 10 9 14 15 11 28 17 28 24 14 30 0 24 0 9 14 0 Z M9 18 L9 23 14 26 19 23 19 18 14 15 Z',
  'M0 10 L0 1 28 1 28 4 17 23 20 29 4 29 9 23 20 6 6 6 Z',
  'M0 6 L14 0 28 6 28 11 20 14 28 18 28 24 14 30 0 24 0 18 8 14 0 11 Z M9 7 L9 10 14 12 19 10 19 7 14 4 Z M9 19 L9 23 14 26 19 23 19 19 14 16 Z',
  'M4 30 L19 20 19 16 13 19 0 13 0 6 14 0 28 6 28 21 14 30 Z M19 12 L19 7 14 4 9 7 9 12 14 15 Z',
].map(path);
const BOW = sprite([
  '.....#####.....',
  '....#######....',
  '....#.#.#.#....',
  '.....#####.....',
  '..##.##.##.##..',
  '.####..#..####.',
  '##.##.###.##.##',
  '##..###.###..##',
  '....###.###....',
  '....#######....',
  '....##...##....',
  '...###...###...',
]);
const HAT = path('M-5 -7 L5 -7 4 -1 7 -1 7 1 -7 1 -7 -1 -4 -1 Z M-3 -3 L3 -3 3 -2 -3 -2 Z');

function fan(g, x, y, h, u) {
  const rise = 25 * u;
  const P = (a, b) => [x + a, y + b - rise];
  g.fillRect(x - 18, y - rise, 37, 21, 0);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const q = 18 + i * 4;
      g.fillPolygon([P(d * q, 20 - 3 * i), P(d * (q + 7), 3), P(d * (q + 4), 3)]);
    }
    g.line(...P(d * 18, 4), ...P(d * 18, 18));
    g.line(...P(0, 22), ...P(d * 22, 19));
  }
  for (let i = 0; i < 2; i++)
    ink(g, FACET[h[i]], (a, b) => P(.47 * a - 14.7 + 16 * i, b * .51 + 2));
}

function drape(g, x, y, t, side, close) {
  // Coordinates run from the wall in toward the stage centre.
  const P = (a, b) => [x + side * (a - 64), y + b];
  let edge;
  for (let row = 3; row <= 60; row++) {
    const p = row / 60;
    const tie = .54 + .29 * close;
    const r = Math.abs(p - tie);
    const swell = wave(t, 4, side + p * 3);
    const width = 11 + 39 * r * r + 2.6 * swell;
    const span = width + (65 - width) * close;
    const [a, b] = P(0, row);
    g.hline(side === 1 ? a - 5 : a - span, b, span + 6, 0);
    const e = P(span, row);
    if (edge) g.line(...edge, ...e);
    edge = e;
    const folds = [span * .18, span * .49, span * .74];
    for (let i = 0; i < folds.length; i++) {
      const q = folds[i] + .9 * wave(t, 3, i + p * 3);
      const [u, v] = P(q, row);
      const w = Math.max(1, Math.round(r * (i === 2 ? 7 : 4)));
      g.hline(u - w / 2, v, w);
    }
    if (r < .026 && close < .25) g.line(...P(3, row), ...P(span + 1, row));
  }
  if (close < .25) {
    const u = 11 + 2.6 * wave(t, 4, side + 1.62);
    const v = (.54 + .29 * close) * 60;
    const len = (1 - close * 4) * 8;
    const tip = u + 2 + 1.5 * wave(t, 2, side);
    g.line(...P(u, v), ...P(tip, v + len));
    g.fillCircle(...P(tip, v + len), 1.85);
  }
}

function emcee(g, x, y, tau) {
  const hat = ease.inOutQuad(1 - progress(Math.abs(tau), .02, .39));
  const head = y + 38 + 30 * ease.inOutQuad(progress(Math.abs(tau), .23, .45)) + Math.round(1.5 * wave(tau, .5));
  const reach = x + 7 * hat;
  const up = head - 8 * hat;
  g.fillEllipse(x, head + 1, 18, 19, 0);
  g.blit(BOW, x - 7, head);
  g.line(x + 7, head + 7, reach + 4, up);
  g.line(x - 7, head + 7, x - 16, head + 3);
  ink(g, HAT, (u, v) => [reach + u - .52 * hat * v, up + v + u * .33 * hat]);
}

export default {
  name: 'Footlights',
  blurb: 'A tiny theatre with the hour in its marquee. The velvet curtains fall across the old minute and part on the next. At the hour the master of ceremonies doffs his hat.',
  module: '130-128x64', colour: 'blue', bus: 'spi4', fps: 60,
  frame(g, { fields: f, night, oled }) {
    const { t, tau, hour } = beat(f);
    const x = 64 + 3.7 * wave(t, 10), y = 1.8 * wave(t, 6);
    const close = ease.inOutQuad(1 - progress(Math.abs(tau), hour ? .26 : .04, .91));
    const rise = hour ? ease.inOutCubic(1 - progress(Math.abs(tau), 0, .56)) : 0;
    // Rounded stage, the pools of light at the foot of the proscenium
    // moving in opposition to the type.
    for (let i = 0; i < 13; i++) {
      const dx = (i - 6) * 7;
      g.fillEllipse(x + dx, y + 60 - dx * dx / 480, 1.8 + wave(t, 3, i), 1.1);
    }
    for (let i = 0; i < 2; i++)
      ink(g, FACET[f.mm[i]], (u, v) => [x + (i - .5) * 34 + u - 14, y + 25 + .96 * v + wave(t, 3, .2 * u + i * 2)]);
    drape(g, x, y, t, 1, close);
    drape(g, x, y, t, -1, close);
    fan(g, x, y, f.hh, rise);
    if (hour && Math.abs(tau) < .46) emcee(g, x, y, tau);
    oled.contrast((148 + 12 * rise) * (1 - .8 * night));
  },
};
