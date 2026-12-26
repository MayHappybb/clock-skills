// A miniature opera house in oxblood, kingfisher blue and fire-gilt brass.
// The frog sits in front of the proscenium, the fly behind it until the
// hour, when the king lunges and the singer flies out over the footlights.
import { sin, cos, TAU, mix, progress, lerp, rand } from '../js/kit.js';

const A = {aa:true};
const ink = 0x200f2a, gold = 0xffcb46, brown = 0x995027, pearl = 0xfff2b8;
const green = 0x94da44, jade = 0x269756;
const ease = (t,a,b) => {
  const u = progress(t,a,b);
  return u*u*(3-2*u);
};
const arch = (t,a,b,c,d) => ease(t,a,b)*(1-ease(t,c,d));

// Each length of gold cord begins with a point. Another pair of numbers
// gives a straight, six numbers a cubic. These short paths are flattened
// just once, before any frames are drawn.
function cord(x,y,...segments) {
  const p = [[x,y]];
  for(const seg of segments) {
    if(seg.length===2) p.push(seg);
    else {
      const [a,b,c,d,u,v] = seg;
      for(let i=1;i<=6;i++) {
        const t=i/6, q=1-t;
        p.push([q*q*q*x+3*q*q*t*a+3*q*t*t*c+t*t*t*u,
                q*q*q*y+3*q*q*t*b+3*q*t*t*d+t*t*t*v]);
      }
    }
    [x,y] = p[p.length-1];
  }
  return p;
}

const six = cord(19,3,[14,-4,1,2,1,20],[1,38,20,38,20,23],
  [20,13,8,11,2,20]);
const embroidery = [
  [cord(10.5,0,[23,-1,23,32,10.5,32],[-2,33,-2,0,10.5,0])],
  [cord(2,7,[8,6,10,3,12,0],[12,31]),cord(4,31,[20,31])],
  [cord(2,7,[2,-2,20,-4,20,8],[20,18,4,20,1,31],[7,27,17,37,20,28])],
  [cord(1,5,[5,-3,19,-2,19,7],[19,12,14,15,8,15],[14,15,20,17,20,23],[20,33,6,35,1,27])],
  [cord(15,0,[0,22],[21,22]),cord(15,0,[15,32])],
  [cord(19,0,[3,0],[2,14],[12,9,20,14,20,22],[20,34,7,35,1,27])],
  [six],
  [cord(1,6,[2,0],[19,0],[21,6,6,17,6,32])],
  [cord(10.5,15,[23,11,20,0,11,0],[0,0,-2,11,10.5,15],
    [24,19,22,32,10,32],[-2,32,-2,19,10.5,15])],
  [six.map(([x,y])=>[21-x,32-y])],
];

// Register short diagonal stitches by distance along the path, so they
// stay sewn to the velvet as its folds travel from left to right.
const floss = embroidery.map(paths => {
  const result = [];
  for(const p of paths) {
    let next = 1.8;
    for(let j=1;j<p.length;j++) {
      const [x,y] = p[j-1], dx=p[j][0]-x, dy=p[j][1]-y;
      const d = Math.hypot(dx,dy);
      const u = dx/d, v=dy/d;
      for(;next<d;next+=3.6) {
        result.push([x+u*next,y+v*next,1.5*v+0.6*u,-1.5*u+0.6*v]);
      }
      next-=d;
    }
  }
  return result;
});

// A strand casts a burgundy shadow. Its broad vertical stitches catch
// other colours of the gold thread than the narrow cross strokes do.
function braid(g,label,cx,cy,z,fold,drop,gleam) {
  if(fold<0.1 || cy<-31) return;
  for(let i=0;i<2;i++) {
    const n = +label[i];
    const xy = (x,y) => {
      const u=cx+(x-25+i*29)*z;
      return [u,cy+(y-16)*z*fold+drop(u)];
    };
    const paths = embroidery[n].map(line=>line.map(p=>xy(...p)));
    const small = z<1;
    const weight = z*(small?5.6:4.8);
    const layers = small
      ? [[1,1,1.3,0x170d22],[0,0,1,0xffdf80],[0,-0.4,0.36,pearl]]
      : [[1.4,2,1.28,0x5c0721],[0,0.5,1.12,0xd77d21],
         [0,-0.25,0.88,gold],[-0.6,-0.9,0.41,pearl]];
    for (const [ox,oy,b,col] of layers) {
      for (const line of paths) {
        for (let j=1;j<line.length;j++) {
          const [x,y]=line[j-1], [u,v]=line[j];
          const down = Math.min(1,Math.abs(y-v)/(Math.abs(x-u)+0.1));
          const width = weight*b*fold*(0.72+0.38*down);
          g.thickLine(x+ox,y+oy,u+ox,v+oy,width,col,A);
        }
      }
    }
    if (!small) {
      for (const [u,v,dx,dy] of floss[n]) {
        const [x,y]=xy(u,v);
        g.thickLine(x-dx,y-dy,x+dx,y+dy,1.08,0xdb7721,{aa:true,a:0.58});
      }
      const tips = paths[0];
      const gems = [];
      if ([2,3,6,9].includes(n)) gems.push(tips[0]);
      if ([3,5,7].includes(n)) gems.push(tips[tips.length-1]);
      for(const [x,y] of gems) {
        g.fillCircle(x,y,z*2.85,0xe99429,A);
        g.fillCircle(x-0.45,y-0.7,z*2.35,gold,A);
        g.fillCircle(x-1,y-1.6,z*0.92,pearl,A);
      }
      // The thread flashes briefly as the light travels up the folds.
      for (const [x,y] of tips) {
        const a=1-Math.abs(y+0.35*x-gleam)/5;
        if(a>0) g.fillCircle(x-0.4,y-0.6,2.1,0xfffbd4,{aa:true,a});
      }
    }
  }
}

function curtain(g,mm,lift,phase) {
  const y = 64-82*lift+1.35*sin(phase);
  if(y<-9) return;
  const drift = 0.6*sin(phase*2)+0.45*sin(phase*3);
  const drop = x => 1.6*sin(0.085*x+phase) + (x-110)*(0.03*cos(phase)-0.36*lift*(1-lift));
  const gleam = 38 + 61*sin(phase+0.5);
  for(let x=55;x<160;x++) {
    const crest = 0.5 + 0.5*cos((x+drift)*0.325+0.66*sin(x*0.14+phase));
    const c = mix(0x54072c,0xe61a3f,crest);
    const tail = y+drop(x)+1.55*cos(x*0.31+drift);
    if(tail<0) continue;
    g.gradient(x,0,1,tail,[mix(c,ink,0.32),mix(c,0xff4e57,0.09*crest),c,mix(c,ink,0.24)]);
    g.hline(x,tail-4,1,0x8b3e24);
    g.hline(x,tail-3,1,mix(brown,gold,crest));
    g.vline(x,tail-1,2,mix(0xc1791d,pearl,crest));
    if(x%3===0) {
      const length = 2.7+1.5*cos(x*0.22+phase);
      g.thickLine(x,tail+1,x+0.85*drift,tail+length,1.3,0xd5812b,A);
      g.fillCircle(x+0.85*drift,tail+length,0.77,gold,A);
    }
  }
  braid(g,mm,110+drift,y-33,1.27,1,drop,gleam);
  for(const x of [68,152]) {
    const v = y-32+drop(x);
    g.fillPolygon([[x,v-6],[x+2.5,v],[x,v+6],[x-2.5,v]],0xd28537,A);
    g.fillPolygon([[x,v-4],[x,v+4],[x-2.5,v]],pearl,A);
    for(const dy of [-10,10]) g.fillCircle(x,v+dy,1,gold,A);
  }
}

function stage(g,phase,lift,t,flight) {
  g.clip(54,lift>0?0:52,106,80);
  g.gradient(54,0,106,75,[0x100d29,0x163268,0x3789a0]);
  g.unclip();
  if (lift>0) {
    g.fillPolygon([[96,0],[126,0],[149-34*flight,68],[70-34*flight,68]],0x93fff7,{aa:true,a:0.19});
    // The microphone is nearly as tall as its owner.
    g.thickLine(94,46,94,68,1.5,ink,A);
    g.fillEllipse(94,68,6,1.6,ink,A);
    g.fillRoundRect(90,38,8,12,4,ink,A);
    g.fillRoundRect(91,39,6,9,3,0x87bac5,A);
    for(let i=0;i<3;i++) g.hline(92,41+i*2,4,0x223c60);
    g.thickLine(89,45,89,48,1.5,gold,A);
    g.arc(94,46,4.5,6,1.5,4.72,gold,A);
  }
  g.gradient(54,68,106,9,[0x413552,0x1e122a]);
  g.fillEllipse(110,69,32,2.6,0x86dde4,{aa:true,a:0.34});
  if(flight>0) {
    // Paper salutes from the two trapdoors rise behind the escaping fly.
    for(let k=0;k<38;k++) {
      const age = (t+1.55-0.36*rand(k,2))/(2.4+0.54*rand(k,3));
      if(age<=0 || age>=1) continue;
      const dx = age*(44+42*rand(k,5));
      const x = k%2 ? 63+dx : 154-dx;
      const y = 74-4*age*(1-age)*(41+32*rand(k,7));
      g.thickLine(x,y,x+2.5*cos(13*t+k),y+2.8*sin(9*t+k),1.55,
        [0xf85168,gold,0x68eae9,pearl][k%4],A);
    }
  }
  g.fillRect(54,76,106,4,ink);
  for(let i=0;i<10;i++) {
    const x = 64+i*10;
    g.fillCircle(x,76,3.9,0xff852b,{aa:true,a:0.2+0.1*sin(phase*4+i)});
    g.fillCircle(x,76,2.2,gold,A);
    g.fillCircle(x,75.5,1.4,pearl,A);
  }
}

function crown(g,x,y,a) {
  const p = (u,v) => [x+u*cos(a)-v*sin(a),y+v*cos(a)+u*sin(a)];
  g.fillPolygon([p(-8,0),p(-10,-8),p(-4,-4),p(0,-10),p(4,-4),p(10,-8),p(8,0)],gold,A);
  g.thickLine(...p(-7,0),...p(7,0),2.7,brown,A);
  g.thickLine(...p(-7,-1),...p(7,-1),1.4,pearl,A);
  for(const u of [-10,0,10]) g.fillCircle(...p(u,u===0?-10:-8),1.45,pearl,A);
  g.fillPolygon([p(0,-7),p(2,-4),p(0,-2),p(-2,-4)],0xe51f44,A);
}

function sovereign(g,sec,t,phase,duck,act,tongue) {
  const cadence = sec%12;
  const glass = arch(cadence,2.8,3.6,6.7,7.5);
  const blink = 1-0.9*arch(sec%4,2.22,2.33,2.39,2.51)*(1-act);
  const nod = 1.45*sin(phase*2);
  const x = 28+1.55*sin(phase)+2.3*act;
  const y = 23+nod+12.7*duck-1.5*tongue;
  const roll = sin(phase*3)*0.07;

  // A powdered ermine collar with the tails left in.
  g.fillEllipse(x-1,y+21,22,12,0xac1742,A);
  for(let i=0;i<8;i++) {
    const u=x-18+i*4.7, v=y+14+3*sin(i*0.45);
    g.fillCircle(u,v,4.5,pearl,A);
    g.fillEllipse(u,v+1.3,0.85,1.45,ink,A);
  }
  g.fillEllipse(x,y+7,18.8,10.6,jade,A);
  g.fillEllipse(x+0.8,y+5.7,18.3,10.1,green,A);
  g.fillEllipse(x+2.3,y+10.5,13.9,5.8,0xc5f065,A);
  for(const dir of [-1,1]) {
    const u=x+2+dir*9, v=y+dir*roll*6;
    g.fillCircle(u,v,8.35,jade,A);
    g.fillCircle(u,v-0.7,7.8,green,A);
    g.fillEllipse(u+0.4,v,6.25,6.5*blink,0xfff7ce,A);
    if(blink>0.26) {
      const lookX = (2.65+0.61*sin(phase*2))*(1-duck);
      const lookY = lerp(1.15*cos(phase)-act, -2.8, duck);
      const px=u+0.4+lookX, py=v+lookY*blink;
      g.fillEllipse(px,py,3.23,3.65*blink,ink,A);
      g.fillCircle(px+0.8,py-1.4*blink,1.08*blink,0xffffff,A);
    } else g.thickLine(u-5,v,u+5,v,1.5,ink,A);
    g.fillEllipse(x+dir*13+1,y+7,3.1,1.5,0xff8e61,A);
    g.fillCircle(x+4+dir*1.6,y+5,0.9,jade,A);
  }
  const gape = 0.6+2.7*act;
  g.fillEllipse(x+3,y+10.6,9.7,gape,ink,A);
  if(act>0.12) g.fillEllipse(x+4,y+10.6+gape*0.45,5.3,gape*0.41,0xe43860,A);
  g.thickLine(x-9,y+8.6,x-4,y+11,1.32,ink,A);
  g.thickLine(x+10,y+10.9,x+14.4,y+8.4,1.32,ink,A);
  crown(g,x-1,y-6,roll-0.08+0.28*duck);

  // Lorgnette on a long stick. The lens follows the right eye.
  const lensX = lerp(50.5,x+11,glass), lensY = lerp(38+nod,y,glass);
  g.thickLine(lensX+2,lensY+6,lensX+3,lensY+20,2.5,brown,A);
  g.thickLine(lensX+2,lensY+6,lensX+3,lensY+20,0.94,gold,A);
  g.fillCircle(lensX,lensY,7.8,0x5bdde9,{aa:true,a:0.29});
  g.ring(lensX,lensY,6.8,8.7,brown,A);
  g.ring(lensX,lensY-0.4,7.1,8.3,gold,A);
  g.arc(lensX,lensY,4.9,6.1,4.8,5.99,0xffffff,A);
  g.fillCircle(lensX+3,lensY+14.5,3.1,jade,A);
  for(let i=0;i<3;i++) g.fillCircle(lensX+2.6,lensY+13+i*1.8,1.35,green,A);
  return [x+4,y+10.5];
}

function balcony(g,hh,flip,phase) {
  g.fillRect(0,43,60,37,ink);
  g.gradient(0,44,61,4,[pearl,gold,brown]);
  g.gradient(0,48,59,32,[0x481e36,0xc86a25,0x8e462b,0x31162c]);
  for(const dir of [-1,1]) {
    const x=29.5+dir*25;
    g.thickLine(x,49,x,76,2.5,gold,A);
    for(let i=0;i<3;i++) {
      const y=53+i*9;
      g.fillCircle(x,y,4.2,brown,A);
      g.ring(x,y,2.1,3.4,gold,A);
      g.fillCircle(x-1,y-1,1,pearl,A);
    }
  }
  g.fillRoundRect(7,48,45,32,7,0x201630,A);
  g.fillRect(7,62,45,3,brown);
  g.hline(7,62,45,gold);
  const h=28*flip;
  g.fillRoundRect(8,63.8-h/2,43,h,4,0x075270,A);
  g.roundRect(7,63.8-h/2,45,h,4,gold,{aa:true,t:1.45});
  braid(g,hh,29.5,63.6,0.62,flip,()=>0,0);
  for(let i=0;i<3;i++) {
    const x=9.5+i*3.5;
    g.fillEllipse(x,44.1+0.55*sin(phase*6+i),1.7,2.9,jade,A);
    g.fillCircle(x,43.5+0.55*sin(phase*6+i),1.65,green,A);
  }
}

// A buzzing tenor in white gloves, scarlet bow tie and patent shoes.
function tenor(g,x,y,z,t) {
  const p = (u,v)=>[x+u*z,y+v*z];
  const sing = 0.5+0.5*sin(t*11);
  const beat = sin(t*TAU*7);
  for(const d of [-1,1]) {
    const tip = -8+7*beat+3.8*(1.17-z);
    g.thickLine(...p(d*5,2),...p(d*(18+3*beat),tip),9*z,0xa8efff,{aa:true,a:0.76});
    g.thickLine(...p(d*7,0),...p(d*(18+3*beat),tip-1),1.35*z,pearl,A);
    g.thickLine(...p(d*3,9),...p(d*4,17),1.5*z,ink,A);
    g.fillEllipse(...p(d*5,17),3.6*z,1.7*z,ink,A);
    const hand=p(d*15,d===1?-6*sing:8);
    g.thickLine(...p(d*4,6),...hand,2*z,ink,A);
    g.fillCircle(...hand,2.25*z,pearl,A);
    g.thickLine(...p(d*3,-9),...p(d*7,-16),1.24*z,ink,A);
    g.fillCircle(...p(d*7,-16),1.67*z,gold,A);
  }
  g.fillEllipse(...p(0,6),6.5*z,8.7*z,ink,A);
  g.fillPolygon([p(-4,3),p(0,12),p(4,3)],pearl,A);
  g.fillCircle(...p(0,-3),10*z,ink,A);
  for(const d of [-1,1]) {
    g.fillEllipse(...p(d*4.4,-6.5),4.36*z,5.65*z,0xfffbd9,A);
    g.fillEllipse(...p(d*4.4-1,-6),2.12*z,3*z,ink,A);
    g.fillCircle(...p(d*4.4-1.6,-7.5),0.83*z,0xffffff,A);
    g.fillPolygon([p(0,7),p(d*6,4.5),p(d*5,9.5)],0xff3054,A);
  }
  g.fillEllipse(...p(0,2),3.28*z,(1.2+2*sing)*z,0xf33b5c,A);
  g.fillEllipse(...p(0,1.6),2.27*z,(0.8+1.45*sing)*z,ink,A);
}

export default {
  name: 'Command Performance',
  blurb: 'Read the hour on the royal box and the minutes in gold braid on the curtain. A fly sings at every curtain call and escapes the king’s tongue on the hour.',
  fps: 30,
  frame(g,ctx) {
    const {hh,mm,m,sec} = ctx.fields;
    const t = sec>30 ? sec-60 : sec;
    const hour = sec>30 ? m===59 : m===0;
    const phase = TAU*sec/6;
    const lift = hour ? arch(t,-3.8,-2.55,2.1,3.6) : arch(t,-1.45,-0.42,0.36,1.65);
    const duck = hour ? arch(t,-1.64,-0.28,0.44,1.34) : 0;
    const tongue = hour ? arch(t,-2.28,-1.85,-1.77,-1.42) : 0;
    const flight = hour ? arch(t,-2.11,-0.25,0.55,1.94) : 0;
    const flip = hour ? ease(Math.abs(t),0.05,0.57) : 1;
    ctx.lcd.backlight(1-0.64*ctx.night);

    stage(g,phase,lift,t,flight);
    const bug = () => {
      const x = lerp(115+3*sin(phase*4),30,flight);
      const y = lerp(36+3*cos(phase*3),11,flight)-2.5*sin(Math.PI*flight);
      tenor(g,x,y,1.17-0.55*flight,t);
    };
    if(lift>0 && flight===0) bug();
    curtain(g,mm,lift,phase);
    g.gradient(0,0,55,47,[0x042540,0x0c5263,0x243050],{angle:20});
    for(const x of [0,54]) {
      g.gradient(x,0,6,45,[brown,pearl,gold,brown],{angle:0});
      for(const y of [0,39]) g.gradient(x-1,y,8,4,[gold,brown,pearl]);
    }
    const [mx,my] = sovereign(g,sec,t,phase,duck,lift,tongue);
    balcony(g,hh,flip,phase);
    if(tongue>0) {
      const tipX = mx+66*tongue, tipY = my+2*tongue;
      g.thickLine(mx,my,tipX,tipY,4.5,0xff4161,A);
      g.thickLine(mx,my-1,tipX,tipY-1,1.2,0xff9391,A);
      g.fillEllipse(tipX,tipY,5.5,3.2,0xff5571,A);
    }
    if(flight>0) bug();
  },
};
