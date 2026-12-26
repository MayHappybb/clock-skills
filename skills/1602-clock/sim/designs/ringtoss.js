// Four brass ducks are the pegs. Two shared flanks make all four oval
// targets, and all the necks use one tile. The spare tile is a whole
// flying hoop, or a hoop and the neck it currently encircles.
import { Stage } from '../js/kit.js';

// Round counters and a curled terminal to echo the turned brass rim.
const MEDAL = [
  [14, 25, 25, 25, 14], [4, 12, 4, 4, 14],
  [14, 17, 6, 12, 31], [30, 1, 6, 1, 30],
  [9, 17, 31, 3, 3], [31, 16, 30, 3, 30],
  [14, 24, 30, 19, 14], [31, 17, 2, 6, 12],
  [14, 19, 14, 25, 14], [14, 25, 15, 3, 14],
];
const FRONT = [
  '##...',
  '..##.',
  '...##',
  '...##',
  '...##',
  '..##.',
  '.##..',
  '#....',
];
const TAIL = [
  '...##',
  '#.#..',
  '###..',
  '###..',
  '.##..',
  '..##.',
  '...##',
  '....#',
];
const DUCK = [0, 12, 30, 23, 28, 12, 12, 31];
const PEEP = [0, 0, 12, 30, 23, 28, 12, 31];
const DIP = [0, 0, 0, 12, 28, 23, 28, 31];
const READY = [0, 0, 12, 30, 23, 28, 14, 31];
const RAISE = [14, 17, 14, 0, 12, 23, 28, 31];
const CROWN = [0, 14, 17, 14, 12, 23, 28, 31];
const WINK = [12, 30, 31, 28, 14, 17, 14, 31];
const COLLAR = [12, 30, 23, 28, 14, 17, 14, 31];
const HOOP = [
  [14, 17, 14],
  [7, 9, 18, 28],
  [2, 5, 10, 20, 8],
  [28, 18, 9, 7],
];

// Fifteen passes in a minute. The long diagonal skips the middle two
// ducks and uses every available step on its way across the sheet.
const PEG = [1, 5, 10, 14];
const CATCH = [3, 2, 1, 0, 1, 2, 3, 0, 2, 1, 0, 1, 2, 1, 2, 3];

function hoop(st, x, y, pitch, head) {
  const rows = PEG.includes(x) ? [...head] : Array(8).fill(0);
  for (const [k, bits] of HOOP[pitch].entries()) {
    const r = k + y;
    if (r >= 0 && r < 8) rows[r] |= bits;
  }
  st.put(x, 0, rows);
}

function medal(st, i, n, dip) {
  const tile = Array(8).fill(0);
  tile.splice(1 + dip, 5, ...MEDAL[n]);
  tile[7] = dip ? 0 : 31;
  st.put(PEG[i], 1, tile);
}

export default {
  name: 'Brass Ducks',
  blurb: 'Read the brass ducks in pairs, hours then minutes. The hoop catches the new minute by the neck and splits into four for a clean sweep on the hour.',
  bus: 'i2c100', panel: 'amber', fps: 5,

  frame(lcd, api, { fields: f }) {
    const st = new Stage(lcd);
    const n = f.s * 5 + Math.floor(f.ms / 200);
    const t = n > 280 ? n - 300 : n;
    const beat = Math.floor(n / 20), k = n % 20;
    const from = CATCH[beat], to = CATCH[beat + 1];
    const x0 = PEG[from], x1 = PEG[to];
    const launch = 19 - Math.max(7, Math.abs(x1 - x0));
    const m = t < 0 ? (f.m + 1) % 60 : f.m;
    const prize = m === 0 && t >= -12 && t < 6;
    const pair = m % 10 === 0 && t >= -5 && t < 5;
    const caught = i => k < 5 && (i === from || prize || (pair && i >= 2));
    const head = k === 1 || k === 3 ? PEEP : k >= launch ? DIP : k === 7 ? READY : DUCK;

    // A common twitch for the tails and a private pivot for each medal.
    const tail = [...TAIL];
    if (n % 5 < 2) { tail[0] = '#..##'; tail[1] = '###..'; }
    for (let i = 0; i < 4; ++i) {
      st.put(PEG[i] - 1, 1, tail).put(PEG[i] + 1, 1, FRONT);
      st.put(PEG[i], 0, head);
      const dip = caught(i) && k < 2 ? 1 : 0;
      medal(st, i, (f.hh + f.mm)[i], dip);
    }

    if (prize && t < -5) {
      // The last high toss bursts over the middle of the stand.
      if (t < -9) hoop(st, 10 - (t + 12), -t - 10, 0, head);
      else {
        for (const x of [3, 7, 8, 12]) {
          st.text(x, 0, t % 2 ? '*' : '+');
          if (x === 7 || x === 8) st.text(x, 1, '*');
        }
      }
    } else if (pair && t < 0) {
      // Carry tosses travel in formation, so the two or four hoops are
      // still a single tile, even when all four digits are different.
      for (let i = prize ? 0 : 2; i < 4; ++i) {
        if (t < -3) hoop(st, PEG[i] + (i % 2 ? -1 : 1), 0, t === -5 ? 1 : 0, head);
        else st.put(PEG[i], 0, t === -1 ? CROWN : RAISE);
      }
    } else if (k < launch) {
      for (let i = 0; i < 4; ++i) {
        if (i !== from && !caught(i)) continue;
        if (k < launch - 2) st.put(PEG[i], 0, k === 1 || k === 6 ? WINK : COLLAR);
        else st.put(PEG[i], 0, k === launch - 1 ? CROWN : WINK);
      }
    } else {
      const u = (k - launch) / (19 - launch);
      const x = Math.round(x0 + (x1 - x0) * u);
      const y = Math.round(2 * (2 * u - 1) ** 2);
      if (x === x0 || x === x1) st.put(x, 0, k === 19 ? CROWN : RAISE);
      else hoop(st, x, y, k % 4, head);
    }
    if (prize && t >= 0) {
      for (const x of [3, 7, 8, 12]) {
        st.text(x, (t + x) % 2, t % 2 ? '*' : '+');
      }
    }
    st.draw();
  },
};
