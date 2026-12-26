// High Silk. A burner glows through orange and crimson gores. The pilot
// tows a forked blue pennant across the slipstream. Rounded, tapering
// brushwork bends with both the belly of the balloon and the flying silk.
import { TAU, sin, cos, mix, rand, ease, progress } from '../js/kit.js';

const AA = { aa: true };
const CREAM = 0xfff5c4, GOLD = 0xffc24d, INK = 0x322335;

// Brush paths on a 16 x 24 grid. The third coordinate sets the nib width
// as it rolls from the hairline to the broad side and back.
const HAND = [
  [[7,2,3, 4,3.7,4, 2.4,8,5, 2.1,14,5.2, 3,19,4.7, 5.5,21.8,3.6, 9,22,3.3, 12,20,4, 13.7,15.5,5, 13.8,9,5.2, 12.5,4.8,4.3, 10,2.4,3.7, 7,2,3]],
  [[2.4,6.4,3.5, 6,4.6,4, 9.1,2.5,5, 8.6,12,5.8, 8.2,21,5],
   [2.2,22,3.2, 8,21,4.1, 14,22,3.2]],
  [[3.6,7,5.8, 3.4,5.2,4, 5.5,2.8,3.3, 9.4,2,3.3, 12.9,4.2,4.8, 13.7,8.2,5, 11.5,12.1,4.7, 5.3,16.6,3.5, 2,21,3.8, 6.4,20,4.7, 11.3,21.5,5.1, 14.5,19.7,3.1]],
  [[3,6,5.2, 4,3.8,3.1, 7,2.1,3.4, 11,2.5,4, 13,5.1,5, 12.8,8,4.9, 10.4,10.5,3.7, 6.6,11.8,3.2, 10,12.2,3.5, 13.1,14.4,5, 13.5,18,5, 11,21.1,4, 7.2,22,3.3, 3.5,21,3.3, 2.7,18.6,5.2]],
  [[10.8,2.4,4.9, 1.4,15.8,3.4, 15.3,15,3.3], [11.4,2.6,5, 10.8,21.5,5.5]],
  [[13.8,1.9,3.9, 10.4,3,5, 3.8,2.2,4.5, 2.5,11,3.6, 6.8,9.5,3.3, 11,10.3,4.4, 13.5,13.6,5.2, 13.4,18,5, 11.2,20.8,4.3, 7.8,22.1,3.1, 4,21.3,3.3, 2.5,18.4,5.4]],
  [[13.2,4,5, 11.4,2.3,3.1, 7.6,2.9,3.2, 4.2,6.8,4, 2.6,13,5, 3.2,18.6,5, 6.6,21.8,3.6, 10.4,21.5,3.3, 13.2,18.9,4.7, 13.6,14.4,4.9, 11.7,11,4, 7.8,10.3,3.1, 3.5,13,3]],
  [[1.8,6.5,3.6, 3.5,2.6,4.5, 10,3.8,5, 14.6,2.4,3.6, 10.6,9.2,4, 7.2,16,5.1, 6.4,21.5,5.8]],
  [[4.4,11.6,3.2, 2.7,15.5,4.3, 3.1,19.7,4.6, 6,21.7,3.5, 10.3,21.8,3.2, 13.2,19.1,4, 13.2,15,4.7, 10.2,12,4.8, 5.7,10.2,4.4, 3.4,7.3,4.3, 4.1,4.1,4, 7,2,3.1, 10.8,2.5,3.7, 13,5.4,4.4, 12.6,8.5,4.1, 10,11.2,3.2]],
  [[2.8,20,5, 4.6,21.7,3.1, 8.4,21.1,3.2, 11.8,17.2,4, 13.4,11,5, 12.8,5.4,5, 9.4,2.2,3.6, 5.6,2.5,3.3, 2.8,5.1,4.7, 2.4,9.6,4.9, 4.3,13,4, 8.2,13.7,3.1, 12.5,11,3]],
];

function letters(g, pair, p, c, weight, dx, dy) {
  for (let i = 0; i < 2; i++) for (const line of HAND[+pair[i]]) {
    let last;
    for (let j = 0; j < line.length; j += 3) {
      const q = p(line[j] + 20*i - 18 + dx, line[j+1] - 12 + dy);
      if (j > 0) {
        const w = (line[j-1] + line[j+2])*0.5;
        g.thickLine(...last, ...q, weight*w, c, AA);
      }
      if (line[j+2] > 4.5 && (j === 0 || j === line.length-3))
        g.fillCircle(...q, weight*line[j+2]*0.5, c, AA);
      last = q;
    }
  }
}

function horizon(g, t, night, surge) {
  const dye = (a,b) => mix(a,b,night);
  g.gradient(0, 0, 160, 80, [
    dye(0x299aba,0x161e4b), dye(0x94e0db,0x67528d), dye(0xffdb92,0xce7e82)
  ]);
  const x = 120 + 5*sin(TAU*t/180);
  g.fillCircle(x, 20, 17, CREAM, {aa: true, a: 0.21});
  g.fillCircle(x, 20, 12.3, dye(0xffeeaa,0xfff1dc), AA);
  if (night > 0) for (let i = 1; i < 32; i++) {
    const twinkle = 0.56 + 0.4*sin(TAU*t/4+i*4);
    g.fillCircle(160*rand(i), 45*rand(i,4), 0.77, CREAM, {aa: true, a: night*twinkle});
  }
  for (let k = 0; k < 7; k++) {
    const x = (t*200/45 + 23 + k*73) % 200 - 20;
    const y = 6 + rand(k,7)*41 + surge*7;
    const c = dye(0xffefce,0x9585b6);
    g.fillEllipse(x, y, 16, 1.25, c, {aa: true, a: 0.69});
    g.fillEllipse(x+3, y-1, 6.3, 2, c, {aa: true, a: 0.69});
  }
  // Jagged shadowed ridges peep out between the banks of cloud.
  for (let i = 0; i < 7; i++) {
    const tx = (t*224/120 + 32*i) % 224 - 32;
    const y = 42 + 14*rand(i) + 10*surge;
    g.fillPolygon([[tx-32,69],[tx-9,y+5],[tx,y],[tx+23,69]], dye(0x76b9b4,0x544983), AA);
    g.fillPolygon([[tx-2,69],[tx-5,y+8],[tx,y],[tx+23,69]], dye(0x56989d,0x333761), AA);
  }
}

function clouds(g, t, night, near, surge) {
  const period = near ? 15 : 30;
  const y = near ? 91 - 18*surge : 68 + 9*surge;
  const light = near ? mix(0xfff5ce,0x9180ae,night) : mix(0xffdfac,0x796eaa,night);
  const shade = near ? mix(0xffc897,0x5d588f,night) : mix(0xe7b69b,0x453c71,night);
  g.fillRect(0, y+3, 160, 20, shade);
  for (let i = 0; i < 14; i++) {
    const x = (t*210/period + 15*i) % 210 - 25;
    const r = 6 + 8*rand(i, near ? 9 : 7);
    const dy = y + 3*sin(TAU*t/9 + i);
    g.fillEllipse(x, dy, r+5, r, light, AA);
    g.fillEllipse(x+3, dy+6, r+3, r, shade, AA);
  }
}

// Tiny striped companions, with a taper, throat and basket even at 8 px.
function flotilla(g, x, y, r, colour, night) {
  const tint = mix(colour, 0x61518b, 0.34*night);
  const trim = mix(CREAM, GOLD, night);
  g.fillPolygon([[x-r,y],[x+r,y],[x+r*0.2,y+1.45*r],[x-r*0.2,y+1.45*r]], tint, AA);
  g.fillCircle(x,y,r,tint,AA);
  g.fillEllipse(x,y,0.57*r,r,trim,AA);
  g.fillEllipse(x,y,0.24*r,r,tint,AA);
  g.fillEllipse(x,y+1.83*r,0.24*r,0.21*r,INK,AA);
}

// Local profile of the inflated envelope, from circular cap to burner.
const Y = [0,1.6,4,8,13,19,26,32,38,43,48,52,54];
const R = [4,14,21,27,31,33,32,30,26,21,14,8,7];
const SEAMS = [-1,-0.91,-0.71,-0.39,0,0.39,0.71,0.91,1];
const GORES = [0xb02039,0xe13a2c,0xf0462b,0xdc2731,0xc31e35,0xa51836,0x891533,0x691332];

function canopy(g, x, y, hh, fire, roll) {
  const silk = (u, j) => {
    const side = u + (1-u*u)*roll;
    const arc = (1-side*side)*sin(Math.PI*Y[j]/54);
    return [x + side*R[j], y + Y[j] + arc*2.3];
  };
  const panels = SEAMS.map(u => Y.map((_,j) => silk(u,j)));
  const panel = (i, lo, hi, c) => {
    const a = panels[i], b = panels[i+1];
    g.fillPolygon([...a.slice(lo,hi+1), ...b.slice(lo,hi+1).reverse()], c, AA);
  };
  g.fillPolygon([...panels[0], ...panels[8].slice().reverse()], 0x8f2032, AA);
  for (let i = 0; i < 8; i++) {
    const bright = mix(GOLD, 0xb6342a, 0.78*i/7);
    panel(i,0,12,GORES[i]);
    const top = i%2 ? bright : mix(GORES[i], GOLD, 0.3);
    panel(i,0,3,top);
    panel(i,8,12,mix(top,0xffc840,fire*0.66));
    if (i === 1 || i === 6) panel(i,3,8,mix(top, GOLD, 0.47));
    const a = panels[i], b = panels[i+1];
    const u = (SEAMS[i]+SEAMS[i+1])/2;
    // A scalloped edging, pulled tight at each vertical seam.
    for (const j of [3,8]) {
      const mid = silk(u,j);
      mid[1] += j === 3 ? 1.75 : 2.6;
      g.stroke([a[j],mid,b[j]],1.4,mix(GOLD,CREAM,0.52),AA);
      g.fillCircle(...a[j],1.03,CREAM,AA);
    }
  }
  g.fillEllipse(x,y+53.3,7.3,2.6,INK,AA);
  g.fillEllipse(x,y+53.8,5.8,1.9,mix(0xc1352d,0xffed65,fire),AA);
  const print = (u,v) => [x + u*1.1 + roll*5 - 0.002*v*u, y + 24.3 + v*1.02 + 0.0045*u*u];
  letters(g, hh, print, 0x761231, 1.18, 0.55, 1.25);
  letters(g, hh, print, CREAM, 1.06, 0, 0);
}

// A pair of bridles keeps the luff taut. Beyond it the hem, trim and
// numerals all travel on the same wave with the loose tips flapping most.
function pennant(g, x, y, t, turn, mm) {
  // Cut loose before :00. Both bridle ends leave with the departing silk.
  // The new roll starts at the basket and unwinds towards the forked tail.
  const out = turn < 0;
  const give = out ? ease.inQuad(progress(turn,-1.32,-0.02)) : 0;
  const hoist = out ? 1 : ease.outQuad(progress(turn,0,0.45));
  const span = out ? 1 : ease.outQuad(progress(turn,0.2,1.53));
  if (give >= 1 || hoist <= 0) return;
  const ox = x + 31*hoist + 118*give;
  const oy = y - 14*hoist - 27*give + 2*sin(TAU*t/6);
  const wave = TAU*t/3;
  const silk = (u,v) => {
    const wind = (1.5 + u*0.024)*sin(0.086*u-wave);
    return [ox + u + 0.13*v, oy - 0.18*u + (v+wind)*hoist + sin(wave*2-u*0.19)*0.01*u];
  };
  for (const side of [-1,1]) {
    const [a,b] = silk(0,17*side);
    const tail = x+1 + 118*give;
    const ty = y - 18*give + 4*give*sin(wave*3);
    g.stroke([[tail,ty],[(a+tail)/2, (ty+b)/2+2.5],[a,b]],1.1,0x543644,AA);
  }
  if (span < 1) g.clip(0,0,ox + 79*span,80);
  const hem = (v,n) => Array.from({length: n+1},(_,j) => silk(j*5,v));
  const top = hem(-19.5,15), bottom = hem(19.5,15);
  g.fillPolygon([...top,silk(61,0),...bottom.slice().reverse()], 0x103555, AA);
  for (let j = 0; j < 12; j++) {
    const light = 0.5 + 0.5*cos(j*0.43-wave);
    const c = mix(0x0d3456,0x147486,light);
    g.fillPolygon([top[j],top[j+1],bottom[j+1],bottom[j]], c, AA);
  }
  for (const side of [-1,1]) {
    const line = hem(17.5*side,14);
    for (let i = 0; i < line.length-1; i++)
      g.thickLine(...line[i], ...line[i+1], 1.45, GOLD, AA);
    g.thickLine(...line[14], ...silk(58,0),1.3,GOLD,AA);
    g.fillCircle(...silk(3.5, 14.2*side),1.1,CREAM,AA);
  }
  g.thickLine(...silk(2,-19),...silk(2,19),2.2,0xf88532,AA);
  const print = (u,v) => silk(30.7+u*1.15-v*0.18,v*1.1);
  letters(g, mm, print, 0x0a233f, 1.23, 0.9, 1.23);
  letters(g, mm, print, CREAM, 1.13, 0, 0);
  if (span < 1) {
    g.unclip();
    // The rolled end gets thinner as the breeze pulls the silk flat.
    const r = (1-span)*6;
    const u = 75*span;
    const finish = { aa: true, a: 1-progress(span,0.69,0.81) };
    g.thickLine(...silk(u,-19),...silk(u,19),r,0x103555,finish);
    g.thickLine(...silk(u-0.12*r,-19),...silk(u-0.12*r,19),0.56*r,GOLD,finish);
  }
}

function gondola(g, x, y, bx, by, fire, t) {
  for (const s of [-1,1]) {
    g.thickLine(x+s*25,y+39,bx+s*8,by,1.06,INK,AA);
    g.thickLine(x+s*8,y+52,bx+s*6,by,0.86,INK,AA);
  }
  const flame = 1.8 + 6*fire + sin(TAU*t*5);
  g.fillEllipse(x,y+56,2+fire,flame,0xff7029,AA);
  g.fillEllipse(x,y+57,1.2+fire,flame*0.72,0xffef7a,AA);
  // Little cap, goggles and a streaming flight scarf.
  const head = bx+4;
  const scarf = [];
  for (let i = 0; i < 9; i++)
    scarf.push([head-2-i*2.8,by-2 + sin(TAU*t/2 - i*0.92)*i*0.35]);
  g.stroke(scarf,2.7,0xd32d38,AA);
  g.fillCircle(head, by-4,4.2, INK, AA);
  g.fillEllipse(head+0.6,by-3,3.2,2.5,0xffac62,AA);
  g.fillRoundRect(head-2.5,by-5.5,6.5,2.5,1.2,0x13364a,AA);
  for (const dx of [-1,2.3]) g.fillCircle(head+dx,by-4.4,1.07,0x83e8e1,AA);
  g.fillPolygon([[bx-9,by],[bx+9,by],[bx+6,by+8],[bx-6,by+8]],0x783636,AA);
  g.fillPolygon([[bx-8,by],[bx+6,by],[bx+4,by+7],[bx-6,by+7]],0xd6883c,AA);
  for (let i = 0; i < 4; i++)
    g.thickLine(bx-7+i*4.5,by,bx-5+i*3.3,by+7,1.2,0x884232,AA);
  g.thickLine(bx-9,by,bx+9,by,2.3,0x773336,AA);
  g.thickLine(bx-8.5,by-0.6,bx+8.5,by-0.6,1.2,CREAM,AA);
}

export default {
  name: 'High Silk',
  blurb: 'The red balloon carries the hour and tows the minutes on a blue pennant. The pilot pays out fresh silk each minute and fires the burner for a mass ascent on the hour.',
  fps: 30,
  frame(g, ctx) {
    const f = ctx.fields, t = f.m*60+f.sec;
    const turn = f.sec < 30 ? f.sec : f.sec-60;
    const hour = t < 1800 ? t : t-3600;
    const surge = 1-ease.inOutQuad(progress(Math.abs(hour),0.3,3.5));
    const fire = Math.max(surge, progress(sin(TAU*t/10),0.54,1), 1-progress(Math.abs(turn),0.3,1.8));
    const rise = hour < 0 ? -90*ease.inQuad(progress(hour,-1.65,-0.03)) : 90*ease.inQuad(1-progress(hour,0.03,1.8));
    ctx.lcd.backlight(1-0.64*ctx.night);
    horizon(g,t,ctx.night,surge);
    const fleet = [[85,13,7,0xe25b35],[103,9,4.1,0x236c89],[136,7,6,0xa23c56],[153,10,3.4,0x146782]];
    for (const [x,y,r,c] of fleet)
      flotilla(g, x+4*sin(TAU*t/18+x), y+3*sin(TAU*t/12+x)+12*surge, r,c,ctx.night);
    if (Math.abs(hour) < 4) for (let i = 0; i < 12; i++) {
      const u = (hour+3.9-i*0.39)/3.35;
      if (u >= 0 && u <= 1)
        flotilla(g, 12 + (i*47)%141 + 12*sin(u*4), 116-152*u, 5 + rand(i)*10, fleet[i%4][3], ctx.night);
    }
    clouds(g,t,ctx.night,false,surge);
    const x = 38+2.1*sin(TAU*t/15);
    const y = 2.5+2.25*cos(TAU*t/10)+rise;
    const bx = x+3*sin(TAU*t/9), by = y+65.8;
    pennant(g,bx+7,by,t,turn,f.mm);
    gondola(g,x,y,bx,by,fire,t);
    canopy(g,x,y,f.hh,fire,0.055*sin(TAU*t/12));
    clouds(g,t,ctx.night,true,surge);
  },
};
