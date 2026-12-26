// A flying fox hangs by her toes. Her numerals are little holes full of
// moonlight. The right wing folds for a minute, both for the hour. These
// are curved strips of membrane, drawn root to tip. The very same rib
// coordinates carry the spots and letters as the wings flex.
import { TAU, sin, cos, rand, mix, lerp, ease, progress } from '../js/kit.js';

const ink = 0x1d123c, iris = 0x53328a, pink = 0xe37aa9;
const gold = 0xffbd50, paper = 0xfff1bb, aa = {aa:true};

// A rounded hand, alternately hooked and pointed at the terminals.
// One figure is sixteen by twenty-four, with strokes drawn on top.
const letters = [
  [[8,0, 4,1, 1,5, 0,12, 1,19, 4,23, 8,24, 12,23, 15,19, 16,12, 15,5, 12,1, 8,0]],
  [[2,5, 9,0, 9,24],[3,24, 15,24]],
  [[0,5, 3,1, 8,0, 13,1, 16,5, 15,9, 12,13, 4,19, 0,24, 16,24]],
  [[0,3, 5,0, 11,0, 15,3, 15,7, 12,10, 7,12, 12,13, 16,17, 15,21, 11,24, 5,24, 0,21]],
  [[10,0, 0,16, 17,16],[13,7, 13,24]],
  [[15,0, 2,0, 1,11, 7,9, 12,10, 16,14, 16,19, 12,23, 6,24, 0,21]],
  [[13,0, 8,2, 4,5, 1,10, 0,16, 1,21, 6,24, 11,24, 15,21, 16,16, 14,12, 10,10, 5,10, 1,13]],
  [[0,4, 0,0, 16,0, 16,2, 10,10, 6,18, 5,24]],
  [[8,12, 13,10, 15,7, 15,4, 12,1, 8,0, 4,1, 1,4, 1,7, 3,10, 8,12, 14,14, 16,17, 15,21, 12,24, 4,24, 1,21, 0,17, 2,14, 8,12]],
  [[3,24, 9,21, 13,17, 16,11, 16,6, 14,2, 10,0, 5,0, 1,3, 0,7, 2,11, 6,14, 11,14, 15,11]],
];

function glint(g, x, y, r, c) {
  g.fillPolygon([[x-r,y],[x-.9,y-.7],[x,y-r*1.4],[x+.9,y-.7],[x+r,y],[x+.9,y+.7],[x,y+r*1.4],[x-.9,y+.7]],c,aa);
}

function wing(g, sign, word, t, folded, pulse) {
  const k = 1 - folded*.94;
  const half = 64 * k;
  const x0 = 80 + sign * (13 - 6*folded);
  const lift = (1.6 + .7 * sin(t*TAU/3)) * sin(t*TAU/6 + sign*.27) + 13*folded;
  const point = (u, y) => [x0 + sign * (u * half), y + lift*u];
  const web = mix(iris,0x77348e,.35 + .26*sin(t*TAU/12));
  const surface = mix(web,ink,folded*.7);
  // The crest of each scallop sits on one of the long finger bones.
  for (let i = 0; i < half; i++) {
    const u = i / half, x = x0 + sign * i;
    const wave = Math.abs(sin(u*TAU*1.5));
    const top = 9 + 8*wave + 5*(1-u) + lift*u;
    const bottom = 46 + 20*sin(u*2.27) + lift*u;
    const end = lerp(bottom,top,ease.inQuad(progress(u,.81,1)));
    g.vline(x,top-1,end-top+3,ink);
    g.vline(x,top,end-top,surface);
    g.vline(x,top,Math.min(3,end-top),mix(pink,surface,.48));
    g.vline(x,end-4,4,ink);
    if (end > top+8) g.vline(x,end-7,2,0x9565c4);
  }
  const wrist = point(.63,62);
  for (let j=0; j<4; ++j) {
    const u = j/3;
    g.thickLine(...wrist,...point(u,10+6*(1-u)),1.4,ink,{aa:true,a:.46});
  }
  g.thickLine(...point(0,44),...point(.6,63),3,ink,aa);
  g.fillCircle(...wrist,3,ink,aa);
  g.fillCircle(...point(.63,61),1.2,pink,aa);
  if (k < .12) return;

  const shape = (x,y) => point(.51 + sign*x/64, y);
  const w = 5.25*(.14+.86*k);
  for (let n=0; n<2; n++) {
    const center = (n-.5)*24;
    for (const path of letters[word[n]]) {
      const pts = [];
      for (let i=0; i<path.length; i+=2) pts.push(shape(center+(path[i]-8)*.94, 24+path[i+1]));
      for (let i=1; i<pts.length; i++)
        g.thickLine(...pts[i-1],...pts[i],w,mix(paper,gold,.5*pulse),aa);
    }
  }
  if (k > .7) {
    glint(g,...point(.55,56),2.3+pulse,0xe3a7ff);
    glint(g,...point(.82,20),1.7,gold);
    g.fillCircle(...point(.24,19),1.2,pink,aa);
    g.fillCircle(...point(.8,53),1.3,pink,aa);
  }
}

function face(g, t, y, blink, awake) {
  const fur = 0x703f64, warm = 0xcf6d48, soft = 0xf4ae67;
  const glance = sin(t*TAU/10);
  for (const s of [-1,1]) {
    const x = 80+13*s;
    const twitch = sin(t*TAU/4)*1.2 + 4*blink;
    g.fillPolygon([[x-5*s,y+6],[x+6*s,y+1],[x+s*(6+twitch),y+15],[x+2*s,y+24],[x-5*s,y+15]],ink,aa);
    g.fillPolygon([[x-2*s,y+9],[x+s*(4+.6*twitch),y+6],[x+s*(4+.8*twitch),y+14],[x+2*s,y+20]],pink,aa);
  }
  g.fillEllipse(80,y,18,16,ink,aa);
  g.fillEllipse(80,y-1,16,15,fur,aa);
  g.fillEllipse(80,y-3,14,13,warm,aa);
  for (const s of [-1,1]) {
    const x = 80+7*s;
    g.fillEllipse(x,y+2,7.5,8.5,ink,aa);
    g.fillEllipse(x,y+2,6.4,6.5,0x40234c,aa);
    const eye = (1-blink) * (awake ? 1 : .78);
    if (eye > .15) {
      g.fillEllipse(x,y+2,4.8,5*eye,0xffc23f,aa);
      g.fillEllipse(x+glance,y+1.6,3.25,4*eye,0x130d25,aa);
      g.fillCircle(x-1+glance,y+2.8,1.2*eye,0xfff9da,aa);
    } else g.stroke([[x-3,y+2],[x,y+1],[x+3,y+2]],1.4,pink,aa);
    g.thickLine(x-2,y+11,x+1,y+10,1.4,soft,aa);
    g.fillEllipse(x+s*4,y-4,2.4,1.4,pink,aa);
  }
  // The muzzle is above the eyes because she is hanging upside down.
  g.fillEllipse(80,y-8,6.5,5.6,soft,aa);
  g.fillRoundRect(76,y-12,8,3.7,2,ink,aa);
  for (const x of [77,81]) g.fillPolygon([[x,y-9],[x+1,y-13],[x+2,y-9]],paper);
  g.fillPolygon([[75,y-4],[77,y-3],[83,y-3],[85,y-4],[80,y-9]],ink,aa);
  g.hline(78,y-5,2,pink);
  g.fillPolygon([[76,y+12],[81,y+13],[79,y+17],[85,y+11]],fur,aa);
}

export default {
  name: 'Upside Down',
  blurb: 'A little flying fox hangs from a branch. Moonlight on her wings spells out the time. She blinks and folds one wing each minute, both on the hour.',
  fps: 60,
  frame(g, { fields: f, night, lcd }) {
    lcd.backlight(1-.63*night);
    const t = (f.m%6)*60 + f.sec;
    const turn = Math.min(f.sec, 60-f.sec);
    const fold = ease.inOutCubic(1-progress(turn,.04,.93));
    const pulse = 1-progress(f.ms,0,410);
    g.gradient(0,0,160,80,[0x483077,0x32245a,0x88507d,0xf49069]);
    for (let i=1;i<49;i++) {
      const x = 160*rand(i,6), y = 80*rand(i,2);
      if (i%11===0) glint(g,x,y,1.8+.6*sin(t*TAU/3+i),paper);
      else g.pixel(x,y,paper,{a:.6+.38*sin(t*TAU/4+i)});
    }
    // A branch bowed by the weight of a bat.
    g.stroke([[-4,-5],[51,5],[80,7],[115,5],[162,-5]],4.5,ink,aa);
    for (const s of [-1,1]) {
      for (const i of [1,2,3]) {
        const x = 80+s*(21+i*7), y = 6-i;
        const tip = 8+sin(t*TAU/4+i);
        g.fillPolygon([[x,y],[x+7*s,y+2],[x+9*s,y+tip],[x+2*s,y+5]],ink);
        g.line(x+2*s,y+2,x+s*7,y+5,iris);
      }
      const x = 80+s*6;
      g.thickLine(x,7,80+s*10,26,3.5,ink,aa);
      for (let j=0;j<3;j++) g.vline(x-2+2*j,4+j%2,5,gold);
    }
    const hour = f.sec < 30 ? f.m===0 : f.m===59;
    wing(g,-1,f.hh,t,hour ? fold : 0,pulse);
    wing(g,1,f.mm,t,fold,pulse);
    const breath = sin(t*TAU/4);
    g.fillEllipse(80,29,12+.8*breath,18,ink,aa);
    g.fillEllipse(80,30,9.5+.8*breath,14,0x773c5c,aa);
    g.fillEllipse(80,33,8+.7*breath,11,0xc66553,aa);
    for (const x of [76,80,84]) g.line(x,28+breath,x+1,32+breath,0xee9261);
    const blink = Math.max(fold, 1-progress(Math.abs(t%5-2.2),0,.16));
    face(g,t,49+breath-5*fold,blink, f.h<7 || f.h>=18);
    // Travelling lights, with little slowly spreading halos.
    for (let i=0; i<8; i++) {
      const x = (i*47+t*8)%180 - 10, y = 72+5*sin(t*TAU/5+i);
      g.fillCircle(x,y,3+sin(t*TAU/3+i),gold,{aa:true,a:.21});
      g.fillCircle(x,y,1.1,paper,aa);
    }
  },
};
