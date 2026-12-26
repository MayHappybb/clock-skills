// An upright squeeze box. The end blocks slide along two banks of
// five-dot folds. Each end carries a pair of broad, brass stop numbers.
// Four stops + a left and right fold + a keyboard + a quaver = eight.

import { PortraitStage, clamp } from '../js/kit.js';

// Seven dots of an eight-dot cell. Wedge serifs and a slanted terminal,
// like the pointed sides of the leather folds.
const STOP = [
  ['.#####..','##...##.','##...##.','##...##.','.#####..'],
  ['..###...','.####...','...##...','...##...','.######.'],
  ['######..','.....##.','.#####..','##......','#######.'],
  ['######..','.....##.','..####..','.....##.','######..'],
  ['##..##..','##..##..','#######.','....##..','....##..'],
  ['#######.','##......','######..','.....##.','######..'],
  ['.#####..','##......','######..','##...##.','.#####..'],
  ['#######.','....##..','...##...','..##....','..##....'],
  ['.#####..','##...##.','.#####..','##...##.','.#####..'],
  ['.#####..','##...##.','.######.','.....##.','.#####..'],
];
const NOTE = ['....##..','....#.#.','....#...','..###...','.###....'];
const KEY = ['##.##.##','##.##.##','##.##.##','#...#..#','#...#..#'];
const FOLDS = [
  ['.#######','###.....','########','####....','.#######'],
  ['..##....','.##.....','########','##......','.#######'],
  ['..##....','.##.....','########','##......','.##.....'],
];

function keyboard(st, y, beat) {
  const key = [0, 1, 2, 1, 0, 2, 0, 2][Math.floor(beat / 2) % 8];
  const pressed = KEY.map((s, i) =>
    i > 0 ? s : [...s].map((p, j) => Math.floor(j / 3) === key ? '.' : p).join(''));
  for (let x = 0; x < 2; x++) st.pput(x, y, pressed);
}

// The numbers fold in from the edge. At full compression all that
// remains is a ridge. A valve opens and lets the next stop out.
function stops(st, y, digits, pressure, up) {
  const rows = pressure === 0 ? [0, 1, 2, 3, 4] : [0, 1, 3, 4];
  for (let x = 0; x < 2; x++) {
    let glyph = rows.map(r => STOP[digits[x]][r]);
    if (pressure === 2) glyph = ['.######.', '..####..', '.######.'];
    if (pressure === 3) glyph = ['########'];
    while (glyph.length < 5) up ? glyph.push('........') : glyph.unshift('........');
    st.pput(x, y, glyph);
  }
}

function bellows(st, top, bottom) {
  const flex = bottom - top > 9 ? 2 : bottom - top > 6 ? 1 : 0;
  const left = FOLDS[flex];
  const right = left.map(r => [...r].reverse().join(''));
  for (let y = top + 1; y < bottom; y++) {
    st.pput(0, y, left).pput(1, y, right);
  }
}

// A new note is kicked up each time the rhythm changes. On the hour
// the end blocks burst apart again through two fountains of quavers.
function play(st, top, bottom, beat, concert, midnight) {
  const note = midnight ? ['..######','..#....#','..#....#','###..###','##...##.'] : NOTE;
  const period = concert ? 2 : 3;
  const pulse = Math.floor(beat / 2);
  for (let i = 0; i < 2; i++) {
    const age = (pulse + i) % period;
    const x = Math.floor((pulse + i) / period) % 2;
    for (let d = 0; d < 7; d += period) {
      const y = i ? bottom + 2 + age + d : top - 2 - age - d;
      if (y < 0 || y > 15) break;
      st.pput((x + d / period + i) % 2, y, note);
    }
  }
}

// Long draw, answering push, then two little off-beats.
const RHYTHM = [2, 2, 2, 3, 3, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1];
function squeeze(beat, k, hour) {
  let top = RHYTHM[Math.floor(beat / 2) % 15];
  let bottom = 15 - RHYTHM[Math.floor((beat + 2) / 2) % 15];
  if (hour && Math.abs(k) <= 12) {
    top = [7, 7, 6, 5, 4, 3, 2, 1, 1, 2, 3, 3, 3][Math.abs(k)];
    bottom = 15 - top;
  } else if (!hour && Math.abs(k) <= 10) {
    top = [3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 3][Math.abs(k)];
    bottom = [7, 7, 8, 9, 10, 11, 12, 13, 13, 12, 12][Math.abs(k)];
  }
  return [top, bottom];
}

export default {
  name: 'Concertina',
  blurb: 'A little upright squeeze box plays the time. The minute folds into the bellows and the hour squeezes both ends together.',
  bus: 'i2c100', panel: 'green', fps: 5, rotate: 90,

  frame(lcd, api, { fields: f }) {
    const st = new PortraitStage(lcd);
    const beat = f.s * 5 + Math.floor(f.ms / 200);
    const k = beat < 150 ? beat : beat - 300;
    const hour = f.m === (k < 0 ? 59 : 0);
    const concert = hour && Math.abs(k) < 8;
    const midnight = concert && f.h === (k < 0 ? 23 : 0);
    const [top, bottom] = squeeze(beat, k, hour);
    const pressure = clamp(k < 0 ? k + 5 : 4 - k, 0, 3);
    keyboard(st, top - 1, beat);
    stops(st, top, f.hh, hour ? pressure : 0, false);
    bellows(st, top, bottom);
    stops(st, bottom, f.mm, pressure, true);
    for (let x = 0; x < 2; x++) st.pput(x, bottom + 1, 0x3a);
    play(st, top, bottom, beat, concert, midnight);
    st.draw();
  },
};
