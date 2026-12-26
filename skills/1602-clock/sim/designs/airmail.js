// Two pneumatic dispatch tubes. Each brass capsule has two cast digits.
// A casting is two tiles wide. All eight slots go into the lettering.
import { Stage } from '../js/kit.js';

const CAST = [
  ['...#####..','..##..###.','.###...###','.###...###','###...###.','###...###.','.###..##..','..#####...'],
  ['.....###..','...#####..','..######..','.....###..','....###...','....###...','.#######..','########..'],
  ['..#######.','.###...###','.......###','.....####.','...####...','.####.....','#########.','#########.'],
  ['..#######.','.###...###','.......###','...#####..','......###.','......###.','###..###..','.######...'],
  ['......###.','....#####.','...######.','.###..###.','##########','#########.','.....###..','.....###..'],
  ['..########','.###......','.#######..','......###.','......###.','......###.','###..###..','.######...'],
  ['...######.','..###.....','.###......','.#######..','###...###.','###...###.','.###.###..','..#####...'],
  ['..########','..########','......###.','.....###..','....###...','...###....','..###.....','..###.....'],
  ['...######.','..##...###','.###...###','..######..','.###..###.','###...###.','###..###..','.######...'],
  ['...#####..','..##..###.','.###...###','.###..###.','..#######.','.....###..','....###...','..####....'],
];

const SMALL = [
  [14,27,27,27,27,27,14,0], [6,14,22,6,6,6,31,0],
  [14,27,3,6,12,24,31,0], [30,3,3,14,3,3,30,0],
  [3,7,11,27,31,3,3,0], [31,24,30,3,3,27,14,0],
  [14,24,24,30,27,27,14,0], [31,3,3,6,6,12,12,0],
  [14,27,27,14,27,27,14,0], [14,27,27,15,3,3,14,0],
];
const LETTER = [
  '..........', '##########', '##......##', '#.##..##.#',
  '#...##...#', '#.#....#.#', '##......##', '##########',
];
const OPEN = [
  '....##....', '..##..##..', '##......##', '##########',
  '#........#', '#........#', '#........#', '##########',
];

function tube(stage, row, pair, tick, shift, flash) {
  const x = row ? 9 - shift : shift;
  const port = row ? 0 : 15;
  const sign = row ? 1 : -1;
  stage.text(0, row, '================');
  stage.text(port, row, row ? '[' : ']');
  // The pressure slug shuttles from the valve to the back of the capsule.
  const t = Math.floor(tick / 2) % 15;
  const p = port + sign * (1 + Math.min(t, 14 - t));
  stage.put(p, row, 0xa5);
  if (t < 7) stage.put(p + sign, row, row ? 0x7e : 0x7f);
  stage.text(x, row, '(     )');
  if (flash) {
    // The half-size throat frees two tiles, enough to draw an envelope
    // opening as the new minute arrives.
    stage.put(x + 1, row, SMALL[pair[0]]).put(x + 2, row, SMALL[pair[1]]);
    const mail = flash < 0 ? LETTER : OPEN;
    stage.put(x + 4, row, mail.map(line => line.slice(0, 5)));
    stage.put(x + 5, row, mail.map(line => line.slice(5)));
  } else {
    for (const [i, n] of [...pair].entries()) {
      const cast = CAST[n];
      stage.put(x + 1 + i * 3, row, cast.map(line => line.slice(0, 5)));
      stage.put(x + 2 + i * 3, row, cast.map(line => line.slice(5)));
    }
  }
}

export default {
  name: 'Air Mail',
  blurb: 'Pneumatic tubes hiss and recoil. The minutes collect their mail at the centre valve. Every hour the two capsules meet for a double delivery.',
  panel: 'gray', bus: 'i2c100', fps: 5,
  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const turn = tick >= 150 ? tick - 300 : tick;
    const hour = f.m === (turn < 0 ? 59 : 0);
    for (const [row, pair] of [f.hh, f.mm].entries()) {
      const phase = (tick + 15 * row) % 300;
      const delivery = (row || hour) && turn >= -9 && turn < 12;
      const recoil = [0,0,0,0,0,0,0,0,1,1,2,1,1,0,0][Math.floor(phase / 2) % 15];
      const shift = delivery ? [0,0,1,2,3,4,4,4,4,4,4,4,4,3,1,0,0,1,1,0,0][turn + 9] : recoil;
      const flash = delivery && turn >= -3 && turn <= 3 ? (turn < 0 ? -1 : 1) : 0;
      tube(stage, row, pair, phase, shift, flash);
    }
    stage.draw();
  },
};
