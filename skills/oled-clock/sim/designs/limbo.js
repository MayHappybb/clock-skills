// How Low? Sun on the water, a bamboo pole and a dancer who insists
// there's always room for one more round under the bar.
import { Gfx, sprite, progress, ease, lerp } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const { PI, sin, cos, round } = Math;
const TAU = 2 * PI;

// The canes bend in short straight lengths. A single dark nick and
// a flared ring at the joint pick out the longest stems.
// Centre lines occupy 11 by 14 units.
const BENDS = [
  [[[3,0],[8,0],[11,3],[11,11],[8,14],[3,14],[0,11],[0,3],[3,0]]],
  [[[1,3],[6,0],[6,14]], [[1,14],[11,14]]],
  [[[0,3],[3,0],[9,0],[11,2],[11,5],[0,14],[11,14]]],
  [[[0,0],[9,0],[11,2],[11,4],[8,7],[4,7]],[[8,7],[11,10],[11,12],[9,14],[0,14]]],
  [[[9,14],[9,3]],[[0,9],[5,0]],[[0,9],[12,9]]],
  [[[11,0],[0,0],[0,6],[8,6],[11,9],[11,12],[9,14],[0,14]]],
  [[[10,0],[4,0],[0,4],[0,11],[3,14],[9,14],[11,12],[11,8],[9,6],[0,6]]],
  [[[0,3],[0,0],[11,0],[4,14]]],
  [[[3,0],[8,0],[11,3],[11,4],[8,7],[3,7],[0,4],[0,3],[3,0]],[[3,7],[0,10],[0,11],[3,14],[8,14],[11,11],[11,10],[8,7]]],
  [[[1,14],[7,14],[11,10],[11,3],[8,0],[2,0],[0,2],[0,6],[2,8],[11,8]]],
];

function bendAtlas(scale, thickness, knots) {
  const w = Math.ceil(12 * scale) + 5, h = Math.ceil(14 * scale) + 5;
  return BENDS.map(digit => {
    const g = new Gfx(w, h);
    for (const path of digit) {
      for (let k = 1; k < path.length; k++) {
        const [u, v] = path[k - 1], [s, t] = path[k];
        const ax = 2 + u * scale, ay = 2 + v * scale;
        const bx = 2 + s * scale, by = 2 + t * scale;
        g.thickLine(ax, ay, bx, by, thickness);
      }
    }
    if (knots) for (const path of digit) {
      for (let k = 1; k < path.length; k++) {
        const [u, v] = path[k - 1], [s, t] = path[k];
        const dx = s - u, dy = t - v;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8 || (dx && dy)) continue;
        const x = round(2 + .5 * (s + u) * scale), y = round(2 + .5 * (t + v) * scale);
        if (Math.abs(dx) > Math.abs(dy)) {
          g.vline(x, y - 2, 2, 0).vline(x + 1, y - 3, 5);
        } else {
          g.hline(x - 2, y, 2, 0).hline(x - 2, y + 1, 5);
        }
      }
    }
    return { w, h, data:g.buf };
  });
}
const POLE = bendAtlas(.92, 3.4, true), SUN = bendAtlas(.71, 2.9, false);

export const digitSheetSize = { w: 191, h: 43 };
export function drawDigitSheet(g) {
  for (let n = 0; n < 10; n++) {
    g.blit(POLE[n], 3 + 19 * n, 2);
    g.fillRect(3 + 19 * n, 23, 16, 18);
    g.blit(SUN[n], 5 + 19 * n, 25, { c: 0 });
  }
}

// The sun sinks below the sea at the top of the hour. The last
// slivers of light ride the waves while the next number is hidden.
function sun(g, pair, x, y, t, u, big) {
  const tide = TAU * t / 3;
  const sank = big ? 1 - ease.inOutQuad(progress(Math.abs(u), 0, 1.4)) : 0;
  const cy = y + 25 * sank;
  const sea = round(y + 8.8 + .6 * cos(2 * tide));
  for (let j = -17; j <= 17; j++) {
    const yy = cy + j;
    if (yy > sea) continue;
    const a = Math.sqrt(17 * 17 - j * j);
    const width = round(2 * a);
    if (j < -7 && (j + 18) % 3 === 1) continue;
    g.hline(round(x - a), round(yy), width);
  }
  g.clip(0, 0, 42, sea + 1);
  for (let i = 0; i < 2; i++) g.blit(SUN[pair[i]], x - 13 + 14 * i, cy - 6, { c: 0 });
  g.unclip();
  for (let i = 0; i < 3; i++) {
    const w = 31 - 9 * i + 3 * sin(tide + 2 * i);
    const start = round(x - w * .5 + 3 * sin(tide * 2 + i));
    const yy = sea + 2 + 3 * i;
    g.hline(start, yy, round(w));
    g.hline(start + round(.25 * w), yy + 1, round(.6 * w));
    g.fillRect(start + round(w * (.5 + .45 * cos(tide + i))), yy, 3, 2, 0);
  }
  // A fan of streaming sparks above the empty horizon on the hour.
  if (big && Math.abs(u) < 1.45) {
    const v = progress(u, -1.45, 1.45);
    for (let i = -4; i <= 4; i++) {
      const a = i * .32;
      const progressOut = (2 * v + .27 * Math.abs(i)) % 1;
      const r = 8 + progressOut * 23, tail = 4 * sin(PI * progressOut);
      const point = d => [x + d * sin(a), sea - d * cos(a)];
      if (r > 22 - 12 * sank && progressOut < .97)
        g.line(...point(r), ...point(r + tail));
    }
  }
}

function palm(g, x, t) {
  const sway = sin(t * TAU / 3), top = x + 1.2 * sway;
  g.thickLine(x, 29, top, 5, 2.5);
  for (let i = 0; i < 5; i++) {
    const y = 8 + 4 * i, u = lerp(top, x, (y - 5) / 24);
    g.hline(round(u) - 1, y, 2, 0);
  }
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const end = top + dir * (i ? 8 : 6);
      const lift = 2 + i * 4 + dir * sway;
      fill(g, [[top,5],[top + dir * 4, lift - 2], [end - dir * 2, lift - 1],
        [end, lift + 3], [end - dir * 4, lift + 1], [end - dir * 4, lift + 3], [top,7]]);
    }
  }
}

// A profile with a high ponytail. At the last notch the dancer tips
// her chin up towards the pole.
const HEAD = sprite(`
   ..####...
   .######..
   ####.##..
   ####.###.
   #######..
   .###.....
   ..#####..
   ...##....
`);
const UP = sprite(`
   ...#.....
   ..###.#..
   .####.##.
   ##..###..
   #######..
   .#######.
   ..#####..
   ...##....
`);

function dance(g, cx, barY, t, u, big) {
  const beat = TAU * t, step = .5 * beat;
  const duck = 1 - ease.inOutQuad(progress(Math.abs(u), .03, .96));
  const leap = sin(PI * progress(u, .19, 1.45));
  const down = Math.max(0, Math.min(1, (barY - 3) * .09 + .38 * duck));
  const x = cx + 2.8 * down + 3.4 * sin(step) + 1.6 * cos(beat) + 2.7 * sin(u * 2) * duck;
  const y = 20.3 + 2.6 * down + .6 * cos(beat) - leap * (big ? 4 : 1.5);
  const ax = x - lerp(2.7, 10.5, down);
  const ay = barY + 10.8 + .45 * cos(beat) - 2.7 * down;
  const hx = ax - 1.4 - 3.2 * down, hy = Math.max(barY + 7, ay - 4.3 + down * 2.5);

  // Far leg leads with the knee. The other heel drags behind.
  for (const side of [1, -1]) {
    const push = Math.max(0, side * sin(step));
    const foot = x + 4.5 * down + side * (6 + 1.5 * cos(step));
    const heel = 29.5 - 2 * push - leap * (big ? 5 : 2);
    const knee = foot + lerp(side > 0 ? 1 : 2, 4.5, down);
    const ky = (heel + y) * .5 - 4.3 * down - push;
    g.thickLine(x, y, knee, ky, 2.5);
    g.thickLine(knee, ky, foot, heel, 2.05);
    g.thickLine(foot, heel, foot + 3, heel + .2, 2.1);
  }

  g.thickLine(x, y, ax, ay, 3.7);

  const left = ax - 11, right = ax + 11;
  const high = Math.max(barY + 4, ay - 4 - 2.4 * sin(beat) - 5 * leap);
  g.thickLine(ax, ay, ax + 6, ay + 1.2, 1.9);
  g.thickLine(ax + 6, ay + 1.2, right, high, 1.9);
  g.fillCircle(right + 1, high, 1.42);
  const low = ay + 4.7 + 2.5 * cos(beat);

  // A flared hem above the moving knees.
  fill(g, [[x - 2, y - 1], [x + 2, y - 1], [x + 4, y + 2.4],
    [x + .5, y + 1.6], [x - 4, y + 2.7]]);
  g.line(x - 2, y - 1, x + 1, y - 2, 0);
  g.blit(down > .65 ? UP : HEAD, hx - 3, hy - 3);
  g.thickLine(hx + .3, hy + 2.2, ax + .3, ay + .8, 2.4);
  g.thickLine(ax, ay + 1, ax - 5, ay + 4, 1.9);
  g.thickLine(ax - 5, ay + 4, left, low, 1.9);
  g.fillCircle(left - 1, low, 1.4);
  // Preserve the eye even when shoulder and cheek touch.
  if (down > .65) g.hline(round(hx) - 1, round(hy), 2, 0);
  else g.vline(round(hx) + 1, round(hy) - 1, 2, 0);
  // Hair tie and a swinging curl, clear of her face.
  g.fillCircle(hx - 4.5, hy - 1, 1.4);
  g.thickLine(hx - 5.5, hy - 1.5, hx - 7.8, hy + 1 + sin(beat), 2.25);
}

function pole(g, left, right, y, t) {
  const drift = sin(t * PI) * 2;
  g.fillRect(left, y - 2, right - left, 5, 0);
  g.fillRect(left, y - 1, right - left, 3);
  for (let i = left + 4; i < right - 2; i += 8) {
    const x = round(i + drift);
    g.line(x, y - 1, x - 2, y + 1, 0);
  }
}

// Each pair of canes rolls over the bar as a bundle. The hanging
// direction is always down, even in the first few frames of the catch.
function minutes(g, x, y, pair, t, u) {
  const open = ease.inOutQuad(progress(Math.abs(u), .012, .71));
  for (let i = 0; i < 2; i++) {
    const spr = POLE[pair[i]];
    const dx = x + i * 18, shift = sin(t * PI + i * .6) + 4 * sin(u * 5) * (1 - open);
    const drop = round(17 * open);
    if (drop === 0) continue;
    g.line(dx + 6, y + 1, dx + 6 + shift * .1, y + 4);
    for (let v = 0; v < drop; v++) {
      const row = Math.min(16, Math.floor(v / open));
      const start = round(dx + shift * (v + 3) / 20);
      for (let j = 0; j < spr.w; j++)
        if (spr.data[row * spr.w + j]) g.pixel(start + j, y + 4 + v);
    }
  }
}

export default {
  name: 'How Low?',
  blurb: 'The sun holds the hour and the minutes hang from a limbo pole. A dancer slides under the last notch, the pole springs up with the next minute, and the sun dips into the waves on the hour.',
  module: '091-128x32', colour: 'blue', bus: 'i2c400', fps: 45, driver: 'dirty',
  frame(g, { fields: f, oled, night }) {
    oled.contrast(138 - 101 * night);
    const t = f.sec, u = t > 30 ? t - 60 : t;
    const big = u < 0 ? f.m === 59 : f.m === 0;
    const yaw = sin(TAU * t / 5 + .23);
    const x = round(1.8 * cos(TAU * t / 6));
    const drift = round(3.8 * sin(TAU * t / 12));
    sun(g, f.hh, 18 + drift, round(13.5 + 1.8 * yaw), t, u, big);
    palm(g, 44 + x, t);
    const dip = 4 + 6 * t / 60;
    const release = 1 - ease.outBack(progress(u, 0, .76));
    const h = u < 0 ? dip + 4 * ease.inOutQuad(progress(u, -.73, 0)) : dip + 10 * release;
    // Let the pole settle on the final notch before it springs up.
    const y = round(h + .7 * sin(TAU * t) * progress(Math.abs(u), 0, .7));
    pole(g, 41 + x, 126 + x, y, t);
    minutes(g, 91 + x, y, f.mm, t, u);
    dance(g, 70 + x, y, t, u, big);
  },
};
