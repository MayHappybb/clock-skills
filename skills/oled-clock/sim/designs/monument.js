// The two tall stones support a lintel. Each of the twelve courses
// in their cross-section can also be laid flat to make one stair.
import { progress, lerp, sprite } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const { sin, cos, abs, PI, round } = Math;
function smooth(a, b, t) {
  const u = progress(t, a, b);
  return u * u * (3 - 2 * u);
}

// Each pair of numbers sets the left and right edges of a stone in a
// 10 by 12 plan. Deep cuts survive the foreshortening on the top step.
const stone = [
  [[2,8],[1,9],[0,3,7,10],[0,3,7,10],[0,3,7,10],[0,3,7,10],
   [0,3,7,10],[0,3,7,10],[0,3,7,10],[0,3,7,10],[.5,9.5],[1,9]],
  [[5,7],[3,7],[1,7],[0,2.5,4,7],[4,7],[4,7],
   [4,7],[4,7],[4,7],[4,7],[2,9],[.5,10]],
  [[1,9],[0,10],[0,2.5,7,10],[7,10],[6.5,10],[5,9],
   [3,7],[1,5],[0,3],[0,3,8,10],[0,10],[0,10]],
  [[0,8.5],[0,10],[7,10],[7,10],[6,9],[3,8],
   [3,9],[7,10],[7,10],[7,10],[0,10],[0,8.5]],
  [[2.5,5],[2,5],[1.5,4.5,6,9],[1,4,6,9],[.5,3.5,6,9],[0,3,6,9],
   [0,10],[0,10],[6,9],[6,9],[6,9],[5,10]],
  [[0,10],[0,10],[0,3],[0,3],[0,8],[0,9.5],
   [6.5,10],[7,10],[7,10],[0,2.5,7,10],[0,10],[1,9]],
  [[4,10],[2,9],[1,4],[0,3],[0,8],[0,9.5],
   [0,3,7,10],[0,3,7,10],[0,3,7,10],[0,3,7,10],[.5,9.5],[1.5,8.5]],
  [[0,10],[0,10],[0,2,7,10],[6,10],[5.5,9],[5,8],
   [4,7.5],[3,7],[3,6],[2,5.5],[2,5],[1,5]],
  [[2,8],[1,9],[.5,3.5,6.5,9.5],[.5,3.5,6.5,9.5],[1,3.5,6.5,9],[2,8],
   [1,9],[0,3,7,10],[0,3,7,10],[0,3,7,10],[0,10],[1,9]],
];
stone[9] = stone[6].slice().reverse().map(run => run.slice().reverse().map(x => 10 - x));

function course(value, i, draw) {
  for (let j = 0; j < 2; j++) {
    const x = j * 13 - 11.5;
    const runs = stone[value[j]][i];
    for (let n = 0; n < runs.length; n += 2) draw(x + runs[n], x + runs[n + 1]);
  }
}

// Stair treads are projected at equal intervals in depth. Closer steps
// occupy more pixels, and their two outside edges splay farther apart.
function stairs(g, T, q, mm, eclipse) {
  const x = 86 + 2.4 * sin(.42 * T), y = 26.8 + 2.8 * sin(.89 * T);
  const extent = 32.5 + 1.5 * cos(.89 * T);
  const flare = 6 + 3.9 * sin(.71 * T);
  const step = t => {
    const z = 1 / (1 + .3 * (1 - t));
    return [x + flare * t * z, round(y + extent * t * z), 2.28 * z];
  };
  for (let i = 0; i < 12; i++) {
    const [cx, top, k] = step(i / 12), [X, Y, K] = step((i + 1) / 12);
    const height = Y - top;
    const lag = (q < 0 ? 11 - i : i) * .043;
    const angle = PI * .5 * smooth(.02 + lag, .74 + lag, abs(q));
    const light = sin(angle);
    const lift = (1 - light) * (.8 + 1.2 * eclipse);
    const row = round(top - lift);
    // Side edges of each riser and the light caught on its tread.
    for (const side of [-1, 1]) {
      const edge = cx + side * k * 14;
      const next = X + side * K * 14;
      g.line(edge, row, edge, Y - 1);
      g.line(edge, Y - 1, next, Y - 1);
      g.line(edge, row, edge + side * 2.6 * k, row);
    }
    if (light < .82) {
      const d = 13 * k * (1 - light);
      g.line(cx - d, row, cx + d, row);
    }
    if (light < .1) continue;
    course(mm, i, (a, b) => {
      const gap = i % 2 === 0 ? 0 : 1;
      const h = round((height - gap) * light);
      for (let j = 0; j < h; j++) {
        const f = (j + .5) / height;
        const C = lerp(cx, X, f), scale = lerp(k, K, f) * (.8 + .2 * light);
        const l = round(C + a * scale), r = round(C + b * scale);
        g.hline(l, row + j, r - l);
      }
    });
  }
}

const keeper = sprite(`
  ...##..#
  ...##..#
  ..##...#
  ..######
  .###...#
  .####..#
  #####..#
  .......#
  .......#
`);

function gate(g, T, q, hh, hour, lightX) {
  const x = 28.8 + 2.25 * sin(.42 * T), y = 34.7 + 2.36 * sin(.89 * T);
  const lean = -.083 + .046 * cos(.38 * T);
  const slope = u => y + lean * u;
  const shadow = 16 + .52 * (lightX - 70);
  const beam = -2.5 + 8 * cos(.39 * T);
  const near = beam - .72 * shadow;
  const P = (u, v) => [x + u, slope(u) + v];
  // A tall plinth in a black court. The moving wedge is the shadow
  // of the opening between the stones, cut by the ledge below.
  fill(g, [P(-23, 4), P(25, 4), P(6, 28), P(-39, 28)]);
  fill(g, [P(-22, 6), P(21, 6), P(4, 28), P(-38, 28)], 0);
  fill(g, [P(beam - 16, 6), P(beam - 12, 6), P(near - 16, 28), P(near - 23, 28)]);
  fill(g, [P(beam - 7.2, 6), P(beam + 7.2, 6), P(near + 12, 28), P(near - 12, 28)]);
  for (let j = 0; j <= 2; j++) {
    const v = 16 + j * 5;
    g.line(...P(-33, v), ...P(22 - .71 * v, v), 0);
  }

  const open = hour ? smooth(.15, 1.27, abs(q)) : 1;
  const pivot = sin(PI * .5 * open);
  const ht = 23;
  if (pivot < .995) {
    // The shaft of light is visible only between the hinged stones.
    const w = 18 * (1 - pivot);
    fill(g, [P(-w, -24), P(w, -24), P(w, .5), P(-w, .5)]);
    const [cx, cy] = P(0, -12);
    const r = Math.min(w, 8);
    fill(g, [[cx - r, cy], [cx, cy - r], [cx + r, cy], [cx, cy + r]], 0);
    g.fillCircle(cx, cy, Math.min(w * .32, 3.2));
  }
  // Project each course around its vertical hinge. Darkness on the
  // receding sides separates the silhouettes from the lintel.
  for (let i = 0; i < 12; i++) {
    course(hh, i, (a, b) => {
      const center = a < 0 ? -12 : 12;
      const project = u => x + 1.72 * (center + (u - center) * pivot);
      const left = round(project(a)), right = round(project(b));
      for (let u = left; u < right; u++) {
        const base = slope(u - x) - ht;
        const top = round(base + i * ht / 12);
        const end = round(base + (i + 1) * ht / 12);
        g.vline(u, top, end - top);
      }
    });
  }
  // A capstone with a bevel, resting on the hour itself.
  fill(g, [P(-26, -25), P(22, -25), P(27, -28), P(-21, -28)]);
  g.line(...P(-26, -25), ...P(22, -25));
  g.line(...P(22, -25), ...P(27, -28));
  g.line(...P(-23, 1), ...P(24, 1));
  g.line(...P(-26, 3), ...P(26, 3));
  g.line(...P(26, -27), ...P(24, 1));
  g.line(...P(25, -26), ...P(26, -6));
  // A solitary gatekeeper in the pool of light gives the stairs scale.
  const [gx, gy] = P(lerp(beam, near, .22), 14);
  g.blit(keeper, gx - 3, gy - 8, { c: 0 });
  // The soles separate by the distance walked, so the stride reverses
  // naturally as the keeper reaches either end of the landing.
  const stride = abs(sin(gx * .8));
  g.line(gx - 1, gy - 2, gx - 2 * stride, gy, 0);
  g.line(gx, gy - 2, gx + 1.6 * stride, gy, 0);
  g.line(gx, gy, gx - shadow * .52, gy + 9, 0);
  g.line(gx + 4, gy, gx + 4 - shadow * .45, gy + 8, 0);
}

function sun(g, T, eclipse) {
  const a = .39 * T;
  const x = 91 + 16 * sin(a), y = 12.7 - 1.6 * cos(a * 2);
  const r = 8.5 + 4 * eclipse;
  for (let i = 0; i < 12; i++) {
    const ang = i * PI / 6 + T * .09;
    const arm = r + 3.1 + (i % 3 === 0 ? 3 : 0) + eclipse * 7;
    if (sin(ang) < .46) g.line(x + (r + 2) * cos(ang), y + (r + 2) * sin(ang), x + arm * cos(ang), y + arm * sin(ang));
  }
  g.fillCircle(x, y, r);
  const h = round(y + r * .55);
  g.hline(x - r - 1, h, 2 * r + 2, 0);
  g.hline(x - r - 1, h + 2, 2 * r + 2, 0);
  if (eclipse > .06) g.fillCircle(x, y, eclipse * (r - 1.5), 0);
  return x;
}

export default {
  name: 'The Sun Gate',
  blurb: 'The hour holds up the lintel and twelve sunlit steps spell the minutes. On the hour the stones swing open under an eclipse.',
  module: '096-128x64',
  colour: 'yellow',
  bus: 'spi10',
  fps: 60,
  driver: 'full',

  frame(g, { date, fields: f, oled, night }) {
    const T = date.getTime() * .001;
    const q = f.sec < 30 ? f.sec : f.sec - 60;
    const hour = f.m === (q < 0 ? 59 : 0);
    const eclipse = hour ? smooth(1.65, .08, abs(q)) : 0;
    const lightX = sun(g, T, eclipse);
    gate(g, T, q, f.hh, hour, lightX);
    stairs(g, T, q, f.mm, eclipse);
    oled.contrast(132 - 102 * night);
  },
};
