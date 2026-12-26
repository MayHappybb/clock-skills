// Tide Landing. A little kinetic staircase between a hotel garden and the
// sea. The two brass-edged steps ride on vertical guides. The mint one
// sinks into the landing every minute, revealing the fanlight grille of the
// pink one. Once an hour both disappear and the view opens to the coast.
//
// x runs along a step, y down, z away up the flight. All the aggregate,
// brasswork and lettering are fixed to planes in this coordinate system.
// The camera moves and the palms cast a single shadow that folds across
// the front and top of each step.

import { TAU, cos, ease, mix, progress, rand, rng, sin } from '../js/kit.js';

const AA = { aa: true };
const LEFT = -108, RIGHT = 77, RUN = 53;
const BASE = 62;

// Geometric inlay on a 20-unit square. Broad bowls cut from discs and
// oblique, flat-sided uprights echo the hotel's arches and sunshades.
function ellipse(x, y, rx, ry, start = 0, end = TAU, n = 18) {
  const loop = [];
  for (let i = 0; i<=n; ++i) {
    const a = start + (end-start)*i/n;
    loop.push([x+rx*cos(a), y+ry*sin(a)]);
  }
  return loop;
}
const six = [
  [[9, 0], [15, 0], [10, 6], [13, 6], [17, 7], [19, 9.5], [20, 13], [19, 16], [16, 19], [11, 20], [7, 20], [3, 18], [1, 15], [1, 11], [3, 7]],
  ellipse(10.3, 12.9, 4, 3.2, 0, TAU, 11),
];
const NUMBERS = [
  [ellipse(10, 10, 10, 10), ellipse(10, 10, 4.45, 5.4, 0, TAU, 14)],
  [[[1, 5], [10, 0], [14, 0], [14, 20], [8, 20], [8, 6], [1, 10]]],
  [[...ellipse(9.5, 6.9, 9, 6.9, Math.PI, TAU, 11), [18.2, 9], [16, 11], [10, 15.4],
    [19.5, 15.4], [19.5, 20], [0.5, 20], [0.5, 16], [11.8, 8.5], [12.9, 7.1], [12, 5.2], [9.6, 4.4], [7.2, 5], [6, 7]]],
  [[[1, 0], [18, 0], [18, 3.6], [13, 8], [16, 9], [18.5, 11], [19, 13.5], [18, 16.4], [15, 19],
    [10, 20], [5, 19.5], [2, 17.5], [0, 14], [5.9, 14], [7.4, 15.7], [10, 16], [12.5, 15.2], [13.4, 13.2],
    [12.1, 11.5], [10, 11], [5, 11], [5, 8.3], [10.4, 4.5], [1, 4.5]]],
  [[[10, 0], [17, 0], [17, 11.8], [20, 11.8], [20, 16], [17, 16], [17, 20], [11.7, 20], [11.7, 16], [0, 16], [0, 12]],
    [[5.7, 11.8], [11.7, 4.7], [11.7, 11.8]]],
  [[[2, 0], [18.5, 0], [18.5, 4.45], [7, 4.45], [7, 7], [11, 6.5], [15, 7], [18.5, 9], [20, 12.5],
    [19.2, 15.6], [17, 18.2], [13, 20], [7, 20], [3, 18.5], [0.6, 15], [6.5, 15], [9, 16.1],
    [12, 15.8], [14, 14.2], [14, 12], [12, 10.6], [8.7, 10.6], [6.2, 11.7], [1, 11.7]]],
  six,
  [[[0.2, 0], [20, 0], [20, 3.6], [10, 20], [3.2, 20], [13.2, 4.5], [0.2, 4.5]]],
  [[[5.6, 9.4], [2.8, 7.6], [2, 4.9], [3.1, 2.5], [6.1, 0.7], [10, 0], [14, 0.7], [17, 2.6], [18, 5], [17, 7.5],
    [14.5, 9.4], [18.3, 11], [19.5, 14], [18.4, 17], [15, 19], [10, 20], [5, 19], [1.6, 17], [0.5, 14], [1.7, 11]],
    ellipse(10, 5.6, 3.1, 2.2, 0, TAU, 10), ellipse(10, 14, 3.9, 2.5, 0, TAU, 12)],
  six.map(p => p.map(([x, y]) => [20-x, 20-y])),
];

function camera(g, yaw, horizon, center, focal) {
  const c = cos(yaw), s = sin(yaw);
  let vertices = 0;
  function point(x, y, z) {
    ++vertices;
    const k = focal / (175 + x*s + z*c);
    return [center+(x*c-z*s)*k, horizon+y*k];
  }
  // Conservative extra cost of the fixed-point dot products and divide.
  point.charge = () => { g.cost.box += vertices*30; };
  return point;
}

// Polished shards and grains. The shapes and their hues are chosen
// once, so each glint stays attached during a camera move or a descent.
function aggregate(seed, count, depth) {
  const r = rng(seed), chips = [];
  for (let i = 0; i<count; ++i) {
    const x = LEFT+2 + r()*(RIGHT-LEFT-4), y = 1 + r()*(depth-2);
    const w = 1.12 + r()*2.3, h = 0.76 + r()*1.85;
    const tint = Math.floor(r()*6);
    const points = i%3===0
      ? [[x-w, y+0.1], [x+w*0.3, y-h], [x+w, y+0.8*h]]
      : [[x-w, y-0.45*h], [x+w*0.15, y-h], [x+w, y+h*0.15], [x+0.4*w, y+h]];
    chips.push({ x, y, points, tint, grain: i%2===1 });
  }
  return chips;
}
const QUARRY = [aggregate(5, 215, 27), aggregate(1, 205, 27), aggregate(7, 135, RUN)];

function specks(g, surface, chips, colours, limit = RUN, slot = -1) {
  for (const {x, y, points, tint, grain} of chips) {
    if (y>limit-0.4) continue;
    // A small amount of plain binder at each inlay helps the bronze
    // edge read when the camera is a long way off the normal.
    const behind = slot===1 ? x>-12 && x<47 : slot===0 && x>-56 && x<0;
    if (behind && y>2 && y<25 && (tint===1 || (!grain && tint===2))) continue;
    const [u, v] = surface(x, y);
    if (u < -4 || u>164 || v < -5 || v>85) continue;
    if (grain) g.fillEllipse(u, v, 1.15, 0.8, colours[tint], AA);
    else {
      const fragment = cut(cut(points, 1, limit, -1), 1, 0, 1);
      if (fragment.length>2) g.fillPolygon(fragment.map(([x, y]) => surface(x, y)), colours[tint], AA);
    }
  }
}

// Clip a polygon (in a surface's local coordinates) against an
// interval. Shadow tips can slide across a tread and down the next riser.
function cut(points, axis, at, sign) {
  const out = [];
  for (let i = 0, j = points.length-1; i<points.length; j = i++) {
    const a = points[j], b = points[i];
    const p = (a[axis]-at)*sign, q = (b[axis]-at)*sign;
    if ((p<0)!==(q<0)) {
      const t = p/(p-q);
      out.push([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]);
    }
    if (q>=0) out.push(b);
  }
  return out;
}

function shade(g, surface, shadow, toLocal, length, strength) {
  for (const leaf of shadow) {
    let poly = leaf.map(([x, y]) => toLocal(x, y));
    poly = cut(poly, 1, 0, 1);
    poly = cut(poly, 1, length, -1);
    poly = cut(poly, 0, LEFT, 1);
    poly = cut(poly, 0, RIGHT, -1);
    if (poly.length>2) g.fillPolygon(poly.map(([x, y]) => surface(x, y)), 0x272340, { ...AA, a: strength });
  }
}

function fan(t) {
  const leaves = [];
  const wind = 6.5*sin(t*TAU/5) + 3.6*sin(t*TAU/3);
  for (let i = 0; i<11; ++i) {
    const k = i/10, x = 46-106*k+wind*k, y = 18+13*k*k+wind*0.28;
    const wobble = 3*sin(t*TAU/4+0.65*i);
    const reach = 21-7*k+wobble;
    leaves.push([[x+2, y], [x+1, y+6], [x-7, y+reach*0.77], [x-16-7*k, y+reach],
      [x-11, y+reach*0.54], [x-5, y+5], [x-4, y]]);
    leaves.push([[x, y+2], [x-14, y+1], [x-31+wobble, y-11], [x-10, y-4]]);
  }
  leaves.push([[52, 16+wind*0.28], [3+wind*0.45, 19+wind*0.28], [-61+wind, 30+wind*0.28],
    [-80+wind, 36+wind*0.28], [-61+wind, 32+wind*0.28], [3+wind*0.45, 22+wind*0.28], [52, 19+wind*0.28]]);
  return leaves;
}

const INLAY = [0x092d42, 0xfff7d9];
function numbers(g, plane, str, minute, slab, night, limit) {
  const scale = minute ? 1.23 : 1.06;
  const body = minute ? INLAY[1] : mix(INLAY[0], 0x10152b, night);
  const bevel = minute ? 0x0d3142 : 0xffdb84;
  for (let j = 0; j<2; ++j) {
    const mid = minute ? 2+30*j : -42+27*j;
    function lay(loop, dx, dy, colour) {
      const boundary = cut(loop, 1, limit-4-dy, -1);
      if (boundary.length<3) return;
      g.fillPolygon(boundary.map(([x, y]) => plane(mid+scale*(x-10)+dx, 4+y+dy)), colour, AA);
    }
    const [outside, ...holes] = NUMBERS[str[j]];
    lay(outside, -0.72, -0.8, bevel);
    lay(outside, 0, 0, body);
    for (const hole of holes) {
      lay(hole, 0.5, 0.45, bevel);
      lay(hole, 0, 0, slab);
    }
  }
}

function tread(g, P, y, z, shadow, night, i) {
  // The back and front lips share coordinates with the adjacent risers.
  const top = (x, d) => P(x, y, z+RUN-d);
  const floor = mix(i===2 ? 0xffdfab : 0xffefce, 0x968eab, night);
  const stone = [[LEFT, 0], [RIGHT, 0], [RIGHT, RUN], [LEFT, RUN]];
  g.fillPolygon(stone.map(([x, d]) => top(x, d)), floor);
  specks(g, top, QUARRY[2], [0xce9971, 0xffe790, 0xd36c53, 0xb75d4f, 0x819c97, 0xf5ce88]
    .map(c => mix(c, floor, 0.43)));
  g.thickLine(...top(LEFT, 0), ...top(RIGHT, 0), 1.1, 0x622d31, { ...AA, a: 0.48 });
  shade(g, top, shadow, (u, v) => {
    const w = (v-y)/0.44;
    return [u+w*1.2, z+RUN-w];
  }, RUN, 0.25);
}

function riser(g, P, y, z, bottom, shadow, minute, f, night) {
  if (bottom<=y+0.015) return;
  const plane = (x, v) => P(x, y+v, z);
  const panel = (a, b, c, opacity = 1) => g.fillPolygon([plane(LEFT, a), plane(RIGHT, a), plane(RIGHT, b), plane(LEFT, b)], c, {a: opacity});
  const slab = minute ? mix(f.m%2 ? 0x298782 : 0x267f84, 0x164564, night)
    : mix(f.h%2 ? 0xf3b39a : 0xf1af91, 0xcda29d, night);
  const texture = minute ? [0x8acac5, 0xf6dca9, 0xba6042, 0x124356, 0x2c6372, 0x9fb594]
    : [0xffefc2, 0xb94e37, 0x367979, 0xd8674e, 0xed864c, 0xbfa090];
  if (bottom>y+27) {
    // A bronze fanlight grille behind the retracting mint step.
    panel(27, bottom-y, 0x15485b);
    for (let x = LEFT+5; x<RIGHT-8; x+=24) {
      const arch = ellipse(x, 44, 11.3, 14, Math.PI, TAU, 12);
      const segment = cut(cut([...arch, [x+11.3, 54], [x-11.3, 54]], 1, bottom-y, -1), 0, RIGHT, -1);
      if (segment.length>2) g.fillPolygon(segment.map(([u, v]) => plane(u, v)), 0x0f2e43, AA);
      for (let n = -2; n<=2; ++n) {
        const y0 = 41-2.1*(4-n*n);
        if (y0>=bottom-y) continue;
        const u = progress(bottom-y, y0, 54);
        g.thickLine(...plane(x+n*4.5, y0), ...plane(x+n*4.5*(1-u), y0+(54-y0)*u), 1.15, 0xe0a55a, AA);
      }
    }
    g.thickLine(...plane(LEFT, 27), ...plane(RIGHT, 27), 1.3, 0x833929, AA);
  }
  const height = Math.min(27, bottom-y);
  panel(0, height, slab);
  const block = minute ? f.m : f.h;
  specks(g, plane, QUARRY[minute ? block%2 : (block+1)%2], texture.map(c => mix(c, slab, 0.12+0.22*night)), height, +minute);
  numbers(g, plane, minute ? f.mm : f.hh, minute, slab, night, height);
  panel(0, Math.min(3, height), 0x512c36, 0.22);
  if (height>25.7) panel(25.7, height, 0x341325, 0.15);
  g.thickLine(...plane(LEFT, 0.5), ...plane(RIGHT, 0.5), 2.35, 0x974525, AA);
  g.thickLine(...plane(LEFT, 0), ...plane(RIGHT, 0), 1.05, 0xffdd8a, AA);
  shade(g, plane, shadow, (u, v) => [u+z*1.2, v-z*0.44-y], height, 0.265);
}

// Behind the steps a little resort, most of it only glimpsed once an hour.
function bay(g, t, night, pan) {
  const tint = (day, dark) => mix(day, dark, night);
  g.gradient(0, 0, 160, 27, [tint(0x55c6d0, 0x212342), tint(0xc2ead5, 0x77396a)]);
  const sx = 130+pan*0.6;
  if (night>0.03) {
    for (let i = 0; i<23; ++i) {
      const bright = 0.5 + 0.45*sin(TAU*t/3 + i*2.23);
      g.fillCircle(155*rand(i, 2)+pan, 22*rand(i, 5), 0.8, 0xffffd5, { ...AA, a: night*bright });
    }
  }
  g.fillCircle(sx, 12, 8.35, tint(0xffc745, 0xfff5c8), AA);
  g.fillCircle(sx-3, 10, 7, 0x472f5a, {...AA, a: night});
  for (let i = 0; i<4; ++i) {
    const x = (48*i + t*3.2)%192 - 26;
    const y = 4+(i%3)*4;
    g.thickLine(x, y, x+15, y, 2, tint(0xfff8df, 0x9780aa), {...AA, a: 0.62});
  }
  g.fillPolygon([[0, 23], [24, 12], [59, 23], [77, 17], [82, 18], [92, 15], [120, 25], [160, 17], [160, 29], [0, 29]], tint(0x599ba4, 0x222246));
  g.gradient(0, 25, 160, 55, [tint(0x158b9e, 0x172241), tint(0x4dbdaa, 0x222557)]);
  for (let i = 0; i<56; ++i) {
    const y = 26+rand(i, 6)*21;
    const x = 173*rand(i, 4)-7 + 3*sin(TAU*t/5+i);
    g.hline(x, y, 3+rand(i)*6, tint(0xfff0c6, 0xa2789e), {a: 0.3+0.2*sin(TAU*t/3+i)});
  }
  // White sails, moving independently of the camera.
  const boat = (t*3.2+107)%192-16;
  const hull = 33+0.8*sin(TAU*t/2.5);
  g.fillPolygon([[boat-6, hull], [boat+7, hull], [boat+4, hull+2], [boat-5, hull+2]], 0x752e32);
  g.fillPolygon([[boat, hull-10], [boat-5, hull-1], [boat, hull-1]], tint(0xfff6d9, 0xffc479), AA);
  g.fillPolygon([[boat+1, hull-7], [boat+6, hull-1], [boat+1, hull-1]], 0xff8460, AA);

  for (let i = 0; i<15; ++i) {
    const x = i*11-6+pan, y = 29+8*rand(i, 13)+i*0.65;
    const wall = tint(i%3 ? 0xf1c495 : 0xffe8cc, 0x684466);
    const shadow = tint(0xd1745d, 0x3c294f);
    g.fillRect(x, y, 14, 31, wall);
    g.fillRect(x, y, 3, 31, shadow);
    g.fillRect(x, y-1, 14, 2, tint(0xd95742, 0x9a4662));
    for (let k = 0; k<2; ++k) {
      g.fillRoundRect(x+5+4*k, y+3, 2.6, 5, 1.3, tint(0x316675, 0xffbb67));
    }
  }
  g.fillRect(0, 53, 160, 27, tint(0x993e38, 0x352448));
}

// The birds crest the headland just as the top landing drops away.
function birds(g, dt, night) {
  if (Math.abs(dt) > 2.8) return;
  for (const [delay, alt, w] of [[0, 14, 6], [0.5, 9, 4], [0.82, 16, 3.5]]) {
    const x = 80+(dt-delay)*50;
    const y = alt+2.3*sin(dt*3);
    const wing = w*0.55*sin(TAU*(dt+delay)*1.6);
    const ink = mix(0x135363, 0xc7bfd0, night);
    g.stroke([[x-w, y-wing], [x-w*0.4, y-1.5-wing*0.5], [x, y+1]], 1.18, ink, AA);
    g.stroke([[x, y+1], [x+w*0.4, y-1-wing*0.5], [x+w, y-wing]], 1.18, ink, AA);
  }
}

function rail(g, P, night, lower) {
  const at = (y, z) => P(70, y, z);
  const iron = mix(0x133945, 0x142235, night);
  for (const [bottom, z, top] of [[lower, 17, -14], [lower, -22, 8], [62, -70, 35]]) {
    const a = at(bottom, z), b = at(top, z);
    const post = z>0 ? 2.2 : 3.1;
    g.thickLine(...P(51, bottom, z), ...a, 1.5, 0x4d3544, {...AA, a: 0.34});
    g.fillEllipse(a[0], a[1], 4.4, 1.35, iron, AA);
    g.thickLine(...a, ...b, post, iron, AA);
    g.thickLine(a[0]-0.6, a[1]-0.75, b[0]-0.6, b[1], 0.88, 0xf9b668, AA);
    g.fillCircle(...b, 3.4, 0x8c4d2b, AA);
    g.fillCircle(b[0]-0.52, b[1]-0.8, 2.47, 0xffbc58, AA);
    g.fillCircle(b[0]-1, b[1]-1.7, 1.22, 0xffef9b, AA);
  }
  const back = at(-16.75, 22), tip = at(35, -70);
  g.thickLine(...back, ...tip, 3.55, 0x723021, AA);
  g.thickLine(back[0], back[1]-1, tip[0], tip[1]-1, 2.3, 0xe69136, AA);
  g.thickLine(back[0], back[1]-2, tip[0], tip[1]-2, 0.81, 0xffda72, AA);
}

function plant(g, t, night, pan) {
  const base = [9+pan, 90], stem = mix(0x114739, 0x0b2531, night);
  const foliage = [0x288e5c, 0x80b653, 0x278463, 0x56a745, 0x148065, 0x538734];
  const tips = [[-13, 35], [2, 37], [22, 44], [37, 55], [52, 70], [26, 62]];
  for (let i = 0; i<tips.length; ++i) {
    const [tx, ty] = tips[i];
    const x = tx+2.9*sin(TAU*t/4+0.34*i)+pan;
    const y = ty+2.1*sin(TAU*t/3+i);
    const dx = x-base[0], dy = y-base[1];
    const p = (u, v) => [base[0]+u*dx-v*dy, base[1]+u*dy+v*dx];
    const leaf = [p(0, 0), p(0.42, -0.14), p(0.74, -0.13), p(1, 0), p(0.74, 0.14), p(0.51, 0.16)];
    g.fillPolygon(leaf, stem, AA);
    g.fillPolygon([p(0, 0), p(0.42, -0.14), p(0.74, -0.13), p(1, 0)], mix(foliage[i], 0x154353, night), AA);
    g.thickLine(...p(0.2, 0), ...p(0.86, -0.02), 0.83, mix(0xbbd667, 0x437a78, night), AA);
  }
}

export default {
  name: 'Tide Landing',
  blurb: 'Read hours on the pink terrazzo step and minutes on the mint one. The mint step sinks to change its inlay, and both sink on the hour to reveal the bay.',
  fps: 30,
  frame(g, ctx) {
    const { fields: f, night } = ctx;
    const t = f.sec, dt = t>30 ? t-60 : t, age = Math.abs(dt);
    const hour = dt<0 ? f.m===59 : f.m===0;
    const dip = ease.inOutQuad(progress(age, hour ? 2.55 : 1.46, hour ? 0.85 : 0.13));
    const fall = hour ? ease.inOutQuad(progress(age, 2.1, 0.3)) : 0;
    const pan = 2.2*sin(t*TAU/12) + 1.4*sin(t*TAU/5);
    const yaw = 42 + 2.8*sin(t*TAU/15) + 3*dip + 6*fall;
    const P = camera(g, yaw*TAU/360, 0.8*sin(t*TAU/6), 80+pan, 190+3*cos(t*TAU/10));
    const shadow = fan(t);
    // Both inlays are below the lip before the top of the hour. Their
    // replacements only become visible as the steps rise again.
    const upper = 8 + 54*fall, lower = 35 + 27*dip;
    ctx.lcd.backlight(1-0.64*night);

    bay(g, t, night, pan);
    if (hour) birds(g, dt, night);
    tread(g, P, upper, 26.5, shadow, night, 0);
    riser(g, P, upper, 26.5, lower, shadow, false, f, night);
    tread(g, P, lower, -26.5, shadow, night, 1);
    riser(g, P, lower, -26.5, BASE, shadow, true, f, night);
    tread(g, P, BASE, -79.5, shadow, night, 2);
    rail(g, P, night, lower);
    plant(g, t, night, pan);
    P.charge();
  },
};
