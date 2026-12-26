// The two arms of the L are joined by an actual quarter-circle of road.
// Distances along each lane are measured on its own radius. Even the
// cars' headlights steer through the bend and catch the snowy guardrail.
import { blitGrid, clamp, fract, hash, secOf, smoothstep } from '../js/kit.js';
import { fare } from './tollbooth-fares.js';

const W=128, img=new Float32Array(W*W*3);
const DARK=[0,0,0], NIGHT=[0,0,.036], PINE=[0,.068,.091], FIR=[0,.13,.14];
const ROCK=[.04,.062,.145], SLATE=[.089,.125,.23], SNOW=[.35,.53,.75];
const SKY=[.19,.46,.66], ICE=[.59,.84,1], PETROL=[0,.23,.31];
const PEACH=[1,.51,.21], GOLD=[1,.69,.21], LAMP=[1,.97,.74];
const BRICK=[.35,.055,.068], BERRY=[.64,.043,.057], RED=[1,.038,.052];
const GREEN=[0,.89,.44], BLUE=[.07,.37,1], LILAC=[.35,.27,.58];
const CARS=[BERRY, SKY, PEACH, LILAC, ICE, PETROL];
const sq=x=>x*x;
let back;

function over(x,y,c,a=1) {
  const i=(y*W+x)*3;
  img[i]   += (c[0]-img[i])*a;
  img[i+1] += (c[1]-img[i+1])*a;
  img[i+2] += (c[2]-img[i+2])*a;
}
function rect(x,y,w,h,c) {
  for (let j=y; j<y+h; j++) for (let i=x; i<x+w; i++) over(i,j,c);
}
function glint(u,v,r,c,a) {
  if (a<=0 || u < -r || u>127+r || v < -r || v>127+r) return;
  const x0=Math.max(0,Math.floor(u-r)), x1=Math.min(127,Math.ceil(u+r));
  const y0=Math.max(0,Math.floor(v-r)), y1=Math.min(127,Math.ceil(v+r));
  for (let y=y0; y<=y1; y++) for (let x=x0; x<=x1; x++) {
    const f=1-(sq(x-u)+sq(y-v))/(r*r);
    if (f<=0) continue;
    const p=(y*W+x)*3, k=a*f*f;
    img[p]+=c[0]*k;
    img[p+1]+=c[1]*k;
    img[p+2]+=c[2]*k;
  }
}

// Snow-laden firs with a dim blue edge on the side facing the pass.
function fir(x,base,h) {
  for (let k=0;k<h;k++) {
    const y=base-h+k;
    const branch = k < .42*h ? k : k < .67*h ? k-.18*h : k < .86*h ? k-.28*h : k-.68*h;
    const width=Math.max(0,Math.round(.49*branch));
    for (let j=-width; j<=width; j++) {
      if (x+j<0 || x+j>127 || y<0 || y>127) continue;
      const lit = j>width*.41 && k<h*.87;
      const c = lit ? FIR : j<0 ? NIGHT : PINE;
      over(x+j,y,c);
      if (j===width && lit && k<h*.83) over(x+j,y,SNOW,.54);
    }
  }
}

function cliffs() {
  // A jagged two-colour ridge with an unpainted face. Its top edge and
  // the tall firs at each side of the portal frame the upper fare.
  for (let x=0; x<64; x++) {
    const left=Math.abs(12-x)*.89+5;
    const right=Math.abs(46-x)*.74+3;
    const saddle=Math.abs(28-x)*.67+9;
    const top=Math.round(Math.min(left,saddle,right)+1.75*hash(x,6));
    for (let y=0; y<22; y++) {
      if (y<top) {
        const t=y/19;
        over(x,y,ROCK);
        over(x,y,SKY,t*.82);
      } else {
        const ridge=left<=saddle && left<=right ? 12 : saddle<=right ? 28 : 46;
        const snow = y < top+3+1.4*Math.cos(x*1.74);
        over(x,y,x>ridge ? (snow ? ICE : SNOW) : (snow ? SLATE : NIGHT));
      }
    }
  }
}

// Return the lamp post marks in the outer shoulder for moving glints.
const posts=[];
function road() {
  for (let y=44; y<128; y++) for (let x=0; x<128; x++) {
    // Signed radius and angle measured on the road centreline.
    const u=Math.min(x-62,0), v=Math.max(y-72,0);
    const r=Math.sqrt(u*u+v*v);
    const d=Math.abs(r-36);
    if (d>15.2) continue;
    const s= y<72 ? y-72 : x>62 ? 18*Math.PI+x-62 : Math.atan2(v,-u)*36;
    let c = d<11.6 ? NIGHT : d<12.3 ? SLATE : d<13.6 ? ROCK : SNOW;
    if (d>14.35) c=SLATE;
    if (d<.63 && fract(s/8.5)<.52) c=SNOW;
    if (d>10.36 && d<11.42) c=SLATE;
    if (d>12.2 && d<13.6 && fract(s/9)<.48) c=BRICK;
    over(x,y,c);
    if (r>49.4 && r<50.2 && fract(s/7.75)<.13) posts.push([x,y]);
  }
}

function shed() {
  // Tollkeeper's little red chalet on the inside of the curve.
  rect(43,67,18,17,NIGHT);
  rect(44,68,16,15,BRICK);
  rect(45,71,14,8,NIGHT);
  for(let i=0;i<3;i++) rect(46+4*i,72,3,5,PEACH);
  rect(42,78,20,2,SLATE);
  rect(44,80,16,1,BERRY);
  rect(55,57,3,9,SLATE);
  rect(54,56,5,2,SNOW);
  for (let j=-11;j<=11;j++) {
    const y=59+Math.round(.72*Math.abs(j));
    rect(52+j,y,1,71-y,BRICK);
    rect(52+j,y,1,2,SNOW);
    rect(52+j,y+2,1,2,BERRY);
  }
  rect(51,64,3,2,GOLD);
}

function stonework() {
  // The upper pair hang over a twin tunnel. The lower pair are bolted
  // to a steel bridge above the road, defining the short side of the L.
  rect(1,24,58,29,SLATE);
  rect(6,47,40,8,ROCK);
  rect(11,45,30,9,DARK);
  for (let i=0; i<2; i++) {
    rect(2+46*i,46,6,13,ROCK);
    rect(3+46*i,47,3,10,SLATE);
    rect(4+46*i,50,3,3,PEACH);
  }
  rect(3,17,54,33,NIGHT);
  rect(3,16,54,2,SNOW);
  rect(2,18,56,1,SKY);
  for (const x of [4,29,55]) rect(x,19,2,29,PETROL);
  rect(4,49,52,1,SNOW);
  for (let x=8; x<53; x+=9) rect(x,50,5,1,GOLD);
  rect(62,64,66,33,NIGHT);
  rect(64,65,63,1,SLATE);
  rect(63,95,65,2,ROCK);
  for (const x of [66,95,124]) {
    rect(x-1,65,3,31,SLATE);
    rect(x,68,1,24,ROCK);
  }
  for (let x=64; x<126; x+=6) {
    rect(x,94,3,2,BRICK);
    rect(x+1,93,3,1,BRICK);
  }
}

function mountain() {
  img.fill(0);
  rect(0,19,128,109,ROCK);
  cliffs();
  // The far bank and its snowbanks go under the road.
  for (let y=54; y<128; y++) for (let x=0; x<128; x++) {
    const track=.15 * x - .27 * y;
    if (Math.sin(track)+Math.sin(.11*y)>.46) over(x,y,SLATE);
  }
  for (const [x,y,h] of [[2,45,28],[59,40,26],[62,61,28],[5,62,29],[7,81,24],[45,71,20],
     [6,105,31],[17,117,26],[34,127,22],[45,130,14],[56,132,14],[26,134,24],
     [12,131,27],[0,124,25],[71,131,13],[81,134,17],[118,134,14],[124,132,17]]) fir(x,y,h);
  road();
  stonework();
  shed();
  // Three chevrons pointing around the elbow.
  for (let j=0; j<3; j++) for (let k=-3; k<=3; k++) {
    const x=14+j*6+3-Math.abs(k);
    const y=96+j*6+k;
    rect(x,y,2,1,GOLD);
  }
  back=img.slice();
}

function weather(t,show) {
  // The lights of passing traffic ripple along the outer guardrail.
  for (const [x,y] of posts) {
    const f=.46+.36*Math.sin(.22*(x+y)-3.61*t);
    glint(x,y,1.36,PEACH,f);
  }
  for (let j=0; j<8; j++) {
    const x=hash(j,2)*60, y=hash(j,6)*5;
    glint(x,y,1.34,LAMP,.21+.16*Math.sin(3*t+j));
  }
  // The thin moon has room to drift between the two high peaks.
  const moonX=27+3.2*Math.sin(t*.082), moonY=5.53+.7*Math.cos(t*.082);
  for (let y=1; y<=10; y++) for (let x=20; x<=34; x++) {
    const d=sq(x-moonX)+sq(y-moonY);
    const hole=sq(x-moonX-1.63)+sq(y-moonY+1.3);
    const crescent=clamp((13-d)*.19)*clamp((hole-7)*.19);
    if (crescent) over(x,y,LAMP,crescent);
  }
  // Wisps in the chimney, wrapping to zero opacity at each end.
  for (let i=0;i<8;i++) {
    const p=fract(.43*t+i/8);
    glint(56.5+p*4+Math.sin(t*3-p*5),56-9*p,1.6+1.54*p,SNOW,.23*Math.sin(Math.PI*p));
  }
  for (let i=0; i<86; i++) {
    const p=fract((.043+hash(i)*.052)*t+hash(i,3)), y=132*p;
    const x=hash(i,5)*133 - 6*p + 2*Math.sin(i+.94*t);
    glint(x,y,.96+.59*hash(i,9),ICE,(.25+show*.24)*Math.sin(Math.PI*p));
  }
  // On the hour an aurora flickers over the pass.
  if (show>0) for (let x=0;x<64;x++) {
    const y=3+Math.sin(t*2.4-.24*x)*2+Math.sin(.77*x+t*.48);
    for (let v=0; v<11; v++) {
      const a=clamp(1-Math.abs(v-y)/5);
      if (a>0) over(x,v,x<30 ? GREEN : LILAC,show*.54*a*a);
    }
  }
}

function car(x,y,ux,uy,body,plough,t) {
  // Local coordinates a = forward, b = across the body. A soft cone
  // brightens the road first, followed by two short brake-light streaks.
  for (let j=0;j<11;j++) {
    const d=5+j;
    glint(x+ux*d,y+uy*d,3.24+j*.29,ICE,(.072+plough*.16)*(1-j/11));
  }
  for (let side=-1;side<=1;side+=2) {
    for (let j=1; j<=6; j++) {
      const b=side*2.04;
      glint(x-ux*(4+j)-uy*b,y-uy*(4+j)+ux*b,1.82,RED,(7-j)*.047);
    }
  }
  const len=plough?6.35:5.12, width=plough?3.89:3.09;
  for (let cy=Math.max(0,Math.floor(y-8));cy<=Math.min(127,y+8);cy++) {
    for (let cx=Math.max(0,Math.floor(x-8));cx<=Math.min(127,x+8);cx++) {
      const a=(cx-x)*ux+(cy-y)*uy, b=(cy-y)*ux-(cx-x)*uy;
      const u=Math.abs(a), v=Math.abs(b);
      const alpha=clamp(.52+Math.min(len-u,width-v,(len+width-1.11-u-v)*.72));
      if (alpha<=0) continue;
      over(cx,cy,body,alpha);
      const glass = clamp(1.23-Math.abs(a-1.92)) + clamp(1.07-Math.abs(a+2.74));
      over(cx,cy,NIGHT,alpha*glass*clamp(width-v-.28));
      const gleam=clamp(1-Math.abs(b+width-.78))*alpha;
      over(cx,cy,ICE,gleam*.54);
    }
  }
  for (const side of [-1,1]) {
    const b=side*(width-.96), d=len-.36;
    glint(x+ux*d-uy*b,y+uy*d+ux*b,1.58,LAMP,.97);
    glint(x-ux*d-uy*b,y-uy*d+ux*b,1.53,RED,1);
  }
  if (!plough) return;
  // A snowplough makes the first run of every hour. Its rotating amber
  // beacon, blue blade and spray are driven by the same local route.
  const sweep=Math.sin(12*t);
  glint(x,y,5.3,GOLD,.43+.31*sweep);
  glint(x-uy*1.82,y+ux*1.82,2.17,LAMP,.69+.51*sweep);
  glint(x+uy*1.82,y-ux*1.82,2.17,LAMP,.69-.51*sweep);
  for (let b=-5;b<=5;b++) {
    const k=7.46+b*.22;
    glint(x+k*ux-b*uy,y+k*uy+b*ux,1.85,BLUE,.98);
  }
  for (let i=0; i<34; i++) {
    const f=fract(t*1.52+hash(i,5));
    const u=7-23*f, v=5+f*(2+hash(i,3)*8);
    glint(x+ux*u-uy*v,y+uy*u+ux*v,1.54+f*1.1,ICE,.82*Math.sin(f*Math.PI));
  }
}

// Opening and closing are phased to the nearest axle. Only the cars near
// a checkpoint slow down, so no queue stops and starts in unison.
function traffic(t,down) {
  const r=down ? 42 : 30, sign=down ? 1 : -1;
  const interval=down ? 4 : 3.75, gap=down ? 39 : 37;
  const phase = t/interval + (down ? 0 : .16);
  const gate=down ? 25+r*Math.PI/2+30 : 20;
  let open=0;
  for (let k=Math.floor(phase)-6; k<=Math.floor(phase)+6; k++) {
    const p=(phase-k)*gap;
    const d=p*(1-.54*Math.exp(-p*p/140));
    const s=gate+sign*d;
    if (s < -24 || s > 25+r*Math.PI/2+92) continue;
    const plough=down && (k%900+900)%900===1;
    // The arm swings with the traffic. Allow the full rear overhang
    // of the longer plough to clear the tip before lowering it.
    const release=plough ? 17.5 : 16;
    open=Math.max(open,smoothstep(-15,-9,d)*(1-smoothstep(release,release+4.5,d)));
    const paint=(k+(down?1:3))%CARS.length;
    const body=plough ? GOLD : CARS[(paint+CARS.length)%CARS.length];
    if (s<25) {
      car(62-r,47+s,0,sign,body,plough,t);
    } else if (s>25+r*Math.PI/2) {
      car(62+s-25-r*Math.PI/2,72+r,sign,0,body,plough,t);
    } else {
      const a=(s-25)/r, sn=Math.sin(a), cs=Math.cos(a);
      car(62-r*cs,72+r*sn,sign*sn,sign*cs,body,plough,t);
    }
  }
  return open;
}

function gate(x,y,down,open,t,show) {
  const a=open*Math.PI*.5;
  const dx=down?Math.sin(a):-Math.cos(a), dy=down?-Math.cos(a):-Math.sin(a);
  for (let k=1;k<=11;k++) {
    const c=k%4<2 ? RED : LAMP;
    glint(x+k*dx,y+k*dy,1.4,c,.95);
  }
  glint(x,y,2.5,SLATE,.74);
  const pass=smoothstep(.7,1,open);
  const pulse=.91+.08*Math.cos(t*4);
  glint(x,y,3,RED,(1-pass)*pulse);
  glint(x,y,2.65,GREEN,pass*pulse);
  if (show) glint(x,y,4,GOLD,show*.34*(1+Math.sin(t*12)));
}

export default {
  name: 'Switchback Pass',
  blurb: 'Read the hours above the tunnel and the minutes on the yellow toll signs. The fee boards fold shut at the turn, and a snowplough rounds the bend under the northern lights on the hour.',
  // A close opal cover smooths the tiny headlight cones into one
  // pool of light without closing the punched counters in the signs.
  layouts: ['hub-stair'], look: { look: 'opal', gap: .23 }, fps: 60, brightness: .49,
  init() { if (!back) mountain(); },
  frame(ctx) {
    const { date }=ctx, h=date.getHours(), m=date.getMinutes(), s=secOf(date);
    const t=date.getTime()/1000 - 60*date.getTimezoneOffset();
    const age=s>30?s-60:s, hour=s>30?m===59:m===0;
    const show=hour ? 1-smoothstep(.62,4.7,Math.abs(age)) : 0;
    const fold=1-smoothstep(.01,.64,Math.abs(age));
    const glintAt=23*Math.sin(t*1.18);
    img.set(back);
    const down=traffic(t,true), up=traffic(t,false);
    gate(39,67,false,Math.max(up,show),t,show);
    gate(92,121,true,Math.max(down,show),t,show);
    weather(t,show);
    glint(52,65,4.11,PEACH,.18+.18*Math.sin(t*3)+.53*show);
    // Fascia of the portal obscures the far ends of both vehicle streams.
    rect(4,19,52,30,NIGHT);
    rect(4,49,52,1,SNOW);
    rect(67,66,56,28,NIGHT);
    for (let j=0; j<2; j++) {
      fare(img,j?h%10:h/10|0,17.7+j*24.6,33.47-j*.51,false,hour?fold:0,glintAt-j*7);
      fare(img,j?m%10:m/10|0,81.25+j*27.6,79.45+j*.94,true,fold,-glintAt-j*7);
    }
    // Saturate coincident beams before applying the night setting.
    for (let i=0;i<img.length;i++) if (img[i]>1) img[i]=1;
    blitGrid(ctx,img,1-.53*ctx.night);
  },
};
