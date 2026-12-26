// Rhombus – the 61° board has three short directions: row, column,
// and down one row and one column. Use the third for the depth of a cut.
import { TAU, clamp, smoothstep, secOf } from '../js/kit.js';

// Outlines in units of lattice cells. The upper-right and lower-left
// corners are sliced along the third axis. Inner contours are counters.
const CUTS = [
  [[0,0, 4,0, 6,2, 6,12, 2,12, 0,10], [1.6,1.8, 3.6,1.8, 4.4,2.6, 4.4,10.2, 2.4,10.2, 1.6,9.4]],
  [[0,2, 3,0, 4,0, 4,10, 5,10, 6,12, 0,12, 0,10, 2,10, 2,3, 0,4]],
  [[0,0, 4,0, 6,2, 6,5, 2,9, 2,10, 5,10, 6,12, 0,12, 0,8, 4,4, 4,2, 1,2]],
  [[0,0, 4,0, 6,2, 6,5, 5,6, 6,7, 6,12, 2,12, 0,10, 4,10, 4,7, 2,7, 1,5, 4,5, 4,2, 1,2]],
  [[0,0, 2,0, 2,6, 4,6, 4,1, 6,3, 6,12, 4,12, 4,8, 1,8, 0,7]],
  [[0,0, 6,0, 5,2, 2,2, 2,5, 4,5, 6,7, 6,12, 2,12, 0,10, 4,10, 4,7, 0,7]],
  [[0,2, 2,0, 6,0, 5,2, 2,2, 2,5, 4,5, 6,7, 6,12, 2,12, 0,10], [1.6,6.8, 4.4,6.8, 4.4,10.4, 2.4,10.4, 1.6,9.6]],
  [[0,0, 6,0, 6,4, 3,10, 3,12, 1,12, 1,9, 4,3, 4,2, 1,2]],
  [[0,0, 4.7,0, 6,1.3, 6,4.1, 4.7,5.4, 6,6.7, 6,12, 1.3,12, 0,10.7, 0,6.7, 1.3,5.4, 0,4.1],
    [1.5,1.5, 3.8,1.5, 4.5,2.2, 4.5,4.1, 1.5,4.1], [1.5,6.6, 4.5,6.6, 4.5,10.5, 2.2,10.5, 1.5,9.8]],
  [[0,0, 4,0, 6,2, 6,10, 4,12, 0,12, 1,10, 4,10, 4,7, 2,7, 0,5], [1.6,1.6, 3.6,1.6, 4.4,2.4, 4.4,5.2, 1.6,5.2]],
];

// Cut each contour into planar facets. A small signed-distance map
// covers the face and one pitch outside it, for sub-LED rolling edges.
const RES = 5, W = 8 * RES, H = 14 * RES;
function cut(contours) {
  const distance = new Int8Array(W * H), normal = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i + .5) / RES - 1, y = (j + .5) / RES - 1;
    let inside = false, nearest = Infinity, facet = 0;
    for (const edge of contours) for (let k = 0; k < edge.length; k += 2) {
      const ax = edge[k], ay = edge[k + 1];
      const bx = edge[(k + 2) % edge.length], by = edge[(k + 3) % edge.length];
      const dx = bx - ax, dy = by - ay;
      if ((ay > y) !== (by > y) && ax + dx * (y - ay) / dy > x) inside = !inside;
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
      const u = ax + t * dx - x, v = ay + t * dy - y, d = u * u + v * v;
      if (d < nearest) {
        nearest = d;
        facet = Math.round(8 * Math.atan2(v, u) / TAU) & 7;
      }
    }
    distance[i + j * W] = Math.min(127, Math.round(Math.sqrt(nearest) * 64)) * (inside ? 1 : -1);
    normal[i + j * W] = facet;
  }
  return { distance, normal };
}
const stones = CUTS.map(cut);

function field(stone, x, y) {
  x = (x + 1) * RES - .5; y = (y + 1) * RES - .5;
  if (x < 0 || x >= W - 1 || y < 0 || y >= H - 1) return -1;
  const col = Math.floor(x), row = Math.floor(y), i = col + row * W;
  const u = x - col, v = y - row, d = stone.distance;
  const top = d[i] + u * (d[i + 1] - d[i]);
  const base = d[i + W] + u * (d[i + W + 1] - d[i + W]);
  return (top + v * (base - top)) / 64;
}

const TOP = [[.25, 1, .12], [1, .68, 0]];
const BELT = [[0, .76, .88], [1, .06, .24]];
const SIDE = [[0, 0, .2], [.24, 0, .09]];

// As the table turns edge-on, the pavilion underneath comes into view.
// Two back-to-back pyramids each have four kite-shaped reflecting faces.
// At the hour, each of the four boards carries one upright pyramid.
function pavilion(ctx, i, X, Y, k, edge, turn, big, midnight) {
  const row = big ? Y : X, span = big ? X : Y;
  const sign = row > 0 ? 1 : -1;
  const phase = (k ? -1 : 1) * sign;
  const z = Math.abs(row) - 4;
  const q = span + phase * Math.sin(turn * 7) * 1.32;
  const shear = phase * Math.sin(turn * 4.9) * .49;
  const u = z / 3.96 + shear * q / 7;
  const v = q / ((big ? 6.7 : 5.4) * edge) - .2 * u;
  const diamond = 1 - Math.abs(u) - Math.abs(v);
  if (diamond <= -.18) return;
  const face = smoothstep(-.18, .1, diamond);
  const ray = smoothstep(-.16, .16, v + .22 * u);
  const ridge = smoothstep(.3, 0, Math.abs(u - shear * v));
  const side = smoothstep(-.13, .13, u - shear * v);
  const tilt = .5 + .5 * Math.cos(phase * 8.4 * turn + 2.5 * side + ray * 3.4);
  const strength = .81 * edge * edge * face * smoothstep(.47, .91, edge);
  const glint = ridge * tilt + .6 * smoothstep(.32, 0, Math.abs(diamond)) + .44 * tilt ** 4;
  const hue = midnight ? 1 - k : k;
  const out = ctx.out;
  for (let c = 0; c < 3; c++) {
    const low = BELT[hue][c] * (.28 + .57 * side) + SIDE[hue][c];
    const high = TOP[hue][c] * (.54 + .4 * tilt);
    const cut = low + (high - low) * ray;
    out[i * 3 + c] += strength * (cut + glint * (midnight ? .84 : .41));
  }
}

// A moving bevel often crosses an LED. Interpolate the reflections of
// both facets at the boundary, even if the brightest one is very small.
function reflection(lights, normals, col, row, c) {
  const x = Math.floor(col), y = Math.floor(row), i = y * W + x;
  const u = col - x, v = row - y;
  const a = lights[c + normals[i]], b = lights[c + normals[i + 1]];
  const d = lights[c + normals[i + W]], e = lights[c + normals[i + W + 1]];
  return (a + (b - a) * u) * (1 - v) + (d + (e - d) * u) * v;
}

function tablet(ctx, k, value, t, turn, big, midnight) {
  const base = k * 2, top = TOP[k], belt = BELT[k], side = SIDE[k];
  const a = stones[Math.floor(value / 10)], b = stones[value % 10];
  const rock = Math.sin(t * 1.23 + k * Math.PI);
  const flick = Math.cos(t * 1.73 + k * Math.PI);
  const turning = 1 - smoothstep(0, big ? .96 : .78, Math.abs(turn));
  const tilt = (.31 + .2 * rock) * (1 - turning);
  const roll = turning * Math.PI / 2;
  const fold = Math.cos(roll), edge = Math.sin(roll);
  const sign = turn < 0 ? 1 : -1;
  const width = big ? fold : 1;
  const height = (big ? 1 : fold) * Math.cos(tilt);
  const dx = (.77 + .21 * flick) * fold, dy = (.98 + .42 * rock) * fold;
  const AA = 2;
  const perspective = (big ? (k ? -1 : 1) : 1) * sign * edge / 24;
  const slant = .04 * flick * fold + .14 * edge * sign;
  const lights = ctx.state.lights;
  for (let f = 0; f < 8; f++) {
    const phi = f * TAU / 8 + .6 * flick + roll * sign;
    const sun = .5 + .5 * Math.cos(phi + 1.22 + t * .83);
    const colour = .47 + .53 * sun;
    lights[f] = colour * sun;
    lights[f + 8] = colour * (1 - sun);
    lights[f + 16] = Math.cos(phi * .53);
    lights[f + 24] = Math.sin(phi * .53);
  }
  for (let j = base; j < base + 2; j++) {
    const panel = ctx.layout.panels[j];
    for (let i = panel.start; i < panel.start + panel.count; i++) {
      const led = ctx.leds[i];
      const X = led.col - 7.5, Y = led.row + .5 - (j === base ? 8 : 0);
      const phase = .45 * X + .29 * Y + 2.34 * t;
      const co = Math.cos(phase), si = Math.sin(phase);
      let R = 0, G = 0, B = 0;
      if (fold > .28) for (let sy = 0; sy < AA; sy++) for (let sx = 0; sx < AA; sx++) {
        // Invert the perspective projection of the rotating tablet. At
        // the hour both prisms turn, on the long axis of the tower.
        const px = X + (sx + .5) / AA - .5, py = Y + (sy + .5) / AA - .5;
        const w = 1 - perspective * (big ? px / width : py / height);
        if (w < .6) continue;
        const x = px / (width * w), y = py / (height * w);
        const u = x + (x < 0 ? 7 : -1) + dx * .5 - y * slant;
        const v = y + 6 + dy * .5 + x * .035 * rock;
        const stone = x < 0 ? a : b;
        const inlay = field(stone, u, v);
        const face = smoothstep(-.24, .36, inlay);
        if (face > 0) {
          const ix = (u + 1) * RES - .5, iy = (v + 1) * RES - .5;
          const n = stone.normal;
          const hi = face * reflection(lights, n, ix, iy, 0);
          const lo = face * reflection(lights, n, ix, iy, 8);
          const line = .5 + .5 * (co * reflection(lights, n, ix, iy, 16) - si * reflection(lights, n, ix, iy, 24));
          const glint = .82 * face * line ** 9;
          R += top[0] * hi + belt[0] * lo + .9 * glint;
          G += top[1] * hi + belt[1] * lo + .82 * glint;
          B += top[2] * hi + belt[2] * lo + glint;
        }
        if (face < 1 && fold > .18) {
          const depth = Math.max(field(stone, u - dx, v - dy), field(stone, u - dx * .5, v - dy * .5));
          const z = (1 - face) * smoothstep(-.18, .38, depth) * smoothstep(.18, .33, fold);
          R += side[0] * z; G += side[1] * z; B += side[2] * z;
        }
      }
      const area = smoothstep(.28, .77, fold) / (AA * AA);
      const lip = edge ** 3 * smoothstep(1.8, .16, Math.abs(big ? X : Y));
      ctx.out[3 * i] = R * area + lip * top[0] * .38;
      ctx.out[3 * i + 1] = G * area + lip * top[1] * .38;
      ctx.out[3 * i + 2] = B * area + lip * top[2] * .38;
      if (edge > .47) pavilion(ctx, i, X, Y, k, edge, turn, big, midnight);
    }
  }
}

export default {
  name: 'Rhombus',
  blurb: 'Emerald hours sit above ruby minutes. The lower gem rolls over each minute and the whole tower turns on the hour.',
  layouts: ['para-tower'], fps: 60, brightness: .76, dither: true,
  // A close opal skin combines the three clear dies but preserves
  // the dark counters, especially where an 8 crosses a board seam.
  look: { look: 'opal', gap: .3 },
  init(ctx) { ctx.state.lights = new Float32Array(32); },
  frame(ctx) {
    const { date, t, out } = ctx, s = secOf(date), minute = date.getMinutes();
    const turn = s < 30 ? s : s - 60, big = turn < 0 ? minute === 59 : minute === 0;
    const midnight = big && date.getHours() === (turn < 0 ? 23 : 0);
    tablet(ctx, 0, date.getHours(), t, big ? turn : 1, big, midnight);
    tablet(ctx, 1, minute, t, turn, big, midnight);
    // Use the brightest board to set exposure across the whole stone.
    // 76 channel-equivalents at .76 duty plus the 128 idle currents
    // cap the busiest 8.1 cm² panel at 1.83 W.
    let peak = 0;
    const toe = .02 + .034 * ctx.night;
    for (const p of ctx.layout.panels) {
      let load = 0;
      for (let j = p.start * 3; j < (p.start + p.count) * 3; j++) {
        out[j] = clamp(out[j]) * smoothstep(toe, toe + .06, out[j]);
        load += out[j];
      }
      peak = Math.max(peak, load);
    }
    const gain = Math.min(1 - .59 * ctx.night, 76 / Math.max(peak, 1));
    for (let i = 0; i < out.length; i++) out[i] *= gain;
  },
};
