// The Half-Step Twins. A tight crop on a proscenium: each 64 px panel
// is one dancer's floor. The welt, leather numerals and brass tap move
// as a single shoe. A high kick rolls it about its long axis, so only
// the star on the sole is showing when we change the upper at :00.
import { blitGrid, clamp, hash, secOf, smoothstep, TAU } from '../js/kit.js';
import { Paint } from './tapshoes-paint.js';
import { upper, tap, sample } from './tapshoes-leather.js';

const p = new Paint(128,64), b = p.rgb;
const GUSSET = [0.105,0,0], INK = [0,0,0], CREAM = [1,0.92,0.56], GOLD = [1,0.45,0], RED = [0.95,0,0.095];
const SEA = [0,0.64,0.87], ICE = [0.65,1,1], BLUE = [0,0.105,0.23], BERRY = [0.35,0,0.12];
const { sin, cos, abs, PI } = Math;
const windowed = (x,a,b,c,d) => smoothstep(a,b,x) * (1-smoothstep(c,d,x));

// Toe, heel, brush and shuffle. Each interval starts *and ends* on
// the boards. Feet rock on the contact plate at either end of the sole.
// [beat, duration, toe tilt, clearance, travel]
const STEPS = [
  [0,0.5,0.20,0,0], [0.5,0.25,-0.095,0,0], [0.75,0.37,0,6,3],
  [1.12,0.38,0.125,0,0], [1.5,0.5,-0.19,3,-2.5],
  [2.25,0.5,0.16,2,-2], [2.75,0.25,-0.10,0,0], [3,0.25,0.12,0,0],
  [3.25,0.75,-0.18,4,2],
];
function move(d, t, turn, hour, midnight) {
  const beat = (t + (d > 0 ? 0 : 1.5)) % 4;
  const joins = hour || d < 0;
  const kick = joins ? windowed(turn,-0.92,-0.16,0.15,0.85) : 0;
  const salute = joins ? windowed(turn,-0.56,-0.075,0.075,0.57) : 0;
  const hold = joins ? windowed(turn,-1,-0.8,0.87,1.10) : 0;
  const bow = hour ? windowed(turn,1.12,1.55,1.82,2.46) : 0;
  let tilt = 0, lift = 0, slide = 0;
  for (const [start,len,angle,up,shift] of STEPS) {
    if (beat < start || beat > start+len) continue;
    const u=(beat-start)/len, bump = 4*u*(1-u);
    tilt = angle*bump;
    lift = up*bump;
    slide = shift*bump;
  }
  tilt = tilt*(1-hold)*(1-bow) - 0.1*kick + 0.23*bow;
  const pitch = salute*PI/2;
  const x = (d>0 ? 31 : 96) + d*(slide*(1-hold) + (hour ? 3.45 : -1)*kick);
  const y = 53 - (tilt>0 ? 22 : 24)*abs(sin(tilt)) - lift*(1-hold) - kick*(midnight ? 10 : 8);
  return { d,x,y,c:cos(tilt),s:sin(tilt),rise:sin(pitch),face:cos(pitch),kick,hold,beat };
}

function boards(t, left, right, show, gala) {
  const swing = 10*sin(t*PI/2), lx = left.x + swing, rx = right.x - swing;
  // The cones meet over the seam. Separate colour gels on the two spots.
  for (let y=0, i=0;y<64;y++) {
    const u = Math.min(1,y/49);
    const l=57+(lx-57)*u, r=70+(rx-70)*u, w=8+25*u;
    for (let x=0;x<128;x++,i+=3) {
      if (y<46) {
        const gl = clamp((w-abs(x-l))*0.62), gr = clamp((w-abs(x-r))*0.62);
        b[i] = gr*(0.044 + show*0.12); b[i+1] = gl*(0.044 + gala*0.14); b[i+2] = (gl+gr)*0.084;
      } else {
        const wood = (y===49 || y===56 || (x+3*y)%37===0) ? 0 : 0.056;
        const pool = clamp(1-((y-51)/7)**2 - (Math.min(abs(x-l),abs(x-r))/35)**2);
        b[i] = wood + pool*0.14; b[i+1]=pool*0.072; b[i+2] = 0;
      }
    }
  }
  for (let k=0;k<21;k++) {
    const q = (t/4+hash(k,42))%1;
    const x = 13 + hash(k,2)*103 + 2*sin(t*PI/2+k), y = 47*(1-q);
    p.glow(x,y,1.18,1.18,CREAM,(0.28+0.36*show)*sin(q*PI)**2);
  }
  // Velvet wings and gold piping frame the cut-off trouser legs.
  for (const d of [1,-1]) {
    const x=d>0 ? 0 : 127, f=3+sin(t*PI/2)*1.3;
    p.poly([x,0,x+d*12,0,x+d*f,26,x+d*6,47,x,47],BERRY);
    p.stroke([x+d*7,0,x+d*(f-1),25,x+d*3,46],1.1,RED);
    p.line(x,25,x+d*5,24,1.3,GOLD);
  }
}

function ankle(a, t, salute) {
  const {x,y,d,c,s,kick} = a;
  const shade=d>0?BLUE:BERRY, sock=d>0?SEA:RED;
  const heel=x+d*(-14*c + 23*s), cuff=y-14*s-23*c;
  const top=x-d*(3+3*sin(t*PI/2 + d)), reach=cuff+7;
  const L = h => top+(heel-top)*((h+7)/reach);
  // A long elastic striped leg emerges from a wide tuxedo trouser.
  p.poly([top-8,-7,top+8,-7,heel+10,cuff+5,heel-10,cuff+5],shade);
  for (let j=0;j<6;j++) {
    const h=cuff-6-j*6.5;
    if (h<-5) break;
    p.line(L(h)-8,h-1,L(h)+8,h+1,1.25,sock);
  }
  const hem = cuff - 17 - 2*sin(t*PI*2+d);
  p.poly([top-14,-8,top+14,-8,L(hem)+13,hem-1,L(hem),hem+2,L(hem)-13,hem],INK);
  p.stroke([top-9,-6,L(hem)-9,hem-1,L(hem)+10,hem-1],1.0,sock);
  p.line(top+9,-7,L(hem)+10,hem-2,0.55,CREAM);
  // The eyes follow the other twin's toe. On the kick they squeeze shut.
  const ey=cuff-9, ex=L(ey);
  const blink=windowed((t + (d>0?1.1:3))%5,1.8,1.88,1.97,2.09);
  const open=1-Math.max(blink,salute*0.72);
  for(const sign of [-1,1]) {
    const xx=ex+sign*4.6, yy=ey+sign*0.55*d;
    p.oval(xx,yy,4.9,2.2+5*open,INK);
    p.oval(xx,yy,3.9,0.9+5.3*open,CREAM);
    if (open > 0.1) {
      const px=xx+d*(1.4+0.48*sin(PI*t)), py=yy+0.8+0.85*cos(PI*t);
      p.oval(px,py,2.35,3.55*open,INK,open);
      p.glow(px-0.65,py-1.15,1.18,1.2,ICE,open);
    }
  }
  // A double-loop shoelace, with its loose end trailing the foot.
  const bx=x+d*(6*c+23*s), by=y+5*s-23*c;
  const bob=sin(TAU*t*2+0.8*d)+2*kick;
  const lace=d>0?GOLD:SEA;
  for(const dir of [-1,1]) {
    const point=bx+dir*6.5;
    p.poly([bx,by,point,by-5-bob,point+dir,by+1,point-dir*2,by+2],INK);
    p.stroke([bx,by,point,by-5-bob,point+dir,by+1,bx,by],0.87,lace);
  }
  p.oval(bx,by,2.1,1.8,CREAM);
}

function shoe(a,plate,t) {
  const {x,y,d,s,c,rise,face} = a;
  const shine = 20*sin(t*PI/2 + d*1.6);
  for (let v=Math.max(0,Math.floor(y-41)); v<Math.min(64,y+8);v++) {
    for (let u=Math.max(0,Math.floor(x-36));u<Math.min(128,x+36);u++) {
      const X=d*(u-x)*c+(v-y)*s, Y=(v-y)*c-d*(u-x)*s;
      if (X < -29 || X > 30) continue;
      const i=3*(v*128+u);
      const glint=clamp(1-abs(X+0.38*Y-shine)*0.34)**2;
      // Adjacent faces of a solid last, viewed orthographically.
      // Leather gusset between the arch of the upper and the narrower
      // waist of the sole. Otherwise the spot shows through a mid-kick.
      if (rise>0 && face>0 && X>-26 && X<26) {
        const gap = Y+13-13*face;
        if (gap > -11*rise-7*face && gap < 3*rise)
          p.over(i, GUSSET, clamp(rise*12)*clamp(face*12));
      }
      if (face>0.012) sample(b,i,plate,X,(Y+13+11*rise)/face-13,glint*0.5);
      if (rise>0.012) sample(b,i,tap,X,(Y+13-13*face)/rise-13,glint);
    }
  }
}

function strike(x,age,d,colour,size) {
  if(age<0 || age>0.34 || size<=0) return;
  const u=age/0.34, k=(1-u)**2*Math.min(1,size);
  p.glow(x,53,10,3,colour,k*size);
  for(let j=0;j<6;j++) {
    const vx=(hash(j,21)-0.5)*35*size, vy=10+hash(j,154)*11;
    const U=x+d*vx*u, V=53-vy*u+15*u*u;
    p.line(U,V,U+vx*d*0.11,V-vy*0.13,0.7,colour,k);
    p.glow(U,V,1.5,1.5,CREAM,k);
  }
}

function sparks(a,turn,hour) {
  const {x,d,beat,hold} = a;
  if (d<0 || hour) strike(x,turn-0.83,d,CREAM,2.8);
  for (const [start,len,tilt] of STEPS)
    strike(x-d*(tilt<0?19:-17),(beat-start-len+4)%4,d,d>0 ? ICE : GOLD,1-hold);
}

// At the last bow of the day the stage crew lowers a little tin moon.
function scenery(t,turn) {
  const q = windowed(turn,-1.48,-0.28,1.92,3.6);
  const x = 64+5*sin(t*PI), y = -12+23*q;
  p.line(64,-1,x,y,0.45,GOLD);
  p.oval(x,y,8.8,8.8,GOLD);
  p.oval(x+3.5,y-2.1,7.2,7.2,BLUE);
  p.glow(x+6,y-4,1.4,4.5,CREAM);
  p.glow(x+6,y-4,3.5,1.3,CREAM);
}

function encore(t,turn,gala) {
  const u = clamp((turn+0.3)/2.73);
  for (let j=0;j<(gala?73:32);j++) {
    const d=j%2 ? 1:-1, phase=clamp(u*1.3-hash(j,3)*0.3);
    const x = 63.5+d*(8 + hash(j,4)*67)*phase;
    const y = 34 - (122+hash(j,5)*98)*phase + 249*phase*phase;
    const c = [ICE,GOLD,RED,CREAM][j%4];
    p.line(x,y,x+1.55*cos(t*PI*5.5+j),y+1.65*sin(t*PI*5.5+j),0.6,c,sin(PI*phase));
  }
}

export default {
  name:'The Half-Step Twins',
  blurb:'Two brogued shoes trade heel taps. A kick shows the brass star under the new minute, and both dancers take the hour bow.',
  layouts:['hub-x2'], look:{ look:'opal', gap:0.48 }, fps:60, brightness:0.49, dither:true,
  frame(ctx) {
    const h=ctx.date.getHours(), m=ctx.date.getMinutes(), s=secOf(ctx.date);
    const turn=s>30 ? s-60 : s, hour=(s>30 ? m===59 : m===0);
    const midnight=hour && (s>30 ? h===23 : h===0);
    const t=h*3600+m*60+s;
    const show=hour ? windowed(turn,-1.4,-0.4,1.6,3.3) : 0;
    const left=move(1,t,turn,hour,midnight), right=move(-1,t,turn,hour,midnight);
    const cache=ctx.state;
    if (cache.h!==h) {cache.hour=upper(h,1);cache.h=h;}
    if (cache.m!==m) {cache.minute=upper(m,-1);cache.m=m;}
    boards(t,left,right,show,midnight?show:0);
    if(midnight && turn>-1.5 && turn<3.6) scenery(t,turn);
    if(hour && turn>-0.3 && turn<2.43) encore(t,turn,midnight);
    for(const a of [left,right]) {
      p.oval(a.x,53,25-3*a.kick,2.15,INK,0.84-0.4*a.kick);
      ankle(a,t,a.kick);
      shoe(a,a.d>0 ? cache.hour : cache.minute,t);
      sparks(a,turn,hour);
    }
    // Footlights chase all the way across both panels at the curtain call.
    for(let j=0;j<14;j++) {
      const x=5+j*9, lamp=0.68+0.31*cos(PI*t*2-j*0.9);
      p.oval(x,62,3.65,3.55,INK);
      p.glow(x,60,4.3,3.4,j%2 ? [1-show, 0.45, show*0.89] : GOLD,lamp);
      p.oval(x,60,1.55,0.92,CREAM,lamp);
    }
    blitGrid(ctx,b,1-0.56*ctx.night);
  }
};
