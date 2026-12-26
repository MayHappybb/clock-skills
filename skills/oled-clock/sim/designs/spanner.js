// Click Stop. A castellated socket sits on a twelve-point nut. Both
// carry an inlaid numeral pair on the cylindrical side seen from the pit.
// The arm oscillates on a freewheel. Only a long stroke turns a collar.
import { Gfx, ease, progress } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const pi=Math.PI, tau=pi*2;
const cos=Math.cos, sin=Math.sin;
const center=60;

// The same flat-ended broach cuts all the corners. The upper and lower
// dies have different dimensions so the minutes fill the larger barrel.
const DIE = [
  [[4,0,12,0,16,4,16,16,12,20,4,20,0,16,0,4],[6,4,10,4,11,5,11,15,10,16,6,16,5,15,5,5]],
  [[1,5,7,0,12,0,12,16,15,16,15,20,1,20,1,16,6,16,6,6,1,10]],
  [[0,7,0,3,3,0,13,0,16,3,16,8,14,10,5,15,5,16,16,16,16,20,0,20,0,14,
    3,11,11,7,11,4,5,4,5,7]],
  [[0,6,0,3,3,0,13,0,16,3,16,8,13,10,16,12,16,17,13,20,3,20,0,17,0,14,
    5,14,5,16,11,16,11,12,6,12,6,8,11,8,11,4,5,4,5,6]],
  [[5,0,10,0,5,11,9,11,9,5,14,5,14,11,16,11,16,15,14,15,14,20,9,20,9,15,0,15,0,10]],
  [[0,0,16,0,16,4,5,4,5,7,13,7,16,10,16,17,13,20,3,20,0,17,0,14,5,14,5,16,
    11,16,11,11,0,11]],
  [[4,0,14,0,14,4,6,4,5,5,5,8,13,8,16,11,16,17,13,20,3,20,0,17,0,4],
   [5,12,11,12,11,16,5,16]],
  [[0,0,16,0,16,4,10,13,10,20,4,20,4,12,10,4,5,4,5,7,0,7]],
  [[3,0,13,0,16,3,16,8,14,10,16,12,16,17,13,20,3,20,0,17,0,12,2,10,0,8,0,3],
   [5,4,11,4,11,8,5,8],[5,12,11,12,11,16,5,16]],
  [[3,0,13,0,16,3,16,16,12,20,2,20,2,16,10,16,11,15,11,12,3,12,0,9,0,3],
   [5,4,11,4,11,8,5,8]]
];

function punch(paths,w,h) {
  const g=new Gfx(w,h);
  for(let i=0;i<paths.length;i++){
    const p=paths[i], outline=[];
    for(let j=0;j<p.length;j+=2)outline.push([p[j]*w/16,p[j+1]*h/20]);
    fill(g,outline,i===0 ? 1 : 0);
  }
  return g;
}
const TOP=DIE.map(d=>punch(d,12,15));
const BASE=DIE.map(d=>punch(d,16,20));

function drum(g,str,spin,t,top) {
  const radius=top?22:27;
  const font=top?TOP:BASE;
  const w=font[0].width, h=font[0].height;
  const y=top ? 5 : 36;
  for(let col=-radius;col<radius;col++){
    // Inverse project the cylinder. A point on the back has no image
    // and the change to the next number takes place exactly back-on.
    const a=Math.asin((col+.5)/radius);
    const u=Math.floor(radius*(a-spin));
    const side=u>0 ? 1 : 0;
    const b=font[str[side]];
    const x=center+col;
    const j=side ? u-1 : u+w+1;
    const depth=Math.round(2.2*cos(a));
    const tooth=cos(12*(a-spin));
    const face=cos(a-spin)>.7;
    const shine=sin(4*a+.37*sin(t*pi));
    const crown=top ? y+depth-(tooth<.1?1:4) : y-1;
    const foot=top ? 22 : 59+depth;
    const rim=col===-radius || col===radius-1;
    if(top) {
      g.vline(x,crown,foot-crown+1);
      if(!face && !rim && (tooth<-.25 || tooth>.87))g.vline(x,y+depth,h,0);
      if(!face && shine>.6 && tooth<-.25)g.vline(x,y+depth+h-4,3);
    } else {
      g.pixel(x,crown).pixel(x,foot);
      if(rim || !face && (tooth<-.58 || tooth>.8)) g.vline(x,crown,foot-crown);
      if(!face && shine>.6)g.vline(x,crown+3,3);
      if(tooth>-.1) g.vline(x,foot-2,3);
    }
    if(face) {
      for(let i=0;i<h;i++) {
        if(b.get(j,i)) g.pixel(x,y+depth+i,top ? 0 : 1);
      }
    }
  }
}

function barrel(g,a,lift) {
  g.fillRoundRect(28,24,63,11,4,0).roundRect(28,24,63,11,4);
  g.hline(33,26,53).hline(34,32,51);
  for(let x=34;x<86;x++){
    const u=Math.asin((x-60)/27)-a;
    if(sin(u*22)>.2)g.vline(x,27,5);
  }
  // A sprung dog bridges the socket and the nut on the long stroke.
  const y=27-Math.round(6*lift);
  g.fillRect(34,y-1,9,10,0).fillRoundRect(35,y,7,8,2);
  g.fillCircle(38.5,y+3.5,1.7,0);
  g.fillRect(37,y+7,3,Math.round(6*lift));
}

function arm(g,t,s,hour) {
  const drive=ease.inOutQuad(progress(s,-1,.12))-ease.inOutQuad(progress(s,.12,1.09));
  const u=t*pi;
  const angle=.52*sin(u) + drive*(hour ? .59 : .39);
  const a=angle*.53, b=angle*1.6+.31*cos(u);
  const p=[82,29], q=[82+19*cos(a),29+19*sin(a)];
  const r=[q[0]+16*cos(b),q[1]+16*sin(b)];
  g.thickLine(...p,...q,8).thickLine(...p,...q,4,0);
  g.thickLine(...q,...r,9).thickLine(...q,...r,5,0);
  for(let j=6;j<12;j+=3){
    const x=q[0]+j*cos(b), y=q[1]+j*sin(b);
    g.line(x+2*sin(b),y-2*cos(b),x-2*sin(b),y+2*cos(b));
  }
  // The free end is an open jaw. Broach its mouth fifteen degrees off
  // the handle so it can reach a nut against a wall.
  const c=b-pi/12;
  const at=(x,y)=>[r[0]+x*cos(c)-y*sin(c),r[1]+x*sin(c)+y*cos(c)];
  g.fillCircle(...r,7.1);
  fill(g,[at(-3,0),at(-1,-3.5),at(9,-3.5),at(9,3.5),at(-1,3.5)],0);
  g.fillCircle(...q,7.2,0).ring(...q,4.1,6.2);
  g.fillCircle(...q,2.5);
  g.line(q[0]+2*cos(a+b),q[1]+2*sin(a+b),q[0]-2*cos(a+b),q[1]-2*sin(a+b),0);
}

function oiler(g,t) {
  // The spout is sprung. The little plunger and the drop express the same
  // stroke, releasing the bead just as the linkage reaches its low point.
  const pump=sin(t*pi), bob=Math.round(pump*2);
  g.roundRect(3,28+bob,15,19,6).roundRect(5,30+bob,11,15,4);
  g.fillRoundRect(8,34,18,19,4).fillRoundRect(10,36,14,13,3,0);
  g.fillRect(10,51,14,4).hline(11,52,12,0);
  g.fillRect(12,30,9,5).hline(12,32,9,0);
  g.thickLine(15,31,17,23+bob,4);
  g.thickLine(11,23+bob,22,24+bob,3);
  g.thickLine(23,36,26,19+bob,3);
  g.line(26,19+bob,29,16+bob).hline(29,16+bob,6);
  g.vline(33,17+bob,2);
  fill(g,[[17.5,37],[21,43],[20,46],[18,47],[15,46],[14,43]]);
  g.line(16,42,16,44,0);
  const f=(t*.5+.25)%1;
  g.fillCircle(33,18+bob+7*f*f,1+f);

}

function fling(g,s) {
  for(let j=0;j<12;j++){
    const x=j%2===0 ? 34 : 85, sign=j%2===0 ? -1 : 1;
    const v=progress(s,-.51+j*.065,.51+j*.065);
    if(v<=0 || v>=1)continue;
    const d=sin(pi*v);
    const px=x+sign*(10+14*sin(j*3.5))*v;
    const py=23-(12+11*sin(j*1.7))*d+28*v*v;
    g.fillCircle(px,py,d*2);
  }
}

export default {
  name:'Click Stop',
  blurb:'The hour is stamped into the upper socket, the minutes into the nut below. A long stroke of the hinged wrench turns the nut, catching both collars on the hour.',
  module:'096-128x64', colour:'white', bus:'spi10', fps:60, driver:'full',
  frame(g,{fields:f,oled,night}) {
    const t=f.sec,s=t>30?t-60:t;
    const hour=f.m===(s<0 ? 59 : 0);
    // Each collar makes one full revolution. A rising pawl transfers the
    // torque to both collars during the longer hourly stroke.
    const travel=ease.inOutQuad(progress(s,hour ? -1.16 : -.86,hour ? 1.16 : .86));
    const a=tau*(s<0 ? travel : travel-1);
    const nudge=.025*sin(pi*t);
    drum(g,f.hh,(hour ? a : 0)+nudge,t,true);
    drum(g,f.mm,a+nudge,t,false);
    barrel(g,a+.15*sin(t*pi),hour ? 1-ease.inOutQuad(progress(Math.abs(s),.68,1.20)) : 0);
    arm(g,t,s,hour);
    oiler(g,t);
    if(hour)fling(g,s);
    g.shift(Math.round(3*cos(t*pi/5)),Math.round(1.8*sin(t*pi/6)));
    oled.contrast(137-night*91);
  }
};
