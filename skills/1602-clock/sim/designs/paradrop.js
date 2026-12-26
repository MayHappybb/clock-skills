// Special Delivery • Each figure is a bundle swinging below a little
// scalloped parachute. The centre of the figure occupies one portrait
// cell. The top and bottom bands and the dangling boot on 4 and 7 are
// shared across all four loads, leaving one tile for the four canopies.
import { PortraitStage, portraitTile } from '../js/kit.js';

const tile = s => portraitTile(s.split(' '));
const BELLY = [
  '##..## ##..## ##..## ##..## ##..##',
  '..##.. .###.. ####.. ..##.. ..##..',
  '....## ....## ###### ##.... ##....',
  '....## ....## .##### ....## ....##',
  '...##. ..###. .#.##. ###### ..###.',
  '##.... ##.... ###### ....## ....##',
  '##.... ##.... ###### ##..## ##..##',
  '....## ...### ...##. ..###. ..##..',
  '##..## ##..## ###### ##..## ##..##',
  '##..## ##..## ###### ....## ....##',
].map(d => portraitTile(d.split(' ').map(row => '.' + row + '.')));
const CAP = tile('........ ........ ........ ..####.. .######.');
const HEM = tile('.######. ..####.. ........ ........ ........');
const BOOT = tile('...##... ...##... ...##... ........ ........');
const SILK = [
  tile('..####.. .######. ###..### ###..### #..##..#'),
  tile('.####... ######.. ###.###. ##..#### #.###..#'),
  tile('...####. ..###### .###.### ####..## #..###.#'),
  tile('...##... ..####.. .##..##. ###..### #..##..#'),
  tile('........ ..####.. .######. ###..### #..##..#'),
];
const PACK = tile('.######. #..##..# ######## #..##..# .######.');
const FLAT = tile('........ ........ ........ ######## .######.');
const PUFF = tile('........ ...##... .#....#. ..#..#.. #..##..#');
const OPEN = tile('....#... .#..#.#. ..####.. .######. ##....##');
const WIND = [1, 1, 0, 3, 0, 0, 2, 2, 0, 0, 3, 0];

// A single high winged freighter releases both pairs on an hour. Four
// tiles are available for the aircraft once all the numbers have landed.
const PLANE = [
  '......## ....#### ###....# .####### ...#####',
  '#....... ###..... #######. ####.### #######.',
  '.####### ###....# ....#### ......## ........',
  '#######. ###..... #....... ........ ........',
].map(tile);

function freighter(stage, t, midnight) {
  const y = t < -1 ? 2 : 3;
  const trail = midnight ? 0x2a : 0x2e;
  for (let x = 0; x < 2; x++) {
    stage.pput(x, y, PLANE[x]).pput(x, y + 1, PLANE[x + 2]);
    stage.pput(x, y + 2, 0x20);
    stage.pput(x, 9, midnight ? 0x2a : 0x7c);
    if (t < 0) stage.pput(x, 14 - t % 2, t === -3 ? PUFF : trail);
    else stage.pput(x, 6 + t, PACK);
  }
  stage.pput(0, y - 1, t % 2 ? trail : 0x27);
}

function jump(stage, digits, row, t, silk) {
  for (let x = 0; x < 2; x++) {
    const d = digits[x];
    if (t >= -4 && t <= -1) {
      // The bundle concertinas on impact. Only loose cloth and dirt
      // are still moving by the last frame of the minute.
      stage.pput(x, row + 2, t < -2 ? 0x3c : 0x2e);
      stage.pput(x, row + 3, t === -4 ? FLAT : t === -3 ? PACK : PUFF);
      stage.pput(x, row + 4, t > -3 ? 0x7c : 0x20);
    } else if (t >= 0 && t < 4) {
      // From behind the hour load, still strapped up, then the shock
      // of the opening canopy and the box unfolds into a figure.
      stage.pput(x, row, t < 1 ? 0x20 : t === 1 ? OPEN : silk);
      stage.pput(x, row + 1, t < 2 ? 0x20 : 0x3e);
      stage.pput(x, row + 2, t < 2 ? PACK : 0x20);
      stage.pput(x, row + 3, t < 2 ? 0x20 : t === 2 ? PACK : FLAT);
      stage.pput(x, row + 4, 0x20);
    } else {
      stage.pput(x, row, t === -5 ? 0x7c : silk);
      stage.pput(x, row + 1, t === -5 ? 0x3c : 0x3e);
      stage.pput(x, row + 2, '14'.includes(d) ? 0x20 : CAP);
      stage.pput(x, row + 3, BELLY[d]);
      stage.pput(x, row + 4, '47'.includes(d) ? BOOT : HEM);
    }
  }
}

export default {
  name: 'Special Delivery',
  blurb: 'Four parachutes carry the time. The lower pair drift to earth each minute, buckle on impact and drop in again. On the hour a freighter comes through with four fresh bundles.',
  rotate: 90, panel: 'blue', bus: 'i2c100', fps: 5,

  frame(lcd, api, { fields: f }) {
    const stage = new PortraitStage(lcd);
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const t = beat < 150 ? beat : beat - 300;
    const hour = f.m === (t < 0 ? 59 : 0);
    const midnight = hour && f.h === (t < 0 ? 23 : 0);
    const gust = WIND[Math.floor(beat / 2) % WIND.length];
    const silk = SILK[t === -6 ? 4 : gust];
    // Loose stars rise through the two lanes at different speeds.
    for (let x = 0; x < 2; x++) {
      const offset = Math.floor(beat / (x + 2)) + 3 * x;
      for (let k = 0; k < 3; k++) {
        const y = (k * 5 - offset + 160) % 16;
        stage.pput(x, y, (k + x) % 3 ? 0xa5 : 0x2a);
      }
    }
    if (hour && t >= -3 && t <= 2) {
      freighter(stage, t, midnight);
    } else {
      const hr = beat < 5 || beat >= 295 ? 0 : [0, 1, 1, 0][Math.floor(beat / 12) % 4];
      const min = beat < 4 ? [5, 6, 7, 7][beat] : 7 + Math.floor(beat / 65);
      jump(stage, f.hh, hr, hour ? t : 20, silk);
      jump(stage, f.mm, min, t, silk);
    }
    stage.draw();
  },
};
