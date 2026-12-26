// The Dewkeeper
// Close up under the ridge of a Wardian case. The clock is one improbably
// large bead of condensation. Keep its minute marks evenly spaced through
// every impact, even though the water itself is free to slosh.
// Brass and chartreuse catch the sun, petrol blue holds the shadows.
// Soft glass, shell and articulated joints, hard little incisions in the leaves.

import { TAU, sin, cos, mix, rand, ease, lerp, progress, sprite } from '../js/kit.js';

const AA = { aa: true };
const INK = 0x041d27, LIGHT = 0xfff8d7, GOLD = 0xffba42;
const pulse = (u, a, b) => ease.inOutQuad(progress(u, a, b));
const frac = x => x - Math.floor(x);

function bead(g, x, y, r) {
  g.fillCircle(x, y, r + 0.65, 0x084b58, AA);
  g.fillCircle(x, y, r, 0x57cbb8, AA);
  g.fillCircle(x, y - r * 0.2, r * 0.77, 0x1d8887, AA);
  g.fillCircle(x - r * 0.31, y - r * 0.4, r * 0.41, 0xe7ffff, AA);
  g.fillCircle(x + r * 0.3, y + r * 0.52, r * 0.22, 0xbffcc5, AA);
}

function casework(g, t, night) {
  // Two panes looking into the light. The ridge, rafters, and the sash
  // behind the insect are progressively out of focus.
  const sun = mix(0xffef9d, 0x8acad6, night);
  g.radial(110, 16, 78, [sun, mix(0x88cd87, 0x39869b, night), 0x227572, 0x073745]);
  for (let i = 0; i < 12; i++) {
    const x = 66 + 100 * rand(i, 8), y = 3 + 47 * rand(i, 2);
    g.fillCircle(x, y, 2 + 7 * rand(i, 3), sun, { a: 0.14 + 0.06 * sin(t + x) });
  }
  for (const x of [12, 87, 141]) {
    g.fillRect(x, 17, 3, 60, 0x185550, { a: 0.48 });
    g.vline(x + 3, 17, 55, sun, { a: 0.64 });
    g.thickLine(x + 1, 18, x + 26, -2, 2, 0x39685d, { a: 0.48, aa: true });
  }
  g.fillRect(0, 16, 160, 2, 0x1a4b45, { a: 0.6 });
  g.hline(0, 18, 160, sun, { a: 0.7 });
  for (const x of [69, 77, 117, 120, 138]) {
    g.line(x, 48, x + 13, 19, sun, { a: 0.35 });
  }
  for (let i = 0; i < 8; i++) {
    const u = frac(t / TAU * (i % 2 ? 1 : 2) + rand(i));
    const y = lerp(18, 64, u * u);
    const x = [83, 149, 89, 102, 132, 115, 95, 153][i];
    g.vline(x, 19, y - 19, 0xe9ffd7, { a: 0.32 * (1 - u) });
    g.fillEllipse(x, y, 1, 1.8, 0xebfff0, { a: 0.84, aa: true });
  }
  // The near brass mullions, their rolled edges and rivets.
  for (const x of [13, 154]) {
    const end = x < 80 ? 42 : 125;
    for (const [width, c] of [[6, INK], [4, 0xa86432], [2, 0xffca63]]) {
      g.thickLine(x, 16, end, -2, width, c, AA);
    }
    g.fillRect(x - 2, 16, 5, 62, 0x0c3438);
    g.fillRect(x - 1, 16, 3, 62, 0xa55a38);
    g.vline(x - 1, 16, 60, GOLD);
    g.fillCircle(x, 16, 4, INK, AA).fillCircle(x, 16, 3, 0xbb7240, AA);
    g.fillCircle(x - 0.5, 15, 1.4, LIGHT, AA);
  }
}

// A two-sided lanceolate leaf. The fold follows the midrib and the two
// faces catch different light. Endpoints also serve as the fern's pinnae.
function leaflet(g, x, y, dx, dy, w, top, bottom) {
  const k = w / (Math.max(Math.abs(dx), Math.abs(dy)) || 1);
  const u = dy * k, v = -dx * k;
  const mx = x + dx * 0.46, my = y + dy * 0.46;
  const a = [x, y], tip = [x + dx, y + dy];
  g.fillPolygon([a, [mx + u, my + v], tip], top);
  g.fillPolygon([a, [mx - u * 0.8, my - v * 0.8], tip], bottom);
}

function fern(g, x, y, dir, size, sway, light, dark, stem) {
  // A crozier curves out of the earth, then tightens into a spiral.
  let px = x, py = y;
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, bend = dir * (-0.7 + 1.6 * u) + sway;
    const sn = sin(bend), cs = cos(bend);
    const step = size * 3.4;
    const nx = px + step * sn, ny = py - step * cs;
    g.thickLine(px, py, nx, ny, 1.65 * size, stem, AA);
    for (const side of [-1, 1]) {
      const L = size * (8.2 - 5.3 * u + 1.2 * sin(u * 4));
      leaflet(g, nx, ny, L * (cs * side + 0.6 * sn), L * (sn * side - 0.6 * cs), L * 0.235, light, dark);
    }
    px = nx; py = ny;
  }
  for (let i = 0; i < 28; i++) {
    const a = dir * (0.96 + i * 0.29) + sway;
    const L = size * (1.85 - i * 0.055);
    const nx = px + L * sin(a), ny = py - L * cos(a);
    g.thickLine(px, py, nx, ny, size * 1.9, i < 12 ? stem : light, AA);
    px = nx; py = ny;
  }
  g.fillCircle(px, py, size * 1.7, light, AA);
}

function understory(g, t, night) {
  const sun = mix(0xd7f268, 0x9fdc90, night);
  for (let i = 0; i < 22; i++) {
    const x = i * 8, side = i & 1 ? -1 : 1;
    const h = 23 + 19 * rand(i, 9);
    leaflet(g, x, 77, side * (8 + rand(i, 12) * 20) + 2 * sin(t + i), -h,
      6 + 4 * rand(i, 3), 0x086065, 0x10444e);
  }
  fern(g, 146, 73, -1, 1.24, 0.071 * sin(t), 0x479754, 0x17634e, 0x94ca62);
  fern(g, 5, 68, 1, 1.16, 0.055 * sin(2 * t), sun, 0x399650, 0xa7d967);
  fern(g, 87, 69, -1, 0.75, 0.12 * cos(t), 0xafdf4f, 0x57913b, 0xe3ec77);
  for (let i = 0; i < 14; i++) {
    const u = frac(t / TAU * (1 + (i % 2)) + rand(i, 7));
    const x = 69 + 87 * rand(i, 5) + 6 * sin(u * TAU + i);
    const y = 70 - 70 * u;
    const a = sin(u * Math.PI) * (0.72 + 0.28 * sin(4 * t + i));
    g.fillCircle(x, y, 1 + (i % 3), GOLD, { aa: true, a: a * 0.34 });
    g.fillCircle(x, y, 1, LIGHT, { aa: true, a });
  }
}

// A broad veined leaf supporting the six legs. Its outer edge springs back
// when the beetle takes off. The hinge is on the right behind the frame.
function perch(g, flex) {
  g.fillPolygon([[160, 73], [134, 66 + flex], [94, 62 + flex], [78, 51 + flex],
    [101, 56 + flex], [121, 54 + flex], [146, 57 + flex], [160, 64]], 0x267541);
  g.fillPolygon([[157, 64], [120, 57 + flex], [95, 57 + flex], [79, 52 + flex],
    [99, 55 + flex], [119, 52 + flex], [143, 55 + flex]], 0x99c639);
  g.line(79, 51 + flex, 105, 55 + flex, 0xe5fa88);
  g.line(105, 55 + flex, 136, 56 + flex, 0xbaea4a);
  g.line(136, 56 + flex, 157, 64, 0xbaea4a);
  for (let i = 0; i < 6; i++) {
    const x = 103 + 8 * i;
    g.line(x + 9, 63 + flex + i * 0.7, x, 57 + flex + Math.max(0, i - 3), 0x52973e);
    g.line(x + 9, 62 + flex + i * 0.7, x + 4, 56 + flex + Math.max(0, i - 3), 0x125939);
  }
}

// The beetle is drawn from the far feet forward. Wing covers hinge at the
// shoulder. Opening them reveals the folded flight wing and amber abdomen.
function beetle(g, t, flex, touch, lift, open, cx, cy) {
  const lean = 1.35 * sin(2 * t) + 3.4 * touch;
  const x = 116 - lean + lift * (3 + 5 * sin(2 * t));
  const y = 42 + flex + 0.84 * sin(3 * t) - (7.9 + 1.46 * cos(4 * t)) * lift;
  const leg = (a, b, d, py, i, c) => {
    const knee = x + b + 1.5 * sin(2 * t + i);
    const h = y + (i === 1 ? -1 : 2) - lift * 2;
    const fx = lerp(116 + d, x + d + 3 * sin(5 * t + i), lift);
    const fy = lerp(py + flex, y + 16 + 3 * sin(5 * t + i), lift);
    g.thickLine(x + a, y + 5, knee, h, 3, c, AA);
    g.thickLine(knee, h, fx, fy, 1.85, c, AA);
    g.thickLine(fx, fy, fx - 3, fy, 1.7, c, AA);
    g.fillCircle(knee - 0.5, h, 0.9, 0xf99437, AA);
  };
  for (const [a, b, d] of [[-10, -16, -20], [0, 1, -4], [11, 16, 19]]) {
    leg(a, b, d, 54, 0, 0x163137);
  }
  g.fillEllipse(x + 6, y, 20.5, 11, INK, AA);
  g.fillEllipse(x + 9, y, 16.5, 9.4, 0xbd5422, AA);
  for (let i = 0; i < 5; i++) {
    g.fillEllipse(x + i * 5, y + 1, 2.1, 7.5 - (i - 2) ** 2 * 0.6, 0xffb531, AA);
  }
  if (open > 0.01) {
    const wing = (a, strength) => {
      const r = 31 * open;
      const fx = x + r * cos(a), fy = y - r * sin(a);
      const mid = [fx - 5 * sin(a), fy - 5 * cos(a)];
      g.fillPolygon([[x - 5, y], mid, [fx + 3, fy], [fx - 3, fy + 5], [x, y + 2]],
        0xe0ffff, { a: strength, aa: true });
      g.thickLine(x - 4, y, ...mid, 1.2, 0xfff1bb, AA);
      g.thickLine(x - 2, y, fx, fy, 0.7, 0x94c190, AA);
    };
    wing(0.47 + 0.46 * sin(30 * t), 0.72);
    wing(0.27 + 0.32 * sin(30 * t + 1), 0.44);
  }
  // Elytron in lacquered vermilion, with three raised ocelli.
  const a = 0.10 + 0.68 * open + 0.04 * sin(2 * t);
  const sn = sin(a), cs = cos(a);
  const p = (u, v) => [x - 9 + u * cs + v * sn, y + v * cs - u * sn];
  const dome = (u, v, w, h, c) => g.fillEllipse(...p(u, v), w, h, c, AA);
  dome(18, -3, 19, 13.8, INK);
  dome(18, -3.6, 17.9, 12.6, 0x85152e);
  dome(17, -5.6, 17, 10.8, 0xf13b28);
  dome(16, -9.4, 13.8, 6.4, 0xff8029);
  dome(15, -12, 10.8, 3.3, 0xffbc36);
  dome(14, -13.2, 7.4, 2.1, 0xffe195);
  for (const [u, v, r] of [[10, -5, 3.6], [22, -7, 3.2], [27, 1, 2.4], [15, 2, 1.8]]) {
    g.fillCircle(...p(u, v), r + 0.7, 0xffb741, AA);
    g.fillCircle(...p(u, v), r, 0x221533, AA);
    g.fillCircle(...p(u - 0.45, v - 0.63), r * 0.45, 0x84314a, AA);
  }
  const shine = 14 + 7 * sin(t);
  dome(shine, -12.5 + Math.abs(shine - 16) * 0.17, 3.3, 1.3, LIGHT);
  dome(shine + 5, -12.1, 0.97, 0.85, LIGHT);
  // Thorax, foremost knees, inquisitive head and clubbed antennae.
  g.fillEllipse(x - 8, y - 1.9, 10, 10.5, INK, AA);
  g.fillEllipse(x - 8, y - 3, 8.4, 8.5, 0x0a7972, AA);
  g.fillEllipse(x - 8, y - 6, 7, 5, 0x47c792, AA);
  g.fillEllipse(x - 7, y - 8, 3.6, 1.5, 0xfbffa6, AA);
  leg(-8, -18, -25, 55, 0, INK);
  leg(1, -2, -7, 56, 1, INK);
  leg(11, 20, 26, 58.5, 2, INK);
  const hx = x - 17, hy = y - 0.6 + sin(2 * t);
  for (const side of [-1, 1]) {
    const u = hx + side * 3 - 5, v = hy - 11 + 1.8 * cos(4 * t + side);
    const reach = side === -1 ? touch : 0;
    const ax = lerp(hx + side * 6 - 6 + 3 * sin(3 * t + side), cx + 33, reach);
    const ay = lerp(hy - 16 + 2 * sin(4 * t + side), cy - 6, reach);
    g.thickLine(hx + side * 2, hy, u, v, 1.3, INK, AA);
    g.thickLine(u, v, ax, ay, 1.3, INK, AA);
    g.fillCircle(ax, ay, 2, INK, AA).fillCircle(ax, ay - 0.47, 1, GOLD, AA);
    const glint = progress(reach, 0.8, 1);
    if (glint > 0) {
      g.fillCircle(ax, ay, 6 * glint, GOLD, { aa: true, a: 0.35 * glint });
      for (const [dx, dy] of [[4, 0], [0, 6]]) {
        g.thickLine(ax - dx * glint, ay - dy * glint, ax + dx * glint, ay + dy * glint, 1.4, LIGHT, AA);
      }
    }
  }
  g.fillEllipse(hx, hy, 8.85, 8, INK, AA);
  g.fillEllipse(hx - 0.5, hy - 1, 7.45, 6.5, 0x105365, AA);
  g.fillEllipse(hx + 2, hy - 4, 3.7, 2.1, 0x4aaf9c, AA);
  g.fillCircle(hx + 1, hy + 3.3, 1.6, 0xff8e39, AA);
  const eye = 1 - 0.96 * progress(cos(2 * t + 1.4), 0.966, 1);
  g.fillEllipse(hx - 3, hy - 0.5, 4.45, 4.7 * eye, 0xffefa3, AA);
  const sy = hy - (0.4 + cos(t)) * eye;
  g.fillEllipse(hx - 4.4, sy, 2.9, 3.6 * eye, INK, AA);
  if (eye > 0.35) g.fillCircle(hx - 4, sy - 1.3, 1.1, LIGHT, AA);
}

// Hand cut applied figures, seven pixels tall. Only the four quarters
// carry numerals. The other eight gold seeds each stand for five minutes.
const quarters = [
  sprite([
    '.##..###.',
    '###.##.##',
    '.##....##',
    '.##...##.',
    '.##..##..',
    '.##.##..#',
    '###.#####',
  ]),
  sprite([
    '####.',
    '#..##',
    '...##',
    '.###.',
    '...##',
    '#..##',
    '.###.',
  ]),
  sprite([
    '..###',
    '.##..',
    '##...',
    '####.',
    '##.##',
    '##.##',
    '.###.',
  ]),
  sprite([
    '.###.',
    '##.##',
    '##.##',
    '.####',
    '...##',
    '..##.',
    '###..',
  ]),
];

function hands(g, x, y, f) {
  // A deadbeat minute hand clicks ahead on contact. The leaf tracks
  // the hour continuously, with no ambiguity in the last few seconds.
  const min = f.m;
  const point = (dx, dy, d, h = 0) => [x + dx * d - dy * h, y + dy * d + dx * h];
  // The minute reed reaches the 60-place scale. A wide hour leaf sits
  // above it, so their two colours and silhouettes survive conjunction.
  const m = TAU * min / 60, h = TAU * (f.h + (min + f.sec / 60) / 60) / 12;
  const M = (d, w) => point(sin(m), -cos(m), d, w);
  const H = (d, w) => point(sin(h), -cos(h), d, w);
  g.thickLine(...M(-3), ...M(25), 4.8, INK, AA);
  g.thickLine(...M(-2), ...M(25), 2.6, LIGHT, AA);
  g.fillCircle(...M(24), 1.7, 0xffffff, AA);
  g.fillPolygon([H(-4), H(9, -4.3), H(17.5), H(9, 4.3)], INK, AA);
  g.fillPolygon([H(-2), H(9, -3.35), H(16.4), H(9, 3.35)], 0xff8320, AA);
  g.fillPolygon([H(-2), H(9, -3.35), H(16.4)], 0xffdc46, AA);
  g.thickLine(...H(-3), ...H(13), 1.25, GOLD, AA);
  g.fillCircle(x, y, 3.7, INK, AA);
  g.fillCircle(x, y, 2.5, GOLD, AA);
  g.fillCircle(x - 0.55, y - 0.72, 1, LIGHT, AA);
}

function dew(g, x, y, f, t, dt, hour) {
  const shock = 1 - progress(dt, 0, 1.6);
  const r = 33.5 + (dt > 0 ? sin(11 * dt) * shock * 1.4 : 0);
  // A beaded neck where the water hangs from the top pane.
  g.fillPolygon([[x - 12, 0], [x + 12, 0], [x + 4, 4], [x + 10, 9], [x - 10, 9], [x - 4, 4]], 0x176568);
  g.thickLine(x - 8, 0, x - 4, 4, 1.8, 0x9effd4, AA);
  g.fillCircle(x + 5, 2, 1.2, LIGHT, AA);
  // The outside meniscus bends a reflected window into a handful of arcs.
  g.fillCircle(x, y + 1, r + 2, INK, AA);
  g.fillCircle(x, y, r + 0.8, 0x60bd97, AA);
  g.fillCircle(x, y, r - 0.4, 0x176566, AA);
  g.arc(x, y, r - 2.9, r, 1.85, 3.96, 0x94d957, AA);
  g.arc(x, y, r - 4, r, -1.42, 0.52, 0x58dfc3, AA);
  g.arc(x, y, r - 2.4, r, -1.32, -0.63, 0xd3ffff, AA);
  g.arc(x, y, r - 3, r - 1.1, 2.18, 2.67, 0xe5ffb9, AA);
  g.fillCircle(x, y, 30.4, 0x032b37, AA);
  g.fillEllipse(x, y + 5, 26.5, 23.5, 0x063943, AA);
  g.fillEllipse(x + 2, y + 12, 20, 15, 0x0a4a4b, AA);
  g.fillEllipse(x - 8, y - 13, 15, 9, 0x53899d, { a: 0.15, aa: true });
  // A travelling ripple and a bead breaking free at the minute.
  if (dt >= 0 && dt < 1.6) {
    const radius = 3 + dt * 18;
    g.ring(x, y, radius - 1.3, radius, 0x7afac2, { aa: true, a: shock * 0.63 });
    if (dt < 0.7) bead(g, x, y - 30 + 156 * dt * dt, 2.4 + 0.65 * hour);
  }
  for (let i = 0; i < 60; i++) {
    const a = TAU * i / 60;
    const px = x + 27.65 * sin(a), py = y - 27.65 * cos(a);
    if (i % 5 === 0) {
      g.fillCircle(px, py, 1.7, GOLD, AA);
      g.fillCircle(px - 0.25, py - 0.35, 0.82, LIGHT, AA);
    } else g.fillCircle(px, py, 0.73, 0x80dac3, AA);
  }
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4, mark = quarters[i];
    g.blit(mark, x + 20 * sin(a) - mark.w / 2, y - 20 * cos(a) - 3.5, { c: 0xc9fbb6 });
  }
  hands(g, x, y, f);
  const sa = TAU * f.sec / 60;
  const sx = x + 32.5 * sin(sa), sy = y - 32.5 * cos(sa);
  const pearl = 2.6 + 0.16 * cos(6 * t) + 0.65 * progress(dt, -2, 0) * shock;
  g.fillCircle(sx, sy, pearl + 0.7, INK, AA);
  g.fillCircle(sx, sy, pearl, 0x3cdfef, AA);
  g.fillCircle(sx - 0.6, sy - 0.6, pearl * 0.59, 0xf1ffff, AA);
}

export default {
  name: 'The Dewkeeper',
  blurb: 'A pearl circles the seconds on a drop of dew. Read the gold leaf for hours and the white reed for minutes as a jewel beetle taps the drop each minute and takes flight on the hour.',
  fps: 30,
  frame(g, ctx) {
    const { fields: f, night } = ctx;
    ctx.lcd.backlight(1 - 0.64 * night);
    // All periodic motion fits an integral number of cycles per minute.
    // The event timeline straddles :00 uninterrupted, including midnight.
    const t = f.sec * TAU / 6;
    const dt = f.sec < 30 ? f.sec : f.sec - 60;
    const hour = +(f.m === (dt < 0 ? 59 : 0));
    const touch = pulse(dt, -0.9, 0) - pulse(dt, 0.08, 0.48);
    const lift = hour * (pulse(dt, 0.07, 0.78) - pulse(dt, 2.4, 3.25));
    const open = hour * (pulse(dt, -0.34, 0.5) - pulse(dt, 3.1, 3.6));
    const flex = 0.65 * sin(2 * t) + touch - 1.3 * lift;
    const shake = dt > 0 ? sin(12 * dt) * (1 - progress(dt, 0, 1.4)) : 0;
    const x = 42.5 + 0.42 * sin(t) - shake * (1.5 + 1.5 * hour);
    const y = 40.5 + 0.33 * cos(t);
    casework(g, t, night);
    understory(g, t, night);
    perch(g, flex);
    dew(g, x, y, f, t, dt, hour);
    beetle(g, t, flex, touch, lift, open, x, y);
    // The front sill, seedlings and their necklace of spilled water.
    g.fillRect(0, 74, 160, 6, INK);
    g.hline(0, 77, 160, 0x965030).hline(0, 76, 160, GOLD);
    for (const [u, v] of [[4, 78], [14, 81], [65, 82], [84, 80], [118, 85], [136, 81], [148, 76], [156, 80]]) {
      for (let i = -1; i <= 1; i++) {
        const h = 7 + rand(i, u) * 9;
        leaflet(g, u, v, i * 10 + sin(t + u), -h, 3.4,
          i < 1 ? 0x288759 : 0x86b740, 0x063f38);
      }
    }
    for (const [u, v] of [[6, 65], [83, 70], [91, 66], [149, 67]]) {
      const px = u + 1.1 * sin(2 * t + u);
      g.line(u - 1, 75, px, v, 0x8eae48);
      g.fillEllipse(px, v, 2.65, 3.15, 0xb92a3b, AA);
      g.fillCircle(px - 0.4, v - 0.8, 2.1, 0xff6335, AA);
      g.fillCircle(px - 1, v - 1.4, 0.93, 0xffdb73, AA);
    }
    for (const [px, py, size] of [[17, 71, 2.8], [21, 74, 1.4], [73, 69, 2.1], [150, 60, 2.2]]) {
      bead(g, px, py + 0.35 * sin(t + px), size);
    }
    if (dt > 0.62 && dt < 1.84) {
      const z = dt - 0.62;
      for (let i = 0; i < 6 + hour * 10; i++) {
        const k = 1 + hour * 0.8;
        const px = x + (i % 2 ? -1 : 1) * z * (12 + 27 * rand(i, 7)) * k;
        const py = 75 - z * (22 + 30 * rand(i, 2)) * k + z * z * 83;
        if (py < 79) bead(g, px, py, 0.7 + rand(i, 4));
      }
    }
  },
};
