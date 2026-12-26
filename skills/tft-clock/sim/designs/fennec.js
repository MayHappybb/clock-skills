// Pin drop. Two enormous swivelling ears, a cub and a particularly bold moth.
// The cream patches are single tapered cuts with little almond-shaped holes.
// A whole ear rolls about its long axis. Only its inner surface knows the
// time, and that surface is hidden before either number is allowed to change.

import { clamp, cos, lerp, mix, progress, rand, sin, TAU } from '../js/kit.js';

const AA = { aa: true };
const ink = 0x26132a, coffee = 0x522039, amber = 0xf49137;
const light = 0xffffdd, cream = 0xffeab1, clay = 0xc85230;
const wave = (t, period, phase = 0) => sin(TAU * (t / period + phase));
function ramp(t, a, b) {
  const v = progress(t, a, b);
  return v * v * (3 - 2 * v);
}
const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));

// Cel painter. Each sloping edge contributes the area on its right to a
// scanline. Store differences, so spans between edges cost just one add per
// pixel. This gives fractional coverage even for a whisker or a moving tuft.
// Only one row of scratch and the current path's edges need RAM. On an MCU
// use fixed-point slopes. Charge setup, each edge step and the span work.
function painter(g) {
  const area = new Float32Array(161);
  return (points, top, bottom = top, opacity = 1) => {
    if (opacity <= 0) return;
    const edges = [];
    let minY = 1000, maxY = -1000;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      let [x0, y0] = points[j], [x1, y1] = points[i];
      if (y0 === y1) continue;
      const sign = y0 < y1 ? 1 : -1;
      if (sign < 0) { [x0, x1] = [x1, x0]; [y0, y1] = [y1, y0]; }
      if (y0 < minY) minY = y0;
      if (y1 > maxY) maxY = y1;
      edges.push({ x0, y0, y1, slope: (x1 - x0) / (y1 - y0), sign });
    }
    edges.sort((a, b) => a.y0 - b.y0);
    g.cost.calls += 1 + edges.length;
    const active = [];
    let next = 0;
    for (let y = Math.max(0, Math.floor(minY)); y < maxY && y < 80; y++) {
      while (next < edges.length && edges[next].y0 < y + 1) active.push(edges[next++]);
      let lo = 160, hi = 0;
      for (let i = active.length - 1; i >= 0; i--) {
        const e = active[i];
        if (e.y1 <= y) { active[i] = active[active.length - 1]; active.pop(); continue; }
        const a = e.y0 > y ? e.y0 : y, b = e.y1 < y + 1 ? e.y1 : y + 1;
        const h = (b - a) * e.sign;
        let l = e.x0 + e.slope * (a - e.y0), r = e.x0 + e.slope * (b - e.y0);
        if (l > r) [l, r] = [r, l];
        if (l >= 160) { hi = 160; continue; }
        const first = l < 0 ? 0 : l | 0, last = r < 0 ? 0 : r >= 160 ? 159 : r | 0;
        if (first < lo) lo = first;
        if (last + 1 > hi) hi = last + 1;
        // Split a shallow edge at pixel boundaries. Its mean x within a
        // strip gives the two adjacent first differences exactly.
        if (r <= 0) { area[0] += h; continue; }
        if (l < 0) area[0] -= h * l / (r - l);
        const factor = r > l ? h / (r - l) : 0;
        for (let k = first; k <= last; k++) {
          const p = l > k ? l : k, q = r < k + 1 ? r : k + 1;
          const dh = r === l ? h : (q - p) * factor;
          const right = dh * ((p + q) * 0.5 - k);
          area[k] += dh - right;
          area[k + 1] += right;
        }
        g.cost.edge += last + 1 - first;
      }
      if (lo >= hi) continue;
      const colour = top === bottom ? top : mix(top, bottom, (y + 0.5 - minY) / (maxY - minY));
      let winding = 0;
      for (let x = lo; x < hi; x++) {
        winding += area[x];
        const alpha = (winding < 0 ? -winding : winding) * opacity;
        if (alpha > 0.002) g.put(x, y, colour, alpha > 0.998 ? 1 : alpha);
      }
      area.fill(0, lo, hi + 1);
      g.cost.box += 3 * (hi - lo);
    }
  };
}

// All ten silhouettes fit 14 by 22. The one has a flying forelock,
// the four an open foot. Holes are separate pieces of the inner membrane.
const patches = [
  [[2,3,8,0,12,1.5,14,7,13,16,10,21,5,22,1,19,0,13],
   [6.6,5,9.2,4.2,9.5,10,7.8,17,5.4,18,4.7,12]],
  [[0,5.8,8.5,0,11,1,8.4,17,13,16.5,12.3,20.5,0.5,22,2,18,3.9,17.6,5.6,6.8,0.8,10]],
  [[0,7,2.4,2,7.6,0,12.3,1.1,14,5,12.8,10,5.3,17.3,13.8,16,12.6,21,0.4,22,0.5,17,8.2,9,9.5,6.2,8.5,4,6.5,4.2,3.7,8.2]],
  [[0.7,6,2,1.8,9.7,0,13.8,1.4,13,5,8.5,9,12.8,11,13.3,15,11.2,19.8,6,22,1.2,21,0,16.4,5.8,18,8.4,16.5,8.5,13.5,3.2,11.8,3.4,9,8.2,4.4]],
  [[6.3,0.7,10.5,0,4.2,12.1,8,11.7,9.8,6,13,4.9,12,11.2,14.4,11,13.6,15,11.6,15.3,10.5,21.2,6,22,7.2,15.6,0,16.7,0.1,12.6]],
  [[3.3,1.4,13.2,0.65,12.9,4.6,6.4,5.1,5.6,8.1,10.2,7.8,13.6,11.1,13.2,16.7,10.1,20.6,5.5,22,1.2,20.9,0,16.2,5.2,18,8.2,16.9,9,14,7.8,11.9,0.7,12.7]],
  [[8.9,1,12.7,0.8,7.2,5.5,5.1,9,10.5,8,13.7,11.9,13,17,10,20.8,5.8,22,1,19.6,0.2,13,2.4,6.7],
   [4.8,13.1,8.2,11.8,9.5,13.9,8.3,17.3,5.8,18,4.5,16]],
  [[0,6.8,1.7,1.8,12.9,0.8,12.9,5.1,9.4,11,5.5,21.1,0,22,4.7,11.4,9,5.1]],
  [[3.2,9.9,1.1,6.4,2.7,2.5,7.5,0,12.1,1.2,14,5.2,12.1,9.2,10.7,10.3,13.6,13.8,12.6,18.5,8.7,21.3,4,22,0.1,19,0.1,14.1],
   [5.1,5.8,7.6,3.5,9.8,4.7,9.2,7.5,6.9,9,5,7.2],
   [4.3,14.6,6.9,12.3,9.2,14.4,8.9,17.1,5.7,18.3,4.3,17.2]],
  [[0,7,2.5,2.5,7.8,0,12.2,1.1,14,5.1,13.6,10,11.5,15.7,5.2,21.8,0.2,22,6.1,16,8.1,12.6,4.1,13.6,0.2,11.2],
   [4.4,7.1,5.8,4.5,8.6,4,9.6,6.1,8.8,8.7,6.1,10,4.4,9.1]],
];
function mapPath(path, at) {
  const p = [];
  for (let i = 0; i < path.length; i += 2) p.push(at(path[i], path[i + 1]));
  return p;
}

// The two shells share geometry. Mirror the pinna but unmirror the
// lettering, and lean the baseline to fit the natural flare of the ear.
function ear(paint, side, number, t, fold, lag, dx, dy, night) {
  const twitch = pulse((t + (side > 0 ? 0.5 : 3.25)) % 8, 0.2, 0.34, 0.4, 0.8);
  const theta = -0.03 - 0.028 * wave(t, 6, 0.17 * side) - 0.09 * twitch - 0.59 * fold + lag;
  const sn = sin(theta), cs = cos(theta);
  const surface = cos(fold * 2.67 + 0.16 * wave(t, 5) + 0.21 * twitch);
  const width = 0.11 + 0.89 * Math.abs(surface);
  // Project onto the long cartilage and its perpendicular, then hinge.
  function at(x, y) {
    const u = 0.8 * (x - 55) + 0.6 * (y - 47);
    const v = (0.6 * (x - 55) - 0.8 * (y - 47)) * width;
    const a = 0.8 * u + 0.6 * v, b = 0.6 * u - 0.8 * v;
    return [80 + dx - side * (-25 + cs * a - sn * b), 47 + dy + sn * a + cs * b];
  }
  const tuft = (p, c, b = c, a = 1) => paint(mapPath(p, at), c, b, a);
  tuft([61,49,59,33,55,23,49,16,42,11,31,6,20,3,10,2.1,6.3,3.2,4.4,7.2,4.7,22,7,35,11,45,17,52,28,57,39,59,50,57],
    0xffedab, clay);
  tuft([60,47,55,26,51,20,42,13,30,8,19,5.6,9,4,6,6,6.4,21,8.3,34,12,44,18,50,28,55,42,57],
    0xffbe56, 0xe4642d);
  const facing = ramp(Math.abs(surface), 0, 0.25);
  if (surface <= 0) {
    tuft([6.1,7,10.2,4.2,21,6.2,34,11,23,10,32,16,17,12,12,20,8,15], coffee, clay, facing);
    tuft([12,22,22,37,18,28,40,48,26,42,30,48,19,41], 0xffcf76, 0xffcf76, facing);
    return;
  }
  const inside = mix(0x6a2038, 0x492251, night);
  tuft([55,44,51,24,45,17.4,33,11.9,22,8.5,12,7.5,9.7,9.5,9.3,17,10,30,12.5,39,18,46,26,50.5,40,54],
    inside, 0xc74b40, facing);
  tuft([53,38,45,19,34,13,17,10,10.3,10,12,17,14.5,14,27,16,39,21],
    coffee, inside, facing);
  tuft([9.3,9,8,17,9.3,27,11.4,38,11,28,13,30,11,16,13,17,12.4,10], 0xffda87, amber, facing);
  if (surface > 0.18) {
    const alpha = ramp(surface, 0.18, 0.58);
    for (let i = 0; i < 2; i++) {
      const cx = (i - 0.5) * 16.1 * -side;
      const mark = (x, y) => {
        const u = cx - side * (x - 7) * 0.968, v = (y - 11) * 0.962;
        return at(30.9 + u * 0.971 - v * 0.237, 30.1 + v * 0.971 + u * 0.237);
      };
      const [cut, ...holes] = patches[Number(number[i])];
      paint(mapPath(cut, mark), 0xffeba2, light, alpha);
      for (const hole of holes) paint(mapPath(hole, mark), inside, 0x9e3344, alpha);
    }
  }
  tuft([52,47,46,42,48,47,39,45.5,42,49,30,45,34,49,23,45,28,51,42,56,54,55], 0xffe399, amber, facing);
  tuft([29,50,40,54,39,51,47,54,48,52,56,57,40,58], cream, cream, facing);
}

function desert(g, paint, t, night) {
  const tone = (sun, moon) => mix(sun, moon, night);
  g.gradient(0, 0, 160, 54, [tone(0x066d88, 0x160f3f), tone(0x50cad0, 0x29487e), tone(0xffd17e, 0xef7772)]);
  // A low white sun and streaks of hot air behind the moth's flight path.
  const skyX = 69 + 10 * wave(t, 120);
  g.fillCircle(skyX, 20, 10.5, light, { aa: true, a: 0.19 });
  g.fillCircle(skyX, 20, 8.1, tone(0xffefac, 0xcff3ff), AA);
  if (night) g.fillCircle(skyX + 3.3, 17, 7.8, 0x243774, { aa: true, a: night });
  for (let i = 0; i < 12; i++) {
    const x = -24 + ((t / 24 * 205 + rand(i, 3) * 205) % 205);
    const y = 10 + rand(i, 5) * 32;
    g.thickLine(x, y, x + 6 + rand(i) * 16, y, 0.9 + rand(i, 2), light, { aa: true, a: 0.18 + 0.26 * rand(i, 1) });
  }
  for (let i = 0; i < 13; i++) {
    const x = 37 + 86 * rand(i, 4), y = 1.6 + 23 * rand(i, 7);
    const s = 0.6 + 0.4 * wave(t, 3, i * 0.61);
    g.fillCircle(x, y, 0.3 + s * 0.6, light, { aa: true, a: 0.42 + 0.5 * night });
  }
  // Long crescent slip faces migrate under moving patches of shadow.
  const dx = 6 * wave(t, 12);
  paint([[0,35],[12,40],[56,54],[95,43],[114,47],[150,38],[160,34],[160,81],[0,81]],
    tone(0xffbd6b, 0xd36b75), tone(0xf66c35, 0x63285e));
  paint([[0,35],[9,45],[18 + dx,51],[59,64],[0,58]], tone(0xd54a30, 0x5a215a));
  paint([[160,34],[155,45],[142 + dx,54],[112,62],[160,58]], tone(0xb53936, 0x451e5c));
  g.gradient(0, 57, 160, 23, [tone(0xe15a2b, 0xae4c78), tone(0xffbc50, 0x692460)]);
  paint([[0,48],[13,53],[35,60],[56,63],[83,61],[123,57],[160,46],[160,65],[0,66]],
    tone(0xfc8635, 0x992d66), tone(0xffbd55, 0xcf7363));
  paint([[0,48],[14,58],[34 + dx,63],[50,67],[12,65],[0,63]], tone(0xcc4027, 0x522551));
  for (let i = 0; i < 30; i++) {
    const x = ((rand(i, 1) * 166 + t * 166 / (8 + 2 * (i % 3))) % 166) - 3;
    const y = 52 + 25 * rand(i, 3) + 1.3 * wave(t, 3, i * 0.74);
    g.fillEllipse(x, y, 0.55 + 1.4 * rand(i), 0.43, light, { aa: true, a: 0.63 });
  }
}

// A small part of the black-tipped brush curls out from behind the cheek.
// Sand shadows stay down on the ground when the brush flicks up.
function brush(g, paint, t, spring) {
  const flex = 2 * wave(t, 4, 0.63) + 2 * wave(t, 10) - 8 * spring;
  const tail = (p, c, b = c) => paint(mapPath(p, (x, y) =>
    [x + 0.45 * flex * (x - 116) / 40, y + flex * (x - 103) / 53]), c, b);
  g.fillEllipse(121, 73, 38, 4, coffee, { aa: true, a: 0.6 });
  tail([95,75,97,61,111,56,123,55,136,58,146,58,154,54,157,50,156,58,150,67,139,73,120,76], 0xffb433, 0xea5328);
  tail([121,62,138,59,149,57,154,51,156,46,158,52,157,60,151,67,144,71,130,74,136,70,123,70,132,65], 0x75303a, ink);
  tail([124,57,134,58,146,58,136,61,127,61,136,65,116,63], 0xffef9b, amber);
  tail([152,59,155,55,152,64,143,67], 0xb64632);
}

function eyes(g, paint, x, y, side, open, look, lift, wink) {
  const lid = Math.max(0.04, open);
  // Ivory above and a dark triangular flare at the outer corner.
  const px = x + look, py = y - 1.05 * lift;
  const mark = (p, c) => paint(mapPath(p, (u, v) => [x + side * u, y + v * lid]), c);
  mark([-6,1,-5,-5,0,-8,5,-7,10,-8,6,-3,8,2,4,6,0,8,-5,6], 0xffeda5);
  mark([-6,0,-5,-4,0,-6.8,6,-5,9.4,-6.8,7.8,0,5,5,0,7,-4,5], ink);
  if (open > 0.11) {
    g.fillEllipse(x, y, 6.2, 6.7 * lid, ink, AA);
    g.fillEllipse(px, py + lid * 0.9, 5.1, 5.6 * lid, 0x185366, AA);
    g.fillEllipse(px, py + lid * 2.55, 4.1, 3.2 * lid, 0x3ea9a4, AA);
    g.fillEllipse(px, py - lid * 0.35, 4.3, 5.3 * lid, 0x120e24, AA);
    g.fillEllipse(px - 1.65, py - lid * 2.7, 1.97, 1.89 * lid, 0xfffff8, AA);
    g.fillEllipse(px + 1.9, py + lid * 1.8, 0.95, 0.97 * lid, cream, AA);
  }
  if (open < 0.3) {
    const bend = (1 - open) * (wink > 0.1 ? -1 : 1);
    g.stroke([[x - side * 5.1,y],[x + side * 1,y + 1.6 * bend],[x + side * 6.8,y - 0.6]],
      1.95, ink, { aa: true, a: 1 - ramp(open, 0.11, 0.3) });
  }
}

function cub(g, paint, t, x, y, look, lift, blink, wink, spring, night) {
  const tuft = (p, c, bottom = c) => paint(mapPath(p, (u, v) => [x + u, y + v]), c, bottom);
  // Shoulders, the small peak of the ruff, then the rounded skull.
  g.fillEllipse(x, y + 27, 25, 17, clay, AA);
  tuft([-21,21,-9,16,9,16,21,22,4,34,-8,30], 0x743036, 0xef7838);
  const cheek = mix(cream, 0xffc6ae, 0.4 * night);
  tuft([-29,0,-27,-10,-21,-18,-14,-22,-6,-23,-10,-27,-1,-25,-3,-29,6,-24,13,-23,21,-18,27,-11,29,-3,32,6,22,14,10,18,0,21,-13,18,-25,11,-31,4],
    mix(0xffda76, 0xffbb79, night), 0xf07b2f);
  tuft([-24,-14,-14,-22,-4,-23,-10,-27,-1,-25,-3,-29,5,-23,10,-23,0,-21,3,-19,-11,-20,-19,-17], 0xffefac, 0xffbf54);
  tuft([-6,-18,-1,-16,3,-19,0,-12], 0xe7832d);
  tuft([-2,-17,4,-18,7,-20,4,-16], light);
  tuft([-33,4,-30,-2,-34,-6,-27,-5,-28,-9,-22,-5,-11,4,-1,7,11,4,22,-5,29,-10,27,-5,34,-6,30,-1,34,4,26,6,31,9,20,10,23,14,13,16,6,20,0,21,-11,18,-17,14,-23,14,-21,11,-31,9,-25,6],
    light, cheek);
  // Broad V over the forehead sweeps down into black tear marks.
  for (const side of [-1,1]) {
    const wing = (p, c, bottom = c) => paint(mapPath(p, (u, v) => [x + side * u, y + v]), c, bottom);
    wing([24,-14,27,-10,23,-10,24,-9,18,-7,9,0,5,6,7,-4,16,-12], 0xee8234, 0xba4030);
    wing([8,-8,10,-14 - 1.4 * lift,16,-15 - lift,18,-12.7,13,-12,10,-9], light);
    wing([9,-2,11,3,4,8,5,3], coffee);
    const open = 1 - Math.max(blink, side > 0 ? wink : 0.25 * wink);
    eyes(g, paint, x + side * 13.6, y - 2.5, side, open, look, open * lift, wink);
    g.fillEllipse(x + side * 19.8, y + 5, 4.3, 1.95, 0xfa8668, { aa: true, a: 0.67 });
    for (const [u,v] of [[14,7],[16,8.8],[18,7.2]]) g.fillCircle(x + side * u, y + v, 0.76, clay, AA);
    wing([19,5,31,2.5,40,2.7,27,4.8], light);
    wing([20,8,31,8.4,38,11,27,9.3], 0xffe990);
  }
  // The nose and smile have a little more parallax than the outside fur.
  x += look * 1.35;
  y -= 0.65 * lift;
  g.fillEllipse(x, y + 10, 11.5, 8.6, light, AA);
  const grin = clamp(0.04 + 0.48 * wave(t, 12, 0.28) + 1.15 * spring + 0.7 * wink, 0, 1);
  if (grin > 0.1) {
    g.fillEllipse(x, y + 11.9 + 1.5 * grin, 4.2, 3.8 * grin, coffee, AA);
    g.fillEllipse(x, y + 12.8 + 2.3 * grin, 2.9, 2.4 * grin, 0xff6474, AA);
  }
  g.stroke([[x-6,y+10.5],[x-4,y+12.5],[x-2,y+12.2],[x,y+10.7],[x+2,y+12.2],[x+4,y+12.5],[x+6,y+10.5]],
    1.37, coffee, AA);
  g.thickLine(x, y + 8.6, x, y + 10.7, 1.4, ink, AA);
  tuft([-4.9,6.1,-3.7,4.5,0,4.1,3.5,4.5,4.8,6,3.8,8.3,0.8,10.2,-1,10.1,-4.1,8.3], 0x45263c, 0x160f24);
  g.fillEllipse(x - 1.3, y + 5.9, 1.8, 0.7, 0xffc099, AA);
}

function paws(g, paint, t, spring, night) {
  paint([[0,65],[27,72],[57,71],[86,74],[107,72],[124,76],[148,73],[160,70],[160,80],[0,80]],
    mix(0xffc34c, 0xd16a70, night), mix(0xdf522d, 0x7f3359, night));
  for (const side of [-1, 1]) {
    const x = 80 + side * (24 + 7 * spring), y = 72 - 11 * spring + side * wave(t, 4) * 0.5;
    g.fillEllipse(x + 1, 76, 12 - 4 * spring, 2.8, coffee, { aa: true, a: 0.5 });
    g.fillEllipse(x, y, 9.6, 6.9, 0xc05434, AA);
    g.fillEllipse(x, y - 1, 9.4, 6.6, amber, AA);
    for (let i = -1; i <= 1; i++)
      g.fillEllipse(x + i * 5.8, y + 1.4 + (i === 0 ? 0.65 : 0), 3.45, 3.85, cream, AA);
    g.fillEllipse(x, y - 0.6, 7.9, 3.4, cream, AA);
    g.fillEllipse(x - 3, y - 3.4, 3.6, 1.2, light, AA);
    for (const toe of [-1, 1]) {
      g.thickLine(x + 3.2 * toe, y + 4.7, x + 2.8 * toe, y + 2.1, 1.1, 0xd2713e, AA);
    }
  }
}

// The moth briefly lands on the cub's nose, then escapes as the ear flicks.
function moth(g, paint, t, x, y, landed) {
  const spread = 0.95 + (1 - landed) * 0.34 * wave(t, 0.2);
  const turn = 0.25 * wave(t, 1.5);
  for (const side of [-1, 1]) {
    const wing = (path, c, b = c) => paint(mapPath(path, (u,v) =>
      [x + side * u * spread + turn * v, y + v + turn * u * -side]), c, b);
    wing([0,-0.5,2,-3,6.7,-5.7,6.2,-0.4,4,1.2,4.8,4.1,1.9,3.5,0,1], 0x17243c, 0x5f1945);
    wing([0.7,0,2.1,-2.3,5.4,-4.1,4.8,-1,2.9,0.5,3.9,2.8,1.7,2.5], 0x86ffef, 0x16b6e4);
    wing([2.7,-1.3,5.4,-4.2,4.6,-1.4], light);
  }
  g.fillEllipse(x, y, 1.05, 2.6, ink, AA);
  g.fillCircle(x, y - 1.3, 0.68, 0xffed64, AA);
}

export default {
  name: 'Pin Drop',
  blurb: 'Read the hours in the left ear and the minutes in the right. A moth tickles the fennec’s nose each minute, and on the hour the cub pounces with both ears folded back.',
  fps: 30,
  frame(g, ctx) {
    const { m, hh, mm, sec } = ctx.fields, night = ctx.night;
    const t = (m % 2) * 60 + sec; // all idle periods divide two minutes
    const s = sec < 30 ? sec : sec - 60;
    const hourly = s < 0 ? m === 59 : m === 0;
    ctx.lcd.backlight(1 - 0.65 * night);
    const paint = painter(g);
    const pounce = hourly ? pulse(s, -0.26, 0.19, 0.24, 0.78) : 0;
    const squat = hourly ? pulse(s, -1.1, -0.5, -0.28, 0.08) : 0;
    const land = pulse(s, -2.75, -0.88, -0.17, hourly ? 0.51 : 1.19);
    const approachX = 80 + 17 * wave(t, 15, 0.12) + 5 * wave(t, 4);
    const approachY = 12 + 4.8 * wave(t, 6, 0.3) + 1.6 * wave(t, 2);
    const look = (1 - land) * (approachX - 80) / 16.4;
    const lift = 0.68 - 1.72 * land;
    const sx = 1.3 * look + 0.44 * wave(t, 6);
    const sy = 0.83 * wave(t, 4, 0.48) + land * 1.4 + 4.4 * squat - 13.6 * pounce;
    const fold = pulse(s, hourly ? -0.94 : -0.61, -0.13, 0.12, hourly ? 1.06 : 0.7);
    const settle = pulse(s, 0.54, 0.81, 0.85, 1.4) * 0.045;
    const blink = Math.max(pulse(t % 8, 1.26, 1.36, 1.43, 1.63),
      pulse(t % 15, 10.1, 10.24, 10.29, 10.48), hourly ? pulse(s, -0.71, -0.37, -0.23, 0.04) : 0);
    const wink = hourly ? 0 : pulse(s, -0.36, -0.12, 0.15, 0.53);

    desert(g, paint, t, night);
    brush(g, paint, t, pounce);
    ear(paint, -1, hh, t, hourly ? fold : 0, hourly ? settle : -0.04 * wink, sx, sy, night);
    ear(paint, 1, mm, t, fold, settle, sx, sy, night);
    cub(g, paint, t, 80 + sx, 52 + sy, look, lift, blink, wink, pounce, night);
    paws(g, paint, t, pounce, night);

    if (hourly) {
      for (let i = 0; i < 36; i++) {
        const age = s - rand(i, 6) * 0.19;
        if (age <= 0 || age > 1.16) continue;
        const x = 80 + (i % 2 ? 1 : -1) * (22 + age * (22 + 41 * rand(i, 8)));
        const y = 74 - age * (65 + 80 * rand(i, 9)) + age * age * 132;
        g.fillCircle(x, y, (1.9 - age) * (0.45 + 0.59 * rand(i)), i % 3 ? light : amber, AA);
      }
    }
    const mx = lerp(approachX, 80 + sx, land);
    const my = lerp(approachY, 53 + sy, land) - pounce * 14;
    moth(g, paint, t, mx, my, land);
  },
};
