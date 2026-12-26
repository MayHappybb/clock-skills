// A cress tray in section. Lush numerals above the waterline, fine
// filaments beneath. The root pattern streams past all four stems in sync.
import { Stage } from '../js/kit.js';

const ink = s => s.split(' ');
const CROP = [
  '.###. ##.## ##..# ##..# ##..# ##.## .###.',
  '..##. .###. #.##. ..##. ..##. ..##. #####',
  '.###. #..## ...## ..##. .##.. ##..# #####',
  '####. #..## ...## ..##. ...## #..## .###.',
  '#..## #..## ##.## ##.## ##### ...## ...##',
  '##### ##... ####. ...## ...## #..## .###.',
  '...## ..##. .##.. ####. ##..# ##.## .###.',
  '##### ##..# ...## ..##. .##.. .##.. ..##.',
  '.###. #..## #..## .###. ##..# ##..# .###.',
  '.###. ##.## #..## .#### ..##. .##.. ##...',
].map(ink);

// A thirsty shoot folds up on its stem. These are the six-row and
// five-row stages, pinched to keep both counters open even in an 8.
const FOLD = [
  '.###. ##..# ##.## ##.## #..## .###.',
  '..##. ####. ..##. ..##. ..##. .####',
  '.###. #..## ...## .###. ##... #####',
  '####. ...## .###. ...## #..## .###.',
  '##..# ##..# ##.## ##### ...## ...##',
  '##### ##... ####. ...## #..## .###.',
  '.#### ##... ####. ##.## ##.## .###.',
  '##### #..## ..##. .##.. .##.. ..#..',
  '.###. ##..# .###. #..## #..## .###.',
  '.###. ##.## ##.## .#### ...## .###.',
].map(ink);
const BUD = [
  '.###. ##.## ##.## ##.## .###.',
  '..##. .###. ..##. ..##. .####',
  '####. ...## .###. ##... #####',
  '####. ...## .###. ...## ####.',
  '##.## ##.## ##### ...## ...##',
  '##### ##... ####. ...## ####.',
  '.#### ##... ####. ##.## .###.',
  '##### ...## ..##. .##.. .##..',
  '.###. ##.## .###. ##.## .###.',
  '.###. ##.## .#### ...## .###.',
].map(ink);

const ROOTS = [
  '..#.. ..##. ..#.# .##.. #.#.. ..##. ...#. ..#..',
  '..#.. ..##. ..#.# .##.. #.#.. ..##. ..#.# .#...',
  '..#.. .##.. #.#.. ..##. ..#.# .##.. .#... ..#..',
  '..#.. .##.. #.#.. ..##. ..#.# .##.. #.#.. ...#.',
].map(ink);

const CRESS = [
  '..... ..... ..... ..... ..... ..... ##### ..#..',
  '..... ..... ..... ..... ..##. ..#.. ##### ..#..',
  '..... ..... ..... ##... .##.# ..##. ##### ..#..',
  '..... ..... ...## ##.#. .##.. ..#.. ##### ..#..',
  '..... ##... .#.## ..##. ..#.. ..#.. ##### ..#..',
].map(ink);

// A straw hat, rubber boots, and a rather slippery watering can.
// First the hat jumps, then it sprouts.
const HAT = [
  '..##. .#### .###. ##### .###. #.#.# ##..# .###.',
  '..... ..##. .#### .###. ##### .#### #.#.# ####.',
  '..##. .#### .###. ##### .###. ##### ##..# .###.',
  '.##.. ####. ##### ..... .###. #.#.# ##.## .###.',
  '##.## .###. ..#.. ##### .###. #.#.# ##.## .###.',
].map(ink);
const SMOCK = [
  '#.##. ###.# .###. ##### .###. .#.#. .#.#. ##.##',
  '..##. #.#.# ####. .###. ##### .###. .#.#. ##.##',
  '..##. ####. #.### .#### .###. .#.#. .#..# ##.##',
  '#...# .###. .###. ##### .###. .#.#. #...# #..##',
].map(ink);
const CAN = [
  '..... ...## #..#. ##.## .#### .##.# .#### .....',
  '#.... ##.## .#### ..### ..### ...## ..... .....',
  '..... ..... ..... #..## ##.## .#### .##.# .####',
  '..... ..... ..##. .###. ##.## .#### ...## ....#',
].map(ink);

const X = [2, 4, 8, 10];
const PLANT = [1, 3, 5, 7, 9, 11, 12, 13];
const DROP = [0x27, 0xa5, 0x2e];

function garden(stage, tick, step, hour, tending) {
  const pouring = step >= -8 && step < 2;
  const spill = hour && step >= 2 && step < 22;
  const peek = tick % 40;
  const back = !pouring && !spill && peek >= 13 && peek < 24;
  const x = back ? 15 : 14;
  let face = peek === 6 || peek === 31 ? 2 : peek >= 14 && peek < 20 ? 1 : 0;
  let body = back && (peek === 13 || peek === 23) ? 2 : 0;
  let can = 0, row = 1;
  if (pouring) {
    body = 2;
    face = step < -3 ? 1 : 0;
    can = step < -6 || step === 1 ? 1 : 3;
    row = can === 3 ? 0 : 1;
  } else if (spill) {
    face = step < 15 ? 3 : 1;
    body = step < 15 ? 3 : 1;
  } else if (face === 1) {
    body = 1;
    can = 2;
  }
  if (hour && step >= 11 && step < 27) face = 4;
  stage.put(x, 0, HAT[face]);
  stage.put(x, 1, SMOCK[body]);
  if (tending) stage.put(x - 1, 1, 0x59);
  else if (!spill) stage.put(x - 1, row, CAN[can]);
  else if (step < 10) stage.put(15, 0, 0x21);
}

// When the can goes flying its slot becomes a new pair of leaves.
// The extra seedlings grow in unison, sharing the original roots.
function flourish(stage, hairs, step) {
  const reach = Math.max(0, Math.min(10, step - 1, 22 - step));
  const shoot = CRESS[Math.min(4, Math.ceil(reach / 2))];
  for (let i = 0; i < PLANT.length; i++) {
    if (i >= reach) break;
    const x = PLANT[PLANT.length - 1 - i];
    stage.put(x, 0, shoot);
    if (x < 12) stage.put(x, 1, hairs);
    else if (x === 13) stage.put(x, 1, 0xdb);
  }
}

function sprout(n, step, tick) {
  const shoot = Math.abs(step);
  if (shoot <= 1) return ['.....', '.....', ...BUD[n], '..#..'];
  if (shoot <= 3) return ['.....', ...FOLD[n], '..#..'];
  const stem = ['..#..', '..##.', '..#..', '.##..'][Math.floor(tick / 3) % 4];
  return [...CROP[n], stem];
}

export default {
  name: 'Windowsill Cress',
  blurb: 'Read the four leafy numbers above the rim of the tray. A splash brings up a new minute, and on the hour even the gardener’s hat sprouts.',
  panel: 'green',
  bus: 'i2c100',
  fps: 5,

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = 5 * f.s + Math.floor(f.ms / 200);
    const step = tick >= 280 ? tick - 300 : tick;
    const hour = step < 0 ? f.m === 59 : f.m === 0;
    const pair = step < 0 ? f.m % 10 === 9 : f.m % 10 === 0;
    const numbers = f.hh + f.mm;
    const hairs = ROOTS[Math.floor(tick / 2) % 4];

    stage.text(0, 0, '_____________');
    stage.text(0, 1, '[           ]');
    stage.put(6, 0, 0x3a);
    for (let i = 0; i < 4; i++) {
      const thirsty = hour || i === 3 || (i === 2 && pair);
      stage.put(X[i], 0, sprout(numbers[i], thirsty ? step : 60, tick + i * 2));
      stage.put(X[i], 1, hairs);
    }
    for (const x of [3, 5, 7, 9]) {
      const bubble = (tick + 3 * ((x - 3) / 2)) % 12;
      if (bubble < 3) stage.put(x, 1, DROP[2 - bubble]);
    }

    // The little hand fork is a ROM Y. While the can is put away,
    // its tile can draw the shorter crop at the ends of the tray.
    const tending = step >= 27 && step <= 276;
    if (tending) {
      const height = Math.min(4, step - 26, 277 - step, 2 + Math.floor((tick % 24) / 8));
      for (const x of [1, 11]) {
        stage.put(x, 0, CRESS[height]);
        stage.put(x, 1, hairs);
      }
    }
    if (step >= -6 && step <= 2) {
      const shower = [12, 11, 9, 7, 5, 3, 1];
      for (let i = 0; i < (hour ? shower.length : pair ? 3 : 2); i++) {
        const t = step + 6 - i;
        if (t >= 0 && t < 5) stage.put(shower[i], 0, DROP[[1, 0, 0, 1, 2][t]]);
      }
    }
    garden(stage, tick, step, hour, tending);
    if (hour && step >= 2 && step < 22) flourish(stage, hairs, step);
    if (stage.draw().overflow) throw Error('Cress exceeded CGRAM');
  },
};
