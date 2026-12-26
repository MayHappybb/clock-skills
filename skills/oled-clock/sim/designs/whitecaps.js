// Whitecaps. Designed for the long, narrow 0.91" glass. The hour is cut
// from two courses of a square sail. The two larger figures are waves, with
// undercut curls and broken crests. Instead of scrolling across the strip,
// the whole surface rolls into a breaker before the next pair rises.
import { progress, ease } from '../js/kit.js';
import { ink, path, trace, beat, wave } from './_ink.js';

const SAIL = [
  'M0 4 Q0 0 5 0 Q10 0 10 4 L10 10 Q10 14 5 14 Q0 14 0 10 Z M3 4 L3 10 Q5 13 7 10 L7 4 Q5 1 3 4 Z',
  'M0 3 L5 0 7 0 7 11 10 11 10 14 0 14 0 11 4 11 4 4 0 6 Z',
  'M0 5 C1 -3 12 -1 10 5 Q9 7 3 11 L10 11 10 14 0 14 0 10 Q11 2 5 3 L3 5 Z',
  'M0 0 L10 0 10 3 6 6 C14 7 9 18 0 13 L0 10 Q8 13 7 9 L3 8 3 6 6 3 0 3 Z',
  'M6 0 L9 0 9 8 11 8 11 11 9 11 9 14 6 14 6 11 0 11 0 8 Z M6 4 L3 8 6 8 Z',
  'M1 0 L10 0 10 3 4 3 4 5 Q10 5 10 9 Q10 15 0 14 L0 11 Q9 12 6 8 L0 8 Z',
  'M9 0 Q5 2 4 5 C12 3 12 14 5 14 Q0 14 0 9 Q0 1 9 0 Z M5 8 C2 8 2 12 5 12 C8 12 8 8 5 8 Z',
  'M0 0 L10 0 10 3 5 14 1 14 7 3 0 3 Z',
  'M2 7 C-5 -2 15 -2 8 7 C16 16 -6 16 2 7 Z M5 2 C2 2 2 6 5 6 C8 6 8 2 5 2 Z M5 8 C2 8 2 12 5 12 C8 12 8 8 5 8 Z',
  'M1 14 Q5 12 6 9 C-2 11 -2 0 5 0 Q10 0 10 5 Q10 13 1 14 Z M5 2 C2 2 2 6 5 6 C8 6 8 2 5 2 Z',
].map(path);

const CREST = [
  'M3 9 Q7 -1 17 1 L14 3 C29 6 20 25 9 24 C-2 24 -3 13 7 4 Z M7 11 C0 27 17 19 16 10 Q16 5 10 8 Q13 8 13 11 Q8 9 7 11 Z',
  'M0 12 Q9 8 9 3 L11 5 Q13 1 18 0 C12 8 18 15 11 19 Q17 22 21 17 Q20 24 14 24 Q6 21 0 24 Q1 19 6 18 Q11 13 9 10 Q5 13 0 12 Z',
  'M1 11 Q3 1 13 0 L11 2 Q24 1 21 10 Q20 15 7 18 Q14 17 16 19 Q20 21 22 15 Q23 25 14 24 Q5 21 0 24 C1 13 17 14 16 8 Q15 4 8 7 L10 9 Q5 8 1 11 Z',
  'M0 8 Q6 0 13 2 L11 0 Q17 0 22 4 L14 11 C30 9 16 33 0 21 Q6 22 7 18 Q9 20 13 18 Q19 12 6 14 Q7 10 14 7 Q8 6 0 8 Z',
  'M20 0 Q18 4 20 5 Q17 5 16 13 Q20 15 22 11 Q22 17 16 18 L16 24 10 24 11 18 Q5 17 0 20 Q0 14 15 0 Z M13 6 L5 14 11 13 Z',
  'M6 1 Q17 4 22 0 Q21 9 10 6 L8 10 Q23 6 20 16 C19 24 7 28 0 20 Q5 23 8 18 Q10 20 13 18 Q20 11 1 16 Q5 10 4 7 L2 7 Z',
  'M21 0 Q12 4 8 11 C23 5 24 21 11 24 C-6 27 -2 5 16 0 L14 2 Z M8 15 Q4 14 6 19 Q13 22 15 16 Q15 12 9 14 L10 16 Z',
  'M0 10 Q5 -1 15 2 L12 0 Q18 0 22 3 C11 13 15 20 6 24 L0 24 Q5 20 6 15 L3 17 Q6 11 14 7 Q5 5 0 10 Z',
  'M5 12 Q0 2 15 0 L12 2 Q26 2 17 12 C26 26 -7 30 5 12 Z M10 9 Q12 11 15 8 Q17 4 12 5 Q8 6 10 9 Z M11 14 Q6 14 5 18 Q11 22 14 17 Q16 14 11 14 Z',
  'M0 24 Q9 20 13 14 C-2 22 -5 2 11 1 C27 -1 23 21 3 24 L5 22 Z M14 10 Q16 4 10 6 Q4 9 7 11 Q12 12 14 10 Z',
].map(path);
const HULL = path('M0 21 Q28 24 51 19 L43 25.5 5 25.5 Z M36 23.5 L47 21 43 23.5 Z');
const MAIN = path('M4 0 L40 0 Q43 10 40 19 Q21 17 4 19 Q8 8 4 0 Z');
const JIB = path('M43 4 Q48 15 52 16 L43 18 Q45 13 43 4 Z');

function ship(g, t, h, reef, swell) {
  const x = 3.5 + 3 * wave(t, 10);
  const y = 3.3 + 1.9 * wave(t, 4);
  const tilt = .04 * wave(t, 2) - .15 * swell;
  const P = (a, b) => [x + a, y + b + tilt * (a - 23)];
  const canvas = (a, b) => P(a + 1.1 * wave(t, 2, b * .23),
    18 + (b - 18) * (1 - reef) + wave(t, 3, a / 9) * .7);
  ink(g, HULL, P);
  for (let i = 8; i < 40; i += 6) g.hline(...P(i, 23), 2, 0);
  trace(g, MAIN, canvas, 1.4);
  ink(g, JIB, P);
  g.line(...P(22, 18), ...P(22, 22));
  for (let i = 0; i < 2; i++)
    ink(g, SAIL[h[i]], (a, b) => canvas(9.5 + 15 * i + a * 1.05, 2.7 + b * .91));
  if (reef > .13) {
    g.line(...P(22, 18 * reef), ...P(22, -2));
    g.fillPolygon([P(22, 0), P(22 - 11 * reef, 2), P(22, 5)]);
    g.line(...P(22 - 17 * reef, 18 * reef), ...P(22, 1)).line(...P(22, 1), ...P(22 + 20 * reef, 18 * reef));
  }
}

function breaker(g, text, t, surge, direction) {
  for (let i = 0; i < 2; i++) {
    const x = 67 + i * 31 + 2.7 * wave(t, 5, i);
    const y = 3.2 + 1.5 * wave(t, 4, i * 1.8);
    const curl = (u, v) => {
      const wind = .75 * wave(t, 1.5, v * .28 + x / 10);
      const crest = wave(t, 2, u / 3 + i);
      return [x + u + wind + (24 - v) * (1 - surge) * .09 + direction * surge * 3,
        y + 23.5 + (v - 24) * .96 * (1 - surge) + crest * (.58 + surge)];
    };
    ink(g, CREST[text[i]], curl);
    // A burst of foam shoots forward from the turnover of each wave.
    for (let j = 0; j < 3; j++) {
      const u = (t + .23 * j + i * .5) % 1;
      const py = y + 24 - (1 - u) * (4 + j * 3) - (1 - surge) * 4;
      g.fillCircle(x - 2 - 6 * u, py - (7 + 18 * surge) * Math.sin(Math.PI * u),
        (1 - u * .8) * (1.1 + surge));
    }
  }
}

export default {
  name: 'Whitecaps',
  blurb: 'A square-rigger carries the hours on its sail. Two curling breakers roll the minutes into foam. At the hour the crew reefs the sail and sets it again.',
  module: '091-128x32', colour: 'white', bus: 'i2c400', fps: 48, driver: 'dirty',
  frame(g, { fields: f, night, oled }) {
    const { t, tau, hour } = beat(f);
    const surge = ease.inOutQuad(1 - progress(Math.abs(tau), 0, .91));
    const swell = hour ? ease.inOutQuad(1 - progress(Math.abs(tau), .25, 1.7)) : 0;
    ship(g, t, f.hh, hour ? surge : 0, swell);
    breaker(g, f.mm, t, surge, tau > 0 ? 1 : -1);
    for (let x = 0; x < 128; x++) {
      const y = 30 + 1.38 * wave(t, 2, x / 4) - 1.5 * swell;
      if (wave(t, 3, x / 5) > -.63) g.pixel(x, y);
    }
    oled.contrast(156 - night * 127);
  },
};
