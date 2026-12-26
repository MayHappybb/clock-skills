// Silk Moth. The eyespots in opposite wings are the hours and minutes.
// Each wing hinges around its own side of the thorax; pitch and perspective
// foreshorten the markings with their wings. The silhouette is asymmetric
// because the near forewing covers the hindwing on the left, and vice versa.
import { ease, progress } from '../js/kit.js';
import { path, ink, trace, beat, TAU, wave } from './_ink.js';

// Each figure grows out of a pinched wing spot: pointed peaks and roots,
// almond counters, swallow tails and a dark tear cut from the heavier side.
const SCALES = [
  'M8 0 Q24 12 8 24 Q-8 12 8 0 Z M8 4 Q2 12 8 20 Q14 12 8 4 Z',
  'M0 9 Q6 8 12 0 L12 16 Q12 20 15 22 L4 24 Q7 21 7 16 L7 9 Q4 11 0 9 Z',
  'M0 8 Q5 -5 14 3 C21 12 6 12 4 18 Q8 15 16 19 Q12 19 12 23 Q7 20 0 23 Q0 16 8 10 C17 1 3 4 5 10 Z',
  'M0 5 Q6 -2 16 2 Q14 8 9 10 C25 14 11 31 0 21 Q7 21 10 17 Q13 12 4 13 Q8 8 10 5 Q5 7 0 5 Z',
  'M13 0 Q12 9 13 14 L16 13 16 17 13 17 Q13 22 15 23 L7 24 Q9 21 9 17 Q4 17 0 19 Q1 10 13 0 Z M9 8 L4 14 9 14 Z',
  'M4 1 Q9 3 16 0 Q14 7 7 6 L5 10 C18 5 21 22 5 24 L0 21 Q10 21 11 16 Q12 10 0 15 Z',
  'M15 0 Q7 6 6 11 Q14 7 16 14 Q17 20 8 24 Q-11 12 15 0 Z M8 20 Q14 17 11 14 Q9 12 5 15 Q5 18 8 20 Z',
  'M0 8 Q0 -1 7 1 Q12 3 16 0 Q15 5 12 10 Q8 17 9 23 L2 24 Q4 14 11 6 Q4 4 0 8 Z',
  'M8 0 Q20 6 12 11 Q22 17 8 24 Q-6 17 4 11 Q-4 6 8 0 Z M8 4 Q3 8 8 10 Q13 8 8 4 Z M8 14 Q1 16 8 20 Q15 16 8 14 Z',
  'M1 24 Q9 18 10 13 Q2 17 0 10 Q-1 4 8 0 Q27 12 1 24 Z M8 4 Q2 7 5 10 Q7 12 11 9 Q11 6 8 4 Z',
].map(path);

// Local coordinates run out from the wing root. The right wing swaps the
// top and bottom geometries. The numerals themselves always face upright.
const WING = path('M1 -4 C6 -23 21 -22 47 -24 Q62 -26 58 -7 Q55 16 16 11 Q5 10 1 3 Z');
const TAIL = path('M2 1 Q22 -5 45 6 Q52 21 34 22 Q14 22 20 27 Q3 25 3 9 Z');
const BAND = path('M18 -21 Q37 -22 57 -21 Q44 -17 40 -20 Q25 -21 18 -21 Z M17 11 Q43 14 51 4 Q40 12 17 11 Z');
const RAYS = path('M4 3 Q8 -16 16 -17 M5 6 Q15 10 22 9 M50 -18 Q60 -9 50 2 M24 12 Q17 13 14 22');
const FLECKS = path('M50 -18 Q60 -20 54 -14 Z M54 -11 Q62 -12 55 -7 Z M53 -5 Q58 -1 51 1 Z');
const SPOT = path('M23 13 Q31 11 41 12 Q37 24 23 13 Z M27 14 Q32 13 37 14 Q33 18 27 14 Z M10 12 Q10 22 16 25 Q16 21 18 18 Z');

function wing(g, t, side, gloss, flap, body, text) {
  const angle = .20 + Math.abs(gloss) + flap * (Math.PI / 2 - .20 - Math.abs(gloss));
  const ca = Math.cos(angle), sa = Math.sin(angle);
  const project = (r, v) => {
    // The flexible tips lag, so the leading edge curves back.
    const z = r * sa, k = 235 / (235 + z);
    const bend = (r * r / 3400) * 2 * wave(t, 2, r / 20 + side);
    return body(side * (1.5 + r * ca * k), k * (v + bend + z * .06));
  };
  const sign = -side;
  const P = (u, v) => project(u, sign * v);
  ink(g, TAIL, P, 0);
  trace(g, TAIL, P, 1.4);
  ink(g, SPOT, P);
  ink(g, WING, P, 0);
  trace(g, WING, P, 1.45);
  ink(g, BAND, P);
  trace(g, RAYS, P);
  ink(g, FLECKS, P);
  for (let i = 0; i < 2; i++) {
    const origin = side < 0 ? 47 - 18.4 * i : 13.9 + 18.4 * i;
    const figure = (x, y) => {
      const r = origin + side * x * .92;
      const v = -4.6 * sign + (y - 12) * .87 - sign * (r - 28) * .11;
      return project(r, v);
    };
    ink(g, SCALES[text[i]], figure);
  }
}

const FEELER = path('M0 -10 Q2 -26 8 -27 C15 -28 10 -20 8 -24');
function bodyPattern(g, P, t, spread) {
  for (const side of [-1, 1]) {
    const f = (u, v) => P(side * (u * (.72 + spread * .28) + wave(t, 2, side) * (v + 10) * .06), v);
    trace(g, FEELER, f);
    for (let i = 0; i < 4; i++) g.line(...f(5 + i, -20 - i), ...f(4 + i, -22 - i));
  }
  for (let i = 0; i < 10; i++) {
    const [x, y] = P(0, -10 + 3 * i);
    const r = i < 3 ? 3.9 : 3.4 - (i - 3) * .36;
    g.fillCircle(x, y, r + 1.4, 0).fillEllipse(x, y, r, i < 2 ? 3.4 : 2.55);
  }
  g.fillEllipse(...P(0, -9), 2.95, 3.6);
}

export default {
  name: 'Silk Moth',
  blurb: 'The hour and minute are eyespots on a hovering silk moth. It folds its right wing to change the minute, then folds both wings like a fan on the hour.',
  module: '130-128x64', colour: 'white', bus: 'spi4', fps: 60,
  frame(g, { fields: f, night, oled }) {
    const { t, hour, tau } = beat(f);
    const flap = ease.inOutCubic(1 - progress(Math.abs(tau), 0, .92));
    const spread = hour ? ease.inOutQuad(1 - progress(Math.abs(tau), .18, 1.9)) : 0;
    const x = 64 + 2.6 * wave(t, 6), y = 32 + 2.5 * wave(t, 4);
    const a = .035 * wave(t, 3) + .07 * spread * wave(t, 1);
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + u * ca - v * sa, y + v * ca + u * sa];
    if (flap > .01) for (let i = 0; i < 15; i++) {
      const phi = (i + .5) / 15 * TAU;
      const r = (60 + 9 * wave(t, 1, i)) * (1 - .78 * flap);
      const px = x + r * Math.cos(phi), py = y + r * Math.sin(phi);
      if (px > x || hour) {
        const d = Math.round(flap * (i % 3 === 0 ? 2 : 1));
        g.hline(px - d, py, d * 2 + 1).vline(px, py - d, d * 2 + 1);
      }
    }
    for (const side of [-1, 1])
      wing(g, t, side, .26 * wave(t, 3, side * .38), side > 0 || hour ? flap : 0, P, side < 0 ? f.hh : f.mm);
    bodyPattern(g, P, t, spread);
    oled.contrast(170 - 140 * night);
  },
};
