// A kinetic letterpress poster. Every word exactly fills its measure:
// width passes from one letter to the next like an accordion bellows.
// The round day/night seal prints a wide ribbon of its own colour on
// the turn, then rolls back off the new line. Three solid inks only.
import { TAU, sin, cos, lerp, ease, progress, font3x5 } from '../js/kit.js';

const paper = 0xffedbe, blue = 0x201aa9, orange = 0xff4a17;
const numbers = ['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE',
  'TEN','ELEVEN','TWELVE','THIRTEEN','FOURTEEN','FIFTEEN','SIXTEEN','SEVENTEEN','EIGHTEEN','NINETEEN'];
const tens = ['','','TWENTY','THIRTY','FORTY','FIFTY'];

function minute(m) {
  if (m === 0) return "O'CLOCK";
  if (m < 10) return 'OH '+numbers[m];
  if (m < 20) return numbers[m];
  return tens[(m/10)|0]+(m%10 ? ' '+numbers[m%10] : '');
}

// Wood type cut on a 10 by 16 em. Inner counters are the second contour.
// Only the printed side is antialiased and the transfers are flat stock.
const alphabet = {
  C:[[10,6,7,6,7,4,6,3,4,3,3,4,3,12,4,13,6,13,7,12,7,10,10,10,10,13,7,16,3,16,0,13,0,3,3,0,7,0,10,3]],
  E:[[0,0,10,0,10,3,3.5,3,3.5,6.5,9,6.5,9,9.5,3.5,9.5,3.5,13,10,13,10,16,0,16]],
  F:[[0,0,10,0,10,3,3.5,3,3.5,7,9.5,7,9.5,10,3.5,10,3.5,16,0,16]],
  G:[[10,5,7,5,7,4,6,3,4,3,3,4,3,12,4,13,6,13,7,12,7,10,5,10,5,7,10,7,10,13,7,16,3,16,0,13,0,3,3,0,7,0,10,3]],
  H:[[0,0,3.4,0,3.4,6.5,6.6,6.5,6.6,0,10,0,10,16,6.6,16,6.6,9.5,3.4,9.5,3.4,16,0,16]],
  I:[[0,0,10,0,10,16,0,16]],
  K:[[0,0,3,0,3,6,6.8,0,10,0,5.8,7.3,10,16,6.5,16,3,9,3,16,0,16]],
  L:[[0,0,3.5,0,3.5,13,10,13,10,16,0,16]],
  N:[[0,16,0,0,3,0,7,9.5,7,0,10,0,10,16,7,16,3,6.5,3,16]],
  O:[[0,3,3,0,7,0,10,3,10,13,7,16,3,16,0,13],[3.3,4,4.3,3,5.7,3,6.7,4,6.7,12,5.7,13,4.3,13,3.3,12]],
  R:[[0,0,7,0,10,3,10,7,7.5,9.5,10,16,6.4,16,4,10,3.4,10,3.4,16,0,16],[3.4,3,5.8,3,6.8,4,6.8,6,5.8,7,3.4,7]],
  S:[[10,5,7,5,7,4,6,3,4,3,3,4,3,5,10,9,10,13,7,16,3,16,0,13,0,11,3,11,3,12,4,13,6,13,7,12,7,11,0,7,0,3,3,0,7,0,10,3]],
  T:[[0,0,10,0,10,3.5,6.8,3.5,6.8,16,3.2,16,3.2,3.5,0,3.5]],
  U:[[0,0,3.3,0,3.3,12,4.3,13,5.7,13,6.7,12,6.7,0,10,0,10,13,7,16,3,16,0,13]],
  V:[[0,0,3.3,0,5,11,6.7,0,10,0,7,16,3,16]],
  W:[[0,0,2.4,0,3,10,4,1,6,1,7,10,7.6,0,10,0,8.2,16,5.9,16,5,8,4.1,16,1.8,16]],
  X:[[0,0,3.7,0,5,5,6.3,0,10,0,7,8,10,16,6.3,16,5,11,3.7,16,0,16,3,8]],
  Y:[[0,0,3.4,0,5,6,6.6,0,10,0,6.7,10,6.7,16,3.3,16,3.3,10]],
  "'":[[0,0,10,0,10,3,1,6,1,4,4,3,0,3]],
};

function line(g, word, y, width, t, c, bg, fold) {
  if (fold > .98) return;
  const gap = Math.min(3, 1.3*width/(word.length*10));
  const weights = Array.from(word, (ch, i) => {
    const w = ({' ': .33, "'":.35, I:.36, W:1.32, T:1.08})[ch] ?? 1;
    return w * (1 + .14*sin(t * TAU / 4 + i*1.78));
  });
  const scale = (width - gap * (word.length-1)) / weights.reduce((a,b)=>a+b);
  let x = 4;
  for (let i=0; i<word.length; ++i) {
    const w = weights[i]*scale;
    const glyph = alphabet[word[i]];
    if (word[i] !== ' ') glyph.forEach((path,k) => {
      const p = [];
      for (let j=0;j<path.length;j+=2) p.push([x+w*path[j]/10, y+16+(2*path[j+1]-16)*(1-fold)]);
      g.fillPolygon(p,k ? bg : c,{aa:true});
    });
    x += w+gap;
  }
}

function seal(g,x,y,a,pm) {
  // Short block rays make a sun. One long ray sweeps the seconds.
  for (let i=0;i<12;i++) {
    const u = a + TAU*i/12, dx = sin(u), dy = -cos(u);
    const r = i===0 ? 18 : 14;
    g.fillPolygon([[x+7*dx-1.6*dy,y+7*dy+1.6*dx],[x+r*dx-1.6*dy,y+r*dy+1.6*dx],
      [x+r*dx+1.6*dy,y+r*dy-1.6*dx],[x+7*dx+1.6*dy,y+7*dy-1.6*dx]],orange,{aa:true});
  }
  g.fillCircle(x,y,10,orange,{aa:true});
  g.text(pm ? 'PM':'AM',x-7,y-5,{font:font3x5,c:paper,scale:2});
}

export default {
  name: 'Broadside',
  blurb: 'An expanding wood alphabet spells the hour above the minutes. The longest ray on the AM or PM sun counts seconds. Watch the seal print a fresh line.',
  fps: 60,
  frame(g, { fields:f, lcd, night }) {
    lcd.backlight(1-.7*night);
    const s = f.sec;
    const distance = Math.min(s,60-s);
    const hour = s<30 ? f.m===0 : f.m===59;
    const press = ease.inOutQuad(1-progress(distance,.04,1.2));
    g.clear(paper);
    g.fillRect(0,40,160,40,blue);
    line(g,numbers[f.h12],4,114,s,blue,paper,hour ? press : 0);
    line(g,minute(f.m),44,152,-s,paper,blue,press);
    const a = TAU*s/60;
    if (!press) {
      seal(g,139,20,a,f.pm);
      return;
    }
    const x = lerp(139, 80, hour ? press : progress(press,.5,1));
    const y = lerp(20, hour ? 40 : 60, hour ? press : progress(press,0,.5));
    // Each edge of the press leaves a diagonal hatch. As the type goes
    // edge-on, the hatches meet in the middle of a solid orange field.
    const reach = Math.round(press*20);
    for (const lineY of hour ? [20,60] : [60]) {
      for (const side of [-1,1]) {
        const top = side===-1 ? lineY-20 : lineY+20-reach;
        g.fillRect(0,top,160,reach,orange);
        g.clip(0,top,160,reach);
        for (let i=-45+((s*36)%18);i<200;i+=18) {
          g.fillPolygon([[i,top],[i+6,top],[i+reach*side+6,top+reach],[i+reach*side,top+reach]],paper);
        }
        g.unclip();
      }
    }
    g.fillCircle(x,y,19,paper,{aa:true});
    seal(g,x,y,a-press*TAU*1.5,f.pm);
  },
};
