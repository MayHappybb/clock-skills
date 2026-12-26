// Bumper Hour. Four little hatchbacks. The wheels on either end come
// from the same two castings on all four cars. The door is a number plate,
// and the concertina between it and the bonnet can extend any number of
// times for the cost of a single tile.
import { Stage } from '../js/kit.js';

// Cut out of painted metal, with the top and bottom rails left in place.
const plate = [
  [7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7],
  [7, 1, 3, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7],
  [6, 4, 7, 5, 7], [7, 1, 2, 2, 2], [7, 5, 7, 5, 7],
  [7, 5, 7, 1, 3],
].map(lines => [31, ...lines.map(n => 31 ^ (n << 1)), 31, 0]);
const slide = [31, 0, 0, 0, 31, 31, 31, 0];

// Tables give the rear car's left edge, then the front car's, then
// extra panels in each bonnet. Positions are in cells. The front car
// lurches forward and the rear one catches up with it a little later.
const creep = [
  [0,5], [0,6], [0,6,1], [1,6], [1,6], [1,7], [2,7], [2,7],
  [2,7], [3,7], [3,6], [2,6], [1,6], [1,5], [0,5],
];
const brake = [
  [0,5], [0,5], [1,5], [2,6], [2,6], [2,7], [3,7], [3,7], [4,7], [4,7],
];
const rebound = [
  [4,7], [3,7], [2,7,1], [2,6,1,1], [1,5,1,1], [0,5,1], [0,5], [0,5],
];
const limo = [
  [4,7], [4,7], [3,7], [2,7,1], [1,6,2,1], [0,5,2,2],
  [0,5,2,3], [0,5,2,3], [0,5,2,3], [0,5,2,3], [0,5,2,2],
  [0,6,3,1], [0,6,3], [0,6,2], [0,6,1], [0,5],
];

export default {
  name: 'Bumper Hour',
  blurb: 'Read the doors of the hatchbacks, hours in the fast lane above minutes in the slow lane. A sudden stop squashes the plates into the next minute, and on the hour the recoil stretches the cars into limousines.',
  panel: 'amber', bus: 'i2c100', fps: 5,

  frame(lcd, api, { fields: f }) {
    const scene = new Stage(lcd);
    const k = 5 * f.s + Math.floor(f.ms / 200);
    const hit = k >= 290 ? k - 300 : k;
    const rush = hit < 0 ? f.m === 59 : f.m === 0;
    const low = (hit < 0 ? brake[hit + 10] : rush ? limo[hit] : rebound[hit]);
    const high = rush && (hit < 0 ? brake[hit + 10] : limo[hit]);
    // Stagger the waves, starting and ending on the same open gap.
    const wave = (y) => {
      const start = y ? 18 : 30;
      return k < start || k >= start + (y ? 270 : 240)
        ? creep[0] : creep[Math.floor((k - start) / 2) % creep.length];
    };
    const squeeze = hit >= -2 && hit <= 0;
    const hub = [27, 29, 27, 23][k % 4];

    // A white stripe and a flashing beacon on the rubber cones.
    const cone = [k % 5 < 2 ? 4 : 0, 0, 4, 4, 14, 0, 31, 31];
    for (const x of [0, 2]) scene.put(x, 1, cone);
    // The two nearest cones get flicked into the air by the bump.
    const flying = rush && hit > 0 && hit <= 11;
    scene.put(12, 0, cone).put(flying ? 13 : 14, 0, cone);
    if (flying) scene.put(15, 0, hit < 4 ? 0x27 : cone);

    function lane(y, digits, timed, offset) {
      const [a,b,p=0,q=0] = timed || wave(y);
      const flat = timed && squeeze;
      const rear = [3, 5, 9, 17, 31, 15, hub, 14];
      const front = flat
        ? [0, 0, 24, 20, 31, 30, 27, 14]
        : [16, 24, 20, 19, 31, 30, hub, 14];
      function car(left, n, stretch) {
        const door = plate[n];
        scene.put(left, y, rear)
          .put(left + 1, y, flat ? [0, ...door.slice(0,7)] : door);
        for (let i=0; i<stretch; i++) scene.put(left + 2 + i, y, slide);
        scene.put(left + 2 + stretch, y, front);
      }
      const x = a + offset, z = b + offset;
      if (x > (y ? 3 : 0)) scene.text(x - 1, y, k % 4 < 2 ? '-' : '_');
      if (z - x - p >= 5) scene.put(z - 1, y, k % 3 ? 0x2e : 0xdf);
      car(x, digits[0], p);
      car(z, digits[1], q);
      const stop = offset + 10;
      if (flying) {
        if (!y) scene.put(11, 0, hit > 3 && hit < 9 ? 0x27 : cone);
      } else if (z + 2 + q < stop) {
        if (hit === 0 && timed) scene.text(stop, y, '*');
        else scene.put(stop, y, cone);
      }
    }
    lane(0, f.hh, high, 0);
    lane(1, f.mm, low, 5);
    if (scene.draw().overflow) throw new Error('Bumper Hour exceeded eight tiles');
  },
};
