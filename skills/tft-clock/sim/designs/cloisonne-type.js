// Bend one or two lengths of brass into each ornament. The ogee at the
// foot of 2, bent stem of 1 and hook on 5 are all borrowed from the vine.
// Distance along the flattened wire determines where the hot bead runs.
import { clamp, TAU, mix, cos, sin, progress, ease } from '../js/kit.js';
import { GOLD, SUN, path } from './cloisonne-cells.js';

const bends = [
  [[[8,-0.5],[19,3,18,21,8,25],[-3,21,-2,3,8,-0.5]]],
  [[[1.5,6],[6,5,10,0],[7.5,11,9,24]],[[2,24.5],[7,22,10,26,15,24]]],
  [[[0.5,5],[4,-3,16,-1,15,6],[14,14,2,15,0,24],[5,21,11,27,15.8,23]]],
  [[[1,2.5],[10,-3,16,1,14,6],[13,10,10,11,6,12],[20,13,17,30,1,23]]],
  [[[10,0],[-1,17],[16,17]],[[12.5,5],[12,11,12,24.5]]],
  [[[15,0],[10,2,7,-1,2,0.7],[0.5,12],[18,4,22,31,1,23.5]]],
  [[[13.5,0],[6,0,0,9,0,17],[0,28,15,28,15,18],[15,10,5,9,1,14]]],
  [[[0,4],[1,0],[5,-1,12,2,16,0],[13,10,6,10,5.5,25]]],
  [[[8,11.5],[-3,6,1,0,8,0],[16,0,19,7,8,11.5],[-5,17,-0.5,25,8,25],[17,25,20,17,8,11.5]]],
  [[[2,25],[10,24,16,15,16,8],[16,-3,1,-3,1,7],[1,15,11,16,15,11]]],
];

// Bake a small distance map per character. Each nonempty sample carries
// the position of the metal strip, the swell of the cell and its relief.
const W=26,H=35;
function form(digit) {
  const strokes = digit.map(path);
  const spans = [];
  let length = 0;
  for (const stroke of strokes) {
    for(let i=1;i<stroke.length;i++) {
      const [x,y]=stroke[i-1], dx=stroke[i][0]-x, dy=stroke[i][1]-y;
      const size = Math.hypot(dx,dy);
      spans.push({x,y,dx,dy,size,start:length});
      length+=size;
    }
  }
  const bead = [];
  for(let k=0;k<10;k++) {
    const dist = (k+0.5)*length/10;
    const q = spans.find(line=>line.start+line.size>=dist);
    const t = (dist-q.start)/q.size;
    bead.push([q.x+q.dx*t,q.y+q.dy*t]);
  }
  const field = new Uint32Array(W*H);
  for(let j=0;j<H;j++) for(let i=0;i<W;i++) {
    const px = i-4.5, py=j-4.5;
    let d = Infinity, position, rise;
    for(const q of spans) {
      const x=px-q.x,y=py-q.y;
      const t = clamp((x*q.dx+y*q.dy)/(q.size*q.size),0,1);
      const u=x-t*q.dx,v=y-t*q.dy, dd=u*u+v*v;
      if(dd<d) {
        position = (q.start+q.size*t)/length;
        d=dd;
        rise = 0.68*u - 0.95*v;
      }
    }
    const radius = 3.07-0.36*cos(position*TAU*2.5) + 0.2*sin(position*TAU*4);
    d = Math.sqrt(d);
    if(d>radius+0.85) continue;
    const relief = clamp(128 + rise*28 + 31*sin(py*0.79) - d*d*3.2,10,245);
    field[j*W+i] = Math.round(position*255)<<24 | Math.round(radius*48)<<16 |
      Math.round(d*48)<<8 | relief|0;
  }
  return {field,bead};
}
const type = bends.map(form);

const beadPool = new Uint32Array(4*256);
for(let i=0;i<256;i++) {
  const u = i/255;
  beadPool[i]     = mix(0xf3a967,0xffffff,Math.min(1,0.20+u));
  beadPool[256+i] = mix(0xff8625,0xffffe8,Math.min(1,0.08+u));
  beadPool[512+i] = mix(0x843006,0xfacc6f,u);
  beadPool[768+i] = mix(0xf5230a,0xffcb3e,u);
}
function mix8(a,b,t) {
  const rb = (a&0xff00ff)*(256-t) + (b&0xff00ff)*t;
  const g = (a&0xff00)*(256-t) + (b&0xff00)*t;
  return ((rb>>>8)&0xff00ff) | ((g>>>8)&0xff00);
}

export function letter(g,x,y,digit,minutes,t,age,offset) {
  const {field} = type[digit];
  const open = ease.inOutQuad(progress(age,0.14,0.60));
  if (open===0) return;
  const fire = 1-ease.inOutQuad(progress(age,0.37,1.12));
  const phase = ((t*128+46*offset)*2)&255;
  const base = minutes ? 256 : 0;
  let visits = 0;
  for(let j=0;j<H;j++) for(let i=0;i<W;i++) {
    const packed=field[j*W+i];
    if(!packed) continue;
    visits++;
    const p=packed>>>24, distance=(packed>>8)&255;
    const r = ((packed>>16)&255)*open, a=clamp((r+24-distance)/48,0,1)*clamp(open*4,0,1);
    if(a<=0) continue;
    const bead = (p - phase)&255;
    const hot = Math.max(0,1-Math.abs(bead-128)/43);
    const intensity = clamp((packed & 255) + hot*121 + fire*55,0,255)|0;
    const seam = Math.abs(((p + ((distance*3)>>5))&63)-30);
    const edge = clamp((distance+68-r)*5,0,256)|0;
    const enamel = mix8(beadPool[base+intensity],beadPool[768+intensity],fire*240|0);
    const c = mix8(enamel,beadPool[512+intensity],Math.max(edge,(4-seam)*34));
    g.put(x+i-5,y+j-5,c,a);
  }
  g.cost.box+=W*H;
  g.cost.shade+=visits;
}

// Ten droplets gather into a curl of the same dimensions as the petal
// they supply. Each follows the stem to its own place on a strip of wire.
export function nectar(g,x,y,digit,age,slot) {
  if(age>0.78 || age<0.01) return;
  const {bead} = type[digit];
  for(let k=0;k<bead.length;k++) {
    const p = ease.inOutQuad(progress(age,0.035+k*0.016,0.55+k*0.021));
    if(p===0 || p===1) continue;
    const sine = sin(Math.PI*p), arc = (slot<2?-1:1)*sine;
    const u = 85 + (x+bead[k][0]-85)*p + (4+slot)*arc;
    const v = 40 + (y+bead[k][1]-40)*p + (9+0.9*k)*arc;
    const r = 2.15*sine;
    g.fillCircle(u,v,r+0.5,GOLD,{aa:true,a:0.91*sine});
    g.fillCircle(u-0.4,v-0.4,r*0.63,SUN,{aa:true,a:sine});
  }
}
