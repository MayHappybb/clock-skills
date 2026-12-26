// Lucky Pair. Two floating dice, independently tumbled on a 40 x 40
// lattice. An edge-on face cannot give yesterday's number. Each die
// rolls through its pips, exposing its new engraving on the far side.
// 3 x 3 coverage per LED, projected straight onto a thin opal sheet.
import { smoothstep as s, hex, TAU } from '../js/kit.js';
import { clock } from './_lightbox.js';
const {sin,cos,abs,floor,ceil,min,max,PI}=Math;
const R=3, S=40*R;
const [amber,ruby,blue,jade,cream,black,glint] =
  ['ffba44','c22734','245dc9','5dffe5','fff5c7','0e091a','fff5e0'].map(hex);
// These are cut into the die, not billboarded. A numeral is 5.4 by 9.6
// units, with 45 degree mitres on the wide diagonal and an offset 4.
const dies = [
  [1.5,0,4,0,5.4,1.5,5.4,8,4,9.6,1.5,9.6,0,8,0,1.5,1.5,0],
  [.6,2.2,3,0,3,9.6,.65,9.6,5.15,9.6],
  [0,1.3,1.5,0,4,0,5.4,1.3,5.4,3.4,0,8.7,0,9.6,5.4,9.6],
  [0,.3,4,0,5.4,1.4,5.4,3,4,4.6,1.7,4.6,4,4.6,5.4,6,5.4,8,4,9.6,1,9.6,0,8.9],
  [4.3,9.6,4.3,0,3.8,0,0,5.7,0,6.5,6,6.5],
  [5.3,0,0,0,0,4.5,3.8,4.5,5.4,5.9,5.4,8.2,4,9.6,.4,9.6],
  [5,0,3,0,0,3,0,8.2,1.5,9.6,4,9.6,5.4,8.3,5.4,6,4,4.5,.2,4.5],
  [0,0,5.4,0,5.4,1,1.5,9.6],
  [1.6,4.7,0,3.2,0,1.5,1.4,0,4,0,5.4,1.5,5.4,3.2,4,4.7,1.6,4.7,0,6.2,0,8,1.5,9.6,4,9.6,5.4,8,5.4,6.2,4,4.7],
  [5.4,5,1.5,5,0,3.5,0,1.4,1.5,0,4,0,5.4,1.4,5.4,6.7,2.5,9.6,.5,9.6]
];

// Rasterise ten punches once, at about four times the final LED density.
const punches = dies.map(path=>{
  const a=new Uint8Array(32*48);
  for(let i=2;i<path.length;i+=2) {
    const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y;
    for(let j=0;j<48;j++) for(let k=0;k<32;k++) {
      const u=(k-4.5)/4-x,v=(j-4.5)/4-y;
      const p=min(1,max(0,(u*dx+v*dy)/(dx*dx+dy*dy)));
      if((u-p*dx)**2+(v-p*dy)**2 < .91**2) a[j*32+k]=1;
    }
  }
  return a;
});

function visibleFace(rgb, cx,cy,C, U,V,N, body, number) {
  if(N[2]<.001) return;
  const ax=cx+C*N[0], ay=cy+C*N[1];
  const ww=C*(abs(U[0])+abs(V[0])), hh=C*(abs(U[1])+abs(V[1]));
  const xmin=max(0,floor(ax-ww)), ymin=max(0,floor(ay-hh));
  const xmax=min(S-1,ceil(ax+ww)), ymax=min(S-1,ceil(ay+hh));
  const k=1/(C*(U[0]*V[1]-U[1]*V[0]));
  const shine=.54+.37*N[2]-.13*N[1]-.16*N[0];
  for(let j=ymin;j<=ymax;j++) for(let i=xmin;i<=xmax;i++) {
    const u=((i-ax)*V[1]-(j-ay)*V[0])*k;
    const v=((j-ay)*U[0]-(i-ax)*U[1])*k;
    const a=abs(u),b=abs(v);
    if(a>1||b>1 || a+b>1.81) continue;
    let ink=body, light=shine*(.97-.11*v-.06*u);
    if(number>=0) {
      const letterU = u*1.085;
      const x=floor((letterU<0 ? letterU+1 : letterU)*32);
      const y=floor(v*32+24);
      const d=u<0?floor(number/10):number%10;
      if(y>=0 && y<48 && x>=0 && x<32 && punches[d][y*32+x]) ink=black;
    } else {
      const pip=(a-.53)**2+(b-.53)**2<.041;
      if(pip || (number===-2 && a*a+b*b<.046)) {ink=cream;light=.9;}
    }
    if(ink===body && (a>.936||b>.936||a+b>1.74)) {
      if(u<-.936||v<-.936) { ink=glint;light=.81; }
      else light*=.49;
    }
    const p=3*(i+S*j);
    const gain=255*min(1,light);
    rgb[p]=ink[0]*gain+.5; rgb[p+1]=ink[1]*gain+.5; rgb[p+2]=ink[2]*gain+.5;
  }
}
const invert = a=>[-a[0],-a[1],-a[2]];

function die(rgb, x,y, time,phase, n, side) {
  const turn=s(.92,.005,abs(phase));
  const a=(.29*side+.1*sin(time*1.66+side))*(1-turn)+(phase<0?1:-1)*turn*PI*.5;
  const b=(side*.23+sin(time*1.25+.7*side)*.065)*(1-turn);
  const z=side*.09+sin(time*1.41)*.075+.45*turn*side;
  const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cz=cos(z),sz=sin(z);
  // Screen-space basis vectors of the solid. A and B are the local axes
  // of the engraving plane, C is its outward normal.
  const vec=(u,v,w)=>[u*cz-v*sz, u*sz+v*cz, w];
  const C=(7.8-1.61*turn)*R;
  const A=vec(ca,0,-sa), B=vec(sa*sb,cb,ca*sb), D=vec(sa*cb,-sb,ca*cb);
  const xx=x*R+1.1*side*turn, yy=y*R+1.3*sin(time*1.31+side)-1.5*turn;
  const color=side>0?jade:amber, edge=side>0?blue:ruby;
  visibleFace(rgb,xx,yy,C,A[2]>0?invert(D):D,B,A[2]>0?A:invert(A),edge,-1);
  visibleFace(rgb,xx,yy,C,A,D,B[2]>0?B:invert(B),edge,-2);
  visibleFace(rgb,xx,yy,C,A,B,D,color,n);
}

export default {
  name:'Lucky Pair',
  blurb:'Two carved dice hang in a slow tumble. Read the gold die for hours and the mint die for minutes. They roll across their pips and land on the new time.',
  layouts:['sq-2x2'],look:{look:'opal',gap:.56},brightness:.41,dither:true,fps:60,
  init(ctx) {
    // Coverage samples are bytes (43,200 total), not RGB floats.
    ctx.state.large=new Uint8Array(S*S*3);
  },
  frame(ctx) {
    const {t,s:sec,h,m,phase,hour}=clock(ctx),{large}=ctx.state;
    large.fill(0);
    // A little comet sweeps around each group of felt-table stars.
    for(let k=0;k<2;k++) for(let j=0;j<8;j++) {
      const angle=k*PI+j*TAU/8+TAU*sec/60;
      const cx=((k?8:31)+5*cos(angle))*R+1;
      const cy=((k?31:8)+5*sin(angle))*R+1;
      const c=k?amber:jade;
      const strength=j===0 ? .99 : .12+.17*(.5+.5*cos(t+j));
      for(let y=floor(cy)-2;y<=floor(cy)+3;y++) for(let x=floor(cx)-2;x<=floor(cx)+3;x++) {
        const q=(S*y+x)*3;
        const v=255*strength*s(6,1,(x-cx)**2+(y-cy)**2);
        large[q]=c[0]*v; large[q+1]=c[1]*v; large[q+2]=c[2]*v;
      }
    }
    die(large,11,11,t,hour,h,-1);
    die(large,28,28,t,phase,m,1);
    const gain=(1-.56*ctx.night)/(255*R*R);
    for(let y=0;y<40;y++) for(let x=0;x<40;x++) {
      const q=ctx.layout.grid.idx[x+y*40]*3;
      const p=(x+y*S)*3*R;
      let r=0,g=0,b=0;
      for(let j=0;j<R;j++) for(let i=0;i<R;i++) {
        const u=p+(j*S+i)*3;
        r+=large[u]; g+=large[u+1]; b+=large[u+2];
      }
      ctx.out[q]=r*gain; ctx.out[q+1]=g*gain; ctx.out[q+2]=b*gain;
    }
  },
};
