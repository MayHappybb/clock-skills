// A knight gallops between two keeps. Both portcullises have their
// numbers wrought into the grille itself. The tower and the lintel
// repeat four times, leaving two tiles for rider and horse.

import { Stage, clamp } from '../js/kit.js';

const TOWER = [21, 21, 31, 31, 27, 27, 31, 31];
const LINTEL = [0, 0, 0, 21, 31, 31, 17, 0];

// Small spurs on the foot of each stroke are the tips of the grille.
// Cut them into the figure so they rise with it and never float loose.
const IRON = [
  [14, 27, 27, 27, 27, 27, 14, 10],
  [ 6, 14, 30,  6,  6,  6, 31, 10],
  [30,  3,  3, 14, 24, 24, 31, 10],
  [30,  3,  3, 14,  3,  3, 30, 10],
  [27, 27, 27, 31,  3,  3,  3,  2],
  [31, 24, 24, 30,  3,  3, 30, 10],
  [14, 24, 24, 30, 27, 27, 14, 10],
  [31,  3,  6,  6, 12, 12, 12,  8],
  [14, 27, 27, 14, 27, 27, 14, 10],
  [14, 27, 27, 15,  3,  3, 14, 10],
];

const BARS = [21, 21, 31, 21, 21, 21, 31, 21];

function keep(st, x, digits, drop) {
  for (let j = 0; j < 4; j++) {
    if (j === 0 || j === 3) {
      st.put(x + j, 0, TOWER).put(x + j, 1, 0xff);
    } else {
      st.put(x + j, 0, LINTEL);
      // The barred part descends from the lintel, pushing the numeral
      // off the bottom of the glass. It winds up with a fresh number.
      const grille = [...BARS, ...IRON[digits[j - 1]]];
      st.put(x + j, 1, grille.slice(8 - drop, 16 - drop));
    }
  }
}

function reverse(bits) {
  return ((bits & 1) << 4) | ((bits & 2) << 2) | (bits & 4) |
    ((bits & 8) >> 2) | ((bits & 16) >> 4);
}

// The picket has a swept plume, a visor and a long lance. Its mount
// changes lead between strides, lifting the forefeet to check at the wall.
function horse(st, x, right, beat, rear) {
  const legs = [[10, 17], [6, 4], [5, 10], [10, 8]];
  const hind = legs[beat % 4];
  const fore = legs[(beat + 2) % 4];
  const rider = [ 6,  7,  5,  7, 23, 15, ...hind];
  const head = rear ? [10, 31, 27, 30, 28, 30,  2,  0] :
    [ 0, 10, 15, 29, 31, 24, ...fore];
  st.put(x, 1, right ? rider : head.map(reverse));
  st.put(x + 1, 1, right ? head : rider.map(reverse));
  const tip = right ? x + 2 : x - 1;
  if (!rear && tip >= 4 && tip <= 11) st.put(tip, 1, right ? 0x7e : 0x7f);
}

function patrol(st, beat) {
  // The guard starts and finishes the patrol at the west gate.
  const progress = clamp((beat - 10) / 280, 0, 1);
  const step = Math.floor(144 * progress + 3 * Math.sin(Math.PI * progress)) % 16;
  const right = step < 8;
  const ahead = step % 8;
  const x = right ? 4 + Math.min(5, ahead) : 10 - Math.min(5, ahead);
  horse(st, x, right, beat, ahead >= 6);
  // A cheeky answering volley from the opposite battlement.
  if (ahead < 6) st.put(right ? 11 - ahead : 4 + ahead, 0, right ? 0x7f : 0x7e);
  else st.put(right ? 10 : 5, 0, ahead === 6 ? 0x2a : 0xdf);
}

function sortie(st, k, beat) {
  // The grille slams down at the horse's nose. One step back on the
  // haunches, a startled turn, and the charge becomes a retreat.
  const d = Math.abs(k);
  const x = d <= 3 ? (k === 0 || k === 1 ? 9 : 10) : 14 - d;
  horse(st, x, k < 2, beat, d < 4);
  if (d <= 2) {
    const spark = d === 1 ? [0, 17, 10, 4, 10, 17, 0, 0]
                          : [0, 0, 4, 14, 4, 0, 0, 0];
    st.put(11 - (k > 0 ? 1 : 0), 0, spark);
  } else st.put(14 - d, 0, k < 0 ? 0x7e : 0x7f);
}

function siege(st, k, beat, midnight) {
  // The whole guard sallies out in two ranks. The tips of the pikes
  // meet exactly as the gates fall. A flare sends the two sides home.
  const d = Math.abs(k);
  const x = clamp(9 - Math.ceil(d / 2), 5, 7);
  const guard = [14, 31, 21, 14, 31, 14, 10, beat % 2 ? 17 : 10];
  for (let j = 4; j < x; j++) {
    st.put(j, 1, guard).put(15 - j, 1, guard);
  }
  st.put(x, 1, 0x7e).put(15 - x, 1, 0x7f);
  if (d > 2) {
    const arrow = Math.min(3, d - 3);
    st.put(7 - arrow, 0, k < 0 ? 0x7e : 0x7f);
    st.put(8 + arrow, 0, k < 0 ? 0x7f : 0x7e);
  } else {
    const flare = midnight ? [21, 14, 31, 14, 21, 0, 0, 0] : 0x2a;
    for (let j = 0; j <= Math.min(2, 3 - d); j++) {
      st.put(7 - j - d, 0, flare).put(8 + j + d, 0, flare);
    }
    if (d <= 1) {
      const flag = [30, beat % 2 ? 28 : 31, 16, 21, 31, 31, 17, 0];
      st.put(1, 0, flag).put(14, 0, flag.map(reverse));
    }
  }
}

export default {
  name: 'Portcullis',
  blurb: 'A knight races the minute gate. It slams shut, he wheels back for another try, and both garrisons charge on the hour.',
  bus: 'i2c100', panel: 'gray', fps: 5,

  frame(lcd, api, { fields: f }) {
    const st = new Stage(lcd);
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const k = beat < 150 ? beat : beat - 300;
    const hour = f.m === (k < 0 ? 59 : 0);
    const midnight = hour && f.h === (k < 0 ? 23 : 0);
    const d = Math.abs(k);
    const drop = [8, 8, 8, 5, 2][d] ?? 0;
    keep(st, 0, f.hh, hour ? drop : 0);
    keep(st, 12, f.mm, drop);
    if (hour && d <= 8) siege(st, k, beat, midnight);
    else if (!hour && d <= 10) sortie(st, k, beat);
    else patrol(st, beat);
    st.draw();
  },
};
