// Each wrestler is a moving 2 x 2 window. Even upside down, his sash
// stays the right way up. The compact brush strokes leave the bottom two
// rows of his lower tiles free for the stamping feet.
import { Stage } from '../js/kit.js';

const MARK = [
  [14,27,27,27,14], [6,14,6,6,15], [30,3,14,24,31], [30,3,14,3,30],
  [19,19,31,3,3], [31,24,30,3,30], [15,24,30,27,14], [31,3,6,12,12],
  [14,27,14,27,14], [14,27,15,3,30],
];

// The near hand is on the right. The parting below the chin separates it
// from the sash. Ten ink columns with a missing dot down the middle.
const FACE = {
  glare: [
    '..###.....',
    '...#......',
    '.######...',
    '.##....#..',
    '.#..#.#.##',
    '.#......##',
    '###.##.###',
    '..........',
  ],
  blink: [
    '..........',
    '..###.....',
    '...#......',
    '.######...',
    '.##....###',
    '.#..#.#.##',
    '####...###',
    '..........',
  ],
  shove: [
    '..........',
    '...###....',
    '....#.....',
    '..######..',
    '..##....##',
    '.##..#.#.#',
    '####....##',
    '..........',
  ],
  reel: [
    '###.......',
    '.#........',
    '######..##',
    '##....#.##',
    '#..#.#..##',
    '.#.....##.',
    '.##.#####.',
    '..........',
  ],
  lift: [
    '..###.....',
    '...#....##',
    '.######.##',
    '.##....###',
    '.#..#.#.##',
    '.#......#.',
    '###.##.##.',
    '..........',
  ],
};
const FOOT = {
  brace: ['..........', '.##....##.', '###....###'],
  stamp: ['..........', '###....###', '..........'],
  stride: ['..........', '..###.##..', '..##..###.'],
  kick: ['..........', '.###......', '###.......'],
  flight: ['..........', '..##..###.', '..###.....'],
};

// Cut both profiles once. Reversing these, not the belt, keeps both
// readouts upright and in their original order throughout the throw.
function profiles(shapes) {
  return Object.fromEntries(Object.entries(shapes).map(([key, rows]) =>
    [key, rows.map(row => {
      const b = parseInt(row.replaceAll('.', '0').replaceAll('#', '1'), 2);
      return [b >> 5, b & 31];
    })]));
}
function mirror(shapes) {
  return Object.fromEntries(Object.entries(shapes).map(([key, rows]) =>
    [key, rows.map(row => [...row].reverse().join(''))]));
}
const HEADS = [profiles(FACE), profiles(mirror(FACE))];
const FEET = [profiles(FOOT), profiles(mirror(FOOT))];

function wrestler(st, { x, face, foot, flip }, number, side) {
  const head = HEADS[side][face];
  const legs = FEET[side][foot];
  const y = 8 - Math.round(flip * 5);
  for (const i of [0, 1]) {
    const column = [];
    for (let r = 0; r < y; ++r) {
      column.push(flip < 0.5 ? head[8 - y + r][i] : (legs[y - r - 1]?.[i] ?? 0));
    }
    column.push(...MARK[number[i]]);
    for (let k = 0; k < 11 - y; ++k) {
      column.push(flip < 0.5 ? (legs[k]?.[i] ?? 0) : (head[7 - k]?.[i] ?? 0));
    }
    st.put(x + i, 0, column.slice(0, 8)).put(x + i, 1, column.slice(8));
  }
}

// A pinch of salt on the inward swing. A00 punctuation supplies four
// different dot heights, letting each grain describe a little arc.
function salt(st, start, dir, tick) {
  const arc = [0x2e, 0xa5, 0x27, 0x60, 0xa5, 0x2e];
  for (const delay of [0, 2]) {
    const k = tick - delay;
    if (k >= 0 && k < arc.length) st.put(start + dir * k, 0, arc[k]);
  }
}

// Wind-up, the two stamps, charge, then one long heave back and forth.
// Positions are keyed in fifths of a second, the switching time of the glass.
const PUSH = [
  [0, 3, 11], [14, 4, 10], [16, 5, 9], [18, 6, 8],
  [24, 7, 9], [31, 8, 10], [34, 7, 9], [37, 6, 8],
  [40, 5, 7], [44, 4, 6], [49, 5, 7], [54, 6, 8],
  [57, 7, 9], [63, 6, 8], [68, 5, 9], [71, 4, 10], [74, 3, 11],
];
function positions(path, n) {
  let last = path[0];
  for (const p of path) if (p[0] <= n) last = p;
  return last.slice(1);
}

export default {
  name: 'Ring Out',
  blurb: 'The left belt gives the hour, the right the minutes. A throw stands the minute wrestler on his topknot, and on the hour both go over.',
  bus: 'i2c100', panel: 'green', fps: 5,

  frame(lcd, api, { fields: f }) {
    const st = new Stage(lcd);
    const n = f.s * 5 + Math.floor(f.ms / 200);
    const t = n >= 270 ? n - 300 : n;
    const double = t < 0 ? f.m === 59 : f.m === 0;
    const phase = (n + 50) % 80;
    const odd = (Math.floor((n + 50) / 80) + f.m) % 2;
    const l = { x: 3, face: 'glare', foot: 'brace', flip: 0 };
    const r = { x: 11, face: 'glare', foot: 'brace', flip: 0 };

    st.text(1, 1, '(____________)');
    let clash = false;
    if (t < 30) {
      if (t < 0) {
        [l.x, r.x] = positions([[0, 3, 11], [6, 4, 10], [8, 5, 9], [10, 6, 8],
          [14, 5, 7], [17, 6, 8], [21, 7, 9], [23, 8, 10], [25, 9, 11], [27, 10, 12], [29, 10, 13]], t + 30);
        if (t < -24) {
          l.foot = r.foot = 'kick';
          if (t < -27) l.face = r.face = 'lift';
        }
        if (t >= -23) l.face = r.face = 'shove';
        if (t >= -12) l.face = 'lift';
        if (t >= -7) r.face = 'reel';
        clash = t === -20 || t === -13;
      } else {
        [l.x, r.x] = positions([[0, 10, 14], [4, 9, 14], [7, 8, 13], [10, 7, 13],
          [13, 6, 12], [17, 5, 12], [21, 4, 11], [25, 3, 11]], t);
        l.face = t < 8 ? 'lift' : 'glare';
        r.face = t < 14 ? 'reel' : 'glare';
      }
      if (double && t >= -8) {
        [l.x, r.x] = positions([[-8, 6, 8], [-5, 5, 9], [-3, 4, 10], [-2, 3, 11],
          [-1, 2, 12], [0, 1, 13], [1, 0, 14], [7, 1, 13], [15, 2, 12], [23, 3, 11]], t);
        l.face = r.face = t < -4 ? 'shove' : 'reel';
        if (t >= 1 && t < 18) {
          const span = 2 + (t - 1) % 5;
          for (const k of [7 - span, 8 + span, 7 - (span + 2) % 5, 8 + (span + 2) % 5]) {
            st.text(k, 0, t % 2 ? '*' : '+');
            if (t % 3 === 1) st.put(k, 1, 0xa5);
          }
        }
        if (t >= 18) l.face = r.face = t < 24 ? 'blink' : 'glare';
      }
      if (t >= -2 && t <= (double ? 16 : 10)) {
        r.flip = Math.min(1, (t + 3) / 4, ((double ? 17 : 11) - t) / 4);
        r.foot = t % 2 ? 'flight' : 'brace';
        if (double) { l.flip = r.flip; l.foot = t % 2 ? 'brace' : 'flight'; }
      }
      if (t >= 0 && t < 9 && !double) st.text(12, 0, t % 2 ? '*' : '+');
      if (t >= 12 && t < 25) {
        if (t % 5 === 1) l.face = 'blink';
        if (t % 5 === 3) r.face = 'blink';
      }
    } else {
      const [a, b] = positions(PUSH, phase);
      l.x = odd ? 14 - b : a;
      r.x = odd ? 14 - a : b;
      const [first, second] = odd ? [r, l] : [l, r];
      if (phase < 14) {
        for (const [i, p] of [first, second].entries()) {
          const k = phase - 6 * i;
          salt(st, p === r ? p.x - 1 : p.x + 2, p === r ? -1 : 1, k);
          if (k >= 0 && k < 4) { p.foot = 'kick'; p.face = 'lift'; }
          if (k === 4 || k === 5) {
            p.foot = 'stamp'; p.face = 'blink';
            st.text(p === r ? p.x - 1 : p.x + 2, 1, '*');
          }
        }
      } else if (phase < 68) {
        const winner = phase < 33 || (phase > 47 && phase < 61) ? first : second;
        const other = winner === l ? r : l;
        winner.face = phase % 6 < 3 ? 'shove' : 'lift';
        other.face = phase % 7 < 4 ? 'glare' : 'reel';
        winner.foot = phase % 5 < 2 ? 'stride' : 'brace';
        other.foot = phase % 8 < 3 ? 'brace' : 'stride';
        clash = phase === 18 || phase === 19 || phase === 34 || phase === 49;
        if (phase % 9 < 3) st.put(other === r ? other.x + 2 : other.x - 1, 0, 0xa4);
      } else if (phase < 76) {
        l.foot = r.foot = phase % 3 ? 'stride' : 'brace';
        l.face = r.face = 'reel';
      }
    }
    if (t >= 21 && t < 30) {
      salt(st, l.x + 2, 1, t - 21);
      salt(st, r.x - 1, -1, t - 21);
    }
    if (clash) {
      st.text(l.x - 1, 0, '*');
      st.text(r.x + 2, 0, '*');
    }
    // A judge at each end. They have to get out of the way of the throw.
    for (const c of [0, 15]) {
      if (c ? r.x > 11 : l.x < 3) continue;
      const cue = ((n + c) % 9 < 3);
      st.put(c, 0, clash || cue ? 0xef : 0xf5);
      st.put(c, 1, clash ? 0x58 : cue || t < 15 ? 0x59 : 0x5c);
    }
    wrestler(st, l, f.hh, 0);
    wrestler(st, r, f.mm, 1);
    st.draw();
  },
};
