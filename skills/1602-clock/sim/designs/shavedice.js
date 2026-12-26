// A crank press on the narrow end of the glass. The two tracks down the
// machine are the two DDRAM rows. Working across them lets us drop a flake
// a whole cell per beat and still get a long, legible fall.
import { PortraitStage } from '../js/kit.js';

// Ice stamps with clipped corners. Leave a dot at either side of the
// two-dot stems, since the seam runs vertically through the pair.
const CUT = [
  ['.####.', '##..##', '##..##', '##..##', '.####.'],
  ['..##..', '.###..', '..##..', '..##..', '.####.'],
  ['#####.', '....##', '.####.', '##....', '######'],
  ['#####.', '....##', '..###.', '....##', '#####.'],
  ['##..##', '##..##', '######', '....##', '....##'],
  ['######', '##....', '#####.', '....##', '#####.'],
  ['.####.', '##....', '#####.', '##..##', '.####.'],
  ['######', '....##', '...##.', '..##..', '..##..'],
  ['.####.', '##..##', '.####.', '##..##', '.####.'],
  ['.####.', '##..##', '.#####', '....##', '.####.'],
];
const stamp = CUT.map(char => char.map(line => '.' + line + '.'));

// A crank turning in a shallow ellipse. The grip on the far side goes
// behind the hub, then swells as it comes towards us.
function crank(phase) {
  const a = phase * Math.PI / 6;
  const knob = Math.round(7.5 + 6 * Math.cos(a));
  const near = phase >= 1 && phase <= 5;
  const y = near ? 2 : 1;
  const rows = Array.from({ length: 5 }, () => Array(16).fill('.'));
  const rule = (r, l, h) => rows[r].fill('#', Math.max(0, l), h + 1);
  rule(4, 1, 14);
  rule(3, 6, 9);
  rule(2, 7, 8);
  if (near) rule(3, Math.min(knob, 7), Math.max(knob, 8));
  else rule(2, Math.min(knob, 7), Math.max(knob, 8));
  rule(y - 1, knob - 1, knob + 1);
  rule(y, knob - 1, knob + 1);
  if (near) {
    rule(0, knob - 1, knob + 1);
    rows[1][knob] = '.';
  }
  return rows.map(r => r.join(''));
}

// The crest spreads under the teeth of the press. Chips dance on the two
// slopes according to which side of the handle is leading.
function crest(phase, crushed) {
  const normal = [
    '......####......',
    '....########....',
    '...#####.####...',
    '.####.#########.',
    '################',
  ];
  if (crushed === 1) return [
    '................',
    '....#####.###...',
    '..############..',
    '######.####.####',
    '################',
  ];
  if (crushed > 1) return [
    '....##.....#....',
    '.#.......#....#.',
    '...##.####..##..',
    '################',
    '################',
  ];
  const r = phase % 3;
  const x = phase < 6 ? r + 1 : 14 - r;
  normal[r] = normal[r].slice(0, x) + '#' + normal[r].slice(x + 1);
  return normal;
}

export default {
  name: 'Snow Cone',
  blurb: 'The hour sits in the press and the minutes ride a rising mound of ice. Each minute the blade knocks the mound back into its waffle cone, and on the hour the whole press plunges after it.',
  panel: 'blue',
  bus: 'i2c100',
  fps: 5,
  rotate: 90,

  frame(lcd, api, { fields: f }) {
    const stage = new PortraitStage(lcd);
    const pair = (y, a, b = a) => stage.pput(0, y, a).pput(1, y, b);
    const wide = (y, rows) => pair(y, rows.map(r => r.slice(0, 8)), rows.map(r => r.slice(8)));
    const letters = (y, digits) => pair(y, stamp[digits[0]], stamp[digits[1]]);

    // Beats last 200 ms. Doubling crank speed for one complete cycle
    // either side of the turn keeps the handle in phase on the return.
    const tick = 5 * f.s + Math.floor(f.ms / 200);
    const u = tick >= 150 ? tick - 300 : tick;
    const hour = u < 0 ? f.m === 59 : f.m === 0;
    const phase = (Math.abs(u) < 12 ? 2 * tick : tick) % 12;
    const stroke = hour && u >= 0 ? [2, 4, 6, 7, 7, 5, 3, 2, 1][u] ?? 0 : 0;
    wide(0, crank(phase));
    for (let y = 1; y <= stroke + 1; y++) pair(y, 0x3d);
    pair(stroke + 2, 0x5b);
    letters(stroke + 3, f.hh);
    pair(stroke + 4, 0x5d);
    pair(stroke + 5, 0x7e);

    // Every twelve seconds the mound is a layer taller. At the turn the
    // minute die drops with it. The spring gives a little kick on landing.
    let top = 12 - Math.floor(tick / 60);
    if (u < 0 && u >= -6) top = u <= -4 ? 7 : 6;
    if (u >= 0 && u < 10) top = (hour
      ? [8, 10, 12, 13, 13, 12, 11, 11, 12, 12]
      : [7, 9, 11, 13, 12, 11, 12, 12, 12, 12])[u];
    for (let y = 6 + stroke; y < top; y++) {
      // The two streams are half a stroke apart. The press throws a
      // shower up from the cone on its return before the next ice falls.
      const fall = (tick - y + 18) % 12;
      if (hour && u >= 5 && u < 13 && y + u <= 21) {
        const burst = [0xa5, 0x2a, 0x27, 0x2b, 0x2e];
        pair(y, burst[(y + u) % 5], burst[(y + u + 2) % 5]);
      } else {
        const flakes = [0x2a, 32, 32, 0xa5, 32, 32, 0x2b, 32, 32, 0x2e, 32, 32];
        pair(y, flakes[fall], flakes[(fall + 5) % 12]);
      }
    }
    const press = Math.max(0, 8 + stroke - top);
    wide(top, crest(phase, press));
    letters(top + 1, f.mm);
    // Sideways X's make a waffle lattice below the cup's turned rim.
    for (let y = top + 2; y < 15; y++) pair(y, y === top + 2 ? 0x5d : 0x58);
    pair(15, 0x3e);
    // Two tiles each for handle, hour, crest and minute. All other shapes
    // come from the ROM seen on end.
    stage.draw();
  },
};
