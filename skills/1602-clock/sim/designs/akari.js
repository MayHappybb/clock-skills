// Four paper lanterns share the same pair of split bamboo frames. The
// numerals, cut in the six clear rows between the hoops, move independently.
import { Stage } from '../js/kit.js';

const PAPER = [
  [14,27,27,27,27,14], [6,14,6,6,6,15], [14,27,3,6,12,31],
  [30,3,14,3,3,30], [3,7,11,31,3,3], [31,24,30,3,3,30],
  [14,24,30,27,27,14], [31,3,6,6,12,12], [14,27,14,27,27,14],
  [14,27,27,15,3,14],
];
// The highlight slips from one rib to the next as the paper turns.
const RIB = [
  ['...##','..##.','.##.#','##.#.','#..#.','####.','#..#.','##.#.'],
  ['...##','..##.','.##..','###..','#.#..','####.','#.#..','###..'],
  ['...##','..##.','.###.','##.#.','##.#.','####.','##.#.','##.#.'],
];
const HOOP = ['.##.#','..##.','...##','....#','.....','.....','.....','.....'];
const flip = rows => rows.map(r => [...r].reverse().join(''));

// A cut-paper rosette lies between the two printed faces. Keep the time
// full width until the rosette passes, so a narrow 8 never reads as a 1.
function paper(n, phase) {
  if (phase === -1 || phase === 0) return [31, 0, 4, 21, 14, 14, 21, 4];
  const cap = phase === -2 ? 15 : phase === 1 ? 30 : 31;
  return [cap, 0, ...PAPER[n]];
}

export default {
  name: 'Akari',
  blurb: 'A breeze stirs four paper lanterns. One turns to reveal each new minute. At the hour the tassels open into silk knots and sparks rise between them.',
  panel: 'amber', bus: 'i2c100', fps: 5,
  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const turn = tick >= 150 ? tick - 300 : tick;
    const hour = f.m === (turn < 0 ? 59 : 0);
    const carry = turn < 0 ? f.m % 10 === 9 : f.m % 10 === 0;
    const festival = hour && turn >= 2 && turn < 24;
    const wave = x => Math.sin(x * Math.PI / 10);
    const wind = Math.round(wave(tick));
    const digits = f.hh + f.mm;
    for (const [i, x] of [0,4,9,13].entries()) {
      const change = hour || i === 3 || (i === 2 && carry);
      const spin = change && turn >= -2 && turn < 2;
      stage.put(x, 0, RIB[1 + wind]).put(x + 2, 0, flip(RIB[1 - wind]));
      stage.put(x, 1, HOOP).put(x + 2, 1, flip(HOOP));
      stage.put(x + 1, 0, paper(digits[i], spin ? turn : 2));
      // Normal tassels are three ROM glyphs. The pair of zeros on the
      // hour frees a slot for four knotted silk tassels.
      const knot = [4,31,21,31,4,14,21,tick % 4 < 2 ? 10 : 21];
      const tassel = [0xc3, 0xc1, 0xb7][1 + Math.round(wave(tick - i * 2))];
      stage.put(x + 1, 1, festival ? knot : tassel);
    }
    const drift = tick % 10;
    const spark = [46,0xa5,0xdf,0x2b,0x2a][Math.floor(drift / 2)];
    if (festival) {
      for (const x of [3,7,8,12]) stage.put(x, drift < 5 ? 1 : 0, spark);
    } else {
      stage.put(tick % 20 < 10 ? 7 : 8, drift < 5 ? 1 : 0, spark);
    }
    stage.draw();
  },
};
