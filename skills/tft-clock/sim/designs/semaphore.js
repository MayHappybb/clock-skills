// A cliff-top signal station as a two-colour linocut over a few planes of
// enamel. Read down the bluff, dark hours above light minutes. The signal
// keeper works the flags for a little tug. A twin-stack liner gets the
// full salute and both sets of vanes at each change of hour.
//
// Every numeral is a linkage of rigid blades. Pull the halyard and its
// bearings concertina into a horizontal bundle. Let it out and the other
// stops on the pivots give the new shape. The flags tell a separate story.
import { TAU, sin, cos, mix, rand, progress } from '../js/kit.js';

const smooth = (t,a,b) => {
  const v=progress(t,a,b);
  return v*v*(3-2*v);
};
const aa = {aa:true};
const navy = 0x0b1c35, flags = 0xf1381f, linen = 0xfff5d2;
const amber = 0xffb923, rust = 0xad2924;

// Contours are in a 14 by 22 grid. The arrows give the stowed bearing
// of each successive link. Choosing the elbow direction individually
// keeps the arms clear of their neighbours for the whole stroke.
function bars(turns,...xy) {
  const links=[], xx=[], yy=[];
  for (let j=0;j<xy.length;j+=2){
    const x=xy[j], y=xy[j+1];
    xx.push(x); yy.push(y);
    if(!j) continue;
    const dx=x-xy[j-2], dy=y-xy[j-1];
    const angle=Math.atan2(dy,dx);
    const stow=turns[j/2-1]==='>' ? 0 : Math.PI;
    const sweep=(stow-angle+TAU*1.5)%TAU-Math.PI;
    links.push({angle,sweep,r:Math.hypot(dx,dy)});
  }
  return {links, x:(Math.min(...xx)+Math.max(...xx))/2-7,
    y:(Math.min(...yy)+Math.max(...yy))/2-11};
}
const alphabet = [
  [bars('>><',3,0,13,0,14,11,11,22),bars('<<>',11,22,1,22,0,11,3,0)],
  [bars('><>',1,6,8,0,8,11,8,22),bars('>',2,22,14,22)],
  [bars('<><',0,5,4,0,13,0,14,7),bars('><>',14,7,6,14,0,22,14,22)],
  [bars('><><><',0,0,14,0,6,10,14,12,13,19,9,22,0,21)],
  [bars('<>',9,0,0,14,15,14),bars('>',11,7,11,22)],
  [bars('<>>',14,0,1,0,0,10,10,10),bars('><<',10,10,14,13,12,22,1,22)],
  [bars('<<',12,0,3,5,0,12),bars('<>><<',0,12,1,22,12,22,14,13,10,10,1,11)],
  [bars('><>',0,0,14,0,10,10,6,22)],
  [bars('<<>><',7,11,1,6,2,0,12,0,13,6,7,11),bars('<<>><',7,11,0,15,1,22,13,22,14,15,7,11)],
  [bars('>>',2,22,12,16,14,10),bars('><<>>',14,10,13,0,2,0,0,9,4,12,13,11)],
];

// Each blade first turns edge-on to expose a thin red back and a gap
// at the knuckle. Only these separate links move. The broad, high-contrast
// faces never sweep through a different figure on the way to their stops.
function signal(g,cx,cy,d,lower,fold) {
  const base = lower ? linen : navy;
  const unlock = smooth(fold,0,.16);
  const packed = smooth(fold,.78,.965);
  const travel = smooth(fold,.12,.985);
  const face = mix(base,flags,unlock);
  const bolts = [];
  const bearing = mix(lower ? rust : amber,lower ? amber : navy,unlock);
  if (packed < 1) {
    for (const {links,x,y} of alphabet[d]) {
      const pts=[[0,0]];
      let u=0,v=0,x0=0,x1=0,y0=0,y1=0;
      for (const {angle,sweep,r} of links) {
        const a=angle+travel*sweep;
        u+=r*cos(a); v+=r*sin(a);
        pts.push([u,v]);
        x0=Math.min(x0,u); x1=Math.max(x1,u);
        y0=Math.min(y0,v); y1=Math.max(y1,v);
      }
      const left=cx+x*(1-travel)-(x0+x1)/2;
      const top=cy+y*(1-travel)-(y0+y1)/2;
      const loc=pts.map(([a,b])=>[left+a-.115*(top+b-cy),top+b]);
      const o = {aa:true,a:1-packed};
      for (let j=1;j<loc.length;j++) {
        const [ax,ay]=loc[j-1], [bx,by]=loc[j];
        const len=links[j-1].r, dx=(bx-ax)/len, dy=(by-ay)/len;
        const p=(a,b)=>[ax+a*dx-b*dy,ay+a*dy+b*dx];
        const half=2.63-1.36*unlock, end=Math.min(-2+3.83*unlock,len*.36);
        const cut=Math.min(.65,(len-2*end)*.4);
        g.fillPolygon([p(end,-half*.74),p(end+cut,-half),p(len-end,-half),
          p(len-end,half*.72),p(len-end-cut,half),p(end,half)],face,o);
        if ((j===1||len>12) && len>6.5) {
          const m=len*.42;
          g.fillPolygon([p(m,-half),p(m+1.7,-half),p(m+.6,half),p(m-1,half)],
            mix(flags,linen,unlock),o);
        }
      }
      bolts.push(...loc);
    }
    for (const [x,y] of bolts)g.fillCircle(x,y,.82,bearing,{aa:true,a:1-packed});
  }
  if (packed>0) {
    const o={aa:true,a:packed};
    g.fillRect(cx-9,cy-2,18,4,flags,o);
    g.fillRect(cx-7,cy-2,2,4,linen,o);
    g.fillRect(cx+5,cy-2,2,4,linen,o);
    g.fillCircle(cx,cy,2.65,navy,o);
    g.fillCircle(cx,cy,1.25,amber,o);
  }
}

function cliff(g,t,spring,blue,aqua) {
  // Hard edges on the stationary cuts. The triangular white facets of
  // the cliff and the dazzle pattern on the passing liner rhyme.
  g.fillPolygon([[0,36],[60,40],[69,52],[73,65],[93,70],[87,80],[0,80]],navy);
  g.fillPolygon([[0,35],[65,39],[60,42],[0,39]],flags);
  g.fillPolygon([[0,39],[15,40],[0,60]],blue);
  g.fillPolygon([[0,60],[12,51],[0,73]],aqua);
  g.fillPolygon([[0,77],[8,57],[4,79],[22,76],[23,80],[0,80]],blue);
  g.fillPolygon([[59,42],[66,42],[76,58],[69,55],[83,68],[64,65]],blue);
  g.fillPolygon([[63,41],[83,58],[70,52]],linen);
  g.fillPolygon([[68,54],[82,65],[70,61]],aqua);
  g.fillPolygon([[62,65],[89,70],[68,72],[62,77]],blue);
  g.fillPolygon([[79,71],[96,64],[113,67],[129,62],[146,70],[160,62],[160,80],[70,80]],navy);
  g.fillPolygon([[67,78],[101,67],[91,79],[104,77],[100,80],[61,80]],aqua);
  g.fillPolygon([[113,80],[127,68],[121,78],[143,70],[130,80]],blue);
  g.fillPolygon([[138,80],[160,67],[160,75]],linen);
  g.fillPolygon([[76,70],[92,65],[111,65],[129,70],[105,69],[99,73],[94,70]],linen);
  g.fillPolygon([[98,75],[104,69],[118,70],[105,71]],blue);
  // Spray flashes along the base of the headland.
  for(let i=0;i<8;i++){
    const p=(3*t/TAU+rand(i,9))%1;
    const x=84+64*rand(i,4)-7*p;
    const y=68-(4+8*spring+5*rand(i,7))*4*p*(1-p);
    g.thickLine(x,y,x+1.6,y-.65,1.1,linen,{aa:true,a:4*p*(1-p)});
  }
}

function bird(g,x,y,a,w,c,alpha=1) {
  const tip=2.1*sin(a);
  const v = alpha*smooth(x,61,75);
  g.stroke([[x-w,y+tip],[x-w*.55,y-1],[x,y+1],[x+w*.4,y-1],[x+w,y+tip]],1,c,{aa:true,a:v});
}

function tug(g,x,y,t,blue) {
  // Smoke pulled into a long skein by the offshore wind.
  for(let i=0;i<5;i++) {
    const u=(8*t/TAU+i*.2)%1;
    g.fillEllipse(x-1-17*u,y-9-4*u,1.4+2*u,.8+u,blue,{aa:true,a:(1-u)*smooth(u,0,.09)});
  }
  g.fillPolygon([[x-11,y-4],[x+7,y-4],[x+13,y-6],[x+9,y],[x-8,y]],navy,aa);
  g.thickLine(x-8,y,x+8,y,1.1,flags,aa);
  g.fillRect(x-6,y-7,13,3,linen);
  g.fillRect(x-4,y-10,3,5,navy);
  g.fillRect(x-4,y-9,3,2,flags);
  g.fillRect(x+1,y-9,5,5,linen);
  g.fillRect(x+1,y-8,5,2,navy);
  g.vline(x+4,y-13,4,navy);
  g.hline(x+1,y-13,4,flags);
  g.thickLine(x+8,y,x+14,y-1,1,linen,aa);
}

// A large two-funnel visitor crosses from starboard. The gust blows
// smoke back over the stacks and brings a whole flock off the rocks.
function liner(g,h,t,blue) {
  if (h < -8 || h > 11) return;
  const x=134-11*h, y=56+1.3*sin(18*t);
  const p=(u,v)=>[x+u,y+v];
  for (const u of [0,15]) {
    for(let j=0;j<8;j++){
      const e=(10*t/TAU+j*.125)%1;
      g.fillEllipse(x+u+3-24*e,y-20-6*e,3+3*e,2,navy,{aa:true,a:.66*(1-e)*smooth(e,0,.13)});
    }
    g.fillPolygon([p(u,-12),p(u+1,-21),p(u+8,-21),p(u+7,-12)],flags,aa);
    g.fillRect(x+u+1,y-22,7,3,navy);
  }
  g.fillRect(x-15,y-13,41,9,linen);
  g.fillRect(x-17,y-14,45,2,navy);
  for (let k=-14;k<25;k+=4)g.fillRect(x+k,y-11,2,2,blue);
  g.thickLine(...p(-18,-7),...p(-19,-26),1,navy,aa);
  g.thickLine(...p(-18,-23),...p(-32,-6),.65,navy,aa);
  g.fillPolygon([p(-34,-11),p(-27,-7),p(33,-7),p(30,0),p(-29,0)],navy,aa);
  for(let j=-23;j<22;j+=13)g.fillPolygon([p(j,-7),p(j+8,-7),p(j+1,0),p(j-5,0)],blue);
  g.thickLine(...p(-33,0),...p(32,0),1.8,linen,aa);
}

function coast(g,t,h,spring,night,blue,aqua) {
  // A pale bank of sky isolates the hour signal in the top left.
  const paper=mix(0xffe4ae,0xb7b0c1,night);
  g.clear(paper);
  g.fillPolygon([[57,0],[160,0],[160,48],[87,44]],mix(0xffcf86,0x364766,night));
  g.fillCircle(108,28,25,mix(0xec4e2c,0xffd993,night),aa);
  for(let k=0;k<7;k++) {
    const x=188-151*((t/TAU*(2+k%2)+rand(k))%1);
    const y=2+k*6;
    g.fillPolygon([[x-20,y],[x+6,y-1.2],[x+15,y],[x-2,y+.7]],linen,
      {aa:true,a:(.35+.22*rand(k,7))*smooth(x,42,74)});
  }
  g.fillPolygon([[54,49],[65,30],[74,32],[82,45],[100,49]],aqua);
  g.fillPolygon([[56,50],[65,31],[67,43],[74,49]],blue);
  g.fillPolygon([[140,49],[151,37],[160,34],[160,50]],aqua);
  g.fillPolygon([[143,48],[159,38],[153,46],[160,41],[160,50]],blue);
  g.fillRect(0,49,160,31,blue);
  g.fillRect(0,49,160,5,aqua);
  for(let k=0;k<5;k++){
    const x=198 - 167*((2*t/TAU+rand(k,3))%1);
    const y=6+12*rand(k,6)+2*sin(9*t+k);
    if(x>60)bird(g,x,y,42*t+k,2.5+k*.55,navy);
  }
  if (spring>0) {
    for(let k=0;k<8;k++){
      const x=149 - (h+6)*(10+rand(k)*5)+k*4;
      if(x>61)bird(g,x,5+3*k+5*sin(12*t+k),61*t+k,4,navy,spring);
    }
  }
  tug(g,140+5*sin(2*t)+41*spring,53+.75*sin(22*t),t,blue);
  g.clip(61,0,99,80);
  liner(g,h,t,blue);
  g.unclip();
  // Knives of reflected light on the short sea.
  for(let i=0;i<33;i++){
    const x=173-125*((t/TAU*(4+i%4)+rand(i,2))%1);
    const y=54+14*rand(i,7)+sin(t*18+i);
    const w=3+12*rand(i,9);
    g.fillPolygon([[x,y],[x+w,y-.9],[x+w*.55,y+1.1]],i%3? aqua:linen,aa);
  }
}

// Angles of the two poles above the local horizontal. A little hesitation
// at each pose gives the keeper time to read a reply from the boat.
const poses=[[.93,.04],[.16,1.14],[.21,.31],[1.22,.38],[.08,.96],[.64,.31],
  [.92,.63],[.14,1.2],[.51,.09],[1.16,.17],[.76,1.03],[.04,.27]];

function flag(g,x,y,d,a,t) {
  const dx=d*cos(a),dy=-sin(a);
  const p=(u,v=0)=>[x+dx*u+d*v*sin(a),y+dy*u+v*cos(a)];
  const tip=p(30), grip=p(14);
  g.thickLine(...p(12),...tip,1.55,navy,aa);
  g.fillCircle(...tip,1.35,amber,aa);
  // Red and gold diagonal sewn through a moving fold in the cloth.
  const cloth=(u,v) => {
    const [x0,y0]=p(29-u*11,v*14);
    const w=v*sin(58*t+d+1.1*u-6*v);
    return [x0-1.8*v+1.2*w,y0+1.8*w+.65*sin(41*t)*v];
  };
  const low=[], high=[], seam=[];
  for(let i=0;i<=5;i++){
    const v=i/5;
    low.push(cloth(1,v)); high.push(cloth(0,v)); seam.push(cloth(v,v));
  }
  g.fillPolygon([...high,...[...low].reverse()],flags,aa);
  g.fillPolygon([...low,...[...seam].reverse()],amber,aa);
  g.stroke([...high,...[...low].reverse()],.91,navy,aa);
  g.stroke(seam,.78,linen,{aa:true,a:.83});
  g.fillPolygon([cloth(0,.46),cloth(1,.56),cloth(1,.68),cloth(0,.58)],rust,{aa:true,a:.36});
  // An elbow slightly below the line of the pole.
  const elbow=p(7,2.3);
  g.stroke([[x,y],elbow,grip],5.9,navy,aa);
  g.stroke([[x,y-.45],elbow,p(11)],4.4,amber,aa);
  g.thickLine(...p(11),...p(13),3.8,linen,aa);
  g.fillCircle(...grip,2.35,navy,aa);
}

function keeper(g,t,sec,pull,spring,blue) {
  const w=sin(11*t)+.42*sin(32*t);
  const x=105+1.3*w+1.8*pull, y=33.5+sin(17*t)+1.4*pull;
  // Wide stance on slippery slate.
  g.fillPolygon([[96,48],[107,50],[96,64],[89,69],[84,69],[85,66],[89,64]],navy,aa);
  g.fillPolygon([[103,48],[111,49],[115,66],[121,68],[122,71],[109,70]],navy,aa);
  g.fillPolygon([[97,52],[100,55],[90,65]],blue);
  g.fillPolygon([[93,60],[98,55],[94,63]],linen);
  g.fillPolygon([[107,52],[111,54],[111,65]],blue);
  g.fillPolygon([[110,55],[112,55],[114,66]],linen);
  const phase=sec/5,k=Math.floor(phase),u=smooth(phase-k,.55,.97);
  for(const d of [-1,1]){
    const i=d<0?0:1;
    const from=poses[k][i],to=poses[(k+1)%12][i];
    const signal=from+(to-from)*u + .062*sin(17*t+2*d);
    const turn=d===1 ? 1.21 : -.28;
    const pose=signal+(turn-signal)*pull;
    const a=pose+(1.14+.14*d*sin(22*t)-pose)*spring;
    flag(g,x+5*d,y,d,a,t);
  }

  const p=(u,v)=>[x+u,y+v];
  // Oilskin billows out on the wind. The folds change in the gust.
  g.fillPolygon([p(-5,-3),p(5,-4),p(9,3),p(7,14),p(12,21),
    [101,56],[85+w*2,50],[93,42]],navy,aa);
  g.fillPolygon([p(-5,-3),p(4,-3),p(7,1),p(5,13),p(9,18),
    [101,53],[87+w*2,48],[95,41]],amber,aa);
  g.fillPolygon([p(-4,-1),p(-2,10),[94,49],[100,52],[87+w*2,48]],0xdb5d1f,aa);
  g.fillPolygon([p(2,0),p(4,1),p(3,13),p(6,17),p(2,16)],linen,aa);
  g.thickLine(...p(-8,9),...p(5,10),2.2,navy,aa);
  g.fillRect(x,y+8,3,3,flags);
  // Head in profile, cap peak pointing towards the tug.
  g.fillPolygon([p(-4,-13),p(5,-15),p(7,-8),p(9,-7),p(6,-6),
    p(5,-2),p(-2,-3),p(-5,-8)],navy,aa);
  g.fillPolygon([p(-2,-12),p(5,-12),p(6,-9),p(8,-7),p(5,-7),
    p(4,-4),p(1,-5),p(0,-9),p(-2,-8)],0xf49758,aa);
  g.fillCircle(...p(4,-9),.87,navy,aa);
  g.fillPolygon([p(-4,-11),p(-9,-17),p(-5,-19),p(5,-18),
    p(7,-15),p(11,-13),p(9,-12)],navy,aa);
  g.fillPolygon([p(-4,-13),p(-7,-16),p(-4,-18),p(4,-17),p(5,-15)],linen,aa);
  g.fillCircle(...p(2,-15),1.33,flags,aa);
  g.fillPolygon([p(-7,-6),p(4,-4),p(3,-1),p(-3,1),p(-9,-3)],rust,aa);
  g.fillPolygon([p(-4,-5),p(-14,-5+w),p(-24,-10-w*2),p(-21,-6-w*2),
    p(-25,-5-w),p(-15,-1+w),p(-4,-2)],rust,aa);
  g.fillPolygon([p(-4,-5),p(-14,-5+w),p(-24,-10-w*2),p(-20,-6-w*2),
    p(-15,-3+w),p(-4,-2)],flags,aa);
}

function halyard(g,pull,hourFold,blue){
  // A cast-iron arm, pulley and counterweight. The two mechanisms are
  // interlocked only during a full salute.
  g.thickLine(63,42,58,8,1.6,navy,aa);
  g.thickLine(58,8,68,41,1,navy,aa);
  g.stroke([[58,8],[54,36],[6,38]],.9,navy,{a:.77,aa:true});
  g.fillCircle(58,8,3,navy,aa);
  g.fillCircle(58,8,1.6,amber,aa);
  const q=1-.69*pull;
  g.fillPolygon([[56+10*q,6+33*q],[60+10*q,5+33*q],
    [62+10*q,10+33*q],[58+10*q,11+33*q]],flags,aa);
  g.thickLine(6,38,9,76,1.3,blue,aa);
  g.fillCircle(6,38,3.4,navy,aa);
  g.fillCircle(6,38,1.9,amber,aa);
  g.fillRect(6,43+22*hourFold,5,7,flags);
}

export default {
  name:'The Semaphore Keeper',
  blurb:'Read dark hours above pale minutes on the headland. Hinged vanes fold at a pull on the halyard, and the keeper raises both flags for an ocean liner on the hour.',
  fps:30,
  frame(g,{fields:f,night,lcd}){
    lcd.backlight(1-.62*night);
    const t=TAU*f.sec/60;
    const s=f.sec<30 ? f.sec : f.sec-60;
    const h=(f.m<30?f.m:f.m-60)*60+f.sec;
    const pull=smooth(s,-2,-.08)*smooth(s,2.27,.14);
    const spring=smooth(h,-6,-1.1)*smooth(h,6.5,1.1);
    const blue=mix(0x205d82,0x193d66,night), aqua=mix(0x70bab5,0x61869b,night);
    coast(g,t,h,spring,night,blue,aqua);
    cliff(g,t,spring,blue,aqua);
    keeper(g,t,f.sec,pull,spring,blue);
    halyard(g,pull,Math.abs(h)<10 ? pull : 0,blue);
    const time=f.hh+f.mm;
    for(let i=0;i<4;i++){
      const lower=i>=2, right=i%2;
      const u=lower ? s : h;
      const half=1.29+.19*right;
      const fold=smooth(u,-half,-.06)*smooth(u,half+.22,.14);
      signal(g,(lower?24:15)+26*right,lower?58:19,time[i],lower,fold);
    }
  }
};
