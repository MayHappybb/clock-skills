// Crosswind. The two tapes alongside a flight director carry the time.
// Hour cage high on the left, minute cage low on the right. Each tape winds
// over its own capstan. Project the stencil onto that cylinder, never
// showing the back half. The runway lights stream by underneath the nose.
import { progress, ease } from '../js/kit.js';
import { path, trace, ink, beat, wave, TAU } from './_ink.js';

// 14 by 20, with oblique sight cuts, so even a curved plate keeps a slit of
// sky between the thickest parts of the lettering.
const STENCIL = [
  'M0 4 L4 0 10 0 14 4 14 16 10 20 4 20 0 16 Z M5 4 L4 5 4 15 5 16 9 16 10 15 10 5 9 4 Z',
  'M0 6 L6 0 10 0 10 16 13 16 13 20 1 20 1 16 5 16 5 6 0 10 Z',
  'M0 4 L4 0 10 0 14 4 14 9 4 16 14 16 14 20 0 20 0 14 10 7 10 5 9 4 5 4 4 5 4 7 0 7 Z',
  'M0 0 L14 0 14 4 8 9 11 9 14 12 14 16 10 20 0 20 0 16 9 16 10 15 10 13 9 12 4 12 4 8 9 4 0 4 Z',
  'M8 0 L12 0 12 12 14 12 14 16 12 16 12 20 8 20 8 16 0 16 0 12 Z M8 6 L4 12 8 12 Z',
  'M0 0 L14 0 14 4 4 4 4 8 11 8 14 11 14 16 10 20 0 20 0 16 9 16 10 15 10 13 9 12 0 12 Z',
  'M0 4 L4 0 13 0 13 4 5 4 4 5 4 8 11 8 14 11 14 16 10 20 4 20 0 16 Z M4 12 L4 15 5 16 9 16 10 15 10 13 9 12 Z',
  'M0 0 L14 0 14 4 7 20 2 20 10 4 0 4 Z',
  'M0 4 L4 0 10 0 14 4 14 8 12 10 14 12 14 16 10 20 4 20 0 16 0 12 2 10 0 8 Z M4 5 L4 8 10 8 10 5 9 4 5 4 Z M4 12 L4 15 5 16 9 16 10 15 10 12 Z',
  'M0 4 L4 0 10 0 14 4 14 16 10 20 0 20 0 16 9 16 10 15 10 12 3 12 0 9 Z M4 5 L4 7 5 8 10 8 10 5 9 4 5 4 Z',
].map(path);
const CAGE = path('M-12 -13 L18 -13 18 -5 22 0 18 5 18 13 -12 13 M-18 -7 L-18 7');
const PLANE = path('M-12 -1 L-6 -1 -4 1 4 1 6 -1 12 -1 12 1 7 1 5 3 -5 3 -7 1 -12 1 Z M-1 -3 L1 -3 1 0 -1 0 Z');

function drum(g, text, cx, cy, k, side, angle) {
  const v = (x, y) => [cx + side * x * k, cy + y * k];
  trace(g, CAGE, v);
  // A mechanical scale runs along the inside edge. The two centre notches
  // and the cage stay put while the scale travels.
  for (let j = -8; j <= 8; j++) {
    const a = (j * 4.5 + (27 * angle / 1.92) % 13.5) / 13;
    if (Math.abs(a) > 1.39) continue;
    const y = Math.sin(a) * 13;
    const start = 20.3 + Math.max(0, 5 - Math.abs(y));
    g.line(...v(start, y), ...v(start + (j % 3 ? 1 : 2.8), y));
  }
  g.clip(cx - 16 * k - 1, cy - 11.7 * k, 33 * k + 2, 23.5 * k);
  for (let i = 0; i < 2; i++) {
    const project = (x, y) => {
      const a = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, (y - 10) / 15 + angle));
      const p = .84 + .12 * Math.cos(a);
      return [cx + (x - 15.5 + 17 * i) * k * p, cy + 16 * k * Math.sin(a)];
    };
    ink(g, STENCIL[text[i]], project);
    // A short slot at the top cuts across the aperture's bridge.
    if ('0689'.includes(text[i]))
      g.line(...project(6.8, 0), ...project(6.8, 4), 0);
  }
  g.unclip();
}

function approach(g, x, t, dive, turn) {
  const roll = .31 * wave(t, 12) + .22 * wave(t, 3) + turn;
  const ca = Math.cos(roll), sa = Math.sin(roll);
  const h = 12 + 2 * wave(t, 6) - 3 * dive;
  const drift = 4 * wave(t, 10);
  const P = (u, v) => [x + ca * u - sa * v, h + sa * u + ca * v];
  g.clip(x - 18, 0, 36, 32);
  g.line(...P(-27, 0), ...P(27, 0));
  // Foreshortening of runway lights at regular distances on the ground.
  const project = (u, z) => P(drift + u * 14 / z, 18 / z);
  for (const side of [-1, 1]) {
    g.line(...project(1.1 * side, 10), ...project(1.1 * side, .5));
    g.line(...P(6 * side, -6), ...P(10 * side, -6));
    g.line(...P(5 * side, -11), ...P(7 * side, -11));
  }
  for (let j = 0; j < 10; j++) {
    const z = j + 1.5 - ((t * 1.5) % 1);
    if (z > 8) continue;
    g.line(...project(0, z), ...project(0, z + .35));
    for (const side of [-1, 1]) {
      const point = project(1.4 * side, z);
      g.fillCircle(...point, .55 + .7 / z);
    }
  }
  const plane = (u, v) => [x + u, v + 15 + wave(t, 3)];
  trace(g, PLANE, plane, 3, 0);
  ink(g, PLANE, plane);
  g.unclip();
}

export default {
  name: 'Crosswind',
  blurb: 'Two flight instruments wind the hour and minute over curved drums. Runway lights stream past, the plane banks into each turn and rolls right over on the hour.',
  module: '091-128x32', colour: 'blue', bus: 'i2c400', fps: 48, driver: 'dirty',
  frame(g, { fields: f, night, oled }) {
    const { t, tau, hour } = beat(f);
    const dive = ease.inOutQuad(1 - progress(Math.abs(tau), .3, 1.8));
    const a = 1 - progress(Math.abs(tau), 0, .91);
    const spin = 1.92 * a * a * (tau < 0 ? 1 : -1);
    const x = 2.1 * wave(t, 12);
    const y = 1.9 * wave(t, 6);
    const bank = hour ? TAU * ease.inOutCubic(progress(tau, -1.9, 1.9)) : .55 * dive;
    approach(g, 62 + x, t, dive, bank);
    drum(g, f.hh, 20 + x, 13 + y, .84, 1, hour ? -spin : 0);
    drum(g, f.mm, 105 + x, 17 - y, 1, -1, spin);
    oled.contrast(150 - 119 * night);
  },
};
