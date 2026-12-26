// Four panels need 256 KB for double buffering. Use PSRAM or select a single 128 KB buffer.
// North Atlantic portrait. The hour is cut into the puffin's horn plates.
// Two herrings are held by the tail, each with a different silver marking
// on either flank. A twist of the bill turns them over about their spines.
import { hex, mix, hash, fract, smoothstep as S, secOf } from '../js/kit.js';
import { brush, curve } from './wildlife-brush.js';

const { cos, sin, PI, abs } = Math;
const { rgb, line, poly, oval, stroke, finish } = brush(128,128);
const root = hex('4a0000'), black = hex('000000'), night = hex('000053'), steel = hex('004c88'), violet = hex('713a79');
const sky = hex('e45674'), ember = hex('b30040'), scarlet = hex('ff4500'), blood = hex('8b003d');
const mango = hex('ff9400'), honey = hex('ffe670'), butter = hex('fffabe');
const mist = hex('bbcbe2'), ice = hex('e0ffff'), white = hex('ffffff'), frost = hex('51c5f8');
const kelp = hex('006963'), grass = hex('8cc954'), sea = hex('003882'), teal = hex('00b89f');
const lagoon = hex('00637a');
const up = (a,b,c,t) => S(a,b,t)*S(c,b,t);

// Two hands of the same alphabet. The fish wear angular, narrow cutouts.
// Pairs of arcing ridges in the bill are broad and flare at the ends.
const ribs = [
  [7,0,13,3,14,16,9,21,2,19,0,6,7,0],
  [1,6,9,0,9,20,14,20,3,20],
  [0,5,6,0,13,2,13,8,1,20,14,20],
  [0,3,9,0,14,5,7,10,14,14,11,20,1,20],
  [9,0,0,13,15,13,11,13,11,6,11,21],
  [14,0,2,0,1,10,10,9,14,14,11,20,1,20],
  [12,0,5,3,0,12,3,20,10,21,14,15,11,10,1,11],
  [0,4,0,0,14,0,7,12,5,21],
  [7,10,14,6,11,0,4,0,0,6,7,10,14,14,11,21,3,21,0,14,7,10],
  [2,21,10,18,14,9,11,1,4,0,0,6,3,11,13,10]
];
const horn = [
  curve(8,0,[18,-1,19,27,8,27],[-2,27,-4,1,8,0]),
  [1,7,9,0,9,26,15,26,3,26],
  curve(0,6,[5,-5,18,0,15,8],[14,15,1,20,0,26],[16,26]),
  curve(0,4,[8,-3,16,0,15,6],[15,10,10,12,6,12],[20,13,18,32,0,24]),
  [10,0,0,17,16,17,12,17,12,7,12,27],
  curve(16,0,[2,0],[1,12],[11,7,17,12,16,19],[15,27,6,29,0,24]),
  curve(14,0,[4,4,-3,16,2,23],[9,33,20,23,15,15],[13,10,6,9,1,15]),
  curve(0,5,[1,0],[16,0],[10,9,5,20,5,27]),
  curve(8,12,[18,8,17,0,8,0],[-2,0,-2,9,8,12],[18,15,19,27,8,27],[-3,27,-2,16,8,12]),
  curve(1,27,[13,25,19,10,14,4],[8,-5,-3,3,1,12],[4,17,10,17,15,12])
];

function seascape(t, surge, midnight) {
  // A dark sound with a thin seam of reflected light over the breakwater.
  rgb.fill(0);
  oval(105,22,17,17,mix(sky,frost,midnight));
  for(let i=0;i<4;++i) {
    const x=99+6*sin(i+t*.29), y=26+i*3.7;
    line(x-16,y,x+22,y,1+i*.42,black);
  }
  for(let j=0;j<6;j++) {
    const x=139-fract(t*.038+j*.233)*105, y=5+hash(j,3)*23+2*sin(t*1.8+j);
    const wing=2.7*cos(6*t+j);
    const c=mix(mist,night,S(81,96,x));
    line(x-4,y-wing,x,y,1.3,c); line(x,y,x+3.7,y-wing,1.3,c);
  }
  poly([0,74,56,55,99,55,105,48,111,47,117,37,119,37,122,42,130,41,130,75],violet);
  poly([0,72,95,62,106,58,115,58,118,46,125,49,129,39,129,75],steel);
  poly([0,66,128,66,128,128,0,128],night);
  line(83,66,128,66,1.5,frost);
  for(let i=0;i<43;i++) {
    const x=38+fract(t*.055+hash(i,5))*100, y=67+hash(i,2)*59+sin(2*t+i);
    const a=.45+.42*cos(t*2.5+i);
    line(x,y,x+4+hash(i,8)*11,y,.84,i%5===0?teal:steel,a);
  }
  for(let j=0;j<3;++j) {
    const y=121+j*3.6, wave=[];
    for(let x=28;x<=132;x+=2){
      wave.push(x,y+(2+surge*4)*sin(.17*x+t*2+j)-surge*6+cos(.38*x+4*t));
    }
    stroke(wave,j===0?2.3:4,j?sea:teal);
    if(j!==1) stroke(wave,.94,ice,.58);
  }
}

const herring = curve(0,8,[-1,12,-15,12,-15,31],[-16,46,-6,55,2,55],[15,49,17,31,13,21],[10,13,3,12,0,8]);
const stripe = curve(-1,7,[-4,14,-15,16,-13,35],[-13,44,-8,48,-2,50],[-10,32,-5,16,-1,7]);
const gill = curve(-12,39,[-4,44,7,42,12,37],[11,44,10,49,2,55],[-5,54,-11,47,-12,39]);

function fish(n, x,y,t, phase,s, turn, bend) {
  // foreshortening follows the roll. Even edge on, a fish has thickness.
  const w=.17+.83*turn, angle=phase*.035+.07*sin(t*2.3+phase)+bend;
  const sway = 1.05*sin(t*4.5+phase);
  function X(dx,dy) { return x+s*(w*dx+angle*dy+sway*sin(.105*dy)); }
  function Y(dx,dy) { return y+s*(dy-w*dx*angle); }
  function map(p) {
    const q=[];
    for(let j=0;j<p.length;j+=2) q.push(X(p[j],p[j+1]),Y(p[j],p[j+1]));
    return q;
  }
  const back = phase<0 ? sea : lagoon, rim=phase<0?frost:teal;
  const tail=map([-9,-1,0,4,9,-1,8,5,0,11,-8,5]);
  const body=map(herring);
  stroke(tail,2.5,black); poly(tail,rim);
  poly(map([-10,17,-18,14,-15,22,-12,25]),rim);
  poly(map([10,32,19,27,14,38]),rim);
  stroke(body,3.5,black); poly(body,back);
  poly(map(stripe),rim);
  stroke(map(curve(2,10,[16,20,22,41,3,52])),1.45,ice,.85);
  poly(map(gill),rim);
  stroke(map(curve(-11,38,[-8,44,7,43,12,37])),1.25,night);
  const eyeX=X(3,46.5), eyeY=Y(3,46.5);
  oval(eyeX,eyeY,4.7*w,4.4*s,ice); oval(eyeX+.55*w,eyeY,3.6*w,3.45*s,black);
  oval(eyeX-.5*w,eyeY-1.15,1.3*w,1.25,white);
  stroke(map([-5,49,-1,51,3,51]),1.1,night);
  // A herringbone cut into the scales. The silver face contracts to zero at :00.
  if(turn>.055) {
    const marks=ribs[n], path=[];
    for(let j=0;j<marks.length;j+=2) {
      const dx=(marks[j]-7)*turn/w, dy=16+.96*marks[j+1];
      path.push(X(dx,dy),Y(dx,dy));
    }
    const width=turn*s*S(.055,.24,turn);
    stroke(path,7.5*width,black);
    stroke(path,4.75*width,ice);
    for (let j=2;j<path.length;j+=2) {
      const u=path[j-2], v=path[j-1], U=path[j], V=path[j+1], dx=U-u, dy=V-v;
      const L=Math.hypot(dx,dy)||1;
      line(u+1.45*width*dy/L,v-1.45*width*dx/L,U+1.45*width*dy/L,V-1.45*width*dx/L,1.74*width,white);
      if(L>6) {
        line(u+.35*dx,v+.35*dy,u+.5*dx-2.2*width*dy/L,v+.5*dy+2.2*width*dx/L,1.15*width,rim);
        line(u+.74*dx,v+.74*dy,u+.92*dx-2.2*width*dy/L,v+.92*dy+2.2*width*dx/L,.84*width,rim);
      }
    }
  }
  const glint=1-turn;
  if(glint>0) stroke(map(curve(-1,8,[-7,21,-9,38,0,50])),1+glint*1.5,rim,glint);
}

const cheek=curve(56,23,[46,12,26,11,16,27],[3,44,16,60,31,65],[45,71,49,58,58,53],[63,43,64,30,56,23]);
const crown=curve(-7,55,[1,0,27,-5,55,8],[68,13,73,25,74,45],[79,64,55,68,47,74],[37,80,4,80,-7,69]);
const bill=curve(52,53,[53,45,54,26,62,18],[82,17,112,32,123,64],[106,58,74,62,52,53]);

function bird(t,h,m,tau,show) {
  const toss=up(-1.05,-.16,.84,tau), settle=up(.39,.79,1.28,tau);
  const load = (show?13:6)*toss, dip=(show?6:2.7)*settle;
  const tilt=.028*sin(t*1.85) + (dip-load)*.0125;
  const dx=.85*sin(t*1.4), dy=1.4*sin(t*2.3)+.13*(dip-load);
  function X(x,y) {return x+dx-(y-54)*tilt;}
  function Y(x,y) {return y+dy+(x-48)*tilt;}
  function map(p) {
    const path=[];
    for(let j=0;j<p.length;j+=2) path.push(X(p[j],p[j+1]),Y(p[j],p[j+1]));
    return path;
  }
  function disk(x,y,rx,ry,c) { oval(X(x,y),Y(x,y),rx,ry,c); }
  const whiteBreast=curve(13,59,[60,53,58,83,55,111],[51,125,5,116,-2,107]);
  poly(whiteBreast,mist);
  poly(curve(-5,39,[15,32,30,53,33,72],[29,93,13,109,-4,111]),night);
  for(let i=0;i<4;i++) {
    const y=78+6*i;
    stroke(curve(-2,y,[5,y+1,15,y,23-i*3,y-7+sin(2*t)]),2,steel);
  }
  const cap=map(crown);
  stroke(cap,3,steel); poly(cap,night);
  poly(map(cheek),mist);
  poly(map(curve(52,22,[28,6,6,35,19,51],[26,33,37,37,52,22])),ice);
  // Red orbital ring with the two little triangular skin plates of a puffin.
  const blink=1-.94*Math.max(up(0,.11,.26,fract((t+1.2)/4.3)*4.3),up(-.3,-.08,.1,tau));
  const look=1.5*sin(t*1.2);
  poly(map([30,36,38,17,44,26,48,26,47,43,36,53,36,44]),black);
  disk(39,35,10.2,10.2*blink,night);
  disk(39,35,8.7,8.7*blink,scarlet);
  disk(39,35,6.9,6.9*blink,black);
  if (blink>.25) {
    disk(41+look,32.5,2.25,2.3*blink,white);
    disk(37+look,38.3,1.05,1.05*blink,honey);
  }
  for(let i=0;i<3;++i) stroke(map([22+i*4,50,20+i*4,53]),1.4,sky);

  // Dark lower mandible, tails pinched against the top plate.
  const gape=2*toss+1.7*settle;
  poly(map(curve(51,51,[64,65+gape,94,76+gape,122,64+gape],[111,54,79,50,51,51])),ember);
  poly(map(curve(55,56,[64,64+gape,97,70+gape,122,64+gape],[107,61,70,54,55,56])),mango);
  for (let i=0;i<2;i++) {
    const n=i===0?Math.floor(m/10):m%10, x=i===0?74:104, y=i===0?57:61;
    const turn = sin(.5*PI*S(.025,.54+.11*i,abs(tau)));
    const kick = (i?1:-1)*((!i && show ? .38 : .2)*toss-.08*settle);
    fish(n,X(x,y),Y(x,y),t,i?1:-1,i?1.04:.95,turn,kick);
  }

  const top=map(bill);
  stroke(top,3.7,black); poly(top,scarlet);
  poly(map(curve(58,52,[55,38,61,22,64,18],[75,18,80,20,87,24],[73,30,72,41,72,56])),ember);
  poly(map(curve(51,50,[54,30,56,17,64,16],[62,29,60,48,66,55])),honey);
  poly(map(curve(97,30,[113,40,122,57,123,65],[116,61,110,60,104,60],[110,46,102,35,97,30])),mango);
  stroke(map(curve(61,19,[85,17,113,37,122,61])),2,mango);
  disk(53,53,7,7,blood); disk(52,53,5.6,5.8,mango); disk(50,51,2,1.9,butter);

  // The ridges telescope under a golden lip at the instant the bill snaps.
  const height=show ? S(.04,.48,abs(tau)) : 1;
  for(let slot=0;slot<2;slot++) {
    const p=horn[slot?h%10:Math.floor(h/10)], q=[];
    for(let j=0;j<p.length;j+=2) {
      const x=slot?88:65, y=slot?54.5:52;
      const ax=x+p[j]-.065*p[j+1], ay=y+.105*p[j]-(27-p[j+1])*(slot ? .78 : .95)*height;
      q.push(X(ax,ay),Y(ax,ay));
    }
    stroke(q,9.1*height,root);
    stroke(q,5.85*height,honey);
    const flare=q.map((v,k)=>k%2?v-height:v-.35*height);
    stroke(flare,2.65*height,butter);
  }
  stroke(map(curve(57,55,[73,59,105,58,121,63])),2.8,black);
}

function ledge(t,tau,show) {
  poly([0,110,35,107,55,110,59,113,53,120,45,122,41,128,0,128],steel);
  poly([0,117,27,115,14,121,26,121,19,128,0,128],night);
  poly([30,117,53,115,43,120,33,121,36,118],night);
  for(let j=0;j<22;++j) {
    const x=j*2.55, y=111+2*cos(j*.48), dx=2*sin(t*2+j*.43);
    line(x,y,x+dx-1,y-5*hash(j,3),1.64,j%3===0?grass:kelp);
  }
  // A puffling cranes out of the burrow. On the hour it leaps at the catch.
  const jump=show?up(-.75,-.02,.67,tau)+.52*up(.67,1.05,1.55,tau):0;
  const x=25+16*jump, y=96-11*jump+1.3*sin(t*3);
  line(21,107,x-3,y+7,13,night); line(32,107,x+4,y+7,13,night);
  oval(x,y+6,13,13,night); oval(x,y+10,9,6,mist);
  oval(x,y,14,12.8,black); oval(x+1,y+.8,10.5,8,steel);
  poly([x+9,y-1,x+17,y+4-jump*7,x+9,y+4],mango);
  poly([x+9,y+3,x+14,y+4+jump*3,x+9,y+6],scarlet);
  oval(x+4,y-1,4.8,4.8,black); oval(x+5,y-2.3,1.7,1.7,white);
  for(let j=0;j<3;j++) line(x-3+j*3,y-10,x-6+j*3+sin(t*4+j),y-14+abs(j-1),1.8,black);
  if (show) {
    for (let i=0; i<27; ++i) {
      const q = (tau+.27-.35*hash(i,7))/(.7+.4*hash(i,4));
      if (q<=0 || q>=1) continue;
      const X=53+q*(93*hash(i,6)-70);
      const Y=88+39*q*q-4*q*(1-q)*(5+hash(i,5)*30);
      const size=sin(PI*q);
      line(X,Y,X+size*(X-53)*.1,Y+size*(q-.48)*3,1.7*size,i%3?frost:white);
    }
  }
  for(let i=0;i<5;i++) {
    const X=2+i*2.6, Y=96+5*cos(i)+sin(t*2.4+i);
    line(X,111,X+sin(t*2+i),Y,1,grass); oval(X+sin(t*2+i),Y,2.1,2.5,sky);
  }
}

export default {
  name:'Second Helping',
  blurb:'A puffin wears the hour in its bill and flips two herring over to change the minutes. A hungry puffling jumps for them on the hour.',
  // Close opal keeps the enamel-like colour of the bill and the two silver fish distinct.
  layouts:['hub-2x2'], look:{look:'opal',gap:0.3}, brightness:.43, fps:60, dither:true,
  frame(ctx) {
    const {date,t}=ctx, h=date.getHours(), m=date.getMinutes(), s=secOf(date);
    const tau=s>30?s-60:s, show=m===(tau<0?59:0);
    const midnight=show && h===(tau<0?23:0);
    const surge=show?up(-1.8,-.1,2.2,tau):0;
    seascape(t,surge,midnight?surge:0);
    bird(t,h,m,tau,show);
    ledge(t,tau,show);
    finish(ctx,.66);
  }
};
