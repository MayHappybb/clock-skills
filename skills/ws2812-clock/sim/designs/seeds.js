// The four square panels meet at the sunflower's axis. Its twelve ray
// florets make the hour dial. In the disc each kernel has its own angle,
// pressure, orbit and landing point. No particle history is needed.
import { TAU, clamp, fract, hash, secOf, smoothstep } from '../js/kit.js';

const { abs, atan2, cos, floor, ceil, max, min, round, sin, sqrt } = Math;
const STEP = TAU / 12, C = 19.5;

// Minute numerals. Each pair places one plump seed on a half-pitch
// drawing board. A slash marks a second branch, as in the foot of a one.
const GRAINS = [
  '7,0 4,1 2,4 1,7 0,11 0,15 1,18 4,21 8,20 10,17 11,14 12,10 12,6 11,2',
  '0,6 3,4 6,1 8,0 8,4 7,8 7,12 6,16 6,19 / 1,21 5,21 9,21 12,20',
  '0,5 2,2 5,0 9,0 12,3 12,7 10,10 7,12 4,14 1,17 0,21 4,20 8,21 12,20',
  '0,2 4,0 8,0 11,2 11,6 9,8 5,10 8,11 11,13 12,16 10,19 7,21 3,21 0,18',
  '8,0 6,3 4,6 2,10 0,14 4,14 8,14 12,14 / 10,5 9,9 9,12 9,17 8,21',
  '12,0 8,1 4,1 1,0 1,4 0,8 4,8 8,8 11,10 12,14 11,18 8,20 4,21 0,19',
  '11,0 7,1 4,4 2,7 1,11 0,15 1,18 4,21 8,21 11,18 12,14 10,11 7,10 4,11',
  '0,5 0,1 4,0 8,1 12,0 11,4 9,8 7,11 6,14 5,17 5,21',
  '5,10 2,8 1,5 3,2 6,0 10,1 12,4 11,7 8,10 4,12 1,14 0,17 3,20 6,21 10,20 12,17 11,14 8,12',
  '10,10 7,11 3,10 0,7 1,3 4,0 8,0 11,2 12,6 12,10 11,14 9,17 6,20 2,21',
].map((text, d) => text.split(' / ').flatMap((path, k) => {
  const knots = path.split(' ').map(pair => pair.split(',').map(Number));
  return knots.map(([x,y], j) => {
    const n = knots.length;
    const [x0,y0] = knots[d === 0 ? (j+n-1)%n : max(0,j-1)];
    const [x1,y1] = knots[d === 0 ? (j+1)%n : min(n-1,j+1)];
    return { x: (x-6)/2, y: (y-10.5)/2, a: atan2(y1-y0,x1-x0), id: hash(d,j,k) };
  });
}));

// Elliptical seeds pointed at one end. The long axis follows the stroke,
// then turns to follow the wind as the kernel comes loose.
function grain(ctx, x, y, angle, size, v, g, b) {
  if (v < 0.002) return;
  const {idx} = ctx.layout.grid, o = ctx.out;
  const ux = cos(angle)/size, uy = sin(angle)/size;
  const sx = x+C, sy = y+C, r = 1.9*size;
  const left = max(0,ceil(sx-r)), right = min(39,floor(sx+r));
  const top = max(0,ceil(sy-r)), bottom = min(39,floor(sy+r));
  for (let j=top; j<=bottom; ++j) {
    const dy = j-sy;
    for (let i=left; i<=right; ++i) {
      const dx = i-sx, u = dx*ux+dy*uy, w = dy*ux-dx*uy;
      const q = u*u*0.54 + w*w*(1.32 + 0.39*u);
      const a = v*smoothstep(1.68, 0.19, q), h = 0.84 - 0.2*u;
      const p = 3*idx[40*j+i];
      o[p] += a;
      o[p+1] += a*g*h;
      o[p+2] += a*b*h;
    }
  }
}

function numeral(ctx, digit, side, t, dt, mode) {
  for (const s of GRAINS[digit]) {
    const h = s.id;
    const x = side*4.62 + s.x*0.94, y = s.y + 0.13*sin(t*2.1 + s.x + h);
    const u = mode === 0 ? 0 : mode < 0 ? smoothstep(-0.62+h*0.21, 0.17+h*0.12, dt)
      : smoothstep(0.68 - h*0.22, -0.07 - h*0.21, dt);
    if (u === 1) continue;
    const r = sqrt(x*x + y*y);
    const drift = (mode < 0 ? 1 : -1)*u*(0.54+0.61*h);
    const a = atan2(y,x) + drift;
    const dist = r + u*(17+3*h);
    const bright = 0.87 + 0.13*cos(t*3 + s.x*0.6 + s.y*0.4);
    const vigor = bright * smoothstep(1, 0.25, u);
    grain(ctx, dist*cos(a), dist*sin(a), s.a + drift*3.3 + 0.08*sin(t*1.7+h),
      (0.91 + 0.09*h)*(1 - 0.31*u), vigor, 0.94+0.14*h, 0.44+0.38*h);
  }
}

function flower(ctx, t, hour, shift, gust, rush) {
  const {radii, bearings} = ctx.state;
  const {out} = ctx;
  const turn = shift*STEP;
  const sway = 0.009*sin(1.17*t);
  for (let i=0; i<radii.length; ++i) {
    const r = radii[i], a = bearings[i];
    if (r < 9.5 || r > 22.5) continue;
    // Shift the sector boundary into the dark gap between curled
    // rays. The illuminated edges never cross that boundary.
    const k = round((a-turn-0.048*clamp((19.4-r)/9))/STEP);
    const axis = turn + k*STEP;
    const bright = (k+12)%12 === hour;
    const breath = sin(2*axis + 1.64*t);
    const reach = bright ? 20.7 : 19.65 + 0.65*breath;
    const f = (r - 10.6)/(reach - 10.6 + 1.5*rush - 1.65*gust);
    const bend = bright ? 0 : (1-f)*(0.091 + 0.011*rush + sway) + 0.007*breath;
    const offset = (a-axis) - bend;
    const cross = offset / (bright ? 0.194 : 0.182);
    const length = 2*f-1;
    const q = length*length + cross*cross*(0.90 + 2.2*abs(f-0.41));
    const body = smoothstep(1.22, 0.62, q);
    const shaft = smoothstep(0.086, 0.012, abs(offset)) * smoothstep(0,0.37,f);
    const edge = 0.5 + 0.5*breath;
    const l = 3*i;
    if (bright) {
      out[l] = body*(0.1+0.7*shaft);
      out[l+1] = body;
      out[l+2] = body*(0.52+0.46*shaft);
    } else {
      const furrow = smoothstep(0.065, 0.008, abs(offset+0.027)) * smoothstep(0.8,0.24,f);
      const gold = (0.6 + 0.27*edge + 0.19*shaft + 0.11*rush - 0.46*furrow)*body;
      out[l] = gold;
      out[l+1] = gold*(0.082 + 0.55*clamp(f) + 0.19*shaft);
      out[l+2] = gold*0.105*shaft;
    }
  }

  // The golden angle sets the rust-coloured disc florets
  // in interlocking spirals just outside the numerals.
  for (let j=0; j<24; ++j) {
    const a = j*2.399963 + 0.1*t;
    const r = 6.9 + 2.95*sqrt(j/24);
    const v = 0.14 + 0.04*cos(j + 1.7*t);
    grain(ctx, r*cos(a), r*sin(a), a+0.78, 0.72, v, 0.15, 0);
  }
  // The hulls make one full revolution as the rays advance one petal.
  for (let j=0; j<33; ++j) {
    const a = j*TAU/33 + t*0.17 + turn*12;
    const r = 10.72 + 0.32*cos(5*a - 1.4*t);
    const v = 0.34 + 0.14*sin(j*TAU*8/33 + t*2.25);
    grain(ctx, r*cos(a), r*sin(a), a+0.89, 0.69, v, 0.32, 0);
  }
}

function drifters(ctx, t, dt, hour) {
  const count = hour ? 24 : 8;
  for (let j=0; j<3; ++j) {
    const u = fract(t/(6.7+j*0.35) + j/3);
    const a = 4.4*u + j*TAU/3, r = 10.45 + 11.8*sin(Math.PI*u);
    grain(ctx, r*cos(a), r*sin(a), a+1.9, 0.74, 0.8*sin(Math.PI*u), 0.73, 0.16);
  }
  if (dt < -0.56 || dt > 1.9) return;
  for (let j=0; j<count; ++j) {
    const u = clamp((dt+0.56-0.39*hash(j))/(hour ? 1.97 : 1.47));
    const a = j*2.39996 + u*2.74;
    const r = 10.6 + (10+4.2*hash(2,j))*sin(Math.PI*u);
    grain(ctx, r*cos(a), r*sin(a), a+1.3, 0.77, 0.73*sin(Math.PI*u), 0.58, 0.13);
  }
}

export default {
  name: 'Sunwheel',
  blurb: 'Find the mint petal on a twelve-hour dial, then read the ivory seeds for minutes. The seeds fly loose and settle again, and the whole sunflower turns one petal each hour.',
  // Close opal blends the three clear dies into a single glossy kernel.
  layouts: ['sq-2x2'], look: {look: 'opal', gap: 0.56}, brightness: 0.72, fps: 60, dither: true,
  init(ctx) {
    const radii = new Float32Array(ctx.n), bearings = new Float32Array(ctx.n);
    for (const l of ctx.leds) {
      const x = l.gridX-C, y = l.gridY-C;
      radii[l.i] = sqrt(x*x+y*y);
      bearings[l.i] = atan2(x,-y);
    }
    ctx.state.radii = radii;
    ctx.state.bearings = bearings;
  },
  frame(ctx) {
    const { date, out } = ctx, sec = secOf(date), t = date.getTime()/1000;
    const m = date.getMinutes(), dt = sec < 30 ? sec : sec-60;
    const tick = (m + (sec < 30 ? 0 : 1))%60;
    const big = tick === 0, hour = date.getHours()%12;
    // The flower turns through one pitch. Relabelling the petals at
    // the midpoint keeps the active petal in exactly the same place.
    const shift = big ? smoothstep(-0.83, 0.83, dt) - (dt >= 0 ? 1 : 0) : 0;
    const gust = (big ? 1 : 0.41)*smoothstep(-1.26,-0.22,dt)*smoothstep(0.4,-0.22,dt);
    const rush = (big ? 1 : 0.38)*smoothstep(-0.28,0.48,dt)*smoothstep(1.85,0.48,dt);
    flower(ctx, t, hour, shift, gust, rush);
    for (const side of [-1,1]) {
      const before = (tick+59)%60;
      const old = side < 0 ? floor(before/10) : before%10;
      const fresh = side < 0 ? floor(tick/10) : tick%10;
      if (old === fresh) numeral(ctx,fresh,side,t,dt,0);
      else {
        if (dt < 0.3) numeral(ctx,old,side,t,dt,-1);
        if (dt > -0.3) numeral(ctx,fresh,side,t,dt,1);
      }
    }
    drifters(ctx, t, dt, big);
    const dim = 1 - 0.57*ctx.night;
    for (let i=0; i<out.length; ++i) {
      const v = out[i];
      out[i] = dim * min(1,v) * smoothstep(0.023,0.075,v);
    }
  },
};
