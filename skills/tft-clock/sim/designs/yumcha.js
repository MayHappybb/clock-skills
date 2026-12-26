// The High Pour • the pot is blue-and-white porcelain. Its hours use
// the squared-off turns and little hooked ends of the border on the lid.
// The minute strokes are strands of floating osmanthus. Each bloom has
// its own route through the jet of tea. The celadon frog is a tea pet.
//
// Peacock green painted wood, cinnabar lacquer and honey-coloured light.
// Hard window fretwork behind the soft-edged glaze, glass and flying drops.
import { sin, cos, TAU, mix, progress, ease, rand, lerp } from '../js/kit.js';

const AA = { aa: true };
const BLUE = 0x123478, COBALT = 0x215eaa, CHINA = 0xf3fcf2, GOLD = 0xffce57;
const rim = 0x972f18, dark = 0x411825, shine = 0xffffda;
const bell = (t,c,w) => ease.inOutQuad(progress(Math.abs(t-c),w,0));

// Each path starts and ends on a turn of the painted meander.
// The rectangular counters stay open on the actual glass.
const MARK = [
  [[4,0, 12,0, 14,2, 14,18, 12,20, 2,20, 0,18, 0,2, 2,0, 4,0]],
  [[1,5, 1,3, 8,0, 8,20], [1,20, 14,20]],
  [[0,5, 0,2, 2,0, 12,0, 14,2, 14,8, 12,10, 2,12, 0,14, 0,20, 14,20, 14,17]],
  [[0,2, 2,0, 12,0, 14,2, 14,8, 12,10, 5,10], [12,10, 14,12, 14,18, 12,20, 2,20, 0,18]],
  [[4,0, 0,11, 0,13, 15,13], [11,3, 11,20]],
  [[14,0, 0,0, 0,10, 3,9, 12,9, 14,11, 14,18, 12,20, 1,20, 0,18]],
  [[12,0, 4,0, 0,4, 0,18, 2,20, 12,20, 14,18, 14,12, 12,10, 0,10]],
  [[0,4, 0,0, 14,0, 14,3, 7,14, 7,20]],
  [[2,10, 0,8, 0,2, 2,0, 12,0, 14,2, 14,8, 12,10, 2,10, 0,12, 0,18, 2,20, 12,20, 14,18, 14,12, 12,10]],
  [[1,20, 9,20, 14,16, 14,2, 12,0, 2,0, 0,2, 0,8, 2,10, 14,10]],
];

function room(g, s, n) {
  const sky = mix(0xffc462, 0x294273,n), dawn = mix(0xfe7148, 0x186274,n);
  g.gradient(0,0,160,53,[sky,dawn]);
  const wood = mix(0x17555a, 0x112b4b,n);
  for (let x=1;x<180;x+=28) {
    g.fillRect(x-3,0,6,50,wood).fillRect(x-3,0,1,50,0x082637);
    g.fillRect(x+2,0,1,50,0x288176);
    for (let j=-2;j<42;j+=20) {
      g.rect(x+9,j,10,10,wood);
      g.hline(x+3,j+4,6,wood).hline(x+19,j+4,6,wood);
      g.vline(x+13,j+10,10,wood);
    }
  }
  g.fillRect(0,40,160,14,wood).hline(0,46,160,0x40ac8b);
  g.gradient(0,52,160,28,[0x5b1621,0xbb362c,0x6f1d2b]);
  for (let i=0;i<24;i++) {
    const x=rand(i,6)*168-15, y=rand(i,4)*28+52;
    g.hline(x,y,6+rand(i)*20,i%2 ? 0x63112b : 0xe95735,{a:.48});
  }
  // A pair of swaying lanterns, behind the pour.
  for (let i=0;i<2;i++) {
    const x=148-21*i+2.4*sin(s*TAU/6+i), y=i ? 2:9;
    g.vline(x,y+10,12,0xad1e23);
    g.fillEllipse(x,y,9,12,0xb71d2e,AA);
    g.fillEllipse(x,y,7,11,0xf74024,AA);
    g.fillEllipse(x,y,4,11,mix(0xff8729,0xffb43c,n),AA);
    g.fillRect(x-5,y+9,10,3,dark).hline(x-5,y+9,10,GOLD);
    g.fillRect(x-2,y+15,4,5,0xe6302b);
  }
}

function flower(g, x,y,r,blue) {
  for (let i=0;i<5;i++) {
    const a=i*TAU/5;
    g.fillCircle(x+sin(a)*r*.66, y+cos(a)*r*.66, r*.45, blue,AA);
  }
  g.fillCircle(x,y,r*.29,CHINA,AA);
  g.fillCircle(x,y,r*.18,GOLD,AA);
}

// The handle, the S of the spout and the mark are fixed to one pot.
// Lift it clear of the top of the frame for the spectacular high pour.
function pourer(g, hh, s, rise, surge) {
  const angle=.068+.033*sin(s*TAU/5)+.16*surge;
  const cx=39+1.4*sin(s*TAU/6)-4*rise, cy=32+1.3*sin(s*TAU/3)-63*rise;
  const C=cos(angle),S=sin(angle);
  const p=(x,y)=>[cx+x*C-y*S,cy+y*C+x*S];
  const paint=(w,c,...pts)=>g.stroke(pts.map(([x,y])=>p(x,y)),w,c,AA);
  const tip=p(62,-29);
  if (cy < -27) return tip;
  const glaze = 0x87b7ce;
  // Oval loop, then a long neck with a flared lip.
  for (const [w,c,dy] of [[9,BLUE,1],[7,glaze,0],[5,CHINA,-1]]) {
    paint(w,c,[-22,-11+dy],[-33,-15+dy],[-40,-13+dy],[-44,-5+dy],[-42,3+dy],[-34,12+dy],[-26,13+dy]);
  }
  const neck=[[20,-5],[30,-9],[37,-15],[46,-25],[56,-27],[58,-32],[65,-30],[63,-24],[58,-22],[50,-18],[43,-10],[33,5],[19,11]];
  g.fillPolygon(neck.map(q=>p(...q)),glaze,AA);
  g.fillPolygon(neck.map(([x,y],i)=>p(x,y+(i>6 ? -3:0))),CHINA,AA);
  paint(3,COBALT,[50,-21],[57,-17]);
  paint(2,BLUE,[52,-24],[59,-20]);
  paint(2,BLUE,[58,-31],[64,-29]);
  paint(1.6,GOLD,[58,-33],[64,-31]);
  paint(1.6,COBALT,[28,0],[34,-8],[39,-13],[47,-19]);
  flower(g,...p(37,-11),3.9,BLUE);
  // Turned foot, well, shoulder and lid.
  paint(6,BLUE,[-13,22],[13,22]);
  paint(3,CHINA,[-13,21],[13,21]);
  g.fillEllipse(cx,cy,33,23,glaze,AA);
  g.fillEllipse(cx-.5,cy-1.7,32.3,22,0xc6e6ed,AA);
  g.fillEllipse(cx-1.5,cy-2.4,30.4,21,CHINA,AA);
  for (const d of [-1,1]) {
    flower(g,...p(d*26,-2),4.4,COBALT);
    for (const sign of [-1,1]) {
      paint(1.5,BLUE,[d*26,0],[d*26,sign*6],[d*23,sign*11]);
      g.fillEllipse(...p(d*24,sign*7),1.7,2,COBALT,AA);
    }
  }
  for (let j=0;j<2;j++) for (const path of MARK[hh[j]]) {
    const points=[];
    for (let i=0;i<path.length;i+=2) points.push(p(path[i]-17.5+j*21,path[i+1]-10));
    g.stroke(points,4.3,BLUE,AA);
  }
  paint(3.5,COBALT,[-15,15],[-6,17],[6,17],[15,15]);
  paint(1,GOLD,[-15,15],[-6,17],[6,17],[15,15]);
  paint(3.5,BLUE,[-18,-16],[18,-16]);
  g.fillPolygon([p(-20,-18),p(-12,-23),p(0,-25),p(12,-23),p(20,-18)],CHINA,AA);
  paint(2,COBALT,[-19,-18],[19,-18]);
  for (let j=-2;j<=2;j++) paint(1.6,COBALT,[j*5-1,-20],[j*5+1,-22]);
  paint(1,GOLD,[-18,-16],[18,-16]);
  g.fillEllipse(...p(0,-26),6.2,4.4,BLUE,AA);
  g.fillEllipse(...p(-1,-27),4,2.2,COBALT,AA);
  g.fillEllipse(...p(-2,-28),1.5,.9,shine,AA);
  return tip;
}

// The clear bowl has a scalloped celadon foot and two concentric rims.
// The dark tea is a backlight for the flowers suspended just inside.
function bowl(g,s,surge) {
  g.fillEllipse(121,75,42,6,0x4c1627);
  g.fillEllipse(121,72,37,6,0x2e878a,AA);
  g.fillEllipse(121,71,35,5,0x96e5c4,AA);
  g.fillEllipse(121,71,26,4,0x144d5e,AA);
  g.fillRoundRect(101,66,40,7,3,0xf5efcf,AA);
  g.fillPolygon([[82,34],[160,34],[155,53],[149,64],[141,71],[100,71],[92,65],[86,54]],0xeca641,AA);
  g.fillPolygon([[84,35],[158,35],[154,53],[147,63],[141,68],[102,68],[94,63],[88,53]],rim,AA);
  g.fillPolygon([[88,35],[154,35],[150,54],[141,66],[103,66],[94,59]],0x65182c,AA);
  g.fillEllipse(121,34,39,8,0xc5ecdc,AA);
  g.fillEllipse(121,33,38.4,7,GOLD,AA);
  g.fillEllipse(121,33,36.7,6,0xba3919,AA);
  g.fillEllipse(121,34,34,5.4,0xf87a12,AA);
  g.fillEllipse(121,34,25+3*sin(TAU*s),3.9,0xd34d19,AA);
  g.fillEllipse(121,34,15+4*cos(TAU*s),2.1+surge,GOLD,AA);
  for (const d of [-1,1]) {
    g.stroke([[121+d*36,33],[121+d*31,31],[121+d*21,30]],1.1,shine,AA);
    g.stroke([[121+d*36,40],[121+d*33,51],[121+d*29,58]],1.6,0xffbd64,AA);
    g.thickLine(121+d*34,41,121+d*32,47,1.1,shine,AA);
  }
  for (let i=0;i<12;i++) {
    const z=(s/2+rand(i))%1;
    const x=121+(i%2 ? -1:1)*(22+3*z+4*rand(i,2)+sin(z*TAU+i));
    g.fillCircle(x,60-z*20,1.7*sin(z*3.142),GOLD,AA);
  }
}

// Sample the strokes once at blossom spacing. The incoming current
// carries them down from the lip. The spent ones spiral into its wake.
// Water rounds the square bends of the porcelain seal into loops.
const TRAILS = [
  [[7,0,11,1,14,5,14,14,12,18,8,20,4,19,1,15,0,9,1,4,4,1,7,0]],
  [[1,5,7,0,8,0,8,19],[1,20,14,20]],
  [[0,5,2,2,6,0,11,1,14,4,13,8,10,11,3,16,0,20,14,20]],
  [[0,4,3,1,9,0,13,2,14,5,12,8,6,10,11,11,14,14,13,18,9,20,4,20,0,17]],
  [[6,0,0,12,0,13,14,13],[11,3,11,20]],
  [[14,0,2,0,0,10,6,8,11,9,14,13,13,17,9,20,4,20,0,17]],
  [[12,0,7,1,3,5,0,11,1,17,5,20,10,20,14,16,13,11,9,9,4,9,0,12]],
  [[0,3,1,0,14,0,8,10,5,20]],
  [[7,10,2,7,1,4,4,1,7,0,11,1,13,4,12,7,7,10,2,12,0,15,2,19,7,20,12,19,14,15,12,12,7,10]],
  [[2,20,7,19,11,15,14,9,13,3,9,0,4,0,0,4,1,9,5,11,10,11,14,8]],
];
const BLOOMS = TRAILS.map(paths=>{
  const points=[];
  for (const path of paths) for (let i=2;i<path.length;i+=2) {
    const dx=path[i]-path[i-2],dy=path[i+1]-path[i-1];
    const n=Math.ceil(Math.hypot(dx,dy)/2.45);
    for (let j=0;j<n;j++) points.push([path[i-2]+dx*j/n,path[i-1]+dy*j/n]);
    if (i===path.length-2) points.push([path[i],path[i+1]]);
  }
  return points;
});

function osmanthus(g, minutes, t, s) {
  const d=Math.abs(t);
  if (d<.1) return;
  const out=t<0;
  const pos=[];
  for (let j=0;j<2;j++) {
    const x0=104+j*20;
    const beads=BLOOMS[minutes[j]];
    for (let i=0;i<beads.length;i++) {
      const [x,y]=beads[i];
      const phase=rand(i,j);
      const u=ease.inOutQuad(progress(d,.1+phase*.19,.89+phase*.24));
      if (u<.015) continue;
      const wave=sin(u*Math.PI);
      const wx=.5*sin(TAU*s/2+y*.26+j), wy=.55*sin(TAU*s/3+x*.23+j);
      const bx=lerp(121,x0+x+wx,u)+wave*(j===0 ? -1:1)*(out ? -10:7)*sin(u*5+phase);
      const by=lerp(34,44.4+y*.91+wy,u)+wave*(out?7:2)*cos(phase*3+u*6);
      pos.push([bx,by,2.1*(1+.13*sin(i*1.73+TAU*s/2))*u]);
    }
  }
  for (const [x,y,r] of pos) g.fillCircle(x,y,r+.2,0xffbd39,AA);
  for (const [x,y,r] of pos) {
    g.fillCircle(x,y-.28,r*.9,0xfff090,AA);
    g.fillCircle(x-.55,y-.9,r*.45,shine);
  }
}

function stream(g,s,[x,y],surge,midnight) {
  // Horizontally launched stream with gravity and travelling thickenings.
  const path=q=>[lerp(x,121,q)+.55*sin(s*TAU*1.5+q*9),lerp(y,34,q*q)];
  const curve=Array.from({length:10},(_,i)=>path(i/9));
  g.stroke(curve,3.9+surge*3,0xcd4614,AA);
  g.stroke(curve,3+surge*2.5,0xff9b15,AA);
  g.stroke(curve,1.4+surge,GOLD,AA);
  for (let i=0;i<4;i++) {
    const q=(s*1.7+i/4)%1;
    g.thickLine(...path(q),...path(Math.min(1,q+.08)),1.2,shine,AA);
  }
  // Drops rebound from the tea, filling out into a high crown at midnight.
  const burst=midnight ? surge*1.8 : surge;
  for(let i=0;i<11;i++) {
    const p=(s*(i%2 ? 1.8 : 1.3)+rand(i))%1, h=4*p*(1-p);
    const dx=(i%2 ? 1:-1)*p*(8+14*rand(i,4))*(1+.42*burst);
    const dy=h*(2+4*rand(i,7)+8*burst);
    g.fillEllipse(121+dx,34-dy,1.25*h+.12,1.7*h+.16,i%2 ? GOLD:shine,AA);
  }
  for (let i=0;i<3;i++) {
    const p=(s/2+i/3)%1, x=135+i*7, y=31-28*p;
    const pts=Array.from({length:7},(_,k)=>[x+2*sin(s*TAU/2+k*.65+i),y-2*k]);
    g.stroke(pts,1.6,CHINA,{aa:true,a:.6*sin(p*3.142)});
  }
}

function frog(g,s,t,surge) {
  const jump=bell(t,.32,.56);
  const x=70+1.6*sin(s*TAU/5)+4*jump, y=68+sin(s*TAU/2)-jump*7;
  const shade=0x084455,jade=0x20ac8c,light=0x98f7b3;
  g.fillEllipse(70,76,19,3,0x56182a,AA);
  for (const k of [-1,1]) {
    g.fillEllipse(x+k*10,y+5,6,4,shade,AA);
    g.fillEllipse(x+k*10,y+4,5,3,jade,AA);
    g.fillEllipse(x+k*6,y-6,6,6,shade,AA);
    g.fillEllipse(x+k*6,y-6.4,5,5,jade,AA);
  }
  g.fillEllipse(x,y,13,9,shade,AA);
  g.fillEllipse(x,y-1,12,8,jade,AA);
  g.fillEllipse(x,y+3,8,4,light,AA);
  for (const k of [-1,1]) {
    const blink=bell(s%10,4.4,.21);
    const ex=x+k*6,ey=y-6-.75*jump;
    g.fillEllipse(ex,ey,3.9,3.9*(1-blink)+.2,CHINA,AA);
    g.fillEllipse(ex+1.2,ey-.8,2.65,2.8*(1-blink)+.4,dark,AA);
    if (blink<.7) g.fillCircle(ex+.4,ey-2,.85,shine,AA);
    g.fillEllipse(x+k*10,y,1.7,1,0xf5b564,AA);
    g.fillEllipse(x+k*5,y+7,3.3,2.4,jade,AA);
    g.hline(x+k*5-2,y+6,3,light);
  }
  const purse = ease.inOutQuad(progress(surge,.05,.55));
  g.stroke([[x-6+6*purse,y],[x,y+1.6],[x+7-6*purse,y-.4]],1.4,shade,AA);
  if (purse>.01) g.fillEllipse(x+1,y+1,2.7*purse,3*purse,dark,AA);
  g.fillCircle(x-9,y-9,1,shine);
}

// At midnight one lucky blossom lands on the tea pet's head.
function midnightBloom(g,t) {
  const petals=bell(t,0,2.5);
  if (petals>0) for (let i=0;i<18;i++) {
    const u=(t*.58+rand(i,9)+3)%1;
    const x=94-u*(88+8*sin(i)) + 7*sin(TAU*u+i);
    const y=4+43*u+9*sin(i*1.2+u*4);
    const r=1.65*petals*sin(u*Math.PI);
    if (r>.2) {
      g.fillEllipse(x,y,r*1.55,r,i%3 ? GOLD:shine,AA);
      g.fillCircle(x-.5,y-.3,r*.7,shine,AA);
    }
  }
  const u=ease.inOutQuad(progress(t,-.9,.3));
  const v=ease.inOutQuad(progress(t,4,5.1));
  if(t>-.9 && v<1) {
    const x=lerp(94,70+1.6*sin(t*TAU/5)+4*bell(t,.32,.56),u)-v*16;
    const y=lerp(-4,59+sin(t*TAU/2)-7*bell(t,.32,.56),u)+v*29;
    flower(g,x,y,4.2,GOLD);
    g.fillCircle(x,y,1.4,0xe55b16,AA);
  }
}

export default {
  name:'The High Pour',
  blurb:'Porcelain hours pour a fresh minute of osmanthus tea. The little jade frog jumps for the splash.',
  fps:60,
  frame(g,{fields:f,lcd,night}) {
    const s=f.sec,t=s<30?s:s-60,d=Math.abs(t);
    const high=(f.m+(t<0?1:0))%60===0;
    const midnight=high && (f.h+(t<0?1:0))%24===0;
    const surge=bell(t,0,2.3);
    const lift=high ? ease.inOutQuad(progress(d,1.68,.25)):0;
    lcd.backlight(1-.69*night);
    room(g,s,night);
    // The pot's reflection spreads as it lifts above the lacquer.
    g.fillEllipse(35,60+3*lift,30+8*lift,5+3*lift,0x340f29,{aa:true,a:.62-.48*lift});
    g.hline(16,61,25,0xe77740,{a:.3*(1-lift)});
    g.hline(20,63,8,0xe77740,{a:.38*(1-lift)});
    bowl(g,s,surge);
    osmanthus(g,f.mm,t,s);
    const nozzle=pourer(g,f.hh,s,lift,surge);
    stream(g,s,nozzle,surge,midnight);
    frog(g,s,t,surge);
    if (midnight) midnightBloom(g,t);
  },
};
