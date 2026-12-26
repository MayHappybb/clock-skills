// A shop-window collage in three sheets. Ivory holes in the ruff, a strip
// of lemon paper under the tongue, and the red muzzle hinged over both.
// Big paper edges stay hard. AA on the letters keeps the small shears smooth.
import { sin, cos, TAU, mix, progress, rand, ease } from '../js/kit.js';

const TAR = 0x211932, INK = 0x110f23, PAPER = 0xfff0cf, LEMON = 0xffde26;
const FLAME = 0xf74924, RED = 0xb51f3d, ROSE = 0xff7180, ORANGE = 0xff8820;
const COVE = 0x16969d;
const rise = (t, a, b) => ease.inOutQuad(progress(t, a, b));
const pulse = (t, a, b, c, d) => rise(t, a, b) - rise(t, c, d);

// A blunt pair of scissors. The counters are separate scraps, cut askew.
const CUT = [
  [[0,7, 4,1, 15,0, 20,6, 19,24, 15,29, 5,30, 0,25],
   [7,7, 12,6, 14,21, 12,24, 7,23]],
  [[0,7, 10,0, 15,1, 14,23, 19,24, 20,29, 1,30, 2,24, 7,23, 7,9, 2,13]],
  [[0,10, 1,4, 6,0, 16,1, 20,6, 18,14, 8,23, 20,22, 19,30, 1,29, 0,23, 12,11, 12,6, 7,7, 6,11]],
  [[1,1, 19,0, 18,6, 12,12, 19,15, 20,24, 14,30, 4,29, 0,25, 2,20, 8,24, 12,23, 13,19, 5,17, 5,13, 11,7, 0,8]],
  [[9,0, 15,1, 7,16, 12,16, 13,10, 19,9, 19,16, 21,16, 21,22, 18,22, 18,30, 11,29, 12,23, 0,22, 0,17]],
  [[2,0, 19,1, 18,7, 7,6, 7,11, 14,10, 20,16, 19,25, 14,29, 3,30, 0,23, 11,24, 13,21, 12,17, 8,16, 1,18]],
  [[14,0, 19,3, 10,12, 16,11, 20,16, 19,26, 14,30, 4,29, 0,24, 1,13, 6,5],
   [7,18, 12,17, 13,23, 8,24]],
  [[0,0, 20,1, 19,7, 15,15, 16,15, 9,30, 2,29, 12,7, 0,8]],
  [[2,4, 7,0, 16,1, 20,6, 18,12, 15,14, 20,18, 19,26, 13,30, 3,28, 0,23, 1,17, 5,14, 1,11],
   [8,6, 13,6, 12,11, 7,10], [7,18, 13,18, 12,24, 6,23]],
  [[0,6, 5,1, 15,0, 20,6, 18,19, 10,29, 3,30, 10,18, 4,19, 0,14],
   [7,7, 13,6, 13,12, 7,13]],
];

// Large silhouettes are opaque horizontal spans, cheap even with ragged edges.
// An even–odd scan line also lets a panel fold completely flat at the hinge.
function piece(g, c, path, place, aa = false) {
  const p = [];
  let top = 80, bottom = 0;
  for (let i = 0; i < path.length; i += 2) {
    const v = place(path[i], path[i+1]);
    p.push(v);
    if (v[1] < top) top = v[1];
    if (v[1] > bottom) bottom = v[1];
  }

  const cuts = [];
  for (let y = Math.max(0, Math.ceil(top-.5)); y < bottom-.5 && y<80; y++) {
    cuts.length = 0;
    let prior = p[p.length - 1];
    for (const pt of p) {
      if ((prior[1] > y+.5) !== (pt[1] > y+.5)) {
        const x = prior[0] + (pt[0]-prior[0]) * (y+.5-prior[1]) / (pt[1]-prior[1]);
        cuts.push(aa ? x : Math.round(x));
      }
      prior = pt;
    }
    if (cuts.length > 2) cuts.sort((a,b) => a-b);
    else if (cuts[0] > cuts[1]) cuts.reverse();
    for (let k = 0; k < cuts.length; k += 2) {
      const left=cuts[k], right=cuts[k+1];
      if (!aa) {
        g.hline(left, y, right-left, c);
        continue;
      }
      // Feather the two long edges of a letter, keeping the cuts on top sharp.
      const l=Math.floor(left), r=Math.floor(right);
      if (l === r) g.pixel(l,y,c,{a:right-left});
      else {
        g.pixel(l,y,c,{a:l+1-left});
        if (r > l+1) g.hline(l+1,y,r-l-1,c);
        g.pixel(r,y,c,{a:right-r});
      }
    }
  }
}

function numeral(g, n, place, color, light=1) {
  const outline = CUT[n];
  piece(g, mix(INK, RED, light), outline[0], (x, y) => place(x - 1.5, y + 1.4), true);
  outline.forEach((p, i) => piece(g, i ? INK : mix(INK, color, light), p, place, true));
  // A notch from a slipped knife.
  const [x, y] = place(outline[0][0], outline[0][1]);
  g.pixel(x, y, INK, { a: .8 });
}

function poster(g, t, sky, howl) {
  g.clear(mix(sky, FLAME, howl));
  if (howl > 0) {
    const star = (x,y) => [95 + howl * (x-95), 33 + howl * (y-33)];
    for (let i=0; i<18; i++) {
      const a=TAU * i / 18 + t*TAU/5;
      const x=cos(a)*101, y=sin(a)*101;
      piece(g, i%2 ? LEMON : PAPER, [94,34,95+x,33+y,95+x-y*.13,33+y+x*.13], star);
    }
  }
  const swivel = 4 * sin(t * TAU / 10) + 8 * howl;
  const back = (x, y) => [x - 112*howl, y + swivel * (x - 50) / 100];
  piece(g, COVE, [48,45, 145,-14, 175,-12], back);
  piece(g, PAPER, [63,44, 168,23, 172,36], back);
  piece(g, COVE, [85,46, 168,52, 173,75], back);
  piece(g, LEMON, [-3,-6, 19,-5, 45,43, -8,27], back);
  piece(g, RED, [-5,7, 35,39, -6,22], back);
  // The little print dots are screen-aligned. Wind lifts off the trimmings.
  for (let y = 0; y < 20; y += 3)
    for (let x = 105 + 2 * y; x < 161; x += 3) g.pixel(x, y, TAR, { a: .53 });
  for (let i = 0; i < 16; i++) {
    const u = (rand(i, 8) + t / (i % 2 ? 6 : 10)) % 1;
    const x = 16 + rand(i, 3) * 147 + 5 * sin(TAU * u);
    const y = 88 - u * 94;
    const rot = TAU * (i / 6 + 2 * u);
    g.thickLine(x, y, x + 4 * cos(rot), y + 3 * sin(rot), 1.55,
      [LEMON, RED, TAR, PAPER][i%4], { aa: true });
  }
}

function ears(g, t, body, bite, howl) {
  for (const i of [1, 0]) {
    const u = (t + i * 2.8) % 7.5;
    const twitch = pulse(u, 2, 2.13, 2.24, 2.63) - .36 * pulse(u, 2.52, 2.7, 2.72, 3.15);
    const pull = 1.7 * sin(t * TAU / 3 + i) - 7 * twitch - 10 * bite - 11 * howl;
    const pivot = i ? 58 : 37;
    const ear = (x, y) => {
      const k = (30 - y) / 29;
      return body(pivot + x + pull * k, y + (4 - i * 2 + 4*bite + 3*twitch) * k);
    };
    piece(g, INK, [-13,33, -14,23, -17,25, -17,14, -19,17, -18,0, -13,1, 1,9, 11,22, 11,36], ear);
    piece(g, i ? RED : FLAME, [-9,30, -15,4, -5,10, -7,10, 6,17, 8,27], ear);
    piece(g, i ? TAR : ROSE, [-10,19, -13,8, 1,21, -3,20, 4,27, -5,27], ear);
    piece(g, LEMON, [-12,25, -9,19, -8,25, -4,22, -5,29], ear);
  }
}

function minutes(g, digits, body, open, bite, t) {
  // Pleat the strip down the middle as the two rows of teeth meet.
  const visible = rise(open, .14, .94);
  const strip = (x, y) => body(x - 12 * bite, 45 + (y - 45) * open);
  piece(g, INK, [59,42, 80,25, 111,20, 118,23, 138,17, 149,24, 147,34,
    152,32, 148,42, 151,45, 145,50, 147,53, 141,64, 147,64, 116,72, 72,69], strip);
  piece(g, RED, [63,39, 83,31, 77,38, 86,37, 81,41, 80,52, 98,65, 70,62], strip);
  const pant = sin(TAU * t / 2);
  piece(g, ROSE, [73,61, 73,55, 76,48-pant*3, 82,46-pant*3, 86,48-pant*3,
    85,55, 99,63, 104,67, 83,72], strip);
  piece(g, RED, [79,52-pant*3, 81,57, 91,63, 84,61, 79,57], strip);
  if (visible > .03) {
    for (let i = 0; i < 2; i++) {
      const shear = i ? -.04 : .055;
      numeral(g, digits[i], (x, y) => {
        const xx = 92 + 25 * i + 1.025 * x + (y - 15) * shear;
        const dy = (y - 15) * .96 + (x - 10) * (i ? -.11 : .04);
        return body(xx - 12 * bite, 45 + dy * visible * (1 + (open-1)*.26));
      }, LEMON);
    }
  }
}

function jaws(g, body, open, t, howl) {
  const clampJaw = 1 - open;
  const lower = (x,y) => body(x, y - clampJaw * (19 + (x-100)*.12));
  const upper = (x,y) => body(x, y + clampJaw * (20 + (x-100)*.12));
  // A gusset between brow and nose remains visible as the scissors close.
  const bridge = (x,y) => body(x, y + clampJaw * Math.max(0, x-67) * .91);
  piece(g, INK, [60,23, 79,20, 98,18, 91,36, 72,46, 56,43], bridge);
  piece(g, FLAME, [60,22, 72,18, 94,17, 94,21, 73,32, 58,33], bridge);
  piece(g, TAR, [46,56, 70,54, 86,62, 99,62, 99,64, 115,64, 118,63,
    145,65, 148,67, 144,74, 124,80, 106,79, 108,82, 64,78, 58,84], lower);
  piece(g, FLAME, [54,58, 71,60, 88,67, 86,65, 108,68, 144,67,
    141,73, 127,77, 115,78, 122,76, 104,78, 88,73, 72,78], lower);
  piece(g, PAPER, [79,62, 87,56, 89,64, 94,61, 97,64, 102,62, 108,65,
    130,65, 135,61, 137,65, 145,51, 146,68, 103,70, 107,69, 84,68], lower);
  piece(g, ORANGE, [96,72, 127,72, 119,73, 135,73, 130,75, 113,76], lower);
  piece(g, PAPER, [75,30, 88,34, 90,27, 94,29, 100,25, 128,24, 133,29, 137,24,
    143,37, 146,21, 129,16, 87,18], upper);
  piece(g, INK, [66,28, 82,19, 101,15, 100,13, 146,7, 151,9, 150,19, 145,24,
    113,24, 110,25, 93,26, 78,34, 68,43], upper);
  piece(g, FLAME, [68,21, 97,17, 96,15, 143,8, 148,17, 136,21, 111,20,
    116,21, 90,24, 68,33], upper);
  piece(g, ORANGE, [88,20, 101,16, 126,13, 118,16, 132,16, 104,19], upper);
  const sniff = 1.3 * sin(TAU * t / 1.5) + 1.2 * howl;
  const nose = (x,y) => upper(x + .6*sniff, y + sniff + 2*howl);
  piece(g, INK, [131,11, 138,5, 155,6, 154,15, 149,23, 143,21], nose);
  piece(g, PAPER, [136,10, 140,7, 148,8, 139,10], nose);
  piece(g, RED, [145,17, 152,13, 149,19], nose);
  for (const [x,y] of [[115,18],[121,16],[125,19],[130,16]]) g.fillCircle(...upper(x,y), 1, TAR);
}

function portrait(g, body, digits, t, bite, howl, fold) {
  const ruff = (x,y) => body(x, y + .045 * (y-40) * sin(TAU*t/5));
  piece(g, TAR, [-27,22, 11,29, 6,20, 26,26, 37,20, 50,25, 66,23, 77,36,
    69,47, 74,43, 64,60, 80,59, 56,73, 64,73, 47,109, -32,102], ruff);
  piece(g, INK, [-9,47, 12,34, 7,39, 48,27, 53,35, 60,41, 54,48,
    67,46, 44,59, 58,58, 36,76, 48,74, 27,85, -6,87], ruff);
  piece(g, FLAME, [12,34, 26,25, 24,27, 46,16, 60,14, 69,18, 64,14, 90,20,
    84,27, 77,32, 72,44, 69,41, 56,55, 58,47, 50,52, 54,38, 44,37,
    49,33, 38,34, 44,29], body);
  piece(g, ORANGE, [31,28, 45,23, 43,21, 61,18, 71,20, 61,25, 49,24], body);
  piece(g, PAPER, [51,48, 63,40, 60,45, 77,33, 70,43, 74,40, 54,60, 58,52], body);
  piece(g, RED, [63,46, 44,65, 51,53, 52,57], body);
  for (let i=0; i<3; i++) {
    const x=50+i*3;
    g.thickLine(...body(x,62), ...body(x + 9,54), .85, COVE, { aa:true });
  }
  piece(g, COVE, [-3,31, 24,35, 8,36, 18,39, -2,37], ruff);
  piece(g, FLAME, [-5,75, 22,73, 4,78, 35,76, 15,84, -6,84], ruff);
  const light = rise(fold, .15, .59);
  if (light > 0) for (let i = 0; i < 2; i++) {
    numeral(g, digits[i], (x,y) => {
      const x0 = 3.8 + 22.7 * i + x * .94 + (15-y) * (i ? .065 : -.04);
      const y0 = 39 + y * 1.04 + (i ? -2 : 1) - x * .06;
      return ruff(25 + fold * (x0-25), 54 + (y0-54)*(.4+.6*light));
    }, PAPER, light);
  }
  // An off-centre pupil looks for the next strip, then braces for the bite.
  const v = t % 6;
  const blink = Math.max(pulse(v, 1, 1.1, 1.19, 1.32), bite * .92);
  const lid = (x,y) => body(x, 27 + (y-27) * (1 - blink) + 1.8*bite);
  piece(g, INK, [38,23, 53,20, 68,18, 78,26, 68,35, 54,37, 49,30], lid);
  piece(g, PAPER, [45,24, 57,21, 68,21, 74,25, 68,32, 57,33, 53,29], lid);
  const look = 3.5 * pulse(v, 2.6, 2.81, 3.9, 4.13);
  const eye = (x,y) => lid(x-look, y + .68*sin(t*TAU/3));
  if (blink < .84) {
    piece(g, LEMON, [57,23, 66,20, 71,26, 66,33, 59,31], eye);
    piece(g, INK, [60,22, 67,21, 70,26, 67,32, 61,31, 59,27], eye);
    g.fillCircle(...eye(66,24), 1.5 * (1-blink), PAPER, { aa:true });
  } else g.thickLine(...body(48,29), ...body(75,27), 3, INK, { aa:true });
  const brow = (x,y) => body(x, y - 4*howl + 2*bite);
  piece(g, INK, [46,14, 51,15, 49,12, 62,13, 72,19, 61,17], brow);
}

function burst(g, dt, hour) {
  for (let i = 0; i < (hour ? 33 : 13); i++) {
    const u = progress(dt, -.26 + rand(i, 11)*.23, .46 + rand(i, 9)*(hour ? 1.15 : .36));
    if (u <= 0 || u >= 1) continue;
    const fromLeft = i >= 13;
    const x = (fromLeft ? 25 : 101 + 3*i) +
      (fromLeft ? 2*rand(i,47)-1 : .08 + rand(i,47)) * u * 64;
    const y = (fromLeft ? 57 : 45) + (156 * rand(i, 14)-103) * u + 57*u*u;
    const r = (5 * (1-u) + 1) * rise(u, 0, .12);
    const a = u*10 + i, s=sin(a)*r, c=cos(a)*r;
    g.fillPolygon([[x-c,y-s],[x+s*.57,y-c*.57],[x+c,y+s],[x-s*.28,y+c*.28]],
      [PAPER,LEMON,INK,FLAME,ORANGE][i%5], { aa:true, a:1-u*u });
  }
}

// A hesitating suck of air, the snap, and two successively smaller rebounds.
// At the hour the howl starts much sooner and tugs the entire ruff inside out.
export default {
  name: 'Paper Teeth',
  blurb: 'Read the hours through the jackal’s ruff and the minutes between its teeth. It bites through a strip each minute and howls the whole hour to shreds.',
  fps: 30,
  frame(g, ctx) {
    const { h, m, sec, hh, mm } = ctx.fields;
    const t = h * 3600 + m * 60 + sec;
    const dt = sec < 30 ? sec : sec-60;
    const hour = m === (dt < 0 ? 59 : 0);
    const howl = hour ? pulse(dt,-2.65,-1.47,-.53,-.16) : 0;
    const bite = pulse(dt,-.43,-.09,.08,.52);
    const fold = hour ? 1 - pulse(dt,-.63,-.1,.18,.95) : 1;
    const open = 1 - bite + (1-bite) * (
      .055*sin(t*TAU/2) + .035*sin(t*TAU/5) + .29*howl +
      .15*pulse(dt,-1.1,-.59,-.5,-.19) + .14*pulse(dt,.29,.58,.61,.9) -
      .066*pulse(dt,.82,1,1.04,1.29));
    const bob = .86 * sin(t*TAU/3) + 2*bite;
    const x0 = 1.05*sin(t*TAU/5) - bite + 4*howl;
    const body = (x,y) => [x0 + x*(1-.21*howl) + (y-42)*.2*howl,
      y + bob + howl * (-(x-80)*.16 - (y-42)*.36 + 3.5)];
    ctx.lcd.backlight(1 - .71*ctx.night);
    poster(g, t, mix(0x49d4c4, 0x7374e2, ctx.night), howl);
    ears(g, t, body, bite, howl);
    minutes(g, mm, body, open, bite, t);
    jaws(g, body, open, t, howl);
    portrait(g, body, hh, t, bite, howl, fold);
    // Pinholes in the printed paper stock, fixed to the glass.
    for (let i=0; i<290; i++) {
      g.pixel(160*rand(i,1), 80*rand(i,2), i%2 ? PAPER : TAR, { a:.22 });
    }
    if (dt > -.26 && dt < 1.65) burst(g, dt, hour);
  },
};
