// Stand the sheet on its end. A shoulder of one house is also the
// opposite shoulder of the other. The eight corners cost just two slots,
// leaving four for the score and two for the stone and its sweepers.
import { PortraitStage } from '../js/kit.js';

// Condensed ice lettering. A heavy outside edge balances the outline of
// the house. The waist is thin to keep both counters open.
const GRANITE = [
  ['.###.', '##..#', '##..#', '##..#', '.###.'],
  ['..##.', '.###.', '..##.', '..##.', '.####'],
  ['####.', '...##', '..##.', '.##..', '#####'],
  ['####.', '...##', '.###.', '...##', '####.'],
  ['#..##', '#..##', '#####', '...##', '...##'],
  ['#####', '##...', '####.', '...##', '####.'],
  ['.####', '##...', '####.', '##..#', '.###.'],
  ['#####', '...##', '..##.', '.##..', '.##..'],
  ['.###.', '##..#', '.###.', '#..##', '.###.'],
  ['.###.', '#..##', '.####', '...##', '####.'],
];
const RIM = [
  '.....###',
  '...###..',
  '..###...',
  '.###....',
  '###.....',
];
const flip = row => [...row].reverse().join('');
const MIRROR = RIM.map(flip);

function house(st, end, text, kick, hit) {
  const row = end ? 14 : 1;
  // A clean hit drives the stone towards the back line. It slides back,
  // still readable, through the thin physical seam between the cells.
  const dy = (end ? 1 : -1) * kick;
  for (let half = 0; half < 2; ++half) {
    const centre = GRANITE[text[half]].map(line =>
      half ? '.' + line + '.#' : '#.' + line + '.');
    const masks = [half ? MIRROR : RIM, centre, half ? RIM : MIRROR];
    const all = masks.flat();
    if (dy) {
      for (let i = 2; i <= 12; ++i) {
        all[i] = centre[i - 5 - dy] ?? '........';
      }
    }
    for (let i = 0; i < 3; ++i) {
      const flash = hit && i === (end ? 0 : 2);
      st.pput(half, row + i - 1, flash ? 0x7c : all.slice(i * 5, i * 5 + 5));
    }
  }
}

// The stone's turned handle sits above the heavy granite. A broom can
// sweep almost the full width of its four columns in front of the rock.
const BRUSH = [
  ['#...', '.#..', '..#.', '..#.', '.###'],
  ['.#..', '.#..', '.#..', '.#..', '###.'],
  ['..#.', '.#..', '.#..', '#...', '##..'],
  ['...#', '..#.', '.#..', '.#..', '###.'],
];
const HANDLE = [
  ['..####..', '..##....'],
  ['...##...', '...##...'],
  ['..####..', '....##..'],
  ['.######.', '...##...'],
];
const ROCK = ['.######.', '########', '.######.'];

function team(st, row, tick, up, release, curl) {
  const left = BRUSH[tick % 4], right = BRUSH[(tick + 1) % 4];
  const stone = [...HANDLE[Math.floor(tick / 2) % 4], ...ROCK];
  const lines = stone.map((line, i) => {
    if (release) return '....' + line + '....';
    const k = up ? 4 - i : i;
    const band = '.' + left[k] + line + flip(right[k]) + '.';
    return band.slice(1 - curl, 17 - curl);
  });
  st.pput(0, row, lines.map(line => line.slice(0, 8)));
  st.pput(1, row, lines.map(line => line.slice(8)));
}

export default {
  name: 'Hard Sweep',
  blurb: 'Portrait. The two houses show hours above and minutes below. A curling stone sweeps the old minute out of the far house, with a double takeout on the hour.',
  bus: 'i2c100', panel: 'blue', fps: 5, rotate: 90,

  frame(lcd, api, { fields: f }) {
    const n = f.s * 5 + Math.floor(f.ms / 200);
    const st = new PortraitStage(lcd);
    const t = n >= 250 ? n - 300 : n;
    const hour = t < 0 ? f.m === 59 : f.m === 0;
    const double = hour && t >= -25 && t < 25;
    const up = Math.floor(n / 50) % 2 === 0;
    const stride = f.s % 10;
    const row = up ? 12 - stride : 3 + stride;
    const curl = (stride <= 1 || stride > 7) ? 0 : (up ? -1 : 1);

    // The two hog lines and small guard stones. A00 has the same ring
    // at opposite ends of a tile, so the two margins match.
    st.pput(0, 3, 0x7c).pput(1, 3, 0x7c);
    st.pput(0, 12, 0x7c).pput(1, 12, 0x7c);
    st.pput(0, 5, 0xa1).pput(1, 10, 0xdf);
    // After the hit the displaced stone slides up the boards. The
    // opposite board carries the second stone on a double takeout.
    if (t >= 1 && t <= 16) {
      const glide = Math.floor(10 * (1 - ((16 - t) / 15) ** 2));
      st.pput(1, 12 - Math.min(9, glide), 0xdf);
      if (double) st.pput(0, 3 + Math.min(9, glide), 0xa1);
    }

    // The stone takes one second per row. Just before the buzzer it
    // slides into the house and knocks the old counter through the back.
    // Its two tiles are then available to push the digits over the seam.
    const hit = t >= 0 && t < 3;
    const kick = hit ? 2 - t : 0;
    house(st, 0, f.hh, hour ? kick : 0, hit && hour);
    house(st, 1, f.mm, kick, hit);
    if (hit) {
      for (const j of [0, 1]) {
        st.pput(j, 12 - t, t % 2 ? 0x2b : 0x2a);
        if (hour) st.pput(j, 3 + t, t % 2 ? 0x2b : 0x2a);
      }
    } else {
      const release = t === -1 || t === -2;
      const place = release ? 13 : row;
      const shavings = (y, reverse) => {
        const lead = y + (reverse ? -1 : 1);
        if (!release && lead >= 3 && lead <= 12 && n % 4 < 3) {
          st.pput(0, lead, 0x60).pput(1, lead, 0x2c);
        }
      };
      shavings(place, up);
      if (double) shavings(15 - place, !up);
      team(st, place, n, up, release, curl);
      // Both copies draw on the same pair of slots. They meet halfway
      // down the sheet and split again just before the hour.
      if (double) team(st, 15 - place, n, up, release, curl);
    }
    st.draw();
  },
};
