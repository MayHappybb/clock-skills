// Soundings. Twelve curved chambers of a nautilus form the hour dial.
// To the right a plotter sweeps a fan through two trains of echoes. The
// strongest returns are the minute, each followed by a fine second skin.
import { ease, progress } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const {sin,cos,PI,round}=Math, TAU=2*PI;
const angle=d=>d*PI/180;

// The echo strokes are made from elliptical wavefronts, cropped and
// joined below. Angles run clockwise from the top of the shell.
function arc(x,y,rx,ry,start,end) {
  const n=Math.ceil(Math.abs(end-start)/8), points=[];
  for(let i=0;i<=n;i++){
    const a=angle(start+i*(end-start)/n);
    points.push([x+rx*sin(a),y-ry*cos(a)]);
  }
  return points;
}
const runs=[
  [arc(14,19,9,14,0,360)],
  [[[5,13],[15,5],[15,33]],[[7,33],[23,33]]],
  [[...arc(14,13,9,8,-82,132),[5,33],[23,33]]],
  [[...arc(13,12,8,7,-58,180),...arc(13,26,10,7,0,251)]],
  [[[16,5],[4,24],[24,24]],[[19,14],[19,33]]],
  [[[22,5],[8,5],[6,20],...arc(14,25,9,8,-58,244)]],
  [[...arc(21,21,16,16,0,-90),...arc(14,24,9,9,-90,-450)]],
  [[[5,8],[5,5],[23,5],...arc(30,32,20,31,-40,-90)]],
  [arc(14,11.5,7.6,6.8,0,360),arc(14,25.8,9.5,7.4,0,360)],
  [[...arc(14,14,9,9,90,-270),...arc(7,17,16,16,90,180)]]
];

// Tabulate distance and travel along each contour. No per-pixel path
// search on the display's 60 Hz update.
const type=runs.map(paths=>{
  const depth=new Float32Array(28*38).fill(100), phase=new Float32Array(28*38);
  for(const p of paths) {
    let s=0;
    for(let i=1;i<p.length;i++){
      const [ax,ay]=p[i-1], [bx,by]=p[i];
      const L=Math.hypot(bx-ax,by-ay), n=Math.ceil(2*L);
      for(let j=0;j<=n;j++) {
        const x=ax+(bx-ax)*j/n, y=ay+(by-ay)*j/n;
        for(let v=Math.max(0,Math.floor(y-5));v<Math.min(38,y+5);v++)
          for(let u=Math.max(0,Math.floor(x-5));u<Math.min(28,x+5);u++) {
            const d=(u+.5-x)**2+(v+.5-y)**2, k=v*28+u;
            if(d<depth[k]){depth[k]=d;phase[k]=s+L*j/n;}
          }
      }
      s+=L;
    }
  }
  for(let i=0;i<depth.length;i++) depth[i]=Math.sqrt(depth[i]);
  return {depth,phase};
});

function digit(g,d,x,y,scale,t=0,front=0) {
  const {depth,phase}=type[d];
  const w=round(28*scale), h=round(38*scale*scale);
  for(let j=0;j<h;j++){
    const row=Math.floor((j+.5)*38/h)*28;
    const shift=1.1*sin(j*.17-t*TAU/3)*scale;
    for(let i=0;i<w;i++) {
      const u=Math.floor((i+.5)*28/w), k=row+u, a=depth[k];
      if(a>5.6)continue;
      const px=x+i-w/2+shift, py=y+j-h/2;
      const energy=Math.max(0,1-Math.abs(px-front)/12);
      const crest=cos(phase[k]*.25-t*TAU/3);
      const echo=a>3.55&&a<4.85&&u>4&&depth[k-4]<1.5;
      g.pixel(px,py,a<2.3+.24*crest+.7*energy||echo);
    }
  }
}

function stroke(g,points) {
  for(let i=1;i<points.length;i++)
    g.line(...points[i-1],...points[i]);
}

// Open the shell just below three o'clock. The two successive turns meet
// at its lip. Offsetting each septum through the thickness of the nacre
// gives it a bowed profile instead of spokes straight out from the hub.
function shell(g,cx,cy,hour,t,fold,hand,spin) {
  const point=(a,r)=>[cx+r*sin(a),cy-r*cos(a)];
  const radius=(i,v)=>(9+10*i/12+10*v)*(1-.65*fold);
  const rim=(i,v)=>{
    const theta=(3.5+i)*PI/6+.14*sin(v*PI)+spin;
    return point(theta,radius(i,v));
  };
  const here=(hour+8)%12;
  const scan=(t%6)*2;
  for(let i=0;i<12;i++){
    const wall=[], edge=[];
    for(let j=0;j<=6;j++){
      const u=j/6;
      wall.push(rim(i,u));
      edge.push(rim(i+u,1));
    }
    const active=i===here&&hand>0;
    const shimmer=Math.max(0,cos((i-scan)*PI/6))**7;
    if(active) {
      const light=[];
      for(let j=0;j<=6;j++) light.push(rim(i+.07,j*hand/6));
      for(let j=6;j>=0;j--) light.push(rim(i+.92,j*hand/6));
      fill(g,light);
    } else if(shimmer>.04){
      // A return travels up each chamber in succession.
      const depth=.9-.74*shimmer;
      stroke(g,[rim(i+.1,depth),rim(i+.48,depth),rim(i+.9,depth)]);
      if(shimmer>.5)stroke(g,[rim(i+.1,depth+.14),rim(i+.9,depth+.14)]);
    }
    stroke(g,wall);
    stroke(g,edge);
    stroke(g,[rim(i,0),rim(i+.5,0),rim(i+1,0)]);
    const j=(i+4)%12, theta=j*PI/6;
    const r=30;
    if(j%3===0) {
      g.line(...point(theta,r-2),...point(theta,r));
      if(j===0)g.line(...point(.09,r-2),...point(.09,r));
    } else g.fillCircle(...point(theta,r-.8),1.23);
  }
  const lip=[];
  for(let i=0;i<=10;i++)lip.push(rim(12,i/10));
  stroke(g,lip);

  // Trace the inner turns back to the eccentric pivot.
  const coil=[];
  for(let i=0;i<=72;i++) {
    const u=i/72;
    coil.push(point(3.5*PI/6+spin-u*TAU*1.35,9*(1-.65*fold)*(1-u*.92)));
  }
  stroke(g,coil);
  if(hand>0){
    const a=hour*PI/6, r=radius(here+.5,1)-3.4;
    // A black keyline keeps the ivory indicator intact across the spiral.
    const arrow=(offset,w,c)=>fill(g,[
      point(a+PI,3),point(a-PI/2,w),point(a-.09,r*hand+offset),
      point(a+.09,r*hand+offset),point(a+PI/2,w)],c);
    arrow(2.5,5.9,0);
    arrow(0,3.55,1);
    if(hand>.08) {
      const pearl=point(a,r*hand);
      g.fillCircle(...pearl,3.9,0).fillCircle(...pearl,2.5);
    }
  }
  g.fillCircle(cx,cy,4.5,0).ring(cx,cy,1.5,3.3);
}

// Draw a few arcs directly, one sample per scan line. This avoids a
// full-panel distance test for each pulse, even on a large hour change.
function ping(g,x,y,r,width,dash,extent=1) {
  const limit=Math.floor(Math.min(32,.66*r)*extent);
  for(let j=-limit;j<=limit;j++){
    const u=Math.sqrt(r*r-j*j);
    if(!dash||j%3===0)g.hline(round(x+u),y+j,width);
  }
}

// The stylus crosses a graduated curve and sends a train of echoes out
// between a pair of scrolling traces. At the turn the pulse runs back
// along that same path and the numerals flatten into a single line.
function plot(g,x,y,t,pulse,hour) {
  const wave=TAU*t/3, phase=(t%3)/3;
  const front=14+94*phase;
  if(pulse<.2){
    const span=1-5*pulse;
    ping(g,x,y,front,1,false,span);
    ping(g,x,y,front-4,1,true,span);
  }
  for(const side of [-1,1]){
    let prev, trace;
    for(let i=0;i<=89;i++){
      const u=i/89, xx=x+i;
      const swell=5*sin(PI*u)**2*cos(i*.135-wave);
      const band=24+2*sin(i*.22-wave)+swell;
      const yy=y+side*band;
      if(i)g.line(xx-1,prev,xx,yy);
      prev=yy;
      const twin=yy+side*(2+1.75*sin(i*.11-wave*2));
      if(i&&sin(i*.21-wave)>.15)g.line(xx-1,trace,xx,twin);
      trace=twin;
    }
  }
  const theta=1.57+.61*sin(wave*.5);
  g.arc(x,y,17,18,.76,2.38);
  for(let i=0;i<7;i++) {
    const a=.8+i*PI/12;
    g.pixel(x+20*sin(a),y-20*cos(a));
  }
  g.arc(x,y,17.5,21,theta-.12,theta+.12);
  g.fillCircle(x+20*sin(theta),y-20*cos(theta),1.5);
  if(pulse>0){
    const r=12+92*(1-pulse);
    for(let i=0;i<(hour?5:3);i++)ping(g,x,y,r+i*4,i===0?2:1,i%2);
  }
  return x+front;
}

export default {
  name:'Soundings',
  blurb:'The pearl-tipped hand points to one of twelve shell chambers for the hour. A sonar pulse draws the minutes in the water, winding up the whole shell when the hour changes.',
  module:'096-128x64', colour:'blue', bus:'spi10', fps:60, driver:'full',
  frame(g,{fields:f,night,oled}){
    const t=f.sec, a=t>30?t-60:t;
    const hour=a<0?f.m===59:f.m===0;
    const sway=TAU*((f.minuteKey%15)+t/60)/15;
    const cx=round(32+1.45*sin(sway)), cy=round(32+1.25*sin(sway*2));
    const ramp=(lo,hi)=>ease.inOutQuad(progress(a,lo,hi));
    const pulse=ramp(-.93,-.04)-ramp(.04,1.12);
    const fold=hour?ramp(-1.08,-.06)-ramp(.06,1.16):0;
    const hand=hour?1-ramp(-1.4,-1.1)+ramp(1.2,1.52):1;
    const spin=hour&&a<1.16?TAU*ramp(-1.08,1.16):0;
    g.clip(cx+29,0,72,64);
    const front=plot(g,cx+14,cy,t,pulse,hour);
    g.unclip();
    shell(g,cx,cy,f.h%12,t,fold,hand,spin);
    if(fold>0) {
      // While the hand is withdrawn the toothed carriage turns once.
      for(let i=0;i<12;i++){
        const p=spin+.5*PI+i*PI/6;
        const r=27-6*fold;
        const polar=(a,r)=>[cx+r*sin(a),cy-r*cos(a)];
        const tooth=(lo,hi,inner,outer)=>fill(g,[
          polar(lo,inner),polar(lo,outer),polar(hi,outer),polar(hi,inner)
        ]);
        tooth(p,p+.21,r,r+3*fold);
        tooth(p-.2,p+.21,r-4,r-4+1.5*fold);
      }
    }
    for(let i=0;i<2;i++){
      const scale=1-pulse;
      const x=cx+17+(30+31*i)*scale;
      const y=cy+(-3+6*i+1.25*sin(t*TAU/5+i))*scale;
      digit(g,+f.mm[i],x,y,scale,t,front);
    }
    oled.contrast(144-116*night);
  }
};
