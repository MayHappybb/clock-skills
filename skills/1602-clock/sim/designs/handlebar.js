// The barber wears the numbers in his spectacles. A pole is one tile,
// repeated across the row seam. When the motor stops, a ROM slash marks
// the pole and both scissors get its vacated slot.
import { Stage } from '../js/kit.js';
const EYE = [
  [14,27,27,27,27,27,14,0], [6,14,22,6,6,6,15,0],
  [14,27,3,6,12,24,31,0], [30,3,3,14,3,3,30,0],
  [3,7,11,27,31,3,3,0], [31,24,30,3,3,27,14,0],
  [14,24,24,30,27,27,14,0], [31,3,3,6,6,12,12,0],
  [14,27,27,14,27,27,14,0], [14,27,27,15,3,3,14,0],
];
const CURLS = [
  ['.##..','#....','#...#','##.##','.####','..###','.....','.....'],
  ['.....','.##..','#....','#...#','##.##','.####','..###','.....'],
  ['.....','.....','.....','#...#','#####','.####','.....','.....'],
];
const SHEARS = [
  ['#...#','.#.#.','..#..','..#..','.#.#.','#.#.#','#.#.#','.#.#.'],
  ['..#..','..#..','..#..','..#..','.#.#.','#.#.#','#.#.#','.#.#.'],
];
const GRIN = ['.....','.....','.#...','..#..','...##','.....','.....','.....'];
const flip = rows => rows.map(line => [...line].reverse().join(''));

function whiskers(stage, beat, t, hour) {
  if (hour && t >= 0 && t < 13) {
    stage.put(7, 1, GRIN).put(8, 1, flip(GRIN));
    for (const c of [3, 5, 10, 12]) stage.put(c, 1, (t + c) % 4 < 2 ? 0xdf : 0xa5);
    return;
  }
  const snip = t >= -8 && t < 5;
  const length = snip ? Math.max(1, Math.min(3, -t - 1)) : 1 + Math.floor(beat / 100);
  const comb = beat % 20;
  const tip = CURLS[snip ? 2 : comb < 4 || (comb > 6 && comb < 9) ? 1 : 0];
  const swept = [0,31,31,31,31,0,0,0];
  if (comb < 4) {
    swept[1] = 0;
    swept[5] = 31;
  }
  for (let x = 8 - length; x < 8 + length; x++) stage.put(x, 1, swept);
  stage.put(7 - length, 1, tip).put(8 + length, 1, flip(tip));
  if (snip) {
    const x = 5 - Math.floor(Math.abs(t) / 2);
    stage.put(x, 1, SHEARS[beat % 2]).put(15 - x, 1, SHEARS[beat % 2]);
  }
}

export default {
  name: 'Handlebar',
  blurb: 'Look into the barber’s spectacles. His moustache grows a curl at a time until two pairs of scissors trim it back. On the hour he gets a clean shave.',
  panel: 'gray', bus: 'i2c100', fps: 5,
  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const turn = tick >= 150 ? tick - 300 : tick;
    const hour = f.m === (turn < 0 ? 59 : 0);
    const snip = turn >= -8 && turn < 5;
    const stripe = [15,31,30,28,24,16,3,7];
    const pole = stripe.map((_, i) => stripe[(i + tick) % 8]);
    for (const x of [0,15]) for (const y of [0,1]) stage.put(x, y, snip ? 47 : pole);
    stage.text(3, 0, '(  )--(  )');
    const digits = f.hh + f.mm;
    for (const [i, x] of [4,5,10,11].entries()) {
      const d = EYE[digits[i]];
      const squint = (hour || i >= 2) && (turn === -1 || turn === 0);
      stage.put(x, 0, squint ? [0,d[0],d[1],d[3],d[5],d[6],0,0] : d);
    }
    whiskers(stage, tick, turn, hour);
    stage.draw();
  },
};
