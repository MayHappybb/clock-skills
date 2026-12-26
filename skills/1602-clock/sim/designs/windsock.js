// Touch and Go. Two cloth signals on a common mast, their numerals
// pitching in the breeze. As the aeroplane dives through the row join,
// it pulls both short tails taut. Each turns into the ROM arrow, freeing
// the fourth slot that the aeroplane needs for the crossing.
import { Stage } from '../js/kit.js';

// Squared flight numbers. Squat, clipped corners, high crossbars.
// One clear dot row above and below leaves room for the wind to lift
// them along the length of the sock.
const signal = [
  [14, 27, 27, 27, 27, 14], [6, 14, 6, 6, 6, 15],
  [30, 3, 15, 24, 24, 31], [30, 3, 14, 3, 3, 30],
  [19, 19, 27, 31, 3, 3], [31, 24, 30, 3, 3, 30],
  [15, 24, 30, 27, 27, 14], [31, 3, 7, 6, 12, 12],
  [14, 27, 14, 27, 27, 14], [14, 27, 27, 15, 3, 30],
];

// Stitched panels on the upper sock. Each number is six rows high.
// The bright casing comes to a point at the loose end of the sleeve.
const cloth = [
  [2, 5, 5, 5, 5, 2], [2, 6, 2, 2, 2, 7], [6, 1, 1, 2, 4, 7],
  [6, 1, 2, 1, 1, 6], [5, 5, 7, 1, 1, 1], [7, 4, 6, 1, 1, 6],
  [3, 4, 6, 5, 5, 2], [7, 1, 1, 2, 2, 2], [2, 5, 2, 5, 5, 2],
  [2, 5, 5, 3, 1, 6],
].map(rows => rows.map(r => 31 ^ (r << 1)));

const sleeve = [
  [16, 24, 27, 27, 27, 24, 16, 0],
  [0, 16, 24, 27, 27, 27, 24, 16],
  [0, 0, 16, 24, 24, 27, 27, 3],
  [16, 24, 27, 27, 27, 24, 0, 0],
];
const blades = [
  [8, 8, 11, 31, 11, 8, 8, 0],
  [0, 4, 11, 31, 11, 16, 0, 0],
  [0, 0, 7, 31, 7, 0, 0, 0],
  [0, 16, 11, 31, 11, 4, 0, 0],
];

function plane(scene, col, y, turn, loaded) {
  // In profile only one part crosses the seam at a time. The prop
  // turns edge-on, the tail rises, then the wheels come down first.
  let prop = blades[turn];
  let cabin = [0, 14, 19, 31, 31, 14, 10, 27];
  let tail = [2, 3, 3, 31, 30, 0, 0, 0];
  if (y === 2) prop = blades[turn % 2 === 0 ? 1 : 3];
  if (y === 3) prop = blades[2];
  if (y === 4 || y === 5) {
    prop = [0, 0, 0, 0, 31, 11, 8, 0];
    cabin = [0, 14, 18, 31, 31, 30, 20, 16];
    tail = y === 4 ? [3, 7, 31, 28, 0, 0, 0, 0] : [3, 7, 31, 0, 0, 0, 0, 0];
  }
  if (y === 7) {
    prop = blades[1];
    cabin = [0, 14, 18, 31, 31, 14, 10, 27];
  }
  if (y === 6) {
    prop = blades[2];
    cabin = [0, 0, 14, 18, 31, 31, 10, 10];
  }
  if (loaded) cabin = [0, 0, 14, 18, 31, 31, 14, 27];
  for (const [i, rows] of [prop, cabin, tail].entries()) {
    for (let j=0; j<2; j++) {
      const tile = Array.from({length:8}, (_, r) => rows[8*j + r - y] || 0);
      if (tile.some(Boolean)) scene.put(col+i, j, tile);
    }
  }
}

function banner(scene, row, numbers, phase, taut, gust) {
  scene.text(0, row, row === 0 ? 'T' : '|');
  for (let i=0; i<2; i++) {
    const number = numbers[i];
    const lift = gust || (i === 0 ? 1 : [1, 2, 1, 0][phase]);
    if (row === 0) {
      const top = lift === 2 ? 15 : 31;
      const foot = lift === 0 ? 28 : 31;
      scene.put(i+1, row, [top, ...cloth[number], foot]);
    } else {
      const tile = Array(8).fill(0);
      tile.splice(lift, 6, ...signal[number]);
      scene.put(i+1, row, tile);
    }
  }
  scene.put(3, row, taut ? 0x7e : sleeve[phase]);
}

export default {
  name: 'Touch and Go',
  blurb: 'Hours fly above minutes on two wind sleeves. A prop plane flares over the runway lights and snaps the lower signal to a fresh minute with its slipstream. On the hour a whole flight lands in formation.',
  panel: 'amber', bus: 'i2c100', fps: 5,

  frame(lcd, api, { fields: f }) {
    const scene = new Stage(lcd);
    const k = f.s * 5 + Math.floor(f.ms/200);
    const t = k >= 270 ? k - 300 : k;
    const formation = t < 0 ? f.m === 59 : f.m === 0;
    const range = Math.abs(t);
    const y = [8, 8, 7, 6, 5, 4, 3, 3, 2, 2, 1, 1][range] || 0;
    const snap = range <= 11;
    const roll = Math.floor(k / 3) % 4;
    const gust = t >= -1 && t <= 1 ? 2 : 0;
    banner(scene, 0, f.hh, roll, snap, formation ? gust : 0);
    banner(scene, 1, f.mm, roll, snap, gust);

    // The near lamps run fast. The horizon blinks through the tail at
    // a third of their speed, even while the pilot holds a steady height.
    for (let x=4; x<16; x++) {
      const p = (x + 300 - k) % 6;
      scene.put(x, 1, [0x5f, 0x5f, 0x2e, 0x20, 0x2e, 0x20][p]);
      if ((100+x - Math.floor(k / 3)) % 10 === 0) scene.put(x, 0, 0xeb);
    }
    const idle = Math.round(10 + 2 * Math.cos(k * 2 * Math.PI/60));
    const x = range < 20 ? 5 + Math.floor(range / 4) : idle;
    if (!snap) scene.put(x+3, 0, k % 5 < 2 ? 0x2d : 0xa5);
    if (snap && range < 3) scene.text(4, 1, t === 0 ? '*' : '+');
    plane(scene, x, y, k % 4, range === 0);
    if (formation && range < 20) {
      const trailing = Math.max(0, range - 15);
      for (const lag of [4,8]) plane(scene, x + lag + trailing, y, k % 4, range === 0);
    }
    if (scene.draw().overflow) throw new Error('Touch and Go exceeded eight tiles');
  },
};
