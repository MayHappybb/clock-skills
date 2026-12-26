// Knucklebones. A pair of coloured gaming pieces tossed on the back of a
// hand. The large bones are faceted in 3D. Their dark intaglio marks are
// placed on opposite faces with the reverse carving upside down, so a
// half-turn about the long axis shows the next time upright.
import { TAU, clamp, smoothstep, secOf, fract } from '../js/kit.js';

// Ten cuts of a V chisel in an 8 x 12 field. The serifs flare towards
// the knuckles. Each polygon after the first is a counter, or island.
const cuts = [
  [[0,2, 2,0, 6,0, 8,2, 8,10, 6,12, 2,12, 0,10],
   [2.5,3, 3.5,2, 5.5,2.6, 5.5,9, 4.5,10, 2.5,9.4]],
  [[.3,3.3, 4.4,0, 6,0, 5.7,2, 5.7,9.5, 8,10.2, 8,12, .5,12, .5,10.2, 3,9.5, 3,3.4, .3,5.1]],
  [[0,1.7, 2.4,0, 6,0, 8,1.8, 8,4.7, 2.9,9.6, 5.9,9.6, 8,8.1, 8,12, 0,12, 0,9.7, 5.5,4.1, 5.4,2.5, 3,2.1, 0,4.1]],
  [[0,0, 8,0, 8,2.1, 5.1,5, 8,6.6, 8,10, 5.8,12, 2.2,12, 0,10, 0,8.5, 3.3,9.9, 5.5,9.4, 5.5,7.5, 2.2,6.2, 2.2,5, 5,2.3, 1.8,2.3, 0,3.1]],
  [[4,0, 6.9,0, 6.9,7, 8.4,7, 8.4,9.3, 6.9,9.3, 7.5,12, 3.4,12, 4.2,9.3, -.4,9.3, -.4,7],
   [1.9,7, 4.4,3.1, 4.4,7]],
  [[.5,0, 8,0, 8,2.4, 2.9,2.4, 2.6,4.7, 6.1,4.4, 8,6.6, 8,10, 5.9,12, 1.9,12, 0,10.3, 0,8.3, 3,9.9, 5.4,9.3, 5.4,7.3, 4.2,6.7, 0,7.3]],
  [[8,0, 5.4,2.4, 3.1,4.4, 6.1,4.4, 8,6.4, 8,10, 6,12, 2,12, 0,10, 0,4.6, 4.7,0],
   [2.5,7, 5.4,6.4, 5.4,9.1, 4.2,10, 2.5,9.5]],
  [[0,0, 8,0, 8,2.4, 4.3,9, 4.5,12, .5,12, 1.8,8.2, 5.2,2.5, 2.4,2.5, 0,4.2]],
  [[0,1.9, 2,0, 6,0, 8,1.9, 8,4.3, 6.5,5.8, 8,7.3, 8,10, 6,12, 2,12, 0,10, 0,7.3, 1.5,5.8, 0,4.3],
   [2.4,2.3, 5.6,2.3, 5.6,4.2, 4,4.9, 2.4,4.2],
   [2.3,7.6, 4,6.7, 5.7,7.6, 5.7,9.7, 2.3,9.7]],
  [[0,2, 2,0, 6,0, 8,2, 8,7.5, 3.5,12, 0,12, 4.9,7.6, 1.9,7.6, 0,5.5],
   [2.5,2.9, 3.8,2.1, 5.5,2.5, 5.5,5.1, 2.5,5.6]],
];

// The hub raster is already row-major. A scanline needs only one row of
// spare memory. Horizontal coverage is exact, vertical coverage sampled
// three times. Keep all lighting in linear RGB until the board quantises it.
const row = new Float32Array(64), crossings = new Float32Array(64);
function fill(out, xy, rgb, amount = 1) {
  let bottom = 0, top = 64, left = 64, right = 0;
  for (let i = 0; i < xy.length; i += 2) {
    const x = xy[i], y = xy[i + 1];
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  left = Math.max(0, Math.floor(left)); right = Math.min(64, Math.ceil(right));
  if (right <= left || amount <= 0) return;
  for (let y = Math.max(0, Math.floor(top)); y < Math.min(64, bottom); y++) {
    row.fill(0, left, right);
    for (let s = 0; s < 3; s++) {
      const h = y + (s + .5) / 3;
      let n = 0;
      for (let i = 0, j = xy.length - 2; i < xy.length; j = i, i += 2) {
        const a = xy[i + 1], b = xy[j + 1];
        if ((h < a) === (h < b)) continue;
        const x = xy[i] + (xy[j] - xy[i]) * ((h - a) / (b - a));
        let k = n++;
        while (k && crossings[k - 1] > x) {
          crossings[k] = crossings[k - 1];
          --k;
        }
        crossings[k] = x;
      }
      for (let k = 0; k < n; k += 2) {
        const a = Math.max(0, crossings[k]), b = Math.min(64, crossings[k + 1]);
        for (let x = Math.floor(a); x < b; x++) row[x] += Math.min(x + 1, b) - Math.max(x, a);
      }
    }
    for (let x = left; x < right; x++) {
      const a = amount * row[x] / 3;
      if (a <= 0) continue;
      const k = (y * 64 + x) * 3;
      out[k] += (rgb[0] - out[k]) * a;
      out[k + 1] += (rgb[1] - out[k + 1]) * a;
      out[k + 2] += (rgb[2] - out[k + 2]) * a;
    }
  }
}
function ball(out, x, y, r, c, a = 1) {
  const end = Math.min(64, x + r + .5), base = Math.min(64, y + r + .5);
  for (let v = Math.max(0, Math.floor(y - r - .5)); v < base; ++v) {
    for (let u = Math.max(0, Math.floor(x - r - .5)); u < end; ++u) {
      const d = (u + .5 - x) ** 2 + (v + .5 - y) ** 2;
      if (d >= (r + .5) * (r + .5)) continue;
      const g = a * Math.min(1, r + .5 - Math.sqrt(d));
      const k = 3 * (v * 64 + u);
      out[k] += (c[0] - out[k]) * g;
      out[k + 1] += (c[1] - out[k + 1]) * g;
      out[k + 2] += (c[2] - out[k + 2]) * g;
    }
  }
}

// Lobes at the four corners with a deep waist hollowed between them.
// Positive z is towards the viewer. A turn exchanges front and back.
const rim = [-13.6,-6.4, -11.4,-10.5, -7,-10.5, -2,-8.5, 2,-8.5, 7,-10.5, 11.4,-10.5, 13.6,-6.4,
  12.4,-2, 12.4,2, 13.6,6.4, 11.4,10.5, 7,10.5, 2,8.5, -2,8.5, -7,10.5, -11.4,10.5, -13.6,6.4, -12.4,2, -12.4,-2];
const dark = [0,0,.011], white = [1,1,.83];
const honey = {
  face: [1,.69,.29], edge: [1,.32,.054], light: [1,.94,.65],
  shade: [.48,.071,.04], facet: [.76,.17,.063], side: [.21,.045,.033],
};
const lagoon = {
  face: [.19,.94,.83], edge: [.036,.51,.65], light: [.67,1,.98],
  shade: [0,.14,.32], facet: [0,.34,.49], side: [.054,.033,.19],
};
function bone(out, value, x, y, roll, tilt, scale, hue, ph) {
  const a = Math.sin(tilt) * scale, b = Math.cos(tilt) * scale;
  const cr = Math.cos(roll), sr = Math.sin(roll);
  function project(path, z, sx = 1, sy = 1, dx = 0, dy = 0) {
    const pts = [];
    for (let i = 0; i < path.length; i += 2) {
      const u = path[i] * sx + dx;
      const v = (path[i + 1] * sy + dy) * cr - z * sr;
      pts.push(x + b * u - a * v, y + a * u + b * v);
    }
    return pts;
  }
  const back = project(rim, -3.4), front = project(rim, 3.4);
  fill(out, back, hue.side);
  for (let i = 0; i < rim.length; i += 2) {
    const j = (i + 2) % rim.length, dx = rim[j] - rim[i];
    if (dx * sr >= 0) continue;
    const h = Math.abs((rim[i] + rim[j]) / 2);
    const c = h < 2 ? hue.facet : h < 6 ? hue.side : h < 10 ? hue.shade : hue.facet;
    fill(out, [front[i],front[i+1],front[j],front[j+1],back[j],back[j+1],back[i],back[i+1]], c);
  }
  fill(out, front, hue.edge);
  fill(out, project(rim, 3.4, .93, .88, -.18, -.25), hue.face);
  fill(out, project([-12,-6, -10.5,-9, -7,-9, -2,-7.1, -10,-7.6], 3.4), hue.light);
  fill(out, project([7,-9, 10.3,-9, 11.7,-6.3, 8,-7.6],3.4), hue.light);
  // A lip catches the key light below the cut, before the dark well.
  for (let i = 0; i < 2; i++) {
    const glyph = cuts[i ? value % 10 : Math.floor(value / 10)];
    const ox = i ? 1.42 : -9.45;
    fill(out, project(glyph[0], 3.4, 1, 1, ox, -5.26), hue.light, .96);
    fill(out, project(glyph[0], 3.4, 1, 1, ox, -6), dark);
    for (let j = 1; j < glyph.length; j++) fill(out, project(glyph[j], 3.4, 1, 1, ox, -6), hue.face);
  }
  const glint = Math.max(0, Math.cos(ph)) ** 12;
  const p = project([-10.5, -8.7], 3.4);
  ball(out, p[0], p[1], 1.35, white, glint * cr);
}

// Fingers fan out from the right cuff. The wrist rocks as the two large
// bones land in different places. A second hinge curls just the fingertips.
const rose = [.88,.23,.17], blush = [1,.42,.24], light = [1,.65,.37];
const wine = [.37,.048,.078], ink = [.13,0,.043], nail = [1,.83,.57];
const silk = [.044,.081,.42], hem = [.094,.29,.72];
function hand(out, wave, press, tip, wide) {
  function piece(path, colour, finger = 0) {
    const p = [];
    for (let j = 0; j < path.length; j += 2) {
      const x = path[j], y = path[j + 1];
      const a = clamp((58 - x) / 54);
      const curl = smoothstep(25, 7, x) * (tip + finger * wide);
      const lift = smoothstep(59, 36, x) * press * smoothstep(16, 36, x);
      p.push(x + a * (wave * .53 - .5 * curl), y + a * wave + lift + curl);
    }
    fill(out, p, colour);
  }
  // The little finger, ring finger and middle finger spread under the
  // index. Leave an actual slot of air between adjacent silhouettes.
  piece([37,51, 25,51, 17,48.3, 12.8,48.6, 12,51.4, 18,55, 28,58, 41,59], ink, 1.2);
  piece([34,51, 21,50.2, 15,49, 13.1,50.5, 18.8,54, 31,57.7, 41,58], wine, 1.2);
  piece([14,49, 19,49.6, 23,51.2, 18,51.6, 13,50.4], blush, 1.2);
  piece([36,49, 24,46.6, 12,42.3, 6,41.3, 4,43.1, 5.4,46, 17,50, 30,54], ink, .64);
  piece([32,49, 22,47, 11,42.8, 6.6,42.5, 5.6,44.1, 17,49, 31,53.2], rose, .64);
  piece([6,43.5, 10,43.4, 14.2,45, 10.8,45.7], light, .64);
  piece([34,45, 20,40.6, 8,35.1, 3,34.7, .7,37, 2.7,40.5, 15,44.7, 32,51], ink, .18);
  piece([33,45, 20,41.6, 7.5,36.2, 3.6,35.7, 1.8,37.2, 4,39.5, 17,44.4, 32,50], rose, .18);
  piece([32,45.3, 13,39.5, 5,35.8, 2,37.2, 7.4,39.4, 19,43.2], blush, .18);
  piece([3.6,36, 7.5,36.2, 10.7,38.2, 6.8,38.5, 2.8,37.1], nail, .18);
  piece([12.9,38.5, 15.5,39.7, 13.3,43.4, 10.5,42.4], honey.edge, .18);
  piece([13.3,38.7, 14.8,39.2, 12.8,42.7, 11.7,42], honey.light, .18);
  // One plane runs from the index across the hand into broad facets
  // of warm shadow. Dark seams retain the knuckles in the smoked glass.
  piece([65,45, 47,42, 42,40, 28,41, 22,39, 16,33, 11,30, 7.5,30.4, 6.7,33.2, 12,37, 18,42, 23,46, 30,55, 39,59, 51,59, 64,66], ink, -.69);
  piece([65,46, 44,42, 30,42, 23,40, 16,34, 11,31.2, 8.4,31.6, 9,33.7, 19,41, 25,46, 31,54, 40,58, 51,58, 64,65], rose, -.69);
  piece([65,46, 46,42, 29,42, 22,39.7, 11,32.1, 9,31.8, 13,35, 22,42, 29,47, 40,50, 56,53], blush, -.69);
  piece([8.4,31.4, 11,31.2, 15,33.8, 13,34.9, 10,33.6], nail, -.69);
  piece([18,43, 26,46, 34,52, 44,55, 56,55, 55,60, 42,59, 33,55, 26,50], wine);
  piece([16,37.8, 22,41, 31,43, 36,45, 25,44], light);
  piece([28,47, 34,52.5, 43,54, 36,54], ink);
  // The folded thumb cradles the bottom edge of the turquoise bone.
  piece([60,47, 53,42, 44,40, 37,37, 32,38, 31,41, 34,44, 41,47, 45,52, 56,53], wine);
  piece([58,46, 49,42, 42,41, 36,38, 32,39, 33,42, 42,45, 47,50, 57,54], blush);
  piece([34,39, 37,38.6, 40,40.2, 39.4,42.1, 35.2,41.4], nail);
  piece([39,43.7, 46,45, 49,48.9, 46.4,48], rose);
  // Cobalt silk with a gilt double cuff, cut off by the square.
  piece([56,42, 66,44, 66,66, 51,66, 48,59, 50,50], dark);
  piece([57,43, 66,46, 66,66, 52,66, 49,59, 51,51], silk);
  piece([57,43, 66,46, 66,52, 56,56, 51,55], hem);
  piece([56,42, 59,43.7, 54,52, 52,60, 54,66, 50,66, 48.3,59, 50.6,50], honey.edge);
  piece([56,41.8, 58,43, 52.4,52, 50.8,60, 49,59, 51,50], honey.face);
  piece([62,47, 64.2,51.2, 60,55, 58.8,51], honey.light);
  piece([59,56, 61.3,60, 58,64, 56.4,60], lagoon.face);
}

// A jack has three mutually perpendicular steel rods, four ball tips and
// two spikes. Rotate all of them together before projecting and depth sort.
function jack(out, x, y, size, angle, roll, paint) {
  const c = Math.cos(angle), s = Math.sin(angle), a = Math.cos(roll), b = Math.sin(roll);
  const v = Math.SQRT1_2;
  const rods = [];
  for (let j = 0; j < 6; j++) {
    const sign = j < 3 ? 1 : -1;
    const u = j % 3 === 0 ? 1 : 0;
    const w = !u ? (j % 3 === 1 ? v : -v) : 0, z = u ? 0 : v;
    const dx = u * a - z * b, dz = u * b + z * a;
    rods.push({ x: (c * dx - s * w) * sign, y: (s * dx + c * w) * sign, z: dz * sign, tip: !!u });
  }
  rods.sort((p,q) => p.z - q.z);
  for (const rod of rods) {
    const endX = x + size * rod.x, endY = y + size * rod.y;
    const dx = .24 * size * rod.y, dy = -.24 * size * rod.x;
    const shade = smoothstep(-.28, .28, rod.z);
    const side = [0,0,0], knob = [0,0,0];
    for (let i = 0; i < 3; i++) {
      side[i] = paint.facet[i] + (paint.face[i] - paint.facet[i]) * shade;
      knob[i] = paint.shade[i] + (paint.edge[i] - paint.shade[i]) * shade;
    }
    fill(out, [x+dx,y+dy, endX,endY, x-dx,y-dy], side);
    if (!rod.tip) {
      ball(out, endX, endY, size * .31, knob);
      ball(out, endX - .067 * size, endY - .11 * size, .155 * size, paint.light);
    }
  }
  ball(out, x, y, size * .34, paint.face);
  ball(out, x - size * .1, y - size * .1, size * .17, white);
}

const scarlet = { face: [1,.35,.13], edge: [1,.17,.11], light: [1,.84,.47],
  shade: [.57,.033,.14], facet: [.73,.049,.074] };
// Two of the little jacks return to the palm. The rest carry on over
// the fingertips. Each row gives launch x, landing x, landing y, height,
// radius and glaze. All start at y=50, hidden just behind the hand.
const tosses = [
  [32, 38, 50, 24, 4.4, scarlet], [35, -25, 74, 35, 5, honey],
  [31, 86, 74, 31, 5.2, scarlet], [37, -5, 74, 56, 4.4, lagoon],
  [32, 73, 74, 56, 4.5, honey], [43, 25, 50, 42, 4, scarlet],
];
const arc = (age) => {
  const p = fract(age);
  return 4 * p * (1 - p);
};

export default {
  name: 'Knucklebones',
  blurb: 'Read the honey bone for hours and the turquoise one for minutes. A flick of the wrist turns the minute over, then sends the whole handful flying on the hour.',
  // Close opal blends the small facets of the fingers. Broad chisel cuts
  // and two open counters in the eight survive this very shallow gap.
  layouts: ['hub'], look: { look: 'opal', gap: .1 },
  fps: 60, brightness: .46, dither: true,
  frame({ date, out, night }) {
    const sec = secOf(date), minute = date.getMinutes();
    const t = sec > 30 ? sec - 60 : sec;
    const big = (minute + (t < 0 ? 1 : 0)) % 60 === 0;
    const ph = TAU * sec / 3;
    const left = arc(sec / 3 + .5), right = arc(sec / 2.4 + .5);
    const age = Math.abs(t);
    const cast = smoothstep(1.2, .06, age);
    const scatter = big ? smoothstep(1.55, .1, age) : 0;
    const wave = .84 * Math.sin(ph);
    const press = (1 - right) ** 4 * 1.13 + .54 * Math.cos(sec * TAU / 2.4) - cast * 1.2;
    const tip = (1 - left) ** 3 * 1.25 - .64 * left - 1.3 * scatter;
    if (big && age < 1.8) {
      for (let j = 0; j < tosses.length; j++) {
        const [a,b,y1,height,size,hue] = tosses[j];
        const p = (t + 1.66 - j * .1) / 2.8;
        if (p <= 0 || p >= 1) continue;
        const x = a + (b - a) * p;
        const y = 50 + (y1 - 50) * p - height * 4 * p * (1 - p);
        const reach = smoothstep(0, .04, Math.min(p, 1 - p));
        jack(out, x, y, size * reach, ph * 2 + j * 5, -ph, hue);
      }
    }
    hand(out, wave, press, tip, scatter * 2.8);

    // The little red jack bounces on the minute bone itself. Its support
    // drops with the minute then launches it out of frame at the flip.
    const minuteX = 47.4 + .53 * Math.cos(ph);
    const minuteY = 29.1 + press - right * 5.3 - cast * 9;
    const perch = -.6 + 3.8 * Math.sin(ph - .86);
    const redY = minuteY - 15.1 - arc(sec / 1.2 + .3) * 2 + perch * .23 - cast * 12;
    const small = arc(sec / 1.5 + .1);
    jack(out, 26.5 + 1.42 * Math.sin(ph), 37 + wave - 5.6 * small - scatter * 26, 4.65, ph + .54, ph * 1.5 + .68, honey);
    jack(out, minuteX + perch, redY, 5.95, -ph + .55, ph * 2 + .74, scarlet);

    // The old engraving narrows to zero exactly at the time boundary.
    // No old marks are drawn on the rear face, even on a seek to midnight.
    const spin = 1 - Math.min(1, age / .68);
    const roll = (t < 0 ? 1 : -1) * Math.PI / 2 * spin * spin;
    const nod = 1 - spin * spin;
    bone(out, date.getHours(), 16 + .45 * Math.sin(ph), 20.5 + wave - left * 5 - scatter * 3,
      (big ? roll : 0) + (.21 + .15 * Math.cos(ph)) * (big ? nod : 1),
      -.16 + .067 * Math.sin(ph) + scatter * .37, .99, honey, ph);
    bone(out, minute, minuteX, minuteY,
      roll + (.23 + .14 * Math.sin(ph)) * nod, .15 + .07 * Math.cos(ph) - cast * .44,
      1.04, lagoon, -ph + 1.2);
    const dim = 1 - night * .65;
    for (let i = 0; i < out.length; i++) out[i] *= dim;
  },
};
