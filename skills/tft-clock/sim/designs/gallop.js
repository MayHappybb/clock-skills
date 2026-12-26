// A one-second gallop, photographed on a moving strip of amber film.
// The two margins carry the exposure numbers (HH left, MM right).
// Follow the illuminated perforation along the top for the first thirty
// seconds, then along the bottom. A fresh frame drops into the gate on
// the minute. The two sets of legs are animated independently.
import { sin, cos, TAU, rand, ease, progress } from '../js/kit.js';

const black = 0x211420, paper=0xffdc91, tan=0xd58540, dark=0x65402b, aa={aa:true};

// Knee (or hock), fetlock and hoof at eight instants in one stride.
// The front and back pairs have different swing arcs and stance times.
const front = [
  [15,14,20,27],[10,14,10,27],[6,15,0,27],[7,14,-6,20],
  [11,10,1,12],[18,8,13,13],[21,10,29,16],[20,13,27,23],
];
const back = [
  [-20,12,-28,18],[-19,15,-22,22],[-15,16,-12,21],[-10,14,2,20],
  [-8,15,6,27],[-11,16,-4,27],[-16,16,-14,27],[-20,13,-25,24],
];
function joints(keys,time) {
  const frame = 8*time, i=Math.floor(frame), u=frame-i;
  return keys[i&7].map((b,j) => {
    const a=keys[(i+7)&7][j], c=keys[(i+1)&7][j], d=keys[(i+2)&7][j];
    return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
  });
}

function horse(g,t,oy) {
  const p=t*TAU, y=oy+34+1.8*sin(p*2-.3);
  const b=oy+34;
  const bob=1.5*sin(p*2+.4);
  function leg(isFore,phase,c) {
    const [kx,ky,hx,hy]=joints(isFore?front:back,t+phase);
    const ax=80+(isFore ? 10:-11), knee=80+kx, hoof=80+hx;
    const hip=y+2, bend=b+ky, foot=b+Math.min(27,hy);
    if (isFore) {
      g.thickLine(ax,hip,ax-2,hip+5,5.2,c,aa);
      g.thickLine(ax-2,hip+4,knee,bend,3.3,c,aa);
    } else {
      const stifle=ax+5+4*cos((t+phase)*TAU-2);
      g.thickLine(ax,hip-2,stifle,b+8,6.3,c,aa);
      g.thickLine(stifle,b+8,knee,bend,3.7,c,aa);
    }
    g.fillCircle(knee,bend,1.8,c,aa);
    g.thickLine(knee,bend,hoof,foot-2,2.15,c,aa);
    g.fillPolygon([[hoof-1,foot-3],[hoof+1,foot-3],[hoof+3,foot],[hoof-1,foot]],c,aa);
  }
  g.fillEllipse(80,oy+61,22,1.5,dark,{a:.28});
  leg(false,.105,dark);
  leg(true,.12,dark);
  // Long, streaming tail behind the hindquarter.
  for (let j=0; j<4; ++j) {
    const pts=[[68,y-3],[61,y-6+j],[54,y-4+3*sin(p+j*.4)],[46+j,y-1+j+4*sin(p-.9+j*.5)]];
    g.stroke(pts,1.6,black,aa);
  }
  g.fillEllipse(78,y,15,6.7,black,aa);
  g.fillEllipse(69,y-1,7.7,7.4,black,aa);
  g.fillEllipse(89,y,6,7.5,black,aa);
  // Arched neck, mane, jaw and a little blaze.
  const h=oy+18+bob, nose=105+sin(p);
  g.fillPolygon([[78,y-3],[89,h+4],[96,h],[100,h+4],[94,y+1],[90,y+5]],black,aa);
  for (let j=0;j<5;j++) g.fillPolygon([[95-j,h+j],[88-j,h+6+j],[82-j,h+3+j+1.5*sin(p+j)]],black);
  g.fillEllipse(98,h+3,5,4.7,black,aa);
  g.thickLine(99,h+2,nose,h+8,5.8,black,aa);
  g.fillEllipse(nose+.4,h+8,3.7,2.7,black,aa);
  g.fillPolygon([[96,h+1],[95,h-5],[99,h],[101,h-4],[101,h+2]],black,aa);
  g.line(101,h+1,nose+1,h+6,paper);
  g.fillCircle(100,h+2, .8,paper,aa);
  g.pixel(nose+2,h+8,paper);
  g.thickLine(65,y-4,70,y-6,1,tan,aa);
  leg(false,0,black);
  leg(true,0,black);
}

// Tall, ink-trapped slab numerals from the edge of a negative.
function numeral(g,d,x,y) {
  const bar=(a,b,w,h)=>g.fillRect(x+a,y+b,w,h,black);
  const line=(a,b,c,d,w)=>g.thickLine(x+a,y+b,x+c,y+d,w,black,aa);
  const oval=(a,b,w,h,c)=>g.fillEllipse(x+a,y+b,w,h,c,aa);
  const bowl=(cy,ry) => {
    oval(8,cy,8,ry,black);
    oval(8,cy,3.5,ry-2.7,paper);
  };
  switch (d) {
    case '0': bowl(15,15); break;
    case '1': line(2,6,9,2,2.8); bar(6,1,5,28); bar(1,27,15,3); break;
    case '2':
      oval(8,7,8,7,black); oval(7,7,4,4.3,paper);
      g.fillRect(x,y+8,11,8,paper);
      line(13.5,6,12,13,4.6); line(12,13,2,27,4);
      bar(0,25,16,5); bar(13,22,3,8); break;
    case '3':
      bowl(7,7); bowl(21,9);
      g.fillRect(x,y+4,6,22,paper); bar(5,12,5,3); break;
    case '4':
      line(11,2,1.5,19,3); bar(0,18,17,3); bar(9,1,5,29); bar(6,27,10,3); break;
    case '5':
      bowl(20,10); g.fillRect(x,y+15,7,10,paper);
      bar(1,0,4,15); bar(1,0,15,5); break;
    case '6':
      bowl(20,10); line(2.5,19,5,8,4.6); line(5,8,12,2,3.8); break;
    case '7': line(14,3,5,28,4.3); bar(0,0,16,5); bar(0,4,3,4); break;
    case '8': bowl(7.7,7.7); bowl(21.4,8.6); break;
    case '9': bowl(10,10); line(13.5,11,11,22,4.6); line(11,22,4,28,3.8); break;
  }
}

function exposure(g,f,offset,t) {
  g.fillRect(0,offset+9,160,62,paper);
  const cy=40+offset;
  // A measurement grid fixed to the wall behind the track.
  for (let i=0;i<7;i++) g.vline(50+10*i,offset+10,58,tan,{a:.55});
  for (let i=0;i<6;i++) g.hline(46,offset+14+i*10,68,tan,{a:.48});
  g.hline(43,offset+61,74,dark);
  for (let i=0; i<30; ++i)
    g.hline(47+((rand(i,3)*64+64-64*t)%64),offset+62+rand(i,1)*5,3,dark,{a:.5});
  horse(g,t,offset);
  const str=f.hh+f.mm;
  for (let i=0;i<4;i++) numeral(g,str[i],[4,24,120,140][i],cy-15);
  for (const x of [2,118]) {
    g.hline(x,offset+19,40,black).hline(x,offset+60,40,black);
    g.hline(x,offset+17,40,tan).hline(x,offset+62,40,tan);
  }
}

export default {
  name: 'Motion Study',
  blurb: 'A gallop filmed at 24 frames per second. Read the hour and minute in the film margins. The lit perforation counts along the top row and then the bottom.',
  fps: 24,
  frame(g,{fields:f,lcd,night}) {
    lcd.backlight(1-.68*night);
    // The player already samples at 24 fps. Re-quantizing a 41 or 83 ms
    // timestamp would repeat the previous pose and skip the next one.
    const s=f.sec, t=f.ms/1000;
    const delta=s<30?s:s-60;
    const hour=delta<0?f.m===59:f.m===0;
    const pull=ease.inOutCubic(1-progress(Math.abs(delta),0,hour ? .49 : .29));
    const y=Math.round(63*pull*(delta<0?1:-1));
    g.clear(black);
    g.clip(0,9,160,62);
    if (pull>0) {
      // The blank leader carries alignment marks, visible in the gap
      // between exposures, even when the gate is completely closed.
      g.fillRect(0,9,160,62,0x592823);
      g.hline(14,40,132,tan).vline(80,11,58,tan);
      g.circle(80,40,25,tan).circle(80,40,21,tan);
      g.arc(80,40,24,27,TAU*t,TAU*t+3.3,paper,aa);
      g.fillCircle(80,40,4,tan,aa);
    }
    exposure(g,f,y,t);
    if (pull>0) {
      const edge = delta<0 ? y+9 : y+71;
      g.hline(0,edge,160,tan);
      for (let i=0;i<10;i++) g.fillRect(i*16+2,edge+(delta<0?-6:2),6,3,dark);
    }
    const shutter = Math.round(s*24)%1440;
    // A little gate weave: dust and occasional lengthwise scratches.
    for (let i=0;i<13;i++) g.pixel(160*rand(i,shutter),10+60*rand(shutter,i),dark,{a:.35});
    if (shutter%17<2) g.vline(160*rand(shutter,8),9,62,0xfffbc9,{a:.44});
    g.unclip();
    for (let i=0;i<60;i++) {
      const x=3+5.2*(i%30), top=i<30?2:73;
      if (i===f.s) g.fillRoundRect(x-1,top-1,5,7,1,paper);
      else g.fillRect(x,top,3,5,i%5===0?tan:dark);
    }
  },
};
