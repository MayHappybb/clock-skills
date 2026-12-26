// Hare Fare. Two long-eared pullers trot in step. A single CGRAM
// tile drives all four wheels. The two folding hoods, ears and
// running legs are the other three. This leaves four private seats.
import { Stage } from '../js/kit.js';

// Squat passengers with fat shoulders and a low centre of gravity.
// Five rows let a passenger spring three dots up and off the seat.
const fare = [
  [14, 27, 27, 27, 14], [6, 14, 6, 6, 31],
  [30, 3, 14, 24, 31], [30, 3, 14, 3, 30],
  [6, 14, 22, 31, 6], [31, 24, 30, 3, 30],
  [15, 24, 30, 27, 14], [31, 3, 6, 12, 12],
  [14, 27, 14, 27, 14], [14, 27, 15, 3, 30],
];

const spokes = [
  [14, 21, 31, 21, 14], [14, 25, 21, 19, 14],
  [14, 17, 31, 17, 14], [14, 19, 21, 25, 14],
];
const feet = [
  [6, 15, 14, 30, 14, 10, 17, 25],
  [6, 7, 14, 30, 14, 4, 6, 3],
  [6, 15, 14, 31, 14, 13, 17, 3],
  [6, 7, 14, 30, 14, 6, 10, 12],
];
const ears = [[20,20,20], [18,10,10], [20,10,10], [0,20,10]];

function ticket(n, lift, sway, end) {
  const rows = Array(8).fill(0);
  if (lift === 0) {
    rows[0] = end ? 28 : 31;
    rows[1] = end ? 27 : [14, 7, 27, 29][sway];
  } else if (lift === 1) rows[0] = 31;
  rows.splice(3 - lift, 5, ...fare[n]);
  return rows;
}

export default {
  name: 'Hare Fare',
  blurb: 'Two hares pull the hours and minutes under swaying canopies. A bump pops the front pair of passengers out of their seats each minute, and on the hour both rickshaws take a double jump.',
  panel: 'green', bus: 'i2c100', fps: 5,

  frame(lcd, api, { fields: f }) {
    const scene = new Stage(lcd);
    const k = f.s * 5 + Math.floor(f.ms / 200);
    const t = k >= 280 ? k - 300 : k;
    const parade = t < 0 ? f.m === 59 : f.m === 0;
    const spring = (t) => [1,2,3,3,3,2,1,0,1,0][t+4] || 0;
    const lift = Math.max(spring(t), parade ? spring(t-10) : 0);
    const sway = Math.floor(k / 3) % 4;
    const stride = k % 4;
    const wink = k % 30 === 12 || (lift === 3 && t >= 0);

    const post = [1, 7, [30, 31, 15, 14][sway], [8,8,4,4][sway], 12, 4, 6, 7];
    const wheel = lift > 1
      ? [4, ...spokes[stride], 0, 0] : [4, 4, ...spokes[stride], 0];
    const head = [...ears[stride], 14, wink ? 30 : 26, 31, 30, 12];
    const legs = lift === 3 ? [6, 15, 30, 31, 11, 17, 0, 0] : feet[stride];

    function cab(x, digits, jump) {
      // The hood folds back over the rear wheel while they are airborne.
      const folded = [0, 0, 0, 16, 24, 28, 14, 7];
      scene.put(x, 0, lift > 1 ? folded : post);
      for (let i=0; i<2; i++) {
        const up = jump || ((k + i) % 25 === 0 ? 1 : 0);
        scene.put(x + i+1, 0, ticket(digits[i], up, sway, i));
      }
      scene.text(x, 1, '----').put(x, 1, wheel).put(x+2, 1, wheel);
      scene.put(x+4, 0, head).put(x+4, 1, legs);
      if (jump > 1) scene.text(x+3, 0, jump === 3 ? '*' : '!');
    }
    // The camera trades the lead between the two teams. On the hour
    // each leap kicks up a cloud of grit in the widening gap.
    const pace = p => Math.round(1.4 + 1.2 * Math.sin(k * 2 * Math.PI / 75 + p));
    const spread = parade ? Math.floor(lift * 0.8) : 0;
    const trail = Math.max(0, pace(0) - spread);
    const front = Math.min(3, pace(1.5) + spread);
    const dust = k % 4 < 2 ? '.' : '_';
    scene.text(trail-1, 1, dust).text(front + 7, 1, dust);
    if (spread) {
      for (let c = front + 7; c >= trail + 5; c--) {
        const p = (k + c) % 6;
        scene.put(c, p < 2 ? 0 : 1, [0xde, 0xdf, 0x27, 0xa5, 0x2e, 0x20][p]);
      }
    }
    cab(trail, f.hh, parade ? lift : 0);
    cab(8 + front, f.mm, lift);
    if (scene.draw().overflow) throw new Error('Hare Fare exceeded eight tiles');
  },
};
