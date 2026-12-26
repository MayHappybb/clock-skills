// Three gates seen in reverse perspective. Each 64-square is a little
// woodcut in its own right. The uphill path meets the next print at (0,0).
import { clamp, hash, secOf, smoothstep as ease, fract } from '../js/kit.js';

const { abs, max, min, floor, ceil, sqrt, sin, cos, PI } = Math;
const pixels = new Float32Array(3 * 4096);
const ink = [0,0,0], vermilion = [.87,.053,0], persimmon = [1,.24,.045];
const dusk = [0,.13,.22], lacquer = [.16,0,0], gold = [1,.59,.13];
function paint(i, c, a=1) {
  pixels[i] += a*(c[0]-pixels[i]);
  pixels[i+1] += a*(c[1]-pixels[i+1]);
  pixels[i+2] += a*(c[2]-pixels[i+2]);
}
function glow(x, y, r, c, light) {
  for (let j=max(0,ceil(y-r)); j<=min(63,y+r); ++j) {
    for (let k=max(0,ceil(x-r)); k<=min(63,x+r); ++k) {
      const a = max(0,1-((x-k)*(x-k)+(y-j)*(y-j))/(r*r));
      const i = 3*(64*j+k), l = a*a*light;
      pixels[i] += l*c[0]; pixels[i+1] += l*c[1]; pixels[i+2] += l*c[2];
    }
  }
}
function line(x,y,X,Y,r,c,a=1) {
  const u=X-x,v=Y-y, q=1/(u*u+v*v || 1), R=r+.5;
  const i0=max(0,ceil(min(x,X)-R)), i1=min(63,max(x,X)+R);
  const j0=max(0,ceil(min(y,Y)-R)), j1=min(63,max(y,Y)+R);
  for (let j=j0; j<=j1; ++j) for (let i=i0; i<=i1; ++i) {
    const t=clamp(((i-x)*u+(j-y)*v)*q), dx=i-x-u*t, dy=j-y-v*t;
    if (dx*dx+dy*dy<R*R) paint(3*(j*64+i), c, clamp(R-sqrt(dx*dx+dy*dy))*a);
  }
}
function dot(x,y,r,c,a=1) { line(x,y,x,y,r,c,a); }

// Sawn from broad brush marks. Each triplet is x, y, brush radius.
// Quadratics leave a heavy shoulder and a quick, pointed exit.
const BRUSH = [
  [[12,2,1.5, 3,1,2.8, 3,15,2.9, 2,28,2.8, 9,28,1.7,
    17,29,2.4, 17,13,2.9, 18,1,2.9, 10,2,1.55]],
  [[1,10,.25, 7,8,2.4, 12,2,2.2, 10,14,3.2, 10,26,2.8],
   [2,29,.2, 10,26,2.9, 18,28,1.25, 19,28,1, 20,27,.15]],
  [[2,9,.15, 4,1,2.7, 11,2,2.4, 19,2,3, 16,11,2.7,
    14,17,2.8, 3,26,2.1],[2,28,1.6, 6,26,2.7, 15,28,2.6, 18,28,1.8, 20,25,.2]],
  [[1,6,.2, 6,1,2.2, 13,2,2.4, 23,4,3.6, 8,14,1.35],
   [5,15,.3, 17,11,2.5, 17,20,3.1, 15,29,2.8, 7,28,1.6, 2,28,1.7, 1,24,.15]],
  [[10,1,.4, 6,11,3.5, 2,19,2.1, 10,18,2.3, 21,17,.25],
   [15,5,.7, 13,12,3.4, 14,27,2.85, 14,29,1, 13,31,.15]],
  [[3,2,.25, 8,4,2.9, 16,2,2.3, 18,2,1.5, 19,0,.1],
   [5,3,2, 4,10,2.9, 3,14,1.6, 16,8,2.5, 17,19,3.3,
    16,28,2.6, 7,28,1.9, 3,28,1.5, 1,25,.2]],
  [[17,.2,.15, 5,4,3.1, 3,17,2.9, 2,28,3, 10,28,1.9,
    18,28,2.9, 17,19,2.9, 16,11,2.2, 4,16,1.1]],
  [[1,0,.15, 0,5,3.1, 3,5,2, 9,3,2.6, 17,3,2.15,
    9,16,3.4, 8,26,2.8, 7,29,1.2, 6,31,.1]],
  [[12,14,1.8, 18,10,2.7, 16,5,2.4, 14,1,2.3, 9,2,1.6,
    3,2,2.8, 4,8,2.9, 4,12,2.5, 13,16,2.35, 20,20,3.3, 15,26,2.45,
    9,30,1.5, 4,26,2.35, -1,20,3.2, 8,15,1.1]],
  [[2,30,.2, 15,27,3, 17,12,3.1, 18,2,2.7, 10,2,1.8,
    3,2,2.6, 3,10,2.85, 3,19,2.3, 16,13,1.6]],
];
const fields=[];
function carving(n) {
  // Reusable distance samples keep the cut edges sharp when a charm turns.
  if (fields[n]) return fields[n];
  const f = new Float32Array(52*72).fill(-4);
  for (const p of BRUSH[n]) for (let j=0; j+8<p.length; j+=6) {
    for (let i=0; i<=64; i++) {
      const t=i/64, a=(1-t)*(1-t), b=2*t*(1-t), c=t*t;
      const x=2*(a*p[j]+b*p[j+3]+c*p[j+6]+3);
      const y=2*(a*p[j+1]+b*p[j+4]+c*p[j+7]+3);
      const r=2*(a*p[j+2]+b*p[j+5]+c*p[j+8]);
      for (let v=max(0,ceil(y-r-3)); v<=min(71,y+r+3); v++) {
        for (let u=max(0,ceil(x-r-3)); u<=min(51,x+r+3); u++) {
          const k=v*52+u;
          f[k]=max(f[k],(r-sqrt((x-u)*(x-u)+(y-v)*(y-v)))*.5);
        }
      }
    }
  }
  return fields[n]=f;
}
function relief(f,u,v) {
  if (u<0 || v<0 || u>=51 || v>=71) return -4;
  const i=floor(u),j=floor(v), k=j*52+i;
  u-=i; v-=j;
  return (f[k]*(1-u)+f[k+1]*u)*(1-v)+(f[k+52]*(1-u)+f[k+53]*u)*v;
}

function charm(n,x,y,z,t,phase,turn) {
  // Lash the top of the charm to the beam. A gust turns it about that
  // cord. Swap sides exactly edge-on and let the gold leaf catch the sun.
  const side=turn<0?-1:1, open=1-max(0,1-abs(turn)/.94)**2, wind=sin(t*2+phase);
  const angle=side*(1-open)*PI*.5 + .15*wind*open;
  const sx=z*max(.025,cos(angle)), sy=z, yaw=sin(angle);
  const tilt=wind*.033+.095*(1-open)+.07*sin(13*turn)*ease(1.6,.57,abs(turn));
  const cy=y+sy*15, glint=sin(2.7*t+phase)*23+15;
  line(x,y-5,x,y+2,.5,gold,.65);
  dot(x,y-1,.95,persimmon);
  // Edge glints break into three lights, never a spurious numeral one.
  if (abs(turn)<.22) {
    const strength=ease(.22,.04,abs(turn));
    for (let h=5; h<=26; h+=10) {
      const u=x-tilt*sy*h, v=y+sy*h;
      glow(u,v,6,gold,strength*.75);
      dot(u,v,1.44,gold,strength);
    }
    if (abs(turn)<.04) return;
  }
  const opacity=ease(.04,.17,abs(turn)), f=carving(n), w=ceil(14*sx+4+abs(tilt)*sy*32);
  for (let j=max(0,floor(y-5)); j<=min(63,cy+sy*15+6); j++) {
    for (let i=max(0,floor(x-w)); i<=min(63,x+w); i++) {
      const dx=i-x+(j-y)*tilt, dy=j-cy-(i-x)*tilt;
      const lens=1/(1+.009*dx*yaw/sx);
      const u=26+2*dx*lens/sx, v=36+2*dy*lens/sy;
      const d=relief(f,u,v);
      const k=3*(j*64+i);
      const elev=relief(f,u-1.4,v-2.5);
      if (elev>-1) paint(k,lacquer,clamp(.7+elev*z)*opacity);
      if (d<=-1.4) continue;
      const alpha=clamp(d*z+.56)*opacity;
      const bevel=clamp((d-relief(f,u-1.1,v-1.2))*.9+.3);
      const shine=max(0,1-abs(glint-(v*.5+u*.24-10))*.19);
      const light=clamp(.15+.72*bevel+.8*shine+.42*(1-open));
      pixels[k] += (1-pixels[k])*alpha;
      pixels[k+1] += (.39+.55*light-pixels[k+1])*alpha;
      pixels[k+2] += (.053+.53*light*light-pixels[k+2])*alpha;
    }
  }
}

// Bands of mist, with the edges of the cedar groves cut into them.
// Memory follows the three boards, never the full, mostly empty square.
const woodcuts=[];
const blue=[0,.052,.11], pearl=[.49,.94,1], fog=[0,.26,.34];
function woods(b) {
  if (woodcuts[b]) return woodcuts[b];
  pixels.fill(0);
  const mx=46, my=8, moon=[.12,.45,.54];
  for (let x=0; x<64; ++x) {
    const ridge=16-8*sin(x*.105+3*b)+3*sin(x*.27)+hash(x,9)*2;
    const near=20+13*sin(.063*x+b*.4)+6*hash(x,b);
    const crown=29+12*sin(.057*x+.2)+hash(x,b,13)*7;
    for (let y=0; y<64; ++y) {
      const i=3*(64*y+x);
      if (y<ridge) paint(i,dusk,.52+.45*y/ridge);
      else if (y<near) paint(i,blue);
      else if (y<crown) paint(i,dusk,.5);
      if (!b && y<30) {
        const dx=x-mx,dy=y-my;
        paint(i,moon,.47*max(0,1-(dx*dx+dy*dy)/325));
        if (y<ridge) paint(i,pearl,clamp(8.3-sqrt(dx*dx+dy*dy))*.84);
      }
      // A pocket of cool darkness behind the hot leaf.
      const u=abs(x-(b===2?25:31)), v=abs(y-28);
      paint(i,ink,.93*ease(b===0?24:21,12,u)*ease(23,15,v));
    }
  }
  for (let n=0;n<16;n++) {
    const x=hash(n+20,4+b)*60+2, y=hash(n,2+b)*12;
    dot(x,y,.47,pearl,.44);
  }
  // Layer the closer, irregularly tufted pines at the two sides.
  for (let n=0; n<10; n++) {
    const dir=n%2?1:-1;
    const x=(dir===1?0:63)+dir*(1+hash(b,n,8)*14);
    const y=hash(n,16,b)*23+12;
    const high=46-y;
    line(x,y,x,46,.49,ink);
    for(let j=0;j<11;j++) {
      const Y=y+high*j/11, w=(.6+j*.46);
      line(x,Y-.6,x-w,Y+w,.7,ink);
      line(x,Y,x+w,Y+w-.1,.8,ink);
    }
  }
  // Stair nosings and green stone cheeks converge through the gate.
  const base=[39,41,43][b], cx=[28,30,23][b];
  for (let j=0; j<9; j++) {
    const d=j*1.45+j*j*.39, k=cx+(60-cx)*d/(65-base);
    const y=base+d, w=6+d*.78;
    line(k-w,y,k+w,y+.09*w,.5+j*.08,dusk,.67);
    line(k-w,y+.7,k+w,y+.09*w+.7,.31+j*.02,fog,.66);
    dot(k-w+hash(j,3)*w*2,y+.35,.64,ink,.79);
  }
  line(cx-6,base,39,64,1.3,blue);
  line(cx+6,base,81,63,1.4,blue);
  line(cx-6,base,39,64,.37,fog);
  line(cx+6,base,81,63,.42,fog);
  return woodcuts[b]=pixels.slice();
}
function lantern(x,y,r,a) {
  line(x,y,x,y+r*2.2,r*.31,blue);
  line(x-r,y+r,x+r,y+r,.58,ink);
  glow(x,y,r*3.6,persimmon,.16*a);
  line(x,y-r*.24,x,y+r*.49,r*.81,persimmon);
  line(x,y-r*.16,x,y+r*.38,r*.55,gold,a);
  line(x-1.22*r,y-.66*r,x+1.22*r,y-.66*r,r*.35,ink);
  line(x-1.08*r,y-.61*r,x,y-r*1.4,.54,dusk);
  line(x+1.08*r,y-.61*r,x,y-r*1.4,.54,dusk);
  dot(x,y-1.67*r,.48,gold);
}
function valley(b,t,spirit) {
  pixels.set(woods(b));
  // Thin wind-blown strata above the crest, then ground fog.
  for (let i=0;i<15;i++) {
    const high=i<6, v=fract(t*(high?.023:.052)+hash(b,i,21));
    const x=v*96-16, y=(high?hash(b,i,10)*11:48+hash(b,i,5)*17)+2*sin(.93*t+i);
    line(x-4,y,x+8,y,.5+hash(i,b),high?fog:dusk,.55);
    line(x+3,y+1.6,x+10,y+1.6,.51,high?pearl:fog,.3);
  }
  for (let n=0;n<3;n++) {
    const x=[45,23,28][n]+(b===2?-8:0), y=[44,49,60][n]+1.1*b;
    lantern(x,y,[1.1,1.63,2.21][n], .7+.23*sin(t*4+n)+spirit);
  }
}

function gate(b,t,turn,spirit) {
  const cx=[30.5,32,26][b], half=[20.8,23,25][b];
  const top=[10,4,0][b], h=[46,51,55][b];
  const tilt=[0,-.053,.067][b];
  const girth=2+b*.83;
  for (let s=-1; s<=1; s+=2) {
    const x=cx+s*half, X=x+s*(3+b), y=top-2;
    line(x,y,X,h,girth+1,ink);
    line(x,y,X,h,girth,vermilion);
    line(x+girth*.62,y,X+girth*.62,h,girth*.45,lacquer,.82);
    line(x-girth*.54,y,X-girth*.54,h,.49,persimmon,.9);
    line(X-s*.52,h-4,X,h,girth+.23,ink);
    line(X-girth,h-5,X+girth,h-5,.51,persimmon);
    line(X-girth-.49,h+2,X+girth+.49,h+2,1,dusk);
  }
  // Curved black kasagi, a gilt central fastener and the lower tie-beam.
  const reach=29+6*b;
  for (let x=0; x<=63; x++) {
    const u=x-cx, w=abs(u)/reach;
    if(w>1) continue;
    const roof=top+u*tilt-5*w*w*w, bar=top+5.6+u*tilt;
    for (let y=max(0,floor(roof-4)); y<=min(63,ceil(bar+2)); y++) {
      const k=3*(64*y+x), d=y-roof;
      if (d<2.8 && d>=-3.8) {
        paint(k,ink,clamp(3.8+d));
        paint(k,dusk,clamp(.95-abs(d+2.6)));
        if(w<.97) paint(k,vermilion,clamp(1.38-abs(d-.62)));
        paint(k,persimmon,clamp(.64-abs(d+.26)));
      }
      if (abs(u)<2.4 && d>0) paint(k,lacquer);
      if (w<.87) {
        paint(k,ink,clamp(2.59-abs(y-bar)));
        paint(k,vermilion,clamp(1.69-abs(y-bar)));
        paint(k,persimmon,clamp(.63-abs(y-bar+1)));
      }
    }
  }
  dot(cx,top+3,2.23,ink);
  dot(cx,top+3,1.45,gold);
  dot(cx,top+3,.59,lacquer);
  // Folded paper offerings swing on the projecting ends of the beam.
  for (let d=-1;d<=1;d+=2) {
    const x=cx+d*(half-(b===0?0:3)), y=top+7+tilt*(x-cx);
    const wind=.65*sin(t*3+d+b)-ease(1.4,.01,abs(turn))*2.8;
    line(x,y,x+wind,y+3,.45,gold);
    line(x+wind,y+3,x+wind-d*1.5,y+4,.65,pearl,.81);
    line(x+wind-d*1.5,y+4,x+1.6*wind,y+6,.81,pearl,.88);
  }
  if (spirit>0) glow(cx,top+4,32,persimmon,spirit*.41);
}

// A white fox peeks up from the lower corner. Its head, ears and eyes
// move individually, following the first paper bird.
const fur=[.71,.92,.97], moonshadow=[.2,.49,.77], ruby=[.86,0,.042];
function fox(t,lift) {
  const x=51+1.18*sin(1.48*t)-.78*lift, y=53+.68*cos(t*2.16)-3*lift;
  const blink=ease(.18,.028,abs(fract(t/4.3+.17)-.5)*4.3);
  // A fork of the red bib trails out over the last few steps.
  for(let i=0; i<=17; ++i) {
    const j=i/17, v=y+5+sin(j*5-4*t)*j*3;
    dot(46-i,v,2.6-1.8*j,ruby);
    dot(46-i,v+1.8-1.4*j,.58,persimmon);
  }
  line(52,y+5,53,66,8.5,ink);
  line(52,y+5,53,66,7.3,moonshadow);
  line(45,y+5,59,y+5,2.53,ruby);
  dot(x-2,y+9,1.75,gold);
  dot(x-2.3,y+9,.62,lacquer);
  for (let d=-1;d<=1;d+=2) {
    const tip=x+d*(9.8+.81*sin(t*3.2+d)+lift*1.5);
    for (let k=0;k<=9;k++) {
      const ex=tip+(x+d*6.1-tip)*k/9;
      dot(ex,y-13+k,k*.45+1.3,ink);
    }
    for (let k=0;k<=9;k++) {
      const ex=tip+(x+d*6.1-tip)*k/9;
      dot(ex,y-13+k,k*.45+.46,fur);
      if(k>2) dot(ex,y-13+k,.32*(k-2),ruby);
    }
  }
  line(x-3,y,x+3,y,7.8,ink);
  line(x-3,y,x+3,y,6.9,fur);
  for(let d=-1;d<=1;d+=2) {
    line(x+d*5,y+2,x+d*10,y+1,2,fur);
    line(x+d*6,y-4,x+d*3,y-2.8,.71,ruby);
    line(x+d*9,y+1,x+d*6,y+2,.58,ruby);
    const u=x+d*4-1,v=y-.21-.72*lift;
    line(u-d*1.5,v+.55,u+d*1.5,v-.62,.63,ink);
    if(blink<1) dot(u,v,.55+1.39*(1-blink),ink);
    dot(u-.4,v-.5,.55,fur,1-blink);
  }
  dot(x-1,y+2,1.07,ink);
  line(x-1,y+2,x-1,y+3.42,.4,ink);
  line(x-1,y+3.42,x-3,y+4.2,.4,ink);
  line(x-1,y+3.42,x+1,y+4.2,.4,ink);
  line(x-1,y-6,x-1,y-4,.88,ruby);
}

function fireflies(b,t,turn,hour) {
  const gust=ease(1.24,0,abs(turn));
  for(let i=0;i<32;i++) {
    const v=fract(t*(.07+.04*hash(i,3)) + hash(i,b) + gust*.015);
    const y=67-72*v, x=(1-v)*35+hash(i,4+b)*47-6+sin(t*1.7+i)*3;
    if (x>66 || x<-3) continue;
    const a=(.57+.43*sin(3*t+i*7.5))*ease(0,.09,v)*ease(1,.92,v);
    const green=hash(i,b,4)<.38;
    const c=green?pearl:gold;
    glow(x,y,3.59,c,.12*a);
    dot(x,y,.72,c,a);
    if(gust>0) {
      const k=abs(turn), u=32+(hash(i*3,21)-.5)*56-19*turn, v=51-23*k+17*sin(turn*4+i);
      line(u,v,u+2*cos(i+t*7),v+sin(i+t*5),.61,vermilion,gust);
    }
  }
  // One current of light flows through all three corners. A crane's
  // wing tips cross both neighbouring panels on the very same frame.
  if (!hour || turn < -1.65 || turn > 4.25) return;
  for(let i=0;i<7;i++) {
    const u=194-56*(turn+1.25-i*.23)-b*64;
    if(u < -17 || u>82) continue;
    const y=u+9*sin(PI*u/64)+7*sin(3.1*i), x=u;
    const wing=sin(9*t+i*2), z=1.1-.08*i;
    glow(x,y,13*z,pearl,.25);
    line(x-6*z,y-5*z,x+5*z,y+3*z,1.48*z,pearl);
    line(x-9*z,y-5*z,x-5*z,y-5*z,.61*z,persimmon);
    dot(x-5*z,y-5.5*z,1.12*z,ruby);
    line(x,y,x+11*z,y-10*z*wing,1.32*z,pearl);
    line(x,y,x-9*z,y+9*z*wing,1.19*z,moonshadow);
    line(x,y,x+3*z,y-5*z*wing,2.19*z,fur);
  }
}

// Scarlets in the foreground answer the three gates. Leaves share a
// branch's motion but turn on their own stems.
function maple(b,t,turn) {
  const scale=.61+b*.21, wind=.83*sin(t*2.6+b)+2*ease(1.16,.08,abs(turn));
  const x=17*scale-b*2.6, y=61-6*scale+wind;
  line(-2,64,x,y,1.14,ink);
  for (let i=0; i<10; i++) {
    const f=i/10, u=x-f*x+2.2*cos(i*11.1), v=y+f*(64-y)+6*sin(i*3.8);
    const span=(2+hash(i,b,5)*1.9)*scale;
    const col=i%2?vermilion:lacquer;
    line(x*(1-f),y+f*(64-y),u,v,.53,lacquer);
    for (let k=-2;k<=2;k++) {
      const theta=k*.86+wind*.32+sin(i+t*2.6)*.54, r=span*(1-.23*abs(k));
      line(u,v,u+r*sin(theta),v-r*cos(theta),.89*scale,col);
    }
    dot(u+.4,v-1,.65,persimmon,.8);
  }
}

export default {
  name: 'Foxfire Steps',
  blurb: 'Read downhill from the hour at the summit to one minute digit on each lower gate. A gust spins the gilt charms and the fox calls in a flight of cranes on the hour.',
  // Nearly flush opal ties the washes together but keeps the thin brush exits.
  layouts: ['hub-steps'], look: { look: 'opal', gap: .5 }, brightness: .43, dither: true, fps: 60,
  frame(ctx) {
    const date=ctx.date, t=date.getTime()*.001;
    const s=secOf(date), m=date.getMinutes(), h=date.getHours();
    const turn=s>30?s-60:s, target=(m+(turn<0?1:0))%60;
    const hour=target===0, dim=1-.58*ctx.night;
    for (let b=0; b<3; ++b) {
      const spirit=hour ? ease(1.14,0,abs(turn-(2-b)*.59)) : 0;
      valley(b,t,spirit);
      fireflies(b,t,turn,hour);
      gate(b,t,turn,spirit);
      if (!b) {
        charm(floor(h/10),21,18,.75,t,1,hour?turn:3);
        charm(h%10,40,18,.75,t,1.4,hour?turn:3);
      } else if (b===1) charm(floor(m/10),32,13,1.04,t,2,target%10===0?turn:3);
      else charm(m%10,26,10,1.23,t,3,turn);
      maple(b,t,turn);
      if (b===2) fox(t,spirit);
      // Each step is one complete HUB75 frame in row-major order.
      // Faint spill from overlapping clouds would leave an unstable
      // blue pedestal in what should be the print's black ink.
      for (let i=0; i<pixels.length; ++i) {
        const v=clamp(pixels[i])*dim;
        ctx.out[b*pixels.length+i]=v<.032?v*ease(.014,.032,v):v;
      }
    }
  },
};
