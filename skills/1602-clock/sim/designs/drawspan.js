// A bascule bridge across the seam. Cast-iron uprights are ROM 0xff,
// so six tiles suffice for four full-height piers. The bottom right foot
// and the crossbar of the 4 are the same casting, as are its two caps.
import { Stage } from '../js/kit.js';

const STONE = ['#A#B',' # #','xy#d','xydB','#B A','#xdB','#x#B','tA A','#y#B','#ydB'];
const PART = {
  ' ': 32, '#': 255,
  A: [31,31,7,7,7,7,7,7], B: [7,7,7,7,7,7,31,31],
  x: [31,31,0,0,0,0,31,31], y: [31,31,7,7,7,7,31,31],
  d: [0,0,0,0,0,0,31,31], t: [31,31,0,0,0,0,0,0],
};
const BADGE = [
  [14,27,27,27,27,27,27,14], [6,14,6,6,6,6,6,15],
  [14,27,3,3,14,24,24,31], [30,3,3,14,3,3,3,30],
  [3,7,11,19,31,3,3,3], [31,24,24,30,3,3,3,30],
  [14,24,24,30,27,27,27,14], [31,3,3,6,6,12,12,12],
  [14,27,27,14,27,27,27,14], [14,27,27,27,15,3,3,14],
];
const HULL = [
  '..###.....','...##.###.','...##.#.#.','..#######.',
  '##########','.########.','..######..',
];
const LEAVES = [
  ['.....','.....','.....','....#','...##','..##.','.##..','##...'],
  ['....#','....#','...##','...#.','..##.','..#..','.##..','.#...'],
  ['...##','...##','...##','...##','..##.','..##.','..##.','.##..'],
];
const mirror = rows => rows.map(r => [...r].reverse().join(''));

function boat(stage, x, tick, left) {
  const waterline = tick % 6 < 3 ? [...HULL, '..........'] : ['..........', ...HULL];
  const hull = left ? mirror(waterline) : waterline;
  stage.put(x, 1, hull.map(line => line.slice(0, 5)));
  stage.put(x + 1, 1, hull.map(line => line.slice(5)));
}

function harbour(stage, digits, tick, odd) {
  for (const [i, x] of [0,3,11,14].entries()) {
    [...STONE[digits[i]]].forEach((part, k) => stage.put(x + k % 2, k >> 1, PART[part]));
  }
  stage.text(5, 0, '-====-');
  stage.text(5, 1, tick % 4 < 2 ? '._.._.' : '_.._..');
  const p = (tick - 6) % 48;
  const sail = Math.min(4, Math.floor(Math.min(p, 48 - p) / 5));
  boat(stage, odd ? 5 + sail : 9 - sail, tick, odd ? p >= 24 : p < 24);
  // A warning light runs across the roadway before the barriers go up.
  if (tick >= 273) stage.put(5 + tick % 6, 0, tick % 2 ? 0xa5 : 42);
}

function lift(stage, digits, tick, turn, hour, left) {
  // The numbers ride up on the gantry. Four one-cell badges leave room
  // for the two rotating leaves and the two halves of the tug.
  for (const [i, x] of [1,3,12,14].entries()) stage.put(x, 0, BADGE[digits[i]]);
  stage.text(0, 1, '____.._.._..____');
  const rise = 5 - Math.abs(turn);
  const leaf = LEAVES[Math.min(2, rise)];
  stage.put(5, 0, leaf).put(10, 0, mirror(leaf));
  if (rise < 2) {
    stage.put(6, 0, rise ? 0xdf : 0xa5);
    stage.put(9, 0, rise ? 0xdf : 0xa5);
  } else {
    stage.text(7, 0, turn < 0 ? '*.' : '.*');
  }
  const span = Math.min(4, Math.floor((turn + 5) / 2));
  const x = left ? 9 - span : 5 + span;
  boat(stage, x, tick, left);
  if (hour) {
    boat(stage, x - 4, tick, left);
    boat(stage, x + 4, tick, left);
  }
}

export default {
  name: 'Drawspan',
  blurb: 'A tug patrols between four iron piers. The drawbridge carries the time up out of its way each minute. On the hour a whole convoy goes through.',
  panel: 'green', bus: 'i2c100', fps: 5,
  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const turn = tick >= 150 ? tick - 300 : tick;
    const hour = f.m === (turn < 0 ? 59 : 0);
    const digits = f.hh + f.mm;
    const odd = f.m % 2 === 1;
    if (Math.abs(turn) <= 5) lift(stage, digits, tick, turn, hour, turn < 0 ? !odd : odd);
    else harbour(stage, digits, tick, odd);
    stage.draw();
  },
};
