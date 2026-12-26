// The back of an ebony clarinet, cut open along the windway. The numerals
// are the actual arms of the key cups. Each has a pierced finger plate and
// its own post on the axle, and turns edge-on when the pad shuts.
import { Gfx, ease, progress } from '../js/kit.js';

const notes = [
  [6, 22, [6,22, 1,19,2,3,9,2, 21,0,20,22,12,24, 10,25,7,24,6,22]],
  [10, 22, [3,8, 6,8,9,4,10,2, 11,10,10,17,10,22], [3,24, 8,22,12,22,17,24]],
  [4, 7, [4,7, 6,-1,18,0,17,8, 17,15,3,16,2,24, 7,21,12,25,18,22]],
  [4, 21, [3,5, 13,-4,24,8,9,12, 24,13,15,31,4,21]],
  [13, 16, [12,2, 9,6,4,10,2,16, 7,16,12,17,18,16], [14,5, 13,13,13,20,14,24]],
  [4, 21, [17,2, 12,3,8,1,5,2, 5,5,4,9,3,12, 21,3,22,31,4,21]],
  [14, 4, [14,4, 5,1,-4,25,10,24, 21,24,19,6,4,14]],
  [4, 4, [4,4, 9,1,13,3,18,2, 12,12,8,14,8,24]],
  [10, 12, [10,12, -8,10,9,-5,15,5, 18,10,13,11,10,12, -1,14,0,24,10,24, 21,24,19,14,10,12]],
  [6, 22, [6,22, 18,22,23,2,10,2, -1,2,0,20,16,12]],
];

// Each run begins at a pair of coordinates, followed by cubic segments.
// Rasterise once in the plane of the key before projecting onto the glass.
const keys = notes.map(([u,v,...paths]) => {
  const m = new Gfx(22,28);
  for (const p of paths) {
    for (let i=0; i<p.length-2; i+=6) {
      for (let j=0; j<=28; j++) {
        const t=j/28, b=1-t;
        const k = n => b**3*p[i+n] + 3*t*b*b*p[i+n+2] +
          3*t*t*b*p[i+n+4] + t**3*p[i+n+6] + 1;
        m.fillCircle(k(0),k(1),2.05);
      }
    }
  }
  m.fillCircle(u+1,v+1,4.1).fillCircle(u+1,v+1,2.38,0);
  return m;
});

function digit(g,d,x,y,scale) {
  const plate=keys[d];
  const h=Math.round(28*scale);
  for (let row=0; row<h; row++) {
    const i=Math.floor((row+.5)*28/h)*22;
    for(let j=0;j<22;j++) {
      if(plate.buf[i+j]) g.pixel(x-11+j,y-h/2+row);
    }
  }
}

const TAU=2*Math.PI, sin=Math.sin;
const smooth=(t,a,b)=>ease.inOutQuad(progress(t,a,b));

// A tapered reed, barrel, two joints and a flared bell. Work in the
// instrument's own coordinates so the collars stay square to the bore.
function instrument(g, axis, t, blow, swell, slide) {
  for (let x=0; x<128; x++) {
    const a=axis(x);
    for (let y=Math.max(0,Math.floor(a-16)); y<Math.min(a+16,64); y++) {
      const v=(y-a)*.958, u=x-.288*v-slide, r=Math.abs(v);
      if (u<-1 || u>123) continue;
      if (u<17) {
        const h=1.4+3.4*Math.sin((u+1)*.086);
        if ((v>=0 && v<h && v>h-1.4) || (v<0 && r<=h && r>h-1.1) ||
          (u>9 && (u<11||u>14) && r<h+1)) g.pixel(x,y);
        continue;
      }
      const flare=Math.max(0,(u-96)/27)**2.8;
      const collar=(u>18&&u<21)||(u>29&&u<31)||(u>61&&u<63)||(u>97&&u<100)||u>120;
      const h=5.2+flare*7.5+(collar?1.25:0);
      if (r>h) continue;

      // The narrow cutaway shows a moving air column. A compressed crest
      // reaches the far joint just before the change.
      const p=TAU*(u/46-2*t/3);
      const wave=(1.5+.65*sin(u*.26-TAU*t))*sin(p);
      const front=Math.max(0,1-Math.abs(u-blow)/22);
      const cutaway=u>30&&u<97;
      let on=r>h-1 || (v>-h+1&&v<-h+2&&u>100);
      if (cutaway) on ||= Math.abs(v-wave)<.59 ||
        (sin(p)>0 && Math.abs(v-wave+1)<.55) || r<front*4;
      else if (u>100) on ||= Math.abs(v+2+flare*3)<1.2 || (v>1 && v<h*.8 && v>h*.65);
      else on ||= v>-3.7&&v<-1;
      if(collar) on = (v<-1.7 || v>1.3 || u>121);
      if(on) g.pixel(x,y);
    }
  }

  // A flare of breath over the bell, spreading out into the dark.
  if(swell>0) {
    for(let i=0;i<3;i++) {
      const u=progress(swell,.13*i,.65+.13*i);
      if(u>0&&u<1) {
        const r=5+u*46;
        g.arc(113,axis(113),r,r+1.7*sin(Math.PI*u),-1.4,-.18);
      }
    }
  }
}

function cup(g,x,y,r,open) {
  g.fillCircle(x,y,r+1,0).fillCircle(x,y,r);
  if(open>.08) g.fillEllipse(x,y,r*.57,r*.57*open,0);
}

function axle(g,axis,t,x0,x1,side,positions) {
  const h=x=>axis(x)+side*7.5;
  g.line(x0,h(x0),x1,h(x1));
  for (const x of [x0,x1]) {
    g.line(x,h(x),x-side,axis(x)+side*4);
    cup(g,x+.5,h(x)+.5,1.65,0);
  }
  // Small independent tone holes lift in sequence over the running air.
  for(const [x,dir] of positions) {
    const lift=.5+.5*sin(TAU*t*2/3-x/7);
    const xx=x+dir*6, yy=h(xx)+side*(3+lift*2.8);
    g.line(x,h(x),xx,yy);
    g.line(x,h(x)-side,xx,yy-side);
    cup(g,xx+.5,yy+.5,3.65,lift);
  }
}

// Each arm pivots about its own foot. Telescoping the distance to the
// rod as well as the plate makes the edge-on pose a closed key at :00.
function lever(g,axis,d,x,y,side,angle,t,delay) {
  const base=axis(x)+side*7;
  const aperture=Math.max(0,Math.min(1,angle));
  const y0=base+(y-base)*angle;
  // The arm joins a solid part of each digit, just above or below its rim.
  const anchor=(side<0?[6,10,5,7,14,6,10,8,10,7]:[10,10,10,9,12,10,13,9,9,10])[d];
  const xa=x+anchor-10;
  const h=25*angle;
  const end=y0-side*h*.448;
  g.line(x,base,xa,end).line(x+1,base,xa+1,end);
  cup(g,x+.5,base,2.2,.65);
  if(h<4) {
    g.fillRoundRect(x-9,Math.round(y0)-1,18,3,1);
    g.hline(x-6,Math.round(y0),12,0);
  } else digit(g,d,x,y0,h/28);

  if(aperture>.86) {
    const open=.5+.5*sin(TAU*t*2/3-delay);
    const a=notes[d], u=x+a[0]-10, v=Math.floor(y0-Math.round(h)/2)+(a[1]+1)*Math.round(h)/28;
    g.fillCircle(u,v,2.22,0);
    if(open>.55) g.fillCircle(u,v,(open-.55)*3.3);
  }
}

export default {
  name: 'Silver Reed',
  blurb: 'Read the silver keys above the bore for hours and below it for minutes. A pulse of breath shuts the lower keys and springs them open again, lifting both banks on the hour.',
  module: '096-128x64', colour: 'white', bus: 'spi10', fps: 60, driver: 'full',
  frame(g,{fields:f,oled,night}) {
    const t=f.sec, a=t>30?t-60:t;
    const hour=(a<0?f.m===59:f.m===0);
    const slow=(f.minuteKey%24+t/60)*TAU/24;
    const dy=1.05*sin(slow*3)+.67*sin(TAU*t/6);
    const dx=Math.round(2.3*sin(slow)+1.2*sin(TAU*t/10));
    const axis=x=>51-.297*x+1.48*dy;
    const pressure=progress(a,hour?-1.58:-1.12,.22);
    // Slide the body a fraction along the bore as the player breathes,
    // moving the very bright ferrules off the same columns of glass.
    const slide=-1.6+2.1*sin(slow*2+TAU*t/60)+1.6*sin(slow*3-TAU*t/15);
    instrument(g,axis,t,-28+pressure*180,hour?progress(a,-.1,1.18):0,slide);
    axle(g,axis,t,11,92,-1,[[55,1],[71,1],[87,1]]);
    axle(g,axis,t,29,116,1,[[34,1],[48,1],[62,1]]);

    const bank=(x,y,d,side,i)=>{
      const key=side>0||hour;
      const delay=i*.09;
      const shut=key?smooth(a,(hour?-1.1:-.75)+delay,-.12+delay*.3):0;
      const open=key?progress(a,.03+delay*.5,.8+delay):0;
      const spring=ease.outBack(open);
      const up=1-shut+(spring>1?1+(spring-1)*.35:spring);
      const tremble=.70*sin(TAU*t*2/3-i*1.5);
      lever(g,axis,+d,x+dx,y+dy+tremble,side,up,t,i*1.5);
    };
    bank(16,22,f.hh[0],-1,0);
    bank(41,16.5,f.hh[1],-1,1);
    bank(86,47.8,f.mm[0],1,2);
    bank(111,42,f.mm[1],1,3);
    if(hour && Math.abs(a)<.88) {
      // The register vent opens into a fan of escaping air. A tuft of
      // paired curls briefly inhabits the space vacated by the keys.
      for(const dir of [-1,1]) {
        const x0=dir<0?46:88, y0=axis(x0)+dir*8;
        for(let i=0;i<3;i++) {
          const age=progress(a,-.61+.045*i,.19+.045*i);
          if(age<=0||age>=1) continue;
          const turn=TAU*(.15+.37*age)+(dir>0?0:3.14), h=1+32*age;
          const x=x0+dir*(7+(1-i)*17)*age, y=y0+dir*h;
          const radius=4.1*sin(age*Math.PI);
          const e=4*sin(Math.PI*age);
          const xt=x+radius*Math.sin(turn), yt=y-radius*Math.cos(turn);
          g.line(x-dir*e*.7,y-dir*e*2,x,y);
          g.arc(x+dir*radius,y,radius*.7,radius+1,dir>0?-1.58:1.58,turn);
          g.fillCircle(xt+dir*radius,yt,1.35*sin(age*Math.PI));
        }
      }
    }
    oled.contrast(125-101*night);
  }
};
