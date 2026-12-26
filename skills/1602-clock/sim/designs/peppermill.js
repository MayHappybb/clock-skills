// Big kernels and fine grains. Four tiles carry the hour through a
// sequence of whole, cracked and powdered peppercorns. Two more turn
// the mill, leaving one each for the figures coming out of the drawer.
import { Stage } from '../js/kit.js';

// A cap, a foot, both ends clear of each other or a full column of seeds.
const COARSE = [
  ['SAS', 'SBS'],
  ['AS ', 'BSB'],
  ['CCS', 'SBB'],
  ['CCS', 'BBS'],
  ['SBS', '  S'],
  ['SCC', 'BBS'],
  ['SCC', 'SBS'],
  ['AAS', '  S'],
  ['SCS', 'SBS'],
  ['SCS', 'BBS'],
];

// At the other end of the mill the strokes taper down to one dot.
const MEAL = [
  ['.###.', '#..##', '#..##', '##..#', '##..#', '.###.'],
  ['.##..', '###..', '.##..', '.##..', '.##..', '####.'],
  ['####.', '...##', '..##.', '.##..', '##...', '#####'],
  ['####.', '...##', '..##.', '...##', '#..##', '.###.'],
  ['...##', '..###', '.#.##', '#..##', '#####', '...##'],
  ['#####', '##...', '####.', '...##', '#..##', '.###.'],
  ['.###.', '##...', '####.', '##..#', '##..#', '.###.'],
  ['#####', '...##', '...#.', '..##.', '.##..', '.##..'],
  ['.###.', '##.##', '.###.', '##.##', '##.##', '.###.'],
  ['.###.', '#..##', '#..##', '.####', '...##', '.###.'],
];
const EMPTY = '.....';

function parts(phase, grain) {
  // Light runs around the hull. The two visible sides turn against
  // each other as they would on a pair of counter-rotating burrs.
  const crack = ['#.###', '##.##', '###.#', '#####'];
  const a = crack[phase % 4], b = crack[3 - phase % 4];
  let hi = ['.###.', a, '.###.'];
  let lo = ['.###.', b, '.###.'];
  let stem = ['.###.', '#####', a, '.###.', '.###.', b, '#####', '.###.'];
  if (grain === 1) {
    hi = ['.#.##', '####.', '.###.'];
    lo = ['.###.', '.####', '##.#.'];
    stem = [...hi, '.#.#.', '.#.#.', ...lo];
  } else if (grain === 2) {
    hi = ['#.#.#', '.###.', '..#..'];
    lo = ['..#..', '.###.', '#.#.#'];
    stem = [...hi, '.#.#.', '#.#.#', ...lo];
  }
  const clear = [EMPTY, EMPTY, EMPTY];
  return {
    A: [...hi, EMPTY, EMPTY, ...clear],
    B: [...clear, EMPTY, EMPTY, ...lo],
    C: [...hi, EMPTY, EMPTY, ...lo],
    S: stem,
    ' ': 32,
  };
}

// A00 long dashes meet the top of the barrel at row 3. As the grip
// crosses a flute it borrows the flute's pattern for its bottom rows.
// The teeth across the mouth of the grinder share just one slot.
function mill(stage, phase, opened) {
  const x = [15, 15, 14, 12, 10, 9, 8, 8, 9, 11, 13, 14][phase];
  const near = phase >= 6;
  const wheel = ['#####', '###.#', '##.##', '#.###'][phase % 4];
  const teeth = phase % 2 ? '#.#.#' : '.#.#.';
  const barrel = [EMPTY, EMPTY, EMPTY, '#####', '.###.', wheel, '#####', teeth];
  if (opened) barrel.splice(5, 3, '#####', teeth, phase % 2 ? '...#.' : '.#...');
  for (let c = Math.min(10, x); c <= Math.max(13, x); c++)
    stage.put(c, 0, c >= 10 && c <= 13 ? barrel : 0xb0);
  const grip = near ? ['.###.', '##.##', '#####'] : [EMPTY, '.###.', '.###.'];
  const handle = x >= 10 && x <= 13 ? [...grip, ...barrel.slice(3)] :
    [...grip, x < 10 ? '..###' : '###..', EMPTY, EMPTY, EMPTY, EMPTY];
  stage.put(x, 0, handle);
}

function drawer(stage, digits, u, phase) {
  // The outgoing drawer slides to the right. A fresh impression starts
  // up against the teeth, drops to the floor and bounces once.
  const x = u === -1 ? 13 : u === -2 || u === -3 ? 12 : 11;
  const height = u === 0 ? 0 : u === 1 || u === 3 || u === -1 ? 2 : 1;
  stage.text(x - 1, 1, '[').text(x + 2, 1, ']');
  for (let i = 0; i < 2; i++) {
    const tile = Array(8).fill(EMPTY);
    tile.splice(height, 6, ...MEAL[digits[i]]);
    stage.put(x + i, 1, tile);
  }
  if (x > 11) stage.put(10, 1, 0xb0);
  if (x > 12) stage.put(11, 1, 0xb0);
  // A fleck hops away from the mill. Loose grounds fly from the ejected
  // drawer as the next one drops into place.
  const step = phase % 6;
  stage.put(9 - Math.floor(step / 3), 1, [0x27, 0xa5, 0x2e, 0xa5, 0x2e, 32][step]);
  if (x === 11) {
    if (u >= 0 && u < 4) {
      stage.put(14, 1, [0x3a, 0xa5, 0x2e, 32][u]);
      stage.put(15, 1, [0x27, 0x3b, 0xa5, 0x2e][u]);
    } else if (phase % 6 >= 3) {
      stage.put(phase % 6 === 3 ? 14 : 15, 1, [0x27, 0xa5, 0x2e][step - 3]);
    }
  }
}

export default {
  name: 'Coarse & Fine',
  blurb: 'Whole peppercorns spell the hour. The crank ejects the minute drawer and grinds a fresh pair of numbers, cracking even the big kernels on the hour.',
  panel: 'green',
  fps: 5,
  bus: 'i2c100',

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = 5 * f.s + Math.floor(f.ms / 200);
    const u = tick < 150 ? tick : tick - 300;
    const hour = u < 0 ? f.m === 59 : f.m === 0;
    const phase = (Math.abs(u) < 12 ? 2 * tick : tick) % 12;
    const grain = hour && Math.abs(u) < 7 ? (Math.abs(u) < 3 ? 2 : 1) : 0;
    const cells = parts(phase, grain);
    for (let i = 0; i < 2; i++) {
      const rows = COARSE[f.hh[i]];
      rows.forEach((row, y) => [...row].forEach((part, c) => stage.put(i * 4 + c, y, cells[part])));
    }
    // The big flecks jump from the hopper in two little arcs. An arm
    // passing in front briefly hides them on their way into the mill.
    if (grain) {
      const arc = (tick + 6) % 6;
      stage.put(7 + Math.floor(arc / 2), 0, [0x2e, 0xa5, 0x2a, 0x27, 0xa5, 0x2e][arc]);
      stage.put(9 - Math.floor(arc / 2), 0, [0xa5, 0x27, 0xdf, 0x2a, 0x2e, 0x2e][arc]);
    }
    mill(stage, phase, Math.abs(u) <= 3);
    drawer(stage, f.mm, u, phase);
    stage.draw();
  },
};
