// Small linear-light raster brushes shared by the stage pieces. Coordinates
// are in LED pitches, with integer coordinates at the centres of the dies.
import { clamp } from '../js/kit.js';

export class Paint {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.rgb = new Float32Array(w * h * 3);
    this.xs = new Float64Array(80);
    this.row = new Float32Array(w);
  }

  over(i, c, a) {
    const b = this.rgb;
    b[i] += (c[0] - b[i]) * a;
    b[i + 1] += (c[1] - b[i + 1]) * a;
    b[i + 2] += (c[2] - b[i + 2]) * a;
  }

  // Parabolic light with a smooth edge. Accumulate, so small glints can
  // travel continuously between LED centres.
  glow(x, y, rx, ry, c, a = 1) {
    const x0 = Math.max(0, Math.ceil(x - rx)), x1 = Math.min(this.w - 1, x + rx);
    const y0 = Math.max(0, Math.ceil(y - ry)), y1 = Math.min(this.h - 1, y + ry);
    const b = this.rgb, xx = 1 / (rx * rx), yy = 1 / (ry * ry);
    for (let v = y0; v <= y1; v++) {
      const q = 1 - (v - y) ** 2 * yy;
      for (let u = x0, i = (v * this.w + x0) * 3; u <= x1; u++, i += 3) {
        const f = q - (u - x) ** 2 * xx;
        if (f <= 0) continue;
        const k = f * f * a;
        b[i] += k * c[0]; b[i + 1] += k * c[1]; b[i + 2] += k * c[2];
      }
    }
  }

  oval(x, y, rx, ry, c, a = 1) {
    const x0 = Math.max(0, Math.floor(x - rx)), x1 = Math.min(this.w - 1, x + rx + 1);
    const y0 = Math.max(0, Math.floor(y - ry)), y1 = Math.min(this.h - 1, y + ry + 1);
    const xx = 1 / (rx * rx), yy = 1 / (ry * ry), r = Math.min(rx, ry);
    for (let v = y0; v <= y1; v++) {
      const q = (v - y) ** 2 * yy;
      for (let u = x0, i = (v * this.w + x0) * 3; u <= x1; u++, i += 3) {
        const f = 0.5 + (1 - Math.sqrt(q + (u - x) ** 2 * xx)) * r;
        if (f > 0) this.over(i, c, Math.min(1, f) * a);
      }
    }
  }

  line(x, y, X, Y, r, c, a = 1) {
    const x0 = Math.max(0, Math.floor(Math.min(x, X) - r)), x1 = Math.min(this.w - 1, Math.max(x, X) + r + 1);
    const y0 = Math.max(0, Math.floor(Math.min(y, Y) - r)), y1 = Math.min(this.h - 1, Math.max(y, Y) + r + 1);
    const dx = X - x, dy = Y - y, inv = 1 / (dx * dx + dy * dy || 1);
    for (let v = y0; v <= y1; v++) {
      for (let u = x0, i = (v * this.w + x0) * 3; u <= x1; u++, i += 3) {
        const t = clamp(((u - x) * dx + (v - y) * dy) * inv);
        const f = 0.5 + r - Math.sqrt((u - x - t * dx) ** 2 + (v - y - t * dy) ** 2);
        if (f > 0) this.over(i, c, Math.min(1, f) * a);
      }
    }
  }

  stroke(p, r, c, a = 1) {
    for (let i = 2; i < p.length; i += 2) this.line(p[i - 2], p[i - 1], p[i], p[i + 1], r, c, a);
  }

  // Horizontal area coverage at four sub-row heights. An even-odd winding
  // rule also supports cut-outs in leather, painted wood or stamped foil.
  poly(p, c, a = 1) {
    let lo = this.h, hi = -1, left = this.w, right = -1;
    for (let i = 0; i < p.length; i += 2) {
      left = Math.min(left, p[i]); right = Math.max(right, p[i]);
      lo = Math.min(lo, p[i + 1]); hi = Math.max(hi, p[i + 1]);
    }
    const { xs, row } = this;
    left = Math.max(0, Math.floor(left)); right = Math.min(this.w - 1, Math.ceil(right));
    if (right < left) return;
    for (let y = Math.max(0, Math.floor(lo)); y <= Math.min(this.h - 1, hi + 1); y++) {
      row.fill(0, left, right + 1);
      for (let v = y - 0.375; v < y + 0.5; v += 0.25) {
        let n = 0;
        for (let j = p.length - 2, i = 0; i < p.length; j = i, i += 2) {
          if ((p[j + 1] > v) === (p[i + 1] > v)) continue;
          const x = p[i] + (v - p[i + 1]) * (p[j] - p[i]) / (p[j + 1] - p[i + 1]);
          let k = n++;
          while (k && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
        for (let i = 0; i < n; i += 2) {
          const x0 = Math.max(left, xs[i] + 0.5), x1 = Math.min(right + 1, xs[i + 1] + 0.5);
          for (let x = Math.floor(x0); x < x1; x++)
            row[x] += 0.25 * (Math.min(x + 1, x1) - Math.max(x, x0));
        }
      }
      for (let x = left; x <= right; x++) if (row[x] > 0) this.over((y * this.w + x) * 3, c, row[x] * a);
    }
  }
}
