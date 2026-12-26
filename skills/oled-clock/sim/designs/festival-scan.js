// Filled silhouettes for the Festival OLED faces. Find the edges once per
// scanline instead of testing every edge again at every pixel of the glass.
// Use the same half-open edges and pixel centres as Gfx.fillPolygon.
import { ON, XOR } from '../js/kit.js';

export function fillPolygon(g, points, ink = ON) {
  const [left, top, width, height] = g.clipRect;
  let low = top + height, high = top;
  for (const p of points) {
    low = Math.min(low, p[1]);
    high = Math.max(high, p[1]);
  }
  const end = Math.min(top + height, Math.ceil(high - 0.5));
  const cuts = [];
  for (let row = Math.max(top, Math.ceil(low - 0.5)); row < end; row++) {
    const y = row + 0.5;
    let count = 0, prev = points[points.length - 1];
    for (const p of points) {
      if ((p[1] > y) !== (prev[1] > y)) {
        const x = p[0] + (prev[0] - p[0]) * (y - p[1]) / (prev[1] - p[1]);
        const cut = Math.ceil(x - 0.5);
        // A row normally has two or four cuts. Insert in order as we go.
        let i = count++;
        while (i && cuts[i - 1] > cut) {
          cuts[i] = cuts[i - 1];
          i--;
        }
        cuts[i] = cut;
      }
      prev = p;
    }
    const offset = row * g.width;
    for (let i = 0; i < count; i += 2) {
      const a = offset + Math.max(left, cuts[i]);
      const b = offset + Math.min(left + width, cuts[i + 1]);
      if (b <= a) continue;
      if (ink === XOR) {
        for (let x = a; x < b; x++) g.buf[x] ^= 1;
      } else g.buf.fill(ink ? 1 : 0, a, b);
    }
  }
  return g;
}
