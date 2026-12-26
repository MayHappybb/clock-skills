// Three panels, three jobs. Proof on the staggered shelves, work the
// peel in the middle, bake on the right. The two cabinets are cut away
// so the spring of the dough can be seen without any glass over it.
import { blitGrid, clamp, fract, hash, secOf, smoothstep } from '../js/kit.js';
import { prepare, loaf } from './bakery-dough.js';

const W = 192, H = 64, img = new Float32Array(W * H * 3);
const BLACK = [0,0,0], INK = [.043,0,.037], NAVY = [0,.048,.078];
const GLAZE = [0,.16,.18], SEA = [.06,.40,.36];
const COPPER = [.34,.084,0], RUSK = [.71,.24,.05], HONEY = [.98,.58,.18];
const CHOC = [.12,.033,0], RUST = [.48,.085,.053], BRICK = [.27,.05,0];
const BUTTER = [1,.83,.50], FLAME = [1,.29,0], HEAT = [.67,.047,0];
const FUR = [.45,.15,.056], SHADE = [.22,.043,0], GLOW = [.67,.24,.084];
const BLUSH = [.88,.114,.068], MUZZLE = [.94,.57,.22], RED = [.64,.035,.043];
const LINEN = [.52,.62,.64], FOLD = [.18,.26,.35], FLOUR = [.86,.86,.74];
const sq = x => x*x;
let kitchen;

function put(x, y, c, a = 1) {
  const i = 3 * (y*W + x);
  img[i]   += (c[0]-img[i])*a;
  img[i+1] += (c[1]-img[i+1])*a;
  img[i+2] += (c[2]-img[i+2])*a;
}
function box(x, y, w, h, c) {
  for (let v = y; v < y+h; v++) for (let u = x; u < x+w; u++) put(u,v,c);
}
function bulb(cx, cy, rx, ry, c, a = 1) {
  if (rx <= 0 || ry <= 0 || a <= 0) return;
  const k = Math.min(rx,ry)*.5;
  const x0 = Math.max(0,Math.floor(cx-rx-1)), x1 = Math.min(W-1,Math.ceil(cx+rx+1));
  const y0 = Math.max(0,Math.floor(cy-ry-1)), y1 = Math.min(H-1,Math.ceil(cy+ry+1));
  for (let y=y0; y<=y1; y++) {
    const v = 1 - sq((y-cy)/ry);
    for (let x=x0; x<=x1; x++) {
      const f = .5 + (v - sq((x-cx)/rx)) * k;
      if (f > 0) put(x,y,c,Math.min(f,1)*a);
    }
  }
}
function line(x0, y0, x1, y1, r, c, a = 1) {
  const dx=x1-x0, dy=y1-y0;
  const s = 1 / (dx*dx+dy*dy || 1);
  const l=Math.max(0,Math.floor(Math.min(x0,x1)-r-1)), h=Math.min(W-1,Math.ceil(Math.max(x0,x1)+r+1));
  const t=Math.max(0,Math.floor(Math.min(y0,y1)-r-1)), b=Math.min(H-1,Math.ceil(Math.max(y0,y1)+r+1));
  for (let y=t; y<=b; y++) for (let x=l; x<=h; x++) {
    const u = clamp(((x-x0)*dx+(y-y0)*dy)*s);
    const f = .5 + (r*r-sq(x-x0-u*dx)-sq(y-y0-u*dy))/(2*r);
    if (f > 0) put(x,y,c,Math.min(1,f)*a);
  }
}

function bun(x,y,rx,ry) {
  bulb(x,y,rx,ry,COPPER);
  bulb(x-1,y-1,rx-1,ry-1,RUSK);
  for (let k=-1; k<=1; k++) line(x+k*rx*.47-1.6,y+1,x+k*rx*.47+.53,y-ry*.67,.63,HONEY);
}

function fixtures() {
  // Pressed enamel proofing cabinet. The heating elements split its
  // shelves at two different heights. Buns fill the shorter compartments.
  img.fill(0);
  box(1,1,60,62,NAVY);
  box(2,2,58,60,GLAZE);
  box(4,4,26,55,BLACK);
  box(32,4,26,55,BLACK);
  for (const x of [2,30,59]) {
    line(x,3,x,59,.56,SEA,.58);
    for (const y of [3,19,39,60]) bulb(x,y,1.09,1.09,RUSK);
  }
  for (const [x,y] of [[4,36],[4,54],[32,15],[32,50]]) {
    box(x,y,26,3,COPPER);
    box(x,y,26,1,RUSK);
    box(x+1,y+2,24,1,CHOC);
    box(x+2,y,5,1,HONEY);
  }
  bun(16.5,48.7,10.9,5.2);
  bun(43,10.5,8,4);
  bun(52.8,11.7,4.3,2.8);
  box(33,54,24,4,GLAZE);
  for (let j=0;j<4;j++) box(36+j*5,55,3,2,BLACK);
  for (const x of [6,47]) box(x,60,9,1,SEA);

  // White-tiled splashback in the shadows. A jar of preserves and
  // a copper whisk hang in the few pixels of daylight beside the cook.
  for (let y=0; y<60; y++) for (let x=63; x<107; x++) {
    if ((x + (y>>3)%2*5)%10 && y%8) put(x,y,NAVY);
  }
  box(62,13,10,2,COPPER);
  box(64,6,6,7,RUST);
  box(65,4,4,2,RUSK);
  box(64,8,6,2,BUTTER);
  put(65,7,FLOUR);
  line(103,0,103,7,1.1,COPPER);
  bulb(103,10,3,4.1,RUSK);
  bulb(103,10,2.2,3.25,NAVY);
  line(103,6,103,14,.57,RUSK);
  box(61,60,49,4,CHOC);
  box(61,60,49,1,RUSK);
  for (let x=64; x<=106; x+=6) box(x,62,3,2,COPPER);

  // Elliptical firebrick arch, each voussoir cut along a radius. Above
  // the mouth the outer masonry darkens away into the top corners.
  for (let y=0; y<64; y++) for (let x=107; x<192; x++) {
    const v = Math.min(0,y-24), u = x-149;
    const r = Math.sqrt(u*u + v*v * 3.9);
    const a = Math.atan2(v,u);
    if (r > 42 || y>=60) {
      if (y%6 && (x+6*((y/6|0)%2))%12) put(x,y,CHOC);
    } else if (r>=36.5) {
      const mortar = y<24 ? fract(a*13/Math.PI + .5) : fract((y-24)/8);
      if (mortar < .112 && y!==24) continue;
      const brick = r < 37.6 ? RUSK : r>41 ? BRICK : mortar<.3 ? RUST : COPPER;
      put(x,y,brick);
    } else if (r>35.5) put(x,y,BRICK);
  }
  for (let y=0; y<6; y++) {
    const w=5-(y/3|0);
    box(149-w,y,2*w+1,1,RUSK);
  }
  box(111,59,78,2,COPPER);
  box(108,61,83,1,RUSK);
  // Splits of blackened wood under the peel.
  for (let i=0; i<8; i++) line(115+9*i,58,122+9*i,56,1.3,BRICK);

  kitchen = img.slice();
}

function embers(t, shove, blaze) {
  // Narrow tongues curl out of the firebox. Keep the top of the fire
  // far below the letters so the holes in baked eights stay open.
  for (let x=115; x<184; x++) {
    const f = .52 + .21*Math.sin(.62*x+5.86*t) + .17*Math.sin(1.33*x-7.41*t) + .1*Math.cos(.21*x+2.21*t);
    const height = (3.5+7.2*f+blaze*7.7+shove*2) * (.83+.18*Math.cos(.52*x+.7*t));
    for (let y=58; y>57-height; y--) {
      const warmth = (58-y)/height;
      put(x,y,HEAT,clamp(height+y-57.5));
      put(x,y,FLAME,smoothstep(.86,.26,warmth));
      put(x,y,HONEY,clamp(.75-1.8*warmth));
    }
    put(x,59,COPPER,.66+f*.33);
  }
  for (let i=0; i<21; i++) {
    const a = fract(t*(.43+hash(i,4)*.49)+hash(i,9));
    const x = 117+hash(i,7)*64 + 2.1*Math.sin(a*6+i);
    const y = 56-a*(9+9*hash(i,6)+blaze*25);
    bulb(x,y,.67,.9,FLAME,(.29+.7*blaze)*Math.sin(Math.PI*a));
  }
}

function curl(x,y,t,amount) {
  for (let j=0; j<8; j++) {
    const f = j/7, a = Math.sin(f*Math.PI);
    bulb(x+1.2*Math.sin(t*3-f*5.75),y-j-f*.5,.7+f,.85,LINEN,amount*a);
  }
}

function toque(x,y,lift) {
  // A folded paper band and three separate puffs of canvas. The hat is
  // held down by the ears until a big blast of flour lifts it clear.
  const v=y-11.5-lift*8;
  const u=x-1.5-lift*2.6;
  bulb(u-8,v-5,6.9,5.4,FOLD);
  bulb(u+8,v-5,7.2,5.7,FOLD);
  bulb(u-8,v-6,6.4,5.1,LINEN);
  bulb(u+8,v-6,6.7,5.2,LINEN);
  bulb(u,v-8.2,8.4,6.8,LINEN);
  bulb(u-1.6,v-10.3,5.7,3.8,FLOUR,.64);
  line(u-9,v-4.5,u+9,v-4.5,3.2,LINEN);
  for (let i=-1; i<=1; i++) line(u+6.5*i,v-2.8,u+7.3*i,v-5.5,.77,FOLD,.68);
  line(u-10,v,u+10,v,2.6,FOLD);
  line(u-10,v-1,u+10,v-1,1.65,FLOUR);
}

function baker(t, nod, show, lift) {
  const x = 84.7 + .78*Math.sin(t*1.94) - 2.4*nod;
  const y = 30.2 + .63*Math.sin(t*3.07) + 1.42*nod - .98*lift;
  const peek = 1.42 * Math.sin(t*1.14) + .65*nod;
  const blink = 1 - smoothstep(0,.032,Math.abs(fract(t/4.86)-.55));
  const shut = Math.max(blink,lift);

  // Jacket and tied red neckerchief.
  bulb(x,y+23,15.8,16.5,FOLD);
  bulb(x+1,y+23,13.6,16,LINEN);
  for (const side of [-1,1]) line(x+9*side,y+17,x+7.45*side,y+33,1.73,GLAZE);
  line(x-7,y+31,x+8,y+31,2.61,GLAZE);
  bulb(x+4,y+14.9,11.6,5.1,RED);
  line(x-3,y+15,x-10,y+19+nod,2.36,BLUSH);
  bulb(x,y+17,3.3,3,RED);
  for (const side of [-1,1]) {
    bulb(x+14.4*side,y-7,6.15,6.24,SHADE);
    bulb(x+14*side,y-7.35,5.66,5.56,FUR);
    bulb(x+14*side,y-7.22,3.55,3.65,BLUSH,.78);
  }
  bulb(x,y+1,17.5,13.4,SHADE);
  bulb(x,y-.42,17.12,13.2,FUR);
  bulb(x+9.7,y+.8,7.35,10.2,GLOW,.63+show*.32);
  bulb(x-10,y+4,3.45,1.82,BLUSH,.83);
  bulb(x+12,y+4,3.35,1.82,BLUSH,.83);
  const u = x+1.4+peek;
  for (const side of [-1,1]) {
    const ex = u+7.33*side, ey=y-.97;
    bulb(ex,ey,2.31,3.18-2.42*shut,BLACK);
    bulb(ex+.57,ey-1,1.06,1.04,FLOUR,1-shut);
    line(ex-1.33,ey-4.58,ex+1.45,ey-4.68-.81*side,.63,CHOC);
  }
  bulb(u,y+5.43,7.35,5.81,MUZZLE);
  bulb(u,y+6.85,2.72,1.81+1.05*show,INK);
  bulb(u,y+7.71,1.82,.86+1.05*show,BLUSH);
  bulb(u,y+3.31,2.89,1.95,BLACK);
  bulb(u-.92,y+2.54,.9,.57,FLOUR,.8);
  // Flour on one cheek.
  for (let i=0;i<4;i++) bulb(x-12+i,y+2.1+i*.58,.58,.72,FLOUR,.77);
  toque(x,y,lift);
}

function peel(tilt,nod) {
  const start = 57 + nod, end = 47 + tilt;
  line(65,start,127,end+2,2.15,CHOC);
  line(65,start-1,127,end+1,1.36,COPPER);
  line(65,start-2,127,end,.45,RUSK);
  // The blade is broad and catches the light from underneath.
  line(114,end+3,181,end-.2,2.72,COPPER);
  line(115,end+2,182,end-1,1.75,RUSK);
  line(117,end+1.1,183,end-1.9,.61,HONEY);
  line(116,end+5,159,end+3,.55,FLAME,.58);
  for (let j=0; j<2; j++) {
    const x = 73 + 26*j - 1.4*nod;
    const y = start - 1 + (end+2-start) * (x-65)/62;
    bulb(x,y+1.4,5.24,4.8,FOLD);
    bulb(x,y+.1,5.52,4.72,SHADE);
    bulb(x,y-.48,5.11,4.11,FUR);
    for (let i=-1; i<=1; i++) {
      bulb(x+i*2.83,y+1,1.69,2.16,GLOW);
      bulb(x+.2+i*2.83,y+2.1,.5,.6,MUZZLE);
    }
  }
}

function dust(age, hour) {
  const strong = hour ? 1 : 0;
  for (let i=0; i<66+strong*72; i++) {
    const f = (age+.18-hash(i,3)*.28)/(.82+.64*hash(i,5));
    if (f <= 0 || f >= 1) continue;
    const b = 4*f*(1-f);
    const left = i>=66;
    const origin = left ? 85 : 149;
    const x = origin + (hash(i,6)-.5)*(left ? 59*f : 53+25*f);
    const y = (left ? 23 : 47) + f*16 - b*(3+hash(i,7)*(left ? 22 : 13+9*strong));
    bulb(x,y,.59+hash(i)*.61,.97,FLOUR,(left ? .92 : .78)*b);
  }
}

export default {
  name: 'Oven Spring',
  blurb: 'The hours rise in the proofing cabinet on the left. A shake of the peel puffs up each new minute, and a blast of flour lifts the baker’s hat on the hour.',
  // Opal close to the panel joins the puffy strokes into a continuous
  // loaf while leaving the little diagonal cuts open in the crust.
  layouts: ['hub-x3'], look: { look: 'opal', gap: .25 }, fps: 60, brightness: .5,
  init() {
    prepare();
    if (!kitchen) fixtures();
  },
  frame(ctx) {
    const { date } = ctx, t = date.getTime()/1000, s = secOf(date);
    const m = date.getMinutes(), age = s>30 ? s-60 : s;
    const hour = s>30 ? m===59 : m===0;
    const show = hour ? 1 - smoothstep(.21,2.4,Math.abs(age)) : 0;
    const lift = hour ? Math.sin(Math.PI*clamp((age+.21)/1.31)) : 0;
    const jab = Math.sin(Math.PI*clamp((age+.89)/.87));
    const recoil = Math.sin(Math.PI*clamp((age+.22)/1.03));
    const nod = jab - .76*recoil;
    const tilt = .55*Math.sin(2.74*t) + 2.45*jab - 3.2*recoil;
    // The old loaves are flat before the wall clock changes. From
    // that exact instant, only dough for the new time springs back.
    const press = 1 - smoothstep(.01,.6,Math.abs(age));
    const spring = Math.sin((age-.41)*14) * Math.sin(Math.PI*clamp((age-.4)/.75));
    img.set(kitchen);
    embers(t,press,show);
    curl(12,43,t,.26);
    curl(22,43,t+1,.19);
    curl(148,46+tilt,t+4,.23+.11*show);
    baker(t,nod,show,lift);
    peel(tilt,nod);

    for (let j=0; j<2; j++) {
      const h = date.getHours(), hr = j ? h%10 : h/10|0;
      const swell = 1 + .026*Math.sin(2.14*t+j*2) + (hour ? .076*spring : 0);
      const proof = hour ? press : 0;
      const base = j ? 49.18 : 35.32;
      const cx = j ? 44.6 : 16.6;
      const sy = (j ? .91 : .85) * (1-proof)*swell;
      bulb(cx,base-1,8+2*proof,2.4,RUSK,smoothstep(.12,.58,proof));
      loaf(img,hr,cx,base,.91 + .028*Math.cos(t*2.1+j),sy,
           (j ? -.045 : .05)+.025*Math.sin(1.51*t+j),.018,.99);
    }
    for (let j=0; j<2; j++) {
      const mn = j ? m%10 : m/10|0;
      const cx = (j ? 164.0 : 132.5) - nod*1.25;
      const base = 47.5 + tilt - (cx-117)*.044;
      const sy = (.945 + j*.021 + .018*Math.sin(2.4*t+j) + .058*spring)*(1-press);
      const sx = 1.055 - .02*Math.sin(2.4*t+j) + .064*press;
      bulb(cx,base-.95,10+3*press,2.44,HONEY,smoothstep(.12,.58,press));
      loaf(img,mn,cx,base,sx,sy,(j ? .074 : -.067)+.037*Math.sin(t*2.74),.34+.60*s/60,1);
    }
    if (Math.abs(age)<2) dust(age,hour);
    blitGrid(ctx,img,1-.56*ctx.night);
  },
};
