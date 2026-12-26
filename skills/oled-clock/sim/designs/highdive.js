// High Dive. A relay of very small, very serious divers. The number on the
// starting block tells the hour. The minute rears up in the wake of a dive.
import { Gfx, sprite, progress, ease, lerp, orbit } from '../js/kit.js';

const { sin, cos, PI, abs, round, max } = Math;

// Pool lettering. Broad racing strokes, scooped terminals and a forward
// pitch. Each digit includes the crest that leads into its wake.
const waves = [
  [[0,10, 1,5, 4,1, 9,0, 14,2, 16,7, 16,15, 14,21, 10,24, 5,24, 1,21, 0,18],
   [5,9, 7,5, 10,5, 11,8, 11,15, 9,19, 6,19, 5,16]],
  [[0,9, 1,4, 9,0, 12,0, 11,19, 16,18, 14,23, 4,24, 0,23, 1,19, 5,19, 6,7]],
  [[0,9, 0,5, 3,1, 8,0, 14,1, 16,6, 15,11, 6,19, 12,19, 16,17, 15,22, 12,24, 0,24, 0,18, 10,9, 10,5, 6,5, 4,9]],
  [[0,8, 1,3, 5,0, 12,0, 16,3, 15,9, 11,12, 15,13, 16,18, 13,22, 9,24, 4,24, 0,21, 0,16, 5,19, 10,19, 10,15, 5,14, 5,10, 10,8, 10,5, 5,5]],
  [[0,13, 7,1, 14,0, 14,13, 17,12, 16,17, 14,18, 14,22, 8,24, 8,18, 0,18],
   [4,13, 9,13, 9,5]],
  [[0,0, 16,0, 15,4, 6,4, 6,10, 12,10, 16,13, 16,19, 12,23, 8,24, 0,23, 0,18, 5,19, 10,18, 11,16, 9,14, 0,14]],
  [[0,12, 3,5, 8,1, 16,0, 14,5, 10,6, 6,10, 11,9, 15,11, 16,15, 15,20, 11,24, 5,24, 1,21, 0,17],
   [5,15, 8,13, 11,15, 10,19, 6,19]],
  [[0,0, 8,1, 16,0, 16,5, 10,16, 8,23, 1,24, 3,17, 10,6, 5,6, 0,9]],
  [[1,4, 5,0, 12,0, 16,4, 15,9, 12,12, 16,15, 16,19, 13,23, 8,24, 3,23, 0,20, 0,15, 4,12, 1,9],
   [6,5, 9,4, 11,6, 10,9, 6,9], [5,15, 10,14, 11,18, 8,20, 5,18]],
  [[0,5, 4,1, 10,0, 14,2, 16,6, 16,13, 12,20, 7,23, 0,24, 2,19, 7,18, 10,14, 6,15, 1,13, 0,10],
   [5,7, 7,5, 10,5, 11,9, 8,11, 5,10]],
].map(paths=>{
  const glyph = new Gfx(68,96);
  paths.forEach((s,i)=>{
    const points=[];
    for(let j=0;j<s.length;j+=2) points.push([s[j]*4,s[j+1]*4]);
    glyph.fillPolygon(points,i===0?1:0);
  });
  return glyph;
});

function foam(d,x,y) {
  return waves[d].get(4*(x+.135*(y-12)),4*y);
}

// Swim cap, strap and goggles, a little nose and an outbreath.
const head = sprite(`
....######......
..##########....
.##..########...
.#..##########..
##############..
######.......##.
......###...#.#.
#######.##..#.#.
.######.##..#.##
..#####......###
...##########...
....#####..##...
.....#######....
`);

// Poses in the athlete's local frame. Flex shortens the legs against the
// board, tuck pulls the knees to the chest, reach sends the hands in first.
function diver(g,x,y,angle,flex,tuck,reach,swing,walk,blink) {
  const c=cos(angle), s=sin(angle);
  const pt=(a,b)=>[x+c*a-s*b,y+s*a+c*b];
  const leg=(dir,outline)=>{
    const hip=[dir*2,4];
    const knee=[dir*2+flex*4+tuck*7+walk*dir,9-flex*2-tuck*9];
    const foot=[dir*2+tuck*3+walk*dir*1.7,14-flex*5-tuck*10-abs(walk)*.3];
    const toe=[foot[0]+3,foot[1]-tuck*2];
    g.stroke([pt(...hip),pt(...knee),pt(...foot),pt(...toe)],outline?4:2.45,outline?0:1);
  };
  const arm=(dir,outline)=>{
    const armX=dir<0?-12:12;
    const armY=dir<0?-4+5*swing-6*flex:1+3*swing+3*flex;
    const hand=[lerp(lerp(armX,6,tuck),2+dir,reach),
      lerp(lerp(armY,4,tuck),-20,reach)];
    const elbow=[lerp(lerp(7*dir,9,tuck),7*dir,reach),
      lerp(lerp(armY*.58,-2,tuck),-11,reach)];
    g.stroke([pt(0,-2),pt(...elbow),pt(...hand)],outline?4:2.3,outline?0:1);
    g.fillCircle(...pt(...hand),outline?2.8:1.55,outline?0:1);
  };
  for(const dir of [-1,1]) { if(angle>.31) leg(dir,true); arm(dir,true); }
  leg(-1); leg(1); arm(-1);
  g.fillPolygon([[-4,-6],[3,-6],[4,4],[2,6],[-3,6],[-5,3]].map(p=>pt(...p)));
  g.thickLine(...pt(-4,2),...pt(2,2),1.15,0);
  arm(1);
  const [hx,hy]=pt(1.5+3*tuck,-9+tuck*3);
  g.fillCircle(hx,hy,7.5,0);
  g.thickLine(...pt(.3,-1),...pt(1+2*tuck,-6),3.5);
  for(let j=-10;j<=10;j++) for(let i=-10;i<=10;i++){
    const u=round(c*i+s*j)+7, v=round(c*j-s*i)+6;
    if(u<0||u>=head.w||v<0||v>=head.h) continue;
    if(blink && u>=9 && u<=11 && v>=6 && v<=8 && v!==7) continue;
    if(head.data[v*head.w+u]) g.pixel(round(hx)+i,round(hy)+j);
  }
}

function block(g,x,y,hh,bend,lift){
  const l=round(x);
  g.vline(l-15,y+2,34).vline(l+15,y+2,34);
  g.vline(l-17,y+2,34).vline(l+17,y+2,34);
  for(let i=-14;i<=14;i++){
    for(let j=0;j<18;j++){
      const u=(i+(i<0?7:-7))/.675+8;
      if(foam(hh[i<0?0:1],u,(j+.5)/.75)) g.pixel(l+i,y+4+j+round(lift));
    }
  }
  g.hline(0,y,l+13,1).hline(0,y+1,l+13,1);
  for(let i=0;i<=22;i++) {
    g.vline(l+12+i,round(y+bend*(i/22)**2),2);
  }
  for(let i=0;i<6;i++) {
    g.line(l-15+5*i,y+26,l-12+5*i,y+23);
  }
}

// Both figures travel in the same sheet of water. As the diver strikes
// between them the centre plunges first, and the outer strokes peel away.
function wake(g,mm,cx,base,t,height){
  const w=height;
  if(w<.055) return;
  for(let dir of [-1,1]) {
    // A short breaker, rising under the outer edge of each numeral.
    const u=.5+.5*sin(PI*t+dir);
    const x=cx+dir*(26+1.5*cos(PI*t)), y=base-(5+3*u)*w;
    g.fillPolygon([[x-dir*7,base],[x+dir,base-2],[x+dir*6,y],[x+dir*8,y+2],
      [x+dir*9,y-2],[x+dir*4,y-3],[x-dir*1,y+1]]);
    g.fillCircle(x+dir*8,y-6-2*u,1.35*w);
  }
  for(let x=round(cx-33);x<=cx+33;x++) {
    const u=x+.5-cx, squeeze=abs(u)/25;
    const k=w*(w+(1-w)*squeeze);
    // The whole crest travels with the swell. Give it a long radius
    // across each cap, leaving the opening in the 5 clear at full tilt.
    const side=u<0 ? -1 : 1;
    const level=.6*sin(t*PI+u*.165)+.4*sin(t*PI+side*2.2);
    const y0=base+2.6*level-k*(36+1.8*sin(PI*t/5));
    for(let y=round(y0);y<=y0+31*k;y++) {
      const v=(y+.5-y0)/(1.3*k);
      const a=u-side*13.4+(.66+.5*progress(v,6,14))*sin(v*.3-PI*t);
      if(foam(mm[u<0?0:1],a/1.28+8,v)) g.pixel(x,y);
    }
  }
}

function splash(g,cx,base,k,large){
  if(k<=0 || k>=1) return;
  for(let j=0;j<(large?20:12);j++){
    const dir=j%2===0?-1:1;
    const r=j*23%19;
    const a=dir*(9+j*13%47)*k;
    const b=(large?34:18)+r;
    const y=base-4*k*(1-k)*b;
    const x=cx+a;
    g.fillCircle(x,y,1.4+.8*sin(j*3));
    if(j%3===0) {
      const h=max(0,k-.065);
      g.thickLine(x,y,cx+a*h/k,base-4*h*(1-h)*b,1.7);
    }
  }
  for(let j=0;j<9;j++) {
    const h=base-(16+7*sin(j*4))*sin(PI*k);
    g.fillPolygon([[cx+j*2-12,base+3],[cx+(j-4)*5,h],[cx+j*2-5,base+3]]);
  }
}

export default {
  name:'High Dive',
  blurb:'A goggled diver bounces on the hour block, somersaults and splits a minute of surf in two. On the hour the whole pool comes over the edge.',
  module:'096-128x64', colour:'blue', bus:'spi10', fps:60,
  frame(g,{date,fields:f,night,oled}) {
    const t=f.sec,d=t>30?t-60:t;
    const hour=d<0?f.m===59:f.m===0;
    const midnight=hour && f.h===(d<0?23:0);
    const [ox,shift]=orbit(date,4,2);
    const oy=round(.56*shift);
    const x=21+ox, y=31+oy;
    const base=57+oy;
    const m=88+ox+2.8*sin(PI*t/10);
    const impact=ease.inOutQuad(progress(abs(d),d<0 ? .45 : .81,.04));
    const flood=hour ? ease.inOutQuad(progress(abs(d),d<0 ? .42 : .65,.04)):0;
    const launch=hour ? -1.45:-1.06;
    const w=hour ? 1.3:.91;
    const u=progress(d,launch,launch+w);
    const run=progress(d,.12,2.02);
    const arrival=d>=0 && run<1;
    const bob=(1+sin(PI*t))*.5;
    const crouch=sin(PI*progress(d,launch-.57,launch));
    const boardTime=d-launch;
    const relax=ease.inOutQuad(progress(d,launch-.21,launch));
    const bend=d<launch ? (2*bob+3*crouch)*(1-relax) :
      -4*sin(21*boardTime)*Math.exp(-2.5*boardTime)+2*bob*ease.inOutQuad(progress(d,.9,1.98));

    // A lane of pennants, flying just above the splash.
    for(let i=0;i<6;i++) {
      const ax=65+i*12+ox;
      const ay=3+3*sin(i*.65)+oy;
      g.line(ax,ay,ax+12,3+3*sin((i+1)*.65)+oy);
      g.fillPolygon([[ax,ay],[ax+7,ay],[ax+4+sin(PI*t+i),ay+5]]);
    }
    block(g,x,y,f.hh,bend,29*flood);
    wake(g,f.mm,m,base,t,1-impact);

    if (d>=launch && d<.34) {
      // Ballistic centre of mass. A half flip, a one-and-a-half, or the
      // midnight special, with the body unfolding before entry.
      const dx=lerp(x+28,m,u);
      const drop=64*max(0,d+.15);
      const dy=lerp(y-14,base-13,u)-76*u*(1-u)+drop;
      const angle=PI*u*(midnight?5:hour?3:1);
      const tuck=sin(PI*progress(u,.08,.85));
      const reach=ease.inOutQuad(progress(u,.63,.89));
      diver(g,dx,dy,angle,0,tuck,reach,0,0,false);
    } else {
      const stride=arrival ? run:1;
      // Take two paces back, then return to the tip. The feet follow
      // the board's local deflection, and the swim cap moves off its
      // old patch of glass between attempts.
      const cycle=t%12;
      const back=ease.inOutQuad(progress(cycle,3.3,4.55))-ease.inOutQuad(progress(cycle,8.6,9.85));
      const dx=lerp(-16,x+28,stride)-9*back;
      const walk=arrival ? 2*sin(stride*PI*8)*(1-progress(run,.84,1)) : 2*sin(back*2*PI);
      const flex=(.15+.56*bob+.37*crouch)*(d<0 ? 1-relax : 1);
      const dy=y-14.55+flex*5+bend*progress(dx,x+12,x+34)**2;
      diver(g,dx,dy,(.09+flex*.09)*(d<0 ? 1-relax : 1),flex,0,0,sin(PI*t*.5),walk,(t%4)<.14);
    }

    // Water occludes the last of the old figures on entry and uncovers
    // the next block as the tide runs out.
    const swell=i=>flood*(8+(midnight?26:19)*ease.inOutQuad(progress(i,93,14)));
    for(let i=0;i<128;i++) {
      const surge=swell(i);
      const level=round(base+1.2*sin(i*.26+t*PI)+.8*sin(i*.13-PI*t*2)-surge);
      g.vline(i,level,64-level,0).vline(i,level,2);
      if(sin(.19*i+PI*t)>.25) g.pixel(i,level+4);
    }
    splash(g,m,base-swell(m),progress(d,-.23,hour ? .7 : .61),hour);
    if (midnight) splash(g,x,base-swell(x),progress(d,-.15,.26),false);
    oled.contrast(161-132*night);
  },
};
