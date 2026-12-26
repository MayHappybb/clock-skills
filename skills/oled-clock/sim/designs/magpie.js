// Light Fingers. A magpie in flight drops its necklace on one swoop
// and comes up with a new one. The hours ride on its pied wing.
import { lerp, ease, progress } from '../js/kit.js';
import { disc, line, polygon } from './menagerie-spans.js';

const { sin, cos, PI, abs, round } = Math;

// Flat tables, diamond counters, long cuts across the facets. White wing
// markings use the same profiles with a swept leading edge and feather tips.
// Each jewel has a bail at the top. A 1, 4 or 6 needs it off centre.
const STONES = [
  {
    shape:[7,0, 15,0, 21,6, 21,22, 15,28, 7,28, 1,22, 1,6],
    holes:[[11,4, 15,8, 15,20, 11,24, 7,20, 7,8]],
    cuts:[[2,7,6,3,6,5],[20,21,16,25,16,23]],
  },
  {
    shape:[3,7, 12,0, 16,0, 16,23, 21,28, 2,28, 9,22, 9,9, 5,12],
    cuts:[[4,8,12,2,11,5],[14,12,14,22,12,20]],bail:14,
  },
  {
    shape:[1,6, 7,0, 16,0, 21,5, 21,11, 8,22, 18,22, 21,19, 21,28, 1,28, 1,21, 15,9,
      12,5, 9,5, 4,11],
    cuts:[[3,6,7,2,7,4],[18,12,9,20,12,15],[4,26,11,24,10,26]],
  },
  {
    shape:[0,5, 6,0, 16,0, 21,5, 21,10, 16,14, 21,18, 21,23, 16,28, 6,28, 0,23, 4,19,
      10,23, 15,20, 12,17, 6,14, 13,10, 15,7, 10,5, 4,9],
    cuts:[[2,5,7,1,7,4],[15,15,19,19,15,18],[5,24,11,26,8,27]],
  },
  {
    shape:[1,18, 12,0, 18,0, 18,16, 22,16, 22,22, 18,22, 18,28, 12,28, 12,22, 1,22],
    holes:[[7,16, 13,7, 13,16]],cuts:[[2,18,10,6,7,13],[17,4,17,14,15,11]],bail:15,
  },
  {
    shape:[2,0, 21,0, 17,6, 8,6, 8,11, 16,10, 21,15, 21,23, 16,28, 6,28, 0,23, 4,19,
      10,23, 15,21, 15,17, 11,15, 2,18],
    cuts:[[4,2,16,2,7,4],[6,14,14,12,13,14],[19,22,14,26,16,23]],
  },
  {
    shape:[1,11, 12,0, 20,0, 9,11, 16,10, 21,15, 21,22, 15,28, 7,28, 1,22],
    holes:[[7,19, 11,15, 15,19, 11,24]],
    cuts:[[3,11,10,4,7,9],[19,22,15,26,16,23]],bail:15,
  },
  {
    shape:[0,0, 22,0, 22,5, 12,22, 12,28, 5,28, 5,23, 15,6, 5,6, 0,11],
    cuts:[[2,2,15,2,5,4],[19,6,14,15,15,10]],
  },
  {
    shape:[6,0,16,0,21,5,21,10,17,14,22,19,22,23,17,28,5,28,0,23,0,19,5,14,1,10,1,5],
    holes:[[7,8,11,4,15,8,11,12],[6,20,11,16,16,20,11,25]],
    cuts:[[2,6,6,2,5,5],[20,22,16,26,17,23]],
  },
  {
    shape:[21,17, 10,28, 2,28, 13,17, 6,18, 1,13, 1,6, 7,0, 15,0, 21,6],
    holes:[[7,9,11,4,15,9,11,13]],
    cuts:[[3,6,8,2,6,5],[19,17,12,24,15,19]],
  },
];

function gem(g, n, x, y, size, flat, feather, tilt) {
  const { shape, holes = [], cuts } = STONES[n];
  const p = (a, b) => {
    const v = (b - 14) * size;
    const u = (a - 11) * size * (feather ? 1 : flat);
    return [x + u - v * tilt, y + v * (feather ? flat : 1) + u * tilt];
  };
  const carve = (coords, c) => {
    const points = [];
    for (let i = 0; i < coords.length; i += 2) points.push(p(coords[i], coords[i + 1]));
    polygon(g, points, c);
  };
  carve(shape, 1);
  for (const path of holes) carve(path, 0);
  if (!feather) for (const cut of cuts) carve(cut, 0);
}

function star(g, x, y, r) {
  if (r < 0.7) return;
  g.line(x - r, y, x + r, y).line(x, y - r * 1.35, x, y + r * 1.35);
  if (r > 2.5) disc(g, x + 0.5, y + 0.5, r * 0.47);
}

function wing(g, t, hour, fold, y) {
  const flutter = 1.4 * sin(t * 4.1) + 0.5 * sin(t * 8.2);
  // Foreshortening around the shoulder. As the arm turns edge-on the
  // hours fold away, exposing the white tips under the primaries.
  const angle = fold * 1.48,
    height = cos(angle),
    sweep = sin(angle);
  const p = (a, b) => [a + (56 - a) * sweep * 0.35, y + 31 + (b - 31) * height + ((55 - a) * flutter) / 49];
  const fan = [
    [59, 31],
    [56, 17],
    [49, 8],
    [42, 5],
    [25, 4],
    [6, 4],
    [12, 10],
    [3, 10],
    [9, 19],
    [3, 18],
    [11, 27],
    [4, 26],
    [18, 35],
    [13, 35],
    [30, 40],
    [26, 42],
    [45, 40],
    [54, 35],
  ];
  const vane = (s, c) =>
    polygon(
      g,
      fan.map(([a, b]) => p(31 + (a - 31) * s, 22 + (b - 22) * s)),
      c
    );
  vane(1.09, 0);
  vane(1, 1);
  vane(0.9, 0);
  const underside = ease.inOutQuad(progress(fold, 0.46, 1));
  if (underside > 0.05) {
    // Unfold the primaries under the bird, a white fan trailing behind.
    const tip = (x, y) => p(53 - (53 - x) * underside, 30).map((coord, i) => (i ? coord + y * underside : coord));
    const tips = [
      [21, 18],
      [25, 17],
      [23, 23],
      [31, 20],
      [28, 27],
      [38, 22],
      [36, 29],
      [49, 21],
      [55, 11],
      [55, 0],
      [38, 0],
    ];
    polygon(
      g,
      tips.map(([x, y]) => tip(x, y)),
      0
    );
    for (let i = 0; i < 4; i++) {
      const x = 23 + i * 5;
      polygon(g, [tip(x + 1, 16 + 3 * i), tip(x + 7, 11 + 3 * i), tip(52, 2), tip(45, 1)]);
    }
  }
  if (height > 0.11)
    for (let i = 0; i < 2; i++) {
      const [x, cy] = p(22 + i * 18.8, 18.5 + 3.2 * i);
      gem(g, +hour[i], x, cy, 0.66, height, true, 0.032 - flutter / 54);
    }
  polygon(
    g,
    [
      [34, 37],
      [47, 34],
      [52, 29],
      [49, 34],
      [39, 37],
    ].map((q) => p(...q))
  );
}

function bird(g, t, hh, fold, dive, open) {
  const bob = 1.55 * sin(t * 4.1 + 1.3),
    y = round(bob + 6 * dive);
  const x = 71 + 1.15 * sin(t * 3.4),
    cy = 15 + y + 1.15 * sin(t * 2.1) + dive * 1.5;
  // Long scissor tail streams out behind the shoulder.
  const end = 52 + 4.9 * sin(t * 3.2) + y * 0.62;
  polygon(g, [
    [46, 32 + y],
    [4, end - 3],
    [8, end - 2],
    [37, 39 + y],
    [10, end + 4],
    [16, end + 4],
    [50, 40 + y],
  ]);
  polygon(
    g,
    [
      [43, 35 + y],
      [18, end],
      [39, 37 + y],
    ],
    0
  );
  const coat = [
    [32, 35],
    [47, 28],
    [57, 20],
    [68, 16],
    [78, 20],
    [73, 32],
    [67, 39],
    [58, 43],
    [41, 42],
  ];
  const hull = (s, c) =>
    polygon(
      g,
      coat.map(([a, b]) => [55 + (a - 55) * s, y + 31 + (b - 31) * s]),
      c
    );
  hull(1, 1);
  hull(0.86, 0);
  polygon(g, [
    [37, 39 + y],
    [49, 33 + y],
    [56, 30 + y],
    [67, 35 + y],
    [59, 42 + y],
    [46, 43 + y],
  ]);
  polygon(
    g,
    [
      [48, 42 + y],
      [59, 37 + y + 2 * sin(t * 3)],
      [67, 35 + y],
      [58, 42 + y],
    ],
    0
  );
  // Little feet carried tucked under the breast.
  for (let i = 0; i < 2; i++) {
    const px = 48 + 10 * i,
      py = 42 + y;
    g.line(px, py, px + 2, py + 4)
      .line(px + 2, py + 4, px - 5, py + 6)
      .line(px - 5, py + 6, px - 3, py + 8);
  }
  wing(g, t, hh, fold, y);
  const p = (u, v) => [x + u, cy + v];
  // Windblown nape, glossy black crown and a sharp two-part bill.
  const head = [
    [-15, 9],
    [-12, 1],
    [-19, 3],
    [-13, -4],
    [-17, -5],
    [-7, -10],
    [1, -11],
    [8, -9],
    [12, -3],
    [11, 5],
    [6, 11],
    [-2, 13],
    [-9, 12],
  ];
  polygon(
    g,
    head.map((q) => p(...q))
  );
  polygon(
    g,
    head.map(([a, b]) => p(a * 0.82, b * 0.84)),
    0
  );
  polygon(g, [p(-9, 8), p(9, 6), p(3, 15), p(-9, 17)], 0);
  line(g, ...p(10, 4), ...p(1, 16), 1.95);
  line(g, ...p(-10, -3), ...p(-6, -5), 1.7);
  const [ex, ey] = p(3, -1);
  if (t % 4.37 < 0.15 || open > 0.96) {
    g.line(ex - 3, ey + 1, ex, ey - 1).line(ex, ey - 1, ex + 3, ey + 1);
  } else {
    disc(g, ex, ey, 4.55);
    disc(g, ex + 0.92, ey + 0.7 + dive * 0.5, 2.9, 0);
    g.pixel(ex, ey);
  }
  const tip = p(25, 4);
  polygon(g, [p(9, -3), p(15, -1), tip, p(9, 3)]);
  polygon(g, [p(9, 5), p(23, 5 + 6 * open), p(7, 9)]);
  return tip;
}

function pendants(g, t, mm, tip, drop, flutter) {
  const x = tip[0],
    y = tip[1] + drop;
  const swing = 0.125 * sin(t * 3.4) + 0.07 * sin(2.7 * t) - flutter * 0.12;
  // Each stone has a separate jump ring and a little catenary of links.
  for (let i = 0; i < 2; i++) {
    const n = +mm[i],
      dir = i ? 1 : -1;
    const cx = x + 1.05 + dir * 12 + 11 * swing,
      cy = y + 24 + dir * (1.05 + 5 * swing);
    const turn = swing * 0.4 + dir * 0.05 * sin(t * 4.7 + i);
    const bail = (STONES[n].bail ?? 11) - 11;
    const bx = cx + 0.9 * (bail + 14 * turn),
      by = cy + 0.9 * (-14 + bail * turn);
    let u = x,
      v = y;
    for (let j = 1; j <= 4; j++) {
      const a = j / 4,
        xx = lerp(x, bx, a),
        yy = lerp(y, by - 2, a) + sin(a * PI) * 2;
      g.line(u, v, xx, yy);
      disc(g, xx, yy, 1.28);
      u = xx;
      v = yy;
    }
    g.circle(bx, by - 2, 2);
    gem(g, n, cx, cy, 0.9, 1, false, turn);
    const shine = sin(t * 2.53 + i * 1.8) ** 18;
    star(g, cx + dir * 9, cy - 9, shine * 4.2);
  }
}

export default {
  name: 'Light Fingers',
  blurb:
    'A magpie wears the hour on its pied wing and snatches the minutes by their chain. On the hour the wing fans open.',
  module: '096-128x64',
  colour: 'white',
  bus: 'spi10',
  fps: 60,
  frame(g, { fields: f, date, oled, night }) {
    oled.contrast(123 - 100 * night);
    const t = date.getTime() / 1000,
      dt = f.sec > 30 ? f.sec - 60 : f.sec;
    const hour = dt < 0 ? f.m === 59 : f.m === 0;
    const midnight = hour && (dt < 0 ? f.h === 23 : f.h === 0);
    const fold = hour ? ease.inOutQuad(progress(abs(dt), 0.77, 0.08)) : 0;
    const dive = sin(PI * progress(dt, -0.28, 1.04)) ** 2;
    const open = sin(PI * progress(dt, -0.84, -0.14)) + sin(PI * progress(dt, 0.12, 0.61));
    const drop = dt < 0 ? 55 * ease.inQuad(progress(dt, -0.64, -0.035)) : 55 * ease.inQuad(progress(dt, 0.49, 0.005));
    const tip = bird(g, t, f.hh, fold, dive, open);
    pendants(g, t, f.mm, tip, drop, dive);
    for (let i = 0; i < 2; i++)
      star(g, 112 + i * 9, 8 + i * 8 + 2 * sin(t * 1.7), 3.7 * (0.5 + 0.5 * sin(t * 3.8 + 3 * i)));
    if (midnight && abs(dt) < 1.5) {
      for (let i = 0; i < 12; i++) {
        const a = progress(dt, -1 + i * 0.027, 0.62 + i * 0.026);
        if (a <= 0 || a >= 1) continue;
        const x = 106 - (26 + ((i * 19) % 96)) * a,
          y = 60 - (30 + ((i * 53) % 50)) * sin(PI * a);
        star(g, x, y, (2 + (i % 4)) * sin(PI * a));
      }
    }
    g.shift(round(3.3 * sin(t * 0.68)), round(2.45 * cos(t * 0.51)));
  },
};
