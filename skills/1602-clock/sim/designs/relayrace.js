// The two sprinters share four tiles. Whole extra teams can run in, and
// a runner leaving the track through the near edge of the display costs
// nothing. Draw their head and shoulders one character row lower.
// The other four tiles are the batons, with two racing figures on each.

import { Stage, clamp } from '../js/kit.js';

const sprite = art => art.trim().split(/\s+/)
  .map(s => parseInt(s.replaceAll('#', '1').replaceAll('.', '0'), 2));

const DRIVE = sprite(`
  .....###..
  .....####.
  .....##.#.
  ......##..
  ..#####...
  .##..##...
  ##..####..
  ....##.###
`);
const REACH = sprite(`
  ......###.
  .....#####
  ......##.#
  ......###.
  ....###...
  ...####...
  ..####.#..
  ##..##..##
`);
const CHEER = sprite(`
  #..####..#
  #..##.#..#
  ##.####.##
  .##.##.##.
  ..######..
  ....##....
  ....##....
  ....##....
`);
const STRIDE = [
  sprite(`
    ...###....
    ...####...
    ..##..###.
    .##....##.
    ##.....#..
    #.....##..
    #.....##..
    ......###.
  `),
  sprite(`
    ....##....
    ...###....
    ...###....
    .###.##...
    .#...##...
    .....##...
    .....##...
    .....####.
  `),
  sprite(`
    ...###....
    ...######.
    ...##..##.
    ..##...#..
    .##...##..
    ##....###.
    #.........
    ##........
  `),
  sprite(`
    ....##....
    ...####...
    ...##.##..
    ...##..##.
    ...##...#.
    .###....##
    .#......##
    ........##
  `),
];

// Trimmed corners, a forward lean and a nib on the 1. The last row of
// the tile is solid. It's the stick itself, right at the height of a hand.
const RACE = [
  [15, 27, 27, 27, 27, 30],
  [ 6, 14,  6,  6, 12, 30],
  [15,  3,  7, 12, 24, 31],
  [31,  3, 14,  3,  3, 30],
  [11, 27, 27, 31,  6,  6],
  [15, 24, 30,  3,  3, 30],
  [15, 24, 30, 27, 27, 14],
  [31,  3,  6, 12, 12, 24],
  [15, 27, 14, 27, 27, 30],
  [15, 27, 27, 15,  6, 28],
];

function pair(st, x, row, art) {
  st.put(x, row, art.map(bits => bits >> 5));
  st.put(x + 1, row, art.map(bits => bits & 31));
}

function runner(st, x, beat, reach, leaving, cheer) {
  const pose = reach || beat % 2 ? REACH : DRIVE;
  const body = cheer ? CHEER : pose;
  pair(st, x, leaving ? 1 : 0, body);
  if (!leaving) pair(st, x, 1, STRIDE[beat % 4]);
}

function baton(st, x, digits, rewind) {
  for (let i = 0; i < 2; i++) {
    const rows = RACE[digits[i]];
    const print = rewind === 1 ? [0, 0, 31, 21, 31, rows[5]]
      : rewind === 2 ? [0, 0, 0, 0, 14, 31] : rows;
    st.put(x + i, 0, [...print, 0, 31]);
  }
}

function handoff(st, left, digits, beat, k) {
  const d = Math.abs(k);
  const tracking = clamp(k - 5, 0, 4);
  const old = left - tracking;
  const next = old + 4 + clamp(-k - 5, 0, left ? 4 : 2);
  if (k <= 2) runner(st, old, beat, true, k >= 1, false);
  runner(st, next, beat, true, false, false);
  if (d > 2) {
    const carrier = k < 0 ? old : next;
    baton(st, carrier + 2, digits, clamp(5 - d, 0, 2));
  } else {
    // The runner reaches backwards. For a beat both have a grip, then
    // the new carrier swings the baton through to the forward hand.
    const x = old + 4 + k;
    for (let j = 0; j < 2; j++) {
      const strip = st.base(x + j, 0);
      strip[5 + Math.abs(k)] = 31;
      st.put(x + j, 0, strip);
    }
  }
}

function track(st, beat) {
  for (let x = 0; x < 16; x++) {
    const lane = (x + beat) % 5;
    if (lane < 2) st.text(x, 1, '_');
  }
}

export default {
  name: 'Relay Race',
  blurb: 'Two sprinters carry the time on their batons. Each minute the next runner reaches back for the pass. Both teams race the finish on the hour.',
  bus: 'i2c100', panel: 'green', fps: 5,

  frame(lcd, api, { fields: f }) {
    const st = new Stage(lcd);
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const k = beat < 150 ? beat : beat - 300;
    const hour = f.m === (k < 0 ? 59 : 0);
    const midnight = hour && f.h === (k < 0 ? 23 : 0);
    const change = Math.abs(k) <= 9;
    const rally = hour && k > 9 && k < 20;
    track(st, beat);
    for (let team = 0; team < 2; team++) {
      const start = 8 * team;
      const digits = team ? f.mm : f.hh;
      if (change && (team || hour)) {
        handoff(st, start, digits, beat, k);
      } else {
        const run = Math.round(1 + Math.sin((beat + team * 12) * Math.PI / 25));
        const x = start + (change || rally ? 0 : Math.min(run, Math.abs(k) - 9));
        runner(st, x, beat, change, false, rally);
        baton(st, x + 2, digits, 0);
        if (rally) {
          st.put(start + 5, 0, beat % 2 ? 0x2a : 0xdf);
          if (midnight) st.put(start + 7, 0, beat % 2 ? 0xdf : 0x2a);
        }
      }
    }
    st.draw();
  },
};
