// Cane & Crank. A street press viewed square-on. Every stalk pivots as
// the rollers bite, narrowing from its full length down to the nip.
// The tumbler carries smaller negative cuts of the same jointed cane.
import { Gfx, sprite, ease, progress } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const pi=Math.PI, tau=pi*2;
const sin=Math.sin, cos=Math.cos;

// An 18 by 24 cane alphabet. Long diagonal knife cuts at the tips, and
// dark joints cut into the straight portions. Each loop has a clear eye.
const STALKS = [
  [[4,0,15,0,18,3,18,20,14,24,3,24,0,21,0,4],[6,4,12,4,13,5,13,18,12,20,6,20,5,19,5,6]],
  [[1,6,8,0,12,0,12,19,17,19,16,24,2,24,3,19,7,19,7,7,1,12]],
  [[1,1,14,0,18,4,18,10,14,13,5,17,5,19,18,19,17,24,0,24,0,15,4,12,13,8,13,5,0,5]],
  [[0,1,15,0,18,3,18,9,14,12,18,15,18,21,14,24,0,23,1,19,12,19,13,18,13,15,6,14,6,10,13,9,13,5,1,5]],
  [[1,0,6,1,5,13,11,13,11,3,16,1,16,13,18,13,18,17,16,17,16,24,11,24,11,17,0,17]],
  [[1,0,18,0,17,5,6,5,5,10,14,9,18,12,18,20,14,24,0,24,1,19,12,19,13,18,13,14,0,15]],
  [[4,1,16,0,16,4,6,5,5,10,14,9,18,13,18,20,14,24,4,24,0,20,0,6],[5,14,13,14,13,19,5,19]],
  [[0,0,18,0,18,5,12,14,9,24,3,24,7,11,12,5,1,5]],
  [[4,0,14,0,18,3,18,9,14,12,18,15,18,21,14,24,4,24,0,21,0,15,4,12,0,9,0,3],
   [5,4,13,4,13,9,5,9],[5,15,13,15,13,20,5,20]],
  [[4,0,14,0,18,4,18,18,14,23,2,24,2,20,12,19,13,14,4,15,0,11,0,4],[5,5,13,5,13,10,5,10]]
];
const JOINTS = [
  [[0,9],[13,15]], [[7,11]], [[13,6],[0,17]],
  [[13,6],[13,17]], [[0,8],[11,18]], [[1,6],[13,16]],
  [[0,7],[13,16]], [[8,10]], [[0,6],[13,17]], [[0,7],[13,16]]
];
function cane(n,w,h) {
  const g=new Gfx(w,h);
  STALKS[n].forEach((line,i)=>{
    const points=[];
    for(let p=0;p<line.length;p+=2)points.push([line[p]*w/18,line[p+1]*h/24]);
    fill(g,points,i===0 ? 1 : 0);
  });
  if(w===18) for(const [x,y] of JOINTS[n]){
    g.line(x,y,x+3,y-1,0).pixel(x+4,y+1,0);
  }
  return {w,h,data:g.buf};
}
const BIG=STALKS.map((_,i)=>cane(i,18,24));
const SMALL=STALKS.map((_,i)=>cane(i,10,15));




const FACE=sprite(`
   ..########.................
   .##.............###..##....
   ##............#####.###....
   #..........#############...
   #.....##..##############...
   #....###################...
   ##..####################...
   .###....################...
   .##..##..###############...
   .##..###.#################.
   ..##..##.##################
   ...##....###############...
   ....####.#####.#########...
   .....##..######..######....
   ....##...#######.......#...
   ...##....#########....##...
   ..###....##############....
   ..........############.....
   ............#######........
   .............####..........
`);

function vendor(g,t,bounce) {
  const x=6+Math.round(1.8*sin(t*pi/5)), y=16+Math.round(1.36*sin(t*pi)-bounce*2);
  g.blit(FACE,x,y);
  const blink=(t+.53)%4<.15 || bounce>.56;
  const glance=Math.round(Math.max(0,sin(t*pi/2))*1.3);
  if(blink) g.line(x+17,y+9,x+19,y+7,0).line(x+19,y+7,x+22,y+8,0);
  else g.fillEllipse(x+20-glance,y+7+glance,1.8,2.7,0).pixel(x+20-glance,y+5+glance);
  g.line(x+17,y+3,x+20,y+2,0);
  // Wicker throws a hatched shadow along the hairline.
  for(let i=12;i<17;i+=3)g.line(x+i,y+4,x+i-2,y+6,0);
  g.pixel(x+13,y+10,0).pixel(x+15,y+10,0).pixel(x+14,y+11,0);
  // The ribs of a broad woven hat rise to one point.
  fill(g,[[1,y+1],[21,y-12],[44,y],[42,y+3],[3,y+5]]);
  for(let i=0;i<6;i++)g.line(20+i-2,y-9,7+5*i,y,0);
  g.line(30,y-5,37,y,0);
  g.line(5,y+2,41,y,0);
  // Collar and a rolled shirt sleeve, pulled around the back of the glass.
  fill(g,[[17,y+16],[17,y+22],[12,y+23],[6,y+27],[3,61],[30,61],[30,y+25],[23,y+22],[22,y+16]]);
  fill(g,[[16,y+25],[19,y+31],[29,y+28],[30,60],[5,60],[6,55],[17,51]],0);
  g.line(8,57,19,53).line(15,58,23,56);
  fill(g,[[17,y+21],[21,y+24],[24,y+22],[22,y+28]],0);
  g.line(9,y+27,8,54,0).line(7,50,16,51,0);
  g.line(14,y+26,12,48,0);
}

function tumbler(g,hh,y) {
  const x=42, w=16;
  const top=y-1, bottom=y+22;
  fill(g,[[x-w-2,top],[x+w+2,top],[x+w-1,bottom+2],[x-w+1,bottom+2]],0);
  fill(g,[[x-w-1,top],[x+w+1,top],[x+w-2,bottom+1],[x-w+2,bottom+1]]);
  g.hline(x-15,y+1,30,0).hline(x-12,bottom-1,24,0);
  g.blit(SMALL[hh[0]],x-11,y+4,{c:0}).blit(SMALL[hh[1]],x+1,y+4,{c:0});
  g.fillRoundRect(21,y+8,8,12,3,0).fillRoundRect(21,y+9,7,10,3);
  g.hline(24,y+12,4,0).hline(23,y+15,5,0);
}

function drum(g,x,y,a) {
  g.fillCircle(x,y,11,0).ring(x,y,8,10.5);
  for(let i=0;i<10;i++){
    const u=i*tau/10+a;
    g.thickLine(x+8*cos(u),y+8*sin(u),x+11.4*cos(u),y+11.4*sin(u),1.55,0);
  }
  for(let i=0;i<3;i++){
    const u=i*tau/3+a;
    g.thickLine(x,y,x+7*cos(u),y+7*sin(u),2.3);
  }
  g.fillCircle(x,y,4).fillCircle(x,y,2.2,0);
}

function canePair(g,s,t,q,drop) {
  const sway=sin(t*pi)*1.7;
  const center=85;
  for(let i=0;i<2;i++){
    const a=BIG[s[i]];
    for(let y=0;y<24;y++){
      const w=(1-.25*(y/24)**2*(1-q))*Math.sqrt(q);
      const bx=center+(i*22-20)*w+sway*(1-y/24);
      const by=37-(33-y)*q-drop;
      for(let x=0;x<a.w;x++) if(a.data[y*a.w+x]){
        g.pixel(Math.round(bx+x*w),Math.round(by));
      }
    }
    const dx=i?10:-10;
    g.thickLine(center+dx*q,37-10*q-drop,center+dx*.1,40-drop,3.5);
  }
}

function ribbon(g,t,crush) {
  const origin=85;
  const curl=sin(t*tau/3);
  let last=[origin,40];
  for(let i=0;i<28;i++) {
    const u=i/27;
    const p=[origin+29*u*u,40+17*(2*u-u*u)+1.6*sin(t*pi+u*7)];
    g.line(...last,...p).line(last[0],last[1]+2,p[0],p[1]+2);
    last=p;
  }
  for(let j=0;j<30;j++) {
    const r=(9+crush*3)*(1-j/35);
    const a=j*.347;
    const p=[114+r*sin(a),48+r*cos(a)+curl*1.4];
    g.line(...last,...p);
    last=p;
  }
}
function greens(g,t,q,drop) {
  // Grass blades flex at the internode just before the rollers.
  const x=85+22*q, y=38-10*q-drop, a=sin(t*pi)*1.6;
  for(const [dx,dy] of [[7,-25],[17,-18],[15,-6]]){
    const u=(dx+a)*q, v=(dy+a)*q;
    fill(g,[[x,y],[x+u*.35,y+v*.72],[x+u,y+v],[x+u*.65,y+v*.49]]);
  }
  g.line(x,y,x-10*q,y+2*q);
}

function feed(g,t,crush) {
  // A raised arm holds the feed lever against the steel guides.
  const y=Math.round(18+crush*9+1.6*cos(t*pi));
  g.thickLine(28,43,42,31,5).thickLine(42,31,54,y,5);
  g.thickLine(28,43,42,31,2.65,0).thickLine(42,31,54,y,2.65,0);
  g.fillRoundRect(51,y-4,10,9,3).hline(55,y-2,7,0).hline(55,y+1,7,0);
  g.thickLine(58,y+4,68,34,2.2);
  // The spout and one bead of juice falling into the hour glass.
  g.thickLine(67,37,56,30,6,0).thickLine(67,37,56,30,4).fillRect(51,28,6,4);
  g.line(65,36,55,30,0);
  const u=(t*1.5)%1;
  g.fillCircle(53.5,32+7*u*u,1+u);
}

function spray(g,s,hourly) {
  // Thin ribbons of pulp and drops of juice separate in the nip. The
  // heavier drops fall straight back while the fibre scatters outwards.
  const n=hourly?16:7;
  for(let j=0;j<n;j++){
    const u=(s+.38-j*.031)/(hourly?1.08:.64);
    if(u<0 || u>=1)continue;
    const h=hourly ? 40 : 25;
    const x=84+u*(35*sin(j*3.3)+4);
    const y=35-4*h*u*(1-u)*(.72+.28*cos(j*2))+u*12;
    if(j%3===0)g.line(x,y,x-3*sin(u*11),y-4*cos(u*11));
    else g.fillCircle(x,y,1.8*sin(pi*u));
  }
}

export default {
  name:'Cane & Crank',
  blurb:'Read the hour on the tumbler and the minutes in two bent cane stalks. The rollers crush each minute into curling pulp, and on the hour the vendor swaps glasses in a spray of juice.',
  module:'096-128x64', colour:'white', bus:'spi10', fps:60, driver:'full',
  frame(g,{fields:f,oled,night}) {
    const t=f.sec, s=t>30?t-60:t;
    const hourly=f.m===(s<0 ? 59:0);
    const crush=1-ease.inOutQuad(progress(Math.abs(s),0,hourly ? 1.14 : .84));
    const q=s<0 ? 1-crush : 1;
    const drop=s<0 ? 0 : Math.round(41*(1-ease.outCubic(progress(s,.06,hourly ? .98 : .74))));
    const change=hourly ? 1-ease.inOutQuad(progress(Math.abs(s),0,1.28)) : 0;
    const spin=t*pi + ease.inOutQuad(progress(s,-1.22,1.22))*tau*(hourly ? 3 : 1);
    const y=Math.round(38+30*change+sin(t*pi));
    feed(g,t,crush);
    vendor(g,t,change);
    tumbler(g,f.hh,y);
    spray(g,s,hourly);
    greens(g,t,q,drop);
    canePair(g,f.mm,t,q,drop);
    ribbon(g,t,crush);
    drum(g,73,42,spin);
    drum(g,97,42,-spin);
    const x=Math.round(2.9*sin(t*pi/6)), dy=Math.round(2.14*cos(t*pi/5));
    g.shift(x,dy);
    oled.contrast(139-night*91);
  }
};
