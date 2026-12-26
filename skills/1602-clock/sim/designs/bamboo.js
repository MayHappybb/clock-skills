// Read the four shoots from the crown down. The stalk's pale stripe is
// the seam of the module. Its right edge is a ROM underscore turned upright.
// Four leaf figures, one stem, one other twig and a two-cell painter fit
// even when he swings from one side to the other at the stroke of midnight.
import { PortraitStage } from '../js/kit.js';

const LEAF = [
  ['..###.', '.##.##', '##..##', '##.##.', '.###..'],
  ['...##.', '.####.', '..##..', '..##..', '#####.'],
  ['.####.', '....##', '..###.', '.##...', '######'],
  ['.#####', '...##.', '..###.', '....##', '#####.'],
  ['.##.##', '##..##', '######', '...##.', '...##.'],
  ['.#####', '.##...', '#####.', '....##', '#####.'],
  ['..####', '.##...', '#####.', '##..##', '.####.'],
  ['######', '....##', '...##.', '..##..', '.##...'],
  ['..###.', '.##.##', '..###.', '##..##', '.####.'],
  ['.####.', '##..##', '.#####', '...##.', '####..'],
];

const STEM = ['.......#', '.......#', '.......#', '.......#', '......##'];
const TWIG = [
  ['.#...###', '.#.###..', '###.....', '.####...', '.#..###.'],
  ['.#....##', '.#..###.', '.#####..', '##.###..', '.#...###'],
  ['.#......', '.#...###', '.#####..', '###..##.', '.#.....#'],
];

function shoot(stage, side, row, digit) {
  const sprig = LEAF[digit].map((ink, i) => {
    // Link a shoot to its lower node without filling in a counter.
    const open = ink[side ? 0 : 5] === '.';
    const joint = i === 4 && open ? '#' : '.';
    return side ? '#' + joint + ink : ink + joint + '#';
  });
  stage.pput(side, row, sprig);
}

const HAT = [
  '...#...#',
  '..###..#',
  '#######.',
  '..##.#.#',
  '..####.#',
];
const BOOTS = [
  ['...#####', '.####..#', '.#.##..#', '...#####', '..##...#'],
  ['...#..##', '...###.#', '.###...#', '..##...#', '.#..####'],
];

function painter(stage, side, row, pose, brush, tuck) {
  let hat = HAT.slice();
  let feet = BOOTS[pose];
  if (tuck) {
    // Fold round the stem before changing hands.
    hat = ['....#..#', '...###.#', '..######', '....#.##', '....####'];
    feet = ['.....###', '....##.#', '...#####', '...#...#', '....##.#'];
  } else if (brush) {
    hat = ['##..#..#', '#..###.#', '#.######', '.#.#.#.#', '..####.#'];
    feet = ['..######', '.####..#', '...##.##', '..#.##.#', '.#.....#'];
  } else if (pose) {
    hat[1] = '.###...#';
    hat[2] = '######.#';
  }
  const turn = a => side ? a.map(line => [...line].reverse().join('')) : a;
  stage.pput(side, row, turn(hat));
  stage.pput(side, row + 1, turn(feet));
}

// Five slow poses a second. The hat moves up a joint, the back foot
// gathers beneath it, then the other hand takes the weight.
function height(t, beat, hour) {
  if (hour && t >= 0 && t < 28) {
    if (t < 12) return 11 - t;
    if (t <= 16) return 0;
    return Math.min(14, Math.round(0.13 * (t - 16) ** 2));
  }
  if (t === -3 || t === -2) return 13;
  if (t >= 0 && t < 3) return 11;
  if (Math.abs(t) <= 5) return 12;
  if (t < 0) return Math.min(14, 12 + Math.floor(-t / 6));
  if (beat < 30) return Math.min(14, 12 + Math.floor(t / 6));
  return Math.round(8 + 6 * Math.cos((beat - 30) * Math.PI / 120));
}

export default {
  name: 'Brush Ladder',
  blurb: 'Follow the shoots down the bamboo for hours, then minutes. The painter flips the lower pair with his brush and gets flung into the crown on the hour.',
  bus: 'i2c100', panel: 'gray', rotate: 90, fps: 5,
  frame(lcd, api, { fields: { h, m, hh, mm, s, ms } }) {
    const stage = new PortraitStage(lcd);
    const beat = s * 5 + Math.floor(ms / 200);
    const t = beat >= 270 ? beat - 300 : beat;
    const hour = t < 0 ? m === 59 : m === 0;
    const wind = Math.floor(beat / 2) % 4;
    const spray = TWIG[wind === 3 ? 1 : wind];
    for (let y = 0; y < 16; y++) {
      stage.pput(0, y, STEM);
      const gust = hour && t >= 0 && t < 23 && y % 3 === 0 && y >= 13 - t && y < 23 - t;
      stage.pput(1, y, gust || y === 0 || y === 6 || y === 14 ? spray : 0x5f);
    }

    const sides = [h % 2, 1 - h % 2, m % 2, 1 - m % 2];
    const hat = height(t, beat, hour);
    const rows = [1, 4, 8, 11];
    for (let i = 0; i < 4; i++) {
      if (hour || i >= 2) {
        if (t === -3 || t === -2) rows[i]++;
        if (t >= 0 && t < 3) rows[i]--;
      }
      shoot(stage, sides[i], rows[i], (hh + mm)[i]);
    }
    // Keep both hands clear of the closest digit. The painter spans
    // two cells and even a loaded shoot is three cells from the next.
    const freeSide = y => {
      const gap = i => Math.abs(rows[i] - y - 0.5);
      const closest = [1, 2, 3].reduce((a, b) => gap(a) <= gap(b) ? a : b, 0);
      return 1 - sides[closest];
    };
    const hand = t >= -10 && t < 0 ? sides[3] : freeSide(hat);
    const swing = t >= 30 && t < 269 &&
      [-1, 1].some(d => freeSide(height(t + d, beat + d, hour)) !== hand);
    // Plant the brush immediately under the old shoot. The spring
    // carries him round the pole, then he has to catch himself.
    const brush = t >= -6 && t <= 0;
    const tuck = swing || t === -11 || t === -10 || (hour && t > 0 && t < 27);
    painter(stage, hand, hat, Math.floor(beat / 3) % 2, brush, tuck);
    if (stage.draw().overflow) throw Error('Brush Ladder overflow');
  },
};
