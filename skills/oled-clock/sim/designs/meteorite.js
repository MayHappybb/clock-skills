// A quarry in free fall. The mother lode carries the hour. The two
// nodules on the lower conveyor are the minutes. Each time a chisel
// strikes, a fault propagates through the old number.
import { Gfx, progress, ease, dither, lerp } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';
const {abs,cos,sin,round,floor,ceil,PI,sqrt}=Math;

// Crystalline inlays. Each face has an irregular bevel, chips in the
// long edges and a dark counter cut like a smaller gemstone.
const gems=[
  [[0,4, 6,0, 12,0, 16,5, 16,14, 13,19, 5,20, 0,16, 1,10],
   [5,6, 10,4, 11,7, 11,14, 7,16, 5,14]],
  [[0,6, 8,0, 12,1, 11,15, 16,17, 15,20, 1,20, 1,17, 6,15, 6,7, 2,9]],
  [[0,5, 6,0, 13,0, 16,4, 15,10, 6,15, 14,15, 16,18, 15,20, 0,20, 0,14, 10,7, 10,4, 7,4, 3,8]],
  [[0,2, 9,0, 15,1, 16,7, 12,10, 16,13, 15,18, 10,20, 2,19, 0,15, 8,16, 11,14, 8,12, 4,12, 5,9, 11,6, 10,4, 1,6]],
  [[4,0, 9,1, 5,11, 9,11, 10,5, 14,3, 14,10, 16,12, 16,15, 14,15, 13,20, 9,20, 9,15, 0,15, 0,11]],
  [[1,1, 15,0, 16,4, 5,5, 5,8, 12,7, 16,11, 15,17, 10,20, 1,19, 0,15, 8,16, 11,14, 10,12, 0,12]],
  [[13,0, 15,4, 10,4, 5,9, 12,7, 16,10, 16,16, 10,20, 4,19, 0,15, 0,8, 6,1],
   [5,12, 10,11, 11,14, 8,16, 5,15]],
  [[0,0, 15,0, 16,5, 11,11, 8,20, 2,19, 6,10, 10,5, 1,6]],
  [[0,4, 6,0, 13,0, 16,5, 12,10, 16,13, 15,18, 8,20, 1,18, 0,13, 4,10, 1,8],
   [5,5, 9,3, 11,5, 9,8, 6,8], [5,14, 7,12, 10,12, 11,15, 8,17, 5,16]],
  [[0,4, 6,0, 13,1, 16,5, 16,13, 9,19, 2,20, 1,16, 8,15, 11,11, 5,13, 1,10],
   [5,6, 8,4, 11,5, 11,8, 6,9]],
].map(loops=>{
  const g=new Gfx(16,20);
  loops.forEach((loop,i)=>{
    const p=[];
    for(let j=0;j<loop.length;j+=2)p.push([loop[j],loop[j+1]]);
    fill(g,p,i?0:1);
  });
  return g;
});

// Chisel scars on the outer edges of the larger facets.
for(const [n,u,v] of [[0,0,16],[1,11,10],[2,8,19],[3,15,15],[4,6,14],
 [5,14,3],[6,0,11],[7,5,0],[8,0,14],[9,14,3]]){
  gems[n].fillRect(u,v,2,1,0);
}
// Rough nodules distributed around a sphere. Rolling in two axes changes
// both the outline and the visibility and foreshortening of the craters.
const shell=Array.from({length:54},(_,i)=>{
  const y=1-(i+.5)/27, ring=sqrt(1-y*y), a=i*2.39996;
  const r=.95+.14*cos(7.3*i);
  return [r*ring*cos(a),r*y,r*ring*sin(a)];
});
function outline(pts){
  pts.sort((a,b)=>a[0]-b[0]);
  function chain(order) {
    const out=[];
    for(const p of order) {
      while(out.length>1){
        const a=out[out.length-2], b=out[out.length-1];
        if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0])) break;
        out.pop();
      }
      out.push(p);
    }
    out.pop();
    return out;
  }
  return chain(pts).concat(chain(pts.reverse()));
}

function boulder(g,x,y,r,spin,text,fault=0,split=0) {
  if(r<.6) return;
  const large=text.length===2;
  const a=spin, ca=cos(a), sa=sin(a), cb=cos(.53*a), sb=sin(.53*a);
  const half=ceil(r*1.1)+1, w=2*half;
  const mask=new Gfx(w,w), face=new Gfx(w,w);
  const rotated=shell.map(([u,v,z])=>{
    const dx=u*ca-z*sa, depth=z*ca+u*sa;
    return [half+dx*r,half+r*(v*cb-depth*sb),v*sb+depth*cb];
  });
  const rim=outline(rotated.slice());
  fill(mask,rim);
  mask.fillCircle(half,half,r*.85);
  fill(face,rim);
  const inset=large?2.15:1.65;
  fill(face,rim.map(([u,v])=>[u+(half-u)*inset/r,v+(half-v)*inset/r]),0);
  // Side lighting. The screen stays mostly dark under the inlay.
  for(let j=0;j<w;j++)for(let i=0;i<w;i++) {
    const p=i+j*w;
    if(!mask.buf[p] || face.buf[p]) continue;
    const u=(i-half+.5)/r,v=(j-half+.5)/r;
    const light=-.68*u-.8*v;
    if(dither(i,j,Math.max(0,light-.22)*(large?1.82:1.24)))face.buf[p]=1;
    if(large && u*u+v*v<.75) {
      // The far side catches only reflected light from the conveyor.
      face.buf[p]=dither(i,j,Math.min(.8+.09*sa,.6+light*.9));
    }
  }
  // The shaded wall is toward the sun, with a crescent of reflected
  // light on the other side of the pit.
  for(let i=0;i<rotated.length;i+=2) {
    const [u,v,z]=rotated[i];
    if (z<=.15) continue;
    const h=r*(.145+.068*cos(i))*Math.min(1,2*z);
    const f=(large?1.35:.82);
    face.fillEllipse(u,v,h,h*.74);
    face.fillEllipse(u-f,v-f,h*.85,h*.62,0);
  }
  // The cut face rocks back and forth, with a little of the nodule's
  // tumble. Project in reverse so a rolling stroke can't tear open.
  const tilt=.105*sa+.042*sin(2.4*a), c=cos(tilt), s=sin(tilt);
  const scale=r/(large?26.9:17.6), sx=scale*(.965+.025*cb);
  const plate=large?18.6:8;
  for(let j=0;j<w;j++)for(let i=0;i<w;i++) {
    const p=i+j*w;
    if(!mask.buf[p]) continue;
    const rx=i-half+.5, ry=j-half+.5;
    const u=(c*rx+s*ry)/sx, v=(c*ry-s*rx)/scale;
    if(abs(u)<plate+1.35 && abs(v)<(large?12.8-.0045*u*u:11.4)) {
      const ix=large ? (u<0?0:1) : 0;
      const mark=gems[text[ix]];
      const X=u+8+(large?(ix?-9.75:9.75):0), Y=v+10;
      const bit=mark.get(X,Y);
      if (large) {
        // A broader polished face for the paired inscription, worn at
        // the corners. The pits stay on the rough side of the rock.
        face.buf[p]=!bit;
      } else face.buf[p]=bit;
    }
  }

  x=round(x); y=round(y);
  for(let j=0;j<w;j++){
    const v=j-half;
    const cut=round(1.23*sin(v*.53)+.76*sin(v*1.3)+v*.1);
    for(let i=0;i<w;i++){
      const p=j*w+i;
      if(!mask.buf[p]) continue;
      const u=i-half, side=u<cut?-1:1;
      let ink=face.buf[p];
      if(fault>0 && v<r*(2.3*fault-1)){
        if(abs(u-cut)<=1) ink=large?1:0;
        else if(u===cut+2) ink=large?0:1;
      }
      const dx=round(split*(side*(r+11)-v*.63));
      const dy=round(split*(-9+side*u*.55)+25*split*split);
      g.pixel(x+u+dx,y+v+dy,ink);
    }
  }
}

// A striped return belt. Every part follows the suspension, including
// the return rollers just behind the front rail.
function conveyor(g,t,lift) {
  const top=x=>round(54+.014*x+lift);
  const hub=round(11+2.7*cos(1.6*t));
  for(let x=hub;x<128;x++){
    const y=top(x);
    g.vline(x,y,11,0);
    g.pixel(x,y).pixel(x,y+8);
    for(let j=2;j<7;j++) if((x+j+t*16)%12<5) g.pixel(x,y+j);
  }
  const y=top(hub)+2;
  g.fillCircle(hub,y,8,0).circle(hub,y,7).ring(hub,y,4.7,6.1);
  for(let i=0;i<3;i++){
    const a=i*2*PI/3-t*3;
    g.line(hub,y,hub+5*cos(a),y+5*sin(a));
  }
}

function ram(g,x,y,angle,eye,shut) {
  // Telescopic stem, crossed cooling slots, V point.
  g.fillRect(x-3,0,7,y-4);
  g.vline(x-1,0,y-6,0);
  const hub=x-15, v=y-7+1.25*cos(angle*1.3);
  if(v>-6 && eye){
    fill(g,[[hub,v-4],[hub+6,v-4],[x+1,y-11],[x-4,y-6],[hub,v+3]]);
    g.fillCircle(hub,v,7,0).ring(hub,v,5.7,6.7);
    // The single inspection lens follows the ore, and a shutter
    // protects it from the little shower of fragments.
    g.fillEllipse(hub,v,4.4,Math.max(.65,4.4*(1-shut)));
    if(shut<.72) g.fillEllipse(hub+1+sin(angle),v+1,2.2,2.2*(1-shut),0);
    g.hline(hub-7,v-5,13);
    g.line(hub-5,v-4,hub-8,v-7);
    g.fillCircle(hub-8,v-7,1.5);
  }
  g.fillRoundRect(x-8,y-11,17,6,1.8);
  for(let i=-5;i<7;i+=4)g.line(x+i,y-10,x+i-2,y-7,0);
  fill(g,[[x-5,y-5],[x+6,y-5],[x+.5,y+2]]);
  g.line(x+2,y-5,x,y,0);
  for(let i=0;i<2;i++) {
    const a=angle+i*PI;
    g.fillCircle(x+6*cos(a),y-8+sin(a),1,0);
  }
}

function debris(g,x,y,t,r) {
  if(t<=0 || t>=1) return;
  for(let i=0;i<17;i++) {
    const a=i*2.4, d=(.6+.4*cos(i*1.3))*r;
    const u=x+d*t*cos(a), v=y+d*t*sin(a)-t*10+35*t*t;
    const q=(1-t)*2.75;
    fill(g,[[u-q,v],[u,v-q],[u+q,v+1],[u,v+q]]);
  }
}

function space(g,t,speed) {
  for(let i=0;i<30;i++) {
    const v=(8*i+6*sin(7*i)+68)%65;
    const u=134-(t*(3+i%4*3)+31*i)%146;
    const len=round(speed*(i%3+1)*3)+(i%4===0?3:0);
    g.hline(u,v,1+len);
    if(i%6===0 && cos(t*3+i)>0)g.line(u,v-1,u,v+1);
  }
  const glint=round(63+7*cos(t*.54)), gy=round(10+3*sin(t*.8));
  const pulse=round(2+1.8*sin(t*2.7));
  g.hline(glint-pulse,gy,1+2*pulse).vline(glint,gy-pulse,1+2*pulse);
  for(let i=0;i<5;i++) {
    const u=140-(29*i+8*t)%155,v=13+12*i+4*sin(t+7*i);
    const a=cos(t*1.4+i)*2;
    fill(g,[[u-4,v+a],[u-2,v-3],[u+2,v-2],[u+3,v+2],[u,v+4],[u-3,v+2]]);
    g.fillCircle(u+1,v+1,2.5,0);
  }
}

export default {
  name:'Rock Breaker',
  blurb:'Read the hour in the mother lode and the minutes on the conveyor. A one-eyed breaker splits each changing stone, and on the hour it cracks the mother lode too.',
  module:'096-128x64', colour:'white', bus:'spi10', fps:60,
  frame(g,{date,fields:f,oled,night}){
    const t=+date/1000,e=f.sec>30?f.sec-60:f.sec;
    const hour=e<0?f.m===59:f.m===0, tens=(e<0?f.m%10===9:f.m%10===0);
    const heave=hour?sin(PI*progress(e,-1.5,1.65))**2:0;
    const strike=ease.inCubic(progress(e,-.89,-.48))*(1-ease.outCubic(progress(e,-.41,.31)));
    const fault=e<0 ? progress(e,-.51,-.26) : 0;
    const split=e<0 ? ease.inQuad(progress(e,-.33,0)) : 0;
    const arrive=e>=0?Math.min(1.052,ease.outBack(progress(e,0,1.17))):1-split;
    const lift=round(1.5*sin(t*2.5)+1.3*sin(t*.81)+strike*3);
    oled.contrast((123+46*fault)*(1-.81*night));
    space(g,t,heave);
    const ax=round(25.8+3.4*sin(t*.86)+1.65*cos(t*1.78));
    const ay=round(21.6+3.6*sin(t*1.57)+1.8*sin(t*.68));
    boulder(g,ax,ay,26*(hour?arrive:1),t*.49,f.hh,hour?fault:0,hour?split:0);
    for(let i=0;i<2;i++){
      const active=i===1 || tens;
      const grow=active?arrive:1;
      const x=round(71+36*i+2.35*cos(t*1.7)+1.65*sin(t*.7));
      const y=round(54+.014*x+lift-16+1.2*sin(4*t+i));
      const dock=e>=0 && active?ease.inOutQuad(progress(e,0,.95)):1;
      boulder(g,e<0?x:lerp(90,x,Math.min(1,grow)), y-24*(1-dock),17.3*grow,
        t*(.67+i*.17)+i*3+5*(1-dock),f.mm[i],active?fault:0,active?split:0);
      if(active) {
        const bay=i===0 ? 34*(1-sin(PI*progress(e,-1.72,.6))**2):0;
        const retract=17*sin(PI*progress(e,-.26,1.17))**2;
        const tip=round(16+2*sin(t*3.65+i)+strike*(y-30)-bay-retract);
        if(tip>0)ram(g,x,tip,t*2,i===1,progress(strike,.28,.69));
        debris(g,x,y-12,progress(e,-.43,.61),36);
      }
    }
    conveyor(g,t,lift);
    if(hour)debris(g,ax,ay,progress(e,-.35,1.3),68);
  },
};
