// Hand-cut uppers. The numbers are the ivory saddle panels themselves.
// Each pattern has an outside, cut-outs, then a run of punched eyelets.
// Both sets are cut right-reading even though the toes face one another.
import { Paint } from './tapshoes-paint.js';

const PATTERN = [
  [[4,0, 10,0, 13,2, 14,6, 13,13, 10,16, 7,17, 3,16, 0,13, 0,6, 1,3],
   [5,4, 8,3, 10,5, 9,12, 7,14, 4,12, 4,7], [2,9, 2,11, 12,5, 12,7]],
  [[0,5, 6,0, 10,0, 9,13, 13,14, 13,17, 1,17, 1,14, 5,13, 6,5, 2,8],
   [8,2, 7.8,4.5, 7.6,7, 7.4,9.5]],
  [[0,5, 2,1, 6,0, 11,0, 14,3, 14,6, 12,9, 5,13, 10,13, 11,11, 14,11, 13,17, 0,17, 0,13, 9,6, 10,4, 7,3, 5,4, 4,7],
   [2.5,4.5, 6,15, 8.5,15, 11,15]],
  [[0,1, 7,0, 12,1, 14,4, 13,7, 10,8, 13,10, 13,14, 10,16, 5,17, 0,16, 0,12, 3,12, 5,14, 9,13, 9,10, 4,10, 4,7, 9,6, 9,4, 5,3, 3,5, 0,5],
   [2,3, 11.5,4.5, 11,12, 2,14.5]],
  [[6,0, 12,0, 11,10, 14,10, 14,13, 11,13, 11,17, 6,17, 7,13, 0,13, 0,9],
   [7.7,3.8, 7.2,10, 3.5,10], [9.6,3, 9.4,5.5, 9.2,8]],
  [[2,0, 14,0, 13,4, 6,4, 5,7, 9,6, 13,8, 14,12, 12,15, 8,17, 3,17, 0,15, 0,12, 3,12, 5,14, 9,13, 9,10, 5,9, 1,10],
   [5,2, 7.5,2, 10,2, 11.5,11.5]],
  [[12,0, 13,3, 8,4, 5,7, 10,6, 13,8, 14,12, 12,15, 8,17, 4,17, 1,15, 0,11, 1,6, 4,2, 8,0],
   [4,11, 6,9, 9,10, 9.5,13, 7,14, 4.5,13], [4.5,4.5, 6.5,3, 9,2, 11.5,11]],
  [[0,0, 14,0, 14,4, 11,8, 8,14, 8,17, 3,17, 4,13, 7,8, 10,4, 4,4, 3,7, 0,7],
   [4,2, 6.5,2, 9,2, 11.5,2]],
  [[4,0, 10,0, 13,2, 14,5, 13,7, 11,8, 14,11, 13,14, 10,17, 4,17, 1,15, 0,12, 1,9, 3,8, 0,6, 1,2],
   [4.5,4, 7,2.7, 10,4, 9,6.5, 6,7, 4,6], [4,11, 6,9.5, 9,10, 10,12, 8,14.5, 5,14, 4,13],
   [2.2,5, 12,4.5, 2,12, 12,12]],
  [[1,17, 1,14, 6,13, 9,10, 5,11, 1,9, 0,5, 2,2, 6,0, 10,0, 13,2, 14,6, 13,11, 10,15, 6,17],
   [4,4, 7,3, 9.5,4, 10,6, 8,8, 5,7.5], [2.2,6, 10,12.5, 8,14, 5.5,15]],
];

const BLUE = [0,0.11,0.38], PLUM = [0.42,0,0.11], HONEY = [1,0.46,0.08];
const WHITE = [1,0.95,0.72], NIGHT = [0,0,0.022], BLACK = [0,0,0], SHINE = [0.42,0.85,1];
const S = 2, W = 62 * S, H = 34 * S;
const X = x => (x + 31) * S, Y = y => (y + 31) * S;

function punch(p, n, x, y, dir, ink) {
  const [outside, ...cuts] = PATTERN[n], holes = cuts.pop();
  const edge = outside.concat(outside[0], outside[1]);
  for (const cut of cuts) edge.push(...cut, cut[0], cut[1], outside[0], outside[1]);
  const xy = edge.map((v,i) => i % 2 ? Y(v*0.964 + y) : X(dir * (x + v) + (8 - edge[i+1]) * 0.105));
  p.stroke(xy, 0.82 * S, BLACK);
  p.poly(xy, ink);
  for (let j = 0; j < holes.length; j += 2) {
    const u = X(dir * (x + holes[j]) + (8 - holes[j+1]) * 0.105);
    p.oval(u,Y(y + holes[j+1]*0.964),1.15,1.15,BLACK,0.92);
  }
}

// The heel and toe are separate on the underside. Both taps have a
// countersunk screw at each end, with a brass star between them.
const SHAPE = [-26,-28, -15,-25, -8,-27, -4,-26, 4,-23, 18,-22, 24,-20, 27,-17, 29,-11, 28,-7, 29,-5,
  27,-2, 23,0, 5,0, 0,-2, -5,-4, -10,-4, -11,0, -26,0, -27,-8, -28,-18, -27,-26];
const BOTTOM = [-28,-6,-25,-10,-14,-10, -6,-7, 2,-8, 14,-12, 22,-11, 28,-7, 29,-1, 28,6, 22,11, 14,12,
  3,10, -6,7, -15,10, -24,10, -28,7];

function newPlate(under) {
  const p = new Paint(W,H), shape = under ? BOTTOM : SHAPE;
  const offset = under ? 13 : 0;
  const path = a => a.map((v,i) => i % 2 ? Y(v-offset) : X(v));
  p.poly(path(shape),WHITE);
  const mask = new Float32Array(W*H);
  for (let i = 0; i < mask.length; i++) mask[i] = p.rgb[i*3];
  p.rgb.fill(0);
  const poly = (a,c) => p.poly(path(a),c);
  const stitch = (a,r,c) => p.stroke(path(a),r*S,c);
  const dot = (x,y,r,c) => p.oval(X(x),Y(y-offset),r*S,r*S,c);
  return { p, mask, poly, stitch, dot };
}

export function upper(value, dir) {
  const { p, mask, poly, stitch, dot } = newPlate(false);
  const trim = dir > 0 ? BLUE : PLUM, pip = dir > 0 ? SHINE : HONEY;
  poly(SHAPE,NIGHT);
  stitch([...SHAPE, ...SHAPE.slice(0,2)],1.7,trim);
  stitch([-26,-20,-26,-27,-16,-24,-8,-26,-4,-25,4,-22,18,-21,24,-19,27,-16],0.72,pip);
  poly([-29,-17, -24,-20, -21,-18, -20,-10, -16,-7, -28,-7],trim);
  poly([17,-6,19,-11,20,-15,23,-19,27,-17,30,-11,30,-6],trim);
  stitch([19,-7,21,-14,23,-16],0.66,pip);
  stitch([25,-15,27,-13,28,-9,27,-6,22,-5],1,pip);
  stitch([-24,-19,-22,-17,-21,-13,-22,-8],0.63,pip);
  stitch([-26,-15,-26,-11],0.6,pip);
  for (let j=0;j<4;j++) dot(23.4 + Math.sin(j), -8 - j*1.6,0.46,BLACK);
  // Leather welt, stacked heel and the two separate metal plates.
  poly([-29,-4,-24,-5,-11,-4,-11,1,-29,1],HONEY);
  poly([-2,-5,31,-7,29,1,4,0],HONEY);
  stitch([-29,-6,-19,-5,-9,-6,4,-3,18,-3,28,-6],1.4,BLACK);
  stitch([-26,-6,-16,-5,-9,-6,5,-3,18,-3,26,-5],0.49,pip);
  stitch([-24,-1,-14,-1],0.63,WHITE);
  stitch([8,-1,20,-1],0.65,WHITE);
  // Taller at the stiff heel. The second pattern follows the dipped vamp.
  const ink = dir > 0 ? [0.78,1,1] : WHITE;
  punch(p,Math.floor(value/10),-16.2,dir>0?-23.7:-20.4,dir,ink);
  punch(p,value%10,1.7,dir>0?-20.5:-23.7,dir,ink);
  return { data:p.rgb, mask };
}

function sole() {
  const { p, mask, poly, stitch, dot } = newPlate(true);
  poly(BOTTOM,[0.25,0.035,0]);
  stitch([...BOTTOM,...BOTTOM.slice(0,2)],1.2,HONEY);
  poly([-27,-6,-24,-9,-12,-8,-12,8,-25,8,-27,6],BLUE);
  poly([3,-7,15,-11,22,-10,28,-6,28,6,22,10,14,11,3,8],HONEY);
  for (const x of [-23,-16,7,22]) for (const y of [-5,5]) {
    dot(x,y,1.6,BLACK); dot(x,y,1,WHITE);
  }
  for (let i=0;i<3;i++) stitch([-23,-2+i*2,-16,-2+i*2],0.45,SHINE);
  const star = [];
  for (let j=0;j<10;j++) {
    const r = j%2 ? 3.5 : 8, a = 0.2*j*Math.PI;
    star.push(14 + r*Math.sin(a),-r*Math.cos(a));
  }
  poly(star,[0.5,0,0.025]);
  stitch(star.concat(star.slice(0,2)),0.54,WHITE);
  return { data:p.rgb, mask };
}
export const tap = sole();

// Bilinear lookup in a moving plate. Shading travels across the leather
// independently of its markings as the follow-spot sweeps through.
export function sample(b, i, plate, x, y, light) {
  const u = X(x), v = Y(y);
  if (u < 0 || u >= W-1 || v < 0 || v >= H-1) return;
  const ix = u|0, iy = v|0, fx = u-ix, fy = v-iy, j = iy*W+ix;
  const t0 = (1-fx)*(1-fy), t1 = fx*(1-fy), t2 = (1-fx)*fy, t3 = fx*fy;
  const { mask, data } = plate;
  const a = mask[j]*t0 + mask[j+1]*t1 + mask[j+W]*t2 + mask[j+W+1]*t3;
  if (a === 0) return;
  for (let ch=0;ch<3;ch++) {
    const k=j*3+ch;
    const z = data[k]*t0 + data[k+3]*t1 + data[k+3*W]*t2 + data[k+3*W+3]*t3;
    b[i+ch] += a*(z*(0.88 + light*0.35) + light*0.18 - b[i+ch]);
  }
}
