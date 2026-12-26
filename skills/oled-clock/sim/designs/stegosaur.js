// Fern Patrol. The big plates fold up from the spine. A pulse from a bite
// travels down the flank, rolling its markings into a row of little scales.
import { ease, progress, sprite } from '../js/kit.js';
import { polygon, disc, line as roundLine } from './menagerie-spans.js';

// Carve each figure in a 16 x 20 plate. Kite-shaped counters, a chipped
// cutting edge at the shoulders, and a flared foot where it meets the back.
const BONE = [
  [[8,0, 15,4, 16,14, 11,20, 5,20, 0,14, 1,5],
   [8,4, 5,7, 5,13, 8,17, 11,13, 11,6]],
  [[1,7, 5,2, 11,0, 10,16, 15,19, 15,20, 1,20, 4,18, 6,17, 6,7, 1,10]],
  [[0,6, 3,2, 10,0, 15,3, 16,8, 5,16, 13,16, 16,14, 14,20, 0,20, 1,14, 11,6, 9,4, 6,5, 4,8]],
  [[0,4, 8,0, 15,2, 15,7, 11,10, 16,12, 15,17, 10,20, 3,20, 0,15, 7,17, 11,15, 10,12, 5,11, 6,8, 11,5, 9,4, 2,7]],
  [[1,13, 5,2, 10,0, 5,11, 9,11, 11,5, 14,3, 14,11, 16,10, 16,15, 13,15, 13,20, 8,20, 9,15, 0,15]],
  [[1,3, 15,0, 13,5, 6,6, 5,9, 11,8, 16,12, 14,18, 10,20, 3,20, 0,15, 7,17, 11,15, 10,12, 1,13]],
  [[12,0, 9,5, 6,8, 11,7, 16,11, 15,17, 10,20, 4,20, 0,15, 1,8, 6,2],
   [5,12, 6,16, 10,16, 11,12, 9,11]],
  [[0,3, 16,0, 15,5, 9,14, 8,20, 3,20, 5,12, 11,5, 3,7, 0,9]],
  [[8,0, 15,3, 15,8, 12,10, 16,13, 15,17, 10,20, 5,20, 0,17, 0,13, 4,10, 1,8, 1,4],
   [8,4, 5,6, 8,9, 11,6], [8,11, 4,14, 8,17, 12,14]],
  [[3,20, 10,12, 4,13, 0,9, 1,4, 8,0, 15,3, 16,10, 14,15, 9,19],
   [8,4, 5,6, 5,9, 10,9, 11,6]],
];
function bone(g, n, x, y, w, h, skew) {
  for (const [index, path] of BONE[n].entries()) {
    const p = [];
    for (let i = 0; i < path.length; i += 2) {
      const u = path[i] / 16,
        v = path[i + 1] / 20;
      p.push([x + w * u + skew * (1 - v), y + h * v]);
    }
    polygon(g, p, index ? 0 : 1);
  }
}

const TAU = 2 * Math.PI;
const { sin, cos, round, abs } = Math;
const snout = sprite(`
  ..............#########.........
  ............#############.......
  ..........####.........####.....
  .........###.............###....
  .......####...............###...
  ....######.................###..
  ..####......................##..
  .###..........................#.
  ###..##.........................
  ##...##..................##.##..
  ##......................##.##...
  ##..............................
  ####.......##...................
  ###########.....................
  .###............................
  ..###.......................##..
  ....#####................####...
  .......#####################....
  ...........##############.......
`);
const pupil = sprite(`
  ..####..
  .######.
  ###.####
  #..#####
  #...####
  #...####
  .#.####.
  ..####..
`);

function face(g, x, y, t, bite, jump) {
  x = round(x);
  y = round(y);
  g.fillEllipse(x + 17, y + 10, 15, 8.2, 0);
  g.blit(snout, x, y);
  const cx = x + 18,
    cy = y + 6;
  disc(g, cx + 0.5, cy + 0.5, 4.9, 0);
  if ((t + 0.67) % 4.1 < 0.16 || bite > 0.76) {
    g.line(cx - 3, cy + 1, cx - 1, cy - 1)
      .line(cx - 1, cy - 1, cx + 1, cy - 1)
      .line(cx + 1, cy - 1, cx + 3, cy + 1);
  } else {
    g.blit(pupil, cx - 4 + 0.7 * sin(1.31 * t), cy - 3 + 0.6 * sin(1.6 * t) - jump);
  }
  // Swivelling eyebrow. Jaw drops just enough to take the fern.
  g.line(x + 13, y - 2 - jump * 2, x + 17, y - 3 - jump).line(x + 17, y - 3 - jump, x + 20, y - 3);
  if (bite > 0.02) {
    const h = round(4 * bite);
    polygon(
      g,
      [
        [x + 2, y + 12],
        [x + 15, y + 13],
        [x + 3, y + 14 + h],
      ],
      0
    );
    g.line(x + 4, y + 14 + h, x + 11, y + 15 + h).line(x + 4, y + 15 + h, x + 10, y + 16 + h);
  }
}

// A spike has a cutout, a bright leading edge and a darker rib.
function spine(g, x, y, w, h, tilt) {
  const pt = (u, v) => [x + w * u + tilt * v, y - h * v];
  polygon(g, [pt(-0.3, 0), pt(-0.51, 0.54), pt(0.04, 1), pt(0.5, 0.56), pt(0.28, 0)]);
  polygon(g, [pt(-0.12, 0), pt(-0.18, 0.51), pt(0.07, 0.78), pt(0.26, 0.52), pt(0.14, 0)], 0);
}

function foot(g, x, y, phase, far, lift) {
  // Steady speed while planted. The heel comes up before the toe.
  const u = ((phase % 1) + 1) % 1,
    step = progress(u, 0.59, 1);
  const dx = u < 0.59 ? 12 * (u / 0.59 - 0.5) : 6 - 12 * ease.inOutQuad(step);
  const dy = 4 * sin(Math.PI * step);
  const w = far ? 8 : 12,
    bx = x + dx,
    by = 57 - (far ? 2 : 0) - dy - lift * 0.49;
  x = round(x);
  y = round(y);
  const outline = [
    [x - w * 0.5, y],
    [x + w * 0.46, y - 1],
    [bx + w * 0.48, by - 4],
    [bx + w * 0.35, by + 1],
    [bx - w * 0.64, by + 1],
    [bx - w * 0.64, by - 2],
    [bx - w * 0.36, by - 4],
  ];
  polygon(g, outline);
  if (!far) {
    polygon(
      g,
      [
        [x - w * 0.36, y - 1],
        [x + w * 0.29, y - 2],
        [bx + w * 0.31, by - 4],
        [bx + w * 0.26, by - 1],
        [bx - w * 0.46, by - 1],
        [bx - w * 0.21, by - 4],
      ],
      0
    );
    for (let i = 0; i < 2; i++) g.vline(round(bx) - 5 + i * 3, round(by) - 3, 3);
  } else {
    g.line(bx - 3, by - 2, bx + 1, by - 2, 0);
  }
}

function tail(g, t, lift) {
  // A travelling bend, tapering to the paired spikes.
  const path = (u) => [
    88 + 27 * u,
    39 + 2 * sin(u * 4) - 10 * u * u + 5 * sin(3 * t - 2 * u) * u - lift * (1 - u * 0.5),
  ];
  const arc = [];
  for (let i = 0; i <= 14; i++) arc.push(path(i / 14));
  const band = (r, c) => {
    for (let i = 1; i < arc.length; i++) {
      roundLine(g, ...arc[i - 1], ...arc[i], r + 11 * (1 - i / 14), c);
    }
  };
  band(6, 1);
  band(2.7, 0);
  const [x, y] = path(1);
  polygon(g, [
    [x - 4, y + 1],
    [x - 5, y - 10],
    [x, y - 3],
    [x + 6, y - 9],
    [x + 3, y + 1],
    [x + 8, y + 4],
    [x - 4, y + 3],
  ]);
}

function meadow(g, t) {
  for (let i = 0; i < 8; i++) {
    const x = round((i * 21 + (t * 12) / (0.59 * 1.6)) % 168) - 18;
    const y = 59 + ((i * 7) % 3);
    g.hline(x, y, i % 2 ? 4 : 10);
    if (i % 3 === 0) g.line(x + 1, y, x - 1, y - 4).line(x + 2, y, x + 4, y - 5);
  }
  // Distant, twin-peaked clouds drift past more slowly than the grass.
  const cloud = round(((t * 3.2 + 108) % 190) - 38);
  g.clip(cloud < 42 ? 0 : 95, 0, cloud < 42 ? 32 : 33, 15);
  g.line(cloud, 10, cloud + 4, 7)
    .hline(cloud + 4, 7, 5)
    .line(cloud + 8, 7, cloud + 12, 4)
    .hline(cloud + 12, 4, 7)
    .line(cloud + 18, 4, cloud + 23, 10)
    .hline(cloud + 23, 10, 6);
  g.unclip();
}

export default {
  name: 'Fern Patrol',
  blurb:
    'A stegosaur wears the hour as armour. A big bite changes the minute on its flank. On the hour it leaps a fern.',
  module: '130-128x64',
  colour: 'white',
  bus: 'spi4',
  fps: 60,
  frame(g, { fields: f, date, oled, night }) {
    oled.contrast(114 - 91 * night);
    const t = date.getTime() / 1000,
      dt = f.sec > 30 ? f.sec - 60 : f.sec;
    const hour = dt < 0 ? f.m === 59 : f.m === 0;
    const midnight = hour && (dt < 0 ? f.h === 23 : f.h === 0);
    const gait = t / 1.6,
      walk = gait * TAU;
    const hop = hour ? sin(Math.PI * progress(dt, -0.54, 0.57)) : 0;
    const lift = hop * (midnight ? 13 : 9);
    // Drift independently of the gait to spread wear on the plate bases.
    const X = round(3.8 * sin(t * 0.311)),
      Y = round(2.5 * cos(t * 0.219));
    const bob = round(1.55 * sin(2 * walk) - lift);
    const bite = sin(Math.PI * progress((f.sec + 0.9) % 6, 0, 0.82));
    meadow(g, t);

    foot(g, 46, 42 + bob, gait + 0.5, true, lift);
    foot(g, 78, 41 + bob, gait + 0.76, true, lift);
    if (hour) {
      // Spring up through a scattering of fern leaves at the hour.
      for (let i = 0; i < (midnight ? 22 : 10); i++) {
        const u = progress(dt, -0.44 + 0.035 * (i % 4), 0.62 + 0.04 * (i % 5));
        if (u <= 0 || u >= 1) continue;
        const x = (i % 2 ? 37 : 84) + u * (i % 2 ? -1 : 1) * (22 + ((i * 7) % 23)),
          y = 58 - (26 + ((i * 19) % 40)) * u * (1 - u) * 3;
        g.line(x, y, x + 4 * cos(12 * u + i), y + 3 * sin(12 * u + i));
      }
    }
    const fold = hour ? ease.inOutQuad(progress(abs(dt), 0.01, dt < 0 ? 0.66 : 0.76)) : 1;
    // The plates shut as the body comes up. Spikes follow the fold.
    for (const [x, w, h, y] of [
      [19, 9, 9, 30],
      [30, 14, 16, 29],
      [88, 12, 19, 30],
      [99, 10, 14, 34],
      [108, 7, 10, 36],
    ]) {
      spine(g, x, y + bob, w, h * (0.3 + 0.7 * fold) + sin(walk + x), -0.3 * w + 7 * (1 - fold));
    }
    for (let i = 0; i < 2; i++) {
      const h = fold * ((i ? 20.6 : 19) + 0.62 * sin(walk + i)),
        x = 39 + i * 21;
      if (h > 0.5) bone(g, +f.hh[i], x, 25 + bob - h, 17, h, (i ? 1 : -1) + 1.3 * sin(walk + i) + 13 * (1 - fold));
    }
    tail(g, t, lift);
    // A single contour round the shoulders and the large haunch.
    const body = [
      [21, 37],
      [29, 29],
      [42, 25],
      [54, 24],
      [71, 24],
      [87, 26],
      [97, 31],
      [100, 39],
      [98, 44],
      [91, 50],
      [74, 53],
      [53, 53],
      [36, 50],
      [24, 45],
    ];
    const hull = (s, c) =>
      polygon(
        g,
        body.map(([x, y]) => [60 + s * (x - 60), 38 + (y - 38) * (1 - (1 - s) * 2.1) + bob]),
        c
      );
    hull(1, 1);
    hull(0.94, 0);
    foot(g, 34, 43 + bob, gait, false, lift);
    foot(g, 89, 47 + bob, gait + 0.26, false, lift);
    // The shield-shaped scales swell in sequence all the way down the flank.
    const wave = progress(dt, -0.93, 0.85);
    for (let i = 0; i < 2; i++) {
      const x = 39 + i * 6,
        y = bob + 31 + (i % 2) * 5;
      spine(g, x, y + 4, 5, 5 + 4 * sin(Math.PI * progress(wave, i * 0.044, i * 0.044 + 0.2)), 1);
    }
    for (let i = 0; i < 2; i++) {
      const sz =
        dt < 0
          ? 1 - ease.inOutCubic(progress(dt, -0.71 + i * 0.14, -0.17 + i * 0.14))
          : ease.outBack(progress(dt, 0.03 + i * 0.11, 0.72 + i * 0.11));
      const w = 16 * sz,
        h = 19 * sz,
        x = 57 + i * 20,
        y = 39 + bob + 0.33 * cos(walk + i);
      if (sz > 0.15) bone(g, +f.mm[i], x - w * 0.5, y - h * 0.5, w, h, -1.5 + 2 * (1 - sz));
      if (sz < 0.6) spine(g, x, y + 3, 6 * (1 - sz), 7 * (1 - sz), 1);
    }
    const hy = round(29 + 0.75 * bob + 1.35 * cos(walk) + 3 * bite),
      hx = round(5.8 + 1.6 * sin(walk / 2));
    face(g, hx, hy, t, bite, hop);
    // Fronds disappear one by one into the smile.
    const chew = (f.sec + 1.1) % 6;
    const length = progress(chew, 1.18, 0.18) * (1 - progress(chew, 0.06, 0));
    if (length > 0.08) {
      const x = hx + 5,
        y = hy + 13;
      g.line(x, y, x + 1, y + 12 * length);
      for (let i = 0; i < 3; i++) {
        const yy = y + 3 + i * 4;
        if (yy > y + 13 * length) break;
        g.line(x, yy, x - 4, yy + 3).line(x + 1, yy, x + 5, yy + 3);
      }
    }
    if (hour && abs(dt) < 1) {
      const x = -15 + 158 * ease.inOutQuad(progress(dt, -1, 1));
      const bend = 5 * sin(progress(dt, -0.85, 0.85) * Math.PI);
      g.line(x, 60, x - bend, 49).line(x + 1, 60, x - bend + 1, 49);
      for (let i = 0; i < 3; i++) {
        const y = 57 - i * 4,
          root = x - (bend * (60 - y)) / 11;
        for (const side of [-1, 1]) {
          polygon(g, [
            [root, y],
            [root + side * (9 - i * 2), y - 5],
            [root + side * (7 - i * 2), y],
            [root, y + 1],
          ]);
        }
      }
      if (midnight) {
        // A shooting star streaks through the gap left by the folded plates.
        const x = 140 - 175 * progress(dt, -0.39, 0.39),
          y = 6 + 2 * sin(dt * 6);
        g.line(x, y, x + 20, y - 3)
          .line(x, y - 4, x, y + 4)
          .line(x - 4, y, x + 4, y)
          .fillCircle(x, y, 2.5);
      }
    }
    g.shift(X, Y);
  },
};
