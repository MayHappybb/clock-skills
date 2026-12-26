// Ten recipes for a loaf. Each triplet is x, y and the thickness of
// a rope of dough at that knot. Leave a fat bulb at the ends of the
// ropes, taper at the joins and roll the middle into an uneven coil.
import { clamp, hash, smoothstep } from '../js/kit.js';

const ROPES = [
  [
    [[-1,-13,3.9],[-6,-10,3.8],[-8,-2,4],[-7,8,4.4],[-1,13,4.2],
     [6,10,4],[8,0,3.9],[7,-9,4],[2,-13,4],[-1,-13,3.9]],
  ],
  [
    [[-7,-7,3.6],[-3,-9,3.6],[1,-13,4.1],[2,-8,4.3],[1,1,4.2],[1,12,4.3]],
    [[-6,13,3.9],[0,12.5,4.2],[7,13,3.9]],
  ],
  [
    [[-8,-8,3.7],[-5,-12,3.9],[2,-13,4.1],[7,-10,4.3],[8,-5,3.9],
     [5,0,3.7],[-2,5,3.8],[-7,11,4.1],[-7,13,3.9]],
    [[-7,13,3.9],[-2,12,4.1],[4,13,4.3],[8,12,3.9]],
  ],
  [
    [[-7,-10,3.9],[-1,-13,4],[6,-12,3.8],[8,-7,3.8],[5,-2,3.7],[-1,0,3.7]],
    [[-1,0,3.7],[5,1,3.7],[8,6,3.9],[6,11,4.1],[0,13,4.2],[-7,10,4]],
  ],
  [
    [[-5,-13,3.4],[-7,-7,3.8],[-9,2,3.9],[-8,4,3.9],[0,4,3.8],[9,3,3.64]],
    [[5,-11,3.62],[4,-5,3.78],[4,6,3.8],[5,13,4]],
  ],
  [
    [[7,-13,3.6],[2,-12.8,3.9],[-6,-13,3.6],[-7,-8,3.7],[-8,-1.5,3.8]],
    [[-8,-1.5,3.8],[0,-2.6,3.6],[6,-1,3.9],[8,5,4],[5,11,3.9],[-1,13,4.1],[-8,10,3.9]],
  ],
  [
    [[5,-13,3.8],[-1,-11,4],[-6,-6,4],[-8,3,4],[-6,10,3.9],[0,13,3.8],
     [6,11,4],[8,5,3.8],[6,0,3.9],[0,-2,3.8],[-6,0,3.9]],
  ],
  [
    [[-8,-11,4.3],[-4,-13,3.9],[2,-12,4],[8,-12,3.7],[6,-7,3.7],
     [1,1,3.9],[-2,8,4],[-2,13,4.3]],
  ],
  [
    [[-1,-.5,3.2],[-6,-4,3.6],[-7,-9,3.7],[-3,-13,3.7],[3,-13,3.6],[7,-9,3.6],
     [6,-4,3.5],[-1,0,3.2],[-7,4,3.7],[-7,10,3.8],[-1,13,4],[6,11,3.8],
     [8,6,3.7],[5,2,3.6],[-1,-.5,3.2]],
  ],
  [
    [[-5,13,4],[1,11,4],[6,6,3.8],[8,-3,3.9],[6,-10,3.8],[0,-13,3.9],
     [-6,-11,3.9],[-8,-5,4.1],[-6,0,3.8],[0,2,3.7],[6,0,3.9]],
  ],
];

// Accumulate a small height map by rolling a ball along a Catmull-Rom
// spline. Store only coverage, light and the cut into the crumb. These
// maps can be made offline for a controller and kept in flash.
const W = 64, H = 80, P = W*H;
let atlas;

function spline(a, b, c, d, u) {
  return b + u*.5 * (c-a + u * (2*a-5*b+4*c-d + u * (3*(b-c)+d-a)));
}

function bake(paths, n) {
  const heights = new Float32Array(P).fill(-16);
  const data = new Uint8Array(3*P);
  for (const path of paths) {
    let arc = 0, px = path[0][0], py = path[0][1];
    for (let j = 1; j < path.length; j++) {
      const a = path[Math.max(0,j-2)], b = path[j-1], c = path[j], d = path[Math.min(path.length-1,j+1)];
      for (let k = 1; k <= 18; k++) {
        const t = k/18;
        const x = spline(a[0],b[0],c[0],d[0],t), y = spline(a[1],b[1],c[1],d[1],t);
        const vx = x - px, vy = y - py, l = Math.hypot(vx,vy);
        if (l < .0001) continue;
        arc += l; px = x; py = y;
        const r = spline(a[2],b[2],c[2],d[2],t) + .12*Math.cos(arc*1.3);
        const x0 = Math.floor(2*(x-r-1)+W/2), x1 = Math.ceil(2*(x+r+1)+W/2);
        const y0 = Math.floor(2*(y-r-1)+H/2), y1 = Math.ceil(2*(y+r+1)+H/2);
        for (let v=y0; v<=y1; v++) for (let u=x0; u<=x1; u++) {
          const i = u + W*v, dx = (u-W/2)*.5-x, dy = (v-H/2)*.5-y;
          const h = r*r - dx*dx - dy*dy;
          if (h < -r || h < heights[i]) continue;
          heights[i] = h;
          const depth = Math.sqrt(Math.max(0,h))/r;
          const normal = .68 * depth - (.25*dx + .54*dy)/r;
          const grain = .052 * (hash(u,v,n)-.5);
          // Angled knife slashes follow the local tangent of the rope.
          const perp = (dy*vx-dx*vy)/l;
          const phase = (arc + perp*.65 + 13 + n*3.71) % 11 - 5.5;
          const scar = Math.sqrt(phase*phase + perp*perp*.19);
          const cut = smoothstep(1.89,.76,scar);
          const lip = .38 * smoothstep(1.02,0,Math.abs(scar-1.98));
          data[i] = Math.round(255 * clamp(.5+h/(2*r)));
          data[i+P] = Math.round(255 * clamp(.31 + normal*.64 + grain - lip));
          data[i+P*2] = Math.round(255 * cut);
        }
      }
    }
  }
  return data;
}

export function prepare() {
  atlas ??= ROPES.map(bake);
}

function sample(a, i, u, v) {
  return ((a[i] * (1-u) + a[i+1] * u) * (1-v) +
          (a[i+W] * (1-u) + a[i+W+1] * u) * v) / 255;
}

// Width and height stretch independently while the dough springs up.
// A tiny shear lets it sag sideways without lifting it off the peel.
export function loaf(img, n, cx, base, sx, sy, slant, toast, light) {
  if (sy < .03) return;
  // Once a loaf is flatter than a third of its height it is a round
  // of dough again. Avoid reading, for example, a flat 1 as a 7.
  const src = atlas[n], fade = smoothstep(.30,.51,sy);
  const limit = Math.ceil(14*sx + 18*Math.abs(slant));
  const y0 = Math.max(0, Math.floor(base-36*sy)), y1 = Math.min(63, Math.ceil(base+1));
  for (let y=y0; y<=y1; y++) {
    const v = (y-base)/sy + 17;
    const sy2 = v*2 + H/2, yInt = Math.floor(sy2);
    if (yInt<0 || yInt>=H-1) continue;
    const fy = sy2 - yInt;
    for (let x=Math.floor(cx)-limit; x<=cx+limit; x++) {
      const sx2 = (x-cx-slant*v)*2/sx + W/2, xInt = Math.floor(sx2);
      if (xInt<0 || xInt>=W-1) continue;
      const j = xInt + yInt*W;
      const fx = sx2-xInt, a = sample(src,j,fx,fy)*fade;
      if (a < .01) continue;
      const shade = sample(src,j+P,fx,fy), cut = sample(src,j+2*P,fx,fy);
      // The score and the highlight can coincide. Saturate the glaze
      // before blending the edge, otherwise its hue shifts at night.
      const q = a*light, p = 3*(x+192*y);
      img[p]   = (1-a)*img[p]   + q * Math.min(1, .35 + .74*shade + .50*cut);
      img[p+1] = (1-a)*img[p+1] + q * Math.min(1, .065 + (.77-.425*toast)*shade + .52*cut);
      img[p+2] = (1-a)*img[p+2] + q * Math.min(1, (.57-.51*toast)*shade*shade + (.44-.24*toast)*cut);
    }
  }
}
