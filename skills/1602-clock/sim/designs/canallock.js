// Summit Pound. The hour is painted on the wharf at high water. Minutes
// alternate downstream and upstream. The funnel folds for the passage
// between the mitre gates, so even mid-lift the boat needs at most six
// tiles. The steam and reflections return once it clears the gates.
import { Stage } from '../js/kit.js';

// Broad, chamfered lock numbers. The boat has the same signwriter, but
// only six dots between gunwale and cabin roof.
const wharf = [
  [14, 19, 19, 19, 19, 19, 14], [6, 14, 22, 6, 6, 6, 31],
  [14, 19, 3, 6, 12, 24, 31], [30, 3, 3, 14, 3, 19, 14],
  [2, 6, 14, 22, 31, 6, 6], [31, 24, 30, 3, 3, 19, 14],
  [7, 12, 24, 30, 19, 19, 14], [31, 19, 3, 6, 6, 12, 12],
  [14, 19, 19, 14, 19, 19, 14], [14, 19, 19, 15, 3, 6, 28],
];
const cabin = [
  [14, 19, 19, 19, 19, 14], [6, 14, 6, 6, 6, 31],
  [30, 3, 6, 12, 24, 31], [30, 3, 14, 3, 19, 14],
  [6, 14, 22, 31, 6, 6], [31, 24, 30, 3, 19, 14],
  [14, 24, 30, 19, 19, 14], [31, 19, 3, 6, 12, 12],
  [14, 19, 14, 19, 19, 14], [14, 19, 19, 15, 3, 30],
];

// A common reflection for both windows. Alternate ripples take a strip
// from each letter and jog it first to port, then to starboard.
function mirror(a, b, beat) {
  const out = [31, 0, 0, 0, 0, 0, 0, 0];
  for (let r = 0; r < 5; r++) {
    const q = (beat + 2*r) % 8;
    const lines = (r + beat) % 2 ? a : b;
    let value = lines[lines.length - 1 - r];
    if (q === 1 || q === 5) value = (value << 1) & 31;
    if (q === 3 || q === 7) value >>= 1;
    out[r+2] = value & [31, 27, 15, 0, 0, 0, 31, 14][q];
  }
  return out;
}

function launch(scene, x, y, minutes, fold, beat) {
  // Below the two end caps the hull has only two different cross-sections.
  // Above them, once the funnel folds, only the numbers cross the row gap.
  const stern = [
    [0, 28, 8, 8, 14], [0, 0, 28, 14, 7], [0, 0, 0, 0, 0],
  ][fold];
  const bow = [
    [0, 0, 0, 1, 3], [0, 0, 0, 0, 3], [0, 0, 0, 0, 0],
  ][fold];
  const boat = [
    [...stern, 31, fold ? 31 : 15, fold ? 14 : 7],
    ...[...minutes].map(n => [...cabin[n], 0, 31]),
    [...bow, fold ? 15 : 31, fold ? 31 : 30, fold ? 14 : 28],
  ];
  for (const [i, lines] of boat.entries()) {
    for (let row = 0; row < 2; row++) {
      const tile = Array.from({ length: 8 }, (_, r) => lines[row * 8 + r - y] || 0);
      if (tile.some(Boolean)) scene.put(x + i, row, tile);
    }
  }

  if (y === 0) {
    const shine = mirror(cabin[minutes[0]], cabin[minutes[1]], beat);
    scene.put(x + 1, 1, shine).put(x + 2, 1, shine);
  }
}

export default {
  name: 'Summit Pound',
  blurb: 'Read the hour on the left wharf and the minutes on the narrowboat. Its funnel folds as the gates shut, the lock lifts or lowers it each minute, and a surge on the hour gives it a second ride.',
  panel: 'blue', bus: 'i2c100', fps: 5,

  frame(lcd, api, { fields: f }) {
    const scene = new Stage(lcd);
    const k = f.s * 5 + Math.floor(f.ms / 200);
    const t = k >= 285 ? k - 300 : k;
    const flood = t < 0 ? f.m === 59 : f.m === 0;
    const up = (f.m + (t < 0 ? 1 : 0)) % 2 === 0;
    let y = Math.max(0, Math.min(8, 4 - t));
    if (!up) y = 8 - y;
    if (flood && t > 4 && t < 16) y = [0, 1, 2, 3, 4, 4, 3, 2, 1, 0, 0][t-5];

    const end = flood ? 14 : 4;
    const fold = t > -4 && t < end ? 2 : t === -4 || t === end ? 1 : 0;
    const shut = t >= -7 && t <= end + 3;
    const beat = Math.floor(k / 2);
    const x = 7 + Math.round(Math.sin(2 * Math.PI * k / 100) * (shut ? 0 : 1.4));

    // The warning lamps flash together as the gates close. With the
    // sluices shut, full-height planks cost no custom characters at all.
    const lamp = [0, 4, 14, 4, 4, 31, 21, 31];
    if (t % 2 && t >= -10 && t <= end + 6) lamp.splice(0, 3, 21, 14, 31);
    for (const col of [4, 13]) {
      scene.put(col, 0, shut ? 0xff : lamp).put(col, 1, 0xff);
    }
    for (const col of [0, 3]) scene.text(col, 0, '_');
    for (let col = 0; col < 16; col++) {
      if (col === 4 || col === 13) continue;
      const stride = (col + beat) % 5;
      const level = col < 4 ? 0 : col > 13 ? 8 : y;
      if (level < 2 && col > 4 && col < 13) scene.text(col, 0, '_');
      const wet = level < 2 ? 0x20 : level < 6 ? 0x2d : 0x5f;
      const glint = level < 6 ? 0x2d : 0x2e;
      scene.put(col, 1, stride === 0 ? glint : stride === 3 ? 0x20 : wet);
    }
    for (let i = 0; i < 2; i++) {
      const number = wharf[f.hh[i]];
      const dip = flood && t >= -1 && t <= 1;
      scene.put(1 + i, 0, dip ? [0, ...number] : [...number, 0]);
      if (y === 8) scene.put(1 + i, 1, mirror(wharf[f.hh[0]], wharf[f.hh[1]], beat));
    }

    if (y === 0 && !shut && k % 12 < 8) {
      scene.put(x-1, 0, k % 12 < 4 ? 0xdf : 0xde);
    }
    if (y === 8 && !shut) {
      // Three stages of a puff climbing away from the funnel.
      const phase = k % 12;
      if (phase < 8) scene.put(x, 0, phase < 3 ? 0x2e : phase < 6 ? 0xa5 : 0xdf);
      if (phase >= 6) scene.put(x-1, 0, phase < 9 ? 0xdf : 0x27);
    }
    if (flood && t >= -6 && t <= 12) {
      for (let i = 0; i < 3; i++) {
        const vapour = [0x2e, 0xa1, 0xdf, 0xde, 0x20][(k + i * 3) % 5];
        scene.put(5 + i, 0, vapour).put(12 - i, 0, vapour);
      }
    }
    launch(scene, x, y, f.mm, fold, beat);
    if (scene.draw().overflow) throw new Error('Summit Pound exceeded eight tiles');
  },
};
