// A firecrest has two sorts of bars: pale ones across the folded wing
// and the ones in its song. The first are split, pointed feathers. The
// second are made with a round, swelling pen that ends in a notehead.
import { TAU, fract, smoothstep as step, clamp, hex, blitGrid, secOf } from '../js/kit.js';

const W = 128, H = 64;
const { sin, cos, sqrt, min, max, abs } = Math;
const [black, ink, blue, teal, pool, ice, milk, olive, lemon, gold, ochre, cherry,
  scarlet, berry, rose, twig, pine, grass, sap] = [
  '000000','000046','005199','00868d','32ccb8','94ffec','fffac8','8caa00','ffff65',
  'ffb700','c75b00','cd0038','ff1900','ff005e','ff7d78','863e00','006334','40ac52','aed750',
].map(hex);

// Draw a tapered stroke with fractional coverage, including the two caps.
function stroke(img, c, x1,y1,r1, x2,y2,r2, opacity=1) {
  const vx = x2-x1, vy = y2-y1, dr = r2-r1;
  const k = 1 / (vx*vx + vy*vy || 1);
  const l = max(0, Math.floor(min(x1-r1,x2-r2)));
  const b = min(H-1, Math.ceil(max(y1+r1,y2+r2)));
  const r = min(W-1, Math.ceil(max(x1+r1,x2+r2)));
  for (let y=max(0,Math.floor(min(y1-r1,y2-r2))); y<=b; y++) {
    const dy = y-y1;
    for (let x=l, i=(y*W+l)*3; x<=r; x++, i+=3) {
      const u = clamp(((x-x1)*vx+dy*vy) * k);
      const dx = x-x1-u*vx, ay = dy-u*vy, radius = r1+u*dr+.5;
      const d2 = dx*dx + ay*ay;
      if (d2>=radius*radius) continue;
      const a = opacity*min(1,radius-sqrt(d2));
      img[i]   += (c[0]-img[i])*a;
      img[i+1] += (c[1]-img[i+1])*a;
      img[i+2] += (c[2]-img[i+2])*a;
    }
  }
}
function pen(img,c,p,opacity=1) {
  for (let i=3; i<p.length; i+=3) {
    stroke(img,c,p[i-3],p[i-2],p[i-1],p[i],p[i+1],p[i+2],opacity);
  }
}
function oval(img,c,cx,cy,rx,ry=rx,opacity=1) {
  const l=max(0, Math.floor(cx-rx-.5)), r=min(W-1,Math.ceil(cx+rx+.5));
  const b=min(H-1,Math.ceil(cy+ry+.5)), scale=min(rx,ry);
  for (let y=max(0,Math.floor(cy-ry-.5));y<=b;y++) {
    const v=(y-cy)/ry;
    for (let x=l,i=(y*W+l)*3;x<=r;x++,i+=3) {
      const u=(x-cx)/rx, a=opacity*clamp(.5+scale*(1-sqrt(u*u+v*v)));
      img[i] += (c[0]-img[i])*a;
      img[i+1] += (c[1]-img[i+1])*a;
      img[i+2] += (c[2]-img[i+2])*a;
    }
  }
}

// x, y, nib radius. Each feather turns back at a quill, then splits.
// The tips on the left lean into the bird's primaries.
const quills = [
  [[5,0,1.6, 8,1,1.8, 10,4,1.5, 10,11,1.8, 8,15,1.8, 5,16,1.4, 2,15,1.6, 0,12,1.9, 0,5,1.7, 2,1,1.9, 5,0,1.6]],
  [[-.5,5,.1, 4,1,1.7, 6,0,1.9, 6,13,1.8, 5,17,.2],[.5,17,.1, 4,15,1.7, 9,15,1.4, 11,14,0]],
  [[0,5,.2, 1,2,1.8, 4,0,1.6, 8,0,1.8, 10,3,1.8, 9,6,1.7, 2,12,1.7, 0,16,1.5, 8,16,1.8, 12,13,.1]],
  [[-.5,4,.1, 2,1,1.8, 6,0,1.6, 9,2,1.7, 9,5,1.6, 7,7,1.6, 3,8,1.2],
   [5,8,1.4, 8,8,1.7, 10,11,1.9, 9,14,1.7, 6,16,1.6, 2,16,1.6, -.5,13,.1]],
  [[8,17,.1, 8,13,1.7, 8,0,1.7, 6,1,1.3, -.3,10,1.5, 1,11,1.5, 10,11,1.5, 12,10,0]],
  [[11,-1,.1, 8,0,1.9, 1,0,1.5, 0,7,1.6, 6,6,1.7, 9,8,1.8, 10,11,1.6, 9,14,1.9, 5,16,1.6, 2,16,1.4, -.5,14,.1]],
  [[10,-.5,.1, 6,.2,1.6, 2,3,1.8, 0,8,1.9, 0,12,1.8, 2,15,1.9, 6,16,1.8, 9,14,1.7, 10,11,1.7, 8,8,1.6, 4,7,1.6, 0,9,1.5]],
  [[-.5,4,0, 1,0,1.8, 10,0,1.7, 10,2,1.5, 5,10,1.8, 4,14,1.9, 3,17,0]],
  [[5,8,1.5, 1,5,1.6, 1,2,1.6, 4,0,1.7, 7,0,1.6, 10,3,1.6, 9,6,1.7, 5,8,1.5, 1,10,1.6, 0,13,1.7, 3,16,1.7, 7,16,1.7, 10,13,1.7, 9,10,1.7, 5,8,1.5]],
  [[0,17,0, 6,15,1.7, 9,11,1.7, 10,6,1.7, 9,2,1.8, 6,0,1.6, 2,1,1.6, 0,4,1.8, 1,8,1.7, 5,9,1.6, 9,7,1.6]],
];
// A second alphabet. Broad round attacks, taut upstrokes, heavy tails.
const trills = [
  [[6,0,1.1, 9,1,1.6, 10,5,2.1, 9,12,2, 6,16,1.3, 2,16,1.5, 0,13,2.1, 0,6,1.9, 2,2,1.5, 6,0,1.1]],
  [[.1,4,2, 3,3.7,1, 7,0,1.2, 6,11,1.8, 5,15,2, 3,16,2.3, 1,15.8,1.6]],
  [[.4,4,1.9, 1,1.6,1.3, 4,0,1.3, 8,.5,1.9, 10,4,1.9, 8,8,1.8, 1,13,1.2, -.4,16,1.1, 3,15,1.8, 8,16,1.9, 11,14,.4]],
  [[.3,3,1.9, 2,1,1.1, 6,0,1.5, 9,2,1.8, 8,5.7,1.8, 3.5,8,1.2],
   [4,8,1.1, 8,8,1.5, 10,11,2, 8,15,1.8, 4.5,16,1.3, 1,15.5,1.3, 0,14,2.1]],
  [[8,0,1.55, 0,9,1.3, -.4,11,1.1, 10,11,1.5, 12,9,.2],
   [8,0,1.5, 8,11,1.8, 7,15,1.8, 5,16,2.2]],
  [[11,-1,.2, 8,1,1.8, 1,0,1.6, 0,7,1.2, 5,6,1.35, 9,8,1.9, 9.5,12,2.1, 7,15.5,1.5, 3,16,1.3, .2,14,2.1]],
  [[8,.6,1.8, 5,1,1.3, 1,6,1.7, 0,11,2, 1,14,1.9, 4,16,1.5, 8,15,1.6, 10,11,1.9, 8,8,1.8, 4,7.2,1.2, 1,9,1.1]],
  [[-.4,4,1.8, 1,1,1.4, 5,1,1.9, 10,0,1.5, 9,4,1.1, 5,11,1.9, 4,15,1.9, 2,16,2.2]],
  [[5,8,1.6, 1,5,1.7, 1,2,1.7, 5,0,1.3, 9,2,1.8, 9,5,1.5, 5,8,1.3, 1,10,1.4, 0,13,2, 4,16,1.7, 8,15.6,1.4, 10,12,1.8, 8,9.4,1.9, 5,8,1.6]],
  [[1.5,15.8,2, 5,15,1.3, 9,10,1.6, 10,5,2, 8,1,1.8, 4,0,1.3, .5,2,1.7, 0,6,1.9, 3,9,1.3, 7,8,1.3, 9,6,1.1]],
];

// Lay out a round pen stroke in advance, including the changes in pressure.
// The controls also work as a deliberately angular set for the wing.
function curved(p) {
  const q=[];
  for (let i=0; i+3<p.length; i+=3) {
    for (let j=0; j<4; j++) {
      const t=j*.25;
      for (let k=0; k<3; k++) {
        const a=p[max(0,i-3)+k], b=p[i+k], c=p[i+3+k], d=p[min(p.length-3,i+6)+k];
        q.push(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(-a+3*b-3*c+d))));
      }
    }
  }
  return q.concat(p.slice(-3));
}
const longNotes = trills.map(g => g.map(curved));

function numeral(img, score, n, x,y, size,angle, light=1) {
  if (size<.025 || light<=0) return;
  const paths = score ? longNotes[n] : quills[n];
  const co=cos(angle)*size, si=sin(angle)*size;
  const fill=score ? gold : pool, edge=score ? scarlet : blue;
  const shine=score ? milk : ice;
  // Each barb has a lower vane and a bright upper one. In the air,
  // this becomes the red fringe below a note.
  for (let pass=0; pass<3; pass++) {
    const col=pass===0 ? edge : pass===1 ? fill : shine;
    const dy=(pass===0 ? 1.35 : pass===1 ? .3 : -.55)*size;
    for (const p of paths) {
      let x1=0,y1=0,r1=0;
      for (let i=0;i<p.length;i+=3) {
        const v=p[i+1]-8, u=p[i]-5-v*(score ? .06 : .14);
        const x2=x+co*u-si*v, y2=y+si*u+co*v+dy;
        const r2=size*p[i+2]*(pass===0 ? 1.13 : pass===1 ? 1.07 : .7);
        if (i>0) stroke(img,col,x1,y1,r1,x2,y2,r2,light);
        x1=x2; y1=y2; r1=r2;
      }
    }
  }
  if (!score) {
    // Slits open along the rachis of the stoutest feather of each figure.
    const f=featherCuts[n];
    for(let i=0;i<2;i++){
      const v=f[1]-8+1.9*i, u=f[0]-5-v*.14;
      const a=x+co*u-si*v, b=y+si*u+co*v;
      stroke(img,ink,a+1.9*co,b+1.9*si-.7*size,.72*size,a-.6*co,b-.6*si+.6*size,.03,light);
    }
  }
}

const featherCuts=[[10,5],[6,6],[9.8,2.8],[10,10.5],[8,3],[10,10],[10,10],[8.6,4],[9.8,10.5],[10,4]];

function note(img,x,y,k,tilt,c,a=1) {
  pen(img,c,[x,y,.75*k, x+(1.8+tilt)*k,y-6*k,.72*k, x+(4+tilt)*k,y-4*k,.25*k],a);
  oval(img,c,x-k,y,1.94*k,1.33*k,a);
}

// The twig is flexible where the toes grip and travels farther at the tip.
// The berries lag that tip, the leaves lag the berries.
function branch(img,t,bend) {
  pen(img,twig,[-3,61,3, 23,57,2.1, 43,56+bend,1.6, 62,57+bend,1.6, 81,55+bend*1.3,1.1,
    95,52+bend*1.8,.8, 108,53+bend*2,.35]);
  pen(img,ochre,[-3,59,1, 22,55.5,.67, 44,54.8+bend,.55, 55,55.1+bend,.3]);
  for(let i=0;i<7;i++){
    const x=[8,15,23,73,87,100,106][i], y=[59,58,57,56,54,52,53][i]+bend*x/48;
    const dx=[-11,-7,13,-8,12,11,10][i], dy=[-8,-11,7,-10,5,-6,4][i]+sin(t*2.3+i)*1.7;
    pen(img,i%2 ? grass : pine,[x,y,.4, x+.53*dx,y+.38*dy,2.8, x+dx,y+dy,.1]);
    stroke(img,i%2 ? sap : grass,x+.1*dx,y,.45,x+.75*dx,y+.62*dy,.15);
  }
  for(let i=0;i<3;i++){
    const x=107+4*i+sin(t*2.3+i)*.8, y=53+bend*1.8+sin(t*2.3+i)*.63+[5,2,4][i];
    stroke(img,twig,102,53+bend*2,.6, x,y,.42);
    oval(img,i===1 ? scarlet : berry, x,y,2.2);
    oval(img,rose, x-.65,y-.78,.72);
  }
}

function pulse(t, middle, width) {
  const x = (t-middle)/width;
  return abs(x)<1 ? (1-x*x)**2 : 0;
}

// Tuck the wing against the breast or pivot it up about the shoulder.
// The quills and their coverts use the very same joint.
function wing(img,dx,dy,angle,growth,h) {
  const co=cos(angle), si=sin(angle);
  function spread(c,p) {
    for(let i=0;i<p.length;i+=3){
      const x=p[i]-44, y=p[i+1]-33;
      p[i]=44+dx+co*x-si*y;
      p[i+1]=33+dy+si*x+co*y;
    }
    pen(img,c,p);
  }
  spread(teal,[40,34,14.5, 25,32,12, 14,37,7, 4,40,0]);
  spread(blue,[40,35,14, 25,34,12, 17,40,7, 6,45,.1]);
  spread(ink,[39,34,13, 27,34,12.2, 18,36,8.1, 8,39,1]);
  spread(ink,[31,38,8, 20,42,4.6, 10,45,.4]);
  for(let j=0;j<4;j++) {
    spread(j===2 ? pool : blue,[28+5*j,23-1.3*sin(j),1.1, 23+5*j,22.5-1.3*sin(j),.1]);
    spread(teal,[42-6*j,46-abs(1-j)*.5,1.2, 36-6*j,48-abs(1-j),0]);
  }
  for(let j=0;j<2;j++){
    const u=(-20+16*j)*growth, v=(j ? .7 : 2.6)*growth;
    numeral(img,false,j ? h%10 : Math.floor(h/10),44+dx+co*u-si*v,33+dy+si*u+co*v,
      (.94+.03*j)*growth,angle-.04,min(1,growth*1.6));
  }
}

function singer(img,t,h,bend,leap,open,crest,fold,flap,blink) {
  const breath=sin(t*3.1), dx=.68*sin(t*2.15)+1.5*leap, dy=bend-7*leap+.64*breath;
  // Tail and feet behind the body. The feet stay put between jumps.
  const flick=2.6*sin(t*3.5)+1.15*sin(t*6.2)-7*flap;
  for(let j=0;j<3;j++) {
    const x=1+j*1.2, y=23+5*j+flick+dy;
    stroke(img,[blue,ink,teal][j],32+dx,33+dy,4.5, x,y,1.5);
    stroke(img,j===1 ? ice : pool,x,y,1.2,x+7,y+1.5,.12);
  }
  for(let j=0;j<2;j++){
    const x=37+13*j+leap*(j ? 3 : -2), y=55+bend-leap*4;
    pen(img,ochre,[x+2,46+dy,1.3, x-1,y-4,.95, x+1,y,.9, x+5,y+.3,.48]);
    for(let i=0;i<3;i++) stroke(img,gold,x-.7+i*2,y-1.2,.78,x+.3+i*2,y+1.3,.47);
  }
  // Round olive back and buff bib, then the dusk stripe along the cheek.
  const x=44+dx, y=33+dy;
  oval(img,olive,x,y,23,18.7);
  oval(img,ochre,x+4,y+1,19.6+open,17.8);
  oval(img,gold,x+7,y+.1,17.5+open,16.4+.5*breath);
  oval(img,milk,x+10,y-1,14.3+open,14+.55*breath);
  const a=x+8+.65*breath, b=y-10-.9*open+.58*sin(t*2.15);
  oval(img,olive,a,b,16.4,13.8);
  oval(img,ink,a+.5,b-2,15.5,11.9);
  pen(img,milk,[a-16,b-2,.2, a-6,b-6,3.2, a+4,b-6,3.8, a+11,b-3,3.1, a+15,b-1,.5]);
  pen(img,milk,[a-9,b+2,1, a-2,b+6,4, a+8,b+6,5, a+14,b+4,1.6]);
  pen(img,black,[a-17,b+2,.4, a-7,b+.5,2.2, a+3,b-1,3.2, a+13,b-.3,1.8, a+16,b,0]);
  for(let i=0;i<3;i++) stroke(img,gold,a-3+i*2,b+4,.7,a-4+i*2,b+5.5,.3);
  // Combed vermilion crest. The inner yellow feathers rise later.
  for(let j=0;j<5;j++){
    const rake=(4-j)*2.4+4;
    const tip=max(1.1,b-17.1+1.15*abs(2-j)+(j%2)*1.6-(4.8-.55*abs(2-j))*crest+1.28*sin(t*4+j*.6)+leap*6);
    const tx=a-8+3.8*j-rake+crest*(j-2)*1.8;
    const root=a-8+3.2*j;
    pen(img,j%2 ? cherry : scarlet,[root,b-10.6,2.15, (tx+root)/2,tip+2.3,2.5, tx,tip,.08]);
    pen(img,j===2 ? lemon : gold,[root,b-11,1.35,(tx+root)/2,tip+3.35,.67,tx,tip+1,.04]);
  }
  // A big bead eye. A brief double blink ends every few phrases.
  const ey=b-1.3, ex=a+5.2, aperture=1-.94*blink;
  oval(img,gold,ex,ey,5.1,5.05*aperture);
  oval(img,black,ex+.18,ey,4.47,4.48*aperture);
  const gaze=.55*sin(t*2.15);
  if(blink<1) {
    oval(img,milk,ex+1.16+gaze,ey-1.57*aperture,1.45,1.45*aperture,1-blink);
    oval(img,ice,ex-1.28+gaze,ey+1.49*aperture,.67,.67*aperture,1-blink);
  }
  // The jaw is hinged. The opening matches each burst on the stave.
  const bx=a+13.3, by=b+.6;
  stroke(img,black,bx-1,by,2.5,bx+7.1,by,.3);
  stroke(img,ochre,bx+1,by+1.5,1.8,bx+7.8,by+.6+open*3.9,.15);
  stroke(img,gold,bx+1,by-1.4,2.1,bx+8.1,by-.45-open*3.5,.09);
  stroke(img,lemon,bx+1,by-2.6,.67,bx+7.8,by-.8-open*3.5,.08);
  wing(img,dx,dy+.3*sin(t*3.2),.049*sin(t*2.1)+.62*flap,fold,h);
}

// Five staff lines reduce to three at this scale. Their common travelling wave
// makes a quiet space between the singer and the two large notes.
function music(img,t,m,u,hour,trill,lift) {
  for(let j=0;j<3;j++) {
    const path=[];
    for(let k=0;k<=20;k++) {
      const x=68+3*k, y=23+13*sin(k*.12)+j*(k*.28+1)+2.3*sin(t*3-k*.22)+lift;
      path.push(x,y,.38+.23*sin(Math.PI*k/20));
    }
    pen(img,cherry,path,.35);
  }
  for(let i=0;i<2;i++) {
    const f=fract(t*.43+i*.5), a=sin(Math.PI*f);
    note(img,73-9*f+1.2*sin(f*TAU),20-19*f+lift,.81+.32*f,.35*sin(t*3+i),i ? ice : rose,a*a);
  }
  // A little note already in flight splits into a shower on the hour.
  for(let i=0;i<3;i++) {
    const f=fract(t*.255+i/3);
    const arc=sin(Math.PI*f);
    note(img,73+53*f,29+14*arc+f*12+2*sin(t*3+i)+lift,.62+.53*arc,.8*sin(t*2+i),i===1 ? gold : rose,arc*arc);
  }
  const out=step(-.54,-.02,u), into=step(.02,.53,u);
  const gain=u<0 ? 1-out : into;
  for(let j=0;j<2;j++) {
    const x=88.7+24.65*j+.46*sin(t*2+j);
    const y=26.2-4.7*j+1.7*sin(t*3.14-j*.84)+.62*sin(t*1.64+j);
    const flight=u<0 ? 1 : gain, overshoot=pulse(u,.6+.12*j,.39);
    const xx=73+(x-73)*flight+(u<0 ? out*6 : 1.36*overshoot);
    const yy=23+(y-23)*flight+(u<0 ? -14*out : -3.1*overshoot)+lift;
    numeral(img,true,j ? m%10 : Math.floor(m/10),xx,yy,(1.43+j*.085)*gain*(1+.059*overshoot),
      -.07+.1*j+.058*sin(t*3.2+j)+.25*(1-gain),min(1,gain*2.5));
  }
  const spark=trill+step(-.78,-.45,u)*(1-step(.02,.7,u));
  if(spark>0) for(let i=0;i<(hour ? 13 : 5);i++) {
    const phase=clamp((u+.79)/(hour ? 2.95 : 1.42));
    const x=70+phase*(24+6*(i%7)), y=22+phase*(-47+15*(i%6))+4*sin(i+phase*TAU);
    note(img,x,y,.46+.44*phase,sin(i+phase*3),[ice,berry,lemon][i%3],min(1,spark)*sin(phase*Math.PI));
  }
}

export default {
  name:'Firecrest',
  blurb:'Read the hours in the turquoise wing bars and the minutes in the rising notes. The little singer sheds a trill each minute and springs off its twig for the hour.',
  // Smoke preserves the points of the feathers and the fine staff against black.
  layouts:['hub-x2'], look:'smoke', fps:60, brightness:.49, dither:true,
  frame(ctx) {
    const img = ctx.state.img ??= new Float32Array(W*H*3);
    img.fill(0);
    const h=ctx.date.getHours(), m=ctx.date.getMinutes(), s=secOf(ctx.date);
    const t=ctx.date.getTime()/1000;
    // Straddle the change. Both pairs always come from the current wall
    // time. The departing notes have left the board before the new attack.
    const u=s>30 ? s-60 : s, hour=u<0 ? m===59 : m===0;
    const trill=hour ? step(-1.2,-.1,u)*(1-step(.66,2.25,u)) : 0;
    const lift=hour ? pulse(u,.19,.91)+.42*pulse(u,1.45,.38) : 0;
    const fold=hour ? (u<0 ? 1-step(-.44,-.01,u) : step(.01,.46,u)) : 1;
    const flap=trill*(.55+.41*sin(15*u));
    const bend=.39*sin(t*3.1)+.51*sin(t*2.15)+
      (hour ? 2.5*pulse(u,-.92,.35)-1.85*lift+1.52*pulse(u,1.12,.28) : 0);
    const breath=pulse(u,-.17,1.13);
    const open=max(.52+.34*sin(t*8.1)+.14*sin(t*12.3),breath);
    const crest=.45+.22*sin(t*3.47)+.46*breath+.27*trill;
    const blink=max(pulse(fract(t/4.25)*4.25,1.12,.14),pulse(fract(t/8.5)*8.5,1.42,.12));
    music(img,t,m,u,hour,trill,-1.75*lift);
    branch(img,t,bend);
    singer(img,t,h,bend,lift,open,crest,fold,flap,blink);
    blitGrid(ctx,img,1-.57*ctx.night);
  },
};
