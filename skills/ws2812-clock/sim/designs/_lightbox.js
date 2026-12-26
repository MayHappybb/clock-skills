// Drawing primitives for the small HUB75 illustrations of round 12. All
// coordinates are LED centres. Keep an RGB buffer in the runner, not the
// module, so several instances at different times can share this file.
import { clamp, blitGrid, secOf, hex } from '../js/kit.js';

export const palette = (...s) => s.map(hex);

// One signed phase on either side of a boundary. Compress, hide, or eclipse
// the glyph before zero and reveal the *current* value after it.
export function clock({ date }) {
  const s = secOf(date), m = date.getMinutes(), h = date.getHours();
  const phase = s > 30 ? s - 60 : s;
  return { h, m, s, t: date.getTime() * .001, phase,
    hour: (phase < 0 ? m === 59 : m === 0) ? phase : Infinity };
}

export function canvas(ctx) {
  const { w, h } = ctx.layout.grid;
  const data = ctx.state.rgb ??= new Float32Array(w * h * 3);
  data.fill(0);
  function pixel(x, y, c, a = 1) {
    if (x < 0 || x >= w || y < 0 || y >= h || a <= 0) return;
    const i = (x + y * w) * 3;
    data[i] += (c[0] - data[i]) * a;
    data[i + 1] += (c[1] - data[i + 1]) * a;
    data[i + 2] += (c[2] - data[i + 2]) * a;
  }
  function rect(x, y, width, height, c, a = 1) {
    const l = Math.max(0, Math.floor(x)), r = Math.min(w, Math.ceil(x + width));
    const u = Math.max(0, Math.floor(y)), b = Math.min(h, Math.ceil(y + height));
    for (let j = u; j < b; j++) {
      const q = Math.min(j + 1, y + height) - Math.max(j, y);
      for (let i = l; i < r; i++) pixel(i, j, c, a * q * (Math.min(i + 1, x + width) - Math.max(i, x)));
    }
  }
  function oval(x, y, rx, ry, c, a = 1, theta = 0) {
    if (rx <= 0 || ry <= 0 || a <= 0) return;
    const cs = Math.cos(theta), sn = Math.sin(theta);
    const width = Math.sqrt((rx * cs) ** 2 + (ry * sn) ** 2);
    const height = Math.sqrt((ry * cs) ** 2 + (rx * sn) ** 2);
    const l = Math.max(0, Math.floor(x - width)), r = Math.min(w - 1, x + width + 1);
    const u = Math.max(0, Math.floor(y - height)), b = Math.min(h - 1, y + height + 1);
    const m = Math.min(rx, ry), ix = m / rx, iy = m / ry;
    for (let j = u; j <= b; j++) {
      for (let i = l; i <= r; i++) {
        const dx = i - x, dy = j - y;
        const d = Math.sqrt(((dx * cs + dy * sn) * ix) ** 2 + ((dy * cs - dx * sn) * iy) ** 2);
        if (d < m + .5) pixel(i, j, c, a * Math.min(1, m + .5 - d));
      }
    }
  }
  const dot = (x, y, r, c, a) => oval(x, y, r, r, c, a);
  function line(x, y, ex, ey, width, c, a = 1) {
    if (width <= 0 || a <= 0) return;
    const vx = ex - x, vy = ey - y, norm = 1 / (vx * vx + vy * vy || 1);
    const rr = .5 + width * .5;
    const l = Math.max(0, Math.ceil(Math.min(x, ex) - rr)), r = Math.min(w - 1, Math.max(x, ex) + rr);
    const u = Math.max(0, Math.ceil(Math.min(y, ey) - rr)), b = Math.min(h - 1, Math.max(y, ey) + rr);
    for (let j = u; j <= b; j++) for (let i = l; i <= r; i++) {
      const dx = i - x, dy = j - y, p = clamp((dx * vx + dy * vy) * norm);
      const d = (dx - p * vx) ** 2 + (dy - p * vy) ** 2;
      if (d < rr * rr) pixel(i, j, c, Math.min(1, rr - Math.sqrt(d)) * a);
    }
  }
  function path(points, width, c, a = 1) {
    for (let k = 2; k < points.length; k += 2) {
      line(points[k - 2], points[k - 1], points[k], points[k + 1], width, c, a);
    }
  }
  function curve(x, y, cx, cy, ex, ey, width, c, a = 1, steps = 10) {
    let px = x, py = y;
    for (let i = 1; i <= steps; i++) {
      const f = i / steps, g = 1 - f;
      const nx = x * g * g + 2 * cx * g * f + ex * f * f;
      const ny = y * g * g + 2 * cy * g * f + ey * f * f;
      line(px, py, nx, ny, width, c, a);
      px = nx; py = ny;
    }
  }
  // Even-odd scan conversion with edge coverage.
  function shape(p, c, a = 1) {
    let y0 = h, y1 = -1;
    for (let k = 1; k < p.length; k += 2) {
      y0 = Math.min(y0, p[k]); y1 = Math.max(y1, p[k]);
    }
    const cuts = [];
    for (let y = Math.max(0, Math.ceil(y0)); y < Math.min(h, y1); y++) {
      cuts.length = 0;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const b = p[i + 1], e = p[j + 1];
        if ((b > y) !== (e > y)) cuts.push(p[i] + (p[j] - p[i]) * (y - b) / (e - b));
      }
      cuts.sort((l, r) => l - r);
      for (let i = 0; i < cuts.length; i += 2) rect(cuts[i] + .5, y, cuts[i + 1] - cuts[i], 1, c, a);
    }
  }
  function shine(x, y, r, c, strength = 1) {
    line(x - r, y, x + r, y, .75, c, strength);
    line(x, y - r * 1.4, x, y + r * 1.4, .95, c, strength);
    dot(x, y, r * .4, c, strength);
  }
  const show = (night = .62) => blitGrid(ctx, data, 1 - ctx.night * night);
  return { w, h, data, pixel, rect, oval, dot, line, path, curve, shape, shine, show };
}
