// A table tennis rally under the sports hall lights. Red cat against
// blue duck, one return a second. On the last return the ball clips
// the underside of the score stand and the numbered leaves kick up.
// Solid poster colours, hard-edged scoreboard and floor. The action
// follows continuous arcs, with the eyes tracking the ball.
import { TAU, sin, cos, progress, ease, lerp, rand } from '../js/kit.js';

const base = 0x101938, wall = 0x1a4664, court = 0x167c88;
const red = 0xe23c49, blue = 0x214eb2, cream = 0xfff1c7;
const white = 0xfffdfa, sun = 0xffcf38, ice = 0x82d9da, aa = {aa:true};

// Team jersey numbers. Broad serifs and square counters read across
// the room even while the score cards are rocking on their wires.
const jerseys = [
  ['011110','110011','110011','110011','110011','110011','011110'],
  ['001100','011100','001100','001100','001100','001100','111111'],
  ['011110','110011','000011','001110','011000','110000','111111'],
  ['111110','000011','000011','001110','000011','000011','111110'],
  ['110011','110011','110011','111111','000011','000011','000011'],
  ['111111','110000','110000','111110','000011','110011','011110'],
  ['011110','110000','110000','111110','110011','110011','011110'],
  ['111111','110011','000011','000110','001100','001100','001100'],
  ['011110','110011','110011','011110','110011','110011','011110'],
  ['011110','110011','110011','011111','000011','000011','011110'],
];
function score(g,x,word,c,open) {
  g.fillRoundRect(x,4,34,27,2,base);
  const h = Math.round(26*open);
  if (h>0) {
    g.fillRoundRect(x,4,34,h,2,c);
    g.hline(x+1,4,32,white,{a:.44});
    for (let i=0;i<2;i++) {
      const glyph = jerseys[word[i]];
      for (let row=0; row<7; row++) {
        const y = Math.round((3+3*row)*open);
        const next = Math.round((6+3*row)*open);
        for (let col=0; col<6; col++) if (glyph[row][col]==='1')
          g.fillRect(x+3+16*i+2*col,4+y,2,next-y,white);
      }
    }
    g.hline(x+1,4+h,32,cream,{a:.65});
  }
  for (const i of [6,25]) {
    g.fillRect(x+i,1,3,5,base);
    g.vline(x+i+1,2,3,white);
  }
}

function hall(g,t) {
  g.clear(base);
  g.fillRect(0,0,160,61,wall);
  for (let i=0;i<9;i++) g.vline(10+i*18,0,48,base,{a:.35});
  for (const x of [20,140]) {
    g.fillPolygon([[x-4,3],[x+4,3],[x+27,53],[x-27,53]],0x7dbebe,{a:.24});
    for (const d of [-6,0,6]) {
      g.fillRect(x+d-2,1,5,4,base);
      g.fillRect(x+d-1,2,3,2,cream);
    }
  }
  for (let i=0;i<32;i++) {
    const x = 5*i;
    const y = 56 - rand(i,5)*7 - 1.5*sin(t*TAU/2+i);
    g.fillCircle(x,y,2.3,0x203757).fillRect(x-2,y+2,5,6,i%3===0 ? 0x44a4b1 : base);
  }
  g.fillRect(0,59,160,21,0x2a335c);
  g.hline(0,59,160,0x68bdb9);
  g.fillRoundRect(40,-4,80,37,4,base);
  g.hline(43,32,74,0x4581a2);
  for (const y of [14,20]) g.fillCircle(80,y,1.5,cream);
}

// Both athletes use the same local court coordinates. At the instant
// of contact the paddle is vertical, then follows through to the net.
function athlete(g,cat,t,ball,celebrate) {
  const side = cat ? 1 : -1;
  const X = (u) => cat ? u : 160-u;
  const phase = (t+(cat ? 1 : 0))%2-1;
  const p = progress(phase,-.2,.2);
  const swing = sin(TAU*(p-.5)) * 3.5;
  const crouch = 1.7*cos(phase*TAU/2);
  const y = 34+crouch-6*celebrate;
  const x = X(14+1.3*cos(phase*TAU/2)+.46*swing);
  const jersey = cat ? red : blue, fur = cat ? 0xf99a41 : cream;
  g.fillEllipse(X(14),74,14,2.2,base,{a:.54});
  // Shoes and jersey.
  for (const i of [-1,1]) {
    const footX = X(14+i*7);
    g.thickLine(x+i*4,y+23,footX,70-6*celebrate,5,base,aa);
    g.thickLine(footX,71-6*celebrate,footX+side*4,71-6*celebrate,4,white,aa);
    g.hline(footX-2,73-6*celebrate,6,jersey);
  }
  g.fillRoundRect(x-9,y+7,19,23,5,base,aa);
  g.fillRoundRect(x-10,y+6,20,19,4,jersey,aa);
  g.fillRect(x-9,y+20,18,2,cream);
  g.thickLine(x-side*7,y+11,x-side*11,y+17+cos(phase*TAU),4,fur,aa);

  if (cat) {
    for (const s of [-1,1]) {
      const a = x+s*8;
      g.fillPolygon([[a-4,y-4],[a+4,y-4],[a+s*2,y-16]],fur,aa);
      g.fillPolygon([[a-2,y-6],[a+2,y-6],[a+s*2,y-12]],0xcf5940,aa);
    }
  } else {
    g.thickLine(x,y-9,x+3,y-14,3,fur,aa);
    g.thickLine(x+1,y-8,x+7,y-12,2,fur,aa);
  }
  g.fillEllipse(x,y,12,11,fur,aa);
  g.fillEllipse(x+side*3,y+5,7,5,white,aa);
  g.fillRoundRect(x-11,y-7,22,4,1.5,jersey);
  g.hline(x-9,y-6,19,cream);
  for (const dx of [-1,7]) {
    const ex = x+side*dx;
    g.fillCircle(ex,y+1,2.1,base,aa);
    g.fillCircle(ex+side*.4,y+.3+.6*(ball-43)/13,.7,white,aa);
  }
  if (cat) {
    g.fillPolygon([[x+1,y+3],[x+5,y+3],[x+3,y+5]],base);
    g.line(x+1,y+6,x+3,y+5,base).line(x+3,y+5,x+5,y+6,base);
    for (const i of [3,6]) g.hline(x-10,y+i,6,0xcb6438);
  } else {
    g.fillEllipse(x-6,y+5,7,2.5,0xff982e,aa);
    g.hline(x-12,y+5,10,0xc85b29);
  }

  const batX = X(27.3+swing), batY = 45-3*sin(phase*TAU)-4*celebrate;
  const a = side*swing*.13, dx = sin(a), dy = -cos(a);
  const hx = batX-10*dx, hy = batY-10*dy;
  g.thickLine(hx,hy,batX,batY,2.8,cream,aa);
  for (const j of [1,0]) {
    const x1 = batX+j*side;
    g.thickLine(x1-5*dx,batY-5*dy,x1+5*dx,batY+5*dy,6,j ? cream : cat ? base : red,aa);
  }
  g.thickLine(x+side*6,y+13,hx,hy,5,fur,aa);
  g.fillCircle(hx,hy,3.3,fur,aa);
}

function table(g) {
  g.fillRect(41,58,5,16,base).fillRect(114,58,5,16,base);
  g.fillRect(39,73,9,2,0x637daa).fillRect(112,73,9,2,0x637daa);
  g.line(45,72,60,62,0x7894bf).line(114,72,99,62,0x7894bf);
  g.fillPolygon([[41,55],[119,55],[126,61],[34,61]],court);
  g.hline(41,55,78,ice).hline(35,61,90,white);
  g.line(41,55,34,61,white).line(119,55,126,61,white);
  g.fillRect(34,62,92,4,base);
  g.hline(36,63,42,red).hline(82,63,42,blue);
  g.fillRect(78,46,4,18,base).vline(79,47,16,ice).hline(77,46,6,white);
}

function flight(t) {
  const s = (t+60)%60, u = s%1;
  const x = 34+92*u;
  let y;
  if (s>=59) y = 45-4*10*u*(1-u);
  else if (u<.73) {
    const d = u/.73;
    y = lerp(45,53,d)-4*13*d*(1-d);
  } else {
    const d = (u-.73)/.27;
    y = lerp(53,45,d)-4*3*d*(1-d);
  }
  return [(s|0)%2 ? 160-x : x, y];
}

export default {
  name: 'Match Point',
  blurb: 'Red plays the hours, blue the minutes. The cat and duck return the ball once a second. A high lob hits the score stand on the last rally.',
  fps: 60,
  frame(g,{fields:f,lcd,night}) {
    lcd.backlight(1-.64*night);
    const s = f.sec;
    const dt = s<30 ? s : s-60;
    const hour = dt<0 ? f.m===59 : f.m===0;
    const open = dt < 0 ? ease.inOutQuad(progress(-dt,.04,.5)) : ease.outBounce(progress(dt,.03,.76));
    hall(g,s);
    score(g,43,f.hh,red,hour ? open : 1);
    score(g,83,f.mm,blue,open);
    const [x,y] = flight(s);
    if (hour && dt>-.5 && dt<2.5) {
      const u = (dt+.5)/3;
      for (let i=0;i<36;i++) {
        const px = 80+(rand(i,1)-.5)*176*sin(u*2);
        const py = 29-rand(i,2)*48*sin(u*Math.PI)+60*u*u;
        if (py>32 || px<41 || px>119 || (dt>-.17 && dt<.2))
          g.fillRect(px,py,2,2,[sun,cream,red,blue][i%4]);
      }
    }
    const hop = hour ? sin(Math.PI*progress(dt,.08,1.08)) : 0;
    athlete(g,true,s,y,hop);
    athlete(g,false,s,y,hop);
    table(g);
    const flash = Math.max(0,1-Math.abs(dt+.5)*6);
    if (flash) for (let i=0;i<10;i++) {
      const a = TAU*i/10;
      g.line(80+4*sin(a),35+4*cos(a),80+(4+7*flash)*sin(a),35+(4+7*flash)*cos(a),sun);
    }
    for (let i=4;i>0;i--) g.fillCircle(...flight(s-.018*i),1.8,sun,{a:.55-.1*i,aa:true});
    g.fillCircle(x,y,2.6,sun,aa).fillCircle(x-.5,y-.5,1.5,cream,aa);
  },
};
