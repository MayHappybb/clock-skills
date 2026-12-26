// A ratchet pays out one cell of rope at a time. Both runs of cable
// are dashes stood upright, which leaves four tiles for a real sheave
// and four for the figures punched into its two travelling weights.
import { PortraitStage, portraitMM } from '../js/kit.js';

// Outer rivets hold the plates. As each end stop closes it takes up
// the one-dot clearance between the face of the die and the stencil.
const PUNCH = [
  ['.###.', '#..##', '#..##', '#..##', '.###.'],
  ['..##.', '.###.', '..##.', '..##.', '.####'],
  ['####.', '...##', '.###.', '##...', '#####'],
  ['####.', '...##', '..##.', '...##', '####.'],
  ['#..##', '#..##', '#####', '...##', '...##'],
  ['#####', '#....', '####.', '...##', '####.'],
  ['.####', '##...', '####.', '##..#', '.###.'],
  ['#####', '...##', '...#.', '..##.', '..##.'],
  ['.###.', '##..#', '.###.', '#..##', '.###.'],
  ['.###.', '#..##', '.####', '...##', '####.'],
];

function plate(digit, side, pressed) {
  return PUNCH[digit].map((row, y) => {
    if (pressed) return side ? '..' + row + '.' : '.' + row + '..';
    const rivet = y === 0 || y === 4 ? '#' : '.';
    return side ? '.' + row + '.' + rivet : rivet + '.' + row + '.';
  });
}

// Work from dot centres in mm, so the rim stays round over both seams.
// A wheel revolution is one circumference of cable travel.
const left = portraitMM(4, 0).x;
const right = portraitMM(12, 0).x;
const radius = (right - left) / 2;
const wheel = [];
for (let y = 0; y < 10; y++) {
  for (let x = 0; x < 16; x++) {
    const p = portraitMM(x, y);
    const dx = p.x - left - radius;
    const dy = p.y - portraitMM(0, 9).y / 2;
    const distance = Math.hypot(dx, dy);
    wheel.push({ x, y, distance, angle: Math.atan2(dy, dx) });
  }
}

function sheave(stage, travel) {
  const turn = travel * portraitMM(0, 5).y / radius;
  for (const { x, y, distance, angle } of wheel) {
    const spoke = Math.abs(Math.sin(angle - turn)) * distance < 0.54;
    if ((y >= 5 && (x === 4 || x === 12)) || Math.abs(distance - radius) < 0.48 ||
        distance < 1.08 || (distance < radius && spoke)) stage.pdot(x, y);
  }
}

function weight(stage, side, top, pair, t, strike) {
  // A cable collar travels with the load, disappearing into the block.
  for (let y = 2; y < top; y++) stage.pput(side, y, y === top - 4 ? 0x2b : 0x2d);
  const pressed = strike && t >= -1 && t <= 1;
  stage.pput(side, 15, top === 11 ? 0x7c : top === 10 ? 0x48 : 0x23);
  stage.pput(side, top, pressed ? 0x7c : 0x5b);
  stage.pput(side, top + 1, plate(pair[0], side, pressed));
  stage.pput(side, top + 2, plate(pair[1], side, pressed));
  stage.pput(side, top + 3, pressed ? 0x7c : 0x5d);
}

// End stops give under load by an extra tooth. A single release
// rebounds once. On the hour the brake lets go and the counterweight
// crosses the entire shaft, strikes its own stop, then rings back up.
function strokeAt(t, hour) {
  if (hour && Math.abs(t) < 20) {
    const a = Math.abs(t);
    if (a < 2) return 9;
    if (a <= 12) return 9 - 0.09 * (a - 2) ** 2;
    const u = (a - 12) / 8;
    return (1 + Math.cos(20 * Math.PI / 50)) * 4 * u * (2 - u);
  }
  if (t >= -5 && t <= 7) {
    return [7.85, 8.05, 8.3, 8.7, 9, 9, 8.9, 8.1, 7.5, 7.3, 7.6, 7.9, 7.8][t + 5];
  }
  return (1 + Math.cos(t * Math.PI / 50)) * 4;
}

export default {
  name: 'Counterweight',
  blurb: 'Read down the left weight for hours and the right for minutes. An end stop stamps each minute and the brake lets go on the hour, sending both weights the length of the shaft.',
  bus: 'i2c100', panel: 'amber', rotate: 90, fps: 5,
  frame(lcd, api, { fields: { hh, mm, m, s, ms } }) {
    const stage = new PortraitStage(lcd);
    const beat = s * 5 + Math.floor(ms / 200);
    const t = beat > 150 ? beat - 300 : beat;
    const hour = t < 0 ? m === 59 : m === 0;
    const stroke = strokeAt(t, hour);
    const drop = Math.round(stroke);
    // The cable twists as the ratchet takes up the last fraction
    // of a tooth. Away from the stops the spoke follows the load.
    const twist = 0.15 * Math.cos(t * Math.PI / 50) ** 8 * Math.sin(t * 2 * Math.PI / 5);
    sheave(stage, stroke + twist);
    weight(stage, 0, 12 - drop, hh, t, hour);
    weight(stage, 1, 3 + drop, mm, t, true);
    if (stage.draw().overflow) throw Error('Counterweight overflow');
  },
};
