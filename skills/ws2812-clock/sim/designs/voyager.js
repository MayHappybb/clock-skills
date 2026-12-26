// One long exposure of a ramjet. Everything moves aft, left to right,
// from the vast cold aperture through an open lattice of field coils
// to the image burned into the exhaust.
import { blitGrid, clamp, fract, hash, secOf, smoothstep as ease, TAU } from '../js/kit.js';

const { abs, min, max, floor, ceil, sqrt, sin, cos }=Math;
const W=256,H=64, rgb=new Float32Array(W*H*3);
const black=[0,0,0], iron=[0,.054,.12], steel=[.079,.23,.44], nickel=[.45,.65,.82];
const ivory=[1,.93,.72], arctic=[.37,.91,1], cyan=[0,.7,1], cobalt=[0,.19,.62];
const scarlet=[.92,.048,0], rust=[.29,.044,0], hot=[1,.38,.039], flash=[1,.88,.52];

function paint(k,c,a) {
  rgb[k]+=a*(c[0]-rgb[k]);
  rgb[k+1]+=a*(c[1]-rgb[k+1]);
  rgb[k+2]+=a*(c[2]-rgb[k+2]);
}
function light(k,c,a) {
  rgb[k]+=a*c[0]; rgb[k+1]+=a*c[1]; rgb[k+2]+=a*c[2];
}
function flare(x,y,w,h,c,a) {
  if(a<=0) return;
  for(let j=max(0,ceil(y-h));j<=min(H-1,y+h);j++) {
    const b=1-(j-y)*(j-y)/(h*h);
    for(let i=max(0,ceil(x-w));i<=min(W-1,x+w);i++) {
      const f=max(0,b-(i-x)*(i-x)/(w*w));
      light((j*W+i)*3,c,a*f*f);
    }
  }
}
function beam(x,y,X,Y,r,c,a=1) {
  const u=X-x,v=Y-y,q=1/(u*u+v*v||1), R=r+.5;
  const l=max(0,ceil(min(x,X)-R)), L=min(W-1,max(x,X)+R);
  for(let j=max(0,ceil(min(y,Y)-R)); j<=min(H-1,max(y,Y)+R); j++) {
    for(let i=l;i<=L;i++) {
      const t=clamp(((i-x)*u+(j-y)*v)*q);
      const dx=i-x-u*t,dy=j-y-v*t,d=dx*dx+dy*dy;
      if(d<R*R) paint((j*W+i)*3,c,a*clamp(R-sqrt(d)));
    }
  }
}
function bolt(x,y,r,c,a=1) { beam(x,y,x,y,r,c,a); }

// Armour cut on a 20 by 32 die. Deep chamfers on the shoulders,
// square counterbores, and sloped spurs on the six and nine.
const DIE=[
  [[0,6,6,0,17,0,20,3,20,26,14,32,3,32,0,29],
   [6,8,9,5,14,5,14,24,11,27,6,27]],
  [[1,8,10,0,15,0,15,27,20,27,20,32,1,32,1,27,9,27,9,9,3,14,1,14]],
  [[0,8,0,5,5,0,17,0,20,3,20,14,6,25,6,27,20,27,20,30,18,32,0,32,0,22,14,11,14,5,7,5,4,8]],
  [[0,4,4,0,17,0,20,3,20,12,16,16,20,19,20,27,15,32,3,32,0,29,0,25,4,25,6,27,12,27,14,25,14,20,12,18,6,18,6,13,12,13,14,11,14,5,4,5,0,7]],
  [[0,17,10,0,16,0,6,17,12,17,12,9,18,9,18,17,21,17,21,22,18,22,18,32,12,32,12,22,0,22]],
  [[0,0,20,0,19,5,6,5,6,12,16,12,20,16,20,27,15,32,3,32,0,29,0,24,5,24,7,27,12,27,14,25,14,19,12,17,0,17]],
  [[0,13,11,0,19,0,8,12,16,12,20,16,20,27,15,32,3,32,0,29],
   [6,17,12,17,14,19,14,25,12,27,6,27]],
  [[0,0,20,0,20,6,9,32,2,32,14,5,5,5,5,9,0,9]],
  [[0,5,5,0,17,0,20,3,20,12,16,16,20,19,20,27,15,32,3,32,0,29,0,20,4,16,0,12],
   [6,7,8,5,14,5,14,11,12,13,6,13], [6,20,8,18,14,18,14,25,12,27,6,27]],
  [[0,5,5,0,17,0,20,3,20,19,9,32,1,32,12,20,4,20,0,16],
   [6,7,8,5,14,5,14,15,8,15,6,13]]
];
const stamps=[];
function stamp(n) {
  if(stamps[n]) return stamps[n];
  const f=new Float32Array(28*40);
  for(let v=0;v<40;v++) for(let u=0;u<28;u++) {
    const x=u-4,y=v-4;
    let inside=false,d=32;
    for(const path of DIE[n]) for(let i=0,j=path.length-2;i<path.length;j=i,i+=2) {
      const a=path[i],b=path[i+1],dx=path[j]-a,dy=path[j+1]-b;
      if((b>y)!==(b+dy>y)&&x<a+(y-b)*dx/dy) inside=!inside;
      const p=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy));
      d=min(d,(x-a-p*dx)**2+(y-b-p*dy)**2);
    }
    f[v*28+u]=(inside?1:-1)*sqrt(d);
  }
  return stamps[n]=f;
}
function sample(f,u,v) {
  if(u<0||v<0||u>=27||v>=39) return -5;
  const i=floor(u),j=floor(v),k=j*28+i;
  u-=i;v-=j;
  return (f[k]*(1-u)+f[k+1]*u)*(1-v)+(f[k+28]*(1-u)+f[k+29]*u)*v;
}

function winding(n,cx,cy,scale,t,ignite) {
  // In the collector, copper laid into the mould winds up as a pair of
  // insulated conductors with a travelling line of specular highlights.
  const f=stamp(n);
  for(let j=max(0,ceil(cy-20));j<=min(H-1,cy+20);j++) {
    const v=20+(j-cy)/scale;
    const lead=.53+.44*cos(v*.21-t*3.3);
    for(let i=ceil(cx-13);i<=cx+13;i++) {
      const u=14+(i-cx)/scale, d=sample(f,u,v);
      if(d< -2) continue;
      const k=3*(j*W+i);
      const crest=clamp(.5+sample(f,u-1,v-1));
      const beam=clamp(.55+d*scale);
      const stripe=1-ease(.21,.86,abs(d-2.3));
      paint(k,iron,clamp(1.7+d)*ignite);
      light(k,cyan,beam*ignite*(.69+.26*lead));
      light(k,arctic,beam*ignite*(.72-.49*crest+.39*lead));
      light(k,arctic,beam*ignite*.29);
      paint(k,cobalt,stripe*.43*ignite);
    }
  }
}
function exhaustNumber(n,cx,cy,t,turn) {
  // Each scan line is a separate filament of hot plasma. The jet tears
  // them downstream before the mark and springs the new image from
  // the nozzle after it. Both numerals always belong to the same minute.
  const age=abs(turn), f=stamp(n), loose=1-ease(.025,.58,age);
  const alpha=ease(.025,.28,age);
  if(!alpha) return;
  const z=1.192, shift=turn<0?34:-24, pulse=(t*15.3)%TAU;
  for(let j=max(0,ceil(cy-24));j<=min(H-1,cy+24);j++) {
    const v=20+(j-cy)/z;
    const grain=sin(j*2.31+t*10), ray=hash(j,9);
    const x=cx-.247*(j-cy)+grain*.29+shift*loose*(.35+ray);
    const fil=.32+.68*ray, len=6+8*fil+loose*19;
    let tail=0;
    for(let i=max(173,floor(x-17)); i<=min(255,x+14+len); ++i) {
      const u=14+(i-x)/z, d=sample(f,u,v);
      const k=(j*W+i)*3;
      const spark=.5+.5*sin(i*.61+j*2.17-pulse);
      const edge=clamp(.62+d*z);
      const white=ease(.33,2.29,d)*(1-.22*spark);
      paint(k,black,clamp(d+2.46)*alpha*.89);
      light(k,scarlet,alpha*(clamp(1.45+d*z)+tail*fil*.66));
      light(k,hot,alpha*edge*(.91+.32*spark));
      light(k,flash,alpha*white);
      light(k,hot,alpha*tail*fil*(.14+.42*spark));
      tail=max(edge,tail*(.66+fil*.22+.065*loose));
    }
  }
}

// Star travel is integrated, including the jump. Each field goes one
// complete extra circuit on the hour, so no position resets on exit.
function deepSpace(t,warp,jump) {
  for(let i=0;i<118;i++) {
    const z=hash(i,5), v=fract(hash(i,7)+(.023+.11*z)*t+jump);
    const x=v*348-36, y=hash(i,3)*66-1;
    const a=(.2+.72*z)*(.74+.26*sin(3.7*t+i))*(1-ease(169,194,x)*ease(28,17,abs(y-32))*.76);
    const trail=.54+z*z*2.1+(6+46*z)*warp;
    const c=i%13===0?flash:i%3===0?arctic:nickel;
    beam(x,y,x-trail,y-(y-32)*.15*warp*z,.36+.3*z,c,a);
    if(z>.85) {
      flare(x,y,3+warp*4,2.95,c,.28*a);
      bolt(x,y,.89,c,a);
    }
  }
  // The limb of a gas giant under the ship. Cloud bands on the curved
  // surface slide more slowly than the particles above the atmosphere.
  const cx=121+23*sin(t*.063), cy=105+2.2*sin(t*.33), r=55;
  for(let i=floor(cx-42);i<=cx+42;i++) {
    const dx=(i-cx)/r, top=cy-r*sqrt(1-dx*dx);
    for(let j=max(0,floor(top)-5);j<H;j++) {
      const k=3*(j*W+i), d=j-top;
      const gas=clamp(1-.34*abs(d+.61));
      if(d>0) {
        const u=sqrt(max(0,1-dx*dx-((j-cy)/r)**2));
        const cloud=.5+.5*sin(19*u-3*dx+.56*sin(19*dx+t*.47));
        paint(k,iron,1);
        light(k,cobalt,(.13+.26*cloud)*clamp(.77+dx));
        light(k,rust,(.21+.35*cloud)*clamp(.66-dx));
      }
      light(k,cobalt,gas*(.54+.28*warp));
      light(k,arctic,gas*gas*.36);
    }
  }
  flare(cx+17,cy-r+2.4,17,2,arctic,.63+.21*sin(t*2));
}

function casing(x0,x1,y,r,base,high) {
  // A cylindrical strip with specular light on the upper lip and a
  // cool return from below. Resolve the fractional ends for the recoil.
  for(let j=max(0,floor(y-r));j<=min(H-1,ceil(y+r));j++) {
    const v=(j-y)/r, edge=clamp(.5+r-abs(j-y));
    const l=.21+.68*max(0,1-abs(v+.53)*2.86)+.27*max(0,1-abs(v-.77)*4.4);
    for(let i=floor(x0);i<=ceil(x1);i++) {
      const a=edge*clamp(min(i-x0+.71,x1-i+.71)), k=3*(j*W+i);
      paint(k,base,a); paint(k,high,l*a);
    }
  }
}
function collar(x,y,r,width,t) {
  // A rotating habitat wheel seen nearly edge-on. Window positions
  // are projected off the circle, so they slow near the silhouette.
  casing(x-width*.5-1,x+width*.5+1,y,r+1,black,iron);
  casing(x-width*.5,x+width*.5,y,r,steel,nickel);
  casing(x-width*.5+1,x+width*.5-1,y,r-.9,iron,steel);
  for(let i=0;i<16;i++) {
    const a=i*TAU/16+t;
    if(cos(a)<0) continue;
    const v=y+(r-1.1)*sin(a);
    beam(x-width*.32,v,x+width*.32,v,.92,black,cos(a));
    beam(x-width*.21,v,x+width*.21,v,.56,i%4?arctic:hot,cos(a));
  }
}

function radiators(x,y,warp) {
  // The two banks of radiator fins unfold for the hour burn.
  for(let s=-1;s<=1;s+=2) {
    const h=21+8*warp;
    for(let i=0;i<21;i++) {
      const offset=x+i+.36*warp*i;
      const fin=max(0,min(1,.15*i,.29*(21-i)));
      const tip=y+s*(10+h*fin*.64);
      beam(offset,y+7*s,offset+5,tip,1.15,iron);
      if(i%3===2) beam(offset,y+10*s,offset+5,tip,1,rust);
      if(i%3===1) beam(offset,y+13*s,offset+5,tip,.56,scarlet,.56+.42*warp);
    }
    beam(x+2,y+11*s,x+11,y+(10+h*.64)*s,.97,steel);
    beam(x+11,y+(10+h*.64)*s,x+22+5*warp,y+(10+h*.64)*s,.82,nickel);
    bolt(x+22+5*warp,y+(10+h*.64)*s,.84,scarlet);
  }
}

function drive(x,y,t,turn,warp) {
  const rush=1-ease(0,.79,abs(turn)), power=.46+.11*sin(17*t)+.18*rush+.23*warp;
  // The ridges in the wake are tied to the throat, not to the glyphs.
  flare(x+18,y,41,22,scarlet,.68*power);
  for(let n=0;n<36;n++) {
    const u=fract(hash(n,7)+t*(.98+hash(n)*.37));
    const X=x+u*105, v=hash(n,1)*2-1;
    const Y=y+(9+24*u)*v+sin(12*u+n)*1.22;
    const a=.72*(1-u)*(.32+power);
    beam(X,Y,max(x,X-3-8*u),Y-v*1.34,.48,hot,a);
  }
  for(let n=-8;n<=8;n++) {
    const v=n*.125, L=11+4*sin(n*9+t*10.16)+rush*8;
    beam(x-1,y+v*12,x+L,y+v*17,.69,scarlet,.82);
    beam(x,y+v*11,x+L*.56,y+v*14,.76,hot);
  }
  flare(x+4,y,12+6*rush,14,flash,power);
  // The bell opens and kicks back on its rails.
  for(let i=0;i<22;i++) {
    const radius=7+(i/21)**1.47*(7+3*warp);
    casing(x+i-22,x+i-21,y,radius,iron,i%5===1?hot:nickel);
  }
  for(let n=-1;n<=1;n++) {
    beam(x-20,y+n*4,x-1,y+n*(9+2*warp),1.13,black);
    beam(x-20,y+n*4-.51,x-1,y+n*(9+2*warp)-.51,.59,steel);
  }
  casing(x-5,x-1,y,14+warp*3,iron,nickel);
  casing(x-1,x+1,y,13+warp*3,scarlet,flash);
  beam(x+1,y-11-2*warp,x+1,y+11+2*warp,.66,flash,power);
  flare(x+1,y,4,18,hot,.53);
}

function spine(y,t,turn,warp) {
  const kick=1-ease(.03,.79,abs(turn)), recoil=-3.3*kick+1.63*sin(12*turn)*kick;
  const wheel=104+recoil*.4;
  radiators(132+recoil,y,warp);
  drive(171+recoil,y,t,turn,warp);
  // The diagonals sit behind the transparent central conduit.
  casing(62,152+recoil,y,10,black,steel);
  for(let i=0;i<10;i++) {
    const x=76+i*7.7;
    beam(x,y-8,x+6,y+8,1.14,steel);
    beam(x+1,y-8,x+7,y+8,.47,nickel);
  }
  for(let s=-1;s<=1;s+=2) {
    const Y=y+9*s;
    beam(63,Y,151+recoil,Y,1.56,iron);
    beam(63,Y-.5,151+recoil,Y-.5,.64,nickel);
  }
  // Crew drum, red service stripe, bridge blister and antenna.
  casing(82,101,y,14,steel,ivory);
  casing(92,95,y,14,rust,scarlet);
  beam(87,y-11,93,y-17,2.26,steel);
  beam(93,y-17,99,y-17,2.26,nickel);
  beam(92,y-17,97,y-17,.87,iron);
  bolt(95,y-17,.65,arctic);
  beam(99,y-16,97,y-25,.68,nickel);
  flare(97,y-25,3,3,scarlet,(.51+.48*cos(t*5))**4);
  bolt(97,y-25,.76,scarlet);
  for(let j=0;j<4;j++) {
    beam(85+4*j,y+10,86+4*j,y+10,.82,iron);
    bolt(86+4*j,y+10,.57,hot,.56+.43*sin(j+t*3));
  }
  collar(wheel,y,22.5,6,t);
  collar(wheel+9,y,19,5,t+2.4);
  // Two curved trusses bracket the exposed fuel line.
  for(let s=-1;s<=1;s+=2) {
    beam(wheel+12,y+11*s,wheel+19,y+16*s,1.23,steel);
    beam(wheel+19,y+16*s,137+recoil*.6,y+15*s,.65,nickel);
    beam(wheel+19,y+16*s,wheel+20,y+10*s,.75,iron);
    beam(wheel+21,y+16*s,wheel+24,y+16*s,.52,scarlet);
  }
  // A spherical containment vessel sits between the wheels and nozzle.
  const cx=133+recoil*.65;
  bolt(cx,y,14.7,iron);
  bolt(cx,y,12.5,steel);
  bolt(cx,y,10.7,black);
  bolt(cx-4,y-11,1.52,nickel);
  for(let i=0;i<10;i++) {
    const a=i*TAU/10+t*.56;
    bolt(cx+12.26*cos(a),y+12.26*sin(a),1.13,i%3===0?hot:nickel,.78);
  }
  casing(145+recoil,150+recoil,y,12,iron,ivory);
  casing(150+recoil,152+recoil,y,10,iron,steel);
  for(let s=-1;s<=1;s+=2) {
    beam(153+recoil,y+s*6,161+recoil,y+s*8,.66,ivory);
    beam(147+recoil,y+s*5,147+recoil,y+s*10,.83,scarlet);
  }
  // A cutaway right down the keel. The two bright packets are one
  // circulating injection stream. A third, larger charge lights the jet.
  beam(70,y,157+recoil,y,4.1,iron);
  beam(70,y,157+recoil,y,2.7,black);
  beam(70,y,157+recoil,y,.7,cobalt);
  for(let i=0;i<3;i++) {
    const q=i===2?(turn+1.06)/1.24:fract(t*.72+i*.5);
    if(q<0||q>1) continue;
    const p=(i===2?1.8:.89)*ease(0,.09,q)*ease(1,.85,q);
    const x=69+q*(96+recoil);
    const c=i===2?flash:arctic;
    flare(x-4,y,16,4,c,p);
    flare(x,y,5,i===2?13:7,c,p);
    beam(x-5,y,x,y,.85,c,clamp(p));
  }
  const core=.48+.21*sin(9*t)+.23*warp;
  flare(cx,y,11,10,scarlet,core+.16);
  flare(cx,y,6.7,6.7,hot,core+.56);
  flare(cx,y,3.6,3.6,flash,1.8);
  flare(cx,y,14,1.51,flash,core);
}

function scoop(y,t,turn,warp,ignite) {
  // The bell narrows into a stack of insulated windings. These ribs
  // are behind the front ellipse and in front of the living quarters.
  for(let i=47;i<85;i++) {
    const r=29-(i-47)*.294;
    const rib=(i-45)%7;
    casing(i,i+1,y,r,iron,rib===0?nickel:steel);
    if(rib===3) {
      for(let j=0;j<9;j++) {
        const a=j*TAU/9-t*1.09;
        if(cos(a)>0) bolt(i,y+(r-2.1)*sin(a),1.19,cyan,cos(a));
      }
    }
  }
  for(let s=-1;s<=1;s+=2) {
    beam(42,y+29*s,85,y+17*s,1.6,iron);
    beam(42,y+29*s,85,y+17*s,.73,nickel);
    beam(53,y+19*s,85,y+10*s,1.52,iron);
    beam(53,y+19*s,85,y+10*s,.72,steel);
  }
  const rx=37.2+warp, ry=29.45+.67*warp;
  const spiral=(t*2.31)%TAU, spin=(t*4)%TAU;
  const phase=fract(t*.61), heat=ease(1.47,.99,abs(turn+1.15))*ease(.07,.67,abs(turn));
  for(let j=0;j<H;j++) {
    const v=(j-y)/ry;
    for(let i=1;i<=81;i++) {
      const u=(i-41)/rx, r=sqrt(u*u+v*v);
      if(r>1.05) continue;
      const k=3*(j*W+i);
      paint(k,black,ease(1.05,.99,r));
      const a=r>.48?Math.atan2(v,u):0;
      if(r<.82) {
        const swirl=.35+.31*sin(a*5+r*13+spiral);
        const cloud=clamp((r-.49)*3)*swirl;
        light(k,cobalt,cloud*.41);
        const wave=ease(.051,0,abs(r-.84+phase*.7));
        light(k,cyan,wave*.129*ease(0,.16,phase)*ease(1,.75,phase));
      }
      if(r<.72) continue;
      const brush=.5+.5*cos(2*a-1.17);
      const notch=fract(a*24/TAU);
      const wall=ease(.817,.858,r)*ease(1.04,.987,r);
      const lamp=clamp(.5+.5*cos(a*6+spin))**4;
      light(k,steel,wall*(.64+.43*brush));
      light(k,nickel,wall*brush*.82*ease(.071,.01,abs(r-.953))*ease(.5,.35,abs(notch-.55)));
      light(k,cyan,ease(.048,.006,abs(r-.803))*(.37+.46*lamp+.24*warp));
      light(k,arctic,ease(.051,0,abs(r-.899))*(.32+.67*lamp)*ease(.35,.18,abs(notch-.55)));
      light(k,cobalt,(.14+heat*.3+warp*.21)*ease(.11,.01,abs(r-.79)));
    }
  }
  for(let i=0;i<5;i++) {
    const a=t*.92+TAU*i/5;
    const x=41+rx*cos(a), Y=y+ry*sin(a);
    flare(x,Y,6,4,cyan,.62);
    bolt(x,Y,1.09,arctic);
  }
  // Entrained gas spirals in from outside the field. Dim the last
  // orbit so a particle can never plug a numeral's counter.
  for(let i=0;i<29;i++) {
    const p=fract(t*(.34+.31*hash(i,9))+hash(i,3));
    const r=1.89-1.16*p, a=hash(i,2)*TAU+p*2.7;
    const x=41+rx*r*cos(a), Y=y+ry*r*sin(a);
    const z=ease(0,.1,p)*ease(1,.78,p);
    beam(x,Y,x-4*cos(a)-2*sin(a),Y-3*sin(a)+2*cos(a),.64,i%3?cyan:arctic,z*.64);
  }
  const collapse=1-ignite;
  flare(41,y,30,24,cyan,collapse*.94);
  flare(41,y,36,1+6*collapse,arctic,collapse);
  flare(41,y,4,17,arctic,collapse);
}

// Two electromagnetic fronts peel away from the rotating scoop as the
// ship jumps. Their shared parabolic shape makes the gap widen aft.
function bowWaves(y,turn) {
  if(turn< -1.44 || turn>2.48) return;
  for(let n=0;n<2;n++) {
    const q=(turn+1.44-.54*n)/3.36;
    if(q<=0||q>=1) continue;
    const strength=ease(0,.17,q)*ease(1,.71,q);
    const x=8+198*q;
    for(let j=0;j<H;j++) {
      const dy=j-y,u=x+.032*dy*dy;
      const lightness=strength*ease(180,150,x);
      const w=2.3+5.7*q;
      for(let i=ceil(u-3);i<=min(W-1,u+w+8);i++) {
        const k=3*(j*W+i);
        light(k,cobalt,lightness*ease(w+7,0,abs(i-u)));
        light(k,arctic,lightness*.64*ease(2.31,.08,abs(i-u)));
      }
    }
  }
}

export default {
  name: 'Hydrogen Run',
  blurb: 'Read the hours in the blue ramscoop and the minutes in its wake. A surge through the coils burns a fresh pair of digits into the jet, and every hour the ship leaps into warp.',
  // A thin opal cover blends the individual ion trails into a hot wake.
  layouts: ['hub-x4'], look: { look:'opal', gap:.36 }, fps:60, brightness:.46, dither:true,
  frame(ctx) {
    const d=ctx.date, h=d.getHours(), m=d.getMinutes(), s=secOf(d), t=d.getTime()*.001;
    const turn=s>30?s-60:s, hour=turn<0?m===59:m===0;
    const warp=hour?1-ease(.15,1.93,abs(turn)):0;
    const y=31.5+.79*sin(t*1.62);
    rgb.fill(0);
    deepSpace(t,warp,hour?ease(-1.46,1.91,turn):0);
    if(hour) bowWaves(y,turn);
    spine(y,t,turn,warp);
    const ignite=hour?ease(.02,.42,abs(turn)):1;
    scoop(y,t,turn,warp,ignite);
    const zoom=.864*(.52+.48*ignite);
    winding(floor(h/10),41-12.5*zoom,y,zoom,t,ignite);
    winding(h%10,41+12.5*zoom,y,zoom,t,ignite);
    exhaustNumber(floor(m/10),202.5,y,t,turn);
    exhaustNumber(m%10,233.5,y,t,turn);
    const light=1-.57*ctx.night;
    // Roll the dim edge of the plasma into true black before PWM.
    for(let k=0;k<rgb.length;++k) {
      const v=clamp(rgb[k])*light;
      rgb[k]=v<.031?v*ease(.012,.031,v):v;
    }
    blitGrid(ctx,rgb);
  },
};
