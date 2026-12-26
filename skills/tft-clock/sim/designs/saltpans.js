// Salina. Aerial, with mineral blues on one side of the haul road and
// pinks from concentrated brine on the other. The lettering is two sets of
// excavations, seen wet against dry and dry against wet. The tide has to
// scour one pair clean before the new walls can emerge in it.

import { clamp, mix, noise2, polygonDist, progress, rand, sin, TAU, to565 } from '../js/kit.js';

const W = 160, H = 80, aa = { aa: true };
const salt = 0xffefc9, wine = 0x702345, dark = 0x072643, mint = 0xb5edd0;
const map = (u, v) => [u - 0.18 * (v - 40), v + 0.13 * (u - 80)];
const cycle = (t, length, offset = 0) => sin(TAU * (t / length + offset));
function smooth(t, start, end) {
  const v = progress(t, start, end);
  return v * v * (3 - 2 * v);
}

// 30 x 46 plans. Misaligned banks and chamfered corners, flat bottoms for
// the settling ponds, two quite different pockets in the eight.
const beds = [
  [[3,5,21,0,30,4,28,39,24,45,6,46,0,40],
   [11,11,20,9,20,35,9,37]],
  [[0,10,15,2,24,0,20,36,30,36,29,45,0,46,2,37,10,36,13,14,1,20]],
  [[1,5,23,0,30,4,30,18,25,24,10,32,9,37,29,34,30,44,0,46,1,29,5,24,21,15,20,10,2,14]],
  [[1,4,25,0,30,5,28,18,23,22,29,25,30,39,24,45,2,46,0,37,19,36,20,27,6,28,7,20,20,17,20,10,2,13]],
  [[10,2,20,0,10,24,17,24,21,9,29,8,27,23,31,23,30,32,26,32,25,45,15,46,16,33,0,34,1,23]],
  [[3,3,30,0,29,9,11,11,10,18,26,16,30,20,29,39,23,45,0,46,1,37,19,36,20,26,0,28]],
  [[6,7,14,2,29,0,28,9,17,11,12,15,11,20,25,17,30,23,29,40,23,45,5,46,0,40,1,19],
   [10,28,20,26,20,36,9,37]],
  [[0,3,29,0,30,10,19,30,14,45,3,46,8,29,19,10,1,13]],
  [[1,7,8,2,24,0,30,5,29,18,24,22,30,26,29,40,22,46,5,45,0,40,1,26,6,22,1,19],
   [10,11,20,9,20,17,10,19],
   [10,28,20,26,20,37,9,36]],
  [[1,6,8,2,24,0,30,6,28,28,23,40,16,45,1,46,0,37,14,36,18,31,19,26,4,28,0,23],
   [10,11,20,9,19,18,9,20]],
].map(paths => paths.map(path => {
  const points = [];
  for (let i = 0; i < path.length; i += 2) points.push([path[i], path[i + 1]]);
  return points;
}));

// Each row of survey stakes is shared by two runs of pans. Coordinates are
// measured along the road and its cross streets, before the camera rotation.
const west = [
  [[-20,-30],[8,-30],[29,-30],[63,-30],[88,-30]],
  [[-20,20],[14,15],[37,10],[62,9],[87,1]],
  [[-20,34],[22,30],[36,26],[64,29],[83,24]],
  [[-20,51],[10,53],[37,44],[55,43],[78,48]],
  [[-20,62],[15,67],[43,59],[61,59],[79,60]],
  [[-20,78],[23,77],[48,73],[69,68],[81,70]],
  [[-20,110],[24,110],[53,110],[68,110],[89,110]],
];
const east = [
  [[88,-30],[98,-30],[116,-30],[134,-30],[180,-30]],
  [[87,1],[103,4],[117,9],[138,0],[180,5]],
  [[83,24],[108,19],[121,15],[140,22],[180,18]],
  [[78,48],[103,43],[122,37],[146,43],[180,32]],
  [[79,60],[99,57],[127,51],[150,57],[180,54]],
  [[81,70],[101,71],[120,67],[143,68],[180,71]],
  [[89,110],[105,110],[120,110],[136,110],[180,110]],
];

// Each bed has its own concentration and a slightly different evaporation
// cycle. Abrupt pale shelves at the high end are the rims of precipitate.
const mineral = [
  [0xd62b69,0xf64a6f,0xff7377,0xff937f,0xffdda9],
  [0xf45364,0xff8074,0xff9e94,0xffb48f,0xffdfb1],
  [0xb8346a,0xe64a6c,0xfc6c75,0xff948f,0xffb19b],
  [0xf76964,0xfa9b84,0xffc69c,0xffd6ad,0xffefc9],
  [0xc92656,0xee405a,0xff625b,0xff7e73,0xffaf86],
  [0x02304a,0x075264,0x0c7679,0x11898a,0x32b8a5],
  [0x10233e,0x103854,0x145668,0x11696f,0x2a8984],
  [0x062339,0x083948,0x00505e,0x03646a,0x37ab9f],
  [0x004f62,0x007179,0x20968d,0x42ad96,0x60c6a2],
  [0x061a37,0x073655,0x064863,0x0f667c,0x4d938c],
  [0x09162e,0x0c2c51,0x00415b,0x007678,0x4ab7a2], // hours
  [0xff6880,0xff9078,0xffba86,0xffe7a9,0xfff8e3], // minutes
  [0xe77967,0xf29172,0xffb18c,0xffd59d,0xffefbf], // warm banks
  [0x135266,0x307d82,0x4daea0,0x7dd4af,0xb7e9bf], // cool banks
];
const ramps = mineral.map(row => Array.from({ length: 128 }, (_, i) => {
  const segment = i >> 5;
  return mix(row[segment], row[segment + 1], (i & 31) / 31);
}));
const colours = Uint16Array.from(ramps.flat(), to565);
const sequence = [3,0,1,2, 2,1,0,3, 0,3,1,4, 2,1,3,2, 3,4,0,1, 1,0,3,4,
                  3,0,2,1, 0,4,1,3, 2,1,0,2, 3,2,4,1, 1,0,2,3, 4,1,3,0];

// Compiled map data, suitable for flash. The expensive polygon and grain
// work is independent of time. At runtime each texel only looks up a colour
// in its pan, at its own depth plus that pan's changing water level.
function atlas() {
  const count = W * H;
  const field = new Uint8Array(count), depth = new Uint8Array(count);
  const speckle = new Int8Array(count), front = new Uint8Array(count);
  const u = new Float32Array(count), v = new Float32Array(count);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const a = x + 0.5 - 80, b = y + 0.5 - 40;
    u[i] = 80 + (a + 0.18 * b) / 1.0234;
    v[i] = 40 + (b - 0.13 * a) / 1.0234;
    speckle[i] = (rand(x,y) - 0.5) * 22 + (noise2(x / 5, y / 5, 3) - 0.5) * 26;
    front[i] = Math.min(255, Math.hypot(x - 79, y - 39) * 2.3 + 9 * noise2(x / 5, y / 6, 8));
  }
  let id = 0;
  for (const site of [west, east]) {
    for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++, id++) {
      const poly = [site[r][c], site[r][c+1], site[r+1][c+1], site[r+1][c]];
      const pts = poly.map(p => map(...p));
      const left = Math.max(0, Math.floor(Math.min(...pts.map(p => p[0]))));
      const right = Math.min(W, Math.ceil(Math.max(...pts.map(p => p[0]))));
      const top = Math.max(0, Math.floor(Math.min(...pts.map(p => p[1]))));
      const bottom = Math.min(H, Math.ceil(Math.max(...pts.map(p => p[1]))));
      for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) {
        const i = W * y + x, d = -polygonDist(u[i], v[i], poly);
        if (d < 0) continue;
        const edge = d + speckle[i] / 50;
        if (edge < 0.69) {
          field[i] = site === west ? 48 : 49;
          depth[i] = clamp(126 - edge * 98 + speckle[i], 0, 127);
        } else {
          field[i] = id;
          depth[i] = clamp(60 + 3 * (x - left) - 2 * (y - top) - (right - left)
            + speckle[i] + Math.max(0, 3 - edge) * 13, 8, 108);
        }
      }
    }
  }

  // Distances in sixteenths of a pixel. A falling waterline contracts into
  // the deepest part of every stroke. The masks have no ink outside them.
  const glyphs = [[8,13],[42,13],[88,22],[122,22]].map(([x0,y0], k) => {
    const left = Math.max(0, Math.floor(map(x0, y0 + 46)[0]) - 2);
    const right = Math.min(W, Math.ceil(map(x0 + 30, y0)[0]) + 2);
    const top = Math.max(0, Math.floor(map(x0, y0)[1]) - 2);
    const bottom = Math.min(H, Math.ceil(map(x0 + 30, y0 + 46)[1]) + 2);
    const images = beds.slice(0, k === 0 ? 3 : k === 2 ? 6 : 10).map(paths => {
      const mask = new Uint8Array((right - left) * (bottom - top));
      let p = 0;
      for (let y = top; y < bottom; y++) for (let x = left; x < right; x++, p++) {
        const i = W * y + x, a = u[i] - x0, b = v[i] - y0;
        let d = -polygonDist(a,b,paths[0]);
        for (let j = 1; j < paths.length; j++) d = Math.min(d, polygonDist(a,b,paths[j]));
        mask[p] = clamp(64 + d * 16 + speckle[i] * 0.16, 0, 255);
      }
      return mask;
    });
    return { left, top, right, bottom, images };
  });
  return { field, depth, speckle, front, glyphs };
}
const sheets = atlas();

// Integer texture passes. Charge a palette fetch, a colour ramp and nine
// integer ops per base texel. The masked pass includes a second lookup and
// an edge charge for the salt line. Blends go through the kit's RGB565 put.
const clip7 = n => n < 0 ? 0 : n > 127 ? 127 : n;
function lagoon(g, t, s, hour, number) {
  const { field, depth, front, glyphs, speckle } = sheets;
  const offsets = new Int16Array(50), levels = new Int8Array(50);
  for (let i = 0; i < 48; i++) {
    offsets[i] = (sequence[i] + (i >= 24 ? 5 : 0)) * 128;
    levels[i] = 21 * cycle(t, [6,10,12,15][i % 4], rand(i,8)) + 9 * cycle(t, 30, rand(i,2));
  }
  offsets[48] = 12 * 128;
  offsets[49] = 13 * 128;
  // Wind ruffles running obliquely to the banks.
  const chop = new Int8Array(256);
  for (let x = 0; x < 256; x++) {
    const ripple = cycle(t, 4, x / 23);
    chop[x] = 8 * cycle(t, 10, x / 110) + 8 * ripple + 9 * smooth(ripple, 0.72, 1);
  }
  // A wash from the two sluices. The apron travels the long way through
  // both fields at the top of the hour. The old bed is dry before :00.
  const wash = new Int8Array(256), crest = new Uint8Array(256);
  if (s > -3.15 && s < 3.8) {
    const radius = (s + (hour ? 2.3 : 1.61)) * (hour ? 66 : 93);
    for (let r = 0; r < 256; r++) {
      const a = radius - r;
      crest[r] = 120 * smooth(a,-5,0) * (1 - smooth(a,0,6))
        + 67 * smooth(a,7,10) * (1 - smooth(a,10,15));
      wash[r] = 65 * smooth(a,-18,4) * (1 - smooth(a,5,94))
        - 41 * smooth(a,24,72) * (1 - smooth(a,89,128));
    }
  }
  const area = W * H;
  g.cost.box += 9 * area;
  g.cost.px += area;
  g.cost.blit += area;
  g.cost.ramp += area;
  for (let y = 0, i = 0; y < H; y++) {
    for (let x = 0; x < W; x++, i++) {
      const id = field[i], current = hour || x > 78;
      const swell = current ? wash[front[i]] : 0;
      const density = depth[i] + levels[id] + chop[x + y] + swell;
      g.buf[i] = colours[offsets[id] + clip7(density)];
      if (current && crest[front[i]]) g.put(x, y, id < 24 ? salt : mint, crest[front[i]] / 180);
    }
  }
  for (let k = 0; k < 4; k++) {
    const minute = k > 1;
    const phase = hour || minute ? s : 10;
    const wet = phase > 0
      ? smooth(phase, 0, (hour ? 1.76 : 1.22) + (k & 1) * 0.21)
      : smooth(-phase, 0.06, (hour ? 1.65 : 1.21) + (k & 1) * 0.24);
    if (wet < 0.02) continue;
    const opacity = smooth(wet, 0.02, 0.38);
    const { left, right, top, bottom, images } = glyphs[k];
    const mask = images[Number(number[k])];
    const shift = 64 + Math.round((1 - wet) * 78 + 3 * cycle(t,12, k / 6));
    const ramp = ramps[minute ? 11 : 10];
    let p = 0, inside = 0, shelf = 0;
    for (let y = top; y < bottom; y++) for (let x = left; x < right; x++, p++) {
      const i = W * y + x, w = chop[x + y], d = mask[p] - shift + (w >> 2);
      if (d < -20) continue;
      if (d < 1) {
        // A thin crust grows as the pan dries out.
        g.put(x, y, minute ? mint : salt, opacity * (20 + d) / 25);
        shelf++;
      } else {
        const bank = field[i] >= 48 ? 44 : 0;
        const drift = w + (speckle[i] >> 1) + levels[field[i]];
        const step = d + (drift >> 1);
        const terrace = step > 64 ? 63 : step > 40 ? 39 : step > 26 ? 16 : 0;
        const tone = minute
          ? 113 - terrace - bank + (drift >> 1)
          : 85 - terrace + bank + (drift >> 1);
        g.put(x, y, ramp[clip7(tone)], d < 14 ? opacity * d / 14 : opacity);
        if (d < 14) shelf++;
        inside++;
      }
    }
    g.cost.box += 4 * p + 10 * inside;
    g.cost.blit += p + inside;
    g.cost.ramp += inside;
    g.cost.edge += shelf;
  }
}

const road = west.map(row => map(...row[4]));
function roadAt(v) {
  let i = 1;
  while (i < west.length - 1 && west[i][4][1] < v) i++;
  const [a,b] = west[i-1][4], [c,d] = west[i][4];
  return map(a + (v - b) / (d - b) * (c - a), v);
}

function works(g, sec, s, hour, night) {
  const open = 1 - smooth(Math.abs(s), 0.62, hour ? 2.39 : 1.81);
  // Raised dike crossing the lagoons with a narrow east-side shadow.
  for (let i = 1; i < road.length; i++) {
    const [x,y] = road[i-1], [u,v] = road[i];
    g.thickLine(x+1.2,y+0.9,u+1.2,v+0.9,7.3,dark,{ aa: true, a: 0.63 });
    g.thickLine(x,y,u,v,7.4,0x712c47,aa);
    g.thickLine(x,y,u,v,5.7,salt,aa);
    g.thickLine(x,y,u,v,3.7,0xc8686b,aa);
    g.thickLine(x,y,u,v,2.2,0xffb381,aa);
  }
  for (const h of [31,43]) {
    const [x,y] = roadAt(h);
    const plate = (xx,yy,w,c) => g.thickLine(x + xx - w,y + yy - w * 0.24,x + xx + w,y + yy + w * 0.24,2.6,c,aa);
    plate(0,0,4.1,dark);
    plate(0,-1.2,2.8,mix(0xfff9d9,0x16afab,open));
    g.thickLine(x - 2.3,y - 1.4,x + 2.8 - 2.6 * open,y - 0.1 - 4.1 * open,1.6,wine,aa);
    g.fillCircle(x-2.6,y-1.6,1.1,salt,aa);
  }
  // The truck traverses one full length of road per minute.
  const v = -8 + sec * 1.62, [x,y] = roadAt(v);
  const [u,w] = roadAt(v-5);
  g.thickLine(x+1.6,y+1.3,u+1.7,w+1.2,4.8,dark,{ aa: true, a: 0.55 });
  g.thickLine(x,y,u,w,4.35,wine,aa);
  g.thickLine(x,y,u,w,3.3,0xfffaf0,aa);
  g.fillEllipse(x,y,2.1,1.7,0xf14131,aa);
  g.thickLine(x-1.4,y-1.4,x+1.8,y-0.4,1.12,dark,aa);
  if (night) g.fillEllipse(x-0.65,y+2.9,1.7,2.1,0xffef80,{ aa: true, a: 0.77 * night });
  for (let i = 0; i < 6; i++) {
    const age = (sec * 1.72 + i / 6) % 1;
    g.fillCircle(u + age * (i % 2 ? 5 : 0.7), w - 13 * age, 1 + age, salt, { aa: true, a: 0.39 * (1 - age) * smooth(age, 0, 0.16) * (1 - smooth(y, 76, 87)) });
  }
}

// The piles by the drying floor are just large enough to cast a triangular
// shadow. Their position gives scale to an otherwise almost abstract map.
function crystals(g, t) {
  for (const [x,y,r] of [[9,63,4.2],[18,64,3.4],[25,66,2.7],[31,67,2.2],
                         [121,9,2.6],[129,11,3.2],[138,12,3.7],[148,14,4.2]]) {
    g.fillPolygon([[x-r,y],[x+r,y-r*0.6],[x+2.4*r,y+1.12*r],[x+0.25*r,y+r]],
      x < 80 ? wine : dark,{ aa:true, a:0.64 });
    g.fillPolygon([[x-r,y+r*0.3],[x-r*0.4,y-r],[x+r*0.6,y-r*0.6],[x+r,y+r*0.5],[x+0.2*r,y+r]],salt,aa);
    g.fillPolygon([[x,y-r*0.2],[x+r*0.6,y-r*0.6],[x+r,y+r*0.5],[x+0.2*r,y+r]],0xe59077,aa);
  }
  for (let i = 0; i < 44; i++) {
    const x = rand(i,7) * W, y = rand(i,14) * H;
    const gleam = cycle(t, 4, rand(i,8));
    if (gleam > 0.37) {
      g.fillEllipse(x,y,0.72 + 1.2 * gleam,0.64,salt,{ aa:true, a:0.75 * (gleam - 0.37) });
    }
  }
}

function birds(g, s) {
  // Formation seen from above, with the dark wing tips on the downstroke
  // and a displaced, softer flight over the salt in shadow.
  for (let k = 0; k < 9; k++) {
    const row = (k+1) >> 1, side = k % 2 ? -1 : 1;
    const size = k === 0 ? 1.29 : 0.79 + rand(k, 5) * 0.39;
    const x = 109 - 57 * s + row * 13;
    const y = 37 + 9 * s + row * side * 11.5 + 1.8 * sin(5 * s + k);
    if (x < -26 || x > 178) continue;
    const beat = sin(s * 9.7 + k * 1.25);
    for (const shadow of [true,false]) {
      const a = x + (shadow ? 6.7 : 0), b = y + (shadow ? 9.2 : 0);
      const put = (u,v) => [a + (u + 0.17 * v) * size, b + (v - 0.17 * u) * size];
      const colour = shadow ? dark : 0xfff9dd;
      const options = shadow ? { aa:true, a:0.28 } : aa;
      for (const d of [-1,1]) {
        const mid = d * (4 + 1.5 * beat), tip = d * (9.1 + 2.2 * beat);
        g.fillPolygon([put(1,0),put(-2,mid),put(3.8 + beat,tip),put(2,mid),put(3,0)],colour,options);
        if (!shadow) g.fillPolygon([put(0.6,mid*1.26),put(3.8 + beat,tip),put(2,mid)],dark,aa);
      }
      g.thickLine(...put(-4.1,0),...put(4.6,0),1.98*size,colour,options);
      if (!shadow) g.fillCircle(...put(-4.9,0),0.9*size,0xff6c39,aa);
    }
  }
}

export default {
  name: 'Salina',
  blurb: 'Read blue hours in pink brine and pale minutes in teal water. The sluices refill the pans each minute, and a flock sweeps across both fields on the hour.',
  fps: 30,
  frame(g, ctx) {
    const { m, hh, mm, sec } = ctx.fields;
    const s = sec < 30 ? sec : sec - 60;
    const hourly = s < 0 ? m === 59 : m === 0;
    ctx.lcd.backlight(1 - 0.67 * ctx.night);
    lagoon(g, sec, s, hourly, hh + mm);
    crystals(g,sec);
    works(g,sec,s,hourly,ctx.night);
    if (hourly && Math.abs(s) < 4) birds(g,s);
  },
};
