// The two-pitch gap on the yellow/blue OLED is the waterline. Golden
// hour ripples above it, silver-blue minute markings on the fish below.
// The markings wrap round its side so they disappear in the roll.
import { Gfx, progress, ease, lerp } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';
const {PI, sin, cos, round, floor, abs} = Math;

// A school of little horizontal flashes. Each 18 x 22 silhouette has
// sharp corners on the upstream side and trailing points downstream.
// Draw the outlines once. Both the broad reflection and the tall
// lettering on the flank are cut along the same waterlines.
const shapes = [
  [[0,8, 4,2, 11,0, 17,2, 18,6, 18,14, 14,20, 7,22, 1,20, 0,16],
   [5,8, 8,5, 13,5, 13,14, 10,17, 5,17]],
  [[0,7, 9,1, 13,0, 13,17, 18,17, 16,21, 0,21, 3,17, 8,17, 8,7, 3,9]],
  [[0,6, 5,1, 14,0, 18,3, 18,8, 14,12, 5,17, 18,17, 15,21, 0,21, 0,16, 4,12, 13,7, 13,4, 8,5, 5,8]],
  [[1,4, 6,1, 15,0, 18,3, 18,7, 14,11, 18,13, 18,17, 13,21, 2,22, 0,18, 11,17, 13,15, 12,13, 4,13, 7,9, 11,9, 13,7, 13,4, 2,6]],
  [[7,1, 12,0, 5,12, 11,12, 11,6, 16,4, 16,12, 18,12, 18,16, 16,16, 16,21, 11,22, 11,16, 0,16, 0,12]],
  [[2,1, 18,0, 16,5, 6,5, 5,9, 14,8, 18,11, 18,16, 14,20, 3,22, 0,18, 11,17, 13,15, 13,12, 0,13]],
  [[17,0, 14,5, 9,5, 5,10, 13,8, 18,10, 18,16, 14,20, 6,22, 0,19, 0,11, 3,5, 9,1],
   [5,14, 8,12, 13,12, 13,15, 10,17, 5,17]],
  [[1,1, 18,0, 18,5, 12,13, 8,21, 2,22, 7,12, 13,5, 0,6]],
  [[0,5, 4,1, 13,0, 17,2, 18,6, 15,10, 18,13, 17,18, 13,21, 4,22, 0,19, 0,15, 3,11, 0,9],
   [5,6, 8,4, 13,4, 13,7, 10,9, 5,9], [5,15, 8,13, 13,13, 13,16, 10,18, 5,18]],
  [[0,6, 4,2, 12,0, 18,3, 18,11, 15,17, 9,21, 1,22, 4,17, 9,17, 13,12, 5,14, 0,12],
   [5,7, 8,5, 13,5, 13,8, 10,10, 5,10]],
];
const glints = shapes.map(outlines=>{
  const die=new Gfx(18,22);
  outlines.forEach((path,hole)=>{
    const pts=[];
    for(let i=0;i<path.length;i+=2) pts.push([path[i],path[i+1]]);
    fill(die,pts,!hole);
  });
  return die;
});

function flash(g,n,x,y,h,phase,ripple,halo=false) {
  const die=glints[n];
  for(let pass=halo?0:1;pass<=1;pass++) for(let j=0;j<h;j++){
    const q=(j+.5)/h, v=floor(q*22);
    const slide=round((.5-q)*3.7+ripple*sin(j*1.27+phase));
    for(let i=0;i<18;i++){
      if(!die.get(i,v)) continue;
      // The short, bright ends travel across the water, too.
      const px=x+i-9+slide;
      const tip=!die.get(i-1,v) && sin(phase+.55*i+.7*v)>.64;
      const trail=!die.get(i+1,v) && cos(phase+.5*i+.6*v)>.84;
      if (!pass) {
        g.hline(px-1,y+j,3,0).pixel(px,y+j-1,0).pixel(px,y+j+1,0);
        continue;
      }
      if(tip && i<4) g.hline(px-2,y+j,2);
      if(trail && i>14) g.pixel(px+1,y+j);
      g.pixel(px,y+j);
    }
  }
}
// A floating lily and a few long glitter paths on either side of the
// hour. The ripples flatten and fan out under the splash.
function surface(g, t, hours, center, wash) {
  const h=round(14*(1-wash));
  g.clip(0,0,128,16);
  for(let i=0;i<17;i++){
    const u=(i*29-t*(5+i%3))%148;
    const x=(u+148)%148-12;
    const y=round(8+5.4*sin(i*7.57)+1.7*sin(.5*i+4*t));
    const w=round(6+5*sin(i*6+t*3));
    if ((x+w<center-26 || x>center+26) && x>23 && x+w<106) g.hline(x,y,w);
  }
  for(let i=0;i<2;i++){
    const x=center+(i?1:-1)*(12+round(21*wash));
    flash(g,hours[i],x,8+round(sin(t*2.7))-(h>>1),h,t*3.2+i,.62);
  }
  const pad=round(12+4*cos(t*.94)), y=round(11+1.65*sin(t*2.06));
  const open=2.2+2*cos(t*1.5);
  for(const s of [-1,1]){
    fill(g,[[pad,y],[pad+s*6,y-2],[pad+s*(5+open),y-6],[pad+s*3,y-5]]);
  }
  fill(g,[[pad,y],[pad-2,y-5],[pad,y-9],[pad+2,y-5]]);
  g.hline(pad-10,y,20).hline(pad-6,y+2,10);
  g.unclip();
}

function filament(g,p,width) {
  let [a,b]=p;
  for(let i=1;i<=16;i++) {
    const u=i/16, v=1-u;
    const x=v**3*p[0]+3*v*v*u*p[2]+3*v*u*u*p[4]+u**3*p[6];
    const y=v**3*p[1]+3*v*v*u*p[3]+3*v*u*u*p[5]+u**3*p[7];
    g.line(a,b,x,y);
    if(i<=width) g.line(a,b+1,x,y+1);
    a=x; b=y;
  }
}

function catfish(g,x,y,t,roll,surge,minute) {
  // A flexible spine. The wave gains amplitude on the way to the tail.
  const spine=u=>y+1.25*sin(t*2.65-u*.06)
    +7*Math.max(0,1-u/87)**2*sin(t*4.4-u*.12)+surge*(.25-u/88)*9;
  const poly=(xy,c=1)=>{
    const pts=[];
    for(let i=0;i<xy.length;i+=2) pts.push([x+xy[i],spine(xy[i])+xy[i+1]]);
    fill(g,pts,c);
  };
  const beat=sin(t*4.4);
  const flap=2*beat+3*roll;
  // A forked, fluted tail. One lobe comes forward while the other recedes.
  poly([22,-3, 16,-5, 8,-13-flap, 2,-16-flap, 4,-6, 8,0, 3,10, 2,15-flap,
    9,13-flap, 17,6, 23,3]);
  poly([4,-13-flap, 7,-6, 17,-1],0);
  poly([4,11-flap, 16,3, 7,6],0);
  poly([9,1, 17,0, 13,2],0);
  // Long dorsal sail and a pair of ventral fins.
  poly([31,-10, 39,-17, 46,-21+flap, 59,-16, 58,-13]);
  poly([32,9, 25,16+flap, 41,15+flap, 51,12]);
  for(let i=0;i<3;i++) g.line(x+34+i*4,spine(34)+10,x+29+i*4,spine(29)+16+flap,0);

  // Set the shape of the cheek and tail root with a few measured
  // cross-sections. The stripe on the underside rolls up and broadens.
  const sections=[[17,4],[22,6],[29,12],[35,15],[49,17],[66,17],[82,16],[91,13],[98,9],[102,5],[103,2]];
  let k=1;
  for(let u=17;u<=103;u++){
    if(u>sections[k][0]) k++;
    const [p,a]=sections[k-1], [q,b]=sections[k];
    const r=lerp(a,b,(u-p)/(q-p)), cy=spine(u);
    const top=round(cy-r), bottom=round(cy+r);
    g.vline(x+u,top,bottom-top+1,0);
    g.vline(x+u,top,round(1.8+.5*cos(u*.17+2*t)+roll));
    g.vline(x+u,bottom-1,2);
    const side=round(cy+r*(.77-1.42*roll));
    const stripe=round((.08+.42*roll)*r);
    const glint=sin(.58*u+2*t)+cos(.14*u+3*t);
    if(glint>-.48 || roll>.22) g.vline(x+u,side,stripe);
    if(u>27 && u<75 && glint>.5) g.pixel(x+u,top+3);
  }
  // The joint of the pectoral fin lies just aft of the gill.
  poly([76,4, 68,17+3*beat, 77,15+3*beat, 83,6]);
  poly([78,7, 70,16+2*beat, 73,15+2*beat],0);
  const eyeX=x+87, eyeY=round(spine(87)-4+roll*4);
  const blink=Math.max(progress(roll,.24,.54),progress(cos(1.5*t),.983,.999));
  const look=sin(t*2.2);
  g.fillCircle(eyeX,eyeY,7.7,0);
  g.fillEllipse(eyeX,eyeY,6.4,Math.max(.1,6.4*(1-blink)));
  g.fillEllipse(eyeX+1.5,eyeY+(-.8+look)*(1-blink),4,Math.max(.1,4*(1-blink)),0);
  g.fillCircle(eyeX+2.6,eyeY-2+look,1.25*(1-blink));
  if(blink>.62) {
    g.line(eyeX-5,eyeY+1,eyeX,eyeY-2).line(eyeX,eyeY-2,eyeX+6,eyeY);
  }
  // A wry upturned mouth and two nostrils.
  const sx=x+100,sy=round(spine(100)), wave=sin(3.22*t);
  g.fillEllipse(sx+1,sy+1,4,3,0);
  g.line(sx-9,sy+3,sx-4,sy+5).line(sx-4,sy+5,sx+3,sy+2);
  g.fillEllipse(sx+1,sy-2,3.7,1.9);
  g.fillCircle(sx-4,sy-5,1.2);
  // The longest barbel streams back over the brow, two more trail
  // down from the chin. Their tips lag the turn of the head.
  filament(g,[sx-3,sy-4, sx-4,sy-22, sx-24,sy-27, sx-33,sy-18+wave*4],4);
  filament(g,[sx,sy+2, sx+18,sy+11+3*wave, sx+19,sy+18, sx-7,sy+18+wave*2],4);
  filament(g,[sx-3,sy+4, sx+5,sy+16, sx-15,sy+23+3*wave, sx-35,sy+17-3*wave],3);
  filament(g,[sx+2,sy-1, sx+8,sy+5, sx+18,sy+6*wave, sx+24,sy+8+wave*2],4);
  filament(g,[sx+2,sy-1, sx+14,sy-6, sx+14,sy-14+wave*3, sx+5,sy-17+wave*3],2);

  const h=round(21*(1-roll));
  for(let i=0;i<2;i++) {
    const u=40+23*i, cy=round(spine(u)-7*roll);
    flash(g,minute[i],x+u,Math.max(17,cy-(h>>1)),h,3.7*t+i,.22,true);
  }
}

function sinker(g,x,y,t){
  const eye=x+2*sin(1.2*t);
  g.line(112+cos(t)*5,-1,eye,y-7);
  g.circle(eye,y-6,1);
  fill(g,[[eye,y-6],[x+4,y],[x+3,y+3],[x,y+5],[x-4,y+3],[x-4,y]]);
  g.fillCircle(x+1,y,1.6,0);
}

export default {
  name:'Whiskers',
  blurb:'Read the hour in the golden ripples, then the minutes in the glints on the catfish. A tug on the line rolls a new minute into view and the hourly splash washes through the reflections.',
  module:'096-128x64', colour:'yellow-blue', bus:'spi10', fps:60,
  frame(g,{date,fields:f,night,oled}) {
    const t=+date/1000, e=f.sec>30?f.sec-60:f.sec;
    const hour=e<0?f.m===59:f.m===0;
    const roll=ease.inOutQuad(progress(abs(e),.61,.03));
    const surge=hour ? sin(PI*progress(e,-.83,.84))**2:0;
    const wash=hour ? ease.inOutQuad(progress(abs(e),.65,.085)):0;
    const tug=sin(PI*progress(e,-1.2,.35))**2;
    const x=round(1.5+2.2*sin(t*1.48)+1.5*cos(t*.52)+5*tug);
    const y=round(40+2*sin(2.22*t)+1.75*cos(t*.69)-3*tug-6*surge);
    const hx=round(57+7*sin(1.15*t)+2*cos(.47*t));
    oled.contrast((140+42*roll)*(1-.81*night));
    surface(g,t,f.hh,hx,wash);
    g.clip(0,16,128,48);
    for(let i=0;i<6;i++){
      const bx=15+i*20+3*sin(1.75*t+i), by=65-(t*(4+i%4)+i*8)%52;
      if(i%2===0) g.circle(bx,by,1); else g.fillCircle(bx,by,1);
    }
    catfish(g,x,y,t,roll,surge,f.mm);
    g.unclip();
    sinker(g,round(115+5*sin(1.35*t)),round(30+4*sin(t*2.2)-12*tug-9*surge),t);
    if(hour) {
      const q=progress(e,-.27,1.25);
      if(q>0 && q<1) for(let i=0;i<25;i++){
        const u=99-55*q*sin(i*2.1);
        const v=18-4*q*(1-q)*(13+9*sin(i*4.1))+16*q*q;
        if(v>17 || u>hx+24 || wash>.86) g.fillEllipse(u,v,1.6*(1-q),2*(1-q));
      }
    }
  },
};
