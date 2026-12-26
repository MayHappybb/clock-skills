// Blind Date • Six tilting slats to a window. Gaps between cells separate
// painted slats on the two sides of a digit, and the row seam splits the
// thick waist. The cat can hide its muzzle behind a slat to lend the blind
// another tile during a turn.
import { Stage } from '../js/kit.js';

// Upper and lower triplets. L/R are short painted ends facing inwards,
// T/B/X are the top, bottom or both long slats. The spare two cells to
// either side of a 1 are important when bracketing a pair of eyes.
const PAINT = [
  'LTRLBR', ' L  L ', ' XRLX ', ' XR XR', 'LBR TR',
  'LX  XR', 'LX LXR', 'TTR  R', 'LXRLXR', 'LXR XR',
];
const PANES = [0, 3, 9, 12];
const slats = (edge) => {
  const strip = (a, b, c) => [a, edge ? 0 : a, 0, b, edge ? 0 : b, 0, c, edge ? 0 : c];
  return {
    L: strip(7, 7, 7), R: strip(28, 28, 28),
    T: strip(31, 0, 0), B: strip(0, 0, 31), X: strip(31, 0, 31),
    shade: strip(31, 31, 31),
  };
};
const OPEN = slats(false), EDGE = slats(true);
const SHUT = [31, 31, 31, 0, 31, 31, 31, 0];
const GAZE = [2, 2, 1, 1, 2, 2, 2, 3, 3, 3, 2, 2, 2, 2, 3];
const MOUTH = [
  [14, 4, 4, 21, 10, 0, 31, 31], // a little double curl
  [14, 4, 0, 14, 14, 0, 31, 31],
  [14, 4, 21, 14, 4, 0, 31, 31],
];
function eyes(gaze, blink, half = false) {
  const p = 31 ^ (16 >> gaze);
  if (blink) return [31, 31, 0, 0, 0, 17, 14, 0];
  if (half) return [31, 31, 0, 0, 0, 14, p, 14];
  return [31, 31, 0, 14, p, p, 31, 14];
}

// A breeze catches the weight. It straightens, drops and springs up as
// the louvres turn. The long straight part of the cord is the ROM pipe.
function weight(t, beat) {
  const x = Math.abs(t) < 8 ? 2 : [1, 1, 2, 2, 3, 3, 2, 2][Math.floor(beat / 2) % 8];
  const y = Math.abs(t) < 9 ? [4, 4, 3, 2, 1, 0, 0, 1, 2][Math.abs(t)] : 2;
  const bob = [4, 14, 31, 14].map(v => ((v << 1) >> (x - 1)) & 31);
  return Array.from({length: 8}, (_, i) => i < y ? 4 : bob[i - y] ?? 0);
}

// All five windows open on the hour. A blink passes from sill to sill.
// At midnight the lights go out, leaving only crescents in a dark street.
function neighbours(stage, t, midnight) {
  const a = t < 0 ? -1 - t : t;
  const curtain = a === 4 ? SHUT : a === 3 ? OPEN.shade : null;
  const ear = midnight ? 42 : 0x2d;
  const pupil = t < 0 ? 11 : 13;
  const eyesUp = [
    [16, 24, 28, 31, pupil, pupil, 15, 6],
    [1, 3, 7, 31, pupil * 2, pupil * 2, 30, 12],
  ];
  const glint = [0, 0, 0, 14, 17, 21, 17, 14];
  const wink = [0, 0, 0, 0, 0, 17, 14, 0];
  for (let i = 0; i < 5; i++) {
    const blinking = i === t + 2;
    const eye = blinking ? [wink, wink] : midnight ? [glint, glint] : eyesUp;
    const nose = midnight ? (blinking ? 42 : 0xa5) : MOUTH[blinking ? 2 : 0];
    const top = [eye[0], ear, eye[1]];
    const low = [OPEN.B, nose, OPEN.B];
    for (let j = 0; j < 3; j++) {
      stage.put(i * 3 + j, 0, curtain ?? top[j]);
      stage.put(i * 3 + j, 1, a === 4 ? OPEN.shade : low[j]);
    }
  }
}

export default {
  name: 'Blind Date',
  blurb: 'A cat watches the pull cord between two sets of painted blinds. A tug turns the minute slats edge on. On the hour the blinds fly up and the whole street blinks.',
  panel: 'green', bus: 'i2c100', fps: 5,

  frame(lcd, api, { fields: f }) {
    const stage = new Stage(lcd);
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const t = beat < 150 ? beat : beat - 300;
    const hour = f.m === (t < 0 ? 59 : 0);
    const a = t < 0 ? -1 - t : t;
    stage.put(15, 0, 124).put(15, 1, weight(t, beat));

    if (hour && a <= 4) {
      neighbours(stage, t, f.h === (t < 0 ? 23 : 0));
    } else {
      const tilt = a - (hour ? 4 : 0);
      const parts = tilt <= 4 ? EDGE : OPEN;
      const shade = [SHUT, OPEN.shade, EDGE.shade][tilt];
      [...f.hh + f.mm].forEach((d, n) => {
        const closing = hour || n >= 2;
        [...PAINT[d]].forEach((paint, i) => {
          const blank = closing && tilt === 3 ? 0x2d : 0x20;
          const cell = (closing && shade) || parts[paint] || blank;
          stage.put(PANES[n] + i % 3, i < 3 ? 0 : 1, cell);
        });
      });

      const blink = beat % 23 === 3 || beat % 37 === 7 || tilt <= 2;
      const look = tilt < 9 ? 3 : GAZE[Math.floor(beat / 5) % GAZE.length];
      const eye = eyes(look, blink, tilt <= 5 || beat % 23 === 2 || beat % 23 === 4);
      const mew = (beat + f.m * 5) % 49;
      const nose = shade ? 0x77 : MOUTH[tilt < 8 || mew < 2 ? 1 : mew < 5 ? 2 : 0];
      stage.put(6, 0, eye).put(7, 0, parts.T).put(8, 0, eye);
      stage.put(6, 1, parts.B).put(7, 1, nose).put(8, 1, parts.B);
    }
    stage.draw();
  },
};
