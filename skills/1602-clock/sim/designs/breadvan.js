// A bakery van seen from the kerb. The hour pair fills the side window.
// The two minute loaves ride under a striped awning on the tail lift.
// The wheel wells are one stamp, as are the pleats of the awning and
// the run of little butter crescents. That leaves one slot for the cab.
import { Stage } from '../js/kit.js';

const AIR = '.....';

// Bread has a tight crown and a generous foot.
const LOAVES = [
  ['.###.', '##.##', '##..#', '##..#', '##..#', '##.##', '.###.'],
  ['..##.', '.###.', '####.', '..##.', '..##.', '..##.', '.####'],
  ['.###.', '##.##', '...##', '..##.', '.##..', '##..#', '#####'],
  ['####.', '...##', '...##', '..##.', '...##', '##.##', '.###.'],
  ['...##', '..###', '.#.##', '#..##', '#####', '...##', '...##'],
  ['#####', '##...', '####.', '...##', '...##', '##.##', '.###.'],
  ['..###', '.##..', '##...', '####.', '##.##', '##.##', '.###.'],
  ['#####', '#..##', '...##', '..##.', '..##.', '.##..', '.##..'],
  ['.###.', '##.##', '##.##', '.###.', '##.##', '##.##', '.###.'],
  ['.###.', '##.##', '##.##', '.####', '...##', '..##.', '###..'],
];
// Expand the dough upwards without losing a counter or the flag on the
// one. Each loaf has two expendable rows that puff up under the awning.
const PROOF = [[3, 4], [3, 4], [1, 5], [2, 5], [1, 5],
               [4, 5], [1, 5], [1, 3], [2, 4], [2, 5]];
function bake(digit, age, low) {
  const loaf = LOAVES[digit];
  if (age < 0 || age >= 2) return low ? [AIR, ...loaf] : [...loaf, AIR];
  const [a, b] = PROOF[digit];
  const rows = loaf.filter((_, y) => y !== b && (age === 1 || y !== a));
  return [...Array(8 - rows.length).fill(AIR), ...rows];
}
const CAB = [AIR, '...##', '..###', '.#...', '.#..#', '##.#.', '#####', '#####'];
const ROLL = [AIR, '#...#', '##.##', '.###.', AIR, AIR, AIR, AIR];

// The hour's overproofed batch, cut through the middle. Alternating
// creases follow the spiral of the dough from end to end.
const CROISSANT = [
  '...####...',
  '..#.##.#..',
  '.##.##.##.',
  '.##.##.##.',
  '##.####.##',
  '##......##',
  '.#......#.',
];

function wheel(tick, bump) {
  const hub = [
    ['##.##', '#...#', '##.##'],
    ['#..##', '##..#', '##..#'],
    ['##..#', '#..##', '#..##'],
  ][tick % 3];
  if (bump) return ['#####', '#####', '#####', AIR, '.###.', '##..#', '#..##', '#####'];
  return ['#####', '#####', AIR, '.###.', ...hub, '.###.'];
}

// Stripes printed on the canvas roll up into their own housing.
// The small notches at the hinge turn into falling crumbs.
function pleat(lift, phase) {
  const steps = [
    ['#####', '#.###', '#.###', '#####', '.###.', AIR, AIR, AIR],
    ['#####', '#.###', '#####', '.###.', AIR, AIR, AIR, AIR],
    ['#####', '#####', '.###.', AIR, AIR, AIR, AIR, AIR],
    ['#####', '.###.', AIR, AIR, AIR, AIR, AIR, AIR],
  ];
  const flap = [...steps[lift]];
  if (lift === 3) flap[3 + phase % 5] = phase % 2 ? '.#...' : '...#.';
  return flap;
}

// A 20-cell loop of kerbstones and uneven slabs.
// Seven laps in 56 seconds let the van rest for a beat at each stop.
function road(stage, distance, night) {
  for (let c = 0; c < 16; c++) {
    const course = (c + 160 - Math.floor(distance / 2)) % 20;
    if ([0, 1, 4, 9, 10, 14, 18].includes(course)) stage.put(c, 1, 0x5f);
    if (course === 12 || course === 6) stage.put(c, 1, 0x2e);
    const hill = (c + 80 - Math.floor(distance / 8)) % 7;
    if (hill === 0) stage.put(c, 0, night ? 0x2a : 0x5e);
    if (hill === 3 && night) stage.put(c, 0, 0xa5);
  }
}

export default {
  name: 'The Bread Round',
  blurb: 'The hour rides in the bakery window and the minute loaves wait under the awning. Fresh loaves rise each minute, and the hourly batch stretches the van until croissants fly out.',
  panel: 'amber',
  fps: 5,
  bus: 'i2c100',

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = 5 * f.s + Math.floor(f.ms / 200);
    const u = tick < 150 ? tick : tick - 300;
    const hour = u < 0 ? f.m === 59 : f.m === 0;
    const stopped = u >= -10 && u < 10;
    const travel = Math.max(0, Math.min(tick - 10, 280));
    road(stage, travel, f.h < 6 || f.h >= 19);

    // The cab dives a dot when braking. On the hour the bakery keeps
    // growing behind it. The rear axle chases the load and springs back.
    const event = hour && stopped;
    const extra = event ? [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 4, 3, 2, 1, 0, 1, 0, 0][u + 10] : 0;
    const front = stopped ? (event && u >= -8 && u < 7 ? 1 : 2) : 3;
    const rear = front + 4 + extra;
    const bump = stopped ? [-10, -9, -6, 0, 1, 4].includes(u) : [2, 3, 9].includes(travel % 14);
    const tyre = wheel(travel, bump);
    const burst = hour && u >= 0 && u < 7;
    const lift = stopped ? Math.max(0, Math.min(3, u + 8, 8 - u)) : 0;

    stage.put(front - 1, 1, 0x3d);
    stage.put(front, 0, bump ? [AIR, ...CAB.slice(0, 7)] : CAB);
    stage.put(front + 1, 0, 0xff).put(front + 4, 0, 0xff);
    stage.put(front, 1, tyre).put(rear, 1, tyre);
    for (let c = front + 1; c < rear; c++) stage.put(c, 1, burst ? 0x3d : ROLL);
    for (let i = 0; i < 2; i++) {
      stage.put(front + 2 + i, 0, bake(f.hh[i], hour ? u : -1, bump));
    }

    // Lift opens, the order shoots out, a fresh pair springs up in its
    // place. Past and future orders never share a row.
    const bay = rear + 2;
    const throwBy = u >= -4 && u < 0 ? [1, 2, 3, 5][u + 4] : 0;
    const tray = Math.min(14, bay + throwBy);
    if (burst) {
      // Swap the awning and the crescent trim for a much bigger pastry.
      // Two stamps are enough to throw a whole batch across the sky.
      const crust = [...CROISSANT];
      crust.splice((1 + u) % 4 < 2 ? 0 : 7, 0, '..........');
      const left = crust.map(r => r.slice(0, 5)), right = crust.map(r => r.slice(5));
      for (let c = front + 5 + u; c <= 15; c += 3) {
        stage.put(c, 0, left);
        if (c < 15) stage.put(c + 1, 0, right);
      }
    } else {
      const hatch = pleat(lift, tick);
      const end = Math.min(15, rear + 3 + Math.min(2, lift));
      for (let c = front + 5; c <= end; c++) stage.put(c, 0, hatch);
    }
    for (let c = rear + 1; c < tray; c++) stage.put(c, 1, c === rear + 1 ? 0x20 : 0xb0);
    for (let i = 0; i < 2; i++) {
      const low = stopped ? [0, 2, 3, 5, 6].includes(u) : ((travel + 2 * i) % 10 < 2);
      stage.put(tray + i, 1, bake(f.mm[i], u, low));
    }
    if (!stopped) {
      // Every fifth road bump shakes a small crescent loose. A hop over
      // the rear step, a crumb and it's out of sight.
      const hop = (travel + 33) % 35;
      if (hop < 6) {
        const c = 11 + Math.min(hop, 4);
        stage.put(c, hop > 0 && hop < 4 ? 0 : 1, ROLL);
        if (hop > 1 && hop < 5) stage.put(c - 1, 1, hop === 2 ? 0x27 : 0xa5);
      }
    } else if (u >= 0 && u < 6) {
      for (let i = 0; i < (hour ? 4 : 2); i++) {
        const x = 14 + u - i;
        if (x > tray + 1 && x <= 15) stage.put(x, 1, burst ? 0xa5 : ROLL);
      }
    }
    stage.draw();
  },
};
