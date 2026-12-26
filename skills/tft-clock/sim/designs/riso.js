// Matinee. A close-up of the kid in the front row. Riso pink, process
// blue and the buff paper. There is no purple drum. His movie glasses
// hold two solids, each overprinted with the opposite ink to make the
// time. Pull either pair of separations apart to see who's watching.
// AA applies to coverage on the master. The print has hard halftone dots.
// 25 KiB scratch for the two masters together, ~28 KiB tables in flash.
import { TAU, sin, cos, progress, ease } from '../js/kit.js';
import { PAPER, PINK, BLUE, BOTH, print } from './riso-print.js';

const outline = {aa:true};
// Fat stencilled numbers with cropped corners, ink traps and a slight
// forward lean. First contour is ink, subsequent ones punch the counters.
const numerals = [
  [[5,0, 15,0, 20,4, 19,22, 14,28, 4,28, 0,23, 1,6],
   [8,6, 13,6, 12,22, 7,22]],
  [[1,7, 10,0, 16,0, 14,22, 19,22, 19,28, 0,28, 0,22, 6,22, 7,10, 2,13]],
  [[1,10, 1,5, 7,0, 16,0, 20,4, 19,12, 8,21, 19,21, 19,28, 0,28, 0,20, 12,10, 12,6, 8,6, 7,10]],
  [[0,4, 6,0, 17,0, 20,4, 19,11, 15,14, 19,16, 19,22, 14,28, 3,28, 0,24, 0,20, 7,20, 7,22, 12,22, 12,17, 6,17, 6,11, 12,11, 13,6, 8,6, 7,9, 1,9]],
  [[10,0, 18,0, 17,16, 21,16, 21,22, 17,22, 16,28, 9,28, 10,22, 0,22, 0,16],
   [11,7, 5,16, 10,16]],
  [[2,0, 20,0, 20,6, 9,6, 8,10, 16,10, 20,14, 19,23, 14,28, 3,28, 0,24, 0,20, 7,20, 7,22, 12,22, 12,16, 1,16]],
  [[9,0, 19,0, 19,6, 11,6, 8,11, 16,10, 20,14, 19,23, 14,28, 4,28, 0,23, 1,12],
   [8,16, 13,16, 12,22, 7,22]],
  [[1,0, 20,0, 20,7, 9,28, 1,28, 12,7, 7,7, 6,11, 0,11]],
  [[6,0, 16,0, 20,4, 19,11, 16,14, 19,17, 19,23, 14,28, 4,28, 0,23, 1,16, 4,13, 1,11, 1,5],
   [8,5, 13,5, 13,11, 8,11], [7,17, 12,17, 12,23, 7,23]],
  [[6,0, 16,0, 20,5, 19,17, 11,28, 1,28, 1,22, 9,22, 12,17, 4,18, 0,15, 1,5],
   [8,6, 13,6, 12,12, 7,12]],
];

// Tilt the whole illustration to put the row of glasses on the diagonal.
function camera(t) {
  const dx = 0.94*sin(TAU*t/4), dy = 0.95*sin(TAU*t/3);
  const tilt = 0.128 + 0.04*sin(TAU*t/5);
  return (x,y) => [x+tilt*(y-40)+dx, y-tilt*(x-80)+dy];
}
function poly(g, xy, pts, c, style = outline) {
  const out = [];
  for(let i=0;i<pts.length;i+=2) out.push(xy(pts[i],pts[i+1]));
  g.fillPolygon(out,c,style);
}

function portrait(g,p,t,shock) {
  const cut = (pts,c,style) => poly(g,p,pts,c,style);
  g.clear(0x000083);
  cut([-9,11, 31,-11, 134,-20, 178,4, 180,93, 91,107, 11,84],PAPER);
  // Blue sideburns, pink foils, one big lock over the left temple.
  cut([-24,-27, 171,-27, 169,37, 152,39, 151,18, 128,6, 113,1, 105,15,
       89,3, 91,16, 68,6, 74,22, 44,10, 38,25, 20,15, 9,57, -9,61],BLUE);
  cut([-8,11, 19,-8, 101,-12, 124,-1, 94,-4, 105,10, 67,0, 73,10, 44,0, 5,17],BOTH);
  cut([22,3, 47,-9, 91,-4, 62,0, 66,5, 48,0],PINK);
  cut([118,-15, 151,1, 174,-4, 171,11, 154,15, 133,2],0xff0088);
  cut([-8,45, 43,47, 54,93, -13,93],0xa00000);
  cut([120,36, 178,24, 172,99, 112,99, 134,80],0x000082);
  cut([149,4, 168,7, 169,73, 147,87, 154,60, 143,62, 151,41],BLUE);
  // Freckles and the tip of a nose.
  for(let j=0;j<2;j++) {
    for(let i=0;i<5;i++) {
      const x = j ? 112 : 30;
      const [u,v] = p(x+6*i,62+(i%2)*4);
      g.fillCircle(u,v,1.28,PINK,outline);
    }
  }
  cut([80,43, 95,54, 89,61, 76,59, 83,56],0xff0071);
  cut([89,53, 94,55, 88,61, 79,59, 88,58],BOTH);
  // The smile opens wide when the hour knocks both films loose.
  const [x,y] = p(83,73-2*shock);
  const jaw = 3*shock + sin(t*TAU)*0.7;
  g.fillEllipse(x,y,22-14*shock,7+jaw,BOTH,outline);
  cut([57+17*shock,65, 75,68, 93,66, 109-18*shock,60, 97-7*shock,76,
       79,78, 68+8*shock,74],BOTH);
  const teeth = (1-shock)*3.8;
  cut([63+9*shock,68, 76,70, 93,68, 103-9*shock,65, 96-7*shock,67+teeth,
       80,70+teeth, 72,69.5+teeth],PAPER,{aa:true,a:1-shock});
  g.fillEllipse(x,y+5.5,10-6*shock,2.6,PINK,outline);
}

// A cel of the film has come off the register pins. Behind it the kid is
// following a dot as it darts from the left edge to the right.
function eye(g,xy,w,h,t,k,reaction) {
  const [x,y] = xy(w/2,h/2);
  const rx=w*0.31, ry=h*0.32;
  g.fillEllipse(x,y,rx+3,ry+3,BOTH,outline);
  g.fillEllipse(x,y,rx,ry,PAPER,outline);
  const px=x+7*sin(TAU*t/2+k), py=y+2*cos(t*TAU);
  const radius = ry*(reaction ? 0.83 : 0.76);
  g.fillCircle(px,py,radius,BLUE,outline);
  g.fillCircle(px,py,radius-1.55,BOTH,outline);
  switch (reaction) {
    case 1: { // Stars in his eyes at every hour.
      const star = [];
      for (let i=0;i<10;i++) {
        const a = TAU*(i/10+t/2), r = radius*(i%2 ? 0.35 : 0.86);
        star.push([px+r*sin(a),py-r*cos(a)]);
      }
      g.fillPolygon(star,PAPER,outline);
      break;
    }
    case 2: { // Hearts for the midnight show.
      const u = radius*0.41;
      g.fillCircle(px-u*0.75,py-u*0.6,u,PINK,outline);
      g.fillCircle(px+u*0.75,py-u*0.6,u,PINK,outline);
      g.fillPolygon([[px-u*1.62,py-u*0.15],[px,py+u*1.8],[px+u*1.62,py-u*0.15],[px,py-u*1.2]],PINK,outline);
      g.fillCircle(px-u,py-u,1.3,PAPER,outline);
      break;
    }
    default:
      g.fillCircle(px+3,py-4,3.1,PAPER,outline);
      g.fillCircle(px-3,py+2,1.55,PINK,outline);
  }
}

function glass(g,p,t,b,turn,near,digits,reaction) {
  const w = near ? 74 : 62, h=near ? 47 : 41;
  const left = near ? 4 : 90, top = near ? 10 : 15;
  const base = near ? PINK : BLUE;
  const beat = TAU*t, bob = 0.45*sin(beat) + 0.86*cos(beat/4);
  const q = turn ? 1-ease.inOutQuad(progress(Math.abs(b),0.045,0.83)) : 0;
  const xy = (x,y) => p(left+x,top+y+bob);
  const card = (a,dx,dy) => [
    [-2+a,1+a], [w-4-a,-1+a], [w+1-a,6+a], [w-2-a,h-9-a],
    [w-11-a,h-a], [12+a,h-a], [4+a,h-9-a],
  ].map(([x,y]) => xy(x+dx,y+dy));
  g.fillPolygon(card(-3,-1,3.1),BOTH,outline);
  g.fillPolygon(card(-1,0,0),PAPER,outline);
  if(q>0) eye(g,xy,w,h,t,near?0.2:-0.2,reaction);
  const toward = b<0 ? -1 : 1;
  const height = 1-q;
  if(height<0.012) return;
  const film = (x,y) => xy(x + toward*q*3, (y-h/2)*height + h/2 + h*0.5*toward*q);
  const shape = [[1,3],[w-6,1],[w-2,8],[w-5,h-10],[w-12,h-3],[13,h-3],[7,h-10]];
  g.fillPolygon(shape.map(v=>film(...v)),base,outline);
  const cloud = near ? 0xff0041 : 0x4400ff;
  poly(g,film,[7,h-14, w-4,h-24, w-5,h-10, w-12,h-3, 13,h-3, 7,h-10],cloud);
  // Light from the screen crosses both films. Only the unprinted part
  // catches it. The silhouettes stay dense against either filter.
  const shine = 0.5 + 0.5*sin(beat/3 + (near ? 1.1 : 0));
  const strip = 7 + (w-32)*shine;
  poly(g,film,[strip+10,4, strip+18,4, strip+9,h-6, strip+2,h-6],PAPER,{aa:true,a:0.22});
  poly(g,film,[strip+20,4, strip+22,4, strip+13,h-6, strip+11,h-6],PAPER,{aa:true,a:0.27});
  const mag = near ? 1.10 : 0.91, shift = 1.05*sin(beat/3 + (near?2:0));
  for(let j=0;j<2;j++) {
    const d = numerals[digits[j]];
    const u = (w-mag*44)*0.5+j*mag*24+1, v = (h-mag*28)/2;
    for(let pass=0;pass<2;pass++) {
      const register = pass ? 0 : (near?-1.4:1.65) + 6*q*toward;
      const lens = (x,y) => film(u+mag*x+register+shift,v+mag*y+(pass?0:1.42)+0.6*sin(beat-j*1.25));
      for(let k=0;k<d.length;k++) poly(g,lens,d[k],k>0 ? base : pass ? BOTH : PAPER);
    }
  }
  const flit = sin(TAU*t/2+Number(near));
  const x = 6 + 1.7*flit;
  poly(g,film,[x+1,5,x+6,5,x+1,14,x-0.4,12],PAPER);
  poly(g,film,[w-10,h-17,w-7,h-20,w-8,h-11,w-14,h-7],PAPER);
}

export default {
  name:'Matinée',
  blurb:'Pink and blue print the time in a pair of 3D glasses. One lens slips out of register each minute. On the hour, both eyes get a look.',
  fps:60,
  frame(g,ctx) {
    ctx.lcd.backlight(1-0.68*ctx.night);
    const f=ctx.fields, s=f.sec, t=s, b=s<30 ? s : s-60;
    const hour = b<0 ? f.m===59 : f.m===0;
    const reaction = hour ? ((b<0?f.h===23:f.h===0) ? 2 : 1) : 0;
    const pop = 1 - ease.inOutQuad(progress(Math.abs(b),0.08,1.13));
    const xy = camera(t);
    portrait(g,xy,t,hour ? pop : 0);
    // Bridge and temple arms, cut on the same cardboard as the rims.
    poly(g,xy,[-20,13, 174,16, 171,36, 153,33, 84,28, -12,36],BOTH);
    poly(g,xy,[-20,12, 174,16, 171,29, 152,26, 83,24, -12,31],PAPER);
    glass(g,xy,t,b,hour,true,f.hh,reaction);
    glass(g,xy,t,b,true,false,f.mm,reaction);
    print(g,t,pop*(hour?1.7:1)*sin(TAU*b*1.3));
  },
};
