// Bearded Iris. Two panels joined at the dragonfly's flight path. The
// standards carry the hours, the sword leaves below carry the minutes.
// Everything is drawn in the same bending coordinate system as its host.
import { TAU, clamp, fract, hash, lerp, secOf, smoothstep } from '../js/kit.js';

const W = 64, H = 128;
const { abs, ceil, cos, floor, max, min, sin, sqrt } = Math;

// A set of stiff, cut blades. The hooks on the terminals and the notches
// on stems are part of the contours. Slashes cut out the counters.
const CUTS = [
  '9,0 16,4 18,11 16,14 18,14 17,23 9,30 2,26 0,18 2,15 0,15 1,7 / 9,5 12,9 12,20 9,25 6,21 6,10',
  '12,0 13,9 11,13 13,12 12,23 17,29 9,28 1,30 5,24 7,9 0,13 2,7',
  '0,10 2,4 10,0 16,3 18,9 15,14 7,21 5,25 10,23 18,21 16,29 9,28 0,30 1,21 4,16 11,10 12,7 9,5',
  '1,8 3,2 11,0 17,3 16,10 12,14 18,18 16,25 8,30 1,27 0,21 7,25 12,21 11,18 4,16 5,12 11,9 11,5',
  '9,0 7,8 3,16 10,15 11,6 17,2 15,15 19,14 18,20 15,21 14,28 9,30 10,21 0,22 0,15 4,4',
  '2,1 9,2 18,0 16,6 7,7 6,12 14,11 18,16 16,24 8,30 1,27 0,21 7,25 12,21 11,17 7,16 0,19',
  '15,0 13,5 7,10 5,14 12,11 18,15 17,24 9,30 2,26 0,19 1,12 6,5 / 6,18 10,16 13,19 11,23 8,25 6,22',
  '0,0 8,2 18,0 16,7 11,17 10,27 4,30 5,20 7,17 5,17 11,7 4,8 0,12',
  '8,0 15,2 17,9 13,14 18,18 17,25 9,30 1,27 0,19 5,14 1,11 1,5 / 9,4 12,7 10,11 8,12 6,9 6,6 / 8,17 12,19 12,23 9,26 5,23 5,20',
  '9,0 16,3 18,10 16,14 18,13 16,20 12,26 3,30 5,24 11,19 12,16 6,18 0,13 1,6 / 9,5 12,8 12,11 8,14 5,11 6,7',
].map(text => {
  const loops = text.split(' / ').map(p => p.split(' ').map(pair => pair.split(',').map(Number)));
  // Intersect once at each native row. Widths vary continuously
  // as the petal turns edge-on around its central vein.
  return [30,35].map(h => Array.from({length: h}, (_, j) => {
    const y = (j+0.5)*30/h, hits = [];
    for (const loop of loops) {
      for (let k=0; k<loop.length; ++k) {
        const [x0,y0] = loop[k], [x1,y1] = loop[(k+1)%loop.length];
        if ((y0<y) !== (y1<y)) hits.push(lerp(x0,x1,(y-y0)/(y1-y0))-9);
      }
    }
    return hits.sort((a,b) => a-b);
  }));
});

function paint(im, p, r, g, b, a) {
  im[p] += (r-im[p])*a;
  im[p+1] += (g-im[p+1])*a;
  im[p+2] += (b-im[p+2])*a;
}

function marking(im, y, row, x0, scale, flower, flash) {
  // Suppress strokes in the last sliver of a fold. A foreshortened
  // zero must never appear as a one while the leaf is edge-on.
  const visibility = smoothstep(0.26,0.63,scale);
  if (!visibility) return;
  for (let k=0; k<row.length; k+=2) {
    const left = x0 + scale*row[k], right = x0 + scale*row[k+1];
    const start = max(0,ceil(left-0.5)), last = min(63,floor(right+0.5));
    for (let x=start; x<=last; ++x) {
      const p = 3*(y*W+x);
      const a = visibility*(min(x+0.5,right) - max(x-0.5,left));
      const v = (x-left)/max(1,right-left);
      const vein = smoothstep(0.2,0,abs(v-0.33));
      const edge = smoothstep(0.75,0.94,v);
      if (flower) {
        paint(im,p,0.67+0.32*vein+flash,0.91+0.15*vein+flash,1-edge*0.46,a);
      } else {
        paint(im,p,0.79+0.20*vein+flash,1-edge*0.28,0.19+0.36*vein+flash,a);
      }
    }
  }
}

function disk(im, x, y, r, red, green, blue, v=1) {
  const left = max(0,ceil(x-r-0.5)), right = min(W-1,floor(x+r+0.5));
  const top = max(0,ceil(y-r-0.5)), bottom = min(H-1,floor(y+r+0.5));
  for (let j=top; j<=bottom; ++j) {
    for (let i=left; i<=right; ++i) {
      const d = sqrt((x-i)**2 + (y-j)**2);
      paint(im,3*(j*W+i),red,green,blue,v*clamp(r+0.5-d));
    }
  }
}

function stalk(im, t, sway) {
  // The two fine blades behind the broad leaves end in the dark
  // negative space on either side of the dragonfly.
  for (let y=48; y<H; ++y) {
    const u = (y-48)/80;
    const cx = 31.5 + sway*(1-u) + 1.7*sin(5.8*u);
    const k = smoothstep(48,55,y);
    for (let x=max(0,floor(cx-3)); x<=min(63,ceil(cx+3)); ++x) {
      const v = x-cx;
      paint(im,3*(y*W+x),0.17,0.26+0.09*v,0.075,clamp(2.48-abs(v))*k);
    }
    for (let branch=0; branch<4; ++branch) {
      const side = branch%2 ? 1 : -1, outside = branch<2;
      const start = outside ? 55+side*3 : 80+side*5;
      const f = (y-start)/(143-start);
      if (f <= 0) continue;
      const spread = outside ? 28-22*f + 11*sin(4*f) : 4 + 12*f;
      const mid = 31.5 + side*spread + sway*(1-f) + sin(1.2*t+u*3+branch)*(1-u);
      const w = 3.8*sin(Math.PI*f);
      for (let x=max(0,floor(mid-w)); x<=min(63,ceil(mid+w)); ++x) {
        const v = x-mid, hi = v*side>0 ? 0.09 : 0;
        paint(im,3*(y*W+x),0,0.062+hi,0.093+0.2*hi,clamp(w+0.5-abs(v)));
      }
    }
  }
}

function blade(im, slot, digit, t, dt, changes, sway) {
  const flower = slot<2, side = slot%2 ? 1 : -1;
  const tip = flower ? 4+side*2 : 61-side*3;
  const height = (flower ? 53 : 132) - tip;
  const cap = flower ? 10.5+side*1.5 : 79.5-side*2.5;
  const open = changes ? smoothstep(0.018,0.53,abs(dt)) : 1;
  const glow = (changes ? smoothstep(-0.97,-0.24,dt)*smoothstep(1.63,0.3,dt) : 0);
  const shine = changes ? (dt-0.04)*0.84 : 0;
  const dewy = fract(t/(9+side)+0.51*side+0.26);
  const dewY = tip + (height-8)*(0.17+0.83*dewy*dewy);
  for (let y=tip; y<min(H,tip+height); ++y) {
    const u = (y-tip+0.5)/height, row = y-cap;
    const wind = 0.89*sin(t*1.53+u*3.1+side*1.2);
    const spread = flower ? 14.77 + (0.5-u)*4.2 - 11*smoothstep(0.78,1,u)
      : 15.3 + (0.5-u)*7 + 7*(1-smoothstep(0.03,0.26,u)) - 8*smoothstep(0.78,1,u);
    const turn = changes ? smoothstep(0.017,0.49 + 0.17*u,abs(dt)) : 1;
    const x0 = 31.5 + (flower ? sway : sway*(1-u)*0.77) + side*spread*(0.3+0.7*turn)
      + wind*(1-u)*turn;
    const sinU = sin(Math.PI*u);
    const width = flower ? min(13.92,17.86*sinU**0.43) * (0.93 + 0.052*sin(y*0.72+t*1.23+side) + 0.022*cos(y*1.42-t*0.89+side))
      : 13.3*sinU**0.67 * (0.31+0.69*smoothstep(0.0,0.29,u));
    const w = width*(0.11+0.89*turn);
    const line = glow*smoothstep(0.22,0,abs(1-u-shine));
    const fade = 0.67 + 0.33*turn;
    const fleck = 0.74 + 0.26*sin(u*15+side+t*1.9);
    const crown = smoothstep(0.24,0,u);
    const crest = fract(u*6+0.07*side)*1.47;
    const ribline = (1-turn)*(0.37+0.26*sin(t*6+u*4.2));
    for (let x=max(0,ceil(x0-w-0.5)); x<=min(W-1,floor(x0+w+0.5)); ++x) {
      const v = (x-x0)/w, f = abs(v);
      const mask = clamp(w+0.5-abs(x-x0));
      const rim = smoothstep(0.8,0.99,f)*fleck;
      const beam = smoothstep(0.075,0,abs(v+0.38*sinU));
      const flute = smoothstep(0.098,0,abs(f-0.70));
      const p = 3*(y*W+x);
      if (flower) {
        const red = 0.046 + 0.51*rim + 0.24*crown + 0.058*beam + 0.33*line + 0.48*ribline;
        const green = 0.21*rim + 0.056*beam + 0.12*line;
        const blue = 0.17 + 0.64*rim + 0.14*beam + 0.17*flute + 0.21*crown + 0.22*ribline;
        paint(im,p,red*fade,green*fade,blue*fade,mask);
      } else {
        const rib = smoothstep(0.085,0,abs(v));
        const vein = smoothstep(0.095,0,abs(1-f-crest)) * smoothstep(0.15,0.73,f);
        const g = (v < 0 ? 0.072 : 0.13) + 0.47*rim + 0.21*rib + 0.21*crown + 0.13*line + 0.12*vein;
        const b = 0.052 + 0.21*rim + 0.13*flute + 0.12*crown;
        paint(im,p,0.18*rim+0.14*line+0.13*rib+0.32*ribline,g*fade,b*fade,mask);
      }
    }
    if (!flower && abs(y-dewY)<2.4) {
      const value = open*sin(Math.PI*dewy);
      const dewX = x0 + side*(w+0.33);
      for (let x=max(0,floor(dewX-2)); x<=min(W-1,ceil(dewX+2)); ++x) {
        const d = sqrt((x-dewX)**2+(y-dewY)**2);
        paint(im,3*(y*W+x),0.24,0.99,1,value*clamp(2-d));
      }
    }
    if (row>=0 && row<(flower ? 30 : 35)) {
      marking(im,y,CUTS[digit][flower ? 0 : 1][row],x0,open*(flower ? 1 : 1.06),flower,0.47*line);
    }
  }
}

// The central standard behind the two lettered ones, and the three
// falls with their ruffled hems. Their saffron beards guide the visitor.
function crown(im, t, x0, display) {
  for (let y=0; y<48; ++y) {
    const u = (y+0.5)/48;
    const mid = x0 + sin(t*1.29+u*3)*(1-u);
    const w = (0.64+0.36*display)*(10.4 + 0.6*sin(1.11*y+t))*sqrt(sin(Math.PI*u));
    for (let x=max(0,floor(mid-w)); x<=min(63,ceil(mid+w)); ++x) {
      const dx = abs(x-mid), v = dx/w;
      const rim = smoothstep(0.56,1,v), line = smoothstep(0.16,0,v);
      paint(im,3*(y*W+x),0.06+0.28*rim+0.25*line,0.07*rim,
        0.21+0.28*rim+0.38*line,clamp(w+0.5-dx));
    }
  }
}

function falls(im, t, x0, display) {
  for (const side of [-1,1,0]) {
    const width = side ? 11.5 : 10.2;
    const height = (side ? 17+side*1.45 : 23) * (0.57+0.43*display);
    const start = side ? 43 : 45;
    for (let y=start; y<=start+height; ++y) {
      const u = (y-start)/height;
      const roll = sin(Math.PI*u);
      const mid = x0 + side*(5+16.8*sqrt(u))*display + 0.8*roll*sin(t+side*2);
      const w = width*(0.2+0.8*sqrt(roll))*(0.86+0.12*sin(0.98*y+t+side*2));
      for (let x=max(0,ceil(mid-w-0.5)); x<=min(63,floor(mid+w+0.5)); ++x) {
        const dx = abs(x-mid), v = dx/w;
        const hem = smoothstep(0.64,1,v), dark = smoothstep(0.36,0.9,u);
        const route = smoothstep(0.64,0.06,v)*smoothstep(0.78,0.15,u);
        const beard = smoothstep(0.35,0.17,v)*smoothstep(0.78,0.36,u);
        const blue = 0.54 - 0.31*dark + 0.47*hem + 0.20*route - 0.72*beard;
        paint(im,3*(y*W+x),0.094+0.41*hem+0.55*route+0.72*beard,
          0.052+0.19*hem+0.29*route+0.27*beard,blue,clamp(w+0.5-dx)*clamp(height+start-y));
      }
    }
  }
}

// Independently beating fore and hind wings, with smoked leading edges,
// clear membranes and a small carmine pterostigma near each wingtip.
function darter(im, x, y, angle, t) {
  const c = cos(angle), s = sin(angle);
  const beat = t*TAU*6;
  for (let wing=0; wing<2; ++wing) {
    const flap = sin(beat - 0.79*wing);
    const reach = (wing ? 12.05 : 14.25)*(0.84 + 0.16*flap);
    const dy = (wing ? 4.6 : -5.2) + 1.4*cos(beat-0.79*wing);
    const x0 = max(0,floor(x-16)), x1 = min(W-1,ceil(x+16));
    const y0 = floor(y-16), y1 = ceil(y+16);
    for (let j=y0; j<=y1; ++j) {
      for (let i=x0; i<=x1; ++i) {
        const a = (i-x)*c + (j-y)*s, b = -(i-x)*s + (j-y)*c;
        const u = abs(a)/reach;
        if (u>1) continue;
        const v = b - (wing ? 0.67 : -0.86) - dy*u;
        const width = sqrt(u*(1-u))*(3.85 + 2.3*u);
        const d = width-abs(v);
        if (d < -1.15) continue;
        const p = 3*(j*W+i);
        const mask = smoothstep(1,0.965,u);
        paint(im,p,0,0.022,0.075,clamp(d+1.15)*0.89*mask);
        const edge = smoothstep(1.14,0,d), mark = smoothstep(0.71,0.92,u);
        paint(im,p,0.085+0.59*edge+0.36*mark,0.93-0.73*mark,
          1-0.84*mark,clamp(d+0.5)*(0.78+0.22*edge)*mask);
      }
    }
  }

  for (let k=11; k>1; --k) {
    const curl = 0.8*sin(t*3.6+k*0.14)*(k/11);
    const px = x - k*s + curl*c, py = y + k*c + curl*s;
    const hi = k%3 ? 1 : 0.43;
    disk(im,px,py,1.41,0.021,0,0.08);
    disk(im,px,py,0.91,hi,0.15*hi,0.075*hi);
  }
  disk(im,x,y,2.3,0.013,0,0.036);
  disk(im,x,y,1.48,1,0.14,0);
  for (const side of [-1,1]) {
    const px = x + side*1.22*c + 2.15*s, py = y + side*1.22*s - 2.15*c;
    disk(im,px,py,1.76,0.02,0,0.048);
    disk(im,px,py,1.13,1,0.51,0.033);
    disk(im,px-0.34,py-0.45,0.47,1,1,0.72);
  }
}

function pollen(im, x0, dt, big) {
  if (dt < -0.6 || dt > 2.8) return;
  const n = big ? 32 : 10;
  for (let j=0; j<n; ++j) {
    const h = hash(j,3);
    const u = clamp((dt + 0.6 - hash(j,1)*0.66)/(big ? 2.65 : 1.78));
    if (u===0 || u===1) continue;
    const vx = (2*hash(j,4)-1)*(big ? 53 : 36);
    const px = x0 + u*vx + 3*sin(u*TAU)*h;
    const py = 48 + (big ? 75 : 48)*u*u - h*(big ? 48 : 14)*sin(Math.PI*u);
    disk(im,px,py,0.64+0.49*h,1,0.61,0.04,0.92*sin(Math.PI*u));
  }
}

const numbers = m => [floor(m/600),floor(m/60)%10,floor(m/10)%6,m%10];

export default {
  name: 'Iris & Darter',
  blurb: 'The iris carries hours on its upright petals and minutes on its leaves. A dragonfly dives for pollen as a leaf folds, and the whole bloom closes and reopens on the hour.',
  // Close opal joins the cut edges without losing the wing markings.
  layouts: ['hub-tall'], look: {look:'opal', gap:0.38}, brightness: 0.50, fps: 60, dither: true,
  frame(ctx) {
    const { date } = ctx;
    const sec = secOf(date), t = date.getTime()/1000;
    const dt = sec<30 ? sec : sec-60;
    const m = date.getHours()*60+date.getMinutes();
    const tick = (m + (dt<0 ? 1 : 0))%1440, big = tick%60===0;
    const old = numbers((tick+1439)%1440), fresh = numbers(tick);
    // hub-tall is already in scanline order, including across the join.
    const im = ctx.out;

    const wind = 1.21*sin(t*0.93) + 0.68*cos(t*0.42+1);
    const sway = wind + (big ? 2*sin(2.6*dt)*smoothstep(2.3,0,abs(dt)) : 0);
    const x0 = 31.5+sway;
    const display = 1 - (big ? 0.85 : 0.17)*smoothstep(-1.44,-0.06,dt)*smoothstep(1.27,-0.06,dt);
    stalk(im,t,sway);
    crown(im,t,x0,display);
    for (let slot=0; slot<4; ++slot) {
      blade(im,slot,dt<0 ? old[slot] : fresh[slot],t,dt,big || old[slot]!==fresh[slot],sway);
    }
    falls(im,t,x0,display);
    pollen(im,x0,dt,big);

    const dive = smoothstep(-1.73,-0.36,dt)*smoothstep(1.32,-0.08,dt);
    const dx = 31.5+16*sin(0.81*t)+2.86*sin(t*0.53);
    const dy = 63.87 + 2.75*sin(1.13*t) + 0.53*sin(t*4.5);
    const x = lerp(dx,x0+0.78*sin(t*6),dive);
    const y = lerp(dy,52.5+0.83*cos(t*6),dive);
    const angle = (0.92*cos(0.81*t)+0.2*sin(1.68*t))*(1-0.81*dive);
    darter(im,x,y,angle,t);

    const dim = 1-0.54*ctx.night;
    for (let i=0; i<im.length; ++i) {
      const v = im[i];
      im[i] = dim*(v < 0.06 ? v*smoothstep(0.012,0.06,v) : min(1,v));
    }
  },
};
