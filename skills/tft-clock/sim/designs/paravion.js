// Par Avion. Two spot inks on buff laid paper. The blue definitive is the
// hour, the vermilion cancellation is the minute. The blunt, sloping
// shoulders and big counters are cut for a stamp just 6 mm wide.
import { sin, cos, TAU, rand, ease, progress } from '../js/kit.js';

const PAPER = 0xffedc9, WHITE = 0xfffbe6;
const NAVY = 0x102846, BLUE = 0x074886, PALE = 0x81bcce;
const RED = 0xd83428, INK = 0xaf241d;
const aa = { aa: true };

// Outlines in a 16 x 26 em. Each figure starts with the outside
// contour, then the little chiselled counter shapes in paper colour.
const LETTERS = [
  [[0,5, 4,0, 12,0, 16,5, 16,21, 12,26, 4,26, 0,21],
   [5,6, 7,4, 9,4, 11,6, 11,20, 9,22, 7,22, 5,20]],
  [[1,5, 8,0, 11,0, 11,22, 16,22, 16,26, 0,26, 0,22, 6,22, 6,7, 1,10]],
  [[0,5, 4,0, 12,0, 16,4, 16,11, 5,21, 5,22, 11,22, 11,19, 16,19, 16,26, 0,26, 0,19, 11,9, 11,6, 9,4, 7,4, 5,6, 5,9, 0,9]],
  [[0,4, 4,0, 12,0, 16,4, 16,10, 13,13, 16,16, 16,22, 12,26, 4,26, 0,22, 0,18, 5,18, 5,20, 7,22, 9,22, 11,20, 11,17, 9,15, 5,15, 5,11, 9,11, 11,9, 11,6, 9,4, 7,4, 5,6, 5,8, 0,8]],
  [[0,14, 8,0, 14,0, 14,15, 17,15, 17,19, 14,19, 14,26, 9,26, 9,19, 0,19],
   [4,15, 9.4,5.5, 9.4,15]],
  [[0,0, 16,0, 16,5, 5,5, 5,10, 7,9, 12,9, 16,13, 16,22, 12,26, 4,26, 0,22, 0,18, 5,18, 5,20, 7,22, 9,22, 11,20, 11,15, 9,13, 7,13, 5,15, 0,15]],
  [[0,8, 6,0, 14,0, 14,4, 8,4, 5,9, 5,11, 8,9, 12,9, 16,13, 16,22, 12,26, 4,26, 0,22],
   [5,15, 7,13, 9,13, 11,15, 11,20, 9,22, 7,22, 5,20]],
  [[0,0, 16,0, 16,5, 9,21, 9,26, 3,26, 3,22, 11,5, 5,5, 5,9, 0,9]],
  [[0,4, 4,0, 12,0, 16,4, 16,10, 13,13, 16,16, 16,22, 12,26, 4,26, 0,22, 0,16, 3,13, 0,10],
   [5,6, 7,4, 9,4, 11,6, 11,9, 9,11, 7,11, 5,9],
   [5,17, 7,15, 9,15, 11,17, 11,20, 9,22, 7,22, 5,20]],
  [[16,18, 10,26, 2,26, 2,22, 8,22, 11,17, 11,15, 8,17, 4,17, 0,13, 0,4, 4,0, 12,0, 16,4],
   [5,6, 7,4, 9,4, 11,6, 11,11, 9,13, 7,13, 5,11]],
];

function press(cx, cy, angle, size = 1, sy = size) {
  const u = cos(angle), v = sin(angle);
  return (x, y) => [cx + size*x*u - sy*y*v, cy + size*x*v + sy*y*u];
}

function number(g, p, digits, c, counter, size, dy = 0) {
  for (let j = 0; j < 2; j++) {
    const contours = LETTERS[+digits[j]];
    for (const loop of contours) {
      const pts = [];
      for (let i = 0; i < loop.length; i += 2)
        pts.push(p(size * (loop[i] + j*19 - 17.5), size * (loop[i + 1] - 13) + dy));
      g.fillPolygon(pts, loop === contours[0] ? c : counter, aa);
    }
  }
}

function star(g, p, x, y, r, c) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? r * 0.43 : r;
    pts.push(p(x + radius*sin(i*TAU/10), y - radius*cos(i*TAU/10)));
  }
  g.fillPolygon(pts, c, aa);
}

function envelope(g) {
  g.clear(PAPER);
  // The stripes run right off both edges of the letter.
  for (let j = -1; j < 15; j++) for (const y of [0, 75]) {
    const x = j*12 + (y ? 4 : 0);
    g.fillPolygon([[x,y],[x+9,y],[x+5,y+5],[x-4,y+5]], j % 2 ? RED : BLUE, aa);
  }
  for (let i = 1; i <= 170; i++)
    g.hline(160*rand(i, 3), 80*rand(i, 7), 1 + rand(i, 1)*2, 0xa07c5b, { a: 0.11 });
}

function definitive(g, p, hh, a) {
  const box = (x, y, c, dx = 0, dy = 0) =>
    g.fillPolygon([p(dx-x,dy-y),p(dx+x,dy-y),p(dx+x,dy+y),p(dx-x,dy+y)], c, aa);
  box(28.5, 27, 0xb39476, 1.3, 1.6);
  box(28.5, 27, WHITE);
  for (const side of [-1, 1]) {
    for (let i = -5; i <= 5; i++) {
      g.fillCircle(...p(i*5.35, 27*side), 1.68*a, 0xd8be97, aa);
      g.fillCircle(...p(28.5*side, i*5.05), 1.68*a, 0xd8be97, aa);
    }
  }
  box(25, 23.5, BLUE);
  box(23.5, 22.2, PALE);
  box(22.5, 21.2, BLUE);
  // A miniature winged insignia above the figures.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      g.thickLine(...p(s*5,-19+i*2), ...p(s*(20-i*3),-19+i*2), 1.24*a, WHITE, aa);
    g.thickLine(...p(s*6,19), ...p(s*19,19), 1.2*a, PALE, aa);
  }
  star(g, p, 0, -17, 4.2, WHITE);
  number(g, p, hh, NAVY, BLUE, 1.12, 4.1);
  number(g, p, hh, WHITE, BLUE, 1.12, 2.6);
}

function cancel(g, p, mm, alpha) {
  const [x, y] = p(0,0);
  for (let j = 0; j < 3; j++) {
    // The three wavy killer bars roll out from the postmark.
    const limit = Math.ceil(15 * alpha);
    if (limit < 1) continue;
    const pts = [];
    for (let i = 0; i <= limit; i++)
      pts.push(p(-30.5 - 2.85*i, j*4.1 - 1 + 2*sin(i*0.65)));
    for (let i = 1; i < pts.length; i++)
      g.thickLine(...pts[i-1], ...pts[i], 1.25, 0xc85a38, { aa: true, a: 0.8 * (1-progress(i,11,16)) * (1-progress(i,alpha*15,alpha*15+1)) });
  }
  g.ring(x, y, 27.7, 29.7, RED, aa);
  g.ring(x, y, 24.9, 25.9, INK, aa);
  for (const s of [-1, 1]) {
    g.thickLine(...p(-17,s*15.5), ...p(17,s*15.5), 1.45, RED, aa);
    star(g, p, 0, s*20.1, 3.6, INK);
    for (const k of [-1, 1])
      g.fillCircle(...p(k*7.5,s*20), 1.2, RED, aa);
  }
  number(g, p, mm, INK, PAPER, 1.02);
  for (let i = 1; i <= 125; i++)
    g.pixel(...p(rand(i)*57 - 28.5, rand(i,6)*56 - 28), PAPER, {a: 0.35});
}

// The die seen almost end-on. As the handle comes down, the foot and
// shadow converge. Its rubber rim hides the entire impression at :00.
function die(g, t) {
  const down = t < 0 ? ease.inQuad(progress(t, -1.04, 0)) : 1 - ease.outQuad(progress(t, 0.09, 0.96));
  if (down <= 0) return;
  const x = 127 + (1-down)*7, y = 43.8 - 98*(1-down);
  const push = 1 - progress(Math.abs(t), 0.04, 0.23);
  const r = 33 + 4*(1-down) + 1.3*push;
  const disc = (dy, size, c) => g.fillCircle(x, y+dy, size*r, c, aa);
  g.fillCircle(x+3, y+7 + (1-down)*15, r, 0x461d14, { aa: true, a: 0.23*down });
  disc(0, 1, 0x591a19);
  disc(-2, 0.998, RED);
  disc(-4, 0.99, 0x45251f);
  disc(-6, 0.97, 0xb85a29);
  disc(-7, 0.894, 0xf2ad55);
  disc(-7, 0.805, 0xac4e28);
  disc(-6, 0.765, 0x813421);
  disc(-5, 0.62, 0x542125);
  disc(-11, 0.56, 0xdda24f);
  disc(-13, 0.47, 0x411d25);
  disc(-20, 0.49, 0x19172a);
  disc(-25, 0.58, 0x582633);
  disc(-30, 0.54, 0x82322b);
  g.arc(x, y-30, 0.38*r, 0.45*r, -1.7, 0.23, 0xf2a96a, aa);
  g.fillEllipse(x-6, y-39, 3, 1.7, WHITE, aa);
}

// Folded from a striped letter. Project the rear corners separately to
// bank the dart as it circles. The dark vertical keel stays below the fold.
function dart(g, x, y, k, angle, bank) {
  const p = press(x, y, angle, k);
  const nose = p(34,-16), left = p(-31,-12 - 5*bank), rib = p(-13,2);
  const keel = p(-11,18), root = p(-5,6), right = p(-3,25 - 5*bank);
  const poly = (pts, c) => g.fillPolygon(pts, c, aa);
  const strip = (a, fraction) => [a[0]+(nose[0]-a[0])*fraction, a[1]+(nose[1]-a[1])*fraction];
  const wing = (a, b, c) => {
    poly([a,b,nose], c);
    for (const [u, v, dye] of [[0.075,0.146,WHITE],[0.16,0.23,RED]])
      poly([strip(a,u),strip(b,u),strip(b,v),strip(a,v)], dye);
  };
  g.fillPolygon([left,nose,right,keel,rib].map(([u,v]) => [u+1.4*k,v+3.6*k]), 0x762712, { aa: true, a: 0.24 });
  poly([rib,keel,nose], NAVY);
  wing(left, rib, BLUE);
  poly([keel,nose,root], 0x1d6592);
  wing(root, right, 0xf8a72d);
  g.thickLine(...root, ...nose, 1.3*k, 0xffdc78, aa);
  g.thickLine(...rib, ...nose, 1.1*k, PALE, aa);
}

// Positions about a dot's stride apart, with one loop under the dart.
const TRACK = [
  [10,73],[15,72],[20,71],[25,70],[30,69.5],[35,69],[40,69],[45,69],
  [50,69],[55,69],[60,69],[65,68],[70,66],[74,63],[74,59],[71,57],
  [67,58],[65,62],[66,66],[69,69],[74,70],[79,69],[83,66],[85,62],
  [85,58],[84,54],[82,50],[80,46],
];

function route(g, t) {
  const u = t*2 % 1;
  for (let i = 0; i < TRACK.length - 1; i++) {
    const [x,y] = TRACK[i], [nx,ny] = TRACK[i+1];
    const a = 0.95 * progress(i+u,0,7) * (1-progress(i+u,23,27));
    g.fillCircle(x + (nx-x)*u, y + (ny-y)*u, 0.98, BLUE, { aa: true, a });
  }
}

export default {
  name: 'Par Avion',
  blurb: 'Read the hour on the blue stamp and the minute in the red postmark. A wooden die lands once a minute, and a flight of paper darts delivers fresh postage on the hour.',
  fps: 30,
  frame(g, ctx) {
    ctx.lcd.backlight(1 - 0.7*ctx.night);
    const f = ctx.fields, t = f.m*60 + f.sec;
    const turn = f.sec < 30 ? f.sec : f.sec - 60;
    const hour = t < 1800 ? t : t - 3600;
    const impact = progress(turn, -0.06, 0) * (1 - progress(turn, 0, 0.32));
    const shake = 1.35*impact*cos(turn*42);
    const angle = f.m % 2 ? 0.09 : -0.105;
    envelope(g);
    route(g, t);
    // Pull the perforated stamp up in the slipstream of the hourly mail.
    const lift = hour < 0 ? ease.inQuad(progress(hour,-1.35,-0.08)) : ease.inQuad(1-progress(hour,0.08,1.44));
    const k = 1 - lift*0.36;
    const stamp = press(34 + 15*lift, 35.5 + shake + (hour < 0 ? -72 : 84)*lift, -0.093 + lift*0.83, k);
    if (lift < 1) definitive(g, stamp, f.hh, k);
    cancel(g, press(127,43.8+shake,angle), f.mm, progress(Math.abs(turn),0.02,0.8));
    // The dart climbs away from the falling die, then banks back towards it.
    const avoid = 1-ease.inOutQuad(progress(Math.abs(turn), 0.16, 2.05));
    const glide = TAU*t/12;
    const drift = TAU*t/25;
    dart(g, 82+3*sin(glide)-4*avoid, 30+4*sin(glide*2)+2*sin(drift)-4*avoid,
      0.9 + 0.08*cos(glide) - 0.2*avoid, -0.14 + 0.17*cos(3*glide) - 0.3*avoid, sin(glide*3+sin(drift)));
    if (Math.abs(hour) < 4) {
      for (let i = 0; i < 5; i++) {
        const u = (hour+2.6-i*0.6)/2.8;
        if (u < 0 || u > 1) continue;
        dart(g, -42+244*u, 72-60*u+12*sin(TAU*u+i), 0.4 + 0.36*sin(Math.PI*u), -0.05, cos(TAU*u));
      }
    }
    die(g, turn);
  },
};
