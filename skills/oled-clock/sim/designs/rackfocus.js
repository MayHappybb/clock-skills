// Transit Glass. The hour angle is read on the setting circle at the left.
// At the right, peer through an astronomical telescope. As a moon transits,
// the rack pulls focus to the foreground. The old minute goes behind the
// dark limb and only the new minute emerges at the trailing edge.
import { Gfx, progress, ease, orbit } from '../js/kit.js';

const { sin, cos, abs, PI, round, sqrt } = Math;

// Cut from leaf stock. Six-sided pupils made by the same angled blades
// as the iris. The open strokes all have one pointed, overlapping end.
const leaf = [
  [[0,4, 6,0, 12,4, 12,16, 6,20, 0,16],
   [3.5,5.5, 6,4, 8.5,5.5, 8.5,14.5, 6,16, 3.5,14.5]],
  [[1,5, 8,0, 9,0, 9,16, 12,18, 12,20, 1,20, 1,18, 5,16, 5,7, 1,9]],
  [[0,4, 6,0, 12,4, 12,9, 4,16, 9,16, 12,14, 12,20, 0,20, 0,15, 8,8, 8,5, 6,4, 3,6, 0,8]],
  [[0,2, 3,0, 12,0, 12,4, 7,9, 12,12, 12,16, 6,20, 0,16, 0,12, 6,16, 8,15, 8,13, 3,10, 3,8, 8,4, 0,4]],
  [[8,0, 11,0, 11,12, 13,12, 13,15, 11,15, 11,18, 7,20, 7,15, 0,15, 0,11],
   [3.5,12, 7.5,12, 7.5,6]],
  [[0,0, 12,0, 9,4, 3.5,4, 3.5,8, 7,8, 12,11, 12,16, 6,20, 0,17, 0,13, 6,16, 8.5,14.5, 8.5,13, 6,11.5, 0,11.5]],
  [[0,8, 8,0, 12,1, 5,8, 7,7, 12,10, 12,16, 6,20, 0,16],
   [3.5,12, 6,10.5, 8.5,12, 8.5,14.5, 6,16, 3.5,14.5]],
  [[0,0, 12,0, 12,4, 6,17, 2,20, 2,16, 8,4, 3,4, 0,7]],
  [[0,4, 6,0, 12,4, 12,8, 9,10, 12,12, 12,16, 6,20, 0,16, 0,12, 3,10, 0,8],
   [3.5,5, 6,3.5, 8.5,5, 8.5,7, 6,8.5, 3.5,7],
   [3.5,13, 6,11.5, 8.5,13, 8.5,15, 6,16.5, 3.5,15]],
  [[0,4, 6,0, 12,4, 12,12, 4,20, 0,19, 7,12, 5,13, 0,10],
   [3.5,5.5, 6,4, 8.5,5.5, 8.5,8, 6,9.5, 3.5,8]],
].map(paths => {
  const die = new Gfx(52,80);
  for(const path of paths) {
    const pts=[];
    for(let i=0;i<path.length;i+=2) pts.push([4*path[i],4*path[i+1]]);
    die.fillPolygon(pts, path===paths[0]?1:0);
  }
  return die;
});

function foil(d,x,y) {
  return leaf[d].get(4*x,4*y);
}

// Six sliding leaves. Each leading edge extends from the previous
// corner of the regular aperture all the way out to the retaining ring.
// To keep the aperture tangent to a circle of radius stop the end of
// that edge must run at sqrt(R²-stop²) from the foot of the tangent.
function objective(g, cx, cy, stop, theta, mm, phase, transit) {
  const blades=6, R=27;
  const seam = Math.atan2(sqrt(R*R-stop*stop),stop);
  const vertex = stop/Math.cos(PI/blades);
  const pt=(r,a)=>[cx+r*cos(a),cy+r*sin(a)];
  g.fillCircle(cx,cy,35,0);
  g.circle(cx,cy,34).circle(cx,cy,29).circle(cx,cy,27);
  for(let i=0;i<40;i++) {
    const a=phase+i*PI/20;
    g.line(...pt(i%5===0 ? 30 : 32,a),...pt(33,a));
  }
  for(let i=0;i<blades;i++) {
    const a=theta+i*2*PI/blades;
    const start=pt(vertex,a-PI/blades), end=pt(R,a+seam);
    g.line(...start,...end);
    if(i%2===0) {
      g.fillPolygon([pt(vertex+1.5,a+.45),pt(R-.15,a+seam-.01),
        pt(R-.15,a+seam-.19)]);
    }
  }
  // Work in field coordinates and clip the sky to the convex aperture.
  const { distance, focus, hour, midnight } = transit;
  const scale=1-.46*focus;
  const normals=Array.from({length:blades},(_,i)=>{
    const a=theta+i*2*PI/blades;
    return [cos(a),sin(a)];
  });
  const sky=field.clear();
  for(let j=0;j<8;j++) {
    const a=phase*.5+j*PI/4;
    const x=round(24+18*cos(a)), y=round(24+15*sin(a));
    if(abs(x-24)<16 && abs(y-24)<12) continue;
    sky.pixel(x,y);
    if(j%3===0){
      sky.hline(x-1,y,3).vline(x,y-1,3);
    }
  }
  for(let i=0;i<2;i++) {
    const a=phase*2+i*PI, x=24+18*cos(a), y=24+14*sin(a);
    sky.fillCircle(x,y,2.1);
    sky.fillCircle(x-.7,y-.5,1.3,0);
  }
  for(let y=-10;y<10;y++) {
    for(let x=-15;x<15;x++){
      if(foil(mm[x<0?0:1],(x+.5)/scale+(x<0?14:-1),10+(y+.5)/scale))
        sky.pixel(24+x,24+y);
    }
  }
  if (abs(distance)<36) {
    const x=24+distance, y=24-distance*.2;
    const r=hour?12:11;
    for(const back of [true,false]) {
      if (hour) {
        const first=back ? PI:0;
        for(let a=first;a<=first+PI;a+=.035) {
          const u=19*cos(a), v=4*sin(a)-u*.32;
          sky.pixel(x+u,y+v);
          if(!back) sky.pixel(x+u,y+v+1);
        }
      }
      if(!back) break;
      sky.fillCircle(x,y,r+1.5,0).fillCircle(x,y,r);
      sky.fillCircle(x-1.4,y+.4,r-2.35,0);
      if(hour) {
        for(let v of [-6,-3,4,7]){
          for(let u=-8;u<8;u++){
            if(u*u+v*v<83) sky.pixel(x+u,y+v-u*.32);
          }
        }
      } else {
        sky.circle(x-2,y-4,2);
        sky.circle(x+3,y+1,1);
        sky.circle(x-4,y+4,1);
      }
      if(midnight) {
        sky.fillCircle(x-14,y-6,2.5);
        sky.fillCircle(x+13,y+6,2.5);
      }
    }
  }
  for(let y=-22;y<=22;y++) for(let x=-23;x<=23;x++){
    if(!sky.get(24+x,24+y)) continue;
    if(normals.every(([nx,ny])=>(x+.5)*nx+(y+.5)*ny<stop-1.25)) g.pixel(cx+x,cy+y);
  }
}
const field = new Gfx(48,48);

// The side of the helical barrel. The top edge recedes to the right,
// and a rack of index cuts runs underneath the hour angle.
function settingCircle(g,cx,cy,hh,roll,phase) {
  const line=(u,v,p,q,c)=>g.line(cx+u,cy+v-u*.16,cx+p,cy+q-p*.16,c);
  for(let i=-6;i<=9;i++) {
    const x=i*4+phase;
    line(x,11,x,11+(i%4===0?5:2));
  }
  line(-23,16,30,16);
  for(let i=-19;i<=19;i++){
    for(let j=-10;j<=10;j++) {
      const z=(j+.16*i)/9.6;
      if(abs(z)>=1) continue;
      const v=Math.asin(z)+roll;
      const u=i+.5;
      if(foil(hh[i<0?0:1],u+(i<0?14:-1),10+v*11.3)) g.pixel(cx+i,cy+j);
    }
  }
  for(let dir of [-1,1]){
    const x=cx+dir*18;
    g.fillRect(x,0,2,19);
    g.vline(x+dir*3,0,18);
    for(let j=0;j<6;j++) g.hline(x+dir*6,j*3,3);
  }
  g.fillPolygon([[cx,cy+18],[cx-3,cy+23],[cx+3,cy+23]]);
  line(-22,19,-8,19);
  line(8,19,24,19);
}

export default {
  name:'Transit Glass',
  blurb:'Read the hour on the telescope mount. A moon crosses the field to eclipse each minute, a ringed planet at the hour.',
  module:'091-128x32', colour:'white', bus:'i2c400', fps:50,
  frame(g,{date,fields:f,night,oled}) {
    const t=f.sec,d=t>30?t-60:t;
    const hour=d<0?f.m===59:f.m===0;
    const midnight=hour && f.h===(d<0?23:0);
    const [ox,oy]=orbit(date,3,2);
    const p=PI*t/3;
    const travel=progress(abs(d),.055,hour ? 1.16:.85);
    const distance=36*(d<0?-1:1)*ease.inOutQuad(travel);
    const focus=ease.inOutQuad(progress(abs(d),hour ? .91:.7,.1));
    const r=21.1+.7*sin(p)-1.6*focus;
    const spin=hour ? 2.6*ease.inOutQuad(progress(abs(d),.65,.05))*(d<0?1:-1):0;
    const x=round(29+ox+2*cos(p*.4)), y=round(10.65+.38*oy+.55*sin(p));
    settingCircle(g,x,y,f.hh,spin,1.6*sin(p));
    objective(g,round(88+ox+3*sin(p*.4)),round(18+.77*oy+.8*cos(p)),
      r,.55+.28*sin(p)+focus*.58,f.mm,p,{distance,focus,hour,midnight});
    oled.contrast(159-131*night);
  },
};
