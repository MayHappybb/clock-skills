// Touchpad. A tracking shot at the waterline. A minute is one length,
// so the all-day camera rail goes back and forth without a jump at 00:00.
// Cobalt tiles under celadon ripples, a vermilion cap and red lane ropes.
// Small shapes catching the light move continuously on AA edges.
import { TAU, sin, cos, lerp, ease, progress, mix, rand } from '../js/kit.js';

const KELP=0x063569, SUIT=0x102358, ROYAL=0x1356b0, AIR=0xf6ffde;
const CAP=0xff3928, HOT=0xff922b, SKIN=0xffac50, SHADE=0xd46346, DEEP=0x6f3659;
const MILK=0xe6fff6, SKY=0x94e7e3, CYAN=0x3ddcd7;
const aa={aa:true}, rad=Math.PI/180;
const frac=v=>v-Math.floor(v);
const soft=(v,a,b)=>ease.inOutQuad(progress(v,a,b));
const add=([x,y],u,v)=>[x+u,y+v];
const rotate=([x,y],l,a)=>[x+l*cos(rad*a),y+l*sin(rad*a)];
const blend=([x,y],[u,v],t)=>[lerp(x,u,t),lerp(y,v,t)];

// Lane markings bent into buoyant lettering. These are centre lines in
// a 12 x 20 box. Smooth the bowls at build time and keep the T ends cut.
const TRACKS=[
  [[[6,0],[10,1.3],[12,5.5],[12,14.5],[10,18.7],[6,20],[2,18.7],[0,14.5],[0,5.5],[2,1.3],[6,0]]],
  [[[1,4.5],[7,0],[7,20]],[[2,20],[12,20]]],
  [[[0,4],[3,0.7],[7,0],[10.8,1.6],[12,5.3],[10.6,8.5],[3,14],[0,18.3],[0,20]],[[0,20],[12,20]]],
  [[[0,1.9],[4.2,0],[9.5,0.6],[11.8,3.7],[11,7.1],[7,9.5],[4.2,9.5]],
   [[5.5,9.5],[10,10.8],[12,14.2],[10.5,18],[6.5,20],[2.8,19.8],[0,18.1]]],
  [[[7,0],[0,12.5],[0,14],[12.4,14]],[[9,4],[9,20]]],
  [[[12,0],[1.4,0],[0.5,9.7]],[[0.5,9.7],[5.2,8.6],[10.3,9.8],[12,13.8],[10.7,17.8],[6.4,20],[2.6,19.8],[0,18]]],
  [[[10,0],[6,0.5],[2.1,4.3],[0,11.5],[0.8,17],[4,19.6],[8,19.8],[11.4,17.5],[11.8,13.1],[9.1,9.6],[5,9.4],[0,12.1]]],
  [[[0,3.9],[0,0],[12,0]],[[12,0],[11.7,2.4],[6,12],[3.8,20]]],
  [[[6,9.4],[1.7,7.1],[1,3.5],[3.1,0.8],[6,0],[9.8,1],[11.1,4.4],[9.8,7.6],[6,9.4],[1.3,11.9],[0,15.2],[1.7,18.6],[6,20],[10.2,18.7],[12,15],[10.7,12],[6,9.4]]],
  [[[2,20],[6.9,19.1],[10.7,14.5],[12,8.2],[10.9,3.3],[8,0.4],[4.2,0.2],[0.7,2.6],[0,6.9],[2.5,10.2],[7.1,10.7],[11.7,8.7]]]
];

function rounded(path) {
  if(path.length<5) return path;
  const out=[path[0]];
  for(let i=1;i<path.length-1;i++) {
    out.push(blend(path[i],path[i-1],0.23),blend(path[i],path[i+1],0.23));
  }
  return [...out,path[path.length-1]];
}
const LANES=TRACKS.map(d=>d.map(rounded));

function score(g,digits,t,turn,above) {
  const dive=turn<0 ? soft(turn,-0.79,-0.045) : 1-soft(turn,0.045,0.82);
  const flat=1-soft(dive,0,0.81);
  const x=above ? 7:120, y=above?6:53;
  const c=above ? SUIT : MILK;
  // The kick carries the bubble train through the minute boundary.
  // Only the printing disappears when it turns edge-on in the wash.
  const origin=y+10+dive*(above ? 16 : lerp(-17,11,soft(turn,-0.24,0.24)));
  if(flat>0.03) for (let cast=1;cast>=0;cast--) {
    for(let i=0;i<2;i++){
      for(const path of LANES[digits[i]]) {
        let prev;
        for(const [u,v] of path) {
          const dx=(above?0:0.58)*sin(v*0.38+t*TAU/2+i);
          const swell=sin(u*0.2+t*TAU/3+i);
          const next=[x+u+21*i+dx+3*dive*swell+cast,
            origin+(v-10)*flat+0.58*swell*(above?0:1)+cast*1.35];
          if(prev) g.thickLine(...prev,...next,4.75*(0.36+0.64*flat),cast?(above?0x54c9c3:0x0e367b):c,aa);
          prev=next;
        }
      }
    }
  }
  if(dive>0) {
    for(let k=0;k<17;k++) {
      const h=rand(8,k), u=x-2+38*rand(k,8)+2.2*dive*sin(k+turn*TAU);
      const v=origin+(0.47-h)*dive*15+0.95*dive*cos(k+turn*TAU);
      const r=0.8+rand(12,k)*1.65;
      g.ring(u,v,r-0.8,r,c,{a:dive,aa:true});
    }
  }
}

function ripple(x,t) {
  return 1.05*sin(0.19*x+TAU*t/3)+0.94*cos(0.08*x-TAU*t/2)+0.57*sin(0.37*x+TAU*t);
}

function pool(g,t,metres,h,night) {
  const horizon=mix(0xfff1b5,0xcfe7d9,night);
  g.gradient(0,0,160,h,[mix(SKY,0x7cb9dd,night),horizon]);
  g.gradient(0,h,160,80-h,[
    mix(CYAN,0x1876a5,night),mix(0x057db5,0x12477f,night),mix(0x082966,0x1b2252,night)]);
  // Strips of daylight cut by the pitched glass roof.
  for(let j=0;j<6;j++) {
    const x=192-216*frac(metres/24+j/6);
    g.fillPolygon([[x,0],[x+6,0],[x-13,h],[x-27,h]],MILK,{a:0.26-0.14*night});
  }
  for(let j=0;j<7;j++) {
    const x=195-231*frac(metres/12+j/7)+2*sin(t*TAU/3+j);
    g.fillPolygon([[x,h],[x+5,h],[x-5,80],[x-24,80]],MILK,{a:0.09+0.038*sin(t*TAU/4+j)});
  }
  const shallow=mix(CYAN,0x1876a5,night);
  g.fillRect(0,h-4,160,2,mix(0x4f99a5,0x31678f,night));
  for(let x=0;x<160;x++) {
    const r=ripple(x,t);
    g.vline(x,h-2,2+r,horizon);
    g.vline(x,h+r,3-r,shallow);
    g.pixel(x,h+r,MILK,{a:0.9});
  }
  for(let j=0;j<7;j++) {
    const x=55+16*j;
    const y1=1+(x-55)*0.072;
    g.thickLine(x,y1,x+16,y1+1.2,0.9,KELP,aa);
    g.fillPolygon([[x+1,y1],[x+13,y1+0.8],[x+7+1.2*sin(t*TAU/2+j),y1+9]],
      [CAP,MILK,ROYAL,HOT][j%4],aa);
  }
  // A line of alternating floating lane dividers at the far edge.
  for(let i=0;i<22;i++) {
    const x=169-176*frac(i/22+metres/4), y=h-1+0.75*ripple(x,t);
    const c=i%2 ? 0xe64430:0xd8f5cd;
    g.fillRoundRect(x-4,y-1.7,7.7,3.4,1.5,c,aa);
    g.thickLine(x-2,y-1,x+1,y-1,0.82,MILK,{aa:true,a:0.65});
  }
  for(let j=0;j<5;j++) {
    const y=h+8+j*8;
    g.hline(0,y,160,SKY,{a:0.18});
  }
  for(let i=0;i<13;i++) {
    const x=184-208*frac(i/13+metres/4);
    g.thickLine(x,h,x-9,80,0.74,SKY,{aa:true,a:0.18});
  }
  // Bifurcating reflections run in the opposite direction to the tiles.
  for(let i=0;i<31;i++) {
    const q=frac(rand(i,6)+t/6);
    const x=184*q-14, y=h+4+(72-h)*rand(i,1)+sin(i+t*TAU/2);
    const w=rand(i,9)*11;
    g.thickLine(x,y,x+w,y+1.3*cos(x*0.1),0.6+rand(i,8),MILK,{a:0.13+0.29*(1-(y-h)/45),aa:true});
  }
}

// Shoulder, elbow, wrist. The hand accelerates through recovery while
// the other arm pulls. Joint angles make the limb lengths invariant.
const CRAWL=[
  [0,-5,9,16], [0.10,6,36,68], [0.2,22,87,116], [0.31,72,111,127],
  [0.42,145,131,150], [0.51,190,148,144], [0.61,220,154,137],
  [0.68,241,138,119], [0.743,271,93,79], [0.805,302,25,43], [0.855,323,6,31], [0.93,341,10,22], [1,355,9,16],
];

// Turn poses in coordinates relative to the centre of the glass.
// Pelvis, shoulder, crown, elbow, wrist, fingers, knee, ankle and toes.
// The angles of the approaching body include the entire somersault,
// so the wall can be approached from either side with the same physics.
const ROLL=[
  [-1.08, -3,42, 20,38, 30,39, 8,41, -4,43, -9,43, -21,43, -37,42, -43,41],
  [-0.84, 6,39, 27,44, 32,52, 15,48, 6,42, 1,42, -11,44, -27,40, -33,36],
  [-0.64, 21,35, 31,53, 26,61, 22,56, 13,49, 8,50, 5,42, -4,32, -9,27],
  [-0.45, 32,37, 26,56, 17,59, 16,61, 8,58, 5,55, 15,41, 17,26, 15,20],
  [-0.36, 35,39, 23,56, 13,58, 12,61, 2,59, -2,56, 19,37, 28,25, 28,19],
  [-0.27, 38,42, 20,56, 10,56, 8,61, -4,60, -8,57, 22,35, 37,31, 41,36],
  [-0.11, 42,51, 21,56, 10,56, 8,58, -4,57, -9,56, 41,33, 58,33, 62,31],
  [0, 42,54, 20,56, 9,56, 6,54, -6,52, -10,52, 50,39, 68,45, 68,38],
  [0.13, 38,56, 15,56, 4,56, 0,54, -12,53, -17,53, 51,44, 68,48, 68,41],
  [0.28, 32,55, 9,54, -2,54, -5,53, -17,52, -22,52, 50,52, 68,52, 68,46],
  [0.56, 13,52, -11,50, -22,50, -25,49, -38,49, -43,49, 31,52, 49,51, 56,51],
  [0.86, 7,47, -16,43, -27,42, -30,42, -43,42, -48,42, 24,50, 41,50, 48,49],
];

function poseAt(table,p) {
  let k=1;
  while(k<table.length-1 && p>table[k][0]) k++;
  const a=table[k-1], b=table[k];
  const u=progress(p,a[0],b[0]);
  return a.slice(1).map((v,j)=>lerp(v,b[j+1],u));
}

function athlete(t,turn,sign) {
  const inbound=turn<0 ? sign : -sign;
  const phase=frac(t/2+0.18), cycle=phase*TAU;
  const kick=TAU*t*1.5;
  const tuck=soft(turn,-1.64,-1.08)-soft(turn,0.86,1.56);
  const anchor=-6.8+1.35*sin(t*TAU/5);
  const breath=0.5+0.5*sin(t*TAU/4+0.8);
  const hips=[anchor-11,41+sin(cycle*2)];
  const shoulder=[anchor+13,37.4+1.4*sin(cycle)];
  const head=[anchor+23.4,37+1.6*sin(cycle)-2.7*breath];
  const pose=poseAt(ROLL,turn);
  const point=([x,y],i)=>blend([80+sign*x,y],[80+inbound*pose[i*2],pose[i*2+1]],tuck);
  const arms=[], legs=[];
  for(let j=0;j<2;j++){
    const side=j?1:-1;
    const [a,b,c]=poseAt(CRAWL,frac(phase+0.5*j));
    const elbow=rotate(shoulder,15.5,a), wrist=rotate(elbow,13.1,b), fingers=rotate(wrist,5.5,c);
    let arm=[point(elbow,3),point(wrist,4),point(fingers,5)].map(p=>add(p,0,side*tuck*1.55));
    // Sweep the arm down to the hip and back out of streamline by
    // rotating the joints. Interpolating positions would shorten the
    // upper arm to almost nothing as the hand passes the shoulder.
    if(tuck>0 && tuck<1) {
      let prev=point(shoulder,1);
      arm=[a,b,c].map((angle,k)=>{
        const start=k ? 4+2*k:2, end=6+2*k;
        const dx=(turn<0 ? 1:-1)*(pose[end]-pose[start]);
        const dy=pose[end+1]-pose[start+1]+(k ? 0:side*1.55);
        const dest=Math.atan2(dy,dx)/rad;
        if(!k && angle>180 && j===(turn<0 ? 1:0)) angle-=360;
        const theta=lerp(angle,dest,tuck)*rad;
        const len=lerp([15.5,13.1,5.5][k],Math.hypot(dx,dy),tuck);
        prev=add(prev,sign*len*cos(theta),len*sin(theta));
        return prev;
      });
    }
    arms.push(arm);
    const knee=add(hips,-17.5,side*2.85*sin(kick)-0.4);
    const ankle=add(knee,-16,side*4.2*sin(kick-1.28)-1.1);
    const toes=add(ankle,-6.3,side*1.8*sin(kick-1.63)-0.1);
    legs.push([point(knee,6),point(ankle,7),point(toes,8)].map(p=>add(p,0,side*tuck*1.5)));
  }
  return { hips:point(hips,0), shoulder:point(shoulder,1), head:point(head,2),
    arms,legs,tuck,roll:inbound*(1-2*soft(turn,0.09,0.65)) };
}

function swimmer(g,pose) {
  const {hips,shoulder,head,legs,arms,roll}=pose;
  const bone=(a,b,w,c)=>g.thickLine(...a,...b,w,c,aa);
  const spot=(p,r,c)=>g.fillCircle(...p,r,c,aa);
  function taper(a,b,w0,w1,c) {
    const vx=b[0]-a[0], vy=b[1]-a[1], length=Math.hypot(vx,vy)||1;
    const offset=(pt,w)=>add(pt,-w*vy/length,w*vx/length);
    g.fillPolygon([offset(a,w0),offset(b,w1),offset(b,-w1),offset(a,-w0)],c,aa);
  }
  function leg(j) {
    const [knee,ankle,toes]=legs[j];
    const skin=j?SKIN:SHADE;
    const calf=blend(knee,ankle,0.33);
    bone(knee,ankle,3.4,DEEP);
    bone(knee,calf,5.2,skin);
    taper(calf,ankle,2.6,1.3,skin);
    bone(ankle,toes,3,skin);
    taper(ankle,toes,2.3,0.7,skin);
    bone(hips,knee,6.6,skin);
    bone(hips,blend(hips,knee,0.72),8.4,SUIT);
    if(j) bone(add(hips,0,-2),add(blend(hips,knee,0.69),0,-2),1.35,CYAN);
  }
  function arm(j) {
    const [elbow,wrist,fingers]=arms[j];
    const skin=j?SKIN:SHADE;
    bone(shoulder,elbow,6.8,DEEP);
    bone(elbow,wrist,4.2,DEEP);
    bone(shoulder,add(elbow,0,-0.4),5.1,skin);
    taper(shoulder,elbow,3.8,2.2,skin);
    taper(add(elbow,0,-0.4),wrist,2.85,1.3,skin);
    spot(elbow,2.7,skin);
    const palm=blend(wrist,fingers,0.48);
    bone(wrist,fingers,2.65,skin);
    spot(palm,2.1,skin);
    bone(add(wrist,0,1),add(palm,-0.7,2.4),1.1,skin);
    taper(wrist,fingers,2.55,0.76,skin);
    if(j) bone(add(shoulder,0,-1.9),add(elbow,0,-1.8),1.4,0xffdc89);
  }
  leg(0);
  arm(0);
  bone(shoulder,head,7,DEEP);
  bone(hips,shoulder,11.8,SHADE);
  bone(add(hips,0,-0.7),add(shoulder,0,-1.5),9.8,SKIN);
  bone(hips,blend(hips,shoulder,0.26),11.6,SUIT);
  bone(hips,blend(hips,shoulder,0.22),7.6,ROYAL);
  spot(shoulder,6.2,SKIN);
  leg(1);
  arm(1);

  // Cap and goggles roll from profile onto the back and over again.
  const vx=head[0]-shoulder[0], vy=head[1]-shoulder[1], length=Math.hypot(vx,vy)||1;
  const dx=vx/length, dy=vy/length;
  const local=(x,y)=>add(head,x*dx-y*dy*roll,x*dy+y*dx*roll);
  spot(head,7.1,DEEP);
  spot(local(-0.4,-0.6),6.7,CAP);
  spot(local(2,1.8),4.8,SKIN);
  bone(local(-5.6,-2.1),local(0,-5.3),1.25,AIR);
  bone(local(-4.8,0.5),local(4.6,-1),1.9,SUIT);
  bone(local(2.7,-0.7),local(5.8,-0.9),3.8,SUIT);
  bone(local(3.5,-1.2),local(5.8,-1.4),1.35,MILK);
  bone(local(5,1),local(7,1.1),1.7,SKIN);
  bone(local(4.4,3.1),local(5.7,3),0.9,DEEP);
}

// A relay leg in the farther lane. The exchange always happens at the
// left wall because each outgoing hour ends on an odd-numbered length.
function relay(g,turn,h) {
  if(turn<=-1.29 || turn>=0.8) return;
  const p=progress(turn,-1.29,0.8);
  const x=lerp(12,162,p)+35*soft(p,0.66,1), y=-16+92*p*p+26*soft(p,0.72,1);
  const a=lerp(-0.06,0.91,p);
  const dx=cos(a), dy=sin(a);
  const pnt=(u,v)=>[x+dx*u-dy*v,y+dx*v+dy*u];
  const line=(a,b,w,c)=>g.thickLine(...a,...b,w,c,aa);
  line(pnt(-9,-1),pnt(-23,-5),4.9,KELP);
  line(pnt(-23,-5),pnt(-38,-7),3.3,SHADE);
  line(pnt(-9,1),pnt(-23,2),5.2,KELP);
  line(pnt(-23,2),pnt(-38,1),3.8,SKIN);
  line(pnt(-9,0),pnt(8,0),8.8,KELP);
  line(pnt(-5,-2),pnt(8,-2),1.3,MILK);
  line(pnt(8,0),pnt(31,-0.5),4.6,SHADE);
  line(pnt(8,1),pnt(31,0.4),2.6,SKIN);
  g.fillCircle(...pnt(16,-1.8),5,SUIT,aa);
  g.fillCircle(...pnt(16,-2.2),4.3,HOT,aa);
  line(pnt(14,-1),pnt(20,-2),1.5,SUIT);
  const q=progress(turn,-0.08,0.69);
  if(q>0 && q<1) {
    for(let j=0;j<26;j++) {
      const bx=129+q*(rand(j,5)-0.43)*65;
      const by=h-82*q*(1-q)*rand(j,3);
      g.fillCircle(bx,by,2.8*(1-q),MILK,{aa:true,a:1-q});
    }
  }
}

function wall(g,turn,inbound,h) {
  if(Math.abs(turn)>1.7) return;
  const amount=soft(turn,-1.7,-0.12)-soft(turn,0.28,1.15);
  const x=80+(97-28*amount)*inbound;
  const left=inbound>0 ? x:x-24;
  g.fillRect(left,h-6,24,88-h,MILK);
  g.fillRect(left,h-5,24,4,CAP);
  g.fillRect(left,h+1,24,80-h,0x1697ac);
  g.fillRect(inbound>0 ? x:x-3,h+1,3,80-h,MILK);
  for(let y=h+7;y<80;y+=6) g.hline(left,y,24,KELP);
}

function splash(g,t,pose,h,turn,inbound,hour) {
  // Selective transparency round the moving surface. Underwater skin
  // and suit catch the same glancing turquoise as the swimming lane.
  for(let x=0;x<160;x++) {
    const y=h+1.2+ripple(x,t);
    g.vline(x,y,80-y,0x007ca9,{a:0.16});
    g.pixel(x,y-1,MILK,{a:0.48});
  }
  for(let i=0;i<27;i++){
    const x=184*frac(rand(i,5)+t/10)-10;
    const y=h+1.8*sin(x*0.15+t*TAU/2)+rand(i,7)*5;
    g.thickLine(x,y,x+rand(i,5)*7,y-0.6,0.75+rand(i,1)*0.84,MILK,{aa:true,a:0.62});
  }
  const {head,legs,arms,tuck}=pose;
  // A low undulating bow wave and a wider fan of kick spray.
  const aft=head[0]>pose.hips[0] ? -1:1;
  const heel=legs[0][1][0];
  if(tuck<1) for(let i=0;i<16;i++) {
    const q=frac(rand(i,7)+t*2);
    const px=heel+aft*(q*22+rand(i,8)*5);
    const py=h+2-4*q*(1-q)*(3+rand(i,6)*7);
    const strength=(1-tuck)*(1-q);
    g.thickLine(px,py,px+aft*(2+3*q),py+1,1.55*strength,MILK,{aa:true,a:strength});
  }
  for(let i=0;i<24;i++){
    const q=frac(t*2+rand(i,5)), side=i%2;
    const [x,y]=i<12 ? legs[side][2] : arms[side][2];
    const spout=1-progress(Math.abs(y-h),1,9);
    if(spout<=0) continue;
    const bx=x+(rand(i,3)-0.55)*24*q;
    const by=h-39*spout*q*(1-q)*rand(i,2);
    g.fillCircle(bx,by,(1.55-0.65*q)*spout,MILK,{aa:true,a:1-q*q});
  }
  for(let i=0;i<10;i++) {
    const q=frac(t*2+rand(i,14)), [x,y]=arms[i%2][2];
    if(y<h+3) continue;
    const r=0.52+0.79*rand(i,3);
    g.fillCircle(x+q*10*aft,y-q*7+sin(i)*1.4,r,MILK,{aa:true,a:(1-q)*0.75});
  }
  for(let i=0;i<13;i++) {
    const q=frac(t/1.5+rand(i,9));
    const [x,y]=i<6 ? head : legs[i%2][1];
    const r=rand(i,7)*1.15+0.36;
    const bx=x-(head[0]-pose.shoulder[0])*q*1.2+5*sin(i+q*TAU);
    const by=y+(4+rand(i,3)*10)*(1-q);
    g.ring(bx,by,r*0.43,r,MILK,{aa:true,a:(1-q)*0.87});
  }
  if(tuck>0) {
    // Alternating fans of kick bubbles and the much larger relay wash.
    for(let k=0;k<(hour?69:34);k++) {
      const q=progress(turn,-0.5+rand(k,7)*0.53,0.85+rand(k,5)*0.66);
      if(q===0 || q===1) continue;
      const x=80+inbound*(63-66*q*rand(k,9));
      const y=h+8+25*rand(k,3)-q*32;
      const r=(0.7+rand(k,6)*2.1)*(hour?1.5:1);
      g.ring(x,y,r*0.46,r,MILK,{aa:true,a:3.6*q*(1-q)});
    }
  }
}

export default {
  name:'Touchpad',
  blurb:'Hours float above the lane and minutes shimmer below. The swimmer takes a stroke a second, flips at each minute and meets a diving relay partner on the hour.',
  fps:30,
  frame(g,ctx) {
    const {m,hh,mm,sec:s}=ctx.fields, sign=m%2 ? -1:1;
    const turn=s<30 ? s:s-60, hour=turn<0 ? m===59:m===0;
    const distance=sign>0 ? s:60-s;
    const inbound=turn<0 ? sign:-sign;
    const h=36;
    ctx.lcd.backlight(1-0.63*ctx.night);
    pool(g,s,distance,h,ctx.night);
    if(hour) relay(g,turn,h);
    wall(g,turn,inbound,h);
    const pose=athlete(s,turn,sign);
    swimmer(g,pose);
    splash(g,s,pose,h,turn,inbound,hour);
    score(g,hh,s,hour ? turn:-5,true);
    score(g,mm,s,turn,false);
  },
};
