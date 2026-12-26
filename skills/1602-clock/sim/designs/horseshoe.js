// Ringer • The iron scores are the players' platforms. Each figure
// needs a left half and one of three common right heels. The 1 spends
// its one private tile on a flag and a broad foot instead. A full set
// of scores takes at most seven tiles, leaving one for an iron in flight.
import { Stage } from '../js/kit.js';

const LEG  = [24, 28, 12, 28, 28, 12, 28, 24];
const HIGH = [24, 28, 12, 28, 24,  0,  0, 28];
const LOW  = [28,  0,  0, 24, 28, 12, 28, 24];
const CUT = [15, 12, 12, 15,  7,  0,  0, 15];
const LOOP = [7, 12, 12, 15, 15, 12, 12, 7];
const CAST = [
  [[ 7, 14, 12, 12, 12, 12, 14,  7], LEG],
  [0x20, [4, 12, 28, 12, 12, 12, 12, 31]],
  [[15,  0,  0,  7, 15, 12, 12, 15], HIGH],
  [[15,  0,  0,  7,  7,  0,  0, 15], LEG],
  [[12, 12, 12, 15, 15,  0,  0,  0], LEG],
  [CUT, LOW],
  [LOOP, LOW],
  [[15, 15,  0,  0,  0,  0,  0,  0], LEG],
  [LOOP, LEG],
  [CUT, LEG],
];
const HAT = [
  [14, 31, 14,  4, 31, 14, 10, 17], // hands out
  [14, 31, 14, 21, 14, 14, 10,  9], // cock a heel
  [ 0,  0, 14, 31, 14, 31, 14, 17], // bend
  [14, 31, 14, 14, 21,  4, 10,  0], // hop
  [14, 31, 14, 21, 14,  4, 10, 17], // cheer
  [ 0, 14, 31, 14,  4, 14, 21, 10], // slump
];
const SPIN = [
  [27, 17, 17, 27, 14],
  [15, 25, 16, 25, 15],
  [14, 27, 17, 17, 27],
  [30, 19,  1, 19, 30],
];
const ARC = [3, 2, 1, 0, 0, 1, 2, 3];
const REST = [4, 4, 4, 4, 21, 21, 14, 0];
function pitching(angle, y) {
  return Array.from({ length: 8 }, (_, r) => SPIN[angle % 4][r - y] ?? 0);
}

// At the clank the plates pivot about the middle row. While both
// boards are in motion their eight half-plates take the whole page.
function score(stage, x, word, a) {
  for (let n = 0; n < 2; n++) {
    const left = x + n * 2;
    if (a < 3) {
      stage.put(left + (a === 0 ? 1 : 0), 1, a === 0 ? REST : pitching(a - 1, a));
      stage.put(left + (a === 0 ? 0 : 1), 1, a === 1 ? 0x2e : 0x20);
      continue;
    }
    CAST[word[n]].forEach((plate, i) => {
      if (a > 4 || plate === 0x20) {
        stage.put(left + i, 1, plate);
      } else {
        const pick = a === 4 ? [-1, 0, 2, 3, 4, 5, 7, -1] : [-1, -1, 0, 3, 4, 7, -1, -1];
        stage.put(left + i, 1, pick.map(row => plate[row] ?? 0));
      }
    });
  }
}

// The hour prize. Two uprights and a curved heel around the pin.
// A midnight ringer turns the entire shoe upside down.
const PRIZE = [
  '#####..........#####',
  '##.##..........##.##',
  '#####..........#####',
  '.###............###.',
  '.###............###.',
  '#.##............##.#',
  '####............####',
  '####............####',
  '####............####',
  '#.###..........###.#',
  '.####..........####.',
  '.#####........#####.',
  '..######....######..',
  '...##############...',
  '....###.####.###....',
  '......########......',
];
function trophy(stage, t, midnight) {
  const dy = Math.abs(t) < 2 ? 0 : -2;
  for (let c = 0; c < 4; c++) {
    for (let y = 0; y < 2; y++) {
      const tile = Array.from({ length: 8 }, (_, i) => {
        const row = y * 8 + i - dy;
        return PRIZE[midnight ? 15 - row : row]?.slice(c * 5, c * 5 + 5) ?? '.....';
      });
      if (tile.some(s => s.includes('#'))) stage.put(6 + c, y, tile);
    }
  }
  stage.put(7, midnight ? 1 : 0, t % 2 ? 0x2b : 0x2a);
  stage.put(8, midnight ? 1 : 0, t % 2 ? 0x2a : 0x2b);
}

export default {
  name: 'Ringer',
  blurb: 'Two cowpokes pitch spinning horseshoes across a sandpit. The last throw rings the pin and flips the minute plates. On the hour they land a double ringer and win a giant iron.',
  panel: 'amber', bus: 'i2c100', fps: 5,

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const t = beat < 150 ? beat : beat - 300;
    const hour = f.m === (t < 0 ? 59 : 0);
    const midnight = hour && f.h === (t < 0 ? 23 : 0);
    const a = t < 0 ? -t - 1 : t;
    const night = f.h < 6 || f.h >= 20;
    const round = Math.floor(beat / 25);
    const phase = beat % 25;
    stage.text(4, 1, '_|____|_');
    score(stage, 0, f.hh, hour ? a : 10);
    score(stage, 12, f.mm, a);
    if (night) {
      stage.put(0, 0, beat % 11 < 3 ? 0x2b : 0xa5);
      stage.put(15, 0, beat % 9 < 3 ? 0x2a : 0x2e);
    }
    if (a < 5) {
      if (a < 3) {
        const hop = HAT[t % 2 ? 3 : 4];
        stage.put(2, 0, hop).put(13, 0, hop);
      } else {
        stage.put(2, 0, 0x21).put(13, 0, 0x21);
      }
      for (const pin of hour ? [5, 10] : [10]) {
        stage.put(pin, 0, t % 2 ? 0x2a : 0x2b);
        stage.put(pin + (pin === 10 ? 1 : -1), 1, t % 2 ? 0x2e : 0x60);
      }
      if (hour && a < 3) trophy(stage, t, midnight);
    } else {
      // Twelve pitches. Even rounds go left and odd rounds go right.
      // The last always lands on the minutes peg. Sand sprays on a miss.
      const flight = phase - 10;
      const final = round === 11;
      const double = hour && final;
      const airborne = flight >= 0 && flight <= 9;
      const pose = phase < 4 ? 4 : phase < 8 ? 0 : phase < 10 ? 2
        : phase < 12 ? 3 : phase < 16 ? 0 : phase < 19 ? 1 : phase < 23 ? 5 : 2;
      // After dark the two duck behind the boards whenever a shoe
      // sails over. Use the same gag on rounds with seven score tiles.
      const dies = new Set([...(f.hh + f.mm)].flatMap(d => CAST[d].filter(Array.isArray)));
      if (airborne && (night || dies.size === 7)) {
        stage.put(2, 0, 0x5f).put(13, 0, 0x5f);
      } else {
        stage.put(2, 0, HAT[pose]).put(13, 0, HAT[pose]);
      }
      const left = round % 2 === 0;
      const miss = final ? 0 : (round + f.m) % 2 ? 1 : -1;
      for (const reverse of double ? [false, true] : [left]) {
        const x = u => reverse ? 15 - u : u;
        if (flight < 0) {
          const gust = Math.floor(phase / 2);
          stage.put(x(5 + gust), 0, phase % 2 ? 0xa5 : 0x2e);
        } else if (flight < 8) {
          stage.put(x(3 + flight), 0, pitching(flight, ARC[flight]));
          if (flight >= 2 && !(double && (flight === 4 || flight === 5))) {
            stage.put(x(2 + flight), 0, flight < 4 ? 0x2e : 0x27);
            stage.put(x(1 + flight), 0, 0xa5);
          }
        } else if (flight < 10) {
          stage.put(x(10 + miss), 1, miss ? pitching(flight, flight === 8 ? 0 : 2) : REST);
          stage.put(x(10), 0, miss ? 0x60 : 0x2a);
        } else {
          stage.put(x(11), 0, flight === 10 ? 0x2a : flight < 13 ? 0x27 : 0x2e);
          stage.put(x(9), 1, flight % 2 ? 0x2e : 0x5f);
        }
      }
    }
    stage.draw();
  },
};
