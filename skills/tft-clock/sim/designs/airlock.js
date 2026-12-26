// Airlock. The hour in a deep-sea diver's brass bonnet, the minutes
// on two pressure doors. A crab's pincer works the handle to admit
// a different reef fish every minute. On the hour the diver peeks out.
//
// Copper, lobster red and verdigris against the blue-green water. Flat,
// hard-edged enamel and brass plates live in flash. The finer moving
// parts of the mechanism and the bubbles get soft edges.

import { Gfx, mix, sin, cos, TAU, rand, progress, ease, clamp, lerp } from '../js/kit.js';

const ink = 0x101125, shadow = 0x0d3540, steel = 0x21616b, blue = 0x6bae9f;
const frost = 0x9ed7bd, white = 0xfff7d9, red = 0xff4939, wine = 0x9c283e;
const gold = 0xffc055, ice = 0x63f6ff, teal = 0x255966;
const bronze = 0x8e4025, amber = 0xe47e2a;
const aa = { aa: true };
const smooth = (v, a, b) => ease.inOutQuad(progress(v, a, b));

function cutBox(g, x, y, w, h, r, c) {
  g.fillPolygon([[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]],c);
}

// Hull stencil. A 17 x 25 punch with square counters, large chamfers and
// bridges across the closed bowls. Store the die as runs, so each scanline
// can catch its own reflection even as a leaf recedes into the jamb.
const punches = [
  [[4,0, 13,0, 17,4, 17,12, 12,12, 12,5, 5,5, 5,12, 0,12, 0,4],
   [0,13, 5,13, 5,20, 12,20, 12,13, 17,13, 17,21, 13,25, 4,25, 0,21]],
  [[1,6, 8,0, 12,0, 12,20, 16,20, 16,25, 2,25, 2,20, 7,20, 7,7, 1,12]],
  [[0,4, 4,0, 13,0, 17,4, 17,11, 13,15, 5,17, 5,20, 17,20, 17,25, 0,25, 0,16, 4,12, 12,10, 12,5, 5,5, 5,8, 0,8]],
  [[0,0, 13,0, 17,4, 17,10, 14,12, 17,15, 17,21, 13,25, 0,25, 0,20, 12,20, 12,15, 5,15, 5,10, 12,10, 12,5, 0,5]],
  [[6,0, 11,0, 5,14, 9,14, 9,19, 0,19, 0,14],
   [10,7, 15,7, 15,14, 17,14, 17,19, 15,19, 15,25, 10,25]],
  [[0,0, 17,0, 17,5, 5,5, 5,10, 13,10, 17,14, 17,21, 13,25, 0,25, 0,20, 12,20, 12,15, 0,15]],
  [[0,7, 7,0, 15,0, 15,5, 9,5, 5,9, 5,20, 8,20, 8,25, 4,25, 0,21],
   [5,10, 13,10, 17,14, 17,21, 13,25, 9,25, 9,20, 12,20, 12,15, 5,15]],
  [[0,0, 17,0, 17,6, 9,25, 3,25, 12,5, 5,5, 5,9, 0,9]],
  [[4,0, 8,0, 8,5, 5,5, 5,10, 12,10, 12,5, 9,5, 9,0, 13,0, 17,4, 17,10, 14,12, 17,15, 17,21, 13,25, 9,25, 9,20, 12,20, 12,15, 5,15, 5,20, 8,20, 8,25, 4,25, 0,21, 0,15, 3,12, 0,10, 0,4]],
  [[4,0, 8,0, 8,5, 5,5, 5,10, 12,10, 12,15, 4,15, 0,11, 0,4],
   [9,0, 13,0, 17,4, 17,18, 10,25, 2,25, 2,20, 8,20, 12,16, 12,5, 9,5]],
].map(parts => {
  const die = new Gfx(17,25), rows = [];
  for (const strip of parts) {
    const p = [];
    for (let i=0; i<strip.length; i+=2) p.push([strip[i],strip[i+1]]);
    die.fillPolygon(p,white);
  }
  for (let y=0; y<25; y++) {
    const spans = [];
    for (let x=0; x<17;) {
      if (!die.get(x,y)) { x++; continue; }
      const l = x;
      while (die.get(x,y)) x++;
      spans.push(l,x);
    }
    rows.push(spans);
  }
  return rows;
});

function stencil(g, d, x, y, zoom, sweep, foil) {
  const rows = punches[d];
  const h = Math.round(25*zoom), left = Math.round(x - 8.5*zoom), top = Math.round(y - h/2);
  for (let j=0; j<h; j++) {
    const k = ((j+0.5)*25/h)|0, spans = rows[k];
    const glint = clamp(1-Math.abs(sweep-k)/6,0,1);
    const c = foil ? mix(0xffbd39,0xfffdd0,0.32+glint*0.68) : mix(0x54e5ff,0xf0ffed,0.35+glint*0.65);
    for (let i=0; i<spans.length; i+=2) {
      const l = Math.round(spans[i]*zoom), r = Math.round(spans[i+1]*zoom);
      g.hline(left+l,top+j,r-l,c);
    }
  }
}

function hullArt() {
  const g = new Gfx(160,80);
  g.gradient(0,0,160,80,[0x47c9bf,0x096881,0x133960,0x081632]);
  // Outer hull of the undersea habitat. Pressure pipe and handwheel.
  g.fillPolygon([[99,80],[101,30],[126,8],[160,2],[160,80]],ink);
  g.fillPolygon([[105,39],[106,26],[128,10],[160,4],[160,36]],steel);
  g.fillRoundRect(117,6,49,11,5,ink).fillRoundRect(119,7,46,9,4,bronze);
  g.hline(123,8,37,gold).hline(122,10,38,amber);
  for (const x of [125,131,149,154]) g.vline(x,7,9,ink).vline(x+1,7,9,amber);
  cutBox(g,94,15,73,70,15,ink);
  cutBox(g,95,16,72,69,14,frost);
  cutBox(g,96,18,72,69,14,steel);
  cutBox(g,99,21,66,58,12,shadow);
  cutBox(g,101,23,59,51,8,bronze);
  cutBox(g,102,24,57,48,7,amber);
  cutBox(g,103,25,55,46,6,ink);
  g.fillRect(104,27,52,42,ink);
  for (const y of [20,75]) {
    for (let k=0; k<6; k++) {
      const x=110+8*k;
      g.fillCircle(x,y,2,shadow).fillCircle(x,y-1,1.6,blue).pixel(x-1,y-2,white);
    }
  }
  for (const x of [98,157]) for (let j=0; j<3; j++) {
    cutBox(g,x-2,32+j*12,6,10,1,ink);
    g.fillRect(x-1,33+j*12,4,7,bronze).hline(x-1,33+j*12,4,white).vline(x,34+j*12,6,amber);
  }
  return g;
}

function helmetArt() {
  const g = new Gfx(80,67);
  // Ribbed hose from the back of the bonnet to the air supply.
  g.thickLine(8,37,8,70,15,ink);
  g.thickLine(8,37,8,70,12,bronze);
  g.vline(5,46,21,amber);
  for (let y=45;y<66;y+=4) g.hline(2,y,12,ink).hline(2,y+1,12,gold);
  // Hammered copper, green verdigris and a band of tinned highlights.
  g.fillEllipse(39,33,36,31,ink);
  g.fillEllipse(39,33,35,30,bronze);
  g.fillEllipse(41,30,32,27,amber);
  g.fillEllipse(40,28,29,24,gold);
  g.fillEllipse(43,34,27,26,bronze);
  // The crest, air fitting and hinged top catch.
  cutBox(g,28,0,24,10,3,ink);
  cutBox(g,29,1,22,9,2,bronze);
  g.fillRect(31,1,18,3,amber).hline(33,1,12,white);
  for (const x of [33,38,43]) g.fillRect(x,5,3,3,ink);
  g.fillPolygon([[8,24],[10,13],[19,8],[22,12],[16,22]],ink);
  g.fillPolygon([[10,22],[11,14],[18,10],[20,12],[15,21]],amber);
  for (let i=0;i<3;i++) g.line(11+2*i,14-i,15+i,17-i,bronze);
  // A thick bolted flange. The two sides are distinct metals.
  g.fillRoundRect(11,7,64,50,22,ink);
  g.fillRoundRect(12,8,62,48,21,gold);
  g.fillRoundRect(13,10,60,46,20,amber);
  g.fillRoundRect(14,11,58,44,18,bronze);
  g.fillRoundRect(16,12,54,40,16,ink);
  g.fillRoundRect(17,13,52,38,15,steel);
  g.fillRoundRect(18,14,50,36,14,ink);
  for (const [x,y] of [[22,14],[31,11],[42,10],[54,11],[64,15],[70,23],[71,32],
    [70,41],[64,48],[55,53],[44,54],[32,53],[23,50],[18,44],[18,21]]) {
    g.fillCircle(x,y,2,ink).fillCircle(x,y-0.5,1.5,gold).pixel(x-1,y-2,white);
  }
  // Port-side grill and check valve.
  g.fillEllipse(9,32,9,15,ink);
  g.fillEllipse(9,32,8,14,gold);
  g.fillEllipse(9,32,7,12,bronze);
  g.fillEllipse(9,32,5,10,ink);
  g.fillEllipse(9,32,4,9,teal);
  for (let y=26;y<=38;y+=4) g.hline(4,y,10,ink).hline(4,y+1,10,amber);
  g.vline(9,22,20,amber);
  cutBox(g,33,55,20,7,2,ink);
  g.fillRect(34,56,18,4,amber).hline(34,56,18,gold);
  for (let x=36;x<51;x+=3) g.vline(x,56,4,bronze);
  return g;
}

const hull = hullArt(), helmet = helmetArt();

function bubble(g, x, y, r, a) {
  g.ring(x,y,r-0.65,r,0x89ffff,{aa:true,a:0.72*a});
  g.fillCircle(x-0.32*r,y-0.54*r,0.7,white,{aa:true,a});
}

function water(g, t, tide) {
  g.draw(hull,0,0);
  // Shafts of light refracted by the surface.
  for (let i=0;i<4;i++) {
    const x=16+i*32+10*sin(TAU*t/10+i);
    g.fillPolygon([[x,0],[x+5,0],[x-25,80],[x-58,80]],0xa8fbed,{a:0.15+0.05*cos(t*TAU/3+i)});
  }
  // A school crosses the view behind the diver.
  for (let i=0;i<5;i++) {
    const x=115-((180+t*12+i*13)%180), y=7+4*sin(t*TAU/5+i)+i*2;
    if (x<0 || x>102) continue;
    const ry=2+cos(t*TAU*2+i);
    g.fillEllipse(x,y,4.5,2,steel).fillPolygon([[x+2,y],[x+7,y-ry],[x+7,y+ry]],steel);
    g.pixel(x-2,y,0xa0ebce);
  }
  // The regular exhalations become a rush as the lock opens.
  for (let i=0;i<18;i++) {
    const u=(t*(0.25+(i%2)*0.15)+rand(i,41))%1;
    const x=76+rand(i,75)*16+3*sin(TAU*u+i);
    const r=0.8+rand(i,9)*1.9;
    bubble(g,x,80-86*u,r,0.85);
  }
  // Anemone fronds rooted at the hull.
  for (let j=0;j<6;j++) {
    const x=88+j*3;
    const dx=3*sin(t*TAU/4+j);
    g.stroke([[x,80],[x+dx,74],[x-2+dx,64+5*sin(j)]],3,j%2?0x138577:0x125061);
  }
  // Brass handwheel, driven while the doors move.
  const wx=143, wy=10;
  g.fillCircle(wx,wy,9,ink).ring(wx,wy,5,8,red);
  for (let i=0;i<3;i++) {
    const a=i*TAU/3+5*tide;
    g.thickLine(wx,wy,wx+7*cos(a),wy+7*sin(a),2.2,red,aa);
  }
  g.fillCircle(wx,wy,2.5,gold);
}

function fish(g, x, y, skin, shift, variant, midnight) {
  const dim=mix(skin,0x75202c,0.52);
  const flap=3.5*sin(TAU*shift*2);
  // The visitor is seen in profile, with a big forked tail.
  g.fillPolygon([[x+7,y],[x+20,y-10+flap],[x+18,y],[x+21,y+10+flap]],dim);
  g.fillPolygon([[x+11,y],[x+19,y-7+flap],[x+17,y],[x+19,y+8+flap]],skin);
  g.fillPolygon([[x-9,y-6],[x+1,y-15],[x+8,y-13],[x+6,y-6]],dim);
  g.fillPolygon([[x-6,y+5],[x+8,y+6],[x+4+flap,y+15]],dim);
  g.fillEllipse(x-2,y,15,11,dim);
  g.fillEllipse(x-3,y-1,14,10,skin);
  if (variant&1) {
    for (const i of [0,1]) g.fillEllipse(x+2+i*6,y,1.8,10-i*2,white);
  } else {
    for (let k=0;k<5;k++) g.fillCircle(x+4*cos(k*2.1)+4,y+6*sin(k*2.1),1.6,white);
  }
  g.fillEllipse(x-10,y+2,6,5,skin);
  g.fillEllipse(x-10,y+3,5,1.4,dim);
  g.fillCircle(x-9,y-3,5.2,white);
  g.fillCircle(x-10,y-3,3.6,ink);
  g.fillCircle(x-11,y-4,1.3,white);
  g.fillPolygon([[x-3,y+1],[x+6,y+1+flap],[x+1,y+6],[x-3,y+4]],dim);
  if (midnight) {
    for (const dx of [-2,2]) g.fillCircle(x-18+dx,y-10,2.6,red);
    g.fillPolygon([[x-23,y-10],[x-13,y-10],[x-18,y-4]],red);
  }
}

function crab(g, x, y, shift) {
  // The bonnet hides a crab operating the lock.
  for (const s of [-1,1]) {
    for (let i=0;i<3;i++) {
      const ey=y+2+5*i;
      g.stroke([[x+s*8,ey],[x+s*15,ey-3],[x+s*18,ey+2+2*sin(i+shift*8)]],2.8,red,aa);
    }
  }
  g.fillEllipse(x,y+4,14,10,wine).fillEllipse(x,y+2,14,9,red);
  g.fillEllipse(x,y+7,9,4,0xff9963);
  for (const s of [-1,1]) {
    const ex=x+s*6+sin(shift*4), ey=y-6;
    const blink=1-0.98*smooth(Math.abs(shift-0.14),0.11,0);
    g.thickLine(x+s*6,y,ex,ey,5,red);
    g.fillCircle(ex,ey,6,red);
    g.fillEllipse(ex,ey,4.7,4.9*blink+0.1,white);
    g.fillEllipse(ex+1.4,ey,2.7,3.1*blink+0.2,ink);
    if (blink>0.6) g.fillCircle(ex+2.4,ey-1.2,1,white);
    g.fillEllipse(x+9*s,y+2,2.6,1.3,0xffaca4);
  }
  g.stroke([[x-4,y+2],[x,y+5],[x+4,y+2]],2,ink,aa);
}

function doors(g, f, t, open, shift, key, midnight) {
  const y=48;
  g.clip(105,28,50,40);
  if (open>0) {
    g.gradient(105,28,50,40,[0x24abba,0x106286,0x161b5a]);
    for (let i=0; i<5; i++) bubble(g,109+i*10,66-((t*20+i*16)%40),2,0.85);
    const skin = [0xff7882,0x70e9a1,0xffab3b,0xb5f457][key&3];
    fish(g,130+2*cos(shift*4),y+2*sin(shift*5),skin,shift,key,midnight);
  }
  for (const side of [-1,1]) {
    const edge=130+side*Math.round(26*open);
    const x=edge+(side<0 ? -25:0);
    g.gradient(x,28,25,40,[0x125067,0x0b3246,0x0c2034,0x104a55]);
    g.vline(edge+(side<0?-1:0),28,40,steel);
    g.fillRect(x+2,29,21,2,shadow).hline(x+3,65,19,steel);
    for (let j=0; j<3; j++) g.hline(x+4+6*j,30,5,ice,{a:0.36+0.35*cos(TAU*t+j+side)});
    // Two curved rollers feed the stencilled leaves away from us.
    const zoom = Math.max(0,1-1.08*open);
    const dx = Math.round(12.5*zoom);
    stencil(g, f.mm[side>0 ? 1:0],edge+side*dx,y,zoom,42*(t%1)-9-side*3,false);
  }
  g.unclip();
  const warning=smooth(Math.abs(shift),2.8,1);
  const c=mix(ice,red,warning);
  for (let i=0;i<3;i++) {
    g.fillCircle(114+i*6,20,1.4,c,{a:0.65+0.35*cos(TAU*t-i*2)});
  }
  if (open>0) {
    for (let i=0;i<10;i++) {
      const p=(t+rand(i,21))%1;
      bubble(g,107+rand(i,17)*45,29-p*32,1.4+rand(i,5)*2.4,open);
    }
  }
}

function suit(g, x, y, t, hh, lift, shift) {
  g.fillRoundRect(x+7,y+48,59,49,18,ink);
  g.fillRoundRect(x+8,y+50,56,47,17,steel);
  g.fillRoundRect(x+12,y+52,53,40,15,blue);
  g.fillRoundRect(x+18,y+54,46,40,15,frost);
  g.fillEllipse(x+38,y+59,28,9,ink);
  g.fillEllipse(x+38,y+58,28,8,bronze);
  g.fillEllipse(x+39,y+56,28,8,amber);
  cutBox(g,x+28,y+69,24,16,3,ink);
  g.fillRect(x+30,y+71,20,13,steel).fillRect(x+31,y+72,9,3,ink);
  for (let i=0; i<3; i++) g.fillRect(x+32+i*3,y+73,2,1,i===(t|0)%3?ice:red);
  g.fillCircle(x+45,y+76,4,shadow).fillCircle(x+45,y+76,2.5,red);
  // Left arm and rank band.
  g.fillEllipse(x+10,y+74,13,17,ink);
  g.fillEllipse(x+10,y+74,12,16,blue);
  g.fillEllipse(x+9,y+69,10,11,frost);
  g.fillPolygon([[x-1,y+66],[x+17,y+69],[x+18,y+75],[x-2,y+72]],red);
  g.draw(helmet,x,y,{key:0});
  // Inside the gasket. The shield rides up into the top of the shell.
  const cx=x+43, cy=y+32, stop=cy+17-Math.round(lift*35);
  if (lift>0) {
    g.clip(cx-21,cy-16,42,32);
    crab(g,cx,cy,shift);
    g.unclip();
  }
  g.clip(cx-24,cy-17,48,Math.max(0,stop-cy+17));
  const flare=0.5+0.5*cos(t*TAU/5);
  for (let j=-17;j<17;j++) {
    const inset=Math.max(0,Math.abs(j)-6);
    const span=24-Math.round(0.069*inset*inset);
    const c=j>12 ? mix(0x561e34,gold,progress(j,13,16)) :
      mix(0x140d2a,0x831f39,0.06+0.34*flare+0.5*progress(j,2,16));
    g.hline(cx-span,cy+j,2*span,c);
  }
  const zoom = Math.max(0,1-1.07*lift);
  for (const side of [-1,1]) {
    stencil(g,hh[side>0?1:0],cx+side*Math.round(10.5*zoom),cy-Math.round(lift*18),
      zoom,42*(t%1)-9+side*3,true);
  }
  // A pair of reflected fluorescents creep along the upper rim.
  const dx = Math.round(3*sin(t*TAU/6));
  g.line(cx-16+dx,cy-14,cx-10+dx,cy-16,white).hline(cx-10+dx,cy-16,5,white);
  g.line(cx+20,cy-8,cx+22,cy-4,0xff9f48);
  g.line(cx-22,cy-6,cx-22,cy+2,gold).vline(cx-22,cy+4,2,white);
  // Curved reflection of the same beacon that illuminates the lock.
  const az=t*TAU/4;
  const gx=cx+Math.round(11*sin(az)), gy=cy+15;
  g.hline(gx-2,gy,5,white,{a:0.6+0.4*cos(az)});
  if (lift>0) g.hline(cx-19,stop-1,38,gold);
  g.unclip();
}

// A red pincer reaches up for the porcelain knob, closes around it, then
// sweeps down following its arc. The forearm follows the claw.
function arm(g, x, y, t, shift) {
  const grip=smooth(shift,-2.4,-1.3)-smooth(shift,1.55,2.6);
  const pull=smooth(shift,-1.42,-0.63)-smooth(shift,0.54,1.38);
  const a=1.28*pull-0.74;
  const bx=100-15*cos(a), by=46+15*sin(a);
  g.fillCircle(99,46,5,ink).fillCircle(99,46,3,gold);
  g.thickLine(99,46,bx,by,5,ink,aa).thickLine(99,45,bx,by-1,2,amber,aa);
  g.fillCircle(bx,by,5.4,ink,aa).fillCircle(bx,by,4.4,ice,aa);
  g.fillCircle(bx+1,by-2,1.5,white,aa);
  const hx=lerp(84+1.8*sin(t*TAU/6),bx,grip);
  const hy=lerp(61+2.1*cos(t*TAU/5),by+9,grip);
  const elbow=[x+59,y+77], wrist=[hx-4,hy+4];
  g.thickLine(...elbow,...wrist,15,ink,aa).thickLine(...elbow,...wrist,12,wine,aa);
  g.thickLine(elbow[0]-2,elbow[1],hx-6,hy+4,8,red,aa);
  g.thickLine(hx-10,hy+3,hx,hy+9,6,ink,aa).thickLine(hx-10,hy+3,hx,hy+9,4,gold,aa);
  const gape=(1-grip)*(3.7+1.5*sin(t*TAU/2));
  for (const s of [-1,1]) {
    const bend=hx+s*(6.5+gape*0.16), tip=hx+s*(1+gape*0.64);
    const rise=hy-14+s*(1-grip)*2;
    const p=[[hx,hy+1],[hx+s*6,hy-3],[bend,hy-9],[tip,rise]];
    g.stroke(p,s<0?9:6,ink,aa);
    g.stroke(p,s<0?7:4,s<0?red:0xdb3d34,aa);
    g.thickLine(bend+s,hy-10,tip,rise,2.2,0xff9956,aa);
    if (s<0) g.fillCircle(hx-4,hy-7,2.4,red,aa);
  }
  g.fillEllipse(hx-1,hy,8.4,6.6,ink,aa).fillEllipse(hx-1,hy,7.5,5.8,red,aa);
  g.fillEllipse(hx-3,hy-1,3,1.3,0xff9c60,aa);
}

export default {
  name:'Airlock',
  blurb:'A crab runs an undersea lock. Read the hours on its brass diving helmet and the minutes on the doors.',
  fps:60,
  frame(g,ctx) {
    const f=ctx.fields, t=f.sec;
    // Use the arrival minute on both sides of zero to keep the same guest.
    const shift=t>30 ? t-60:t, key=f.minuteKey+(t>30?1:0);
    const hour=(f.m+(t>30?1:0))%60===0;
    const midnight=hour && (t>30 ? f.h===23:f.h===0);
    const open=smooth(Math.abs(shift),hour?1.12:0.84,hour?0.35:0.19);
    const lift=hour ? smooth(Math.abs(shift),1.18,0.31):0;
    const surge=midnight ? smooth(Math.abs(shift),4.1,0.35):0;
    ctx.lcd.backlight(1-0.59*ctx.night);
    water(g,t,open);
    doors(g,f,t,open,shift,key,midnight);
    const x=Math.round(1+2.3*sin(t*TAU/10)+3*open);
    const y=Math.round(3+2.3*cos(t*TAU/6)+1.2*sin(t*TAU/5)-1.5*open);
    suit(g,x,y,t,f.hh,lift,shift);
    arm(g,x,y,t,shift);
    if (surge>0) {
      for (let i=0;i<17;i++) {
        const p=(t*0.5+rand(i,19))%1;
        bubble(g,11+i*9+3*sin(p*TAU),86-98*p,3+3*rand(i,7),surge);
      }
    }
  },
};
