// Bait & Switch. The spring has one axle and a U-shaped striker. The
// mouse has a length of thread, a good grip and a very soft landing.
import { progress, ease } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const { PI, sin, cos, round } = Math;

// Bores, in order. Each path cuts a connected string of holes 3–5 pixels
// across. The drill leans a little on the cheese's big sloping face.
const bores = [
  [[7,2, 10,3, 12,7, 12,13, 10,17, 7,18, 4,17, 2,13, 2,7, 4,3, 7,2]],
  [[2,6, 8,2, 8,18],[3,18, 12,18]],
  [[2.5,6, 4,3, 7,2, 11,3, 12,6, 11,9, 4,14, 2,18, 12,18]],
  [[2,4, 5,2, 9,2, 12,4, 11,8, 6,10, 11,11, 12,15, 9,18, 5,18, 2,16]],
  [[7,2, 2,12, 12.5,12],[10,7, 10,18]],
  [[11,2, 3,2, 2,10, 7,9, 11,10, 12,14, 10,17, 6,18, 2,16]],
  [[10,2, 6,3, 3,7, 2,12, 3,16, 6,18, 10,17, 12,14, 11,10, 8,9, 3,10]],
  [[2,4, 2,2, 12,2, 11,5, 7,12, 5,18]],
  [[7,2, 11,3, 12,6, 10,9, 4,11, 2,14, 3,17, 7,18, 11,17, 12,14, 10,11, 4,9, 2,6, 3,3, 7,2]],
  [[4,18, 8,17, 11,13, 12,8, 11,4, 8,2, 4,3, 2,6, 3,10, 6,11, 11,10]],
];

const holes = bores.map(paths => {
  const points=[];
  for (const line of paths) {
    for (let i=0;i<line.length;i+=2){
      const x=line[i]-7, y=line[i+1]-10;
      const n=i?Math.ceil(Math.hypot(line[i]-line[i-2],line[i+1]-line[i-1])/1.5):1;
      for(let k=0;k<n;k++) {
        const dx = k ? (line[i-2]-line[i])*k/n : 0;
        const dy = k ? (line[i-1]-line[i+1])*k/n : 0;
        const end = k===0 && (i===0 || i+2===line.length);
        points.push([x+dx,y+dy,end ? 2.53 : (k ? 1.68 : 2.2)]);
      }
    }
  }
  return points;
});

function drill(g,digit,p,scale,c) {
  for(const [x,y,r] of holes[digit]) g.fillCircle(...p(x,y),r*scale,c);
}

function path(g,pts,width=1,c=1){
  for(let i=1;i<pts.length;i++){
    if(width>1)g.thickLine(...pts[i-1],...pts[i],width,c);
    else g.line(...pts[i-1],...pts[i],c);
  }
}

function cheddar(g,mm,x,y,scale,a){
  if(scale<.06)return;
  const r=scale*cos(a), s=scale*sin(a);
  const p=(u,v)=>[x+u*r-v*s,y+v*r+u*s];
  // A big triangular wedge with its round end facing the back of the trap.
  const wedge=[[-22,-13],[6,-24],[15,-23],[22,-18],[22,11],[19,14],[-22,14],[-22,-13]].map(q=>p(...q));
  path(g,wedge,3*scale,0);
  fill(g,wedge);
  path(g,[p(-22,-12),p(19,-13),p(22,-17)],1.5*scale,0);
  for(const [u,v,r] of [[-7,-16,1.2],[9,-18,2.4],[16,-16,1.1],[-22,-4,3.5],[-19,9,1.5],[18,-9,1.25],[22,3,3.1],[3,14,1.65],[18,10,1.2]]) g.fillCircle(...p(u,v),r*scale,0);
  for(let i=0;i<2;i++)drill(g,mm[i],(u,v)=>p(u+8.5*(i*2-1),v+.5),scale,0);
}

function plank(g,hh,x,y) {
  const p=(u,v)=>[x+u,y+v];
  const grain=pts=>path(g,pts.map(q=>p(...q)));
  // Deep end grain on the left. Beyond the axle, look down onto the
  // trip plate and its bolts. Rails either side give the slab some depth.
  grain([[7,34],[53,34],[57,39],[114,39],[122,44],[122,56],[118,60],[6,60],[5,58],[5,36],[7,34]]);
  grain([[53,34],[53,52],[56,55],[112,55],[122,51]]);
  grain([[55,36],[109,36],[117,40]]);
  grain([[7,57],[11,57]]);
  grain([[8,46],[11,46]]);
  grain([[47,38],[50,38],[52,39]]);
  grain([[47,54],[50,52],[52,52]]);
  grain([[53,57],[76,57],[80,58],[100,58]]);
  for (let i=0;i<2;i++) drill(g,hh[i],(u,v)=>p(29+(i*2-1)*8.8+u,v*.94+47),1,1);
  g.circle(...p(10,39),1).circle(...p(48,56),1);
  grain([[80,49],[83,46],[110,46],[107,49],[80,49]]);
  grain([[80,50],[105,50]]);
  g.circle(...p(115,51),1);
}

function spring(g,x,y,theta) {
  const p=(u,v)=>[x+u,y+v];
  const dx=35*cos(theta),dy=35*sin(theta);
  const wire=[p(60,52),p(60+dx,52-dy),p(70+dx,39-dy),p(70,39)];
  path(g,wire,4.4,0);
  path(g,wire,2.25);
  // Five gleaming turns of wire run from front to back on the same pin.
  for(let i=4;i>=0;i--){
    const cx=x+60+i*2.5,cy=y+51-3*i;
    g.fillEllipse(cx,cy,6,4.3,0).fillEllipse(cx,cy,5.3,3.7);
    g.fillEllipse(cx,cy+.55,3.8,2.45,0);
  }
  g.line(...p(58,51),...p(49,51)).vline(x+49,y+49,3);
}

function thief(g,x,y,t,reach,chew,jump,wiggle){
  const p=(u,v)=>[x+u,y+v];
  const rim=(shape,w=1.5,c=1)=>path(g,shape.map(q=>p(...q)),w,c);
  // Quick, tapering curl all the way to the tip of the tail.
  const curl=sin(t*4)*2;
  rim([[22,31],[13,31],[6,28],[3,24],[3,19],[6,16],[10,16+curl],[11,19+curl],[9,21+curl]],1.65);
  // Haunch and feet stay planted while the head reaches out over the edge.
  g.fillEllipse(...p(23,26),10.5,8.1).fillEllipse(...p(23,26),8.7,6.7,0);
  g.fillEllipse(...p(33,27),10,6,0);
  rim([[19,32],[24,30],[26,25],[29,24]]);
  for (const u of [24,36]) {
    g.fillEllipse(...p(u,33),4.7,2.8,0);
    g.fillEllipse(...p(u,33),4.3,1.75);
    g.pixel(...p(u+2,34),0);
  }
  const a=3*reach + .95*sin(4*t)-6*chew;
  const b=sin(t*3.2)-2*chew+reach;
  const q=(u,v)=>p(u+a,v+b);
  const edge=(shape,w,c)=>path(g,shape.map(z=>q(...z)),w,c);
  const tw=wiggle*1.7;
  // Far ear, wedge of face and near ear. A black stripe across the
  // eyes gives our thief a mask right down to the tip of his nose.
  g.fillCircle(...q(41,11+tw),6.6).fillCircle(...q(41,11+tw),4.7,0);
  fill(g,[[26,17],[33,10],[42,10],[47,14],[56,20],[55,24],[48,27],[37,29],[29,27]].map(z=>q(...z)));
  const ear=q(27-tw,13.3-.55*tw);
  g.fillCircle(...ear,10.8,0).fillCircle(...ear,9.7).fillCircle(...ear,7.6,0);
  edge([[22-tw,14-.55*tw],[22-tw,11-.55*tw],[24-tw,9-.55*tw],[27-tw,8-.55*tw],[30-tw,10-.55*tw]],1.6);
  edge([[34,18],[40,16],[47,16],[53,19]],7.5,0);
  edge([[36,15],[41,12],[46,13]],1.5);
  const blink=cos(1.73*t)>.994 || chew>.5;
  if(blink) edge([[40,18],[43,16],[46,18]],1.6);
  else{
    g.fillEllipse(...q(43.5,17.4),3.8,3+jump);
    g.fillCircle(...q(44.5+reach,17.6),2,0);
    g.pixel(...q(44,16));
  }
  const snout=q(55+sin(16*t),21.8);
  g.fillCircle(...snout,4,0).fillCircle(...snout,2.8);
  g.pixel(snout[0]+1,snout[1]-1,0);
  const mouth=q(45,25);
  g.fillEllipse(...mouth,4.8,1.3+chew*2,0);
  edge([[40,22],[43,25],[47,25]],1.4,0);
  g.fillRect(round(mouth[0]+1),round(mouth[1]),2,3);
  for(const j of [-1,1]) g.line(...q(50,23),...q(60,25+j*(2+sin(t*9))));
  const hand=q(49+4*reach,31-6*chew);
  path(g,[p(32,26),p(38,32),hand],5.3,0);
  path(g,[p(32,26),p(38,32),hand],2.4);
  g.fillCircle(...hand,3.15);
  g.hline(hand[0]-1,hand[1]+1,2,0);
  return {hand,mouth};
}

export default {
  name: 'Bait & Switch',
  blurb: 'The hour is branded on the wood and the minutes are holes in the cheese. A masked mouse snatches the bait just before the trap snaps, bouncing the whole board on the hour.',
  module: '096-128x64', colour: 'yellow', bus: 'spi10', fps: 60, driver: 'full',

  frame(g,{date,fields:f,night,oled}){
    oled.contrast(145-104*night);
    const t=date.getTime()*.001;
    const d=f.sec>30?f.sec-60:f.sec;
    const big=f.m===(d<0?59:0);
    const jump=big?sin(PI*progress(d,-.34,.75))**2:0;
    const steal=ease.inOutQuad(progress(d,-.91,-.22));
    const chew=sin(PI*progress(d,-.54,.44))**2;
    const reach=sin(PI*progress(d,-1.37,-.4))**2;
    const snap=ease.inQuad(progress(d,-.46,-.19));
    const reset=ease.outCubic(progress(d,.02,.49));
    const jiggle=(sin(t*3.5)+.3*sin(t*7));
    const x=2.1*sin(.67*t)+1.15*sin(t*1.66);
    const y=1.55*sin(1.21*t)+.7*cos(2.43*t);
    const plunge=big?32*(d<0 ? ease.inQuad(progress(d,-.21,0)) : 1-ease.outBack(progress(d,0,.56))):0;
    const impact=sin(PI*progress(d,-.2,.06))**2;
    const boardY=y+plunge+2*impact;
    plank(g,f.hh,x,boardY);
    const theta=(1.405+.037*jiggle)*(1-snap+reset)+
      .12*sin(PI*progress(d,-.19,0))**2;
    spring(g,x,boardY,theta);
    const ear=sin(t*13)*(.25+.7*Math.max(0,sin(t*2))**8);
    const {hand,mouth}=thief(g,x+jump*14,y-jump*4-impact,t,reach,chew,jump,ear);

    const bring=ease.outBack(progress(d,.33,1.05));
    const size=d<0 ? 1-steal : Math.min(bring,1.025);
    const arc=d<0 ? sin(PI*steal) : 0;
    const cx=x+98.5+1.67*sin(2.8*t);
    const cy=y+32.3+2.1*sin(4.1*t);
    const a=d<0?steal:0;
    const tx=cx+(mouth[0]-cx)*a, ty=cy+(mouth[1]-cy)*a-11*arc+14*(d<0?0:1-bring);
    const tilt=-.05+.04*sin(t*3)+.4*arc;
    const thread=d<0?1-steal:Math.min(bring,1);
    if(thread>0) {
      const end=[hand[0]+(tx-hand[0]-20*size)*thread,hand[1]+(ty-hand[1]+6*size)*thread];
      const cord=[hand,[(hand[0]+end[0])/2,(hand[1]+end[1])/2+(3+jiggle)*thread*(1-reach)],end];
      path(g,cord,2.6,0);
      path(g,cord);
    }
    cheddar(g,f.mm,tx,ty,size,tilt);
    if(impact>.1) {
      for(const s of [-1,0,1])g.line(x+104+s*3,y+34,x+104+s*7,y+34-9*impact);
    }
    for(let i=0;i<(big?24:8);i++){
      const u=progress(d,-.39+i*.015,.45+i*.015);
      if(!u||u===1)continue;
      const dx=big?85:27;
      const scale=big?2.1:1.3;
      g.fillCircle(x+49+dx*u*sin(i*13.4),y+26+34*u-(big?120:87)*u*(1-u),scale*(1-.5*u));
    }
  },
};
