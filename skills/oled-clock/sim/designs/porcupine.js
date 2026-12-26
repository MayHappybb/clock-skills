// A walking accordion of quills. The digits are fans of banded spines,
// each with a blunt root and one end drawn out beyond the join.
import { progress, ease, sprite } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';
const { sin, cos, PI, max } = Math;

// root x,y, shoulder x,y, breadth, length of the projecting tip.
// A crooked stem and a saw cut under the crossbar keep 1 and 7 apart.
const crests = [
  [[5,20,3,6,5,4],[2,7,12,3,5,4],[13,3,16,18,5,4],[16,18,6,22,5,5]],
  [[9,22,10,3,6,4],[11,4,5,8,5,4],[4,22,15,21,5,4]],
  [[3,7,11,3,5,5],[12,3,15,10,5,3],[15,9,4,20,5,4],[3,22,15,20,5,5]],
  [[3,5,13,3,5,5],[15,3,8,12,4.8,3],[7,12,14,12,4,4],[14,12,15,19,4.8,2],[15,19,5,22,5,5]],
  [[4,16,8,5,5,5],[2,16,16,14,5,5],[13,8,13,22,5,5]],
  [[3,4,14,3,5,5],[5,3,3,12,5,4],[2,12,12,11,5,5],[13,11,15,19,5,3],[15,19,5,22,5,5]],
  [[2,13,12,4,5.6,5.5],[3,10,5,21,5,4],[4,22,15,19,5,4],[15,20,14,12,5,3],[14,12,3,13,4.5,2]],
  [[2,4,15,3,5,5],[15,4,7,21,6,6],[4,13,13,11,3,4]],
  [[3,5,12,2,5,4],[13,2,15,10,5,3],[15,9,4,15,5,4],[4,15,5,22,5,3],[5,22,15,19,5,4],[15,19,14,13,5,4],[14,14,5,11,4,3],[5,11,3,5,5,3]],
  [[5,5,14,3,5,4],[14,3,16,14,5,4],[16,12,8,22,5,5],[15,12,5,13,5,4],[5,13,3,5,5,4]],
];

function quill(g,p,[x,y,u,v,w,tip]) {
  w*=.87;
  tip*=1.25;
  const n=Math.hypot(u-x,v-y);
  const dx=(u-x)/n,dy=(v-y)/n;
  const pt=(d,r)=>p(x+d*dx-r*dy,y+d*dy+r*dx);
  fill(g,[pt(-.8,-.26*w),pt(2.5,-.55*w),pt(n,-.46*w),pt(n+tip,-.28*w),
    pt(n-.6,.44*w),pt(.9,.56*w),pt(-.9,.28*w)]);
}

function spine(g,x,y,u,v,w,bands=1){
  const len=Math.hypot(u-x,v-y);
  if(len<.2||w<.05)return;
  const nx=(v-y)*w/len,ny=(x-u)*w/len;
  const pt=(d,s)=>[x+(u-x)*d+s*nx,y+(v-y)*d+s*ny];
  fill(g,[pt(0,0),pt(.31,.52),[u,v],pt(.27,-.52)]);
  if(bands)fill(g,[pt(.35,-.55),pt(.35,.55),pt(.45,.55),pt(.45,-.55)],0);
}

// A fan of quills spreads in staggered banks. Long spikes guard the
// perimeter, leaving a black seam between them and the thicker blades.
const tips = [
  [35,47,16,31,4.3],[36,44,14,23,4.8],[37,41,15,16,4.2],[26,41,17,13,3.6],
  [40,44,33,32,4.7],[46,45,40,33,4.6],[50,44,48,33,4.2],[55,45,55,33,4.7],
  [59,46,62,35,3.4],[68,42,75,4,4.3],[72,41,88,2,4.5],[76,43,101,3,4.7],
  [80,43,111,6,5.3],[85,45,117,10,5.3],[88,47,123,16,4.6],[88,48,126,24,5.4],
  [88,50,127,32,4.7],[88,51,127,42,4.8],[88,52,121,52,4.6],[81,53,111,56,4]
];
function mantle(g,stamp,t,d,big,x,y,rattle) {
  const launch=d<0 ? ease.inQuad(progress(d,-.49,-.01)) : 0;
  const rise=d<0 ? 1 : ease.outBack(progress(d,.03,.75));
  const marks=[[32,18,.22],[54,17,.09],[76,34,-.05],[98,33,-.17]];
  // Her short winter coat shows through beneath the long quills as they leave.
  const reveal=ease.inOutQuad(progress(d,-.44,-.18))*(1-ease.inOutQuad(progress(d,.04,.33)));
  if(reveal>0) {
    const top=[[35,43],[48,38],[62,37],[78,38],[90,41],[96,46],[97,51]];
    const silhouette=top.map(([u,v])=>[x+u,y+50-(50-v)*reveal]);
    line(g,silhouette,1.8);
    for(let i=0;i<9;i++){
      const base=x+44+5*i;
      spine(g,base,y+48,base+6,y+48-(18-.65*i)*reveal,3.4,1);
    }
  }
  for (let i=0;i<tips.length;i++){
    const [u,v,tx,ty,w]=tips[i];
    const moving=i>=9||big;
    const fling=moving?launch:0;
    const amp=moving?rise:1;
    const tremor=moving?2.2*rattle*sin(47*t-i):0;
    const lean=1.4*sin(4*t-i*.7)+tremor;
    const shift=(tx-u)*fling*1.7;
    const lift=-fling*49;
    spine(g,x+u+shift,y+v+lift,x+u+shift+(tx-u+lean)*amp,y+v+lift+(ty-v+lean)*amp,(i>=9?1.17:1)*w*amp,1);
  }
  for(let j=0;j<4;j++){
    const moving=big||j>1;
    const shake=moving?rattle:0;
    const [cx,cy,slope]=marks[j];
    const rootX=x+40+j*11,rootY=y+49;
    const tx=x+cx+1.25*sin(t*2.35-.55*j)+2.4*shake*sin(56*t-j);
    const ty=y+cy+1.25*sin(t*6-j*.85)+1.75*shake*cos(59*t-j);
    const open=moving?rise:1;
    if((moving && launch===1) || open===0)continue;
    const fling=moving?launch:0;
    const dx=fling*(cx-59)*1.4, dy=-fling*60;
    const p=(u,v)=>[rootX+(tx+.91*(u-9)+(v-12)*slope-rootX)*open+dx,
      rootY+(ty+.94*(v-12)-rootY)*open+dy];
    // A gap between the black and white bands runs around the whole bank.
    fill(g,[p(-3,-4),p(21,-4),p(21,29),p(-3,29)],0);
    crests[stamp[j]].forEach((stem,i)=>{
      quill(g,(u,v)=>{
        const [px,py]=p(u,v);
        return [px+fling*21*cos(i*2.7),py+fling*18*sin(i*3.57+j)];
      },stem);
    });
  }
}

function line(g,pts,w=1,c=1){
  for(let i=1;i<pts.length;i++){
    if(w===1)g.line(...pts[i-1],...pts[i],c);
    else g.thickLine(...pts[i-1],...pts[i],w,c);
  }
}

function animal(g,x,y,t,step,rattle,jump,blink) {
  const p=(u,v)=>[x+u,y+v];
  const brush=(a,b,c,d,w,e)=>spine(g,...p(a,b),...p(c,d),w,e);
  // The little legs cycle in diagonal pairs. A startled hop kicks all four.
  for(let i=0;i<4;i++){
    const hind=i>1;
    const stride=step+PI*((i%2)+hind);
    const lift=max(0,sin(stride));
    const base=29+11*(i%2)+hind*49;
    const footX=base+3.3*cos(stride)+(hind?6:-6)*jump;
    const footY=58-3*lift-2*jump;
    g.thickLine(...p(base,51),...p(footX,footY),3.1);
    g.fillEllipse(...p(footX-1.2,footY),3.2,1.4);
  }
  const back=[[20,44],[28,41],[38,42],[47,44],[72,49],[97,50],[96,53],[83,55],[72,53],[55,54],[31,53],[17,51],[9,46]].map(q=>p(...q));
  fill(g,back,0);
  line(g,back.slice(5),1.8);
  for(let i=0;i<5;i++)brush(39+i*5,50+sin(i),37+i*6,43+i*.48+sin(step+i),2.3,0);

  const tilt=2.6*sin(t*2.6)+2*rattle;
  const snout=p(8+sin(t*10.3),44+tilt);
  const ear=p(31,38+sin(t*5));
  const pts=[[9,45+tilt],[15,41],[19,36],[25,34],[30,35],[36,39],[38,46],[29,52],[19,52],[11,48+tilt]].map(q=>p(...q));
  fill(g,pts,0);line(g,pts.slice(0,6),2.15);
  g.fillCircle(...ear,4.7,0).fillEllipse(...ear,3.3,3.8).fillEllipse(ear[0]-1,ear[1]+1,2.2,3,0);
  g.fillEllipse(...snout,4.4,3.4).pixel(snout[0]-1,snout[1]-1,0);
  fill(g,[[9,45+tilt],[16,46],[23,51],[15,50],[10,48+tilt]].map(q=>p(...q)));
  line(g,[p(15,47),p(20,49),p(24,46)]);
  const eye=p(22,41);
  if(blink)line(g,[p(19,42),p(22,40),p(25,42)],1.65);
  else {
    g.fillEllipse(...eye,3.9,4.1).fillCircle(...p(21.4,41),2.45,0).pixel(...p(20,39));
  }
  for(let i=0;i<3;i++)g.pixel(...p(27+i*2,44+i%2));
}

const wings=[
  sprite(`
    ...#...#...
    ...##.##...
    ...##.##...
    ...#####...
    ....###....
    ...#.#.#...
    .....#.....
  `),
  sprite(`
    ..#.....#..
    .##.#.#.##.
    .###.#.###.
    .#########.
    ..##.#.##..
    ...#.#.#...
    .....#.....
  `),
  sprite(`
    #..#...#..#
    ##..#.#..##
    ####.#.####
    ##.#####.##
    .###.#.###.
    .##..#..##.
    ..#..#..#..
  `)
];

function moth(g,t,x,y,fright,d) {
  const u=4.6*cos(t*1.97),v=5.3*sin(t*3.6);
  const land=ease.inOutQuad(progress(d,-1.75,-1.07))*(1-ease.inQuad(progress(d,-.78,-.41)));
  const a=x+9+u*.65*(1-land)+4*fright;
  const b=(18+v+5*cos(t*1.97))*(1-land)+(y+37+2*sin(t*2.6))*land-11*fright;
  const phase=sin(29*t);
  g.blit(wings[phase<-.6?0:phase<.4?1:2],a-5,b-3);
}

export default {
  name: 'Prickle Parade',
  blurb: 'The tall quills over her ears give the hour, the low fan on her back the minutes. One moth sets off a volley every minute and lifts her off all four feet on the hour.',
  module: '096-128x64', colour: 'white', bus: 'spi10', fps: 60, driver: 'full',

  frame(g,{date,fields:f,night,oled}) {
    oled.contrast(152-110*night);
    const t=date.getTime()*.001;
    const d=f.sec>30?f.sec-60:f.sec;
    const big=f.m===(d<0?59:0);
    const rattle=sin(PI*progress(d,-1.16,-.26))**2;
    const jump=big?sin(PI*progress(d,-.44,.46))**2:0;
    const fright=sin(PI*progress(d,-.51,.71))**2;
    const step=t*6.3;
    const x=-.5+1.65*sin(t*1.4)+.65*sin(step);
    const y=1.22*sin(t*2.4)+.65*cos(2*step)-13*jump+1.25*rattle;
    // A few blades of grass convey speed as she trots to the left.
    for(let i=0;i<6;i++){
      const px=(t*23+i*24)%144-8;
      const py=60+1.45*sin(i*4+t);
      g.line(px,py,px+6,py);
      if(i&1)g.line(px,py,px-3,py-4).line(px,py,px+1,py-3);
    }
    moth(g,t,x,y,fright,d);
    mantle(g,f.hh+f.mm,t,d,big,x,y,rattle);
    animal(g,x,y,t,step,rattle,jump,jump>.22 || cos(t*1.47)>.987);
  },
};
