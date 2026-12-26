// Architectural numerals for the two toll gantries. The chamfers line
// up with the striped boom ends. y = 11 is the hinge, so the counters
// in the 6, 8 and 9 keep a solid bar across the fold.
import { clamp, smoothstep } from '../js/kit.js';

const OUTLINES = [
  [
    [4,0, 12,0, 16,4, 16,18, 12,22, 4,22, 0,18, 0,4],
    [6,4, 10,4, 11,5, 11,17, 10,18, 6,18, 5,17, 5,5],
  ],
  [[0,5, 7,0, 11,0, 11,18, 15,18, 15,22, 1,22, 1,18, 6,18, 6,6, 2,9, 0,9]],
  [[0,4, 4,0, 13,0, 16,3, 16,9, 12,13, 6,17, 6,18, 16,18, 16,22,
    0,22, 0,16, 4,12, 11,8, 11,5, 10,4, 6,4, 5,5, 5,7, 0,7]],
  [[0,3, 3,0, 13,0, 16,3, 16,8, 13,11, 16,14, 16,19, 13,22, 3,22, 0,19,
    0,16, 5,16, 5,17, 6,18, 10,18, 11,17, 11,14, 10,13, 5,13,
    5,9, 10,9, 11,8, 11,5, 10,4, 6,4, 5,5, 5,6, 0,6]],
  [[5,0, 10,0, 4,12, 9,12, 9,7, 14,7, 14,12, 16,12, 16,16,
    14,16, 14,22, 9,22, 9,16, 0,16, 0,10]],
  [[1,0, 16,0, 16,4, 5,4, 5,8, 12,8, 16,12, 16,18, 12,22, 3,22,
    0,19, 0,16, 5,16, 5,17, 6,18, 10,18, 11,17, 11,13, 10,12, 0,12]],
  [
    [7,0, 14,0, 14,4, 9,4, 5,8, 13,8, 16,11, 16,18, 12,22,
     4,22, 0,18, 0,7],
    [5,12, 10,12, 11,13, 11,17, 10,18, 6,18, 5,17],
  ],
  [[0,0, 16,0, 16,5, 10,18, 10,22, 4,22, 4,18, 11,4, 5,4, 5,7, 0,7]],
  [
    [4,0, 12,0, 16,4, 16,8, 13,11, 16,14, 16,18, 12,22,
     4,22, 0,18, 0,14, 3,11, 0,8, 0,4],
    [6,4, 10,4, 11,5, 11,8, 10,9, 6,9, 5,8, 5,5],
    [6,13, 10,13, 11,14, 11,17, 10,18, 6,18, 5,17, 5,14],
  ],
  [
    [4,0, 12,0, 16,4, 16,15, 9,22, 2,22, 2,18, 7,18, 11,14,
     3,14, 0,11, 0,4],
    [6,4, 10,4, 11,5, 11,10, 6,10, 5,9, 5,5],
  ],
];

// Three samples per pitch. The same die cuts white enamel for the
// tunnel and reversed black lettering for the warning-yellow signs.
const S = 54, H = 72;
function stamp(loops) {
  const mask = new Uint8Array(S*H);
  for (let v=0; v<H; v++) {
    const y=(v+.5)/3-1;
    for (const poly of loops) {
      for (let i=0,j=poly.length-2; i<poly.length; j=i,i+=2) {
        const ya=poly[i+1], yb=poly[j+1];
        if ((ya>y)===(yb>y)) continue;
        const x=poly[i] + (poly[j]-poly[i])*(y-ya)/(yb-ya);
        const end=Math.round(3*(x+1));
        for (let u=0; u<end; u++) mask[v*S+u] ^= 1;
      }
    }
  }
  const blurred=new Uint8Array(mask.length);
  for (let i=S+1; i<mask.length-S-1; i++) {
    const a=i-S-1, b=i-1, c=i+S-1;
    blurred[i]=mask[a]+mask[a+1]+mask[a+2]+mask[b]+mask[b+1]+mask[b+2]+mask[c]+mask[c+1]+mask[c+2];
  }
  return blurred;
}
const letters = OUTLINES.map(stamp);

function ink(g, x, y) {
  if (x<-.5 || x>=16.5 || y<-.5 || y>=22.5) return 0;
  const u=2.5+x*3, v=2.5+y*3, i=(u|0)+(v|0)*S;
  const a=u-(u|0), b=v-(v|0);
  return ((g[i]*(1-a)+g[i+1]*a)*(1-b)+(g[i+S]*(1-a)+g[i+S+1]*a)*b)/9;
}

// Fold both leaves into the hinge, like a V seen from the side. The
// angle, perspective, sheen and shadow are all coupled to the same turn.
// Only bare metal can be seen at :00, when the reverse face takes over.
export function fare(buf, n, cx, cy, lower, fold, glint) {
  const g=letters[n], angle=fold*Math.PI*.5;
  const cos=Math.cos(angle), sin=Math.sin(angle);
  const w=lower ? 12.65 : 11.6, h=lower ? 13.9 : 14.6;
  const t=lower ? .034 : -.021;
  const y0=Math.floor(cy-h-1), y1=Math.ceil(cy+h+1);
  for (let y=y0; y<=y1; y++) for (let x=Math.floor(cx-w-1); x<=cx+w+1; x++) {
    const u=x-cx, v=y-cy-t*u;
    const depth = Math.abs(v)/(h*cos+.0001);
    const rim = clamp(1.06-Math.abs(v));
    const i=(y*128+x)*3;
    if (rim>0 && Math.abs(u)<w) {
      buf[i]=.36*rim; buf[i+1]=.44*rim; buf[i+2]=.51*rim;
    }
    if (depth > 1.08 || cos<.038) continue;
    const shrink=1-.105*sin*depth;
    const lx = u/shrink;
    const ly = v/cos;
    const edge = Math.min(w-Math.abs(lx), h-Math.abs(ly),
      (w+h-2.2-Math.abs(lx)-Math.abs(ly))*.72);
    const coverage = clamp(.5+edge)*smoothstep(.038,.142,cos);
    if (!coverage) continue;
    const gleam = .23*smoothstep(4.85,0,Math.abs(lx+.39*ly-glint));
    const light = (.92 - .17*ly/h + gleam)*(v<0 ? 1-.64*sin : 1-.18*sin);
    const a = ink(g, 8 + lx*(lower ? .88 : .985), 11+ly*1.024) * smoothstep(.21,.52,cos);
    const bevel = clamp(1-Math.abs(edge-.84));
    let r,gc,b;
    if (lower) {
      const hi = (1-a)*light;
      r  = .98*hi + .15*bevel;
      gc = .51*hi + .16*bevel;
      b  = .08*hi + .09*bevel;
    } else {
      r  = light*a + .08*bevel;
      gc = light*(.125+.86*a) + .21*bevel;
      b  = light*(.15+.69*a) + .19*bevel;
    }
    // The brass pivots sit outside the counters.
    const pin = clamp(1.72-Math.sqrt((Math.abs(u)-w+1.05)**2 + v*v));
    const seam = 1 - rim * (.47 + .25*sin);
    buf[i]   += ((r*seam + pin*.39) - buf[i]) * coverage;
    buf[i+1] += ((gc*seam + pin*.31) - buf[i+1]) * coverage;
    buf[i+2] += ((b*seam + pin*.18) - buf[i+2]) * coverage;
  }
}
