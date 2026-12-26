// Rain Check
// A low crop of a crowd crossing in a shower. The light shapes are zebra
// stripes, the numbers the unpainted asphalt in them. Each stripe folds
// up tooth by tooth into its gutter, then zips back with a different cut.
// A pair of much nearer yellow boots splashes past at the hour.
//
// Hard edges for the battered thermoplastic markings. AA on the walkers,
// reflected light and rain. A cool petrol road under warm theatre lights
// sets off the different shoes without taking light away from the clock.
import { Gfx, TAU, cos, sin, ease, progress, rand, mix } from '../js/kit.js';

const WHITE = 0xfff9d8, INK = 0x12162f, BLUE = 0x286281;
const MANGO = 0xffbe25, FLAME = 0xed4242, SEA = 0x59e2db;
const AA = { aa:true };
const frac = x => x-Math.floor(x);

// Broad stencil, nearly square shoulders and small curved counters.
// Make the negative spaces once. Each scanline is retained as painted
// intervals, so it takes only a few span fills to project onto the road.
function stencil(n) {
  const g = new Gfx(22,30);
  const bar = (x,y,w,h) => g.fillRect(x,y,w,h,0xffffff);
  const loop = (x,y,w,h,r) => g.fillRoundRect(x,y,w,h,r,0xffffff);
  const voidAt = (x,y,w,h,r) => g.fillRoundRect(x,y,w,h,r,0);
  const cut = points => g.fillPolygon(points,0xffffff);
  switch (n) {
    case 0:
      loop(0,0,22,30,8);
      voidAt(6,5,10,20,3.5);
      break;
    case 1:
      cut([[1,6],[10,0],[15,0],[15,25],[21,25],[21,30],[1,30],[1,25],[8.5,25],[8.5,8],[1,12]]);
      break;
    case 2:
      loop(0,0,22,16,7);
      voidAt(6,5,10,8,3);
      voidAt(0,10,14,7,0);
      cut([[22,8],[21,14],[18,17],[7,25],[22,25],[22,30],[0,30],[0,23],[16,11]]);
      break;
    case 3:
      loop(0,0,21,17,7);
      loop(0,12,22,18,7);
      voidAt(5,5,10,7,2.5);
      voidAt(5,17,11,8,2.5);
      voidAt(0,8,9,14,0);
      bar(7,12,8,5);
      break;
    case 4:
      cut([[9,0],[16,0],[6,18],[13,18],[13,11],[19,11],[19,18],[22,18],[22,23],[19,23],[19,30],[13,30],[13,23],[0,23],[0,18]]);
      break;
    case 5:
      loop(0,10,22,20,6.5);
      voidAt(5,15,11,10,2.5);
      voidAt(0,15,9,7,0);
      bar(0,0,6,16);
      bar(0,0,21,5);
      break;
    case 6:
    case 9:
      loop(0,0,21,20,8);
      voidAt(6,5,10,12,3.5);
      voidAt(14,8,9,9,0);
      loop(0,11,22,19,7);
      voidAt(6,16,10,9,3);
      bar(0,9,6,11);
      break;
    case 7:
      cut([[0,0],[22,0],[22,6],[11,30],[4,30],[15,5],[0,5]]);
      break;
    case 8:
      loop(1,0,20,17,7);
      loop(0,12,22,18,7);
      voidAt(7,5,8,7,2.5);
      voidAt(6,17,10,8,3);
      break;
  }
  return Array.from({length:30},(_,y)=>{
    const spans = [];
    let start = -15;
    for (let x=0; x<22; x++) {
      const ink = n===9 ? g.get(21-x,29-y) : g.get(x,y);
      if (ink && start!==null) { spans.push([start,x-11]); start = null; }
      if (!ink && start===null) start = x-11;
    }
    spans.push([start ?? 11,15]);
    return spans;
  });
}

const holes = Array.from({length:10},(_,i)=>stencil(i));
const plain = [[-15,15]];
const places = [-94,-58,-22,22,58,94];

function crossing(g,t,night,d,hour,time) {
  const wash = mix(0x6bcbd0,0x8054a1,night);
  const tar = mix(0x132740,0x1b1237,night);
  g.gradient(0,0,160,80,[wash,mix(0x2895a8,0x313975,night),tar,0x131731]);
  // Shop lights seen in the water along the kerb.
  for (let i=0; i<13; i++) {
    const x = i*13.3+2*sin(i+t*TAU/4), width = 2+5*rand(i,3);
    g.fillRect(x-width,0,2*width,20, [0xec7e76,0x22baba,0x075779,0xf7c755][i%4],{a:0.4});
  }
  g.fillRect(0,11,160,4,0x233044);
  g.fillRect(0,12,160,1,MANGO);
  for (let i=0; i<19; i++) {
    const x = 160*rand(i,11), y = 15*rand(i,15);
    g.hline(x,y,7+7*rand(i),WHITE,{a:0.48+0.33*sin(i+t*TAU/3)});
  }
  const paint = mix(0xfff5cb,0xc7e3f1,night);
  for (let y=17; y<76; y++) {
    const z = 0.67+0.0044*y;
    const axis = 80+0.13*(y-55);
    const row = mix(wash,paint,progress(y,17,43));
    const tooth = (y-17)>>2;
    for (let k=0; k<6; k++) {
      const x = axis+places[k]*z;
      if (x<-16 || x>176) continue;
      const printed = k>0 && k<5 && y>=41 && y<71;
      const spans = printed ? holes[time[k-1]][y-41] : plain;
      let width = 1;
      if (hour || k===3 || k===4) {
        const lead = (d<0 ? tooth : 14-tooth)*0.036+0.055*(k%2);
        width = ease.inOutQuad(progress(Math.abs(d),0.05+lead,0.42+lead));
      }
      if (width===0) continue;
      const anchor = (tooth+k)%2 ? 15 : -15;
      const center = x+z*anchor*(1-width);
      for (const [u,v] of spans) {
        const left = Math.round(center+u*width*z);
        const right = Math.round(center+v*width*z);
        g.hline(left,y,right-left,row);
      }
      if (width<1) g.pixel(center-anchor*width*z,y,MANGO);
    }
  }
  // Two reflected amber lights in the gap between pairs.
  for (const y of [49,63]) {
    const x = 80+0.13*(y-55)+0.4*sin(TAU*t+y);
    g.fillEllipse(x,y,3.4,5,FLAME,{a:0.3,aa:true});
    g.fillEllipse(x,y,2.6,3.3,MANGO,AA);
    g.hline(x-1.6,y-2,3,WHITE);
    g.hline(x-3,y+4,6,MANGO,{a:0.6});
  }
  for (let i=0; i<67; i++) {
    const x = rand(i,44)*160, y = 38+rand(i,21)*42;
    g.hline(x,y,1+rand(i,18)*1.3,tar,{a:0.18});
  }
}

// The ankle goes backwards relative to the hip at walking speed for
// 54% of a stride, so the shoe holds its place while it bears weight.
// The swing passes the standing leg with the knee forward and toe down.
function gait(phase) {
  const p = frac(phase), u = progress(p,0.54,1);
  const swing = u*u*(3-2*u);
  const step = 44*(0.27-p+swing);
  const lift = sin(Math.PI*u);
  const toe = 0.32*progress(p,0.39,0.54)-0.16*progress(p,0.09,0)
    +0.15*lift-0.48*swing;
  return { p, step, lift, toe };
}

// Four different shoes on a local last. Rotation is around the heel at
// first contact and the ball of the foot at push-off.
function foot(g,kind,x,floor,a,near,size=1) {
  const shade = c => near ? c : mix(c,INK,0.42);
  const s = sin(a.toe), c = cos(a.toe);
  const h = floor-size*(7*a.lift+s*(s>0 ? 10 : -4));
  const map = ([u,v]) => [x+size*(u*c-v*s), h+size*(u*s+v*c)];
  const shape = (p,col) => g.fillPolygon(p.map(map),shade(col),AA);
  const line = (u,v,w,z,r,col) => g.thickLine(...map([u,v]),...map([w,z]),size*r,shade(col),AA);
  const spot = (u,v,r,col) => g.fillCircle(...map([u,v]),r*size,shade(col),AA);
  if (kind===0) {
    // Red slingbacks with a narrow, tall heel.
    shape([[-4,-10],[2,-10],[8,-4],[13,-3],[11,-1],[5,-1],[-4,-6]],0xa45042);
    shape([[-5,-10],[0,-7],[6,-3],[8,-5],[14,-2],[11,0],[5,0],[-3,-5],[-3,0],[-5,0]],FLAME);
    line(-4,-8,0,-8,1.6,0xff7352);
    line(8,-3,11,-2,1,0xffce81);
  } else if (kind===1) {
    // High-top court shoes. Laces, rubber toe cap and bright sole.
    shape([[-5,-10],[2,-10],[7,-5],[11,-4],[13,-1],[10,0],[-5,0]],0xd32f42);
    shape([[7,-5],[12,-4],[14,-1],[7,-1]],WHITE);
    line(-5,-1,13,-1,2.2,WHITE);
    for (let k=0;k<3;k++) line(k*1.6,-8+k*1.3,2+k*1.6,-8.6+k*1.3,1.15,WHITE);
    spot(-2,-5.5,1.35,MANGO);
  } else if (kind===2) {
    // Black and ivory spectator shoes.
    shape([[-6,-8],[1,-8],[5,-5],[12,-4],[14,-1],[12,0],[-6,0]],INK);
    shape([[-1,-7],[5,-5],[8,-5],[7,-2],[-3,-2]],WHITE);
    line(9,-4,11,-3.5,1.2,0x6bb6ca);
    line(-5,0,12,0,1.3,0x6a443c);
  } else {
    // Rubber overshoes. The closer pair at the hour uses the same last.
    shape([[-5,-20],[5,-20],[4,-8],[6,-6],[11,-5],[13,-3],[13,-1],[-5,-1]],MANGO);
    shape([[-5,-19],[-2,-19],[-2,-6],[0,-3],[11,-2],[-5,-2]],0xe47519);
    shape([[-5,-2],[13,-2],[12,0],[-5,0]],INK);
    line(-5,-20,5,-20,2.4,0xffdc57);
    line(-4,-18,4,-18,1.6,FLAME);
    line(2,-16,1.7,-9,1.2,0xffef9f);
    line(7,-5.1,10,-4.3,1.2,WHITE);
    if (size>1) {
      line(-2,-12,2,-12,1.9,INK);
      spot(-2,-12,1.2,0xffedbe);
      line(-4,-1.2,9,-1.2,0.4,0x5d6475);
    }
  }
}

function walker(g,x,t,kind) {
  const phase = 0.75*t+[0.05,0.42,0.28,0.78][kind];
  const hem = 7+sin(TAU*phase*2)*1.4;
  for (let i=0;i<2;i++) {
    const a = gait(phase+i*0.5);
    const floor = 33+i*4+kind%2;
    const ankle = x+a.step;
    const knee = x+1+5.5*a.lift+(i? -2:2);
    const low = floor-5-8*a.lift;
    const tint = c => i ? c : mix(c,INK,0.41);
    const trouser = (top,bottom,y,c) => g.fillPolygon([
      [knee-top,-5],[knee+top,-5],[ankle+bottom,y],[ankle-bottom,y]
    ],tint(c),AA);
    g.fillEllipse(ankle+5,floor+1,11-3*a.lift,1.9,INK,{a:0.54,aa:true});
    if (kind===0) {
      trouser(5.2,2.6,low-3,0xc06a51);
      g.thickLine(knee+3,2,ankle+1,low-4,1.6,tint(0xffbd81),AA);
    } else if (kind===1) {
      trouser(4.5,3,low-1,WHITE);
      trouser(7.5,5.8,low-7,BLUE);
      g.thickLine(knee-3,-3,ankle-3,low-8,2,tint(0x438dae),AA);
      g.thickLine(ankle-5,low-8,ankle+5,low-8,3.2,tint(0x98c6d3),AA);
    } else if (kind===2) {
      trouser(6.3,6,low-1,INK);
      for(const j of [-3,1,4]) g.line(knee+j,-1,ankle+j,low-2,tint(0x676781));
    } else {
      trouser(5.8,3.5,low-6,0x1e3c50);
    }
    foot(g,kind,ankle,floor,a,i);
    // The same contact phase drives the small spatter and the outward ripple.
    if (a.p<0.28) {
      const u = a.p/0.28;
      g.hline(ankle-6-5*u,floor+1,24+10*u,SEA,{a:0.66*(1-u)});
      for (const k of [-1,1]) g.fillCircle(ankle+4+k*(9+6*u),floor-19*u*(1-u),1-u*0.5,WHITE,AA);
    }
  }
  if (kind===0 || kind===3) {
    const c = kind===0 ? 0x169c89 : 0xc52f5d;
    const sway = 2*sin(TAU*phase);
    g.fillPolygon([[x-13,-3],[x+12,-3],[x+14+sway,hem],[x+6,hem+2],[x-16+sway,hem+1]],c,AA);
    if (kind===0) for (let k=0;k<6;k++) g.fillCircle(x-11+k*4.4,hem-1-(k%2)*3+sway*0.4,1.2,WHITE,AA);
    else g.thickLine(x-13+sway,hem-1,x+11+sway,hem,1.6,0xff7143,AA);
  }
  if (kind===2) {
    // Briefcase follows the opposite arm.
    const u = x-5+8*cos(phase*TAU), v = hem-5;
    g.fillRoundRect(u-10,v-8,22,20,2.3,0x562f32,AA);
    g.fillRoundRect(u-9,v-8,21,17,2,0x9c4b2d,AA);
    g.fillRect(u-9,v+3,21,2,0x632f28);
    g.fillRect(u,v+2,3,4,MANGO);
  }
}

// A few longer rain streaks end in expanding, broken rings on the paint.
// The faint blue outer edge survives on both the light and dark surfaces.
function wetPaint(g,t) {
  for (let i=0; i<9; i++) {
    const p = frac(t*0.75+rand(i,99));
    const x = 160*rand(i,19), y = 25+55*rand(i,56);
    if (p<0.5) {
      const v = y-(0.5-p)*168;
      g.thickLine(x+1.8,v-6,x,v,0.95,WHITE,{a:0.23,aa:true});
    } else {
      const u = (p-0.5)*2;
      const r = 2+8*u;
      const shine = {a:0.45*(1-u)};
      g.hline(x-r,y,r*0.65,BLUE,shine);
      g.hline(x+r*0.4,y,r*0.7,WHITE,shine);
      g.hline(x-r*0.4,y+0.55+u,r*0.7,SEA,shine);
    }
  }
}

function shower(g,t) {
  for (let i=0; i<26; i++) {
    const u = frac(rand(i,6)+1.5*t);
    const x = 181*rand(i,10)-14*u;
    g.thickLine(x,38*u-5,x-1.7,38*u,0.8,WHITE,{a:0.27,aa:true});
  }
}

// A passerby much closer to the lens. Each impact has a fixed position
// on the street. Droplets leave it on ballistic paths as the leg moves on.
function puddle(g,d) {
  const size = 3, cadence = 0.76, phase = d*cadence;
  for (let i=0; i<2; i++) {
    const a = gait(phase+0.5*i), x = 44+size*(44*phase+a.step);
    const y = i ? 74 : 65;
    if (x< -90 || x>220) continue;
    g.fillEllipse(x+10,y+1,31,4.5,INK,{aa:true,a:0.61});
    g.thickLine(44+132*phase+10,-16,x,y-22-a.lift*21,22,i ? 0x216982 : INK,AA);
    foot(g,3,x,y,a,i,size);
  }
  for (let k=-1;k<=1;k++) {
    const u = d-0.5*k/cadence;
    if (u<0 || u>0.79) continue;
    const x = 87+66*k, y = k ? 74 : 65;
    g.fillEllipse(x,y,26+62*u,3.6*(1-u),SEA,{aa:true,a:0.6*(1-u)});
    if (u<0.32) {
      const crest = sin(Math.PI*u/0.32);
      for (let sign of [-1,1]) {
        const q = x+sign*(11+54*u);
        g.fillPolygon([[q,y],[q+sign*8,y-3*crest],[q+sign*12,y-15*crest],
          [q+sign*14,y-5*crest],[q+sign*25,y-11*crest],[q+sign*20,y]],SEA,AA);
        g.thickLine(q+sign*9,y-5*crest,q+sign*12,y-15*crest,1.65,WHITE,AA);
        g.thickLine(q+sign*16,y-5*crest,q+sign*25,y-11*crest,1.5,WHITE,AA);
      }
    }
    for (let j=0;j<22;j++) {
      const side = j%2 ? -1 : 1;
      const px = x+side*(15+u*(60+rand(k,j)*90));
      const py = y-u*(80+rand(j,k,6)*112)+244*u*u;
      if (py>y) continue;
      g.thickLine(px,py,px+side*1.7,py+12*(u-0.38),2.6-u*2,j%4<2 ? WHITE : SEA,AA);
    }
  }
}

export default {
  name: 'Rain Check',
  blurb: 'Read the dark cutouts in the zebra crossing. As four pairs of shoes file by, strips of paint zip together for each new minute and giant yellow boots splash through on the hour.',
  fps: 30,
  frame(g,ctx) {
    const { fields:f, night } = ctx;
    ctx.lcd.backlight(1-0.63*night);
    const t = f.h*3600+60*f.m+f.sec;
    const d = f.sec>30 ? f.sec-60 : f.sec;
    const hour = d<0 ? f.m===59 : f.m===0;
    crossing(g,t,night,d,hour,f.hh+f.mm);
    wetPaint(g,t);
    // Duplicate the ends of the procession off screen. Spacing equals one
    // stride and four complete strides return each outfit to the same phase.
    const shift = 176*frac((33*t+38+28)/176)-28;
    for (let i=-4; i<=4; i++) {
      const x = shift+i*44;
      if (x< -28 || x>185) continue;
      walker(g,x,t,(i+4)%4);
    }
    shower(g,t);
    if (hour && Math.abs(d)<2.4) puddle(g,d);
  },
};
