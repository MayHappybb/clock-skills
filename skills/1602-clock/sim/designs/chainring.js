// The rider never coasts. Each of the four numbers is a loop of bike chain.
// A link is four rows long, so the seam across the glass lands on a pin.
import { Stage } from '../js/kit.js';

// Six cells per number, five castings for all ten. The horizontal pieces
// have links high (a), low (b) or on both edges (c). l and r are the two
// strands of a chain, running in opposite directions.
const LINKS = [
  'larlbr', ' r  r ', 'ccrlbb', 'ccrbbr', 'lbr  r',
  'lccbbr', 'lcclbr', 'aar  r', 'lcrlbr', 'lcrbbr',
];
const SMALL = [
  [14,27,27,27,27,27,14], [6,14,6,6,6,6,15],
  [30,3,3,14,24,24,31], [30,3,3,14,3,3,30],
  [27,27,27,31,3,3,3], [31,24,24,30,3,3,30],
  [14,24,24,30,27,27,14], [31,3,3,6,6,12,12],
  [14,27,27,14,27,27,14], [14,27,27,15,3,3,14],
];

// The bibs run directly on the chain when he shifts to the small ring.
// With all four time tiles private there's still room for one continuous
// chain and the three tiles of the rider.
function downshift(stage, digits, t, tick) {
  const inverted = t === -1 || t === 0;
  const link = [31, [21, 13, 27, 22][tick & 3], 31];
  const rail = inverted ? [...Array(5).fill(0), ...link] : [...link, ...Array(5).fill(0)];
  for (let x = 0; x < 16; x++) if (x < 6 || x >= 10) stage.put(x, inverted ? 0 : 1, rail);
  for (const [i, x] of [1, 4, 11, 14].entries()) {
    const d = SMALL[digits[i]];
    stage.put(x, inverted ? 1 : 0, inverted ? [0, ...d] : [...d, 0]);
  }
}

function loops(stage, digits, tick, lifted) {
  const band = [7, 5, 7, 7];
  const strand = dir => Array.from({ length: 8 }, (_, i) => band[(i + tick * dir) & 3]);
  const link = [31, [27, 21, 27, 21][tick & 3], 31];
  const space = [0, 0, 0], mid = [0, 0];
  const part = {
    ' ': 32, l: strand(1), r: strand(-1).map(b => b << 2),
    a: [...link, ...mid, ...space], b: [...space, ...mid, ...link], c: [...link, ...mid, ...link],
  };
  // The chain jumps up onto the centre of the sprocket during a wheelie.
  // The two strands run on one casting, freeing one slot for the lifted front wheel.
  if (lifted) part.l = part.r = part.l.map((b, i) => i % 4 === 0 ? 31 : b << 1);
  for (const [i, col] of [0, 3, 10, 13].entries()) {
    const shape = LINKS[digits[i]];
    for (let k = 0; k < 6; k++) stage.put(col + k % 3, k < 3 ? 0 : 1, part[shape[k]]);
  }
}

const BACK = [
  '.....####.', '....######', '.....##.#.', '..###.###.', '.#####....',
];
const SHOULDERS = [
  '..........', '.....####.', '..#######.', '.###.##.#.', '####..###.',
];
const PEDALS = [
  ['####..#..#', '#####..###', '.#..##..#.'],
  ['####..#..#', '###.#..###', '.#.##...#.'],
  ['####..#..#', '#.###..###', '.#..##..#.'],
  ['###...#..#', '.###...###', '.##.##..#.'],
];
const WHEELIE = [
  '...####...', '..######..', '...##.#...', '..#####...',
  '..##......', '.###.....#', '.####...#.', '.#######..',
];
const RIM = [[17, 21, 17], [19, 21, 25], [17, 31, 17], [25, 21, 19]];
function rider(stage, tick, sprint, lift) {
  const upper = lift ? WHEELIE : [...(sprint ? SHOULDERS : BACK), ...PEDALS[tick & 3]];
  stage.put(7, 0, upper.map(r => r.slice(0, 5)));
  stage.put(8, 0, upper.map(r => r.slice(5)));
  const tyre = [14, ...RIM[tick & 3], 14];
  stage.put(7, 1, [4, 6, ...tyre, 0]);
  stage.put(8, 1, [4, 6, ...tyre, 0]);
  if (lift) stage.put(8, 1, [...tyre, 0, 0, 0]);
}

export default {
  name: 'Chainring',
  blurb: 'A cyclist pedals four loops of chain. He shifts down to a tiny gear every minute and crosses the finish line on one wheel at the hour.',
  panel: 'amber', bus: 'i2c100', fps: 5,
  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const turn = tick >= 150 ? tick - 300 : tick;
    const hour = f.m === (turn < 0 ? 59 : 0);
    const lift = hour && turn >= 2 && turn < 14;
    const sprint = turn >= -18 && turn < 18;
    const step = sprint ? turn : Math.floor((tick + 18) / 2);
    const digits = f.hh + f.mm;
    if (turn >= -2 && turn < 2) downshift(stage, digits, turn, tick);
    else loops(stage, digits, step, lift);

    rider(stage, step, sprint, lift);
    if (sprint && tick % 4 < 2) stage.put(6, 0, 0xb0);
    if (lift) {
      stage.text(9, 0, tick % 3 === 0 ? '+' : '*');
      stage.text(6, 1, tick % 3 === 0 ? '*' : '+');
    }
    stage.draw();
  },
};
