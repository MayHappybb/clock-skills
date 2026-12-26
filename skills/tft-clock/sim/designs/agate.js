// Seam of Light. Two movements on a sheet of sapphire, a little above a
// single polished agate. Everything below that glass can prise apart. The
// hands, minute track and applied markers never leave their bearings.
//
// Chalcedony has both broad, translucent swathes and very fine parallel
// bands. Draw them in the same distorted radial coordinate. As it approaches
// the edge of each eye its contours get increasingly wild. The enclosing
// seam between the eyes is also the path of the cut.
//
// Flash on a device: 3 depths of stone, two bytes per texel, and a 25.6 KB
// picture of the quartz below. The plates are generated once here. Their
// first byte is a colour along a mineral section, the second a light bias.
// An indexed 565 ramp per eye makes sliding glints cheap to render.

import { Gfx, TAU, clamp, cos, ease, mix, noise, noise2, progress, rand, rng, scale, sin, to565 } from '../js/kit.js';

const W = 160, H = 80;
const MAIN = [49, 40], SMALL = [125, 45];
const AA = { aa: true };
const GOLD = 0xf5b952, CREAM = 0xfff4ca, INK = 0x191421;
const SEAM = Int16Array.from({ length: H }, (_, y) =>
  Math.round(97 - 0.16 * y + 2.25 * sin(y * 0.14) + 3.4 * (noise(y * 0.19, 1) - 0.5) + rand(y) * 0.8));

// Distance out from the centre in panel pixels. Pale
// pinstripes occur at the boundary of two smoky, semitransparent bands.
const SMOKE = [
  [0, 0x071c2c], [7, 0x174556], [10, 0x0e3448], [10.5, 0x2b6472],
  [11.5, 0x0f4151], [15, 0x0d2837], [18, 0x224e59], [19, 0x1d6269],
  [20, 0x123949], [24, 0x0d2835], [25.5, 0x2b5564], [26.5, 0x143441],
  [30, 0x082034], [34, 0x0a2d3e], [36, 0x275060], [37, 0x1c3740],
  [38, 0x93c7bf], [39, 0x346679], [40, 0x122739], [41, 0x473137],
  [42, 0xc98a50], [43, 0xffecb9], [44, 0x955032], [46, 0xe89445],
  [48, 0xfcc16c], [49, 0x813621], [50, 0xfcdd99], [51, 0x9d4123],
  [54, 0x562121], [55, 0x200f22], [56, 0xc47636], [57, 0xfff3c8],
  [58, 0x723628], [60, 0x294459], [61, 0x95bec3], [64, 0x2d5961],
];
const HONEY = [
  [0, 0x341318], [4, 0x7e3424], [7, 0x4a1819], [8, 0x9b4421],
  [9, 0x713421], [13, 0x53191a], [16, 0x351c22], [18, 0x52211c],
  [19, 0xaa4229], [20, 0x652019], [21, 0xffdf83], [22, 0x974320],
  [25, 0xf6aa41], [26, 0xffe093], [27, 0xad561b], [29, 0x9a3218],
  [30, 0xffbb53], [31, 0xffe7ab], [32, 0x8c371f], [35, 0x4c2024],
  [36, 0xb97a5f], [37, 0x41222b], [38, 0xf3c896], [39, 0xfff0c5],
  [40, 0x5c7276], [41, 0xb7dcce], [42, 0x305962], [45, 0x1e313f],
  [46, 0x85c7be], [47, 0xd2e0c6], [48, 0x417f94], [51, 0x113948],
  [52, 0x3f8387], [53, 0xe9e7b7], [54, 0x467274], [58, 0x142634],
  [59, 0x9d5939], [61, 0xdf8c3f], [62, 0xfad49a], [64, 0x94291a],
];

function palette(stops) {
  const ramp = new Uint16Array(256 * 32);
  for (let k = 0; k < 256; ++k) {
    const pos = k / 4;
    let j = 1;
    while (pos > stops[j][0]) ++j;
    const [a, low] = stops[j-1], [b, high] = stops[j];
    const c = mix(low, high, (pos-a)/(b-a));
    for (let i = 0; i < 32; ++i) {
      const tint = scale(c, 0.38 + 0.051 * Math.min(i, 19));
      ramp[i*256+k] = to565(mix(tint, 0xfffbec, 0.031 * Math.max(0, i - 15)));
    }
  }
  return ramp;
}
const COOL = palette(SMOKE), WARM = palette(HONEY);

function section(depth) {
  const slab = new Uint16Array(W * H);
  for (let y = 0; y < H; ++y) for (let x = 0; x < W; ++x) {
    const warm = x >= SEAM[y];
    const [cx, cy] = warm ? SMALL : MAIN;
    const r = warm ? 21 : 36;
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    const broad = noise2(x/26, y/17, depth+3) - 0.5;
    const fine = noise2(x/8, y/6, depth+1) - 0.5;
    const grain = rand(x, y, depth) - 0.5;
    const u = (dx + broad * 5 + dy * (warm ? 0.15 : 0.083)) / (warm ? 1.12 : 1.043);
    const v = dy + fine * 1.25;
    const dist = Math.sqrt(u*u + v*v);
    const angle = Math.atan2(v, u);
    const scallop = 1.4 * sin((5-depth) * angle + depth) + 0.8 * sin(7 * angle + depth * 3) + 0.3 * sin(13 * angle + depth);
    const weight = progress(dist, r - 9, r + 9);
    const warp = (broad * 6 + fine * 2.1 + scallop) * (0.54 + weight);
    const seam = Math.abs(SEAM[y]-x);
    const chip = progress(seam, 2, 13);
    const d = dist + warp + grain * 0.3 + weight * (depth - 1) * 2;
    const band = clamp(Math.floor(d * 4), 0, 255);
    const light = clamp(Math.round(9 + 2.0 * chip - dy*0.045 + grain*2.6 + broad*4 + fine*3), 0, 24);
    slab[y*W+x] = band | light << 8;
  }
  return slab;
}
const PLATES = [0, 1, 2].map(section);

// The rough interior is a bed of interlocking crystal points. Three
// triangular faces share a tip, with a cap that catches the blue skylight.
function quartz() {
  const bed = new Gfx(W, H), r = rng(372);
  bed.clear(0x0a1526);
  for (let y = -3; y < H+12; y+=6) {
    for (let x = -10; x < W+15; x+=5) {
      const a = x + r()*5, b = y + r()*6;
      const w = 2 + r()*4, h = w * (1.5+r());
      const top = [a + (r()-0.5)*w*2, b-h], left = [a-w, b-h*0.4];
      const right = [a+w, b-h*0.52], mid = [a+0.24*w, b-h*0.28];
      const col = mix(0x67b2cc, 0xab81b6, r()), l = 0.24+r()*0.64;
      bed.fillPolygon([top, left, [a, b+2], right], scale(col, 0.33*l));
      bed.fillPolygon([top, left, mid], scale(col, 1.48*l));
      bed.fillPolygon([top, mid, right], scale(col, l*0.86));
      bed.fillPolygon([mid, left, [a, b+2]], scale(col, l*0.62));
      if (r() < 0.36) bed.line(...top, ...left, scale(0x9be7fa, l));
    }
  }
  // Looking into the cavity through smoked crystal gives a vignette
  // behind each movement, so the hands still stand out at the cut.
  for (const [x, y, r] of [[...MAIN, 36], [...SMALL, 19]]) {
    for (let i = 0; i<4; ++i) bed.fillCircle(x, y, r-2*i, 0x071a34, { a:0.19, aa:true });
    bed.ring(x, y, r-3, r, 0x0b1019, { a:0.58, aa:true });
  }
  return bed;
}
const ROUGH = quartz();

function glint(g, x, y, a, size) {
  if (a < 0.03) return;
  const w = a * size;
  g.fillCircle(x, y, w*1.4, 0xffeac2, { a:0.13*a, aa:true });
  g.thickLine(x-w*1.5, y, x+w*1.5, y, 0.72, 0xffffff, { a, aa:true });
  g.thickLine(x, y-w, x, y+w, 0.65, 0xffefbb, { a, aa:true });
  g.fillCircle(x, y, 1, 0xffffff, { a, aa:true });
}

const LIGHT = new Int8Array(W+H);
// The slabs run on separate rails behind the glass. At :00 the slab(s)
// being replaced have cleared the entire frame, including the bevel.
function stone(g, f, time) {
  const s = f.sec, delta = s > 30 ? s-60 : s;
  const hour = delta < 0 ? f.m===59 : f.m===0;
  const age = Math.abs(delta);
  const open = ease.inOutQuad(progress(age, hour ? 2.45 : 1.5, hour ? 0.34 : 0.13));
  const left = hour ? Math.round(open * 107) : 0;
  const right = Math.round(open * 87);
  const edge = progress(age, hour ? 3 : 2, hour ? 2.25 : 1.4);
  const leftPlate = PLATES[f.h%3], rightPlate = PLATES[f.m%3];

  // An oblique strip of skylight interrupted by two narrow mullions.
  // In the inner loop this is a pair of table fetches and an add.
  const sweep = 103 + 103 * sin(time * TAU / 15) + 16 * sin(time * TAU / 6);
  for (let i = 0; i<LIGHT.length; ++i) {
    const d = i-sweep;
    const shine = 10*progress(Math.abs(d), 24, 0) + 8*progress(Math.abs(d-15), 4, 0);
    LIGHT[i] = Math.round(shine + 2*sin(time*TAU/10 + 0.048*i));
  }
  if (open > 0) {
    g.draw(ROUGH, 0, 0);
    for (let k = 0; k<92; ++k) {
      const x = rand(k, 76)*W, y = rand(k, 11)*H;
      const v = sin(time*TAU/2 + k*13.5);
      glint(g, x, y, progress(v, 0.91, 1), 2.35);
    }
  }
  for (let y = 0; y<H; ++y) {
    const row = y*W, seam = SEAM[y], offset = y*3 >> 2;
    const a = seam-left, b = seam+right;
    for (let x = 0; x<a; ++x) {
      const v = leftPlate[row+x+left] + (LIGHT[x+offset]<<8);
      g.buf[row+x] = COOL[v>8191 ? 8191 : v<0 ? 0 : v];
    }
    for (let x = b; x<W; ++x) {
      const v = rightPlate[row+x-right] + (LIGHT[x+offset]<<8);
      g.buf[row+x] = WARM[v>8191 ? 8191 : v<0 ? 0 : v];
    }
    // Dark occlusion, honey-coloured chipped sidewalls, then a thin
    // bright polished lip that flashes just before the seam opens.
    const flash = edge * (0.5 + 0.5*cos(0.13*y + delta*6));
    if (b>a) {
      g.hline(a, y, Math.min(6, b-a), INK, { a:0.7 });
      g.hline(Math.max(a, b-4), y, Math.min(4, b-a), 0x442526);
      if (b>a+2) g.pixel(b-3, y, 0x96503b);
      if (b>a+1) g.pixel(b-2, y, 0xf0a362);
    }
    g.pixel(a-1, y, mix(0x29171b, 0xffbe5d, flash));
    g.pixel(b, y, mix(0xb97951, 0xfffbd5, 0.3+0.7*flash));
  }
  // Small pyrite inclusions flash where the oblique reflection finds
  // them. They travel with the plate to which they belong.
  for (const [x, y] of [[14, 11], [7, 24], [20, 72], [85, 8], [81, 69], [114, 14], [153, 8], [145, 71], [99, 31], [153, 53]]) {
    const sx = x + (x >= SEAM[y] ? right : -left);
    const bright = progress(Math.abs(sx+0.75*y-sweep), 13, 0);
    g.fillCircle(sx, y, 0.86, GOLD, { ...AA, a: 0.62 });
    glint(g, sx, y, bright, 2.9);
  }
  g.cost.blit += W*H;
  g.cost.box += 16*W*H;  // integer texel loads, light lookup and saturate
  if (edge>0) {
    for (let k = 0; k<6; ++k) {
      const y = 6+13*k;
      glint(g, SEAM[y]+right, y, edge*progress(sin(0.2*y+delta*8), 0.25, 1), 3.6);
    }
  }
}

// Orient local axes across and along each hand. Zero points at twelve.
function basis([cx, cy], angle) {
  const c = cos(angle), s = sin(angle);
  return (u, v) => [cx + u*c + v*s, cy + u*s - v*c];
}

function indexes(g, centre, small, light) {
  const r = small ? 18.6 : 35.6;
  g.fillCircle(...centre, r+0.3, 0x0c1023, { ...AA, a: 0.09 });
  g.ring(...centre, r-2, r+0.2, 0x080c17, { ...AA, a: 0.51 });
  g.ring(...centre, r+0.2, r+1.3, 0x100f18, { ...AA, a: 0.61 });
  g.ring(...centre, r, r+0.7, 0xf3c37b, { ...AA, a: 0.9 });
  g.arc(...centre, r-0.3, r+0.85, light, light+0.86, CREAM, { ...AA, a: 0.86 });
  g.arc(...centre, r, r+0.91, light+3, light+3.39, 0xffffff, { ...AA, a: 0.7 });
  for (let k = 0; k<60; ++k) {
    if (small && k%5) continue;
    const angle = k*TAU/60, p = basis(centre, angle);
    if (k%5) {
      g.thickLine(...p(0, r-1.8), ...p(0, r-0.89), 0.86, 0xffdaa1, { ...AA, a: 0.89 });
      continue;
    }
    const quarter = !(k%15);
    const len = small ? (quarter ? 3.2 : 1.95) : (quarter ? 6.7 : 4.4);
    const gleam = 0.5+0.5*sin(light-angle);
    const width = small ? 1.54 : quarter ? 2.42 : 1.97;
    for (const u of (!k && !small ? [-1.72, 1.72] : [0])) {
      const base = p(u, r-len-0.78), tip = p(u, r-0.91);
      g.thickLine(base[0]+0.5, base[1]+0.75, tip[0]+0.5, tip[1]+0.75, width+0.91, INK, { ...AA, a: 0.84 });
      g.thickLine(...base, ...tip, width, mix(0xc5712b, 0xffeba6, gleam), AA);
      g.thickLine(...p(u-width*0.23, r-len-0.4), ...p(u-width*0.23, r-1.1), 0.78, mix(CREAM, 0xfffffc, gleam), AA);
    }
    if (gleam>0.96 && !small) glint(g, ...p(0, r-1.4), progress(gleam, 0.96, 1), 2.05);
  }
}

// Folded dauphine hands. Different widths, lengths and metals keep the
// short hour hand visible even when both hands are on the same bearing.
function hand(g, angle, minute, light) {
  const p = basis(MAIN, angle);
  const length = minute ? 31.2 : 21.7, w = minute ? 2 : 4;
  const tip = p(0, length), base = p(0, -4.8), left = p(-w, 5.1), right = p(w, 5.1);
  const pts = [tip, left, base, right], half = 0.5+0.5*cos(angle-light);
  g.fillPolygon(pts.map(([x, y])=>[x+1.35, y+1.7]), 0x00000b, { ...AA, a: 0.67 });
  g.fillPolygon(pts, minute ? 0xc59059 : 0xc36826, AA);
  g.fillPolygon([tip, left, base], minute ? mix(0xe7ca8a, CREAM, half) : mix(0xffca68, 0xfffac4, half), AA);
  g.thickLine(...p(0, 1), ...p(0, length-0.25), minute ? 1.35 : 1.51, minute ? 0xfffdec : 0xffd063, AA);
  if (!minute) g.thickLine(...p(-1.6, 5), ...p(-0.75, 11.6), 1.05, 0xfff6d4, AA);
}
function jewel(g, centre, r) {
  g.fillCircle(...centre, r+0.61, INK, AA);
  g.fillCircle(...centre, r, GOLD, AA);
  g.fillCircle(...centre, r*0.67, 0xac3c32, AA);
  g.fillCircle(centre[0]-0.52, centre[1]-0.65, r*0.29, CREAM, AA);
}

export default {
  name: 'Seam of Light',
  blurb: 'Read the long minute hand and broad hour hand on smoke agate, with seconds sweeping the honey eye. The honey slice slides away each minute to expose raw quartz, and both halves part on the hour.',
  fps: 40,
  frame(g, ctx) {
    const f = ctx.fields, time = f.sec, light = time*TAU/10+0.7*sin(time*TAU/6);
    ctx.lcd.backlight(1-0.66*ctx.night);
    stone(g, f, time);
    indexes(g, MAIN, false, light);
    indexes(g, SMALL, true, light+0.9);
    hand(g, TAU*(f.h12+(f.m+time/60)/60)/12, false, light);
    hand(g, TAU*(f.m+time/60)/60, true, light);
    jewel(g, MAIN, 3.3);
    const p = basis(SMALL, time*TAU/60);
    g.thickLine(...p(0.71, -6), ...p(0.71, 15), 2.5, INK, { ...AA, a: 0.8 });
    g.thickLine(...p(0, -6), ...p(0, 15.5), 1.54, 0xfff8de, AA);
    g.ring(...p(0, -6), 1, 2, 0xffd069, AA);
    jewel(g, SMALL, 1.99);
  },
};
