// Three panels need 192 KB for double buffering. Use PSRAM or select a single 96 KB buffer.
// The plates on the flanks hinge independently. The short edge tucks under
// the preceding plate, so a wave of lifted plates can change the markings.
import { hex, mix, smoothstep as S, secOf, TAU, hash, fract } from '../js/kit.js';
import { brush, chain, curve } from './wildlife-brush.js';

const { cos, sin, PI } = Math;
const { rgb, line, poly, oval, stroke, finish } = brush(192, 64);
const ink = hex('000000'), jade = hex('009795'), tide = hex('58e5ba'), deep = hex('005466');
const ochre = hex('db6135'), peach = hex('ffa056'), cream = hex('ffe796'), eye = hex('fff7da');
const rose = hex('ff4771'), clay = hex('830040'), shadow = hex('3b0041'), dark = hex('00003b');
const pulse = (a, b, t) => S(a, (a+b)/2, t) * S(b, (a+b)/2, t);

// Armourer’s alphabet. A 17 by 26 field of overlapping pointed scutes.
// Strong shoulders, tucked-in counters and a separate spur on the four.
const runs = [
  [curve(9,0, [15,0,17,5,17,12], [17,21,14,26,8,26], [2,26,0,20,0,13], [0,6,2,0,9,0])],
  [curve(2,6,[10,0],[10,25]), [3,26,16,26]],
  [curve(0,6,[3,-2,17,-3,17,6],[17,13,2,18,0,26],[17,26])],
  [curve(0,3,[6,-1,16,-2,16,5],[16,10,11,12,6,12],[13,12,17,14,17,19],[17,26,7,28,0,23])],
  [[10,0,0,16,18,16], [13,7,13,26]],
  [curve(17,0,[2,0],[0,12],[8,8,17,10,17,18],[17,27,6,28,0,23])],
  [curve(14,0,[5,1,0,10,0,17],[0,29,17,29,17,18],[17,10,9,7,0,14])],
  [curve(0,4,[0,0],[17,0],[12,8,6,19,5,26])],
  [curve(8,12,[18,8,18,0,9,0],[0,0,-3,8,8,12],[20,16,20,26,9,26],[-2,26,-3,16,8,12])],
  [curve(2,26,[12,26,17,17,17,9],[17,-3,0,-3,0,8],[0,16,10,18,17,12])],
].map(paths => paths.map(p => chain(p,4.18)));

const bronze = [hex('c44800'),hex('ffc040'),hex('fff7b3')];
const pearl = [hex('008da8'),hex('9dffec'),hex('fffdd9')];
const iridescent = Array.from({length: 32}, (_,i) => {
  const q = i / 31;
  return [mix(ink,dark,q),mix(deep,jade,q),mix(jade,tide,q)];
});

// Local axes u and v point towards the tail and down the animal’s side.
function plate(x,y,u,v,rx,ry,p,lit) {
  const a = u*rx, b = v*rx, c = -v*ry, d = u*ry;
  const X = x+.29*a, Y = y+.29*b;
  poly([x-a,y-b, x-.3*a-c,y-.3*b-d, X-.83*c,Y-.83*d, x+1.13*a,y+1.13*b,
    X+.84*c,Y+.84*d, x-.38*a+.92*c,y-.38*b+.92*d], p[0]);
  poly([x-a,y-b, x-.32*a-.94*c,y-.32*b-.94*d, X-.75*c,Y-.75*d,
    x+a,y+b, x-.36*a+.44*c,y-.36*b+.44*d], p[1]);
  line(x-.35*a-.77*c,y-.35*b-.77*d,X-.64*c,Y-.64*d,lit?1.05:.78,p[2]);
  if (lit) {
    line(X-.64*c,Y-.64*d,x+.87*a,y+.87*b,.95,p[2]);
    line(X+.77*c,Y+.77*d,x+1.12*a,y+1.12*b,.95,ink,.87);
  }
  else {
    line(X+.8*c,Y+.8*d,x+1.13*a,y+1.13*b,1.24,ink);
    line(x+1.13*a,y+1.13*b,X-.83*c,Y-.83*d,1.24,ink);
    line(X-.54*c,Y-.54*d,x+.69*a,y+.69*b,.75,p[2]);
  }
}

function inscription(n, slot, x, y, scale, incline, tau, hour, t, roll) {
  const minute = slot >= 2;
  const face = minute ? pearl : bronze;
  const flakes = [];
  for (const path of runs[n]) {
    for (let j = 0; j < path.length; j += 2) {
      const u = path[j], v = path[j+1], X = x + scale*(u - (v-13)*incline);
      const Y = y + scale*(v + (u-8)*incline) + 1.3*sin(t*4.4-X*.039);
      // A closing scute turns edge on and moves under its dark neighbour.
      const delay = .09*((slot%2) + u/17) + .05*(1-v/26);
      const gap = hour ? .37 : 0;
      const age = Math.abs(tau) - (hour ? .55 : 1) * (tau<0 ? .23-delay : delay);
      const open = !hour && !minute ? 1 : S(gap, gap + (hour ? .23 : .32), age);
      if (!open) continue;
      const r = scale*(1 - .33*roll), sy = Y - 3*(1-open);
      flakes.push(X,sy,r,open);
      oval(X,sy,4.65*r*open,4.45*r,ink);
    }
  }
  for (let k = 0; k < flakes.length; k += 4) {
    const X=flakes[k], Y=flakes[k+1], r=flakes[k+2], a=flakes[k+3];
    plate(X,Y,.965,.26,3.65*r*a,3.17*r,face,true);
    const shine = Math.max(0,cos(.052*X+.027*Y-t*1.78))**18;
    if (shine>.01) oval(X,Y-.45*r,r*1.7*a,1.4*r,eye,shine);
  }
}

// Long nasal cone, tiny ears, shovel claws and a long sticky tongue.
function sniffer(x,y,t,k,spin,bite) {
  const angle = .06*sin(2*t) + k*(-1.35) + spin, sx = cos(angle)*(1-.51*k), sy = sin(angle)*(1-.51*k);
  function pose(p) {
    const q=[];
    for(let i=0;i<p.length;i+=2) q.push(x+p[i]*sx-p[i+1]*sy, y+p[i]*sy+p[i+1]*sx);
    return q;
  }
  function disk(dx,dy,rx,ry,c) { oval(x+dx*sx-dy*sy,y+dx*sy+dy*sx,rx*(1-.51*k),ry*(1-.51*k),c); }
  if (bite>0 && k<.2) {
    const tongue=pose(curve(-20,14,[-25-bite*7,17,-27-bite*9,14+bite*10,-22-bite*12,14+bite*11]));
    stroke(tongue,2.4,rose);
  }
  const head=pose(curve(-22,14,[-24,7,-14,-12,-3,-13],[7,-16,15,-7,14,6],[11,14,-4,13,-16,16],[-20,17,-22,16,-22,14]));
  stroke(head,2.8,ink);
  poly(head,peach);
  poly(pose(curve(-22,14,[-8,15,-4,5,10,5],[12,14,-6,13,-16,16],[-20,17,-22,16,-22,14])),ochre);
  poly(pose(curve(-20,8,[-9,-15,2,-18,12,-8],[13,0,6,2,4,1],[-3,-9,-9,0,-20,8])),jade);
  disk(4,-5,4.9,5.5,ink); disk(4,-5,4,4.65,peach); disk(4,-4.5,2.6,3.5,clay);
  disk(-21,12,4.05,3.65,ochre); disk(-21.5,12,3.4,3.1,ink); disk(-22,10.6,1.5,.85,cream);
  disk(-4,6.8,3.7,1.55,rose);
  stroke(pose(curve(-19,15,[-16,15,-14,14,-12,12])),1.25,clay);
  const awake=1-.94*pulse(0,.26,fract((t+.5)/3.7)*3.7);
  disk(-6.8,.7,6.2,6.4*awake,cream);
  disk(-7.4,.7,4.8,5.2*awake,ink);
  if (awake>.4) {
    disk(-8.8,-1.4,1.65,1.65*awake,eye);
    disk(-6.2,3,.72,.8*awake,tide);
  }
}

function paw(x, y, t, far, k) {
  const h = 1-k;
  const toe = x + h*8*sin(t), floor=y+h*(56-y-5*Math.max(0,cos(t)));
  const knee=x+7*h, height=.5*(y+floor);
  line(x,y,knee,height,10*h,far?clay:ochre);
  line(knee,height,toe,floor-2*h,7*h,far?shadow:peach);
  oval(toe,floor-1.7*h,5*h,3*h,far?shadow:ochre);
  for(let i=0;i<3;i++) line(toe+(-3+3*i)*h,floor-2*h,toe+(-6+3*i)*h,floor+h,1.75*h,far?ochre:cream);
}

function parade(t,tau,hour,midnight) {
  // Litter scrolls past the walking feet. Each little ant carries a leaf.
  for (let i=0;i<42;i++) {
    const x=fract(hash(i,4)+t*.056)*200-4, y=56+hash(i,1)*8;
    line(x,y,x+1+hash(i,2)*4,y,.74,hash(i,8)>.72?jade:deep);
  }
  for (let j=0;j<8;j++) {
    const x=fract(j/8+t*.092)*214-10;
    const alarm = hour ? pulse(-.55+j*.1,1.35+j*.1,tau) : 0;
    const y=60-.55*sin(x*.9)-alarm*(18+hash(j,5)*38);
    for (let i=-1;i<=1;i+=2) line(x+i,y,x+2*i+sin(x)*.6,y+2,.7,ochre);
    oval(x-2,y,1.55,1.25,ochre); oval(x+.25,y,.85,.8,peach);
    oval(x+2,y,1.35,1.25,peach); line(x+2,y,x+4,y-2,.64,cream);
    if (j%3===1) {
      const Y=y-1-8*alarm;
      poly([x+2,Y,x-3,Y-1,x-5,Y-5,x,Y-5,x+2,Y-3],mix(jade,tide,midnight?alarm:0));
      line(x+2,Y,x-4,Y-4,.82,tide);
    }
  }
  for(let j=0;j<23;j++) {
    const x=hash(j,3)*192, y=3+hash(j,4)*34;
    const light=.5+.5*sin(t*2.5+j*.7);
    oval(x+2*sin(j+t),y+2*cos(.85*t+j),.55+.55*light,.62+.55*light,j%2?tide:peach,.2+.47*light);
  }
}

// Two stages of flexion keep the tail outside the shoulder as it wraps.
// Once locked, rotate the whole coil around its centre of mass.
function walk(t,tau,hour,midnight) {
  const bend=hour?S(.8,.23,Math.abs(tau)):0, curl=S(.4,1,bend);
  const travel=S(-.29,.29,tau), spin=hour?-TAU*travel:0, cx=131-73*travel;
  const flick=hour?0:pulse(-.85,.08,tau)-.5*pulse(.04,.92,tau);
  const leg=t*4.4;
  function section(x) {
    const p=(x-36)/152;
    const y=26.1+.00255*(x-84)**2-13*S(158,188,x) + 1.3*sin(leg-x*.039)
      + S(137,186,x)*(5.2*sin(t*2.4+p*9)-19*flick);
    const w=(x<77 ? 10+11.5*S(32,72,x) : 21.5-20.5*((x-77)/112)**1.57);
    const a=(p-.34)*7.1+spin, r=12+12.8*p;
    const X=x+(cx+45*sin((p-.34)*3.6)-x)*bend;
    const Y=y+(32-13*cos((p-.34)*4.6)-y)*bend;
    return {
      x:X+(cx+sin(a)*r-X)*curl, y:Y+(31-cos(a)*r-Y)*curl,
      r:w*(1-.46*bend)+2*sin(PI*bend), plates:Math.max(1,Math.round(w/3.75))
    };
  }
  const rows=[];
  for (let j=0;j<=23;j++) {
    const x=36+j*6.52, v=section(x), u=section(x+1);
    const dir=Math.atan2(u.y-v.y,u.x-v.x);
    rows.push({...v, u:cos(dir), v:sin(dir)});
  }
  for (let j=0;j<4;j++) {
    const b=rows[j%2 ? 10 : 3];
    paw(b.x+(j<2?-7:2)*(1-bend),b.y+.55*b.r,leg+j*PI+(j>=2?PI:.2),j<2,bend);
  }
  // Overlap the ribs before laying the armour on top.
  for (let j=1;j<rows.length;j++) {
    const q=rows[j-1], r=rows[j];
    line(q.x,q.y,r.x,r.y,q.r+r.r,dark);
  }
  const head=rows[0], bite = pulse(0,.75,fract((t+.9)/2.7)*2.7);
  sniffer(head.x,head.y+2*(1-bend),t,bend,spin,bite*S(.18,0,bend));

  for (let j=rows.length-1;j>=2;j--) {
    const r=rows[j], n=r.plates, dy=2*r.r/n;
    const nx=-(r.v), ny=r.u;
    for(let i=0;i<n;i++) {
      const f=(i+.5)/n, z=(f-.5)*2*r.r, stagger=(i%2-.5)*5*(1-.5*bend);
      const x=r.x+z*nx+stagger*r.u, y=r.y+z*ny+stagger*r.v;
      const flash = (.5+.5*sin(j*.72-i*.45-t*2.25))**9;
      const ripple = .65*pulse(-1.15+j*.04,-.54+j*.04,tau);
      const hue = Math.min(1,.2+.54*(1-f)+.46*flash+ripple);
      const a=Math.atan2(r.v,r.u)+.48*(f-.5)+.39*ripple;
      plate(x,y,cos(a),sin(a),5.8*(1-.36*bend),dy*.7,iridescent[Math.round(hue*31)],false);
    }
  }
  // The exposed rims catch the light in one gold arc as the coil spins.
  if (curl>0) {
    for(let j=3;j<rows.length;++j) {
      const r=rows[j];
      plate(r.x+r.r*r.v,r.y-r.r*r.u,r.u,r.v,3.6*curl,2.8*curl,j%4?bronze:pearl,true);
    }
  }
  if (hour && Math.abs(tau)<1.5) {
    for (let i=0; i<46; ++i) {
      const q=(tau+.25-.48*hash(i,16))/(.46+.5*hash(i,9));
      if (q<=0 || q>=1) continue;
      const x=134-78*hash(i,16)+q*(hash(i,22)*72-24);
      const y=57-4*q*(1-q)*(6+hash(i,23)*(midnight?42:22));
      const r=(.8+1.6*hash(i,8))*sin(PI*q);
      oval(x,y,r,r*.76,midnight?tide:peach,1-q);
      if (i%5===0) line(x,y-r*2,x,y+r*2,.7,cream,1-q);
    }
  }
  return [bend,cx];
}

export default {
  name:'Pangolin Parade',
  blurb:'A walking coat of mail turns its gold and sea-green scales to tell time. On the hour the whole animal rolls past a procession of ants.',
  // Close opal joins the fine facets while keeping the rims of the scales distinct.
  layouts:['hub-x3'], look:{look:'opal',gap:0.3}, fps:60, brightness:.48, dither:true,
  frame(ctx) {
    rgb.fill(0);
    const {date,t}=ctx, h=date.getHours(), m=date.getMinutes(), s=secOf(date);
    const tau=s>30?s-60:s, hour=m===(tau<0?59:0), midnight=hour && h===(tau<0?23:0);
    parade(t,tau,hour,midnight);
    const [bend,cx]=walk(t,tau,hour,midnight);
    if (bend<1) {
      const digits=[Math.floor(h/10),h%10,Math.floor(m/10),m%10];
      const sites=[[59,12,1.05,-.13],[84,10,1.09,.05],[114,19,.85,.16],[136,26,.78,.21]];
      for(let j=0;j<4;j++) {
        const [x,y,size,a]=sites[j];
        const X=x+(cx+.65*(x-103)-x)*bend, Y=y+(j>1?4:2)*bend;
        inscription(digits[j],j,X,Y,size,a,tau,hour,t,bend);
      }
    }
    finish(ctx,.68);
  }
};
