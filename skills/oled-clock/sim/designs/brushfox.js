// A white fox paints with both faces of its tail. Ink on the moon above
// belongs to the hour, and the hairline streaks below belong to the minute.
import { Gfx, ease, progress } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const {sin,cos,round,PI}=Math, TAU=PI*2;

// Paths of [x,y,spread] knots. The sloping fan of the tip cuts a very
// narrow edge across the grain and a broad one on the plunge. A springy
// exit, often past the start of the line, leaves a noticeably split end.
const script=[
  [[18,8,.2, 15,3,2.2, 8,7,3.4, 4,17,3, 5,25,2, 12,26,1.2, 20,17,2.7, 21,8,3.5, 16,4,2, 11,8,.1]],
  [[2,12,.2, 9,8,2.4, 16,3,3.3, 13,14,3.2, 9,26,1.3],
   [3,27,.2, 8,25,1.8, 15,24,2.9, 22,25,.25]],
  [[3,12,.2, 5,7,2.7, 14,3,2, 20,7,3.1, 17,14,2.9, 3,25,1.5, 12,24,2.8, 21,25,1.5, 25,22,.1]],
  [[2,9,.1, 9,5,2.6, 18,3,2.2, 20,6,3, 9,15,1.5, 16,14,2.3, 20,19,3.3, 12,26,2.4, 4,26,1.5, 2,21,.15]],
  [[11,1,.2, 8,6,2.7, 3,18,1.75, 14,17,1.35, 22,17,2.15, 25,14,.1],
   [22,3,.2, 17,10,2.25, 13,23,3, 11,29,.1]],
  [[4,6,.1, 11,4,2.8, 19,4,1.9, 24,1,.2],
   [9,5,.3, 6,12,2.1, 5,15,1.5, 14,12,1.8, 20,16,3.5, 16,24,3, 7,27,2, 2,23,.1]],
  [[22,3,.2, 18,3,2.1, 8,11,3.6, 4,22,2.6, 9,27,1.7, 18,24,2.7, 20,17,3.3, 14,14,1.75, 7,19,.25]],
  [[1,11,.2, 4,5,2.5, 13,5,1.9, 21,3,3.3, 15,12,2.6, 8,24,3.3, 8,29,.1]],
  [[17,5,.1, 11,3,1.8, 6,8,3.3, 14,15,3.1, 19,21,2.7, 12,27,1.7, 4,25,2, 6,18,2.6, 17,11,1.4, 21,5,2.3, 16,2,.35]],
  [[19,8,.25, 15,3,2.5, 7,6,3, 4,13,3.2, 9,17,1.9, 17,13,1, 21,6,2.6, 17,18,3.5, 8,27,2.5, 3,27,.1]],
];

const streaks=[
  [3,19,4,12,8,8], [9,23,11,15,14,10],
  [15,17,19,12,21,8],[11,26,17,23,20,20],
  [13,24,15,18,16,15],[19,17,19,22,14,25],
  [3,20,5,14,9,9],[8,24,11,18,16,11],
  [9,11,13,14,16,16],[18,15,16,21,10,25],
];
const ink=script.map((paths,d)=>{
  const stamp=new Gfx(52,60);
  for(const path of paths) {
    for(let k=0;k<path.length-3;k+=3) {
      for(let i=0;i<32;i++) {
        const t=i/32;
        const point=n=>{
          const a=path[Math.max(0,k-3)+n], b=path[k+n];
          const c=path[k+n+3], d=path[Math.min(k+6,path.length-3)+n];
          return 2*b+t*((c-a)+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
        };
        const x=point(0), y=point(1), r=point(2);
        for(let j=-6;j<=6;j++) {
          const h=r*j/6;
          stamp.fillCircle(x+h*.79,y-h*.65,.275*r+.35);
        }
      }
    }
  }
  // Put the dry streak into the fast-moving nib, tapering towards
  // either end so even the smaller lettering stays joined.
  const [x,y,u,v,z,w]=streaks[d];
  if(d!==4)fill(stamp,[[2*x,2*y],[2*u-1,2*v],[2*z,2*w],[2*u+1,2*v]],0);
  return stamp;
});

function digit(g,d,x,y,s,c=1,pull=0) {
  const brush=ink[d];
  const w=round(26*s*(1-pull)), h=round(30*s*(1-pull*.76));
  for(let j=0;j<h;j++)
    for(let i=0;i<w;i++)
      if(brush.get((i+.5)*52/w,(j+.5)*60/h)) g.pixel(x-w/2+i+pull*(h-j)*.64,y-h/2+j,c);
}

// Fill the bristled contours a line at a time. Each tooth is painted in
// silhouette first. Reverse cuts add the ear fur and the marks of the mask.
function contour(g,c,dx,dy,...path) {
  const points=[];
  for(let i=0;i<path.length;i+=2)points.push([path[i]+dx,path[i+1]+dy]);
  fill(g,points,c);
}

function fox(g,t,dx,dy,sweep,hour) {
  const twitch=Math.max(0,sin(TAU*t/4))**10;
  const nose=sin(TAU*t/3);
  const tilt=2*twitch-sweep*3;
  const px=round(dx+1.6*sin(TAU*t/6)-2*sweep);
  const py=round(1+.7*dy+.68*nose+1.6*sweep-(hour?1.95*sweep:0));
  const fur=(...p)=>contour(g,1,px,py,...p);
  const cut=(...p)=>contour(g,0,px,py,...p);

  // A haunch and a white chest just above the dark curve of the tail.
  fur(100,18,115,25,112,26,122,33,117,31,124,43,123,51,119,55,
    115,44,109,39,107,48,102,55,90,53,84,48,83,40,77,35,86,37);
  cut(94,36,111,31,117,34,122,49,117,41,112,39,104,52,106,42,99,46);
  cut(80,39,90,43,97,40,91,49);
  cut(90,52,98,44,96,50,102,46,99,54);
  // One ear cups forward. The other twists back before the pounce.
  fur(75,21,72,4+tilt,86,14,98,12,116+tilt,2,111,19,116,23,111,22,
    119,26,112,26,117,29,108,29,112,32,103,32,94,37,85,43,81,36,73,32,
    76,30,68,29,74,26,69,24);
  cut(76,19,74,8+tilt,84,16,79,14,80,18,77,15);
  cut(101,15,113+tilt,6,108,20,107,16,105,18,105,15);
  cut(73,22,83,17,88,16,86,19,94,14,103,17,109,22,114,24,102,25,
    93,30,88,37,85,40,81,29,75,25);
  cut(70,28,78,27,81,31,72,29);
  cut(97,31,101,27,111,25,107,28,115,27,105,31,108,28);
  const blink=(t%5>4.35&&t%5<4.54)||sweep>.9;
  const lid=blink?.1:1;
  fur(76,21,84,24,84,25+2*lid,80,24+lid);
  fur(90,26,96,22,104,20,98,24+lid,93,26+lid,90,27+lid);
  if(!blink)g.line(95+px,23+py,94+px,26+py,0);
  fur(84,32,85,28,87,33,87,30,89,35,85,38);
  cut(82,35,89,35,87,39,84,39);
  g.pixel(px+85,py+35);
  for(let i=0;i<2;i++) {
    g.line(px+78,py+32+i,px+67,py+31+i*4);
    g.line(px+99,py+32+i,px+120,py+31+i*5);
  }
}

function tail(g,t,dx,dy,sweep) {
  const knot=TAU*t/3;
  const ax=10+dx+2*sin(knot)+77*sweep;
  const ay=39+dy+3*cos(knot)-14*sweep;
  // One cubic for the pale tip and a second, broader one for the brush.
  const p=[
    [ax,ay,.35],[ax-13,59+dy-20*sweep,1.7],
    [ax+5,61-18*sweep,2.1],[ax+21-11*sweep,61-13*sweep,1.3],
    [73+26*sweep,62-7*sweep,.25],[96+15*sweep,61,9],[116+dx,49+dy,6]
  ];
  for(let i=0;i<2;i++) {
    for(let j=0;j<=80;j++) {
      const h=j/80, b=1-h, k=3*i;
      const q=c=>b**3*p[k][c]+3*h*b*b*p[k+1][c]+3*h*h*b*p[k+2][c]+h**3*p[k+3][c];
      const x=q(0), y=q(1)+.9*sin(TAU*t/3+h*PI+i*PI);
      const width=q(2)*(1+.1*sin(2*PI*h+knot));
      g.fillCircle(x,y,width);
      if(i===1&&h>.38) g.pixel(x,y-width*.4,0);
    }
  }
  contour(g,0,dx,dy,73,59,93,58,112,50,104,56,90,60);
  contour(g,0,dx,dy,87,63,113,55,107,59,93,63);
}

export default {
  name:'Fox in the Ink',
  blurb:'Read the hour in the moon and the minutes in the white fox’s brushwork. A flick of its tail draws the next minute and a great sweep takes the moon with it on the hour.',
  module:'096-128x64', colour:'white', bus:'spi10', fps:60, driver:'full',
  frame(g,{fields:f,night,oled}){
    const t=f.sec, a=t>30?t-60:t;
    const hour=a<0?f.m===59:f.m===0;
    const drift=TAU*((f.minuteKey%20)+t/60)/20;
    const dx=round(1.75*sin(drift*3)), dy=round(.9*cos(drift*4));
    const wind=TAU*t/6;
    const sweep=ease.inOutQuad(progress(a,-1,-.08))-ease.inOutQuad(progress(a,.08,1.15));
    const eclipse=hour?ease.inOutQuad(progress(a,-1.3,-.1))-ease.inOutQuad(progress(a,.12,1.48)):0;
    const moonX=32+2.25*sin(drift)+1.25*cos(wind), moonY=17+dy;
    const r=27.5;
    // The hill is itself the top edge of the white brush stroke.
    for(let i=0;i<68;i++) {
      const x=i-moonX, h=Math.sqrt(Math.max(0,r*r-x*x));
      if(h<=0)continue;
      const y0=moonY-h, y1=Math.min(moonY+h,30-.006*x*x+.62*sin(i*.137+wind));
      g.vline(i,round(y0),round(y1)-round(y0));
    }
    // Calligraphic cloud gaps shift with the wind. A tiny star above
    // the nose balances the white tips of the ears.
    for(const side of [-1,1]){
      const length=3+1.5*cos(2*wind+side);
      const offset=side>0?0:4;
      for(let i=0;i<2;i++){
        const y=moonY+4*i+offset;
        const u=round(moonX+side*(27-length+2*i));
        g.line(u,y,u+side*8,y-1,0);
        g.line(u+side*3,y+2,u+side*8,y+1);
      }
    }
    for(let j=0;j<2;j++) {
      digit(g,+f.hh[j],moonX+(j-.5)*22.8,15.5+.45*dy,.775,0);
      const peel=ease.inOutQuad(progress(sweep,.04+j*.31,.42+j*.31));
      digit(g,+f.mm[j],27+25*j+dx+6*peel,45.8+.43*sin(wind+j)+2*peel,.82,1,peel);
    }
    if(eclipse>0){
      // A second strand loops over the disk. Its dark belly covers both
      // hour glyphs before zero and leaves only a bright crescent.
      const mask=moonX+60-58*eclipse;
      g.clip(0,0,70,32).fillCircle(mask,moonY,r+.15,0).unclip();
      const a=PI*eclipse;
      g.arc(moonX,moonY,26,26+3.2*eclipse,-1.74-a*.39,-1.74+a*.39);
      g.arc(moonX+1,moonY,24,24+1.1*eclipse,-1.54-a*.27,-1.54+a*.28);
      // The outswing is much longer at the hour. A broad silk curl
      // reaches under the moon before breaking into drops.
      const arc=ease.inOutQuad(progress(sweep,.48,.96));
      for(let i=0;arc>0&&i<60;i++) {
        const u=i/60;
        const x=78-57*sin(PI*arc*u*.62), y=46+7*sin(PI*u)-16*arc*u;
        g.fillCircle(x,y,arc*2.55*sin(PI*u));
      }
    }
    if(sweep>0){
      for(let i=0;i<11;i++){
        const age=progress(a,-.61+i*.045,.39+i*.043);
        if(age<=0||age>=1)continue;
        const u=13+5*i+7*sin(PI*age), v=46+12*age-(10+(i*13%23))*sin(PI*age);
        const r=(1+(.5*i)%2)*sin(PI*age);
        g.fillEllipse(u,v,r*.7,r);
      }
    }
    const starX=65+dx, starY=8+dy;
    const flare=1.3+.9*sin(wind*2);
    g.line(starX-flare,starY,starX+flare,starY);
    g.line(starX,starY-flare*1.65,starX,starY+flare*1.65);
    fox(g,t,dx,dy,sweep,hour);
    tail(g,t,dx,dy,sweep);
    oled.contrast(116-93*night);
  }
};
