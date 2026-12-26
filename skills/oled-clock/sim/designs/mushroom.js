// Down on the forest floor. The shelf fungus has hour spots.
// Two long, soft stems hold up the minute caps. One very determined
// toad is trying to shake loose the spores.
import { Gfx, progress, ease, sprite } from '../js/kit.js';
const { round, floor, PI, sin, cos } = Math;
const rootAt=[12,13,10,11,17,11,12,10,12,8];

// Brush drawings of the stems. Knots are (x,y,radius) in a 24 by 32
// space, from the cap attachment to the splayed root.
const stems=[
  [[12,2,2.5, 18,5,3, 20,12,3.5, 19,23,3.9, 14,29,3, 7,28,2.9, 3,19,3.4, 4,9,3.4, 7,4,2.5, 12,2,2.5]],
  [[4,8,2.6, 9,6,3, 14,3,3.5, 13,17,3.25, 14,26,4, 18,29,2.4],
   [5,29,2, 11,27,3, 15,28,3]],
  [[3,8,3, 8,4,3.2, 14,3,3.2, 19,6,3.7, 20,12,3.2, 13,18,2.5, 6,23,2.8, 3,28,3],
   [4,28,3, 11,27,3.6, 20,29,2.6]],
  [[3,6,2.3, 10,3,3.1, 17,5,3.5, 18,10,3, 14,14,2.2, 8,15,2.3],
   [8,15,2.3, 15,15,2.3, 20,19,3.3, 19,25,3.7, 14,29,3.2, 7,28,2.9, 3,25,2.4]],
  [[10,3,3, 6,11,3.2, 3,18,3.4, 6,20,3.1, 14,19,2.5, 21,19,2.3],
   [17,7,2.6, 15,17,3, 16,25,3.4, 18,29,3]],
  [[20,3,2.6, 13,4,3.1, 6,3,3, 5,10,2.8, 4,15,2.5],
   [4,15,2.5, 12,13,2.5, 19,16,3.2, 20,22,3.7, 17,27,3.6, 11,29,3, 4,27,3]],
  [[18,3,2.6, 12,3,3.2, 6,8,3.4, 3,17,3.3, 5,26,3.5, 12,29,3, 19,26,3.8, 19,18,3.6, 13,15,2.8, 5,18,2.5]],
  [[3,7,2.6, 4,3,3, 12,4,3, 20,3,3, 17,11,2.6, 11,21,3, 10,28,4]],
  [[12,3,3, 18,5,3.2, 19,10,3.4, 13,15,2.2, 6,13,2.6, 4,7,3.4, 7,4,3, 12,3,3],
   [13,15,2.2, 5,18,3, 4,24,3.7, 9,29,3, 17,28,3.1, 20,22,3.6, 17,17,2.9, 13,15,2.2]],
  [[5,29,2.6, 12,28,3, 18,23,3.7, 20,13,3.6, 18,6,3.6, 12,3,3, 5,5,3.2, 4,12,3.7, 10,16,3.2, 18,14,2.4]],
];

function knot(a,i,u,d){
  const t=j=>a[Math.max(0,Math.min(a.length-3,i+j*3))+d];
  const p=t(0),q=t(1),m=.5*(q-t(-1)),n=.5*(t(2)-p);
  return p+u*(m+u*(3*(q-p)-2*m-n+u*(2*(p-q)+m+n)));
}

// Render the brush once at full resolution, and also as the compressed,
// rounder spotting on the hour cap.
function form(w,h) {
  return stems.map(lines=>{
    const g=new Gfx(w,h);
    for(const a of lines) for(let i=0;i<a.length-3;i+=3) for(let j=0;j<=16;j++){
      const x=knot(a,i,j/16,0)*w/24, y=knot(a,i,j/16,1)*h/32;
      const r=knot(a,i,j/16,2)*(h>20?.92:1);
      g.fillEllipse(x,y,r*w/24,r*h/32);
    }
    return g;
  });
}
const tall=form(24,32), spots=form(15,18);

function stalk(g,n,x,y,h,bend){
  const die=tall[n];
  for(let j=0;j<h;j++){
    const q=(j+.5)/h;
    const v=floor(32*q);
    const left=x-12+round(bend*(1-q)**2);
    for(let i=0;i<24;i++){
      if(!die.get(i,v)) continue;
      // A fine line in the bark, broken where the stalk forks.
      if((v>3 && v<12 || v>20 && v<27) && die.get(i-1,v) && !die.get(i-2,v) &&
        die.get(i+4,v) && die.get(i,v-1) && die.get(i,v+1)) continue;
      g.pixel(left+i,y+j);
    }
  }
}
// Frilled awnings with broad, fluted gills. A dark gap separates
// each cap from the top of the minute stem.
function cap(g,x,y,r,h,tilt,dark) {
  const lift=u=>tilt*u + 1.75*u*u;
  let prev;
  for(let i=-r;i<=r;i++){
    const u=i/r, v=Math.sqrt(1-u*u);
    const crown=dark ? Math.pow(1-Math.abs(u)**2.9,.68) : v**1.56;
    const brim=round(y+lift(u));
    const up=round(y+lift(u)-h*crown);
    const thick=dark ? 2:0;
    g.vline(x+i,up,brim-up+(dark?5:7),0);
    g.vline(x+i,up,Math.max(thick,brim-up+1));
    if(dark && brim-up>4) g.vline(x+i,up+2,brim-up-3,0);
    if(!dark && Math.abs(i)%4<2) g.pixel(x+i,brim+1);
    if (prev!==undefined && dark) g.line(x+i-1,prev,x+i,up);
    prev=up;
  }
  const k=dark?11:5;
  for(let i=-k;i<=k;i++){
    const u=i/(k+1);
    const v=1-u*u;
    const a=x+r*u, b=y+lift(u);
    g.line(a,b+1,a-u*3,b+1+((dark?5:3)+.75*sin(i*5))*v);
  }
  if(!dark) {
    for(const [u,v,a,b] of [[-.38,-.42,2.65,2.2],[.08,-.71,1.8,1.75],[.44,-.31,2.45,2.1],[-.68,-.1,1.2,1.1],[-.08,-.22,1.35,1.2]])
      g.fillEllipse(x+u*r,y+v*h+lift(u),a,b,0);
  }
}

function bigMushroom(g,x,y,root,tilt,hours,bloom,t){
  // A woody stem with a frilled annulus.
  for(let j=y+2;j<root+3;j++){
    const u=(j-y-2)/(root-y);
    const a=round(x-6-9*u+3*sin(u*PI));
    const w=round(3.8+4.6*(2*u-1)**2);
    g.hline(a-w,j,w*2+1);
    // A breeze bends the stem and opens the grooves in its foot.
    if(u>.24) g.hline(a-1+round(1.4*sin(t*1.7+u)),j,2,0);
    if (u>.7) g.hline(a-w+2,j,2,0);
    if (u>.82) g.hline(a+w-3,j,2,0);
  }
  for(let j=0;j<5 && y+8+j<root+2;j++){
    g.hline(x-13-j,y+8+j,14+2*j);
    if(j%2) g.hline(x-12,y+8+j,11,0);
  }
  for(let i=0;i<3;i++)g.vline(x-9+i*4,y+6,2,0);
  cap(g,x,y,30,27,tilt,true);
  for(let side of [-1,1]){
    g.fillCircle(x+side*22,y-6+side*tilt*.6,2.6);
    g.fillCircle(x+side*20,y-13+side*tilt*.6,1.65);
  }
  const w=round(Math.min(1,bloom)*15), h=round(Math.min(1,bloom)*18);
  for(let d=0;d<2;d++){
    const a=x+(d?9:-9), b=y-12+round(tilt*(d?1:-1)*.27+.32*cos(t*2+d));
    const die=spots[hours[d]];
    for(let j=0;j<h;j++) for(let i=0;i<w;i++){
      if(die.get((i+.5)*15/w,(j+.5)*18/h)) g.pixel(a+i-(w>>1),b+j-(h>>1));
    }
  }
}

// The hind legs leave the ground last. The little white marks on
// the toad’s back are mushroom spores.
const face=sprite(`
  ..........####....####..
  .........######..######.
  .........##..##..##..##.
  ........###..#####...###
  ......##################
  ....##....###..#########
  ...#..................#.
  ..#....#..###########.#.
  .#..##.....###########..
  ##.####.......#######...
  #.##...##...######......
  ##.....##.####..##......
  #.....######....##......
  .##########.....#####...
  ...##..###.....#..###...
`);

function toad(g,x,y,t,jump,squat) {
  const h=round(15+1.1*sin(t*4)-squat*4-jump);
  x=round(x); y=round(y);
  const left=x-12, top=y-h;
  const leg=round(jump*7);
  g.fillRoundRect(left-1,top+6,25,h-5,5,0);
  g.fillRoundRect(left+7,top-1,18,8,3,0);
  g.line(x-6,y-4,x-13,y-1+leg).line(x-5,y-4,x-12,y-1+leg);
  g.hline(x-15,y+leg,6);
  g.line(x+3,y-4,x+6,y+leg*.5).hline(x+5,y+leg*.5,5);
  for(let i=0;i<24;i++) for(let j=0;j<h;j++){
    const p=floor(j*15/h)*24+i;
    if(face.data[p]) g.pixel(left+i,top+j);
  }
  if(cos(t*1.3)>.987 || jump>.97) for(let u of [0,8]){
    g.fillRect(x+u-3,top-1,6,5,0);
    g.hline(x+u-3,top+2,6);
  }
}

function spores(g,x,y,age,reach,count){
  if(age<=0 || age>=1) return;
  for(let i=0;i<count;i++){
    const a=2.4*i, d=(.5+.5*cos(i*1.7))*reach*age;
    const u=x+d*cos(a), v=y+d*sin(a)+age*age*35;
    g.fillCircle(u,v,(1-age)*1.45+.4);
  }
}

function floorGrowth(g,x,y,t,size){
  for(let i=-1;i<=1;i++){
    const h=(i===0?7:5)*size;
    const a=x+i*7*size+2*sin(t*2+i);
    g.line(x,y,a,y-h);
    g.line(x+i,y,a+i*size,y-h);
  }
}

export default {
  name:'Toadstool',
  blurb:'Spot the hour on the broad cap and the minutes in the two tall stems. A toad shakes out a shower of spores and fresh stems shoot up, with the whole forest joining in on the hour.',
  module:'096-128x64', colour:'white', bus:'spi10', fps:60,
  frame(g,{date,fields:f,night,oled}){
    oled.contrast(128-102*night);
    const t=+date/1000, e=f.sec>30?f.sec-60:f.sec;
    const hour=e<0?f.m===59:f.m===0;
    const jump=sin(PI*progress(e,-1.25,-.04));
    const squat=sin(PI*progress(e,-1.58,-1.19))**2;
    const ground=round(57.3+2.4*sin(t*.7)+.82*cos(t*1.1));
    const wind=2.45*sin(t*1.6)+1.5*cos(t*.8);
    const squash=hour ? ease.inOutQuad(progress(e,-.53,-.04))*(1-ease.outBack(progress(e,0,.8))) : 0;
    const bloom=1-squash;
    const x=round(32+wind*.92), y=round(30.8+3.05*cos(t*1.64)+squash*18);
    // Spores drift down from the canopy. Always behind the time.
    for(let j=0;j<12;j++) {
      const a=(13*j+4*sin(1.8*t+j)+140)%136-6;
      const b=(t*(5+j%3)+j*7)%68-3;
      const light=sin(3*t+j);
      if (a>61 && a<123 && b>17) continue;
      g.fillCircle(a,b,.9+.5*light);
      if(light>.92) g.line(a,b-2,a,b+2).line(a-2,b,a+2,b);
    }
    bigMushroom(g,x,y,ground,wind*.46,f.hh,bloom,t);
    for(let i=0;i<2;i++){
      // The impulse travels from the left cap to the right. Both stems
      // are safely underground when their forming pattern changes.
      const u=e+.7-i*.08;
      const press=ease.inOutQuad(progress(e,-.61+.06*i,-.09+.05*i));
      const release=ease.outBack(progress(e,.06*i,.82+.06*i));
      const grow=1-press*(1-release);
      const rootX=round(79+i*30+3*sin(t*.93)+.7*cos(t*1.58)), bend=.8*wind+sin(t*2.7+i);
      const h=round((28.5+3*i+1.75*cos(t*2.45+i*2))*grow);
      const top=ground-h;
      const launch=sin(PI*progress(u,0,.76))**2;
      const cy=round(Math.max(14+1.5*i,top-6-launch*5));
      const cx=rootX+round(bend);
      stalk(g,f.mm[i],rootX,top,h,bend);
      // Two rootlets part at the foot of each stem.
      const base=rootX+round((rootAt[f.mm[i]]-12)*Math.min(1,grow));
      for(const side of [-1,1]){
        const dx=round(8*Math.min(1,grow))*side;
        g.line(base,ground-2,base+dx,ground+1);
        g.line(base,ground-1,base+dx*.6,ground+2);
      }
      cap(g,cx,cy,14,13+i,bend, false);
      g.fillRect(cx-1,cy+3,3,Math.max(1,top-cy-2));
      spores(g,cx,cy,progress(e,-.56+i*.08,.51+i*.08),25,16);
    }
    if(hour) spores(g,x,y,progress(e,-.36,1.46),57,32);
    floorGrowth(g,7,ground+2,t,1.3);
    floorGrowth(g,29,ground+1,t+1,.72);
    floorGrowth(g,62,ground+3,t,.84);
    floorGrowth(g,97,ground+5,t+2,.75);
    floorGrowth(g,124,ground+3,t,.85);
    g.hline(8,ground+3,23).hline(38,ground+2,17);
    toad(g,46+11.5*jump+2.9*sin(t)*(1-jump),ground-18*jump,t,jump,squat);
  },
};
