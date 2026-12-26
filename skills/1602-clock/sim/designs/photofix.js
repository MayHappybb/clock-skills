import { Stage } from '../js/kit.js';

// A seven-dot print and its six-dot negative. Leave a full rim on the
// negatives or the clear part of a 1 is indistinguishable from the glass.
const NEGATIVE = [
  '.######. ##....## ##....## ##....## ##....## .######.',
  '...##... ..###... .####... ...##... ...##... .######.',
  '.######. ##....## .....### ..####.. .##..... ########',
  '#######. ......## ...####. ......## ......## #######.',
  '....###. ...####. ..##.##. ##...##. ######## .....##.',
  '######## ##...... #######. ......## ......## #######.',
  '..#####. .##..... #######. ##....## ##....## .######.',
  '######## ......## ....###. ...###.. ..###... ..##....',
  '.######. ##....## .######. ##....## ##....## .######.',
  '.######. ##....## ##....## .####### ......## .######.',
].map(s => s.split(' '));

const PRINT = [
  '..####.. .##..##. ##....## ##....## ##....## .##..##. ..####..',
  '...##... ..###... .####... ...##... ...##... ...##... .######.',
  '.######. ##....## ......## ....###. ..###... .##..... ########',
  '.######. ##....## ......## ...####. ......## ##....## .######.',
  '....###. ...####. ..##.##. .##..##. ######## .....##. .....##.',
  '######## ##...... ##...... #######. ......## ##....## .######.',
  '..#####. .##..... ##...... #######. ##....## ##....## .######.',
  '######## ......## .....##. ....##.. ...##... ..##.... ..##....',
  '.######. ##....## ##....## .######. ##....## ##....## .######.',
  '.######. ##....## ##....## .####### ......## .....##. .#####..',
].map(s => s.split(' '));

// The left tray is under a pair of wet negatives. The right tray is
// under an enlarger riding a rail. Its print develops from the silver
// grain. All four digits take two tiles each. The lift needs twice
// that, so an hour change parks the right tray on ROM while it works.
const BLANK = '........';
const WATER = [0x5f, 0x5f, 0x27, 0xa5, 0x2e, 0xf3, 0x5f, 0x5f, 0x5f];
const GRAIN = [0, 10, 3, 13, 8, 4, 11, 7, 2, 12, 1, 14, 9, 6, 15, 5];
const SHEETS = NEGATIVE.map((small, i) => {
  const frame = [BLANK, ...small, BLANK];
  return {
    negative: frame.map(line => ('.' + line + '.').replace(/[.#]/g, c => c === '.' ? '#' : '.')),
    positive: ['..........', ...PRINT[i].map(line => '.' + line + '.')],
  };
});

function expose(d, negative, density, side) {
  const image = negative ? SHEETS[d].negative : SHEETS[d].positive;
  if (!density) return image;
  return image.map((line, y) => [...line].map((dot, x) => {
    const crystal = GRAIN[(x % 4) + 4 * ((y + side * 2) % 4)];
    return crystal < density ? '#' : dot;
  }).join(''));
}

function paper(stage, col, row, image, lift) {
  // A fractional sheet crossing the row seam is one continuous print.
  for (let r = row; r <= (lift ? 1 : row); r++) {
    const stripe = Array.from({ length: 8 }, (_, i) => image[i + (r - row) * 8 - lift] ?? '..........');
    for (let x = 0; x < 2; x++) {
      stage.put(col + x, r, stripe.map(s => s.slice(5 * x, 5 * x + 5)));
    }
  }
}

function baths(stage, beat, t, hour) {
  const a = t < 0 ? -t - 1 : t;
  const flash = a === 0;
  const travel = [7, 8, 9, 10, 11, 12, 13, 13, 12, 11, 10, 9, 8, 7];
  const head = a < 7 ? 11 : travel[Math.floor(beat / 3) % travel.length];
  const lamp = flash || beat % 6 < 2 ? 0x2a : 0xff;
  stage.text(7, 0, '---------');
  stage.put(6, 0, 0x7c).put(6, 1, 0x7c);
  stage.put(head, 0, 0x28).put(head + 1, 0, lamp).put(head + 2, 0, 0x29);
  stage.put(9, 1, 0x5b).put(15, 1, 0x5d);
  stage.text(0, 1, '______');
  for (const x of [1, 4]) {
    stage.put(x, 1, WATER[(beat + x) % WATER.length]);
  }
  if (flash) {
    stage.text(9, 0, '*+***+*');
    if (hour) stage.text(0, 0, '* + * ').text(0, 1, '+ * + ');
  }
}

export default {
  name: 'Safelight',
  blurb: 'The hours drip dry as photographic negatives. An enlarger glides over the other tray and the minutes develop out of silver grain. On the hour the negatives take a dip too.',
  panel: 'amber', bus: 'i2c100', fps: 5,

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const t = beat < 150 ? beat : beat - 300;
    const hour = f.m === (t < 0 ? 59 : 0);
    const midnight = hour && f.h === (t < 0 ? 23 : 0);
    const a = t < 0 ? -t - 1 : t;
    baths(stage, beat, t, hour);

    // At :59:59 the old pair goes into the bath. The new pair comes
    // out of the bath after :00:00, including both zeroes at midnight.
    const lift = hour && a < 5 ? [0, 8, 6, 3, 1][a] : 0;
    const developing = a - (hour ? 4 : 0);
    for (let x = 0; x < 2; x++) {
      const c = x * 3;
      if (!hour || a > 0) {
        const wet = hour && a === 1;
        const strip = expose(f.hh[x], true, wet ? 9 : 0, x);
        paper(stage, c, 0, strip, lift);
      }
      if (developing > 0) {
        const density = [0, 13, 9, 5, 2][developing] ?? 0;
        const print = expose(f.mm[x], false, density, x);
        paper(stage, c + 10, 1, print, 0);
      } else {
        stage.text(c + 10, 1, a === 0 ? '**' : (x + a) % 2 ? '.\xa5' : '\xa5.');
      }
    }
    if (midnight && a <= 4) {
      for (let x = 7; x < 16; x++) {
        const distance = Math.abs(x - 11);
        stage.put(x, 0, distance === a ? 0x2a : distance > a ? 0xa5 : 0x20);
      }
    }
    if (midnight && a === 0) {
      stage.text(0, 0, ' *  * ').text(0, 1, '*  *  ');
      for (const c of [7, 8, 10, 12, 14]) stage.put(c, 0, 0x2a);
    }
    stage.draw();
  },
};
