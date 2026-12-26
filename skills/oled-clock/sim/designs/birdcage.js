// A little singing automaton in a two-storey cage. The upper figures are
// bent out of the gilt ribs of the cupola and the lower ones are a pair
// of hinged gates. There is a reeded pull ring just within beak range.
import { Gfx, ease, progress } from '../js/kit.js';

// Pierced, scalloped castings. Flat terminals end in lobes and the bowls
// are thick at the sides with a sharp wrought point where they meet a bar.
const shapes = [
  [[9,0,14,3,18,8,18,19,14,24,9,27,4,24,0,19,0,8,4,3],
   [8,4,12,5,13,9,13,21,10,23,6,21,5,18,5,7]],
  [[1,6,11,0,14,3,12,5,12,21,17,24,15,27,9,25,2,27,1,24,7,21,7,6,3,9]],
  [[0,6,4,2,10,0,16,3,18,7,17,12,12,16,6,19,4,22,9,20,14,22,17,19,18,23,14,27,6,25,1,27,0,24,3,19,11,13,13,9,12,5,7,3,4,5,6,8,2,10]],
  [[1,4,9,0,16,3,17,7,15,10,11,12,17,15,18,21,14,25,8,27,2,25,0,21,4,18,7,21,5,23,10,24,13,21,12,16,7,14,5,15,4,12,10,10,12,7,10,4,6,4,4,8]],
  [[1,16,12,0,16,3,15,6,15,16,18,15,18,20,15,19,15,23,17,25,11,27,7,25,10,23,10,19,1,20,0,18],
   [4,16,10,8,10,16]],
  [[3,1,5,0,12,2,17,0,16,5,12,7,6,5,5,11,11,10,16,12,18,17,17,22,11,27,4,26,0,22,3,18,6,21,5,23,9,24,13,21,13,16,10,14,4,15,1,14]],
  [[12,0,16,1,18,5,14,7,11,3,7,6,5,13,11,10,16,12,18,17,17,22,10,27,4,25,0,19,1,11,5,5],
   [5,16,10,13,13,16,13,21,10,24,6,22]],
  [[0,8,1,2,5,0,13,2,17,0,18,5,13,14,11,21,13,24,9,27,5,24,7,17,14,6,7,5,4,6,3,10]],
  [[0,7,3,2,9,0,16,3,17,8,13,13,18,17,18,22,14,25,9,27,2,24,0,19,3,15,5,13,2,11],
   [5,6,8,3,13,6,13,9,11,11,6,9],
   [5,17,8,15,13,18,13,22,10,24,5,22]],
];
shapes.push(shapes[6].map(path=>path.map((v,i)=>(i%2?27:18)-v)));

const brass=shapes.map(parts=>{
  const plate=new Gfx(36,54);
  parts.forEach((path,i)=>{
    const points=[];
    for(let j=0;j<path.length;j+=2) points.push([path[j]*2,path[j+1]*2]);
    plate.fillPolygon(points,i===0?1:0);
  });
  return plate;
});

function digit(g,d,x,y,s,projection=1) {
  const stamp=brass[d], w=Math.round(18*s*projection), h=Math.round(27*s);
  for(let j=0;j<h;j++)
    for(let i=0;i<w;i++)
      if(stamp.get((i+.5)*36/w,(j+.5)*54/h))
        g.pixel(x-w/2+i,y-h/2+j);
}

const {sin,cos,round,PI}=Math, TAU=PI*2;
const sweep=(a,start,end)=>ease.inOutQuad(progress(a,start,end));

function finial(g,x,y) {
  g.fillCircle(x,y,2.5).fillRect(x-1,y-4,2,7);
  g.line(x-3,y-2,x,y+2).line(x+3,y-2,x,y+2);
}

// The roof lifts as a unit. The fine ribs meet the tops of the hour
// figures and continue from their feet into the lintel below.
function dome(g,x,y,hh) {
  for(let i=-3;i<=3;i++){
    const w=i*10+Math.sign(i)*(Math.abs(i)<3?3:0);
    let u=x, v=y+3;
    if(Math.abs(i)<2)continue;
    for(let j=0;j<14;j++) {
      const a=(j+1)*PI/28;
      const xx=x+w*(1-(1-sin(a))**1.35), yy=y+24-21*cos(a);
      g.line(u,v,xx,yy);
      u=xx;v=yy;
    }
  }
  g.hline(x-30,y+24,61);
  g.fillEllipse(x,y+3,6,1.25);
  g.circle(x,y+1,2);
  for(let i=0;i<2;i++) {
    const u=x-8+i*16;
    g.vline(u,y+4,4).vline(u,y+22,3);
    digit(g,+hh[i],u,y+14.5,.585);
  }
}

function booth(g,cx,base,mm,projection) {
  for(const dir of [-1,1]){
    const x=cx+dir*29;
    finial(g,x,base+25);
    g.vline(x,base+24,33).vline(x-3*dir,base+28,26);
    g.fillRect(x-2,base+52,5,3);
    g.hline(x-2,base+30,5);
    g.hline(x-2,base+49,5);

    // Two doors are hinged to the side pillars. Their bars and castings
    // foreshorten together and exchange digits only while fully open.
    const hinge=x-dir*6;
    const edge=hinge-dir*22*projection;
    const mid=(hinge+edge)/2;
    const depth=1-projection;
    const y=base+40;
    g.vline(hinge,y-15,31);
    g.vline(edge,y-14+depth*2,29-depth*4);
    g.line(hinge,y-15,edge,y-14+depth*2);
    g.line(hinge,y+15,edge,y+14-depth*2);
    g.vline(mid,y-14,4).vline(mid,y+11,4);
    digit(g,+mm[dir<0?0:1],mid+.5,y+.5,.91,projection);
  }
  g.hline(cx-32,base+55,65);
  g.fillRoundRect(cx-31,base+57,63,3,1);
  for(let j=-2;j<=2;j++)g.hline(cx+j*11-3,base+58,7,0);
  g.fillRect(cx-25,base+60,6,2).fillRect(cx+19,base+60,6,2);
}

// A separate painting surface lets the bird come forward, occluding
// the bars with a clean dark contour even at the peak of its leap.
function canary(g,x,y,t,trill,flap,peck,lift) {
  const bird=new Gfx(66,60);
  // The moving contours are drawn as individual scan lines. This also
  // keeps the wing edges solid under rotation, including the narrow quills.
  function paint(poly,c) {
    let top=60,bottom=0;
    for(const [,v] of poly) {top=Math.min(top,v);bottom=Math.max(bottom,v);}
    const crossings=[];
    for(let j=Math.max(0,round(top));j<Math.min(60,round(bottom));j++) {
      const v=j+.5;
      crossings.length=0;
      let a=poly.at(-1);
      for(const b of poly) {
        if((a[1]>v)!==(b[1]>v))
          crossings.push(round(a[0]+(v-a[1])*(b[0]-a[0])/(b[1]-a[1])));
        a=b;
      }
      crossings.sort((a,b)=>a-b);
      for(let k=0;k<crossings.length;k+=2)
        bird.buf.fill(c,j*66+Math.max(0,crossings[k]),j*66+Math.min(66,crossings[k+1]));
    }
  }
  const pose=(c,...pts)=>{
    const v=[];
    for(let j=0;j<pts.length;j+=2)v.push([pts[j]+33,pts[j+1]+32]);
    paint(v,c);
  };
  const wag=3.8*sin(2*TAU*t/3)+4*peck;
  pose(1,-8,0,-26,5+wag,-22,9+wag,-26,13+wag,-21,15+wag,-5,7);
  pose(0,-11,4,-27,9+wag,-24,11+wag);

  // Feet riveted to the springboard, a plump breast and a jointed neck.
  for(const u of [30,39]) {
    bird.line(u,44,u-1,50).line(u-1,50,u+3,50);
    bird.line(u,47,u+2,50);
  }
  pose(1,-17,3,-9,-5,-1,-11,12,-10,15,-4,15,5,12,10,6,14,-2,13,-10,9);
  bird.fillEllipse(35,36,13.2,10);
  const hx=42+round(3*peck), hy=21+round(5*peck+1.1*sin(TAU*t/2));
  const crest=round(2*sin(TAU*t));
  pose(1,hx-37,hy-36,hx-47,hy-43+crest,hx-40,hy-43,hx-44,hy-48+crest,hx-34,hy-42,hx-32,hy-39);
  bird.fillCircle(hx,hy,9.7);
  const eye=hx+3;
  if(t%4>1.4 && t%4<1.54)bird.hline(eye-2,hy-1,5,0);
  else bird.fillCircle(eye,hy-1,2.7,0).pixel(eye,hy-2);
  bird.hline(eye-4,hy+4,4,0);
  bird.hline(eye-3,hy+6,3,0);
  paint([[hx+8,hy-1],[hx+15,hy+1-3*trill],[hx+9,hy+2]],1);
  paint([[hx+8,hy+2],[hx+14,hy+2+5*trill],[hx+8,hy+5]],1);

  // The three-feather wing fans from an engraved pivot on the shoulder.
  const angle=.24+.17*sin(TAU*t/1.5)+flap*1.35;
  const point=(u,v)=>[30+u*cos(angle)-v*sin(angle),32+u*sin(angle)+v*cos(angle)];
  const wing=(c,...pts)=>{
    const v=[];
    for(let j=0;j<pts.length;j+=2)v.push(point(pts[j],pts[j+1]));
    paint(v,c);
  };
  wing(0,6,-4,7,2,1,8,-13,10,-20,6,-11,-5,-4,-7);
  wing(1,4,-3,5,2,-1,6,-13,8,-19,5,-10,-3,-4,-5);
  wing(0,-5,-1,-19,5,-18,7);
  wing(0,-5,2,-13,8,-10,9);
  bird.fillCircle(30,32,4.6,0).ring(30,32,1.8,3.1).pixel(30,32);

  // A wind-up knob on the breast with an eccentric screw slot.
  const gear=TAU*t/3;
  const ax=39, ay=37;
  bird.ring(ax,ay,3.35,4.7,0);
  for(let i=0;i<5;i++) {
    const a=gear+i*TAU/5;
    bird.fillCircle(ax+4.7*sin(a),ay+4.7*cos(a),.9,0);
  }
  bird.line(ax-2*cos(gear),ay-2*sin(gear),ax+2*cos(gear),ay+2*sin(gear),0);
  const scale=1+.145*lift;
  const x0=round(x-33*scale), y0=round(y-32*scale);
  const pixels=bird.buf;
  for(let j=2;j<55*scale;j++) {
    const row=Math.floor(j/scale)*66;
    for(let i=3;i<63*scale;i++){
      const k=row+Math.floor(i/scale);
      if(pixels[k])g.pixel(x0+i,y0+j);
      else if(pixels[k-1]||pixels[k+1]||pixels[k-66]||pixels[k+66])g.pixel(x0+i,y0+j,0);
    }
  }
}

export default {
  name:'The Gilt Canary',
  blurb:'Hours nest in the dome above a pair of minute gates. The canary tugs a ring to swing them open, then springs off its perch as the whole roof lifts on the hour.',
  module:'096-128x64', colour:'yellow', bus:'spi10', fps:60, driver:'full',
  frame(g,{fields:f,night,oled}){
    const t=f.sec, a=t>30?t-60:t;
    const hour=a<0?f.m===59:f.m===0;
    const drift=TAU*(f.minuteKey%8+t/60)/8;
    const pull=sweep(a,-1.14,-.72)-sweep(a,-.72,-.34);
    const ring=sweep(a,-.93,-.62)-sweep(a,-.60,-.25);
    const lift=hour?sweep(a,-.7,-.13)-sweep(a,.1,.76):0;
    const up=hour?sweep(a,-1,-.16)-sweep(a,.08,1):0;
    const swing=sweep(a,hour?-1:-.65,-.11)-sweep(a,.04,hour?.91:.65);
    const shake=ring*1.2*sin(a*48)+swing*sin(a*30);
    const cx=round(93+1.7*sin(drift)+shake), base=round(1.1+1.1*sin(3*drift));
    const aperture=cos(swing*PI/2);
    dome(g,cx,base-round(up*29),f.hh);
    booth(g,cx,base,f.mm,aperture);
    const h=23+base+5*ring;
    g.line(cx-30,base+24,cx-32,h).circle(cx-35,h,3);
    const px=30+1.75*sin(TAU*t/5)+1.4*sin(3*drift);
    const py=33+base+sin(TAU*t/2)+1.8*pull;
    g.line(cx-28,base+50,14,py+19).line(cx-28,base+51,14,py+20);
    g.circle(12,py+19,2);
    const x=px+(cx-62-px)*pull+lift*(cx-px-10), y=py-1.3*lift;
    // A telescoping coil connects the perch to the bird's feet as it
    // shoots out and back. Four coils are still visible at rest.
    const p=x-1, q=Math.min(55,y+18+lift*3);
    for(let i=0;i<4;i++) {
      const b=18+i*(p-18)/4, c=18+(i+1)*(p-18)/4;
      g.line(b,q+4,c,q+8).line(c,q+8,c+1,q+4);
    }
    g.hline(p-1,q+3,7).line(p+5,q+3,p+5,q);
    for(let i=0;i<2;i++) {
      // Quavers wander up the left side of the cabinet. The jet of
      // small sparks marks the escapement letting go on the hour.
      const age=((t+2.5*i)%5)/5;
      const u=round(11+5*sin(PI*age*3)+23*lift);
      const v=round(32-40*age);
      const size=progress(age,0,.13)*(1-progress(age,.7,.95));
      const d=round(7*size);
      g.fillEllipse(u,v,3*size,2*size).vline(u+2,v-d,d);
      if(d>2)g.line(u+2,v-d,u+2+d*.45,v-d+2);
    }
    if(lift>0){
      for(let i=0;i<7;i++){
        const angle=TAU*(i/7+t/3);
        const r=20+lift*16;
        const u=x+r*cos(angle), v=y+.7*r*sin(angle);
        g.line(u,v,u+lift*5*cos(angle),v+lift*5*sin(angle));
      }
    }
    const voice=Math.max(0,sin(TAU*t*3))*(1-pull);
    canary(g,x,y,t,voice,lift*(.5+.5*sin(15*PI*t)),pull,lift);
    oled.contrast(133-107*night);
  }
};
