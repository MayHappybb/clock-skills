// The square is the stall. Its two scales hang into the wider strip.
// The same tray pivots and balances its load even where a chain crosses
// the edge of the cut-out. All lengths below are on the 3 mm lattice.
import { blitGrid, clamp, fract, hash, secOf, smoothstep, TAU } from '../js/kit.js';

// The tall, lobed tomatoes have crescent highlights and shaded skins.
// Minute mandarins are flatter, with a strong flat foot to sit in a pan.
const TOMATO = [
  ['..###..', '.+####.', '++...##', '#+...##', '##...##', '##...##', '##...##', '##...##', '.#####.', '..sss..'],
  ['...##..', '..+##..', '.+###..', '##.##..', '...##..', '...##..', '...##..', '...##..', '.#####.', '.sssss.'],
  ['.#####.', '++#####', '+....##', '....###', '...###.', '..###..', '.###...', '###....', '#######', 'sssssss'],
  ['.#####.', '++...##', '+....##', '....##.', '..###..', '....##.', '.....##', '##...##', '.#####.', '..sss..'],
  ['....##.', '...+##.', '..++##.', '.##.##.', '##..##.', '##..##.', '#######', 'ssss##s', '....##.', '....ss.'],
  ['#######', '+#####s', '++.....', '######.', '.######', '.....##', '.....##', '##...##', '.#####.', '..sss..'],
  ['...###.', '..+##..', '.++....', '##.....', '######.', '##...##', '##...##', '##...##', '.#####.', '..sss..'],
  ['#######', '+#####+', '+....##', '....##.', '...###.', '...##..', '..###..', '..##...', '..##...', '..ss...'],
  ['..###..', '.+####.', '++...##', '##...##', '.#####.', '##...##', '##...##', '##...##', '.#####.', '..sss..'],
  ['..###..', '.+####.', '++...##', '##...##', '##...##', '.######', '.....##', '....##.', '..###..', '.sss...'],
];
const CITRUS = [
  ['..###..', 's+#..#s', '++...##', '##...##', '##...##', 's#...##', '.#####.'],
  ['...##..', '..+##..', '.+###..', 's#.##..', '...##..', '...##..', '.######'],
  ['.#####.', '++...##', '....s##', '...###.', '.###...', '##....s', '#######'],
  ['.#####.', '++...##', '.....##', '..####.', '.....##', '#....##', '.#####.'],
  ['..#..#.', '.+#..#.', '++...#.', '##...#.', '#######', '.....#.', '.....##'],
  ['#######', '++.....', '##.....', '######.', '.....##', 's....##', '.#####.'],
  ['...###.', '..++...', '.+#....', '######.', '##...##', '##...##', '.#####.'],
  ['#######', '+....##', '....##.', '...##..', '..##...', '..##...', '..##...'],
  ['.#####.', '++...##', '#....##', '.#####.', '##...##', '##...##', '.#####.'],
  ['.#####.', '++...##', '##...##', '.######', '....##.', '...##..', '.###...'],
];

const MINT = [.12, .84, .55], JADE = [0, .32, .24], GREEN = [.09, .66, .09];
const LIME = [.46, .86, .05], BUTTER = [.90, .62, .28], BRASS = [.76, .34, .05];
const TOM = [1, .10, .085], RED = [.51, .035, .075], DEW = [1, .47, .32];
const SUN = [1, .57, .06], ZEST = [.83, .26, 0], FLASH = [1, .86, .37];
const W = 32, img = new Float32Array(W * 28 * 3);
const raise = x => Math.sin(Math.PI * clamp(x));

function collect(alphabet, body, light, shadow) {
  return alphabet.map((rows, n) => {
    const cells = [];
    for (let y = 0; y < rows.length; y++) for (let x = 0; x < 7; x++) {
      const mark = rows[y][x];
      if (mark === '.') continue;
      const colour = mark === '+' ? light : mark === 's' ? shadow : body;
      cells.push({ x: x - 3, y, colour, jitter: hash(x, y, n) - .5 });
    }
    return cells;
  });
}
const hours = collect(TOMATO, TOM, DEW, RED), minutes = collect(CITRUS, SUN, FLASH, ZEST);

function dot(x, y, c, a) {
  if (x < 0 || x >= W || y < 0 || y >= 28) return;
  const p = (x + y * W) * 3;
  img[p] += c[0] * a;
  img[p+1] += c[1] * a;
  img[p+2] += c[2] * a;
}

function paint(x, y, c, a = 1) {
  const i = Math.floor(x), j = Math.floor(y), u = x-i, v = y-j;
  dot(i, j, c, a * (1-u) * (1-v));
  dot(i+1, j, c, a * u * (1-v));
  dot(i, j+1, c, a * (1-u) * v);
  dot(i+1, j+1, c, a * u * v);
}

function awning(t, show) {
  // Scallops lift and fall together in a breeze.
  for (let x = 6; x < 26; x++) {
    const u = x-6, k = u%4;
    const valance = Math.sin(u * .65 + t * 2.5) * .23 + show * .32;
    const c = (u >> 2) % 2 ? BUTTER : JADE;
    dot(x, 0, c, .42);
    dot(x, 1, c, .51 + valance * .44);
    paint(x, 1.39 + valance + ((k===1 || k===2) ? .69 : 0), c, .35 + .25 * show);
  }
}

function leaves(x, y, sway, glow) {
  for (let side = -1; side <= 1; side += 2) {
    const bend = .33 * Math.sin(sway + side);
    paint(x + side * 1.77, y - .88 + bend, GREEN, .68);
    paint(x + side, y - .32 + bend, side === 1 ? LIME : MINT, .73);
    paint(x + side * .84, y + .55, GREEN, .4);
  }
  paint(x, y - .86, GREEN, .52);
  paint(x, y, LIME, .63 + glow * .31);
}

function crop(slot, n, t, age, change, tilt, show) {
  const tomato = slot < 2;
  const cells = tomato ? hours[n] : minutes[n];
  const side = slot % 2 ? 1 : -1;
  const x0 = 15.5 + side * (tomato ? 4.5 : 9.5);
  const y0 = tomato ? 5.17 : 19.96 + tilt * side * .34;
  const sway = Math.sin(1.71*t + side * 1.2);
  const bounce = raise((age - .35)/.68);
  const fold = change ? 1 - smoothstep(.02, .66, Math.abs(age)) : 0;
  const spring = change ? Math.sin((age-.43)*16) * bounce * .40 : 0;
  const spill = smoothstep(.18, .93, fold);

  // Pinch the tall fruit into its calyx, keeping the stalk centred.
  // The mandarins break into pips and bounce through the floor of the pan.
  for (let k = 0; k < cells.length; k++) {
    const p = cells[k], j = p.jitter;
    let x = p.x, y = p.y;
    if (tomato) {
      x += sway * .032 * y;
      y *= 1 + .015 * Math.sin(3.51*t + side) + spring * .22;
      x *= 1 - .72 * fold - .11 * spring;
      y -= fold * (y + 1.35) - j * 1.32 * spill;
    } else {
      x += spill * (j * 10 + side * 2);
      y *= .96 + tilt * side * .037;
      y += fold * (8 - p.y) + j * 8 * spill + spring;
    }
    const gleam = .91 + .09 * Math.cos(.88 * x + .65 * y - 3.4*t);
    paint(x0+x, y0+y, p.colour, gleam * (1 - fold * fold));
  }
  if (tomato) leaves(x0 + sway * .26, 4.03 - fold * .6, t*2.11 + side, show);
  else {
    paint(x0 - side * 1.18, y0 - 1.1, GREEN, .75);
    paint(x0 - side * .12, y0 - .95, LIME, .65);
  }
}

function balance(t, tilt, show) {
  // A teal enamel dial at the foot of the balance. The needle is coupled
  // to the gold beam, so that each little check in its travel is visible.
  for (let y = 19; y < 28; y++) for (let x = 12; x <= 19; x++) {
    const d = Math.sqrt((x-15.5)**2 + (y-23.7)**2);
    dot(x, y, JADE, clamp(1 - Math.abs(d - 3.4)) * .89);
  }
  for (let j = -2; j <= 2; j++) paint(15.5 + Math.sin(.65*j)*3.2, 23.7 - Math.cos(.65*j)*3.2, MINT, .55);
  const angle = tilt * 1.61;
  for (let j = 0; j < 4; j++) paint(15.5 + Math.sin(angle)*j, 24.4 - Math.cos(angle)*j, BUTTER, .8);
  paint(15.5, 24.4, DEW, .93);
  for (let x = 13; x < 19; x++) dot(x, 27, x%5 ? JADE : MINT, .74);

  for (let x = 6; x < 26; x++) {
    const y = 17.15 + (x - 15.5) * tilt / 9.5;
    paint(x, y, BRASS, .51);
    paint(x, y + .8, BUTTER, x % 3 === 1 ? .37 : .21);
  }
  // A small polished weight slides along the beam to find equilibrium.
  const pos = 15.5 - 7.8 * Math.sin(tilt * 1.44);
  const height = 17.31 + (pos - 15.5) * tilt / 9.5;
  paint(pos, height-.61, MINT, .83);
  paint(pos-.5, height+.29, JADE, .92);
  paint(pos+.5, height+.29, JADE, .95);
  paint(15.5, 17.66, FLASH, .65);
  paint(15.5, 18.62, MINT, .68);
  paint(15.5, 19.62, JADE, .95);
  for (let side = -1; side <= 1; side += 2) {
    const cx = 15.5 + side * 9.5, dy = tilt * side;
    for (let k = -5; k <= 5; k++) {
      const bottom = 27.04 + dy * .72 - .038 * k * k;
      paint(cx+k, bottom, MINT, .54);
      paint(cx+k, bottom + .48, JADE, .71);
    }
    // Supports hang from the end of the beam, disappearing behind the
    // fruit. The outer chain crosses the void between the two boards.
    for (let d = -1; d <= 1; d += 2) {
      paint(cx + d, 18.1 + dy, BRASS, .48);
      for (let y = 0; y < 6; y++) {
        const dx = 4.45 + y * .16;
        paint(cx + d * dx, 20 + dy + y, BRASS, .21 + .08 * Math.sin(y - 4*t));
      }
      paint(cx + d * 5.27, 25.66 + dy, BUTTER, .35 + show * .51);
    }
  }
}

export default {
  name: 'Market Weight',
  blurb: 'Tomatoes give the hour and mandarins the minutes, one digit in each pan. Pips scatter as the balance tips, and a fresh crop drops in on the hour.',
  // Thin opal mixes the separate RGB dies, with just enough separation
  // left to count out the pips in the little pans.
  layouts: ['sq-strip'], look: { look: 'opal', gap: .55 },
  fps: 60, brightness: .62, dither: true,
  frame(ctx) {
    const { date } = ctx, t = date.getTime() / 1000;
    const h = date.getHours(), m = date.getMinutes(), s = secOf(date);
    const age = s > 30 ? s - 60 : s;
    const minute = (s > 30 ? m + 1 : m) % 60;
    const hour = minute === 0;
    const show = hour ? 1 - smoothstep(.08, 1.9, Math.abs(age)) : 0;
    const bump = (1 - smoothstep(.05, 1.45, Math.abs(age))) * Math.sin(age*8 + 1.8);
    const tilt = .48 * Math.sin(t*2.41) + .13 * Math.sin(t*5.7) + bump * (.36 + .24 * show);
    img.fill(0);
    awning(t, show);
    balance(t, tilt, show);
    crop(0, h/10|0, t, age, hour, tilt, show);
    crop(1, h%10, t, age, hour, tilt, show);
    crop(2, m/10|0, t, age, minute%10 === 0, tilt, show);
    crop(3, m%10, t, age, true, tilt, show);

    if (show) {
      // Glistening seeds clear the sides of the fruit and rain into
      // both dishes. They travel down the narrow rails beside the type.
      for (let i = 0; i < 20; i++) {
        const a = fract(.71*t + i*.371), side = i%2 ? 1 : -1;
        const x = 15.5 + side * (8.67 + .67 * Math.sin(a * TAU + i));
        paint(x, 2 + 18 * a * a, i%3 ? LIME : FLASH, show * raise(a) * .78);
      }
    }
    const dim = 1 - .52 * ctx.night;
    for (let i = 0; i < img.length; i++) {
      const v = clamp(img[i]) * dim;
      img[i] = v * smoothstep(.012, .055, v);
    }
    blitGrid(ctx, img);
  },
};
