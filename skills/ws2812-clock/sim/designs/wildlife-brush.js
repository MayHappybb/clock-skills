// Subpixel raster tools for Pangolin, Puffin, Sundew and Fiddler.
// Flat x,y lists keep their geometry in pixel space until the final grid blit.
import { blitGrid, clamp } from '../js/kit.js';

// Each knot after the initial x,y is a line [x,y] or cubic [cx,cy,cx,cy,x,y].
export function curve(x, y, ...knots) {
  const pts = [x, y];
  for (const k of knots) {
    if (k.length === 2) {
      x = k[0]; y = k[1];
      pts.push(x, y);
      continue;
    }
    const [a, b, c, d, e, f] = k;
    for (let j = 1; j <= 10; ++j) {
      const t = j / 10, s = 1 - t, p = s * s * s, q = 3 * s * s * t, r = 3 * s * t * t, u = t * t * t;
      pts.push(p*x + q*a + r*c + u*e, p*y + q*b + r*d + u*f);
    }
    x = e; y = f;
  }
  return pts;
}

// Equal arc-length intervals for articulated strokes, from first point to last.
export function chain(path, spacing) {
  let length = 0;
  const lengths = [0];
  for (let j = 2; j < path.length; j += 2) {
    length += Math.hypot(path[j] - path[j - 2], path[j + 1] - path[j - 1]);
    lengths.push(length);
  }
  const n = Math.max(1, Math.round(length / spacing)), pts = [];
  for (let i = 0, j = 1; i <= n; ++i) {
    const d = i * length / n;
    while (lengths[j] < d && j + 1 < lengths.length) ++j;
    const t = (d - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1), k = 2 * j;
    pts.push(path[k - 2] * (1 - t) + path[k] * t, path[k - 1] * (1 - t) + path[k + 1] * t);
  }
  return pts;
}

export function brush(w, h) {
  const rgb = new Float32Array(w * h * 3);
  const coverage = new Float32Array(w);
  const cuts = Array.from({length:2*h}, () => []);
  const counts = new Uint16Array(2*h);
  function plot(i, c, a) {
    if (a >= 1) {
      rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2];
      return;
    }
    rgb[i] += (c[0] - rgb[i]) * a;
    rgb[i + 1] += (c[1] - rgb[i + 1]) * a;
    rgb[i + 2] += (c[2] - rgb[i + 2]) * a;
  }
  function oval(x, y, rx, ry, c, a = 1) {
    if (rx <= 0 || ry <= 0 || a <= 0) return;
    const l = Math.max(0, Math.ceil(x - rx - .6)), r = Math.min(w - 1, x + rx + .6);
    const u = Math.max(0, Math.ceil(y - ry - .6)), v = Math.min(h - 1, y + ry + .6);
    const k = .5 * Math.min(rx, ry), fx = k / (rx * rx), fy = k / (ry * ry);
    for (let j = u; j <= v; ++j) {
      const t = .5 + k - (j - y) * (j - y) * fy;
      for (let i = l; i <= r; ++i) {
        const f = t - (i - x) * (i - x) * fx;
        if (f > 0) plot((j * w + i) * 3, c, Math.min(f, 1) * a);
      }
    }
  }
  // A capsule with round ends. Thickness is a full diameter.
  function line(x, y, X, Y, width, c, a = 1) {
    if (a <= 0 || width <= 0) return;
    const radius = .5 * width + .5, r2 = radius * radius;
    const vx = X - x, vy = Y - y, inv = 1 / (vx * vx + vy * vy || 1);
    const l = Math.max(0, Math.ceil(Math.min(x, X) - radius)), r = Math.min(w - 1, Math.max(x, X) + radius);
    const u = Math.max(0, Math.ceil(Math.min(y, Y) - radius)), v = Math.min(h - 1, Math.max(y, Y) + radius);
    // A diagonal long enough to miss most of its box only visits a band.
    const slope = Math.abs(vy) > radius*2 ? vx/vy : 0;
    const band = slope ? radius*Math.sqrt(1+slope*slope) : Infinity;
    for (let j = u; j <= v; ++j) {
      const ty = j - y, mid = x + ty*slope;
      const end = Math.min(r, mid+band);
      for (let i = Math.max(l, Math.ceil(mid-band)); i <= end; ++i) {
        const tx = i - x, t = clamp((tx * vx + ty * vy) * inv);
        const dx = tx - vx * t, dy = ty - vy * t, s = dx * dx + dy * dy;
        if (s < r2) plot((j * w + i) * 3, c, a * Math.min(1, radius - Math.sqrt(s)));
      }
    }
  }
  function stroke(p, width, c, a = 1) {
    for (let j = 2; j < p.length; j += 2)
      line(p[j - 2], p[j - 1], p[j], p[j + 1], width, c, a);
  }
  // Even-odd fill at two heights per row. Walk the edges once to collect
  // sorted intersections. Most row pairs share a long, fully covered span.
  function poly(p, c, a = 1) {
    if (a <= 0) return;
    let top = 2*h, bottom = 0;
    let x0 = p[p.length-2], y0 = p[p.length-1];
    for (let j = 0; j < p.length; j += 2) {
      const x1 = p[j], y1 = p[j+1];
      const lo = Math.max(0, Math.ceil(2*Math.min(y0,y1)+.5));
      const hi = Math.min(2*h, Math.ceil(2*Math.max(y0,y1)+.5));
      if (lo < hi) {
        const dx = (x1-x0)/(y1-y0);
        top = Math.min(top,lo); bottom = Math.max(bottom,hi);
        for (let i=lo; i<hi; ++i) {
          const x = clamp(x0 + (i*.5-.25-y0)*dx + .5, 0, w);
          const row = cuts[i];
          let k = counts[i]++;
          while (k > 0 && row[k-1] > x) { row[k] = row[k-1]; --k; }
          row[k] = x;
        }
      }
      x0 = x1; y0 = y1;
    }
    for (let j=top & ~1; j<bottom; j+=2) {
      const base = (j >> 1)*w;
      if (counts[j] === 2 && counts[j+1] === 2) {
        const l0=cuts[j][0], r0=cuts[j][1], l1=cuts[j+1][0], r1=cuts[j+1][1];
        const l=Math.floor(Math.min(l0,l1)), r=Math.ceil(Math.max(r0,r1));
        const first=Math.ceil(Math.max(l0,l1)), last=Math.floor(Math.min(r0,r1));
        for (let i=l; i<r; ++i) {
          if (i >= first && i < last) {
            plot((base+i)*3, c, a);
            continue;
          }
          const s = Math.max(0, Math.min(i+1,r0)-Math.max(i,l0));
          const t = Math.max(0, Math.min(i+1,r1)-Math.max(i,l1));
          plot((base+i)*3, c, .5*a*(s+t));
        }
      } else {
        let lo = w, hi = 0;
        for (let row = j; row < j+2; ++row) {
          for (let k=0; k<counts[row]; k+=2) {
            const left=cuts[row][k], right=cuts[row][k+1];
            const l=Math.floor(left), r=Math.ceil(right);
            lo=Math.min(lo,l); hi=Math.max(hi,r);
            for (let i=l; i<r; ++i)
              coverage[i] += .5*(Math.min(i+1,right)-Math.max(i,left));
          }
        }
        for (let i=lo; i<hi; ++i) {
          if (coverage[i]>0) plot((base+i)*3, c, a*coverage[i]);
          coverage[i]=0;
        }
      }
      counts[j]=counts[j+1]=0;
    }
  }
  function finish(ctx, dim) { blitGrid(ctx, rgb, 1 - dim * ctx.night); }
  return { rgb, oval, line, stroke, poly, finish };
}
