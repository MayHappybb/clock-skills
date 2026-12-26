// Blow Ballast. These outlines follow the sections of the two pressure
// vessels. The broad bilges retain their shape under the moving waterline.
import { Gfx, ease, progress } from '../js/kit.js';

const pi=Math.PI, tau=2*pi;
const sin=Math.sin, cos=Math.cos;

// Each outline starts at its first point. Pairs make straight runs and
// quadruples are a quadratic control point and its end. Holes come last.
const SECTIONS = [
  [[[8,0],[16,0,16,10],[16,14],[16,24,8,24],[0,24,0,14],[0,10],[0,0,8,0]],
   [[8,4],[5,4,5,10],[5,14],[5,20,8,20],[11,20,11,14],[11,10],[11,4,8,4]]],
  [[[0,5],[7,0],[11,0],[11,19],[15,19],[15,24],[1,24],[1,19],[6,19],[6,7],[2,10]]],
  [[[0,8],[0,0,8,0],[16,0,16,7],[16,11,12,14],[6,19],[16,19],[16,24],[0,24],[0,20,3,16],
    [9,11],[11,9,11,7],[11,4,8,4],[5,4,5,8]]],
  [[[0,5],[0,0],[16,0],[16,4],[10,10],[16,10,16,17],[16,24,8,24],[0,24,0,17],[5,17],
    [5,20,8,20],[11,20,11,17],[11,14,8,14],[5,14],[5,10],[10,5]]],
  [[[7,0],[12,0],[5,14],[10,14],[10,8],[15,8],[15,14],[17,14],[17,18],[15,18],[15,24],
    [10,24],[10,18],[0,18],[0,14]]],
  [[[1,0],[16,0],[16,5],[6,5],[5,9],[16,6,16,16],[16,24,8,24],[1,24,0,17],[5,17],
    [5,20,8,20],[11,20,11,16],[11,12,8,12],[6,12,5,14],[0,13]]],
  [[[10,0],[15,2],[8,9],[16,8,16,16],[16,24,8,24],[0,24,0,16],[0,11,5,6]],
   [[8,13],[5,13,5,16],[5,20,8,20],[11,20,11,16],[11,13,8,13]]],
  [[[0,0],[16,0],[16,4],[9,15,9,24],[3,24],[3,15,10,5],[5,5],[5,8],[0,8]]],
  [[[8,0],[16,0,16,6],[16,10,13,11],[16,13,16,17],[16,24,8,24],[0,24,0,17],
    [0,13,3,11],[0,10,0,6],[0,0,8,0]],
   [[8,4],[5,4,5,7],[5,9,8,9],[11,9,11,7],[11,4,8,4]],
   [[8,13],[5,13,5,16],[5,20,8,20],[11,20,11,16],[11,13,8,13]]],
  [[[6,24],[1,22],[8,15],[0,16,0,8],[0,0,8,0],[16,0,16,8],[16,13,11,18]],
   [[8,11],[11,11,11,8],[11,4,8,4],[5,4,5,8],[5,11,8,11]]]
];

function section(contours,w,h) {
  const g=new Gfx(w,h);
  for (let i=0;i<contours.length;i++) {
    const outline=[];
    for (const p of contours[i]) {
      if(p.length===4) {
        const [x,y]=outline.at(-1), [u,v,r,s]=p;
        for(let j=1;j<=8;j++){
          const a=j/8,b=1-a;
          outline.push([b*b*x+2*a*b*u+a*a*r,b*b*y+2*a*b*v+a*a*s]);
        }
      } else outline.push(p);
    }
    g.fillPolygon(outline.map(([x,y])=>[x*w/16,y*h/24]),i===0);
  }
  return g;
}
const BALLAST=SECTIONS.map(p=>section(p,16,24)), BRIDGE=SECTIONS.map(p=>section(p,10,15));

// Opening the flood valves compresses the air pockets against the top.
// The pump puts air back in from above, displacing the water downwards.
// A dark meniscus surrounds each letter where it enters the liquid.
function ballast(g,mm,t,q) {
  const shoulder = (x) => Math.max(0,Math.abs(x-85)-16)**2 / 9;
  for(let x=62;x<109;x++) {
    const inset=Math.round(shoulder(x));
    const wave=Math.round(1.2*sin(t*tau*.75+x*.24)+.65*sin(x*.43-t*pi));
    const u = 1-q;
    const surface=Math.round(41+5*cos(t*pi/10)-u*25)+wave;
    for(let y=24+inset;y<=53-inset;y++){
      const i=x-68, j=i>=18?i-18:i;
      const v=q ? Math.floor((y-27+.5)/q) : -1;
      const mask=BALLAST[mm[i>=18 ? 1 : 0]];
      const water = y>=surface && ((x+y)%2===0 || y===surface);
      const edge = q>0 && (mask.get(j+1,v)||mask.get(j-1,v)||mask.get(j,v+1)||mask.get(j,v-1));
      if(mask.get(j,v) || (water && !edge)) g.pixel(x,y);
    }
  }
  // Entrained bubbles become visible in the flooded chamber.
  for(let i=0;i<15;i++) {
    const b=((t*2+i*.42)%1);
    const r=Math.round((1-q)*2*sin(b*pi));
    if(r>0) {
      const x=68+(i*13)%34+sin(t*3*pi+i), y=51-22*b;
      g.fillCircle(x,y,r+1,0).circle(x,y,r);
    }
  }
}

function bridge(g,hh,retract) {
  const y=8+Math.round(retract*24);
  g.clip(0,0,128,27);
  // Raised periscope and L-shaped intake.
  g.fillRect(44,y-7,3,8).fillRect(44,y-7,9,3).vline(53,y-8,5);
  g.fillRect(54,y-8,2,5).vline(52,y-7,3,0).vline(36,y-4,4);
  g.fillRoundRect(26,y,33,25,5,0).roundRect(26,y,33,25,5).hline(29,y+1,27);
  for(let i=0;i<2;i++){
    const a=BRIDGE[hh[i]];
    g.blit({w:10,h:15,data:a.buf},31+i*12,y+3);
  }
  g.unclip();
}

function screw(g,t) {
  // Three projected blades seen almost edge-on.
  g.fillRect(9,37,15,4).fillRect(14,38,8,2,0);
  for(let j=0;j<3;j++) {
    const a=t*tau*1.25+j*tau/3;
    const x=10+3.5*cos(a), y=39+11*sin(a);
    g.thickLine(10,39,x,y,2.6).thickLine((x+10)/2,39+(y-39)*.5,x-1,y,4.4);
  }
  g.fillCircle(10,39,3.5).fillCircle(10,39,1.75,0);
}

function pump(g,t) {
  const a=t*pi;
  const x=44+5*cos(a), y=39+5*sin(a);
  const rod=x-Math.sqrt(13*13-(y-39)**2);
  g.circle(44,39,10).arc(44.5,39.5,7.5,10, a, a+pi*.75);
  g.thickLine(44,39,x,y,4);
  g.thickLine(rod,39,x,y,2).fillCircle(x,y,2.5).fillCircle(x,y,1.2,0);
  g.fillRect(rod-2,35,4,8);
  g.hline(22,34,14).hline(22,43,14);
}

function hull(g,f,t,q,retract,thrust) {
  screw(g,t+thrust);
  // The stern planes flare out past the shaft to the propeller.
  g.fillPolygon([[17,24],[20,24],[27,31],[25,35],[17,35]]);
  g.fillPolygon([[17,53],[20,53],[27,46],[25,42],[17,42]]);
  // Recessed centres keep the fixed hydroplanes from leaving two bright
  // triangular patches on the glass.
  g.fillPolygon([[19,27],[25,32],[19,33]],0);
  g.fillPolygon([[19,50],[25,45],[19,44]],0);
  g.fillRoundRect(48,20,74,38,19,0).roundRect(48,20,74,38,19);
  g.fillRect(35,20,27,37,0);
  g.line(21,34,31,27).hline(31,27,24).line(55,27,64,20);
  g.line(21,43,43,53).line(43,53,62,57).hline(62,57,39);
  bridge(g,f.hh,retract);
  pump(g,t+thrust);
  g.arc(103,39,15,16,.43,1.18).arc(103,39,15,16,1.9,2.58);
  g.ring(115,39,1.8,3.3).pixel(115,38);
  g.roundRect(60,22,51,34,10);
  ballast(g,f.mm,t,q);
}

function trim(t,s,hour) {
  const q=ease.inOutQuad(progress(Math.abs(s),.03,hour ? .93 : .72));
  const dive=hour ? 1-ease.inOutQuad(progress(Math.abs(s),.08,1.48)) : 0;
  const ox=Math.round(3*sin(t*pi/5)+1.35*cos(t*pi/3));
  const oy=Math.round(3+2.33*sin(t*pi/2.5)+dive*21+(1-q)*3);
  const angle=.30*dive*cos((s+.38)*pi);
  return {ox,oy,angle,q,dive};
}

// Reconstruct where the boat was at release. Once a bubble is clear of
// the vent it rises under its own buoyancy, even if the boat dives.
function plume(g,t,s,hour) {
  for(let j=0;j<9;j++) {
    const u=(t/2.5+j*.618)%1;
    const {ox,oy,angle}=trim(t-2.5*u,s-2.5*u,hour);
    const x=93+ox+4*sin(j*8)+sin(u*9+j)*2-u*9;
    const y=18+oy+29*angle-61*u;
    g.circle(x,y,Math.round(u*3.7));
  }
  for(let j=0;j<8;j++) {
    const u=(t/3+j*.383)%1;
    const {ox,oy,angle}=trim(t-3*u,s-3*u,hour);
    const x=8+ox+8*u+2*sin(u*9+j*22);
    const y=25+oy-55*angle-74*u;
    g.circle(x,y,Math.round(u*3.4));
  }
  const life=hour ? 1.15 : .62;
  for(let j=0;j<(hour?30:12);j++){
    const u=(s+life*.53-j*.018)/life;
    if(u<0 || u>1) continue;
    const {ox,oy,angle}=trim(t-life*u,s-life*u,hour);
    const dx=15*sin(7*j)*(1+u);
    g.circle(93+ox+dx-u*17,18+oy+(29+dx)*angle-u*72,Math.round(3*u));
  }
}

function divePlane(g,ox,oy,angle) {
  if(Math.abs(angle)<.001) return g.shift(ox,oy);
  // Rotate around the diving-plane axle. Inverse sampling keeps the
  // outline closed without pinholes during the manoeuvre.
  const raw=g.buf.slice(), a=cos(angle), b=sin(angle);
  for(let y=0;y<64;y++) for(let x=0;x<128;x++) {
    const u=x-64-ox, v=y-39-oy;
    const i=Math.round(64+a*u+b*v), j=Math.round(39-b*u+a*v);
    g.buf[y*128+x]=i>=0&&i<128&&j>=0&&j<64 ? raw[j*128+i] : 0;
  }
}

export default {
  name:'Blow Ballast',
  blurb:'The hour rides in the conning tower, with the minutes straddling the waterline in the bow tank. Every minute a piston pumps fresh air into the tank, and on the hour the boat dives in a rush of bubbles.',
  module:'096-128x64', colour:'blue', bus:'spi10', driver:'full', fps:60,
  frame(g,{fields:f,oled,night}) {
    const t=f.sec, s=t>30 ? t-60 : t;
    const hour=f.m===(s<0?59:0);
    const {ox,oy,angle,q,dive}=trim(t,s,hour);
    const thrust=hour ? 4*ease.inOutQuad(progress(s,-1.5,1.5)) : 0;
    hull(g,f,t,q,dive,thrust);
    divePlane(g,ox,oy,angle);
    plume(g,t,s,hour);
    oled.contrast(155-night*99);
  }
};
