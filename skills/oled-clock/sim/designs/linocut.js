// A two-block seascape. A reversible sail block prints the hour, and
// the minute numerals are the surf plate, positive after the peel.
import { Gfx, ease, progress } from '../js/kit.js';

// Outer cut, waste, then hairline V-gouge facets. The little herringbone
// nicks have individual settings so the counters survive at sail size.
const blocks=[
  [[1,10,7,2,16,0,22,5,23,19,19,27,10,31,3,28,0,21],
   [7,11,10,7,14,6,16,19,14,24,9,25],[2,12,4,7,3,18],[22,19,18,26,19,22]],
  [[2,8,14,0,18,1,15,24,22,25,21,31,2,30,3,26,9,24,10,10,3,14],
   [11,21,14,5,14,10],[7,28,18,27,22,29]],
  [[0,8,7,1,18,0,23,5,21,13,9,24,23,23,22,31,1,30,0,24,15,10,14,6,9,7,4,12],
   [3,23,14,14,9,20],[8,29,15,27,22,28]],
  [[0,4,10,0,21,1,22,9,15,15,22,17,23,25,14,31,4,30,0,25,3,21,9,25,16,23,14,19,6,18,7,13,15,7,4,9],
   [3,5,8,3,17,4],[11,29,22,22,18,27]],
  [[0,17,12,0,18,1,18,16,23,15,22,21,18,22,19,31,12,30,12,22,0,23],
   [6,17,13,8,12,16],[2,16,11,4,6,13],[14,27,16,19,16,31]],
  [[4,1,23,0,21,6,10,7,9,12,17,11,23,16,22,26,15,31,4,30,0,24,4,21,10,25,16,23,15,18,3,18],
   [5,16,6,3,7,5],[9,29,22,25,19,28]],
  [[16,0,21,4,13,8,8,14,16,12,23,16,22,25,14,31,5,29,0,22,2,12,8,4],
   [7,19,14,17,17,23,11,26],[2,16,5,9,11,4],[11,29,21,22,17,27]],
  [[1,1,22,0,23,6,15,18,11,31,3,30,7,18,15,7,0,9],
   [7,5,20,3,19,5],[6,29,8,22,15,12]],
  [[1,6,7,1,17,0,22,5,20,12,16,14,23,18,22,26,15,31,4,29,0,24,1,18,6,15,2,12],
   [7,7,14,5,15,10,11,12],[6,21,10,18,17,21,14,26,8,25],[10,29,21,24,19,27],[5,4,14,2,9,4]],
  [[0,11,3,4,10,0,18,1,23,8,21,20,15,28,6,31,2,27,10,23,15,17,6,19,1,16],
   [7,8,12,5,16,11,10,14],[3,10,5,5,11,2],[13,27,21,17,18,23]]
];

function carve(g,xy,c=1) {
  const v=[];
  for(let i=0;i<xy.length;i+=2) v.push([xy[i],xy[i+1]]);
  g.fillPolygon(v,c);
}

// Keep a sharp edge when sampling the small, wind-bent negative block.
function engrave(cuts) {
  const tile=new Gfx(48,64);
  cuts.forEach((path,i)=>carve(tile,path.map(x=>x*2),i===0?1:0));
  return tile;
}
const plates=blocks.map(engrave);
const sail=blocks.map((cuts,i)=>engrave(cuts.slice(0,[2,1,1,1,2,1,2,1,3,2][i])));

function digit(g,d,x,y,s,c=1,bend=0) {
  const m=(s>.8?plates:sail)[d], w=Math.round(24*s), h=Math.round(32*s);
  // A hairline of uncut cloth keeps the glyphs clear of the rigging.
  for(let rim=s<.8?1:0;rim>=0;rim--){
    for(let i=0;i<h;i++){
      const drift=bend*(i/h-.5);
      for(let j=0;j<w;j++) {
        if(!m.get(48*(j+.5)/w,64*(i+.5)/h))continue;
        const xx=x-w/2+j+drift, yy=y-h/2+i;
        if(rim)g.fillRect(xx-1,yy-1,3,3,1-c);
        else g.pixel(xx,yy,c);
      }
    }
  }
}

const TAU=Math.PI*2;
const {sin,cos}=Math;

// Mast, yard, luff, staysail, low black hull. The narrow cuts along the
// seams are actual gaps in the printing surface, including a few slips
// over the edge of the wood.
const cutter=new Gfx(70,58);
{
  const ink=(...p)=>carve(cutter,p), cut=(...p)=>carve(cutter,p,0);
  ink(25,1,27,1,30,47,27,47);
  ink(4,13,46,6,48,8,4,15);
  ink(4,15,44,9,46,23,45,36,44,40,25,40,3,43,5,32,6,25);
  cut(5,16,24,13,10,16);
  cut(29,39,44,35,43,38);
  cut(4,39,9,35,7,42);
  cut(6,19,8,31,6,26);
  cut(43,12,46,20,43,29);
  cutter.line(26,4,1,43).line(26,4,58,39);
  ink(46,14,61,39,45,38,49,32,49,23);
  cut(51,24,61,37,57,36);
  cut(51,29,55,37,51,35);
  ink(1,42,16,44,44,41,63,38,53,51,39,55,11,54);
  cut(1,44,17,46,62,40,52,46,32,49,15,49,6,47);
  cut(3,48,10,48,43,51,14,52);
  for(let i=0;i<5;i++)cutter.fillRect(14+i*7,46-Math.floor(i*.55),3,1);
}

function ship(g,hh,t,center,y,heel) {
  const flag=new Gfx(70,58);
  flag.buf.set(cutter.buf);
  // Reversing the sail block on alternate impressions shares the wear
  // between the lettering and the broad flat of the cloth.
  const reverse=Number(hh)%2;
  if(reverse) {
    carve(flag,[7,17,42,12,44,23,42,36,6,40,8,29],0);
    // Lines left by the blade at the top and foot of the sail.
    flag.line(18,16,32,14).line(29,37,38,36);
  }
  digit(flag,+hh[0],16.7,28,.635,reverse,.95);
  digit(flag,+hh[1],33.7,25.4,.635,reverse,.95);
  const gust=TAU*t/3;
  for(let j=0;j<63;j++) {
    const bow=1.25*sin(gust-.1*j)*sin(Math.PI*progress(j-y,9,41));
    const x=center+heel*(j-y-50);
    for(let i=0;i<66;i++) {
      if(flag.get(i-x-(i<46?bow:0)+.5,j-y+heel*(i-27)+.5)) g.pixel(i,j);
    }
  }
  for(let k=0;k<20;k++) {
    const a=progress(k,0,20);
    const tx=center+26-48*heel-k;
    const ty=y+1.3+1.65*a*sin(.38*k-2*gust);
    const h=5-2*a+Math.sin(.4*k-2*gust);
    g.vline(tx,Math.round(ty),h);
  }
}

function crest(g,t,base,period,speed,phase) {
  for(let x=0; x<128; x++){
    const k=TAU*(x/period+t*speed/60)+phase;
    const y=base+1.9*sin(k)+1.2*sin(2*k);
    const w=1.8+1.5*cos(k+.2);
    if(w>.7) g.vline(x,y,w);
    if(sin(k-.3)>.05) g.pixel(x,y+4);
    if(cos(k)>.6&&x<64) g.pixel(x,y-2);
  }
}

// Paper curls back over the ink. Before zero the brayer blacks out the
// block from bottom to top. After zero the unpeeled strip shows the new
// artwork in negative. Both mark and paper come from this instant's time.
function pull(g,a,hour) {
  const x0=hour?0:66, w=128-x0, mid=x0+w/2;
  const press=a<0;
  // At zero the roller's trailing lip has just left the top row. The
  // handle continues on through the hand-off to the moving paper edge.
  const run=progress(a,-1.05,.38);
  const roller=77-127*run*run*(2-run);
  const u=progress(a,0,1.12);
  const edge=press?roller:-37+113*(u+u*u-u**3);
  if(edge>71)return;
  for(let x=x0;x<128;x++){
    const border=press?edge:edge+.065*(x-mid)+2.7*sin(x/24);
    for(let y=Math.max(0,Math.floor(border));y<64;y++){
      const v=y-border;
      if(press||v>30) {
        // Scoring in the dark block at alternating knife angles.
        const grain=(x+2*y)%29;
        const tooth=(grain<=1&&(y%15)<10)||(grain===5&&(y%15)<6);
        g.pixel(x,y,tooth||x===x0);
      } else if(v>7) g.pixel(x,y,2);
      else g.pixel(x,y,v<1||v>4);
    }
  }
  if(roller< -33)return;

  const r=Math.round(roller);
  const arm=x=>g.thickLine(x,r,x+Math.sign(mid-x)*3,r+11,2);
  g.fillRoundRect(x0,r-7,w,14,3,0);
  g.roundRect(x0+2,r-6,w-5,12,4);
  g.fillRect(x0+4,r-4,w-9,2);
  g.hline(x0+5,r+3,w-11);
  for(let i=x0+6;i<123;i+=8)g.hline(i,r+Math.round(3*cos(edge*.34)),3);
  arm(x0+1); arm(126);
  g.fillRect(x0+4,r+10,w-9,2);
  g.fillRoundRect(mid-4,r+11,8,21,4);
  g.fillRoundRect(mid-2,r+14,3,11,1,0);
  g.pixel(mid,r+28,0);
}

export default {
  name: 'Cutwater',
  blurb: 'Read the hour on the sail and the minutes in the surf. Each minute a brayer inks the sea and the print peels away, reversing the sail on the hour.',
  module: '096-128x64', colour: 'white', bus: 'spi10', fps: 60, driver: 'full',
  frame(g,{fields:f,night,oled}) {
    const t=f.sec, a=t>30?t-60:t;
    const hour=(a<0?f.m===59:f.m===0);
    const drift=(f.minuteKey%32+t/60)*TAU/32;
    const heave=TAU*t/5, pitch=TAU*t/4;
    const x=1.4+1.35*sin(heave)+1.75*sin(drift*3);
    const y=3.35+1.05*sin(pitch)+1.35*sin(drift);
    ship(g,f.hh,t,x,y,.045*sin(pitch)+.025*sin(heave));

    const sun=106+6*cos(drift), dawn=9.8+1.0*sin(drift*3);
    for(let j=-8;j<=7;j++) {
      const w=Math.sqrt(68-j*j);
      const v=progress(j,-8,8);
      if(j>0&&(j%3===0))continue;
      const wind=v*(1+cos(j*2.7+heave));
      g.hline(Math.round(sun-w-wind*6),
        Math.round(dawn+j),Math.round(2*w+wind*(j===5?14:6)));
    }
    for(let i=0;i<3;i++) {
      const bx=60+i*12+3*sin(heave/3+i*.9), by=14-3*i+1.25*sin(heave+i);
      const wing=1.7+2.4*sin(pitch*3-i);
      g.line(bx-4,by-wing,bx,by).line(bx,by,bx+4,by-wing-1);
      g.hline(bx-1,by,3);
    }

    const spray=1.7*sin(drift*5)+1.35*cos(heave);
    for(let i=0;i<2;i++) {
      digit(g,+f.mm[i],81.5+27*i+spray,37.7+.6*sin(drift*2)+1.33*sin(pitch+i)-i*.4,
        .955,1,-1.5+1.25*sin(heave-i));
    }
    crest(g,t,58.5,36,12,0);
    crest(g,t,63,24,16,1.9);
    pull(g,a,hour);
    oled.contrast((1-night)*125+night*24);
  }
};
