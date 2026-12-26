// Double Fire. Two swivel-set opals on the same length of fine gold chain.
// A dark blue stone has white fire in its figuring. The smaller milk opal
// has the same figures in dark potch. The point light travels back and
// forth, favouring different seams of little diffraction plates. Each
// stone tips to show the time on its other face when it needs to change.
//
// In a port all generated data is ROM. Two depth/colour maps (~61 KiB),
// two engraved alphabets (35 KiB), a 32 KiB colour table and a 25 KiB
// backdrop. The only scratch surface is a single 66-pixel column.
import { Gfx, TAU, sin, cos, lerp, ease, progress, mix, noise2, rand, clamp, scale } from '../js/kit.js';
import { makeCuts } from './opals-type.js';

const AA = {aa:true};
const light = 0xfffce5;
const gold = [0x4a1d16,0x904821,0xe39842,0xffd983,0xfffcda];
const fire = [0x5945ff,0x18aaff,0x14e8ff,0x04ffff,0x0fffb8,0x89ff50,
              0xffff34,0xff9629,0xff3320,0xff2386,0xa61bff,0x4957ff];

function ramp(cols, t) {
  const x = clamp(t, 0, 0.99999) * (cols.length - 1), i = x | 0;
  return mix(cols[i], cols[i + 1], x - i);
}

// Coherent patches of colour interleaved with much finer pinfire.
// A small warped Voronoi field gives the plates crisp, stepped boundaries.
function plate(x, y, seed) {
  let d0 = Infinity, d1 = Infinity, id;
  for (let j = Math.floor(y)-1; j <= Math.floor(y)+1; j++) {
    for (let i = Math.floor(x)-1; i <= Math.floor(x)+1; i++) {
      const u = x - i - rand(i, j, seed), v = y - j - rand(i, j, seed + 5);
      const d = u*u + v*v;
      if (d < d0) { d1 = d0; d0 = d; id = rand(i, j, seed + 1); }
      else if (d < d1) d1 = d;
    }
  }
  return {id, gap:d1 - d0};
}

function opal(W, H, w, h, white) {
  const pattern = white ? 17 : 4;
  const bottom = new Uint32Array(W*H), colour = new Uint16Array(W*H);
  const girdle = new Uint8Array(W*H), depth = new Float32Array(W);
  const X = W/2, Y = H/2;
  for (let i = 0; i < W; i++) {
    const u = (i + 0.5 - X)/X;
    depth[i] = Y * Math.sqrt(1 - u*u);
    for (let j = 0; j < H; j++) {
      const k = i*H + j, v = (j + 0.5 - Y)/Y;
      const r = Math.sqrt(u*u + v*v), edge = Y*(1 - r);
      if (edge < 0) continue;
      if (edge < 3.7) {
        const band = ramp([0x431d1b,0x975920,0xffefb9,0xbd7939,0xffd37a,0x643215,0x3d1c1b], edge/3.7);
        bottom[k] = band;
        girdle[k] = (Math.atan2(v,u) * 256/TAU + 256) & 255;
        colour[k] = 0xffff;
        continue;
      }
      const z = Math.sqrt(1-r*r), lens = 1 - 0.31*z;
      const x = u * X * lens + 40, y = v * Y * lens + 33;
      const vein = noise2(x/9, y/10, pattern);
      const flake = noise2(x/2.8, y/2.4, pattern+1);
      const grain = rand(i,j,pattern);
      const crystal = plate((x - 0.6*y + 3*flake)/3.8, (y + 0.45*x + 3*vein + flake)/2.4, pattern);
      const seam = noise2((x + 0.3*y)/7, (y - 0.4*x)/9, pattern+3);
      const hue = (0.7*vein + 1.1*seam + 0.19*crystal.id + 0.12*flake + (white?0.5:0)) * 32;
      const phase = 252*seam + 114*crystal.id + 57*flake + 39*grain + 98*u + 55*v;
      const edgeDark = progress(edge,3.7,8);
      const base = white ? mix(0xffd4b8,0xe2faff,vein) : mix(0x160842,0x02469c,vein);
      const lift = 0.5*z - 0.34*u - 0.81*v;
      const shine = clamp(lift - 0.56,0,1);
      const core = mix(base, white?0xffebfe:0x587aff, (0.8*flake + grain*0.2)*0.5);
      const lit = mix(core, 0xb9f7ff, shine * shine * 1.35);
      bottom[k] = scale(lit, (white?0.82:0.8) + 0.28*z - (1-edgeDark)*0.49 + grain*0.08);
      const facet = clamp((0.63 + 0.4*grain + 0.42*flake - (crystal.gap < 0.09?0.32:0)) * (0.35 + 0.65*edgeDark), 0, 1);
      const gain = white ? Math.round(facet*5) : Math.round(facet*7);
      colour[k] = (gain<<13) | ((hue & 31)<<8) | (phase & 255);
      if (colour[k] === 0xffff) colour[k]--;
    }
  }
  return {W,H,w,h,white,depth,bottom,colour,girdle,letters:makeCuts(w,h)};
}

// All tables above live in flash, including the lamp response of each
// plate orientation. Use whole-byte alpha, 0..255.
const spectrum = new Uint32Array(32*256);
for (let i = 0; i < 32; i++) {
  for (let p = 0; p < 256; p++) {
    const a = Math.abs(p-128)/128, shine = (1-a)*(1-a);
    const c = ramp(fire, ((i + 0.025*p + 30) % 32)/32);
    spectrum[i*256 + p] = ((9+27*shine)<<24) | mix(c,light,shine*shine*0.24);
  }
}
const blackStone = opal(74,66,22,34,false);
const whiteStone = opal(66,56,20,28,true);

function blend(a,b,t) {
  const rb = (a & 0xff00ff)*(256-t) + (b & 0xff00ff)*t;
  const g = (a & 0xff00)*(256-t) + (b & 0xff00)*t;
  return ((rb>>>8)&0xff00ff) | ((g>>>8)&0xff00);
}

const jewellery = new Uint32Array(256);
const column = new Uint32Array(66);
for (let j = 0; j < 256; j++) {
  const a = j*TAU/256;
  const strip = 0.44 + 0.23*cos(3*a) + 0.2*cos(9*a) + 0.23*sin(6*a);
  jewellery[j] = ramp(gold,strip);
}

function mount(g, stone, x, y, label, t, twist) {
  const {W,H,w,h,white,bottom,colour,girdle,depth,letters} = stone;
  const dial = (white ? -1 : 1)*TAU*t;
  const sun = 0.41*sin(dial/6) + 0.29*sin(dial/10) + 0.09*sin(dial);
  const lamp = (60*sun + 29*sin(dial/4) + 120*twist) | 0;
  const phase = (103*sin(dial/8) + 38*sin(dial/5) + 10*sin(dial) + 130*twist) | 0;
  const tilt = twist + 0.073*sin(dial/6) * (1-2*Math.abs(twist)/Math.PI);
  const size = Math.max(0,cos(tilt)), dy = -4*sin(tilt);
  const step = Math.round(65536/Math.max(0.002,size));
  // At grazing incidence the inlay disappears behind the raised girdle.
  // Clear it several liquid-crystal time constants before the change.
  const reveal = Math.round(256*ease.inOutQuad(progress(size,0.25,0.46)));
  const top = (H-h)/2, left = (W-2*w-5)/2 | 0;
  const stroke = white ? 0x200f32 : 0xffffed;
  const side = (j) => ramp(gold,0.55 + 0.3*sin(j*0.24+sun) + 0.18*sin(j*0.78+sun));
  // Vertical strips of a lenticular setting rotating about its two pivots.
  // Bilinear sampling along the foreshortened axis retains the fine rim.
  for (let i=0; i<W; i++) {
    const x0 = x - W/2 + i;
    const edge = depth[i], span = edge * size, wall = Math.abs(dy);
    const lo = y - span - wall, hi = y + span + wall;
    const front = y + dy - span, back = y + dy + span;
    const metal = side(i);
    const d = i-left, a = d < w+2 ? 0 : 1;
    const q = d - a*(w+5);
    const glyph = reveal && q >= -2 && q < w+2 ? letters[label[a]] : null;
    const j0 = Math.max(0, Math.floor(H/2 - edge));
    for (let j=j0; j<H-j0; j++) {
      const k = i*H+j, key = colour[k];
      let c = bottom[k];
      if (key === 0xffff) c = blend(c, jewellery[(girdle[k]+lamp)&255], 134);
      else if (c === 0) c = 0x854925;
      else {
        const flake = spectrum[(key&0x1f00) | ((key+phase) & 255)];
        c = blend(c,flake,(flake>>>24)*(key>>>13));
        if (glyph && j>=top-2 && j<top+h+2) {
          const cut = glyph[(j-top+2)*(w+4) + q+2];
          const ink = ((cut>>8)*reveal)>>8, bevel = (((cut&255)-128)*reveal)>>8;
          const inlay = blend(stroke, flake, white ? (flake>>>24) : 68 - (flake>>>24));
          c = blend(c,inlay,ink);
          if (bevel<0) c = blend(c,0x100822,-bevel*2);
          else if (bevel>0) c = blend(c,light,bevel*2);
        }
      }
      column[j] = c;
    }
    const start = Math.floor(lo), end = Math.ceil(hi);
    let v = ((start + 0.5 - y - dy)*step + (H/2 - 0.5)*65536) | 0;
    const upper = lerp(lo,hi,0.21), lower = lerp(lo,hi,0.76);
    const dark = blend(metal,0x5f2814,130);
    for (let py=start; py<end; py++,v+=step) {
      const row = clamp(v>>16,j0,H-1-j0);
      const next = row < H-1-j0 ? row+1 : row;
      let c = py < upper || py > lower ? dark : metal;
      if (py < back && py+1 > front) {
        const on = blend(column[row],column[next],(v>>8)&255);
        if (py >= front && py+1 <= back) c = on;
        else {
          const alpha = Math.min(py+1,back)-Math.max(py,front);
          c = blend(c,on,alpha*256 | 0);
        }
      }
      const cover = py === start ? py+1-lo : py+1 === end ? hi-py : 1;
      g.put(x0,py,c,cover);
    }
    // One integer texture evaluation per source pixel and one resampled
    // destination span. Charge both even when the stone is nearly edge-on.
    g.cost.shade += H-2*j0;
    g.cost.ramp += end-start;
  }
}

// Bar and claw settings for both pivots. Light here stays in place when
// a stone turns, while the reflection inside the glass slips off the dome.
function hinge(g,x,y) {
  g.gradient(x-3,y-2,6,5,[0x673b22,0xffbd51,light,0xae652b,0x542419]);
  g.fillCircle(x,y,3.6,0x582a1b,AA);
  g.fillCircle(x,y,3.1,0xd78c39,AA);
  g.fillCircle(x-0.5,y-0.45,2.2,0xffd687,AA);
  g.fillCircle(x+0.2,y+0.2,1.6,0x783324,AA);
  g.fillCircle(x-0.7,y-0.8,0.9,light,AA);
}

function glint(g,x,y,r,a) {
  if(a<=0.01 || r<0.1) return;
  g.fillCircle(x,y,r*0.56,0xffc77a,{aa:true,a:a*0.16});
  g.fillCircle(x,y,r*0.24,light,{aa:true,a:a*0.47});
  g.fillPolygon([[x,y-r],[x+0.72,y-0.72],[x+r*0.67,y],[x+0.72,y+0.72],
                 [x,y+r],[x-0.72,y+0.72],[x-r*0.67,y],[x-0.72,y-0.72]],0xffffff,{aa:true,a});
}

// Two reflected strips of the same window. The moving one follows the
// lamp around the upper shoulder, staying well clear of the engraving.
function windowLight(g,stone,x,y,t,twist) {
  const r = stone.W/2 - 7, h = stone.H/2 - 7, az = t*TAU;
  const size = cos(twist), amount = size*size;
  if (amount < 0.01) return;
  const a = -0.46 + 0.21*sin(az/5) + 0.14*cos(az/8) + 0.05*sin(az);
  const centre = y - 4*sin(twist), u = 0.68+0.25*cos(az/3);
  for (let j=0; j<3; j++) {
    const start = j === 0 ? -0.48 : j === 1 ? -0.31 : 0.22;
    const end = j === 0 ? -0.40 : j === 1 ? 0.16 : 0.37;
    const pts = [];
    for (let i=0;i<=4;i++) {
      const q = a + lerp(start,end,i/4);
      pts.push([x + r*sin(q),centre - h*size*cos(q)]);
    }
    g.stroke(pts,j===1 ? 2.8*size : 1.65*size,0xffffff,{aa:true,a:amount*u});
  }
  const p = a+2.98;
  g.thickLine(x+r*sin(p),centre-h*size*cos(p),
              x+r*sin(p+0.23),centre-h*size*cos(p+0.23),
              1.25*size,0xfffde2,{aa:true,a:0.66*amount});
  const k = (1 + cos(az))*0.5;
  glint(g,x + r*sin(a-0.25),centre-h*size*cos(a-0.25),3 + 4.5*k,amount*(0.3+0.69*k));
}

const velvet = new Gfx(160,80);
const stones = [];
function brooch(g, x, y, stone) {
  const r = stone.W/2 + 3.4, h=stone.H/2 + 3.4;
  g.fillEllipse(x+1,y+3,r+1.5,h+1,0x13091d,{aa:true,a:0.5});
  g.fillEllipse(x,y,r+1,h+1,0x130823,AA);
  for(let j=0;j<80;j++) {
    const a = TAU*j/80, b=TAU*(j+1)/80;
    const u = x+r*cos(a), v = y+h*sin(a);
    const z = (0.68 + 0.28*cos(5*a-0.4) + 0.15*cos(7*a));
    g.thickLine(u,v,x+r*cos(b),y+h*sin(b),1.14,ramp(gold,z),AA);
    if(j%4===2) {
      stones.push([u,v]);
      g.fillCircle(u,v,1.55,0x974921,AA);
      g.fillCircle(u-0.25,v-0.25,1.13,ramp(gold,z),AA);
    }
  }
  hinge(g,x-stone.W/2,y);
  hinge(g,x+stone.W/2,y);
}

// The chain lies on the velvet. Paint this once to a RGB565 backing plate.
velvet.coarse((x,y) => {
  const n = noise2(x/30,y/17,19);
  return mix(0x0b0820,0x52213c,0.24+n*0.44+0.24*sin(x*0.07+y*0.19));
});
for(let i=0;i<34;i++) {
  const x = -8 + i*5.45, y=43-0.41*(x-80) + 5*sin(x*TAU/82);
  velvet.ring(x,y+1,3,4.9,0x250d21,AA);
  velvet.ring(x,y,3.2,4.6,ramp(gold,0.59 + 0.23*cos(i*2.83)),AA);
  velvet.arc(x,y,3.2,4.4,-1,0.23,ramp(gold,0.89 + 0.21*sin(i)),AA);
}
brooch(velvet,42,36,blackStone);
brooch(velvet,120,46,whiteStone);

// Hinged petals spread on the hour. At the zenith each one catches a
// different band from the spectrum of the opal set between them.
function aureole(g, stone, x, y, time, b, frost) {
  const a = Math.abs(b);
  if (a>=1.35) return;
  const p = 1 - ease.inOutQuad(progress(a,0.15,1.35));
  const phase = time*TAU/10 + 1.6*(1-ease.inOutQuad(progress(b,-2.5,2.5)));
  // At midnight the mount opens into a six-pointed, icy star.
  const rays = frost ? 12 : 14;
  for (let i=0;i<rays;i++) {
    const angle = TAU*i/rays + phase, sn = sin(angle), cs = cos(angle);
    const r = 4 + p*(stone.W*0.404 - (i%2)*(frost?10:5));
    const u = x + cs*r, v = y + sn*r;
    const w = (i%2?2.2:3.3)*p;
    const end = x + cs*r*0.65, top = y + sn*r*0.65;
    const edge = [x + cs*r*0.15,y + sn*r*0.15];
    g.fillPolygon([edge,[end+sn*w,top-cs*w],[u,v],[end-sn*w,top+cs*w]],
                    frost ? 0xe0ffff : ramp(gold,0.69+0.26*sin(5*angle)),{a:p,aa:true});
    g.fillPolygon([edge,[end+sn*w*0.76,top-cs*w*0.76],[u,v]],
                    fire[frost ? i%4 : i%fire.length],{a:p*0.95,aa:true});
    if(frost && i%2===0) for(const d of [-1,1]) {
      g.thickLine(end,top,end+cs*5+d*sn*5,top+sn*5-d*cs*5,1.36,0x83faff,{a:p,aa:true});
    }
    g.fillCircle(u,v,1.35*p,light,{a:p,aa:true});
  }
  g.fillCircle(x,y,6*p,gold[2],AA);
  g.fillCircle(x,y,4.5*p,light,AA);
}

function swivel(b, duration) {
  const q = progress(b,-duration,duration);
  return Math.PI*(ease.inOutQuad(q) - Number(q>=0.5));
}

export default {
  name:'Double Fire',
  blurb:'Black opal hours, milk opal minutes. Each swivel tips edge-on to change the engraving. Gold flowers open beneath both stones on the hour.',
  fps:60,
  frame(g,ctx) {
    ctx.lcd.backlight(1 - 0.63*ctx.night);
    const f = ctx.fields, s = f.sec, b = s<30 ? s : s-60;
    const t = 60*(f.m%2)+s;
    const hour = b<0 ? f.m===59 : f.m===0;
    const slow = hour ? -swivel(b,1.38) : 0, fast = swivel(b,1.04);
    g.draw(velvet,0,0);
    if(hour) {
      const midnight = b<0 ? f.h===23 : f.h===0;
      aureole(g,blackStone,42,36,t,b,midnight);
      aureole(g,whiteStone,120,46,-t,b,midnight);
    }
    mount(g,blackStone,42,36,f.hh,t,slow);
    mount(g,whiteStone,120,46,f.mm,t,fast);
    windowLight(g,blackStone,42,36,t,slow);
    windowLight(g,whiteStone,120,46,-t+0.5,fast);
    for (let i=0;i<stones.length;i++) {
      const [x,y] = stones[i];
      const ray = 0.5+0.5*cos(i*TAU/20 + (i<20 ? 1 : -1)*t*TAU/5);
      if(ray>0.85) glint(g,x,y,4.1,progress(ray,0.85,1));
    }
    if(hour && Math.abs(b)<0.66) {
      const k = 1 - ease.inOutQuad(Math.abs(b)/0.66);
      glint(g,42,36,17*k,k);
      glint(g,120,46,14*k,k);
    }
  },
};
