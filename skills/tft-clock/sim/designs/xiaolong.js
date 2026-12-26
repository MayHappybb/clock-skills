// Two soup dumplings keep time under woven steamer lids. Soft pools
// of butter and porcelain light on the dough, hard cut bamboo, hoisin
// brown numerals. All measurements are relative to the basket centre.
import { Gfx, TAU, sin, cos, progress, ease } from '../js/kit.js';

const rim = 0x76341e, bamboo = 0xde882d, light = 0xffc765, red = 0x8b291b;
const dough = 0xfff1cc, fold = 0xe5ac69, shade = 0xc17040, brown = 0x63211b;
const white = 0xffffe5, aa = {aa:true};

// Drawn with a squeeze bottle: every stroke pools a little at the start
// and tapers towards the end. A point carries x, y and the dab diameter.
const sauce = [
  [[8,1,4, 4,2,4, 1,7,4, 1,14,4, 3,18,4, 7,19,4, 11,17,4, 13,12,4, 13,6,4, 11,2,4, 7,1,3]],
  [[2,6,4, 8,1,4, 7,19,4],[2,19,3, 12,19,3]],
  [[1,5,4, 4,2,4, 8,1,4, 12,3,4, 13,6,4, 11,10,4, 4,15,4, 1,19,4, 13,18,3]],
  [[1,3,4, 6,1,4, 11,2,4, 13,5,4, 11,8,4, 6,10,3, 11,11,4, 13,14,4, 11,18,4, 6,19,4, 1,17,3]],
  [[8,1,4, 0,13,4, 14,13,3],[11,6,4, 10,19,4]],
  [[12,1,4, 2,1,4, 1,10,4, 6,8,3, 10,9,4, 13,12,4, 12,17,4, 8,19,4, 2,18,3]],
  [[11,1,4, 6,3,4, 2,8,4, 1,14,4, 3,18,4, 8,19,4, 12,17,4, 13,13,4, 10,10,3, 6,10,4, 2,12,3]],
  [[1,4,3, 2,1,4, 13,1,4, 7,10,4, 4,19,4]],
  [[7,10,3, 11,8,4, 12,5,4, 10,2,4, 6,1,3, 2,3,4, 2,6,4, 7,10,4, 12,13,4, 12,17,4, 9,19,4, 4,19,4, 1,16,4, 2,13,4, 7,10,3]],
  [[3,19,4, 8,17,4, 12,12,4, 13,6,4, 11,2,4, 6,1,4, 2,3,4, 1,7,4, 4,10,4, 9,10,4, 12,8,3]],
];
function stamp(g,x,y,d) {
  for (const path of sauce[d]) {
    const px = (i) => x + path[i] - 7 + .045*(10-path[i+1]);
    const py = (i) => y + .93*(path[i+1] - 10);
    for (let i=3;i<path.length;i+=3) {
      g.thickLine(px(i-3),py(i-3),px(i),py(i),path[i+2],red,aa);
    }
    g.fillCircle(px(0),py(0),2.4,red,aa);
    g.pixel(px(0)-.8,py(0)-.8,0xffac6b);
  }
}

function basket(g,x,y) {
  g.fillEllipse(x+1,y+7,37,34,0x471620,{a:.8});
  g.fillEllipse(x,y+6,37,33,rim);
  g.fillEllipse(x,y+5,36,32,bamboo);
  g.fillEllipse(x,y+2,36,32,rim);
  for (const dx of [-30,-27,-9,11,13,24]) {
    const dy = 32*Math.sqrt(1-dx*dx/(36*36));
    g.vline(x+dx,y+dy,4,rim);
  }
  g.fillEllipse(x,y,37,33,rim);
  g.fillEllipse(x,y,36,32,light);
  g.fillEllipse(x,y,34,30,bamboo);
  g.fillEllipse(x,y,32,28,rim);
  g.fillEllipse(x,y+1,31,26,0x934124);
  // Little folded leaves of cabbage cushioning the bun.
  for (let i=0;i<13;i++) {
    const a = i*TAU/13;
    const u = x+26*sin(a), v = y+23*cos(a);
    g.fillEllipse(u,v,6.7,4.7,i%2 ? 0xa9c436 : 0x759f38);
    g.line(u,v,u-4*sin(a),v-3*cos(a),0xf2da6e);
  }
}

function bun(g,x,y,word,t,id,hot) {
  const lift = sin(TAU*t/4 + id*2) + hot*2;
  const k = y - lift;
  g.fillEllipse(x,y+5,29,23,0x5c2220,{a:.55});
  g.fillEllipse(x,k+1,28,24,shade,aa);
  g.fillEllipse(x,k,28,24,fold,aa);
  g.fillEllipse(x-.6,k-1.4,27,23,dough,aa);
  // Knotted folds fan out before the two wet daubs of sauce.
  for (let i=-4; i<=4; i++) {
    const a = i*.295;
    const u = x + 22*sin(a), v = k - 20*cos(a);
    g.fillEllipse(u,v,5.4,4.6,dough,aa);
    g.fillEllipse(u-1,v-1,2.8,1,white,aa);
  }
  for (let i=-4; i<=4; ++i) {
    const a = i*.286;
    const u = x + 22*sin(a), v = k - 19*cos(a);
    const bend = x + 9*sin(a) - 1;
    g.thickLine(x-2,k-22,bend,k-19,2.2,shade,aa);
    g.thickLine(bend,k-19,u,v+1.8,1.5,fold,aa);
    g.thickLine(bend+1,k-19,u+1,v+1,1.2,white,aa);
  }
  g.fillEllipse(x-1,k-22,7,4,fold,aa);
  g.fillEllipse(x-1,k-23,6,3,dough,aa);
  g.fillEllipse(x,k-23,3,1.5,shade,aa);
  g.fillCircle(x-1,k-24,1,white,aa);
  stamp(g,x-10,k-1.6,word[0]);
  stamp(g,x+10,k-1.6,word[1]);
  // One drowsy, the other watching the chef.
  const shut = Math.abs((t+id*2)%5-3.6)<.13 || hot>.26;
  for (const s of [-1,1]) {
    const u = x+s*8, v = k+13.3;
    g.fillEllipse(x+s*14,k+14,3,1.6,0xff9480,aa);
    if (shut || id===0) g.stroke([[u-2.4,v+.6],[u,v-1],[u+2.4,v+.6]],1.3,brown,aa);
    else {
      g.fillEllipse(u,v,2,2.5,brown,aa);
      g.fillCircle(u-.4,v-.7,.7,white,aa);
    }
  }
  if (id===0 || hot>.18) g.fillEllipse(x,k+15,1.5,1.1 + .65*(1+sin(TAU*t/2)),brown,aa);
  else g.stroke([[x-2,k+14],[x,k+16],[x+2,k+14]],1.5,brown,aa);
}

function cover(g,x,y) {
  g.fillEllipse(x+1,y+5,38,33,0x55212a,{a:.45});
  g.fillEllipse(x,y+2,37,33,rim);
  g.fillEllipse(x,y,37,33,bamboo);
  g.fillEllipse(x,y-1,36,32,light);
  g.fillEllipse(x,y-1,34,30,rim);
  g.fillEllipse(x,y-1,33,29,bamboo);
  // Alternate over and under. Each horizontal slat has different grain.
  for (let j=-4;j<=4;j++) {
    const h = 6*j;
    const w = Math.floor(32*Math.sqrt(1-((Math.abs(h)+3)/29)**2));
    g.fillRect(x-w,y+h-4,2*w,5,0xf0a148);
    for (let i=-5;i<=5;i++) {
      if (Math.abs(6*i)+3 > w || ((i+j)&1)) continue;
      g.fillRect(x+6*i-2,y+h-4,5,6,light);
      g.vline(x+6*i+2,y+h-4,6,0xc2702c);
    }
  }
  g.fillRoundRect(x-12,y-5,24,9,4,rim);
  g.fillRoundRect(x-11,y-9,22,10,4,red);
  g.fillRoundRect(x-8,y-7,16,6,3,light);
  g.hline(x-5,y-4,10,rim);
}

function steam(g,x,y,t,amount) {
  for (let i=0;i<3;i++) {
    let last;
    const phase = TAU*(t/3+i/3);
    for (let j=0;j<7;j++) {
      const u = j/6;
      const p = [x+23*(i-1)+3*sin(phase-u*6)+5*u, y-u*20+2*sin(phase)];
      if (last) g.thickLine(...last,...p,1+u*3,white,{aa:true,a:(1-u)*amount});
      last=p;
    }
  }
}

// Both stationary baskets fit in one RGB565 background. In firmware
// keep this in flash and restore it with a straight copy each frame.
const table = (() => {
  const g = new Gfx(160,80);
  g.clear(0x9f3031);
  g.fillRect(0,7,160,66,0x21444c);
  for (let i=0; i<20; i++) {
    const x=i*8;
    g.fillRect(x,0,4,7,0xc84a37).fillRect(x+4,73,4,7,0xc84a37);
    g.hline(x,3,3,0xffc471).hline(x+4,76,3,0xffc471);
  }
  g.hline(0,9,160,0xf4ab42).hline(0,70,160,0xf4ab42);
  basket(g,41,37);
  basket(g,119,37);
  return g;
})();

export default {
  name: 'Xiaolongbao',
  blurb: 'Two soup dumplings with the time piped in sauce. A lid comes down on the minutes and lifts through fresh steam. The sleepy one gets a new hour.',
  fps: 60,
  frame(g, { fields:f, lcd, night }) {
    lcd.backlight(1-.67*night);
    const t = (f.m%4)*60 + f.sec;
    const dt = f.sec<30 ? f.sec : f.sec-60;
    const hour = dt<0 ? f.m===59 : f.m===0;
    g.draw(table,0,0);
    for (let i=0;i<2;i++) {
      const x = 41+78*i, y = 37;
      const change = i===1 || hour;
      const lift = change ? ease.inOutQuad(progress(Math.abs(dt),.1,1.24)) : 1;
      const gust = change && dt>=0 ? 1-progress(dt,1,3) : 0;
      bun(g,x,y+1,i===0?f.hh:f.mm,t,i,1-lift);
      steam(g,x,18,t+i,.67+.32*gust);
      if (lift<1) cover(g,x+(i?1:-1)*24*lift,y-78*lift);
    }
  },
};
