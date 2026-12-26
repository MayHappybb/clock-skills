// Cut as cabochons themselves. The two pressure points on a curved stroke
// are always offset. A small round stone sits at the end of 2, 3, 5, 6, 9.
// Contours in a 24 by 36 cell. Tuples are lines or cubic Bezier segments.
import { clamp, polygonDist } from '../js/kit.js';

const cuts = [
  [
    [[12,0],[18,0,23,6,23,17],[23,29,17,36,11,36],[4,36,1,28,1,19],[1,8,6,0,12,0]],
    [[13,4],[9,4,8,12,8,20],[8,28,9,32,11,32],[15,32,16,23,16,15],[16,9,15,4,13,4]],
  ],
  [
    [[3,9],[8,7,11,3,14,0],[17,0],[16,27],[16,31,20,31,22,32],[22,35],[2,35],[2,32],[6,31,9,31,9,27],[10,10],[4,13]],
  ],
  [
    [[2,12],[-1,5,6,0,12,0],[19,0,23,3,23,9],[23,18,13,21,6,29],[15,29],[20,29,20,27,21,25],[24,25],[22,35],[0,35],
     [0,27,9,21,13,15],[18,8,15,3,11,4],[8,4,7,6,8,8],[12,14,4,17,2,12]],
  ],
  [
    [[1,8],[1,3,6,0,12,0],[24,0,26,11,16,16],[26,18,26,35,12,36],[-2,36,-1,25,5,25],[8,25,10,28,8,31],
     [16,35,21,19,7,19],[7,15],[16,15,18,1,9,4],[11,12,2,14,1,8]],
  ],
  [
    [[15,0],[19,0],[19,21],[24,21],[24,26],[19,26],[19,30],[19,32,21,32,22,33],[22,35],[9,35],[9,33],[12,32,13,32,13,30],[13,26],[0,26],[0,21]],
    [[13.5,9],[5,21],[13,21]],
  ],
  [
    [[5,1],[22,1],[21,7],[8,7],[7,14],[16,10,23,15,23,23],[23,32,17,36,10,36],[0,36,-2,28,3,26],[7,25,10,28,8,31],
     [18,36,20,12,5,19],[2,19]],
  ],
  [
    [[21,4],[21,8,15,10,14,5],[10,7,8,12,8,17],[16,10,23,16,23,24],[23,32,17,36,11,36],[4,36,1,29,1,21],
     [1,8,9,0,16,0],[19,0,21,2,21,4]],
    [[12,18],[6,18,7,32,12,32],[17,32,18,18,12,18]],
  ],
  [
    [[2,0],[5,0],[7,2,18,1,23,1],[23,5],[13,19,14,27,12,33],[11,38,4,36,5,31],[5,25,12,15,17,8],[9,8],[5,8,4,10,3,13],[0,13]],
  ],
  [
    [[6,17],[-3,11,2,0,12,0],[23,0,26,10,17,16],[29,24,22,36,11,36],[-1,36,-3,23,6,17]],
    [[14,14],[18,10,17,4,12,4],[6,4,6,10,14,14]],
    [[10,20],[5,24,6,32,12,32],[18,32,19,25,10,20]],
  ],
];
// The 9 shares 6's pear-shaped counter, with the facet on the opposite lip.
cuts.push(cuts[6].map(line => line.map(p => p.map((v, i) => (i & 1 ? 36 : 24) - v))));

function trace(p, sx, sy) {
  const out = [];
  let x, y;
  for (const q of p) {
    if (q.length === 6) {
      for (let j = 1; j < 10; j++) {
        const a = j / 10, b = 1 - a;
        out.push([sx * (b*b*b*x + 3*b*b*a*q[0] + 3*b*a*a*q[2] + a*a*a*q[4]),
                  sy * (b*b*b*y + 3*b*b*a*q[1] + 3*b*a*a*q[3] + a*a*a*q[5])]);
      }
    }
    x = q[q.length - 2];
    y = q[q.length - 1];
    out.push([x * sx, y * sy]);
  }
  return out;
}

// One byte of edge coverage, one of polish including the recessed lip.
// These and the maps of the two stones are generated once as flash data.
export function makeCuts(w, h) {
  return cuts.map(glyph => {
    const loops = glyph.map(p => trace(p, w / 24, h / 36));
    const sd = (x, y) => {
      let d = polygonDist(x, y, loops[0]);
      for (let i = 1; i < loops.length; i++) d = Math.max(d, -polygonDist(x, y, loops[i]));
      return d;
    };
    const map = new Uint16Array((w + 4) * (h + 4));
    for (let j = -2; j < h + 2; j++) {
      for (let i = -2; i < w + 2; i++) {
        const x = i + 0.5, y = j + 0.5, d = sd(x, y);
        const bevel = clamp(0.45 - d, 0, 1) - clamp(0.45 - sd(x - 0.45, y - 0.9), 0, 1);
        const edge = clamp(0.5 - d, 0, 1);
        const lip = clamp(1.9 - d, 0, 1) * (1 - edge);
        map[(j + 2) * (w + 4) + i + 2] = (edge * 255 + 0.5) << 8 |
          (128 + bevel * 55 - lip * 52) | 0;
      }
    }
    return map;
  });
}
