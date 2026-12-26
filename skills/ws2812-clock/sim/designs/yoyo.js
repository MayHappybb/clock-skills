// A looping yo-yo, viewed obliquely so you see both cheeks of the spool.
// The string letters and the inset threading have different proportions.
// Every stroke is a single running length of cord, even the return of a 4.
import { TAU, secOf, clamp, lerp, smoothstep as ease, fract } from '../js/kit.js';

// Starting point followed by cubic bends, in the order of winding.
const STRING = [
  [7,0, 13,0,12,16,6,18, -2,20,-1,5,4,1, 5,0,6,0,7,0],
  [1,5, 3,4,6,2,7,0, 7,6,5,13,5,18, 4,18,2,18,1,18, 5,18,8,18,10,17],
  [1,4, 4,-2,12,-1,11,5, 10,10,1,13,0,18, 3,16,9,20,11,16],
  [1,3, 8,-3,15,2,8,7, 6,9,3,9,4,8, 9,6,14,12,8,17, 5,19,1,18,0,16],
  [7,0, 5,3,2,8,0,12, 3,12,8,11,11,11, 9,11,8,11,8,11, 8,8,9,6,9,4, 9,8,8,13,8,18],
  [11,0, 8,1,6,0,3,0, 2,3,2,5,1,8, 7,5,14,9,9,16, 7,19,2,19,0,16],
  [10,0, 5,1,0,8,1,14, 2,21,11,18,11,12, 11,7,5,6,1,12],
  [0,4, 0,2,0,1,1,0, 4,0,8,1,11,0, 11,4,4,10,3,18],
  [5,9, -3,6,3,-2,9,1, 15,5,6,8,4,9, -2,12,0,19,6,18, 12,17,13,11,5,9],
  [1,18, 7,17,11,10,11,4, 10,-3,1,0,1,6, 1,11,7,12,10,7],
];

// Short, flared racetrack curves wound around pins in the bearing.
const BEARING = [
  [3.5,0, 7,-.2,7,2.7,7,6, 7,9,7,12,3.5,12, 0,12,0,9.4,0,6, 0,2.3,0,0,3.5,0],
  [.4,3.1, 2,2.5,3.1,1,4.2,0, 4.2,3,4.2,9,4.2,12, 3.1,12,2,12,1,12, 3,12,5,12,7,12],
  [0,2, 1,-1.2,7,-.7,7,2.7, 7,6,0,8.3,0,12, 2,12,5.5,12,7,12],
  [0,1.2, 6,-2.6,10,3.6,4,5.6, 3,6,2.9,6,2.6,6, 9,5,8.1,15,0,11.1],
  [4,0, 3,2,1,5,0,8, 2.1,8,4.8,8,7,8, 6,8,5.8,8,5.6,8, 5.6,6,5.6,4.4,5.6,3, 5.6,5.3,5.6,9,5.6,12],
  [7,0, 5.2,0,2,0,.6,0, .6,1.5,.4,3.8,.1,5.3, 4.9,4,8,5.2,6.9,9.4, 6.4,12.5,2,12.7,0,11.3],
  [6,0, 2,0,-.1,4.2,.1,9, .3,13.5,7.5,13.4,7,8.3, 6.7,4.4,2.7,4.2,.2,6.8],
  [0,2.1, 0,1.3,0,.5,0,0, 2.6,0,4.7,0,7,0, 7,3.5,2,7.6,2,12],
  [3.5,5.7, -1,5.7,-1,-.1,3.5,0, 8,-.1,8,5.7,3.5,5.7, -1,5.7,-1,12.1,3.5,12, 8,12.1,8,5.7,3.5,5.7],
  [1.1,12, 5.1,12,7,7.8,6.9,3, 6.8,-1.5,-.5,-1.4,0,3.7, .3,7.6,4.3,7.8,6.8,5.2],
];

const cord = [1, .55, .025], light = [1, .97, .51], twist = [.97, .15, 0];
const cherry = [1, .014, .094], rose = [1, .21, .15], plum = [.35, 0, .093];
const ink = [0, 0, 0], navy = [0, .012, .044], blue = [0, .14, .64];
const mint = [0, .94, .74], frost = [.72, 1, .96], white = [1, 1, .94];
const ice = [.35, .6, 1], crease = [0, .075, .23];
const bell = x => Math.max(0, 1 - x*x) ** 2;
const curve = (a, b, c, d, t) => {
  const u = 1 - t;
  return u*u*u*a + 3*u*u*t*b + 3*u*t*t*c + t*t*t*d;
};

// Premeasure each bend. Drawing and recovering line use the same arc
// length schedule, so short flourishes take less time than long loops.
function spool(path) {
  let x = path[0], y = path[1], length = 0;
  const points = [[x,y,0]];
  for (let j = 2; j < path.length; j += 6) {
    const x0 = x, y0 = y;
    // Straight runs need no intermediate knots. Spend the extra samples
    // in tight turns, where a straight chord would leave a visible facet.
    const chord = Math.hypot(path[j+4]-x0, path[j+5]-y0);
    const hull = Math.hypot(path[j]-x0, path[j+1]-y0)
      + Math.hypot(path[j+2]-path[j], path[j+3]-path[j+1])
      + Math.hypot(path[j+4]-path[j+2], path[j+5]-path[j+3]);
    const knots = Math.min(9, 1 + Math.floor(2.3 * Math.sqrt(Math.max(0,hull-chord))));
    for (let k = 1; k <= knots; k++) {
      const u = k / knots;
      const nx = curve(x0, path[j], path[j+2], path[j+4], u);
      const ny = curve(y0, path[j+1], path[j+3], path[j+5], u);
      length += Math.hypot(nx-x, ny-y);
      points.push([nx,ny,length]);
      x = nx;
      y = ny;
    }
  }
  for (const p of points) p[2] /= length;
  return points;
}
const loops = STRING.map(spool), pins = BEARING.map(spool);

function tint(o, p, c, k) {
  o[p] += k * (c[0] - o[p]);
  o[p+1] += k * (c[1] - o[p+1]);
  o[p+2] += k * (c[2] - o[p+2]);
}

// The HUB75 panel is already in left-to-right frame buffer order.
function line(o, x0, y0, x1, y1, diameter, c, alpha = 1) {
  if (alpha <= 0) return;
  const r = diameter / 2, a = r + .59;
  const xa = Math.max(0, Math.ceil(Math.min(x0,x1)-a)), xb = Math.min(63, Math.floor(Math.max(x0,x1)+a));
  const ya = Math.max(0, Math.ceil(Math.min(y0,y1)-a)), yb = Math.min(63, Math.floor(Math.max(y0,y1)+a));
  const dx = x1-x0, dy = y1-y0, inv = 1 / (dx*dx + dy*dy || 1);
  for (let y=ya; y<=yb; y++) for (let x=xa; x<=xb; x++) {
    const u = clamp(((x-x0)*dx + (y-y0)*dy) * inv);
    const d2 = (x-x0-u*dx)**2 + (y-y0-u*dy)**2;
    if (d2 < a*a) tint(o, (y*64 + x)*3, c, alpha * ease(-.59, .59, r-Math.sqrt(d2)));
  }
}
function star(o, x, y, r, c, a) {
  line(o, x-r, y, x+r, y, 1, c, a);
  line(o, x, y-r*1.27, x, y+r*1.27, 1.04, c, a);
  line(o, x, y, x, y, 2.29, white, a);
}

function scribble(o, path, t, x, y, sx, sy, w, amount, string) {
  if (amount <= 0) return;
  const tip = ease(0, .19, amount);
  if (amount < 1) {
    // A dim guide thread keeps a half-wound loop distinguishable from a
    // straight downstroke. It goes slack at the same instant as the tip.
    const glow = (string ? .46 : .23) * tip * (1 - ease(.82, 1, amount));
    for (let j = 1; j < path.length; j++) {
      const p = path[j-1], q = path[j];
      line(o, x+p[0]*sx, y+p[1]*sy, x+q[0]*sx, y+q[1]*sy, .73*w, string ? cord : mint, glow);
    }
  }
  for (let layer = 0; layer < 3; layer++) {
    let lastX = x + path[0][0] * sx, lastY = y + path[0][1] * sy;
    for (let j = 1; j < path.length; j++) {
      const q = path[j], u = path[j-1];
      if (u[2] >= amount) break;
      const k = Math.min(1, (amount-u[2])/(q[2]-u[2]));
      const tx = x + lerp(u[0], q[0], k)*sx, ty = y + lerp(u[1], q[1], k)*sy;
      const pulse = bell(1.37 * Math.sin(q[2]*5.7 - t*2.4));
      if (layer === 0) {
        line(o, lastX+.1, lastY+.63, tx+.1, ty+.63, w+.58, string ? twist : blue, tip * (string ? .91 : .6));
      } else if (layer === 1) {
        line(o, lastX, lastY, tx, ty, w, string ? cord : mint, tip);
      } else {
        line(o, lastX-.23, lastY-.41, tx-.23, ty-.41, w*.52, string ? light : frost, tip*(.71 + .29*pulse));
      }
      lastX = tx;
      lastY = ty;
    }
    if (layer === 2 && amount < 1) star(o, lastX, lastY, 1.36, white, tip * ease(0, .12, 1-amount));
  }
}

function rope(o, x0, y0, x1, y1, x2, y2, x3, y3, width, c, alpha) {
  let px = x0, py = y0;
  for (let k = 1; k <= 16; k++) {
    const u = k/16;
    const x = curve(x0,x1,x2,x3,u), y = curve(y0,y1,y2,y3,u);
    line(o, px,py,x,y, width,c,alpha);
    px = x; py = y;
  }
}

// A bent index with a loop around it. The other fingers squeeze on the
// return and open on release, with separate shadows under the knuckles.
function hand(o, hx, hy, grip, t) {
  const k = .4 * Math.sin(t*2);
  const x = 53 + .32*(hx-38), y = 9.3 + .58*(hy-10);
  line(o, 67,2, 58,y-1, 11.3, blue);
  line(o, 62,-.6, 66,8, 3.1, cherry);
  line(o, 58,y-6, 62,y+2, 3.1, mint);
  line(o, 57,y-5, 61,y+3, 1.1, frost);
  line(o, x+1,y+.7, x-4,y+3, 12.7, crease);
  line(o, x+1,y-.34, x-4,y+2, 11.52, ice);
  for (let j=2; j>=0; j--) {
    const a = x - 6.3 + 4.86*j;
    const b = y + 8.8 - .9*j + k - grip*2.36;
    line(o, a+.7,y+2.65, a,b, 6.2, ink);
    line(o, a+.7,y+2.8, a,b-.6, 3.83, ice);
    line(o, a+.16,b-1.37, a,b-.29, 2.74, frost);
    line(o, a-.6,b+.85, a+.73,b+.69, .91, crease);
  }
  // Index, thumb and the red cotton slip-knot in front of the glove.
  line(o, x-4,y-1, hx,hy, 6.35, crease);
  line(o, x-4,y-1.57, hx,hy-.53, 5.11, frost);
  line(o, x-4,y-2.89, hx,hy-1.62, 1.49, white);
  line(o, x-.43,y-2.12, x-4.3+grip,y+2.51, 7.08, navy);
  line(o, x-.72,y-2.34, x-4.64+grip,y+1.97, 5.1, ice);
  line(o, x-.85,y-2.89, x-4.7+grip,y+1.19, 3.18, frost);
  line(o, hx+1.49,hy-3.38, hx+2.63,hy+2.65, 1.82, cherry);
  line(o, hx+2.1,hy+.83, hx+3.18,hy+2.02, 1.24, light);
}

function hours(o, hh, t, hx, hy, amount) {
  const a = ease(.02,.72,amount);
  // Tension in the loose cord moves the two loops out of phase.
  const y0 = 2.76 + .51 * Math.sin(t*2.2);
  const y1 = 3.79 + .73 * Math.sin(t*2.2-.86);
  const x0 = 3.08 + .42 * Math.sin(t*1.3), x1 = 18.98 + .46 * Math.sin(t*1.3+.5);
  const u = lerp(hx+1,x0+3,a), v = lerp(hy,y0+16.46,a);
  rope(o, hx+1,hy, 33,16, 28,31.3, u,v, 1.04, twist, .64*a);
  for (let j=0; j<2; j++) {
    const n = j ? hh%10 : Math.floor(hh/10);
    scribble(o, loops[n], t-.87*j, lerp(hx,j?x1:x0,a), lerp(hy,j?y1:y0,a),
      .977*a, .969*a, 2.71*a, amount, true);
  }
}

// Projection of two spun metal cheeks, their axis tipped in x. Only
// the outside shell turns. The small threaded inner race stays upright.
function cheek(o, x, y, r, tilt, spin, back) {
  const sx = Math.sqrt(1 - tilt*tilt), inv = 1 / (r*sx);
  const xa = Math.max(0, Math.floor(x-r-1)), xb = Math.min(63, Math.ceil(x+r+1));
  const ya = Math.max(0, Math.floor(y-r-1)), yb = Math.min(63, Math.ceil(y+r+1));
  for (let v=ya; v<=yb; v++) for (let u=xa; u<=xb; u++) {
    const dx = (u-x)*inv, dy = (v-y)/r;
    const d = Math.sqrt(dx*dx + dy*dy);
    if (d > 1.08) continue;
    const a = ease(-.51, .51, r*(1-d)), p = 3*(v*64 + u);
    if (back) {
      tint(o, p, ink, a);
      tint(o, p, plum, a * ease(.74,.86,d));
      tint(o, p, cherry, a * bell((d-.896)*12));
      tint(o, p, rose, a * bell((d-.94)*26));
      continue;
    }
    if (d < .703) { tint(o,p,navy,1); continue; }
    const angle = Math.atan2(dy,dx);
    const band = ease(-.4,.4, r*(d-.776));
    const stripe = ease(.25,.59,Math.sin((angle-spin + 1.09*d)*5));
    const glare = bell((dx+.54)*3.3) * ease(.18,.68,-dy);
    tint(o,p,navy,a);
    tint(o,p,cherry,a*band);
    tint(o,p,cord,a*band*stripe*ease(.95,.90,d));
    tint(o,p,rose,a*bell((d-.958)*19));
    tint(o,p,white,a*glare*band*.86);
    tint(o,p,mint,.48*a*bell((d-.756)*24));
  }
}

function spoolAt(t, turn, full) {
  const phase = t * 1.74;
  const side = Math.sin(phase);
  let x = 32 + 10.78 * side + 1.52 * Math.sin(t*3.1);
  let y = 44.5 - 1.93*side*side + .89*Math.sin(t*2.33);
  let r = 16.76, tilt = .47 * Math.sin(phase-.36);
  const wind = full ? ease(-1.25,-.24,turn) - ease(.09,.85,turn) : 0;
  const throwOut = full ? ease(.12,.87,turn) - ease(1.18,2.65,turn) : 0;
  const loop = full ? 0 : ease(-1.15,-.45,turn) - ease(.39,1.07,turn);
  const theta = Math.PI*(2*ease(-1.17,1.17,turn)-.5);
  x = lerp(x, 36 + 10*Math.cos(theta) + 6.4*Math.sin(theta), loop);
  y = lerp(y, 38 - 2*Math.cos(theta) - 9*Math.sin(theta), loop);
  r -= 4.21 * loop;
  tilt = lerp(tilt,.51*Math.cos(theta+.65),loop);
  x = lerp(x,47,wind);
  y = lerp(y,24,wind);
  r -= 4.2 * wind;
  const whip = TAU*ease(.54,2.68,turn);
  x = lerp(x, 32-13.5*Math.cos(whip), throwOut);
  y = lerp(y, 42+2.3*Math.sin(whip), throwOut);
  // Keep the envelope of the front rim clear of the lowest letter.
  const dx = Math.max(0, x-30.5);
  const edge = 24.25 + Math.sqrt(Math.max(0,(r+1.36)**2 - dx**2)) - 8*wind;
  y = .5 * (y + edge + Math.sqrt((y-edge)**2 + .51));
  tilt = lerp(tilt,.52,wind);
  return {x,y,r,tilt,wind,loop,throwOut};
}

// The catch zips up a spring of light. On release it unwinds in the
// opposite direction and sends out little four-pointed sparks.
function burst(o, t, turn, x, y) {
  const a = ease(-.78,-.12,turn) - ease(.25,1.06,turn);
  if (!a) return;
  const u = ease(-.9,1.16,turn);
  let px = x, py = y;
  for (let j=1; j<=72; j++) {
    const v = j/72, theta = v*TAU*1.14 + TAU*u;
    const d = 7 + 40*v;
    const qx = x + d*Math.cos(theta), qy = y + .86*d*Math.sin(theta);
    line(o,px,py,qx,qy,1.37, j<46 ? cherry : blue,a*(1-v*.82));
    px = qx; py = qy;
  }
  for (let j=0; j<10; j++) {
    const angle = (j+.38)*Math.PI/13 + 1.22 + .08*Math.sin(j+t);
    const d = 14 + (14 + 18*u)*(j%3+2)/4;
    const k = a*ease(-.54,.15,turn+.35*Math.sin(j*7.7));
    star(o,x+d*Math.cos(angle),y+d*Math.sin(angle),1.8, j%2 ? light : mint, k);
  }
}

function trails(o, t, x, y, r, wind, fast) {
  const side = x < 32 ? 1 : -1;
  const a = ease(0,5,Math.abs(x-32)) * (1-wind);
  for (let j=0; j<3; j++) {
    const radius = r + 3.37 + j*2.79;
    let lastX = 0, lastY = 0;
    for (let k=0; k<=9; k++) {
      const theta = -.26 + k*.14 + .24*Math.sin(t*3.1-j);
      const u = x + side * radius * Math.cos(theta), v = y + .74*radius*Math.sin(theta);
      if (k) line(o,lastX,lastY,u,v,1.07-j*.15,j === 1 ? cherry : blue,a * (.69+.31*fast));
      lastX=u; lastY=v;
    }
  }
  for (let j=0; j<6; j++) {
    const u = fract(t*.8 + j/6);
    const tx = 32 + side * (11 + 14*u), ty = (j%2 ? 35 : 57) + Math.sin(t*4+j)*3;
    star(o,tx,ty,1.14 + fast, j%2 ? mint : cord, a * bell((u-.5)*2));
  }
}

export default {
  name: 'Loop the Loop',
  blurb: 'The loose string curls into hours, and the yo-yo carries mint minutes in its bearing. A loop winds in new stitches, with a catch and a long throw on the hour.',
  // Close opal turns the tiny GOB emitters into a continuous cord while
  // leaving a dark slot between the two spinning rims.
  layouts: ['hub'], look: { look: 'opal', gap: .18 }, fps: 60, brightness: .46, dither: true,
  frame(ctx) {
    const { date, out:o } = ctx, hh = date.getHours(), mm = date.getMinutes();
    const sec = secOf(date), turn = sec < 30 ? sec : sec-60, t = date.getTime()*.001;
    const full = (mm===0 && sec<30) || (mm===59 && sec>=30);
    const {x,y,r,tilt,wind,loop,throwOut} = spoolAt(t,turn,full);
    const fast = Math.max(wind, loop, throwOut);
    const spin = 3.4*t + 2*TAU*ease(-1,1,turn);
    const hx = 36.76 + .68*Math.sin(t*2.46) + wind;
    const hy = 9.63 + 1.18*Math.cos(t*2.07) + 1.8*loop - 3.1*wind + 2.54*throwOut;
    trails(o,t,x,y,r,wind,fast);
    if (full) burst(o,t,turn,x,y);
    hours(o,hh,t,hx,hy,full ? ease(.02,.64,Math.abs(turn)) : 1);
    cheek(o,x-tilt*14.86,y+1.71,r*.965,tilt,spin,true);
    const slack = (1 - wind) * (4.1*Math.sin(t*2.25) + 12.62*fast);
    rope(o,hx+2.4,hy, hx+slack,hy+16, x-tilt*9.25-slack,y-18, x-tilt*5,y,1.62,light,1);
    hand(o,hx,hy,wind,t);
    cheek(o,x,y,r,tilt,spin,false);
    const scale = r/16.76, sx = scale * Math.sqrt(1-tilt*tilt);
    const thread = ease(.014,.56,Math.abs(turn));
    for (let j=0; j<2; j++) {
      const n = j ? mm%10 : Math.floor(mm/10);
      scribble(o,pins[n], t, x+(j?1.99:-8.71)*sx, y-6.16*scale, sx*.96,scale,2.28*scale,thread,false);
    }
    const dim = 1 - .62*ctx.night;
    // Keep the darkest fringes out of this chain's sub-8 PWM region.
    for (let i=0; i<o.length; i++) {
      const level = dim * o[i];
      o[i] = level < .032 ? level * ease(.008,.032,level) : level;
    }
  },
};
