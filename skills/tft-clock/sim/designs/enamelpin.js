// Alpine Sweethearts. Two hard-enamel souvenirs on a jacket. A mountain
// shield holds the hour, the winged heart the minutes. Under the enamel
// each is a real little brass stamping, complete with a hinged pin and
// hook on the reverse. Once a minute a different heart takes its place.
//
// Bake each die at 2x. In firmware the results would live in flash as
// indexed colour, a nibble each for the material and the level of polish.
// The bevel is based on the height difference across each wire. The
// diagonal reflections travel across the lacquer as the wearer walks.
// The dies, punches, colour tables and denim use about 173 KB of flash,
// with 26 KB of scratch RAM for the next stamping.

import { Gfx, TAU, cos, ease, from565, mix, noise, noise2, progress, rand, scale, sin, to565 } from '../js/kit.js';

const W = 160, H = 80, PW = 176, PH = 148;
const AA = { aa: true };
const INK = 1, BRASS = 2, MILK = 3, PETROL = 4, JADE = 5, BLUE = 6;
const SUN = 7, HEART = 8, CHERRY = 9, BONE = 10, BACK = 11, COPPER = 12;
const CARD = [
  0, 0x291825, 0xeeb34b, 0xfffce6, 0x112b49, 0x14ad9d, 0x337ba8,
  0xff7a42, 0xe51e39, 0x980e39, 0xffe1a2, 0xc0874a, 0x96522e,
];

// Levels of light for shadow, open air, a window and its bright rim.
// The brass runs to white much faster than the coloured enamel.
function palette(alternate) {
  const table = new Uint16Array(16*256);
  const colours = CARD.slice();
  if (alternate) {
    colours[HEART] = 0xe62861;
    colours[CHERRY] = 0x891241;
    colours[PETROL] = 0x133347;
    colours[BLUE] = 0x2e77a4;
    colours[JADE] = 0x6ca73f;
    colours[SUN] = 0xffb732;
  }
  for (let id = 1; id < colours.length; ++id) {
    const metal = id === BRASS || id === COPPER || id === BACK;
    for (let l = 0; l < 16; ++l) {
      const strength = metal ? 0.28 + 0.084*l : 0.65 + 0.042*l;
      const c = mix(scale(colours[id], strength), 0xfffdea, metal ? progress(l, 10, 15)*0.92 : 0);
      for (let g = 0; g < 16; ++g) {
        table[(g << 8) + id*16 + l] = to565(mix(c, 0xfff8df, g * (metal ? 0.05 : 0.019)));
      }
    }
  }
  return table;
}
const LIGHT = [palette(false), palette(true)];

// Blank areas have material 0. The ID survives the canvas because it
// occupies only the low five bits of an RGB565 pixel.
function die(w, h) {
  const g = new Gfx(w, h);
  const point = ([x, y]) => [w/2 + 2*x, h/2 + 2*y];
  return {
    g,
    polygon(id, points) { g.fillPolygon(points.map(point), from565(id)); },
    line(id, d, points) {
      const p = points.map(point);
      for (let i = 1; i < p.length; i++) g.thickLine(...p[i-1], ...p[i], d*2, from565(id));
    },
    round(id, x, y, r) { g.fillCircle(...point([x, y]), r*2, from565(id)); },
    ring(id, x, y, r, d) { g.ring(...point([x, y]), (r-d)*2, r*2, from565(id)); },
  };
}

function shield(d) {
  const blank = [[0, -35], [20, -30], [32, -23], [31, 6], [26, 19], [16, 27], [0, 34], [-16, 27], [-26, 19], [-31, 6], [-32, -23], [-20, -30]];
  for (const [id, k] of [[INK, 1], [BRASS, 0.969], [PETROL, 0.884]]) {
    d.polygon(id, blank.map(([x, y]) => [x*k, y*k]));
  }
  // Sunrise over two peaks, a lake and a single gold star at the foot.
  d.polygon(BLUE, [[-25, -20], [-17, -24], [0, -29], [17, -24], [25, -20], [25, -10], [-25, -10]]);
  d.round(BRASS, 8, -19.5, 6.7);
  d.round(SUN, 8, -19.5, 5.6);
  const ridge = [[-26, -14], [-20, -19], [-16, -17], [-7, -27], [4, -16], [13, -22], [26, -12]];
  d.polygon(PETROL, [...ridge, [26, -9], [-26, -9]]);
  d.line(BRASS, 1.65, ridge);
  d.polygon(MILK, [[-16, -16], [-7, -26], [1, -18], [-6, -20], [-6, -17], [-10, -19]]);
  d.polygon(MILK, [[7, -17], [13, -21], [19, -16], [13, -18], [13, -16], [10, -18]]);
  d.polygon(JADE, [[-24, -11], [-15, -14], [-10, -13], [-5, -16], [7, -12], [19, -15], [25, -12], [25, -9], [-24, -9]]);
  d.line(BRASS, 1, [[-24, -9], [24, -9]]);
  for (const sense of [-1, 1]) {
    const sign = p => p.map(([x, y]) => [sense*x, y]);
    d.polygon(JADE, sign([[12, 18], [22, 14], [15, 21], [3, 26], [6, 21]]));
    d.line(BRASS, 1, sign([[7, 18], [20, 14]]));
    d.line(BRASS, 1.2, sign([[23, -5], [23, 7], [21, 10]]));
  }
  d.polygon(BRASS, [[0, 17], [1.5, 20], [5, 20], [2, 22.5], [3, 26], [0, 24], [-3, 26], [-2, 22.5], [-5, 20], [-1.5, 20]]);
}

function heart(d) {
  // The wings share a single die with the heart. Broad shafts of bare
  // brass separate the three ivory feather cells on either side.
  const wing = [[15, -15], [25, -22], [40, -31], [40, -24], [37, -19], [39, -19], [38, -14], [34, -9], [36, -9], [35, -4], [32, 1], [24, 6], [19, 3]];
  for (const s of [-1, 1]) {
    const shape = p => p.map(([x, y]) => [x*s*0.94, y]);
    d.polygon(INK, shape(wing));
    d.polygon(BRASS, shape(wing.map(([x, y]) => [27+(x-27)*0.91, -12+(y+12)*0.94])));
    d.polygon(MILK, shape([[22, -16], [37, -26], [36, -21], [33, -17], [21, -10]]));
    d.polygon(BONE, shape([[23, -9], [36, -17], [34, -12], [30, -8], [22, -5]]));
    d.polygon(MILK, shape([[23, -4], [33, -7], [31, -2], [24, 2]]));
  }
  const lobe = [[0, -17], [4, -21], [10, -24], [16, -24], [21, -22], [26, -18], [28, -13],
    [28, -6], [26, 1], [22, 7], [13, 16], [5, 23], [0, 29]];
  const shape = [...lobe, ...lobe.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
  for (const [id, k] of [[INK, 1], [BRASS, 0.96], [CHERRY, 0.86], [HEART, 0.78]]) {
    d.polygon(id, shape.map(([x, y]) => [k*x, (y+3)*k-3]));
  }
  d.polygon(CHERRY, [[-18, 3], [-5, 6], [8, 5], [18, 1], [13, 10], [0, 20], [-14, 10]]);
  d.line(BONE, 1.55, [[-19, -15], [-16, -18], [-12, -19]]);
  d.line(BONE, 1.55, [[10, -19], [13, -19]]);
  d.polygon(BRASS, [[0, 9], [1.5, 12], [5, 13], [1.5, 14.5], [0, 18], [-1.5, 14.5], [-5, 13], [-1.5, 12]]);
}

function reverse(front) {
  const d = die(PW, PH);
  const face = front.g.buf;
  for (let i = 0; i < face.length; ++i) {
    if (!face[i]) continue;
    d.g.buf[i] = face[i] === INK ? COPPER : BACK;
  }
  for (const x of [-15, 15]) {
    d.round(COPPER, x, 0, 5.6);
    d.round(BRASS, x, 0, 4.6);
    d.round(INK, x, 0, 3.25);
  }
  // Hallmark, rolled edge and brush grain are part of the metal itself.
  d.ring(COPPER, 0, -10, 4.5, 1.2);
  d.line(BRASS, 1.25, [[-2, -10], [0, -12], [2, -10], [0, -8], [-2, -10]]);
  return d;
}

function emboss(d) {
  const { buf, width: w, height: h } = d.g;
  const img = new Uint8Array(w*h);
  const relief = [0, 1, 5, 3, 2, 2, 2, 2, 2, 2, 2, 2, 1];
  for (let y = 1; y<h-1; ++y) for (let x = 1; x<w-1; ++x) {
    const i = y*w+x, id = buf[i];
    if (!id) continue;
    const gx = relief[buf[i+1]] - relief[buf[i-1]];
    const gy = relief[buf[i+w]] - relief[buf[i-w]];
    let l = 8 + (gx+gy)*1.7 - y/h*3.8 + 1.8;
    if (id === BACK) l += 2*(rand(y)-0.5) + rand(x, y)*2;
    if (id === BRASS) l += 2.8*sin((x+y*0.5)*0.09);
    img[i] = (id << 4) + Math.max(0, Math.min(15, Math.round(l)));
  }
  return img;
}

// A compact set of cut-steel punches, with flared feet and little
// diagonal chamfers. The same punches fit both souvenirs.
const LETTERS = [
  [[[4, 0], [12, 0], [16, 4], [16, 20], [12, 24], [4, 24], [0, 20], [0, 4]], [[6, 5], [10, 5], [11, 6], [11, 18], [10, 19], [6, 19], [5, 18], [5, 6]]],
  [[[2, 4], [8, 0], [12, 0], [12, 19], [16, 19], [16, 24], [1, 24], [1, 19], [6, 19], [6, 7], [2, 9]]],
  [[[0, 4], [4, 0], [12, 0], [16, 4], [16, 10], [13, 13], [5, 18], [5, 19], [16, 19], [16, 24], [0, 24], [0, 17], [3, 14], [11, 9], [11, 5], [5, 5], [5, 8], [0, 8]]],
  [[[0, 0], [12, 0], [16, 4], [16, 9], [13, 12], [16, 15], [16, 20], [12, 24], [0, 24], [0, 19], [10, 19], [11, 18], [11, 15], [5, 14], [5, 10], [11, 9], [11, 6], [10, 5], [0, 5]]],
  [[[7, 0], [12, 0], [5, 12], [5, 13], [10, 13], [10, 7], [15, 7], [15, 13], [17, 13], [17, 18], [15, 18], [15, 24], [10, 24], [10, 18], [0, 18], [0, 12]]],
  [[[0, 0], [16, 0], [16, 5], [5, 5], [5, 9], [12, 9], [16, 13], [16, 20], [12, 24], [0, 24], [0, 19], [10, 19], [11, 18], [11, 15], [10, 14], [0, 14]]],
  [[[0, 6], [6, 0], [15, 0], [15, 5], [8, 5], [5, 8], [5, 10], [8, 9], [12, 9], [16, 13], [16, 20], [12, 24], [4, 24], [0, 20]], [[5, 14], [10, 14], [11, 15], [11, 19], [5, 19]]],
  [[[0, 0], [16, 0], [16, 5], [8, 24], [2, 24], [10, 5], [5, 5], [5, 8], [0, 8]]],
  [[[0, 4], [4, 0], [12, 0], [16, 4], [16, 9], [13, 12], [16, 15], [16, 20], [12, 24], [4, 24], [0, 20], [0, 15], [3, 12], [0, 9]], [[5, 5], [11, 5], [11, 10], [5, 10]], [[5, 14], [11, 14], [11, 19], [5, 19]]],
  [[[0, 4], [4, 0], [12, 0], [16, 4], [16, 18], [10, 24], [1, 24], [1, 19], [8, 19], [11, 16], [11, 14], [8, 15], [4, 15], [0, 11]], [[5, 5], [11, 5], [11, 10], [5, 10]]],
];
const GW = 44, GH = 60;
function punch(contours) {
  const d = die(GW, GH);
  contours.forEach((loop, i) => {
    const p = loop.map(([x, y]) => [(x-8)*0.955, (y-12)*0.89]);
    d.line(INK, 1.75, [...p, p[0]]);
    d.line(BRASS, 0.85, [...p, p[0]]);
    d.polygon(i ? 0 : MILK, p);
  });
  return emboss(d);
}
const NUMERALS = LETTERS.map(punch);
const PINS = [shield, heart].map(fn => {
  const d = die(PW, PH);
  fn(d);
  return { front: emboss(d), back: emboss(reverse(d)) };
});

// Indigo warp, chalky weft, copper button and two lines of ochre stitching
// across the turned edge. Only a single 25.6 KB picture is needed in ROM.
function lapel() {
  const g = new Gfx(W, H);
  for (let y = 0; y<H; ++y) for (let x = 0; x<W; ++x) {
    const u = x + 0.46*y;
    const edge = u-94;
    const twill = ((x+(y>>1))%3===0 ? 0.14 : -0.06) + 0.12*rand(x, y);
    let light = 0.26 + twill + 0.31*noise2(x*0.03, y*0.046) + 0.1*noise(u/4);
    if (edge<0 && edge>-5) light += 0.16;
    if (edge>=0) light -= 0.32-0.2*progress(edge, 4, 12);
    g.pixel(x, y, mix(0x06132e, 0x5688a8, light));
  }
  g.thickLine(94, 0, 57.2, 80, 2, 0x0d1b2c, AA);
  for (const u of [86, 90]) {
    for (let i = -1; i<16; ++i) {
      const y = 6*i+(u===86?1: 3), x = u-0.46*y;
      g.thickLine(x+0.5, y+1, x-1.2, y+4.4, 2, 0x14233a, AA);
      g.thickLine(x, y, x-1.6, y+3.4, 1.18, 0xd9a76a, AA);
    }
  }
  g.fillCircle(77, 11, 7, 0x0b1626, AA);
  g.fillCircle(76, 10, 6.5, 0xad542b, AA);
  g.ring(76, 10, 4.6, 5.8, 0xfca553, AA);
  g.fillCircle(76, 10, 3.9, 0x703222, AA);
  g.fillCircle(75.4, 9, 3, 0xec9253, AA);
  g.arc(76, 10, 4.6, 6.2, 5, 6.5, 0xffdd9f, AA);
  return g;
}
const DENIM = lapel();

// Compose both number punches in one scratch plane, reused between pins.
const WORK = new Uint8Array(PW*PH);
const DAZZLE = new Uint16Array(W+H);
function decorate(pin, digits) {
  WORK.set(PINS[pin].front);
  const cy = PH/2 + (pin ? -8 : 9);
  for (let j = 0; j<2; ++j) {
    const cx = PW/2 + (j ? 20 : -20);
    const letter = NUMERALS[digits[j]];
    let i = 0;
    for (let y = cy-GH/2; y < cy+GH/2; ++y) {
      let k = y*PW + cx-GW/2;
      for (let x = 0; x<GW; ++x, ++i, ++k) {
        if (letter[i]) WORK[k] = letter[i];
      }
    }
  }
  return WORK;
}

// Space out the channels so one multiply interpolates all three without
// carry. The coefficients sum to 32. All the hot loops are integer.
const MASK = 0x07e0f81f;
function colour565(a, b, t) {
  a = (a | a<<16) & MASK;
  b = (b | b<<16) & MASK;
  const v = ((a * (32-t) + b*t) >>> 5) & MASK;
  return (v | v>>>16) & 65535;
}

function clasp(g, p, opening) {
  const a = -0.36*opening, left = p(-15, 0);
  const right = p(-15+31*cos(a), 31*sin(a));
  g.thickLine(left[0], left[1]+1, right[0], right[1]+1, 3, 0x54251f, AA);
  g.thickLine(...left, ...right, 2, 0xc68a44, AA);
  g.thickLine(...left, ...right, 1, 0xffefbc, AA);
  g.ring(...left, 1.7, 3.5, 0xffcf87, AA);
  g.ring(...p(15, 0), 1.5, 3.3, 0xdc9846, AA);
  g.thickLine(...p(15, -2), ...p(15, 2), 2, 0xffdf8b, AA);
}

// Orthographic projection of the tilted die. Looking at its front or
// back is determined solely by the sign of the foreshortening. A pin
// pass has positive drop-shadow offsets so the front always lands last.
function project(g, pin, digits, cx, cy, angle, tilt, lift, shine, opening) {
  const a = sin(angle), b = cos(angle), face = cos(tilt);
  const sx = pin ? face : 1, sy = pin ? 1 : face;
  const p = (x, y) => [cx + b*x*sx - a*y*sy, cy + a*x*sx + b*y*sy];
  const width = pin ? 41 : 33;
  const ex = Math.abs(b*width*sx) + Math.abs(a*36*sy);
  const ey = Math.abs(a*width*sx) + Math.abs(b*36*sy);
  const x0 = Math.max(0, Math.floor(cx-ex)-1), y0 = Math.max(0, Math.floor(cy-ey)-1);
  const x1 = Math.min(W, Math.ceil(cx+ex)+1), y1 = Math.min(H, Math.ceil(cy+ey)+1);
  if (x0>=x1 || y0>=y1) return;

  // A narrow strip of the brass thickness is visible even edge-on.
  if (Math.abs(face)<0.07) {
    const first = pin ? p(0, -29) : p(-31, 0);
    const last = pin ? p(0, 29) : p(31, 0);
    g.thickLine(...first, ...last, 4.2, 0x58231f, AA);
    g.thickLine(...first, ...last, 2.8, 0xdf9541, AA);
    g.thickLine(...first, ...last, 1.25, 0xffeca8, AA);
    return;
  }
  const img = face>0 ? decorate(pin, digits) : PINS[pin].back;
  const pal = LIGHT[+digits[1]%2];
  const shadowX = Math.round(2+lift*4), shadowY = Math.round(4+lift*6);
  const du = Math.round(512*b/sx), dv = Math.round(-512*a/sy);
  const edge = to565(0x834620), rim = to565(0x321724);
  for (let i = 0; i < DAZZLE.length; ++i) {
    const u = i-shine;
    const day = 10*progress(Math.abs(u), 19, 0) + 10*progress(Math.abs(u-13), 4, 0);
    DAZZLE[i] = Math.min(15, Math.round(day)) << 8;
  }
  for (let y = y0; y<y1; ++y) {
    const dx = x0+0.5-cx, dy = y+0.5-cy;
    let u = Math.round((PW-1)*128 + 512*(b*dx+a*dy)/sx);
    let v = Math.round((PH-1)*128 + 512*(b*dy-a*dx)/sy);
    let k = y*W+x0;
    const offset = (y*3)>>2;
    for (let x = x0; x<x1; ++x, ++k, u+=du, v+=dv) {
      const i = u>>8, j = v>>8;
      if (i<0 || i>=PW-1 || j<0 || j>=PH-1) continue;
      const t = j*PW+i;
      const m = img[t], n = img[t+1], r = img[t+PW], s = img[t+PW+1];
      if (!(m|n|r|s)) continue;
      if (s) {
        if (x+shadowX<W && y+shadowY<H) g.put(x+shadowX, y+shadowY, 0x040816, 0.61-lift*0.26);
        if (y+2<H) g.buf[k+2*W] = rim;
        if (y+1<H) g.buf[k+W] = edge;
      }
      const h = DAZZLE[x+offset], bg = g.buf[k], f = (u>>3)&31;
      const top = colour565(m ? pal[h+m] : bg, n ? pal[h+n] : bg, f);
      const low = colour565(r ? pal[h+r] : bg, s ? pal[h+s] : bg, f);
      g.buf[k]=colour565(top, low, (v>>3)&31);
    }
  }
  const area = (x1-x0)*(y1-y0);
  // 48 box units (~144 cycles) cover four samples, three packed lerps,
  // addressing and depth per pixel. The canvas charges the shadow blends.
  g.cost.box += 48*area + (face>0 ? 2*GW*GH : 0);
  g.cost.blit += 3*area + (face>0 ? PW*PH : 0);
  if (face < -0.24) clasp(g, p, opening);
  if (face > 0.7) {
    const catches = pin ? [[-15, -21], [35, -25], [0, 25]] : [[-26, -24], [29, 5], [0, 31]];
    for (const xy of catches) {
      const [x, y] = p(...xy);
      const q = progress(Math.abs(x+0.75*y-shine), 8, 0)*progress(face, 0.7, 0.95);
      if (q<=0) continue;
      g.fillCircle(x, y, 4*q, 0xffeca2, { ...AA, a: 0.19*q });
      g.thickLine(x-3*q, y, x+3*q, y, 0.88, 0xffffff, { ...AA, a: q });
      g.thickLine(x, y-4*q, x, y+4*q, 1, 0xfffbd1, { ...AA, a: q });
    }
  }
}

function souvenir(g, f, pin) {
  const time = f.sec, dt = time>30 ? time-60 : time;
  const hourly = dt<0 ? f.m===59 : f.m===0;
  const active = pin || hourly;
  const age = active ? Math.abs(dt) / (hourly ? 1.34 : 1) : 10;
  const digits = pin ? f.mm : f.hh;
  const wave = time*TAU;
  const sway = sin(wave/3) + 0.66*sin(wave/7.5);
  const bob = 0.68*sin(wave/1.5) + 0.41*sin(wave/4);
  const turn = ease.inOutQuad(progress(age, 1.28, 0.35));
  const lift = ease.inOutQuad(progress(age, 1.44, 0.8));
  const loose = progress(age, 0.18, 0.49);
  const spring = dt>0 && age>1.28 ? progress(age, 2.08, 1.28) * sin((age-1.28)*17) : 0;
  const swing = pin ? 0.145 : -0.17;
  const angle = swing + 0.058*sin(wave/(pin ? 5 : 6)+pin) + 0.02*sway +
    (lift*(hourly ? 0.24 : 0.12)+0.13*spring)*(pin ? -1 : 1);
  const tilt = (0.17*sin(wave/4+pin) + 0.09)* (1-turn) + Math.PI*turn;
  const cx = (pin ? 116 : 38.5) + 0.76*sway;
  const cy = (pin ? 44 : 38) + bob - 3*lift + 1.7*spring;
  const shine = cx + 30 + 51*sin(wave/6 + pin*2.5) + 17*sin(wave/2.5);
  const draw = y => project(g, pin, digits, cx, y, angle, tilt, lift, shine, loose);

  // Two *backs* pass each other at :00. Either side of that instant
  // both are identical castings, so neither can show a wrong digit.
  const dir = pin ? 1 : -1;
  const travel = 0.5*ease.inQuad(progress(age, 0.45, 0));
  const dy = (dt<0 ? -1 : 1)*dir*travel*90;
  draw(cy+dy);
  if (travel>0) draw(cy+dy+(dt<0 ? 1 : -1)*dir*90);
}

// A tiny gilt star charm, loosely linked to the copper rivet. Each
// link trails the one above by a fraction of the wearer's stride.
function charm(g, f) {
  const t = f.sec*TAU;
  const dt = f.sec>30 ? f.sec-60 : f.sec;
  const hourly = dt<0 ? f.m===59 : f.m===0;
  const kick = progress(Math.abs(dt), hourly ? 2.6 : 1.8, 0);
  let x = 76, y = 15;
  for (let i = 0; i<11; ++i) {
    const v = t/3 - i*0.031;
    const a = 0.112*sin(v) + 0.075*sin(v*1.5) + (hourly ? 0.32 : 0.11)*kick*sin(v*2);
    x += 3.4*sin(a);
    y += 3.4*cos(a);
    g.fillEllipse(x+1, y+0.9, 1.62, 2.36, 0x091121, AA);
    g.fillEllipse(x, y, i%2 ? 0.82 : 1.75, 2.23, 0x9c582c, AA);
    if (i%2) g.thickLine(x-0.25, y-1, x+0.25, y+1, 1.1, 0xffebac, AA);
    else g.ring(x, y, 0.85, 1.67, 0xffc668, AA);
  }
  y+=5.5;
  const points = [];
  const twist = 0.28*sin(t/3) + 0.12*sin(t) + kick*sin(t/2);
  for (let i = 0; i<10; ++i) {
    const r = i%2 ? 3.9 : 8.2, phi = twist + TAU*i/10;
    points.push([x+r*sin(phi), y-r*cos(phi)]);
  }
  g.fillPolygon(points.map(([u, v]) => [u+1.6, v+2.1]), 0x091622, { ...AA, a: 0.82 });
  g.fillPolygon(points, 0xffc555, AA);
  g.fillPolygon(points.map(([u, v]) => [x+(u-x)*0.66, y+(v-y)*0.66]), 0x198a92, AA);
  g.fillCircle(x-0.55, y-0.95, 1.65, 0x89f9e2, AA);
  const gleam = 0.5+0.5*sin(t/2);
  g.thickLine(...points[0], ...points[9], 1.1, 0xfff6bf, { ...AA, a: gleam });
}

export default {
  name: 'Alpine Sweethearts',
  blurb: 'Hours ride on a mountain shield and minutes on a winged heart. A fresh heart flips into place each minute, flashing its brass clasp, and both pins change on the hour.',
  fps: 30,
  frame(g, ctx) {
    ctx.lcd.backlight(1-0.62*ctx.night);
    g.draw(DENIM, 0, 0);
    charm(g, ctx.fields);
    souvenir(g, ctx.fields, 0);
    souvenir(g, ctx.fields, 1);
  },
};
