// Nose to Nose. Each ball has two dark panels between white gores.
// On contact the panel rolls over the pole, so neither incoming nor
// outgoing paint can show on the wrong side of the minute.
import { sprite, progress, ease, lerp } from '../js/kit.js';

const { sin, cos, PI, round } = Math;
const TAU = 2 * PI;

// The figures swell at the waist of the ball and pinch at its poles.
// Bulb terminals, teardrop counters and a flared foot on the one.
const PAINT = [
  `
  ...###...
  .#######.
  .###.###.
  ###...###
  ###...###
  ###...###
  ###...###
  ###...###
  ###...###
  ###...###
  .###.###.
  .#######.
  ...###...
  `, `
  ....##...
  ...####..
  .######..
  #######..
  ##..###..
  ....###..
  ....###..
  ....###..
  ....###..
  ....###..
  ...####..
  ..######.
  ..######.
  `, `
  ..#####..
  .#######.
  ###..####
  ###...###
  .#....###
  .....####
  ....####.
  ..#####..
  .####....
  ####.....
  ###...##.
  #########
  .#######.
  `, `
  ..#####..
  .#######.
  ###...###
  .#....###
  .....###.
  ...####..
  ..######.
  ....#####
  ......###
  ##....###
  ###..####
  .#######.
  ..#####..
  `, `
  .....###.
  ....####.
  ...#####.
  ..######.
  ..##.###.
  .###.###.
  ###..###.
  ###..###.
  #########
  .########
  .....###.
  .....###.
  .....##..
  `, `
  ..######.
  .#######.
  .###.....
  .###.....
  .######..
  .#######.
  .##..####
  ......###
  ......###
  ##....###
  ###..####
  .#######.
  ..#####..
  `, `
  ....####.
  ..######.
  .####....
  .###.....
  ###.###..
  ########.
  ####.####
  ###...###
  ###...###
  ###...###
  .###.###.
  .#######.
  ...###...
  `, `
  .#######.
  #########
  ##...####
  .....####
  .....###.
  ....####.
  ....###..
  ...####..
  ...###...
  ..####...
  ..###....
  ..###....
  ...#.....
  `, `
  ...###...
  .#######.
  .###.###.
  .##...##.
  .###.###.
  ..#####..
  ..#####..
  .###.###.
  ###...###
  ###...###
  ####.####
  .#######.
  ..#####..
  `, `
  ...###...
  .#######.
  .###.###.
  ###...###
  ###...###
  ###...###
  ####.####
  .########
  ..###.###
  .....###.
  ....####.
  .######..
  .####....
  `,
].map(sprite);

export const digitSheetSize = { w: 155, h: 33 };
export function drawDigitSheet(g) {
  for (let n = 0; n < 10; n += 2) ball(g, 15 + n * 15.5, 16, n + '' + (n + 1), 0, n);
}

function ball(g, cx, cy, pair, roll, angle) {
  const x = round(cx), y = round(cy);
  const c = cos(roll), s = sin(roll), ax = cos(angle), ay = sin(angle);
  // Inverse-project every visible pixel into a ball-fixed coordinate
  // system. The opposite face sits half a revolution away. Only one
  // panel is lettered at a time, so the next value can't peek around
  // the rim. The pin on the white gore marks the pole of the ball.
  for (let j = -14; j <= 14; ++j) {
    for (let i = -14; i <= 14; ++i) {
      const r = i * i + j * j;
      if (r > 210) continue;
      const z = Math.sqrt(210 - r);
      const meridian = j * c + z * s, front = z * c - j * s;
      const band = Math.abs(meridian);
      let ink = r >= 167 || (band > 8.5 && band < 11.5) ||
        (i * ax + j * ay < -11.65 && r > 137 && r < 160);
      if (band > 14.13) ink = true;
      if (band < 6.5 && front * c > 0 && i !== 0 && Math.abs(i) <= 10) {
        const glyph = PAINT[pair[i > 0 ? 1 : 0]];
        const column = i > 0 ? i - 1 : i + 10;
        if (column >= 0 && column < 9)
          ink = glyph.data[9 * (6 + round(meridian * Math.sign(c))) + column];
      }
      g.pixel(x + i, y + j, ink);
    }
  }
}

// An upturned muzzle. The cluster at the far right is the nose. Eye and
// whiskers are cut separately so the animals can blink and look up.
const HEAD = sprite(`
  ..................##
  .................####
  .......######....###.
  .....###########..#..
  ....##############...
  ...################..
  ...#################.
  ..##############...#.
  .#############...##..
  .############.####...
  .###############.....
  #############........
  ##########...........
  .######..............
`);

// One local drawing frame, reflected on the right of the tank. The
// flipper pivots on the body while the neck follows the ball.
function swimmer(g, x, y, side, beat, clap, blink, dive) {
  const sx = u => x + side * u, sy = v => y + v;
  const top = 29 + dive, ay = sy(10); /* The flippers stay near the waterline. */
  const poly = (p, c = 1) => g.fillPolygon(p.map(([u, v]) => [sx(u), v]), c);
  poly([[-20, ay], [-11, ay + 2], [-10, top - 3], [-5, top], [-4, top + 2],
    [-25, top + 2], [-24, top - 2], [-22, top - 7]]);
  // Let the flipper fold behind a thin dark edge.
  const joint = sx(-13), reach = sx(-1 + 2 * sin(beat)), tip = top - 1 - clap;
  g.thickLine(joint, top, reach, tip, 6, 0);
  g.thickLine(joint, top + 1, reach, tip, 3.6);
  g.thickLine(joint + 3 * side, top, reach + 2 * side, tip + 2, 2.5);
  g.blit(HEAD, side === 1 ? x - 20 : x, y - 1, { flipX: side < 0 });
  g.thickLine(sx(-16), sy(8), sx(-19), sy(14), 1.6, 0);
  const eye = sx(-10);
  if (blink) {
    g.hline(eye - 2, sy(5), 5, 0).hline(eye - 1, sy(4), 3);
  } else {
    g.fillRoundRect(eye - 2, sy(3), 5, 5, 2, 0);
    g.pixel(eye + side, sy(4)).pixel(eye + side, sy(5));
  }
  g.line(sx(-4), sy(6), sx(4), sy(6), 0);
  g.line(sx(-6), sy(8), sx(-1), sy(9));
  g.line(sx(-6), sy(9), sx(-2), sy(12));
}

function splash(g, x, t, side) {
  const u = progress(t, -.75, .68);
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) / 4;
    const v = u * 1.28 - (i % 3) * .1;
    if (v > 0 && v < 1) {
      const px = x + a * v * 22 * side;
      const py = 32 - (20 - i % 4 * 3) * 4 * v * (1 - v);
      g.fillEllipse(px, py, 1.3, 2.2 - v);
    }
  }
}

function surface(g, t) {
  for (let i = 0; i < 128; i++) {
    const a = TAU * (i / 17 + t / 2);
    const b = TAU * (i / 31 - t / 3);
    const y = round(30 + 1.1 * sin(a) + .8 * sin(b));
    if (i < 27 || i > 100) g.vline(i, y, 4, 0);
    if (cos(a) + .5 * sin(b) > -.2) g.pixel(i, y + 1);
  }
}

// A column of bubbles doubles as the colon.
function bubbles(g, t, amount) {
  for (let i = 0; i < 4; i++) {
    const p = (t / 3 + i * .25) % 1;
    const x = 63.5 + 1.5 * sin(i * 4.1 + p * TAU), y = 32 - p * 36;
    const r = (i % 2 ? 1 : 2) * amount;
    if (r > .9) g.circle(x, y, r);
    else if (r > .3) g.pixel(x, y);
  }
}

export default {
  name: 'Nose to Nose',
  blurb: 'The left sea lion juggles hours and the right one juggles minutes. They bump the balls together to turn the minute over, then dive in unison on the hour.',
  module: '091-128x32', colour: 'blue', bus: 'i2c400', fps: 45, driver: 'dirty',
  frame(g, { fields: f, oled, night }) {
    oled.contrast(139 - 102 * night);
    const t = f.sec, u = t > 30 ? t - 60 : t;
    const big = (u < 0 ? f.m === 59 : f.m === 0);
    const beat = t * TAU / 2;
    const stage = big ? 1.5 : 1.03;
    const p = progress(u, -stage, stage);
    const kick = sin(PI * p);
    const dive = big ? 23 * (1 - ease.inOutQuad(progress(Math.abs(u), .1, 1))) : 0;
    const twist = PI * ease.inOutQuad(progress(u, -.68, .68));
    bubbles(g, t, 1 - kick);
    for (const side of [1, -1]) {
      const a = beat + side * .92;
      const idleX = 38.7 + 6.5 * sin(a * .5) + 1.3 * cos(a);
      const idleY = 15.5 + 1.85 * cos(a * 2);
      const x = round(lerp(idleX, 49, kick));
      const y = round(lerp(idleY, 14, kick));
      // A quick downward nod before the toss and a dip on the catch.
      const tap = sin(PI * progress(Math.abs(u), stage - .22, stage + .22));
      const nose = round(idleX - 15 + 2.7 * kick);
      const ny = round(idleY - 5 + dive + tap * 2.3 + 2.4 * kick);
      const pos = n => side > 0 ? n : 127 - n;
      swimmer(g, pos(nose), ny, side, a, 2.6 + 2.6 * cos(a * 2) + 4 * kick,
        (t + side + 6.6) % 5 < .17 || dive > 1, dive);
      if (big) splash(g, pos(10), u, side);
      ball(g, pos(x), y, side === 1 ? f.hh : f.mm,
        side === -1 || big ? twist * side : 0, a);
    }
    if (Math.abs(u) < .23) {
      const reach = 8 * progress(u, -.23, .23);
      for (const r of [-1, 1]) for (const sign of [-1, 1]) {
        const x = 63.5 + r * (1 + reach * .62), y = 14 + sign * (9 + reach);
        g.line(x, y, x + r * (2 - reach / 4), y + sign * (4 - reach / 2));
      }
    }
    surface(g, t);
  },
};
