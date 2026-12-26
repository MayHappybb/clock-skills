// The hours are cut into the cab's pressure dial. Its hand runs just
// outside the figures. The big keystone over the track carries minutes.
import { progress } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const { PI, sin, cos, abs } = Math;
const TAU = 2 * PI;
const smooth = (a, b, v) => { const u = progress(v, a, b); return u * u * (3 - 2 * u); };

// Drawn like the cast iron of the arch. Straight mitres, wide feet,
// hooked rail ends and a low waist so even the small counter stays open.
// In each 14 by 20 drawing the first contour is cast, the others pierced.
const dies = [
  [[0,4,4,0,10,0,14,4,14,16,10,20,4,20,0,16],
   [4,5,5.5,3.5,8.5,3.5,10,5,10,15,8.5,16.5,5.5,16.5,4,15]],
  [[1,5,7,0,10,0,10,16.5,14,16.5,14,20,1,20,1,16.5,6,16.5,6,5,1,9]],
  [[0,3.5,3.5,0,10.5,0,14,3.5,14,8.5,4,16,4,16.5,10.5,16.5,10.5,14.5,14,14.5,14,20,0,20,0,14,10,6.8,10,5,8.5,3.5,5.5,3.5,4,5,4,6.5,0,6.5]],
  [[0,0,14,0,14,3.5,8.5,8.5,11,8.5,14,11.5,14,16.5,10.5,20,3.5,20,0,16.5,0,14,4,14,4,15.5,5,16.5,8.5,16.5,10,15,10,13,8.5,11.5,4,11.5,4,8.5,9,3.5,3.5,3.5,3.5,5.5,0,5.5]],
  [[7,0,12,0,12,11.5,14.5,11.5,14.5,15,12,15,12,20,8,20,8,15,0,15,0,11.5],
   [3.8,11.5,8,11.5,8,4]],
  [[0.5,0,14,0,14,3.5,4,3.5,4,7.5,10.5,7.5,14,11,14,16.5,10.5,20,3.5,20,0,16.5,0,14,4,14,4,15.5,5,16.5,8.5,16.5,10,15,10,12.5,8.5,11,0,11]],
  [[14,0,14,3.5,7.5,3.5,4,7,4,8.5,6,7.5,10.5,7.5,14,11,14,16.5,10.5,20,3.5,20,0,16.5,0,5.5,5.5,0],
   [4,12.5,5.5,11,8.5,11,10,12.5,10,15,8.5,16.5,5.5,16.5,4,15]],
  [[0,0,14,0,14,4,7,17,7,20,2.5,20,2.5,16,10,3.5,4,3.5,4,6,0,6]],
  [[0.5,3.5,4,0,10,0,13.5,3.5,13.5,7.5,11.5,9.5,14,12,14,16.5,10.5,20,3.5,20,0,16.5,0,12,2.5,9.5,0.5,7.5],
   [4.2,5,5.5,3.5,8.5,3.5,9.8,5,9.8,6.5,8.5,8,5.5,8,4.2,6.5],
   [4,12.5,5.5,11,8.5,11,10,12.5,10,15,8.5,16.5,5.5,16.5,4,15]],
];
dies[9] = dies[6].map(path => path.map((n, i) => (i % 2 ? 20 : 14) - n));

function iron(g, value, project, ink) {
  for (let i = 0; i < 2; i++) {
    dies[value[i]].forEach((path, j) => {
      const points = [];
      for (let k = 0; k < path.length; k += 2) {
        points.push(project(path[k] + i * 17 - 15.5, path[k + 1] - 10));
      }
      fill(g, points, j ? 1 - ink : ink);
    });
  }
}

// The projection uses reciprocal distance z. Sleepers and tunnel hoops
// move at a constant speed in distance, hence accelerate toward the eye.
function railway(g, T, q, bank) {
  const swing = sin(T * .69);
  const bend = 12 * swing + 6 * sin(T * .37);
  const roll = .095 * swing + .039 * sin(T * 1.9) + .52 * bank;
  const C = cos(roll), S = sin(roll);
  const cx = 83.4 + 2.4 * sin(T * .51);
  const cy = 42.8 + 1.5 * sin(T * 1.26) + .4 * sin(T * 4.4);
  function section(z) {
    const dx = bend / (1 + 4 * z * z);
    return (x, y) => [cx + dx + z * (x * C - y * S), cy + z * (x * S + y * C)];
  }

  const line = (a, b, c = 1) => g.line(...a, ...b, c);
  // Glancing tunnel lights and elliptical steel ribs.
  const run = 1.42 * T;
  for (let i = 0; i < 4; i++) {
    const z = 1 / (.26 + .75 * (i + 1 - run % 1));
    const p = section(z);
    const l = section(z / (1 + .145 * z));
    for (const side of [-1, 1]) {
      const x = side * 31;
      line(p(x, 11), p(x, 3));
      if (i < 3) {
        line(p(x, 0), l(x, 0));
        line(p(x, 1), l(x, 1));
      }
      let last = p(x, 3);
      for (let k = 1; k <= 8; k++) {
        const a = k * PI / 16;
        const next = p(x * cos(a), 3 - 19 * sin(a));
        line(last, next);
        last = next;
      }
    }
  }

  // Each tie extends beyond the shining rail on either side.
  const phase = (run * 2.25) % 1;
  for (let i = 0; i < 6; i++) {
    const z = 1 / (.22 + .255 * (i + 1 - phase));
    const p = section(z);
    line(p(-10, 11), p(10, 11));
    for (const side of [-1, 1]) line(p(15 * side, 11), p(17 * side, 11));
    if (z > 1.45) line(p(-10, 11.6), p(10, 11.6));
  }
  for (const side of [-1, 1]) {
    for (let z = .22; z < 4; z += .125) {
      const p = section(z), next = section(z + .125);
      for (const d of [12, 12.8, 13.5]) line(p(d * side, 11), next(d * side, 11));
    }
    // Lineside cables streaming out past the observer.
    const p = section(.85), n = section(3.6);
    line(p(38 * side, -9), n(38 * side, -9));
    line(p(38 * side, -7), n(38 * side, -7));
    line(p(38 * side, 7), n(38 * side, 7));
  }

  // A portal looms, goes overhead, and the light at the next keystone
  // resolves from the bend. Each one belongs to exactly one minute.
  const drift = 1 + .034 * sin(T * .93) + .015 * sin(T * .34);
  const zoom = q < 0 ? 1 / (1 - .91 * smooth(-1.02, .02, q))
                     : smooth(-.06, .96, q);
  return [section(drift * zoom), drift * zoom];
}

function arch(g, p, z, mm) {
  if (z < .06 || z > 4.3) return;
  const line = (a, b, c = 1) => g.line(...a, ...b, c);
  const ellipse = (side, k, r) => {
    const a = k * PI / 36;
    return p(side * (34 + 9 * r) * cos(a), 2 - (17 + 14 * r) * sin(a));
  };
  for (const side of [-1, 1]) {
    // Unequal courses of stone, with slivers of light at each edge.
    const xy = (k, r) => ellipse(side, k, r);
    const j = (x, y) => p(x * side, y);
    fill(g, [j(34, 2), j(43, 2), j(43, 13), j(34, 13)], 0);
    line(j(34, 2), j(34, 12));
    line(j(36, 2), j(36, 12));
    line(j(43, 2), j(43, 13));
    for (let k = 0; k < 18; k++) {
      fill(g, [xy(k, 0), xy(k, 1), xy(k + 1, 1), xy(k + 1, 0)], 0);
      line(xy(k, 0), xy(k + 1, 0));
      line(xy(k, .18), xy(k + 1, .18));
      line(xy(k, 1), xy(k + 1, 1));
      if (!(k % 3)) line(xy(k, .18), xy(k, 1));
    }
    fill(g, [j(33, 1), j(44, 1), j(44, 3), j(33, 3)]);
    fill(g, [j(34, 6), j(38, 6), j(38, 12), j(34, 12)]);
    line(j(32, 12), j(45, 12));
  }

  const stone = [[-22, -37], [22, -37], [19, -12], [-19, -12]];
  fill(g, stone.map(([x, y]) => p(1.08 * x, 1.09 * y + 2)), 0);
  fill(g, stone.map(([x, y]) => p(x, y)));
  line(p(-21, -39), p(21, -39));
  for (const side of [-1, 1]) line(p(side * 19, -35), p(side * 18, -29), 0);
  if (z > .3 && z < 2.9) iron(g, mm, (x, y) => p(x, y - 24.5), 0);
}

// A brass seconds pointer rides on a toothed ring. The numeral drum in
// its hub turns through a half revolution on the bank into a new hour.
function instrument(g, T, f, q, hour, bank) {
  const x = 28.6 + 2.2 * sin(T * .39) - 3 * bank;
  const y = 34.7 + 2.5 * sin(T * .63) + bank * 5;
  const polar = (a, r) => [x + r * sin(a), y - r * cos(a)];
  for (let j = Math.max(0, Math.floor(y - 28)); j < Math.min(64, y + 28); j++) {
    const dy = (j + .5 - y) ** 2;
    for (let i = Math.max(0, Math.floor(x - 28)); i < x + 28; i++) {
      const d = dy + (i + .5 - x) ** 2;
      if (d <= 28 ** 2) g.buf[j * 128 + i] = d > 24.5 ** 2 && d <= 26 ** 2 ? 1 : 0;
    }
  }
  for (let i = 0; i < 30; i++) {
    const a = TAU * i / 30;
    g.line(...polar(a, 23), ...polar(a, i % 5 ? 22 : 20));
  }
  const a = TAU * f.sec / 60;
  fill(g, [polar(a, 18.5), polar(a - .135, 26), polar(a + .135, 26)]);
  const b = hour ? sin(PI / 2 * smooth(0, .72, abs(q))) : 1;
  const offset = hour ? 2 * sin(PI * b) * (q < 0 ? -1 : 1) : 0;
  if (b > .1) iron(g, f.hh, (u, v) => [x + .97 * u, y + .97 * b * v + offset], 1);
  if (b < .5) g.line(x - 14, y, x + 14, y);
}

export default {
  name: 'Night Express',
  blurb: 'Read the hour inside the cab dial and the minutes on the tunnel arch. Each new arch rushes out of the dark, with a hard bank on the hour.',
  module: '096-128x64',
  colour: 'yellow',
  bus: 'spi10',
  fps: 60,
  driver: 'full',

  frame(g, { date, fields: f, oled, night }) {
    const T = date.getTime() * .001;
    const q = f.sec < 30 ? f.sec : f.sec - 60;
    const hour = f.m === (q < 0 ? 59 : 0);
    const direction = (f.h + (q < 0 ? 1 : 0)) % 2 ? -1 : 1;
    const bank = hour ? direction * smooth(1.65, .04, abs(q)) : 0;
    const [p, z] = railway(g, T, q, bank);
    arch(g, p, z, f.mm);
    instrument(g, T, f, q, hour, bank);
    oled.contrast(147 - 114 * night);
  },
};
