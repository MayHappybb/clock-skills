// A whole court below a pair of score cards. The outside digits leave
// six clear cells in the middle of the top row for high clears.
import { Stage } from '../js/kit.js';

// Eight cells but at most seven different tiles across all 1,440 scores.
// Only the 2, 5 and 6 lack the common rounded right edge (v), and the
// last two share a lower bowl (r).
const SCORE = ['zv','fv','lu','hv','qv','br','er','tv','ev','bv'];
const PART = {
  v: [24,28,28,28,28,28,24,0], z: [15,28,28,28,28,28,15,0],
  f: [1,3,7,0,0,0,15,0],      u: [24,28,28,24,0,0,28,0],
  l: [31,0,0,15,28,28,31,0], r: [28,0,0,24,28,28,24,0],
  b: [31,28,28,31,0,0,31,0], t: [31,0,0,0,0,0,0,0],
  h: [31,0,0,15,0,0,31,0],   q: [28,28,28,31,0,0,0,0],
  e: [15,28,28,15,28,28,15,0],
};

const READY = ['.....','.##..','.##..','..#.#','####.','..#..','.#.#.','#..##'];
const STRETCH = ['.....','..##.','..##.','...##','.###.','..#..','.#.#.','##..#'];
const SMASH = ['..###','..##.','..##.','####.','..#..','.#.#.','#..##','.....'];
const DIVE = ['.....','.....','.....','...##','...##','..###','###..','#..##'];
const CHEER = ['.....','#.#.#','#.#.#','.###.','..#..','.#.#.','##.##','.....'];
const REST = ['.....','.##..','.##..','..#..','.###.','#.#.#','.#.#.','##.##'];
const BACK = ['.....','.....','..##.','.###.','###..','.#.#.','..#..','.#.#.'];
const mirror = rows => rows.map(r => [...r].reverse().join(''));

function cards(stage, f, turn) {
  const parts = new Set();
  const digits = f.hh + f.mm;
  for (const [i, col] of [0,3,11,14].entries()) {
    // The full scoreboard rocks on its hinge at each point. Sampling the
    // strokes (cap, bowl, waist, bowl, foot) keeps the score readable.
    const folded = turn === -1 || turn === 0;
    for (const [x, p] of [...SCORE[digits[i]]].entries()) {
      parts.add(p);
      const t = PART[p];
      stage.put(col + x, 0, folded ? [0,t[0],t[2],t[3],t[5],t[6],0,0] : t);
    }
  }
  return parts.size;
}

const DOT = 0xa5, HIGH = 0xdf, LOW = 0x2e;
// Five updates a second, twelve per stroke. Changing the peak alternates
// between a high clear, a flatter drive and a steep drop at the tape.
const ARC = [
  [DOT, HIGH, LOW, DOT, HIGH, HIGH, DOT, LOW, HIGH, DOT],
  [DOT, HIGH, LOW, LOW,  DOT,  DOT, LOW, LOW, HIGH, DOT],
  [DOT, HIGH, LOW, DOT,  DOT, HIGH, HIGH, DOT, HIGH, DOT],
];

export default {
  name: 'Rally Point',
  blurb: 'A minute lasts twenty-four strokes. One team keeps winning until match point, when a diving miss gives the other team the hour.',
  panel: 'blue', bus: 'i2c100', fps: 5,
  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const turn = tick >= 150 ? tick - 300 : tick;
    const hour = f.m === (turn < 0 ? 59 : 0);
    const count = cards(stage, f, turn);
    const point = turn >= -3 && turn < 9;
    const stroke = Math.floor((tick - 9) / 12);
    const u = (tick - 9) % 12;
    const fromRight = (stroke % 2 === 1) !== (f.m === 59);
    const onCourt = x => fromRight ? 15 - x : x;

    stage.text(0, 1, '________________').put(7, 1, 0xfc).put(8, 1, 0xfc);
    for (const right of [false, true]) {
      let col = 1, pose = READY;
      const won = right !== hour;
      let racket = HIGH;
      if (point) {
        if (won) pose = turn < 5 ? CHEER : READY;
        else pose = turn < 0 ? DIVE : turn < 5 ? BACK : READY;
        if (turn < 5) racket = won ? 32 : LOW;
      } else if (right === fromRight) {
        pose = u < 2 ? SMASH : u < 5 ? STRETCH : READY;
        col += u >= 6 ? 1 : 0;
      } else {
        pose = u < 6 ? READY : u < 10 ? STRETCH : SMASH;
        col += u < 6 ? 1 : 0;
        if (stroke === 23 && u >= 10) pose = DIVE;
      }
      // On 128 of the 1,440 scores only one slot is left. Both players
      // take the same split step and the ROM racquets show who strikes.
      if (count === 7) pose = point || u < 2 || u === 11 ? CHEER : REST;
      stage.put(right ? 15 - col : col, 1, right && count !== 7 ? mirror(pose) : pose);
      stage.put(right ? 14 - col : col + 1, 1, racket);
    }

    if (point) {
      if (turn < 1) stage.put(hour ? 12 : 3, 1, turn === -3 ? DOT : LOW);
      if (turn < 5) stage.text(7, 0, hour ? '**' : ' *');
      if (hour && turn >= 0 && turn < 6) {
        stage.text(5, 0, turn % 2 ? '+****+' : '*+**+*');
      }
    } else if (u === 0 || u === 11) {
      stage.text(onCourt(u === 0 ? 2 : 13), 1, stroke === 23 && u === 11 ? '.' : '*');
    } else {
      const x = onCourt(u + 2);
      const row = x >= 5 && x <= 10 ? 0 : 1;
      const shot = ARC[(stroke + f.m) % ARC.length];
      stage.put(x, row, shot[u - 1]);
    }
    stage.draw();
  },
};
