// Switchback. A driver's-eye view of a pass. Nearest the eye is the minute,
// stencilled in white thermoplastic. The route shield gives the hour.
import { Gfx, progress, ease, orbit } from '../js/kit.js';

const { sin, cos, PI, abs, round, floor, max, min } = Math;

// Road paint dies. Chisel cuts in the diagonals, vertical bridges in the
// bowls to hold their counters in place when the stencil lifts.
const dies = [
  [[0,5, 5,0, 11,0, 16,5, 16,19, 11,24, 5,24, 0,19],
   [5,6, 6,5, 10,5, 11,6, 11,18, 10,19, 6,19, 5,18]],
  [[1,6, 8,0, 12,0, 12,19, 16,19, 16,24, 1,24, 1,19, 6,19, 6,8, 1,12]],
  [[0,5, 5,0, 12,0, 16,4, 16,10, 6,19, 16,19, 16,24, 0,24, 0,18, 11,8, 11,5, 5,5, 5,9, 0,9]],
  [[0,0, 16,0, 16,4, 10,10, 13,10, 16,13, 16,20, 12,24, 4,24, 0,20, 0,17, 5,17, 5,19, 11,19, 11,14, 4,14, 4,10, 10,5, 0,5]],
  [[8,0, 14,0, 14,14, 16,14, 16,19, 14,19, 14,24, 9,24, 9,19, 0,19, 0,14],
   [4.5,14, 9,14, 9,6]],
  [[0,0, 16,0, 16,4, 5,4, 5,10, 12,10, 16,14, 16,20, 12,24, 0,24, 0,19, 11,19, 11,14.5, 0,14.5]],
  [[9,0, 15,0, 6,9, 12,9, 16,13, 16,20, 12,24, 4,24, 0,20, 0,10],
   [5,14, 11,14, 11,19, 5,19]],
  [[0,0, 16,0, 16,5, 8,24, 2,24, 11,5, 5,5, 5,9, 0,9]],
  [[0,4, 4,0, 12,0, 16,4, 16,9, 13,12, 16,15, 16,20, 12,24, 4,24, 0,20, 0,15, 3,12, 0,9],
   [5,5, 11,5, 11,10, 5,10], [5,14, 11,14, 11,19, 5,19]],
  [[0,4, 4,0, 12,0, 16,4, 16,14, 7,24, 1,24, 10,15, 4,15, 0,11],
   [5,5, 11,5, 11,10, 5,10]],
].map(contours => {
  const plate = new Gfx(64,96);
  for (const c of contours) {
    const points=[];
    for(let j=0;j<c.length;j+=2) points.push([4*c[j],4*c[j+1]]);
    plate.fillPolygon(points,c===contours[0]?1:0);
  }
  return plate;
});

function paint(d, x, y, bridge) {
  if (bridge && abs(x-8)<.8 && ((y<6 && '089'.includes(d)) ||
      (y>18 && '068'.includes(d)))) return false;
  return dies[d].get(4*x,4*y);
}

// A snow cornice and its shadow. Two ridges drift past each other.
function peaks(g, x, base, ridge, snowy) {
  for(let i=1;i<ridge.length-1;i+=2) {
    const a=x+ridge[i-1], h=base-ridge[i];
    const b=x+ridge[i+1], k=base-ridge[i+2];
    spanFill(g,[[a,h],[b,k],[b,base+2],[a,base+2]],0);
    g.line(a,h,b,k);
    if(snowy && h<k-4) {
      spanFill(g,[[a,h],[a+3,h+7],[a+6,h+6],[b,k],
        [a+6,h+3],[a+5,h+4]]);
    }
  }
}
const far = [-62,0,-39,9,-35,6,-22,13,-8,4,10,18,17,12,20,14,35,3,47,11,60,2,75,6,84,0];
const near = [-80,0,-24,2,-14,8,-7,5,2,10,14,3,23,5,32,1,54,14,59,10,62,12,77,2,99,0];

// Intersect each scan line with the edge of the shield once. Even in
// close-up, the nested outlines cost only a few horizontal spans per row.
function spanFill(g,points,c=1) {
  const hits=[];
  const ys=points.map(p=>p[1]);
  const end=min(g.height,max(...ys)-.5);
  for(let y=max(0,Math.ceil(min(...ys)-.5));y<end;y++) {
    hits.length=0;
    let a=points.at(-1);
    for(const b of points) {
      if((a[1]>y+.5)!==(b[1]>y+.5)) {
        const u=(y+.5-a[1])/(b[1]-a[1]);
        hits.push(Math.ceil(a[0]+u*(b[0]-a[0])-.5));
      }
      a=b;
    }
    hits.sort((a,b)=>a-b);
    for(let i=0;i<hits.length;i+=2) {
      const a=max(0,hits[i]), b=min(g.width,hits[i+1]), row=y*g.width;
      if(a<b) g.buf.fill(c,row+a,row+b);
    }
  }
}

function marker(g, cx, cy, scale, hh) {
  if(scale<.14 || cx+25*scale<0) return;
  const shape = [[-21,-15],[-14,-20],[-7,-18],[0,-20],[7,-18],[14,-20],[21,-15],
    [19,-10],[20,6],[17,12],[11,16],[0,20],[-11,16],[-17,12],[-20,6],[-19,-10]];
  const project=(u,v,k=1)=>[cx+u*scale*k, cy+(v-.075*u)*scale*k/(1+.004*u)];
  spanFill(g,[[cx-2*scale,cy],[cx+2*scale,cy],[cx+2*scale,68],[cx-2*scale,68]],0);
  g.line(cx-1.6*scale,cy,cx-1.6*scale,68).line(cx+.6*scale,cy,cx+.6*scale,68);
  for (const [k,c] of [[1.1,0],[1,1],[.925,0]])
    spanFill(g,shape.map(([u,v])=>project(u,v,k)),c);
  const line = (x1,y1,x2,y2) => g.line(...project(x1,y1),...project(x2,y2));
  line(-16,-11,16,-11);
  line(-8,13,8,13);
  for(let i=-1;i<=1;i++){
    line(i*8-2,-14,i*8,-16);
    line(i*8,-16,i*8+2,-14);
  }
  if(scale<.36) return;
  for(let y=max(0,floor(cy-14*scale));y<min(64,cy+14*scale);y++) {
    for(let x=max(0,floor(cx-17*scale));x<min(128,cx+17*scale);x++) {
      const u=(x+.5-cx)/scale, v=(y+.5-cy)/scale*(1+.004*u)+.075*u;
      if(paint(hh[u<0?0:1],(u+(u<0?15.3:-1.5))*1.17,(v+9)*1.22,false)) g.pixel(x,y);
    }
  }
}

// A succession of hoops over the roadway at the top of the pass.
function tunnel(g, x, y, r) {
  if(r<2 || r>140) return;
  const wide = round(r);

  for(let i=0;i<2;i++) {
    const a=wide-i*3;
    if(a<1) continue;
    g.clip(0,0,128,y+1).circle(x,y,a).unclip();
    for(const dir of [-1,1]) g.vline(round(x)+dir*a, round(y), round(r*.65));
  }
}

export default {
  name: 'Switchback',
  blurb: 'Follow the hour shield over a mountain pass. The minute is painted on the road and rushes under the wheels. Every hour the route dives into a tunnel.',
  module: '096-128x64', colour: 'white', bus: 'spi10', fps: 60,
  frame(g, {date,fields:f,night,oled}) {
    const t=f.sec, d=t>30?t-60:t;
    const hour=d<0?f.m===59:f.m===0;
    const midnight=hour && f.h===(d<0?23:0);
    const [ox,oy]=orbit(date,3,2);
    const phase=PI*t/6;
    const h=20+oy+1.5*sin(phase*.6);
    const x0=75+ox+6*sin(phase*.8);
    const pen = sin(phase)*5;
    const center = (dy) => {
      // dy is inverse depth. Keep the near stretch wide and nearly straight
      // so the foreshortened numerals still have open counters.
      const bend=sin(phase+8.2*Math.exp(-dy/7))*15;
      return x0+pen*(1-dy/38)+bend*min(1,dy*.42)/(1+(dy/10.2)**6);
    };
    const sun=round(x0+29+7*sin(.2*phase));
    g.fillCircle(sun,h-9,8);
    if(night>.1) g.fillCircle(sun-3,h-12,7*night,0);
    for(let i=0;i<4;i++) g.hline(sun-8,round(h-10)+i*3,16,0);
    peaks(g,62-10*sin(.4*phase)+ox,h,far,true);
    peaks(g,72-19*sin(.4*phase)+ox,h+1,near,false);

    // At the hour, approach the entrance, then watch the mouth of the exit
    // widen. The curving road remains visible inside.
    if(hour && abs(d)<1.55) {
      const size = min(1,(1.55-abs(d))/1.4);
      const radius = 6/size, cx = center(9);
      g.fillWhere((x,y) => (x-cx)**2+min(y-h,0)**2 > radius*radius,0,[0,0,128,h+2]);
      tunnel(g,cx,h,radius);
      for(let i=0;i<6;i++) {
        const k = (d+1.38-i*.4)/1.06;
        if(k<=0 || k>=1) continue;
        const r=6/(1-k);
        if(r>radius+4) tunnel(g,cx,h,r);
      }
      if(midnight) {
        // Reflectors in the vault streak past once a day.
        for (let i=1; i<12; i++) {
          const a=PI*i/12, r=10+((d+2)*38+i*13)%55;
          if (r<radius+3) continue;
          g.line(cx+r*cos(a),h-r*sin(a),cx+1.24*r*cos(a),h-1.24*r*sin(a));
        }
      }
    }

    // With height of eye and focal length fixed, Z = 36 / (y - horizon).
    // Invert that projection for each row. The dies are stretched in depth
    // on the ground, as on real roads, to compensate at the reading point.
    const out = ease.inCubic(progress(d,-.69,-.025));
    const into = ease.outQuad(progress(d,.005,.83));
    // Leave just the empty pass at :00. The new paint comes over
    // the crest and the reflector spacing remains continuous.
    const slide = d<0 ? -2*out : 3*(1-into)+22*progress(d,.2,.03)**3;
    const travel = .6*t + 2.7*(d<0 ? 1+out : into);
    let left, right;
    for(let y=round(h);y<64;y++) {
      const dy=y+.5-h;
      if(dy<.02) continue;
      const z=36/dy, x=center(dy), w=dy*1.265+2.5*progress(dy,7,13)*progress(dy,28,15);
      const verge = max(1,dy*.125);
      const white = ((z+travel)/.9)%1<.5;
      const l=round(x-w), r=round(x+w);
      if(left!=null){
        g.line(left,y-1,l,y).line(right,y-1,r,y);
      }
      left=l;
      right=r;
      if (white) {
        g.hline(l-round(verge)+1,y,round(verge));
        g.hline(r,y,round(verge));
      }
      if((z+travel)%.9<.44 && dy<11) g.hline(x-.6,y,1.5);
      const v=(36/(z-slide)-13.5)/25*24;
      if(dy<4 || z<=slide || v<0 || v>=24) continue;
      const scale=min(dy*.064, dy/32 + .45);
      for(let j=max(0,floor(x-19*scale));j<min(128,x+19*scale);j++) {
        const u=(j+.5-x)/scale;
        if(paint(f.mm[u<0?0:1],u+(u<0?18:-2),v,true)) g.pixel(j,y);
      }
    }
    for(let j=4;j>=0;j--) {
      const dy=36/(.15+.9*j-travel%.9);
      if(dy<9 || dy>58) continue;
      for(let a of [-1,1]) {
        const x=round(center(dy)+a*1.6*dy), y=round(h+dy);
        const w=max(1,round(dy*.116)), h1=round(1+dy*.44);
        g.fillRect(x-1,y-h1-1,w+2,h1+2,0);
        g.fillRect(x,y-h1,w,h1);
        if(h1>7) g.fillRect(x,y-h1+2,w,2,0);
      }
    }
    const sign = hour ? slide : 0;
    const k=1/max(.28,1+sign*.8)*(hour && d>=0 ? progress(d,.04,.28) : 1);
    marker(g, x0+(25+ox-x0)*k+2*sin(phase*.6),h+4*k,k,f.hh);
    oled.contrast(173-145*night);
  },
};
