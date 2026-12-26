// A vert ramp seen obliquely from the front. Two die-cut transfers
// sit on its cheeks. The rider runs the new one down the right wall.
import { progress, Gfx } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const { PI, sin, cos, abs, floor } = Math;
function smooth(a, b, t) {
  const u = progress(t, a, b);
  return u * u * (3 - 2 * u);
}

// Hand-cut vinyl. Each path is a row of x,y coordinates. Sharp inner
// notches suggest a knife dragged back through the tag.
const cuts = [
  [[1,4,10,0,16,2,15,18,6,22,0,20],
   [6,6,11,4,9,16,5,18]],
  [[0,5,12,0,10,16,16,14,14,20,0,22,1,18,5,17,6,7,0,10]],
  [[1,3,12,0,16,2,15,9,4,17,16,14,15,20,0,22,0,15,10.5,7,10.5,5,1,9]],
  [[0,4,15,0,16,4,10,9,16,10,14,18,3,22,0,17,10,15,10,13,3,14,4,10,9,6,1,9]],
  [[6,0,10,1,5,11,9,10,11,5,16,3,14,10,17,9,16,14,14,15,13,21,7,22,8,16,0,18,0,13]],
  [[2,2,16,0,14,5,6,6,5.5,9,13,7,16,10,14,18,4,22,0,17,10,15,10,12,0,14]],
  [[1,8,9,1,16,0,8,7,6,10,14,7,16,10,14,18,4,22,0,20],
   [5,14,11,12,10,16,5,18]],
  [[0,2,16,0,16,5,8,17,8,21,1,22,3,16,11,5,0,8]],
  [[1,4,11,0,16,2,15,7,12,10,16,12,14,18,4,22,0,20,1,14,4,11,0,9],
   [6,5,11,4,10,7.5,6,9],
   [5,14,11,12.5,10,16,5,18]],
];
cuts[9] = cuts[6].map(path => path.map((v, i) => (i % 2 ? 22 : 16) - v));

// Full-size artwork, at double resolution. The forward lean is in the
// type itself. The perspective on the plywood comes later.
const vinyl = cuts.map(paths => {
  const card = new Gfx(40, 44);
  paths.forEach((path, i) => {
    const poly = [];
    for (let k = 0; k < path.length; k += 2) {
      const y = path[k + 1];
      poly.push([2 * (path[k] + 2 + .15 * (11 - y)), 2 * y]);
    }
    fill(card, poly, i ? 0 : 1);
  });
  return card;
});

// A spray-painted bolt under the coping. Only its position changes.
const bolt = new Gfx(87, 19);
fill(bolt, [[0, 13], [37, 0], [32, 6], [84, 0], [22, 13], [28, 6]]);
bolt.line(31, 15, 71, 6);
const signature = { data: bolt.buf, w: 87, h: 19 };

// Cross sections of the ramp. Near and far coping differ in both radius
// and offset. The skater runs a serpentine path between the two.
function ramp(g, T) {
  const x = 42 + 2 * sin(.81 * T), y = 12.4 + 1.45 * sin(.62 * T);
  const depth = 10 + 2.3 * cos(.57 * T);
  function curve(a, z, r = 0) {
    const k = 1 - z;
    return [x + depth * k + (40 - 10 * k + r) * sin(a),
            y - 9 * k + (31 - 4 * k + r) * cos(a) - 2 * sin(a)];
  }
  const arc = (z, r, ink = 1) => {
    let last = curve(-PI / 2, z, r);
    for (let i = 1; i <= 42; i++) {
      const p = curve(PI * (i / 42 - .5), z, r);
      g.line(...last, ...p, ink); last = p;
    }
  };
  arc(0, 0);
  arc(1, 0);
  arc(1, 1.9);
  for (const side of [-1, 1]) {
    const a = side * PI / 2;
    const foot = curve(a, 1);
    const back = curve(a, 0);
    g.line(...foot, ...back);
    g.line(...foot, foot[0] + side * 48, foot[1]);
    g.line(...back, back[0] + side * 48, back[1]);
    if (side > 0) {
      const [u, v] = foot;
      const spacing = 4 + .46 * sin(.57 * T);
      for (let j = 0; j < 14; j++) {
        const left = Math.round(u + spacing * j);
        const w = Math.round(u + spacing * (j + 1)) - left;
        g.fillRect(left, v - 3, w, 3, j % 2);
        g.fillRect(left, v - 6, w, 3, 1 - j % 2);
      }
    }
    for (let j = 0; j < 8; j++) {
      const p = curve(a - .095 * side * j, 1);
      if (!(j % 2)) g.line(...p, ...curve(a - .095 * side * j, 1, 1.9));
    }
  }
  for (let i = -3; i <= 3; i++) {
    const a = i * .38;
    const p = curve(a, .16), q = curve(a, .9);
    g.line(...p, ...q);
  }
  // The low lip is nearer than the bowl. Its extra parallax also
  // moves the brightest part of the paint across the glass.
  g.blit(signature, x - 6 + 3.6 * sin(T * .48), y + 33.7 + 1.92 * cos(T * .55));
  return curve;
}

// The old sheet peels from bottom to top and curls around a moving
// cylinder. Nothing is printed on its back. The new sheet is unrolled
// the other way after the board has caught the lip.
function decal(g, value, x, y, k, a, lift) {
  const cr = cos(a), sr = sin(a);
  const left = Math.max(0, floor(x - 27 * k)), right = Math.min(128, x + 27 * k);
  const top = Math.max(0, floor(y - 22 * k)), bottom = Math.min(64, y + 22 * k);
  const radius = 4.1 * sin(PI * lift);
  for (let j = top; j < bottom; j++) {
    for (let i = left; i < right; i++) {
      const u = ((i + .5 - x) * cr + (j + .5 - y) * sr) / k;
      const v = (-(i + .5 - x) * sr + (j + .5 - y) * cr) / k;
      if (abs(u) > 20.4 || v < -13 || v > 13) continue;
      const h = 13 - 30 * lift + radius * (u * .083);
      let ink = 0;
      if (v < h - radius) {
        const d = u < 0 ? 0 : 1;
        ink = vinyl[value[d]].get(2 * (u + (d ? .6 : 19.4)), 2 * (v + 11));
      } else if (v < h + radius) {
        const f = (v - h) / radius;
        ink = f > .27 || f < -.77 || (f < -.09 && (i + j) % 4 === 0);
      }
      g.buf[j * 128 + i] = ink ? 1 : 0;
    }
  }
}

// A cap, baggy shorts and a pair of white sneakers, in board coordinates.
// Arms counterbalance the carve. Only at the lip does he reach across.
function rider(g, px, py, angle, size, lean, reach, fly, t) {
  const spin = angle + (fly ? 2 * PI * smooth(-.72, .72, t) : 0);
  const c = cos(spin), s = sin(spin);
  const X = px - size * 13 * sin(angle) - 13 * fly;
  const Y = py - size * 13 * cos(angle) + 7 * fly;
  const P = (u, v) => [X + size * (c * u + s * (v + 13)), Y + size * (c * (v + 13) - s * u)];
  // Round strokes in the figure are small enough to test by squared
  // distance. The wide strokes behind it form its dark keyline.
  function bar(u, v, w, h, width = 1.8, ink = 1) {
    const [x, y] = P(u, v), [ex, ey] = P(w, h);
    const dx = ex - x, dy = ey - y, r = width * size * .5;
    const l = dx * dx + dy * dy || 1;
    const left = Math.max(0, floor(Math.min(x, ex) - r));
    const right = Math.min(128, Math.max(x, ex) + r);
    const top = Math.max(0, floor(Math.min(y, ey) - r));
    const bottom = Math.min(64, Math.max(y, ey) + r);
    for (let j = top; j < bottom; j++) for (let i = left; i < right; i++) {
      const a = i + .5 - x, b = j + .5 - y;
      const q = Math.max(0, Math.min(1, (a * dx + b * dy) / l));
      if ((a - q * dx) ** 2 + (b - q * dy) ** 2 <= r * r) g.buf[j * 128 + i] = ink;
    }
  }
  const ball = (u, v, r, ink = 1) => g.fillCircle(...P(u, v), r * size, ink);
  const plate = (pts, ink = 1) => fill(g, pts.map(p => P(...p)), ink);
  const squat = abs(lean) * 1.5 + 1.9 * fly;
  // A black keyline separates the child from the moving ramp.
  bar(-10, -3, 10, -3, 8, 0);
  bar(-8, -9, 7, -9, 8, 0);
  bar(-10, -17, 11, -17, 8, 0);
  bar(0, -14, lean, -22 + squat, 13, 0);

  const pop = 2.9 * fly;
  bar(-8, -3 + pop, 8, -3 + pop, 1.4);
  bar(-11, -5 + pop, -8, -3 + pop, 1.6);
  bar(8, -3 + pop, 11, -5 + pop, 1.6);
  ball(-6, -.6 + pop, 1.25); ball(6, -.6 + pop, 1.25);

  const hip = -12.8 + squat;
  const sx = 2 * lean, sy = hip - 6;
  bar(-6, -6, -6, -9);
  bar(-6, -9, -1, hip, 3.1);
  bar(0, hip, 5, -11 + squat, 3.5);
  bar(5, -11 + squat, 5, -6);
  bar(-7, -5.7, -4, -5.7, 2);
  bar(4, -5.7, 7, -5.7, 2);
  plate([[sx - 3.5, sy], [sx + 2, sy - .4], [3, hip + .6], [-4, hip + 1]]);
  bar(-3, hip - 1, 2, hip - 1.8, 1, 0);

  const elbow = sy + 1 - 2 * lean;
  bar(sx - 2, sy, -7, elbow, 2.2);
  bar(-7, elbow, -11, sy + 1 - 5 * lean, 1.8);
  ball(-11, sy + 1 - 5 * lean, 1.3);
  bar(sx + 1, sy, 6, sy + 1 + 3 * reach, 2.1);
  const hand = 10 - 3 * abs(angle);
  bar(6, sy + 1 + 3 * reach, hand, sy - 1 + 10 * reach, 1.8);
  ball(hand, sy - 1 + 10 * reach, 1.3);

  const hx = sx + 1, hy = sy - 5;
  ball(hx, hy, 4.8, 0); ball(hx, hy, 3.8);
  bar(hx + 1.4, hy + .1, hx + 1.4, hy + 1.1, 1.45, 0);
  bar(hx - 3.9, hy - 1, hx + 1, hy - 1, 1.2, 0);
  bar(hx + .8, hy - 1.6, hx + 5.7, hy - 2, 1.65);
}

export default {
  name: 'Lip Trick',
  blurb: 'The low tag shows the hour and the high one shows the minute. The skater peels off the minute, sticks down the next and flips both tags in an hourly aerial.',
  module: '096-128x64',
  colour: 'white',
  bus: 'spi10',
  fps: 60,
  driver: 'full',

  frame(g, { date, fields: f, oled, night }) {
    const T = date.getTime() * .001;
    const q = f.sec < 30 ? f.sec : f.sec - 60;
    const hour = f.m === (q < 0 ? 59 : 0);
    const fly = hour ? smooth(.85, .04, abs(q)) : 0;
    const reach = smooth(1, .08, abs(q));
    const curve = ramp(g, T);
    const ph = 2 * PI * f.sec / 4;
    const z = .72 + .18 * sin(T * 1.17);
    const angle = 1.13 * cos(ph);
    const [px, py] = curve(angle, z);
    // A glancing shadow travels down the painted face of the ramp.
    const sh = 71 + 21 * cos(ph);
    fill(g, [[sh, 47], [sh + 2, 47], [sh - 12, 64], [sh - 16, 64]], 0);
    const peel = smooth(.92, .03, abs(q));
    decal(g, f.mm, 102.6 + 2.03 * sin(T * .81), 31.4 + 2.88 * sin(T * .62), 1.11, -.13, peel);
    // A short pair of wheel marks follows the actual arc on the ramp.
    for (let i = 0; i < 2; i++) {
      let last = curve(angle, z, -i * 2);
      for (let k = 1; k <= 6; k++) {
        const a = 1.13 * cos(ph - k * .09);
        const p = curve(a, z, -i * 2);
        if (k >= 3 && k <= 6 - i * 2) g.line(...last, ...p);
        last = p;
      }
    }
    if (reach > 0) {
      const end = hour ? 15 : 7;
      for (let k = 0; k < end; k++) {
        const a = PI * (.49 + 1.25 * k / end);
        const r = (k % 3 + 2) * reach * 3.2;
        const u = 83 + 2.05 * sin(T * .81), v = 17 + 1.55 * sin(T * .62);
        const p = 13 + 3 * sin(10 * q + k);
        if (k / end < reach) g.line(u + p * cos(a), v + p * sin(a), u + (p + r) * cos(a), v + (p + r) * sin(a));
      }
    }
    if (peel > .01) {
      // The free end of the curl catches the nose of the board.
      const y = 13 - 30 * peel - 6.8 * sin(PI * peel);
      const x0 = 102.6 + 2.03 * sin(T * .81) - 22.4 + .144 * y;
      const y0 = 31.4 + 2.88 * sin(T * .62) + 2.91 + 1.1 * y;
      const tug = smooth(0, .47, peel);
      const bx = px + 5 * cos(angle) - 3 * sin(angle);
      const by = py - 5 * sin(angle) - 3 * cos(angle);
      const X = x0 + tug * (bx - x0), Y = y0 + tug * (by - y0);
      g.line(x0, y0, X, Y);
      g.line(x0, y0 - 1, X, Y - 1);
    }
    rider(g, px, py, angle, .89 + z * .18, -sin(ph), reach, fly, q);
    // The near cheek is in front of the wheels, even at the bottom
    // of a fast carve. Its lettering occludes the edge of their shadow.
    decal(g, f.hh, 18.8 + 2.25 * sin(T * .81), 51.9 + 2.19 * sin(T * .62), .815, .03 + .038 * sin(T * .77), hour ? smooth(1.35, .02, abs(q)) : 0);
    oled.contrast(133 - 102 * night);
  },
};
