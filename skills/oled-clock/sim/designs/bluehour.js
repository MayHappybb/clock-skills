// Blue Hour. Two different optical sizes of a lettering style derived from
// the scroll, sound holes and bridge of an upright bass. The minutes carry
// heavy nibs and fine hooks. The sound holes are cut much more open so they
// still speak at 11 x 17. No text or note glyphs from a system font.
import { ease, progress } from '../js/kit.js';
import { path, ink, trace, beat, wave } from './_ink.js';

// 24 x 36. The crescents of weight go to opposite sides of a figure
// eight. Ball terminals and the tilted stress come from a bass scroll.
const SOLO = [
  'M14 0 C32 0 25 36 10 36 C-8 36 -1 0 14 0 Z M14 3 C8 3 4 33 10 33 C16 33 21 3 14 3 Z',
  'M2 10 C9 9 5 0 19 0 L13 28 Q12 33 20 32 L19 35 0 36 0 33 Q5 32 6 28 L11 6 Q6 13 2 13 Z',
  'M0 33 C3 23 20 17 17 7 Q16 1 9 4 C16 14 -2 16 2 7 C7 -4 25 -2 24 9 C23 19 8 20 5 29 C13 24 20 34 24 25 L25 26 C22 43 9 31 0 36 Z',
  'M3 9 Q7 -4 23 1 L24 4 14 15 C32 17 21 39 6 36 C-4 34 0 24 5 26 Q10 27 6 33 C17 36 20 14 8 19 L7 17 17 7 Q8 4 5 11 Z',
  'M20 0 L15 22 Q21 23 23 18 L25 19 Q24 26 15 26 C13 31 19 31 16 35 L5 36 Q8 33 9 26 L0 26 0 22 17 0 Z M10 22 L13 10 4 22 Z',
  'M5 0 C12 4 20 2 24 0 C22 7 17 10 7 7 L5 16 C24 4 29 29 14 35 C5 39 -4 33 1 27 C5 22 10 29 5 33 C18 37 21 9 4 20 L1 19 Z',
  'M22 7 C16 12 14 5 18 3 Q10 4 8 17 C27 6 27 35 11 36 C-7 38 -1 3 16 0 C22 -1 26 4 22 7 Z M10 33 C15 33 19 16 13 17 C7 17 4 33 10 33 Z',
  'M0 10 Q2 -2 10 0 Q21 4 24 0 L25 3 C16 16 12 24 12 32 C12 39 1 37 4 29 C6 23 14 12 19 7 Q5 3 2 11 Z',
  'M8 15 C-3 5 17 -6 23 4 Q28 11 17 17 C31 30 10 42 2 33 Q-4 24 8 15 Z M15 15 C23 10 21 1 14 3 C8 4 8 9 15 15 Z M9 18 C-1 31 9 38 15 31 Q20 26 9 18 Z',
  'M2 29 C8 24 10 31 6 33 Q14 32 16 19 C-3 30 -3 1 13 0 C31 -2 25 33 8 36 C2 37 -2 32 2 29 Z M14 3 C9 3 5 20 11 19 C17 19 20 3 14 3 Z',
].map(path);
const HOLES = [
  'M6 0 C15 0 13 18 5 18 C-3 18 -1 0 6 0 Z M6 2 C4 2 2 16 5 16 C8 16 10 2 6 2 Z',
  'M0 6 L7 0 10 0 7 15 10 16 10 18 0 18 0 16 3 15 6 4 1 7 Z',
  'M1 6 Q2 -1 8 0 C19 3 5 12 4 14 Q8 16 11 13 Q11 20 0 18 C0 12 11 8 7 3 Q5 1 3 6 Z',
  'M0 5 Q3 -1 12 0 L12 2 7 7 Q12 7 12 12 C12 19 0 21 0 14 C5 20 12 10 3 10 L3 8 8 4 Q4 3 1 6 Z',
  'M11 0 L9 11 12 11 12 14 9 14 9 18 4 18 5 14 0 14 0 11 8 0 Z M6 11 L7 6 3 11 Z',
  'M2 0 Q8 1 12 0 Q11 5 4 4 L3 7 Q12 4 12 11 Q11 20 1 18 L0 15 Q8 18 8 11 Q8 8 1 10 Z',
  'M11 0 Q5 0 4 8 C15 1 13 18 6 18 Q0 18 0 12 Q0 1 11 0 Z M6 16 C8 16 10 9 7 9 Q4 9 4 13 Q4 16 6 16 Z',
  'M0 5 Q1 0 6 0 L12 0 12 2 Q6 11 6 18 L1 18 Q3 10 9 4 Q3 3 0 5 Z',
  'M4 8 C-4 2 12 -5 12 5 L9 9 C17 16 1 23 0 14 Q0 11 4 8 Z M7 7 C12 2 4 0 4 4 Z M5 10 C0 16 9 18 8 13 Z',
  'M1 18 Q7 17 8 10 C-3 17 -1 0 6 0 Q12 0 12 6 Q12 17 1 18 Z M6 2 C4 2 2 9 5 9 Q8 9 8 5 Q8 2 6 2 Z',
].map(path);

const BOUT = path('M-1 11 C-13 12 -19 13 -16 20 C-13 26 -21 26 -24 34 C-31 45 -24 55 0 55 C24 55 31 45 24 34 C21 26 13 26 16 20 C19 13 13 12 -1 11 Z');
const EDGE = path('M-4 13 Q-19 13 -14 23 M-23 36 Q-28 51 -9 53 M15 24 Q16 27 17.5 28');
const SCROLL = path('M-3 19 L-2 7 C-9 3 -4 -1 0 0 Q6 0 3 8 L2 19 Z M-2 4 Q0 1 2 4 L0 6 Z');
const BRIDGE = path('M-4 53 Q-1 47 -3 43 L3 43 Q1 47 4 53 Z M-1 45 L1 45 0 50 Z');

function bass(g, t, text, turn, accent) {
  const x = 30.5 + 1.8 * wave(t, 15) + 2.7 * wave(t, 40);
  const y = 4 + 2 * wave(t, 6);
  const lean = .085 * wave(t, 4) - .21 * accent;
  // At the hour the player twirls the instrument about its end pin.
  const yaw = Math.cos(turn * Math.PI / 2);
  const P = (u, v) => {
    const k = 140 / (140 + u * Math.sin(turn * Math.PI / 2));
    return [x + (55 - v) * lean + u * yaw * k * .965, y + 31 + (v - 31) * k];
  };
  const rim = 4 * Math.sin(turn * Math.PI / 2);
  if (Math.abs(rim) > .7) {
    trace(g, BOUT, (u, v) => {
      const [a, b] = P(u, v);
      return [a + rim, b];
    });
    ink(g, BOUT, P, 0);
  }
  trace(g, BOUT, P, 1.7);
  trace(g, EDGE, P);
  for (const a of [-5, 4]) {
    const [u, v] = P(a, 7);
    g.vline(u, v, 4);
    g.line(...P(a, 9), ...P(0, 9));
  }
  ink(g, SCROLL, P);
  ink(g, BRIDGE, P);
  g.line(...P(0, 54), x, 64);
  if (yaw > .04) for (let i = 0; i < 2; i++) {
    ink(g, HOLES[text[i]], (u, v) => P(u * .92 + 6 + (i - 1) * 23.1, v + 31));
  }
  // The pluck travels down the strings and is lost at the bridge.
  for (let i = -1; i <= 1; i++) {
    const a = P(i, 8), b = P(i * 2.8, 44);
    const d = wave(t, .2) * Math.exp(-(t % 1) * 5);
    const m = P((i * 2.1 + 1.8 * d), 26);
    g.line(...a, ...m).line(...m, ...b);
  }
}

function notes(g, t, kick) {
  for (let i = 0; i < 3; i++) {
    const v = (t / 3 + i / 3) % 1;
    const x = 45 + 92 * v, y = 59 + wave(t, 3, i * 2.4) * 2 - 3 * kick;
    if (x > 60) {
      g.fillEllipse(x, y, 3, 2);
      g.line(x + 2, y, x + 2, y - 6).line(x + 2, y - 6, x + 6, y - 3);
    }
  }
}

export default {
  name: 'Blue Hour',
  blurb: 'A double bass with the hour for sound holes. A pluck on each second, a slide into a new pair of curls each minute and a spin on the end pin at the hour.',
  module: '096-128x64', colour: 'yellow', bus: 'spi10', fps: 60,
  frame(g, { fields: f, night, oled }) {
    const { t, tau, hour } = beat(f);
    const accent = hour ? ease.inOutQuad(1 - progress(Math.abs(tau), .4, 2)) : 0;
    const damp = ease.inOutCubic(1 - progress(Math.abs(tau), 0, .93));
    bass(g, t, f.hh, hour ? (tau < 0 ? damp : -damp) : 0, accent);
    const beatY = Math.sin(Math.PI * (t % 1)) * 1.8;
    const hooks = [];
    const morph = ease.inOutQuad(progress(damp, .3, .95));
    for (let j = 0; j < 2; j++) {
      const x = 64 + j * 32 + 2.2 * wave(t, 6, j);
      const y = 6.5 + 2.8 * wave(t, 4, j * 2.7) + beatY;
      const tip = (u, v) => {
        const a = 1 - damp;
        const p = u - 12, q = v - 18;
        return [x + u + 1.1 * wave(t, 2, v / 18), y + 17 + (q + p * .12 * wave(t, 2, j)) * a + damp * 2 * wave(t, .3, u * .28)];
      };
      if (morph < .995) ink(g, SOLO[f.mm[j]], tip);
      // The compressed curls become a beamed pair at the change.
      const [a, b] = tip(11, 18);
      const cx = a + 6 * morph, cy = b - 18 * morph;
      hooks.push([cx, cy]);
      if (morph > .01) {
        g.fillEllipse(a, b, 8 * morph, 5.7 * morph);
        g.thickLine(cx, b, cx, cy, morph * 3);
      }
    }
    if (morph > .72) g.thickLine(...hooks[0], ...hooks[1], 5 * progress(morph, .72, 1));
    notes(g, t, accent);
    oled.contrast(157 - 128 * night);
  },
};
