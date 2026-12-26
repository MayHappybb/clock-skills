// Deepwell. The water in the pail mirrors the minute in a liquid hand.
// Read the hour above it on the barrel of the windlass. Look straight
// down the courses of the shaft as the bucket plunges out of sight.
import { Gfx, progress, ease, orbit } from '../js/kit.js';

const { abs, sin, cos, round, PI, ceil, sqrt } = Math;

// Quadratic centre lines, with a radius at each knot. Start and end on
// swelling drops. The water moves in the plane of the entire inscription.
const liquid = [
  [[8,2,2, 14,2,14,11,2.8, 14,21,8,21,2, 2,21,2,12,2.8, 2,2,8,2,2]],
  [[2,7,2.3, 6,5,9,2,2, 9,14,8,21,2.7],
   [3,21,2.1, 8,20,14,21,2]],
  [[2,7,2.6, 3,2,8,2,2.1, 14,2,14,7,2.7, 14,11,2,21,2],
   [2,21,1.8, 6,18,10,21,2.5, 14,23,14,17,2]],
  [[2,6,2.4, 3,2,9,2,2, 14,2,13,7,2.6, 13,10,7,11,1.8,
    14,11,14,16,2.6, 14,21,8,21,2, 3,21,2,17,2.9]],
  [[11,2,2, 6,9,1,15,1.8, 6,15,15,15,1.9],
   [11,2,2, 10,16,11,21,2.6]],
  [[14,2,2.4, 9,4,3,2,2, 3,6,2,11,1.9, 5,9,8,9,2,
    14,9,14,15,2.6, 14,21,8,21,2, 4,21,2,17,2.9]],
  [[12,2,2.4, 2,3,2,15,2.6, 2,21,8,21,2, 14,21,14,15,2.6,
    14,10,9,10,2, 5,10,2,15,2.3]],
  [[2,6,2.2, 2,1,7,2,2.3, 11,3,14,2,1.9, 7,14,6,21,2.8]],
  [[8,2,1.9, 13,2,13,7,2.4, 13,10,8,11,1.9, 2,12,2,16,2.6,
    2,21,8,21,2, 14,21,14,16,2.6, 14,12,8,11,1.9, 3,10,3,7,2.4, 3,2,8,2,1.9]],
  [[4,21,2.5, 14,20,14,8,2.6, 14,2,8,2,2, 2,2,2,8,2.6,
    2,13,7,13,2, 11,13,14,8,2.3]],
].map(strokes => {
  const g = new Gfx(72,100);
  for(const p of strokes) {
    for(let i=0; i<p.length-3; i+=5) {
      for(let j=0;j<=14;j++) {
        const q=j/14, r=1-q;
        const axis=k=>r*r*p[i+k]+2*r*q*p[i+k+3]+q*q*p[i+k+5];
        g.fillCircle(4*(axis(0)+1),4*(axis(1)+1),4*(r*p[i+2]+q*p[i+7]));
      }
    }
  }
  return g;
});

function ink(d,x,y) {
  return liquid[d].get(4*x,4*y);
}

// The hoops and ripples all share a horizontal axis. Fill spans so a
// distant ring costs only as many square roots as it has visible rows.
function disc(g,x,y,rx,ry,c) {
  const end = Math.min(g.height, y+ry-.5);
  for (let j=Math.max(0,ceil(y-ry-.5)); j<end; j++) {
    const h=rx*sqrt(Math.max(0,1-((j+.5-y)/ry)**2));
    const a=Math.max(0,ceil(x-h-.5)), b=Math.min(g.width,ceil(x+h-.5));
    const row=j*g.width;
    if(a<b) g.buf.fill(c,row+a,row+b);
  }
}

// Circular courses of masonry, alternately half a stone out of phase.
// Project at successive depths from the coping to the black pool.
function stone(g,x,y,tilt,t) {
  let prev;
  for(let j=0;j<=5;j++) {
    const z=1+(j-.5)*.265;
    const rx=70/z, ry=40/z;
    const point = a=>[x+sin(a)*rx,y+cos(a)*ry-13/z];
    const n=20;
    for(let i=0;i<n;i++) {
      const a=i*PI*2/n+tilt+(j%2)*PI/n;
      if(j>=3 && sin(2*a+7*j)<.25) continue;
      if(prev && j<4) g.line(...prev(a),...point(a));
      g.line(...point(a),...point(a+PI/n));
      g.line(...point(a+PI/n),...point(a+2*PI/n));
    }
    prev=point;
  }
  for(let i=3;i>=0;i--) {
    const s=(t/2%.25)+.25*i;
    const r=3+21*s;
    disc(g,x,y,r,r*.49,1);
    disc(g,x,y,r-.8,r*.49-.8,0);
  }
}

// Two wooden cheeks, two coils, a hollow barrel. Turn its lettering over
// the cylinder by unwrapping each visible scan line with asin.
function windlass(g, cx, cy, hh, spin, pull) {
  const x=round(cx), y=round(cy);
  g.fillRect(x-50,y-4,101,9,0).hline(x-50,y-3,101).hline(x-50,y+3,101);
  g.fillRoundRect(x-37,y-12,74,25,6,0);
  g.roundRect(x-36,y-10,73,21,4);
  for(let dir of [-1,1]){
    const px=x+dir*35;
    g.fillRoundRect(px-2,y-11,5,23,2,0).roundRect(px-2,y-11,5,23,2);
    g.vline(px,y-3+round(6*sin(spin)),6);
    const k=x+dir*24;
    for(let v=-8;v<=8;v++) {
      const pitch=dir*(v*.21+1.91*sin(spin));
      for(let u=-7;u<=7;u++) {
        if((u+15-pitch)%3.6<1.45) g.pixel(k+u,y+v);
      }
    }
    const offset=round(5*sin(spin));
    g.fillRect(k-7,y-1+offset,16,2,0);
    g.hline(k-6,y-1+offset,13);
    g.circle(x+dir*45,y,5).circle(x+dir*45,y,2);
  }
  for(let v=-9;v<=9;v++) {
    const b=Math.asin(v/10)+pull;
    if(abs(b)>1) continue;
    for(let u=-14;u<=14;u++) {
      const du=(u+(u<0?7.5:-7.5))/.695+9;
      if(ink(hh[u<0?0:1],du,12.5+b*12.8)) g.pixel(x+u,y+v);
    }
  }
}

function rope(g, ax,ay,bx,by,phase) {
  g.thickLine(ax,ay,bx,by,5,0);
  g.thickLine(ax,ay,bx,by,2.25);
  for(let j=(phase%4+4)%4; j<by-ay; j+=4) {
    const u=j/(by-ay);
    g.pixel(ax+u*(bx-ax)+.6,ay+j,0);
  }
}

// Pail in perspective. Double hoops, tapered staves, open elliptical rim.
function pail(g, cx, cy, k, mm, t, wave) {
  if(k<.07) return;
  const ellipse=(r,h,y,c)=>disc(g,cx,cy+y*k,r*k,h*k,c);
  const line=(x,y,u,v,c)=>g.line(cx+x*k,cy+y*k,cx+u*k,cy+v*k,c);
  ellipse(34,17,0,0);
  ellipse(32,16,8,0);
  ellipse(26,13,12.5,1);
  ellipse(25,12,11.5,0);
  for (let a=-1.35;a<1.36;a+=.45) {
    line(25*sin(a),11+13*cos(a),31*sin(a),14*cos(a));
  }
  for(let dir of [-1,1]){
    line(dir*31,0,dir*26,13);
  }
  ellipse(31,15,1,1);
  ellipse(29.5,14.6,0,0);
  ellipse(27.6,13.3,0,1);
  ellipse(26.5,12.3,0,0);
  for(let dir of [-1,1]){
    g.fillCircle(cx+dir*31*k,cy,3.8*k,0);
    g.fillCircle(cx+dir*31*k,cy,2.8*k);
    g.fillCircle(cx+dir*31*k,cy,1.3*k,0);
  }
  for(let y=round(cy-12*k);y<=cy+12*k;y++) {
    const v=(y+.5-cy)/k;
    const drift=wave*(sin(1.2*t+v*.39)+.45*sin(.68*v-3*t));
    for(let x=round(cx-21*k);x<cx+21*k;x++){
      const u=(x+.5-cx)/k+drift;
      const w=v-wave*.68*sin(.32*u+PI*t);
      if(ink(mm[u<0?0:1],1.04*u+(u<0?19.25:-1.25),w*1.34+12.5)) g.pixel(x,y);
    }
  }
}

// A pair of silver fish come up from the dark at midnight. Their bodies
// point along their paths while the tails beat across them.
function fish(g,x,y,u,side) {
  if(u<=0 || u>=1) return;
  const phase=PI*u, k=sin(phase);
  const cx=x+side*47*k, cy=y+11*sin(phase*2);
  const dx=side*47*cos(phase), dy=22*cos(phase*2);
  const length=Math.hypot(dx,dy);
  const v=(a,b)=>[cx+k*(a*dx-b*dy)/length,cy+k*(a*dy+b*dx)/length];
  const s=4*sin(phase*8);
  const outline=[[8,0],[6,4],[2,5],[-1,8],[-1,5],[-8,2],[-15,s+6],[-13,s],
    [-15,s-6],[-8,-2],[-1,-5],[5,-4]];
  g.fillCircle(cx,cy,k*12,0);
  g.fillPolygon(outline.map(p=>v(...p)));
  g.fillCircle(...v(4,-1),k*1.5,0);
  g.line(...v(0,-1),...v(-2,2),0);
}

export default {
  name: 'Deepwell',
  blurb: 'Peer down a stone shaft. A windlass bears the hour and reels in a pail of water with the next minute rippling inside.',
  module: '096-128x64', colour: 'blue', bus: 'spi10', fps:60,
  frame(g,{date,fields:f,oled,night}) {
    const t=f.sec, d=t>30?t-60:t;
    const hour=d<0?f.m===59:f.m===0;
    const midnight=hour && f.h===(d<0?23:0);
    const [ox,oy]=orbit(date,3,2);
    const angle=PI*t/3;
    const fall=ease.inOutQuad(progress(abs(d),hour ? .96:.81,.035));
    const rise=1-fall;
    const vx=64+ox+3*sin(angle*.4), vy=41+.74*oy+1.5*cos(angle);
    const dx=64+ox+4.6*sin(angle*.7)+1.6*cos(angle*.2), dy=11+.74*oy;
    const mx=vx+rise*6*sin(angle), my=vy-4*rise+.5*sin(angle*2);
    const spin=angle+fall*PI*6;
    stone(g,vx,vy,.1*sin(.3*angle)+(midnight ? .8 : hour ? .48 : .05)*fall,t);
    // Drips from the stone lip accelerate into the well and disappear
    // behind the bucket. The release alternates banks of the shaft.
    for(let i=0;i<2;i++) {
      const u=(t*.6+.5*i)%1;
      const dir=i===0 ? -1 : 1, w=1-u*u;
      const x=vx+dir*(32+w*13),y=vy+9-27*w;
      const k=(1-u*u)*1.9;
      g.fillCircle(x,y,k+1,0).fillCircle(x,y,k);
      g.fillPolygon([[x-k,y],[x,y-2.5*k],[x+k,y]]);
    }
    if (hour) {
      fish(g,vx,vy,(d+1.28)/2.2,1);
      if (midnight) fish(g,vx,vy,(d+.84)/2.2,-1);
    }
    pail(g,mx,my,rise,f.mm,t,.75+.6*fall);
    for(let dir of [-1,1]) {
      rope(g,dx+dir*26,dy,mx+dir*31*rise,my-2.5*rise,spin);
    }
    const roll=hour ? (d<0?1:-1)*2.4*ease.inOutQuad(progress(abs(d),.72,.03)):0;
    windlass(g,dx,dy,f.hh,spin,roll);
    oled.contrast(164-134*night);
  },
};
