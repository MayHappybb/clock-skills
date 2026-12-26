// A little dawn once a minute. The three western columns are a 15-dot
// horizon. Their reflections all share one plane of rippling water.
import { Stage } from '../js/kit.js';

const DIAL = [
  'larlbr', ' r  r ', 'ccrlbb', 'ccrbbr', 'lbr  r',
  'lccbbr', 'lcclbr', 'aar  r', 'lcrlbr', 'lcrbbr',
];

function horizon(stage, tick, night, flare) {
  const phase = tick / 300;
  // Let the disc drop right behind the water before returning to the
  // opposite edge. The higher rays are the first hint of the new minute.
  const height = 8.5 * Math.sin(Math.PI * phase);
  const cx = 3 + 8 * phase, cy = 11.5 - height;
  const sky = Array.from({ length: 3 }, () => Array(8).fill(0));
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 15; x++) {
      const dx = x - cx, dy = (y - cy) * 1.16;
      const radius = Math.hypot(dx, dy);
      const ray = Math.cos(Math.atan2(dy, dx) * 8 - tick * Math.PI / 20);
      let light = radius < 3.8;
      if (night && Math.hypot(dx - 1.8, dy + 1) < 3.3) light = false;
      if (night && (x * 11 + y * 17) % 37 === 0 && radius > 4.5) light = true;
      if ((!night || flare) && radius > 4.7 && radius < 6.5 && ray > 0.8) light = true;
      if (light || y === 7) sky[Math.floor(x / 5)][y] |= 16 >> (x % 5);
    }
  }
  const swell = [24,12,6,3,17];
  const water = [31,0,swell[tick % 5],0,swell[(tick + 2) % 5],0,4,0];
  for (let x = 0; x < 3; x++) stage.put(x, 0, sky[x]).put(x, 1, water);
}

export default {
  name: 'First Light',
  blurb: 'A sunrise in the margin of a railway clock. A golden disc crosses the sea each minute and becomes a crescent at night.',
  panel: 'amber', bus: 'i2c100', fps: 5,
  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const tick = 5 * f.s + Math.floor(f.ms / 200);
    const turn = tick >= 150 ? tick - 300 : tick;
    const flare = (turn < 0 ? f.m === 59 : f.m === 0) && Math.abs(turn) < 15;
    const night = f.h < 6 || f.h >= 18;
    horizon(stage, tick, night, flare);
    const cap = Math.abs(turn) <= 1 ? [0,31,31] : Math.abs(turn) <= 3 ? [31,0,31] : [31,31,0];
    const parts = {
      ' ': 32, b: 95,
      a: [...cap,0,0,0,0,0], c: [...cap,0,0,0,31,0],
      l: [7,7,7,7,7,7,7,7], r: [28,28,28,28,28,28,28,28],
    };
    const digits = f.hh + f.mm;
    for (const [i, col] of [3,6,10,13].entries()) {
      const d = DIAL[digits[i]];
      for (let k = 0; k < 6; k++) stage.put(col + k % 3, k < 3 ? 0 : 1, parts[d[k]]);
    }
    for (const r of [0,1]) stage.put(9, r, flare ? 42 : tick % 5 < 3 ? 0xa5 : 46);
    stage.draw();
  },
};
