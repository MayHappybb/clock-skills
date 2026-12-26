// Four springboks carry saddle cloths cut to fit their backs. One CGRAM
// drawing per cloth, plus the same four tiles for all four animals.
import { Stage } from '../js/kit.js';

const ink = s => s.split(' ');

// Heavy racing numerals with a clipped leading corner. One row of spring
// travel above and below the cloth lets it leave the animal’s back.
const SADDLES = [
  '.###. #..## #..## #..## #..## .###.',
  '..##. .###. #.##. ..##. ..##. .####',
  '####. ...## ..##. .##.. ##... #####',
  '####. ...## .###. ...## ...## ####.',
  '##.## ##.## ##.## ##### ...## ...##',
  '##### ##... ####. ...## ...## ####.',
  '.#### ##... ####. ##.## ##.## .###.',
  '##### ...## ..##. ..##. .##.. .##..',
  '.###. ##.## .###. ##.## ##.## .###.',
  '.###. ##.## ##.## .#### ...## ####.',
].map(ink);

// The head continues over the horizontal seam, right down to the white
// muzzle. The empty space below it is the swing of the foreleg.
const RUN = {
  land: [
    '.#..# #..#. #..#. .##.. #.##. .###. ####. ##.##',
    '#..## .#### ..### ..##. .##.. .#... #.... ##...',
    '##### ##### ....# ##### ...## ...#. ....# ...##',
    '##### ##..# #.... ..... ..... ..... ..... .....',
  ],
  fold: [
    '..#.# .#..# #..#. .##.. #.##. .###. ####. ##.##',
    '#.... .#### .#### ..### ..##. .##.. ...#. ...##',
    '....# ##### ##### ....# ##### ...## ..#.. .##..',
    '##### ###.# ##... #.... ..... ..... ..... .....',
  ],
  drive: [
    '..... .#..# #..#. #..#. .##.. ####. ####. ##.##',
    '#...# .#### .#### ..### .###. ..#.. .#... ##...',
    '....# ##### ##### ....# ##### ...## ...#. ...##',
    '##### ##..# #.... #.... ..... ..... ..... .....',
  ],
  fly: [
    '.#..# #..#. #..#. .##.. ####. .###. ##.## #####',
    '..### ##### ..### .###. .#... #.... ..... .....',
    '##### ##### ....# ##### ...## ....# ..... .....',
    '##..# ##... #.... ..... ..... #.... .##.. .....',
  ],
  reach: [
    '.#..# #..#. #..#. .##.. #.##. .###. ####. ##.##',
    '#.### .#### ..### .###. ..#.. .#... #.... .....',
    '##### ##### ....# ##### ...## ....# ..... .....',
    '##### ##..# #.... ..... ..... #.... .#... .##..',
  ],
  pronk: [
    '#..#. #...# .#..# .#.#. ####. ####. ##.## #####',
    '..### ##### .#### ..##. ..#.. ..##. ..... .....',
    '##### ##### ....# ##### ...#. ...## ..... .....',
    '##... #.... #.... ..... ..... ..... ..... .....',
  ],
  // At full extension the throat clears the seam. Spend its lower tile
  // above the shoulder instead, to make a gap beneath the hooves.
  high: [
    '.#..# #..#. .#.#. #.#.. ####. ##.## ##### ##..#',
    '.#### ..### .###. ...#. ...## ..... ..... .#.#.',
    '##### ....# ##### ...## ..##. ..... ..#.. #.#..',
    '..... ..... ..... ..... ..... ..... ...## #####',
  ],
  apex: [
    '.#..# #..#. .#.#. ####. ##.## ##### ##..# #....',
    '##### .###. .#... ..##. ..... ..... #...# #.#.#',
    '....# ##### ...#. ...## ..... ..... ...#. ..##.',
    '..... ..... ..... ..... ..... ...## ##### #####',
  ],
  tuck: [
    '#..#. #...# .#..# .#.#. ####. ##.## ##### ##...',
    '##### .#### ..### .##.. ..##. ..... ..... .....',
    '##### ....# ##### ...## ..##. ..... ..... .....',
    '#.... #.... ..... ..... ..... ..... ..... .....',
  ],
};
for (const k of Object.keys(RUN)) RUN[k] = RUN[k].map(ink);

const STRIDE = ['land', 'fold', 'drive', 'fly', 'fly', 'reach'];
const START = [0, 4, 9, 13];
// Both movements begin at the same footfall six beats before the turn.
const CHANGE = [
  'land', 'fold', 'fold', 'drive', 'pronk', 'tuck',
  'tuck', 'pronk', 'pronk', 'fly', 'fly', 'reach',
];
const THICKET = [
  'land', 'fold', 'fold', 'drive', 'pronk', 'high',
  'apex', 'apex', 'high', 'tuck', 'pronk', 'reach',
  'land', 'fold', 'drive', 'high', 'apex', 'reach',
  'land', 'fold', 'drive', 'fly', 'fly', 'reach',
];

export default {
  name: 'Springbok',
  blurb: 'Read the numbers riding on the four springboks. The leader springs into a fresh saddle cloth every minute and on the hour the whole herd pronks over a thorn thicket.',
  panel: 'amber',
  bus: 'i2c100',
  fps: 5,

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const time = f.hh + f.mm;
    const step = tick >= 290 ? tick - 300 : tick;
    const hour = step < 0 ? f.m === 59 : f.m === 0;
    const pair = step < 0 ? f.m % 10 === 9 : f.m % 10 === 0;
    const motion = hour ? THICKET : CHANGE;
    const gait = motion[step + 6] ?? STRIDE[tick % 6];
    const airborne = gait === 'high' || gait === 'apex';
    const [head, rump, chest, extension] = RUN[gait];
    // The little herd runs in lockstep. Every few strides a nose goes
    // up, ears flick and the white rump patches flash in the air.
    const stride = Math.floor(tick / 6);
    const sniff = stride % 7 === 4 && gait === 'fly';
    const blink = stride % 5 === 3 && gait === 'land';
    const ears = sniff ? RUN.pronk[0] : blink ? head.slice(0, 7).concat('#####') : head;
    const tail = sniff ? ['#..##', '.####', ...rump.slice(2)] : rump;

    for (let i = 0; i < 4; i++) {
      const x = START[i];
      const jump = hour || i === 3 || pair && i === 2;
      stage.put(x + 2, 0, ears);
      stage.put(x, 1, tail);
      stage.put(x + 1, 1, chest);
      const glyph = Array(8).fill('.....');
      const loose = jump && step >= -2 && step < 3;
      const y = airborne || loose ? 0 : gait === 'fold' || gait === 'drive' ? 2 : 1;
      glyph.splice(y, 6, ...SADDLES[time[i]]);

      if (airborne) {
        // The haunch rises into the spare space under each number.
        glyph[7] = gait === 'apex' ? '#####' : '#.###';
        stage.put(x, 0, glyph);
        stage.put(x + 1, 0, extension);
        stage.put(x + 2, 1, 0x76);
      } else {
        // A loose cloth pitches forward at the peak and falls back into
        // place. Only the number that is actually current is ever printed.
        const pitch = !hour && jump && step >= -1 && step <= 1;
        stage.put(x + (pitch ? 1 : 0), 0, glyph);
        stage.put(x + 2, 1, extension);
        if (loose) stage.put(x + (pitch ? 0 : 1), 0, step === 0 ? 0x2a : 0xa5);
      }
    }

    for (const x of [3, 8, 12]) {
      const k = (tick + x) % 6;
      if (hour && step >= -9 && step <= 13) {
        if (step < -6) stage.put(x, 0, 0x21);
        stage.put(x, 1, airborne ? 0x59 : step < -6 || step > 11 ? 0x2c : 0x76);
      } else if (k < 3) stage.put(x, 1, [0x2e, 0xa4, 0x27][k]);
    }
    stage.put(7, 0, 0xa5);
    stage.put(7, 1, 0xa5);

    if (stage.draw().overflow) throw Error('Springbok exceeded CGRAM');
  },
};
