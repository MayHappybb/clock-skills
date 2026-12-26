// Quasar – two opposed jets. The strokes are streamlines of ejected gas.
// Points along each ribbon, in hex columns and vertical pitches. Bowed
// crossbars follow the stagger, and the ends curl back into the flow.
import { TAU, clamp, smoothstep, secOf, hash, add } from '../js/kit.js';

const FLOW = [
  [[.6,-4.6, 2.4,-3.8, 3,-1.9, 2.6,1.2, 1.4,3.6, -.6,4.6, -2.4,3.8, -3,1.8, -2.7,-1, -1.5,-3.7, .6,-4.6, 1.9,-3.8]],
  [[-2.5,-2.5, -.5,-3.2, 1.3,-4.6, 1,-2.8, -.8,4.1], [-2.9,4.5, -.9,4, 1.5,4, 2.6,3.5]],
  [[-2.8,-2.5, -1.5,-4.2, .7,-4.6, 2.7,-3.8, 3,-2.1, 1.9,-.4, -1.6,2, -3.1,4.3, -1,3.8, 1.6,4.3, 3.1,3.6]],
  [[-2.8,-3.6, -.6,-4.6, 2,-4.2, 2.9,-3.1, 2.3,-1.6, .5,-.5, -.8,-.2, 1.4,.1, 2.5,1.4, 2.1,3.1, .6,4.3, -1.7,4.4, -3.1,3.3]],
  [[1.6,-4.7, -.5,-3, -2.5,-.6, -3.3,1.1, -.7,1.2, 3.2,.7], [1.9,-4.4, 1.1,.9, .7,4.6]],
  [[3.1,-4.7, 1.4,-4.2, -1.7,-4.3, -2.5,-.3, -.3,-1, 1.9,-.6, 2.8,1.2, 2.3,3, .3,4.4, -1.8,4.3, -3.2,3.2]],
  [[2.5,-4.6, .4,-4.2, -2,-2.4, -3,0, -2.9,2.6, -1.5,4.2, .5,4.5, 2.5,3.2, 2.9,1.2, 1.5,-.5, -.8,-.7, -2.9,.7]],
  [[-3,-3.4, -1.8,-4.4, .7,-4, 3.2,-4.6, 1.8,-2.5, -.6,.9, -1.5,3.2, -1.4,4.6]],
  [[-.5,-.3, -2.4,-1.9, -2.3,-3.6, -.6,-4.6, 1.6,-4.4, 2.9,-3.1, 2.4,-1.6, -.4,-.2, -2.7,1, -3,2.8, -1.3,4.4, 1,4.4, 2.6,3, 2.3,1.2, -.5,-.3]],
  [[-2.7,4.5, -.7,4, 1.7,2.2, 2.9,-.5, 2.7,-3, 1.4,-4.4, -.6,-4.6, -2.6,-3.4, -3,-1.3, -1.8,.2, .3,.6, 2.8,-.4]],
];

const DX = Math.sqrt(12), C = Math.sqrt(.75);
const BLUE = [0, .64, 1], RED = [1, .32, 0], WHITE = [1, 1, 1];

// Equal lengths of material have equal light, including around a bend.
function strand(path) {
  const points = [];
  const coord = (i, axis) => path[2 * clamp(i, 0, path.length / 2 - 1) + axis] * (axis ? 4 : DX);
  let x = coord(0, 0), y = coord(0, 1), left = 0;
  for (let i = 0; i < path.length / 2 - 1; ++i) {
    const at = (u, axis) => {
      const a = coord(i - 1, axis), b = coord(i, axis), c = coord(i + 1, axis), d = coord(i + 2, axis);
      return b + .5 * u * ((c - a) + u * ((2 * a - 5 * b + 4 * c - d) + u * (-a + 3 * b - 3 * c + d)));
    };
    for (let j = 1; j <= 16; j++) {
      const u = j / 16, X = at(u, 0), Y = at(u, 1);
      const len = Math.hypot(X - x, Y - y);
      while (left < len) {
        points.push({ x: x + left * (X - x) / len, y: y + left * (Y - y) / len });
        left += 1.75;
      }
      left -= len; x = X; y = Y;
    }
  }
  return points;
}
const paths = FLOW.map(parts => parts.flatMap(strand));

// Parallel and transverse coordinates relative to the NW–SE seam axis.
// The other four outside hexagons catch the two tips of the disc.
function map(ctx) {
  const scene = ctx.state;
  scene.sky = []; scene.lobes = []; scene.stars = [];
  // Reuse the same little column map on all seven boards.
  scene.cells = new Int16Array(21 * 21).fill(-1);
  for (const led of ctx.leds) {
    const { x, y, i, ring, ringPos, ringLen, panel } = led;
    if (!panel) scene.cells[(led.col + 10) * 21 + Math.floor(led.hr / 2) + 10] = i;
    const u = C * x - .5 * y, v = .5 * x + C * y, r = Math.hypot(x, y);
    if (panel === 5 || panel === 2) {
      if (ring >= 8) scene.lobes.push({ i, ring, a: TAU * ringPos / ringLen, side: panel === 5 ? -1 : 1 });
    } else {
      scene.sky.push({ i, u, v, r, a: Math.atan2(v, u) });
      if (r > 46 && Math.abs(v) > 21 && hash(i) < .082) {
        scene.stars.push({ i, x, y, size: hash(i, 3), phase: TAU * hash(2, i) });
      }
    }
  }
}

// Splat across seams without allocating a list of neighbours per drop.
// Even and odd columns sit half a pitch out of step.
function spray(ctx, x, y, width, colour, power) {
  const o = ctx.out, boards = ctx.layout.panels, cells = ctx.state.cells;
  for (let b = 0; b < boards.length; b++) {
    const panel = boards[b], dx = x - panel.x, dy = y - panel.y;
    if (Math.abs(dx) > 10 * DX + width || Math.abs(dy) > 40 + width) continue;
    const end = Math.min(10, (dx + width) / DX);
    for (let col = Math.max(-10, Math.ceil((dx - width) / DX)); col <= end; col++) {
      const x2 = (dx - DX * col) ** 2, rowY = dy - (col & 1) * 2;
      const last = Math.min(10, (rowY + width) / 4);
      for (let row = Math.max(-10, Math.ceil((rowY - width) / 4)); row <= last; row++) {
        const cell = cells[(col + 10) * 21 + row + 10];
        if (cell < 0) continue;
        const r = 1 - (x2 + (rowY - 4 * row) ** 2) / (width * width);
        if (r <= 0) continue;
        const j = (panel.start + cell) * 3, f = power * r * r;
        o[j] += colour[0] * f;
        o[j + 1] += colour[1] * f;
        o[j + 2] += colour[2] * f;
      }
    }
  }
}

function band(distance, width) {
  const d = 1 - (distance / width) ** 2;
  return d > 0 ? d * d : 0;
}

const INDIGO = [.17, 0, 1], CARMINE = [1, 0, .19];
function stars(ctx, t, flare) {
  for (const { i, x, y, size, phase } of ctx.state.stars) {
    const light = .5 + .5 * Math.cos(t * (1.1 + size) + phase);
    const k = (.135 + .47 * size ** 4 * light) * (1 - .65 * flare);
    add(ctx, i, size > .78 ? WHITE : INDIGO, k);
    if (size > .93) for (let j = 0; j < 6; j++) {
      spray(ctx, x + 4 * Math.sin(j * TAU / 6), y + 4 * Math.cos(j * TAU / 6), 4, BLUE, k * light * .46);
    }
  }
}

// A foreshortened disc. Its near edge passes in FRONT of the shadow.
// The far edge is lensed into a tall arch and a shorter, inverted echo.
function disc(ctx, t, spin, flare, shock, midnight) {
  const co = Math.cos(spin), si = Math.sin(spin);
  const horizon = 19 + 3 * flare, tilt = .21 + .035 * flare;
  const plate = ctx.out;
  for (const p of ctx.state.sky) {
    const u = co * p.u + si * p.v, v = co * p.v - si * p.u;
    const { i, r, a } = p;
    let red = 0, green = 0, blue = 0;
    if (Math.abs(v) < 40) {
      // Trace the ray past the shadow. Only the rear face gets folded
      // up and over it. In disc space these slivers are spiral arms.
      // Blend the two faces across the thickness of the disc. The
      // rotation then carries a ray smoothly through the mid-plane.
      const rear = smoothstep(4, -4, v);
      const warp = 1 - rear * Math.min(1, (horizon / Math.max(r, 1)) ** 2);
      const y = v / tilt;
      const radius = Math.sqrt(u * u + y * y) * warp;
      if (radius > 11 && radius < 115) {
        const angle = Math.atan2(y, u);
        const phase = 2 * angle - 1.95 * t + .036 * radius + .45 * Math.sin(.72 * t - radius * .048);
        const inner = band(radius - 30 - 5 * Math.cos(phase), 24);
        const dust = band(radius - 63 - 8 * Math.sin(phase), 27);
        const outer = band(radius - 92 - 5 * Math.sin(phase + .7), 17);
        const mottling = .83 + .25 * Math.sin(phase * 3 + radius * .085) + .11 * Math.cos(phase * 5 + radius * .3);
        const gas = smoothstep(11, 24, radius) * mottling * (1.05 - .35 * u / 110) * (1 - .26 * rear);
        red += gas * (inner * 1.4 + dust * .75 + outer * .56);
        green += gas * (inner * .94 + dust * .21);
        blue += gas * (inner * .39 + outer * .24);
      }
    }
    if (r < 37) {
      const phase = a - spin - t * 1.6;
      const rim = band(r - horizon, 3.9) * (.68 + .24 * Math.cos(3 * phase));
      const lens = band(r + Math.abs(Math.min(v, 0)) * .24 - 25 - 2 * flare, 4.5) * (.63 + .33 * Math.sin(phase * 2));
      red += rim + lens;
      green += .75 * rim + .23 * lens;
      blue += .39 * rim;
    }
    if (shock > 0) {
      const ring = band(r - shock, 7) + (midnight ? .7 * band(r - shock + 21, 6) : 0);
      const echo = ring * (.7 + .3 * Math.cos(a * 6 - t * 6)) * smoothstep(0, 24, r);
      red += .55 * echo;
      green += (midnight ? .82 : .23) * echo;
      blue += echo;
    }
    const k = i * 3;
    plate[k] += red;
    plate[k + 1] += green;
    plate[k + 2] += blue;
  }
}

function jets(ctx, t, turn, big, flare) {
  for (let side = -1; side <= 1; side += 2) {
    const active = side > 0 || big, burst = active ? band(turn - .1, .72) : 0;
    const core = side > 0 ? RED : BLUE, edge = side > 0 ? CARMINE : INDIGO;
    for (let j = 0; j < 24; j++) {
      const u = j / 23;
      const v = side * (14 + 37 * u);
      const phase = 8 * u - 7 * t + side * .9;
      const x = Math.cos(phase * .68) * (.6 + 1.5 * u);
      const power = smoothstep(0, .16, u) * smoothstep(1, .76, u);
      const knot = (.5 + .5 * Math.cos(phase)) ** 3;
      const filament = .48 + .42 * knot + .26 * burst;
      const width = 1.75 + u * (5 + 4.3 * Math.cos(phase));
      for (let m = -1; m <= 1; m++) {
        const h = x + m * width;
        spray(ctx, h * C + v / 2, v * C - h / 2, m ? 5.4 : 4.45, m ? edge : core, power * (m ? .15 + .21 * knot : filament));
      }
      spray(ctx, x * C + v / 2, v * C - x / 2, 4, WHITE, power * (filament ** 4 * .58 + burst * .25));
    }
  }

  // The terminal shocks wrap round the ten rings of the receiving boards.
  for (const { i, ring, a, side } of ctx.state.lobes) {
    const c = side > 0 ? CARMINE : INDIGO;
    const q = a + Math.PI / 6 + (side > 0 ? Math.PI : 0);
    const ripple = .5 + .5 * Math.cos(3 * q - 2.7 * t + side);
    const front = 9.55 - .58 * Math.cos(3 * q - t * 2) - .32 * Math.sin(5 * q + t);
    const power = (.17 + .23 * Math.cos(q) ** 2 + .32 * flare) * band(ring - front, 1.4);
    add(ctx, i, c, power * (.15 + .85 * ripple));
    if (ring === 10) add(ctx, i, side > 0 ? RED : BLUE, .34 * ripple ** 5);
  }
}

// Before the tick the entire losing lobe drains, stretching into a
// spiral at the inner rim. After it, a packet fired along the axis
// uncoils into the two new numerals. Neither face can cross the tick.
function letters(ctx, value, side, t, turn) {
  const c = side < 0 ? BLUE : RED;
  const p = smoothstep(0, .7, Math.abs(turn));
  for (let slot = 0; slot < 2; slot++) {
    const pts = paths[slot ? value % 10 : Math.floor(value / 10)];
    for (let j = 0; j < pts.length; j++) {
      const f = j / pts.length;
      const phase = TAU * f + slot * 4.1 - side * 2.2 * t;
      const flash = (.5 + .5 * Math.sin(2 * phase)) ** 5;
      const x = pts[j].x + (slot ? 4.48 : -4.48) * DX + .75 * Math.cos(phase);
      const y = pts[j].y + .7 * Math.sin(phase);
      let X = side * 37.25 + x, Y = side * 74.5 * C + y;
      let power = 1;
      if (p < 1) {
        const k = clamp(p + p * (1 - p) * (.65 * Math.sin(f * TAU) + .17 * side * slot));
        const a = 1 - k;
        const theta = turn < 0 ? 3.3 * a * a : -.48 * a;
        const u = (C * x - .5 * y) * k + a * (4 * Math.sin(phase) + .9 * (j % 4));
        const v = side * (15 + k * 59.5) + (.5 * x + C * y) * k;
        X = Math.cos(theta) * (u * C + v / 2) - Math.sin(theta) * (v * C - u / 2);
        Y = Math.sin(theta) * (u * C + v / 2) + Math.cos(theta) * (v * C - u / 2);
        power = k * (.5 + .5 * k);
      }
      spray(ctx, X, Y, 4.95, c, (.58 + .08 * Math.sin(phase)) * power);
      if (flash > .01) spray(ctx, X, Y, 4.4, WHITE, .43 * flash * power);
    }
  }
}

export default {
  name: 'Quasar',
  blurb: 'A blue jet carries hours and a red one carries minutes. Every hour the black hole spins the disc and sends out a shock wave.',
  layouts: ['hex-flower'], fps: 60, brightness: .52, dither: true,
  // Opal bridges the jets over the seams but keeps the stellar points sharp.
  look: { look: 'opal', gap: 1.1 },
  init: map,
  frame(ctx) {
    const { date, t, out } = ctx;
    const s = secOf(date), hour = date.getHours(), minute = date.getMinutes();
    const turn = s < 30 ? s : s - 60;
    const big = (turn >= 0 ? minute === 0 : minute === 59);
    const midnight = big && (turn >= 0 ? hour === 0 : hour === 23);
    const flare = big ? band(turn, 1.54) : 0;
    const spin = big ? TAU * smoothstep(-1.28, 1.32, turn) : 0;
    const shock = big && turn > -.05 && turn < 1.7 ? 92 * (turn + .05) : 0;
    stars(ctx, t, flare);
    disc(ctx, t, spin, flare, shock, midnight);
    jets(ctx, t, turn, big, flare);
    letters(ctx, hour, -1, t, big ? turn : 1);
    letters(ctx, minute, 1, t, turn);
    const dim = 1 - .57 * ctx.night;
    const toe = .026 + .046 * ctx.night;
    // Limit each hexagon to 2.07 A including idle. A second limit
    // covers simultaneous flares on different boards, especially the
    // double midnight wave with night dimming disabled. The whole
    // flower draws at most 2317 × .6 mA + 1250 × .52 × 12 mA = 9.19 A.
    let total = 0;
    for (const panel of ctx.layout.panels) {
      const end = 3 * (panel.start + panel.count);
      let load = 0;
      for (let i = 3 * panel.start; i < end; i++) {
        const v = Math.min(1, out[i]);
        out[i] = v * smoothstep(toe, toe + .054, v);
        load += out[i];
      }
      const gain = Math.min(dim, 300 / Math.max(1, load));
      total += gain * load;
      if (gain < 1) for (let i = 3 * panel.start; i < end; i++) out[i] *= gain;
    }
    if (total > 1250) {
      const gain = 1250 / total;
      for (let i = 0; i < out.length; i++) out[i] *= gain;
    }
  },
};
