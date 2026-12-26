// Round 16. Tiny vector drawings kept as paths so the moving parts can be
// projected before rasterising. No canvas, fonts or anti-aliasing required.
// Absolute SVG M, L, Q, C, Z only. Consecutive coordinates repeat a command.
// Flatten once at import; a frame only has to transform the resulting points.
export function path(spec) {
  const a = spec.match(/[MLQCZ]|-?(?:\d*\.)?\d+/g);
  const curves = [];
  let i = 0, cmd, line, x, y;
  const next = () => Number(a[i++]);
  while (i < a.length) {
    if (/[MLQCZ]/.test(a[i])) cmd = a[i++];
    if (cmd === 'M') {
      line = [[x = next(), y = next()]];
      curves.push(line);
      cmd = 'L';
    } else if (cmd === 'L') {
      line.push([x = next(), y = next()]);
    } else if (cmd === 'Z') {
      [x, y] = line[0];
      line.push(line[0]);
      cmd = null;
    } else if (cmd === 'C' || cmd === 'Q') {
      const x1 = next(), y1 = next(), x2 = next(), y2 = next();
      const x3 = cmd === 'C' ? next() : x2, y3 = cmd === 'C' ? next() : y2;
      const length = Math.hypot(x - x1, y - y1) + Math.hypot(x1 - x2, y1 - y2) + Math.hypot(x2 - x3, y2 - y3);
      const n = Math.max(3, Math.ceil(length / 2));
      for (let j = 1; j <= n; j++) {
        const t = j / n, u = 1 - t;
        const a = u * u, b = 2 * t * u, c = t * t;
        if (cmd === 'Q') line.push([a * x + b * x1 + c * x2, a * y + b * y1 + c * y2]);
        else line.push([a*u*x + 3*a*t*x1 + 3*c*u*x2 + c*t*x3, a*u*y + 3*a*t*y1 + 3*c*u*y2 + c*t*y3]);
      }
      x = x3; y = y3;
    } else throw new Error('Incomplete path: ' + spec);
  }
  return curves;
}

// Even-odd fill over all contours, so an outline can have counters like "8".
// Row centres belong to the bottom or right shape on a shared edge.
export function ink(g, curves, project, colour = 1) {
  const [x0, y0, w, h] = g.clipRect;
  const rows = [];
  for (const line of curves) {
    let [ax, ay] = project(...line[line.length - 1]);
    for (const p of line) {
      const [x, y] = project(...p);
      const start = Math.max(y0, Math.ceil(Math.min(ay, y) - 0.5));
      const end = Math.min(y0 + h, Math.ceil(Math.max(ay, y) - 0.5));
      for (let r = start; r < end; r++)
        (rows[r] ??= []).push(Math.ceil(ax + (r + 0.5 - ay) * (x - ax) / (y - ay) - 0.5));
      ax = x; ay = y;
    }
  }
  for (let r = y0; r < rows.length; r++) {
    const row = rows[r];
    if (!row) continue;
    row.sort((a, b) => a - b);
    for (let i = 0; i < row.length; i += 2) {
      const left = Math.max(x0, row[i]), right = Math.min(x0 + w, row[i + 1]);
      if (left < right) g.hline(left, r, right - left, colour);
    }
  }
}

export function trace(g, curves, project, width = 1, colour = 1) {
  for (const line of curves) {
    let [a, b] = project(...line[0]);
    for (let i = 1; i < line.length; i++) {
      const [x, y] = project(...line[i]);
      if (width === 1) g.line(a - .5, b - .5, x - .5, y - .5, colour);
      else g.thickLine(a, b, x, y, width, colour);
      a = x; b = y;
    }
  }
}

export const TAU = 2 * Math.PI;
export const wave = (t, period, phase = 0) => Math.sin(TAU * t / period + phase);

// Signed seconds from the nearest change. Read the digits directly from f
// throughout, and obscure their change physically at tau = 0.
export function beat(f) {
  const tau = f.sec < 30 ? f.sec : f.sec - 60;
  return { tau, hour: f.m === (tau < 0 ? 59 : 0), t: (60 * f.h + f.m) * 60 + f.sec };
}
