// The escapement goes straight through the toy. Hour shutters above,
// two different bent springs for legs below. Each one has a shoe, a
// flexible shaft and a load-bearing numeral.
import { Gfx, progress, ease, sprite } from '../js/kit.js';
const {sin, cos, PI, round, abs} = Math;

// Steel wound round forming pins. The shoulder and ankle attachments
// are part of the bending tool, not a baseline under the spring.
const forms = [
  [10,10, [[10,3, 14,3, 17,6, 17,17, 14,20, 6,20, 3,17, 3,6, 6,3, 10,3]]],
  [11,11, [[4,8, 11,3, 11,20], [4,20, 17,20]]],
  [11,10, [[3,6, 6,3, 14,3, 17,6, 17,9, 4,17, 3,20, 17,20]]],
  [10,10, [[3,3, 14,3, 17,6, 16,9, 10,11, 15,12, 17,15, 16,18, 13,20, 4,20], [7,11, 11,11]]],
  [7,14, [[7,3, 3,14, 18,14], [14,6, 14,20]]],
  [10,10, [[17,3, 4,3, 3,11, 13,10, 17,13, 17,17, 14,20, 3,20]]],
  [11,10, [[15,3, 8,3, 4,6, 3,12, 3,17, 6,20, 14,20, 17,17, 17,14, 14,11, 5,11]]],
  [10,7, [[3,6, 3,3, 17,3, 16,7, 9,15, 7,20]]],
  [10,10, [[6,3, 14,3, 16,5, 16,9, 14,11, 6,11, 4,9, 4,5, 6,3],
    [7,11, 3,14, 3,18, 5,20, 15,20, 17,18, 17,14, 13,11]]],
  [10,9, [[4,20, 12,20, 16,17, 17,12, 17,6, 14,3, 6,3, 3,6, 3,9, 6,12, 15,12]]],
];

// Cache the tooling. Re-sample it along the bowed leg every frame.
const springs = forms.map(([, , paths]) => {
  const die=new Gfx(21,23);
  for (const path of paths) for(let i=2;i<path.length;i+=2)
    die.thickLine(path[i-2],path[i-1],path[i],path[i+1],4.7);
  return die;
});

// A tinplate stencil with corner clips and cut-through joints.
const stamping = [
  ['..########..','.##########.','###......###','###......###','###......###','###......###','##........##','##........##','###......###','###......###','###......###','###......###','.##########.','..########..'],
  ['....####....','...#####....','..######....','.###.###....','..#..###....','.....###....','.....###....','.....###....','.....###....','.....###....','.....###....','.....###....','.##########.','.##########.'],
  ['..########..','.##########.','###......###','###......###','.........###','........###.','......####..','....####....','..####......','.###........','###.........','###.........','############','############'],
  ['.#########..','.##########.','.........###','.........###','.........###','........###.','...#######..','...#######..','........###.','.........###','.........###','.........###','.##########.','.#########..'],
  ['..###.......','..###.......','.###...###..','.###...###..','###....###..','###....###..','###....###..','###....###..','############','############','.......###..','.......###..','.......###..','.......###..'],
  ['############','############','###.........','###.........','###.........','###.........','##########..','###########.','.........###','.........###','.........###','.........###','###########.','##########..'],
  ['...########.','..#########.','.###........','###.........','###.........','###.........','##########..','###########.','###......###','###......###','###......###','###......###','.##########.','..########..'],
  ['############','############','###......###','........###.','.......###..','.......###..','......###...','......###...','.....###....','.....###....','....###.....','....###.....','...###......','...###......'],
  ['..########..','.##########.','###......###','###......###','###......###','.###....###.','..########..','..########..','.###....###.','###......###','###......###','###......###','.##########.','..########..'],
  ['..########..','.##########.','###......###','###......###','###......###','###......###','.###########','..##########','.........###','.........###','.........###','........###.','.#########..','.########...'],
].map(sprite);

function coil(g, n, cx, top, foot, end, wave, packed) {
  const h=end-top, die=springs[n];
  if(h<4) {
    g.fillRoundRect(foot-11,top,22,h,1);
    return;
  }
  // Wind from both ends. At maximum compression the two shoes and
  // their flat springs show no trace of either numeral.
  const free=round(h*(1-packed)), start=(h-free)>>1;
  for (let row=0;row<h;row++){
    const q=(row+.5)/h;
    if (row<start || row>=start+free) {
      if(row%3!==2)g.hline(round(cx+(foot-cx)*q)-9,top+row,18);
      continue;
    }
    const v=Math.floor(23*(row-start+.5)/free);
    const x=round(cx+(foot-cx)*q+wave*sin(PI*q))-10;
    for(let i=0;i<21;i++){
      if (!die.get(i,v)) continue;
      const ridge=(v+Math.floor(i*.14))%4===0;
      if (ridge && die.get(i-2,v) && die.get(i,v-1) && die.get(i,v+1) && !die.get(i+3,v)) continue;
      g.pixel(x+i,top+row);
    }
  }
}
const boot = sprite(`
  ..........#######...
  .........########...
  ....########.####...
  ..###..###########..
  .###.#############..
  ##################..
  ....................
  ##################..
`);
const claw = sprite(`
  .....####....
  ...########..
  ..##########.
  .####....####
  .###......###
  ###........##
  ###........##
  .###.........
  .####........
  ..####.......
  ....##.......
`);

function arm(g, side, x, y, swing, salute, grip) {
  const a=.38+.55*swing+salute*1.55;
  const bx=x+side*(9+2.5*swing), by=y+10-9*salute;
  const reach=4+6*sin(a);
  const cx=bx+side*(reach+4*grip), cy=by+13*cos(a)-grip*20;
  // Bend a corrugated hose at the elbow. Its white edges travel in
  // opposite directions as the arm reverses.
  for (let i=0;i<10;i++) {
    const q=i/9, v=1-q;
    const u=v*v*x+2*q*v*bx+q*q*cx;
    const w=v*v*y+2*q*v*by+q*q*cy;
    g.fillCircle(u,w,3.2,0);
    g.fillCircle(u,w,2.4);
    g.fillCircle(u+side,w,.75,0);
  }
  const angle=-side*(a*.78+salute*.55+grip*2.9);
  const c=cos(angle), s=sin(angle);
  // The pincer turns about its wrist as it grasps the key.
  const u=cx-4*s, v=cy+4*c;
  g.fillCircle(u,v,6.2,0);
  for(let j=-8;j<=8;j++) for(let i=-8;i<=8;i++){
    const sx=round((i*c+j*s)*-side)+6, sy=round(j*c-i*s)+5;
    if(sx>=0 && sx<13 && sy>=0 && sy<11 && claw.data[sy*13+sx])
      g.pixel(round(u)+i,round(v)+j);
  }
  g.fillCircle(x,y,5);
  g.fillCircle(x,y,3,0);
  g.fillCircle(x,y,1.2);
}

// A flat double-loop key in perspective, seen edge-on twice per spin.
// The thickness of its pressed edge keeps the shaft visible between turns.
function key(g,x,y,theta,tilt){
  const q=cos(theta), depth=sin(theta);
  // The key wobbles in its bearing, moving the bright axle off
  // the same few rows of glass.
  for(let i=0;i<22;i++){
    const mid=round(y+i*tilt/22);
    g.vline(x+i,mid-2,5);
    if(i>5) g.pixel(x+i,mid,0);
  }
  g.fillRect(x+4,y-4,3,9);
  y+=round(tilt);
  g.fillRoundRect(x+17,y-3,7,7,2);
  for(let i=-1;i<=1;i+=2){
    const u=x+22+i*(3*q+1.5*depth), v=y+6.5*i*q;
    const r=6.95*(1-.13*depth*i);
    g.fillEllipse(u,v,r,abs(q)*r+1.5);
    if(abs(q)>.18) g.fillEllipse(u,v,r-3.3,abs(q)*(r-3.3),0);
  }
}

function helmet(g,x,y,hour,blink,turn,antenna) {
  // A bent aerial, two rolled seams, and a grin stamped into the cheek.
  const tip=x-12+4*sin(antenna);
  g.line(x-11,y,tip,y-4).fillCircle(tip+.5,y-4,2.1);
  g.fillRoundRect(x-26,y,52,23,6);
  g.fillRoundRect(x-24,y+2,48,19,5,0);
  for(const side of [-1,1]){
    g.fillRect(x+side*26-2,y+6,4,12);
    g.vline(x+side*26,y+8,8,0);
    const ex=x+side*18;
    // Three-pixel eyes blink independently of the much taller stencils.
    g.fillEllipse(ex,y+10,2.25,Math.max(.9,3.25*(1-blink)));
    g.line(ex-2,y+5,ex+2,y+5-side);
    g.hline(ex-2,y+15,4);
  }
  const h=round(14*(1-turn));
  if(h>0) {
    for(let i=0;i<2;i++) {
      const s=stamping[hour[i]];
      for(let j=0;j<h;j++) {
        const row=Math.floor(14*(j+.5)/h);
        for(let a=0;a<12;a++) if(s.data[row*12+a]) g.pixel(x-13+i*14+a,y+10-(h>>1)+j);
      }
    }
  }
  if(turn>.05) {
    const half=round(12*turn);
    g.hline(x-half,y+10,2*half);
    g.hline(x-half,y+12,2*half);
  }
  g.line(x-5,y+18,x-3,y+19).hline(x-3,y+19,7).line(x+3,y+19,x+5,y+18);
}

function burst(g,x,y,age) {
  if(age<=0||age>=1) return;
  const r=10+age*50;
  for(let j=0;j<11;j++){
    const a=(j-5)*.53, u=x+r*sin(a), v=y+r*cos(a)+age*age*12;
    const size=(1-age)*3;
    g.line(u-size,v,u+size,v).line(u,v-size,u,v+size);
  }
}

export default {
  name:'Clockwork Shuffle',
  blurb:'The tin walker wears the hour on its face and the minutes for legs. Its key winds the legs flat, they spring back into new shapes, and on the hour the whole toy jumps.',
  module:'096-128x64', colour:'yellow', bus:'spi10', fps:60,
  frame(g,{fields:f,date,oled,night}) {
    oled.contrast(136-110*night);
    const t=+date/1000, e=f.sec>30?f.sec-60:f.sec;
    const hour=e<0?f.m===59:f.m===0;
    const gait=t*PI*1.4, phase=sin(gait);
    const fold=ease.inOutQuad(progress(e,-1.1,-.14))*(1-ease.outCubic(progress(e,.05,.68)));
    const jump=hour ? sin(PI*progress(e,.05,1.18)) : 0;
    const salute=hour ? sin(PI*progress(e,-1,1.7))**2 : 0;
    const boing=sin(PI*progress(e,.29,1.4)*3)*sin(PI*progress(e,.29,1.4))**2;
    const step=(1-fold)*(1-jump);
    const packed=progress(fold,.57,.97);
    const x=round(60+6.2*sin(.92*t)+1.4*sin(gait));
    const floor=round(60.5-1.4*cos(.52*t));
    const y=round(6.4+1.25*cos(2*gait)+17*fold+1.6*boing-jump*3);
    const spin=progress(e,-1.34,.67);
    const theta=1.03*cos(PI*t*.5)+2*PI*(hour?4:1)*ease.inOutQuad(spin);
    // The planks of the toy floor slide by underfoot.
    for(let j=0;j<6;j++){
      const u=(t*16+29*j)%174-20;
      g.hline(u,floor+1,16);
      g.hline(u+12,floor+2,6);
    }
    const grip=sin(PI*progress(e,-1.48,.8))**2;
    arm(g,-1,x-25,y+16,-phase*step,salute,0);
    arm(g, 1,x+25,y+16, phase*step,0,grip);
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      const foot=round(x+s*14+s*3*phase*step+s*6*jump);
      const footY=round(floor-2.9*Math.max(0,s*cos(gait))*step-jump*13);
      const top=y+24, end=Math.max(top+1,footY-8);
      const leg=x+s*13;
      const n=f.mm[i], [boss,ankle]=forms[n];
      g.fillRect(leg+round((boss-10)*(1-packed))-1,y+22,2,5);
      coil(g,n,leg,top,foot,end,step*phase*1.25+s*fold*2,packed);
      g.fillRect(foot+round((ankle-10)*(1-packed))-1,end-1,2,4);
      g.blit(boot,foot-13,footY-7);
    }
    key(g,x+26,y+13,theta,3.75*sin(t*2.23)*(1-grip));
    const blink=progress(cos(t*2.28),.977,.998);
    const turn=hour ? ease.inOutQuad(progress(abs(e),.48,.08)) : 0;
    helmet(g,x,y,f.hh,blink,turn,gait+2*boing);
    // Short ratchet marks at the rim, and a shower of sparks on release.
    if (grip>.19) {
      for (let i=0;i<3;i++){
        const v=theta+.42*i;
        g.line(x+48+12*cos(v),y+12+17*sin(v),x+48+15*cos(v),y+12+20*sin(v));
      }
    }
    if(hour) burst(g,x,floor-22,progress(e,.09,1.5));
  },
};
