// Huff & Puff. The two rubber hoses inflate into numerals, each with
// a moving pressure pulse. Work in arc length to get an even flow rate
// round the elbows, and through the tight bends in the 3 and the 8.
import { Gfx, ease, orbit, progress } from '../js/kit.js';

const pi = Math.PI;
const mod = (x,n) => x - n * Math.floor(x / n);

// The radius belongs to the corner. The two tangent points and the corner
// itself describe a quadratic bend. Keep cumulative lengths for the pulses.
function pipe(nodes) {
  const p = [];
  function add(x,y) {
    const a = p.at(-1);
    const l = a ? Math.hypot(x-a.x, y-a.y) : 0;
    if (!a || l > 0.01) p.push({x, y, s:(a?.s ?? 0) + l});
  }
  for (let i=0; i<nodes.length; ++i) {
    const [x,y,r] = nodes[i];
    if (!r) { add(x,y); continue; }
    const tangent = ([a,b]) => {
      const k = r / Math.hypot(a-x,b-y);
      return [(a-x)*k, (b-y)*k];
    };
    const [u,v] = tangent(nodes[i-1]), [a,b] = tangent(nodes[i+1]);
    const n = Math.max(3, Math.ceil(r/1.8));
    for (let j=0; j<=n; ++j) {
      const f = j/n, h = 1-f;
      add(x + h*h*u + f*f*a, y + h*h*v + f*f*b);
    }
  }
  return p;
}

const ROUTE = [
  [[9,0],[18,0,9],[18,30,9],[0,30,9],[0,0,9],[9,0]],
  [[1,7],[11,0,1],[11,30]],
  [[0,6],[0,0,6],[18,0,8],[18,12,5],[0,23,4],[0,30,4],[18,30]],
  [[0,0],[18,0,7],[18,15,7],[6,15],[18,15,7],[18,30,8],[0,30,6],[0,25]],
  [[0,0],[0,18,5],[19,18],[13,18],[13,0],[13,30]],
  [[18,0],[0,0,3],[0,13],[18,13,8],[18,30,8],[0,30,6],[0,25]],
  [[16,0],[0,0,13],[0,30,8],[18,30,8],[18,14,8],[0,14,6],[0,21]],
  [[0,5],[0,0,4],[18,0,3],[7,24,4],[7,30]],
  [[9,15],[0,15,7],[0,0,7],[18,0,7],[18,15,7],[0,15,7],[0,30,7],[18,30,7],[18,15,7],[9,15]],
  [[2,30],[18,30,13],[18,0,8],[0,0,8],[0,16,8],[18,16,6],[18,9]]
].map(pipe);

function position(p, s) {
  let i = 1;
  while (i < p.length-1 && p[i].s < s) ++i;
  const a = p[i-1], b = p[i], u = (s-a.s)/(b.s-a.s);
  return [a.x+u*(b.x-a.x),a.y+u*(b.y-a.y)];
}

function sides(g,p,width,bore) {
  for (const [w,c] of [[width,1],[bore,0]]) {
    for (let i=1; i<p.length; ++i) {
      const a=p[i-1], b=p[i];
      g.thickLine(a.x,a.y,b.x,b.y,w,c);
    }
  }
}

// Once inflated, a hose holds its shape for most of a minute. Keep
// these ten small masks so idle frames only need to advance the bubbles.
const INFLATED = ROUTE.map(p=>{
  const g = new Gfx(28,40);
  sides(g,p.map(a=>({x:a.x+5,y:a.y+5})),7.6,3.1);
  return {w:28,h:40,data:g.buf};
});

// A limp hose kinks and shortens before it loses its width. The horizontal
// scale follows the square root of the extension, the vertical scale is
// linear. Both contract around the same fixed valve.
function hose(g,n,x,y,t,q) {
  const p = ROUTE[n], len = p.at(-1).s;
  const k = Math.sqrt(q);
  const place = ([a,b]) => [x+(a-9)*k, y-7+(7+b)*q];
  if(q===1) g.blit(INFLATED[n],x-14,y-5);
  else {
    const path = p.map(a=>{
      const [x,y]=place([a.x,a.y]);
      return {x,y};
    });
    sides(g,path,7.6,3.1);
  }
  // A pressure pulse travelling through the bore.
  const s = mod(t,1)*(len+10);
  for (let j=0;j<10;j++) {
    if (j===3 || s-j < 0 || s-j > len) continue;
    g.fillCircle(...place(position(p,s-j)),1.6);
  }
  if (q<1) {
    const [tx,ty] = place(position(p,len*(1-q)));
    g.fillCircle(tx,ty,4.4*Math.sin(pi*q));
  }
}

// Hour stencil cut through the piston skirt. The diagonal slots make
// the little triangular nicks on the corners of the wider counters.
const SKIRT = [
  [[2,0,8,0,10,2,10,14,8,16,2,16,0,14,0,2],[4,3,6,3,7,4,7,12,6,13,4,13,3,12,3,4]],
  [[1,3,5,0,8,0,8,13,10,13,10,16,1,16,1,13,5,13,5,4,1,7]],
  [[0,2,2,0,8,0,10,2,10,7,3,12,3,13,10,13,10,16,0,16,0,11,7,6,7,3,3,3,3,5,0,5]],
  [[0,0,8,0,10,2,10,6,8,8,10,10,10,14,8,16,0,16,0,13,7,13,7,9,3,9,3,6,7,6,7,3,0,3]],
  [[0,0,3,0,3,9,6,9,6,3,9,3,9,9,10,9,10,12,9,12,9,16,6,16,6,12,0,12]],
  [[0,0,10,0,10,3,3,3,3,6,8,6,10,8,10,14,8,16,0,16,0,13,7,13,7,9,0,9]],
  [[3,0,9,0,9,3,4,3,3,4,3,6,8,6,10,8,10,14,8,16,2,16,0,14,0,3],[3,9,7,9,7,13,3,13]],
  [[0,0,10,0,10,3,5,16,2,16,7,3,3,3,3,5,0,5]],
  [[2,0,8,0,10,2,10,6,8,8,10,10,10,14,8,16,2,16,0,14,0,10,2,8,0,6,0,2],[3,3,7,3,7,6,3,6],[3,10,7,10,7,13,3,13]],
  [[1,16,7,16,10,13,10,2,8,0,2,0,0,2,0,8,2,10,7,10,7,12,6,13,1,13],[3,3,7,3,7,7,3,7]]
];
function stamp(g,n,x,y) {
  SKIRT[n].forEach((coords,k) => {
    const pp=[];
    for(let i=0;i<coords.length;i+=2) pp.push([coords[i]+x,coords[i+1]+y]);
    g.fillPolygon(pp,k ? 1 : 0);
  });
}

const BYPASS = pipe([[-10,37],[43,37,10],[43,55,8],[22,55],[-10,55]]);
const MANIFOLD = pipe([[53,-18],[53,9,8],[105,9,7],[105,19]]);
function walls(p,w,h,x,y) {
  const g=new Gfx(w,h);
  sides(g,p.map(a=>({x:a.x-x,y:a.y-y})),10,8);
  return {w,h,data:g.buf};
}
const LOWER = walls(BYPASS,49,29,0,32);
const UPPER = walls(MANIFOLD,64,16,47,0);
function shunt(g,p,t) {
  if(p===BYPASS) g.blit(LOWER,0,32);
  else g.blit(UPPER,47,0);
  const n = p.at(-1).s;
  for (let j=0;j<3;j++) {
    const s=(mod(t,1)+j)*n/3;
    const [x,y]=position(p,s);
    g.ring(x,y,1.7,2.9);
    g.fillCircle(...position(p,s-6),1.6);
    g.fillCircle(...position(p,s-10),.9);
  }
}

function hour(g,hh,z) {
  g.clip(0,0,49,32);
  g.hline(-4,3,58).hline(-4,29,58);
  const x=Math.round(18+z);
  // The return spring is anchored at the cylinder head. Its pitch opens
  // on the hour, ejecting the entire skirt through the left of the bore.
  const anchor=x+17, pitch=(47-anchor)/4;
  for(let j=0;j<4;j++){
    const u=anchor+j*pitch, v=anchor+(j+1)*pitch;
    const a=(j%2) ? 10 : 22;
    g.line(u,a,v,32-a);
    if(pitch>5) g.line(u+1,a,v+1,32-a);
  }
  g.fillRect(47,4,2,25);
  g.fillRect(0,14,x-14,5);
  g.fillRoundRect(x-14,5,28,23,3);
  g.fillRect(x-16,6,1,21);
  g.fillRect(x+15,5,2,23);
  stamp(g, hh[0], x-11,8);
  stamp(g, hh[1], x+1,8);
  g.unclip();
}

function gauge(g,t,purge) {
  // Cast bezel over the return elbow. The long pointer follows pressure.
  const x=16, y=46;
  g.fillCircle(x+.5,y+.5,14,0).circle(x,y,12);
  g.arc(x+.5,y+.5,10.3,12,4.05,5.75);
  for(let i=-3; i<=3; i++) {
    const a=i*.72;
    g.line(x+8*Math.sin(a),y-8*Math.cos(a), x+10*Math.sin(a),y-10*Math.cos(a));
  }
  const a = Math.min(2.22,1.1*Math.sin(t*pi)+.4*Math.cos(t*pi*3)+purge*2);
  g.thickLine(x+.5,y+.5,x+.5+8*Math.sin(a),y+.5-8*Math.cos(a),1.8);
  g.fillCircle(x+.5,y+.5,2).pixel(x,y,0);
  g.hline(x-2,y+6,5);
}
// The pressure surge that resets the piston throws a wider fan.
function vent(g,x,s,surge) {
  for(let j=-2; j<=2; j++) {
    const a = j*.36;
    const u = progress(s,-.38+.04*Math.abs(j),.38+.07*Math.abs(j));
    if(u<=0 || u>=1) continue;
    const r = 4 + (surge ? 40 : 27)*ease.outQuad(u), d = 7*Math.sin(pi*u);
    g.line(x+Math.sin(a)*r,17+Math.cos(a)*r,x+Math.sin(a)*(r+d),17+Math.cos(a)*(r+d));
  }
}
export default {
  name:'Huff & Puff',
  blurb:'Read the hour through the piston skirt and the minutes in two inflated rubber hoses. The hoses collapse and puff up again each minute, and a surge on the hour sends the piston bouncing off its spring.',
  module:'096-128x64', colour:'white', bus:'spi10', driver:'full', fps:60,
  frame(g,{fields:f, date, oled, night}) {
    const s = f.sec > 30 ? f.sec-60 : f.sec;
    const surge = f.m===(s<0 ? 59 : 0);
    const [ox,oy] = orbit(date,3);
    const t = f.sec;
    const q = ease.inOutQuad(progress(Math.abs(s),0,surge ? 1.14 : .78));
    const z = surge ? -38*(1-ease.outBack(progress(Math.abs(s),0,1.05))) : 0;
    const boost = surge ? 2*ease.inOutQuad(progress(s,-1.5,1.5)) : 0;
    hour(g,f.hh,z+2.8*Math.sin(t*pi));
    shunt(g,BYPASS,t/2+boost);
    g.clip(0,0,128,16);
    shunt(g,MANIFOLD,t/2.5+boost);
    g.unclip();
    for (const y of [37,55]) {
      g.fillRect(30,y-6,4,12).vline(32,y-5,10,0);
    }
    gauge(g,t,1-q);
    for (let i=0;i<2;i++) {
      const x = 71 + 34*i;
      vent(g,x,s,surge);
      hose(g,f.mm[i],x,23,t/(i?1.5:2.5),q);
      const tap = x+Math.round(f.mm[i]==='4'?4*q:0);
      g.fillRect(tap-4,11,8,9).fillRect(tap-2,11,4,9,0);
      g.fillRect(tap-6,15,12,5).hline(tap-4,17,8,0);
    }
    g.shift(ox,oy);
    // A pipe which leads off the glass must still bleed to the edge
    // while the switchboard walks its three-pixel wear orbit.
    for (let y=0; y<64; ++y)
      for (let x=0; x<ox; ++x) g.pixel(x,y,g.get(ox,y));
    for (let x=0; x<128; ++x)
      for (let y=0; y<oy; ++y) g.pixel(x,y,g.get(x,oy));
    oled.contrast(151 - night*98);
  },
};
