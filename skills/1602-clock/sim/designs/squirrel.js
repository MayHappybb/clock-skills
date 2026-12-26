// Acorns cut in relief. Each numeral ends in a point and fits under
// the same scaly cup. Four nuts + one cup + three courier tiles = eight.
import { Stage } from '../js/kit.js';

const CUT = [
  '.###. ##..# ##..# ##..# ##..# ##..# .###. ..#..',
  '..##. .###. #.##. ..##. ..##. ..##. .###. ..#..',
  '.###. #..## ...## ..##. .##.. ##... ##### ..#..',
  '.###. #..## ...## ..##. ...## #..## .###. ..#..',
  '#..## #..## #..## ##### ...## ...## ...## ...#.',
  '##### ##... ####. ...## ...## #..## .###. ..#..',
  '..##. .##.. ##... ####. ##..# ##..# .###. ..#..',
  '##### ...## ...## ..##. ..##. .##.. .##.. ..#..',
  '.###. ##..# ##..# .###. #..## #..## .###. ..#..',
  '.###. #..## #..## .#### ...## ..##. .##.. ..#..',
].map(s => s.split(' '));

const TOP = [
  '...## ..### .#... ###.. ..#.. .###. ##.## .....',
  '...## ..### ..#.. ##### ..#.. .###. ##.## .....',
  '##... ###.. ...#. ..### ..#.. .###. ##.## .....',
].map(s => s.split(' '));

// Three tiles for one brush-tailed courier. Its eye, paws and the white
// curl inside the brush survive the full stretch of a run.
const POSE = {
  wait: [
    '.###. ##### ##..# ##.## ##.#. .##.. ..### .....',
    '..... ....# ...## ..### .#### ##### ####. .####',
    '#.... ####. ##.#. ##### ##... .###. .#... ##...',
  ],
  perk: [
    '..### .#### ##..# ##.## ##.#. .##.. ..### .....',
    '....# ...## ...## ..### .#### ##### .#### .####',
    '.#... ###.. #.##. ##### ##... ####. .#... ##...',
  ],
  crunch: [
    '..... .###. ##### ##..# ##.## .##.. ..### .....',
    '..... ..... ...## ..### .#### ##### ####. .####',
    '..... #.... ####. ##.#. ##### .##.# .###. ##...',
  ],
  nibble: [
    '.###. ##### ##..# ##.## ##.#. .##.. ..### .....',
    '..... ....# ...## ..### .#### ##### .#### .####',
    '#.... ####. ##.#. ##### ##..# .###. ..#.. ##...',
  ],
  dash: [
    '..... .###. ##### ##..# .#.## ..### ....# .....',
    '..... ..... ..... ...## .#### ##### ##### ##...',
    '..... #.... ####. ##.#. ##### ###.. #..## .....',
  ],
  bound: [
    '.###. ##### ##..# .#.## ..### ....# ..... .....',
    '..... ..... ....# ..### ##### ####. ..... .....',
    '#.... ####. ##.#. ##### ###.. #..## ..... .....',
  ],
  heave: [
    '.###. ##### ##..# ##.## ##.#. .##.. ..### .....',
    '..... ..... ...## ..### .#### ##### ####. .###.',
    '..... #.... ####. ##.#. ##### ##..# .#### ...##',
  ],
};
for (const name of Object.keys(POSE)) {
  POSE[name] = POSE[name].map(s => s.split(' '));
}

function squirrel(stage, x, face, pose, tumble) {
  const body = POSE[pose];
  for (let i = 0; i < 3; i++) {
    const tile = face > 0 ? body[i] : body[2 - i].map(r => [...r].reverse().join(''));
    stage.put(x + i, tumble ? 0 : 1, tumble ? [...tile].reverse() : tile);
  }
}

const OAK = [0, 2, 13, 15];
const PULL = [0, 1, 2, 3, 3, 3, 3, 3, 2, 1, 0];
const CHEW = ['wait', 'perk', 'perk', 'wait', 'nibble', 'crunch', 'nibble', 'crunch'];
const FLAKE = [0x27, 0xa5, 0x2e];

// Two dashes in every twelve seconds, with a different nibbling rhythm
// at each end. The last trip of the minute continues into the delivery.
function forage(tick) {
  const phase = tick % 60;
  const face = phase < 25 || phase >= 45 ? 1 : -1;
  const run = phase < 5 || phase >= 55 || (phase >= 26 && phase < 36);
  const x = phase < 5 ? 7 + (phase >> 1) :
    phase < 26 ? 9 : phase < 36 ? 9 - ((phase - 24) >> 1) :
    phase < 55 ? 4 : 4 + ((phase - 53) >> 1);
  const pose = run ? (tick % 2 ? 'dash' : 'bound') : CHEW[(tick + Math.floor(tick / 60)) % 8];
  return { x, face, pose };
}

// As each branch recoils the two nuts travel together, in reading order.
// The squirrel always stops a cell short of the first minute carving.
function deliver(step, pull, hour) {
  let x = 10 - pull, face = 1, pose = 'heave', tumble = false;
  if (step < -6) {
    x = Math.min(9, step + 19);
    pose = step % 2 ? 'bound' : 'dash';
  } else if (step === -6) {
    x = 9;
    pose = 'perk';
  } else if (step >= -2 && step <= 0) {
    pose = step % 2 ? 'nibble' : 'crunch';
  } else if (step > 5) {
    x = 9;
    pose = step === 6 ? 'crunch' : 'perk';
  }
  if (hour && step >= 2 && step < 9) {
    tumble = true;
    face = step >= 5 ? -1 : 1;
    pose = step % 2 ? 'wait' : 'perk';
    x = [8, 9, 8, 7, 7, 8, 9][step - 2];
  }
  return { x, face, pose, tumble };
}

export default {
  name: 'Winter Store',
  blurb: 'Hours hang from the left oak, minutes from the right. A squirrel gnaws a fresh pair of acorns every minute and gets tossed into the air when both boughs spring back on the hour.',
  bus: 'i2c100',
  panel: 'blue',
  fps: 5,

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const step = tick >= 285 ? tick - 300 : tick;
    const hour = step < 0 ? f.m === 59 : f.m === 0;
    const pull = PULL[step + 5] ?? 0;
    const numbers = f.hh + f.mm;
    const delivering = step >= -15 && step < 10;
    const action = delivering ? deliver(step, pull, hour) : forage(tick);

    // The branch and snowbank are stock bars. The cups share a sway,
    // then whip from side to side as the nuts slide home.
    const gust = (step >= -5 && step <= 7) || tick % 50 >= 46;
    const sway = gust ? [1, 0, 1, 2][tick % 4] : 1;
    for (const x of [1, 3, 12, 14]) stage.put(x, 0, 0x2d);
    for (const x of [4, 11]) stage.put(x, 0, 0xde);
    for (let x = 4; x <= 11; x++) {
      const snowline = x > 2 + (hour ? pull : 0) && x < 13 - pull;
      if (snowline) stage.put(x, 1, 0x5f);
    }
    for (let i = 0; i < 4; i++) {
      const x = OAK[i];
      const dx = i < 2 ? (hour ? pull : 0) : -pull;
      const shell = [...CUT[numbers[i]]];
      if (dx && step % 2 === 0) {
        shell.pop();
        shell.unshift('.....');
      }
      stage.put(x, 0, TOP[sway]);
      stage.put(x + dx, 1, shell);
    }

    for (let k = 0; k < 2; k++) {
      const t = tick + k * 2;
      const x = 5 + (k * 3 + Math.floor(t / 5)) % 6;
      if (t % 5 < 3) stage.put(x, 0, FLAKE[t % 5]);
    }
    if (hour && step >= -10 && step < 12) {
      for (let x = 4; x <= 11; x++) stage.put(x, 0, [0x2a, 0x2e, 0x27, 0xa5][(tick + x) % 4]);
    } else if (step >= -3 && step < 4) {
      stage.put(action.x + 2, 0, step === 0 ? 0x2a : FLAKE[(tick + 1) % 3]);
    } else if (!delivering && (action.pose === 'crunch' || action.pose === 'nibble')) {
      const nose = action.face > 0 ? action.x + 3 : action.x - 1;
      stage.put(nose, 1, action.pose === 'nibble' ? 0xa1 : 0x2e);
    }
    squirrel(stage, action.x, action.face, action.pose, action.tumble);
    if (stage.draw().overflow) throw Error('Winter Store exceeded CGRAM');
  },
};
