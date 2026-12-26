// Look twice at the passion fruit. Long crimson hand for minutes,
// short indigo for hours. A green pip travels the peel once a minute.
// Two toucans want a bite. The near bird pecks at the top of every
// minute, both join in at the hour. Each head, lower mandible and
// foot moves about a different pivot so their perches stay planted.
import { sin, cos, TAU, mix, ease, progress, lerp, rand } from '../js/kit.js';

const ink = 0x151936, leaf = 0x124546, shadow = 0x193e4c, aa = {aa:true};
const papaya = 0xff8935, yellow = 0xffcf49, cream = 0xfff1bc, coral = 0xe33933;

function jungle(g,t,shade) {
  g.clear(mix(0x49b9aa,0x305781,shade));
  // Foliage cut like a paper garland, with veins in a second ink.
  for (let i=0; i<16; i++) {
    const x = 8+20*(i%8) + 8*rand(i,7);
    const y = i<8 ? -4 : 84;
    const u = x+19*sin(i*4)+3*sin(t*TAU/6+i);
    const v = y + (i<8?1:-1)*(18+15*rand(i,1));
    const c = i%3===0 ? 0x1c7e71 : 0x258e79;
    g.fillPolygon([[x-8,y],[x+8,y],[(x+u)/2+9,(v+y)/2],[u,v],[(x+u)/2-8,(v+y)/2]],mix(c,shadow,shade*.65));
    g.fillPolygon([[x,y],[x+8,y],[(x+u)/2+9,(v+y)/2],[u,v]],leaf,{a:.38});
    g.line(x,y,u,v,leaf);
    for (const j of [1,2]) {
      const ax=lerp(x,u,.23*j), ay=lerp(y,v,.23*j);
      g.line(ax,ay,ax+5,ay-3,leaf);
      g.line(ax,ay,ax-4,ay-3,leaf);
    }
  }
  for (const sx of [1,-1]) {
    const x = sx===1 ? 0 : 160;
    const bx = x + sx*(30 + 2*sin(t*TAU/6+sx));
    g.line(x+sx*23,-2,bx,10,ink);
    for (let i=0;i<4;i++) {
      const dx=bx+sx*3*sin(i*1.8),dy=7+2.2*i;
      g.fillCircle(dx,dy,2.2,i%2===0 ? coral : papaya,aa);
      g.pixel(dx,dy-1,cream);
    }
    g.thickLine(x,73,x+sx*55,63,6,ink);
    g.thickLine(x,71,x+sx*55,61,1.5,leaf);
    g.fillPolygon([[x,22],[x+sx*13,34],[x+sx*8,32],[x+sx*18,56],[x,66]],leaf);
  }
}

function dial(g,f,t) {
  const x = 80, y = 40;
  const point = (a,r) => [x+r*sin(a),y-r*cos(a)];
  g.fillCircle(x,y,39,0x27542d,aa);
  g.fillCircle(x,y,37.5,0xc3d62c,aa);
  g.fillCircle(x,y,36,cream,aa);
  g.fillCircle(x,y,34.2,yellow,aa);
  for (let i=0;i<12;i++) {
    const a = i*TAU/12;
    const b = a+TAU/24;
    g.thickLine(...point(b,28),...point(b,33),1.15,0xffeb7d,aa);
    g.thickLine(...point(a,27),...point(a,30),i%3===0 ? 4.1:2.9,ink,aa);
    g.fillCircle(...point(a-.024,28.7),.66,cream,aa);
  }
  for (let i=0; i<60; i++) if (i%5!==0) g.fillCircle(...point(i*TAU/60,32),.67,0xa35214,aa);
  for (let i=0; i<19; i++) {
    const a = i*TAU/19;
    g.fillCircle(...point(a,22+2*sin(i*1.99)),.9,0xf5ae21,aa);
  }
  g.fillCircle(x,y,10,0xffdf64,aa);
  const ha = (f.h12+(f.m+f.sec/60)/60)*TAU/12, ma = (f.m+f.sec/60)*TAU/60;
  // The hour leaf projects on both sides when the hands coincide.
  g.fillPolygon([point(ha,19),point(ha+.48,9),point(ha+Math.PI,5),point(ha-.48,9)],ink,aa);
  g.thickLine(x,y,...point(ha,18),3.7,ink,aa);
  g.thickLine(...point(ma,-6),...point(ma,25),3,coral,aa);
  g.fillCircle(x,y,3.9,ink,aa).fillCircle(x,y,1.7,cream,aa);
  const sa=t*TAU/60;
  g.fillCircle(...point(sa,35.5),3.1,0x244328,aa);
  g.fillCircle(...point(sa,35.5),1.9,0x9bda1c,aa);
}

function toucan(g,side,t,bite) {
  const X = side>0 ? 0 : 160;
  const p = (x,y) => [X+side*x,y];
  const dx = 4*bite+1.1*sin(TAU*t/8+side);
  const dy = 6*bite+1.2*sin(TAU*t/4+side);
  const wings = 0x293a64;
  // Legs and tail. The claws go over the branch.
  g.fillPolygon([p(13,48),p(21,59),p(6,83),p(-8,85)],ink,aa);
  for (const x of [14,24]) {
    g.thickLine(...p(x,58),...p(x,69-x*.15),2.6,0x588ab0,aa);
    for (const j of [-2,1]) g.thickLine(...p(x+j,69-x*.15),...p(x+j+2,73-x*.15),1.9,0x87c9cd,aa);
  }
  // Full white throat, dark crest and the scallop of blue flight feathers.
  g.fillEllipse(...p(17+dx*.5,46+dy*.5),14.6,19,ink,aa);
  g.fillEllipse(...p(23+dx*.64,41+dy*.6),9.7,14.8,cream,aa);
  g.fillEllipse(...p(11+dx*.4,48+dy*.6),8,13,wings,aa);
  for (let j=0;j<3;j++) g.thickLine(...p(9+3*j,47+dy*.5),...p(5+3*j,56+dy*.5),1.8,0x426290,aa);
  g.fillEllipse(...p(23,59+dy*.35),5.7,2.2,coral,aa);
  const q = (x,y) => p(x+dx,y+dy);
  g.fillCircle(...q(17,28),13.2,ink,aa);
  g.fillEllipse(...q(20.5,32),10,8,cream,aa);
  // The beak has a separate lower jaw. Its hook clears the dial marks.
  const gap = 1.3+2*(1-cos(TAU*t/4)) + 2*bite;
  g.fillPolygon([q(24,29),q(40,30+gap),q(34,34+gap*.6),q(25,35)],ink,aa);
  g.fillPolygon([q(25,29),q(38,30+gap),q(34,33+gap*.6),q(26,34)],papaya,aa);
  g.fillPolygon([q(23,23),q(30,18),q(37,19),q(43,23),q(44,31),q(40,29),q(24,30)],ink,aa);
  g.fillPolygon([q(24,23),q(30,19),q(37,20),q(42,24),q(42,29),q(37,28),q(25,29)],yellow,aa);
  g.fillPolygon([q(33,19),q(37,20),q(42,24),q(42,29),q(36,28)],papaya,aa);
  g.fillPolygon([q(39,21),q(43,24),q(44,31),q(40,29)],coral,aa);
  g.thickLine(...q(29,21),...q(34,20.5),1.2,cream,aa);
  // Tiny turquoise orbital skin and a blink.
  g.fillCircle(...q(17.5,25),6,0x3aafa8,aa);
  g.fillCircle(...q(17.5,25),4.6,cream,aa);
  if ((t+side+60)%6 < .17 || bite>.9) {
    g.thickLine(...q(15,25),...q(21,25),1.7,ink,aa);
  } else {
    g.fillCircle(...q(19,25+sin(t*TAU/12)),3.2,ink,aa);
    g.fillCircle(...q(20,24+sin(t*TAU/12)),1,cream,aa);
  }
}

export default {
  name: 'Passion Fruit',
  blurb: 'The fruit has indigo hour and red minute hands. A green pip circles the rind once a minute. The toucans take turns pecking the fruit and share a bite on the hour.',
  fps: 60,
  frame(g,{fields:f,lcd,night}) {
    lcd.backlight(1-.65*night);
    const t=(f.m%2)*60+f.sec;
    const delta = f.sec<30 ? f.sec : f.sec-60;
    const m = f.m+(delta<0?1:0);
    jungle(g,t,night);
    dial(g,f,f.sec);
    for (const s of [-1,1]) {
      const peck = m%60===0 || (m%2===0)===(s===1);
      const bite = peck ? ease.inOutQuad(1-progress(Math.abs(delta),.025,.47)) : 0;
      toucan(g,s,t,bite);
      if (!peck || delta<0 || delta>1.05) continue;
      for (let i=0;i<6;i++) {
        const u=progress(delta,0,1.05);
        const x=80-s*(34+rand(i,3)*23*u);
        const y=35+32*u*u-(20+68*rand(i,4))*u*(1-u);
        g.fillCircle(x,y,lerp(1.8,.25,u),i%2?cream:yellow,aa);
      }
    }
  },
};
