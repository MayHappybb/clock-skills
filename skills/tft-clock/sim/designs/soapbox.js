// Tin Can Derby. Track the car at axle height. The rack of pastel houses,
// curb, road paint, flying scarf and treads each travel at their own rate.
// Wheel centres float upright like weighted hubcaps, separately from the
// spinning rims. A hump trips a flip plate on the nearest axle. At the
// finish the rear plate flips too, and the driver's hand leaves the wheel.
//
// Cel colours: ultramarine rubber against cream enamel, vermilion painted
// over honey-coloured planks. Hard pixels for distant masonry and grain,
// subpixel edges on the driver, the spinning ironwork and the brush striping.
import { TAU, sin, cos, mix, progress, ease, rand, clamp } from '../js/kit.js';

const INK = 0x131b38, RUBBER = 0x242d50, BLUE = 0x53749b;
const IVORY = 0xfff5cf, YELLOW = 0xffcd50, RED = 0xe82e29, SHADE = 0x96233b;
const AA = { aa:true };
const lane = x => 64+0.11*x;
const wrap = (x,w) => ((x%w)+w)%w;

// The racing sign painter cuts back the corners and kicks out the feet.
// Coordinates within a ten by sixteen em, first silhouette then counters.
// A forward rake is applied before projecting onto the two unequal plates.
const paint = [
  [[[2.5,0],[8,0],[10,2],[10,13.5],[7.5,16],[2,16],[0,14],[0,2.5]],
   [[4.3,3],[6.5,3],[6.5,12.2],[5.7,13],[3.5,13],[3.5,3.8]]],
  [[[0.8,3.4],[5.2,0],[8,0],[8,13],[10.3,13],[10.3,16],[0.8,16],[0.8,13],[4,13],[4,5.2],[0.8,6.5]]],
  [[[0,2.5],[2.5,0],[8.2,0],[10,1.8],[10,7.6],[3.8,12.8],[10,12.8],[10,16],[0,16],[0,11.9],[6.5,6.1],[6.5,3.3],[3.6,3.3],[3.6,5.4],[0,5.4]]],
  [[[0,0],[10,0],[10,4.1],[6.4,7],[10,8.6],[10,13.6],[7.6,16],[2,16],[0,14],[0,11.3],[3.6,11.3],[3.6,12.8],[6.5,12.8],[6.5,9.6],[2.7,9.6],[2.7,6.3],[6.2,3.1],[0,3.1]]],
  [[[4,0],[7.7,0],[3.2,9],[6,9],[6,5],[9.6,5],[9.6,9],[11,9],[11,12.2],[9.6,12.2],[9.6,16],[6,16],[6,12.2],[-0.4,12.2],[-0.4,9]]],
  [[[0,0],[10,0],[10,3.2],[3.5,3.2],[3.5,6],[8,6],[10,8],[10,13.5],[7.5,16],[0,16],[0,12.7],[6.4,12.7],[6.4,9.1],[0,9.1]]],
  [[[4.2,0],[9.8,0],[9.8,3],[5.6,3],[3.5,5.6],[3.5,6.6],[8,6.6],[10,8.6],[10,13.6],[7.6,16],[2.1,16],[0,13.9],[0,4.7]],
   [[3.5,9.3],[6.6,9.3],[6.6,13.1],[3.5,13.1]]],
  [[[0,0],[10.2,0],[10.2,3.6],[4.6,16],[0.3,16],[6.3,3.2],[3.3,3.2],[3.3,5.2],[0,5.2]]],
  [[[2.3,0],[8,0],[10,2],[10,6.5],[8.4,8],[10,9.5],[10,13.6],[7.6,16],[2,16],[0,14],[0,9.6],[1.6,8],[0,6.5],[0,2.3]],
   [[3.4,2.9],[6.6,2.9],[6.6,6.3],[3.4,6.3]], [[3.4,9.5],[6.6,9.5],[6.6,13.1],[3.4,13.1]]],
  [[[2.4,0],[7.9,0],[10,2.1],[10,11.4],[5.8,16],[0.2,16],[0.2,13],[4.4,13],[6.5,10.6],[6.5,9.4],[2,9.4],[0,7.4],[0,2.4]],
   [[3.4,2.9],[6.5,2.9],[6.5,6.7],[3.4,6.7]]]
];

function plate(g,x,y,r,pair,flip) {
  const face = r*0.76;
  const h = face*flip;
  g.fillEllipse(x,y+1,face*0.95,Math.max(h,1.5),0x9e713b,AA);
  g.fillEllipse(x,y,face*0.95,Math.max(1,h),IVORY,AA);
  if (flip<0.1) return;
  const size = r*0.0455;
  for (let i=0; i<2; i++) {
    const wire = paint[pair[i]];
    for (let j=0; j<wire.length; j++) {
      const points = wire[j].map(([u,v]) => [
        x+size*(u-5+(i-0.5)*12.3+0.16*(8-v)),
        y+size*1.08*flip*(v-8)
      ]);
      g.fillPolygon(points,j ? IVORY : INK,AA);
    }
  }
  if (flip>0.55) for (const sign of [-1,1]) {
    const k = y+face*flip*0.82*sign;
    g.fillCircle(x,k,1.25,0x916544,AA);
    g.hline(x-0.7,k,2,YELLOW);
  }
}

function wheel(g,x,y,r,angle,pair,flip) {
  g.fillEllipse(x+4,y-0.6,r*0.94,r,INK,AA);
  g.fillEllipse(x,y,r*0.96,r,RUBBER,AA);
  // Highlights and dark bites in the edge follow the rubber around.
  for (let i=0; i<19; i++) {
    const a = angle+i*TAU/19, u = cos(a), v = sin(a);
    g.thickLine(x+r*0.886*u,y+r*0.925*v,x+r*0.918*u+2.1,y+r*0.976*v-0.6,
      1.6,mix(INK,BLUE,Math.max(0,-v)*0.73),AA);
  }
  g.fillEllipse(x,y,r*0.855,r*0.894,INK,AA);
  g.fillEllipse(x,y,r*0.795,r*0.832,RED,AA);
  if (flip<1) {
    g.fillEllipse(x,y,r*0.72,r*0.76,INK,AA);
    for (let k=0; k<4; k++) {
      const a = angle+k*TAU/4;
      g.thickLine(x,y,x+0.69*r*cos(a),y+0.69*r*sin(a),3.6,BLUE,AA);
    }
    g.fillCircle(x,y,r*0.3,SHADE,AA);
    g.fillCircle(x,y,r*0.19,YELLOW,AA);
  }
  for (let i=0; i<8; i++) {
    const a = angle+i*TAU/8;
    g.fillCircle(x+r*0.755*cos(a),y+r*0.794*sin(a),0.87,i%2 ? 0xffc955 : 0xffe9bc,AA);
  }
  plate(g,x,y,r,pair,flip);
}

function town(g,t,n) {
  g.gradient(0,0,160,48,[mix(0x29b6e3,0x171f58,n),mix(0xffedc9,0x66558f,n)]);
  g.fillCircle(129,12,8,mix(0xffeeab,0xffebb8,n),AA);
  for (let i=0; i<6; i++) {
    const x = wrap(i*35-7*t,210)-22, y = 3+rand(i,9)*20;
    g.fillEllipse(x+8,y,12,2,mix(0xfff9d7,0x95679c,n));
    g.fillEllipse(x+5,y-2,5.5,3,mix(0xfff9d7,0x95679c,n));
  }
  for (let i=0; i<20; i++) {
    const x = Math.floor(wrap(i*12-9*t,240))-12;
    const y = Math.floor(6+0.09*x+8*rand(i,1));
    g.fillRect(x,y,13,40,mix(0x68a3bb,0x342f68,n));
    g.fillRect(x+3,y-3,4,4,mix(0x68a3bb,0x342f68,n));
  }
  // The descending terraces scroll behind the car, separated by the curb.
  const stucco = [0xe9a174,0xf7d994,0xd19188,0x88c4bb,0xffdbac];
  for (let i=0; i<10; i++) {
    const x = Math.floor(wrap(i*24-20*t,240))-25;
    const y = Math.floor(10+0.08*x+rand(2,i)*8);
    const c = mix(stucco[i%5],0x282956,n*0.83);
    const roof = mix(0xb05d4c,0x321f49,n);
    g.fillRect(x,y,25,72-y,c);
    g.fillRect(x+16,y,9,72-y,mix(c,INK,0.35));
    g.fillRect(x+4,y+24,9,46-y,mix(c,INK,0.62));
    g.fillRect(x+14,y-8,4,7,roof);
    g.hline(x+13,y-9,6,roof);
    g.fillPolygon([[x-1,y+1],[x+8,y-6],[x+18,y+1]],c);
    g.fillPolygon([[x+8,y-6],[x+18,y-6],[x+25,y+1],[x+16,y+1]],roof);
    g.line(x-1,y+1,x+8,y-6,roof);
    g.line(x+8,y-6,x+17,y+1,roof);
    for (let a=0;a<3;a++) for (let b=0;b<2;b++) {
      g.fillRect(x+3+7*a,y+3+b*10,4,6,mix(0x587184,rand(i,a,b)>0.32 ? 0xffcb6a : 0x202247,n));
      g.hline(x+3+7*a,y+9+b*10,5,mix(IVORY,0x443867,n));
    }
  }
}

function street(g,t,n,d,hour) {
  const road = mix(0x617796,0x363460,n);
  g.fillPolygon([[0,lane(0)-11],[160,lane(160)-11],[160,81],[0,81]], road);
  g.thickLine(0,lane(0)-10,160,lane(160)-10,4.5,mix(0xe4a66d,0x695076,n),AA);
  for (let i=0;i<8;i++) {
    const x = wrap(i*26-52*t,208)-26;
    g.thickLine(x,lane(x)-10,x+12,lane(x+12)-10,4,IVORY,AA);
  }
  for (let i=0; i<4; i++) {
    const x = wrap(i*60-72*t,240)-36;
    g.fillPolygon([[x,lane(x)+6],[x+30,lane(x+30)+6],[x+27,lane(x+27)+10],[x-3,lane(x-3)+10]],
      mix(IVORY,0xf1b078,n),AA);
  }
  for (let i=0; i<21; i++) {
    const x = wrap(i*10.3-72*t,216)-14, k = -2+rand(i,5)*21;
    g.line(x,lane(x)+k,x+6,lane(x+6)+k,0x424e72);
  }
  if (!hour) {
    // Both axles cross this raised board. The back follows the front by
    // one wheelbase at the same road speed.
    const x = 121-d*72, y = lane(x);
    if (x>-32 && x<205) {
      g.fillPolygon([[x-19,y+1],[x-9,y-6],[x+5,y-5],[x+20,y+6]],0x542534,AA);
      g.fillPolygon([[x-18,y],[x-7,y-7],[x+5,y-5],[x+19,y+4]],YELLOW,AA);
      g.thickLine(x-17,y,x+13,y+3,2,RED,AA);
    }
  } else if (Math.abs(d)<3.6) {
    const x = 110-d*72;
    for(let i=0; i<7; i++) for (let j=0; j<3; j++) {
      const u = x+j*6-i*4, v = lane(u)-12+i*6;
      g.fillPolygon([[u,v],[u+6,v+1],[u+2,v+7],[u-4,v+6]],(i+j)%2 ? INK : IVORY);
    }
  }
}

// Board corners are hung from the two axle heights. This lets the nose
// pitch up at the hump without tugging the driver's face out of shape.
function body(g,rear,front,n) {
  const up = x => rear+(front-rear)*clamp((x-31)/90,0,1);
  const shape = (p,c) => g.fillPolygon(p.map(([x,y])=>[x,y-up(x)]),c,AA);
  const stripe = (x,y,u,v,w,c) => g.thickLine(x,y-up(x),u,v-up(u),w,c,AA);
  shape([[3,22],[88,29],[150,33],[162,48],[148,63],[8,49]],INK);
  shape([[7,24],[101,31],[149,34],[154,54],[139,60],[11,46]],0xaf4b30);
  shape([[7,23],[92,29],[141,35],[145,55],[10,44]],0xf58c32);
  shape([[6,23],[144,34],[147,42],[8,31]],0xffbb46);
  shape([[146,35],[157,39],[160,51],[146,58]],SHADE);
  stripe(5,23,146,34,2.5,IVORY);
  stripe(9,31,145,42,1.5,0x853342);
  stripe(9,46,149,59,2,0x622943);
  stripe(51,41,108,46,10,RED);
  stripe(51,40,108,45,1.5,IVORY);
  for (let i=0; i<13; i++) {
    const x = 46+rand(i,3)*50, y = 24+x*0.08+rand(i,4)*4;
    stripe(x,y,x+3+rand(i,1)*8,y+0.6,0.9,0xca6330);
  }
  for (const x of [51,86,145]) {
    g.fillCircle(x,27+x*0.08-up(x),1.8,INK,AA);
    g.fillCircle(x,26.6+x*0.08-up(x),1.1,0x9cc0c3,AA);
  }
  // A lightning bolt in yellow enamel, then a tin headlight.
  const p = [[68,33],[80,33],[72,40],[80,40],[60,51],[67,43],[60,43]];
  shape(p.map(([x,y])=>[x+1.4,y+1.4]),SHADE);
  shape(p,YELLOW);
  g.fillCircle(152,43-up(152),5.2,INK,AA);
  g.fillCircle(153,42-up(153),3.8,0xffec86,AA);
  g.fillCircle(154,41-up(154),1.9,0xfff6d8,AA);
  if (n>0) g.fillCircle(154,42-up(154),7.5,0xffb649,{a:0.22*n,aa:true});
}

function pilot(g,t,rise,cheer) {
  const bob = sin(TAU*t*2.5)*0.55 + 0.5*sin(TAU*t*1.5);
  const x = 64 + 1.25*sin(TAU*t/4)-1.7*cheer;
  const y = 17.5 - 0.52*rise + bob;
  // Two scarf tails, each with a travelling wave fixed at the knot.
  for (let k=0; k<2; k++) {
    const ribbon = [];
    for (let i=0;i<13;i++) {
      const r = i/12;
      ribbon.push([x-7-r*(52-14*k),y+8-Math.min(1,1.8*r)*(14-3*k)+r*4*sin(8*r-TAU*t*2.5+k)]);
    }
    const tail = ribbon.map(([u,v])=>[u,v+4.8+k]).reverse();
    g.fillPolygon([...ribbon,...tail].map(([u,v])=>[u,v+1.5]),INK,AA);
    g.fillPolygon([...ribbon,...tail],k ? 0x11efbe : 0x047f92,AA);
    for (let i=10; i<12; i++) g.line(ribbon[i][0],ribbon[i][1],ribbon[i][0]-1,ribbon[i][1]+4,IVORY);
  }
  // Face in profile, an ear flap and a big wraparound flying visor.
  g.fillEllipse(x,y+15,16,9,INK,AA);
  g.fillCircle(x,y,16,INK,AA);
  g.fillCircle(x,y-0.1,14.6,RED,AA);
  g.fillPolygon([[x-7,y-14],[x-3,y-15],[x+3,y-15],[x-4,y-9],[x-7,y-4],[x-10,y-4]],IVORY,AA);
  g.line(x-12,y-7,x-8,y-11,0xffaa83);
  g.fillEllipse(x+6,y+5,10.5,10,0xffae65,AA);
  g.fillCircle(x+16,y+5,2.8,0xf88447,AA);
  g.fillEllipse(x+8,y+5,3.2,1.8,0xec5540,AA);
  g.fillEllipse(x+11,y+8.5,3.2,1.8,INK,AA);
  g.hline(x+9,y+8,5,IVORY);
  g.thickLine(x-14,y-0.5,x+11,y-1,4.8,INK,AA);
  g.fillRoundRect(x+0.5,y-6,18,10.8,4.8,INK,AA);
  g.fillRoundRect(x+2,y-4.8,15,7.2,3.4,0x15648a,AA);
  g.thickLine(x+4,y+0.5,x+8,y-3.5,1.9,0x98feef,AA);
  g.thickLine(x+8,y+1,x+12,y-3,1.35,IVORY,AA);
  g.fillCircle(x-7,y+4,6.2,INK,AA);
  g.fillCircle(x-7,y+4,4.4,0xec6c2d,AA);
  g.fillCircle(x-7,y+4,2.7,YELLOW,AA);
  g.hline(x-9,y+4,4,INK);
  g.thickLine(x-10,y+11,x+5,y+14,4.5,0x1dd6b0,AA);
  // The wheel turns a little. On the hour the near hand launches upward.
  const ax = 90+1.6*sin(TAU*t/3), ay = 24-rise;
  g.thickLine(ax+6,ay+12,ax,ay,3.5,INK,AA);
  g.thickLine(ax-5,ay+6,ax+6,ay-7,3.6,INK,AA);
  g.thickLine(ax-3,ay+5,ax+5,ay-5,1.2,RED,AA);
  const fistX = ax-3*cheer, fistY = ay-(12-0.38*rise)*cheer;
  const elbow = [x+16+3*cheer,y+15-3*cheer];
  g.stroke([[x+8,y+15],elbow,[fistX-1,fistY+2]],7.3,INK,AA);
  g.stroke([[x+7,y+14],elbow,[fistX-1,fistY+1]],4,0x26a5b0,AA);
  g.fillCircle(fistX,fistY,5.3,INK,AA);
  g.fillCircle(fistX+0.5,fistY-0.5,3.9,IVORY,AA);
  g.fillCircle(fistX-2.6,fistY+0.9,2.1,YELLOW,AA);
  g.vline(fistX-0.8,fistY-4,2,0xd7944a);
  g.vline(fistX+1.2,fistY-4,2,0xd7944a);
}

function finish(g,d) {
  // Pressed-paper finish banner in the far lane, then a spray of tickets.
  const x = 115-d*48;
  g.thickLine(x+35,4,x+30,70,3,INK,AA);
  for (let i=0;i<14;i++) for (let j=0;j<3;j++) {
    const px = x+31-(i+1)*6, py = j*5+2*sin(i*0.57+TAU*d);
    g.fillRect(px,py,6,5,(i+j)%2 ? IVORY : INK);
  }
  for (let i=0; i<42; i++) {
    const dt = d+1.3-rand(i,33)*1.4;
    if (dt<0 || dt>3.8) continue;
    const u = rand(i,34)*244-53*dt;
    const v = 11*dt**2-6*dt+8*sin(dt*TAU+i)-11;
    g.thickLine(u,v,u+3.4*cos(i+dt*9),v+3.5*sin(dt*7-i),2,
      [YELLOW,RED,IVORY,0x19ebc9][i%4],AA);
  }
}

export default {
  name: 'Tin Can Derby',
  blurb: 'Read hours on the back wheel and minutes on the front. A bump flips the front plate each minute, and both plates turn as the driver raises a fist at the hourly finish.',
  fps: 30,
  frame(g,ctx) {
    const { fields:f, night:n } = ctx;
    ctx.lcd.backlight(1-0.62*n);
    const t = f.h*3600+f.m*60+f.sec;
    const d = f.sec>30 ? f.sec-60 : f.sec;
    const hour = d<0 ? f.m===59 : f.m===0;
    const hop = (s,w) => Math.max(0,1-(s/w)**2);
    const cheer = hour ? ease.inOutQuad(progress(d,-1.2,-0.38))*ease.inOutQuad(progress(d,1.8,0.8)) : 0;
    const front = (hour ? 9*hop(d+0.12,1) : 5*hop(d,0.4)) + 0.46*sin(TAU*t*3);
    const rear = (hour ? 7*hop(d-0.15,1) : 4*hop(d-1.25,0.36)) + 0.51*sin(TAU*t*3+1.2);
    const flip = ease.outQuad(progress(Math.abs(d),0.055,0.67));
    town(g,t,n);
    if (hour && Math.abs(d)<5) finish(g,d);
    street(g,t,n,d,hour);
    g.thickLine(20,lane(20),144,lane(144),6,0x202443,{aa:true,a:0.71});
    // Specks of the hot, dusty street leave the rear contact patch.
    for (let i=0; i<7; i++) {
      const u = (t*2+rand(i,21))%1;
      const y = lane(31)-2-rear-4*u*(1-u)*(3+12*rand(i,27));
      g.thickLine(23-36*u,y,20-36*u,y-0.5,1.5,IVORY,{a:0.8*(1-u),aa:true});
    }
    g.fillEllipse(145,47-front,14,19,INK,AA);
    pilot(g,t,rear*0.55+front*0.45,cheer);
    body(g,rear-4.7,front-1.3,n);
    wheel(g,31,lane(31)-22.9-rear,22.9,TAU*t/2,f.hh,hour ? flip : 1);
    wheel(g,121,lane(121)-29-front,29,TAU*t*0.4,f.mm,flip);
  },
};
