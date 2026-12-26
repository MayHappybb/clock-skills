// The bear can reach both sides of the glass. Both ears prick up together,
// both eyes follow the same prize and both sets of claws curl together.
// That leaves one independent tile for the muzzle and four for the honey.
import { Stage } from '../js/kit.js';

const EMPTY = '.....';
const EARS = [
  [EMPTY, EMPTY, '.###.', '##.##', '##.##', '#####', '.###.', '..#..'],
  [EMPTY, '.###.', '##.##', '#...#', '##.##', '.###.', '#####', '..#..'],
];
const MOUTH = {
  smile: ['.###.', '.###.', '..#..', '#.#.#', '.#.#.', EMPTY, '#####', EMPTY],
  lick:  ['.###.', '.###.', '..#..', '####.', '..##.', EMPTY, '#####', EMPTY],
  munch: ['.###.', '.###.', EMPTY, '.###.', EMPTY, EMPTY, '#####', EMPTY],
  stuck: ['.###.', '.###.', EMPTY, '.###.', '.#.#.', '.###.', EMPTY, '#####'],
};
const PAW = [
  ['.....', '.###.', '#####', '##.##', '#####', '#.#.#', '.....', '.....'],
  ['.....', '.....', '.###.', '#####', '##.##', '#####', '#.#.#', '.....'],
  ['.....', '.....', '.###.', '#####', '##.##', '#####', '#.#.#', '..#..'],
  ['.....', '.###.', '#####', '#####', '#####', '#.#.#', '..#..', '..#..'],
  ['.....', '.###.', '#####', '#####', '#####', '#.#.#', '.....', '..#..'],
];

// Chubby glazed numerals, each with two rows above for its lid or drip.
const POT = [
  ['.###.', '##.##', '##.##', '##.##', '##.##', '.###.'],
  ['.##..', '###..', '.##..', '.##..', '.##..', '####.'],
  ['####.', '...##', '..##.', '.##..', '##...', '#####'],
  ['####.', '...##', '.###.', '...##', '...##', '####.'],
  ['#..##', '#..##', '##.##', '#####', '...##', '...##'],
  ['#####', '##...', '####.', '...##', '...##', '####.'],
  ['.###.', '##...', '####.', '##.##', '##.##', '.###.'],
  ['#####', '...##', '..##.', '.##..', '.##..', '.##..'],
  ['.###.', '##.##', '.###.', '##.##', '##.##', '.###.'],
  ['.###.', '##.##', '##.##', '.####', '...##', '.###.'],
];

function cub(stage, centre, tick, eyes, mood) {
  const blink = [12, 39, 40, 58, 61].includes(tick % 75);
  const shut = mood === 'munch' || blink;
  const ear = EARS[+(mood === 'stuck' || tick % 25 === 2)];
  const gaze = eyes > 0 ? '##..#' : eyes < 0 ? '#..##' : '##.##';
  const mask = ['.###.', shut ? '#####' : gaze, shut ? '#...#' : gaze,
    '#####', '.###.', '..#..', '.###.', EMPTY];
  for (const side of [-1, 1]) stage.put(centre + side, 0, ear).put(centre + side, 1, mask);
  stage.text(centre, 0, '_').put(centre, 1, MOUTH[mood]);
}

// Bees use the infinity sign in the A00 ROM. They're bolder when the
// bear isn't looking. A bee flees before the paw reaches its column.
function bee(stage, side, tick, room) {
  const w = (tick + (side > 0 ? 10 : 0)) % 20;
  const distance = Math.min(Math.floor(Math.min(w, 20 - w) / 3), room - 1);
  if (distance < 0) return;
  const wings = [0xf3, 0xa5, 0x2a, 0xf3, 0x2e];
  stage.put(side > 0 ? 15 - distance : distance, 0, wings[w % 5]);
}

// Each lid covers a pair of numerals, six dots high. When the bear pulls
// a label clear, the lid dangles underneath. The two vacant cells are
// now free to hold the falling beads of honey.
function jar(stage, start, digits, lifting, raised, pull, u, drop) {
  stage.text(start - 1, 1, '(').text(start + 2, 1, ')');
  for (let i = 0; i < 2; i++) {
    const glyph = POT[digits[i]];
    const x = start + i;
    if (raised) {
      const high = u >= 0 && u < drop - 1;
      const label = high ? [...glyph, EMPTY, '.###.'] : [EMPTY, EMPTY, ...glyph];
      stage.put(x + pull, 0, label);
      stage.put(x, 1, [0x27, 0x3a, 0x3b, 0x2e][(u + i + 1) % 4]);
    } else if (lifting && (u === -2 || u === drop)) {
      stage.put(x, 1, [...glyph, EMPTY, '.###.']);
    } else if (lifting && (u === -3 || u === drop + 1)) {
      stage.put(x, 1, [EMPTY, ...glyph, EMPTY]);
    } else {
      stage.put(x, 1, ['#####', EMPTY, ...glyph]);
    }
  }
}

export default {
  name: 'Sticky Paws',
  blurb: 'The bear keeps hours in the left honey pot and minutes in the right. Each minute the sticky label comes up with one paw, and on the hour both labels come off together.',
  panel: 'amber',
  fps: 5,
  bus: 'i2c100',

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const u = tick < 150 ? tick : tick - 300;
    const hour = u < 0 ? f.m === 59 : f.m === 0;
    const drop = hour ? 8 : 3;
    const turn = u >= -10 && u < 19;
    const beat = tick % 30;
    const eyes = turn ? (hour ? 0 : 1) : tick % 60 < 30 ? 1 : -1;
    const lifted = turn && u >= -1 && u < drop;
    const tug = lifted && hour && u >= 1 && u < 6;
    const dip = turn && u >= -5 && u < -1;
    const lick = turn ? u >= drop + 4 && u < drop + 8 : beat >= 20 && beat <= 25;
    const mood = lifted ? 'stuck' : lick ? (tick % 4 < 2 ? 'lick' : 'munch') : 'smile';
    const centre = tug ? 7 + (u % 2) : eyes < 0 ? 7 : 8;
    cub(stage, centre, tick, eyes, mood);

    // One 200 ms beat per pose. A taste, a second thought, then a lick.
    const reach = [1, 1, 2, 3, 3, 3, 2, 2, 1, 0, 0, 1, 1, 0][beat - 5] ?? 0;
    for (const side of [-1, 1]) {
      const right = side > 0;
      const dock = centre + 2 * side;
      const start = right ? 12 : 2;
      const raid = turn && (hour || right);
      const pull = tug ? -side : 0;
      let x = dock + side * (eyes === side ? reach : 0);
      if (raid) {
        const extension = Math.max(0, Math.min(right ? 3 : 4, u + 10, drop + 4 - u));
        x = dock + side * extension;
        if (lifted) x = (right ? 11 : 4) + pull;
      }
      const dripping = turn && u >= drop && u < drop + 4;
      const paw = dip ? 2 : lifted ? 0 : dripping ? 3 + u % 2 : +(beat % 6 < 3);
      for (let c = dock; c !== x; c += side) stage.put(c, 0, 0x3d);
      stage.put(x, x === dock && !(raid && lifted) ? 1 : 0, PAW[paw]);
      jar(stage, start, right ? f.mm : f.hh, raid, raid && lifted, pull, u, drop);
      const edge = raid && lifted ? (right ? 13 : 2) + pull : x;
      bee(stage, side, tick, right ? 14 - edge : edge - 1);
    }
    stage.draw();
  },
};
