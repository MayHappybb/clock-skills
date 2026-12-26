// Two masters share one RGB565 scratch image. The 5-bit red channel is
// coverage of the pink drum and the 5-bit blue channel is the other drum.
// Print to straw stock with two different round-dot screens. A dark mark
// can only come from BOTH plates landing on the same piece of paper.
import { TAU, sin, clamp, rand, rgb, to565 } from '../js/kit.js';

export const PAPER = 0x000000, PINK = 0xff0000, BLUE = 0x0000ff, BOTH = 0xff00ff;
const stock = [255,242,203], cherry = [255,65,118], ocean = [0,164,226];

const press = new Uint16Array(32*32);
for(let p=0;p<32;p++) for(let b=0;b<32;b++) {
  const layer = (k) => stock[k]*(1+(cherry[k]/255-1)*p/31)*(1+(ocean[k]/255-1)*b/31);
  press[(p<<5)+b] = to565(rgb(layer(0),layer(1),layer(2)));
}

// Coverage versus distance to the nearest halftone dot, with a short
// shoulder at the edge so the dots grow in size as the colour deepens.
const bites = new Uint8Array(1024);
for(let d=0;d<32;d++) for(let c=0;c<32;c++) {
  const v = c/31, edge = (d-15.5)/16;
  bites[(d<<5)+c] = clamp(0.5 + c + edge*(3.2+v*(1-v)*73),0,31);
}
const dots = new Uint16Array(160*80);
function screen(x,y,sign) {
  const a = x*0.246 + sign*y*0.123, b = y*0.246 - sign*x*0.123;
  const u = a - Math.round(a), v = b - Math.round(b);
  const grain = rand(x,y,11+sign);
  const z = 27 - 70*(u*u+v*v) + 6*(grain-0.5);
  return grain < 0.025 ? 0 : clamp(z,1,31)|0;
}
for(let y=0;y<80;y++) for(let x=0;x<160;x++)
  dots[y*160+x] = (screen(x,y,1)<<10) | (screen(x,y,-1)<<5);

const proof = new Uint16Array(160*80);
export function print(g,t,slip) {
  const src = g.buf;
  proof.set(src);
  const shift = 0.92*sin(t*TAU/5) + 0.41*sin(t*TAU) + slip*1.85;
  for(let y=0;y<80;y++) {
    // A slight bow across the width of the film as it slips.
    const dx = shift + 0.72*sin(y*0.084 + TAU*t/3);
    const ix = Math.floor(dx), frac = ((dx-ix)*32)|0;
    const end = y*160 + 159;
    for(let k=y*160; k<=end; k++) {
      const source = clamp(k+ix,end-159,end);
      const meta = dots[k];
      const c = proof[source]>>11, e = source<end ? proof[source+1]>>11 : c;
      const red = c + (((e-c)*frac+16)>>5);
      const a = bites[((meta>>5)&992)+red], b = bites[(meta&992)+(proof[k]&31)];
      src[k] = press[(a<<5)+b];
    }
  }
  // Copy, one linear resample, two halftone reads, one colour lookup.
  g.cost.blit += 2*160*80;
  g.cost.ramp += 160*80;
  g.cost.blend += 160*80;
  g.cost.px += 160*80;
}
