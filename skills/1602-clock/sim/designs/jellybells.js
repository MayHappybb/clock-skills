// Portrait turns the module's columns into rows of eight by five dots.
// A bell uses two cap tiles and one scalloped skirt. A single rippling
// tile, repeated on both sides, does all eight trailing arms.
import { PortraitStage, portraitTile } from '../js/kit.js';
const DIGITS = [
  ['.####.','##..##','##..##','##..##','.####.'],
  ['..##..','.###..','..##..','..##..','.####.'],
  ['#####.','....##','.####.','##....','######'],
  ['#####.','....##','..###.','....##','#####.'],
  ['##..##','##..##','######','....##','....##'],
  ['######','##....','#####.','....##','#####.'],
  ['.####.','##....','#####.','##..##','.####.'],
  ['######','....##','...##.','..##..','..##..'],
  ['.####.','##..##','.####.','##..##','.####.'],
  ['.####.','##..##','.#####','....##','.####.'],
];
const SMALL = [
  [7,5,5,5,7], [2,6,2,2,7], [7,1,7,4,7], [7,1,7,1,7], [5,5,7,1,1],
  [7,4,7,1,7], [7,4,7,5,7], [7,1,1,2,2], [7,5,7,5,7], [7,5,7,1,7],
];
const CAPS = [
  ['......##', '....####', '..####..', '.###...#', '##...#..'],
  ['........', '.....###', '...####.', '.####..#', '##...#..'],
  ['........', '........', '...#####', '.#####..', '##...#.#'],
];
const SKIRTS = [
  ['#..##..#', '########', '.##..##.', '..#...#.', '.#....#.'],
  ['########', '.##..##.', '..#...#.', '..#..#..', '..#...#.'],
  ['.######.', '..####..', '..#..#..', '...##...', '..#..#..'],
];
const flip = rows => rows.map(r => [...r].reverse().join(''));

function fringe(tick) {
  // One wavelength is five dots, so the wave continues across cell seams.
  const swell = [0,1,1,0,-1];
  return Array.from({ length: 5 }, (_, y) => {
    const k = (y + tick) % 5;
    const a = 2 + swell[k], b = 5 + swell[(k + 1) % 5];
    return '.'.repeat(a) + '#' + '.'.repeat(b - a - 1) + '#' + '.'.repeat(7 - b);
  });
}

function title(n, squeeze) {
  if (!squeeze) return DIGITS[n].map(line => '.' + line + '.');
  return SMALL[n].map(r => '..' + [4,2,1].map(bit => (r & bit) ? '#' : '.').join('') + '...');
}

// Rotate the little pieces once. A portrait cell becomes an ordinary
// eight-row module tile, so repeated arms can go straight into the stage.
const BELLS = CAPS.map(cap => [portraitTile(cap), portraitTile(flip(cap))]);
const FRILLS = SKIRTS.map(skirt => portraitTile(skirt));
const ARMS = Array.from({ length: 5 }, (_, i) => portraitTile(fringe(i)));
const LABELS = [false, true].map(small => DIGITS.map((_, n) => portraitTile(title(n, small))));

export default {
  name: 'Jelly Bells',
  blurb: 'A pair of jellyfish pulse up the glass. The lower bell squeezes out the next minute. At the hour both dive into a cloud of bubbles.',
  panel: 'blue', bus: 'i2c100', fps: 5, rotate: 90,
  frame(lcd, api, { fields: f }) {
    const stage = new PortraitStage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const turn = tick >= 150 ? tick - 300 : tick;
    const hour = f.m === (turn < 0 ? 59 : 0);
    const squeezed = turn >= -2 && turn < 2;
    const burst = hour && turn >= -3 && turn < 18;
    const beat = tick % 20;
    const pulse = squeezed ? 2 : beat < 4 ? 1 : beat < 8 ? 0 : beat < 12 ? 1 : 0;
    const cap = BELLS[pulse], arms = ARMS[tick % 5];
    for (const [i, pair] of [f.hh, f.mm].entries()) {
      const lift = Math.floor((tick + 20 * i) / 20) % 5;
      const r = i * 8 + (burst ? 2 : [1,0,1,2,2][lift]);
      const reach = squeezed ? 3 : (beat + i * 7) % 20 < 13 ? 4 : 5;
      const labels = LABELS[squeezed && (i || hour) ? 1 : 0];
      for (const c of [0,1]) {
        stage.pput(c, r, cap[c]);
        stage.pput(c, r + 1, labels[pair[c]]);
        stage.pput(c, r + 2, FRILLS[pulse]);
        for (let d = 3; d <= reach; d++) stage.pput(c, r + d, arms);
      }
    }
    for (let y = 0; y < 16; y++) {
      const drift = y + Math.floor(tick / 3);
      for (const x of [0,1]) {
        // In portrait, module rows run right to left.
        if (stage.cells[1 - x][y] !== 32) continue;
        if ((drift + 3 * x) % (burst ? 2 : 5) === 0) {
          stage.pput(x, y, (y + x) % 3 === 0 ? 0xdf : 0xa5);
        }
      }
    }
    stage.draw();
  },
};
