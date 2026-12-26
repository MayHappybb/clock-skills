// Two views into one snow tunnel. The black-tipped winter coat wriggles
// back through the joint between the square boards and comes out reversed.
// Both sets of tracks read normally, whichever way the stoat is heading.
import { TAU, smoothstep as smooth, clamp, fract, blitGrid, secOf } from '../js/kit.js';

const W=40, H=20;
const { sin, cos, abs, max, min, floor, ceil, sqrt }=Math;
const black=[0,0,0], night=[0,0,.17], drift=[0,.16,.58], rim=[0,.53,1];
const belly=[.32,.73,1], snow=[1,1,1], pink=[1,.17,.33], nose=[.97,0,.12];
const apricot=[1,.38,0], straw=[1,.87,.24], teal=[0,.82,.91], mint=[.51,1,1];

// Each pair is a paw placement rather than a segment. These tracks are
// drawn for a two-board trail with shallow oblique joins, pads on the
// pressure points and a small toe mark at the head of each stride.
const PRINTS=[
  [-2.34,-1.47,-1.92,-2.94,-.63,-3.7,.81,-3.66,2.12,-2.77,2.45,-1.31,2.38,.28,
    2.11,1.89,1.32,3.15,-.06,3.72,-1.56,3.26,-2.37,1.97,-2.47,.29],
  [-2.06,-1.72,-.88,-2.68,.45,-3.59,.73,-2.02,.67,-.42,.51,1.13,.38,2.75,
    .12,3.58,-1.38,3.66,1.76,3.58],
  [-2.32,-2.06,-1.43,-3.38,.04,-3.68,1.64,-3.44,2.47,-2.23,2.22,-.84,
   1.1,.24,-.31,1.04,-1.68,2.11,-2.46,3.47,-.91,3.62,.76,3.65,2.4,3.46],
  [-2.15,-2.64,-.87,-3.54,.57,-3.69,1.98,-3.06,2.37,-1.74,1.27,-.54,-.32,-.12,
   1.23,.37,2.39,1.52,2.19,2.91,.83,3.61,-.68,3.62,-2.12,3.05],
  [1.69,-3.64,-.04,-3.17,-1.42,-2.03,-2.4,-.48,-2.76,1.12,-1.19,1.28,.55,1.28,
   2.32,1.21,1.68,-2.14,1.65,-.51,1.5,2.3,1.44,3.72],
  [2.34,-3.65,.72,-3.61,-.78,-3.53,-2.19,-3.42,-2.37,-1.94,-2.46,-.44,-1,-.69,
   .63,-.66,2.01,-.08,2.51,1.32,2.08,2.74,.7,3.56,-.83,3.72,-2.29,3.05],
  [1.77,-3.67,.14,-3.42,-1.18,-2.51,-2.11,-1.16,-2.48,.39,-2.32,1.99,-1.38,3.3,.09,3.64,
    1.59,3.34,2.47,2.1,2.32,.64,1.1,-.36,-.56,-.42,-1.85,.04],
  [-2.43,-3.54,-.92,-3.57,.69,-3.58,2.34,-3.67,1.82,-2.15,1.17,-.83,.46,.62,-.18,2.08,-.53,3.62],
  [.08,-3.74,1.56,-3.44,2.23,-2.21,1.72,-.85,.25,-.02,-1.37,-.63,-2.21,-1.98,-1.52,-3.25,
   -1.58,.78,-2.42,2.06,-1.49,3.39,.03,3.72,1.58,3.39,2.47,2.07,1.74,.75],
  [2.38,-.48,2.34,-2.06,1.38,-3.38,.02,-3.73,-1.44,-3.26,-2.44,-2.03,-2.11,-.56,-.83,.32,
   .62,.48,1.93,.01,1.86,1.41,.94,2.72,-.54,3.5,-1.73,3.75],
];

// One pitch of soft coverage. The clip planes are the mouths of the
// two tunnels, so the head and tail can slip smoothly behind their rims.
function pad(img,c,x,y,rx,ry=rx,a=1,x0=0,x1=39) {
  if(rx<=0 || ry<=0 || a<=0) return;
  const l=max(x0,floor(x-rx)), r=min(x1,ceil(x+rx));
  const b=min(19,ceil(y+ry));
  for(let j=max(0,floor(y-ry));j<=b;j++) {
    const dy=(j-y)/ry;
    for(let i=l,k=3*(W*j+l);i<=r;i++,k+=3){
      const dx=(i-x)/rx, f=a*clamp(.5+min(rx,ry)*(1-sqrt(dx*dx+dy*dy)));
      img[k]+=(c[0]-img[k])*f;
      img[k+1]+=(c[1]-img[k+1])*f;
      img[k+2]+=(c[2]-img[k+2])*f;
    }
  }
}
function pulse(u,at,r) {
  const x=(u-at)/r;
  return abs(x)<1 ? (1-x*x)**2 : 0;
}

// Snow loosened by the dive gets drawn in along an arc. Each pair travels
// as one word. Only at the very end do the prints fly apart into grains.
function tracks(img,t,u,value,left,event,stand) {
  const k=!event ? 1 : u<0 ? 1-smooth(-.48,-.04,u) : smooth(.04,.55,u);
  if(k<=0) return;
  const shift=(left ? -1 : 1)*stand;
  const fill=left ? apricot : teal, toe=left ? straw : mint;
  for(let j=0;j<2;j++) {
    const p=PRINTS[j ? value%10 : floor(value/10)];
    const X=(left ? 8.32 : 30.68)+1.38*shift+(j-.5)*(8.37-stand);
    const Y=(left ? 4.44 : 14.61)+.29*(j-.5)+.11*sin(t*3.1+j);
    const target=19.5+stand*(left ? -6 : 6);
    const cx=target+(X-target)*k, cy=(left ? 13.5 : 5.5)*(1-k)+Y*k-1.33*sin(Math.PI*k);
    const size=(1-stand*.15)*k;
    const dust=sin(Math.PI*k)*(1-smooth(.11,.61,k));
    for(let i=0;i<p.length;i+=2) {
      const x=cx+p[i]*size+dust*3.2*sin(i*4.6+u*10);
      const y=cy+p[i+1]*size+dust*4.6*cos(i*1.93+u*8);
      const r=(.855+.06*cos(i*1.5))*sqrt(size);
      const alpha=smooth(.04,.55,k);
      pad(img,fill,x,y,r,r,alpha);
      const gleam=.66+.33*sin(TAU*i/p.length-t*3.14);
      pad(img,toe,x-.16,y-.24,r*.47,r*.65,alpha*gleam);
    }
  }
}

// The drift is split in two across the join. One opening is under the
// hours, the other above the minutes.
function bank(img,t,side,u) {
  const x=19.5+side*2.06, y=9.5-side*4.91;
  pad(img,night,x,y,3.78,5.13);
  pad(img,drift,x,y,3.26,4.74);
  pad(img,rim,x+.18*side,y,2.82,4.38);
  pad(img,night,x+.5*side,y,2.51,4.02);
  pad(img,black,x+.73*side,y,2.14,3.78);
  const push=pulse(u,.47,.57)+pulse(u,-.53,.46);
  for(let i=0;i<5;i++) {
    const X=x+side*(1.36+3.33*i), Y=y+3.19+.21*cos(i+t*2.4);
    pad(img,i%2 ? night : drift,X,Y,1.55,.66);
    pad(img,belly,X-.15,Y-.41,.56,.35,.67);
  }
  // Snow shaken off the fur, catching the light as it crosses the seam.
  for(let i=0;i<7;i++) {
    const f=fract(t*.45+i*.37);
    const X=x+side*(1+16*f)+.74*sin(6*f+i);
    const Y=y+2.4-(3.2+push*2.62)*sin(Math.PI*f)+1.5*cos(i+t*2.8);
    pad(img,drift,X,Y,.34+push*.41,.37+push*.29,sin(Math.PI*f));
  }
}

function end(img,t,side,head,travel,u) {
  const x=19.5+side*2.06, y=9.5-side*4.91;
  const x0=side<0 ? 0 : 21, x1=side<0 ? 18 : 39;
  if (travel<=0) return;
  const stretch=pulse(u,.95,.37)+pulse(u,-1.11,.32);
  const light=smooth(0,.3,travel);
  function coat(c,dx,dy,w,h=w,a=1) {
    pad(img,c,x+dx*side,y+dy,w,h,a*light,x0,x1);
  }
  if(!head) {
    // The blue against the black tip is moonlight off the snow behind it.
    const length=15.22*travel+.52*sin(t*2.75)+.66*stretch;
    for(let pass=0;pass<3;pass++) for(let i=0;i<=22;i++) {
      const a=i/22, tip=smooth(.59,.7,a);
      const X=length*a;
      const Y=1.78*sin(a*6.8+t*2.43)+.61*cos(7*a-t*2.67)-.25+stretch*.47*cos(a*11);
      const radius=1.96-.99*a+.63*tip;
      if(pass===0) coat(drift,X,Y,radius+.53);
      if(pass===1) {
        coat(belly,X,Y,radius);
        coat(snow,X,Y-.36,radius*.8);
      }
      if(pass===2 && tip) coat(black,X,Y,radius-.16,radius-.16,tip);
    }
    return;
  }

  const sway=sin(t*3.5+side), bob=.47*sin(t*2.16);
  const reach=travel*(14.81+.86*sway+.94*stretch)-4.32;
  const hy=-.12+bob+.39*sin(t*3.3)*stretch;
  // The body slips behind the lip while the head keeps its own volume.
  for(let j=0;j<10;j++) {
    const f=j/10;
    const X=reach*f, Y=hy*f+1.01*cos(t*3.3+f*5.18);
    coat(belly,X,Y,2.19,1.96-.47*f);
    coat(snow,X,Y-.5,2.18,1.6-.53*f);
  }
  const paw=reach-2.82+.85*sin(t*4.2);
  coat(belly,paw,1.69,1.19,1.56);
  coat(snow,paw+1.02,2.52,1.34,.74);
  // Winter ermine, viewed in profile. Pink inner ear, dark pin eye,
  // flattened muzzle and an inquisitive wet nose.
  coat(belly,reach,hy,3.66,3.16);
  coat(snow,reach+.2,hy-.27,3.56,2.76);
  coat(snow,reach-1.77,hy-2.37+.27*sway,1.46,1.61);
  coat(pink,reach-1.82,hy-2.51+.27*sway,.78,.83);
  coat(belly,reach+2.9,hy+.47,1.93,1.43);
  coat(snow,reach+3.1,hy+.06,1.87,1.19);
  const blink=1-.85*pulse(fract(t*.267)*4,2.22,.12);
  coat(black,reach+1,hy-.34,1.27,1.18*blink);
  coat(pink,reach-.41,hy+1,.74,.46);
  coat(nose,reach+4.14,hy-.04,.98,.76);
  coat(black,reach+4.43,hy-.33,.86,.47);
}

function lookout(img,u,rise) {
  if(rise<=0) return;
  const x=19.5+.62*sin(6*u), y=6.33+20*(1-rise)+.32*sin(4*u);
  // A third hole opens straight up through the join on the hour.
  pad(img,night,19.5,18,5.83,1.58,rise);
  pad(img,drift,19.5,18,4.91,1.24,rise);
  pad(img,black,19.5,18,4.27,.92,rise);
  for(let i=0;i<10;i++){
    const f=i/9;
    const X=x+(19.5-x)*f, Y=y+(15-y)*f;
    pad(img,belly,X,Y,3.23,3.16,rise);
    pad(img,snow,X-.53,Y,2.44,2.52,rise);
  }
  for(let side=-1;side<=1;side+=2){
    pad(img,belly,x+side*3.2,y-2.99,1.7,1.82);
    pad(img,pink,x+side*3.2,y-3.24,.88,.85);
  }
  pad(img,belly,x,y,4.45,3.84);
  pad(img,snow,x,y-.4,4.12,3.2);
  const dart=sin(u*6.18), blink=1-.88*pulse(u,.29,.126);
  for(let side=-1;side<=1;side+=2){
    pad(img,black,x+side*1.94+.45*dart,y-.52,1.17,1.32*blink);
    pad(img,pink,x+side*2.68,y+.83,.65,.42);
    const Y=y+5.8+side*1.96*sin(u*9.3);
    pad(img,drift,x+side*3.32,Y,1.65,1.83);
    pad(img,snow,x+side*3.36,Y-.2,1.39,1.42);
    pad(img,pink,x+side*3.38,Y-.57,.68,.64);
  }
  pad(img,black,x+.38*dart,y+1.26,1.15,.79);
  pad(img,nose,x+.38*dart,y+1.09,.49,.34);
  pad(img,drift,19.5,18.75,4.95,.65,rise);
  // Stars of powder flicked up by the forepaws.
  for(let i=0;i<16;i++) {
    const f=clamp((u+1.18-.06*i)/1.47);
    const xx=19.5+(i%2 ? 1 : -1)*(3+14*f+.36*i);
    const yy=15-(10+3*sin(i))*sin(Math.PI*f)-(i%2 ? 10 : 0)*f;
    pad(img,belly,xx,yy,.62,.54,sin(Math.PI*f)*min(1,8*rise));
  }
}

export default {
  name:'Stoat Tracks',
  blurb:'Gold tracks give the hours, blue tracks the minutes. The stoat swaps ends of its tunnel every minute and pops up between the tiles on the hour.',
  // Close opal blends the split dies of these clear packages into soft
  // snow while leaving the two-pitch gaps in the letters open.
  layouts:['sq-x2'], look:{look:'opal',gap:.44}, fps:60, brightness:.62, dither:true,
  frame(ctx) {
    const img=ctx.state.img ??= new Float32Array(W*H*3);
    img.fill(0);
    const t=ctx.date.getTime()/1000, h=ctx.date.getHours(),m=ctx.date.getMinutes(),s=secOf(ctx.date);
    const u=s>30 ? s-60 : s, hour=u<0 ? m===59 : m===0;
    const stand=hour ? smooth(-1.22,-.65,u)*(1-smooth(.62,1.15,u)) : 0;
    const travel=u<0 ? 1-smooth(hour ? -1.68 : -1.08,hour ? -.92 : -.12,u)
      : smooth(hour ? .91 : .12,hour ? 1.78 : 1.04,u);
    for(let side=-1;side<=1;side+=2){
      bank(img,t,side,u);
      end(img,t,side,side===(m%2 ? -1 : 1),travel,u);
    }
    // Two frosted edges and a pulse of light show where the two holes meet.
    for(let j=0;j<20;j++){
      const x=j<10 ? 19 : 20;
      const shine=.58+.27*sin(t*2.6-j*.8);
      pad(img,drift,x,j,.65,.79,shine);
      pad(img,mint,x,j,.5,.54,pulse(u,(j-10)*.025,.17));
    }
    lookout(img,u,stand);
    tracks(img,t,u,h,true,hour,stand);
    tracks(img,t,u,m,false,true,stand);
    blitGrid(ctx,img,1-.48*ctx.night);
  },
};
