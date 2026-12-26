// Moon Pestle. The upper HUB75 is a punched brass moon. Downstairs the
// rabbit hammers the minute from two balls of sticky rice. A pair of strokes
// traces the recess in the moon and the plump, shiny relief of the cakes.
// The thin opal sheet joins up the brushwork at two millimetres pitch.
import { hash, smoothstep as smooth, mix, TAU, clamp } from '../js/kit.js';
import { canvas, clock, palette } from './_lightbox.js';

const [ink, dusk, mauve, violet, peach, plum, coral, honey, brass, gold, milk, rose, mint, pine, lake, cloud] =
  palette('130d2a','291754','573567','724786','ffba80','9d2847','ff6371','ffb240','ba5c24','ffe48b',
          'fff5da','ffb3b4','9df1bd','123844','218985','755caf');
const { sin, cos, abs, PI } = Math;

// Looped rice ropes on a 10 by 16 grid. A separate foot on 1 and the
// scooped bowl of 9 distinguish even the smallest pairs.
const rope = [
  [[4,0,7,.3,9.6,3,10,8,9.6,13,7,15.8,3,16,.3,13,0,8,.4,3,2,1,4,0]],
  [[1,4,5.5,0,5.5,16],[1.3,16,9.4,16]],
  [[0,3.8,1,1.6,4,0,7,.2,9.6,2,10,5,9,7.3,1,13.8,0,16,10,16]],
  [[0,2.5,3.5,0,7,.2,9.5,2,9.6,5,8,7,4,7.7,8,8.4,10,10.8,9.4,14,7,16,3,16,0,14]],
  [[7.5,16,7.5,0,6,0,0,10.6,10.7,10.6]],
  [[9.5,0,1,0,.4,7,4.3,6.2,7.1,6.4,9.6,8.5,10,12,8.7,14.8,6,16,2.7,16,0,14.4]],
  [[8,0,5,.5,2,3,0,8,0,12,2,15.5,6,16,9,14.7,10,11.4,9.1,8.7,6,7,3,7.4,.2,9]],
  [[0,2,0,0,10,0,7.2,6,5.3,11,4.5,16]],
  [[5,7.5,1.5,6,.5,3.5,1.6,1,5,0,8.2,1,9.5,3.5,8.4,6,5,7.5,1,9.4,0,12,1.6,15,5,16,8.5,15,10,12,9,9.4,5,7.5]],
  [[9.7,7.6,7,9.1,3.5,9.3,.5,7.2,0,4,1.8,1,5,0,8,.8,10,4.2,10,8,8,13,5,15.4,2,16]],
];

function number(g, n, cx, base, scaleY, rice) {
  if (scaleY < .08) return;
  for (const side of [-1,1]) {
    const d = side < 0 ? Math.floor(n / 10) : n % 10;
    const ox = cx + side * (rice ? 9 : 8.1);
    for (const part of rope[d]) {
      const pts = [];
      for (let i = 0; i < part.length; i+=2) {
        const u = part[i] - 5, v = part[i+1] - 16;
        pts.push(ox + u * (rice ? 1.07 : .96), base + v * scaleY);
      }
      if (rice) {
        const width = Math.min(4.3, 1.6 + 4 * scaleY);
        g.path(pts, width, rose);
        for (let i = 1; i < pts.length; i += 2) pts[i] -= .92;
        g.path(pts, width - 1.25, milk);
      } else {
        g.path(pts, 3.9, brass);
        for (let i = 1; i < pts.length; i += 2) pts[i] -= .58;
        g.path(pts, 3.45, ink);
      }
    }
  }
}

function blossom(g, x, y, a, s) {
  for (let j = 0; j < 5; j++) {
    const rad = j * TAU / 5 + a;
    g.dot(x + s * cos(rad), y + s * sin(rad), s * .76, j % 2 ? rose : coral);
  }
  g.dot(x, y, s * .5, gold);
}

function moon(g, t, h, hour) {
  const y = 26.5 + sin(t * .63) * .7;
  const eclipse = abs(hour) < 1.5 ? smooth(1.3, .01, abs(hour)) : 0;
  for (let j = 0; j < 92; j++) g.rect(0,j,64,1,mix(ink, dusk, j / 91));
  for (let i = 0; i < 48; i++) {
    const k = .52 + .4 * sin(i * 6.5 + t * (1 + hash(i)));
    const x = 63 * hash(i,1), y = 71 * hash(i,2);
    if (i % 6) g.dot(x, y, .86, peach, k); else g.shine(x, y, 1.3, gold, k);
  }
  g.dot(31.5, y, 25.4, mauve);
  g.dot(31.5, y, 24.4, ink);
  g.dot(31.5, y, 22.6, honey);
  g.dot(31.5, y - 1.1, 21.4, gold);
  for (let j = 0; j < 12; j++) {
    const angle = j * TAU / 12 + .048 * t;
    g.dot(31.5 + cos(angle)*25, y + sin(angle)*25, j%3 ? .75 : 1.15, honey);
  }
  g.dot(33, y - 16.8, 1.6, honey, .55);
  g.dot(29.5, y - 15.5, 1, honey, .5);
  number(g, h, 31.5, y + 9.5, 1.18, false);
  if (eclipse > 0) {
    const x = 31.5 + 49 * (hour < 0 ? -1 : 1) * (1 - eclipse);
    // Clip the travelling shadow to the lunar disc.
    for (let j = 2; j < 51; j++) for (let i = 8; i < 56; i++) {
      const d = Math.sqrt((i - 31.5)**2 + (j - y)**2);
      if (d <= 22.5) g.pixel(i, j, ink, clamp(22.7 - Math.sqrt((i - x)**2 + (j - y)**2)));
    }
    for (let j = 0; j < 16; j++) {
      const a = j * PI / 8 + hour * .3, r = 23 + eclipse * (j % 2 ? 3 : 7);
      g.shine(31.5 + cos(a)*r, y + sin(a)*r, 1.3, gold, eclipse);
    }
  }
  // Two opposed clouds curl round the moon, leaving its face clear.
  for (const sign of [-1,1]) {
    const x = 31.5 + sign * 23 + 3.4 * sin(.42*t + sign), yy = y+14+sign*3;
    g.line(x-11, yy+2, x+11, yy+2, 2.9, violet);
    g.oval(x, yy, 5, 4, violet);
    g.oval(x+6*sign, yy, 2.9, 2.1, violet);
    g.line(x-10, yy+1, x+10, yy+1, 1, rose, .77);
    g.line(x-8+sign*4, yy+5, x+9+sign*4, yy+5, .85, cloud);
  }
}

export default {
  name: 'Moon Pestle',
  blurb: 'Read the hour punched through the moon and the minutes in soft rice cakes. The rabbit pounds a fresh pair at each turn. On the hour, the moon vanishes behind its shadow.',
  layouts: ['hub-tall'], look: { look: 'opal', gap: .58 }, fps: 60, brightness: .52, dither: true,
  frame(ctx) {
    const g = canvas(ctx), {h, m, t, phase: p, hour} = clock(ctx);
    const strike = p < 0 ? smooth(-.66, 0, p) ** 2 : smooth(.74, 0, p);
    const lift = smooth(-1.4,-.68,p) * smooth(.03,-.6,p);
    const bounce = p > 0 ? sin(p * 9) * (1 - smooth(.3,1.6,p)) : 0;
    moon(g,t,h,hour);

    // A flowering bough and a few falling petals in the middle distance.
    g.path([65,38,58,52,52,58,46,60], 1.9, mauve);
    g.path([56,54,57,62,63,71], 1.4, mauve);
    for (const [x,y,s] of [[59,48,2.5],[47,59,1.8],[56,61,1.4],[62,68,2.7],[54,54,1.1]]) blossom(g, x,y,t*.12,s);
    for (let i=0;i<6;i++) {
      const a = (t * .14 + i / 6) % 1;
      g.oval(60 - 20*a + sin(a*9+i*4)*4, 50+44*a, 1.6,.7,rose,sin(PI*a),t+i);
    }
    g.rect(0,89,64,39,ink);
    for (let j=0;j<3;j++) g.oval(9+22*j,108,22,22,j%2 ? pine : mauve);
    g.rect(0,112,64,16,dusk);

    const x = 14 + strike * 2.4, y = 78 + sin(t*2.25)*.9 + 4*strike - 2*lift;
    g.dot(x-9,105,4,milk);
    g.oval(x,99,10,14,lake);
    g.oval(x,110,8,4,milk);
    g.line(x-5,92,x+4,101,2.5,mint);
    g.line(x+4,92,x,97,2.1,mint);
    for (const k of [-1,1]) {
      const a = k * .24 + .12*sin(t*2+k) - .5*strike;
      const ex = x + k*4 + 8*sin(a), ey = y - 13.6;
      g.oval(ex,ey,3.4,10.4,milk,1,a);
      g.oval(ex,ey-1,1.5,7.2,rose,1,a);
    }
    g.oval(x,y,11.4,10.5,milk);
    g.oval(x+3,y+3.1,11.8,7,milk);
    const blink = Math.pow(Math.max(0,cos(t*1.53)),100);
    for (const k of [-1,1]) {
      const xx=x+4+k*5.7;
      g.oval(xx,y+.3,1.38,2-.78*strike-1.25*blink,ink);
      g.oval(xx-1,y+3.9,2.2,1.3,coral,.76);
    }
    g.path([x+3,y+3,x+5,y+4.5,x+7,y+3],.95,plum);
    g.dot(x+5,y+2.8,1,plum);
    g.line(x-9,y+9,x+6,y+10,3.2,coral);
    g.oval(x-8,y+13,5.3,2.1,coral,1,-.6+sin(t*3)*.19);
    blossom(g,x-8,y-6,t*.1,2.05);

    // Mortar, split staves and hoops.
    const cx=42, rim = 111 + strike*1.3;
    g.oval(cx,124,20,2.6,ink);
    g.shape([21,rim,63,rim,59,125,25,125],brass);
    for (let j=-3;j<4;j++) g.line(cx+5.4*j,rim,cx+4.4*j,123,.85,plum);
    g.line(24,117,60,117,2.4,pine);
    g.line(26,123,58,123,1.4,honey);
    g.oval(cx,rim,21,4,honey);
    g.oval(cx,rim,18,2.6,mauve);
    const cake = (p < 0 ? smooth(-.035,-.43,p) : smooth(.06,.61,p)) + bounce*.17;
    number(g,m,cx,rim-2-Math.max(0,bounce)*3,cake*1.02,true);

    // Shoulder, handle, two little paws and the broad head of the mallet.
    const hy=y+10.3+2.7*strike, a = -.76+.065*sin(t*2.25)-.46*lift + 1.38*strike;
    const hx = 23.5, tx = hx + 26*cos(a), ty = hy + 26*sin(a);
    g.line(x,hy+6,hx+3,hy-3,5,lake);
    g.line(hx-3*cos(a),hy-3*sin(a),tx,ty,3,brass);
    g.line(hx,hy-1,tx,ty-1,1,honey);
    for (const u of [-1.5,5.4]) {
      const xx = hx + u*cos(a), yy = hy+u*sin(a);
      g.dot(xx,yy+.4,3.4,pine); g.dot(xx,yy,2.7,milk);
    }
    function head(off, len, stroke, colour) {
      const xx=tx+off*cos(a), yy=ty+off*sin(a);
      g.line(xx+len*sin(a),yy-len*cos(a),xx-len*sin(a),yy+len*cos(a),stroke,colour);
    }
    head(0,7,8,brass); head(-1.1,7,4.5,honey); head(-2.3,7,1.5,gold);
    for (const k of [-1,1]) g.oval(tx-7*k*sin(a),ty+7*k*cos(a),4.1,1.8,k>0?plum:peach,1,a);

    if (p > 0 && p < 1.6) {
      const n = hour === Infinity ? 18 : 40;
      for (let i=0;i<n;i++) {
        const u = p/(.57+hash(i)*.98);
        if (u>1) continue;
        const xx=cx + (hash(i,8)-.5)*61*u;
        const yy=rim - (55+hash(i,12)*100)*u*(1-u);
        g.dot(xx,yy,1.5 - u, i%4 ? milk : gold, 1-u);
      }
    }
    g.show(.63);
  },
};
