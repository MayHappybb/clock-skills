// Rural Delivery. A postman flicks a letter up to the box. The spring
// catches it, changes the address and fires the reply back at his hat.
// In the air the two stamps each need both rows. The postman stoops
// into a single cell and the letter folds down to just the two stamps.
import { Stage } from '../js/kit.js';

// The cut-out parcel numbers share a round tin roof and a straight sill.
const address = [
  [2, 5, 5, 5, 2], [2, 6, 2, 2, 2], [6, 1, 2, 4, 7],
  [6, 1, 2, 1, 6], [1, 3, 5, 7, 1], [7, 4, 6, 1, 6],
  [3, 4, 6, 5, 2], [7, 1, 2, 2, 4], [2, 5, 2, 5, 2],
  [2, 5, 3, 1, 6],
];

// A brisk right slant on the stamps, downstrokes cut twice as wide.
const ink = [
  [6, 11, 11, 19, 17, 25, 14], [3, 7, 3, 6, 6, 12, 30],
  [14, 19, 3, 6, 12, 24, 31], [15, 3, 6, 14, 3, 19, 30],
  [3, 7, 13, 21, 31, 6, 6], [15, 12, 14, 3, 3, 19, 30],
  [7, 12, 24, 30, 19, 19, 14], [31, 3, 6, 6, 12, 12, 24],
  [6, 11, 11, 14, 19, 19, 14], [6, 11, 11, 15, 3, 6, 28],
];

// Flag hinged at the right-hand end of the mailbox.
const lever = [
  [0, 0, 0, 0, 16, 31, 7, 7],
  [0, 0, 3, 7, 6, 12, 24, 0],
  [28, 28, 16, 16, 16, 16, 16, 0],
  [0, 14, 14, 8, 8, 8, 24, 0],
];
const letter = [
  [0, 0, 31, 17, 27, 21, 17, 31],
  [0, 7, 25, 17, 27, 21, 19, 28],
  [0, 28, 19, 17, 27, 21, 25, 7],
];
const strides = [
  [6, 14, 27, 15, 14, 10, 17, 25],
  [6, 30, 11, 15, 14, 6, 4, 12],
  [6, 14, 11, 31, 14, 13, 21, 3],
  [6, 14, 27, 15, 14, 6, 6, 14],
];

function postman(scene, x, k, duck, bend, blink) {
  if (duck) {
    scene.put(x, 1, [7, 31, 11, 15, 6, 15, 31, 27]);
    return;
  }
  const step = k % 4;
  const head = [7, 15, 31, 9, blink ? 15 : 13, 31, 14];
  if (bend) {
    scene.put(x, 0, [0, 0, 0, 0, ...head.slice(0,4)]);
    scene.put(x, 1, [...head.slice(4), 6, 31, 15, 22, 27]);
    return;
  }
  scene.put(x, 0, step % 2 ? [0, ...head] : [...head, 4]);
  scene.put(x, 1, strides[step]);
}

function send(scene, x, y, digits) {
  for (let i=0; i<2; i++) {
    const number = ink[digits[i]];
    for (let row=0; row<2; row++) {
      const tile = Array.from({length:8}, (_, j) => number[8 * row + j - y] || 0);
      if (tile.some(Boolean)) scene.put(x+i, row, tile);
    }
  }
}

export default {
  name: 'Rural Delivery',
  blurb: 'Hours on the tin mailbox, minutes on the postman’s flying stamps. The spring flag snaps up to dispatch a new minute, and letters pour out of the box on the hour.',
  panel: 'gray', bus: 'i2c100', fps: 5,

  frame(lcd, api, { fields: f }) {
    const scene = new Stage(lcd);
    const k = f.s * 5 + Math.floor(f.ms/200);
    const t = k >= 270 ? k - 300 : k;
    const rush = t < 0 ? f.m === 59 : f.m === 0;
    const flying = t >= -7 && t <= 8;
    const volley = rush && t > 8 && t <= 27;
    const step = Math.floor(k / 2);

    // A few tufts passing the route. The letter has its own loping gait.
    for (let x=0; x<16; x++) {
      const p = (x + 210 - step) % 6;
      if (p === 1 || p === 4) scene.put(x, 1, p === 1 ? 0x5f : 0x2e);
    }
    scene.text(1, 1, '|/');
    for (let i=0; i<2; i++) {
      const n = address[f.hh[i]];
      const roof = i ? 30 : 15;
      scene.put(1+i, 0, [roof, 31, ...n.map(r => 31 ^ (r<<1)), 31]);
    }
    const flag = t === -1 ? 1 : t === 0 ? 2 : t > 0 && t < (rush ? 24 : 14) ? 3
      : t === (rush ? 24 : 14) ? 1 : 0;
    scene.put(3, 0, lever[flag]);

    // Five even steps down the road and back as the camera walks
    // alongside him. He finishes each round three cells from the box.
    const approach = t < 0 ? -t : t;
    const gait = Math.round(1.5 - 1.5 * Math.cos(Math.PI * (k-10) / 28));
    const x = approach <= 10 ? 8 : 8 + gait;
    const duck = flying || volley;
    // Two swallows keep station above the hedges.
    if (!duck) {
      const bird = 5 + Math.floor(k / 6) % 10;
      if (bird !== x + 3) scene.put(bird, 0, step % 3 ? 0xeb : 0xde);
      if (bird - 1 !== x + 3) scene.put(bird-1, 0, step % 4 ? 0xde : 0xeb);
    }
    const stand = rush ? 28 : 9;
    const bend = (t >= -10 && t < -7) || (t >= stand && t < stand+2);
    postman(scene, x+3, k, duck, bend, k % 25 === 0);

    if (volley) {
      // The last letter clears the right edge just before he stands up.
      const run = t - 9;
      for (let i=0; i<4; i++) {
        const c = 4 + run - i*2;
        if (c >= 4) scene.put(c, 0, letter[1 + (k % 2)]);
      }
    } else if (!flying) {
      scene.put(x+2, 1, letter[step % 3]);
    }
    if (flying) {
      const height = [8, 6, 4, 2, 1, 0, 0, 0, 0, 0, 1, 2, 3, 5, 7, 8][t+7];
      const left = 4 + Math.min(4, Math.floor(Math.abs(t) * 2/3));
      if (rush && t >= -2) {
        // As the first volley sails into the distance it shrinks to
        // little square specks, leaving the mailman room for the catch.
        for (let i=0; i<3; i++) {
          const c = 8 + t - 2*i + Math.max(0, t-2);
          if (c >= left+2) scene.put(c, 0, t > 2 ? 0xa1 : letter[(i + k) % 2 + 1]);
        }
      }
      send(scene, left, height, f.mm);
    } else {
      send(scene, x, 8 + (k % 4 === 1 ? 1 : 0), f.mm);
    }
    if (scene.draw().overflow) throw new Error('Rural Delivery exceeded eight tiles');
  },
};
