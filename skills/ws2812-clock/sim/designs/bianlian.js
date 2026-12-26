// A small theatrical portrait, inspired by Sichuan face changing. The eyes
// follow the second round the house. Every minute a fan rises under them
// and a new painted mask is revealed. At the hour the fan reaches the crown.
// A thin diffuser softens the 64x64 cuts into continuous bands of paint.
import { canvas, clock, palette } from './_lightbox.js';
import { smoothstep as s, mix, clamp, TAU } from '../js/kit.js';

const { sin, cos, abs, atan2, hypot, PI } = Math;
const [black, ink, white, red, rust, apricot, gold, jade, blue, indigo, pink, claret] =
  palette('02030a','10102a','fff6dc','f42e34','a7102a','f28e42','ffda76',
          '16ced0','1653ce','1a237f','ff588f','742265');

// Hand-cut lacquer insets. Horizontal cuts terminal in a small diamond,
// the four has a high crossbar and the seven sweeps in below the flag.
const cuts=[
  [[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0]],
  [[1,3,4.5,0,4.5,12],[1,12,8,12]],
  [[0,2,2,0,6,0,8,2,8,4.5,0,11,0,12,8,12]],
  [[0,1,2,0,6,0,8,1.7,8,3.9,6,6,3,6,6,6,8,8,8,10,6,12,1,12,0,11]],
  [[6.5,12,6.5,0,0,7.5,0,8.2,9,8.2]],
  [[8,0,0,0,0,5.7,6,5.7,8,7.5,8,10,6,12,1,12,0,11]],
  [[7,0,4,0,0,4,0,10,2,12,6,12,8,10,8,7.7,6,5.7,3,5.7,0,7.5]],
  [[0,1.7,0,0,8,0,8,1.7,4,8,4,12]],
  [[2,6,0,4,0,2,2,0,6,0,8,2,8,4,6,6,2,6,0,8,0,10,2,12,6,12,8,10,8,8,6,6]],
  [[8,4.5,6,6.8,2,6.8,0,5,0,2,2,0,6,0,8,2,8,8,4,12,1,12]]
];

function inlay(g, n, y, xScale, col, center) {
  for(let k=0;k<2;k++) {
    const x=center+(k-.5)*13.5*xScale;
    for(const cut of cuts[k?n%10:Math.floor(n/10)]) {
      const points=cut.map((v,i)=>i%2 ? y+v : x+(v-4)*xScale);
      g.path(points,2.65,col);
      g.dot(points[0],points[1],1.55,col);
    }
  }
}

function silk(g, u, top) {
  // Inverse polar coordinates around the pin of the pleated fan. The ribs
  // open as it rises, hiding the old paint before its colour changes.
  if (u<=0) return;
  const cy=top ? 151-76*u : 132-49*u;
  const radius=top ? 84:49;
  const spread=.1+.82*u;
  for(let j=0;j<64;j++) for(let i=0;i<64;i++) {
    const dx=i-31.5, dy=cy-j;
    const theta=atan2(dx,dy), r=hypot(dx,dy);
    if(abs(theta)>spread || r>radius+.5) continue;
    const a=theta*9*PI/spread, fold=.5+.5*cos(a);
    const edge=radius-r;
    const rib=fold>.945, stripe=edge<3 || abs(edge-8-.8*sin(a*.5))<.7;
    const petal=abs(edge-15-2*cos(theta*19))<1.55;
    let colour=stripe ? gold : petal ? white : rib ? apricot : red;
    const v = petal ? .95 : .42 + .55*fold;
    g.pixel(i,j,black);
    g.pixel(i,j,colour,v*clamp(edge+.5));
  }
}

export default {
  name:'Quick Change',
  blurb:'The hour is set into a crown and the minutes into a painted chin. When the silk fan drops, a different face looks back. Once an hour the fan covers the whole stage.',
  layouts:['hub'], look:{ look:'opal', gap:.5 }, fps:60, brightness:.5, dither:true,
  frame(ctx) {
    const g=canvas(ctx), { m, h, s:second, phase, hour, t }=clock(ctx);
    const costumes=[[red,rust,gold],[blue,indigo,jade],[pink,claret,white],[jade,blue,gold]];
    const from=(m + (phase < 0 ? 0 : 3)) % 4;
    const [paint, shadow, trim] = costumes[from].map((c,i) =>
      mix(c, costumes[(from+1)%4][i], s(-.15,.15,phase)));
    const x=31.5+.54*sin(t*.76);
    const blink=1-.94*Math.max(0,cos(t*1.47))**60;
    const look=1.8*sin(second*TAU/60);
    const shift=.8*cos(t*.93);
    const big=abs(hour)<2;
    const rise = big ? s(.93,.04,abs(phase)) : s(.72,.04,abs(phase));
    const sideToSide=sin(t*1.7);

    // Brow, cheeks, and chin, painted from the outside in.
    g.oval(x,29,27.6,30,shadow);
    g.oval(x,33,25,28.8,paint);
    g.oval(x,51,17,12.8,ink);
    g.oval(x,11,19,12,ink);
    for(const k of [-1,1]) {
      const at=dx=>x+k*dx;
      // Scallops of the headdress.
      g.path([at(5),.7,at(16),.7,at(20),10,at(27),6,at(24),19,at(18),23],1.5,shadow);
      g.line(at(15),1,at(19),8,1.3,apricot);
      g.shape([at(12),21,at(25),13,at(28),20,at(20),29,at(15),28],shadow);
      g.curve(at(10),21,at(17),25+shift,at(25),15,2.6,trim);
      g.dot(at(22),8,3.7,shadow);
      g.dot(at(22),8,2.4,gold);
      g.dot(at(21.5),7.4,1.15,white);
      const sway=1.25*sideToSide*k;
      const sx=at(28+sway);
      g.line(at(27),12,sx,37,1.1,gold);
      for(let j=0;j<3;j++) g.dot(at(27+j*.32+sway*j/3),14+j*5,1.8,j%2 ? red : gold);
      g.oval(sx,39,1.9,7.4,red,1,-.1*sideToSide);
      g.dot(sx,32,2,gold);
      // Eye sockets carved from two sweeping bands.
      g.shape([at(2),33,at(8),26+shift,at(24),21+shift,at(22),31,at(15),38,at(7),37],black);
      g.curve(at(2),30,at(8),20+shift,at(24),21+shift,2.05,white);
      g.curve(at(5),31,at(14),26+shift,at(22),24,2.1,black);
      const eye=at(13.5), y=30+shift*.36;
      g.oval(eye,y,7.4,3.35*blink,white,1,-k*.28);
      g.oval(eye+look,y-k*look*.28,2.65,3.9*blink,black,1,-k*.28);
      if(blink>.55) g.dot(eye+look-.74,y-1,1,white);
      g.curve(at(4),33,at(15),42,at(22),32,1.8,trim);
      g.path([at(18),39,at(23),36,at(18),48,at(17),44,at(12),40,at(5),39],1.5,ink);
      g.curve(at(25),32,at(22),50,at(14),56,1.6,gold);
      g.curve(at(3),31,at(2),35,at(7),37,2,black);
      // The gold flame above the bridge stays still in a quick change.
      g.line(at(1),22,at(4),24,1.6,gold);
    }
    g.shape([x-4,19,x,23,x+4,19,x,28],gold);
    g.oval(x,37,3.7,2.1,ink);
    g.line(x-1.5,36,x+1.5,36,1.12,white);
    g.curve(x-8,39.7,x,42.4,x+8,39.7,1.7,black);
    inlay(g,h,5.8,1.09,gold,x);
    inlay(g,m,45.2,1,white,x);
    // At turnover the fan hides the changing numerals.
    silk(g,rise,big);
    g.show(.57);
  },
};
