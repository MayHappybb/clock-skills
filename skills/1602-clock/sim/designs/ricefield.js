// A bird's-eye view of flooded paddies on either side of a track.
// Two reed beds, three horizontal terraces, a heron and a two-tile ox.
import { Stage } from '../js/kit.js';

const FIELD = [
  'LTR/LBR', 'FR / R ', 'DDR/LBB', 'DDR/BBR', 'LBR/  R',
  'LDD/BBR', 'LDD/LBR', 'TTR/  R', 'LDR/LBR', 'LDR/BBR',
];

// Narrow at the edges of the plots. The white glints travel on the inside,
// so even when both fields are full, neighbouring digits stay distinct.
function banks(tick, step, hour) {
  const depth = Math.max(0, Math.min(8, (hour ? 12 : 8) - Math.abs(step)));
  const left = [7, 7, 7, 7, 15, 7, 7, 7];
  const right = [28, 28, 30, 28, 28, 28, 28, 28];
  const r = Math.floor(tick / 2) % 8;
  left[r] = 5;
  right[7 - r] = 20;
  const full = depth === 8;
  const tide = [4, 2, 1, 0, 16, 8][tick % 6];
  const glint = [31, 14, 21, 14][(tick >> 1) % 4];
  const cap = [14, 31, depth > 3 ? 31 : glint];
  const bed = [depth > 3 ? 31 : glint, 31, 14];
  for (let i = 0; i < depth; i++) {
    left[7 - i] = i % 3 ? 15 : 11;
    right[7 - i] = i % 3 ? 30 : 26;
  }
  cap[2] &= ~tide;
  bed[0] &= ~tide;
  const mist = full && hour ? 10 : 0;
  return {
    L: left,
    R: right,
    T: [...cap, mist, 0, 0, 0, 0],
    B: [0, 0, 0, 0, mist, ...bed],
    D: [...cap, 0, 0, ...bed],
    F: 0x2f,
  };
}

const ink = s => s.split(' ');
const BIRD = {
  wait:   '.##.. .#.## .#... ..#.. ..##. .#### ##### .###.',
  look:   '..##. ..### .#... .#... ..##. .#### ##### .###.',
  crouch: '..... .##.. .#.## .#... ..##. .#### ##### .###.',
  bend:   '..... ..... .##.. .#.## ..#.. .#### ##### .###.',
  up:     '#.... ##... ###.. .###. .##.# ##### .###. #....',
  glide:  '..... ..... ..... .##.# ##### ###.. ..... .....',
  down:   '..... ..... ....# ##### .###. .##.. ##... #....',
};
for (const k in BIRD) BIRD[k] = ink(BIRD[k]);

const OX = [
  ['..... ..... .#### ##### ##### #.### ..#.. .##..', '#...# .#.#. ##### ##.## ##### ..### #.... ##...'],
  ['..... .#### ##### ##### #.### #.##. .#... #....', '#...# .#.#. ##### ##.## ##### ..### #.... .##..'],
  ['..... ..... .#### ##### ##### #.### ..#.. .#...', '..... #...# .#.#. ##### ##.## ##### #.### #....'],
  ['..... ..... .#### ##### ##### #.### ...#. ..##.', '..... #...# .#.#. ##### ##.## ##### #.### ##...'],
].map(p => p.map(ink));

// While the buffalo is behind the reeds, the same three slots can
// carry an entire pair of big birds, and the reflected sky below them.
const CROSSING = [
  ['..#.. ..##. ..### ...## ...## ..### ##### .....', '..... ..... ..... .##.. .#.## ###.. ##... .....'],
  ['..... ..... ###.. .#### ..### ##### ..... .....', '..... ..... .##.. .#.## ###.. ##... ..... .....'],
  ['..... ..... ..... ..... ...## ##### ..### .##..', '..... ..... .##.. .#.## ###.. ##... ..... .....'],
  ['..... ..... ..... ##### ..### ..##. .##.. .#...', '..... ..... .##.. .#.## ###.. ##... ..... .....'],
].map(p => p.map(ink));

function crossing(stage, tick, step) {
  const pair = CROSSING[[0, 1, 2, 3, 2, 1][tick % 6]];
  const level = 1 + Math.min(4, 6 - Math.abs(step));
  const water = [0, 0, 0, 0, 0, 0, 0, 0];
  const wave = [14, 28, 25, 19, 7][tick % 5];
  water[7 - level] = wave;
  water[8 - level] = 31;
  if (level >= 3) water[10 - level] = wave ^ 31;
  for (let x = 6; x < 10; x++) {
    stage.put(x, 0, pair[x % 2]);
    stage.put(x, 1, water);
  }
}

function meadow(stage, tick, step, hour) {
  if (hour && step >= -5 && step <= 5) {
    crossing(stage, tick, step);
    return;
  }
  const lifting = step >= -8 && step < (hour ? 11 : 6);
  const tug = step >= -4 && step < 4;
  const pose = [0, 0, 1, 1, 0, 2, 2, 1, 1, 0, 0, 0, 3, 2, 2][tick % 15];
  const ox = OX[tug ? (tick % 2 ? 2 : 3) : pose];
  const leaving = hour && (step === -6 || step === 6);
  const backing = step >= -8 && step < -1 && !hour;
  const x = leaving ? 9 : backing ? 7 : 8;
  stage.put(x - 1, 1, tug ? 0x76 : 0x2f);
  stage.put(x, 1, ox[0]);
  if (x < 9) stage.put(x + 1, 1, ox[1]);
  if (x === 7) stage.put(9, 1, 0x5f);
  else if (lifting) stage.put(6, 1, tug ? 0x2a : 0x5f);

  if (lifting) {
    const wing = BIRD[['up', 'glide', 'down', 'glide'][tick % 4]];
    const hop = Math.floor(Math.max(0, (6 - Math.abs(step + 1))) / 2);
    stage.put(6 + hop, 0, wing);
  } else {
    const neck = ['wait', 'wait', 'look', 'wait', 'crouch', 'bend', 'look', 'look', 'wait', 'wait'];
    const pose = neck[Math.floor(tick / 2) % neck.length];
    stage.put(6, 0, BIRD[pose]);
    stage.put(6, 1, pose === 'bend' ? 0x59 : 0x7c);
    stage.put(8, 0, 0xdf);
  }
}

export default {
  name: 'Paddy Crossing',
  blurb: 'Read the hours and minutes in the banks of two rice paddies. Each minute an ox tugs the sluice open, and on the hour two herons skim the flood.',
  panel: 'green',
  bus: 'i2c100',
  fps: 5,

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const step = tick < 280 ? tick : tick - 300;
    const time = f.hh + f.mm;
    const hour = step < 0 ? f.m === 59 : f.m === 0;
    const shapes = banks(tick, step, hour);
    for (let i = 0; i < 4; i++) {
      const x = [0, 3, 10, 13][i];
      FIELD[time[i]].split('/').forEach((row, r) => {
        for (let k = 0; k < 3; k++) {
          if (row[k] !== ' ') stage.put(x + k, r, shapes[row[k]]);
          else if (hour && Math.abs(step) < 8 && r === 1) {
            const p = (x + k + tick) % 5;
            if (p < 3) stage.put(x + k, r, [0x27, 0xa5, 0x2e][p]);
          }
        }
      });
    }
    meadow(stage, tick, step, hour);
    if (stage.draw().overflow) throw Error('Ricefield exceeded CGRAM');
  },
};
