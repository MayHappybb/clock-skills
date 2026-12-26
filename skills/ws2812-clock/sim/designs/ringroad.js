// Ring Road. Two incompatible LED pitches in a single picture: a 4 mm
// octagon for the space helmet, 3 mm across the lunar rover below it.
// Counter-scroll the ground, spin the wheels and let the rover glide. The
// entire rig jumps a crater on the hour. The acrylic is almost touching the
// dies, a light blend to keep the chassis lettering legible.
import { smoothstep as s, hex, fract, hash, set, add } from '../js/kit.js';
import { clock } from './_lightbox.js';
const {abs,sin,cos,floor}=Math;
const [white,ice,steel,tint,gold,sun,dust,red] =
  ['e1f6ff','4ddafd','3461b2','12215a','ffde59','ff7523','a95138','ff3a23'].map(hex);
const visor = [
  [14,17,17,17,17,17,17,14],[4,12,20,4,4,4,4,31],
  [14,17,1,2,4,8,16,31],[30,1,1,6,1,1,17,14],
  [2,6,10,18,18,31,2,2],[31,16,16,30,1,1,17,14],
  [6,8,16,30,17,17,17,14],[31,1,2,2,4,4,8,8],
  [14,17,17,14,17,17,17,14],[14,17,17,17,15,1,2,12],
];
// Broader numerals painted on the hull, seven high, with chamfered corners.
const cargo = [
  [30,35,35,35,35,35,30],[12,28,12,12,12,12,30],[30,35,3,6,12,24,63],
  [62,3,3,14,3,3,62],[6,14,22,38,63,6,6],[63,48,48,62,3,3,62],
  [15,24,48,62,49,49,30],[63,3,6,12,24,24,24],[30,49,49,30,35,35,30],[30,35,35,31,3,6,28]
];
function glass(ctx,h,t,sec,hour) {
  const eclipse=s(.9,0,abs(hour)), dark=1-.66*ctx.night;
  const height=4.7*(1-eclipse), glint=fract(t*.12)*24-4;
  // The visor shuts from both sides. Only the active pair of digits is
  // sampled, so a seek, including backwards, always shows the right hour.
  for(const l of ctx.state.helmet) {
    const {col:x,row:y,i}=l;
    const ax=abs(x-7.5), ay=abs(y-7.5);
    const rim=Math.max(ax,ay, (ax+ay)*.76);
    if (rim>6.18) {
      const d=abs(x-y*.25-glint);
      set(ctx,i, d<1 ? white : steel,dark*(.8-.17*cos(.8*x+t)));
      if(ax>6 && ay<2.1) set(ctx,i,red,dark*(.65+.28*sin(t*3+y)));
    } else {
      set(ctx,i,tint,dark*.6);
      if (ay>=height) set(ctx,i,steel,dark*(.85-.7*(y%2)));
      if (abs(ay-height)<.68 && height<4.5) set(ctx,i,ice,dark*.7);
      const u = x<8 ? x-2 : x-9, v=y-4;
      if(u>=0 && u<5 && v>=0 && v<8 && ay<height) {
        const d=x<8?floor(h/10):h%10;
        if(visor[d][v] & (16>>u)) set(ctx,i,ice,dark);
      }
    }
    if(y===1 && ax<2) set(ctx,i,white,dark*.8);
    if(y===13 && ax<4) set(ctx,i,ax<.75?white:ice,dark*(.4+.48*s(1.3,0,abs(x-7.5+3.5*cos(sec*Math.PI)))));
  }
}

function buggy(ctx,m,t,phase,hour) {
  const map=ctx.state.strip, dim=1-.62*ctx.night;
  const jump=abs(hour)<1.27?s(1.27,.07,abs(hour)):0;
  const run=phase<0?s(-.77,-.02,phase):-s(.82,.015,phase);
  const px=8.8+2.45*sin(.82*t);
  const x0=floor(px)+s(.14,.86,fract(px))+run*36;
  const y0=-jump*1.86;
  function dot(x,y,c,a=1) {
    const l=floor(x), u=floor(y), dx=x-l, dy=y-u;
    for(let j=0;j<2;j++) for(let i=0;i<2;i++) {
      const px=l+i,py=u+j;
      if(px<0||px>31||py<0||py>7) continue;
      add(ctx,map[px+32*py],c,dim*a*(i?dx:1-dx)*(j?dy:1-dy));
    }
  }
  for(let k=0;k<15;k++) {
    const x=32*fract(k/15-t*.45);
    dot(x,7,dust,.4+.42*hash(k));
  }
  // A little satellite crosses the gap between successive rovers.
  if(abs(run)>.18) {
    const strength=s(.18,.94,abs(run)), x=16+phase*25;
    for(let i=-3;i<=3;i++) dot(x+i,2.3-.28*i,abs(i)>1?steel:white,strength);
    dot(x,3.3,gold,strength);
  }
  for(let side=0;side<2;side++) {
    const d=side ? m%10:floor(m/10);
    for(let j=0;j<7;j++) for(let i=0;i<6;i++) {
      if(cargo[d][j]&(32>>i)) dot(x0+side*8+i,y0+j,gold,1);
    }
  }
  // Double bogies, front cabin and trailing engine. Never merge lamps
  // with the stroke ends of a 5 or a 7.
  for(let k=0;k<4;k++) {
    const x=x0-2+5.8*k, y=7.2+y0;
    const a=t*7+k;
    dot(x-.66,y,steel,.87); dot(x+.66,y,steel,.87);
    dot(x+.71*cos(a),y+.26*sin(a),ice,.54);
  }
  for(let j=0;j<=3;j++) {
    dot(x0+15,y0+2+j,sun);
    dot(x0-2,y0+2+j,sun);
  }
  for(let i=0;i<4;i++) dot(x0+15+i, y0+2+i*.94,ice);
  dot(x0+19,y0+5,white);
  for(let k=0;k<4;k++) {
    const u=fract(t*1.3+.25*k);
    dot(x0-3-u*6,y0+4-u*3+sin(t*4+k)*.67,sun,1-u);
  }
}

export default {
  name:'Ring Road',
  blurb:'Read the hour through the blue visor and the minutes on the hull. A fresh rover takes over every minute. On the hour the visor seals for a crater jump.',
  layouts:['oct-strip'], look:{look:'opal',gap:.57}, fps:60, brightness:.57, dither:true,
  init(ctx) {
    ctx.state.helmet=ctx.leds.filter(l=>!l.panel);
    const map=ctx.state.strip=new Uint16Array(32*8);
    for (const l of ctx.leds) if(l.panel) map[l.row*32+l.col]=l.i;
  },
  frame(ctx) {
    const {t,phase,hour,h,m,s}=clock(ctx);
    glass(ctx,h,t,s,hour);
    buggy(ctx,m,t,phase,hour);
  },
};
