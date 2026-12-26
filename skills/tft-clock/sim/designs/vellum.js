// An herbarium under a window. Fern-green cloth, old ivory and a little
// carmine make room for the much brighter pigments of the pressed flowers.
// The four plates and the title leaf are immutable artwork. These functions
// make them lazily, equivalent to packed RGB565 illustrations in flash.
import { Gfx, TAU, sin, cos, rand, mix, lerp, progress, ease } from '../js/kit.js';

const AA = {aa:true};
const PINE=0x123631, GILT=0xd8a64d, GOLD=0xffdf83, SEPIA=0x815838;
const INK=0x142f30, RUBY=0x981f34, IVORY=0xfff3d6;
const gliss=(t,a,b)=>ease.inOutQuad(progress(t,a,b));
const paper=[];

// Pairs are corners. A following quartet gives a quadratic control and end.
function shape(g, ink, path, a=1) {
  const pts=[path[0]];
  for(let i=1; i<path.length; i++) {
    const p=path[i];
    if(p.length===2) { pts.push(p); continue; }
    const [x,y]=pts[pts.length-1];
    for(let j=1; j<=6; j++) {
      const u=j/6, v=1-u;
      pts.push([x*v*v+2*v*u*p[0]+u*u*p[2],y*v*v+2*v*u*p[1]+u*u*p[3]]);
    }
  }
  g.fillPolygon(pts,ink,{aa:true,a});
}

// Old-style plate numbers. A broad pen with oval counters, hairlines and
// ink drops where the engraver would have turned the burin.
const figures=[];
function figure(n) {
  if(figures[n]) return figures[n];
  const m=new Gfx(22,32), W=0xffffff;
  const dot=(x,y,r=2.45)=>m.fillCircle(x,y,r,W,AA);
  const draw=(p,ink=W)=>shape(m,ink,p);
  const oval=(x,y,w,h,c=W)=>m.fillEllipse(x,y,w,h,c,AA);
  switch(n) {
    case 0:
      oval(11,16,10.25,15.3);
      draw([[11.1,2.6],[16,2.6,16,16],[16,29.3,10.8,29.3],[6,29.3,6,16],[6,2.6,11.1,2.6]],0);
      break;
    case 1:
      draw([[2,6],[9,4.4,13,.6],[14,.8],[14,25],[14,28.9,20,29],[20,31],[2,31],[2,29],[8.5,28.9,8.5,25],[8.5,6.2],[2,8]]);
      break;
    case 2:
      draw([[2,10],[.5,3,8,.9],[17,-1,20.3,6.4],[22.4,13,13.7,18.2],
        [8.6,21.4,5.8,25.9],[14,25.9],[18.6,26,19.8,21.7],[21.4,22],[19.6,31],[1,31],[1.2,28],
        [4,23.3,8.6,18.6],[15.5,12,14.7,7.2],[14,2,9.6,2.7],[5.2,3,4.7,6.5],[5.9,10]]);
      dot(4.5,9.6,2.65);
      break;
    case 3:
      draw([[2.6,7],[3,1,10.6,.7],[20.6,0,20,8],[19.5,13.8,13.6,14.8],[21.8,16,20.9,23],
        [20,31.4,9.5,31.3],[1.5,30.9,1.4,24],[5,24],[4.8,29.3,10.3,29.1],[15.2,29,15,22.3],
        [14.8,16,7,16.3],[7,13.9],[14.1,14.1,14.4,8.1],[14.7,2.9,10.4,2.7],[6.1,2.6,5.5,7]]);
      dot(4.9,7.5); dot(4,23.9,2.8); break;
    case 4:
      draw([[12.4,.9],[17,.9],[17,19.6],[21.6,19.6],[21.6,22.9],[17,22.9],[17,27.1],
        [17,29,20.5,29.2],[20.5,31],[7.8,31],[7.8,29.2],[12.2,29,12.2,27.1],[12.2,22.9],[.5,22.9],[.5,19.9]]);
      draw([[3.2,19.6],[12.2,5.8],[12.2,19.6]],0); break;
    case 5:
      draw([[4,1],[19.9,1],[18.5,5.9],[6,5.9],[5,13],[11,10,16.2,12.8],[21.6,15.6,20.6,22.1],
        [19.6,31.5,9.9,31.3],[1.6,31,1.4,24.4],[5.1,24.2],[5.3,29,10.5,29.1],[15,28.7,15,21.5],
        [15,14.4,9.2,14.4],[6,14.4,3.2,17.2],[1.9,16.7]]);
      dot(4,24.1,2.7); break;
    case 6:
    case 9: {
      const path=[[18.8,6.9],[18,.6,12.5,.7],[1.7,.7,.7,17.6],[-.1,31.2,11.1,31.3],
        [21,31,21,21],[21,12.3,12.6,12.1],[8.5,12,6.5,15],[7,2.7,12.7,2.7],[15.7,2.8,15.4,7]];
      const flip=n===9, x=flip ? 5.6 : 16.4, y=flip ? 25.4 : 6.6;
      draw(flip ? path.map(p=>p.map((v,i)=>(i%2 ? 32 : 22)-v)) : path);
      dot(x,y,2.65);
      oval(flip?11.2:10.8,flip?10.3:21.7,4.4,7.4,0);
      break;
    }
    case 7:
      draw([[2.4,.9],[21,.9],[20.5,3.8],[12.8,14.7,11.9,28.6],[11.5,31.6,8.5,31.3],
        [5.6,31,6.1,27.4],[7.4,17.7,17.3,5.8],[8.6,5.8],[4.3,5.6,2.4,11],[.7,10.7]]); break;
    case 8:
      oval(11,8.8,9.1,8.1); oval(11,22.2,10.3,9.1);
      oval(11,8,4.4,5.6,0); oval(11,23.2,5.3,6.1,0);
      draw([[2.9,11.9],[11.9,13.2],[19.8,17.4],[18,21.4],[8.8,17.3]]); break;
  }
  // Cache runs of equal coverage in the little ink mask. Row selection is
  // also the foreshortening when the translucent slip starts to lift.
  return figures[n]=Array.from({length:32},(_,y)=>{
    const row=[];
    for(let x=0; x<22;) {
      const value=m.buf[y*22+x]>>11, start=x++;
      while(x<22 && (m.buf[y*22+x]>>11)===value) x++;
      if(value) row.push([start,x-start,value/31]);
    }
    return row;
  });
}

function number(g, digits, x,y, ink, height=32) {
  if(height<3) return;
  for(let j=0; j<2; j++) {
    const glyph=figure(+digits[j]);
    for(let line=0; line<height; line++) {
      const row=glyph[Math.floor((line+.5)*32/height)];
      for(const [u,n,a] of row) g.hline(x+j*23+u,y+line,n,ink,{a:a*progress(height,2,10)});
    }
  }
}

// Each engraving has its own corolla. Asters are fringed, sun cups have
// pointed rays, field poppies crinkle and anemones overlap like scales.
const VARIETIES=[
  [14, 6, 0x283b88,0x5267bf,0x9ba5ff,0xf9bd48,0x274e4a,0x68916c],
  [19, 4.7,0xa04314,0xf18306,0xffcc31,0x532f22,0x345732,0xa2a943],
  [5, 16,0xa00e30,0xe33129,0xff7752,0x272435,0x175441,0x6e9554],
  [8, 10,0x672561,0xaf3977,0xf286a2,0xe9b74c,0x274248,0x578675],
];

function leaf(g, x,y, tx,ty, w, dark, light) {
  const dx=tx-x, dy=ty-y, length=Math.hypot(dx,dy);
  const pt=(u,v)=>[x+dx*u-dy*w*v/length, y+dy*u+dx*w*v/length];
  const mid=u=>.23*sin(u*TAU/2);
  for(const side of [-1,1]) {
    const edge=[pt(0,0)];
    for(let i=1; i<8; i++) {
      const u=i/8, reach=sin(u*TAU/2)*side*(1.25-.34*u);
      edge.push(pt(u,mid(u)+reach),pt(u-.021,mid(u)+reach*.72));
    }
    edge.push(pt(1,0),pt(.5,mid(.5)));
    g.fillPolygon(edge,side===1 ? dark : light,AA);
    for(let i=1; i<=6; i++) {
      const u=i/8;
      g.thickLine(...pt(u-.1,mid(u-.1)),...pt(u,mid(u)+sin(u*TAU/2)*side*.84),
        .65,side===1 ? light : dark,{aa:true,a:.78});
    }
  }
  g.stroke([pt(0,0),pt(.5,mid(.5)),pt(1,0)],.78,GOLD,{aa:true,a:.67});
}

function corolla(g,k,x,y,r) {
  const [count,width,shade,main,pink,heart]=VARIETIES[k];
  const s=r/23;
  g.fillEllipse(x+1.8,y+2,r*.91,r*.84,SEPIA,{aa:true,a:.18});
  for(let i=0; i<count; i++) {
    const angle=(i+.38)*TAU/count+k*.31;
    const length=r*(.87 + .2*rand(k+64,i));
    const w=s*width*(.86+.29*rand(i,k+5));
    const dx=cos(angle), dy=sin(angle);
    const at=(u,v)=>[x+length*dx*u-w*dy*v,y+length*dy*u+w*dx*v];
    const p=[
      [[.07,0],[.45,-.75],[.86,-.87],[1,-.56],[.9,-.34],[1.13,-.07],[.91,.05],[1.05,.52],[.87,.48],[.91,.83],[.58,.94]],
      [[.08,0],[.35,-.84],[.72,-1],[.92,-.64],[1.13,.19],[.91,.68],[.42,.88]],
      [[.05,.07],[.28,-.84],[.61,-1.05],[.73,-.88],[.88,-.76],[.96,-.55],[.95,-.3],[1.05,-.12],[.99,.18],[1.01,.41],[.85,.52],[.84,.79],[.58,.95],[.34,.8]],
      [[.03,0],[.24,-.84],[.61,-.98],[.94,-.61],[1,-.24],[.9,.04],[1.02,.32],[.87,.78],[.61,.98],[.26,.78]],
    ][k];
    g.fillPolygon(p.map(([u,v])=>at(u,v)),mix(main,shade,.48*rand(i,16)),AA);
    g.fillPolygon([at(.04,0),at(.57,-.76),at(.38,-.15),at(.82,.1),at(.42,.18),at(.54,.52),at(.27,.45)],
      shade,{aa:true,a:.76});
    for(let j=-2; j<=2; j++) {
      const a=j*.3, b=.73+.2*rand(i,j,k);
      g.thickLine(...at(.3,.25*a), ...at(b,a+.06), (j===-2?1.4:.8)*s,
        j===1?shade:pink,{aa:true,a:j===-2?.92:.65});
    }
    if(k===2) g.fillPolygon([at(.08,0),at(.44,-.22),at(.48,.02),at(.35,.41)],0x42172e,AA);
  }
  g.fillCircle(x,y,s*6.5,heart,AA);
  for(let j=0; j<18; j++) {
    const a=j*TAU/18, d=(6.6+2.1*rand(1,j))*s, px=x+cos(a)*d, py=y+sin(a)*d;
    g.thickLine(x,y,px,py,.72,k===2 ? INK : GILT,AA);
    g.fillCircle(px,py,.73*s,GOLD,AA);
  }
  g.fillCircle(x,y,3.7*s,k===2?0x9e994c:shade,AA);
  for(let j=0;j<8;j++) {
    const a=j*TAU/8;
    g.thickLine(x,y,x+s*3.1*cos(a),y+s*3.1*sin(a),.78,k===2?PINE:GOLD,AA);
  }
}

function pod(g,x,y,shade,main) {
  shape(g,shade,[[x,y],[x-5,y-5,x-4,y-10],[x-3,y-15,x+1,y-15],[x+5,y-14,x+4,y-6],[x+3,y-2,x,y]]);
  shape(g,main,[[x,y-1],[x-4,y-10,x+1,y-14],[x+5,y-9,x,y-1]]);
  g.stroke([[x,y-14],[x-1,y-9],[x,y]],.8,GOLD,{aa:true,a:.72});
}

function plate(k) {
  if(paper[k]) return paper[k];
  const g=new Gfx(160,80);
  const [,,shade,main,,,dark,light]=VARIETIES[k];
  g.gradient(0,0,160,80,[[0,0x927441],[.075,0xf1d897],[.35,IVORY],[.63,0xf7e6b5],[.96,0xd3b57e],[1,SEPIA]],{angle:5});
  for(let i=0; i<920; i++) g.pixel(160*rand(i,44),80*rand(i,14),i%3?SEPIA:IVORY,{a:.11});
  for(let i=0; i<37; i++) {
    const x=15+rand(i,k,3)*140,y=80*rand(i,k,4);
    g.thickLine(x,y,x+3,y-.7,.69,SEPIA,{aa:true,a:.13});
  }
  // Binding and gilt rules. Three staggered deckled leaves at the fore edge.
  g.fillRect(0,0,6,80,PINE).vline(2,0,80,GILT).vline(7,0,80,SEPIA);
  for(let y=3; y<80; y+=10) g.vline(4,y,4,GOLD);
  for(let y=0;y<80;y++) {
    for(let j=0;j<3;j++) {
      const x=154+2*j+Math.floor(.22+rand(y,j));
      g.pixel(x,y,SEPIA,{a:.67}).pixel(x+1,y,IVORY);
    }
  }
  g.vline(11,0,80,GILT).vline(151,0,80,SEPIA,{a:.4});
  g.hline(15,6,38,SEPIA).hline(15,43,38,SEPIA);
  for (let j=0;j<2;j++) {
    const y=j?43:6;
    g.fillPolygon([[29,y+.5],[34,y-1.5],[39,y+.5],[34,y+2.5]],RUBY,AA);
  }
  // The specimen is fixed by strips of translucent tape.
  const mainStem=[[30,81],[53,66],[67,56],[74,47],[81,27]];
  const sideStem=[[57,63],[75,57],[95,47],[107,36],[120,28],[129,24],[134,24]];
  for(const line of [mainStem,sideStem]) {
    g.stroke(line,2.7,dark,AA);
    g.stroke(line.map(([x,y])=>[x,y-.55]),.92,light,AA);
  }
  leaf(g,56,64,16,51,[4.4,6,6.6,8.5][k],dark,light);
  leaf(g,61,61,56,46,[2.9,3.7,4,5.3][k],dark,light);
  leaf(g,69,54,93,73,[4.1,6,7,8][k],dark,light);
  leaf(g,81,54,103,58,5.2,dark,light);
  leaf(g,42,72,64,77,4,dark,light);
  leaf(g,130,24,147,14,3.7,dark,light);
  pod(g,128,25,dark,light);
  g.fillPolygon([[32,68],[36,65],[45,76],[41,79]],0xeec77a,{a:.73,aa:true});
  corolla(g,k,81.2,26,21.5);
  // A few detached seeds below the label.
  for(const [x,y] of [[17,67],[20,64],[24,68]]) {
    g.fillEllipse(x,y,1.2,1.7,SEPIA,AA);
    g.pixel(x-1,y-1,GOLD);
  }
  // Sectioned ovary under the minute annotation.
  g.ring(126,54,16.4,17.2,SEPIA,AA).ring(126,54,12.8,14.2,dark,AA);
  for(let i=0;i<5;i++){
    const a=i*TAU/5;
    const pt=(r,da=0)=>[126+r*sin(a+da),54-r*cos(a+da)];
    g.stroke([pt(1),pt(6,-.36),pt(12),pt(6,.36),pt(1)],1,shade,AA);
    for(const side of [-1,1]) g.fillCircle(...pt(8,side*.24),1.4,main,AA);
  }
  for(let i=0;i<10;i++) g.vline(101+5*i,7,i%3===0?5:2,SEPIA,{a:.68});
  g.hline(101,6,46,SEPIA,{a:.68});
  return paper[k]=g;
}

// The second number is printed on a translucent guard. The bottom folds
// back about an oblique crease, showing the cross-section underneath.
// Reflect each column independently so the moving corner is a triangle.
function guard(g, mm, t, lift) {
  const wind=sin(TAU*t/4)+.6*sin(TAU*t/6);
  const b=78+wind-99*lift*lift;
  const crease=x=>b-(x-124)*(.145+lift*.14);
  const head=x=>29-(x-96)*.067;
  const tail=77;
  const height=Math.min(32,Math.floor(2*crease(149)-tail-34));
  for(let x=152;x>=98;x--) {
    const c=crease(x), top=head(x), low=Math.min(c,tail);
    if(low>top) {
      const y=Math.round(top), h=Math.round(low)-y;
      g.vline(x-1,y+2,h,SEPIA,{a:.39});
      g.vline(x,y,h,0xfff4dc,{a:.84});
      g.pixel(x,y,0xfff9de);
      if(x===98) g.vline(x,y,h,0xfffaef);
    }
  }
  if(height>=3) {
    const a=progress(height,4,25);
    g.hline(101,31,47,RUBY,{a:.58*a});
    g.fillCircle(124.5,31.5,1.4,RUBY,{aa:true,a});
    number(g,mm,102,34,RUBY,height);
    if(height===32) {
      for(let i=0;i<9;i++) g.hline(102+5*i,69,3,SEPIA,{a:.47});
    }
  }
  for(let x=152;x>=98;x--) {
    const c=crease(x);
    if(c>=tail) continue;
    const first=Math.round(2*c-tail);
    const last=Math.round(Math.min(c,2*c-head(x)));
    if(last<0) continue;
    const h=last-first;
    g.vline(x-1,first+3,h+1,SEPIA,{a:.27});
    g.vline(x,first,h,0xf7dfa6,{a:.91});
    g.pixel(x,first,0xfff8d7).pixel(x,last,0x865830,{a:.82});
    for(let j=0; j<Math.min(6,h); j++) {
      g.pixel(x,last-j-1,j<2 ? SEPIA : IVORY,{a:j<2?.24:.57});
    }
    if(h>15) g.pixel(x,first+5,SEPIA,{a:.49});
    if(h>19) g.pixel(x,first+8,RUBY,{a:.3});
  }
}

function butterfly(g, t, depart, k) {
  const trail=[[0,82,29],[2.7,83,29],[4.4,98,13],[6.9,136,20],[8.5,130,13],
    [11,110,18.5],[12.8,89,18],[14.7,75,51],[16.7,43,59],[18.5,67,49],[20,82,29]];
  const u=t%20;
  let j=0;
  while(u>trail[j+1][0]) j++;
  const from=trail[j], to=trail[j+1], v=gliss(u,from[0],to[0]);
  const x=lerp(from[1],to[1],v)+1.85*sin(TAU*u/2.5)+28*depart;
  const y=lerp(from[2],to[2],v)+1.49*sin(TAU*u/2)-56*depart;
  const tilt=.51*sin(TAU*t/5)-.27;
  const beat=TAU*t*3+.8*sin(TAU*t/2);
  const flap=.78+.43*cos(beat);
  const wing=k===0 ? 0xffa212 : 0x3ae2d0;
  for(const shadow of [true,false]) {
    for(const side of [-1,1]) {
      const pos=(a,b)=>[x+a*side*flap*cos(tilt)-b*1.12*sin(tilt)+(shadow?3:0),
        y+b*1.12*cos(tilt)+side*a*flap*sin(tilt)-a*(1-flap)*.19+(shadow?5:0)];
      const contour=[[0,1],[3,-5],[10,-8],[9,-3],[6,0],[7,3],[5,6],[2,5]];
      g.fillPolygon(contour.map(p=>pos(...p)),INK,{aa:true,a:shadow?.22:1});
      if(shadow) continue;
      g.fillPolygon([[.5,0],[3,-4],[8,-6],[6,-2],[3,0]].map(p=>pos(...p)),wing,AA);
      g.fillPolygon([[1,1],[5,1],[4,4],[2,4]].map(p=>pos(...p)),GILT,AA);
      g.fillCircle(...pos(8,-5),.88,IVORY,AA);
      g.thickLine(...pos(0,-1),...pos(2,-6),.6,INK,AA);
    }
  }
  g.thickLine(x-sin(tilt)*5,y+cos(tilt)*5,x+sin(tilt)*3.4,y-cos(tilt)*3.4,1.9,INK,AA);
}

// Hand-cut small capitals on the title leaf. This leaf passes entirely
// over one plate before it exposes another at the hour, even at midnight.
function title() {
  if(paper[4]) return paper[4];
  const g=new Gfx(194,80);
  g.gradient(0,0,194,80,[0x091b1c,0x30644c,0x103e36,0x0c302f,0x1c4b3c,0x2e5d4b,0x081f21],{angle:0});
  for(let i=0;i<980;i++) g.pixel(rand(i)*194,rand(i,5)*80,i%2?INK:GOLD,{a:.11});
  g.rect(9,4,176,72,GILT).rect(12,7,170,66,0x92743e);
  for(const side of [-1,1]) {
    for(const sign of [-1,1]) {
      const X=u=>97+side*u, Y=v=>40+sign*v;
      g.stroke([[X(78),Y(6)],[X(66),Y(22)],[X(39),Y(26)],[X(5),Y(26)]],1,GILT,AA);
      for(let i=0;i<5;i++) {
        const a=14+10*i;
        shape(g,GILT,[[X(a),Y(26)],[X(a+4),Y(16),X(a+10),Y(17)],[X(a+7),Y(24),X(a),Y(26)]]);
        g.fillCircle(X(a+5),Y(29),1.5,GOLD,AA);
      }
    }
    for(let i=0;i<7;i++) {
      const a=i*TAU/7, x=97+side*70;
      g.thickLine(x,40,x+cos(a)*9,40+sin(a)*9,4,GILT,AA);
      g.thickLine(x,40,x+cos(a)*8,40+sin(a)*8,.8,PINE,AA);
    }
    g.fillCircle(97+side*70,40,2.7,GOLD,AA);
  }
  for(const y of [14,66]) g.fillPolygon([[92,y],[97,y-4],[102,y],[97,y+4]],GOLD,AA);
  const bar=(x,y,w,h)=>g.fillRect(x,y,w,h,GOLD);
  const stem=x=>{ bar(x-2,28,9,2);bar(x,28,4,24);bar(x-2,50,9,2); };
  stem(52); bar(56,28,10,2); bar(64,28,2,6); bar(56,39,7,2);bar(61,37,2,6);
  stem(71); bar(75,50,10,2); bar(83,45,2,7);
  g.fillEllipse(97,40,9.5,12.7,GOLD,AA).fillEllipse(97,40,5.2,10.8,PINE,AA);
  stem(111);
  shape(g,GOLD,[[114,28],[127,27,127,34.5],[127,41.5,114,41]]);
  shape(g,PINE,[[115,30],[123,29,123,34.5],[123,40,115,39]]);
  shape(g,GOLD,[[115,40],[120,39],[127,50],[129,52],[123,52]]);
  shape(g,GOLD,[[129,52],[138,27],[140,27],[149,52],[144,52],[137,33],[131,52]]);
  bar(133,43,11,2);bar(127,50,8,2);bar(141,50,10,2);
  return paper[4]=g;
}

function leafTurn(g,dt) {
  if(Math.abs(dt)>=2.24) return;
  // Slow to a stop when the gilt is centred, then let the new plate show.
  const q=progress(Math.abs(dt),.07,2.24);
  const left=Math.round(-17 - Math.sign(dt)*183*q*q*(3-2*q));
  for(let i=0;i<7;i++) {
    const a=(7-i)*.063;
    g.vline(left-1-i,0,80,INK,{a}).vline(left+194+i,0,80,INK,{a});
  }
  g.draw(title(),left,0);
  g.vline(left,0,80,GILT).vline(left+193,0,80,GOLD);
  g.gradient(left+2,0,8,80,[0x273d2f,0xe2e5b4,0x293828],{angle:0,a:.36});
  g.gradient(left+181,0,11,80,[0x15271a,0xefebce,0x25290d],{angle:0,a:.32});
}

export default {
  name: 'Flora',
  blurb: 'The herbarium plate gives the hour and a translucent slip gives the minute. The slip curls up to reveal a cross-section, and a gilded leaf brings a fresh specimen each hour.',
  fps: 30,
  frame(g,ctx) {
    const {h,m,sec,hh,mm}=ctx.fields;
    const t=h*3600+m*60+sec, dt=sec<30 ? sec : sec-60;
    const hour=m===(dt<0?59:0);
    const lift=hour ? 0 : 1-gliss(Math.abs(dt),0,1.04);
    const depart=hour ? 1-gliss(Math.abs(dt),1.48,2.74) : 0;
    const k=h%4;
    ctx.lcd.backlight(.97-.7*ctx.night);
    g.draw(plate(k),0,0);
    // A swaying branch outside the window casts a quiet shadow on the page.
    const sway=7*sin(TAU*t/10)+3*sin(TAU*t/4);
    for (let i=0; i<5; i++) {
      const x=56+i*27+sway, y=78+6*sin(TAU*t/6+i);
      g.fillPolygon([[x-34,y+14],[x-21,y-6],[x+sway*.66,y-15],[x-8,y+1]],PINE,
        {aa:true,a:.077});
      g.fillPolygon([[x-24,y+7],[x-29,y-9],[x-28+sway*.22,y-21],[x-21,y-10]],PINE,
        {aa:true,a:.068});
    }
    number(g,hh,12,9,INK);
    guard(g,mm,t,lift);
    // Pollen drifts across both the plate and the luminous tissue.
    for(let i=0;i<16;i++) {
      const v=(t/(i%2 ? 12 : 20)+rand(i,14))%1;
      const x=62+80*rand(i,17)+7*sin(TAU*v+i);
      const y=84-v*88;
      g.fillCircle(x,y,.55+.53*rand(i,20),i%3?GOLD:SEPIA,{aa:true,a:.74});
    }
    if(depart<1) butterfly(g,t,depart,k);
    if(ctx.night>0) g.fillRect(0,0,160,80,0x945f52,{a:.13*ctx.night});
    if(hour) leafTurn(g,dt);
  },
};
