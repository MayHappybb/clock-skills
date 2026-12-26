// Each figure comes off a real grid. The same little waffle pockets
// line up along a stroke and across both display rows. The fork waits in
// the gutter. The hot plates descend on the changing moulds only.

import { Stage } from '../js/kit.js';

// A double row of pockets, a lip, a lip with a crossbar and a heel.
// The space between neighbouring five-dot blocks is a deep cut.
const BATTER = {
  W: [31, 21, 31, 21, 21, 31, 21, 31],
  T: [31, 21, 31,  0,  0,  0,  0,  0],
  H: [31, 21, 31,  0,  0, 31, 21, 31],
  B: [ 0,  0,  0,  0,  0, 31, 21, 31],
};
const MOULDS = [
  ['WTW', 'WBW'], ['TW ', 'BWB'], ['HHW', 'WBB'], ['HHW', 'BBW'], ['WBW', '  W'],
  ['WHH', 'BBW'], ['WHH', 'WBW'], ['TTW', '  W'], ['WHW', 'WBW'], ['WHW', 'BBW'],
];
const LEFT = [0, 4, 9, 13];

function waffle(st, x, number, firstRow = 0) {
  for (let r = firstRow; r < 2; r++) {
    const pattern = MOULDS[number][r];
    for (let j = 0; j < 3; j++) {
      const part = BATTER[pattern[j]];
      if (part) st.put(x + j, r, part);
    }
  }
}

// Three long tines, a bowl, and a fat wooden handle.
function fork(st, x, beat, lift = null, bite = false) {
  const rise = lift ?? [0, 0, 1, 2, 2, 2, 1, 0][beat % 8];
  const tines = bite ? [31, 21, 31, 21, 21, 21] : [0, 0, 21, 21, 21, 21];
  const rows = [...tines, 31, 14, 4, 4, 4, 14, 14, 14, 14, 4];
  const art = Array.from({ length: 16 }, (_, y) => rows[y + rise] ?? 0);
  if (rise > -8) st.put(x, 0, art.slice(0, 8));
  st.put(x, 1, art.slice(8));
}

function steam(beat) {
  const curls = [2, 2, 4, 8, 8, 4, 0, 0, 0, 0];
  return Array.from({ length: 8 }, (_, y) => curls[(beat + y) % curls.length]);
}

function counter(st, beat) {
  fork(st, 7, beat);
  st.put(8, 0, steam(beat));
  // A breathing pat of butter drops a bead onto the iron.
  const y = beat % 10;
  const butter = [14, 31, 31, 14, 0, 0, 0, 0];
  if (y < 5) butter[3 + y] |= 4;
  st.put(8, 1, butter);
}

// The hinged lid first hides the crown, then squeezes the bottom half
// into the pan. Two tiles for the rim and handle, one for the bubbling
// pool and one for steam. The unchanged waffles keep their four tiles.
function press(st, x, number, stroke, beat) {
  if (stroke > 4) {
    waffle(st, x, number);
    return;
  }
  const side = stroke === 4 ? [31, 21, 31, 21, 31, 21, 31, 31]
    : stroke === 3 ? [0, 0,  0, 31, 21, 31, 31, 31]
    : [0, 0, 0, 0, 0, 31, 21, 31];
  const grip = stroke === 4 ? [31, 31, 17, 21, 17, 31, 31, 31]
    : stroke === 3 ? [0, 14, 10, 31, 31, 31, 31, 31]
    : [0, 0, 0, 14, 10, 31, 31, 31];
  for (let j = 0; j < 3; j++) st.put(x + j, 0, j === 1 ? grip : side);
  if (stroke > 2) {
    waffle(st, x, number, 1);
  } else {
    const hot = beat % 2;
    const pool = [31, 0, 14, hot ? 27 : 31, 31, 0, 31, 31];
    for (let j = 0; j < 3; j++) st.put(x + j, 1, stroke === 2 ? 0xff : pool);
  }
}

function serve(st, k, beat, last) {
  const reach = Math.abs(k);
  if (reach > 11) {
    counter(st, beat);
  } else if (reach >= 9) {
    // Dip below the counter and come back between the minute waffles.
    // Crossing the number on the glass would obscure an unchanged digit.
    fork(st, 8, beat, [-11, -6, -2][reach - 9]);
  } else if (reach >= 4) {
    const lift = [-10, -3, 0, -4, -10][reach - 4];
    const bite = k === -6 || k === -5;
    fork(st, 12, beat, lift, bite);
    if (bite) {
      const corner = BATTER[MOULDS[last][0][0]].slice();
      corner.splice(0, 3, 0, 0, 0);
      st.put(13, 0, corner);
    }
  } else {
    st.put(8, 0, steam(beat));
    st.put(12, 0, steam(beat));
    if (reach < 3) st.put(12, 1, 0xa5);
  }
}

function banquet(st, k, beat, midnight) {
  // On the hour a single table-sized lid covers all four. It shudders
  // against the expanding batter until both forks spring it open.
  const d = Math.abs(k);
  if (d <= 2) {
    const wave = steam(beat);
    const vent = [...wave.slice(0, 5), 31, 21, 31];
    const handle = [0, 0, 31, 16, 16, 31, 31, 31];
    const right = [0, 0, 31, 1, 1, 31, 31, 31];
    const top = [0, 0, 0, 0, 0, 31, 21, 31];
    const lower = [31, 0, 31, beat % 2 ? 27 : 21, 31, 0, 31, 31];
    for (let x = 0; x < 16; x++) {
      const plume = midnight ? [4, 21, 14, 21, 4, 31, 21, 31] : vent;
      st.put(x, 0, x === 7 ? handle : x === 8 ? right : x % 4 === 1 ? plume : top);
      st.put(x, 1, lower);
    }
  } else if (d <= 8) {
    for (const x of [3, 7, 8, 12]) {
      if (x === 7 || x === 8) fork(st, x, beat, d - 6);
      else if (d > 4) st.put(x, 0, steam(beat));
      else st.put(x, 0, 0xdf);
    }
  } else counter(st, beat);
}

export default {
  name: 'Waffle Iron',
  blurb: 'Four hot waffles tell the time. A fork steals a corner, the iron snaps shut, and the whole griddle fills with batter on the hour.',
  bus: 'i2c100', panel: 'amber', fps: 5,

  frame(lcd, api, { fields: f }) {
    const st = new Stage(lcd);
    const digits = f.hh + f.mm;
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const k = beat < 150 ? beat : beat - 300;
    const hour = f.m === (k < 0 ? 59 : 0);
    const midnight = hour && f.h === (k < 0 ? 23 : 0);
    const double = f.m % 10 === (k < 0 ? 9 : 0);
    const first = hour ? 0 : double ? 2 : 3;
    for (let i = 0; i < 4; i++) {
      if (i < first) waffle(st, LEFT[i], digits[i]);
      else press(st, LEFT[i], digits[i], Math.abs(k), beat);
    }
    if (hour) banquet(st, k, beat, midnight);
    else serve(st, k, beat, digits[3]);
    st.draw();
  },
};
