// Sextant • The perimeter is an exact 60-division scale. A ray aimed
// between two ticks follows the chord, so it hits every engraved index
// even at the six corners. The sextant itself is the short hand. The
// blue-green index arm is free to sight across it when they coincide.
import { TAU, secOf, smoothstep as step, lerp } from '../js/kit.js';

const { sin, cos, abs, min } = Math;
const ridge = (d, width) => step(width, 0, abs(d));
const pulse = (a, b, c, time) => step(a, b, time) * step(c, b, time);

function bearing(div) {
  const side = Math.floor(div / 10), f = div / 10 - side;
  const a = side * TAU / 6, b = a + TAU / 6;
  return Math.atan2(lerp(sin(a), sin(b), f), lerp(cos(a), cos(b), f));
}

export default {
  name: 'Sextant',
  blurb: 'The short brass sector points to the hour. The long turquoise sight catches a sun at each minute mark and opens a full corona on the hour.',
  // Smoked acrylic keeps all sixty fine graduations and the fork of the brass sector separate.
  layouts: ['hex'], look: 'smoke',
  brightness: 0.8, fps: 60, dither: true,
  init({ state, leds }) {
    state.dial = leds.map(({ x, y, ring, ringPos }) => ({
      x: x / 4, y: y / 4, ring, ringPos,
      angle: Math.atan2(x, -y), r: Math.sqrt(x * x + y * y) / 4,
    }));
  },

  frame({ state, date, night, out }) {
    const m = date.getMinutes(), sec = secOf(date);
    const t = m * 60 + sec, turn = sec > 30 ? sec - 60 : sec;
    const hour = t > 1800 ? t - 3600 : t;
    // Only the final detent moves. Change the nearest illuminated minute
    // at the exact second the numerals would have changed.
    const mark = m + (turn < 0 ? 1 : 0) - step(0.37, -0.37, turn);
    const h = bearing(date.getHours() * 5 + t / 720);
    const a = bearing(mark), sx = sin(a), sy = -cos(a);
    const snap = pulse(-1.3, -0.15, 0.48, turn);
    const strike = ridge(turn - 0.04, 0.5);
    const cast = pulse(0, 0.44, 1.55, turn);
    const noon = pulse(-0.18, 1.32, 3.6, hour);
    const gap = 0.62 + 0.09 * sin(TAU * t / 6) - 0.41 * snap + 0.18 * cast;
    const iris = lerp(gap, Math.PI, noon);
    const glint = sin(TAU * t / 3), swell = sin(TAU * t / 10);
    const dim = 1 - 0.68 * night;
    // Viewed head-on, the two sides of the brass shoe should still be
    // visible when the sight passes straight over the hour pointer.
    const together = step(0.91, 0.99, cos(a - h));

    for (let i = 0; i < state.dial.length; i++) {
      const { x, y, r, ring, ringPos, angle } = state.dial[i];
      const along = sx * x + sy * y, across = abs(sx * y - sy * x);
      const delta = abs(((angle - h + 2.5 * TAU) % TAU) - Math.PI);
      let R = 0, G = 0, B = 0;
      if (ring === 10) {
        const major = ringPos % 5 === 0;
        const tick = major ? 0.33 : 0;
        const gleam = ridge(abs((ringPos - sec + 90) % 60 - 30), 2.3);
        R = tick + 0.58 * gleam;
        G = (major ? 0.14 : 0) + 0.07 * gleam;
        B = major ? 0 : 0.14 * (1 - gleam);
      } else if (ring === 9) {
        // Four longer cuts at the cardinal bearings.
        const q = ringPos % 27;
        const notch = q === 0 ? 0.26 : q === 13 || q === 14 ? 0.14 : 0;
        R = notch;
        G = notch * 0.42;
      } else {
        // The mirror is low enough to see a moving strip of ocean. Narrow
        // crests carry the reflection of the sun across the lower bowl.
        const sea = y - 3.85 - 0.58 * sin(x * 0.71 + TAU * t / 5) - swell * 0.48;
        const wave = ridge(sea, 1.05) + 0.65 * ridge(sea - 2.25, 1.05);
        const ripple = 0.5 + 0.5 * sin(2 * x + y + TAU * t / 2);
        G = wave * (0.04 + 0.075 * ripple);
        B = wave * 0.24 + 0.064 * step(-0.5, 1, sea);
        if (y < -2 && ring >= 4 && ringPos % 9 === 4) {
          const star = (0.5 + 0.5 * cos(2 * x + y + TAU * t / 4)) ** 2;
          G = 0.068 * star;
          B = 0.2 * star;
        }
      }

      // Paired braces and a toothed limb. On the hour they meet on
      // the far side of the pivot, like the two halves of a solar halo.
      const brace = ridge((delta - iris) * r, 0.84) * step(1.15, 2.5, r) * step(6.5, 5.5, r);
      const limb = ridge(r - 5.8, 0.9) * step(iris + 0.19, iris, delta);
      const glancing = ridge(delta - abs(glint) * gap, 0.18);
      const teeth = limb ? step(0.6, 0.92, cos(18 * (angle - h))) : 0;
      const brass = 0.33 * brace + limb * (0.35 + 0.23 * teeth + 0.33 * glancing);
      const ray = noon * ridge(r - 6.75, 1.1) * (0.64 + 0.36 * cos(12 * (angle - h) - t * TAU / 3));
      const pointer = ridge(delta * r, 0.97) * step(7.86, 6.8, r);
      const tip = ridge(r - 6.75, 1.24) * ridge(delta * r, 1.38 + 1.06 * together);
      const flash = (cast + strike) * ridge(r - turn * 8, 1.9);
      // A narrow shadow keeps the brass from picking up blue in the sea.
      const shade = 1 - step(0, 0.2, brass + pointer + tip);
      G *= shade;
      B *= shade;
      R += brass + pointer + tip + ray;
      G += brass * 0.27 + pointer * 0.49 + tip * 0.42 + ray * 0.28;
      B += tip * 0.14;
      R += flash * 0.46;
      G += flash * 0.24;

      // Reflected beam runs down to the mirror and back up. Keep the
      // pointer's golden tip visible under the thinner index arm.
      const sight = ridge(across, 0.9) * step(0, 1.6, along) * (ring === 10 ? 0 : 1);
      const light = (0.65 + 0.35 * ridge(along - 4.5 - glint * 4.5, 2.5)) * sight;
      const bead = ridge(across, 1.5) * ridge(along + turn * 7.4, 2) * snap;
      const dist = abs((ringPos - mark + 90) % 60 - 30);
      const sun = ring === 10 ? ridge(dist, 1.34 + strike) : 0;
      const cap = ring === 9 ? ridge(across, 1.73) * step(6, 7, along) : 0;
      R = R * (1 - step(0.03, 0.46, sight) * 0.95) + sun + bead * 0.78;
      G += light + cap * 0.56 + sun + bead * 0.76;
      B += light * 1.48 + cap * 0.87 + sun * 0.52 + bead * 0.57;
      if (!ring) { R = 1; G = 0.5 + 0.5 * strike; B = 0.15 + 0.77 * strike; }
      // Keep narrow subpixel fringes out of the first two PWM codes.
      out[3 * i] = dim * min(1, R) * step(0.009, 0.027, R);
      out[3 * i + 1] = dim * min(1, G) * step(0.009, 0.027, G);
      out[3 * i + 2] = dim * min(1, B) * step(0.009, 0.027, B);
    }
  },
};
