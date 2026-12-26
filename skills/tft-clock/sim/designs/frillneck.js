// Bluff • a side-on frill-necked lizard in a blacklight desert. The same
// hinge moves every rib and every stroke of the four eye-spots. A fold
// hides all four markings before the membrane unfurls with the new time.
// Sharp triangles for the pleats. Rounded ink spots with AA to follow
// their slow drift on the skin. Peppermint, ultramarine and hot guava.

import { sin, cos, TAU, mix, ease, progress, rand, lerp } from '../js/kit.js';

const INK=0x20133e, BLUE=0x3540bb, SKY=0x4bbce7, NIGHT=0x211655;
const CHERRY=0xff366f, MELON=0xff7869, LEMON=0xffea67, MILK=0xfff9d5;
const AA={aa:true};
const pulse=(t,c,w)=>ease.inOutQuad(progress(Math.abs(t-c),w,0));
const CX=79,CY=72, AXIS=1.18;

// Spot chains on the open frill. Ends and bends swell like the round
// eyespots at the hem. Rest positions are transformed to hinge coordinates
// once. At run time we only change the angle between adjacent ribs.
const INKSPOTS=[
  [[7,0,12,2,14,8,13,16,10,20,5,20,1,16,0,9,2,3,7,0]],
  [[1,5,8,0,8,20],[2,20,14,20]],
  [[0,5,3,1,9,0,13,3,14,7,11,11,2,17,0,20,14,20]],
  [[1,3,6,0,11,1,14,4,12,8,6,10,12,11,14,16,10,20,5,20,0,17]],
  [[6,0,0,12,0,14,15,14],[11,4,11,20]],
  [[13,0,2,0,0,9,7,8,12,10,14,14,12,18,8,20,4,20,0,17]],
  [[12,0,6,2,1,8,0,14,2,18,6,20,11,19,14,15,13,11,9,9,4,10,0,13]],
  [[0,2,1,0,14,0,14,2,8,10,5,20]],
  [[7,10,2,7,2,3,5,0,10,0,13,3,13,7,7,10,1,13,0,16,3,19,7,20,12,19,14,16,13,13,7,10]],
  [[2,20,8,18,13,12,14,6,12,2,8,0,3,1,0,5,1,9,5,11,10,10,14,7]],
];

const hinge=(x,y)=>{
  const u=(x-CX)/AXIS,v=CY-y;
  return [Math.atan2(u,v),Math.hypot(u,v)];
};
const CENTRES=[[27,42,-.43],[49,28,-.22],[78,23,.01],[102,24,.21]];
const MARKS=CENTRES.map(([x,y,a])=>INKSPOTS.map(paths=>paths.map(path=>{
  const pts=[];
  for(let i=0;i<path.length;i+=2) {
    const u=path[i]-7,v=path[i+1]-10;
    pts.push(hinge(x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v));
  }
  return pts;
})));
const DIVIDER=[hinge(63,20),hinge(64,29)];

function frill(g,word,s,t,open,puff,baseX,baseY,nocturne) {
  const jitter=.85*sin(TAU*s/5);
  // The reversal of the fan is a rotation around the neck, with a
  // small delay toward the trailing edge and a ripple through the ribs.
  function point(a,r) {
    const phase=TAU*s/3+4*a;
    const spread=open+.22*open*(1-open)*sin(2*a+1.4);
    const angle=lerp(-1.28+.056*a,a,spread)+.016*sin(phase);
    const length=r*(.97+.051*puff+.012*cos(phase));
    return [baseX+AXIS*length*sin(angle),baseY-length*cos(angle)+jitter];
  }
  const ribs=24;
  const shell=[];
  for(let j=0;j<=ribs;j++) {
    const a=-1.54+j*2.65/ribs;
    const tip=73+1.2*sin(a*4+s*TAU/4)-(j%2?4:0)-8*progress(a,-1.1,-1.54)+3.6*pulse(a,.37,.48)+3*pulse(a,-.60,.88);
    shell.push([point(a,tip),point(a,tip-4),point(a,34-(j%2)*5),point(a,21-(j%2)*5),point(a,tip-2)]);
  }
  const base=[baseX,baseY+jitter];
  const light=mix(0x9cf995,0x93f7ef,nocturne);
  const shade=mix(0x54dcaa,0x4edbdb,nocturne);
  for (let i=0;i<ribs;i++) {
    const [tip,rim,inside,root]=shell[i], [next,edge,notch,foot]=shell[i+1];
    const right=i%2;
    g.fillPolygon([base,tip,next],right?0x226abb:BLUE);
    g.fillPolygon([root,rim,edge,foot],right?0x18b9b0:0x1599ac);
    g.fillPolygon([inside,rim,edge,notch],right?light:shade);
    g.fillPolygon([rim,tip,next,edge],right?0xf85486:0xce2d7a);
    if(right) {
      g.fillCircle(...shell[i+1][4],1.8*open,LEMON,AA);
      g.fillCircle(...shell[i][3],1.5*open,0x56fce0,AA);
    }
  }
  // The first and last ribs have a raised margin.
  g.thickLine(...base,...shell[0][0],2,BLUE,AA);
  g.thickLine(...base,...shell[ribs][0],2,BLUE,AA);
  if (Math.abs(t)<.14 || open<.03) return;
  const width=4.85*progress(open,0,.93);
  for(let j=0;j<4;j++) {
    const paths=MARKS[j][word[j]];
    for(const path of paths) {
      const loc=path.map(([a,r])=>point(a,r));
      g.stroke(loc,width,INK,AA);
      g.fillCircle(...loc[0],width*.66,INK,AA);
      g.fillCircle(...loc[loc.length-1],width*.6,INK,AA);
    }
    const first=point(...paths[0][0]);
    g.fillCircle(...first,width*.22,LEMON,AA);
  }
  for (const mark of DIVIDER) {
    const spot=point(...mark);
    g.fillCircle(...spot,3.1*open,BLUE,AA);
    g.fillCircle(...spot,1.6*open,MILK,AA);
  }
}

function outback(g,s,n) {
  g.gradient(0,0,160,80,[mix(NIGHT,0x100e36,n),mix(0x8c367f,0x412674,n),mix(MELON,0xa43d75,n)]);
  for (let i=0;i<26;i++) {
    const x=rand(i,4)*160,y=rand(i)*41;
    const k=sin(s*TAU/3+i*.41);
    g.fillCircle(x,y,.65+k*.43,MILK,AA);
    if(k>.89) g.hline(x-1,y,3,MILK);
  }
  g.fillCircle(143,14,11,mix(0xffb42e,0xc4ffff,n),AA);
  for (let j=0;j<4;j++) g.hline(132+j,15+3*j,22-2*j,mix(0xf16c6a,0x6941a4,n));
  if(n>0) g.fillCircle(139,10,9,0x24164f,{a:n,aa:true});
  g.fillPolygon([[0,34],[13,30],[25,44],[50,47],[63,40],[67,25],[81,23],[86,41],[110,47],
    [134,39],[140,34],[153,33],[159,41],[164,43],[163,80],[0,80]],mix(0x853575,0x492776,n));
  g.fillPolygon([[0,56],[30,46],[43,49],[69,46],[92,53],[121,41],[154,56],[160,55],[160,80],[0,80]],0x421f69);
  for (let j=0;j<3;j++) {
    const x=17+33*j, y=46+5*j;
    g.stroke([[x,y+16],[x,y],[x-4,y-4],[x-5,y-8]],2.8,INK,AA);
    g.stroke([[x,y+6],[x+5,y+2],[x+6,y-3]],2.2,INK,AA);
  }
  g.fillPolygon([[0,69],[23,65],[41,70],[77,65],[109,68],[143,66],[160,69],[160,80],[0,80]],INK);
}

function body(g,s,x,y,threat) {
  // Tail, flank, a bent rear knee and the toes clutching the stone.
  const tail=[];
  for(let i=0;i<=11;i++) {
    const u=i/11;
    tail.push([x-89+86*u,y-4-7*sin(u*5+TAU*s/4)*(1-u)-5*sin(u*3)]);
  }
  for(let i=1;i<tail.length;i++) g.thickLine(...tail[i-1],...tail[i],2+i*.96,i%2?0x3b42ab:0x673990,AA);
  g.fillEllipse(x-4,y-5,33,10,BLUE,AA);
  g.fillEllipse(x-4,y-9,27,6,SKY,AA);
  for(let i=0;i<8;i++) g.fillCircle(x-23+6*i,y-10,1.5,LEMON,AA);
  const k=threat*4;
  g.fillPolygon([[x+1,y-4],[x+31,y-24],[x+43,y-15],[x+38,y+k],[x+25,y+3]],BLUE,AA);
}

function head(g,s,t,x,y,threat,hour,nightShow) {
  const ay=y-1.4*sin(TAU*s/3)-threat*12, ax=x+1.6*sin(TAU*s/5)-threat*2;
  const p=(u,v)=>[ax+u,ay+v];
  const patch=(c,...pts)=>g.fillPolygon(pts.map(q=>p(...q)),c,AA);
  const breathe=.5+.5*sin(TAU*s/2);
  const gape=threat*(hour?1:.57);
  // Lower jaw on a hinge, with a flexible gular pouch.
  const drop=13*gape;
  patch(0x8c2065,[18,-11],[71,-18],[66,-10+drop],[49,-5+drop],[32,-4]);
  patch(CHERRY,[45,-11],[65,-14],[62,-5+drop],[48,-6+drop]);
  patch(LEMON,[25,-10],[48,-7+drop],[70,-12+drop],[64,-6+drop],[54,-4+drop],
    [42,1+3*breathe+drop],[28,-1+drop],[18,-6]);
  patch(0xf69043,[29,-4],[38,-5+drop],[53,-4+drop],[40,1+3*breathe+drop]);
  if (gape>.12) {
    g.thickLine(...p(51,-9+drop*.33),...p(65,-7+drop*.55),3.3,MELON,AA);
    patch(MILK,[51,-15],[56,-15],[54,-9]);
    patch(MILK,[61,-15],[65,-16],[63,-11]);
  }
  for(let i=0;i<5;i++) {
    const dx=14+5*i;
    patch(i%2?MELON:CHERRY,[dx,-17-i*2],[dx-4,-25-i*2],[dx+6,-20-i*2]);
  }
  // Side profile, long snout, row of scales along the lip.
  patch(BLUE,[-3,2],[4,-13],[21,-23],[30,-32],[43,-34],[54,-29],[64,-23],
    [74,-21],[77,-17],[74,-13],[51,-11],[40,-12],[30,-8],[18,1]);
  patch(0x4894ed,[21,-22],[33,-31],[45,-31],[60,-23],[73,-20],[75,-17],[53,-17],[42,-19]);
  patch(0x221d71,[16,-15],[33,-21],[42,-15],[59,-13],[37,-12],[23,-7]);
  g.stroke([p(31,-13),p(44,-12),p(58,-13),p(75,-15)],2.3,MILK,AA);
  g.fillEllipse(...p(68,-19),2.3,1.4,INK,AA);
  for (let j=0;j<4;j++) g.fillCircle(...p(49+4*j,-19+j*.45),1.2,MILK,AA);
  for (let j=0;j<5;j++) g.fillCircle(...p(9+4*j,-8+2*cos(j)),1.8,SKY,AA);
  g.fillEllipse(...p(21,-15),3.6,4,SKY,AA);
  g.fillEllipse(...p(22,-15),2.5,3.2,0x281e73,AA);
  const [ex,ey]=p(39,-23);
  const blink=Math.max(pulse(s%10,6.4,.18),pulse(t,-.48,.31));
  const iris=1-.94*blink;
  g.fillCircle(ex,ey,11.5,INK,AA);
  g.fillCircle(ex,ey,10.1,MELON,AA);
  g.fillEllipse(ex,ey,9.3,8.8*iris,LEMON,AA);
  const gazeX=ex+2.6+2*sin(s*TAU/6),gazeY=ey-(2+cos(s*TAU/4))*iris;
  g.fillEllipse(gazeX,gazeY,4.6+threat*1.4,6*iris,INK,AA);
  g.fillEllipse(gazeX-1.5,gazeY-2.3*iris,1.65,1.7*iris,0xffffff,AA);
  if(nightShow && threat>.65) g.ring(ex,ey,10.5,11.3,0x54ffcc,AA);
  g.stroke([p(27,-27),p(32,-33),p(43,-35),p(49,-31)],2.1,0x6bdfff,AA);
  // Front elbow and long, splayed fingers.
  g.stroke([[x-13,y-5],[x-28,y-1],[x-39,y+4]],5.8,0x29318a,AA);
  g.stroke([[x-25,y-3],[x-30,y],[x-39,y+3]],2,SKY,AA);
  for(let j=0;j<3;j++) g.thickLine(x-39,y+3,x-45-2*j,y+1.5+1.5*j,1.5,0x6fe3da,AA);
  const wristX=x+42+2*breathe;
  g.stroke([[x+11,y-6],[x+24,y+3],[wristX,y+2]],6,BLUE,AA);
  g.stroke([[x+11,y-7],[x+24,y+2],[wristX,y+1]],2.5,SKY,AA);
  for(let j=0;j<4;j++) {
    const tx=wristX+7+3*j,ty=y-1+j*2;
    g.thickLine(wristX,y+2,tx,ty,1.45,SKY,AA);
    g.fillCircle(tx,ty,1.4,0x74efc6,AA);
  }
}

function sparks(g,s,t,midnight) {
  const burst=midnight?pulse(t,.1,3.5):0;
  for(let j=0;j<16;j++) {
    if(j>0 && burst<.015) break;
    const ph=TAU*s/3+j;
    const x=151+4*sin(ph)-burst*(15+10*j)*(.7+.3*sin(j));
    const y=29+6*cos(ph*.5)+burst*(16*sin(j*2+ph));
    const hot=.75+.25*sin(ph*4);
    const size=j===0?1:burst;
    g.fillCircle(x,y,3.8*hot*size,0xd5ff49,{aa:true,a:.22});
    g.fillEllipse(x-1.5,y-1,1.9*size,1.2*size,MILK,AA);
    g.fillEllipse(x+1.5,y-1,1.9*size,1.2*size,MILK,AA);
    g.fillCircle(x,y,1.8*size,LEMON,AA);
  }
}

export default {
  name:'Bluff',
  blurb:'Follow the eye-spots over the arch. A frill-necked lizard folds its clock behind its head and flashes it open again.',
  fps:60,
  frame(g,{fields:f,night,lcd}) {
    const s=f.sec, t=s<30?s:s-60;
    const hour=(f.m+(t<0?1:0))%60===0;
    const midnight=hour && (f.h+(t<0?1:0))%24===0;
    const d=Math.abs(t);
    const open=ease.inOutQuad(progress(d,.07,1.98));
    const threat=pulse(t,.05,hour ? 2.9:1.66);
    const puff=Math.max(pulse(s%12,8,1.3),pulse(t,1.9,.94),pulse(t,-2.1,.77));
    const x=CX+.72*sin(TAU*s/5),y=CY+.65*sin(TAU*s/3);
    lcd.backlight(1-.66*night);
    outback(g,s,night);
    body(g,s,x,y,threat);
    frill(g,f.hh+f.mm,s,t,open,puff,x,y,night);
    head(g,s,t,x,y,threat,hour,midnight);
    sparks(g,s,t,midnight);
  },
};
