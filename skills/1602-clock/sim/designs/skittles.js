// Three triangles of skittles seen from the foul line. A triangle
// occupies two cells, repeated three times. A00 has a slash but no
// backslash, so its reflection gets a slot of its own. The ball (or
// its synchronised twin) and four sprung score plates make eight.
import { Stage } from '../js/kit.js';

const SCORE = [
  ['.###.', '##.##', '#...#', '#...#', '##.##', '##.##', '.###.'],
  ['..##.', '.###.', '..##.', '..##.', '..##.', '..##.', '.####'],
  ['.###.', '##.##', '...##', '..##.', '.##..', '##...', '#####'],
  ['####.', '...##', '...##', '..##.', '...##', '...##', '####.'],
  ['...#.', '..##.', '.#.#.', '##.#.', '#####', '...##', '...##'],
  ['#####', '##...', '####.', '...##', '....#', '##.##', '.###.'],
  ['..##.', '.##..', '##...', '####.', '##.##', '##.##', '.###.'],
  ['#####', '...##', '...#.', '..##.', '..##.', '.##..', '.##..'],
  ['.###.', '##.##', '#...#', '.###.', '##.##', '##.##', '.###.'],
  ['.###.', '##.##', '##.##', '.####', '...##', '..##.', '.##..'],
];

const GUTTER = ['.....', '#....', '.#...', '..#..', '...#.', '....#', '.....', '.....'];
const TRIANGLE = [
  '......#..#',
  '..#...#..#',
  '.###.##.##',
  '..#..##.##',
  '..#..##.##',
  '.###......',
  '#####.....',
  '.###......',
];

function rack(stage, q, line, real, gala) {
  const throwSide = line < 0 ? 0 : 2;
  const reset = real ? gala ? 21 : 17 : 10;
  const set = !real ? 0 : q === reset ? 4 : q === reset + 1 ? 2 : 0;
  // The front three lean together just before impact.
  const shape = TRIANGLE.slice();
  if (q === 46 || q === 47) {
    const lean = line < 0 ? -1 : 1;
    shape[1] = '.'.repeat(2 + lean) + '#' + '.'.repeat(2 - lean) + shape[1].slice(5);
    shape[2] = '.'.repeat(1 + lean) + '###' + '.'.repeat(1 - lean) + shape[2].slice(5);
  }
  const halves = [0, 5].map(start => shape.map((_, y) =>
    shape[y + set]?.slice(start, start + 5) ?? '.....'));
  for (let k = 0; k < 3; k++) {
    const target = real || k === throwSide;
    const hit = q - (real && k !== 1 ? 1 : 0);
    for (let j = 0; j < 2; j++) {
      const x = 5 + 2 * k + j;
      let tile = halves[j];
      if (target && hit >= 0 && q < reset) {
        if (hit === 0) tile = 0x2a;
        else if (hit < 3) tile = j ? 0x2f : GUTTER;
        else if (hit < 6) tile = 0x5f;
        else tile = q < reset - 2 ? 0x20 : 0x22;
      }
      stage.put(x, 0, tile);
    }
  }
  if (real && q >= 6 && q < reset - 2) {
    const sign = gala ? 'DOUBLE' : 'STRIKE';
    const spread = Math.min(q - 5, reset - 2 - q, 3);
    for (let i = 3 - spread; i < 3 + spread; i++) {
      stage.put(5 + i, 0, sign.charCodeAt(i));
      stage.put(5 + i, 1, gala && q % 4 < 2 ? 0xa5 : 0x5f);
    }
  }
  if (gala && q < 18) {
    stage.put(4, 0, q % 2 ? 0x2a : 0x58).put(11, 0, q % 2 ? 0x58 : 0x2a);
  }
}

// The finger holes roll across the ball as it comes closer.
// At the head pin the whole ball occupies just four dots.
function ball(q, size, y) {
  const hole = q % 4;
  const shapes = [
    ['.###.', '##.##', '#.###', '.###.'],
    ['.###.', '###.#', '##.##', '.###.'],
    ['.###.', '##.##', '###.#', '.###.'],
    ['.###.', '#.###', '##.##', '.###.'],
  ];
  const art = size === 2 ? ['..##.', '..##.'] :
    size === 3 ? ['..#..', '.###.', '..#..'] : shapes[hole];
  const tile = Array(8).fill('.....');
  art.forEach((bits, i) => { tile[y + i] = bits; });
  return tile;
}

function bowl(stage, q, line, gala) {
  const put = (x, size, y) => {
    const skin = ball(q, size, y);
    stage.put(x, 1, skin);
    if (gala) stage.put(15 - x, 1, skin);
  };
  if (q === 0) return;
  if (q < 12) {
    const progress = Math.min(1, (q - 1) / 6);
    const x = Math.round(7 + line + (5 - line) * progress);
    put(x, q < 3 ? 2 : q < 6 ? 3 : 5, Math.min(4, Math.floor(q / 2)));
  } else if (q < 16) {
    put(12, 5, 4);
  } else if (q < 26) {
    put(Math.max(7, 12 - (q - 16)), 5, 4);
  } else if (q < 46) {
    const sway = Math.round(Math.sin((q - 26) * Math.PI / 9));
    const aim = Math.round(line * Math.min(1, (q - 26) / 12));
    put(7 + aim + sway, 5, q > 41 ? 4 : 3);
  } else {
    put(7 + line, [5, 5, 3, 2][q - 46], [3, 2, 1, 0][q - 46]);
  }
}

// As the last pin falls the rack gives up its two tiles. The score
// gate can now travel through the row seam dot by dot. At :00 the
// hour gate reaches the bottom just as the minute gate starts down,
// so there are never two pairs straddling the seam at once.
function gate(stage, start, pair, q, trip) {
  const width = start === 0 ? 6 : 2;
  const travel = trip ? Math.abs(q - 12) - width : 10;
  const drop = travel <= 0 ? 8 : travel === 1 ? 5 : travel === 2 ? 2 : 0;
  for (let j = 0; j < 2; j++) {
    const x = start + j;
    const sign = [...SCORE[pair[j]], '.....'];
    if (!drop) {
      stage.put(x, 0, sign);
      stage.put(x, 1, 0x3d);
    } else if (drop === 8) {
      stage.put(x, 0, q === 12 ? 0x2a : 0x22).put(x, 1, sign);
    } else {
      const both = Array(16).fill('.....');
      sign.forEach((ink, row) => { both[drop + row] = ink; });
      stage.put(x, 0, both.slice(0, 8)).put(x, 1, both.slice(8));
    }
  }
}

export default {
  name: 'Ninepins',
  blurb: 'The left gate scores hours and the right scores minutes. A strike trips the minute gate as the ball rolls back, and a double sends both gates down on the hour.',
  bus: 'i2c100', panel: 'blue', fps: 5,
  frame(lcd, api, { fields: { hh, mm, s, m, ms } }) {
    const stage = new Stage(lcd);
    const tick = s * 5 + Math.floor(ms / 200);
    const q = (tick + 12) % 50;
    const round = Math.floor((tick + 12) / 50) % 6;
    const real = round === 0;
    // Release the second ball only when the two are touching.
    const gala = m === 59 ? tick >= 282 : m === 0 && tick < 11;
    // The aim belongs to the upcoming shot, the return to the last.
    const line = [0, -2, 2, 2, -2, 2][(round + (q >= 26 ? 1 : 0)) % 6];
    for (let i = 0; i < 2; i++) stage.put(2 + i, 0, 0x2f).put(13 - i, 0, GUTTER);
    stage.put(2, 1, 0x2f).put(13, 1, GUTTER);
    stage.put(4, 1, 0x2e).put(11, 1, 0x2e);
    rack(stage, q, line, real, gala);
    bowl(stage, q, line, gala);
    gate(stage, 0, hh, q, gala && real);
    gate(stage, 14, mm, q, real);
    if (stage.draw().overflow) throw Error('Ninepins overflow');
  },
};
