// A dachshund long enough to carry a clock. The top dot row above the
// numbers is his back. His four little legs have to run in lockstep, since
// the feet, chest and rump are all the same tile.
import { Stage } from '../js/kit.js';

const COAT = [
  [14,27,27,27,27,14], [6,14,6,6,6,15], [30,3,6,12,24,31],
  [30,3,14,3,3,30], [27,27,27,31,3,3], [31,24,30,3,3,30],
  [14,24,30,27,27,14], [31,3,6,6,12,12], [14,27,14,27,27,14],
  [14,27,27,15,3,14],
];
const EAR = [
  '.####', '#####', '##.##', '##.##', '##.##', '##.##', '.#.##', '...##',
];
const NOSE = [
  '#....','##...','.#...','#####','###.#','##...','.....','.....',
];
const FACE = [
  '.####','#####','##.##','##..#','##.##','##.##','.#..#','....#',
];
const WAG = [
  [0,0,0,1,3,6,12,12], [0,0,4,6,6,6,12,12],
  [0,0,0,16,24,12,12,12], [0,0,0,4,12,12,12,12],
];
const TROT = [[12,14],[6,3],[6,7],[12,24]];
const BONE = [0,0,17,31,31,17,0,0];
const flip = tile => tile.map(line => [...line].reverse().join(''));

function dog(stage, left, x, digits, beat, spin, catchIt) {
  const feet = TROT[beat % 4];
  const leg = [31,14,14,14,14,14, ...feet];
  for (const c of [0, 3, 4, 7]) stage.put(x + c, 1, leg);
  for (const [i, c] of [1,2,5,6].entries()) {
    stage.put(x + c, 1, [31, 0, ...COAT[digits[i]]]);
  }
  if (spin) {
    stage.put(x + 3, 0, FACE).put(x + 4, 0, flip(FACE));
    // His tail slips behind him and he looks straight out of the glass.
    for (const x2 of [1,6]) stage.put(x + x2, 0, 0xa5);
    return;
  }
  const head = left ? x : x + 7, rump = left ? x + 7 : x;
  const snout = NOSE.slice();
  if (beat % 5 < 2) snout[6] = '.##..';
  if (catchIt) { snout[4] = '##..#'; snout[5] = '#####'; }
  if (beat % 23 === 8) snout[2] = '##...';
  stage.put(head, 0, left ? flip(EAR) : EAR);
  stage.put(head + (left ? -1 : 1), 0, left ? flip(snout) : snout);
  stage.put(rump, 0, WAG[beat % 4]);
}

// Distances from the start of his run. The last two strides have to
// wait for the nose to catch up with the ball at the edge of the glass.
const FETCH = [0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,6,6,6,6,6,5,5,4,4,3,3,2,2,1,1];
const BOUNCE = [0xa5, 46, 0xa5, 0xdf, 0xa5, 46, 0xa5, 0xdf];

export default {
  name: 'Long Dog',
  blurb: 'The time rides between a dachshund’s paws. He chases a ball to the edge of the glass and turns to show his new spots. On the hour he earns a bone.',
  panel: 'gray', bus: 'i2c100', fps: 5,
  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const left = f.m % 2 === 1;
    const turn = beat >= 150 ? beat - 300 : beat;
    const spin = turn >= -2 && turn <= 1;
    const treat = f.m === 0 && beat >= 2 && beat < 12;
    const phase = (beat + 9) % FETCH.length;
    const stride = FETCH[phase];
    const x = spin ? 4 : left ? 8 - stride : stride;
    const caught = phase >= 14 && phase < 20;
    dog(stage, left, x, f.hh + f.mm, beat, spin, caught);
    if (!spin && treat) {
      // The two minute zeros are identical, leaving a slot for a biscuit.
      stage.put(x + 9, 0, BONE);
    } else if (!spin && !caught) {
      const ball = phase < 7 ? 10 + Math.floor(phase * 5 / 7) : 15;
      stage.put(left ? 15 - ball : ball, phase < 7 || phase > 23 ? 1 : 0, BOUNCE[phase % 8]);
    }
    stage.draw();
  },
};
