// Biscuits. Instead of rotating the three arc boards to a common local
// frame, keep the trefoil upright. Its top horns are ears, its two tilted
// leaves reach towards us like paws. Strokes follow their skew. A close
// opal sheet merges the tufts, leaving the bright pads clearly separated.
import { set, over, hex, clamp, smoothstep as s } from '../js/kit.js';
import { clock } from './_lightbox.js';

const {sin,cos,sqrt,abs,floor}=Math;
const [soot,ginger,cream,nose,eye,rose,mint,white] =
  ['120607','f67022','ffdd9b','ff7481','62ffdc','ff9d96','90fff0','fff8cd'].map(hex);

// Tubular cat-tail numerals in a twelve by twenty-seven millimetre box.
const paw = [
  [[5,0,10,1,13,6,13,20,10,26,5,27,0,23,0,7,2,2,5,0]],
  [[1,6,7,0,7,27],[1,27,13,27]],
  [[0,5,4,0,10,0,13,5,12,10,1,23,0,27,13,27]],
  [[0,3,4,0,10,0,13,4,12,10,8,13,4,13,9,13,13,17,13,23,9,27,3,27,0,25]],
  [[10.6,27,10.6,0],[2,0,-.3,16,14,16]],
  [[13,0,1,0,0,12,6,11,11,13,13,17,12,23,10,26,4,27,0,25]],
  [[12,0,6,1,1,7,0,19,1,24,6,27,11,26,13,21,12,15,8,12,4,12,0,16]],
  [[0,2,0,0,13,0,11,6,6,18,4,27]],
  [[6,12,1,9,0,4,3,0,10,0,13,5,11,10,6,12,1,16,0,22,3,27,10,27,13,22,12,16,6,12]],
  [[13,11,9,15,3,15,0,10,0,4,4,0,10,1,13,6,12,19,8,26,2,27]]
];

// Precompute the ink at rest on each non-uniform lattice. To knead, peel
// the pad from the top, curl it under, then press it flat from heel to toe.
function outline(x,y,path) {
  let best=1e3;
  for(const points of path) for(let i=2;i<points.length;i+=2) {
    const ax=points[i-2], ay=points[i-1];
    const dx=points[i]-ax, dy=points[i+1]-ay;
    const u=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1));
    best=Math.min(best,(x-ax-dx*u)**2+(y-ay-dy*u)**2);
  }
  return s(3.28,1.02,sqrt(best));
}
function mapPad(l) {
  const right=l.panel===1;
  const x=abs(l.x), y=l.y;
  const outer=x>30;
  const column=right===outer ? 1:0;
  const u=(x-(outer ? 40.9:19.1))*(right?1:-1)+6.5;
  return {i:l.i,right,column,x,y,ink:paw.map(shape=>outline(u,y-4,shape))};
}
function kitten(ctx,t,blink,lick,breathe) {
  const dim=1-.57*ctx.night;
  const look=2.8*sin(.59*t)+1.9*sin(1.34*t);
  for (const {x,y,i,w,u,v} of ctx.state.head) {
    const a=abs(x), b=y-breathe;
    const brow=abs(a-14), ey=(b+36)*blink;
    let c=ginger,k=.52+.11*cos(.25*x+t);
    // Dark stripes meet over the nose and run back up the forehead.
    if (b<-44 && abs(a-9)<(-b-42)*.26 || b<-39 && a<(-b-39)*.24) k=.16;
    if(a>21 && b< -43 && a<-b*.61 && b< -45-abs(a-29)*.7) {c=nose;k=.55;}
    if ((u===20 || v===20) && a>13) k=.21;
    if (b> -22-.23*a && a<18) {c=cream;k=.86;}
    if(a<4.3 && b< -20 && b> -26) {c=nose;k=1;}
    if (brow<8.2 && abs(ey)<7.5) {
      c=soot;k=1;
      if(brow*brow+ey*ey<33 && abs(a-14-look*(x<0?-1:1))>2.2) c=eye;
      if(ey<-1 && abs(a-11)<2.15) c=white;
    }
    if (b> -30 && b< -24 && a>16) {c=rose;k=.87;}
    if (abs(a-5)<2.1 && b> -21 && b< -17) {c=soot;k=1;}
    if (a<3.4 && b> -18 && b< -18+10*lick) {c=nose;k=1;}
    if(w>=19) k=.11;
    set(ctx,i,c,k*dim);
  }
}

export default {
  name:'Making Biscuits',
  blurb:'A ginger cat kneads the time into a blanket. Hours glow in its left paw, minutes in the right. Both paws curl on the hour, then the cat sticks out its tongue.',
  layouts:['arc-trio'], look:{look:'opal',gap:1.1}, fps:60, brightness:.49, dither:true,
  init(ctx) {
    ctx.state.head=ctx.leds.filter(l=>l.panel===0);
    ctx.state.pads=ctx.leds.filter(l=>l.panel!==0).map(mapPad);
  },
  frame(ctx) {
    const {h,m,t,phase,hour}=clock(ctx);
    const dim=1-.57*ctx.night;
    const lick=hour>0 && hour<2.8 ? s(.5,1.3,hour)*s(2.8,1.6,hour):0;
    const blink=1+6*Math.max(0,cos(t*1.12))**22;
    kitten(ctx,t,blink,lick,.78*sin(t*1.9));
    for (const l of ctx.state.pads) {
      const {i,right,column,x,y,ink}=l;
      const p=right?phase:hour, n=right?m:h;
      const v=column?n%10:floor(n/10);
      const curl=s(.79,.06,abs(p));
      const pressure=sin(t*2.21+(right?0:Math.PI));
      const crease= -9+51*curl;
      const squash=s(crease-4,crease+4,y);
      const focus=ink[v]*squash;
      const toe=abs(y-43-.11*(x-28)-2.2*pressure);
      const pad=s(5.2,2.2,toe)*s(23,17,abs(x-30));
      const toeTip=s(1,.45,abs(sin((x-8)*.34)));
      if (y>36) {
        set(ctx,i,ginger,dim*(.13+.07*pressure));
        over(ctx,i,nose,pad*toeTip*.83*dim);
        if (y>52) set(ctx,i,cream,dim*s(62,49,y)*.44);
      } else if(x>52 || y<-1) {
        set(ctx,i,ginger,.3*dim);
        if(abs(x-63+3*cos(t*1.6))<2.6) set(ctx,i,rose,.48*dim);
      }
      const fold=s(6,0,abs(y-crease));
      if(fold>0) set(ctx,i,rose,curl*fold*dim*.87);
      if(focus>0) set(ctx,i,right?mint:cream,focus*(.91+.09*pressure)*dim);
    }
  },
};
