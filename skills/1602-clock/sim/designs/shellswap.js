// Three inverted brass cups. The middle one has a bouncing pea that keeps
// escaping. The two outside cups hold twice as much as they ought to.
// The seam between the display rows lets one cup pass behind another.
//
// Three repeated pieces of cup + four figures + one pea, even with all
// three lifted. While two cups are down we can afford the dealer's hand.

import { Stage } from '../js/kit.js';

const CUP = [
  [ 0,  0,  1,  3,  5,  7, 15,  0],
  [31, 31, 31, 31, 31,  0, 31,  0],
  [ 0,  0, 16, 24, 28, 28, 30,  0],
];
const FIGURES = [
  [14, 27, 25, 25, 25, 27, 14],
  [ 4, 12, 28, 12, 12, 12, 31],
  [14, 27,  3,  6, 12, 25, 31],
  [30,  3,  3, 14,  3, 27, 14],
  [ 6, 14, 22, 22, 31,  6,  7],
  [31, 24, 24, 30,  3, 27, 14],
  [14, 25, 24, 30, 27, 27, 14],
  [31, 19,  3,  6, 12, 12, 14],
  [14, 27, 27, 14, 27, 27, 14],
  [14, 27, 27, 15,  3, 19, 14],
];
const PEA = [14, 31, 23, 31, 14];
const HAND = [14, 14, 31, 29, 31, 22,  4,  4];
const SNAP = [14, 14, 31, 23, 31, 14,  2,  1];

function cup(st, x, row, settle) {
  for (const [j, side] of [0, 1, 1, 2].entries()) {
    const art = CUP[side];
    st.put(x + j, row, settle ? [0, ...art.slice(0, 7)] : art);
  }
}

// The pea squashes at the bottom of a hop. The figures curl into two
// matching peas just before the cup comes down.
function pea(hop) {
  const y = [3, 1, 0, 0, 1, 3][hop % 6];
  if (y === 3) return [0, 0, 0, 0, 14, 31, 27, 14];
  return Array.from({ length: 8 }, (_, r) => PEA[r - y] ?? 0);
}

function reveal(st, x, digits, step) {
  for (let i = 0; i < 2; i++) {
    const glyph = step === 0 ? pea(5)
      : step === 1 ? [0, 14, 31, 23, 31, 31, 14, 0]
      : [0, ...FIGURES[digits[i]]];
    st.put(x + 1 + i, 1, glyph);
  }
}

function idle(st, beat, f, k, hour, midnight) {
  const bounce = beat % 10;
  const low = bounce === 1 || bounce === 2;
  cup(st, 0, 0, low);
  cup(st, 12, 0, low);
  reveal(st, 0, f.hh, 2);
  reveal(st, 12, f.mm, 2);

  if (hour && k > 6 && k < 22) {
    // The pea has a twin. On the stroke of midnight they multiply.
    cup(st, 6, 0, low);
    for (let x = midnight ? 5 : 7; x <= (midnight ? 10 : 8); x++) {
      st.put(x, 1, pea(beat));
    }
    return;
  }
  // The pea lives between the two numbers. Now and then the middle cup
  // tries to catch it, misses and slides along after it.
  const tick = (beat + 8) % 30;
  const lane = tick < 15 ? tick : 29 - tick;
  const down = (tick >= 4 && tick <= 7) || (tick >= 14 && tick <= 17);
  let x = 4 + Math.floor(lane / 2);
  // Line up with the cup for the exchange, then escape out of the side.
  if (k >= -9 && k < 0) x = 14 + k;
  if (k > 0 && k <= 9) x = Math.min(10, k + 2);
  const center = x < 6 ? 5 : x > 9 ? 7 : 6;
  cup(st, center, down ? 1 : 0, low);
  if (!down || x < center || x > center + 3) st.put(x, 1, pea(beat));
  else st.put(center + 1, 0, beat % 2 ? HAND : SNAP);
}

// Exchange the cups at a and a+6. For the crossover one slides on the
// tabletop, the other is lifted high enough that we see the back rim.
function pass(st, a, dx, low) {
  cup(st, a + dx, 1, low);
  cup(st, a + 6 - dx, dx > 1 && dx < 5 ? 0 : 1, low);
  if (dx < 2 || dx > 4) {
    st.put(a + dx + 1, 0, HAND);
    st.put(a + 8 - dx, 0, HAND);
  }
}

function trick(st, f, k, hour) {
  const d = Math.abs(k);
  if (d >= 4) {
    cup(st, 0, 0, d === 4);
    cup(st, 12, 0, d === 4);
    reveal(st, 0, f.hh, hour ? d - 4 : 2);
    reveal(st, 12, f.mm, d - 4);
    if (d === 6) {
      cup(st, 6, 0, false);
      st.put(8, 1, pea(0));
    } else {
      cup(st, 6, 1, d === 4);
      st.put(7, 0, HAND);
    }
    return;
  }
  if (!hour) {
    cup(st, 0, 0, d % 2 === 1);
    reveal(st, 0, f.hh, 2);
    pass(st, 6, k + 3, d % 2 === 1);
  } else if (k <= 0) {
    pass(st, 0, 2 * (k + 3), d % 2 === 1);
    cup(st, 12, 1, d % 2 === 1);
    st.put(13, 0, HAND);
  } else {
    cup(st, 0, 1, d % 2 === 1);
    st.put(2, 0, HAND);
    pass(st, 6, 2 * k, d % 2 === 1);
  }
}

export default {
  name: 'Shell Swap',
  blurb: 'Follow the pea. A street magician shuffles three brass cups, lifts the new minute and pulls a double switch on the hour.',
  bus: 'i2c100', panel: 'blue', fps: 5,

  frame(lcd, api, { fields: f }) {
    const st = new Stage(lcd);
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const k = beat < 150 ? beat : beat - 300;
    const hour = f.m === (k < 0 ? 59 : 0);
    const midnight = hour && f.h === (k < 0 ? 23 : 0);
    if (Math.abs(k) <= 6) trick(st, f, k, hour);
    else idle(st, beat, f, k, hour, midnight);
    st.draw();
  },
};
