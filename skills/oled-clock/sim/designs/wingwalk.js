// A biplane flying toward the viewer. The time is sewn into a pair of
// opposite wing panels which fold edge-on at the turn.
import { progress, sprite } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const { PI, cos, sin, abs } = Math;
function smooth(a, b, t) {
  const u = progress(t, a, b);
  return u * u * (3 - 2 * u);
}

// Race markings cut like airfoils. Deep rounded leading edges and
// tapered trailing edges. Four coordinates mean a quadratic seam.
const oval = (x, y, rx, ry) => [
  [x, y - ry], [x + rx, y - ry, x + rx, y], [x + rx, y + ry, x, y + ry],
  [x - rx, y + ry, x - rx, y], [x - rx, y - ry, x, y - ry],
];
const shapes = [
  [oval(6.5,8.5,6.5,8.5),oval(6.5,8.5,2.6,5.5)],
  [[[.3,4.7],[8.3,0],[10,0],[10,13.6],[13,15.5],[13,17],[2,17],[2,15.5],[6,13.6],[6,5],[.3,7.6]]],
  [[[0,6.8],[0,0,6.9,0],[13,0,13,5],[13,8.6,8.5,10.7],[4,13],[4,13.5],
    [13.5,13.5],[12.1,17],[0,17],[0,12.8],[7.7,7.6],[9,6.7,9,5],[9,3.1,6.5,3.1],
    [4,3.1,3.7,5.5]]],
  [[[.4,5],[1,0,7,0],[13,0,13,4.5],[13,7,10,8],[13,8.8,13,12],
    [13,17,6,17],[1,17,0,11],[4,12],[4.4,14,6.5,14],[9.1,14,9.1,11.7],
    [9.1,9.8,6.5,9.8],[4,9.8],[5,6.9],[7,6.9],[9,6.9,9,4.9],[9,3,6.8,3],[5,3,4,4]]],
  [[[5.3,0],[9,0],[4,10],[7.5,10],[7.5,5.8],[11,3],[11,10],[14,10],[13,13.2],
    [11,13.2],[11,17],[7.2,17],[7.2,13.2],[0,13.2],[0,10]]],
  [[[1,0],[13.5,0],[12,3.4],[4.2,3.4],[4,6.6],[5,6,7.5,6],[13,6,13,11.2],
    [13,17,6.5,17],[.5,17,0,11],[3.8,12],[4.2,14,6.4,14],[9.2,14,9.2,11.4],
    [9.2,8.6,6.5,8.6],[4.7,8.6,3.6,10],[.4,9]]],
  [[[12,0],[10,3],[4.6,3,4,7.2],[5.4,6,8,6],[13,6,13,11.2],[13,17,6.6,17],
    [0,17,0,10],[0,0,12,0]],oval(6.5,11.5,2.7,2.7)],
  [[[0,0],[13.5,0],[12.6,3.5],[7,8,6,17],[1.5,17],[3,9,8.8,3.4],[1.4,3.4]]],
  [[[3,8],[.5,7,.5,4.5],[.5,0,6.5,0],[12.5,0,12.5,4.5],[12.5,7,10,8],
    [13,9,13,12.1],[13,17,6.5,17],[0,17,0,12.1],[0,9,3,8]],
   oval(6.5,4.8,2.5,2.1),oval(6.5,11.9,2.9,2.45)],
];
shapes[9] = shapes[6].map(path => path.map(p => p.map((v, i) => (i % 2 ? 17 : 13) - v)));

function cut(path) {
  const result = [path[0]];
  for (const p of path.slice(1)) {
    const [sx, sy] = result[result.length - 1];
    if (p.length === 2) result.push(p);
    else for (let i = 1; i <= 5; i++) {
      const t = i / 5, q = 1 - t;
      result.push([q * q * sx + 2 * t * q * p[0] + t * t * p[2], q * q * sy + 2 * t * q * p[1] + t * t * p[3]]);
    }
  }
  return result;
}
const cloth = shapes.map(d => d.map(cut));
function fabric(g, value, project, ink) {
  for (let i = 0; i < 2; i++) cloth[value[i]].forEach((contour, k) => {
    fill(g, contour.map(([x, y]) => project(x + i * 16.5 - 14.75, y - 8.5)), k ? 1 - ink : ink);
  });
}

// World axes: x along the spars, y down, z toward the tail. The view is
// just high enough to see the fabric on top of both wings.
function camera(T, roll, k) {
  const pitch = .518 + .029 * sin(.95 * T);
  const yaw = .076 * sin(T * .72);
  const ca = cos(yaw), sa = sin(yaw), cp = cos(pitch), sp = sin(pitch);
  const cr = cos(roll), sr = sin(roll);
  const cx = 64 + 2.4 * sin(T * .53), cy = 32 + (1.2 + 1.2 * sin(T * 1.07)) * (2 * k - 1);
  function P(x, y, z) {
    const u = x * ca - z * sa, v = x * sa + z * ca;
    const h = y * cp - v * sp, d = y * sp + v * cp;
    const scale = k * 230 / (230 + d);
    return [cx + scale * (u * cr - h * sr), cy + scale * (u * sr + h * cr)];
  }
  return { P, pitch };
}

// The numbered wing tip pivots about its main spar. The extension
// of the far edge in the image tends to zero as the fabric turns away.
function wing(g, cam, side, upper, value, fold) {
  const { P, pitch } = cam;
  const y = upper ? -12.8 : 13;
  const s = sin(fold), c = cos(fold);
  const tip = (x, z) => P(x * side, y + z * s, z * c);
  const panel = (path, ink) => fill(g, path.map(([x, z]) => tip(x, z)), ink);
  const line = (a, b, c, d, ink = 1) => g.line(...tip(a, b), ...tip(c, d), ink);
  const center = upper ? 31 : 33.8;
  const end = [[12, -16], [50, -16], [54, -14], [56, -8], [56, 10], [53, 15], [48, 16], [12, 16]];
  panel(end, 0);
  if (value && fold < pitch) {
    const open = 1 - fold / pitch;
    if (open > .12) {
      panel([[center - 17.4, -15], [center + 17.4, -15], [center + 17.4, 16], [center - 17.4, 16]], 1);
      line(53, -12, 53, 12);
    }
  } else {
    // Ribs, tip tapes and swept chevrons.
    for (let i = 15; i < 52; i += 8) line(i, 12, i, -12);
    panel([[34, 15], [39, 15], [45, 0], [39, -15], [34, -15], [40, 0]], 1);
    line(50, -14, 50, 14);
    if (value) line(21, 14, 21, -14);
  }
  for (let i = 0; i < end.length; i++) {
    const a = end[i], b = end[(i + 1) % end.length];
    line(a[0], a[1], b[0], b[1]);
  }
  line(12, -17, 49, -17);
  const root = (x, z) => P(x * side, y, z);
  fill(g, [root(0, -16), root(12, -16), root(12, 16), root(0, 10)], 0);
  g.line(...root(0, -16), ...root(12, -16));
  g.line(...root(0, 10), ...root(12, 16));
  g.line(...root(9, 14), ...root(9, -15));
  g.line(...root(0, -14), ...root(9, -14));
  // Stitch the marking last. A one-pixel seam must not close the
  // counters when two nearby projected edges round to the same row.
  const spread = smooth(.88 * pitch, .46 * pitch, fold);
  if (value && spread > 0) {
    fabric(g, value, (x, z) => tip(center + side * x * .987, -1.55 * z * spread), 0);
  }
  return tip;
}

function engine(g, P, T, k) {
  const line = (a, b, c = 1) => g.line(...P(...a), ...P(...b), c);
  // Axle, two landing struts and the narrow tyres.
  for (const side of [-1, 1]) {
    const x = side * 9.1;
    line([side * 3, 5, -10], [x, 20, -10]);
    line([side * 5, 3, 2], [x, 20, -10]);
    const [u, v] = P(x, 20, -10);
    g.fillEllipse(u, v, 3.8 * k, 5.5 * k, 0);
    g.fillEllipse(u, v, 2.3 * k, 4.2 * k);
    g.fillCircle(u, v, k, 0);
  }
  const [x, y] = P(0, -1, -18);
  g.fillCircle(x, y, 12 * k, 0);
  g.ring(x, y, 8.2 * k, 10.2 * k);
  const a = T * 7.2;
  for (const side of [-1, 1]) {
    const blade = (u, v) => P(side * (u * cos(a) - v * sin(a)), -1 + side * (u * sin(a) + v * cos(a)), -19);
    const path = [[1, -1], [10, -2.4], [12.6, -1.7], [13.15, .5], [11, 2], [1, .5]];
    fill(g, path.map(([u, v]) => blade(u * 1.06, v * 1.9)), 0);
    fill(g, path.map(([u, v]) => blade(u, v)));
  }
  g.fillCircle(x, y, 4 * k, 0); g.fillCircle(x, y, 2.9 * k);
  g.fillCircle(x, y, k, 0);
}

function airframe(g, P) {
  const shape = points => fill(g, points.map(p => P(...p)));
  // The fin and the two highly foreshortened stabilisers.
  shape([[-15, 0, 33], [-11, -1, 39], [11, -1, 39], [15, 0, 33]]);
  shape([[-2.3, 1, 25], [-2, -8, 36], [1, -10, 39], [2.3, -9, 41], [2.3, 1, 40]]);
  for (const side of [-1, 1]) {
    g.line(...P(side * 2, 0, 34), ...P(side * 7, 0, -13));
  }
}

function walker(g, P, T, k, brace) {
  const a = T * 3.65;
  const x = 19 + 8.3 * sin(T * .58);
  const p = (u, v) => P(x + u, -12.8 + v, 1);
  const line = (u, v, s, t, c = 1) => g.line(...p(u, v), ...p(s, t), c);
  fill(g, [p(-5, 1), p(-3, -8), p(-10, -9), p(-10, -18), p(13, -18), p(13, -9), p(3, -8), p(5, 1)], 0);
  // The feet move in and out for balance. A silk scarf streams from the goggles.
  const hip = -5.8 + brace;
  const sw = 2.8 * sin(a);
  for (const side of [-1, 1]) {
    const x = side * (2.3 + .72 * sw);
    line(x, 0, x * .9, -3.5);
    line(x + .8, 0, x * .9 + .8, -3.5);
    line(x * .9, -3.5, side, hip);
    line(x - 1, 0, x + 1, 0);
  }
  const h = hip - 5.8 + .45 * cos(a * 2);
  fill(g, [p(-2.2, hip), p(-2.2, h), p(2.4, h), p(1.8, hip)]);
  for (const side of [-1, 1]) {
    line(side, h, side * 5, h + sin(a * .53) * side);
    line(side * 5, h + sin(a * .53) * side, side * 8, h - 2 + 2 * sin(a * .61) + brace * 4);
  }
  line(-1, hip - 2, 1, hip - 2, 0);
  const [hx, hy] = p(0, h - 3.2);
  g.fillCircle(hx, hy, k * 3.2, 0);
  g.fillCircle(hx, hy, k * 2.4);
  line(-1, h - 3.5, 1, h - 3.5, 0);
  let last = p(1, h - 1);
  for (let i = 1; i <= 9; i++) {
    const next = p(i + 1, h - 1 - .34 * i + sin(T * 8 - i));
    g.line(...last, ...next);
    last = next;
  }
}

const cloud = sprite(`
  ............#####...............
  ..........##.....#..............
  .........#........#.............
  .....####..........#####........
  ....#...................#.......
  ..##.................#...###....
  .#....................#.....##..
  #.....#########...............#.
  ....##.........#################
`);

function flight(T, q, hour) {
  const stunt = hour ? smooth(1.95, .86, abs(q)) : 0;
  const roll = .105 * sin(T * .89) + .028 * cos(T * 1.54) + (hour ? 2 * PI * smooth(-1.48, 1.48, q) : 0);
  const k = 1 - .525 * stunt;
  return { cam: camera(T, roll, k), k, stunt };
}

// Twin smoke trails, sampled from the earlier positions of the tips.
// They spiral out of the way at the end of the barrel roll.
function smoke(g, T, q, stunt) {
  if (!stunt) return;
  for (const side of [-1, 1]) {
    let last;
    for (let i = 0; i <= 16 * stunt; i++) {
      const age = .038 * i;
      const { cam } = flight(T - age, q - age, true);
      const tip = cam.P(side * 54, -12.8, 0);
      tip[0] += side * age * 22;
      tip[1] -= age * 11;
      if (last && (i < 9 || i % 3)) g.line(...last, ...tip);
      last = tip;
    }
  }
}

function clouds(g, T) {
  for (const [height, rate, shift] of [[2, 7, 168], [54, 12, 91], [8, 4, 113]]) {
    const x = (T * rate + shift) % 190 - 34;
    g.blit(cloud, x, height, { flipX: height === 54 });
  }
}

export default {
  name: 'Barnstorm',
  blurb: 'The upper left wing shows the hour. The lower right flips to change the minute as a wing walker rides out an hourly barrel roll.',
  module: '096-128x64',
  colour: 'white',
  bus: 'spi10',
  fps: 60,
  driver: 'full',

  frame(g, { date, fields: f, oled, night }) {
    const T = date.getTime() * .001;
    const q = f.sec < 30 ? f.sec : f.sec - 60;
    const hour = f.m === (q < 0 ? 59 : 0);
    const { cam, k, stunt } = flight(T, q, hour);
    const { P } = cam;
    const fold = hour ? PI * smooth(1.68, .93, abs(q)) : cam.pitch * smooth(.98, .05, abs(q));
    clouds(g, T);
    smoke(g, T, q, stunt);
    airframe(g, P);
    const port = wing(g, cam, -1, false, null, 0);
    const starboard = wing(g, cam, 1, false, f.mm, fold);
    for (const side of [-1, 1]) {
      const lower = side > 0 ? starboard : port;
      for (const x of [12.5, 52.4]) {
        const high = P(side * x, -12.8, -15);
        g.line(...high, ...lower(x, -13));
        g.line(...high, ...lower(x, 13));
      }
      g.line(...P(side * 18, -12.8, -14), ...lower(48, 16));
    }
    wing(g, cam, -1, true, f.hh, hour ? fold : 0);
    wing(g, cam, 1, true, null, 0);
    // A cutaway above the engine and two short cabane struts.
    for (const side of [-1, 1]) {
      g.line(...P(8 * side, -12.8, 13), ...P(3 * side, -12.8, -8));
      g.line(...P(6 * side, -12.8, -16), ...P(3.5 * side, 0, -12));
    }
    engine(g, P, T, k);
    walker(g, P, T, k, stunt);
    oled.contrast(134 - 101 * night);
  },
};
