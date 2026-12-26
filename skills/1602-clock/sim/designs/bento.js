// Two sliding courses and a pickled plum that refuses to be lunch.
// Four rolls, a cap shared by all mushrooms, one plum and two tiles for
// the chopsticks. The bracket-shaped dividers and runners come from ROM.
import { Stage } from '../js/kit.js';

const AIR = '.....';

// The tray lip runs through row 0 of every roll. A roll squeezed between
// the dividers keeps its own five-dot shape with the side columns folded in.
const ROLL = [
  ['.###.', '##.##', '##.##', '##.##', '.###.'],
  ['..##.', '.###.', '..##.', '..##.', '.####'],
  ['####.', '...##', '.###.', '##...', '#####'],
  ['####.', '...##', '..##.', '...##', '####.'],
  ['#..##', '#..##', '#####', '...##', '...##'],
  ['#####', '##...', '####.', '...##', '####.'],
  ['.###.', '##...', '####.', '##.##', '.###.'],
  ['#####', '...##', '..##.', '.##..', '.##..'],
  ['.###.', '##.##', '.###.', '##.##', '.###.'],
  ['.###.', '##.##', '.####', '...##', '.###.'],
];
const PINCHED = [
  ['###', '#.#', '#.#', '#.#', '###'], ['.#.', '##.', '.#.', '.#.', '###'],
  ['###', '..#', '###', '#..', '###'], ['###', '..#', '.##', '..#', '###'],
  ['#.#', '#.#', '###', '..#', '..#'], ['###', '#..', '###', '..#', '###'],
  ['###', '#..', '###', '#.#', '###'], ['###', '..#', '..#', '.#.', '.#.'],
  ['###', '#.#', '###', '#.#', '###'], ['###', '#.#', '###', '..#', '###'],
].map(glyph => glyph.map(row => '.' + row + '.'));

const CAPS = [
  ['#####', AIR, AIR, '.###.', '##.##', '..#..', '#####', AIR],
  ['#####', AIR, '..#..', '.###.', '##.##', '..#..', '#####', AIR],
];
const PLUM = {
  hop:   ['...##', '..#..', '.###.', '#####', '#.#.#', '#####', '.###.', '#..#.'],
  dash:  ['.##..', '..#..', '.###.', '#.#.#', '#####', '##.##', '.###.', '.#..#'],
  duck:  [AIR, AIR, '..##.', '.###.', '#####', '#...#', '#####', '.#.#.'],
  yelp:  ['..##.', '..#..', '.###.', '#.#.#', '#####', '##.##', '.###.', '.#.#.'],
  stuck: ['#####', '..#..', '.###.', '#.#.#', '#####', '##.##', '.###.', '#####'],
};

function tray(stage, row, x, digits, count, folded, mushroom) {
  stage.text(x, row, '[').text(x + 3, row, ']').text(x + 4 + count, row, ']');
  for (let i = 0; i < 2; i++) {
    const cut = (folded ? PINCHED : ROLL)[digits[i]];
    stage.put(x + i + 1, row, ['#####', AIR, ...cut, AIR]);
  }
  for (let i = 0; i < count; i++) stage.put(x + 4 + i, row, mushroom);
}

// At half height there is one stick in each row. At full height the
// sticks share a row and the second slot can be spent on tapered tips.
function chopsticks(stage, x, level, grip) {
  if (level === 0.5) {
    const high = [AIR, AIR, AIR, AIR, '#####', '#####', AIR, AIR];
    const low = [AIR, AIR, '#####', '#####', AIR, AIR, AIR, AIR];
    for (let c = x; c < 16; c++) stage.put(c, 0, high).put(c, 1, low);
    return;
  }
  const shaft = grip === 'wide'
    ? ['#####', '#####', AIR, AIR, AIR, AIR, '#####', '#####']
    : [AIR, '#####', '#####', AIR, AIR, '#####', '#####', AIR];
  const taper = {
    wide: ['#####', '...##', AIR, AIR, AIR, AIR, '...##', '#####'],
    open: [AIR, '...##', '###..', AIR, AIR, '###..', '...##', AIR],
    shut: [AIR, '....#', '..###', '##...', '##...', '..###', '....#', AIR],
  };
  stage.put(x, level, taper[grip]);
  for (let c = x + 1; c < 16; c++) stage.put(c, level, shaft);
}

function chase(stage, tick, u, hour) {
  // Each run ends on the other shelf. Start the last lunge at :58 so
  // its approach and release meet the ordinary footwork on either side.
  const step = (tick + 10) % 30;
  const side = 1 - Math.floor((tick + 10) / 30) % 2;
  let lane = step < 10 ? side : 1 - side;
  let level = step < 15 ? side : step < 18 ? 0.5 : 1 - side;
  let x = [9, 9, 10, 10, 10, 11, 11, 11, 10, 10, 10, 9, 9, 8, 8,
           8, 8, 9, 9, 10, 10, 10, 9, 9, 9, 8, 8, 8, 9, 9][step];
  let tip = [12, 12, 12, 12, 12, 13, 13, 12, 12, 11, 10, 9, 9, 10, 11,
             11, 11, 12, 12, 12, 12, 12, 11, 11, 11, 10, 10, 11, 12, 12][step];
  let grip = step < 6 ? 'open' : step < 10 ? 'wide' : step < 16 ? 'shut' : 'open';
  let pose = step === 9 ? 'yelp' : step === 10 || step === 11 ? 'duck' : tick % 2 ? 'hop' : 'dash';
  let pull = 0;
  const turning = u >= -10 && u < 10;
  if (turning) {
    // On the minute the plum hits the lower drawer. On the hour both
    // courses come with it until the seal gives way.
    lane = u < 5 ? 1 : 0;
    level = u < 7 ? 1 : u < 9 ? 0.5 : 0;
    const n = u + 10;
    x = [9, 9, 9, 8, 8, 7, 7, 7, 6, 6, 7, 9, 10, 11, 11, 10, 10, 10, 10, 10][n];
    pull = [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 2, 3, 2, 1, 1, 0, 1, 1, 1][n];
    if (hour) {
      pull = [0, 0, 0, 0, 1, 2, 3, 4, 5, 5, 3, 1, 0, 1, 1, 0, 1, 1, 1, 1][n];
      x = [9, 9, 9, 8, 9, 10, 11, 12, 13, 13, 13, 12, 11, 10, 9, 9, 9, 9, 9, 9][n];
    }
    tip = x + (u < -7 ? Math.min(3, -6 - u) : u < 1 ? 1 : 2);
    grip = u < -8 ? 'open' : u < 1 ? 'wide' : u < 5 ? 'shut' : 'open';
    if (u >= -7 && u <= 0) pose = 'stuck';
    else if (u === -8 || u === 1) pose = 'yelp';
  }
  stage.put(x, lane, PLUM[pose]);
  chopsticks(stage, tip, level, grip);
  return { lane, level, x, tip, pull, turning };
}

export default {
  name: 'Runaway Plum',
  blurb: 'The hour sits in the top tier and the minutes below. Each minute a runaway plum squeezes the lower rolls, and on the hour it pulls both trays out with the chopsticks.',
  panel: 'gray',
  fps: 5,
  bus: 'i2c100',

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = 5 * f.s + Math.floor(f.ms / 200);
    const u = tick < 150 ? tick : tick - 300;
    const hour = u < 0 ? f.m === 59 : f.m === 0;
    const { lane, level, x, tip, pull, turning } = chase(stage, tick, u, hour);
    const mushroom = CAPS[Math.floor(tick / 3) % 2];

    for (let row = 0; row < 2; row++) {
      const hits = turning && (row === 1 || hour);
      let start = row === lane ? 0 : 1;
      if (hits) {
        start = pull;
        if (row === 0) {
          // Friction in the rails makes the other tier follow a beat late.
          start = [1, 0, 0, 0, 0, 1, 2, 3, 4, 5, 5, 3, 1, 0, 1, 1, 0, 0, 0, 0][u + 10];
        }
        for (let i = 0; i < start; i++) stage.put(i, row, 0x3d);
      }
      const room = Math.min(row === lane ? x : 16, row === level || level === 0.5 ? tip : 16);
      const width = hits && u >= 0 && u < 6 ? [2, 4, 5, 4, 3, 2][u] : row === lane ? 2 : 3;
      const count = Math.min(room - start - 5, width);
      tray(stage, row, start, row ? f.mm : f.hh, count, hits && u >= -2 && u < 2, mushroom);

      // Each stray rice grain needs a free cell between the tray and the
      // sticks. A missed catch sends up a tiny exclamation mark.
      const edge = start + 5 + count;
      if (row !== lane && room > edge) {
        if (row === level && !turning) stage.put(edge, row, 0x21);
        else if (room > edge + 2) {
          stage.put(edge + 1, row, tick % 3 ? 0xa5 : 0x2e);
          stage.put(edge + 2, row, tick % 4 ? 0x2e : 0x27);
        }
      }
    }
    stage.draw();
  },
};
