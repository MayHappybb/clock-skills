// A desk clock in smoked glass, brass and walnut. Amber cathodes sit
// behind the fine mesh in four gas tubes. The little moving-coil pointer
// below them steps at 1 Hz and flies back under spring tension. The new
// cathode strikes blue before the orange sheath builds up around it.
import { Gfx, TAU, sin, cos, mix, lerp, ease, progress, clockFields } from '../js/kit.js';

const aa = {aa:true}, deep = 0x140e16, glint = 0xc9d7df;
const amber = 0xff8724, hot = 0xffe8a1;
const centers = [20,56,104,140];

// Wire templates. Coordinates are relative to the left and top of the
// 34 x 60 glass envelope. Lists after the starting point are quadratic
// bends (or a simple straight connection).
const cathodes = [
  [[17,14, 27,14,27,32, 27,50,17,50, 7,50,7,32, 7,14,17,14]],
  [[10,21, 17,14],[17,14, 17,50],[10,50, 25,50]],
  [[7,24, 7,14,17,14, 27,14,27,23, 27,29,21,34, 8,44,7,50],[7,50, 27,50]],
  [[8,14, 26,14],[26,14, 14,30],[14,30, 27,27,27,40, 27,50,17,50, 7,50,7,41]],
  [[24,15, 7,39],[7,39, 28,39],[23,25, 23,50]],
  [[26,14, 10,14],[10,14, 8,31],[8,31, 11,27,17,27, 27,27,27,38, 27,50,17,50, 8,50,7,41]],
  [[23,14, 9,23,7,35, 5,50,17,50, 27,50,27,39, 27,28,17,28, 10,28,7,37]],
  [[7,14, 27,14],[27,14, 15,28,11,50]],
  [[17,31, 8,27,8,22, 8,14,17,14, 26,14,26,22, 26,27,17,31, 7,35,7,41, 7,50,17,50, 27,50,27,41, 27,35,17,31]],
  [[11,50, 26,41,27,28, 29,14,17,14, 7,14,7,25, 7,36,17,36, 25,36,27,27]],
];

function bend(g,path,w,c) {
  let [x,y]=path;
  if (path.length===4) return g.thickLine(...path,w,c,aa);
  let px=x, py=y;
  for (let i=2; i<path.length; i+=4) {
    for (let j=1; j<=6; j++) {
      const u = j/6, v=1-u;
      const nx = x*v*v+2*v*u*path[i]+u*u*path[i+2];
      const ny = y*v*v+2*v*u*path[i+1]+u*u*path[i+3];
      g.thickLine(px,py,nx,ny,w,c,aa);
      px=nx; py=ny;
    }
    x=px; y=py;
  }
}

// The envelope, glowing wire and lens are static. These eleven small
// RGB565 bitmaps (under 45 KB) can be built into flash with the face.
function tube(digit) {
  const g = new Gfx(34,60);
  g.clear(deep);
  g.fillRoundRect(.5,3,33,61,13,0x48515b,aa);
  g.fillRoundRect(1.2,3.7,31.6,61,12,0x211b22,aa);
  g.fillRoundRect(3,5,28,60,11,0x100e17,aa);
  g.fillRoundRect(14,1,6,4,2,0x5b5663);
  g.fillRect(15,2,4,3,0x17131b);
  g.hline(15,1,2,glint);
  for (const x of [4,27]) {
    g.fillRect(x,12,3,46,0x49302a);
    g.vline(x+1,12,46,0x9c6651);
  }
  for (const y of [10,53]) {
    g.fillRoundRect(5,y,24,3,1.5,0x382b2d);
    g.hline(7,y+1,20,0x835d43);
  }
  // The unlit stack behind the active shape.
  for (const i of [0,2,4,5,8]) for (const path of cathodes[i]) bend(g,path,.55,0x422824);
  if (digit!==null) {
    g.radial(17,32,25,[0x8f2909,0x672211,0x221622],{box:[3,8,28,48],a:.48});
    for (const [width,c] of [[11,0x69200a],[8,0x9e2b09],[6,0xde4108],[4.4,0xff6511],[3,0xffaa37],[1.5,0xffeeb2]]) {
      for (const path of cathodes[digit]) bend(g,path,width,c);
    }
  }
  // A very fine etched screen with a hint of parallax at either edge.
  for (let j=0; j<15; ++j) {
    for (let i=0; i<7; ++i) {
      const x=5+i*4+(j%2)*2, y=11+j*3;
      g.pixel(x,y,0x180c19,{a:.36}).pixel(x+1,y+1,0x180c19,{a:.13});
    }
  }
  g.vline(2,15,41,0x68666a).vline(31,16,40,0x615448);
  g.vline(3,14,30,0x718393,{a:.56});
  g.vline(30,16,39,amber,{a:.34});
  g.arc(15,17,11.4,12.6,4.95,6.12,glint,{aa:true,a:.62});
  g.arc(19,17,11.7,12.4,.35,1.67,glint,{aa:true,a:.24});
  g.thickLine(5,15,5,24,1.6,glint,{aa:true,a:.63});
  g.fillEllipse(9,8,2.3,1.2,glint,{aa:true,a:.53});
  g.vline(29,34,12,glint,{a:.45});
  g.hline(5,57,24,0x855341).hline(7,58,21,0x3e3340);
  return g;
}
const cold = tube(null), lit = cathodes.map((_,d)=>tube(d));
function chassis() {
  const g = new Gfx(160,80);
  g.clear(deep);
  g.gradient(0,61,160,19,[0x82502c,0x45251a,0x2c1817,0x663d23,0x29191b]);
  for (const x of centers) {
    g.fillRoundRect(x-17,58,34,6,2,0x302125);
    g.gradient(x-16,59,32,4,[0x392021,0xb27540,0xffd894,0x95532f,0x5a2a20,0xfccf89,0x482522],{angle:0});
    g.hline(x-16,61,32,0x4e2014);
    g.hline(x-11,63,22,deep);
  }
  g.fillRoundRect(10,66,140,12,3,0x976032);
  g.fillRoundRect(11,67,138,10,2,0x281d1c);
  for (let i=0;i<=60;i++) {
    const x = Math.round(14+132*i/60);
    g.vline(x,68,i%5===0?6:3,i%5===0?hot:0x9f764b);
  }
  for (const x of [5,155]) {
    g.fillCircle(x,72,3,0xb88453);
    g.line(x-1,73,x+1,71,deep);
  }
  return g;
}
const base = chassis();

export default {
  name: 'Hot Cathodes',
  blurb: 'Four gas tubes over a brass seconds scale. The pointer snaps back and a blue discharge catches on each new wire before it warms to amber.',
  fps: 60,
  frame(g,{fields:f,lcd,night,date}) {
    lcd.backlight(1-.64*night);
    const s = f.sec, delta = s<30 ? s : s-60;
    const other = clockFields(new Date(date.getTime()+(s<30 ? -60000 : 60000)));
    const digits = f.hh + f.mm, adjacent = other.hh + other.mm;
    g.draw(base,0,0);
    for (let i=0;i<4;i++) {
      const x = centers[i], swap = digits[i]!==adjacent[i];
      const heat = swap ? (delta<0 ? ease.inOutCubic(progress(-delta,.03,.54)) :
        ease.outQuad(progress(delta,.035,.54))) : 1;
      if (heat<1) g.draw(cold,x-17,-1);
      g.draw(lit[digits[i]],x-17,-1,{a:heat});
      if (swap && delta>0 && delta<.56) {
        const y = lerp(53,9,ease.outQuad(progress(delta,0,.56)));
        const a = sin(Math.PI*delta/.56);
        g.fillEllipse(x,y,12,4,0x84a1fd,{a:.45*a,aa:true});
        g.thickLine(x-10,y,x+10,y,1.5,0xdbedff,{a,aa:true});
      }
      // The reflection of the moving needle climbs up the curved glass.
      const shine = 30+14*sin(TAU*s/10+i);
      g.thickLine(x-14,shine-2,x-14,shine+3,1.2,glint,{aa:true,a:.43});
      g.hline(x-9,62,18,amber,{a:.3*heat});
    }
    // Two pilot lamps run in antiphase. Their crossover is the tick.
    for (let i=0;i<2;i++) {
      const v = .5+.5*cos(TAU*s/2+i*Math.PI);
      const y = 24+15*i;
      g.fillCircle(80,y,5,0x752309,{aa:true,a:.2+.55*v});
      g.fillCircle(80,y,2.8,mix(0x783012,amber,v),aa);
      g.fillCircle(80,y,1.6,hot,{aa:true,a:v});
    }
    const u = progress(s%1,0,.22);
    const tick = f.s===0 ? 0 : f.s-1+ease.outBack(u);
    const pos = s<.28 ? 59*(1-ease.inOutCubic(s/.28)) : tick;
    const px = 14+132*pos/60;
    g.fillPolygon([[px-4,76],[px,70],[px+4,76]],0xff6440,aa);
    g.vline(px,67,8,0xffce7d);
  },
};
