// The wings are the figures. The four tiles also include the antennae,
// abdomen and legs of each beetle. Two more make the gecko's face and
// the last two are stamped twice, for the pairs of adhesive feet.
// The tongue is a row of underscores seen end-on.
import { PortraitStage } from '../js/kit.js';

const WINGS = [
  ['.###.', '##.##', '##.##', '##.##', '.###.'],
  ['..##.', '.###.', '..##.', '..##.', '.####'],
  ['####.', '...##', '.###.', '##...', '#####'],
  ['####.', '...##', '.###.', '...##', '####.'],
  ['##.##', '##.##', '#####', '...##', '...##'],
  ['#####', '##...', '####.', '...##', '####.'],
  ['.####', '##...', '####.', '##.##', '.###.'],
  ['#####', '...##', '..##.', '.##..', '.##..'],
  ['.###.', '##.##', '.###.', '##.##', '.###.'],
  ['.###.', '##.##', '.####', '...##', '####.'],
];

function strip(stage, row, picture) {
  stage.pput(0, row, picture.map(line => line.slice(0, 8)));
  stage.pput(1, row, picture.map(line => line.slice(8)));
}

function beetle(stage, row, pair, flap, antenna) {
  if (antenna) {
    stage.pput(0, row - 1, 0x27);
    stage.pput(1, row - 1, 0x2c);
  }
  const thorax = [
    ['.####.', '.#..#.', '..##..', '.####.', '..##..'],
    ['..##..', '.####.', '..##..', '.#..#.', '......'],
    ['.#..#.', '..##..', '.####.', '..##..', '.#..#.'],
  ][flap];
  strip(stage, row, thorax.map((body, i) => WINGS[pair[0]][i] + body + WINGS[pair[1]][i]));
}

function climb(stage, row, step, blink, gulp, tail) {
  const eyes = blink ? '...##########...' : step ? '...##..###..#...' : '...#..###..##...';
  strip(stage, row, [
    gulp ? '.....######.....' : '......####......',
    '....########....',
    eyes,
    blink ? '...#..####..#...' : '...##.####.##...',
    '....########....',
  ]);
  const feet = [
    '#.#...####......',
    '.#.#.#####......',
    '#.####.###..#.#.',
    '.....#######.#.#',
    '......####..#.#.',
  ];
  if (gulp) {
    feet[1] = '.#..########....';
    feet[2] = '#.###########.#.';
    feet[3] = '....########.#.#';
  }
  const pose = step ? feet.map(line => [...line].reverse().join('')) : feet;
  strip(stage, row + 1, pose);
  const hips = row + 2;
  strip(stage, hips, pose);
  stage.pput(0, hips + 1, 0xcd);
  stage.pput(0, hips + 2, 0x2f);
  stage.pput(0, hips + 3, tail ? 0xcd : 0x7b);
}

export default {
  name: 'Sticky Feet',
  blurb: 'Read the hours on the upper beetle’s wings and minutes on the lower pair. The gecko reels one in each minute and gets both on the hour.',
  bus: 'i2c100', panel: 'green', rotate: 90, fps: 5,
  frame(lcd, api, { fields: { hh, mm, m, s, ms } }) {
    const stage = new PortraitStage(lcd);
    // Five poses a second. Work on either side of the same capture at
    // midnight, with no need to know the previous or next digit.
    const beat = s * 5 + Math.floor(ms / 200);
    const t = beat >= 270 ? beat - 300 : beat;
    const double = t < 0 ? m === 59 : m === 0;
    const phase = beat % 50;
    let head = phase < 17 || phase >= 45 ? 10 : 9;
    let hour = 1;
    let minute = phase < 10 || phase >= 43 ? 6 : 5;
    let tongue = 0;
    if (t < 0) {
      head = t < -12 ? 9 : 8;
      // The long shot passes through the minute. Both catches travel
      // back down the same strand, always in reading order.
      if (double) {
        hour = t < -5 ? 1 : [2, 3, 4, 5, 6][t + 5];
        minute = t < -4 ? 5 : t < -2 ? 6 : 7;
        tongue = Math.min(6, Math.max(0, t + 12));
      } else {
        minute = t < -2 ? 5 : t < -1 ? 6 : 7;
        tongue = Math.min(2, Math.max(0, t + 4));
      }
    } else if (t < 10) {
      head = t < 3 ? 8 : t < 6 ? 9 : 10;
      if (double) hour = t < 3 ? 0 : 1;
      minute = Math.min(6, (double ? 2 : 3) + Math.floor(t / 2));
    } else if (phase >= 29 && phase < 34) {
      tongue = [1, 2, 2, 2, 1][phase - 29];
    }
    tongue = Math.min(tongue, head - (double && t < 0 ? hour : minute) - 1);
    for (let n = 1; n <= tongue; n++) stage.pput(1, head - n, 0x5f);
    beetle(stage, hour, hh, Math.floor(beat / 2) % 3, hour > 0);
    beetle(stage, minute, mm, beat % 3, minute - hour > 1 && !(double && t < 0 && tongue));
    const gulp = t >= 0 && t < (double ? 7 : 3);
    climb(stage, head, Math.floor(beat / 4) % 2, gulp || phase === 23, gulp, beat % 8 < 4);
    if (double && t >= 1 && t < 6) {
      // Two burps leave the sides of the snout.
      stage.pput(0, head - 1, t < 3 ? 0xa1 : 0x2e);
      stage.pput(1, head - 1, t < 3 ? 0xdf : 0x27);
    }
    if (stage.draw().overflow) throw Error('Gecko overflow');
  },
};
