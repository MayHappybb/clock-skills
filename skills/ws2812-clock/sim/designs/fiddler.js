// Three panels need 192 KB for double buffering. Use PSRAM or select a single 96 KB buffer.
// A cricket busker on three panels. His antennae play the hour. The two
// sound holes of the fiddle pinch down to strings on a long bow stroke.
import { hex, mix, smoothstep as S, hash, secOf, fract, TAU } from '../js/kit.js';
import { brush, curve, chain } from './wildlife-brush.js';

const { abs, sin, cos, PI } = Math;
const { rgb, line, stroke, oval, poly, finish } = brush(128,128);
const black=hex('000000'), plum=hex('38004c'), walnut=hex('620000');
const mahogany=hex('a73b00'), flame=hex('fa6900'), maple=hex('ffb240'), straw=hex('ffed8f');
const light=hex('ffffd5'), brass=hex('ffc800'), mint=hex('82ef62'), lime=hex('c4ff4f');
const pine=hex('006742'), green=hex('00b947'), jade=hex('00b9a0'), sky=hex('66f8ec');
const coral=hex('fb465d'), pink=hex('fb86b4'), violet=hex('9843d7');
const beat=(a,b,c,t)=>S(a,b,t)*S(c,b,t);

// A pen that swells in the downstroke, with a distinct knob at its terminal.
// The first low point on each letter is where the antenna joins the glyph.
const notation = [
  curve(7,23,[17,23,18,0,10,0],[0,-1,-4,24,7,23]),
  curve(1,6,[5,6,8,2,10,0],[10,9,6,16,8,21],[9,23,11,23,14,22]),
  curve(1,6,[3,-3,15,-1,15,5],[15,12,3,16,0,23],[5,20,12,26,15,21]),
  curve(1,5,[3,-1,15,-2,15,5],[15,9,10,11,6,11],[18,9,18,24,7,23],[4,23,2,22,0,20]),
  [10,0,0,15,16,15,12,15,12,7,12,23],
  curve(15,0,[7,2,5,-1,2,0],[1,10],[6,7,16,9,15,16],[15,23,5,26,0,20]),
  curve(14,1,[8,-1,0,10,1,17],[1,25,14,26,15,17],[16,10,6,8,2,14]),
  curve(1,5,[1,-3,9,3,15,0],[13,6,5,16,5,23]),
  curve(7,11,[17,7,16,0,9,0],[0,-1,-1,7,7,11],[17,15,17,23,8,23],[-2,23,-1,14,7,11]),
  curve(1,23,[8,25,15,14,15,7],[15,-2,3,-3,1,6],[-1,13,10,16,14,9])
].map(p=>{
  const path=chain(p,2.35);
  let foot=0;
  for(let i=2;i<path.length;i+=2) if(path[i+1]>path[foot+1]) foot=i;
  return {path,foot};
});

function note(x,y,k,c,wave) {
  oval(x,y,2.6*k,1.72*k,c);
  line(x+2*k,y,x+2*k,y-8*k,1.16*k,c);
  stroke(curve(x+2*k,y-8*k,[x+3*k,y-5*k,x+7*k,y-7*k,x+(5+wave)*k,y-3.8*k]),1.38*k,c);
}

function overtone(t,tau,show,midnight) {
  for(let j=0;j<12;j++) {
    const q=fract(hash(j,3)+t*.11), x=5+52*hash(j,5)+2*sin(t+j), y=68-66*q;
    const w=.36+.74*sin(PI*q);
    oval(x,y,w,w,j%3?jade:pink,.4);
  }
  for(let j=0;j<3;j++) {
    const q=fract(j/3+.114*t);
    note(8+j*21+sin(4*t+j)*2,65-59*q,.73*sin(PI*q),violet,cos(t*7));
  }
  if (show) for (let j=0;j<26;j++) {
    const q=(tau+.41-.66*hash(j,3))/(1+.87*hash(j,2));
    if(q<=0 || q>=1) continue;
    const x=34+q*(96*hash(j,4)-53), y=79-q*(58+45*hash(j,6))+15*q*q;
    const c=j%3===1?pink:midnight?sky:brass;
    note(x+4*sin(8*q+j),y,(.62+.66*hash(j,5))*sin(PI*q),c,cos(t*8+j));
  }
}

// Each feeler has a lower elastic stem. The free tip curls into a note.
function feeler(n,side,x,y,t,tau,show) {
  const {path,foot}=notation[n], left=side===0;
  const ox=(left?5:31)+1.34*sin(t*2.64+side), oy=(left?15:7)+1.47*cos(t*2.91+side);
  const open=show?S(.07,.62,abs(tau)):1;
  const p=[], dir=left?-1:1;
  for(let i=0;i<path.length;i+=2) {
    const u=i/(path.length-2), f=path[i], v=path[i+1], phase=3.2*t+v*.068+side;
    const X=ox+1.27*f+.8*sin(phase)+.12*(23-v);
    const Y=oy+1.26*v+.17*f*dir;
    const a=TAU*(1.26*u+1.2*open);
    const sx=x+dir*(7+3*u*cos(a)), sy=y-16-12*u-4*sin(a);
    const k=open+.33*open*(1-open)*(1-2*u);
    p.push(sx+(X-sx)*k,sy+(Y-sy)*k);
  }
  // At the changeover every feeler draws back to the same bare stalk.
  // Its resting attachment point varies with the lower swash of each digit.
  const live=S(0,.32,open);
  const X=x+dir*7+(p[foot]-x-dir*7)*live;
  const Y=y-16+(p[foot+1]-y+16)*live;
  const arc=curve(x,y,[x+dir*6,y-19,X-dir*12,Y+7,X,Y]);
  stroke(arc,3.2,pine); stroke(arc,1.35,mint);
  const a=fract(t*.97+side*.37);
  const at=2*Math.min(9,Math.floor(10*a)), f=fract(10*a);
  oval(arc[at]*(1-f)+arc[at+2]*f,arc[at+1]*(1-f)+arc[at+3]*f,1.85,1.85,light);
  if (!live) return;
  const color=mix(mint,brass,open), width=(1.25+4.35*open)*live;
  stroke(p,width+3.5*live,black);
  stroke(p,width,color);
  for(let j=2;j<p.length;j+=2) {
    const u=p[j-2],v=p[j-1],U=p[j],V=p[j+1];
    const thick=.56+.36*abs(V-v)/Math.max(Math.hypot(U-u,V-v),.04);
    line(u-.42,v-.45,U-.42,V-.45,width*thick,straw);
  }
  // The oval head, tilted the way a pen nib leaves the paper.
  line(X-2.4*open,Y+1.2*open,X+1.7*open,Y-1.2*open,width+live,brass);
  oval(X-1.6*open,Y-.6,2.4*open,1.25*open,light);
}

// Cut the sound holes through the spruce face. Both fold towards the bridge
// and disappear in the dark fingerboard at the instant the minute changes.
function soundHole(n,x,y,side,tau,t,bow) {
  const {path}=notation[n], sign=side?1:-1;
  const k=S(.045,.56,abs(tau)), p=[];
  if (k===0) return;
  for(let i=0;i<path.length;i+=2) {
    const a=path[i], b=path[i+1];
    const X=x+sign*16.7+(a-7.5)*.98+.062*(b-10)*sign;
    const Y=y+1.07*b-.086*sign*a;
    p.push(x+(X-x)*k+.52*bow*sin(16*t+b*.34)*k,Y);
  }
  stroke(p,8.3*k,straw); stroke(p,5.35*k,black);
  for(let j=0;j<p.length;j+=p.length-2) {
    oval(p[j],p[j+1],3.42*k,3.42,black);
    oval(p[j]-.58*k,p[j+1]-.87,1.05*k,.92,walnut);
  }
}

const violin=curve(76,68,[59,63,44,74,50,83],[56,89,55,94,50,99],
  [34,117,60,128,83,122],[108,128,138,115,119,99],[114,94,113,89,118,83],
  [123,70,99,63,87,68],[83,70,80,70,76,68]);

function instrument(m,t,tau,show) {
  const accent=beat(-1,-.13,.72,tau), tremor=beat(.35,.61,1.15,tau);
  const beatX=sin(5.25*t)+.21*sin(10.5*t);
  const sway=sin(2.67*t)+accent*(show?2.5:1);
  const lift=(show?2:0)*accent+.56*cos(t*5.25);
  function drift(p) {
    const q=[];
    for(let j=0;j<p.length;j+=2) q.push(p[j]+sway*(p[j+1]-121)/65,p[j+1]-lift);
    return q;
  }
  const body=drift(violin);
  stroke(body,5.5,black); stroke(body,3.2,mahogany); poly(body,maple);
  stroke(body,1.25,straw);
  // Edge purfling and broad varnish reflections on each bout.
  const inner=[];
  for(let j=0;j<body.length;j+=2) inner.push(84+(body[j]-84)*.92,94-lift+(body[j+1]-94+lift)*.9);
  stroke(inner,2.05,flame);
  for(let j=0; j<5; ++j) {
    const X=53+j*1.63;
    line(X,103-lift-j*.55,X+.73,115-lift+j*.6,.78,mahogany,.46);
    line(168-X,103-lift-j*.55,168-X-.73,115-lift+j*.6,.78,mahogany,.46);
  }
  stroke(drift(curve(48,111,[53,123,72,120,78,120])),1.65,straw);
  stroke(drift(curve(106,74,[100,68,95,70,90,71])),1.7,light);
  poly(drift([77,123,82,107,89,107,94,123]),walnut);
  // A swept neck uses the narrow strip inside the L's corner.
  const neck=drift(curve(57,52,[67,75,83,59,85,93]));
  stroke(neck,10.4,walnut); stroke(neck,7.2,plum);
  const pegX=57-sway, pegY=47-lift;
  oval(pegX,pegY,6.8,8.2,mahogany); oval(pegX,pegY,5.4,6.1,flame);
  oval(pegX+.84,pegY,3.7,4.65,walnut); oval(pegX+1.6,pegY-.86,2.47,3,maple);
  line(pegX-4,pegY+6,pegX-8,pegY+8,3,flame);
  line(pegX+1,pegY+9,pegX+5,pegY+7,3,maple);
  const bridgeX=85-.51*sway;
  soundHole(Math.floor(m/10),bridgeX,85-lift,0,tau,t,tremor);
  soundHole(m%10,bridgeX,85-lift,1,tau,t,tremor);
  const wave=.5+1.65*accent+1.5*tremor;
  line(bridgeX-5,105-lift,bridgeX+5,105-lift,3.9,mahogany);
  for(let j=-1;j<=1;j++) {
    const p=neck.slice();
    for(let i=0;i<p.length;i+=2) p[i]+=2.3*j;
    const x=bridgeX+2.55*j;
    for(let i=0;i<=7;i++) p.push(x+wave*sin(.45*i)*sin(t*28+j*2),93+i*3-lift);
    stroke(p,1.85,walnut); stroke(p,.83,light);
  }
  // Rosin flies off a long down-bow. Its hair stays above the holes.
  const x=45+8*beatX-8*accent+2*tremor;
  const y=81-lift+.73*beatX+3*accent;
  const X=x+73, Y=72-lift-1.4*beatX-8*accent;
  const bow=curve(x,y,[x+8,y-8,X-7,Y-2,X,Y]);
  stroke(bow,4.1,black); stroke(bow,2.2,coral);
  line(x,y,X,Y,3.5,black); line(x,y,X,Y,1.5,light);
  line(x-4,y+1,x+4,y-1,4.2,walnut);
  oval(X,Y,2.1,2.1,brass);
  for(let j=0;j<12;j++) {
    const q=fract(.96*t+hash(j,8)), r=1.37*(1-q);
    oval(81+(hash(j,2)-.5)*q*38,76-12*q-6*accent,r,r,light,.75);
  }
  return [x,y];
}

function cricket(t,h,tau,show) {
  const bounce=show?beat(-.72,-.02,.68,tau):0;
  const x=24+1.1*sin(t*2.7)-4*bounce, y=73+1.5*sin(t*5.25)-11*bounce;
  const foot=3.8*Math.max(0,sin(t*5.25)), bend=5*sin(t*2.64);
  for(let j=0;j<3;++j) {
    const X=j*17+1;
    poly(curve(X,130,[X+4,123,X+12,120+bend*.4,X+19,122],[X+11,123,X+12,128,X+9,130]),pine);
  }
  // A folded jumping leg and a tapping back foot.
  line(x,y+28,7,93-6*bounce,11,pine);
  line(x,y+28,7,93-6*bounce,7.7,mint);
  line(7,93-6*bounce,5,118-foot,4.1,green);
  line(5,118-foot,16,120-foot,4.2,lime);
  line(x+7,y+36,37,119-5*bounce,5,green);
  line(37,119-5*bounce,46,119-6*bounce,4.5,mint);
  oval(x+1,y+28,13.7,17.7,pine);
  oval(x+6,y+28,8.5,14.5,green);
  for(let j=0;j<4;j++) line(x+4,y+20+j*5,x+11,y+19+j*5,1.75,mint);
  const wing=curve(x-7,y+9,[x-21,y+20,4,114+bend*.4,6,116+bend*.4],[21,106,x+3,y+21,x-7,y+9]);
  stroke(wing,2.75,black); poly(wing,jade);
  stroke(curve(x-5,y+13,[x-8,y+29,15,104,6,115+bend*.4]),1.6,sky);
  feeler(Math.floor(h/10),0,x-7,y-8,t,tau,show);
  feeler(h%10,1,x+6,y-8,t,tau,show);
  oval(x,y,19.7,15.4,black); oval(x,y,18.5,14,green); oval(x+4,y+4,14,9.5,mint);
  const blink=1-.97*Math.max(beat(0,.11,.22,fract((t+.4)/3.65)*3.65),beat(-.3,.03,.4,tau));
  for(let side=0;side<=1;side++) {
    const X=x+side*14-3,Y=y-5-side*1.1;
    oval(X,Y,8.3,10.1,pine); oval(X,Y,7.4,9,light);
    oval(X+1,Y+.8,6,7.1*blink,black);
    if(blink>.3) oval(X+3,Y-1.8,1.9,2.03*blink,light);
  }
  oval(x-9,y+6,4,2.15,coral);
  stroke(curve(x+1,y+7,[x+4,y+11,x+9,y+11,x+13,y+6]),1.6,black);
  poly([x-7,y+11,x+2,y+15,x+11,y+11,x+11,y+21,x+2,y+17,x-7,y+21],coral);
  oval(x+2,y+16,2.65,2.65,pink);
  return [x,y];
}

export default {
  name:'Fiddler',
  blurb:'A cricket bows the minute through two carved sound holes. Its antennae curl into the hour and spring loose in a shower of notes.',
  // A thin opal sheet fills the spruce soundboard and keeps the carved holes dark.
  layouts:['hub-stair'], look:{look:'opal',gap:0.3}, brightness:.47, dither:true, fps:60,
  frame(ctx) {
    const {date,t}=ctx, h=date.getHours(), m=date.getMinutes(), s=secOf(date);
    const tau=s>30?s-60:s, show=m===(tau<0?59:0);
    rgb.fill(0);
    overtone(t,tau,show,show&&h===(tau<0?23:0));
    const [x,y]=cricket(t,h,tau,show);
    const [X,Y]=instrument(m,t,tau,show);
    // One hand holds the neck, the other drives the bow.
    line(x+10,y+19,50,67,4,pine); line(50,67,58,60,4.1,green);
    oval(57,61,4,3.4,lime);
    line(x+4,y+19,39,96,6.7,black); line(39,96,X,Y,6.7,black);
    line(x+4,y+19,39,96,4.5,green); line(39,96,X,Y,4.5,mint);
    oval(X,Y,4,3.4,lime); line(X-2,Y-1,X-1,Y+1,1.15,pine);
    finish(ctx,.65);
  }
};
