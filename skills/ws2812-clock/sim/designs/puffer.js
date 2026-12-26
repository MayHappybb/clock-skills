// A twelve-spined puffer. One spine is a coral beacon on an ordinary
// twelve-hour dial. The paired spots below its lips are the minutes.
import { TAU, clamp, hex, fract, smoothstep as smooth, blitGrid, secOf } from '../js/kit.js';

const { sin, cos, sqrt, min, max, floor, ceil, abs }=Math;
const [ink, deep, lapis, ocean, lagoon, mint, foam, cream, amber, yolk, pumpkin,
       rust, coral, flame, pink, sugar] =
  ['000031','000059','003799','008acb','00cdcf','4fffe3','d9fff4','fff3ab',
   'ffae00','ffde00','ff5700','973e00','ff5b3d','b40000','ff009d','ff8db6'].map(hex);

// Pearl centres, drawn for the curved surface. Wide, widely spaced loops
// keep the holes in 6, 8 and 9 open as the skin contracts.
const SPOTS=[
  [-3.6,0, -3.6,-2.7, -2.3,-5.4, .2,-6.1, 2.7,-5, 3.7,-2.6, 3.7,0,
    3.6,2.6, 2.4,5.2, -.2,6.2, -2.7,5.1, -3.6,2.8],
  [-3,-3, -.7,-4.5, 1.2,-6, 1.1,-3.1, .9,-.3, .9,2.6, .7,5.6, -2.1,5.9, 3.5,5.7],
  [-3.7,-3.8, -1.8,-5.7, .9,-6.2, 3.4,-4.9, 3.6,-2.2, 1.9,-.2, -.4,1.2, -2.8,3, -3.9,5.8, -1.1,5.8, 1.6,6, 4,5.8],
  [-3.4,-4.2, -1.6,-5.9, 1.4,-6, 3.5,-4.5, 3.3,-2, 1.2,-.3, -1.3,0, 3.3,1.4, 3.9,4, 1.9,5.7, -.8,6.1, -3.3,4.9],
  [2.6,-6.2, .1,-4.9, -2,-2.6, -3.6,-.3, -4.5,2.2, -1.8,2.3, .9,2.2, 3.8,2.2, 2.6,-3.4, 2.6,-.6, 2.6,4.2, 2.6,6.2],
  [3.6,-5.9, 1.1,-5.9, -1.2,-5.9, -3.4,-5.8, -3.7,-3.2, -3.7,-.6, -1,-1, 1.7,-.9, 3.6,.9, 3.5,3.7, 1.5,5.7, -1,6, -3.5,4.8],
  [2.4,-6.1, -.3,-5.4, -2.4,-3.5, -3.6,-1.1, -3.9,1.6, -3.4,4.3, -1.2,5.9,
   1.5,5.8, 3.5,4.1, 3.8,1.6, 1.6,-.5, -1,-.7],
  [-3.8,-5.9, -1,-6, 1.7,-6, 4.2,-6, 3,-3.3, 1.7,-.8, .5,1.8, -.8,4.1, -1.5,6.1],
  [0,-6.3, -2.6,-5.6, -3.6,-3.1, -2.6,-.9, 0,-.2, 2.5,-.9, 3.6,-3.2, 2.6,-5.5,
   -3.1,1.6, -3.8,4.2, -1.4,6, 1.2,6, 3.6,4, 3,1.6],
  [3.6,0, 3.7,-2.6, 2.7,-5, .1,-6.1, -2.4,-5.4, -3.7,-3, -3.1,-.5, -.9,.9,
    1.5,.9, 2.4,3, .4,5, -2.1,6.2],
];

// Elliptical light patch. Passing an inner radius makes a hollow bubble.
function spot(buf,x,y,rx,ry,col,alpha=1,inside=0) {
  if (rx<=0 || ry<=0 || alpha<=0) return;
  const x0=max(0,floor(x-rx-.5)), x1=min(63,ceil(x+rx+.5));
  const y0=max(0,floor(y-ry-.5)), y1=min(63,ceil(y+ry+.5));
  const scale=min(rx,ry);
  for(let j=y0;j<=y1;j++) {
    const v=(j-y)/ry;
    for(let i=x0,k=3*(j*64+x0);i<=x1;i++,k+=3) {
      const u=(i-x)/rx, d=sqrt(u*u+v*v)*scale;
      const a=alpha*min(clamp(.5+scale-d),inside ? clamp(.5+d-inside) : 1);
      if(a<=0) continue;
      buf[k]+=(col[0]-buf[k])*a;
      buf[k+1]+=(col[1]-buf[k+1])*a;
      buf[k+2]+=(col[2]-buf[k+2])*a;
    }
  }
}
function bead(buf,x,y,r,col,a=1) { spot(buf,x,y,r,r,col,a); }
function bubble(buf,x,y,r,a) {
  spot(buf,x,y,r,r,lagoon,a,max(.3,r-.73));
  bead(buf,x-.48*r,y-.57*r,r*.31,foam,a);
}

// A spot is pinned to the swelling body until it streams into the mouth.
// Follow the reverse path on a new breath. Left and right stay on their
// own side of the midline, even when both change together.
function minutes(buf,t,m,u,x,y,r) {
  const before=u<0;
  const f=before ? 1-smooth(-.58,-.015,u) : smooth(.015,.58,u);
  const sx=r/21.35, sy=1+.76*(sx-1);
  for(let side=-1;side<2;side+=2) {
    const glyph=SPOTS[side===-1 ? floor(m/10) : m%10];
    for(let j=0;j<glyph.length;j+=2) {
      const dx=side*6.72+glyph[j], dy=glyph[j+1];
      const wave=.11*sin(3*t+dx*.31+dy*.24);
      const cx=x+dx*sx*f+side*2*sin(Math.PI*f);
      const cy=y+sy*((8+dy-.009*dx*dx+wave)*f-6.5*(1-f));
      const rad=(1.52+.06*sin(2*t+j*.16))*sy*sqrt(f);
      bead(buf,cx,cy,rad,lagoon,min(1,3*f));
      bead(buf,cx,cy-.16,rad*.8,mint,min(1,3*f));
      bead(buf,cx-.33,cy-.6,rad*.48,foam,min(1,3*f));
    }
  }
}


// Tapered fins and spines are short sweeps of pigment. All dimensions
// here are in pitches, including those of the soft edges.
function sweep(buf,x,y,a,b,dx,dy,c,k=1) {
  // Test each LED just once. The fins keep a consistent brightness
  // through the stroke, even as their projected length changes.
  const left=max(0,floor(min(x-a,x+dx-b)));
  const right=min(63,ceil(max(x+a,x+dx+b)));
  const top=max(0,floor(min(y-a,y+dy-b)));
  const bottom=min(63,ceil(max(y+a,y+dy+b)));
  const inv=1/(dx*dx+dy*dy||1);
  for(let j=top;j<=bottom;j++) {
    const v=j-y;
    for(let i=left,p=(j*64+left)*3;i<=right;i++,p+=3) {
      const t=clamp(((i-x)*dx+v*dy)*inv);
      const du=i-x-t*dx, dv=v-t*dy;
      const w=k*clamp(.5+a+(b-a)*t-sqrt(du*du+dv*dv));
      buf[p]+=(c[0]-buf[p])*w;
      buf[p+1]+=(c[1]-buf[p+1])*w;
      buf[p+2]+=(c[2]-buf[p+2])*w;
    }
  }
}
function bump(t,mid,width) {
  const v=(t-mid)/width;
  return abs(v)<1 ? (1-v*v)**2 : 0;
}
function reef(buf,t) {
  // The corners are the only gaps between the square and the round fish.
  for(let side=-1;side<=1;side+=2) {
    for(let i=0;i<3;i++){
      const base=31.5+side*(30-i*3.95);
      for(let j=0;j<=14;j++){
        const v=j/14, h=13-i*3.2;
        const x=base+(2.24*sin(t*1.7+v*4+i)+side*(.5-i*.5))*v, y=65-h*v;
        bead(buf,x,y,.17+1.18*sin(v*Math.PI),i===1 ? ocean : lapis,.72);
      }
    }
    for(let i=0;i<5;i++) {
      const f=fract(.13*t+i*.23+side*.2);
      const x=31.5+side*(26+2.85*cos(4*f+i)+1.55*sin(t*1.6+i));
      bubble(buf,x,61-66*f,.71+(i%3)*.82,min(1,f*8)*.63);
    }
  }
}

function fins(buf,t,x,y,r,flourish) {
  for(let side=-1;side<=1;side+=2) {
    const fx=x+side*(r-3.3), fy=y+.26*r;
    for(let j=0;j<5;j++) {
      const flutter=sin(t*6+side*.6+j*.18);
      const a=(j-2)*(.29+.1*flourish)+.23+.26*flutter;
      const l=9.1+sin(j*.8)+1.1*flutter;
      const dx=side*l*cos(a), dy=l*sin(a);
      sweep(buf,fx,fy,2,1.22,dx,dy,ocean);
      sweep(buf,fx,fy,1.03,.58,dx,dy,j%2 ? mint : lagoon,.82);
    }
  }
}

// The pointer folds flush into the skin before the switch. All ordinary
// spines have dark orange roots and yellow edges, including at night.
function dial(buf,t,x,y,r,flourish) {
  for(let j=0;j<12;j++) {
    const nv=TAU*j/12, dx=sin(nv), dy=-cos(nv);
    const reach=4.7+.47*sin(t*3.7-j)+(j%3 ? 0 : .65)+flourish*.9;
    const tip=min(29.8,r+reach), base=r-2.15;
    const bx=x+base*dx, by=y+base*dy;
    if(flourish>0) {
      const a=nv+TAU/24, s=sin(a), c=-cos(a);
      sweep(buf,x+s*base,y+c*base,1.8,.18,s*6.1*flourish,c*6.1*flourish,amber,flourish);
    }
    sweep(buf,bx,by,3.38,.24,dx*(tip-base),dy*(tip-base),rust);
    sweep(buf,bx-.85*dy,by+.85*dx,1.77,.16,dx*(tip-base),dy*(tip-base),amber);
  }
}

// The coral spine sits in front of the eyes and the bubble plume. The
// four cardinal points must clear the bezel, but diagonal ones have room
// to stretch past even the popped-out eyes during a big gulp.
function beacon(buf,t,x,y,r,h,reveal) {
  if(reveal<=0) return;
  const angle=TAU*h/12, dx=sin(angle), dy=-cos(angle);
  const lamp=(h%3 ? 31.52 : 28.77)-dx*(x-31.5)-dy*(y-31.5);
  const root=r+.71, bx=x+root*dx, by=y+root*dy;
  const len=(lamp-root)*reveal;
  sweep(buf,bx,by,3.35,1.12,dx*len,dy*len,pink,reveal);
  sweep(buf,bx-.95*dy,by+.95*dx,.93,.18,dx*len,dy*len,sugar,reveal);
  bead(buf,bx+dx*len,by+dy*len,2.65*reveal,pink);
  bead(buf,bx+dx*len,by+dy*len,(1.19+.19*sin(t*4))*reveal,foam);
}

function body(buf,t,x,y,r) {
  bead(buf,x,y,r,pumpkin);
  bead(buf,x-.63,y-1,r-1.22,amber);
  spot(buf,x-1,y-r*.21,r*.85,r*.71,yolk);
  // Underwater caustics on the top of the head, and mottling down the sides.
  for(let j=0;j<14;j++) {
    const a=(j-6.5)*.24, wave=.53*sin(t*3+j*.87);
    const rr=r-(j%2 ? 3.45 : 1.9)+.35*wave;
    bead(buf,x+sin(a)*rr,y-cos(a)*rr,(j%3 ? .88 : 1.28)+.17*wave,j%2 ? pumpkin : cream);
  }
  for(let side=-1;side<=1;side+=2){
    for(let j=0;j<4;j++){
      const a=.08+.28*j;
      bead(buf,x+side*cos(a)*(r-2),y+sin(a)*(r-2),.74+1*(j===1),cream);
    }
  }
  // The blue patch swells along with its minute markings.
  spot(buf,x,y+.3*r,r*.772,r*.554,deep);
  spot(buf,x,y+.31*r,r*.735,r*.49,ink);
}

function expression(buf,t,u,x,y,r,gulp,flourish) {
  const blink=bump(fract(t*.22)*5,2.68,.17)*(1-gulp);
  const dart=1.34*sin(t*2.13)+.42*sin(t*4.1);
  for(let side=-1;side<=1;side+=2) {
    const ex=x+r*.461*side, ey=y-r*.592-.4*sin(t*2.8+side)-1.7*flourish;
    const size=6.25+.37*gulp+1.01*flourish;
    const open=1-blink*.91;
    spot(buf,ex,ey+.4,size+1.5,(size+1.39)*open,rust);
    spot(buf,ex,ey,size+.63,(size+.8)*open,ink);
    spot(buf,ex,ey,size-.57,(size-.27)*open,cream,1-blink);
    const px=ex+dart*(1-gulp)-side*(.72+gulp), py=ey+open*(.56+.77*cos(t*2.67)+gulp);
    spot(buf,px,py,size*.69,size*.71*open,deep,1-blink);
    spot(buf,px,py-.27,size*.58,size*.59*open,ink,1-blink);
    spot(buf,px-1.37,py-1.73*open,1.62,1.63*open,foam,1-blink);
    spot(buf,px+1.76,py+1.06*open,.76,.79*open,mint,1-blink);
    spot(buf,ex+side*3.94,ey+size+1.7,2.66,1.53,coral);
    bead(buf,ex+side*3.41,ey+size+1.21,.63,cream);
  }
  const lips=y-.376*r+.4*sin(t*3.1);
  const hole=1.59+.54*sin(t*4.39)+1.37*gulp;
  spot(buf,x,lips,4.37+gulp,3.86+gulp*1.62,flame);
  spot(buf,x,lips-.51,3.78+gulp,3.14+gulp*1.59,coral);
  spot(buf,x,lips,.15+hole,hole,ink);
  spot(buf,x-.62,lips+hole+.59,1.06,.63,sugar);
  // A bubble that slips out with the old minute. A whole shoal on the hour.
  const count=flourish>0 ? 9 : 1;
  for(let i=0;i<count;i++) {
    const f=clamp((u+.42-.067*i)/(1.08+.17*(i%3)));
    const a=sin(Math.PI*f)*(i===0 ? 1 : flourish);
    if(a>0) bubble(buf,x+sin(f*6+i)*1.83+(i%2 ? -1 : 1)*i*f*2.6,lips-32*f,1.24+f*(1.8+i%3),a);
  }
}

export default {
  name:'Big Gulp',
  blurb:'A pink spine points to the hour and the pearly spots on the belly give the minutes. This puffer gulps down a fresh pair each minute and sprouts twelve more spines on the hour.',
  // Smoke keeps the gaps between the hour spines dark.
  layouts:['hub'], look:'smoke', brightness:.48, dither:true, fps:60,
  frame(ctx) {
    const img=ctx.state.img ??= new Float32Array(64*64*3);
    img.fill(0);
    const t=ctx.date.getTime()/1000, m=ctx.date.getMinutes(), s=secOf(ctx.date);
    const u=s>30 ? s-60 : s, hour=u<0 ? m===59 : m===0;
    const gulp=bump(u,-.05,.85), flourish=hour ? smooth(-.88,.29,u)*(1-smooth(.84,2.27,u)) : 0;
    const reveal=hour ? (u<0 ? 1-smooth(-.33,-.01,u) : smooth(.015,.41,u)) : 1;
    const x=31.5+1.3*sin(t*1.76), y=31.5+1.45*sin(t*2.24);
    const r=21.74+.45*sin(t*3.21)-1.71*gulp+1.48*bump(u,.57,.62)+2.64*flourish;
    reef(img,t);
    fins(img,t,x,y,r,flourish);
    dial(img,t,x,y,r,flourish);
    body(img,t,x,y,r);
    expression(img,t,u,x,y,r,gulp,flourish);
    beacon(img,t,x,y,r,ctx.date.getHours()%12,reveal);
    minutes(img,t,m,u,x,y,r);
    blitGrid(ctx,img,1-.55*ctx.night);
  },
};
