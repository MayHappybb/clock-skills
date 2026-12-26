// Skyscraper. Lie back in the street and look straight up. The two
// cleaners work the opposite walls of a glass canyon. Their carriages
// gather up the soapy figures on the way up and lay a new coat on the
// way back down. The hour puts both crews to work together.
//
// Two sheets of mirror glass in petrol and violet. Warm apricot sky,
// enamel-yellow machinery, cold white suds. The facade, type and washing
// rig all share the same vanishing point, high above the top of the LCD.

import { sin, cos, mix, TAU, rand, lerp, clamp, progress } from '../js/kit.js';

const navy=0x191636, deep=0x262449, amber=0xffb221, red=0xff5b32;
const white=0xfff9df, foam=0xeeffff, mint=0x7fecf0;
const aa={aa:true};
function smooth(v,a,b) {
  const q=progress(v,a,b);
  return q*q*(3-2*q);
}

// A sign painter's compressed figures. Broad wedge terminals and a
// squared outside edge where the rubber blade has turned. A closed
// bowl has two halves so the receding foam can be cut at any height.
const letters=[
  [[10.5,0, 16,1, 20,5, 21,10, 21,22, 20,27, 16,31, 10.5,32, 10.5,27, 13,26, 14,23, 14,9, 13,6, 10.5,5],
   [10.5,0, 5,1, 1,5, 0,10, 0,22, 1,27, 5,31, 10.5,32, 10.5,27, 8,26, 7,23, 7,9, 8,6, 10.5,5]],
  [[1,7, 8,4, 11,0, 15,0, 15,26, 20,27, 20,32, 1,32, 1,27, 8,26, 8,10, 1,13]],
  [[0,7, 2,3, 6,1, 12,0, 17,1, 20,4, 21,9, 20,14, 16,18, 9,23, 7,26, 15,26, 16,23, 21,23, 21,32, 0,32, 0,27, 3,21, 11,14, 14,10, 14,7, 12,5, 9,5, 7,7, 7,11, 0,11]],
  [[0,1, 20,1, 20,6, 13,13, 18,15, 21,20, 21,25, 18,30, 12,32, 6,32, 1,29, 0,24, 6,22, 8,26, 12,26, 14,24, 14,20, 12,18, 6,18, 6,14, 13,7, 6,7, 5,10, 0,10]],
  [[10,0, 17,0, 7,18, 12,18, 12,10, 18,10, 18,18, 21,18, 21,23, 18,23, 18,32, 11,32, 11,23, 0,23, 0,18]],
  [[2,0, 21,0, 20,6, 8,6, 7,12, 13,11, 18,13, 21,18, 21,25, 17,30, 12,32, 6,32, 2,30, 0,24, 6,22, 8,26, 12,26, 14,24, 14,19, 12,17, 6,17, 0,19]],
  [[18,0, 18,5, 13,6, 9,9, 7,14, 7,23, 8,26, 11,27, 11,32, 5,31, 1,27, 0,20, 1,12, 4,6, 10,2],
   [7,14, 12,12, 17,13, 20,16, 21,21, 20,27, 16,31, 11,32, 11,27, 14,25, 14,19, 12,17, 7,18]],
  [[0,0, 21,0, 21,6, 15,16, 12,26, 12,32, 4,32, 5,25, 9,15, 15,6, 6,6, 5,11, 0,11]],
  [[11,0, 5,1, 1,4, 0,10, 4,15, 0,20, 0,26, 4,31, 11,32, 11,27, 7,25, 7,20, 11,18, 11,13, 7,11, 7,7, 11,5],
   [11,0, 16,1, 20,4, 21,10, 17,15, 21,20, 21,26, 17,31, 11,32, 11,27, 14,25, 14,20, 11,18, 11,13, 14,11, 14,7, 11,5]],
  [[10,0, 16,1, 20,5, 21,12, 20,20, 17,26, 11,30, 3,32, 3,27, 8,26, 12,23, 14,18, 14,9, 13,6, 10,5],
   [14,18, 9,20, 4,19, 1,16, 0,11, 1,5, 5,1, 10,0, 10,5, 7,7, 7,13, 9,15, 14,14]],
].map(parts=>parts.map(p=>{
  const points=[];
  for (let i=0;i<p.length;i+=2) points.push([p[i],p[i+1]]);
  return points;
}));

function clipSoap(points,v) {
  if (v>=32) return points;
  if (v<=0) return [];
  const p=[];
  let [x0,y0]=points[points.length-1];
  for (const [x,y] of points) {
    if ((y0<v)!==(y<v)) p.push([lerp(x0,x,(v-y0)/(y-y0)),v]);
    if (y<v) p.push([x,y]);
    x0=x; y0=y;
  }
  return p;
}

function facade(side,t,lift) {
  const left=side<0, center=80+1.4*sin(TAU*t/12);
  const upper=(left?14:24)+1.5*cos(TAU*t/10);
  const skew=side*(0.23+0.028*sin(TAU*t/15));
  const depth=192+12*cos(TAU*t/15);
  function project(x,y) {
    const scale=1+(y-40)/depth;
    return [center+(side*47+x-27)*scale,y+(x-27)*skew*scale];
  }
  const blade=upper+39-44*lift+1.1*sin(t*TAU/3+side);
  return {side,left,project,lift,upper,blade};
}

function spire(g,t,night,bell) {
  // Looking past the two nearest towers to an older terraced crown.
  const x=Math.round(80+sin(TAU*t/12));
  const fog=mix(0xcd7996,0x495080,night);
  for (let i=0;i<5;i++) {
    const u=x-23+i*10;
    const h=17+Math.round(14*rand(i,91));
    g.fillRect(u,80-h,9,h,fog);
    g.vline(u+7,78-h,h+2,deep);
    for (let y=83-h;y<80;y+=4) g.hline(u+1,y,5,white,{a:0.35});
  }
  const shade=mix(0x553455,0x1a1837,night);
  const lit=mix(0xfb7e58,0x6571b0,night);
  g.vline(x,21,23,shade);
  g.fillCircle(x,21,2.3,red,{a:0.5+0.45*cos(TAU*t)});
  g.pixel(x,21,white);
  g.fillPolygon([[x,26],[x+4,43],[x+6,45],[x+6,52],[x+10,55],
    [x+12,80],[x-12,80],[x-10,55],[x-6,52],[x-6,45],[x-4,43]],shade);
  g.fillPolygon([[x,26],[x-4,43],[x-6,45],[x-6,52],[x-10,55],[x-12,80],[x,80]],lit);
  g.fillPolygon([[x,35],[x+1,49],[x+2,80],[x-2,80],[x-1,49]],amber);
  for (let i=0;i<4;i++) {
    const y=41+i*5, w=3+i*2;
    g.line(x-w,y+3,x,y,white).line(x,y,x+w,y+3,amber);
  }
  for (let i=0;i<7;i++) {
    const glow=0.45+0.45*cos(TAU*t/3+i);
    for (const s of [-1,1]) {
      g.hline(x+5*s-1,60+3*i,3,navy);
      g.hline(x+5*s-1,60+3*i,2,white,{a:glow*night+bell});
    }
  }
}

function canyon(g,t,night,bell,shift,midnight) {
  const blue=mix(0x2ebadd,0x151945,night);
  const peach=mix(0xffaa77,0xb45597,night);
  g.gradient(45,0,70,80,[blue,mix(0xffedb8,0x534287,night),peach]);
  g.fillCircle(81,13,8,white,aa);
  if (night>0) g.fillCircle(84,10,7,blue,{a:night,aa:true});
  for (let i=0;i<6;i++) {
    const x=(i*17+t*8)%96+32, y=6+6*i;
    g.fillEllipse(x,y,11,2.7,white,{a:0.65-0.53*night});
    g.fillEllipse(x+3,y-2,6,3,white,{a:0.56-0.5*night});
  }
  if (night>0) for (let k=0;k<19;k++) {
    const x=57+rand(k,8)*46, y=rand(k,6)*47;
    g.pixel(x,y,white,{a:night*(0.58+0.4*sin(k+t*TAU/3))});
  }
  if (bell>0 && !midnight) {
    // A jet passes across the sun on the hour, foreshortened into the slot.
    const q=progress(shift,-2.9,2.9), x=76+8*q, y=45-66*q;
    const opacity=smooth(shift,-2.9,-2.25);
    for (const side of [-1,1]) {
      g.thickLine(x+side*3,y+1,x+side*5,y+17,1.8,white,{aa:true,a:0.68*bell});
      g.fillPolygon([[x,y-3],[x+side*10,y+2],[x+side*10,y+4],[x,y+1]],navy,{a:opacity});
      g.fillCircle(x+side*9,y+2,0.8,side<0?red:mint,{a:opacity,aa:true});
    }
    g.fillEllipse(x,y,1.8,9,navy,{a:opacity,aa:true});
    g.line(x-4,y+8,x,y+6,navy,{a:opacity}).line(x,y+6,x+4,y+8,navy,{a:opacity});
  }
  spire(g,t,night,bell);
  for (let k=0;k<3;k++) {
    const age=(t*9+11*k)%90, x=35+age, y=9+5*k+2*sin(t*TAU/6);
    const flap=2*sin(t*TAU*2+k);
    g.line(x-3,y-flap,x,y,deep).line(x,y,x+3,y-flap,deep);
  }
  if (midnight && Math.abs(shift)<3.5) {
    for (let i=0;i<4;i++) {
      const q=progress(shift,-2.8+i*1.35,-1.2+i*1.35);
      if (q===0 || q===1) continue;
      const c=i%2?0xff6b91:amber, x=71+17*(i%2), y=12+7*(i%3);
      for (let j=0;j<12;j++) {
        const a=j*TAU/12, r=(1-(1-q)*(1-q))*21;
        g.line(x+r*cos(a),y+r*sin(a)+q*q*9,x+0.7*r*cos(a),y+0.7*r*sin(a)+q*q*9,c,{a:1-q});
      }
    }
  }
}

function mirror(g,wall,t,night,bell) {
  const {left,side,project:p,upper}=wall;
  const outer=left?-46:100, inner=left?54:0;
  const glint=left?0x73efff:0xff82b3;
  const base=left?mix(0x125d81,0x172d58,night):mix(0x713f75,0x331f53,night);
  const low=left?0x102e50:0x371e50;
  const glass=(x0,y0,x1,y1,c,a=1)=>g.fillPolygon([p(x0,y0),p(x1,y0),p(x1,y1),p(x0,y1)],c,{a});
  glass(outer,-34,inner,118,low);
  glass(outer,upper-14,inner,upper+41,base);
  glass(0,upper-12,27,upper+39,deep,0.19);
  // Tall reflected slabs on the glass slide against the mullions.
  const drift=6*sin(t*TAU/10+side);
  for (let i=0;i<4;i++) {
    const x=2+12*i+drift*0.62, y=18+rand(i,side)*33;
    g.fillPolygon([p(x,y),p(x+7,y+3),p(x+10,93),p(x+2,96)],navy,{a:0.2});
    for (let j=0;j<6;j++) {
      const [u,v]=p(x+3+j*0.23,y+4+6*j);
      g.line(u,v,u+3,v+1,glint,{a:0.18+0.12*cos(t*TAU/5+j+i)});
    }
  }
  // In the lower panes, rows of windows mirrored in the glass.
  for (let i=0; i<5; i++) {
    const x=1+10*i, y=upper+44+rand(i,side,9)*11;
    glass(x,y,x+9,y+36,glint,0.19);
    for (let row=0; row<4; row++) {
      const v=y+2+4*row;
      const lamp=rand(i,row,side)>0.5 ? amber:glint;
      g.line(...p(x+1,v),...p(x+3,v),lamp,{a:0.5});
      g.line(...p(x+5,v),...p(x+7,v),navy);
    }
  }
  for (const x of [0,27,54]) {
    g.thickLine(...p(x,-23),...p(x,118),x===inner?5:2.5,navy,aa);
    g.line(...p(x+0.6,-22),...p(x+0.6,118),glint,{a:x===inner?0.72:0.28});
  }
  for (const y of [upper-24,upper-10,upper+39,upper+60]) {
    g.thickLine(...p(outer,y),...p(inner,y),3.5,navy,aa);
    g.line(...p(outer,y-1.3),...p(inner,y-1.3),glint,{a:0.56});
  }
  // The neighbouring tower's sunlit edge catches each sheet in turn.
  const u=(t*10+(left?0:53))%100-26;
  for (const [leftEdge,w,a] of [[u,7,0.15],[u+9,2,0.25]]) {
    const lim=x=>clamp(x,-1,55);
    g.fillPolygon([p(lim(leftEdge+14),-15),p(lim(leftEdge+14+w),-15),
      p(lim(leftEdge-12+w),105),p(lim(leftEdge-12),105)],glint,{a:a+bell*0.27});
  }
  // Reveal the side of the near corner and its golden receiving track.
  const edge=inner-5*side;
  glass(inner,-25,edge,115,navy);
  g.line(...p(edge,-25),...p(edge,115),amber);
  for (let j=0;j<8;j++) {
    const y=j*13+3;
    g.line(...p(inner,y),...p(edge,y+2),glint,{a:0.6});
  }
}

// At midnight the glass doubles the display in the narrow strip of sky.
// The four bursts reach the two walls at slightly different angles.
function fireworks(g,wall,shift) {
  const {lift,left,project:p,upper}=wall;
  for (let i=0;i<4;i++) {
    const age=shift+2.8-i*1.35;
    if (age<=0 || age>=1.6) continue;
    const q=age/1.6;
    const x=27+(i%2?9:-8)*(left?1:-1), y=upper+10+5*(i%3);
    const bright=i%2?0xffad69:0xff6195;
    const a=(0.48+0.52*lift)*(1-q*q);
    const radius=20*(1-(1-q)**3);
    for (let j=0;j<16;j++) {
      const angle=TAU*(j+0.35*i)/16;
      const dx=radius*cos(angle), dy=radius*sin(angle);
      const point=u=>p(x+u*dx,y+u*dy+q*q*11);
      g.line(...point(0.38),...point(0.92),bright,{a:a*0.74});
      g.line(...point(0.81),...point(1),white,{a});
      const [px,py]=point(1.1);
      g.pixel(px,py,mint,{a});
    }
  }
}

function lather(g,wall,t,digits) {
  const {project:p,upper,blade,left,side}=wall;
  const shadow=left?0x52d2ec:0xee8bd4;
  for (let n=0;n<2;n++) {
    const x0=4+25*n, cut=blade-upper;
    for (const part of letters[digits[n]]) {
      const points=clipSoap(part,cut);
      if (points.length<3) continue;
      const path=points.map(([x,y])=>p(x0+x,upper+y));
      g.fillPolygon(path.map(([x,y])=>[x-side,y+1.5]),shadow);
      g.fillPolygon(path,foam,aa);
    }
    // Short trailing rivulets. They follow the pane, below the type.
    if (cut>32) {
      const u=digits[n]==='7'?8:digits[n]==='4'?14:11;
      for (let i=0;i<2;i++) {
        const q=(t+n*0.44+i*0.46)%1;
        const start=p(x0+u-2+4*i,upper+31);
        const end=p(x0+u-2+4*i,Math.min(blade-1,upper+32+q*8));
        g.thickLine(...start,...end,1.65,foam,{a:1-q*0.76,aa:true});
        g.fillCircle(...end,1.7-q*0.65,foam,aa);
      }
    }
    // Lighter bubbles and an iridescent sweep in the suds.
    for (let i=0;i<5;i++) {
      const q=(t*0.5+rand(i,n))%1;
      const y=4+q*29;
      if (y>=cut-1) continue;
      const [x1,y1]=p(x0+11+9*sin(i*2.2+n),upper+y);
      g.ring(x1,y1,0.85,1.7,shadow,{a:0.66,aa:true});
      g.pixel(x1-1,y1-1,foam);
    }
  }
}

function bucket(g,x,y,t,side,spray) {
  // Hung from a hook on the outside of the chair. The bail leans
  // with the carriage, the pail lags behind.
  const sway=sin(t*TAU/3+side), dx=side*(9+2*spray)+2*sway;
  const u=x+dx, v=y+9+side*sway;
  g.line(x+6*side,y+1,u-4,v,navy).line(x+6*side,y+1,u+4,v,navy);
  g.fillPolygon([[u-5,v],[u+5,v],[u+3,v+7],[u-3,v+7]],navy);
  g.fillPolygon([[u-4,v],[u+4,v],[u+2,v+6],[u-2,v+6]],side<0?red:amber);
  g.vline(u-2,v+1,4,white);
  for (let i=-1;i<2;i++) g.fillCircle(u+3*i,v-0.5,1.8+0.6*cos(t*TAU+i),foam,aa);
  const q=(t+side*0.25+1)%1;
  g.fillCircle(u+4*sway,v+10*q,1.3*(1-q),mint,aa);
}

function cleaner(g,wall,t) {
  const {side,left,project:p,lift,blade,upper}=wall;
  const start=left?1:53, end=left?53:1;
  const a=p(start,blade), b=p(end,blade);
  // A squeegee the width of a whole panel, running between the jambs.
  g.thickLine(...a,...b,4.6,navy,aa);
  g.thickLine(a[0],a[1]+0.5,b[0],b[1]+0.5,2.4,amber,aa);
  g.line(a[0],a[1]-2,b[0],b[1]-2,mint);
  for (let i=0;i<5;i++) {
    const q=(i+0.5)/5;
    const x=lerp(a[0],b[0],q), y=lerp(a[1],b[1],q);
    g.pixel(x,y,navy);
  }
  const spray=4*lift*(1-lift);
  for (let i=0;i<24;i++) {
    const u=2+2.16*i, h=1.1+1.1*cos(t*TAU+i);
    if (spray>0 || i%7<3) g.fillCircle(...p(u,blade-1.6),0.7+(0.18+spray)*h,foam,aa);
    if (spray>0) {
      const q=(t*2+rand(i,31))%1;
      g.fillCircle(...p(u,blade-2-6*q),1.2*(1-q),mint,{a:spray,aa:true});
    }
  }
  // The bosun's chair follows the blade on its own cable. The operator
  // leans out, swinging a pair of work boots, pulling the hydraulic wand.
  const seat=upper+39-26*lift+2.2*sin(t*TAU/4+side);
  const us=end-side*7.5;
  const [cx,cy]=p(us,seat);
  const x=cx+1.1*sin(t*TAU/5), y=cy;
  const lean=side*(1+sin(t*TAU/3+side));
  for (const s of [-1,1]) {
    g.line(...p(us+5*s,-21),x+6*s,y+5,navy);
    const dx=3*s+1.8*sin(t*TAU/2+s);
    g.thickLine(x+2*s,y+3,x+dx,y+11,4,navy,aa);
    g.thickLine(x+dx,y+11,x+dx+side*2,y+11,2.9,navy,aa);
    g.line(x+dx-1,y+8,x+dx+1,y+8,mint);
  }
  g.thickLine(x-7,y+5,x+7,y+5,3.5,navy,aa);
  g.thickLine(x-6,y+5,x+6,y+5,1.5,amber,aa);
  bucket(g,x,y,t,side,spray);
  g.fillRoundRect(x-5,y-6,10,10,3,navy,aa);
  g.fillRoundRect(x-4,y-5,8,8,2,left?red:amber,aa);
  g.line(x-3*side,y-4,x+2*side,y+2,white);
  const anchor=p(end+side*6,blade);
  g.thickLine(x,y-2,...anchor,2.3,deep,aa);
  g.line(x,y-2,...anchor,white);
  const grab=[x+side*7,lerp(y-2,anchor[1],0.53)];
  g.thickLine(x+side*2,y-3,...grab,3.7,navy,aa);
  g.fillCircle(...grab,1.9,white,aa);
  const hx=x+lean*0.6;
  g.fillCircle(hx,y-9,5.5,navy,aa);
  g.fillEllipse(hx+side,y-8,3.7,3.1,0xffb67a,aa);
  g.fillCircle(hx+side*2,y-9,1,navy);
  const hardHat=left?amber:red;
  g.fillEllipse(hx,y-12,5.1,4.2,hardHat,aa);
  g.thickLine(hx-5,y-11,hx+5,y-11,2,hardHat,aa);
  g.hline(hx-3,y-15,3,white);
}

export default {
  name:'Skyscraper',
  blurb:'Look up between the towers. Two window cleaners wash the hour off one wall and the minutes off the other.',
  fps:60,
  frame(g,ctx) {
    const f=ctx.fields, t=f.sec, shift=t>30?t-60:t;
    const hour=(f.m+(t>30?1:0))%60===0;
    const midnight=hour && (t>30?f.h===23:f.h===0);
    const bell=hour?smooth(Math.abs(shift),2.9,0.35):0;
    ctx.lcd.backlight(1-0.61*ctx.night);
    canyon(g,t,ctx.night,bell,shift,midnight);
    for (const side of [-1,1]) {
      const washing=side>0||hour;
      const lift=washing?smooth(Math.abs(shift),side>0?1.18:1.38,0.09):0;
      const wall=facade(side,t,lift);
      mirror(g,wall,t,ctx.night,bell);
      if (midnight) fireworks(g,wall,shift);
      lather(g,wall,t,side<0?f.hh:f.mm);
      cleaner(g,wall,t);
    }
  },
};
