// High Noon. Up close, the clock is a pair of brands on leather
// and batwing doors. Between them the desert goes back for miles.
import { sprite, ease, progress, lerp } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const { PI, sin, cos, round } = Math;
const TAU = PI * 2;

// A set of stocky Tuscan display figures, drawn one row at a time.
// Bifurcated serifs, spurs on the bowls and a nick in the broad feet.
const BRANDS = [
  `
  ...#####...  ....###....  ..#######..  .########..  ......###..
  ..#######..  ...####....  .#########.  ##########.  .....####..
  .###...###.  .######....  ####...####  ###....####  ....#####..
  .###...###.  .##.###....  ####...####  .##....####  ...######..
  .###...###.  ....###....  .##....####  .......####  ...##.###..
  .###...###.  ....###....  .......###.  ......####.  ..###.###..
  ####...####  ...#####...  ......###..  ...######..  .###..###..
  .###...###.  ....###....  .....###...  ....######.  .###..###..
  .###...###.  ....###....  ...####....  .......####  ###########
  .###...###.  ....###....  ..####.....  .......####  ###########
  .###...###.  ....###....  .####...##.  .##....####  ......###..
  .###...###.  ....###....  ####....###  ###....####  ......###..
  ..#######..  .#########.  ###########  .#########.  .....#####.
  ...#####...  .###...###.  ######..###  ..#######..  .....##.##.
  `, `
  .##########  ....#####..  ###########  ..#######..  ...#####...
  .#########.  ..########.  ###########  .#########.  ..#######..
  .###.....#.  .####..###.  ###....####  ####...####  .###...###.
  .###.......  .###....#..  .##....###.  ####...####  ####...###.
  ####.......  .###.......  ......###..  ####...####  ####...####
  .########..  .########..  ......###..  .###...###.  ####...###.
  .#########.  ##########.  .....###...  ..#######..  .#########.
  .......####  .###...####  ....####...  .###...###.  ..########.
  .......####  .###...####  ....###....  ####...####  .......###.
  .......####  .###...####  ....###....  ####...####  .......###.
  .##....####  .###...####  ...####....  ####...####  ..#....###.
  ####...####  .###...###.  ...####....  ####...####  .###..####.
  .#########.  ..#######..  ..######...  .#########.  .########..
  ..#######..  ...#####...  ..##..##...  ..#######..  ..#####....
  `,
].flatMap(row => {
  const lines = row.trim().split('\n').map(s => s.trim().split(/\s+/));
  return lines[0].map((_, index) => sprite(lines.map(line => line[index])));
});

export const digitSheetSize = { w: 154, h: 39 };
export function drawDigitSheet(g) {
  for (let i = 0; i < 10; i++) {
    g.blit(BRANDS[i], 4 + i * 15, 2);
    g.fillRect(2 + i * 15, 19, 15, 18);
    g.blit(BRANDS[i], 4 + i * 15, 21, {c:0});
  }
}

function spur(g, x, y, angle, size) {
  const shape = [];
  for (let j = 0; j < 16; j++) {
    const r = (j % 2 ? .48 : 1) * size, a = angle + j * PI / 8;
    shape.push([x + r * cos(a), y + r * sin(a)]);
  }
  fill(g, shape);
  g.fillCircle(x, y, size * .22, 0);
  if (size > 8) g.fillCircle(x, y, size * .11);
}

function boot(g, x, y, pair, t, kick, jump) {
  // The heel is the fulcrum. More motion reaches the square toe than
  // the stitched uppers, so the brand remains steady through a tap.
  const up = 1.4 - 1.35 * cos(TAU * t) + 6.2 * kick;
  const pt = (u, v) => [x + u - Math.max(0, u - 33) * .23, y + v - up * ((u - 5) / 39) ** 2];
  const poly = (p, c = 1) => fill(g, p.map(([u, v]) => pt(u,v)), c);
  poly([[0,-2],[33,-2],[33,14],[36,17],[43,20],[46,20],[48,24],
    [47,26],[25,27],[16,25],[13,26],[12,30],[1,30],[0,25]]);
  poly([[2,2],[4,1],[13,1],[16,2],[19,1],[30,1],[31,3],[31,17],
    [36,20],[28,21],[22,19],[16,22],[11,19],[2,20]],0);
  poly([[15,23],[22,21],[29,23],[39,22],[44,23],[35,24],[30,25],[25,24]],0);
  g.line(...pt(1,25),...pt(13,25),0);
  g.line(...pt(1,27),...pt(11,27),0);
  g.line(...pt(-4,22),...pt(5,22));
  g.line(...pt(3,22),...pt(12,22),0);
  for (let i = 0; i < 2; i++) {
    const a = BRANDS[pair[i]];
    for (let u = 0; u < 11; u++) {
      const [xx, yy] = pt(4 + i * 14 + u, 4);
      for (let v = 0; v < a.h; v++)
        if (a.data[11 * v + u]) g.pixel(round(xx), round(yy) + v);
    }
  }
  // On the hour the star comes loose and spins free of the boot.
  const sx = x - 5 + 21 * jump;
  const sy = y + 22 + 29 * jump;
  spur(g, sx, sy, PI * t / 3 + up * .16 + TAU * jump, 6.1 + 8 * jump);
  if (jump > 0) {
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + t * TAU / 2;
      const d = 9 + 8 * jump + 1.5 * sin(a * 3);
      const at = radius => [sx + radius * cos(a), sy + radius * sin(a)];
      if (jump > .22) g.line(...at(d), ...at(d + 4 * jump));
    }
  }
}

function doors(g, x, y, pair, angle, t) {
  // Batwing doors. The thin edges show as they swing, then the
  // two fresh numbers come back on their front faces.
  const k = Math.max(.02, cos(angle));
  for (const side of [-1,1]) {
    const hinge = x + side * 18;
    const pt = (u, v) => [hinge - side * u * k,
      y + v + .75 * sin(TAU * t / 4 + side) * (u / 17)];
    const poly = (p, c = 1) => fill(g, p.map(([a, b]) => pt(a,b)), c);
    const post = round(hinge + side * 2);
    g.fillRect(post - 1, y - 8, 3, 32);
    g.vline(post, y - 8, 31, 0);
    g.fillRect(post - 2, y - 5, 5, 2);
    g.fillRect(post - 2, y + 4, 5, 3);
    g.fillRect(post - 2, y + 17, 5, 3);
    poly([[0,4],[4,4],[7,1],[12,0],[17,1],[17,21],[13,23],[9,22],[6,20],[0,20]]);
    if (k > .19) {
      const letter = BRANDS[pair[side < 0 ? 0 : 1]];
      for (let i = 0; i < round(11 * k); i++) {
        const col = Math.min(10, Math.floor(i / k));
        const xx = 3 + (i + .5) / k;
        const [px, py] = pt(xx, 5);
        for (let j = 0; j < 14; j++) {
          const v = letter.data[11 * j + (side < 0 ? col : 10 - col)];
          if (v) g.pixel(px, round(py) + j, 0);
        }
      }
      g.line(...pt(9,3), ...pt(14,3), 0);
    }
    const edge = pt(17, 2);
    g.vline(...edge, 20);
  }
}

// Sparse little forks on a tangled hoop, open in the middle. The
// twist follows distance travelled, including the kick over the sand.
function weed(g, x, y, r, angle) {
  if (r < .45) return;
  g.fillCircle(x, y, 1.26 * r, 0);
  const pt = (a, d) => [x + r * d * cos(a + angle), y + r * d * sin(a + angle)];
  for (let i = 0; i < 8; i++) {
    const a = TAU * i / 8;
    const p = pt(a, .65), elbow = pt(a + .39, .81), q = pt(a + .78, .65);
    g.line(...p, ...elbow).line(...elbow, ...q);
    g.line(...elbow, ...pt(a + .52, i % 2 ? .97 : 1.13));
    if (i % 2) g.line(...q, ...pt(a + 1.1, .92));
    g.line(...q, ...pt(a + 2.3, i % 3 === 2 ? .48 : .64));
  }
  g.line(...pt(.35, .68), ...pt(3.7, .8));
  g.line(...pt(2.1, .72), ...pt(4.8, .55));
}

function desert(g, t, jump) {
  const x = 73 + round(1.7 * sin(TAU * t / 4));
  const y = round(6 + 2.2 * cos(TAU * t / 5));
  g.fillRoundRect(x, y, 2, 27 - y, 1).fillRoundRect(x - 4, y + 5, 2, 6, 1);
  g.hline(x - 3, y + 9, 5).hline(x - 3, y + 10, 5);
  g.fillRoundRect(x + 4, y + 2, 2, 5, 1).fillRect(x + 2, y + 5, 3, 2);
  if (jump > 0) {
    const mesa = 27 - 13 * jump;
    g.line(32,26,37,22).line(37,22,39,mesa).hline(39,mesa,5);
    g.line(44,mesa,47,23).line(47,23,52,27);
  }
  const wind = round(1.5 * sin(TAU * t / 2));
  g.hline(58 + wind, 27 + wind, 19);
  for (let i = 0; i < 4; i++) {
    const w = (t / 3 + i * .25) % 1;
    const px = round(41 + 38 * w);
    g.hline(px, i % 2 ? 29 : 31, round(6 * sin(w * PI)));
  }
}

export default {
  name: 'High Noon',
  blurb: 'A pair of brands tells the time, hours on the boot and minutes on the saloon doors. Every minute a tumbleweed bursts through the doors, and on the hour the spur spins off the boot.',
  module: '091-128x32', colour: 'white', bus: 'i2c400', fps: 45, driver: 'dirty',
  frame(g, {fields: f, night, oled}) {
    oled.contrast(132 - 101 * night);
    const t = f.sec, u = t > 30 ? t - 60 : t;
    const hour = u < 0 ? f.m === 59 : f.m === 0;
    const sway = TAU * t / 6;
    const launch = sin(PI * progress(u, -1.59, -.94));
    const jump = hour ? 1 - ease.inOutQuad(progress(Math.abs(u), .03, .81)) : 0;
    const bootX = round(11.6 + 2.4 * cos(sway));
    const bootY = round(.32 + 2 * sin(2 * sway) - 36 * jump);
    const hinge = round(104 + 2 * sin(TAU * t / 5));
    const top = round(5 + 2.75 * sin(1.5 * sway));
    const wind = .15 + .1 * cos(TAU * t / 3);
    const open = 1 - ease.inOutQuad(progress(Math.abs(u), .07, .82));
    const angle = lerp(wind, PI / 2, open);
    desert(g, t, jump);
    const old = u < .32;
    const kick = ease.inOutQuad(progress(u, -1.19, -.06));
    const arrive = ease.outCubic(progress(u, .32, 1.75));
    const bowl = 62 + 2.2 * sin(sway) + 1.5 * sin(TAU * t / 2);
    const x = old ? lerp(bowl - 2 * launch, hinge, kick) : lerp(34, bowl, arrive);
    const y = 20 - 3.2 * Math.abs(sin(TAU * t / 3)) - (old ? 11 * sin(PI * kick) : 0);
    const size = 8.4 * (old ? 1 - ease.inQuad(progress(u, -.18, .32)) : arrive);
    const spin = (x - 60) / 8 + TAU * t / 5 + .4 * sin(TAU * t / 4);
    doors(g, hinge, top, f.mm, angle, t);
    boot(g, bootX, bootY, f.hh, t, launch, jump);
    weed(g, x, y, size, spin);
  },
};
