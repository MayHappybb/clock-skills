// Tiger Lily • a little jungle print. The tiger is too close to fit in
// the picture. Look to the stripes under its temples, left then right.
// The flame-coloured coat turns white by moonlight. Hard-edged foliage
// and cheek cuts, soft eyes and brush edges where they move by fractions.

import { sin, cos, TAU, ease, mix, progress } from '../js/kit.js';

const INK = 0x251728, STRIPE = 0x16162a, IVORY = 0xfff5cf;
const TEAL = 0x093741, LEAF = 0x12816b, LIME = 0x79c94d;
const AA = { aa: true };
const pulse = (s, c, w) => ease.inOutQuad(progress(Math.abs(s - c), w, 0));

// Tapered, split brush cuts on a 17 by 28 grid. The second and third
// contours put the fur back inside the loops. Ends flare into barbs.
const CUTS = [
  [[10,-2, 16,1, 17,8, 16,19, 13,25, 7,28, 2,25, 0,18, 1,9, 4,3, 9,1],
   [10,4, 12,8, 11,18, 9,23, 7,24, 5,19, 6,10, 8,6]],
  [[0,10, 5,4, 14,-2, 11,10, 11,22, 16,26, 2,28, 6,23, 7,8]],
  [[-1,10, 2,4, 8,0, 13,0, 17,4, 16,10, 12,15, 5,22, 12,22, 18,19, 15,26, 6,27, -1,29, 1,21, 9,12, 12,7, 10,5, 7,5]],
  [[0,7, 3,1, 12,0, 17,2, 15,8, 11,12, 16,15, 17,21, 13,26, 6,28, 1,25, -1,19, 6,23, 10,22, 12,18, 9,16, 3,15, 9,10, 12,5, 7,5]],
  [[8,-2, 6,7, 4,15, 10,14, 11,7, 16,2, 15,14, 19,13, 16,18, 15,18, 14,25, 9,30, 10,19, -1,20, 2,8]],
  [[18,-2, 16,5, 7,6, 6,10, 13,10, 17,14, 16,22, 11,27, 5,28, 1,25, -1,19, 6,23, 10,22, 12,18, 10,15, 6,15, 0,17, 3,2, 11,1]],
  [[16,-2, 10,5, 6,12, 11,10, 16,12, 17,18, 14,25, 8,28, 3,26, 0,20, 1,12, 5,5, 9,1],
   [6,16, 10,14, 12,17, 11,21, 8,24, 5,21]],
  [[-1,8, 1,1, 11,1, 18,-1, 16,6, 10,17, 8,26, 2,30, 4,19, 11,6, 6,6]],
  [[10,-2, 16,2, 17,7, 13,13, 17,17, 16,23, 11,27, 5,28, 0,24, 0,17, 4,13, 1,9, 2,4],
   [9,4, 12,6, 11,10, 8,12, 6,8, 7,5],
   [8,15, 12,18, 11,22, 8,24, 5,22, 5,18]],
  [[7,29, 11,16, 7,18, 2,16, 0,11, 2,4, 8,0, 14,1, 17,7, 15,18, 12,25],
   [9,4, 12,7, 11,12, 7,14, 5,11, 6,7]],
];

function cheek(g, digit, x, y, slope, fur) {
  CUTS[digit].forEach((cut, i) => {
    const pts = [];
    for (let j = 0; j < cut.length; j += 2) {
      const u = cut[j], v = cut[j + 1];
      pts.push([x + .91*u + slope * (v - 14), y + .9*v - slope * (u - 8)]);
    }
    g.fillPolygon(pts, i ? fur : STRIPE, AA);
  });
}

// Positions on one half of the face in distance from the bridge.
function half(g, side, cx, cy, fur, gold, rust, cream, blink, dx, dy, s, roar) {
  const X = x => cx + side * x, Y = y => cy + y;
  const cut = (c, ...xy) => {
    const pts = [];
    for (let j = 0; j < xy.length; j += 2) pts.push([X(xy[j]), Y(xy[j + 1])]);
    g.fillPolygon(pts, c, AA);
  };
  const flick = pulse(s, side > 0 ? 13 : 41, .42) + .6 * pulse(s, 54, .28);
  // Ear rosette and the pointed mask of the brow.
  g.fillEllipse(X(59 + flick), Y(11 - 4 * flick), 20, 18, INK, AA);
  g.fillEllipse(X(60 + flick), Y(11 - 4 * flick), 14, 12, cream, AA);
  g.fillEllipse(X(57 + flick), Y(14 - 4 * flick), 14, 11, rust, AA);
  cut(fur, -1,-9, 30,-8, 53,7, 70,17, 80,31, 85,44, 79,44, 85,59, 75,58, 78,67, 55,85, -1,85);
  cut(rust, 12,-6, 37,0, 58,13, 69,22, 49,15, 27,12, 40,12);
  cut(STRIPE, 30,-4, 46,0, 55,9, 59,17, 51,11, 41,7, 46,13);
  cut(STRIPE, 12,-4, 24,-3, 36,8, 37,13, 29,9, 26,10);
  cut(STRIPE, -1,2, 9,2, 19,-2, 14,6, -1,8);
  cut(STRIPE, -1,12, 9,11, 16,8, 12,15, -1,17);
  cut(STRIPE, -1,20, 8,18, -1,27);
  // Blaze, brow shadow, tear stripe sweeping down the side of the nose.
  cut(gold, -1,27, 9,20, 6,32, 12,47, -1,53);
  cut(IVORY, 9,28, 17,16, 30,13, 41,20, 30,20, 23,22, 14,31);
  cut(STRIPE, 11,33, 17,24, 30,19, 40,20, 32,25, 28,34, 18,42, 14,42, 21,37);
  cut(cream, 19,40, 24,36, 34,34, 28,39, 18,46, 14,47);
  cut(rust, 9,32, 15,36, 19,43, 9,48, 6,42);
  cut(STRIPE, 12,30, 18,33, 22,42, 30,46, 22,46, 16,42);
  const eye = X(22), ey = Y(28.5), aperture = 1 - blink;
  // Draw the moving iris through the two lids.
  g.fillEllipse(eye, ey, 10, 1.4 + 6.3 * aperture, STRIPE, AA);
  if (aperture > .03) {
    g.fillEllipse(eye, ey, 8.2, 6.5 * aperture, 0x38f4cb, AA);
    g.fillEllipse(eye + dx, ey + dy * aperture, 5.1 - roar, 6.1 * aperture, STRIPE, AA);
    g.fillEllipse(eye + dx - 2, ey - 2.8 * aperture, 1.65, 1.65 * aperture, 0xffffff, AA);
    if (aperture > .65) g.fillCircle(eye + 4 + dx, ey + 2.3, .9, IVORY);
  }
  cut(STRIPE, 11,34 - blink * 4, 15,24 + blink * 5, 31,20 + blink * 6, 34,18 + blink * 7, 27,23 + blink * 5, 18,27 + blink * 5);
  // White cheek ruff wraps under the stripes and breaks into spikes.
  cut(cream, -1,58, 21,51, 34,54, 31,58, 51,57, 71,54, 61,60, 82,60, 60,74, 65,76, 37,85, -1,85);
  cut(STRIPE, 24,59, 39,53, 51,54, 39,57);
  cut(STRIPE, 34,65, 57,61, 72,56, 66,65, 54,68, 61,64, 43,69);
  cut(STRIPE, 21,77, 43,73, 56,69, 40,81, 22,84);
}

function muzzle(g, cx, cy, roar, lick, s) {
  const y = cy + 55, jaw = 3 + 15 * roar;
  g.fillEllipse(cx, y + 11, 24, jaw + 4, INK, AA);
  if (roar > .006) {
    g.fillEllipse(cx, y + 11 + jaw * .7, 12, roar * 8, 0xe93550, AA);
    g.fillEllipse(cx, y + 11 + jaw * .6, 7, roar * 3, 0xff9273, AA);
  }
  for (const d of [-1,1]) {
    const X = x => cx + d * x;
    if (roar > 0) g.fillPolygon([[X(11), y+8], [X(19), y+5], [X(15), y+8+15*roar]], IVORY, AA);
    g.fillEllipse(X(12), y + 3 - 2 * roar, 16, 10, IVORY, AA);
    for (let i = 0; i < 3; i++) {
      const w = i * 3;
      g.fillCircle(X(16 + w), y + 5 - w, 1, INK, AA);
      g.fillCircle(X(11 + w), y + 5 - w, .85, INK, AA);
      const wy = y + 18 - w * 2.5 + 1.3 * sin(TAU * s / 3 + i + d);
      g.thickLine(X(19+w), y+6-w, X(53+w), wy, 1.2, INK, AA);
      g.thickLine(X(19+w), y+5-w, X(53+w), wy-1, 1.1, IVORY, AA);
    }
    g.thickLine(cx, y+1, X(1), y+9, 2.8, INK, AA);
  }
  if (lick > .015) {
    const tx = cx + 5*lick + 2*lick*sin(s*TAU);
    g.thickLine(cx, y+11, tx, y+12-14*lick, 8*lick, 0xfb6571, AA);
    g.thickLine(cx+1, y+11, tx, y+15-14*lick, 1.2*lick, 0xcf354a, AA);
  }
  g.fillPolygon([[cx-14,y-5],[cx-7,y-9],[cx+7,y-9],[cx+14,y-5],[cx+6,y+2],[cx,y+5],[cx-6,y+2]], INK, AA);
  g.fillPolygon([[cx-11,y-5],[cx-6,y-8],[cx+8,y-7],[cx+11,y-5],[cx,y+2]], 0xfa5260, AA);
  g.thickLine(cx-5, y-6, cx+1, y-6, 1.6, 0xffc7a4, AA);
  for (const d of [-1,1]) g.fillEllipse(cx+d*8, y-3, 3.3, 1.8, INK, AA);
}

// A whole leaf covers the corresponding patch of coat at the cut.
// Its midrib flexes more at the tip. The flower rides the stem.
function lily(g, mirror, open, s, moon) {
  const X = x => mirror ? 160 - x : x;
  const wind = sin(s * TAU / 4 + (mirror ? 1 : 3)) * 2;
  const shift = 58 * open + wind;
  const pt = (x, y) => [X(x + shift * (1.2 - y * .006)), y];
  const front = mix(LEAF, 0x24588a, moon), back = mix(TEAL, 0x20254a, moon);
  const mid = mix(LIME, 0x77e6ea, moon);
  g.fillPolygon([pt(-54,94),pt(-74,-22),pt(-24,-12),pt(-4,12),pt(2,32),pt(4,63),pt(0,90)], back, AA);
  g.fillPolygon([pt(-34,88),pt(-45,-19),pt(-23,-9),pt(-7,14),pt(1,36),pt(1,67)], front, AA);
  g.stroke([pt(-46,-9),pt(-23,32),pt(-13,69),pt(-10,86)], 2, mid, AA);
  for (let i = 0; i < 5; i++) {
    const y = 18 + i * 11;
    const x = -23 + (y - 32) * .32;
    g.fillPolygon([pt(x,y),pt(x+13,y-17),pt(x,y+4)], back, AA);
    g.fillPolygon([pt(x,y),pt(x-28,y-7),pt(x,y+4)], back, AA);
  }
  g.fillPolygon([[X(-20),85], [X(2),58], [X(4+wind),45], [X(11+wind),71], [X(40+wind),80]], back, AA);
  g.fillPolygon([[X(-10),82], [X(11),72], [X(37+wind),68], [X(23),77], [X(14),85]], front, AA);
  const cx = X(8 + wind + open*17), cy = 69 - open*18 + sin(s*TAU/5)*1.5;
  for (let k = 0; k < 6; k++) {
    const a = k * TAU/6 + open + .08 * wind;
    const u = sin(a), v = cos(a);
    g.fillPolygon([[cx,cy], [cx+u*8-v*4,cy+v*8+u*4], [cx+u*14,cy+v*14],
      [cx+u*7+v*4,cy+v*7-u*4]], k%2 ? 0xf73558 : 0xff7642, AA);
    g.fillCircle(cx+u*4,cy+v*4,.9,INK);
  }
  g.fillCircle(cx, cy, 3, 0xffce43, AA);
}

export default {
  name: 'Tiger Lily',
  blurb: 'Read the cheek stripes from left to right. A tiger stalks a butterfly, ducks into the leaves and roars on the hour.',
  fps: 60,
  frame(g, {fields: f, night, lcd}) {
    const s = f.sec, t = s < 30 ? s : s - 60, d = Math.abs(t);
    const hour = (f.m + (t < 0 ? 1 : 0)) % 60 === 0;
    const midnight = hour && (f.h + (t < 0 ? 1 : 0)) % 24 === 0;
    const swish = ease.inOutQuad(progress(d, 1.16, .16));
    const roar = hour ? pulse(t, .08, midnight ? 2.25 : 1.47) : 0;
    const crouch = pulse(t, -.89, 1.04);
    const lick = pulse(s, 24.7, 1);
    const blink = Math.max(pulse(s%12, 4.6, .19), pulse(s%20, 8.8, .16), hour ? 0 : pulse(t, -.1, .6));
    const fur = mix(0xffac26, 0xd9f1fc, night), gold = mix(0xffcb54, 0xf6f6de, night);
    const rust = mix(0xf15b18, 0x76a1ca, night), cream = mix(0xffdf93, 0xa8c8dd, night);
    const wingX = 80 + 64 * sin(s*TAU/15) * cos(s*TAU/30);
    const wingY = 8 + 4 * sin(s*TAU/4);
    const dx = (wingX - 80) / 28, dy = -.7 + .6 * sin(s*TAU/4);
    const cx = 80 + dx*.78, cy = 1.1 * sin(s*TAU/5) + 4*crouch - 3*roar;
    lcd.backlight(1 - .69 * night);
    g.clear(mix(TEAL, 0x192240, night));
    for (const side of [-1,1]) {
      half(g, side, cx, cy, fur, gold, rust, cream, blink, dx, dy, s, roar);
      const moving = side === 1 || hour;
      if (!moving || d > .10) {
        const digits = side < 0 ? f.hh : f.mm;
        const x = cx + side*52.5 - 17.6;
        cheek(g, digits[0], x, cy + 24 + side, -side * .045, fur);
        cheek(g, digits[1], x+20, cy + 24 - side, -side * .045, fur);
      }
    }
    muzzle(g, cx, cy + .55 * sin(s*TAU/2), roar, lick, s);
    lily(g, false, hour ? swish : 0, s, night);
    lily(g, true, swish, s, night);
    // The insect traces two loops across the crown.
    const count = midnight ? ease.inOutQuad(progress(d, 4.2, 1.5)) : 0;
    for (let k = -3; k <= 3; k++) {
      if (k && !count) continue;
      const x = wingX + k * 17 * count, y = wingY + Math.abs(k) * (2 + 10 * swish) * count;
      const a = k ? count : 1, w = (4 + 2.5 * sin(s*TAU*3 + k))*a;
      for (const side of [-1,1]) {
        g.fillEllipse(x + w*side*.55, y - 1, w*.66, 3.1*a, INK, AA);
        g.fillEllipse(x + w*side*.6, y - 1, w*.48, 2.4*a, 0x63fff3, AA);
        g.fillCircle(x + side*w*.42, y + 2, 1.85*a, 0x3db2c3, AA);
      }
      g.thickLine(x, y-1.5*a, x, y+3*a, 1.5*a, INK, AA);
    }
  },
};
