// A capacitor in cross-section. Two mirror-image brass combs lie on either
// side of the seam. The empty strip, deeper than a row of LEDs, is the glass.
// Each figure is a folded strip of foil with bright, exposed cut ends.
import { clamp, hash, secOf, smoothstep, TAU } from '../js/kit.js';

// Work in the oblique basis of the board. Rightward steps partially cancel
// the lean of a column. Backward steps make especially long diagonals.
// The outside rows are the two bare edges where charge concentrates.
const foils = [
  ['oooo.', 'o...o', 'o...o', 'o...o', 'o...o', 'o...o', '.oooo'],
  ['.oo..', 'ooo..', '..o..', '..oo.', '...o.', '...o.', '.oooo'],
  ['.ooo.', 'oo..o', '....o', '..ooo', '.oo..', '.o...', '.oooo'],
  ['oooo.', '...oo', '...o.', '..oo.', '....o', 'o...o', '.ooo.'],
  ['o..o.', 'o..o.', 'o..o.', 'o..o.', 'ooooo', '....o', '....o'],
  ['oooo.', 'o....', 'o....', '.ooo.', '....o', '.o..o', '..ooo'],
  ['..oo.', '.o...', 'oo...', 'oooo.', 'o...o', 'oo..o', '.ooo.'],
  ['ooooo', 'o..oo', '...o.', '...o.', '...o.', '...o.', '...o.'],
  ['oooo.', 'o...o', 'o...o', 'ooooo', 'o...o', 'o...o', '.oooo'],
  ['oooo.', 'o...o', 'o...o', '.oooo', '....o', '...oo', '.ooo.'],
].map(rows => {
  const points = [];
  for (let y = 0; y < rows.length; y++) for (let x = 0; x < 5; x++)
    if (rows[y][x] === 'o') points.push({ x, y });
  return points;
});

// Coils, phosphor and the pinch of white light at the head of an arc.
const anode = [.49, 1, .07], cathode = [.67, .22, 1];
const brass = [1, .44, 0], plate = [.36, 0, .7], arc = [.41, .85, 1];
const pearl = [1, 1, .87];

// The 16x8 boards are chained in alternating columns. In particular, do
// not interpolate through the gap between boards as if it were a row.
function dot(out, side, x, y, c, gain) {
  const a = Math.floor(x), b = Math.floor(y);
  for (let u = a; u < a + 2; ++u) for (let v = b; v < b + 2; ++v) {
    if (u < 0 || u > 15 || v < 0 || v > 7) continue;
    const k = 3 * (side * 128 + u * 8 + (u % 2 ? 7 - v : v));
    const w = gain * (1 - Math.abs(u - x)) * (1 - Math.abs(v - y));
    out[k] += w * c[0];
    out[k + 1] += w * c[1];
    out[k + 2] += w * c[2];
  }
}

function comb(out, side, sec, t, big) {
  const dir = side ? -1 : 1, x = side ? 13 : 2, y = side ? 0 : 7;
  const ph = TAU * sec / 4;
  const spark = .5 + .5 * Math.cos(ph);
  const gather = smoothstep(-1.2, -.12, t) * (1 - smoothstep(0, .74, t));
  const charge = .59 + .23 * spark + .46 * gather;
  const cy = y - dir * 5;
  // Brass terminals marked for polarity, with a little corona between
  // terminal and comb. The sparks meet at both ends of the same field line.
  for (let u = -1; u <= 1; ++u) {
    dot(out, side, x + u, cy, brass, charge);
    if (!side && u) dot(out, side, x, cy + u, brass, charge);
  }
  const head = 2 + 11 * (.5 - .5 * Math.cos(ph));
  for (let j = 0; j < 16; j++) {
    const d = Math.abs(head - j);
    const pulse = smoothstep(2.8, 0, d);
    dot(out, side, j, y, plate, .10 + .06 * Math.sin(.8 * j + ph * 2));
    dot(out, side, j, y, arc, .49 * pulse + gather * .34);
    if (j % 2 === side) dot(out, side, j, y, brass, .14 + .29 * pulse);
  }
  const bolt = .19 + .35 * Math.sin(ph * 2) ** 2 + .51 * gather;
  for (let j = 1; j <= (side ? 4 : 3); j++) {
    const wiggle = (.4 + .74 * gather) * Math.sin(ph * 7 + j * 4) * Math.sin(j * Math.PI / 5);
    dot(out, side, x + wiggle, y - j * dir, arc, bolt);
  }
  if (big && Math.abs(t) < 1.6) {
    // The hour discharges a second time. Forks run out past the terminals
    // and follow the two short ends of the stack.
    const a = Math.abs(t) / 1.6;
    const reach = 15 * Math.sin(a * Math.PI);
    for (let j = 0; j < 16; j++) {
      const z = side ? j : 15 - j;
      const d = Math.abs(j - reach);
      dot(out, side, z, y, pearl, .93 * smoothstep(4, 0, d) * Math.sin(a * Math.PI));
    }
    for (let j = 0; j < 8; j++) {
      const k = .92 * Math.sin(Math.PI * a) * smoothstep(2.6, 0, Math.abs(j - reach * .5));
      dot(out, side, x - dir * (1.4 + .56 * Math.cos(t * 25 + j)), y - dir * j, pearl, k);
    }
  }
}

export default {
  name: 'Leyden Jar',
  blurb: 'Read the lime foil by the plus for hours and the violet foil by the minus for minutes. The glass between them catches a spark each minute, then a double discharge on the hour.',
  // Smoke leaves each charge as a hard point and keeps the two narrow
  // counters of the slanted eight open, even on a brilliantly lit foil.
  layouts: ['para-stack'], look: 'smoke',
  fps: 60, brightness: .72, dither: true,
  frame({ date, night, out }) {
    const h = date.getHours(), m = date.getMinutes(), sec = secOf(date);
    const t = sec > 30 ? sec - 60 : sec;
    const next = (m + (t < 0 ? 1 : 0)) % 60;
    const big = next === 0;
    const glyph = [Math.floor(h / 10), h % 10, Math.floor(m / 10), m % 10];
    for (let side = 0; side < 2; side++) comb(out, side, sec, t, big);

    for (let slot = 0; slot < 4; slot++) {
      const side = slot >> 1;
      const active = big || slot === 3 || (slot === 2 && next % 10 === 0);
      const ox = (side ? 0 : 5) + 6 * (slot % 2);
      const foil = side ? cathode : anode;
      const wire = side ? 0 : 7;
      const age = active ? Math.abs(t) : 5;
      // A branching leader jumps into the new strip. Only the copper
      // behind its front is charged. The old strip drains in reverse.
      const sweep = 8 * smoothstep(.06, .58, age);
      const after = 1 - smoothstep(.4, 1.14, age);
      for (const p of foils[glyph[slot]]) {
        const x = ox + p.x, y = p.y + side;
        const away = Math.abs(y - wire);
        const grain = hash(x, y, slot) * .6;
        const f = smoothstep(away - .95, away + .4, sweep - grain * after);
        const flare = Math.max(0, Math.cos(.62 * x + .92 * y - TAU * sec / 2)) ** 8;
        const gain = f * (.82 + .18 * flare);
        dot(out, side, x, y, foil, gain);
        if (gain > 0) {
          const glint = (away === 1 || away === 7 ? .12 : 0) + flare * .32 + after * .63;
          dot(out, side, x, y, pearl, gain * glint);
        }
      }
      if (active && age < .8) {
        // On carries the leaders share a root. At the hour all four fan
        // out from one white spark in the centre, across both combs.
        const root = big ? (side ? 8 : 7) : next % 10 === 0 ? 5 : ox + .3;
        const end = ox + (slot % 2 ? 4 : 0);
        const body = smoothstep(.7, .28, age);
        const foot = 7 * smoothstep(.18, .52, age);
        for (let j = 0; j <= 7; j += .5) {
          const a = body * smoothstep(-1, 1, j - foot);
          const dx = Math.sin(j * 2.4 + 4 * slot + 23 * t) + .48 * Math.sin(j * 4.7 - 13 * t);
          const x = root + (end - root) * j / 7 + Math.sin(Math.PI * j / 7) * dx;
          const y = wire + (side ? j : -j);
          dot(out, side, x, y, arc, .67 * a);
          if (j > 3) dot(out, side, x + (j - 3) * Math.cos(9 * t) * .54, y, pearl, a * .35);
        }
        const energy = 1 - smoothstep(0, .8, age);
        for (let j = -1; j < 2; ++j) {
          const x = root + j * (1 + .94 * Math.sin(16 * t));
          dot(out, side, x, wire, pearl, energy);
          dot(out, 1 - side, x, 7 - wire, arc, energy);
        }
      }
    }
    // Limit each narrow board separately as the arc crosses. At .72 master
    // brightness 75 simultaneous channels cost 270 mA plus the idle load.
    for (let p = 0; p < 768; p += 384) {
      let total = 0;
      for (let k = p; k < p + 384; k++) total += out[k] = clamp(out[k]);
      const dim = (1 - .64 * night) * Math.min(1, 75 / total);
      for (let k = p; k < p + 384; k++) out[k] *= dim;
    }
  },
};
