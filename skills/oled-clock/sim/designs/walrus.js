// The ice is a rolling prism. Its two broad faces meet edge-on at :00.
// The walrus feeds in the other direction, pulling the fish up between
// his tusks, then dipping for another. Only the current catch can show.
import { ease, progress } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const { sin, cos, PI, round, abs } = Math;

// The dome covers almost half the display. Fill horizontal chords,
// keeping the same pixel-centre convention as the smaller features.
function oval(g,cx,cy,rx,ry,c=1) {
  for(let y=Math.max(0,Math.ceil(cy-ry-.5));y<=cy+ry-.5 && y<64;y++){
    const w=rx*Math.sqrt(1-((y+.5-cy)/ry)**2);
    const left=Math.max(0,Math.ceil(cx-w-.5));
    const right=Math.min(128,Math.floor(cx+w-.5)+1);
    g.buf.fill(c,128*y+left,128*y+right);
  }
}

// Cleave the ice along its grain. Closed counters double as little
// floating floes inside the fish when the same cuts are made in reverse.
const cuts = [
  [[0,4, 5,0, 13,0, 16,4, 16,18, 11,22, 3,22, 0,18],
   [5,5, 8,4, 11,4, 11,17, 8,18, 5,18]],
  [[1,5, 8,0, 11,0, 11,18, 16,18, 14,22, 1,22, 1,18, 6,18, 6,6, 1,9]],
  [[0,4, 5,0, 13,0, 16,4, 16,10, 5,18, 16,18, 14,22, 0,22, 0,16, 11,8, 11,4, 7,4, 5,6, 5,8, 0,8]],
  [[0,4, 5,0, 13,0, 16,4, 16,9, 13,11, 16,13, 16,18, 11,22, 3,22, 0,18, 0,15, 5,15, 5,18, 9,18, 11,16, 11,14, 9,13, 5,13, 6,9, 9,9, 11,7, 11,4, 7,4, 5,6, 0,6]],
  [[8,0, 14,0, 14,13, 17,13, 16,17, 14,17, 14,22, 9,22, 9,17, 0,17, 0,12],
   [4,13, 9,5, 9,13]],
  [[1,0, 16,0, 14,4, 6,4, 6,8, 13,8, 16,12, 16,18, 11,22, 3,22, 0,18, 0,15, 5,15, 5,18, 9,18, 11,16, 11,12, 1,12]],
  [[0,7, 8,0, 15,0, 13,4, 10,4, 5,8, 5,9, 9,8, 13,8, 16,12, 16,18, 11,22, 3,22, 0,18],
   [5,13, 8,12, 11,12, 11,16, 9,18, 5,18]],
  [[0,0, 16,0, 16,5, 9,17, 8,22, 3,22, 4,16, 11,4, 5,4, 5,7, 0,7]],
  [[0,4, 5,0, 13,0, 16,4, 16,9, 13,11, 16,13, 16,18, 11,22, 3,22, 0,18, 0,13, 3,11, 0,9],
   [5,5, 7,4, 11,4, 11,8, 9,9, 5,9], [5,14, 7,13, 11,13, 11,17, 9,18, 5,18]],
  [[0,4, 5,0, 13,0, 16,4, 16,15, 8,22, 1,22, 3,18, 6,18, 11,14, 11,13, 7,14, 3,14, 0,10],
   [5,6, 7,4, 11,4, 11,9, 8,10, 5,10]],
];

function engrave(g, digit, transform, c) {
  cuts[digit].forEach((path,i) => {
    const points = [];
    for (let j = 0; j < path.length; j += 2) points.push(transform(path[j]-8,path[j+1]-11));
    fill(g,points, i ? 1-c : c);
  });
}

// A little line of wavelets across the open water and the ice's reflection.
function water(g,t,y0) {
  for (let j=0;j<4;j++) {
    let y = y0+5*j;
    for (let i=0;i<131;i++) {
      y = y0+5*j + 1.1*sin(i*.24+t*2+j*1.3) + .5*cos(i*.47-t*3);
      if (j===0 || sin(i*.29+t*2-j*3)>.25) g.pixel(i,y);
    }
  }
}

function ice(g,hh,t,turn,big,waterY) {
  const roll = big ? ease.inOutQuad(progress(turn,-.92,.92)) * PI : 0;
  const h=abs(cos(roll)), depth = sin(roll);
  const arc=6*depth;
  const x=round(24 + 1.45*sin(1.05*t) - 1.5*depth);
  const y=round(waterY-15 - arc + 1.6*sin(2.3*t));
  const lean=.045*sin(t*1.4) + .13*depth;
  // The downward slope stays on the current face as the hidden one rolls in.
  const pt=(a,b)=>[x+a,y+b*h + a*lean + (turn<0 ? -3:3)*depth];
  const points=[[-21,-12],[-17,-16],[-6,-16],[-3,-15],[1,-16],[17,-16],[21,-12],[21,12],[18,15],[-19,15],[-21,11]];
  // During the roll the underside comes into view. Away from the
  // turn the ice always presents the same near edge to the viewer.
  const side = 3 + (turn<0?3:-9)*depth;
  const poly=points.map(([a,b])=>pt(a,b));
  const under=poly.map(([a,b])=>[a,b+side]);
  fill(g,under,0);
  for (let i=0;i<points.length;i++) {
    g.line(...under[i],...under[(i+1)%poly.length]);
    g.line(...under[i],...poly[i]);
  }
  fill(g,poly,0);
  for (let i=0;i<poly.length;i++) g.line(...poly[i],...poly[(i+1)%poly.length]);
  if (h>.09) {
    for(let j=0;j<2;j++) engrave(g,hh[j],(u,v)=>pt(.93*u+(2*j-1)*9,v*.95),1);
    // Lip of snow, with two short icicles hanging over the front.
    fill(g,[[-20,-11],[-14,-17],[-6,-17],[-4,-16],[3,-16],[6,-18],[13,-17],[18,-14],[14,-13],[-11,-13]].map(p=>pt(...p)));
    g.line(...pt(-19,-12),...pt(-19,-7)).line(...pt(-18,-14),...pt(-18,-10));
    g.line(...pt(16,-15),...pt(19,-12));
    g.line(...pt(0,14),...pt(-1,11));
  }
  for (let j=3;j<13;j++) {
    const shift=3*sin(t*4+j);
    for(let i=-20;i<20;i++) if(sin(.38*i+j+t*2)>.1 && g.get(x+i,y+15-j))g.pixel(x+i+shift,waterY+j*1.5);
  }
}

function herring(g,time,t,cx,cy,scale,tilt) {
  if (scale<.03) return;
  const p=(x,y)=>[cx+x*scale,cy+(y+tilt*x)*scale];
  const poly=(pts,c=1)=>fill(g,pts.map(pt=>p(...pt)),c);
  // The fish flexes its forked tail, trying to beat a retreat.
  const beat=3.8*sin(12*t);
  poly([[-25,beat-12],[-19,-3],[-18,-8],[-14,-12],[-14,-16],[13,-12],[19,-9],[24,-4],[24,4],[18,10],[11,13],[-14,15],[-18,10],[-19,3],[-25,beat+12]],0);
  poly([[-15,0],[-23,beat-10],[-23,beat-4],[-21,beat],[-23,beat+4],[-23,beat+10]]);
  poly([[-11,-9],[-13,-14],[-7,-13],[-5,-14],[4,-10]]);
  poly([[-9,8],[-12,13],[-5,12],[4,9]]);
  poly([[-19,0],[-17,-7],[-13,-10],[-4,-10],[10,-10],[16,-9],[20,-5],[22,0],[21,5],[16,9],[10,10],[-6,10],[-14,10],[-17,7]]);
  for(let j=0;j<2;j++) engrave(g,time[j],(x,y)=>p(x*.77+(2*j-1)*7.45, y*.71),0);
  g.fillCircle(...p(17.5,-3.2),1.8*scale,0);
  g.line(...p(18,3),...p(22,2),0);
  g.line(...p(-17,1),...p(-16,-4),0);
}

function whiskers(g,x,y,t,chew) {
  const w = 10.8+chew*1.8;
  const puff=sin(t*3);
  for(const sign of [-1,1]){
    const a = x+sign*(w-1.3), b = y+0.8*puff;
    oval(g,a,b,w+2.3,7,0);
    oval(g,a,b,w,5);
    // Bristle marks run out into the silhouette.
    for(let k=0;k<5;k++) {
      const endX=x+sign*(17+3.8*k);
      const endY=b+8.1-3.25*k+sin(t*3-k*.35);
      g.thickLine(x+sign*(12+k),b+3-k*.9,endX,endY,2.6,0);
      g.line(x+sign*(4+k*2),b+3-k*.9,endX,endY);
    }
    for(const [dx,dy] of [[-1,0],[3,-1],[2,2],[6,1],[-2,3]]) {
      g.pixel(a+sign*dx,b+dy,0);
    }
  }
  g.fillEllipse(x,y-3.3,8.6,5.4,0);
  g.fillEllipse(x,y-4.2,7.4,4.1);
  for(const s of [-1,1]) g.fillEllipse(x+3.7*s,y-3.8,1.65,1.8+chew,0);
}

function walrus(g,x,y,t,turn,flap,chew) {
  // The dome and tucked-in shoulders are open below the water line.
  oval(g,x,y+25,34,25);
  oval(g,x,y+26,32.7,24.2,0);
  oval(g,x,y+40,30,24,0);
  oval(g,x,y+31,37,11,0);
  if (abs(turn)<.67) g.fillEllipse(x,y+34,9,2+2*chew).fillEllipse(x,y+33,8,2+2*chew,0);
  const blink = cos(t*1.77)>.985 || (turn>-.17 && turn<.12);
  for (const s of [-1,1]) {
    const a=x+13.6*s, b=y+13.3+sin(t*2.5+s)*.45;
    const frown = sin(t*1.33+s)*1.2+chew*2.3;
    // Eyebrows and pupils move independently of the head.
    g.thickLine(a-s*4,b-6.3+frown,a+s*3,b-6.8+frown*.4,2);
    if (blink) g.line(a-4,b+1,a,b-1).line(a,b-1,a+4,b+1);
    else {
      g.fillEllipse(a,b,4.5,4.1+chew);
      g.fillCircle(a-s*1.15,b+.65+sin(1.7*t),2.65,0).pixel(a-s*.7,b-.3+sin(1.7*t));
    }
    const pt=(dx,dy)=>[x+s*dx,y+dy];
    // Flippers slap the surface just as the fish comes up.
    const swing = 3*sin(t*3+s) + 11*flap;
    const fin=[[27,37],[32,34],[36,30-swing],[39,31-swing],[39,36-swing],[35,43],[28,47]].map(p=>pt(...p));
    fill(g,fin,0);
    for(let j=0;j<fin.length-1;j++)g.line(...fin[j],...fin[j+1]);
    g.line(...pt(37,34-swing),...pt(34,39-swing*.4));
    // Tusks with a streak of reflected water, curving toward the catch.
    const a1=1.5*sin(t*2)+chew;
    const tooth=[[22,23],[30,20],[31,28],[31,39],[29,48],[24+a1,55],[26,43],[25,32]].map(p=>pt(...p));
    fill(g,tooth);
    g.line(...pt(28,28),...pt(28,37),0).pixel(...pt(28,39),0);
    g.line(...pt(25,10),...pt(28,14));
  }
  whiskers(g,x,y+22.1-chew*2,t,chew);
}

export default {
  name: 'Tusk & Tumble',
  blurb: 'Read the hour on the ice and the minutes in the belly of the fish. A whiskered fisherman gulps down his catch each minute and sends the ice rolling on the hour.',
  module: '096-128x64', colour: 'white', bus: 'spi10', fps: 60, driver: 'full',

  frame(g,{date, fields:f, night, oled}) {
    oled.contrast(146-104*night);
    const t=date.getTime()*.001;
    const turn=f.sec>30 ? f.sec-60 : f.sec;
    const big=f.m===(turn<0?59:0);
    const chew=sin(PI*progress(turn,-.68,.48))**2;
    const flap=sin(PI*progress(turn,-.08,.8))**2;
    const jump=big?sin(PI*progress(turn,-1.2,1.1))**2:0;
    const x=86+2.5*sin(.85*t)+1.3*cos(2.12*t);
    const y=4.7+1.5*sin(1.74*t)+1.2*sin(2.8*t)-1.8*chew + 5*jump;
    const waterY=42+1.9*sin(1.3*t)+1.2*cos(2.5*t);
    // Snow over the floe. Bubbles travel the other way below the surface.
    for(let i=0;i<7;i++) {
      const u=(t*.32+i*.37)%1;
      const bx=4+i*8+3*sin(t*3+i);
      const by=-3+u*27;
      g.pixel(bx,by);
      if(i%3===0) g.line(bx-1,by,bx+1,by).line(bx,by-1,bx,by+1);
      if(i%2) g.circle(bx+3,66-20*u,i===3?2:1);
    }
    water(g,t,waterY);
    ice(g,f.hh,t,turn,big,waterY);

    const swallow=ease.inQuad(progress(turn,-.53,-.02));
    const rise=ease.outBack(progress(turn,.02,.81));
    const scale=turn<0 ? 1-swallow : Math.min(1,rise*1.6);
    const fishY=46.5+.75*(y-4.7)+.9*sin(4.3*t) + (turn<0? -22*swallow : 25*(1-rise));
    walrus(g,x,y,t,turn,flap,chew);
    g.clip(0,y+30,128,64);
    herring(g,f.mm,t,round(x+.4),fishY,scale,.06*sin(6*t));
    g.unclip();
    if (turn>0 && turn<1.15) for(const s of [-1,1]) for(let i=0;i<6;i++){
      const u=progress(turn,.07*i,.8+.07*i);
      if(u>0&&u<1)g.fillCircle(x+s*(26+i*2+10*u),waterY-4*u*(1-u)*(11+i*2+12*big),1.45-u);
    }
  },
};
