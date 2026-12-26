// Coppa Marina
// The shop window faces the bay. In front, a huge two-flavour coupe, the
// time scooped into the ice and filled with dark cherry syrup. The soft
// striations are baked into the ice, leaving the frame budget for the sea,
// the folding valance, the melt and a polished serving spoon.
//
// All baked art below is original and can be stored as RGB565 in flash.
// Transparent gaps use a colour absent from both food and syrup palettes.
import { Gfx, TAU, clamp, sin, cos, ease, mix, noise2, rand, progress } from '../js/kit.js';

const KEY = 0x00faff, CREAM = 0xfff3cb, CHERRY = 0xa81042, TEAL = 0x0f4c60;
const TA = { aa: true };

// Pen paths in spoon coordinates. After the starting point each tuple gives
// a quadratic control, an end and the ending pressure. A diagonal pull
// on the downstroke gives the plump, slightly tilted signwriting.
const cuts = [
  [[6,0,2], [11,0,11,9,2.6], [11,19,5.5,19,1.9], [0,19,0,10,2.65], [0,0,6,0,2]],
  [[0,5,1.7], [4,3,6,0,2.15], [7,9,6,18.8,2.65], null, [1,19,1.7], [6,18.5,10.5,19,1.8]],
  [[0,5,2.4], [-0.5,0,6,0,2], [11,0,11,4.8,2.6], [11,9,5,13,2.1], [1,16,0,19,1.9], [4,18,8,19,2.4], [10,19.5,11.5,17.6,1.7]],
  [[0.3,3,2.1], [2,0,6,0,2], [11,0,11,4,2.55], [11,8,4.8,9,1.9], [11.8,9,11,14,2.6], [11,19,5,19,2], [1,19,0,16,2.35]],
  [[7,0,2.2], [3.5,6,0,12,2], [6,12.7,12.5,12,1.7], null, [9.5,6,2.1], [9.6,13,9,19,2.55]],
  [[10.9,0,2.1], [7,0.9,1.3,0,2.15], [1.2,4,0.6,9,1.85], [4,7,6,7.6,1.85], [11,7.6,11,13,2.7], [11,19,5,19,2], [1,19,0,16.5,2.35]],
  [[10,0,2], [0.2,1,0.2,12,2.55], [0.2,19,6,19,2], [11,19,11,13.6,2.5], [11,8.5,6,8.5,1.9], [2.5,8.5,0.8,12,1.95]],
  [[0,3.6,1.9], [0,0.5,2,0,2.2], [6,0.8,11.5,0,2.2], [4,10,3.6,19,2.65]],
  [[5.5,9,2], [0.3,7.6,0.5,4.4,2.35], [0.7,0,5.6,0,1.95], [10.8,0,10.5,4.3,2.3], [10.3,7.8,5.5,9,2], [0.2,10.7,0,14.4,2.5], [0,19,5.5,19,2], [11,19,11,14.4,2.5], [11,11,5.5,9,2]],
  [[0.8,19,2], [10.8,18,10.8,7,2.55], [10.8,0,5,0,2], [0,0,0,5.4,2.5], [0,10.5,5,10.5,1.9], [8.5,10.5,10.2,7,1.95]],
];

function syrup(path) {
  const s = new Gfx(21, 28).clear(KEY), dots = [];
  const sub = new Gfx(42,56).clear(KEY), transparent = sub.buf[0];
  let p;
  for (const q of path) {
    if (!q || !p) { p = q; continue; }
    for (let i = 0; i <= 18; i++) {
      const a = i / 18, b = 1 - a;
      const x = b*b*p[0] + 2*a*b*q[0] + a*a*q[2];
      const y = b*b*p[1] + 2*a*b*q[1] + a*a*q[3];
      dots.push([4.9+x+(9.5-y)*0.145, 4+y, p[2]*b+q[4]*a]);
    }
    p = q.slice(2);
  }
  // Pale lower lip, deep cut, syrup and the glint on the curved meniscus.
  for (const [dx,dy,dr,c] of [[0,1.25,0.36,0xfff8cd], [0,0,0.25,0x490f25], [0.08,0.45,-0.72,0x821736]])
    for (const [x,y,r] of dots) sub.fillCircle(2*(x+dx), 2*(y+dy), 2*(r+dr), c);
  for (const [x,y,r] of dots.filter((_, i) => i===6 || i===30))
    sub.fillEllipse(2*x-r*0.6, 2*y-0.85, 1.95, 1.2, 0xe37064);
  // Downsample only painted samples to avoid colour fringing on the edge.
  // A precompiled character occupies 1,176 bytes.
  for (let y=0; y<28; y++) for (let x=0; x<21; x++) {
    let c = 0, count = 0;
    for (let i=0; i<4; i++) {
      const u = 2*x+(i&1), v = 2*y+(i>>1);
      if (sub.buf[v*42+u]===transparent) continue;
      count++;
      c = mix(c,sub.get(u,v),1/count);
    }
    if (count>=2) s.pixel(x,y,c);
  }
  return s;
}
const letters = cuts.map(syrup);

// A rolled scoop has parallel scrapes, a rough ruffle along the lower rim
// and a translucent edge. Keep the central face bright for the lettering.
function gelato([base, shade], seed) {
  const s = new Gfx(66, 52).clear(KEY);
  for (let j = 0; j < 52; j++) for (let i = 0; i < 66; i++) {
    const x = (i-32.5)/30, y = (j-25)/23;
    const flake = noise2(i/2.5,j/3,seed)-0.5;
    const curl = (j+0.38*i + 10*x*x + 1.8*flake)/5;
    const rim = y>0.35 ? 0.04 + 0.058*sin(i*0.66+seed) : 0;
    const radius = x*x+y*y;
    if (radius > 1 + 0.12*flake + rim + 0.03*sin(curl*TAU)) continue;
    let tone = 0.36*y + 0.14*x + 0.46*radius + 0.075*flake;
    tone += (0.36*radius+0.08)*noise2(i/11,curl*2.4,seed+1) - 0.15;
    tone += (sin(curl*TAU) * 0.13 + (rand(i,j,seed)-0.5)*0.12)*radius;
    s.pixel(i,j,tone > 0 ? mix(base,shade,tone) : mix(base,0xfff8d8,-tone*1.4));
  }
  for (let i = 0; i < 12; i++) {
    const x = 7 + 4.75*i, y = 42 - (x-34)*(x-34)*0.015 + rand(i,seed)*3;
    const w = 2.7 + rand(seed,i)*2.2;
    s.fillCircle(x,y,w,mix(base,shade,0.68));
    s.fillEllipse(x-0.4,y-1,w-0.25,2.7,mix(base,shade,0.32));
    s.fillEllipse(x-1,y-2,w*0.42,1.1,base);
  }
  for (const [x,y,w] of [[11,17,2],[15,13,3],[17,11,3],[20,9,1],[27,6,3],[44,8,2],[55,17,1]]) {
    s.fillEllipse(x,y,w,1.1,0xfffbe5,{a:0.9});
  }
  return s;
}
const scoops = [
  [0xffdf86,0xdd742a], [0xd0ee8c,0x47915c], [0xffe6b7,0xbd6354],
  [0xffacb5,0xbf385b], [0xe6bef7,0x8548aa], [0x8cf0cf,0x239980], [0xffba8e,0xd75253],
  [0xc5704d,0x692339],
].map(gelato);

function serving(g, x, y, flavor, number) {
  g.draw(scoops[flavor],x-33,y-25,{key:KEY});
  g.draw(letters[number[0]],x-20,y-14,{key:KEY});
  g.draw(letters[number[1]],x-1,y-14,{key:KEY});
}

function coast(g, t, n) {
  const sky = mix(0x41b2ca,0x11234c,n), horizon = mix(0xffedab,0x584374,n);
  g.gradient(0,0,160,41,[sky,horizon]);
  const sea = mix(0x097998,0x1c2757,n);
  g.gradient(0,40,160,28,[mix(0x44c8c7,0x3b457b,n),sea,TEAL]);
  g.fillCircle(146,23,6,mix(0xffefb7,0xffdf9a,n),TA);
  for (const side of [0,1]) {
    const flip = x => side ? 160-x : x;
    const hill = mix(0x346784,0x172852,n);
    g.fillPolygon([[flip(0),20+side*8],[flip(10),29],[flip(32),34],[flip(47),41],[flip(0),42]],hill);
    for (let k = 0; k < 7; k++) {
      const x = flip(k*5+3), y = 28 + k*1.65+rand(k,side)*5;
      g.fillRect(x-3,y,6,42-y,mix(k%2 ? 0xeac093 : 0xf39570,hill,0.33+n*0.57));
      g.hline(x-3,y,6,0x974654);
      g.fillRect(x-1,y+2,2,2,mix(TEAL,0xffd26b,n));
    }
    // Small cypresses beyond the houses.
    for (let k = 0; k < 2; k++)
      g.fillEllipse(flip(3+k*4),34+k*2,1.9,8-k*2,mix(0x15555b,0x18213f,n));
  }
  for (let k = 0; k < 32; k++) {
    const x = (184*rand(k,81) + t*(4+k%5))%184 - 12;
    const y = 42+18*rand(9,k)+0.7*sin(k+t*TAU/3);
    g.hline(x,y,2+k%8,mix(0x89e4d8,0xe7b57a,n),{a:0.3+0.3*sin(k+t*TAU/4)});
  }
  // Tiny lateen rig shuttles between the two panes of open sea.
  for (let k = 0; k < 2; k++) {
    const x = (t*8+106*k+25)%200-20, y = 48+6*k+0.6*sin(t*TAU/3);
    g.fillPolygon([[x-9,y],[x+8,y],[x+5,y+3],[x-6,y+3]],TEAL);
    g.fillPolygon([[x-7,y-1],[x+1,y-12],[x+1,y-1]],mix(CREAM,0xe09f77,n),TA);
    g.fillPolygon([[x+3,y-9],[x+7,y-1],[x+3,y-1]],0xe7674c,TA);
    g.hline(x-5,y+4,10,0xfddba2,{a:0.63});
  }
  g.gradient(0,65,160,15,[mix(0xe7b78e,0x803952,n),mix(0x9e454b,0x3a2041,n)]);
  g.hline(0,66,160,0xffdaac,{a:0.47});
  g.fillEllipse(79,78,66,6,0x4a1933,{a:0.65});
}

// A fan of embossed wafer. The short diagonals are its little pressed diamonds.
function wafer(g) {
  g.fillPolygon([[5,26],[19,14],[34,16],[50,49],[31,53]],0xa5442a,TA);
  g.fillPolygon([[5,25],[19,14],[32,14],[47,46],[31,50]],0xf6ac43,TA);
  g.stroke([[6,25],[19,14],[31,14]],2.2,0xffdf89,TA);
  for (let k=0; k<4; k++) {
    g.line(9+6*k,25-3*k,32+3*k,47-3*k,0xc67030);
    g.line(11+5*k,29+5*k,31+3*k,16+6*k,0xc67030);
    g.line(11+5*k,30+5*k,31+3*k,17+6*k,0xffd971);
  }
}

// Frosted glass foot and radiating, fluted bowl. All lines converge at
// the stem. Small travelling reflections catch the moving water beyond.
function dish(g,t) {
  g.fillEllipse(80,79,28,2.5,0x85c8cc);
  g.fillEllipse(80,78,24,1.6,0xfdfcdc);
  g.fillRect(73,70,14,8,0x2b868f);
  g.fillRect(75,70,5,8,0xa2e8da);
  g.fillRoundRect(25,55,110,6,3,0xef935f,TA);
  const edge = i => 25+110*progress(i,0,12);
  for (let i=0; i<12; i++) {
    const u = edge(i), v = edge(i+1);
    const hue = (i%2 ? 0x3a9da9 : 0x80cfca);
    const c = mix(hue,CREAM,0.16+0.15*cos(t*TAU/5-i));
    const seg = (x,y) => [80+(x-80)*(y ? 0.28 : 1),y ? 74 : 59];
    g.fillPolygon([seg(u,0),seg(v,0),seg(v,1),seg(u,1)],c);
    g.line(u,59,80+(u-80)*0.28,73,i%3 ? 0x267c90 : 0xf1ffdc);
  }
  g.fillEllipse(80,73,16,2.6,0x1d687f);
  g.fillEllipse(80,72.2,16,1.7,0x89dace);
  g.fillRoundRect(21,54,118,7,3.5,0x155a70,TA);
  g.fillRoundRect(21,54,118,4,2,0xb9eada,TA);
  g.fillRoundRect(22,54,116,1.8,0.9,0xfff1c6,TA);
  for (const [x,l] of [[25,7],[34,3],[82,7],[106,20]]) g.hline(x,59,l,0x6ecdd0);
  const a = (t%6)/6;
  const x = 129-96*a;
  const glint = sin(TAU*0.5*a)**2;
  g.thickLine(x,53,x-4,60,1.85,0xffffff,{ aa:true, a:glint });
  g.thickLine(x+2,56,x-5,56,1.4,0xffffff,{ aa:true, a:glint });
}

// The minute scoop travels on a spoon. At both ends of its flight the
// engraved pair clears the frame while still together, above the valance.
function spoon(g,x,y,reach) {
  const a = x+reach, b = y+reach*0.1, end = a+58;
  g.thickLine(a+18,b+11,end,b-22,7,0x33415d,TA);
  g.thickLine(a+18,b+10,end,b-23,5,0x80b4be,TA);
  g.thickLine(a+18,b+8.5,end,b-24.5,1.6,0xf8fce4,TA);
  g.fillEllipse(a,b+15,31,8,0x233955,TA);
  g.fillEllipse(a,b+14,31,7,0x7abcca,TA);
  g.fillEllipse(a-1,b+13,29,6,0xf3ffdd,TA);
  g.fillEllipse(a-2,b+12,26,5.4,0x4d6681,TA);
}

function fruit(g,t) {
  const x = 81 + 0.45*sin(t*TAU/4), y = 22;
  g.fillEllipse(82,28,8,2.8,0x933648);
  g.fillCircle(x,y,7.3,0x8c1638,TA);
  g.fillCircle(x-0.7,y-1,6.2,0xff3143,TA);
  g.fillEllipse(x-3,y-3,2,1.25,0xffd5a2,TA);
  const breeze = sin(t*TAU/4);
  g.stroke([[x,y-4],[x+5,13],[x+13,12+breeze]],1.55,0x224b37,TA);
  g.fillPolygon([[88,13],[93,10+breeze],[104,14+breeze],[99,17],[94,17]],0x257441,TA);
  g.line(89,13,99,14+breeze,0xc0d663);
}

function melt(g,u,x,c,attach=1) {
  if (attach<=0) return;
  const h = (3+10*ease.inQuad(progress(u,0,0.79))-10*ease.outQuad(progress(u,0.81,1)))*attach;
  g.fillRoundRect(x-3,51,7,h+3,3,c,TA);
  g.fillEllipse(x+0.5,52+h,3.5,3.8,c,TA);
  g.fillEllipse(x,51+h,1.35,1.75,CREAM,TA);
  if (u>0.8) {
    const v = (u-0.8)*5;
    g.fillEllipse(x+0.5,65+36*v*v,2.35,3.6,c,TA);
  }
}

function blind(g,t,close) {
  const base = 6+close*77, wave = k => 1.25*sin(t*TAU/5+k*0.6)+0.75*sin(t*TAU/3+k*0.23);
  const d = 1.4*sin(t*TAU/4);
  for (let k=-1; k<=10; k++) {
    const x = 16*k+d, y = base+wave(k);
    const c = k%2 ? CREAM : 0xed4442;
    g.fillEllipse(x+8,y+2,8.3,5,mix(c,0x321739,0.45),TA);
    g.fillEllipse(x+8,y,8.3,5.5,c,TA);
    g.fillRect(x,y-4,16,4,c);
    if (close>0) g.fillRect(x,0,16,y-3,c);
  }
  for (let k=-1;k<=10;k++) {
    const x = 16*k+d, v = 80 + (16*k-80)*0.9;
    const y = base-2+wave(k);
    g.fillPolygon([[v,0],[v+14.9,0],[x+16.4,y+wave(k+1)-wave(k)],[x,y]],k%2 ? 0xffe5ac : 0xd73540);
    g.line(x,y,x+15,base-2+wave(k+1),k%2 ? 0xffffff : 0xff9862);
  }
  if (close<=0.10) return;
  // Painted shop seal on the blind, only visible when fully unfurled.
  const y = base-43;
  g.fillCircle(80,y,28,CHERRY,TA);
  g.fillCircle(80,y,26,CREAM,TA);
  g.fillCircle(80,y,23.5,TEAL,TA);
  for (let k=0;k<14;k++) {
    const a = k*TAU/14;
    g.thickLine(80+17*cos(a),y+17*sin(a),80+20.5*cos(a),y+20.5*sin(a),1.5,0xffcd60,TA);
  }
  g.fillPolygon([[70,y-2],[90,y-2],[80,y+17]],0xffb855,TA);
  g.fillCircle(80,y-7,9,0xffc1ba,TA);
  for(let x=71;x<=89;x+=6) g.fillCircle(x,y-2,3.7,0xffc1ba,TA);
  g.fillCircle(81,y-16,3.6,0xe7313c,TA);
  g.fillEllipse(77,y-10,2.8,1.35,CREAM,TA);
}

export default {
  name: 'Coppa Marina',
  blurb: 'Read hours in the left scoop and minutes in the right. A silver spoon trades flavours each minute, and the striped blind rolls down for a fresh sundae on the hour.',
  fps: 30,
  frame(g,ctx) {
    const { fields: f, night: n } = ctx;
    ctx.lcd.backlight(1-0.64*n);
    const t = f.m*60+f.sec; // all continuous periods divide one hour
    const d = f.sec>30 ? f.sec-60 : f.sec;
    const hour = d<0 ? f.m===59 : f.m===0;
    const close = hour ? ease.inOutCubic(progress(d,-1.6,-0.16))*(1-ease.inOutCubic(progress(d,0.16,1.65))) : 0;
    // The scoop recoils by just three pixels as it meets the glass.
    const lift = hour ? 0 : d<0 ? ease.inQuad(progress(d,-1.04,-0.07))
      : 1-ease.inOutQuad(progress(d,0.05,1.02)) + 0.042*sin(TAU*0.5*progress(d,1.02,1.32));
    const reach = hour ? 1 : d<0 ? 1-ease.inOutQuad(progress(d,-2.2,-1.03))
      : ease.inOutQuad(progress(d,1.32,2.42));
    const x = 106+lift*17, y = 40-lift*78; // complete clearance by :59.93
    const h = f.h%3, m = 3+(f.m+f.h)%4;
    coast(g,t,n);
    wafer(g);
    g.fillEllipse(80,54,58,10,0x16516b,TA);
    g.fillEllipse(80,53,55,8,0xe8ffe1,TA);
    g.fillEllipse(80,53,52,7,TEAL,TA);
    g.draw(scoops[7],47,17,{key:KEY});
    serving(g,52,34,h,f.hh);
    fruit(g,t);
    if (reach<1) spoon(g,x,y,88*reach);
    serving(g,x,y,m,f.mm);
    dish(g,t);
    melt(g,(t%8)/8,46,[0xffc258,0xabd964,0xffc393][h]);
    const meltTime = progress(f.sec,1.2,59)*8;
    melt(g,meltTime%1,113,[0xf67e9c,0xd595ed,0x58dcba,0xff946d][m-3],
      progress(f.sec,1.2,1.5)*progress(f.sec,59,58.8));
    blind(g,t,close);
  },
};
