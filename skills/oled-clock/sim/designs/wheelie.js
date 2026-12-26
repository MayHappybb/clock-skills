// Wheelie. A velodrome courier rides with a long silk muffler flying
// behind. The hour is the sponsor mark on it, the minute is the cut-out
// number in the front disc. Its rim revolves independently of the number.
// 128 x 32. Low, clipped tracking shot from the inside of the bend.
import { ease, progress, sprite } from '../js/kit.js';
import { TAU, wave, beat, path, ink } from './_ink.js';

// Squared racing numerals with a hard chisel and asymmetric corners.
// A sloping mount on both the scarf and the wheel gives the set its lean.
const RACE = [
  'M0 5 L4 0 13 0 13 15 9 20 0 20 Z M4 5 L4 16 8 16 9 15 9 4 5 4 Z',
  'M0 5 L6 0 10 0 10 16 13 16 13 20 0 20 0 16 5 16 5 6 0 10 Z',
  'M0 4 L4 0 13 0 13 9 4 16 13 16 13 20 0 20 0 14 9 7 9 4 5 4 4 7 0 7 Z',
  'M0 4 L4 0 13 0 13 8 10 10 13 11 13 16 9 20 0 20 0 16 7 16 9 14 9 12 4 12 4 8 9 8 9 4 Z',
  'M0 11 L6 0 10 0 4 12 8 12 8 6 12 6 12 12 14 12 14 16 12 16 12 20 8 20 8 16 0 16 Z',
  'M0 0 L13 0 12 4 4 4 4 8 13 8 13 15 9 20 0 20 0 16 7 16 9 14 9 12 0 12 Z',
  'M0 5 L4 0 13 0 11 4 6 4 4 6 4 8 13 8 13 15 9 20 0 20 Z M4 12 L4 16 8 16 9 15 9 12 Z',
  'M0 0 L13 0 13 4 6 20 1 20 9 4 0 4 Z',
  'M4 0 L13 0 13 8 11 10 13 12 13 16 9 20 0 20 0 12 2 10 0 8 0 4 Z M4 4 L4 8 9 8 9 4 Z M4 12 L4 16 9 16 9 12 Z',
  'M4 0 L13 0 13 16 9 20 0 20 2 16 7 16 9 14 9 12 0 12 0 4 Z M6 4 L4 6 4 8 9 8 9 4 Z',
].map(path);
const RIDER = sprite([
  '............#####....',
  '...........#######...',
  '..........##########.',
  '.........###.........',
  '.......##...######...',
  '......#####.###..#...',
  '....######...####....',
  '...#######....##.....',
  '..#######............',
  '.#######.............',
  '#######..............',
  '######...............',
]);

function cyclist(g, x, y, angle, lift) {
  const hip = [x - 14, y + 6];
  const elbow = [x - 5 + lift * 8, y + 8 - lift * 2];
  const handle = [x + 4 + lift * 5, y + 6 - lift * 10];
  const crank = [x - 7, y + 19];
  g.blit(RIDER, x - 17, y - 5);
  g.thickLine(x - 8, y + 2, ...elbow, 2.3);
  g.thickLine(...elbow, ...handle, 2.2);
  if (lift > .1) g.fillCircle(...handle, 1.7);
  g.line(x + 3, y + 6, x + 8, y + 5);
  g.line(x + 6, y + 5, x + 8, y + 12);
  g.line(x - 18, y + 10, x - 12, y + 10);
  g.line(x - 15, y + 10, ...crank);
  g.line(x - 16, y + 10, x - 25, y + 20);
  g.line(...crank, x - 25, y + 20);
  g.line(...crank, x + 5, y + 9);
  g.circle(...crank, 3);
  g.circle(x - 25, y + 20, 5);
  for (let i = 0; i < 2; i++) {
    const a = angle + i * Math.PI;
    const foot = [crank[0] + 4 * Math.sin(a), crank[1] + 4 * Math.cos(a)];
    const k = [x - 8 + 3 * Math.sin(a), y + 11 + 3.5 * Math.cos(a)];
    g.line(...crank, ...foot);
    g.thickLine(...hip, ...k, 2.4).thickLine(...k, ...foot, 2);
    g.hline(...foot, 4);
    g.line(x - 25, y + 20, x - 25 + 4.6 * Math.cos(a * 5), y + 20 + 4.6 * Math.sin(a * 5));
  }
}

function scarf(g, t, x, yy, hour, furl) {
  // Continuous waves follow the two selvages and distort the ink between.
  const width = 42 * (1 - furl);
  const x1 = x - 24;
  const edge = (xx, top) => {
    const dx = x1 - xx, v = dx / width;
    return yy + (top ? 0 : 21 - 9 * Math.max(0, 1 - dx / 6)) + 1.4 * wave(t, 1.5, xx / 9) - 2 * v;
  };
  if (width < 1) return;
  g.line(x - 2, yy + 3, x1, edge(x1, true));
  g.line(x - 7, yy + 3, x1, yy + 12);
  for (let dx = 0; dx < width; dx++) {
    const xx = x1 - dx;
    for (const top of [true, false]) {
      const y = edge(xx, top);
      g.pixel(xx, y);
      if (dx > width - 5) g.vline(xx, y + (top ? 0 : -1), 2);
    }
  }
  if (width > 4) {
    for (let i = 0; i < 2; i++) ink(g, RACE[hour[i]], (u, v) => {
      const xx = x1 - (33 - i * 16 - u + .22 * v) * (1 - furl);
      return [xx, edge(xx, true) + 3.0 + v * .735];
    });
  }
}

function disc(g, x, y, t, minute, turn) {
  g.fillCircle(x, y, 24.5, 0).ring(x, y, 21.7, 23.5);
  // Nine rim highlights, each with a chisel cap.
  for (let i = 0; i < 9; i++) {
    const a = TAU * (i / 9 + t / 2);
    g.thickLine(x + 20 * Math.cos(a), y + 20 * Math.sin(a),
      x + 20 * Math.cos(a + .31), y + 20 * Math.sin(a + .31), 1.5);
  }
  // A revolver plate flips in the plane of the wheel. Project the number
  // onto the visible half, shrinking to a single edge on the minute.
  const c = Math.cos(turn * Math.PI / 2);
  if (c < .02) {
    g.vline(x, y - 14, 28);
    return;
  }
  for (let i = 0; i < 2; i++) ink(g, RACE[minute[i]], (u, v) => {
    const dx = u - 14.5 + 16 * i + (10 - v) * .18;
    const z = dx * Math.sin(turn * Math.PI / 2);
    const k = 74 / (80 + z);
    return [x + dx * c * k, y + (v - 11) * k];
  });
}

export default {
  name: 'Wheelie',
  blurb: 'A courier flies the hour on a silk scarf and pedals the minutes on a giant racing disc. Its number spins over each minute. On the hour, a one-handed salute.',
  module: '091-128x32', colour: 'white', bus: 'i2c400', fps: 48, driver: 'dirty',
  frame(g, { fields: f, night, oled }) {
    const { t, tau, hour } = beat(f);
    const turn = ease.inOutCubic(1 - progress(Math.abs(tau), 0, .59));
    const lift = hour ? ease.inOutQuad(1 - progress(Math.abs(tau), .3, 1.65)) : 0;
    const x = 71 + 4 * wave(t, 6) + 2 * wave(t, 20);
    const y = 6 + 1.1 * wave(t, 1, .2) - .8 * lift;
    g.clip(0, 0, x - 32, 32);
    for (let i = 0; i < 9; i++) {
      const dash = 130 - (t * 44 + i * 49) % 160;
      g.hline(dash, 29 + 1.7 * wave(t, 3, i), 5 + 2 * (i % 3));
    }
    g.unclip();
    scarf(g, t, x, y - 2, f.hh, hour ? turn : 0);
    cyclist(g, x, y, TAU * t, lift);
    disc(g, x + 30 + lift * 3.5, 19 + 1.7 * wave(t, 3) - 3 * lift, t, f.mm, turn);
    oled.contrast(162 - 130 * night);
  },
};
