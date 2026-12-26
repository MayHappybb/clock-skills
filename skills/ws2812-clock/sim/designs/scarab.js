// Sun Bearer • The two upper hexagons are wing cases. They spring from
// the narrow space where all three plates touch. The bottom hex contains
// the jointed legs and alternating bands of a scarab's abdomen.
import { secOf, TAU, smoothstep as step } from '../js/kit.js';

const { abs, cos, sin, sqrt, min, max, floor } = Math;
const bell = (a, b, c, t) => step(a, b, t) * step(c, b, t);
const line = (d, r) => step(r, 0, abs(d));

// Gold wire inlaid in lapis. The main stroke of each sign has a second,
// tapered edge on the downstroke. Each path fits six columns. The outer
// signs ride four half-rows higher, following the rise of the wing.
const signs = [
  [[0,-4, 3,-7, 5,-5, 5,5, 2,8, 0,6, 0,-4], [1,-3, 1,5]],
  [[0,-4, 4,-8, 4,6, 2,8], [3,-5, 3,5], [1,7, 2,8, 5,5]],
  [[0,-4, 3,-7, 5,-5, 5,-3, 0,2, 0,6, 2,8, 5,5], [1,3, 1,5, 3,7]],
  [[0,-4, 3,-7, 5,-5, 5,-3, 2,0, 5,3, 5,5, 2,8, 0,6], [4,2, 4,6]],
  [[0,-6, 0,2, 1,3, 5,-1], [3,1, 3,7], [4,-8, 4,8]],
  [[5,-7, 3,-5, 1,-7, 0,-6, 0,0, 2,-2, 5,1, 5,5, 2,8, 0,6], [4,2, 4,4, 3,5]],
  [[5,-5, 3,-7, 0,-4, 0,6, 2,8, 5,5, 5,1, 3,-1, 0,2], [1,-3, 1,-1]],
  [[0,-2, 0,-6, 2,-8, 5,-5, 5,-3, 3,-1, 3,1, 2,2, 2,8], [1,3, 1,7]],
  [[3,-1, 0,-4, 0,-6, 2,-8, 5,-5, 5,-3, 0,2, 0,6, 2,8, 5,5, 5,3, 2,0], [1,3, 1,5]],
  [[5,-1, 2,2, 0,0, 0,-4, 3,-7, 5,-5, 5,5, 2,8, 0,6], [4,2, 4,4, 3,5]],
];

// In skew coordinates (d, (h-d)/2), the triangular mesh is a grid of
// rhombi. Each rhombus divides into two triangles at its short diagonal.
const stride = 26;
const key = (d, r) => (r + 24) * stride + d + 2;
function engrave(shape, d0, h0, dir, value) {
  const paths = signs[value];
  for (let j = 0; j < paths.length; j++) {
    const stroke = paths[j];
    for (let p = 2; p < stroke.length; p += 2) {
      const x = stroke[p - 2], y = stroke[p - 1];
      const dx = stroke[p] - x, dy = stroke[p + 1] - y;
      const n = dx ? abs(dx) : abs(dy) / 2;
      for (let q = 0; q <= n; q++) {
        const d = d0 + dir * (x + q * dx / n), h = h0 + y + q * dy / n;
        const k = key(d, (h - d) / 2);
        shape[k] = max(shape[k], j === 1 ? 0.53 : 1);
      }
    }
  }
}

function inlay(shape, d, h) {
  const r = (h - d) / 2, x = floor(d), y = floor(r);
  const u = d - x, v = r - y, k = key(x, y);
  return u + v <= 1
    ? (1 - u - v) * shape[k] + u * shape[k + 1] + v * shape[k + stride]
    : (u + v - 1) * shape[k + stride + 1] + (1 - u) * shape[k + stride] + (1 - v) * shape[k + 1];
}

// In LED pitches. Only the outside of a gold joint is softly shaded.
function joint(x, y, ax, ay, bx, by, width) {
  const dx = bx - ax, dy = by - ay;
  const u = min(1, max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  const r2 = (x - ax - u * dx) ** 2 + (y - ay - u * dy) ** 2;
  return step(width * width, 0.04, r2);
}

export default {
  name: 'Sun Bearer',
  blurb: 'A scarab rolls the sun between its feet, with hours inlaid in the left wing and minutes in the right. The right wing folds to change its markings each minute, and both beat to toss the sun on the hour.',
  // Smoked acrylic keeps each line of gold wire visible, even at a seam.
  layouts: ['hex-trio'], look: 'smoke', fps: 60, brightness: 0.42, dither: true,
  init({ state, leds }) {
    state.wings = [new Float32Array(stride * 40), new Float32Array(stride * 40)];
    // The hindwings pivot round the same two joints on every beat.
    state.veins = new Float32Array(2 * leds.length);
    for (const l of leds) {
      if (l.panel === 2) continue;
      const a = 10 + (l.panel === 0 ? -l.col : l.col), k = l.hr / 2 - 6;
      state.veins[2 * l.i] = Math.atan2(k, a - 3);
      state.veins[2 * l.i + 1] = sqrt(k * k + (a - 4) ** 2);
    }
  },
  frame({ date, night, leds, state, out }) {
    const H = date.getHours(), M = date.getMinutes(), sec = secOf(date);
    const t = M * 60 + sec;
    const minute = sec > 30 ? sec - 60 : sec;
    const hour = t > 1800 ? t - 3600 : t;
    const flap = step(0.79, 0.01, abs(minute));
    const whole = step(0.79, 0.01, abs(hour));
    const heave = bell(-0.9, -0.44, -0.04, minute);
    const launch = bell(-0.3, 0.55, 1.71, hour);
    const sun = -9.27 + 0.46 * sin(TAU * t / 5) + 0.17 * sin(TAU * t / 2) + 1.25 * heave - 2.72 * launch;
    const roll = 0.37 * sin(TAU * t / 6);
    const tilt = sin(TAU * t / 4);
    const bob = 0.17 * cos(TAU * t / 3) + 0.43 * heave - 0.39 * launch;
    const blink = line((t + 3.6) % 8 - 4, 0.15);
    const dim = 1 - 0.58 * night;
    const swing = sin(TAU * t / 3), lift = cos(TAU * t / 3);
    const leftBeat = 0.91 * tilt + 0.34 * sin(TAU * t / 2 - 0.38);
    const rightBeat = 0.91 * tilt + 0.34 * sin(TAU * t / 2 + 0.38);
    const [left, right] = state.wings;
    left.fill(0);
    right.fill(0);
    engrave(left, 18, -4, -1, floor(H / 10));
    engrave(left, 10, 0, -1, H % 10);
    engrave(right, 5, 1, 1, floor(M / 10));
    engrave(right, 13, -3, 1, M % 10);

    for (const l of leds) {
      const x = abs(l.x) * 0.25, y = l.y * 0.25;
      const side = l.x < 0 ? -1 : 1;
      let R = 0, G = 0, B = 0;
      if (l.panel < 2) {
        const fold = l.panel ? flap : whole;
        const a = 10 + l.col * side;
        // Roll each cover up towards its hinge. The mark turns away
        // altogether before its value changes.
        const d = 3.7 + (a - 3.7) / (1 - 0.87 * fold);
        const flutter = l.panel ? rightBeat : leftBeat;
        const h = 12 + (l.hr - 12 + (a - 2) / 17 * (flutter + 4.2 * fold)) / (1 - 0.63 * fold);
        if (d >= 2 && d <= 21 && h > -22 && h < 23) {
          const bead = max(0, cos(2.18 * d - h * 0.23));
          const top = -18.7 + 0.9 * abs(d - 10) + max(0, 6 - d) * 1.8;
          const bottom = min(18.4 - abs(d - 10), 17 - 1.22 * (d - 9)) + 1.5 * bead;
          const dist = min((h - top) / 2, (bottom - h) / 2, d - 3.36, 19.74 - d);
          const shell = step(-0.6, 0.45, dist);
          const edge = line(dist, 1.16);
          const rim = step(-0.9, 1.2, h - 9 + 0.51 * (d - 9));
          const glint = step(0.86, 1, cos(d * 0.55 + h * 0.21 - TAU * t / 5));
          const vane = step(-1.4, 0.5, top + 5 - h);
          const wave = bell(-0.2, 0.47, 1.62, hour - d / 13);
          const rimLight = edge * (0.34 + 0.35 * glint);
          // Leave a dark reveal around the engraving, including at the tips
          // where the hexagonal frame runs close to the outer numerals.
          const clear = step(6.9, 11.2, abs(h + 3.6 * step(10, 13, d)));
          const gold = rimLight * clear * step(3.9, 6, d);
          const enamel = shell * clear * (0.29 + 0.16 * vane + 0.23 * rim);
          R = gold + wave * clear * shell * (0.46 + 0.4 * bead);
          G = gold * 0.33 + enamel * (0.18 + 0.55 * bead + 0.17 * glint);
          B = (0.91 - 0.78 * bead) * enamel * (1 - 0.83 * wave) + 0.33 * edge * step(4, 5, d);
          // The heavy gold insets flex less than the feathered edges.
          const engraved = h - 0.29 * flutter * step(5, 18, d);
          const wire = inlay(state.wings[l.panel], d, engraved) * step(0.50, 0.22, fold);
          if (wire > 0) {
            R += 1.32 * wire;
            G += (0.96 + glint * 0.36) * wire;
            B += (0.41 + glint * 0.52) * wire;
          }
        }
        // Attenuate the last foreshortened sliver, which is narrower
        // than an LED. The flight feathers remain anchored underneath.
        const cover = step(1, 0.6, fold);
        R *= cover;
        G *= cover;
        B *= cover;
        const veil = step(0.11, 0.75, fold) * step(15, 21, d);
        if (veil > 0) {
          const angle = state.veins[2 * l.i], length = state.veins[2 * l.i + 1];
          const rib = step(0.05, 1, cos(21 * angle - 2.2 * fold));
          const tip = line(length - 13.74 - 0.9 * rib, 1.44);
          const plume = veil * step(16, 12, length) * (0.09 + 0.75 * rib);
          const fire = whole * plume;
          R += 0.87 * fire + veil * tip;
          G += 0.83 * plume - 0.39 * fire + veil * tip * 0.34;
          B += plume * (0.9 - 0.78 * whole);
        }
      }

      // Six bent limbs. The front pair turn the disk in opposite senses.
      if (x < 9.2 && y > -13 && y < 15) {
        const turn = side * swing;
        let leg = 0;
        if (y < 0 && x < 4.85) {
          const elbow = -4.7 + 0.26 * turn - launch;
          const tip = sun + 1.03 + 0.54 * turn + 1.85 * launch;
          leg = max(joint(x, y, 1.9, -1.56, 3.35, elbow, 0.85),
                    joint(x, y, 3.35, elbow, 3.06, tip, 0.89),
                    joint(x, y, 3.06, tip, 2.43, tip - 0.85, 0.99));
        } else if (x > 3 && y > 1.5) {
          if (y < 9.2) {
            const k = 3.36 + 0.73 * turn;
            leg = max(joint(x, y, 3.3, 5.5, 6.6, k, 0.96),
                      joint(x, y, 6.6, k, 8.08, k + 2.63, 0.8),
                      joint(x, y, 8.08, k + 2.63, 7.86, k + 4.21, 0.75));
          }
          if (y > 8.1) {
            const foot = 7.41 + 0.63 * lift;
            leg = max(leg, joint(x, y, 3.2, 9.67, 6.3, 9.1, 0.94),
                      joint(x, y, 6.3, 9.1, foot, 12 + turn, 0.89),
                      joint(x, y, foot, 12 + turn, foot - 1.55, 13.64, 0.76));
          }
        }
        R += 0.63 * leg;
        G += 0.26 * leg;
        // A fleck of sunlight runs from the disk down each foreleg.
        const fleck = (l.panel ? flap : whole) * leg * line(y + 3.3 - 12 * minute, 1.8);
        R += fleck;
        G += fleck;
        B += fleck * 0.69;
      }

      if (x < 6.1 && y > -4) {
        const v = y - bob;
        const oval = (x / 5.07) ** 2 + ((v - 7.78) / 8.1) ** 2;
        if (oval < 1.2) {
          const cut = line(oval - 0.98, 0.23);
          const band = line(v - 4.4 + 0.077 * x * x, 0.88);
          const spine = line(x, 0.87) * step(4, 5.5, v);
          const stria = line((v - 0.14 * x * x + 15) % 3 - 1.5, 0.77) * step(8, 13, v);
          const shimmer = 0.5 + 0.5 * cos(0.46 * v + x * 0.8 - TAU * t / 5);
          const gem = step(0.94, 0.54, oval) * (0.22 + 0.44 * shimmer) * step(0.07, 1.45, x);
          const rim = (cut + band + spine + stria) * step(1.2, 1.04, oval);
          R += 0.68 * rim;
          G += 0.29 * rim + gem * (0.73 + 0.21 * tilt);
          B += gem * (0.92 - 0.67 * shimmer);
        }
        const jewel = step(2.58, 0, x * x + (v - 3.12) ** 2);
        R += jewel;
        G = G * (1 - jewel) + jewel * line(minute - 0.48, 0.48) * 0.82;
        B = B * (1 - jewel) + jewel * line(minute - 0.48, 0.36) * 0.53;
        const head = (x / 3.53) ** 2 + ((v + 0.55) / 2.69) ** 2;
        if (head < 1.2) {
          const frame = line(head - 0.91, 0.42);
          const eye = step(1.12, 0.16, (x - 1.82) ** 2 + (v + 0.88) ** 2) * (1 - blink);
          const face = step(1.2, 0.88, head);
          R += face * (0.69 * frame + eye * 1.5 - R);
          G += face * (0.25 * frame + 0.11 + eye * 1.28 - G);
          B += face * (0.19 + eye * 0.84 - B);
        }
      }

      if (x < 5 && y < -4) {
        const dx = l.x * 0.25 - roll, dy = y - sun;
        const radius = sqrt(dx * dx + dy * dy);
        const inside = step(2.92, 2.26, radius);
        const gleam = cos(3 * Math.atan2(dy, dx) - TAU * t / 2);
        const ray = (0.5 + 0.5 * gleam) * line(radius - 2.96, 1.04);
        R += inside + ray * (0.5 + launch);
        G += inside * (0.07 + 0.72 * step(2.6, 1.14, radius)) + 0.17 * ray;
        B += inside * line(radius, 1.91) * 0.59;
      }
      const i = l.i * 3;
      out[i] = min(1, R) * dim * step(0.016, 0.05, R);
      out[i + 1] = min(1, G) * dim * step(0.016, 0.05, G);
      out[i + 2] = min(1, B) * dim * step(0.016, 0.05, B);
    }
  },
};
