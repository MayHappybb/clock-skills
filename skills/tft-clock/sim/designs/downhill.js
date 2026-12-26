// Apex Run. A chase camera keeps the rider framed against flat bands of
// sun, firs and white tarmac. The two banks of print trail out behind like
// a slipstream. Their baselines and the slashes on the board share a rake.
// Hard stripes on the bib, AA on the moving cut-paper silhouettes.
import { TAU, sin, cos, rand, lerp, mix, ease, progress } from '../js/kit.js';

const INK = 0x101934, BLUE = 0x274878, RED = 0xfc382b, WINE = 0xa42a40;
const GOLD = 0xffc733, PAPER = 0xfff3ce, SKY = 0x58d7d6;
const aa = { aa: true };
const frac = t => t - Math.floor(t);
const smooth = (v, a, b) => ease.inOutQuad(progress(v, a, b));

// Racing numbers cut from a 22 x 29 block. An angled entry, flat
// apex and open crossbar keep even the narrow 1 and the 4 distinctive.
const CUT = [
  [[0,5, 5,0, 22,0, 22,24, 17,29, 0,29], [7,7, 9,5, 15,5, 15,22, 13,24, 7,24]],
  [[1,7, 10,0, 18,0, 18,24, 22,24, 22,29, 1,29, 5,24, 10,24, 10,7, 1,12]],
  [[0,5, 5,0, 22,0, 22,13, 7,21, 7,23, 22,23, 22,29, 0,29, 0,18, 15,10, 15,6, 7,6, 7,9, 0,12]],
  [[0,0, 22,0, 22,11, 18,14, 22,16, 22,24, 17,29, 0,29, 0,20, 7,20, 7,23, 15,23, 15,17, 5,17, 9,12, 15,12, 15,6, 0,6]],
  [[0,5, 7,0, 7,15, 13,15, 13,0, 20,0, 20,15, 22,15, 22,21, 20,21, 20,29, 13,29, 13,21, 0,21]],
  [[0,0, 22,0, 22,6, 7,6, 7,11, 22,11, 22,24, 17,29, 0,29, 0,20, 7,20, 7,23, 15,23, 15,16, 0,16]],
  [[0,5, 5,0, 22,0, 17,6, 7,6, 7,11, 22,11, 22,24, 17,29, 0,29], [7,16, 15,16, 15,22, 13,24, 7,24]],
  [[0,0, 22,0, 22,8, 9,29, 0,29, 15,6, 6,6, 6,10, 0,10]],
  [[0,5, 5,0, 22,0, 22,10, 17.7,14, 22,17, 22,24, 17,29, 0,29, 0,17, 4.3,14, 0,11],
   [7,7, 9,5, 15,5, 15,12, 7,12], [7,17, 15,17, 15,22, 13,24, 7,24]],
  [[0,5, 5,0, 22,0, 22,24, 17,29, 0,29, 5,23, 15,23, 15,18, 0,18], [7,7, 9,5, 15,5, 15,13, 7,13]],
];

function bib(g, digits, y, x, change, c) {
  const gone = change < 0 ? smooth(change, -0.53, -0.05) : 1 - smooth(change, 0.05, 0.56);
  // As the paper turns edge on it opens into five streaming ribbons.
  // Both figures go flat together so a bank never gives a false score.
  const flat = 1 - smooth(gone, 0, 0.79);
  const split = smooth(gone,0.38,1);
  if (split > 0) {
    for (let i = 0; i < 5; i++) {
      const row = y + 14.5 + (i - 2) * (1.1 + 5.5 * split);
      const len = 36 + split * (35 - (i * 13) % 26);
      g.fillPolygon([[0,row-1],[len,row-2],[len-4,row+1.8],[0,row+2]], i%2 ? RED : c, {aa:true,a:split});
    }
  }
  if (flat < 0.04) return;
  for (let i = 0; i < 2; i++) {
    const glyph = CUT[digits[i]];
    for (let j = 0; j < glyph.length; j++) {
      const pts = [];
      for (let k = 0; k < glyph[j].length; k += 2) {
        const u = glyph[j][k], v = glyph[j][k+1];
        pts.push([x + i*25 + u + (29-v)*0.21 - 2*gone,
          y + 14.5 + (v-14.5)*flat + (i*25+u-23)*gone*0.08]);
      }
      g.fillPolygon(pts, j ? INK : c, aa);
    }
  }
}

// The projection is parameterised by distance down the image: the
// switchback is narrow in the pass and opens into a broad near bend.
function roadAt(u, phase) {
  return [90 + 20*u + (1-u)*23*sin(phase + 6*u) + 9*u*sin(phase), 30 + u*50, 2 + 85*u];
}

// Vertical spans fill the hills without testing every pixel against each
// peak. Only the first pixel of each span needs partial coverage.
function ridge(g, pts, c) {
  for (let i=1; i<pts.length; i++) {
    const [x0,y0]=pts[i-1], [x1,y1]=pts[i];
    const slope=(y1-y0)/(x1-x0);
    for (let x=Math.ceil(x0-0.5); x+0.5<x1 && x<160; x++) {
      const y=y0+(x+0.5-x0)*slope, top=Math.floor(y);
      g.vline(x,top+1,79-top,c);
      g.pixel(x,top,c,{a:top+1-y});
    }
  }
}

function pass(g, t, bank, night, turn, finish) {
  const phase = TAU*t/6, sky = mix(0xff7c3e, 0x373968, night);
  const sun = mix(GOLD, PAPER, night), stone = mix(0x2aabc0, 0x35537b, night);
  const pine = mix(0x126b7d, 0x214265, night);
  const chalk = mix(0xffdea3, 0x91becc, night);
  g.clear(sky);
  const sx = 132 + 3*bank;
  g.fillCircle(sx, 22, 21, sun, aa);
  for (let i=0; i<4; i++) {
    const x = 199 - 189*frac(t/12 + rand(i,2)), y = 4 + i*4;
    g.fillPolygon([[x,y],[x+17,y-1],[x+30,y],[x+13,y+1]], PAPER,{aa:true,a:0.58});
  }
  const k = bank*4;
  ridge(g,[[40,22],[67+k,7],[83+k,17],[94+k,14],[122+k,31],[150+k,17],[157+k,20],[168,14]],stone);
  g.fillPolygon([[52,24],[67+k,7],[83+k,17],[74+k,14],[79+k,21],[69+k,15],[65+k,20],[66+k,14]],PAPER,aa);
  ridge(g,[[40,12],[103+2*k,34],[170,20]],pine);
  // Eight passes per minute keep the firs in phase over the finish.
  for (let j=0;j<11;j++) {
    const x=181-140*frac((j+0.3)/11+t/7.5), h=6+13*rand(j,62);
    const y=29+5*sin((x-90)*0.029+1);
    g.fillPolygon([[x-h*0.4,y+5],[x,y-h],[x+h*0.4,y+5]],pine,aa);
  }

  // Build the two verges one scan line at a time. The white stripe
  // along the kerbs doubles in apparent speed in the foreground.
  for (let y=30; y<80; y++) {
    const u=(y+0.5-30)/50, [x,,r]=roadAt(u,phase);
    const edge=1+6*u;
    g.hline(x-r-edge,y,2*(r+edge),frac(2/(u+0.2)-t*2) < 0.5 ? RED : PAPER);
    g.hline(x-r,y,2*r,chalk);
  }
  for (let i=0; i<10; i++) {
    const q=frac(t/2+i/10), u=q*q*1.2, side=rand(42,i)*1.75-0.875;
    const [x,y,r]=roadAt(u,phase);
    const [xx,yy,rr]=roadAt(u*0.76,phase);
    g.fillPolygon([[x+r*side,y],[xx+rr*side,yy],[x+r*side+u*3,y]], PAPER,{aa:true,a:0.82});
  }
  // The two outside flags stream away from the rider.
  for (let j=0; j<4; j++) {
    const q=frac(t/4+j/4), u=1.24*q*q;
    const [x,y,r]=roadAt(u,phase);
    const px=x+(j%2 ? 1:-1)*(r+2), h=4+36*u;
    const tx=px+(j%2 ? 1:-1)*h*0.09;
    g.thickLine(px,y,tx,y-h,0.7+u,INK,aa);
    const w=(j%2 ? -1:1)*h*0.56;
    g.fillPolygon([[tx,y-h],[tx+w,y-h*(0.84+0.07*sin(t*TAU*2))],[tx,y-h*0.66]], RED,aa);
  }

  if (finish && turn>-2.4 && turn<0.55) {
    const a=progress(turn,-2.4,0.55), z=1/(1.1-a), fade=smooth(a,0,0.15);
    const x=106+9*bank, y=30-10*z, size=2.5*z;
    for (const side of [-1,1]) g.thickLine(x+side*size*5,y,x+side*size*5,31+size*3.8,size*0.35,RED,{aa:true,a:fade});
    for (let i=-5;i<5;i++) for(let j=0;j<2;j++)
      g.fillRect(x+i*size,y+j*size,Math.ceil(size),Math.ceil(size), (i+j)&1?INK:PAPER,{a:fade});
  }
}

function board(g, deck, flip) {
  const side = cos(flip*TAU), depth = sin(flip*TAU);
  function wheel(x,y,r) {
    const [u,v]=deck(x,y);
    g.fillEllipse(u,v,r*1.14,r,INK,aa);
    g.fillEllipse(u+0.9,v,r*0.86,r*0.84,RED,aa);
    g.fillCircle(u+0.9,v,r*0.44,WINE,aa);
    g.fillCircle(u+1.3,v-0.5,r*0.22,PAPER,aa);
  }
  for(const x of [-20,21]) {
    wheel(x-3,4*side-depth*3,3.4);
    g.thickLine(...deck(x,-1),...deck(x,4.5*side+depth*4),2.5,BLUE,aa);
  }
  const w=1.9+Math.abs(depth)*4.6;
  g.fillPolygon([deck(-30,-4),deck(-21,-1.3),deck(21,-1.3),deck(31,-4),deck(29,w-1),deck(22,w),deck(-20,w),deck(-28,w-1)],INK,aa);
  g.thickLine(...deck(-26,w-1),...deck(26,w-1),1.3,GOLD,aa);
  if(w>3) for(let x=-12;x<15;x+=6)
    g.fillPolygon([deck(x-5,w),deck(x,-1),deck(x+4,-1),deck(x-1,w)],RED,aa);
  for(const x of [-20,21]) wheel(x,4.7*side+depth*4,4.1);
}

// Ankles follow the deck. Hips move inside the turn while the trailing
// palm drops and catches the road. The counterweight is the other arm.
function skater(g, t, lean, turn, finish) {
  const jump = finish ? progress(turn,-0.79,0.74) : 0;
  const flight = 4*jump*(1-jump);
  const tuck = finish ? smooth(turn,-1.4,-0.83) - smooth(turn,0.78,1.4) : 0;
  const flip = smooth(jump,0.07,0.91);
  const push = 1 - smooth(Math.abs(turn),0,0.82);
  const drag = smooth(lean,-0.38,0.45)*(1-tuck);
  const x = 106+lean*5, pitch = 0.14-0.088*lean-0.24*sin(TAU*jump);
  const y = 60+2*lean-15*flight-2.8*push*(1-tuck);
  const deck = (u,v) => [x+u-v*pitch, y+v+u*pitch];
  const hip = -9 - 3*lean, crouch=4*tuck+2*push;
  const rock = 3*lean+1.1*sin(TAU*t*1.5);
  const hand = [-32-2*lean,-14+drag*10+rock];
  const head = [8+rock+4*tuck,-43+rock*0.44+crouch+flight*5];
  const P = (u,v) => [x+u,y+v];
  const paint = (c,...points) => g.fillPolygon(points.map(p=>P(...p)),c,aa);
  const disk = (p,r,c) => g.fillCircle(...P(...p),r,c,aa);
  const line = (p,q,w,c) => g.thickLine(...P(...p),...P(...q),w,c,aa);

  const shade = (a,b)=>[x-9+a*(1-flight*0.22),68+lean+b+a*(0.1-0.06*lean)];
  g.fillPolygon([shade(-39,-4),shade(18,-3),shade(34,2),shade(12,4),shade(-22,2)],
    WINE,{aa:true,a:0.32-0.16*flight});
  for(let i=0;i<7;i++) {
    const q=frac(t*2+i/7), ax=x-21-32*q;
    const ay=62+lean*3+q*(rand(4,i)-0.5)*15;
    g.thickLine(ax,ay,ax-3-q*7,ay-1,0.7+1.4*(1-q),PAPER,{aa:true,a:1-q});
  }
  board(g,deck,flip);
  // A narrow strip of light along the soles separates both shoes from
  // the grip tape. The feet pull clear of the rotating board.
  function shoe(u) {
    const q = (a,b)=>deck(u+a,b-flight*5);
    g.fillPolygon([q(-4,-9),q(3,-8),q(4,-6),q(10,-4),q(11,-2),q(-5,-2)],WINE,aa);
    g.fillPolygon([q(-5,-7),q(3,-7),q(8,-4),q(-5,-3)],RED,aa);
    g.thickLine(...q(-5,-2),...q(10,-2),1.8,PAPER,aa);
    g.thickLine(...q(0,-4),...q(3,-6),1,INK,aa);
  }
  const [rx,ry]=deck(-17,-7-flight*5), [fx,fy]=deck(14,-7-flight*5);
  const hipY=-21+crouch*0.4;
  const rear=[3+lean,-12-flight*6], front=[20+2*lean,-21+crouch*0.22-flight*6];
  line([hip,hipY],rear,12,INK);
  line(rear,[rx-x,ry-y],8,INK);
  line([rx-x,ry-y], [rear[0]-3,rear[1]+1.5],2,BLUE);
  disk(rear,4.5,INK);
  line([rear[0]-1,rear[1]+2.7],[rear[0]+2,rear[1]+1.5],1.7,BLUE);
  shoe(-17);
  const shoulder=[head[0]-10,head[1]+11];
  const other=[head[0]+11,shoulder[1]+5];
  const fist=[38+3*lean,-34-12*lean+3*tuck];
  line(shoulder,other,7.5,WINE);
  line(other,fist,5.7,INK);
  line(other,[fist[0]-4,fist[1]],3.4,RED);
  disk(fist,3.7,INK);
  line(fist,[fist[0]+5,fist[1]-1],3,INK);
  line([fist[0],fist[1]+1],[fist[0]+4,fist[1]+2],1.75,INK);
  line([fist[0]-2,fist[1]-1],[fist[0]-1,fist[1]-4.7],1.65,INK);
  line([fist[0]-6,fist[1]],[fist[0]-4,fist[1]],4,PAPER);

  // Jacket, then the foreground leg and the arm carrying the slide puck.
  const [u,v]=shoulder;
  paint(INK,[hip-7,hipY+4],[u-10,v-4],[u+1,v-10],[u+13,v-6],[u+7,v+6],[hip+6,hipY+6]);
  paint(RED,[hip-8,hipY-2],[u-11,v-4],[u-3,v-8],[u+9,v-5],[u+5,v+2],[hip+4,hipY]);
  paint(WINE,[hip-8,hipY-2],[u+2,v-2],[u+6,v+3],[hip+5,hipY+2]);
  paint(PAPER,[u-7,v-6],[u-2,v-8],[u+7,v-3],[u+3,v],[u-1,v-4]);
  const [kx,ky]=front;
  paint(INK,[hip-4,hipY-3],[kx-1,ky-6],[kx+4,ky+3],[hip+3,hipY+7],[hip-6,hipY+6]);
  line(front,[fx-x,fy-y],8.5,INK);
  paint(BLUE,[hip+2,hipY-3],[kx,ky-5],[kx-3,ky-1],[hip+2,hipY+3]);
  paint(PAPER,[hip+8,hipY-3],[kx-1,ky-5],[kx-4,ky-3]);
  disk(front,6,INK);
  disk([kx+1,ky],4,BLUE);
  line([kx+1,ky-3],[kx+3,ky-2],1.4,SKY);
  shoe(14);

  const elbow=[-21-2*lean, -24+drag*6+2*tuck];
  const [hx,hy]=hand;
  line(shoulder,elbow,9,INK);
  line([u-1,v-1],elbow,6.6,RED);
  line([u-7,v-0.8],[elbow[0]-2,elbow[1]-2],2.1,PAPER);
  line(elbow,hand,6.6,INK);
  line([elbow[0]-1,elbow[1]],[hx+3,hy-1.5],3.6,BLUE);
  disk(elbow,4.5,INK);
  line([hx+2,hy-3],[hx+4,hy],2.1,PAPER);
  disk(hand,4.1,INK);
  line([hx-5,hy+1],hand,4.2,INK);
  line([hx-3,hy+3],[hx+2,hy+3],1.8,RED);
  line([hx-6,hy-2],[hx-1,hy-2],1.5,INK);
  if(drag>0.2) paint(RED,[hx-2,hy+4],[hx-8,hy+3],[hx-21*drag,hy+4],[hx-9,hy+5]);
  if(drag>0.4) for(let i=0;i<9;i++) {
    const q=frac(t*2+rand(4,i)), a=1-q;
    const dx=hx-3-q*(9+8*rand(5,i)),dy=hy+3-14*q*(rand(6,i)-0.25);
    g.thickLine(...P(dx,dy),...P(dx-6*a,dy-1),a*2,i%2 ? RED : GOLD,{aa:true,a:drag*a});
  }

  // Full-face helmet. The coloured slash rolls with the rider's head.
  const [a,b]=head;
  disk([a-1,b],11,INK);
  disk([a-1.5,b-0.5],10,PAPER);
  paint(INK,[a-2,b+3],[a+3,b-4],[a+10,b-3],[a+12,b+7],[a+8,b+11],[a-2,b+9]);
  paint(RED,[a-10,b-5],[a-4,b-10],[a+1,b-10],[a-7,b-2],[a-10,b+2]);
  paint(SKY,[a+2,b-2],[a+10,b-2],[a+10,b+3],[a+5,b+4],[a,b+2]);
  paint(PAPER,[a+4,b-2],[a+7,b-2],[a+4,b+3],[a+2,b+2]);
  paint(PAPER,[a+4,b+7],[a+12,b+5],[a+11,b+8],[a+7,b+9]);
  disk([a-4,b+3],2.4,INK);
  disk([a-4,b+3],1,RED);
}

export default {
  name: 'Apex Run',
  blurb: 'Read the racing bib from top to bottom, hours over minutes. The print streams back as a longboarder carves through the gates and flips the board at the hourly finish.',
  fps: 40,
  frame(g, ctx) {
    const { sec:s, m, hh, mm } = ctx.fields;
    const turn=s<30?s:s-60, finish=s<30?m===0:m===59;
    const bank=sin(TAU*s/6+0.8*sin(TAU*s/15)+0.3);
    ctx.lcd.backlight(1-0.63*ctx.night);
    pass(g,s,bank,ctx.night,turn,finish);
    skater(g,s,bank,turn,finish);

    if (finish && turn > -0.6 && turn < 2.6) {
      const p=progress(turn,-0.6,2.6);
      for(let i=0;i<41;i++) {
        const x=105+(rand(i,2)-0.5)*(80+120*p)-p*11;
        const y=-8-35*rand(i,1)+(95+55*rand(i,3))*p;
        g.thickLine(x,y,x+cos(i+21*p)*3,y+sin(i+32*p)*3,1.4,[INK,RED,PAPER,GOLD][i%4],{aa:true,a:1-smooth(p,0.8,1)});
      }
    }

    // Ragged right edge of the bib and the twin checkers at its waist.
    for(const [top,end,x0,x1] of [[0,13,74,65],[13,24,68,60],[24,37,66,59],[37,43,71,61],[43,55,65,57],[55,71,60,53],[71,80,57,52]]) {
      for(let y=top; y<end; y++) {
        const x=lerp(x0,x1,(y-top+0.5)/(end-top)), edge=Math.floor(x);
        g.hline(0,y,edge,INK);
        g.pixel(edge,y,INK,{a:x-edge});
      }
    }
    g.fillPolygon([[0,37],[78,37],[48,42],[0,42]],RED,aa);
    for(let i=0;i<6;i++) for(let j=0;j<2;j++)
      g.fillRect(4*i,36+3*j,4,3, (i+j)&1 ? INK:PAPER);
    bib(g,hh,4,9,finish ? turn : -1,PAPER);
    bib(g,mm,46,3,turn,GOLD);
  },
};
