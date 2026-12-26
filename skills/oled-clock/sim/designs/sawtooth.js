// Kerf. One inscription punched out of moving steel, one cut out of
// the stock itself. A short shoulder feeds into the moving teeth.
import { Gfx, progress, ease } from '../js/kit.js';

const { PI, sin, cos, round } = Math;
const TAU = PI * 2;

// Woodcut figures on a 14 by 17 grid. The facets are saw cuts. A
// dovetailed notch on a broad terminal leaves two sharp corners.
const CUTS = [
  [
    [[3,0],[11,0],[14,3],[14,14],[11,17],[3,17],[0,14],[0,3]],
    [[5,3],[9,3],[10,4],[10,13],[9,14],[5,14],[4,13],[4,4]],
  ], [
    [[1,4],[8,0],[10,0],[10,14],[14,14],[13,17],[1,17],[0,14],[6,14],[6,5],[1,8]],
  ], [
    [[0,3],[3,0],[11,0],[14,3],[14,7],[5,14],[11,14],[14,13],[14,17],[0,17],
      [0,13],[10,5],[10,3],[4,3],[4,6],[2,5],[0,6]],
  ], [
    [[0,0],[11,0],[14,3],[14,6],[11,8],[14,10],[14,14],[11,17],[0,17],[1,15],
      [0,14],[9,14],[10,13],[10,11],[9,10],[4,10],[5,8],[4,7],[9,7],[10,6],[10,4],[9,3],[0,3],[1,2]],
  ], [
    [[7,0],[12,0],[12,10],[14,10],[14,13],[12,13],[12,17],[8,17],[8,13],[0,13],[0,9]],
    [[8,3],[3,10],[8,10]],
  ], [
    [[0,0],[14,0],[13,3],[4,3],[4,6],[11,6],[14,9],[14,14],[11,17],[0,17],
      [1,15],[0,14],[9,14],[10,13],[10,10],[9,9],[0,9]],
  ], [
    [[4,0],[13,0],[12,3],[6,3],[4,5],[4,7],[11,7],[14,10],[14,14],[11,17],[3,17],[0,14],[0,4]],
    [[4,10],[9,10],[10,11],[10,13],[9,14],[5,14],[4,13]],
  ], [
    [[0,0],[14,0],[14,4],[7,17],[2,17],[10,3],[4,3],[3,5],[2,4],[0,5]],
  ], [
    [[3,0],[11,0],[14,3],[14,6],[11,8],[14,10],[14,14],[11,17],[3,17],[0,14],[0,10],[3,8],[0,6],[0,3]],
    [[5,3],[9,3],[10,4],[10,6],[9,7],[5,7],[4,6],[4,4]],
    [[5,10],[9,10],[10,11],[10,13],[9,14],[5,14],[4,13],[4,11]],
  ], [
    [[3,0],[11,0],[14,3],[14,13],[10,17],[1,17],[2,14],[8,14],[10,12],[10,10],[3,10],[0,7],[0,3]],
    [[5,3],[9,3],[10,4],[10,7.5],[5,7.5],[4,6.5],[4,4]],
  ],
];

function alphabet(w, h) {
  return CUTS.map(contours => {
    const g = new Gfx(w, h);
    contours.forEach((path, i) =>
      g.fillPolygon(path.map(([x, y]) => [x * w / 14, y * h / 17]), i ? 0 : 1));
    return { w, h, data: g.buf };
  });
}
const BLADE = alphabet(11, 14), STOCK = alphabet(16, 19);
// Drive a chisel into the side grain. Only the larger timber figures
// are thick enough to show the dark split.
const SPLITS = [[0,6,1],[15,16,-1],[0,5,1],[15,4,-1],[15,12,-1],[0,5,1],[0,10,1],[10,0,1],[0,12,1],[15,8,-1]];
SPLITS.forEach(([x,y,d], n) => {
  for (let i = 0; i < 3; i++) {
    STOCK[n].data[y * 16 + x + d * i] = 0;
    if (i < 1) STOCK[n].data[(y + 1) * 16 + x + d * i] = 0;
  }
});

export const digitSheetSize = { w: 203, h: 46 };
export function drawDigitSheet(g) {
  for (let i = 0; i < 10; i++) {
    g.fillRect(2 + i * 20, 1, 19, 18);
    g.blit(BLADE[i], 6 + i * 20, 3, {c: 0});
    g.blit(STOCK[i], 3 + i * 20, 24);
  }
}

// Cut the swan-neck handle and the raked teeth out once. The mask
// also gives each tooth a one-pixel shadow against the fresh timber.
const TOOL = (() => {
  const g = new Gfx(70, 26);
  g.fillPolygon([[15,1],[45,1],[69,11],[68,17],[48,21],[14,21]]);
  for (let i = 16; i <= 61; i += 5) {
    const y = 21 - Math.max(i - 48, 0) / 5;
    g.fillPolygon([[i, y - 2], [i + 5, y - 2], [i + 1, y + 4.8]]);
  }
  g.fillPolygon([[15,5],[18,5],[16,18],[13,18]], 0);
  g.fillPolygon([[0,0],[7,0],[9,2],[17,2],[14,21],[16,23],[15,25],
    [10,25],[9,22],[1,22],[0,19],[4,6],[0,3]]);
  g.fillPolygon([[7,6],[13,6],[10,18],[5,18],[5,15]],0);
  g.fillCircle(12,4,1.2,0);
  // A spruce is the mill mark in the narrow end of the steel.
  for (let i = 0; i < 3; i++) {
    const y = 6 + i * 2.7, width = 3 + i;
    g.fillPolygon([[53, y], [53 - width, y + 5], [53 + width, y + 5]], 0);
  }
  g.fillRect(52, 15, 2, 3, 0);
  g.fillCircle(64,14,1.6,0);
  g.hline(19,2,13,0);
  const shadow = new Gfx(70,26);
  for (let u = 0; u < 70; u++) for (let v = 0; v < 26; v++) {
    if (!g.get(u,v)) continue;
    shadow.fillRect(u-1, v-1, 3, 3);
  }
  return { steel:g.buf, shadow:shadow.buf };
})();

function handsaw(g, x, y, lean, pair, scale) {
  // The blade rolls about its long axis. Sample the steel in reverse so
  // the counters stay open as the stock of the blade narrows.
  for (let u = 0; u < 70; u++) {
    const xx = round(x) + u, v0 = round(y + lean * (u - 33));
    const a = BLADE[pair[u >= 33 ? 1 : 0]];
    const i = u - (u >= 33 ? 34 : 20);
    const h = round(13 * scale);
    for (let v = -h; v < h; v++) {
      const j = Math.min(25, Math.max(0, 13 + round(v / scale)));
      const addr = j * 70 + u;
      if (!TOOL.shadow[addr]) continue;
      const mark = i >= 0 && i < 11 && j >= 4 && j < 18 && a.data[11 * (j - 4) + i];
      g.pixel(xx, v0 + v, TOOL.steel[addr] && (scale < .24 || !mark));
    }
  }
}

// Side elevation of the lumber. The grain line is interrupted at
// the shoulder and forked into two short splits at the cut end.
const BOARD = (() => {
  const g = new Gfx(68,25);
  g.fillPolygon([[0,16],[17,16],[22,21],[67,21],[64,23],[66,24],[4,24],[0,22]]);
  g.fillPolygon([[4,18],[13,18],[19,20],[6,20]],0);
  g.line(20,22,29,22,0).line(46,22,62,22,0);
  g.line(14,19,18,11).line(18,19,21,14);
  return g.buf;
})();

function stock(g, x, y, lean, pair) {
  for (let i = 0; i < 68; i++) {
    const local = i - 10, xx = round(x) + local;
    if (xx < 0 || xx >= 128) continue;
    const yy = round(y + lean * local);
    for (let r = 11; r < 25; r++)
      if (BOARD[68 * r + i]) g.pixel(xx, yy + r);
    const a = STOCK[pair[local >= 36 ? 1 : 0]];
    const col = local - (local >= 36 ? 36 : 16);
    if (col < 0 || col >= 16) continue;
    for (let r = 0; r < 19; r++)
      if (a.data[r * 16 + col]) g.pixel(xx, yy + r);
    // The chiselled feet remain joined to the stock at small tabs.
    if (a.data[18 * 16 + col] && (col % 4 === 2)) g.vline(xx, yy + 19, 2);
  }
}

function chips(g, x, y, t, u, hour) {
  const count = hour ? 32 : 18;
  for (let i = 0; i < count; i++) {
    const p = i < 6 ? (t + i / 6) % 1 : progress(u, -.59 + i * .013, .36 + i * .02);
    if (p <= 0 || p >= 1) continue;
    const big = i >= 6;
    const a = 4.85 * i, vx = big ? 38 * sin(a) - 13 : 6 + 7 * cos(a);
    const px = x + vx * p;
    const py = y + (big ? -78 - 29 * cos(a) : -85 - 9 * sin(a)) * p + 95 * p * p;
    const spin = 10 * p + a, len = big ? 3.5 : 1.8;
    g.line(px, py, px + len * cos(spin), py + len * sin(spin));
  }
}

export default {
  name: 'Kerf',
  blurb: 'Read the hours punched through steel and the minutes standing on the plank. A final push cuts the minute free, and the blade spins in a shower of chips on the hour.',
  module: '091-128x32', colour: 'white', bus: 'i2c400', fps: 48, driver: 'dirty',
  frame(g, {fields: f, oled, night}) {
    oled.contrast(137 - 104 * night);
    const t = f.sec, u = t > 30 ? t - 60 : t;
    const hour = u < 0 ? f.m === 59 : f.m === 0;
    // The push is fast, the draw a little easier. Both end in a nod.
    const beat = TAU * t;
    const phase = beat + .22 * sin(beat);
    const push = cos(phase);
    const cut = ease.inOutQuad(progress(u, -1, -.23)) * (1 - ease.outBack(progress(u, -.2, .49)));
    const roll = hour ? PI * ease.inOutQuad(progress(u, -.81, .81)) : 0;
    // Keep the extrema off half-pixel boundaries. An isolated visit to
    // the furthest column would look like chatter at each reversal.
    const sawX = 3 + 6.75 * push;
    const sawY = 16.2 + 1.65 * sin(phase) + 2.3 * cut + 1.2 * sin(beat / 5);
    const pitch = .076 + .021 * cos(beat) + .09 * cut;

    const old = u < 0;
    const drop = ease.inQuad(progress(u, -.6, -.035));
    const feed = 1 - ease.inOutQuad(progress(u, -.15, .98));
    const settle = sin(PI * progress(u, .74, 1.34));
    const x = 68.7 + 3 * sin(beat / 5);
    const y = 6.7 + 2.1 * sin(beat / 4);
    const drift = -.016 + .026 * sin(beat / 3);
    if (old) stock(g, x + 6 * drop, y + 35 * drop, drift + .32 * drop, f.mm);
    else stock(g, x + 64 * feed, y - 8 * feed + settle, drift - .045 * settle, f.mm);

    const tip = sawY + 7 + 27 * pitch;
    chips(g, 69, tip, t, u, hour);
    handsaw(g, sawX, sawY, pitch, f.hh, Math.max(.06, Math.abs(cos(roll))));
  },
};
