// A clockwork joust. Each rider spends four tiles on his helmet,
// horse and two small shields. The visor, hooves and shield straps
// can move independently inside that allowance.
import { Stage } from '../js/kit.js';

const CREST = [
  ['.###.', '##.##', '#...#', '#...#', '##.##', '.###.'],
  ['..#..', '.##..', '###..', '.##..', '.##..', '####.'],
  ['####.', '...##', '..##.', '.##..', '##..#', '#####'],
  ['####.', '...##', '.###.', '...##', '#..##', '.###.'],
  ['...##', '..###', '.#.##', '#..##', '#####', '...##'],
  ['#####', '##...', '####.', '...##', '#..##', '.###.'],
  ['.####', '##...', '####.', '##..#', '##..#', '.###.'],
  ['#####', '#..##', '...#.', '..##.', '.##..', '.##..'],
  ['.###.', '##.##', '.###.', '#..##', '#..##', '.###.'],
  ['.###.', '##.##', '##.##', '.####', '...##', '####.'],
];

const HELM = ['###..', '.###.', '#####', '#....', '#####', '#.#.#', '#####', '.##..'];
const HORSE = ['#.#..', '###..', '##.#.', '#####', '##.##', '##...', '.##..', '.#...'];
const reverse = pic => pic.map(r => [...r].reverse().join(''));

// Load the straps one dot before impact, then let the shield
// spring into the air with its small brass point uppermost.
function shield(d, loaded, flying) {
  if (flying) return ['..#..', '.....', ...CREST[d]];
  if (loaded) return ['.....', ...CREST[d], '.....'];
  return [...CREST[d], '.....', '.###.'];
}

// A helmet turned on its side fits five rows. Keep its crest and
// visor slit in the silhouette when the longer side has to fit five dots.
function tumble(visor, q) {
  if (q % 4 === 3) return visor;
  if (q % 4 === 1) return reverse(visor).reverse();
  const profile = [4, 3, 2, 1, 0].map(x => [0, 2, 3, 4, 6].map(y => visor[y][x]).join(''));
  const sideways = [...profile, '.....', '.....', '.....'];
  return q % 4 === 0 ? sideways : reverse(sideways).reverse();
}

function rider(stage, side, rear, pair, beat, q, hit, both) {
  const fromEnd = c => side ? 15 - c : c;
  const sprite = (x, y, art) => stage.put(fromEnd(x), y, side ? reverse(art) : art);
  const knocked = hit && (side === 1 || both);
  const flying = knocked && q >= 0 && q < (both ? 7 : 4);
  const loaded = knocked && (q === -1 || q === (both ? 7 : 4));
  const visor = HELM.slice();
  const shoe = HORSE.slice();
  const step = (beat + 2 * side) % 6;
  if (side) {
    // A different tournament crest, two points over a grille.
    visor[0] = '.#.#.';
    visor[4] = '##.##';
    visor[5] = '.###.';
  }
  if (step < 3) {
    shoe[6] = '.##..';
    shoe[7] = '..##.';
  } else if (step === 5) {
    shoe[4] = '#####';
    shoe[7] = '##...';
  }
  if (flying) {
    // The toy's helmet is on a short elastic. It can make one full
    // tumble on the ordinary hit and two when both lances splinter.
    const arc = both ? [2, 1, 0, 0, 0, 1, 2] : [2, 1, 0, 1];
    sprite(arc[q], both && q >= 3 && q <= 5 ? 1 : 0, tumble(visor, q));
    stage.put(fromEnd(rear), 1, 0x27);
    stage.put(fromEnd(rear + 1), 1, 0x2a);
    shoe[0] = '##.#.';
    shoe[6] = '..##.';
    shoe[7] = '....#';
  } else {
    const turn = Math.floor((beat + 25) / 50) % 2;
    const raised = q < -10 || q >= 10;
    const thrust = raised ? side === turn : q < 1 && (hit || side !== turn);
    if (thrust || step === 4) visor[3] = '##..#';
    if (step === 5 && !thrust) visor[0] = '.##..';
    sprite(rear + 2, 0, visor);
    stage.put(fromEnd(rear + 1), 0, side ? 0x27 : 0x5e);
    const tip = Math.min(7, rear + 6);
    const point = side ? 0x7f : 0x7e;
    for (let x = rear + 3; x < tip; x++) stage.put(fromEnd(x), 0, thrust ? 0x2d : 0x5f);
    stage.put(fromEnd(tip), 0, thrust ? point : 0x2e);
  }
  // The little steel mount has clockwork legs. A sideways gait
  // is the ROM pi, the crossed gallop is the next glyph in the ROM.
  stage.put(fromEnd(rear + 2), 1, step < 3 ? 0xf7 : 0xf8);
  sprite(rear + 3, 1, shoe);
  // The right-hand horse faces left. Reverse its art, never its number.
  const start = side ? 14 - rear : rear;
  [...pair].forEach((d, j) => stage.put(start + j, flying ? 0 : 1, shield(d, loaded, flying)));
}

function run(q, hit, both) {
  // Accelerate off the stop. Short practice passes leave a gap.
  if (q < -11) return 0;
  if (q < 0) {
    const x = Math.round(((q + 12) / 11) ** 2 * 3);
    return Math.min(hit ? 3 : 2, x);
  }
  if (hit && both) return q <= 7 ? 3 : Math.max(0, 10 - q);
  if (hit) return [3, 3, 3, 2, 2, 2, 1, 1][q] ?? 0;
  return [2, 2, 2, 1, 1][q] ?? 0;
}

export default {
  name: 'At the Lists',
  blurb: 'The jousters carry hours on the left and minutes on the right. A hit pops the minute shields up, and on the hour both toy knights lose their helmets.',
  bus: 'i2c100', panel: 'amber', fps: 5,
  frame(lcd, api, { fields: { hh, mm, m, s, ms } }) {
    const stage = new Stage(lcd);
    const beat = s * 5 + Math.floor(ms / 200);
    const q = (beat + 25) % 50 - 25;
    const hit = beat < 25 || beat >= 275;
    const both = hit && (q < 0 ? m === 59 : m === 0);
    const rear = run(q, hit, both);
    stage.text(4, 1, '-+----+-');
    for (let side = 0; side < 2; side++) {
      const fromEnd = x => side ? 15 - x : x;
      const dance = q - side * 6;
      const x = rear + (dance >= 12 && dance < 18 ? 1 : 0);
      // Dust follows the clockwork feet as the knights leave their marks.
      if (q < 0 && x > 0) {
        stage.put(fromEnd(x - 1), 1, 0x2e);
        if (x > 1) stage.put(fromEnd(x - 2), 1, 0xa5);
      }
      rider(stage, side, x, side ? mm : hh, beat, q, hit, both);
    }
    if (hit && q >= -1 && q < 3) {
      stage.put(7, 0, q === 2 ? 0x27 : 0x2a);
      stage.put(8, 0, q === 2 ? 0x60 : 0x2a);
    }
    if (stage.draw().overflow) throw Error('Tiltyard overflow');
  },
};
