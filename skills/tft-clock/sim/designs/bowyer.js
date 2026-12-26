// Dead Centre. A round clock seen over a bow grip. The horizontal plane
// of the drawing hand runs into a tilted shaft. The dial itself stays
// face-on, even through the close-up, so its angles always tell the truth.
// Baked autumn colours, brass, black lacquer and the five target inks.
import { Gfx, sin, cos, TAU, lerp, ease, mix, rand, progress } from '../js/kit.js';

const aa={aa:true};
const INK=0x1b1827, WOOD=0x7f3932, BRASS=0xe58a39, SUN=0xffc63b;
const BONE=0xfff3cf, WHITE=0xffffef, TEAL=0x13615e, RED=0xd6263f;
const frac=x=>x-Math.floor(x);
const soften=(x,a,b)=>ease.inOutQuad(progress(x,a,b));

function glade(g,t,night,sway) {
  const deep=mix(0x18493f,0x133349,night), glow=mix(0xeef19a,0x64948f,night);
  const mist=mix(0x9ccc77,0x397270,night);
  g.radial(51,23,82,[mix(0xfff2bc,0x99b09d,night),glow,mist,deep]);
  for(let k=0;k<6;k++) {
    const x=16*k-3+rand(4,k)*10+sway*rand(k,0)*3;
    const width=0.7+rand(k,5)*8;
    g.fillRect(x,0,width,80,deep,{a:0.1+0.18*rand(k,3)});
  }

  // The near bamboo is backlit and moves a little more than the woods.
  for(const [cx,w,slant] of [[0,8,2],[75,3,-4],[155,9,6]]){
    const x=cx+sway*2.4;
    g.thickLine(x,-3,x+slant,82,w,deep,aa);
    g.thickLine(x+0.37*w,-3,x+slant+0.37*w,82,0.21*w,mist,{aa:true,a:0.54});
    for(let j=0;j<4;j++){
      const y=3+j*23+cx%13, dx=x+slant*y/80;
      g.thickLine(dx-w*0.55,y,dx+w*0.55,y-1,1.5,deep,aa);
    }
  }
  for(let k=0;k<22;k++) {
    const x=rand(k,16)*91, y=rand(k,17)*80;
    const r=0.8+rand(k,21)*3.7;
    g.fillCircle(x+sway*1.3,y,r,WHITE,{a:0.1+0.07*sin(k+t*TAU/3),aa:true});
  }
  for(let j=0;j<2;j++){
    const root=j?78:2;
    for(let i=0;i<8;i++){
      const x=root+(j?-1:1)*rand(j,i,5)*23;
      const y=rand(j,i,6)*15-8;
      const wind=sin(i+TAU*t/5)*2;
      const d=(j?-1:1)*(8+rand(i,2)*12)+wind;
      g.fillPolygon([[x,y],[x+0.48*d,y+2],[x+d,y+11],[x+0.4*d,y+7]],deep,{aa:true,a:0.76});
    }
  }
  // One pair of turning autumn leaves follows the prevailing breeze.
  for(let i=0;i<2;i++) {
    const u=frac(0.25+0.5*i+t/12);
    const x=62+8*cos(u*TAU*2+i), y=98*u-9;
    const angle=u*TAU*3+0.23*sin(t*TAU/3);
    const dx=cos(angle), dy=sin(angle);
    const p=(a,b)=>[x+a*dx-b*dy,y+a*dy+b*dx];
    g.fillPolygon([p(-5,0),p(-1,-2.1),p(4.5,0),p(0,2)],BRASS,aa);
    g.fillPolygon([p(-3,0),p(4.5,0),p(0,2)],WOOD,aa);
  }
  for(let i=0;i<14;i++) {
    const cycle=frac(rand(i,7)+t/(i%2?10:15));
    const x=rand(i,8)*173-10+17*sin(cycle*TAU+i);
    const y=cycle*98-8;
    g.thickLine(x,y,x+1.2*cos(i+t*TAU/3),y+0.85,0.65+rand(i,9),BONE,aa);
  }
}

// Four small, brush-ended numerals on the straw-coloured outer ring.
// Paths run in a 4 x 6 box around the centre of each mark.
const MARKS=[
  [-31.4,0, [[0.9,0.3],[0,0.3],[-1.7,-0.6],[-1.7,-2],[-0.7,-3],[0.6,-3],[1.8,-1.8],[1.8,1.4],[0.2,3],[-1.4,3]]],
  [-2.9,-31.4,[[-1.2,-1.7],[0.7,-3],[0.7,3]]],
  [2.4,-31.4,[[-1.7,-1.8],[-0.7,-3],[0.8,-3],[1.8,-2],[1.8,-1],[-1.7,2.3],[-1.7,3],[1.8,3]]],
  [31.4,0,[[-1.8,-3],[1.5,-3],[1.5,-2],[-0.4,0],[0.6,0],[1.8,1],[1.8,1.8],[0.7,3],[-1.7,3]]],
  [0,31.4,[[1.2,-3],[-0.3,-3],[-1.8,-1.2],[-1.8,1.7],[-0.7,3],[0.7,3],[1.8,1.8],[1.8,0.6],[0.6,-0.4],[-1.3,-0.4]]],
];

function paper(g,x,y,z) {
  // The painted rings are baked into circles. The sixty divisions
  // remain radial and every fifth one is a little black dart.
  const p=(r,a)=>[x+r*z*sin(a),y-r*z*cos(a)];

  for(const [r,c] of [[39,INK],[38,BRASS],[37.1,INK],[36.5,BONE],[27.1,INK],[24.9,0x3c3541],[22.5,0x151d2c],
                         [20.5,0x2bacc2],[17.8,0x258caa],[15.2,RED],[12.4,0xec473b],[9.9,SUN],[5.6,0xffdf5b]]){
    g.fillCircle(x,y,r*z,c,{aa:r<39});
  }

  for(let i=0;i<60;i++) {
    const a=TAU*i/60;
    if(i%15===0) continue;
    if(i%5===0) g.fillPolygon([p(35.7,a-0.053),p(35.7,a+0.053),p(28,a)],INK,aa);
    else if(i!==1 && i!==59)
      g.thickLine(...p(34,a),...p(35.7,a),0.94*z,WOOD,aa);
  }
  for(const [cx,cy,path] of MARKS) {
    g.stroke(path.map(([u,v])=>[x+(u+cx)*z,y+(v*0.88+cy)*z]),1.5*z,INK,aa);
  }
}

// An 80 x 80 static dial texture (12.5 KiB of RGB565 in flash).
// During the hourly push-in draw the curves at their new scale.
const FACE=new Gfx(80,80).clear(0xff00ff);
paper(FACE,40,40,1);

function target(g,x,y,z,t,night) {
  g.fillCircle(x+0.9*z,y+1.4*z,39*z,INK,{a:0.48,aa:true});
  if(z===1) g.draw(FACE,x-40,y-40,{key:0xff00ff});
  else paper(g,x,y,z);
  const a=t*TAU/60;
  const sx=x+37.4*z*sin(a), sy=y-37.4*z*cos(a);
  g.fillCircle(sx,sy,2.3*z,INK,aa);
  g.fillCircle(sx,sy,1.65*z,mix(0xff482b,0xffbe34,night),aa);
}

function vane(g,x,y,z,angle,long,extension) {
  if(extension<0.002) return;
  const dx=sin(angle), dy=-cos(angle);
  const p=(u,v)=>[x+z*(dx*u*extension-dy*v),y+z*(dy*u*extension+dx*v)];
  const len=long?26.8:16.5, reach=long?8.7:8.2, wide=(long?3.7:4.4)*extension;
  const c=long?WHITE:SUN, w=long?3.6:4.6;
  const [u,v]=p(len,0);
  g.thickLine(x+z,y+z,u+z,v+z,(w+1.5)*z,INK,{aa:true,a:0.4});
  g.thickLine(x,y,u,v,w*z,INK,aa);
  g.thickLine(x,y,u,v,(w-2)*z,c,aa);

  // Paired vanes taper into the shaft. The shorter arrow has wider,
  // square-ended gilt feathers. The white minute ends in a sharp point.
  g.fillPolygon([p(len-reach-2,0),p(len-4,-wide),p(len,-wide),p(len-1,0),p(len,wide),p(len-4,wide)], INK,aa);
  for(const side of [-1,1]) {
    g.fillPolygon([p(len-reach,side*0.45),p(len-4,side*(wide-1.1)),p(len-1,side*(wide-1.1)),p(len-3,side*0.45)],c,aa);
  }
  g.fillCircle(u,v,z*(long?1.3:1.65),c,aa);
}

function dial(g, f, turn, hour, zoom, night) {
  const z=1+zoom*0.41, x=115-zoom*31, y=40;
  target(g,x,y,z,f.sec,night);
  const a=f.m*TAU/60, b=(f.h%12+f.m/60+f.sec/3600)*TAU/12;
  const length=turn<0 ? 1-soften(turn,-0.47,-0.035) : ease.outBack(progress(turn,0,0.46));
  const shaft=hour && length>1 ? 1+(length-1)*0.19:length;
  vane(g,x,y,z,a,true,shaft);
  vane(g,x,y,z,b,false,hour ? shaft : 1);
  g.fillCircle(x,y,z*3.25,INK,aa);
  g.fillCircle(x,y,z*1.8,BRASS,aa);
  g.fillCircle(x-z*0.25,y-z*0.4,z*1,WHITE,aa);

  if(turn>0 && turn<1.2){
    const p=turn/1.2;
    for(let i=0;i<(hour?3:1);i++) {
      const r=2+34*ease.outQuad(progress(p,i*0.1,1));
      g.ring(x,y,r*z,(r+0.6)*z,WHITE,{aa:true,a:0.7*(1-p)});
    }
  }
  return [x,y];
}
// The archer is a collection of articulated, tapered cuts. The nock and
// the string share a point until release, then fly independently. All
// coordinates here are relative to the thumb on the bow grip.
function archer(g,t,turn,zoom,centre,hour) {
  const rest=soften(turn,0.41,1.55);
  const draw=soften(turn,-2.12,-0.57)-soften(turn,-0.35,0.26);
  const release=soften(turn,-0.46,-0.28);
  const aim=0.5+0.5*sin(t*TAU/5);
  const pull=lerp(0.28+0.24*aim,1,draw)*(1-release+rest);
  const ready=1-soften(turn,-0.34,0.34)+rest;
  const recoil=turn<-0.46 ? 0 : 3*(1-soften(turn,-0.46,0.35))*sin((turn+0.46)*TAU*4);
  const x=49+2.6*sin(t*TAU/6)+1.8*sin(t*TAU/15)+draw*2+recoil-48*zoom;
  const y=43+1.9*sin(t*TAU/4+1)+sin(t*TAU/10)+6*(1-ready)+zoom*17;
  const twist=0.07*sin(t*TAU/6+1)+0.045*cos(t*TAU/3)-0.14*draw;
  const p=(u,v)=>[x+u-v*twist,y+v+u*twist];
  const line=(a,b,w,c)=>g.thickLine(...p(...a),...p(...b),w,c,aa);
  const polygon=(c,...pts)=>g.fillPolygon(pts.map(q=>p(...q)),c,aa);
  const dot=(u,v,r,c)=>g.fillCircle(...p(u,v),r,c,aa);

  // A reflex bow in three laminations. The grip stays rigid and the
  // outer fifth of each limb bends towards the archer under tension.
  const tip=-27-13*pull+recoil;
  const top=[tip,-39+7*pull], foot=[tip+8,39-5*pull];
  const nock=[-28-34*pull+recoil*2,9+5*pull];
  line(top,nock,1.8,INK);
  line(foot,nock,1.8,INK);
  line(top,nock,0.72,BONE);
  line(foot,nock,0.72,BONE);
  const arc=[top,[tip+5,-34+7*pull],[-15-10*pull,-33+4*pull],[-6-6*pull,-28+3*pull],[-2*pull,-21],[3,-14],
    [0,-7],[0,8],[-2-4*pull,18],[-8-6*pull,25],[tip+14,32-3*pull],foot];
  const widths=[3,4,5,6,7.5,8,10,9,7,5,3];
  for(const [colour,trim] of [[INK,0],[WOOD,2.1],[BRASS,4]]) {
    for(let i=0;i<arc.length-1;i++)
      line(arc[i],arc[i+1],Math.max(0.75,widths[i]-trim),colour);
  }
  line(arc[1],arc[2],1.3,SUN);
  line(arc[2],arc[3],1.45,SUN);
  line(arc[9],arc[10],1.4,SUN);
  for(const v of [-22,-19,-16,-13]) {
    const u=3+(v+14)*(3+2*pull)/7;
    line([u-3.4,v+0.9],[u+3.4,v-1.2],1.6,INK);
    line([u-3.1,v+1.1],[u+3.4,v-0.3],0.72,SUN);
  }
  line([-4,-9],[6,-9],2.3,INK);
  dot(3,-13,2.7,INK);
  dot(3,-13,1.6,SUN);
  dot(...top,2,INK);
  dot(...top,1.1,BONE);

  // A padded suede cuff, two brass bindings, and the thumb hooked
  // round the forefinger. The glove hides the string below the shelf.
  const leather=0x9f4837, tan=0xe0814c, light=0xffb667;
  polygon(INK,[-80,11],[-23,5],[-12,-3],[3,-5],[8,7],[-10,20],[-28,26],[-85,39]);
  polygon(TEAL,[-80,14],[-26,7],[-14,20],[-39,27],[-84,36]);
  polygon(0x0f383c,[-70,25],[-21,14],[-16,19],[-42,27],[-75,31]);
  polygon(0x58a87d,[-61,12],[-26,7],[-24,10],[-56,15]);
  polygon(leather,[-28,7],[-14,-1],[-5,3],[4,8],[-15,24]);
  polygon(tan,[-26,6],[-13,-1],[-2,0],[-10,9],[-18,18]);
  line([-31,7],[-17,26],4.7,INK);
  line([-31,7],[-17,26],2.4,SUN);
  line([-26,4],[-13,22],4.6,INK);
  line([-26,4],[-13,22],2.3,BRASS);
  dot(-25,12,2.7,INK);
  dot(-25,12,1.6,BONE);
  line([0,-6],[0,12],8.8,INK);

  for(let i=3;i>=0;i--) {
    const v=-5+i*4.4, u=i===3 ? 0:2;
    line([u+4,v-0.4],[u-2,v],5.7,INK);
    line([u+4,v-0.4],[u-2,v],4,i<2?tan:leather);
    line([u-1.5,v-0.8],[u+2,v-1.5],1.2,light);
  }
  line([-13,3],[-9,-5],8.6,INK);
  line([-9,-5],[-1,-4],8.6,INK);
  line([-13,3],[-9,-5],6.8,tan);
  line([-9,-5],[-1,-4],6.5,tan);
  line([-10,-6],[-3,-6],2.5,light);
  line([-2,-4],[0,-4],2.7,BONE);

  if(turn>=0 && turn<0.41) return;
  const flight=turn<0 ? progress(turn,-0.46,-0.02) : 0;
  const lift=1-rest;
  const [ax,ay]=p(-62,14);
  const [ix,iy]=p(28-12*(flight>0 ? 1:pull),-14);
  const [bx,by]=p(...nock);
  const n=flight>0 ? [lerp(ax,centre[0],flight),lerp(ay,centre[1],flight)] : [bx,by];
  const head=flight>0
    ? [lerp(ix,centre[0],flight),lerp(iy,centre[1],flight)-sin(flight*Math.PI)*6]
    : [ix,iy];
  if(turn>=0) {
    n[0]-=66*lift; n[1]+=31*lift;
    head[0]-=85*lift; head[1]+=59*lift;
  }
  // On the hour the shaft divides at the nock. The gilt and white
  // flights follow opposing arcs and arrive at precisely the same point.
  if(hour && flight>0 && flight<1) {
    const arc=sin(flight*Math.PI);
    arrow(g,[n[0],n[1]+arc*15],[head[0],head[1]+arc*19],1-flight,true);
    n[1]-=arc*6;
  }
  if(flight<1) arrow(g,n,head,1-flight);
}

function arrow(g,n,head,z,gold=false) {
  const point=(u,v)=>[lerp(n[0],head[0],u)+v*z*0.25,lerp(n[1],head[1],u)+v*z];
  const paint=(c,...pts)=>g.fillPolygon(pts.map(q=>point(...q)),c,aa);
  paint(INK,[0,-3.4],[0.93,-1.7],[0.93,1.5],[0,3.4]);
  paint(BRASS,[0,-1.5],[0.93,-0.6],[0.93,0.5],[0,1.8]);
  g.thickLine(...point(0,-1.6),...point(0.85,-0.8),z*1.15,BONE,aa);
  // Broad silver head and long overlapping goose feathers, tied in red.
  paint(INK,[0.79,-5.8],[1,0],[0.79,5.8],[0.83,0]);
  paint(WHITE,[0.825,-4.2],[0.97,0],[0.85,0.5]);
  paint(TEAL,[0.85,0],[0.955,0],[0.83,4]);
  for(const side of [-1,1]) {
    paint(INK,[0.045,side*1.8],[0.007,side*11],[0.26,side*9],[0.42,side*1.7]);
    paint(gold?SUN:side===1?RED:WHITE,[0.057,side*2.7],[0.029,side*9.8],[0.25,side*8],[0.38,side*2.6]);
    for(let j=0;j<3;j++) {
      const u=0.11+j*0.062;
      g.thickLine(...point(u,side*8.4),...point(u+0.05,side*3.7),z,side===1?WOOD:BRASS,aa);
    }
  }
  g.thickLine(...point(0.44,-2),...point(0.44,2),z*3,RED,aa);
}

export default {
  name:'Dead Centre',
  blurb:'The short gold arrow marks the hour and the long white one marks the minute. A fresh shot lands each minute, splitting in flight on the hour.',
  fps:32,
  frame(g,ctx) {
    const f=ctx.fields, s=f.sec;
    const turn=s<30 ? s:s-60, hour=s<30 ? f.m===0:f.m===59;
    const zoom=hour ? soften(turn,-0.8,-0.05)-soften(turn,0.52,1.73) : 0;
    ctx.lcd.backlight(1-0.66*ctx.night);
    glade(g,s,ctx.night,sin(s*TAU/6));
    const centre=dial(g,f,turn,hour,zoom,ctx.night);
    archer(g,s,turn,zoom,centre,hour);
    if(hour && turn>0 && turn<1.88) {
      for(let i=0;i<31;i++) {
        const q=progress(turn,0,1.88), a=rand(i,1)*TAU;
        const r=3+ease.outQuad(q)*(42+rand(i,2)*70);
        const x=centre[0]+r*cos(a), y=centre[1]+r*sin(a)+q*q*46;
        const w=1-progress(q,0.38,1);
        g.thickLine(x,y,x+cos(a)*w*11,y+sin(a)*w*11,1.3*w,i%3?SUN:WHITE,{aa:true,a:w});
      }
    }
  },
};
