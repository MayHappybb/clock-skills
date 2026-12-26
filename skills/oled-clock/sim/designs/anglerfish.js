// The lantern grows out of the spine. Its dark hour markings light the
// feeding ground. The two little swimmers in that light ARE the minutes.
import { Gfx, ease, lerp, progress, dither } from '../js/kit.js';

import { fillPolygon as fill } from './festival-scan.js';

const { sin, cos, PI, round } = Math;

// A fry in a 16 x 21 box. The pupil points down the throat. Its tail
// hinge can be on an upper stroke, a middle curl or a low dorsal fin.
const fry = [
  { body: [0,11, 1,6, 5,1, 10,0, 14,2, 16,7, 16,14, 13,19, 8,21, 3,20, 0,16],
    holes: [[5,8, 8,4, 10,5, 11,9, 11,14, 8,17, 6,16, 5,13]], eye: [12,4], tail: [2,11] },
  { body: [1,6, 8,0, 13,0, 13,16, 16,18, 16,21, 2,21, 3,18, 8,16, 8,6, 4,9],
    eye: [10,3], tail: [3,7] },
  { body: [0,6, 3,2, 9,0, 14,1, 16,5, 15,10, 5,17, 16,16, 15,21, 0,21, 0,16, 10,8, 10,5, 7,4, 4,8],
    eye: [13,4], tail: [2,6] },
  { body: [0,2, 8,0, 14,1, 16,5, 15,8, 12,10, 16,12, 16,17, 12,20, 5,21, 0,19, 1,15, 7,17, 11,15, 10,13, 4,12, 5,9, 10,7, 10,4, 1,6],
    eye: [13,4], tail: [2,4] },
  { body: [3,0, 8,0, 5,11, 9,11, 10,3, 14,2, 14,10, 16,11, 16,15, 14,15, 14,21, 9,21, 9,15, 0,15, 0,10],
    eye: [12,5], tail: [2,12] },
  { body: [2,0, 16,0, 14,5, 6,4, 5,8, 10,7, 15,9, 16,14, 14,18, 10,21, 4,21, 0,19, 1,15, 8,17, 11,14, 10,12, 0,13],
    eye: [13,12], tail: [2,10] },
  { body: [15,1, 13,5, 9,4, 5,9, 11,7, 15,9, 16,15, 13,20, 6,21, 1,17, 0,11, 2,5, 7,1, 11,0],
    holes: [[6,12, 10,11, 11,15, 8,17, 5,15]], eye: [13,11], tail: [2,10] },
  { body: [0,0, 14,0, 16,3, 15,7, 11,12, 8,21, 2,21, 6,12, 11,5, 0,5],
    eye: [13,3], tail: [2,3] },
  { body: [1,4, 5,1, 11,0, 15,2, 16,7, 13,10, 16,13, 16,17, 12,20, 6,21, 1,19, 0,14, 3,10, 1,8],
    holes: [[5,6, 8,4, 11,5, 10,8, 6,8], [5,14, 8,12, 11,13, 11,16, 8,17, 5,16]],
    eye: [13,4], tail: [2,15] },
  { body: [0,6, 3,2, 10,0, 14,2, 16,7, 15,15, 11,20, 5,21, 1,19, 2,16, 7,17, 11,12, 5,14, 1,12],
    holes: [[5,7, 7,4, 10,5, 11,9, 6,10]], eye: [12,4], tail: [2,8] },
];

function shape(points) {
  const xy = [];
  for (let i = 0; i < points.length; i += 2) xy.push([points[i], points[i + 1]]);
  return xy;
}
const scales = fry.map(({body, holes = [], eye}) => {
  const g = new Gfx(16, 21);
  fill(g,shape(body));
  for (const hole of holes) fill(g,shape(hole), 0);
  g.fillRect(eye[0] - 1, eye[1] - 1, 2, 2, 0);
  return g;
});

// A narrower, rounded alphabet, cut through the luminous sacs.
const ink = [
  [[5,0, 9,0, 11,4, 10,12, 7,15, 3,15, 0,12, 1,4],
   [5,3, 7,3, 8,5, 7,11, 6,12, 4,12, 3,10, 4,5]],
  [[0,5, 5,0, 8,0, 7,12, 10,13, 10,15, 1,15, 1,13, 4,12, 5,4, 1,7]],
  [[0,4, 3,1, 7,0, 10,1, 11,5, 10,7, 4,12, 11,12, 10,15, 0,15, 0,12, 7,6, 7,3, 5,3, 2,6]],
  [[0,3, 4,0, 9,0, 11,3, 10,6, 8,7, 11,9, 10,13, 6,15, 2,15, 0,12, 2,10, 4,12, 7,11, 7,9, 3,8, 4,6, 7,5, 7,3, 5,3, 2,5]],
  [[4,0, 7,0, 3,8, 6,8, 7,4, 10,4, 9,8, 11,8, 11,11, 9,11, 9,15, 6,15, 6,11, 0,11, 0,8]],
  [[2,0, 11,0, 10,3, 5,3, 4,6, 8,5, 11,8, 10,12, 7,15, 2,15, 0,12, 2,10, 4,12, 7,11, 7,9, 6,8, 1,9]],
  [[10,0, 9,3, 6,3, 3,7, 7,5, 10,7, 11,10, 9,14, 4,15, 0,12, 0,6, 4,1],
   [3,10, 5,8, 7,8, 7,11, 5,12, 3,11]],
  [[1,0, 11,0, 11,3, 5,15, 1,15, 7,3, 0,3]],
  [[3,1, 8,0, 11,2, 11,5, 9,7, 11,10, 9,14, 4,15, 0,13, 0,10, 2,7, 1,4],
   [4,3, 7,3, 7,5, 6,6, 4,5], [3,10, 5,8, 7,9, 7,11, 5,12, 3,12]],
  [[0,6, 2,2, 6,0, 9,0, 11,4, 10,10, 6,15, 1,15, 1,12, 5,12, 7,9, 3,10, 0,8],
   [4,4, 6,3, 8,4, 7,6, 4,7]],
].map(loops => loops.map(shape));

function fish(g, n, x, y, scale, beat) {
  const [tx, ty] = fry[n].tail;
  const pulse = cos(beat);
  const ax = x + (tx - 8) * scale, ay = y + (ty - 10) * scale;
  const bx = ax - (5.3 + .65 * pulse) * scale, by = ay + 1.6 * scale * sin(beat);
  const skin = scales[n];
  const w = round(16 * scale), h = round(21 * scale);
  const x0 = round(x - w / 2), y0 = round(y - h / 2);
  if (!w || !h) return;
  g.fillRoundRect(x0-1, y0-1, w+2, h+2, 4 * scale, 0);
  g.fillRect(round(bx)-1, round(by - 5 * scale), round(ax-bx)+1, round(10 * scale), 0);
  fill(g,[[ax + 1.5*scale,ay-scale], [bx,by-4*scale], [bx+scale,by], [bx,by+4*scale], [ax+1.5*scale,ay+scale]]);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      if (skin.get((i + .5) * 16 / w, (j + .5) * 21 / h)) g.pixel(x0 + i, y0 + j);
    }
  }
}
function mark(g, n, x, y, w, h) {
  ink[n].forEach((loop, i) =>
    fill(g,loop.map(([u,v]) => [x + u * w / 11, y + v * h / 15]), i !== 0));
}
// The head goes right off the glass. A long jaw pivots about (95,36).
// Curved fangs converge but leave a free lane for the two fish.
function head(g, x, y, t, bite, gulp, alarm) {
  const poly = (pts,c) => fill(g,shape(pts).map(([u,v]) => [x+u,y+v]),c);
  const ox = x + 104, oy = y + 23 + 3 * bite;
  const top = 13 + 21 * bite - 2 * gulp;
  const low = 56 - 20 * bite + 2 * gulp;
  const upper = u => top + (36 - top) * u ** 8;
  const lower = u => low - (low - 36) * u ** 8;
  let prevHi = top, prevLo = low;
  for (let u=37;u<=96;u++) {
    const hi = round(upper((u-44)/52)), lo = round(lower((u-37)/59));
    if (u>=44) g.vline(x+u,y+prevHi-2,3+hi-prevHi);
    g.vline(x+u,y+lo,3+prevLo-lo);
    prevHi = hi;
    prevLo = lo;
  }
  poly([44,top, 47,top-5, 54,top-3, 85,7+4*bite, 104,7+4*bite,
    117,3+2*sin(t*4), 114,11, 128,5+3*sin(t*4-1), 125,15, 144,10,
    121,18, 100,10+4*bite, 78,10+5*bite, 55,top-1, 47,top-3]);
  const fin=2.6*sin(t*4-.45);
  poly([106,10, 112,6+fin, 113,7+fin, 109,11],0);
  poly([116,13, 124,8+fin, 120,14],0);
  poly([121,16, 130,11-fin, 127,15],0);
  poly([37,low, 46,low+4, 69,low+3, 84,60, 111,57, 126,60, 110,61,
    86,62, 69,low+5, 45,low+6]);
  // Keep the outer silhouette continuous right through the snap.
  g.line(x+47,y+top-4,x+85,y+8+4*bite);
  g.line(x+69,y+low+4,x+85,y+61);
  // The hinge and the plate behind it.
  g.fillEllipse(x+94,y+36,4.5,3.5);
  g.fillEllipse(x+92,y+36,4,2.4,0);
  for (let i=0;i<3;i++) {
    const u=107+i*6+2*sin(t*4+i*.9);
    poly([u+1,38-i*2, u+5,42, u+4,47, u-4,55, u+1,46, u+2,42]);
  }
  // Teeth point backwards. At contact the gum rides down over their roots.
  const teeth=(upperJaw, values) => {
    const dir=upperJaw?1:-1;
    for (const [u,len,w] of values) {
      const a=upperJaw?(u-44)/52:(u-37)/59;
      const h=(upperJaw?upper(a):lower(a))-.8*dir;
      const d=len*dir*(1-.68*bite);
      poly([u-w,h, u+w,h, u+w*.9,h+d*.45, u+4,h+d, u-.5,h+d*.68]);
    }
  };
  teeth(true, [[46,10,2.6],[55,7,2.6],[64,6,2.6],[73,5,2],[80,5,2.2],[88,6,2.3]]);
  teeth(false, [[40,14,3],[48,8,2.5],[57,6,2.4],[66,6,2.5],[76,5,2.2],[85,6,2.2]]);
  // A bulging eye tracks the meal, then screws itself tight.
  const r=10+1.8*alarm;
  g.fillCircle(ox,oy,r+2,0);
  g.ring(ox,oy,r,r+1.25);
  const lid = Math.max(bite, progress(cos(t*1.35), .993, 1));
  g.fillEllipse(ox,oy,r-1.5,(r-1.5)*(1-lid)+.6);
  if (lid < .75) {
    const px=ox-2.2+1.1*cos(t*2.4)+3*alarm, py=oy+1.4+sin(t*3.7);
    g.fillEllipse(px,py,4.9-alarm*2,5*(1-lid),0);
    g.fillCircle(px+1,py-1.7,1.4);
    g.fillCircle(px-1.8,py+.8,.72);
  }
  for(const [a,b,r] of [[81,10,1],[89,12,1.4],[118,25,2],[123,30,1],[125,21,1.4],[96,50,1.4],[89,55,1.1]]) {
    g.fillCircle(x+a,y+b, r+.36*sin(t*4+a));
  }
}

function lantern(g, x, y, t, hours, flash, size) {
  // A band of suspended plankton catches the beam beneath the bulb.
  const dx = round(x), dy = round(y);
  for (let j=10;j<39;j++) {
    for (let i=-8+j*.22;i<10+j*.58;i++) {
      if (dither(i|0,j,(.21+.25*flash)*(39-j)/29)) g.pixel(dx+i,dy+j);
    }
  }
  const w=17 * size, h=12 * size;
  g.fillEllipse(x,y,w+.5,h);
  g.fillEllipse(x,y-h,2.1,1.8);
  if (size>.13) {
    const W=round(11*size), H=round(15*size);
    for(let j=0;j<2;j++) mark(g,hours[j],dx + (j?1:-1-W),dy-Math.floor(H/2),W,H);
  }
  for(let i=0;i<11;i++){
    const a=i*.53+.4, len=2+2*sin(4*t+i)+4*flash;
    const ax=x+sin(a)*(w+3), ay=y-cos(a)*(h+3);
    if ((a>.65 && a<1.45) || (a>3.8 && a<5.7)) g.line(ax,ay,ax+len*sin(a),ay-len*cos(a));
  }
}

export default {
  name: 'Last Bite',
  blurb: 'Read the hour in the lantern and the minutes in the two wide-eyed fish. A snap gulps them down each minute, and a flash at the hour brings a whole shoal to dinner.',
  module: '096-128x64', colour: 'blue', bus: 'spi10', fps: 60,
  frame(g,{date,fields:f,night,oled}) {
    const t=+date/1000;
    const e=f.sec>30?f.sec-60:f.sec;
    const hour=(e<0?f.m===59:f.m===0);
    const surge=hour ? sin(PI*progress(e,-1.5,1.7))**2 : 0;
    const flash=hour ? (1-.28*cos(20*e))*surge : 0;
    oled.contrast((134+58*flash)*(1-.81*night));
    const bite=ease.inOutQuad(progress(e,-.28,-.025))*(1-ease.inOutQuad(progress(e,.08,.51)));
    const gulp=sin(PI*progress(e,-1.55,-.18))**2;
    const x=round(3.2*sin(t*1.34)+2.4*cos(t*.42)+5*gulp-7*surge);
    const y=round(-1.15+3.4*cos(t*1.97)+1.55*sin(t*.71));
    const lx=Math.min(24+x, round(22+3*sin(t*1.34-.55)+1.6*cos(.71*t)-4*surge));
    const lift = sin(PI * progress(e,-.1,1.56))**2;
    const ly=round(25+4.55*sin(t*2.02)+1.9*cos(.71*t)-6*surge-6*lift);

    // Slow bubbles, alternating bright and dark as they rise from the deep.
    for (let i=0;i<7;i++){
      const q=t*(i%3+5)+17*i;
      const u=8+(i*13)%34+2*sin(q*.24+i), v=69-q%84;
      if (i%2) g.circle(u,v,i%3===0?2:1);
      else g.fillCircle(u,v,1.25);
    }
    // A flexible dorsal filament. It bends as the head lunges.
    const shrink=hour?ease.outCubic(progress(Math.abs(e),0,.68)):1;
    let px=x+92, py=y+10;
    const crest = .55 + 1 * sin(t*2.7);
    for(let i=1;i<=24;i++){
      const u=i/24, v=1-u;
      const nx=(x+92)*v**3 + 3*(x+85)*v*v*u + lx*u*u*(3*v+u);
      const ny=(y+10)*v**3 + 3*crest*v*u + (ly-8*shrink)*u**3;
      g.line(px,py,nx,ny);
      if(i<7) g.line(px,py+1,nx,ny+1);
      px=nx;
      py=ny;
    }
    head(g,x,y,t,bite,gulp,surge);
    lantern(g,lx,ly,t,f.hh,flash,shrink);

    if (hour && Math.abs(e)<1.8) {
      for (let i=0;i<13;i++) {
        const u=progress(e,-1.7+i*.09,-.45+i*.09);
        const ax=lerp(-8,89+x,u), ay=lerp(54+10*sin(i*4),35+y,u)+3*sin(t*8+i);
        if(u<=0 || u>=1) continue;
        g.fillEllipse(ax,ay,3*(1-u*.4),1.4);
        g.line(ax-4,ay-1,ax-2,ay).line(ax-4,ay+1,ax-2,ay);
      }
    }
    for (let j=0;j<2;j++){
      const out=e<0?ease.inQuad(progress(e,-.68-.12*j,-.16-.07*j)):0;
      const enter=e>=0?1-ease.outCubic(progress(e,.12+.18*(1-j),1.39+.16*(1-j))):0;
      const sx=x+56+j*23+1.25*sin(3*t+j*.7);
      const sy=y+35+1.55*sin(4.6*t-j*1.7);
      const cx=lerp(lerp(sx,96+x,out),-10,enter);
      const cy=lerp(lerp(sy,36+y,out),51,enter)+2*sin(enter*PI);
      fish(g,f.mm[j],cx,cy,(1-out)*(1-.65*enter),t*13+2*j);
    }
  },
};
