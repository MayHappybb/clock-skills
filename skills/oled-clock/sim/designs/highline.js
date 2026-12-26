// High Line. Keep the skyline entirely in the gold 16-row band. The two
// opposing tramcars run below the gap, on separate ropes with different sag.
// Each car has a pair of sliding doors. Its two luminous windows are cut in
// the shapes of the digits, so the two sides have to part to change them.
import { ease, progress, sprite } from '../js/kit.js';
import { path, ink, trace, beat, wave } from './_ink.js';

// Wide corner radii, a flared foot on the one, deep punched counters.
// The slight taper matches the splayed glazing bars of the cabins.
const WINDOWS = [
  'M7 0 L13 0 Q19 0 19.5 7 L20 17 Q20 24 13 24 L7 24 Q0 24 0 17 L.5 7 Q1 0 7 0 Z M8 5 Q6 5 6 8 L5.5 16 Q5.5 19 8 19 L12 19 Q14.5 19 14.5 16 L14 8 Q14 5 12 5 Z',
  'M2 6 L9 0 14 0 14.5 19 19 19 19 24 2 24 2 19 8.5 19 8.5 7 2 12 Z',
  'M.5 8 Q.5 0 8 0 L13 0 Q19.5 0 19.5 7 Q19.5 11 14 14 L6 19 20 19 20 24 0 24 0 18 12 10 Q17 5 11 5 L9 5 Q6 5 6 8 Z',
  'M0 0 L19 0 19 5 12 10 Q20 10 20 17 Q20 24 13 24 L7 24 Q0 24 0 17 L6 17 Q6 19.5 9 19.5 L11 19.5 Q14.5 19.5 14.5 16.5 Q14.5 14 11 14 L6 14 6 10 12 5 0 5 Z',
  'M10 0 L16.5 0 17 14 20 14 20 19 17 19 17 24 11.5 24 11.5 19 0 19 0 14 Z M11.5 6 L6 14 11.5 14 Z',
  'M1 0 L19.5 0 19.5 5 6.5 5 6 9 13 9 Q20 9 20 16.5 Q20 24 13 24 L7 24 Q0 24 0 17 L6 17 Q6 19.5 9 19.5 L11 19.5 Q14.5 19.5 14.5 16.5 Q14.5 13.5 11 13.5 L.5 13.5 Z',
  'M17 0 L8 9 13 9 Q20 9 20 16.5 Q20 24 13 24 L7 24 Q0 24 0 16 Q0 10 5 5 L10 0 Z M9 13.5 Q5.5 13.5 5.5 16.5 Q5.5 19.5 9 19.5 L11 19.5 Q14.5 19.5 14.5 16.5 Q14.5 13.5 11 13.5 Z',
  'M0 0 L20 0 20 5 Q11 12 10 24 L3.5 24 Q5 12 13 5 L0 5 Z',
  'M7 0 L13 0 Q19.5 0 19.5 6 Q19.5 10 16 11 Q20 12.5 20 17 Q20 24 13 24 L7 24 Q0 24 0 17 Q0 12.5 4 11 Q.5 10 .5 6 Q.5 0 7 0 Z M9 4 Q6 4 6 6.8 Q6 9.5 9 9.5 L11 9.5 Q14 9.5 14 6.8 Q14 4 11 4 Z M9 14 Q5.5 14 5.5 17 Q5.5 20 9 20 L11 20 Q14.5 20 14.5 17 Q14.5 14 11 14 Z',
  'M3 24 L12 15 7 15 Q0 15 0 7.5 Q0 0 7 0 L13 0 Q20 0 20 8 Q20 14 15 19 L10 24 Z M9 4.5 Q5.5 4.5 5.5 7.5 Q5.5 10.5 9 10.5 L11 10.5 Q14.5 10.5 14.5 7.5 Q14.5 4.5 11 4.5 Z',
].map(path);

const FOX = sprite([
  '#.............#',
  '##...........##',
  '#.#.........#.#',
  '#..#########..#',
  '###############',
  '.#############.',
  '.##..#####..##.',
  '###..#####..###',
  '.#############.',
  '..###.....###..',
  '....##...##....',
  '......###......',
  '....#######....',
  '...#########...',
  '..###########..',
]);
const PANDA = sprite([
  '.###.......###.',
  '#####.....#####',
  '####.#####.####',
  '.##.#######.##.',
  '..###########..',
  '.##...###...##.',
  '###.#.###.#.###',
  '###...###...###',
  '###############',
  '.#####...#####.',
  '..###########..',
  '....#######....',
  '...#########...',
  '...#########...',
]);
const BODY = path('M-23 -17 L23 -17 Q28 -17 29 -12 L31 8 Q31 17 22 17 L-22 17 Q-31 17 -31 8 L-29 -12 Q-28 -17 -23 -17 Z');
const ROOF = path('M-25 -19 L-19 -21 19 -21 25 -19 Z M-17 18 L17 18 14 20 -14 20 Z');
const SILL = path('M-26 10 L-25 -10 M26 10 L25 -10');

function car(g, cx, cy, rope, swing, scale, text, door, tau, near) {
  const X = Math.round(cx), Y = Math.round(cy);
  const pos = (x, y) => [X + x * scale + (19 + y) * swing, Y + y * scale];

  // Carrier, bogies, safety rail and door opening.
  const attach = Math.round(rope(X));
  g.line(X - 5, attach, X + 2, attach).line(X, attach, X - 2, Y - scale * 19)
    .line(X + 2, attach, X + 4, Y - scale * 19);
  for (const d of [-4, 3]) g.fillRect(X + d, Math.round(rope(X + d)) - 1, 3, 3);
  ink(g, BODY, pos, 0);
  trace(g, BODY, pos);
  ink(g, ROOF, pos);
  trace(g, SILL, pos);
  const slide = Math.round(23 * door * scale);
  const mid = Math.round(pos(0, 0)[0]);
  if (slide) {
    const up = Math.round(3 * wave(tau, .42));
    g.clip(mid - slide, Y - 12, slide * 2, 25);
    const a = near ? FOX : PANDA;
    g.blit(a, mid - 7, Y - 7 + Math.round(1.5 * wave(tau, .52)));
    g.thickLine(mid + 5, Y + 5, mid + 13, Y - 1 + up, 2.2);
    g.fillCircle(mid + 14, Y - 2 + up, 2.2);
    g.hline(mid - 17, Y + Math.round(10 * scale), 34);
    g.unclip();
  }
  // Only the luminous panes are allowed to slide into the door pockets.
  const w = Math.round(24 * scale);
  g.clip(mid - w, Y - 12, w * 2, 24);
  for (let i = 0; i < 2; i++) {
    const dir = 2 * i - 1;
    const pane = (x, y) => {
      const [a, b] = pos(x - 10 + dir * 12, y - 12);
      return [a + dir * slide, b];
    };
    ink(g, WINDOWS[text[i]], pane);
    if (slide) g.vline(mid + dir * slide, Y - 12, 24);
  }
  g.unclip();
}

function mountains(g, t) {
  g.clip(0, 0, 128, 16);
  const xSun = 65 + 43 * wave(t, 240);
  g.fillCircle(xSun, 7 + 2 * wave(t, 60), 5.2);
  for (let i = 0; i < 5; i++) {
    const x = ((t * (152 / 50) + i * 43) % 152) - 16, y = 1 + i * 5 % 8;
    g.hline(x, y, i % 2 ? 4 : 11).hline(x + 3, y + 1, 4);
  }
  for (let i = -1; i < 6; i++) {
    const x = i * 31 - t * (62 / 80) % 62 + 19, y = (i & 1 ? 4 : 8) + 1.5 * wave(t, 60);
    g.fillPolygon([[x - 17, 16], [x, y], [x + 17, 16]], 0);
    g.line(x - 16, 16, x, y).line(x, y, x + 15, 16);
    g.fillPolygon([[x-11, y+9], [x,y], [x+6,y+5], [x,y+3], [x-4,y+7], [x-4,y+5]]);
  }
  g.unclip();
}

export default {
  name: 'High Line',
  blurb: 'Two cable cars cross beneath a golden ridge. The windows slide apart each minute for a fox to wave. On the hour the other car answers.',
  module: '096-128x64', colour: 'yellow-blue', bus: 'spi10', fps: 60,
  frame(g, { fields: f, night, oled }) {
    const { t, tau, hour } = beat(f);
    mountains(g, t);
    const gust = hour ? ease.inOutQuad(1 - progress(Math.abs(tau), .25, 2.1)) : 0;
    const rope = x => 13.2 + .046 * x + 1.5 * wave(t, 12) + .0003 * x * (128 - x);
    for (let x = 0; x < 128; x++) {
      const y = Math.round(rope(x));
      g.pixel(x, y);
      if ((x + Math.floor(t * 12)) % 29 < 3) g.pixel(x, y - 1);
    }
    // Dawn through the trees. Three depths travel at different rates.
    for (let i = 0; i < 9; i++) {
      const x = i * 12 - (t * 3) % 24 - 2;
      const y = 49 + (i % 2) * 5 + 1.4 * wave(t, 8) + Math.max(0, x - 45);
      for (let j = 0; j < 3; j++)
        g.fillPolygon([[x, y + 4 * j], [x - 2 - j, y + 6 + j * 4], [x + 2 + j, y + 6 + j * 4]]);
      g.vline(x, y + 12, 6);
    }
    const door = ease.inOutCubic(1 - progress(Math.abs(tau), .14, .73));
    car(g, 29 + 4 * wave(t, 20), 33 + 2 * wave(t, 12), rope,
      .035 * wave(t, 3) + .085 * gust * wave(t, .8), .72, f.hh, hour ? door : 0, tau, false);
    car(g, 92 - 4.5 * wave(t, 20), 43 + 2 * wave(t, 12, .55), rope,
      .04 * wave(t, 4) - .08 * gust * wave(t, .8), .91, f.mm, door, tau, true);
    oled.contrast((162 + 14 * gust) * (1 - .81 * night));
  },
};
