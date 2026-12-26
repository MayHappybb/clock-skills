// The balancing pole is the clock. The two plates on its left read HH,
// the two on the right MM. Both pairs rock about the unicyclist's hands.
import { Stage } from '../js/kit.js';

// Cast counterweights with heavy feet, a narrow waist and flared serifs.
const WEIGHT = [
  [14, 27, 27, 27, 27, 14],
  [12, 28, 12, 12, 12, 30],
  [14, 27, 3, 6, 12, 31],
  [30, 3, 14, 3, 19, 14],
  [6, 14, 22, 31, 6, 15],
  [31, 24, 30, 3, 19, 14],
  [14, 24, 30, 27, 27, 14],
  [31, 19, 6, 12, 12, 12],
  [14, 27, 14, 27, 27, 14],
  [14, 27, 27, 15, 3, 14],
];
const SPOKES = [
  [14, 21, 21, 21, 14],
  [14, 19, 21, 25, 14],
  [14, 17, 31, 17, 14],
  [14, 25, 21, 19, 14],
];
const LEGS = [
  [6, 20], [10, 5], [12, 5], [10, 20],
];

function cyclist(st, x, tick, lean, turn) {
  // Hand-drawn compression at the instant of the flip. The two private
  // tiles let the wheel cross the seam without spending a ninth slot.
  const back = tick % 60 > 15 && tick % 60 < 45;
  const rotation = back ? 3 - (tick + 1) % 4 : tick % 4;
  const wheel = SPOKES[rotation];
  const cap = lean < 0 ? 28 : lean > 0 ? 7 : 14;
  const brim = lean < 0 ? 30 : lean > 0 ? 15 : 31;
  const eyes = tick % 29 === 2 ? 0 : lean < 0 ? 20 : lean > 0 ? 5 : 10;
  let body;
  if (turn === 3) {
    body = [0, 0, 0, 31, ...wheel, 4, LEGS[rotation][0], 31, 4, eyes, brim, cap];
  } else if (turn === 2) {
    body = [0, 0, 0, 0, 0, 0, 31, ...wheel, 14, 31, 10, 31];
  } else if (turn === 1) {
    body = [0, cap, brim, eyes, 31, 14, ...wheel, 31, 0, 0, 0, 0];
  } else {
    const arms = lean > 0 ? [20, 14, 5, 7] : lean < 0 ? [5, 14, 20, 28] : [4, 14, 21, 31];
    body = [cap, brim, eyes, ...arms, ...LEGS[rotation], ...wheel, 31, 0];
  }
  st.put(x, 0, body.slice(0, 8)).put(x, 1, body.slice(8));
}

function wire(st, x, taut, turn) {
  const row = turn > 1 ? 0 : 1;
  const seam = turn === 0 || turn === 2 ? 0x5f : 0x2d;
  for (const end of [0, 15]) {
    st.put(end, row, seam === 0x5f && taut ? 0xb4 : 0x23);
    st.put(end, 1 - row, turn === 3 ? 0x2a : 0x7c);
  }
  if (taut) {
    for (let c = 1; c < 15; ++c) st.put(c, row, seam);
    return;
  }
  const a = Math.round(x * 0.42), b = 15 - Math.round((15 - x) * 0.42);
  for (let c = 1; c < 15; ++c) {
    if (c === a) st.put(c, 1, [0, 0, 0, 24, 4, 2, 1, 0]);
    else if (c === b) st.put(c, 1, [0, 0, 0, 3, 4, 8, 16, 0]);
    else st.put(c, 1, c < a || c > b ? 0x2d : 0x5f);
  }
}

function pair(st, text, left, y) {
  for (let i = 0; i < 2; ++i) {
    const c = left + i;
    for (let row = 0; row < 2; ++row) {
      if (y >= 8 * (row + 1) || y + 6 <= 8 * row) continue;
      const tile = Array(8).fill(0);
      for (let r = 0; r < 6; ++r) {
        const at = y + r - 8 * row;
        if (at >= 0 && at < 8) tile[at] = WEIGHT[text[i]][r];
      }
      // While the minute plates are slipping, keep the wire visible
      // underneath. The plate itself masks any line behind its number.
      if (row === 1 && y <= 7 && st.cells[1][c] === 0x5f) tile[6] = 31;
      st.put(c, row, tile);
    }
  }
}

export default {
  name: 'Counterpoise',
  blurb: 'Hours and minutes balance the left and right ends of a unicyclist’s pole. The minute weights slip onto the wire, and on the hour the entire act goes upside down.',
  bus: 'i2c100', panel: 'gray', fps: 5,

  frame(lcd, api, { fields: f }) {
    const st = new Stage(lcd);
    const n = f.s * 5 + Math.floor(f.ms / 200);
    const t = n >= 270 ? n - 300 : n;
    const hour = t < 0 ? f.m === 59 : f.m === 0;

    // Five return trips. The pedal passes top dead centre just as the
    // rider coasts to a stop near a post and reverses direction.
    const angle = (n % 60) * Math.PI / 30;
    const rocking = Math.sin(Math.PI * n / 10);
    let x = Math.round(7.5 + 3.15 * Math.sin(angle));
    let lean = Math.round(rocking);
    // The pole retracts by a cell at the posts to miss the guy lines.
    let left = Math.min(4, x - 1), right = Math.min(4, 14 - x);
    let yH = 1 - lean, yM = 1 + lean;
    let turn = 0, taut = false;

    if (hour && t >= -11 && t <= 21) {
      // The two ordinary cable slopes are not needed on a taut line.
      // Spend those slots moving exactly one pair through the row seam.
      // The second pair follows half a rotation later.
      taut = true;
      const u = Math.min(t + 11, 21 - t);
      x = 5 + Math.floor((t + 11) / 6);
      left = right = 4;
      turn = Math.max(0, Math.min(3, u - 3));
      yM = [1, 3, 6, 8, 9, 9, 9][Math.min(6, u)];
      yH = [1, 0, 0, 0, 2, 5, 8, 9][Math.min(7, u)];
      if (u >= 8) {
        yM = 9 + lean;
        yH = 9 - lean;
      }
    } else if (t >= -7 && t <= 7) {
      // Right end runs out along the pole, then drops. At contact the
      // new plates are on the glass, kicking back up off the wire.
      taut = true;
      const u = Math.abs(t);
      right = u < 6 ? 5 : 4;
      yM = [7, 7, 6, 5, 3, 2, 2, 1][u];
      yH = u < 6 ? 0 : 1;
      lean = t < 4 ? 1 : -1;
      if (t >= -2 && t <= 1) x = 7;
    }
    wire(st, x, taut, turn);
    const pole = turn > 1 ? 1 : 0;
    for (let c = x - left + 2; c <= x + right - 2; ++c) {
      const raised = c < x ? lean > 0 : lean < 0;
      st.put(c, pole, turn === 0 && !raised ? 0x5f : 0x2d);
    }
    if (!hour && Math.abs(t) <= 2) {
      for (const end of [0, 15]) st.text(end, 0, t % 2 ? '!' : '*');
    }
    pair(st, f.hh, x - left, yH);
    pair(st, f.mm, x + right - 1, yM);
    cyclist(st, x, n, lean, turn);
    st.draw();
  },
};
