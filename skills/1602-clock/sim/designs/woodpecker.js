import { PortraitStage } from '../js/kit.js';
const DIGITS = [
  ['.####.', '##..##', '##..##', '##..##', '.####.'],
  ['..##..', '.###..', '..##..', '..##..', '.####.'],
  ['#####.', '....##', '.####.', '##....', '######'],
  ['#####.', '....##', '.####.', '....##', '#####.'],
  ['##..##', '##..##', '######', '....##', '....##'],
  ['######', '##....', '#####.', '....##', '#####.'],
  ['.####.', '##....', '#####.', '##..##', '.####.'],
  ['######', '....##', '...##.', '..##..', '..##..'],
  ['.####.', '##..##', '.####.', '##..##', '.####.'],
  ['.####.', '##..##', '.#####', '....##', '.####.'],
];

// Portrait. The sides of the trunk are only a dot thick. A double-thick
// numeral with a chisel cut out of each corner marks each nest box.
const TRUNK = ['...#...#', '...#...#', '....#..#', '...#...#', '...#...#'];
const KNOCK = [
  ['.....###', '...####.', '...##.##', '..######', '....###.'],
  ['......##', '....###.', '...#####', '...#.###', '..#####.'],
  ['......##', '....###.', '...#####', '...#.###', '#######.'],
  ['......##', '....###.', '...####.', '...#..##', '.######.'],
];
const BACK = ['....###.', '...###..', '..#####.', '..##.###', '..#..###'];
const FEET = ['###.####', '..#.###.', '###.##..', '....###.', '......##'];
const WING = ['...###..', '..####.#', '..######', '..#####.', '.#####..'];
const TAIL = ['###.###.', '..##.##.', '###.###.', '.....###', '.......#'];

function bird(stage, y, pose, hop, ruffle) {
  stage.pput(1, y, KNOCK[pose]);
  stage.pput(1, y + 1, hop ? WING : BACK);
  stage.pput(1, y + 2, ruffle ? TAIL : FEET);
}

const HOLE = ['..####..', '.######.', '.######.', '.######.', '..####..'];
const PEEK = ['..####..', '.##.###.', '.##.###.', '.######.', '..####..'];
const NEST = ['..####..', '.#....#.', '#..##..#', '.#....#.', '..####..'];
const TWIG = ['........', '........', '.######.', '........', '........'];
const CHIPS = ['......#.', '..#.....', '....##..', '.......#', '.#......'];
const CRACK = ['#.......', '..#.#..#', '########', '...#.##.', '.#...#..'];

// The little sign between the two sideways ROM pipes shakes on its
// pegs. The edge breaks away, both holes open and the new cut spreads
// from the centre. Only the actual wall-clock digits are ever drawn.
function carving(d, t, hour, midnight, side) {
  const letter = DIGITS[d].map(row => '.' + row + '.');
  const a = t < 0 ? -1 - t : t;
  const k = a - (hour ? 3 : 0);
  if (k < 0) {
    if (midnight) return t === side - 1 ? TWIG : NEST;
    return (t + 4) % 3 === side ? PEEK : HOLE;
  }
  if (k === 0) return hour ? HOLE : CHIPS;
  if (k === 1) return CRACK;
  if (k === 2) return [letter[0], '#.#..#..', CRACK[2], '..#..#.#', letter[4]];
  if (k === 3 || k === 5) {
    return letter.map(s => (side ? '.' + s.slice(0, 7) : s.slice(1) + '.'));
  }
  return letter;
}

const CLIMB = [7, 7, 6, 6, 6, 5, 5, 5, 5, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8];
const DRUM = [1, 1, 0, 2, 1, 0, 2, 3, 1, 1, 3, 1];
const FLAKES = [0x60, 0x27, 0x2c, 0x2e, 0xa5];

export default {
  name: 'Knock Knock',
  blurb: 'A crested woodpecker taps its way between two carved nest boxes. It drums fresh holes for the minutes. A second bird joins on the hour and someone inside peeks back.',
  rotate: 90, panel: 'green', bus: 'i2c100', fps: 5,
  frame(lcd, api, { fields: f }) {
    const stage = new PortraitStage(lcd);
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const t = beat < 150 ? beat : beat - 300;
    const hour = f.m === (t < 0 ? 59 : 0);
    const midnight = hour && f.h === (t < 0 ? 23 : 0);
    const a = t < 0 ? -1 - t : t;
    const duet = hour && a < 15;
    for (let y = 0; y < 16; y++) stage.pput(0, y, TRUNK);

    for (const [y, number] of [[3, f.hh], [12, f.mm]]) {
      const turning = y === 12 || hour;
      const crack = turning && a === (hour ? 4 : 1);
      for (let x = 0; x < 2; x++) {
        stage.pput(x, y - 1, crack ? 0x7b : 0x7c);
        stage.pput(x, y + 1, crack ? 0x7d : 0x7c);
        stage.pput(x, y, carving(number[x], turning ? t : 30, hour, midnight, x));
      }
    }

    const climb = Math.floor(beat / 3) % CLIMB.length;
    const y = duet || a < 8 ? 8 : CLIMB[climb];
    const hop = !duet && a > 7 && beat % 3 === 0 && y !== CLIMB[(climb + 19) % 20];
    const pose = a < (hour ? 12 : 8)
      ? [2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 0, 1][a]
      : DRUM[(beat + f.m) % DRUM.length];
    const ruffle = beat % 5 < 2 || hop;
    bird(stage, y, pose, hop, ruffle);
    if (duet) bird(stage, 5, pose, hop, ruffle);

    // Bark flies on impact and falls past the bottom of the branch.
    // Only empty spaces on the right side are eligible for drifting chips.
    const top = beat % 10;
    if (top < 6) stage.pput(1, top >> 2, FLAKES[top % 5]);
    if (!duet && pose === 2 && y > 5) stage.pput(1, y - 1, 0x2a);
    if (!duet && y < 8) stage.pput(1, y + 3, FLAKES[beat % 5]);
    stage.pput(1, 14 + ((beat >> 1) % 2), FLAKES[(beat + 2) % 5]);
    stage.draw();
  },
};
