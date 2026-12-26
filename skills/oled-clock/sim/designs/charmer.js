// Spectacle Dance. The two spectacles on the cobra's hood tell the hour.
// A pair of coils at the end of her tail play the minutes.
import { ease, progress } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const { PI, sin, cos, sqrt, max, min } = Math;

// Trace each number with one unbroken length of snake. Two coordinates
// mean a line, four imply a quadratic with the control point first.
// Every coil starts low so its root can grow naturally out of the basket.
const script = [
  [[6,24],[2,22,2,14],[2,3,10,3],[18,3,18,14],[18,25,10,25],[7,25,5,23]],
  [[3,25],[17,25],[11,25],[11,3],[10,2,3,9]],
  [[17,25],[3,25],[3,21,10,16],[18,11,17,7],[16,2,10,3],[4,3,3,9]],
  [[3,22],[5,25,10,25],[17,25,17,19],[17,14,7,14],[16,13,16,8],[16,3,10,3],[5,3,3,6]],
  [[13,25],[13,8],[13,18],[2,18],[8,3]],
  [[3,22],[6,26,12,25],[17,24,17,18],[17,10,4,13],[5,3],[17,3]],
  [[4,22],[9,28,15,23],[20,18,15,14],[10,10,3,16],[3,23,6,24],[2,22,3,14],[4,4,15,3]],
  [[7,25],[6,16,17,4],[16,3,3,3],[3,8]],
  [[6,24],[2,23,2,19],[2,15,10,13],[17,11,17,7],[17,3,10,3],[3,3,3,7],[3,11,10,13],[18,15,18,20],[18,25,10,25],[6,25,4,23]],
  [[5,25],[17,24,17,12],[17,3,10,3],[3,3,3,10],[3,16,10,16],[17,16,17,10]],
];

// Equal arc-length samples let a short 1 and a long 8 unwind to exactly
// the same low wave at the minute boundary without storing a frame.
const N=78;
const coils=script.map(path=>{
  let [x,y]=path[0], length=0;
  const points=[[x,y,0]];
  for(const curve of path.slice(1)){
    const a=x,b=y;
    for(let k=1;k<=16;k++){
      const t=k/16,u=1-t;
      x=curve.length===2 ? a*u+curve[0]*t : a*u*u+2*u*t*curve[0]+t*t*curve[2];
      y=curve.length===2 ? b*u+curve[1]*t : b*u*u+2*u*t*curve[1]+t*t*curve[3];
      const prev=points[points.length-1];
      length+=Math.hypot(x-prev[0],y-prev[1]);
      points.push([x,y,length]);
    }
  }
  let j=1;
  return Array.from({length:N+1},(_,i)=>{
    const s=length*i/N;
    while(j<points.length-1 && points[j][2]<s)j++;
    const a=points[j-1],b=points[j],u=(s-a[2])/(b[2]-a[2]);
    return [a[0]+u*(b[0]-a[0])-10,a[1]+u*(b[1]-a[1])-14];
  });
});

function disc(g,x,y,r,c=1) {
  const [x0,y0,w,h]=g.clipRect;
  for(let j=max(y0,Math.ceil(y-r-.5));j<=y+r-.5 && j<y0+h;j++){
    const d=sqrt(max(0,r*r-(j+.5-y)**2));
    const left=max(x0,Math.ceil(x-d-.5)),right=min(x0+w,Math.floor(x+d-.5)+1);
    if(left<right)g.buf.fill(c,j*g.width+left,j*g.width+right);
  }
}

function coil(g,d,p,size,c,scales=false) {
  const line=coils[d];
  for(let i=0;i<=N;i++){
    const tip=progress(i,N-12,N);
    const w=2.36-.12*cos(i*.17)-.75*tip;
    disc(g,...p(...line[i],i/N),size*w,c);
  }
  if(scales) for(let i=10;i<=N-7;i+=15){
    const [x,y]=p(...line[i],i/N), [u,v]=p(...line[i+1],(i+1)/N);
    const len=Math.hypot(u-x,v-y)||1;
    const px=(v-y)*1.35/len,py=(x-u)*1.35/len;
    g.line(x+.8*px-.5,y+.8*py-.5,x+px+py-.5,y+py-px-.5,1-c);
  }
}

function thread(g,pts,w=1,c=1){
  for(let i=1;i<pts.length;i++) {
    if(w===1)g.line(...pts[i-1],...pts[i],c);
    else g.thickLine(...pts[i-1],...pts[i],w,c);
  }
}

// Two overlapping turns, connected behind by the low sweep of the tail.
// Relax the tension and both turns slide out into a single flicking line.
function tail(g,mm,x,y,t,open) {
  const wave=s=>[x+60+30*s,y+51-4*sin(4.2*t+s*4.5)];
  const sway=sin(2.2*t);
  const p=(j,u,v,i)=>{
    const [wx,wy]=wave(i+j);
    const cx=x+83+27*j+u+.08*v*sway+1.3*sin(3*t-j);
    const cy=y+39.5+v+1.3*sin(2.4*t-2*j)+.04*u*sway;
    return [wx+open*(cx-wx),wy+open*(cy-wy)];
  };
  const base=u=>y+49.5+8.9*sin(u*2.35)+1.35*sin(5*u-3*t);
  for(let i=0;i<=77 && open>.06;i++) {
    const u=i/77;
    disc(g,x+58+56*u,base(u),1.8*open);
  }
  for(let j=0;j<2;j++){
    const root=p(j,...coils[mm[j]][0],0);
    if(open>.25)g.thickLine(...root,root[0],base((root[0]-x-58)/56),3.5*open);
    coil(g,mm[j],(u,v,i)=>p(j,u,v,i),1,1,true);
  }
}

function basket(g,x,y) {
  const p=(u,v)=>[x+u,y+v];
  const edge=(points,w=1,c=1)=>thread(g,points.map(q=>p(...q)),w,c);
  const bowl=[[-27,0],[-29,4],[-25,12],[-20,16],[20,16],[25,12],[29,4],[27,0],[-27,0]];
  fill(g,bowl.map(q=>p(...q)),0);
  edge(bowl,1.65);
  edge([[-25,4],[25,4]]);
  edge([[-22,12],[22,12]]);
  for(let j=-2;j<=2;j++){
    const a=j*9;
    fill(g,[p(a-4,8),p(a,5),p(a+4,8),p(a,11)]);
    g.hline(x+a-1,y+8,3,0);
  }
  for(let i=-18;i<=18;i+=4)g.line(...p(i-1,15),...p(i+1,13));
  g.fillRoundRect(x-26,y-2.5,52,4,1.95);
  for(let i=-22;i<=23;i+=4)g.line(...p(i,-2),...p(i+1,0),0);
}

function cobra(g,hh,x,y,t,flare,duck) {
  const cx=x+2.3*sin(t*2.1)+1.3*sin(1.23*t);
  const cy=y+20.3+1.6*cos(t*2.8)+47*duck;
  const turn=.065*sin(t*2.1);
  const spread=.993+.095*flare-.2*duck;
  const p=(u,v)=>[cx+u*spread-turn*v,cy+v+u*turn];
  const polygon=(points,c=1)=>fill(g,points.map(q=>p(...q)),c);
  const edge=(points,w=1,c=1)=>thread(g,points.map(q=>p(...q)),w,c);
  const lobe=[[0,-16],[12,-16],[23,-14],[29,-9],[31,0],[30,9],[26,15],[16,20],[8,25],[8,32]];
  const outline=[...lobe,...lobe.slice().reverse().map(([a,b])=>[-a,b])];
  polygon(outline);
  polygon(outline.map(([a,b])=>[a*.934,b*.905]),0);
  for(const s of [-1,1]) {
    const centre=17.2*s;
    polygon([[8,-9],[14,-12],[21,-11],[27,-7],[27.5,5],[25,12],[18,15.8],[9,14],[7.6,10]].map(([a,b])=>[s*a,b]));
    coil(g,hh[s===-1?0:1],(a,b)=>p(centre+.72*a,2+.772*b),.755*spread,0);
    edge([[s*9,16],[s*14,19],[s*9,22]]);
  }
  for(let j=0;j<4;j++)edge([[-6,12+j*4],[0,14+j*4],[6,12+j*4]],1.6);

  // Little diamond crown, heavy lids and two shiny vertical pupils.
  const head=[[-9,-14],[-6,-18],[6,-18],[9,-14],[9,-8],[6,-4],[4,-1],[-4,-1],[-6,-4],[-9,-8],[-9,-14]];
  edge(head,4.5,0);
  polygon(head,0);
  edge(head,1.5);
  polygon([[0,-16],[2,-13],[0,-11],[-2,-13]]);
  for(const s of [-1,1]) {
    const eye=p(5*s,-10);
    if(cos(t*1.5)>.989)edge([[3*s,-10],[7*s,-11]],1.7);
    else{
      disc(g,...eye,3.2);
      g.vline(eye[0],eye[1]-2,5,0);
      edge([[2*s,-11],[8*s,-14]],1.9,0);
    }
    g.pixel(...p(1.9*s,-5));
    g.line(...p(2*s,-2),...p(5*s,-4));
    polygon([[s*2,-1],[s*4,-1],[s*3,2]]);
  }
  const flick=progress(sin(t*4),-.8,.6);
  const tongue=[2.3*sin(t*16)*flick,2+7*flick];
  edge([[0,-1],[0,3],tongue]);
  if(flick>.1) for(const s of [-1,1])edge([tongue,[tongue[0]+s*2,tongue[1]+2*flick]]);
}

// When the basket rattles, a little run of notes rises on the downbeat.
function flourish(g,x,y,d){
  for(let j=0;j<8;j++){
    const u=progress(d,-.58+.09*j,.13+.09*j);
    const size=sin(PI*u);
    if(size<.09)continue;
    const a=x+(j%2?1:-1)*(6+39*u)+5*sin(j);
    const b=y-40*ease.outQuad(u)+3*cos(3*j);
    if(j%3===0){
      const r=size*3;
      g.line(a-r,b,a+r,b).line(a,b-r,a,b+r);
    }else{
      disc(g,a,b,2*size);
      g.line(a+1,b,a+1,b-6*size);
      g.line(a+1,b-6*size,a+3*size,b-4*size);
    }
  }
}

function pungi(g,x,y,t,flare) {
  const k=.067*sin(3*t)+flare*.14;
  const p=(u,v)=>[x+u*cos(k)-v*sin(k),y+u*sin(k)+v*cos(k)];
  for(let n=0;n<2;n++){
    g.thickLine(...p(-4,n*4),...p(-24+n*4,5.5+n*4),2.85);
    for(let i=0;i<4;i++)g.pixel(...p(-10-i*3+n*4,1.5+.86*i+n*4),0);
  }
  g.thickLine(...p(3,-2),...p(11,-5),3);
  disc(g,x,y,7,0);disc(g,x,y,6);disc(g,x,y,4.4,0);
  thread(g,[p(-3,-1),p(-1,-3),p(1,-3)]);
  for(let i=0;i<2;i++){
    const u=(.71*t+i*.5)%1;
    const a=x-25-15*u,b=y+9-9*u+2*sin(u*6);
    const size=sin(PI*u);
    disc(g,a,b,1.8*size);
    g.vline(a+1,b-6*size,6*size);
    if(size>.4)g.line(a+1,b-6*size,a+3,b-4*size);
  }
}

export default {
  name: 'Spectacle Dance',
  blurb: 'Read the hour across the two spots on her hood and the minutes in her coils. The piper coaxes her tail straight every minute and calls her out of the basket on the hour.',
  module: '096-128x64', colour: 'yellow', bus: 'spi10', fps: 60, driver: 'full',

  frame(g,{date,fields:f,night,oled}){
    oled.contrast(137-99*night);
    const t=date.getTime()*.001;
    const d=f.sec>30?f.sec-60:f.sec;
    const big=f.m===(d<0?59:0);
    const flare=big?sin(PI*progress(d,-1.38,1.38))**2:0;
    const duck=big?(d<0?ease.inOutQuad(progress(d,-.78,-.05)):1-ease.outBack(progress(d,.02,1.02))*.35-ease.outCubic(progress(d,.02,.69))*.65):0;
    const open=d<0?1-ease.inOutQuad(progress(d,-.88,-.04)):ease.outBack(progress(d,.04,.98));
    const x=1.2*sin(.94*t),y=1.25*sin(1.6*t);
    tail(g,f.mm,x,y,t,open);
    pungi(g,113+x,9.6+.78*y,t,flare);
    if (big)flourish(g,x+35,y+42,d);
    const rim=45+y+.91*sin(.83*t)+.9*flare*sin(45*t);
    g.clip(0,0,128,rim);
    cobra(g,f.hh,x+35,y+1,t,flare,duck);
    g.unclip();
    basket(g,x+35+.9*cos(.92*t),rim);
  },
};
