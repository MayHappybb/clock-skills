// The wasp's paper comb. Each arched wall is one of two free ROM
// parentheses. That leaves four slots for the moulded paper numerals and
// four for the feelers, wing, face and striped abdomen.
import { Stage } from '../js/kit.js';

const ink = s => s.split(' ');
const CAPS = [
  '.###. ##.## ##..# ##..# ##..# ##.## .###. .....',
  '..##. .###. ####. ..##. ..##. ..##. .#### .....',
  '.###. ##.## ...## ..##. .##.. ##... ##### .....',
  '.###. #..## ...## .###. ...## #..## .###. .....',
  '#..## #..## ##.## ##### ...## ...## ...## .....',
  '##### ##... ##... ####. ...## #..## .###. .....',
  '..##. .##.. ##... ####. ##.## ##.## .###. .....',
  '.#### ##.## ...## ..##. ..##. .##.. .##.. .....',
  '.###. ##.## ##.## .###. ##.## ##.## .###. .....',
  '.###. ##.## ##.## .#### ...## ..##. .##.. .....',
].map(ink);

const WINGS = [
  '.###. #..## #.#.# #.#.# #..#. #.#.. ##... #....',
  '..... .###. #..## #.#.# #..#. #.#.. ##... #....',
  '..... ..... ..... ..### .#..# #..#. #.#.. ##...',
  '..... ..... ..... ..... ..### .#..# ##.#. ###..',
].map(ink);
const FEELERS = [
  '..... ..... #.... .#..# ..#.# ..##. .###. #####',
  '..... ..... ..... #...# .#..# ..##. ..##. .###.',
  '..... ..... #.... .##.. ...## ....# .###. #####',
].map(ink);
const HEAD = [
  '#..## #.### ##### .#### #..#. ..#.. .#... .....',
  '##### #..## #.### ##### .#### #..#. .#.#. ....#',
  '#..## #.### ##### ####. #..#. ..#.. .#... .....',
  '##### #..## ##### ####. #..#. ..#.. .#... .....',
].map(ink);
const BODY = [
  '####. ##### #...# ##### ####. .###. ..##. ....#',
  '.###. ##### #...# ##### ##### .###. ..##. ...#.',
  '.###. ##### #...# ##### ####. .###. ...#. ....#',
].map(ink);

function nurse(stage, x, tick, working) {
  const bob = Math.floor(tick / 3) % 2;
  const pose = working ? 2 : bob;
  const flap = [0, 1, 2, 3, 2, 1][tick % 6];
  stage.put(x, 0, FEELERS[pose]);
  const blink = working ? tick % 3 === 0 : tick % 24 === 1;
  stage.put(x, 1, HEAD[blink ? 3 : pose]);
  stage.put(x + 1, 0, WINGS[flap]);
  stage.put(x + 1, 1, BODY[pose]);
}

function brood(stage, x, row, fill) {
  stage.put(x, row, 0x28);
  stage.put(x + 1, row, fill);
  stage.put(x + 2, row, 0x29);
}

// The mandibles draw the two old caps along the comb a cell at a time,
// press the paper flat, then push the new pair home. The edge chambers
// exchange places with the digits, keeping the useful pair together.
function comb(stage, row, value, tick, step, hour) {
  const active = hour || row === 1;
  const reach = active ? Math.max(0, Math.min(3, 4 - Math.abs(step))) : 0;
  const pressed = active && Math.abs(step) <= 1;
  const hatched = hour && step >= 4 && step < 19;
  if (!hatched) {
    if (reach === 0) {
      const feeding = [0xa5, 0x2e, 0xa1, 0x2e, 0x2e, 0xa5, 0x20, 0x20];
      const egg = feeding[(Math.floor(tick / 3) + row * 3) % 8];
      const hatch = hour && step >= -10 && step < -3;
      brood(stage, 6 + row, row, hatch ? (tick % 2 ? 0x2a : 0xa5) : egg);
    } else if (reach === 3) {
      brood(stage, row, row, step === 0 ? 0x2a : 0xa5);
    }
  }
  for (let i = 0; i < 2; i++) {
    const x = row + reach + 3 * i;
    const glyph = CAPS[value[i]];
    stage.put(x, row, pressed ? 0x5b : 0x28);
    stage.put(x + 1, row, pressed ? ['.....', ...glyph.slice(0, 7)] : glyph);
    stage.put(x + 2, row, pressed ? 0x5d : 0x29);
  }
}

export default {
  name: 'Paper Nursery',
  blurb: 'Hours fill the top row of the comb and minutes the one below. The wasp presses fresh paper caps each minute, and a brood takes wing on the hour.',
  panel: 'amber',
  bus: 'i2c100',
  fps: 5,

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const step = tick >= 280 ? tick - 300 : tick;
    const hour = step < 0 ? f.m === 59 : f.m === 0;
    comb(stage, 0, f.hh, tick, step, hour);
    comb(stage, 1, f.mm, tick, step, hour);

    const swarm = hour && step >= 4 && step < 19;
    if (swarm) {
      // Three animals still cost one animal's four tiles. The older ones
      // drift out to the right and a new nurse stays behind.
      const leave = Math.max(0, step - 13);
      nurse(stage, 7 + Math.min(3, leave), tick, false);
      nurse(stage, 10 + leave, tick, false);
      if (step >= 6) nurse(stage, 13 + leave, tick, false);
    } else {
      const working = step >= -6 && step < 4;
      const wander = Math.round(2 * (1 + Math.cos(tick * Math.PI / 25)));
      const x = 10 + Math.min(wander, Math.max(0, Math.abs(step) - 6));
      nurse(stage, x, tick, working);
      if (!working && x <= 12 && tick % 5 < 3) {
        stage.put(x + 3, 0, [0xde, 0xa5, 0x2e][tick % 5]);
      }
    }
    if (stage.draw().overflow) throw Error('Paper Nursery exceeded CGRAM');
  },
};
