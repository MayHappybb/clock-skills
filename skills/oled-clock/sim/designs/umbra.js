// Umbra. The disk on the left is an occulting plate with two curved
// apertures. A bead of light takes a minute to run its circumference.
// The larger openings on the right are cut by the limb of a second disk.
// At the minute the disk eclipses them, and at the hour the corona flares.
import { progress, ease } from '../js/kit.js';
import { TAU, path, ink, wave, beat } from './_ink.js';

// The crescent-shaped thicks come from the same construction throughout:
// a broad outer arc against a narrower counter, with diagonal terminals
// cut on the tangent. All are drawn in a 24 x 36 space.
const LUNES = [
  'M12 0 C28 0 28 36 12 36 C-4 36 -4 0 12 0 Z M12 4 C6 4 4 32 12 32 C18 32 20 4 12 4 Z',
  'M0 15 Q7 2 17 0 L17 36 9 36 9 10 Z',
  'M1 13 C1 -5 24 -4 24 10 Q24 19 5 30 Q16 29 24 27 L21 36 0 36 C1 26 17 18 17 9 Q17 2 11 5 Q7 7 8 13 Z',
  'M2 0 L24 0 Q23 8 13 15 C28 13 28 35 12 36 Q3 37 0 27 C15 41 25 17 7 19 L6 16 Q12 12 15 6 L0 7 Z',
  'M19 0 L19 21 24 20 23 26 19 26 19 36 12 36 12 26 0 26 Q1 11 19 0 Z M12 10 Q6 17 6 21 L12 21 Z',
  'M4 0 L24 0 21 7 9 7 8 14 C30 6 29 36 12 36 Q3 36 0 27 Q5 31 10 31 C23 31 18 11 1 21 Z',
  'M22 0 Q10 7 7 17 C23 5 31 34 13 36 C-6 39 -4 3 22 0 Z M12 17 C5 17 5 32 12 32 C19 32 19 17 12 17 Z',
  'M0 7 L2 0 24 0 C23 9 13 16 12 36 L3 36 Q5 20 17 6 Z',
  'M6 17 C-10 -4 34 -6 18 16 C40 40 -15 42 6 17 Z M13 14 C24 2 2 0 9 11 Z M10 20 C-3 37 26 36 16 25 Z',
  'M2 36 Q14 29 17 19 C1 31 -7 2 11 0 C30 -3 28 33 2 36 Z M12 19 C19 19 19 4 12 4 C5 4 5 19 12 19 Z',
].map(path);

function corona(g, x, y, t, sec, flash) {
  // The ray lengths travel under the fixed, five-second indices.
  for (let i = 0; i < 60; i++) {
    const a = TAU * i / 60;
    const c = Math.cos(a), s = Math.sin(a);
    const pulse = .5 + .5 * wave(t, 6, 3 * a);
    const extra = i % 5 ? 1.2 : 3.8;
    const r = 24.5 + extra + pulse * (1.5 + 8 * flash);
    if (!(i % 5) || pulse > .53) g.line(x + 24 * s, y - 24 * c, x + r * s, y - r * c);
  }
  const a = TAU * sec / 60;
  const dx = Math.sin(a), dy = -Math.cos(a);
  g.fillCircle(x, y, 23.8);
  g.fillCircle(x - 2.5 * dx, y - 2.5 * dy, 20.9, 0);
  const u = x + 24.5 * dx, v = y + 24.5 * dy;
  const r = 3.1 + .5 * wave(t, 1) + 1.4 * flash;
  g.fillCircle(u, v, r + 1, 0).fillCircle(u, v, r);
  const reach = 4 + 5 * flash;
  g.line(u - reach, v, u + reach, v).line(u, v - reach, u, v + reach);
}

function transit(g, x, y, t, text, width, k, cover, sign) {
  // Move the edge from a tangent on one side to total cover, then on to
  // the far side. Fill just the overlap with this pair of openings.
  for (let i = 0; i < 2; i++) {
    const a = x + width * (i - .5);
    const rise = 1.7 * wave(t, 5, i * 2);
    const p = (u, v) => [a + (u - 12) * k, y + (rise + v - 18) * k];
    ink(g, LUNES[text[i]], p);
  }
  const r = 39 * k, d = sign * 70 * k * (1 - cover);
  if (cover > 0) {
    const cx = x + d;
    g.clip(x - 28 * k, y - 21 * k, 57 * k, 42 * k).fillCircle(cx, y, r, 0);
    g.ring(cx, y, r - 2.2 * k, r - k);
    g.unclip();
  }
}

export default {
  name: 'Umbra',
  blurb: 'A bead of sunlight circles the hour in sixty seconds. A second shadow passes over the minute apertures. The corona blooms at totality on the hour.',
  module: '096-128x64', colour: 'blue', bus: 'spi10', fps: 60,
  frame(g, { fields: f, night, oled }) {
    const { t, tau, hour } = beat(f);
    const cover = (1 - progress(Math.abs(tau), 0, 1.06)) ** 1.55;
    const flash = hour ? ease.inOutCubic(1 - progress(Math.abs(tau), .07, 1.7)) : 0;
    const x = 31 + 2.3 * wave(t, 10), y = 31 + 2.4 * wave(t, 6);
    const mx = 95 + 2.7 * wave(t, 15), my = 38.5 + 2.6 * wave(t, 4);
    const sign = tau < 0 ? -1 : 1;
    corona(g, x, y, t, f.sec, flash);
    transit(g, x, y, t, f.hh, 15, .518, hour ? cover : 0, sign);
    transit(g, mx, my, t, f.mm, 29, 1, cover, -sign);
    const total = progress(cover, .82, 1);
    if (total > 0) {
      // A brief diamond ring in the black of totality.
      const r = 15 * total;
      g.ring(mx, my, r - 1.25, r);
      const u = mx + r * .707, v = my - r * .707;
      g.fillCircle(u, v, 3 * total).line(u - r * .4, v, u + r * .4, v).line(u, v - r * .4, u, v + r * .4);
    }

    // A distant planet traces the inclined ecliptic above the numerals.
    const orbit = u => 12 - .13 * (u - 60) - .0016 * (u - 90) ** 2 + 1.3 * wave(t, 6);
    for (let u = 58; u < 128; u++) g.pixel(u, orbit(u));
    const u = 62 + ((t / 20) % 1) * 74, v = orbit(u);
    const k = progress(u, 62, 68);
    g.fillCircle(u, v, 4 * k, 0).fillCircle(u, v, 3.2 * k);
    g.fillCircle(u + 1.7 * k, v + .6 * k, 2.6 * k, 0);
    oled.contrast((154 + 21 * flash) * (1 - .81 * night));
  },
};
