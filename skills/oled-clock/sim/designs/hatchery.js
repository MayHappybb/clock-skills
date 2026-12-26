// Hatchery. The hour is a pair of wing feathers. The minutes are two
// speckled eggs with a designed fracture line through the middle. The
// upper and lower pieces move independently, including their shell marks.
// On a carry both eggs hatch. On the hour the hen joins in with a flap.
import { ease, progress, sprite } from '../js/kit.js';
import { path, ink, trace, beat, wave } from './_ink.js';

// Broad, bottom-heavy egg letterforms. The pointed upper bowl, little
// beaks at the ends, and flattened feet echo the silhouette of the shell.
const EGGS = [
  'M9 0 C15 0 18 10 18 17 C18 30 0 30 0 17 C0 10 3 0 9 0 Z M9 5 C7 5 5 14 5 17 C5 23 13 23 13 17 C13 14 11 5 9 5 Z',
  'M1 10 Q4 0 11 0 L12 18 Q12 22 17 21 L17 26 1 26 1 21 Q6 22 6 19 L6 8 Q4 10 1 10 Z',
  'M0 10 C2 -5 18 -2 18 8 Q18 14 6 21 Q14 22 17 19 L18 24 Q15 27 0 26 C0 15 13 14 13 8 Q9 0 5 10 L3 8 Z',
  'M1 9 C4 -6 24 1 14 12 C25 21 8 34 0 22 L3 18 C10 27 19 15 6 15 L6 11 C18 8 9 0 5 9 L3 7 Z',
  'M12 0 L15 0 15 15 18 15 18 20 15 20 15 26 10 26 10 20 0 20 Q-1 13 12 0 Z M10 8 L5 15 10 15 Z',
  'M4 0 L15 0 16 5 8 5 7 10 C21 7 22 26 10 26 Q3 26 0 21 L4 18 Q10 25 13 19 Q15 13 1 16 Z',
  'M14 0 Q8 6 6 11 C20 6 22 26 9 26 C-7 26 0 2 14 0 Z M9 14 C4 14 4 22 9 22 C14 22 14 14 9 14 Z',
  'M2 1 L15 0 17 5 Q10 16 10 26 L4 26 Q5 14 12 5 L1 7 Z',
  'M4 11 Q-1 4 9 0 Q19 4 14 11 C26 30 -8 30 4 11 Z M9 4 Q3 10 9 10 Q15 10 9 4 Z M9 14 C3 14 3 22 9 22 C15 22 15 14 9 14 Z',
  'M3 26 Q10 21 12 15 C-6 20 -1 0 9 0 C24 0 19 26 3 26 Z M9 4 C4 4 4 12 9 12 C14 12 14 4 9 4 Z',
].map(path);
const SHELL = path('M0 -22 C-8 -22 -15 -6 -15 3 C-15 24 15 24 15 3 C15 -6 8 -22 0 -22 Z');
const HEN = path('M5 31 Q-1 25 0 15 Q7 18 8 19 Q6 13 8 10 Q14 13 19 19 Q29 10 41 15 Q41 1 53 3 Q65 4 60 24 Q61 50 34 49 Q9 51 5 31 Z');
const WING = path('M5 15 Q21 9 31 13 Q49 15 44 31 Q43 43 29 43 Q12 43 7 38 L12 37 Q4 34 4 28 L9 27 Q4 23 5 15 Z');
const CREST = path('M42 5 Q36 -1 41 -2 Q44 -3 46 0 C44 -7 51 -8 52 -1 C59 -8 62 0 57 3 Q51 0 42 5 Z');
const CHICK = sprite([
  '......##.#.......',
  '.......##........',
  '.....######......',
  '...##########....',
  '..############...',
  '.###..####..###..',
  '.###..####..###..',
  '.######..######..',
  '.#####....#####..',
  '.##############..',
  '..############...',
  '...##########....',
  '..############...',
]);

function hen(g, x, y, hh, t, flap, peck) {
  const body = (a, b) => {
    // The neck and head dip, the legs stay planted.
    const w = progress(a, 34, 52) * progress(32 - b, 1, 28);
    return [x + a * .915 + 1.5 * peck * w, y + b + 4 * peck * w];
  };
  for (const a of [20, 39]) {
    g.thickLine(...body(a, 46), x + a - 2, y + 53, 2.2);
    g.hline(x + a - 4, y + 53, 8);
  }
  trace(g, HEN, body, 1.9);
  // The comb bobs in its own time, distributing its brightest patch.
  ink(g, CREST, (a, b) => body(a + (4 - b) * .4 * wave(t, 4), b + 1.7 * wave(t, 3, 1.8)));
  const [ex, ey] = body(53, 12);
  if (t % 4 < .16 || flap > .4) g.line(ex - 2, ey, ex + 2, ey);
  else g.fillCircle(ex, ey, 3).fillCircle(ex + .4, ey + .4, 1.25, 0);
  const [bx, by] = body(59, 15);
  g.fillPolygon([[bx, by - 3], [bx + 6, by + 1 - 4 * flap], [bx, by + 1]]);
  g.line(bx, by + 1, bx + 5, by + 2 + 3 * flap);
  g.fillEllipse(bx - 2, by + 7, 2.5, 4);
  // Two rows of breast feathers emerge when the wing is lifted.
  for (const [a, b] of [[19, 25], [29, 24], [24, 31], [34, 30]]) {
    g.line(x + a, y + b, x + a + 3, y + b + 2).line(x + a + 3, y + b + 2, x + a + 5, y + b - 1);
  }
  const lift = 1.3 * wave(t, 3);
  const W = (a, b) => {
    const k = (44 - a) / 44;
    return [x + a, y + 10 + (b - 10) * (1 - flap) + k * (lift - 13 * flap)];
  };
  ink(g, WING, W, 0);
  trace(g, WING, W, 1.3);
  for (let i = 0; i < 2; i++)
    ink(g, EGGS[hh[i]], (a, b) => W(12.7 + 14.15 * i + .704 * a, 17 + b * .715));
}

function hatch(g, x, y, digit, open, t, side) {
  // At open=0 the two halves mate. Open the serrated lip a little at
  // a time from the centre, just ahead of the beak.
  if (open > .08) {
    const cy = y + 6 - open * (11 + 1.5 * wave(t, .5, side));
    g.fillEllipse(x, cy + 9, 9, 8);
    g.blit(CHICK, x - 8, cy - 6);
    for (const d of [-1, 1]) {
      const dy = 2 + 5 * wave(t, .2, side);
      g.thickLine(x + 6 * d, cy + 4, x + 12 * d, cy + dy, 3);
    }
  }
  for (const dir of [-1, 1]) {
    const dy = dir < 0 ? -16 * open : 4 * open;
    const shell = (a, b) => [x + .925 * a, y + b + dy];
    const tilt = dir < 0 ? -.65 * open : .75 * open;
    // Draw a whole half off the same stencil. The lip folds up over the
    // inscription; the back of the shell seen during a hatch is unmarked.
    const edge = y + dy;
    const clipY = Math.round(dir < 0 ? edge - 22 : edge);
    g.clip(x - 15, clipY, 31, dir < 0 ? 22 : 19);
    ink(g, SHELL, shell, 0);
    trace(g, SHELL, shell, 1.7);
    if (open < .94) ink(g, EGGS[digit], (a, b) => shell(a - 9, (b - 14.5) * .95 * (1 - open)));
    g.unclip();
    if (open > .01) for (let a = 0; a < 6; a++) {
      const gap = progress(open, .01, .13);
      const px = x + (a - 3) * 4.6 * gap;
      g.line(px, edge + tilt, px + 2.3 * gap, edge + tilt + 3 * open)
        .line(px + 2.3 * gap, edge + tilt + 3 * open, px + 4.6 * gap, edge + tilt);
    }
  }
}

export default {
  name: 'Hatchery',
  blurb: 'The hen wears the hour on her wing. A chick hatches from each changing minute egg. Both hatch together on a carry, and the hen flaps on the hour.',
  module: '096-128x64', colour: 'white', bus: 'spi10', fps: 60,
  frame(g, { fields: f, oled, night }) {
    const { t, tau, hour } = beat(f);
    const turn = ease.inOutCubic(1 - progress(Math.abs(tau), .18, .88));
    const flap = hour ? ease.inOutQuad(1 - progress(Math.abs(tau), .06, .95)) : 0;
    const x = 1.7 * wave(t, 20);
    const peck = Math.max(0, wave(t, 3)) ** 6;
    hen(g, 2 + x, 7.7 + 1.65 * wave(t, 6), f.hh, t, flap, peck);
    const carry = f.m % 10 === (tau < 0 ? 9 : 0);
    for (let i = 0; i < 2; i++) {
      const cx = 78 + 32 * i + x + 1.3 * wave(t, 3, i);
      const cy = 39 + 2.35 * wave(t, 4, i * 1.3);
      const open = i || carry ? turn : 0;
      hatch(g, cx, cy, f.mm[i], open, t, i);
    }
    for (let j = 0; j < 7; j++) {
      const u = 60 + 9 * j + x, v = 56 + 2.6 * wave(t, 4, j / 5);
      g.line(u, v, u + 13, v + 4).line(u + 13, v + 4, u + 19, v + 2);
    }
    oled.contrast(153 - night * 122);
  },
};
