// A living rose window built from two whorls of twisting petals.
// Each outer hexagon has its own pair of climbing scrolls. The hour leaf,
// gilt minute filament and the pearls are laid out in physical mm, so a
// trip over a joint can't subtract a minute from the dial.
import { TAU, secOf, smoothstep } from '../js/kit.js';

const {abs, sin, cos, atan2, sqrt, max, min, round} = Math;
const SIXTH = TAU / 6, TICK = TAU / 60, R = 77;
const wrap = a => a - SIXTH * round(a / SIXTH);
const stroke = d => smoothstep(3.65, 0.35, abs(d));
const enamel = v => v < 0.07 ? v * smoothstep(0.031, 0.07, v) : min(1, v);

// Find a pearl on the real lattice for each of the 60 minute marks.
// At the six joints there are two equally close LEDs, one on each
// hexagon. Together they make a wider hour mark straddling the seam.
function stones(ctx) {
  const {leds} = ctx;
  const shortest = new Float32Array(60).fill(Infinity);
  const map = leds.map(l => {
    const {x, y} = l, r = sqrt(x*x + y*y), a = atan2(y,x);
    const m = round((a + Math.PI/2) / TICK);
    const theta = m * TICK - Math.PI/2;
    const d = abs(x * sin(theta) - y * cos(theta));
    const d2 = (x - R*cos(theta))**2 + (y - R*sin(theta))**2;
    const k = (m+60)%60;
    shortest[k] = min(shortest[k], d2);
    const dx = r*cos(wrap(a)), dy = r*abs(sin(wrap(a)));
    const v = dy - 17, u = dx - 96;
    return { x, y, r, a, d, d2, k, dx, dy, curl: atan2(v,u), rad: sqrt(u*u+v*v),
      arcX: cos(2*a), arcY: sin(2*a), mark: 0 };
  });
  for (const p of map) {
    if (p.k % 5 === 0) {
      const mark = max(abs(p.r - 76) - 5.6, p.d - 2.25);
      p.mark = smoothstep(1.8, -0.8, mark);
    } else if (p.d2 <= shortest[p.k] + 0.01) p.mark = 0.46;
  }
  return map;
}

// A pointed ovoid in polar coordinates. The angle changes with radius,
// leaving every petal rooted while the free end twists in the breeze.
function petal(a, r, root, tip, twist, turn, width) {
  const f = (r-root)/(tip-root);
  const v = wrap(a - turn - twist*(f - 0.8)) / (width*(0.55+0.65*f));
  const u = 2*f - 1;
  return (u*u + v*v - 1) * 9;
}

export default {
  name: 'Rosarium',
  blurb: 'A turquoise leaf points to the hour and a long gold filament to the minute. Each step tugs the nearest petals, then the whole rose opens on the hour.',
  // A thin opal layer joins the arcs but leaves minute beads separate.
  layouts: ['hex-flower'], look: { look: 'opal', gap: 0.7 }, brightness: 0.78, fps: 60, dither: true,
  init(ctx) {
    ctx.state.stones = stones(ctx);
  },
  frame(ctx) {
    const {date, state, out} = ctx;
    const t = date.getTime() / 1000, sec = secOf(date), m = date.getMinutes();
    const dt = sec < 30 ? sec : sec - 60, tick = m + (sec < 30 ? 0 : 1);
    const hour = tick % 60 === 0;
    const ha = (date.getHours() + (m + sec/60)/60) * TAU/12 - Math.PI/2;
    // The midpoint of the filament's step is the true minute boundary.
    const jump = smoothstep(-0.57, 0.57, dt);
    const ma = (tick - 1 + jump) * TICK - Math.PI/2;
    const hx = cos(ha), hy = sin(ha), mx = cos(ma), my = sin(ma);
    const pulse = smoothstep(-1.05, -0.06, dt) * smoothstep(1.65, 0.1, dt);
    const bloom = hour ? smoothstep(-1.65, -0.2, dt)*smoothstep(3.2, 0.8, dt) : 0;
    const close = hour ? smoothstep(-1.6, -0.3, dt)*smoothstep(0.6, -0.3, dt) : 0;
    const breeze = sin(t * 0.89), turn = 0.085 * sin(0.48*t);
    const wave = hour ? smoothstep(-0.58, 1.62, dt)*137 - 15 : -15;
    const dim = 1 - 0.53*ctx.night;
    const wind = sin(t), cross = cos(t);
    const inner = 39 + 4*wind - 8*close, outer = 59 + 2*breeze - 16*close;
    const dew = 33 + 25 * sin(1.27*t);
    const tug = 0.63 + 0.37 * (2*jump - 1)**2;

    for (let i = 0; i < state.stones.length; i++) {
      const p = state.stones[i], {x, y, r, a} = p;
      let red = 0, green = 0, blue = 0;
      const at = r ? (x*mx + y*my) / r : 0;
      const pull = pulse * smoothstep(0.65, 1, at);
      const ripple = bloom * smoothstep(14, 0, abs(r-wave));

      if (r > 81) {
        // Draw two mirrored curls above each panel's little heart.
        const angle = p.curl + 0.67*(wind*p.arcX + cross*p.arcY) + 1.88*bloom + 1.07*pull;
        const phi = angle - TAU*Math.floor(angle/TAU);
        const spiral = p.rad - (4.3 + 1.56*phi + 0.73*breeze - 1.9*close - 1.2*pull);
        const w = stroke(spiral) * smoothstep(0, 0.66, phi) * smoothstep(TAU, TAU-0.4, phi);
        const bud = abs(p.dx - 95 - 3.3*bloom)/11 + p.dy/(7.3+2*pull);
        const leaf = stroke(6.4*(bud-1));
        const glint = smoothstep(4.7, 1.1, p.rad);
        const gate = smoothstep(81, 86, r);
        red = gate * (w*0.39 + leaf*0.51 + glint*0.30) * (1 + 0.65*pull + ripple);
        green = gate * (leaf*0.093 + glint*0.32 + w*0.22*ripple);
        blue = gate * (w*0.12 + leaf*0.11 + glint*0.05);
      } else if (r > 6 && r < 67) {
        const tip = outer + 4*pull*tug;
        const edge = petal(a, r, 10, tip, 0.56+0.13*breeze + 0.31*pull,
          turn + 0.21*bloom, 0.47 - 0.11*close);
        const fold = petal(a, r, 7, inner, 0.34 + 0.2*turn,
          SIXTH/2 - 0.31*bloom + turn, 0.40);
        const w = stroke(edge), f = stroke(fold), inside = smoothstep(0, -2, edge);
        const shine = smoothstep(8, 0, abs(dew-r)) * w;
        red = 0.16*w + 0.26*f + 0.082*inside + 0.19*pull*inside + ripple*(0.4*w+0.33*f) + 0.13*shine;
        green = 0.21*ripple*(w+f) + 0.11*shine;
        blue = 0.12*w + 0.13*inside*pull + 0.086*f;
      }

      if (p.mark) {
        const v = p.mark * (p.k%5 === 0 ? 0.49 : 0.39) * (1 + 0.6*pull);
        red += v;
        green += v*(p.k%5 === 0 ? 0.74 : 0.57);
        blue += v*0.29;
      }

      const reach = x*mx + y*my;
      if (reach > 0 && reach < 81) {
        const d = abs(x*my - y*mx);
        const tip = smoothstep(10, 1, abs(64-reach));
        const width = 2.1 + 1.63*tip;
        const k = smoothstep(75, 70, reach);
        const stem = smoothstep(width+2, width-1.5, d) * k;
        const mask = smoothstep(width+4.3, width+0.9, d)*k;
        red = red*(1-mask) + stem;
        green = green*(1-mask) + stem*(0.53 + 0.4*tip);
        blue = blue*(1-mask) + stem*(0.04 + 0.33*tip);
      }
      if (reach > 70 && reach < 84) {
        // Only this pearl is white, even one minute from an hour mark.
        const offset = (x-R*mx)**2 + (y-R*my)**2;
        const light = smoothstep(27, 5, offset);
        red += light;
        green += light;
        blue += light*0.79;
      }
      // Draw the hour leaf on top. At conjunction its silhouette stays
      // exact and the distal 26 mm of the filament still show clearly.
      const along = x*hx + y*hy;
      if (along > 0 && along < 55) {
        const d = abs(x*hy - y*hx);
        const width = 3.4 + 6.8 * smoothstep(8, 30, along) - 11.4*smoothstep(27, 51, along);
        const mask = smoothstep(width + 6, width + 2, d) * smoothstep(54, 49, along);
        const leaf = smoothstep(width+2, width-1, d);
        const vein = smoothstep(3.5, 0, d) * leaf;
        red = red*(1-mask) + 0.37*vein;
        green = green*(1-mask) + 0.81*leaf + 0.27*vein;
        blue = blue*(1-mask) + 0.55*leaf + 0.44*vein;
      }
      if (r < 10) {
        const center = smoothstep(8.7, 7, r);
        const stone = smoothstep(6, 3, r);
        red = red*(1-center) + stone;
        green = green*(1-center) + stone*0.39;
        blue = blue*(1-center) + stone*0.19;
      }
      out[3*i] = dim * enamel(red);
      out[3*i+1] = dim * enamel(green);
      out[3*i+2] = dim * enamel(blue);
    }
  },
};
