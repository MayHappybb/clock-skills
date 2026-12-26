// Two owls perched on underscores. The tuft at the top left of a head is
// also the wing on its bottom right, so a whole bird is just six tiles.
// The pair share the plumage but keep four independent eyes.
import { Stage } from '../js/kit.js';

const EYES = [
  [14,27,27,27,27,27,14], [6,14,6,6,6,6,15],
  [14,27,3,6,12,24,31], [30,3,3,14,3,3,30],
  [3,7,11,27,31,3,3], [31,24,30,3,3,27,14],
  [14,24,24,30,27,27,14], [31,3,3,6,6,12,12],
  [14,27,27,14,27,27,14], [14,27,27,15,3,3,14],
];
const TUFT = [
  '#....', '###..', '####.', '##...', '###..', '####.', '#####', '..###',
];
const PRICKED = [
  '.#...', '.##..', '.####', '.##..', '###..', '####.', '#####', '...##',
];
const FLUFF = [
  '..###', '...##', '#...#', '.#.#.', '..#..', '###..', '#####', '#.#..',
];
const HOOT = [
  '..###', '#..#.', '##..#', '...##', '..#..', '###..', '#####', '#.#..',
];
const CLOSED = [0,0,0,14,27,17,0,0];
const HEART = [0,10,31,31,14,4,0,0];
const mirror = a => a.map(row => [...row].reverse().join(''));

function eye(n, blink, lookUp) {
  if (blink) return CLOSED;
  const digit = EYES[n];
  return lookUp ? [...digit, 0] : [0, ...digit];
}

// A gnat blinks as it flies from one perch to the other. The ROM ring,
// the middle dot and the full stop live at three different heights.
const FLIGHT = [
  [6, 0xa5], [6, 0xdf], [7, 0xa5], [7, 46], [8, 46], [9, 0xa5],
  [9, 0xdf], [8, 0xdf], [7, 0xa5], [8, 46], [7, 46], [6, 0xa5],
];

export default {
  name: 'Twit Twoo',
  blurb: 'Two owls watch a gnat. The owl on the right blinks in a fresh minute. Once an hour they shuffle together on the branch.',
  panel: 'green', bus: 'i2c100', fps: 5,
  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const turn = tick >= 150 ? tick - 300 : tick;
    const hour = f.m === (turn < 0 ? 59 : 0);
    const close = hour && turn >= -6 && turn < 19;
    const blink = turn === -1 || turn === 0;
    const [bug, mark] = FLIGHT[Math.floor(tick / 2) % FLIGHT.length];
    const hoot = close ? turn % 3 === 1 : tick % 15 < 3;
    const ear = blink || (tick + 1) % 10 < 3 ? PRICKED : TUFT;
    const chest = hoot ? HOOT : FLUFF;
    const digits = f.hh + f.mm;

    stage.text(0, 1, '________________');
    for (const [i, x] of (close ? [3,9] : [2,10]).entries()) {
      const wink = blink && (hour || i === 1);
      const up = close || (mark !== 46 && (i ? bug >= 7 : bug <= 8));
      stage.put(x, 0, ear).put(x + 3, 0, mirror(ear));
      stage.put(x, 1, mirror(ear)).put(x + 3, 1, ear);
      stage.put(x + 1, 1, chest).put(x + 2, 1, mirror(chest));
      stage.put(x + 1, 0, eye(digits[2 * i], wink, up));
      stage.put(x + 2, 0, eye(digits[2 * i + 1], wink, up));
    }

    if (close) {
      // After the hour the two zeros share a slot. The spare is a heart.
      if (turn > 0) {
        const shift = Math.floor(turn / 3) % 2;
        stage.put(7, 0, HEART).put(8, 0, HEART);
        stage.put(shift + 1, 0, HEART).put(14 - shift, 0, HEART);
      } else stage.put(turn % 2 === 0 ? 7 : 8, 0, 0xa5);
    } else {
      stage.put(bug, 0, mark);
      if (tick % 20 < 9) stage.put(0, 0, tick % 20 < 3 ? 0xa5 : 0xdf);
      if (tick % 20 >= 9) stage.put(15, 0, tick % 20 < 14 ? 0xdf : 0xa5);
    }
    stage.draw();
  },
};
