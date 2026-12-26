// Two pairs of opposed cutting tools. Each 8x8 has one cut number and one
// length of toothed rack. The 5.75 mm dead strip between them is the throat.
// At impact every point of a punch is pressed into that same line, regardless
// of its outline. The two sides of the time boundary therefore always meet.
import { clamp, fract, secOf, smoothstep, TAU, hash } from '../js/kit.js';

// Drop-forged punch faces with a stepped shoulder, thick left heel,
// undercut nose and chamfered tips. / marks a polished knife edge.
// The eight borrows an extra row from the rack to open both counters.
const dies = [
  ['.////.', '/#..#/','/#..##','##..##','##..#/','.####.'],
  ['..//..', './/#..','/.##..','..##..','..##..','/####/'],
  ['.////.', '/...##','...//#','..//#.','./#...','/####/'],
  ['/////.', '/...##','..////','....##','/#..##','.####.'],
  ['.././/', './..##','/#..##','/#####','....##','....##'],
  ['./////', '/#....','/////.','....##','/...##','.####.'],
  ['..///.', './#...','/////.','##..##','##..##','.####.'],
  ['//////', '/...##','...//#','..//#.','..##..','..##..'],
  ['.////.','/#...#','/#...#','.////.','##...#','##...#','.####.'],
  ['.////.', '/#..##','##..##','.###/#','.../#.','.###..'],
].map(rows => {
  const cuts = [];
  for (let y = 0; y < rows.length; ++y) for (let x = 0; x < 6; ++x) {
    if (rows[y][x] !== '.') cuts.push({ x: x + 1, y, edge: rows[y][x] === '/' });
  }
  return cuts;
});

const cool = [0, .56, 1], ice = [.43, 1, .95], red = [1, .18, 0], gold = [1, .69, .14];
const oil = [.35, 0, .81], flare = [1, .86, .44], white = [1, 1, 1];

// Accumulate light within this tile. A press narrows the actual strokes so
// adjacent teeth can coincide. Bilinear coverage keeps the die edges moving.
function spot(out, tile, x, y, rgb, power) {
  const ix = Math.floor(x), iy = Math.floor(y);
  for (let v = iy; v <= iy + 1; v++) for (let u = ix; u <= ix + 1; u++) {
    if (u < 0 || v < 0 || u > 7 || v > 7) continue;
    const k = 3 * (64 * tile + v * 8 + u);
    const a = power * (1 - Math.abs(u - x)) * (1 - Math.abs(v - y));
    out[k] += a * rgb[0];
    out[k + 1] += a * rgb[1];
    out[k + 2] += a * rgb[2];
  }
}

export default {
  name: 'Chop Shop',
  blurb: 'Cold steel hours bite down on red-hot minutes. The dies stamp a fresh minute through the gap, and all four strike together on the hour.',
  // Close opal blends the three dies in each clear 2020 package while
  // preserving the pitch of the rack and the cross between the four tiles.
  layouts: ['s3m-2x2'], look: { look: 'opal', gap: .1 },
  fps: 60, brightness: .56, dither: true,
  frame({ date, night, out }) {
    const h = date.getHours(), m = date.getMinutes(), sec = secOf(date);
    const t = sec > 30 ? sec - 60 : sec;
    const big = (m + (t < 0 ? 1 : 0)) % 60 === 0;
    const digits = [Math.floor(h / 10), h % 10, Math.floor(m / 10), m % 10];
    const crank = TAU * sec / 3;
    const strike = smoothstep(-.45, 0, t) * (1 - smoothstep(.02, .49, t));
    const load = smoothstep(-1.1, -.5, t) * (1 - smoothstep(-.5, -.28, t));
    const spring = t > .46 ? Math.sin((t - .46) * 21) * Math.exp(-6 * (t - .46)) : 0;

    for (let i = 0; i < 4; i++) {
      const top = i < 2, left = (i & 1) === 0;
      const seamX = left ? 7 : 0, seamY = top ? 7 : 0;
      const sign = top ? -1 : 1, inward = left ? 1 : -1;
      const moving = !top || big;
      const hit = strike * (moving ? 1 : .16);
      const away = .086 * (1 - Math.cos(crank + (left ? .3 : -.3))) + .35 * load + spring;
      const factor = (1 - hit) * (1 - .085 * load);
      const blink = smoothstep(1, .6, Math.abs(t));
      const deep = digits[i] === 8;
      for (const cut of dies[digits[i]]) {
        const x = cut.x + (big ? (seamX - cut.x) * hit * .95 : 0);
        const y = seamY + sign * ((top ? 7 - cut.y : (deep ? 1 : 2) + cut.y) * factor + away * (1 - hit));
        const gleam = Math.max(0, Math.cos(.49 * (x + sign * y) - crank)) ** 10;
        const c = top ? (cut.edge ? ice : cool) : (cut.edge ? gold : red);
        const a = (.84 + .16 * gleam) * (moving ? smoothstep(1, .72, hit) : 1);
        spot(out, i, x, y, c, a);
        if (gleam > .01) spot(out, i, x, y, top ? white : flare, gleam * .7 * a);
      }

      // Opposed racks run in opposite directions. Teeth are offset by one
      // pitch so that a gap on one side meets the tip on the other.
      for (let j = -2; j <= 5; j++) {
        const x = 2 * j + (top ? 0 : 1) + sign * 2 * fract(sec / 2);
        const recess = deep ? 1 - hit : 0;
        const a = .55 - .39 * recess + (.18 - .10 * recess) * Math.cos(.4 * (x + i * 8) - crank) + .46 * strike;
        const y = seamY + sign * .45 * load;
        spot(out, i, x, y, top ? ice : gold, a);
        spot(out, i, x + sign * .64, y + sign * .76, top ? cool : red, a * (.46 - .34 * recess));
      }
      // Oil-blue slide blocks hold the far ends of the two plungers.
      for (let j = 0; j < 3; j++) {
        const d = 2 + j * 2 - Math.cos(crank) * .48;
        spot(out, i, 7 - seamX, seamY + sign * d * (1 - .7 * hit), oil, .36 + .36 * blink);
      }
      if (big) {
        // A travelling temper line chases up each side of the cross.
        const wave = smoothstep(-1.42, 0, t) - smoothstep(0, 1.65, t);
        for (let j = 0; j < 4; j++) {
          const d = (j * 2 + 1) * (1 - .4 * hit);
          spot(out, i, seamX, seamY + sign * d, flare, wave);
        }
      }
      if (t > 0 && t < 1.1) {
        for (let j = 0; j < (big ? 11 : 5); j++) {
          const p = clamp(t / (.32 + .74 * hash(i, j)));
          const x = big ? seamX - inward * (2 + 8 * hash(j, i)) * p : 7 * hash(i + 1, j) + (hash(j, i) - .5) * 7 * p;
          const y = seamY + sign * (big ? 10 : 5) * p * (.3 + hash(j + 7, i)) + 4 * p * p;
          spot(out, i, x, y, flare, Math.sin(Math.PI * p) * .84);
        }
      }
    }
    // Each tile is thermally isolated and drives itself. Roll off the faint
    // skirts of the glints and reserve at most 29 full PWM channels per tile
    // for the strike, about .73 W before idle current and the S3 itself.
    for (let k = 0; k < out.length; k += 192) {
      let sum = 0;
      for (let j = k; j < k + 192; j++) {
        const v = Math.min(1, out[j]);
        sum += out[j] = v * smoothstep(.031, .084, v);
      }
      const dim = (1 - .59 * night) * Math.min(1, 51 / sum);
      for (let j = k; j < k + 192; j++) out[j] *= dim;
    }
  },
};
