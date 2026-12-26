// A continuous wash on rice paper. A white egret moves in front of a
// cinnabar sun. Its reflection and the two lines of type share one brush.
// Keep the dry breaks in the ink crisp, but let the reeds and bird glide.
import { Gfx, TAU, sin, cos, rand, mix, progress, lerp } from '../js/kit.js';

const AA = { aa:true };
const SOOT = 0x0f191e, SLATE = 0x405257, POOL = 0x648383;
const SHELL = 0xfffcf0, WASH = 0xb6c4be, ROUGE = 0xb52b21;
function sweep(t, a, b) {
  const u = progress(t,a,b);
  return u*u*(3-2*u);
}
const motion = (t, a,b,c,d) => sweep(t,a,b) - sweep(t,c,d);

// Calligraphy. Each knot is an x, y and brush width. Pressure increases on
// a downstroke, and drops quickly at a hook or when the wrist changes tack.
const SCRIPT = [
  [[[16,6,.7],[11,3,3.7],[5,7,5.8],[3,17,5.6],[5,25,4.8],[10,28,3.2],
    [17,25,2.5],[21,16,3.2],[20,8,5],[16,3,5.5],[11,5,.6]]],
  [[[.5,12,.2],[5,10,2.7],[12,4,4.2],[14,3,5.3],[13,13,5.6],[11,26,4.2],[9,29,.6]],
   [[2,29,.4],[7,27,3.2],[17,27,4.2],[22,29,.2]]],
  [[[2,11,.5],[4,6,4.4],[10,3,4.8],[17,4,5.5],[20,9,5.3],[17,14,4],[10,20,3.1],[2,27,3.9],
    [7,27,4.5],[16,26,5.1],[21,27,3.1],[24,24,.2]]],
  [[[1,8,.2],[8,4,3.9],[16,3,5],[19,6,4.8],[16,11,3.5],[9,15,2.6],
    [16,14.5,4],[20,17,5.2],[19,23,5.7],[13,27,4.6],[6,28,3.4],[1,24,.25]]],
  [[[10,.4,.5],[10,4,4],[6,12,4.5],[1.8,19,3.3],[8,20,3.5],[19,18,4.3],[24,19,.4]],
   [[18,5,.45],[17,9,4.8],[15,22,5.2],[14,28,3.6],[12,30.4,.2]]],
  [[[4,1,.4],[7,4,4.3],[15,4,5.2],[22,1,.5]],
   [[6,5,4.9],[4,13,4.1],[4,16,3.3],[11,13,2.7],[18,14,4.7],[20,19,5.2],[16,25,5.2],[9,28,4],[3,27,2.5],[.3,23,.3]]],
  [[[18,2,.4],[14,3,4.2],[7,10,5.7],[3,19,5.8],[5,26,4.9],[12,28,3],[19,24,3.8],
    [21,18,4.5],[17,14,4.4],[11,14,3],[6,19,.35]]],
  [[[.3,2,.35],[3,6,4],[10,5,4.1],[20,3,5.1],[19,8,4],[12,17,4.1],[7,26,5.3],[7,30,.3]],
   [[4,18,.3],[14,16,2.8],[20,16,.25]]],
  [[[15,2,.4],[7,4,4.9],[4,8,4.9],[8,13,4.5],[17,18,4.3],[20,24,5.2],[13,28,4.4],[5,27,3],
    [2.5,23,3.1],[6,18,3.6],[16,12,3.3],[19,6,4.4],[15,3,3.9],[10,4,.3]]],
  [[[18,9,.5],[15,4,4.3],[9,3,5.1],[3.5,8,5.6],[4,14,4.3],[11,17,3.1],[17,13,2.2],
    [20,7,4.3],[19,13,5.5],[15,21,5.8],[9,27,4.8],[3,29,.4]]],
];

// Interpolate the centre of the brush and its pressure together.
function trace(points, steps) {
  const knots = [points[0]];
  for (let i=1; i<points.length; i++) {
    const p=points[i-2] || points[i-1], q=points[i-1], r=points[i], s=points[i+1] || r;
    for (let j=1; j<=steps; j++) {
      const u=j/steps, v=1-u;
      knots.push(q.map((x,k)=> x+(r[k]-x)*u*u*(3-2*u) +
        .5*u*v*((r[k]-p[k])*v - (s[k]-x)*u)));
    }
  }
  return knots;
}

// On the device these ten small, three-bit masks can live in flash as runs.
// They include the fainter ink at the edge and gaps between the bristles.
const strokes = [];
function inkMask(n) {
  if (strokes[n]) return strokes[n];
  const m = new Gfx(28,34);
  for (const line of SCRIPT[n]) {
    const path=trace(line,6);
    // The outside hairs of the brush trail the hand. Leave one thin stroke
    // parallel to selected downstrokes, most visible next to a wide bend.
    for (let i=1; i<path.length; i++) {
      const [x,y,w]=path[i-1], [u,v,r]=path[i];
      if (w<3.5 || rand(i,n,9)<.17) continue;
      const side=(n%2 ? -1 : 1);
      m.thickLine(x+2+side*(w*.5+.96), y+1.2, u+2+side*(r*.5+.96), v+1.2,
        .72, 0xb4b4b4, AA);
    }
    for (const pass of [0,1]) for (let i=1; i<path.length; i++) {
      const [x,y,w]=path[i-1], [u,v,r]=path[i];
      const width=Math.max(.28,(w+r)*.5);
      m.thickLine(x+2,y+1,u+2,v+1,width+(pass?0:1.28),pass?0xffffff:0x383838,AA);
    }
    for (let i=1; i<path.length; i++) {
      const [x,y]=path[i-1], [u,v,r]=path[i];
      if (r<3.6 || rand(i,n)<.45) continue;
      m.thickLine(x+2+r*.29,y+.6,u+2+r*.29,v+.6,.47,0x000000,
        { aa:true, a:.12+.42*rand(i,n) });
    }
  }
  return strokes[n] = Array.from({length:34},(_,y)=>{
    const row=[];
    for(let x=0; x<28;) {
      const ink=m.buf[y*28+x]>>13, from=x++;
      while(x<28 && (m.buf[y*28+x]>>13)===ink) x++;
      if(ink) row.push([from,x-from,ink/7]);
    }
    return row;
  });
}

function inscription(g, digits, top, t, show, lower) {
  if (show<.09) return;
  const height=Math.round(32*show), fade=sweep(show,.09,.53);
  const tilt=(1-show)*(lower?9:-9);
  for (let j=0; j<2; j++) {
    const mask=inkMask(+digits[j]);
    const start=(lower?88:81)+j*27;
    const foot=top+32+(1-show)*(lower?2:11);
    const swing=1.8*sin(TAU*t/6 - j*.48 - (lower ? .9 : 0));
    for (let line=0; line<height; line++) {
      const v=(line+.5)/height, r=Math.floor(34*v);
      const x=start+(1-v)*(swing+tilt)+v*(1-v)*tilt;
      const y=Math.round(foot)-height+line, left=Math.floor(x), f=x-left;
      for (const [dx,w,a] of mask[r]) {
        const ink=a*fade;
        if (f<.065) g.hline(left+dx,y,w,SOOT,{a:ink});
        else {
          g.pixel(left+dx,y,SOOT,{a:ink*(1-f)});
          if(w>1) g.hline(left+dx+1,y,w-1,SOOT,{a:ink});
          g.pixel(left+dx+w,y,SOOT,{a:ink*f});
        }
      }
    }
    if (lower) {
      // Only the feet of the numerals survive below the broken waterline.
      for(let i=0;i<4;i++) {
        const dx=2.6*sin(TAU*t/3+i*2+j);
        for(const [u,w,a] of mask[29-i*3]) g.hline(start+u+dx,70+i*2,w,SLATE,{a:a*(.32-.06*i)*fade});
      }
    }
  }
}

function seal(g) {
  // A little reed-and-moon chop in the margin, in negative on cinnabar.
  g.fillPolygon([[138,12],[151,11],[152,26],[139,27]],ROUGE,AA);
  g.ring(144.8,19,4.9,5.7,SHELL,{aa:true,a:.82});
  g.stroke([[142,24],[145,20],[145,15]],1.45,SHELL,AA);
  g.stroke([[146,23],[147,18],[149,16]],1,SHELL,AA);
  g.fillCircle(142.7,17.2,1.1,SHELL,AA);
  g.pixel(139,24,SHELL).pixel(150,13,SHELL);
}

// A wash on rough paper. A second, wet, layer travels in front of it.
let paper;
function ground() {
  if(paper) return paper;
  const g = new Gfx(160,80);
  g.gradient(0,0,160,80,[[0,0xded9c6],[.45,0xf9f2d9],[.71,0xe1e6d9],[1,0xbccfc9]],{angle:70});
  for(let i=0;i<1000;i++) {
    const x=rand(i,26)*160, y=rand(i,43)*80;
    g.hline(x,y,i%7===0?2:1,i%2?SLATE:SHELL,{a:.085});
  }
  for(let i=0;i<94;i++) {
    const x=160*rand(i,7), y=62-rand(i,3)*(x<28?49:x<73?31:11);
    const lean=rand(i,6)*13-5;
    g.thickLine(x,64,x+lean,y,.55+rand(i,5)*1.45,POOL,{aa:true,a:.08+rand(i,11)*.14});
    if (i%3===0) g.thickLine(x+lean,y,x+lean*.8,y+6,2.85,POOL,{aa:true,a:.15});
  }
  return paper=g;
}

function horizon(g,t,night) {
  g.draw(ground(),0,0);
  if(night>0) g.fillRect(0,0,160,80,0x517284,{a:.34*night});
  const disc=mix(0xe35136,0xfff3bc,night);
  g.fillCircle(35.5,27.5,21.4,disc,AA);
  g.fillCircle(35.2,27,20.6,mix(0xf16341,SHELL,night),{aa:true,a:.86});
  for(let i=0; i<94; i++) {
    const a=rand(1,i)*TAU, r=20.7*rand(7,i);
    g.pixel(35.5+cos(a)*r,27.5+sin(a)*r,i%3 ? SHELL : ROUGE,{a:.14});
  }
  for(let i=0;i<8;i++) {
    const x=((t/(i%2?60:40)+rand(i,6))%1)*232-42;
    const y=29+rand(i,12)*27;
    g.fillEllipse(x,y,19+rand(i)*16,1.15+i*.23,SHELL,{aa:true,a:.14});
  }
  // Shallows, ink drifting to the edge of a water stain.
  g.gradient(0,62,160,18,[0xd3ddd0,0xaebfbb,0xf5eedb,0x9bb2ae],{a:.66});
  for(let i=0; i<42; i++) {
    const y=62+Math.floor(18*rand(i,18));
    const x=rand(i,5)*166-10 + 6*sin(TAU*t/6+i);
    g.hline(x,y,3+12*rand(i,13),i%3 ? SHELL : POOL,{a:.33});
  }
  for(let i=0;i<9;i++) {
    const x=37+4*sin(TAU*t/5+i*.8);
    const w=7+10*rand(i,33)+4*sin(TAU*t/3+i);
    g.hline(x-w,62+i*2,2*w,disc,{a:.34});
  }
}

function reed(g,x,h,lean,t,back) {
  const tip=x+lean+h*(.064*sin(TAU*t/6+x*.16)+.034*sin(TAU*t/2.5+x*.47));
  const color=back ? POOL : SOOT, a=back ? .56 : .91;
  const point=(v)=>[lerp(x,tip,v*v),73-h*v];
  g.stroke([point(0),point(.45),point(.75),point(1)],back ? .86 : 1.25,color,{aa:true,a});
  if(h>29) g.thickLine(...point(.83),...point(1),back?2.7:3.4,color,{aa:true,a});
  for(let i=0;i<2;i++) {
    const [u,v]=point(.1+i*.26), dir=(x%2===i?1:-1);
    const reach=dir*(i?8:12)+.45*(tip-x);
    g.fillPolygon([[u,v],[u+reach*.19,v-9],[u+reach*.54,v-14],
      [u+reach,v-17],[u+reach*.57,v-11],[u+reach*.38,v-5]],color,{aa:true,a});
  }
}

function ripples(g,x,y,t,strength) {
  for(let i=0;i<3;i++) {
    const p=(t+i/3)%1, w=2+p*22, d=1+p*3.6;
    const a=(1-p)*strength;
    g.stroke([[x-w,y],[x-w*.77,y+d*.63],[x,y+d],[x+w*.77,y+d*.63],[x+w,y]],.82,
      i===1 ? SHELL : SLATE,{aa:true,a});
  }
}

// The legs stay fixed in the water as the bird leans. During a step the
// ankle folds backwards and the long toes release from the water last.
function stilts(g,x,y,t,hop) {
  for (const side of [-1,1]) {
    const q=(t+(side===1?5:1))%8;
    const step=motion(q,1.35,2.2,2.48,3.15)*(1-hop);
    const ankleX=x+5*side-3-3.1*step;
    const footX=37+7*side+(side===1?7:4)*step-8*hop;
    const footY=65+side-5.4*step-5*hop;
    const thigh=[x+side*4,y+5], bend=[ankleX,55-4*step-7*hop], foot=[footX,footY];
    const c=side===1 ? SOOT : SLATE;
    g.thickLine(...thigh,...bend,2.25,c,AA);
    g.fillCircle(...bend,1.43,c,AA);
    g.thickLine(...bend,...foot,1.48,c,AA);
    for(let j=-1;j<=1;j++) {
      g.thickLine(...foot,footX+5.9-j*j*1.6,footY+j*.9+2.3*step+3*hop,.68,c,AA);
    }
    for(let row=0;row<6;row++) {
      const dx=sin(TAU*t/3+side+row*2)*1.7;
      g.hline(footX+dx-row*.65,67+row*2,2+row%2,SLATE,{a:.61*(1-step)*(1-hop)});
    }
    ripples(g,footX,66+side,t/3+side*.19+.5,.65*(1-hop));
  }
}

const FOLDED = [[12,0],[8,-6],[2,-9],[-8,-7],[-15,-4],[-25,2],[-18,1],
  [-25,5],[-14,4],[-20,7],[-10,6],[-6,7],[3,5],[8,4]];
const LIFTED = [[12,0],[10,-11],[6,-20],[-4,-27],[-19,-27],[-32,-31],[-28,-26],
  [-36,-25],[-27,-19],[-33,-17],[-26,-12],[-28,-9],[-13,-4],[0,2]];

function wing(g,x,y,lift,far) {
  const span=FOLDED.map(([a,b],i)=>[
    x+lerp(a,LIFTED[i][0],lift) + (far?8*lift:0),
    y+lerp(b,LIFTED[i][1],lift) - (far?1.8*lift:0),
  ]);
  g.fillPolygon(span,far ? 0xc7d2cd : SHELL,AA);
  g.stroke(span.slice(0,12),1.13,SLATE,{aa:true,a:.9});
  for (let i=0;i<4;i++) {
    const tip=span[5+i*2];
    g.fillPolygon([tip,[x+3-8*lift,y-5+2.1*i-4*lift],
      [x-5-10*lift,y-.2+2.1*i-7*lift]],POOL,{aa:true,a:far ? .46 : .25});
    g.thickLine(...tip,x+4-6*lift,y-5+2.4*i-6*lift,.8,SLATE,{aa:true,a:.59});
  }
}

function minnow(g,x,y,tilt,size) {
  const C=cos(tilt)*size, S=sin(tilt)*size;
  const fish=(u,v)=>[x+C*u-S*v,y+S*u+C*v];
  g.fillPolygon([[0,0],[3,-1.7],[7,-1],[10,0],[13,-2],[12,0],[13,2],[10,.6],
    [5,2],[2,1.7]].map(q=>fish(...q)),ROUGE,AA);
  g.thickLine(...fish(2,.6),...fish(8,.8),.7,0xffb24f,AA);
  g.fillCircle(...fish(2.5,-.55),.53,SOOT,AA);
}

function egret(g,t,dt,hour) {
  const dip=hour ? 0 : motion(dt,-.9,-.41,-.15,.83);
  const brace=hour ? 0 : motion(dt,-2.15,-1.1,-.85,-.51);
  const rise=hour ? motion(dt,-1.44,-.42,.55,1.6) : 0;
  const wings=hour ? motion(dt,-1.99,-.76,.79,1.94)*(.78+.22*cos(TAU*dt*1.23)) : 0;
  const stalk=sin(TAU*t/12);
  const x=34+2.3*stalk+dip*3-1.3*brace+.8*rise;
  const y=42+.87*sin(TAU*t/4)+1.15*brace-6*rise;
  stilts(g,x,y,t,rise);
  if(wings>.02) wing(g,x,y,wings*.96,true);

  // The neck is a pressure stroke, redrawn between an S and the extended
  // fishing pose. Both contours use exactly the same spine as the head.
  const look=1.6*sin(TAU*t/5)+1.8*stalk-3*brace;
  const bob=2.3*sin(TAU*t/6)+5.1*brace;
  const perched=[[11,0,10],[17,-5,8.1],[17,-10,6.3],[11,-15,5.2],[9,-21+bob*.4,4.6],
    [12+look*.6,-26+bob,4.1],[20+look,-27+bob,5.5]];
  const fishing=[[11,0,10],[16,-5,8],[19,-9,6.1],[24,-10,5.5],[30,-6,5],[33,0,4.3],[35,6,5.6]];
  const spline=perched.map(([a,b,w],i)=>[x+lerp(a,fishing[i][0],dip),
    y+lerp(b,fishing[i][1],dip),lerp(w,fishing[i][2],dip)]);
  const neck=trace(spline,3);
  for (const edge of [true,false]) for(let j=1;j<neck.length;j++) {
    const [a,b,w]=neck[j-1], [c,d,r]=neck[j];
    g.thickLine(a,b,c,d,(w+r)/2+(edge?1.8:0),edge?SLATE:SHELL,AA);
  }
  const chest=[[17,-5],[17,3],[13,8],[6,10],[-3,10],[-14,7],[-19,5],[-11,-3],[-2,-7],[9,-7]];
  const body=chest.map(([a,b])=>[x+a,y+b]);
  g.fillPolygon(body,SHELL,AA);
  g.stroke(body.slice(0,8),1.05,SLATE,AA);
  g.fillPolygon([[x-15,y+5],[x-7,y+8],[x+8,y+9],[x+12,y+6],[x,y+7]],WASH,AA);
  for(let j=0;j<3;j++) g.thickLine(x+3+j*2.5,y-3,x+1+j*2.2,y+5,.8,POOL,{aa:true,a:.43});
  wing(g,x,y,wings,false);

  const [hx,hy]=spline[6];
  const angle=lerp(.20+.14*sin(TAU*t/6)+.14*brace,1.02,dip);
  const c=cos(angle), s=sin(angle);
  const head=(u,v)=>[hx+u*c-v*s,hy+u*s+v*c];
  g.fillEllipse(hx,hy,6.7,4.6,SLATE,AA);
  g.fillEllipse(hx,hy,6.1,4,SHELL,AA);
  for(let j=0;j<2;j++) {
    const end=-1.3+j+1.5*sin(TAU*t/3+j);
    g.fillPolygon([head(0,-4.5),head(-7,-4.6+j),head(-18+j*3,end),
      head(-8,-2+j),head(-1,-2)],SLATE,AA);
    g.fillPolygon([head(1,-3.9),head(-7,-3.9+j),head(-16+j*3,end),
      head(-6,-2.25+j),head(-2,-.5)],SHELL,AA);
  }
  g.fillPolygon([[3,-1.3],[11,-.95],[21,1],[11,2.1],[4,2.9]].map(q=>head(...q)),SOOT,AA);
  g.fillPolygon([[3,-.8],[9,-.47],[18.3,.84],[9,1.36],[4,2.3]].map(q=>head(...q)),0xe99926,AA);
  g.fillCircle(...head(2,0),2.28,0xf0b63b,AA);
  const blink=motion(t%7.5,3.15,3.25,3.29,3.42);
  g.fillEllipse(...head(2.2,-.18),1.53,1.5-1.15*blink,SOOT,AA);
  g.fillCircle(...head(2.6,-.57),.55,SHELL,{ aa:true, a:1-blink });

  // A wriggling catch slips free. Use the tip at this instant as the
  // attachment point so a single still also has the right contact.
  if(!hour && dt>-.2 && dt<2.24) {
    const fall=progress(dt,1.39,2.24);
    const [px,py]=head(18,1.6);
    const fy=lerp(py,67,fall*fall);
    const tilt=1.93+.34*sin(dt*TAU*3)+fall*1.45;
    minnow(g,px-9*fall,fy,tilt,sweep(dt,-.2,.03)*(1-sweep(fall,.83,1)));
    if(fall>.82) ripples(g,px-9*fall,66,fall-.82,.72);
  }
}

function spray(g,dt,hour) {
  const age=dt+.44;
  if(age<=0 || age>1.76) return;
  const amount=hour?24:23;
  if(!hour) {
    // A plume breaks up into flying drops just as the lower ink gives way.
    const plume=motion(age,0,.21,.34,.86);
    if(plume>0) {
      const end=86+52*sweep(age,0,.84);
      const arch=trace([[78,65],[80,65-plume*8],[(end+78)*.5,65-plume*19],
        [end-3,65-plume*16],[end,65-plume*7]],2);
      const trough=arch.slice(2,-1).reverse().map(([a,b])=>[a-1,b+2.6*plume]);
      g.fillPolygon([...arch,...trough],POOL,{ aa:true,a:.54*plume });
      g.stroke(arch,1.5,SHELL,{ aa:true,a:.82*plume });
    }
  }
  for(let i=0;i<amount;i++) {
    const u=progress(age,.26*rand(i,2),.59+1.16*rand(i,5));
    if(u<=0 || u>=1) continue;
    const x=(hour?36:78)+u*((hour?127:73)*rand(5,i)-12);
    const y=66-(hour?52:37)*(4*u*(1-u))*(.28+rand(i,12)*.72);
    const w=1.84*(1-u*u)*sweep(u,0,.13);
    g.thickLine(x,y,x+1.5*w,y-(1-2*u)*2.2*w,w,
      i%3===1 ? SHELL : SLATE,{aa:true,a:.87});
  }
  ripples(g,hour?39:81,66,age*.47,.94*(1-age/1.76));
}

function flight(g,dt) {
  if (dt<-.82 || dt>.96) return;
  // A chevron. The leader breaks out of the inscription first.
  for(let i=0;i<8;i++) {
    const j=i<=4?i:i-4;
    const u=progress(dt,-.82,.78+j*.04);
    const r=(5.3+2.8*rand(i,5))*motion(u,.1,.36,.68,.96);
    if(r<.05) continue;
    const x=70+84*u+j*(i<=4?-10:8);
    const y=67-98*u+j*(i<=4?7:9);
    const flap=sin(i*.71+TAU*u*2.45)*r;
    const path=[[x-r,y-flap],[x-r*.45,y-2],[x,y],[x+r*.42,y-3],[x+r*.87,y-flap-3]];
    g.stroke(path,r*.22,SOOT,AA);
    g.thickLine(x-2,y+2,x+3,y-2,r*.25,SOOT,AA);
  }
}

export default {
  name: 'Reed Ink',
  blurb: 'Read the hour above the minute in the reed bed. A fishing egret splashes fresh ink into the lower pair and a whole flock lifts both rows on the hour.',
  fps: 30,
  frame(g,ctx) {
    const { h,m,hh,mm,sec }=ctx.fields;
    const t=h*3600+m*60+sec, dt=sec<30?sec:sec-60;
    const hour=m===(dt<0?59:0);
    const high=hour ? 1-motion(dt,-.66,-.08,.12,1.08) : 1;
    const low=1-motion(dt,hour?-.82:-.39,-.06,.05,hour ? .91 : .72);
    ctx.lcd.backlight(.96-.65*ctx.night);
    horizon(g,t,ctx.night);
    for(const [x,h,d] of [[4,39,8],[7,44,13],[23,57,-8],[157,42,-4],[151,26,4]]) {
      reed(g,x,h,d,t,true);
    }
    egret(g,t,dt,hour);
    inscription(g,hh,2,t,high,false);
    inscription(g,mm,36,t,low,true);
    seal(g);
    for(const [x,h,d] of [[3,52,10],[12,25,-4],[18,41,-16],[157,32,-1],[162,21,-10]]) {
      reed(g,x,h,d,t,false);
    }
    spray(g,dt,hour);
    if(hour) flight(g,dt);
  },
};
