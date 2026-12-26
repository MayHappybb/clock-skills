// A Googie road sign cut from two pieces of enamel. The pylon and
// starburst feed the high cabinet, the low one is the entire arrow.
import { blitGrid, clamp, fract, hash, secOf, smoothstep, TAU } from '../js/kit.js';

const { sin, cos, abs, floor, ceil, sqrt, min, max } = Math;
const skyBlack=[0,0,0], wine=[.16,0,.053], navy=[0,.044,.13];
const cherry=[1,0,.115], pink=[1,.17,.34], blue=[0,.35,.62], teal=[0,.82,.76];
const amber=[1,.46,.06], cream=[1,.94,.53], white=[.93,1,1];
const image=new Float32Array(128*128*3);

function coat(k,c,alpha) {
  image[k] += alpha*(c[0]-image[k]);
  image[k+1] += alpha*(c[1]-image[k+1]);
  image[k+2] += alpha*(c[2]-image[k+2]);
}
function bloom(x,y,r,c,a) {
  if(a<=0) return;
  const q=1/(r*r);
  for(let v=max(0,ceil(y-r));v<=min(127,y+r);v++) {
    const b=1-(v-y)*(v-y)*q;
    for(let u=max(0,ceil(x-r));u<=min(127,x+r);u++) {
      const g=max(0,b-(u-x)*(u-x)*q), k=(v*128+u)*3;
      image[k] += a*g*g*c[0];
      image[k+1] += a*g*g*c[1];
      image[k+2] += a*g*g*c[2];
    }
  }
}
function stroke(x,y,X,Y,r,c,a=1) {
  const u=X-x,v=Y-y,w=1/(u*u+v*v||1), R=r+.5;
  const i0=max(0,ceil(min(x,X)-R)), i1=min(127,max(x,X)+R);
  const j0=max(0,ceil(min(y,Y)-R)), j1=min(127,max(y,Y)+R);
  for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++) {
    const t=clamp(((i-x)*u+(j-y)*v)*w);
    const dx=i-x-u*t, dy=j-y-v*t, d=dx*dx+dy*dy;
    if(d<R*R) coat(3*(j*128+i),c,clamp(R-sqrt(d))*a);
  }
}
function bulb(x,y,r,c,a=1) { stroke(x,y,x,y,r,c,a); }
function rule(p,width,c,a=1) {
  for(let n=2;n<p.length;n+=2) stroke(p[n-2],p[n-1],p[n],p[n+1],width,c,a);
}
function shape(path,c,a=1) {
  let ymin=128,ymax=0;
  for(let i=1;i<path.length;i+=2) { ymin=min(ymin,path[i]); ymax=max(ymax,path[i]); }
  const xs=[];
  for(let y=max(0,ceil(ymin));y<min(128,ymax);y++) {
    xs.length=0;
    for(let i=0,j=path.length-2;i<path.length;j=i,i+=2) {
      const h=path[i+1], H=path[j+1];
      if((h<=y)!==(H<=y)) xs.push(path[i]+(path[j]-path[i])*(y-h)/(H-h));
    }
    xs.sort((a,b)=>a-b);
    for(let i=0;i<xs.length;i+=2)
      for(let x=max(0,ceil(xs[i]));x<min(128,xs[i+1]);x++) coat((y*128+x)*3,c,a);
  }
}

// Channel letters. The return bends on 2, 3, 5, 6 and 9 let the
// electrodes double as bright ball terminals. Nested arrays are
// quadratics and plain coordinate pairs are straight runs.
const GLASS = [
  [[8,0,[16,0,16,9],16,15,[16,24,8,24],[0,24,0,15],0,9,[0,0,8,0]]],
  [[1,8,[6,7,10,0],10,24],[2,24,17,24]],
  [[1,6,[2,-1,10,0],[18,1,15.5,9],[14,13,7,17],[1,20,0,24],16,24,16,21]],
  [[.5,4,[2,0,8,0],[16,0,15,6],[15,11,7,11.5],[17,11,16,18],[15,24,8,24],[2,24,0,19]]],
  [[9,0,0,15,18,15],[13,5,13,24]],
  [[16,0,2,0,1,11,[15,6,16,16],[17,24,8,24],[1,24,0,19]]],
  [[14,1,[8,-2,3,5],[0,9,0,16],[0,24,8,24],[16,24,16,17],[16,10,9,10],[3,10,0,15]]],
  [[0,4,0,0,16,0,[7,12,6,24]]],
  [[8,11,[1,10,1,5.5],[1,0,8,0],[15,0,15,5.5],[15,10,8,11],
    [0,12,0,18],[0,24,8,24],[16,24,16,18],[16,12,8,11]]],
  [[2,23,[9,26,13,19],[16,14,16,8],[16,0,8,0],[0,0,0,7],[0,14,7,14],[13,14,16,9]]]
];

function bend(p) {
  const path=[p[0],p[1]];
  for(let i=2;i<p.length;) {
    const a=p[i++];
    if(typeof a==='number') { path.push(a,p[i++]); continue; }
    const x=path.at(-2), y=path.at(-1);
    for(let j=1;j<=7;j++) {
      const u=j/7, v=1-u;
      path.push(x*v*v+2*a[0]*u*v+a[2]*u*u,y*v*v+2*a[1]*u*v+a[3]*u*u);
    }
  }
  return path;
}
const letters=GLASS.map(paths=>paths.map(bend));
function arcLengths(path) {
  const d=[0];
  for(let i=2;i<path.length;i+=2) d.push(d.at(-1)+Math.hypot(path[i]-path[i-2],path[i+1]-path[i-1]));
  return d;
}

// Put the bulbs at equal distances along each bent tube, keeping a little
// room either side of a return. Cache only the unlit bend and lamp layout.
const patterns = letters.map(paths=>paths.map(path=>{
  const dist=arcLengths(path), count=Math.ceil(dist.at(-1)/4.3), lamps=[];
  for(let j=0,n=1;j<count;j++) {
    const d=(j+.5)*dist.at(-1)/count;
    while(dist[n]<d) n++;
    const a=(d-dist[n-1])/(dist[n]-dist[n-1]), i=2*n;
    lamps.push(path[i-2]*(1-a)+path[i]*a, path[i-1]*(1-a)+path[i+1]*a);
  }
  return { path, lamps, bends:new Float32Array(path.length) };
}));

// At the handover every bulb leaves its socket and streams into the
// arrowhead. Light from the pylon seats the new set on the far side.
function figure(slot,n,t,turn) {
  const upper=slot<2, first=slot%2===0;
  const x=upper?(first?61:88):(first?51:76), y=upper?(first?36.9:30.9):(first?77.5:75);
  const z=upper?1.086:.982, tilt=upper?-.211:-.086;
  const outgoing=turn<0, age=abs(turn), free=1-smoothstep(.035,.7,age);
  const focusX=upper?26:(outgoing?122:31), focusY=upper?20:(outgoing?70:78);
  const paths=patterns[n], on=smoothstep(.055,.38,age);
  const hi=upper?amber:teal, tube=upper?cream:white;
  for(const g of paths) {
    const p=g.path, q=g.bends;
    for(let i=0;i<p.length;i+=2) {
      const dx=p[i]-8, dy=p[i+1]-12;
      q[i]=x+z*(dx-.075*dy);
      q[i+1]=y+z*(dy+dx*tilt);
    }
  }
  // Broad amber marquee upstairs, cool double tubing downstairs.
  if(on>0) {
    for(const g of paths) rule(g.bends,3.64,skyBlack,on);
    for(const g of paths) rule(g.bends,2.87,upper?cherry:blue,on);
    for(const g of paths) rule(g.bends,2.13,hi,on);
    for(const g of paths) rule(g.bends,upper?1.27:.89,upper?wine:tube,on);
  }
  for(const g of paths) {
    const p=g.lamps;
    for(let i=0;i<p.length;i+=2) {
      const u=p[i]-8,v=p[i+1]-12;
      const x0=x+z*(u-.075*v), y0=y+z*(v+u*tilt);
      const f=clamp(free+sin(i*4+slot)*free*(1-free)*1.16);
      const X=x0+(focusX-x0)*f, Y=y0+(focusY-y0)*f+sin(f*Math.PI)*(upper?-4:1);
      const run=(.5+.5*cos(i*.94-7*t+slot))**4;
      const light=smoothstep(0,.095,age)*(.72+.28*run);
      const r=upper?1.22:.82;
      if(f>0) stroke(X,Y,X-(focusX-x0)*f*(1-f)*.33,Y,.7,hi,light*smoothstep(0,.14,f));
      bulb(X,Y,r,tube,light);
      bloom(X,Y,2.78,hi,light*(.17+.54*run+.32*f));
    }
  }
}

const wing=[24,22,117,2.15,108,51,34,66,24,22];
const arrow=[28,61,94,54,94,48,125,70,94,100,94,91,28,97,28,78,28,61];
const vacancy=[35,99,92,94,92,108,35,112,35,99];
const tower=[11,22,32,22,27,108,8,106,11,22];
const chrome=[.33,.56,.76], violet=[.13,.035,.25], coral=[.7,.12,.13];

// A second, much smaller set of hand bends for the roadside lettering.
const ABC={
  M:[[0,10,0,0,4,6,8,0,8,10]],
  O:[[0,2,2,0,6,0,8,2,8,8,6,10,2,10,0,8,0,2]],
  T:[[0,0,8,0],[4,0,4,10]],
  E:[[8,0,0,0,0,10,8,10],[0,5,6,5]],
  L:[[0,0,0,10,8,10]],
  V:[[0,0,4,10,8,0]],
  A:[[0,10,4,0,8,10],[2,6,6,6]],
  C:[[8,2,6,0,2,0,0,2,0,8,2,10,6,10,8,8]],
  N:[[0,10,0,0,8,10,8,0]],
  Y:[[0,0,4,5,8,0],[4,5,4,10]],
};
function letter(ch,x,y,size,slant,r,col,shine) {
  for(const p of ABC[ch]) for(let i=2;i<p.length;i+=2) {
    const a=p[i-2]*size,b=p[i-1]*size,u=p[i]*size,v=p[i+1]*size;
    stroke(x+a-b*.047,y+b+a*slant,x+u-v*.047,y+v+u*slant,r,col,shine);
  }
}
function cactus(x,y,h) {
  stroke(x,y,x,y-h,1.38,skyBlack);
  for(let s=-1;s<=1;s+=2) {
    const v=y-h*(.41+s*.12);
    stroke(x,v,x+s*4,v-1,1,skyBlack);
    stroke(x+s*4,v-1,x+s*4,v-h*.31,1,skyBlack);
  }
}
function twilight() {
  for(let y=0;y<115;y++) {
    const r=.54*smoothstep(18,103,y), b=.2+.1*sin(y*.044);
    const g=.12*smoothstep(75,103,y);
    for(let x=0;x<128;x++) {
      const k=(y*128+x)*3;
      image[k]=r; image[k+1]=g; image[k+2]=b;
    }
  }
  // Flat-topped buttes and a stepped motel roof seen from the highway.
  shape([0,72,5,69,7,63,14,63,21,92,95,89,104,83,111,82,114,77,119,77,121,83,128,84,128,116,0,116],violet);
  shape([0,93,12,83,19,88,57,89,95,98,104,94,107,96,113,91,119,90,122,86,128,86,128,116,0,116],wine);
  cactus(119,108,22);
  cactus(5,115,21);
  shape([0,112,42,104,89,109,128,100,128,115,0,119],skyBlack);
  stroke(84,108,129,99,.92,cherry);
  stroke(96,108,129,101,.55,cream);
  for(let i=0;i<5;i++) {
    const x=98+i*7, y=114-1.2*i;
    stroke(x,y-3,x,y+.8*i,1.66,amber,.44);
    stroke(x+2,y-3,x+2,y,.55,coral);
  }
  stroke(0,117,127,117,.61,blue);
  stroke(0,123,127,123,.82,navy);
  for(let x=2;x<128;x+=23) stroke(x,124,x+12,124,.7,amber,.52);
}
function tray(p,inside,edge,trim) {
  const under=p.map((v,i)=>v+(i%2?2.4:1));
  rule(under,2.25,skyBlack);
  rule(under,1.44,wine);
  shape(p,inside);
  rule(p,2.19,skyBlack);
  rule(p,1.48,edge);
  rule(p,.56,trim);
}
let backdrop;
function paintCabinet() {
  if(backdrop) return image.set(backdrop);
  image.fill(0);
  twilight();
  // The pylon forks to carry the two unequal wings.
  for(const u of [14,23,44]) {
    stroke(u,115,u+5,22,2.4,skyBlack);
    stroke(u-1,115,u+4,22,.62,chrome);
    stroke(u+.4,115,u+5.4,22,.6,violet);
  }
  stroke(7,115,53,115,1.22,skyBlack);
  tray(wing,skyBlack,blue,teal);
  // Twin fins of the hour cabinet and its polished lower edge.
  for(let j=0;j<3;j++) {
    stroke(34+j,38+5*j,42+j,36+5*j,1.22,coral);
    stroke(103-j*.5,22+5*j,110-j,20+5*j,1.22,coral);
  }
  tray(arrow,skyBlack,cherry,pink);
  tray(tower,wine,cherry,amber);
  for(let j=0;j<5;j++) {
    const x=21-j*.77, y=39+j*14.48;
    stroke(x-6.8,y+7,x+6.2,y+7,.53,skyBlack);
    letter('MOTEL'[j],x-4.5,y-5.25,1.071,0,1.84,cherry,.83);
  }
  stroke(38,94,38,106,.8,chrome);
  stroke(88,88,88,102,.8,chrome);
  tray(vacancy,skyBlack,navy,teal);
  for(let j=0;j<7;j++)
    letter('VACANCY'[j],38.5+j*7.66,102-j*.57,.676,-.08,1.08,wine,1);
  backdrop=image.slice();
}

function cabinetLights(t,turn,show) {
  const surge=1-smoothstep(.08,1.22,abs(turn));
  for(let i=0;i<5;i++) {
    const x=21-i*.77, y=39+i*14.48;
    const v=(.5+.5*sin(5.2*t-i*1.14))**4;
    const buzz=.72+.15*v+.16*show;
    letter('MOTEL'[i],x-4.5,y-5.25,1.071,0,.88,cream,buzz);
    bloom(x,y,9,pink,.07+.18*v);
  }
  for(let i=0;i<7;i++) {
    const q=fract(t*.49-i/9);
    const shine=smoothstep(.63,1,q)+smoothstep(.34,0,q);
    const x=38.5+i*7.66,y=102-i*.57;
    letter('VACANCY'[i],x,y,.676,-.08,.74,pink,.56+.44*shine);
    bloom(x+2,y+3,5,cherry,.32*shine);
  }
  // Chasing lamps along the sloped top edge.
  for(let i=0;i<18;i++) {
    const q=.35+.65*(.5+.5*sin(i*1.53-t*7))**3;
    const x=42+i*4,y=21.63-i*.86;
    bulb(x,y,1.02,amber,q);
    bloom(x,y,3,cream,q*(.2+show));
  }
  for(let i=0;i<3;i++) {
    const x=92+8*i,y=73-.68*i, h=12-2.37*i;
    const z=(.5+.5*cos(7*t-2.08*i))**2;
    const c=[x,y-h,x+h*.88,y,x,y+h];
    rule(c,2.4,wine);
    rule(c,1.65,cherry,.7+.3*z);
    rule(c,.72,cream,clamp(.1+.9*z+surge*.75));
    bloom(x+h*.88,y,5,cherry,z*.33);
  }
}

function starburst(t,kick) {
  const x=21,y=17.6, spin=.18+.086*sin(t*1.38)+kick*TAU;
  const light=.58+.29*sin(t*3)+.14*sin(t*8)+.44*sin(kick*Math.PI);
  for(let j=0;j<8;j++) {
    const a=j*TAU/8+spin, u=cos(a), v=sin(a);
    const len=(j%2?11.9:15.6)+1.08*sin(t*4.5+j*2)-3.53*max(0,v);
    const q=(.5+.5*cos(j*.81-t*5))**3;
    const path=[x-v*4.8,y+u*4.8,x+u*len,y+v*len,x+v*4.8,y-u*4.8,x,y];
    shape(path,j%2?pink:amber);
    stroke(x,y,x+u*len,y+v*len,.79,cream,.8);
    bulb(x+u*len,y+v*len,1.17,white,.36+q*.64);
    bloom(x+u*len,y+v*len,5,amber,.8*q);
  }
  bulb(x,y,7.42,cherry);
  bulb(x,y,5.83,amber);
  bulb(x,y,4.13,cream);
  bloom(x,y,17,cherry,.43*light);
  bloom(x,y,9,cream,light);
}

function sky(t,show) {
  for(let j=0;j<19;j++) {
    const x=hash(j,1)*122+2, y=hash(j,3)*21;
    if(y>20-.22*(x-23) && x<120) continue;
    const a=.45+.42*sin(t*(1.3+hash(j,11)*2.7)+j);
    bulb(x,y,.61,white,a);
    if(j%4===0) {
      stroke(x-2*a,y,x+2*a,y,.42,chrome,a);
      stroke(x,y-2*a,x,y+2*a,.37,chrome,a);
    }
  }
  // Reflections pick out each window in turn as the car pulls in.
  for(let j=0;j<5;j++) {
    const x=98+j*7, y=114-1.2*j;
    const a=(.48+.48*cos(1.81*t-j*1.34))**5;
    stroke(x,y-3,x,y+.8*j,1.25,cream,clamp(a*.4+.5*show));
    bloom(x,y,5,amber,.27*a+.55*show);
  }
  // Parallel ribbons of headlight and tail light on the road.
  for(let i=0;i<2;i++) {
    const x=fract(t*(i===0?.12:-.17))*218-45, d=i===0?1:-1;
    const c=i===0?cream:cherry;
    const a=1-.83*show;
    stroke(x,119+i,x-d*5,119+i,.71,c,a);
    stroke(x,119+i,x-d*19,119+i,.41,c,.36*a);
    bloom(x,119+i,5,c,.31*a);
  }
}

// The long chassis settles on the front springs, almost loses a bag,
// and drives on. No timer state, so the same arrival spans midnight.
function cruiser(t) {
  if(t< -1.7 || t>5.4) return;
  const park=smoothstep(-1.7,1.26,t), go=smoothstep(3.23,5.4,t);
  const x=-57+138*park+83*go;
  const y=118+1.15*sin((t-.76)*9)*smoothstep(.42,1,t)*smoothstep(2.52,1.16,t)-sin(go*3.14);
  const luggage=2.13*sin((t-.74)*10)*smoothstep(.5,1,t)*smoothstep(2.42,1.12,t);
  // Lamp cone reflected in road enamel.
  bloom(x+26,120,7,cream,.7);
  bloom(x+33,121,11,amber,.28);
  stroke(x+16,119,x+48,120,.65,cream,.44);
  // Windscreen with a teal sky stripe and a two-tone overnight case.
  const roof=[x-15,y-4,x-8,y-9,x+6,y-9,x+12,y-4,x-15,y-4];
  shape(roof,navy);
  rule(roof,1.15,skyBlack);
  rule(roof,.63,chrome);
  stroke(x+4,y-9,x+7,y-3,.66,cream);
  stroke(x-5,y-10-luggage,x+2,y-10-luggage,.95,amber);
  stroke(x-4,y-11-luggage,x-1,y-11-luggage,.53,wine);
  // Swept tail fins and chrome spear.
  const hull=[x-24,y-7,x-13,y-4,x+17,y-4,x+21,y-2,x+21,y+2,x-21,y+2,x-24,y-7];
  shape(hull,cherry);
  rule(hull,1.01,skyBlack);
  stroke(x-23,y-6,x+5,y-1,.73,cream);
  stroke(x-7,y-4,x+17,y-4,.59,pink);
  stroke(x+17,y+1,x+23,y+.2,.76,chrome);
  bulb(x+20,y-2,1.25,cream);
  bulb(x-22,y-2,1.34,cherry);
  bloom(x-22,y-2,4,cherry,.7);
  for(const hub of [x-13,x+13]) {
    bulb(hub,121,3.84,skyBlack);
    bulb(hub,121,2.49,white);
    bulb(hub,121,1.69,navy);
    bulb(hub+.8*sin(x*.32),121+.8*cos(x*.32),.76,chrome);
  }
}

export default {
  name: 'Stardust Motor Court',
  blurb: 'Hour bulbs sit on the high wing and the arrow points the way through the minutes. A fresh charge runs down the sign each minute, and on the hour a tailfin cruiser pulls up.',
  // Opal close to the GOB makes a luminous tube with separate hot bulbs.
  layouts: ['hub-2x2'], look: { look: 'opal', gap: .35 }, fps: 60, brightness: .43, dither: true,
  frame(ctx) {
    const d=ctx.date,h=d.getHours(),m=d.getMinutes(),s=secOf(d),t=d.getTime()*.001;
    const turn=s>30?s-60:s, hour=turn<0?m===59:m===0;
    const show=hour?smoothstep(2.6,.14,abs(turn)):0;
    paintCabinet();
    sky(t,show);
    cabinetLights(t,turn,show);
    starburst(t,hour?smoothstep(-1.2,2.3,turn):0);
    figure(0,floor(h/10),t,hour?turn:4);
    figure(1,h%10,t,hour?turn:4);
    figure(2,floor(m/10),t,turn);
    figure(3,m%10,t,turn);
    if(hour) cruiser(turn);
    // Keep the reds saturated even where the filament halos overlap.
    const dim=1-.57*ctx.night;
    for(let k=0;k<image.length;k++) image[k]=min(1,image[k])*dim;
    blitGrid(ctx,image);
  },
};
