// A relay of vaults on the long diagonal of the glass. The two free
// columns between the boards are a 10 x 16 canvas for the bend and plant.
import { Stage } from '../js/kit.js';

// Broad standards, inclined corners and thin crossbars. A full post,
// the lead-in for one and the bar of four are all in the A00 ROM.
// Both scoreboards together need just five custom parts.
const SCORE = [
  'VoV', '/V_', 'BSU', 'SSV', 'A-V',
  'USB', 'VSB', 'AAV', 'VSV', 'USV',
];
const PIECE = {
  V: 0xff, '-': 0x2d, _: 0x5f, '/': 0x2f,
  o: [31, 31, 0, 0, 0, 0, 31, 31],
  U: [15, 31, 30, 28, 0, 0, 31, 31],
  B: [31, 31, 0, 14, 30, 31, 31, 30],
  A: [31, 31, 15, 7, 0, 0, 0, 0],
  S: [31, 31, 0, 31, 0, 0, 31, 31],
};
function board(st, x, row, text) {
  [...text].forEach((d, i) => {
    [...SCORE[d]].forEach((p, j) => st.put(x + i * 4 + j, row, PIECE[p]));
  });
}

// All x coordinates below count the five usable columns in a cell. A
// two-dot head stays two dots wide as it goes through a character seam.
function dot(st, x, y) {
  if (x >= 0 && x < 80 && y >= 0 && y < 16) st.dotAt(Math.floor(x / 5), y >> 3, x % 5, y % 8);
}

function sprite(st, x, y, rows) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; ++i) if (row[i] === '#') dot(st, x + i, y + j);
  });
}

const STRIDE = [
  ['...##...', '...##...', '..###..#', '.#.####.', '...##...', '..#..##.', '.##...#.'],
  ['....##..', '....##..', '...##..#', '..#####.', '.#.##...', '...##...', '....##..'],
  ['...##...', '...##...', '..####.#', '.#.####.', '...##...', '.##..##.', '.#....##'],
  ['...##...', '...##...', '...###.#', '..#####.', '...##...', '..###...', '...##...'],
];
const SET = [
  ['........', '...##...', '...##...', '..#####.', '..##..#.', '.#..#.#.', '##..###.'],
  ['........', '........', '...##...', '...##...', '..#####.', '.###..#.', '##..###.'],
];

// The bent pole is a quadratic with a fixed foot. Its control point
// moves furthest right as the athlete folds up and swings feet first.
// [top, grip x, grip y, bow x, pose] in the two-column planting box.
const PLANT = [
  [7, 5, 9, 7, ['..##', '..##', '...###', '..###', '..##', '..###', '.#..#', '##..##']],
  [5, 4, 6, 9, ['....#', '..###', '..###', '...##', '..###', '..##', '.####', '.#..#', '##..##']],
  [4, 4, 5, 11, ['....#', '..###', '..###', '...##', '..###', '.##.#', '.#..#', '##..##']],
  [4, 4, 4, 12, ['....#', '....#', '#.###', '#.###', '.###', '..##', '..###', '....#']],
  [0, 4, 3, 12, ['##', '.#', '.#..#', '.##.#', '..###', '..###', '..##', '..##']],
  [0, 5, 3, 10, ['.##', '..#', '..##', '...###', '...##', '..###', '..##', '..##']],
  [0, 6, 3, 9, ['....####', '....#', '...##', '...####', '...##', '..##', '..##']],
  [0, 7, 3, 8, ['......####', '.....##', '....##', '...#####', '...##', '...##']],
];

function plant(st, step) {
  const [top, x, y, bow, pose] = PLANT[step];
  sprite(st, 35, top, pose);
  for (let i = 0; i <= 32; ++i) {
    const u = i / 32;
    const bend = (1 - u) ** 2 * x + 2 * u * (1 - u) * bow + u * u * 7;
    const h = Math.round(y + (14 - y) * u);
    const edge = step <= 3 && h < 8 ? 4 : 9;
    dot(st, 35 + Math.min(edge, Math.round(bend)), h);
  }
}

// A three-cell run-up window. While the pole is level, its far end can
// be the long dash in ROM. The front foot comes down with the tip.
function approach(st, k) {
  const drive = k >= 40;
  const x = k < 31 ? (k - 31) * 2 : drive ? Math.round(30 * ((k - 40) / 26) ** 1.4) : 0;
  const edge = Math.floor(x / 5) + 3;
  const tip = drive ? 1 + Math.round(5 * Math.max(0, (k - 58) / 8)) : 2 + Math.round(Math.sin(k));
  const stride = k < 31 || drive ? STRIDE[k % 4] : SET[Math.floor(k / 3) % 2];
  // Give the runner a clean sky row below the starting blocks. Replace
  // the short patch of runway under his feet rather than merging them.
  for (let col = Math.floor(x / 5); col <= Math.floor((x + 7) / 5); ++col) {
    st.put(col, 1, 0x20);
  }
  sprite(st, x, 9, stride);
  const span = Math.min(edge * 5 - 1, 44) - x - 6;
  for (let i = 0; i <= span; ++i) {
    dot(st, x + 6 + i, 12 + Math.round((tip - 4) * i / span));
  }
  if (edge < 9 && tip === 3) st.put(edge, 1, 0xb0);
}

const CLEAR = [
  ['......###', '....###..', '...##....', '#####....', '##..##...'],
  ['....##...', '..######.', '###....##', '##..#....', '....##...'],
  ['..##.....', '..##..##.', '...#####.', '....##..#', '..##.....'],
  ['.......##', '..##...#.', '...####..', '...###...', '..##..#..'],
  ['.##....#.', '..##..##.', '...####..', '.##..###.', '.....##..'],
];
// The raised bar has just three dots of clearance above it. Flatten
// the poses for that jump, keeping both the feet and the head visible.
const HIGH = [
  ['....#####', '..###....', '##..##...'],
  ['...####..', '.###..###', '##..#....'],
  ['##.....##', '.######..', '...##....'],
  ['......###', '...####..', '##.##....'],
  ['.##....##', '..####.#.', '....###..'],
];
const FLOP = ['.......##', '.......#.', '.##...#..', '.#######.', '.##..##..'];
const SIT = ['..##....', '..##....', '...##...', '..###..#', '.#.#####'];
const WIN = ['#.##.#', '#.##.#', '.####.', '..##..', '.#..#.', '.#..#.'];

function clearBar(st, k, record, missed) {
  if (k <= 3) {
    // Release the pole back towards the runway. The hand and the top of
    // the pole share one of the two tiles used by the airborne figure.
    if (k < 2) for (let y = 5; y <= 7; ++y) dot(st, 40, y);
    for (let y = 8 + k; y < 15; ++y) {
      dot(st, 39 - Math.round((14 - y) * k / 3), y);
    }
  }
  if (k < 9) {
    const x = k < 4 ? [40, 41, 45, 50][k] : 40 + 3 * k;
    const top = !record && (k < 2 || k > 6) ? 1 : 0;
    sprite(st, x, top, (record ? HIGH : CLEAR)[Math.floor(k / 2)]);
  } else if (missed && k < 17) {
    sprite(st, 65, k === 10 ? 0 : 1, FLOP);
    st.text(k % 4 < 2 ? 12 : 15, 0, k % 2 ? '*' : '+');
  } else if (k < 13) {
    sprite(st, 65, k === 10 ? 0 : 1, SIT);
  } else if (k < 21) {
    if (record || k % 4 < 2) sprite(st, 66, 0, WIN);
    else sprite(st, 65, 0, STRIDE[3]);
  } else {
    sprite(st, 66 + (k - 21) * 3, 0, STRIDE[k % 4]);
  }
}

export default {
  name: 'Personal Best',
  blurb: 'Read the hour on the starting blocks and the minutes on the landing mat. After three practice vaults the next leap sets the minute, with a record clearance on the hour.',
  bus: 'i2c100', panel: 'green', fps: 5,

  frame(lcd, api, { fields: f }) {
    const st = new Stage(lcd);
    const n = f.s * 5 + Math.floor(f.ms / 200);
    const k = n % 75;
    const record = n >= 275 ? f.m === 59 : f.m === 0 && n < 25;
    const change = n < 4;

    // Under the landing the minute standards give by one cell. On an
    // hour jump the starting blocks recoil in the opposite direction.
    st.text(0, 1, '_________');
    st.text(9, 0, record && (k >= 66 || k <= 8) ? '------+' : '_______');
    if (k >= 28 && k < 66) st.put(15, 0, 0xa3);
    board(st, change && record ? 1 : 0, 0, f.hh);
    board(st, change ? 8 : 9, 1, f.mm);
    if (change) st.text(15, 1, n % 2 ? '*' : '+');

    // A comic spill on the second practice jump, well before the real one.
    if (k < 26) clearBar(st, k, record, n >= 150 && n < 175);
    else if (k < 67) approach(st, k);
    else plant(st, k - 67);
    if (record && k >= 9 && k < 24) {
      st.text(0, 1, k % 4 < 2 ? '*NEW PB*' : '+NEW PB+');
    }
    st.draw();
  },
};
