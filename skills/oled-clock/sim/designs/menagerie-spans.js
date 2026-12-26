// Stegosaur, Dormouse, Shoebill, Puffball and Magpie draw moving cutouts.
// Convert their contours directly to spans in the 1-bit canvas. Coordinates
// refer to pixel centres at +0.5. These calls use the full, unclipped frame.
const { min, max, ceil, floor, sqrt } = Math;

function span(g, y, a, b, ink) {
  const x = max(0, a),
    end = min(g.width, b);
  if (x < end) g.buf.fill(ink, y * g.width + x, y * g.width + end);
}

// Non-convex silhouettes can meet the same scan line more than twice.
export function polygon(g, path, ink = 1) {
  let top = g.height,
    bottom = 0;
  for (const p of path) {
    top = min(top, p[1]);
    bottom = max(bottom, p[1]);
  }
  const cuts = [];
  for (let y = max(0, ceil(top - 0.5)); y < min(g.height, bottom - 0.5); y++) {
    const py = y + 0.5;
    let a = path[path.length - 1],
      n = 0;
    for (const b of path) {
      if ((a[1] > py) !== (b[1] > py)) {
        const x = ceil(b[0] + ((a[0] - b[0]) * (py - b[1])) / (a[1] - b[1]) - 0.5);
        let j = n++;
        while (j > 0 && cuts[j - 1] > x) {
          cuts[j] = cuts[j - 1];
          j--;
        }
        cuts[j] = x;
      }
      a = b;
    }
    for (let i = 0; i < n; i += 2) span(g, y, cuts[i], cuts[i + 1], ink);
  }
}

export function disc(g, x, y, r, ink = 1) {
  if (r <= 0) return;
  const top = max(0, ceil(y - r - 0.5)),
    bottom = min(g.height - 1, floor(y + r - 0.5));
  for (let j = top; j <= bottom; j++) {
    const d = sqrt(max(0, r * r - (j + 0.5 - y) ** 2));
    span(g, j, ceil(x - d - 0.5), floor(x + d - 0.5) + 1, ink);
  }
}

// Short, round-ended segments for jointed limbs and curling tails.
export function line(g, x, y, x2, y2, width, ink = 1) {
  const r = width / 2,
    dx = x2 - x,
    dy = y2 - y;
  const left = max(0, ceil(min(x, x2) - r - 0.5));
  const right = min(g.width - 1, floor(max(x, x2) + r - 0.5));
  const top = max(0, ceil(min(y, y2) - r - 0.5));
  const bottom = min(g.height - 1, floor(max(y, y2) + r - 0.5));
  const l2 = dx * dx + dy * dy || 1;
  for (let j = top; j <= bottom; j++) {
    for (let i = left; i <= right; i++) {
      const u = i + 0.5 - x,
        v = j + 0.5 - y;
      const s = min(1, max(0, (u * dx + v * dy) / l2));
      if ((u - s * dx) ** 2 + (v - s * dy) ** 2 <= r * r) g.buf[j * g.width + i] = ink;
    }
  }
}
