// End Grain. A horizontal sweep brace drives a screw auger into a round
// of timber. The minute figures are white chip cuts and the hour is a
// single deep wedge in the ring of twelve stop holes.
import { Gfx, ease, progress } from '../js/kit.js';

const pi=Math.PI, tau=2*pi;
const sin=Math.sin, cos=Math.cos;
const cx=94, cy=32;

// The ball ends of a cut have round knot holes. Successive gouge paths
// are quadratics [start, control, end, width at entry, width at exit].
function carving(n) {
  const g=new Gfx(15,24);
  const cut=(x,y,u,v,r,s,w=4,k=w)=>{
    let a=x,b=y;
    for(let j=1;j<=12;j++){
      const f=j/12, h=1-f;
      const i=h*h*x+2*f*h*u+f*f*r, l=h*h*y+2*f*h*v+f*f*s;
      g.thickLine(a,b,i,l,w*h+k*f);
      a=i; b=l;
    }
  };
  const knot=(x,y,r=3)=>g.fillCircle(x,y,r).fillCircle(x,y,1.2,0);
  const plank=(a,b,w,h)=>g.fillPolygon([[a+1,b],[a+w,b],[a+w-1,b+h],[a,b+h]]);
  switch(n) {
    case 0:
      cut(8,2,13,2,12.4,12,3.4,5);
      cut(12.4,12,12,22,7,22,5,3.4);
      cut(7,22,2,22,2.6,12,3.4,5);
      cut(2.6,12,3,2,8,2,5,3.4);
      g.line(11,7,11,11,0);
      break;
    case 1:
      plank(1,20,13,4);
      cut(9,2,9,13,8,21,4.5,5);
      cut(4,6,7,5,9,2,3.5);
      knot(4,6);
      break;
    case 2:
      cut(3,6,4,2,8,2);
      cut(8,2,14,2,12,9,4,5);
      cut(12,9,11,12,3,19,5,3.4);
      plank(0,19,15,5);
      knot(3,6);
      break;
    case 3:
      cut(3,5,5,1.5,9,2);
      cut(9,2,17,5,6,11,4.8,3.5);
      cut(6,11,15,11,12,18,3.5,5);
      cut(12,18,10,24,3,20,5,3.5);
      knot(3,5); knot(3,20);
      break;
    case 4:
      cut(6,2,4,8,2,14,4.5,3.6);
      cut(11,5,11,16,10,22,4,5);
      plank(0,13,15,4); knot(6,3,2.8);
      break;
    case 5:
      plank(2,0,13,4);
      cut(5,3,4,7,3,11,4,3.5);
      cut(3,11,12,6,12,14,4,5);
      cut(12,14,13,24,3,20,5,4);
      knot(3,20);
      break;
    case 6:
      cut(11,3,4,4,2.5,14,3.5,5);
      cut(2.5,14,2,22,7,22,5,3.8);
      cut(7,22,13,23,12,15,3.8,5);
      cut(12,15,11,8,3,13,5,3.3);
      knot(11,3);
      break;
    case 7:
      plank(0,0,15,4);
      cut(13,3,7,12,5,22,3.8,5);
      knot(3,5);
      g.line(3,12,11,12).line(3,13,11,13);
      break;
    case 8:
      cut(8,2,13,2,12,7,4,4.5);
      cut(12,7,11,10,5,13,4.5,3.5);
      cut(5,13,0,16,5,21,4.2,4.5);
      cut(5,21,10,24,12,18,4,4.8);
      cut(12,18,14,14,5,10,4.8,4);
      cut(5,10,0,6,5,3,4,4.5);
      cut(5,3,6,2,8,2);
      break;
    case 9:
      cut(4,21,11,20,12.5,10,3.5,5);
      cut(12.5,10,13,2,8,2,5,3.8);
      cut(8,2,2,1,3,9,3.8,5);
      cut(3,9,4,16,12,11,5,3.3);
      knot(4,21);
      break;
  }
  return {w:15,h:24,data:g.buf};
}
const CUTS=Array.from({length:10},(_,i)=>carving(i));
function point(a,r) {
  return [cx+r*sin(a),cy-r*cos(a)];
}

// The two wavy lines follow the same irregularity, like annual rings.
function grain(g,r,start,end,turn) {
  let last;
  for(let u=start;u<end+.04;u+=.036) {
    const a=u+turn;
    const b=r+.75*sin(3*u)+.42*sin(u*5+.5);
    const p=point(a,b);
    if(last) g.line(...last,...p);
    last=p;
  }
}
function timber(g,spin) {
  // The cut face stands proud of the bark. Foreshorten the little splits
  // on the side wall as the timber turns.
  for(let i=0;i<84;i++){
    const a=i*pi/84;
    const p=(v)=>[cx-8-29.5*sin(v),cy-29.5*cos(v)];
    g.line(...p(a),...p(a+pi/84));
  }
  for(let i=0;i<16;i++){
    const a=i*tau/16+spin;
    if(sin(a)<0) g.line(...point(a,29),cx-8+29*sin(a),cy-29*cos(a));
  }
  grain(g,29.5,0,tau,spin);
  grain(g,27.5,.08,1.12,spin);
  grain(g,27.5,1.62,2.31,spin);
  grain(g,27.5,2.70,4.36,spin);
  grain(g,27.5,5.13,5.8,spin);
  for(let j=0;j<12;j++){
    const a=spin+j*pi/6;
    const [x,y]=point(a,24);
    if(j%3===0)g.ring(x,y,1,2.35);
    else g.fillCircle(x,y,1.45);
  }
}

// A broad cedar wedge covers the drilled stop corresponding to this hour.
function wedge(g,h,q,t) {
  if(q<.1) return;
  const a=h*pi/6;
  const tip=31-q*(11+sin(t*tau/3));
  const ray=(r,u)=>[cx+sin(a)*r+cos(a)*u*q,cy-cos(a)*r+sin(a)*u*q];
  g.fillPolygon([ray(31,-7),ray(31,7),ray(tip-2,3),ray(tip-2,-3)],0);
  g.fillPolygon([ray(30,-6),ray(30,6),ray(tip+2,3),ray(tip,0),ray(tip+2,-3)]);
  const [x,y]=ray(26,0);
  g.fillCircle(x,y,q*1.55,0);
}

function figures(g,str,pull,angle) {
  if(pull===0) {
    g.blit(CUTS[str[0]],78,20).blit(CUTS[str[1]],95,20);
    return;
  }
  // A knot catches the auger and wraps the fibres around it. Both
  // carvings roll down together before the lip cuts through either.
  const k=1-pull;
  for(let i=0;i<32;i++){
    const u=i>=17?i-17:i;
    const cut=CUTS[str[i>=17 ? 1 : 0]];
    if(u>=cut.w) continue;
    const twist=sin(i*.46-angle)*3*pull;
    for(let j=0;j<24;j++) if(cut.data[j*15+u]){
      const y=cy+(j-12)*k+twist;
      g.pixel(78+i,Math.round(y));
    }
  }
}

function brace(g,a) {
  // Oblique projection of the crank throw. The near bearing hides the
  // trailing one as the chuck goes through dead centre.
  const dy=21*cos(a), depth=sin(a);
  const y=32+dy, x=24+depth*3;
  const left=x-10, right=x+10;
  g.fillRect(8,30,6,4);
  g.thickLine(13,32,left,y,4).thickLine(35,32,right,y,4);
  g.thickLine(left,y,right,y,3);
  g.line(13,32,left,y,0).line(35,32,right,y,0);
  const r=4.8+.9*depth;
  g.fillEllipse(x,y,8.2,r);
  g.fillEllipse(x,y+.4,6.5,r-1.5,0);
  g.hline(Math.round(x)-4,Math.round(y-1),7);
  g.hline(Math.round(x)-2,Math.round(y+1),5);
  // Turned rosewood palm rest and its brass ferrule.
  g.fillEllipse(6,32,4.7,13).fillEllipse(7,32,2.8,10,0);
  g.fillEllipse(9,32,2.3,7);
  g.vline(3,27,10,0);
  // A turned bevel catches the light as pressure rocks the palm rest.
  g.vline(8+Math.round(depth*1.4),28,8,0);
  // The three chuck jaws and a knurled ring.
  g.fillRect(36,25,6,14).fillRect(37,26,4,12,0);
  for(let j=0;j<6;j++){
    const u=a+tau*j/6;
    if(cos(u)>0) g.hline(38,Math.round(31.5+5*sin(u)),4);
  }
  g.fillPolygon([[42,26],[46,29],[46,35],[42,38]]);
  g.vline(43,27,10,0);
}

function auger(g,a,blade) {
  // Project a helical ribbon around the pilot shaft. The leading edge
  // stands clear on the near side, and vanishes behind on the far side.
  for(let x=46;x<=blade;x++){
    const w=Math.min(5,Math.ceil((blade-x)*.7));
    g.vline(x,31-w,2*w+2,0);
    const u=x*.57-a;
    const thread=sin(u)*w;
    const k=Math.min(w,2);
    const a0=Math.min(-k,Math.round(thread)-1), a1=Math.max(k,Math.round(thread)+1);
    g.vline(x,32+a0,a1-a0);
    if(cos(u)>0)g.vline(x,Math.round(32+thread*.7)-1,2,0);
    else g.pixel(x,Math.round(32+thread)+1,0);
  }
}

// Use the blade's position at emission for each shaving. A shaving already
// in the air is independent of the returning screw.
function sweep(s,duration) {
  return 1-ease.inOutQuad(progress(Math.abs(s),0,duration));
}

function shavings(g,t,s,duration,hour) {
  function curl(x,y,r,rotation) {
    if(r<.5) return;
    let prev;
    for(let i=0;i<=13;i++) {
      const a=rotation+i*.6;
      const p=[x+r*i/13*cos(a), y+r*i/13*sin(a)];
      if(prev) g.line(...prev,...p);
      prev=p;
    }
  }
  for(let j=0;j<5;j++){
    const u=(t*.5+j/5)%1;
    const side=j%2 ? 1 : -1;
    const x=55-16*u+1.5*sin(u*5+j);
    const y=32+side*(4+38*u)+5*u*u;
    curl(x,y,3.8*sin(pi*u),u*6+j);
  }
  for(let j=0;j<(hour?18:10);j++){
    const at=-duration*.72+j*(hour ? .071 : .094);
    const u=(s-at)/.67;
    if(u<0 || u>=1) continue;
    const x=65+43*sweep(at,duration)**3-u*(15+9*cos(j*4));
    const y=32+(j%2?1:-1)*(3+40*u)+6*u*u;
    curl(x,y,3.5*sin(pi*u),u*10+j);
  }
}

// During normal winding only the peg moves on the round of timber.
const ROUND = new Gfx(128,64);
timber(ROUND,0);

export default {
  name:'End Grain',
  blurb:'The big wedge marks the hour on a ring of twelve holes. The brace bores through the carved minutes, and on the hour the timber spins to seat a new wedge.',
  module:'096-128x64', colour:'yellow', bus:'spi10', fps:60, driver:'full',
  frame(g,{fields:f,oled,night}) {
    const t=f.sec, s=t>30 ? t-60 : t;
    const hour=f.m===(s<0 ? 59 : 0);
    const p=progress(s,-1.22,1.22);
    const spin=hour ? tau*ease.inOutQuad(p) : 0;
    const q=hour ? ease.inOutQuad(progress(Math.abs(s),.2,1.18)) : 1;
    const duration=hour ? 1.18 : .88;
    const cut=sweep(s,duration);
    const angle=t*tau/3 + tau*ease.inOutQuad(p)*(hour ? 3 : 1);
    const blade=Math.round(66+48*cut**3);
    const pull=ease.inOutQuad(progress(cut,.12,.59));
    if(spin>0 && spin<tau) timber(g,spin);
    else g.buf.set(ROUND.buf);
    figures(g,f.mm,pull,angle);
    brace(g,angle);
    auger(g,angle,blade);
    shavings(g,t,s,duration,hour);
    wedge(g,f.h12,q,t);
    const x=Math.round(2.8*cos(t*pi/10)), y=Math.round(2.25*sin(t*pi/6));
    g.shift(x,y);
    oled.contrast(151-night*100);
  }
};
