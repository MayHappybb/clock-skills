// Spout, on a pair of seamless panels. A slow roll of the whale's back
// carries the hour. The minutes travel up and down a parabolic jet like
// beads on a string. At the hour a calf breaches through the afterglow.
import { clock, canvas, palette } from './_lightbox.js';
import { smoothstep as smooth, clamp, mix, hash, fract } from '../js/kit.js';
const { sin, cos, PI, abs } = Math;
const [night, plum, amber, glow, back, middle, dark, foam, sea, glint, belly, sky, cheek, pearl] =
  palette('101238','8b4779','ff7848','ffcc82','262671','2169bd','0d234e','b2fff7',
          '144c89','48cddd','86aef1','4aa8e9','ff8290','fff7cc');

// Water calligraphy. Paths are drawn in writing order. Redistribute the
// points by length so that they move at constant speed along the loops.
const strokes = [
  [6,0,9,1,11,4,11,10,9,15,6,17,2,16,0,13,0,8,1,4,3,1,6,0],
  [1,5,7,0,6,17,2,17,10,17],
  [0,4,2,1,6,0,9,1,11,4,10,7,7,10,3,12,0,16,0,17,11,17],
  [1,3,4,0,8,0,11,2,10,5,8,7,4,8,8,8,11,11,10,15,7,17,3,17,0,15],
  [8,17,9,0,7,1,0,11,12,11],
  [11,0,2,0,1,8,4,6.5,8,6.5,11,9,11,13,8,16,3,17,0,15],
  [10,0,6,1,2,5,0,10,0,14,3,17,7,17,10,15,11,12,10,9,7,7.5,4,8,0,11.5],
  [0,3,0,0,11,0,6,8,4,13,4,17],
  [5.5,8,1.5,5,1,2.5,4,0,8,0,11,2,10,5,5.5,8,1.5,10,0,13,2,16,5,17,9,16,11,13,10,11,5.5,8],
  [10.5,6,8,9,4,9,1,7,0,3.5,3,0,7,0,10,2,11,5,10,10,7,15,2,17],
].map((path) => {
  const points=[];
  for(let i=2;i<path.length;i+=2) {
    const x=path[i-2], y=path[i-1], dx=path[i]-x, dy=path[i+1]-y;
    const n=Math.ceil(Math.sqrt(dx*dx+dy*dy)/.8);
    for(let j=0;j<n;j++) points.push([x+dx*j/n,y+dy*j/n]);
  }
  points.push(path.slice(-2));
  return points;
});

function seaSky(g, t) {
  for (let y=0;y<53;y++) {
    const f = y / 52;
    const c = f < .74 ? mix(night,plum,f**2) : mix(plum,amber,smooth(.74,1,f));
    g.rect(0,y,128,1,c);
  }
  g.dot(101,50,12,glow);
  for (let i=0;i<24;i++) {
    const x = hash(i)*127, y = hash(i,2)*22;
    const a = .5 + .5*sin(t*1.6+i*14.2);
    if (x<68 || y<4) g.dot(x,y,.75,pearl,a);
  }
  for (let i=0;i<8;i++) {
    const x = fract(hash(i,4)+t*.008)*165-18, y = 31 + hash(i,3)*18;
    g.line(x-5,y,x+6,y,1,glow,.33);
    g.line(x+1,y-1.4,x+11,y-1.4,1,glow,.27);
  }
  for (let i=0;i<3;i++) {
    const x = 14 + i*13 + 8*sin(t*.25+i), y = 8 + i%2*6 + 1.6*sin(t*.97+i);
    const s = 1.4+sin(t*3+i*4);
    g.curve(x-4,y-s,x-1,y-2,x,y,1.15,belly);
    g.curve(x+4,y-s,x+1,y-2,x,y,1.15,belly);
  }
  g.rect(0,50,128,14,sea);
  for(let j=0;j<6;j++) {
    const v=sin(j+t*1.6);
    g.line(94+j*.88+v*2,50+2*j,109-j*.88+v*2,50+2*j,1,glow,.66-j*.08);
  }
}

function spray(g, t, m, p, x0, y0) {
  // The spray collapses back into the blowhole just before the change.
  // Each group of droplets re-enters the jet together, with a slight lag
  // toward the right hand end to carry the eye across the board.
  const u = p<0 ? smooth(-.02,-.85,p) : smooth(.05,1.06,p);
  const reach = Math.min(1, u * 2.1);
  const crest = -3 + 1.1 * sin(t * 1.3);
  function point(dx, dy, q) {
    return [x0 + (dx-x0)*q, y0*(1-q)**2 + 2*q*(1-q)*crest + dy*q*q];
  }
  if (u <= 0 || y0>56) return;
  for (let k=0;k<3;k++) {
    const n=32;
    let last=[x0,y0];
    for(let i=1;i<=n;i++) {
      const q=i/n*.61*reach;
      const next=point(88+k*2,24-4*k,q);
      const thickness = 2.8*(1-q*.8)*reach;
      g.line(...last,...next,thickness,k===1?foam:glint,reach);
      last=next;
    }
  }
  for(let i=0;i<29;i++) {
    const r=fract(hash(i,3)+t*(.43+.28*hash(i)));
    const speed=reach * r, fall=1-r;
    const x=x0+(-17+hash(i,4)*42)*speed;
    const y=y0-4*speed*fall*(13+hash(i,6)*12)+13*r*r*reach;
    g.oval(x,y,.4+hash(i,2)*.72,.85+hash(i)*.7,i%3?sky:foam,sin(PI*r)*reach,.5-r);
  }
  for (let side=0;side<=1;side++) {
    const d = side ? m % 10 : Math.floor(m / 10);
    const points = strokes[d];
    const q = smooth(.16+side*.12,.88+side*.12,u);
    if(q<.02) continue;
    const originX = 79 + side*23, originY = 8 + 1.1*sin(t*2-side);
    for(let layer=0;layer<3;layer++) {
      for(let j=0;j<points.length;j++) {
        const [x,y] = points[j];
        const v = j/points.length;
        const f = clamp(q*1.32-.32*v);
        const endX = originX+x*1.27+(17-y)*.13+.33*sin(3*t+.33*y);
        const endY = originY+y*1.31+.23*sin(4*t+v*7);
        const [xx,yy]=point(endX,endY,f);
        const pulse=sin(19*v-6*t);
        if (layer===0) g.dot(xx,yy+.5,3.45,back,q);
        if (layer===1) g.dot(xx,yy,2.55+.17*pulse,glint,q);
        if (layer===2) g.dot(xx-.42,yy-.65,1.56+.18*pulse,foam,q);
      }
    }
    for (let i=0;i<4;i++) {
      const v=fract(t*.64+i*.25+side*.1);
      const [x,y]=points[Math.floor(v*points.length)];
      g.shine(originX+x*1.27+(17-y)*.13,originY+y*1.31-1,1.56,pearl,q**4);
    }
  }
}

function giant(g, t, h, move) {
  const x=49+1.6*sin(t*.7), y=41+1.6*sin(t*1.37)+move;
  const tail = 2.8*sin(t*2.2);
  const blue = middle;
  g.curve(x-7,y+4,x-31,y+16,x-37,y-10+tail,11,back);
  g.curve(x-15,y+3,x-34,y+11,x-37,y-10+tail,7,blue);
  for (const k of [-1,1]) {
    const tx=x-35+k*5.1, ty=y-14.5+tail;
    g.oval(tx,ty,7,3.9,blue,1,-k*.68);
    g.oval(tx,ty+.78,6.3,2.1,back,.76,-k*.68);
    g.line(tx+k*2,ty-3,tx+k*4,ty-4.5,1.2,sky);
  }
  g.oval(x,y+2,30,17.5,back);
  g.oval(x,y,30.3,16.7,blue);
  g.oval(x+.5,y-5,26.7,11.7,sky,.38);
  g.curve(x-18,y-11,x-4,y-19.2,x+16,y-13.1,1.65,foam,.68);
  g.oval(x+6,y+10,23,6.3,belly);
  g.oval(x-4,y+5,23,7,blue);
  g.oval(x+18,y+6,9.5,4.8,blue);
  g.oval(x-15,y+11,8.1,4.2,back,1,-.68+.16*sin(t*1.7));
  g.dot(x+18.5,y-2,3.6,dark);
  g.dot(x+19.3,y-3.1,1.15,pearl);
  g.oval(x+15.5,y+3,3.8,1.8,cheek);
  g.curve(x+20,y+3,x+24,y+8,x+29,y+2.8,1.75,dark);

  // The hour rides in a patch of ivory pigmentation along the flank.
  for(let k=0;k<2;k++) {
    const pts = strokes[k?h%10:Math.floor(h/10)];
    for(let layer=0;layer<2;layer++) for (let i=0;i<pts.length;i++) {
      const [u,v]=pts[i];
      const xx=x-20.5+u*.91+k*16, yy=y-9.4+v*.96 + (1-k)*.9;
      g.dot(xx,yy,layer?1.68:2.8,layer?pearl:back);
    }
  }
  g.oval(x-3,y-15,3.8,1.18,dark);
  return [x-3, y-15.5];
}

export default {
  name:'Second Spout',
  blurb:'The hour drifts on a whale’s flank. A single breath sends the minutes arching into the sky. Watch for the calf at the top of the hour.',
  layouts:['hub-x2'], look:{look:'opal',gap:.55}, fps:60, brightness:.51, dither:true,
  frame(ctx) {
    const g=canvas(ctx), {t,h,m,phase,hour}=clock(ctx);
    seaSky(g,t);
    const dive=34*smooth(.88,.035,abs(hour));
    const [x,y]=giant(g,t,h,dive);
    spray(g,t,m,phase,x,y);
    const u=(hour+1.08)/2.45;
    if(u>0 && u<1) {
      const xx=78+45*u, yy=57-22*4*u*(1-u), a=2*(u-.5);
      g.oval(xx-8, yy-7*a, 4,2,back,1,a+.62);
      g.oval(xx-9, yy-9*a, 4,1.8,back,1,a-.7);
      g.oval(xx, yy,7.2,4.8,middle,1,a);
      g.oval(xx+1, yy+2,5.6,2.1,belly,1,a);
      g.dot(xx+3,yy-1+a*3,1.2,dark);
    }
    // Rolling combers occlude both whales all the way through the dive.
    for (let i=0;i<128;i++) {
      const yy=55+1.25*sin(i*.24-t*2)+.66*sin(i*.4+t*3)+(i>77?-2:0);
      g.rect(i,yy,1,64-yy,sea);
      g.pixel(i,Math.round(yy),glint,.5);
      const edge=59.5+sin(i*.29+t*2.2)+1.35*cos(i*.15+t*.89);
      g.rect(i,edge,1,64-edge,dark);
      g.pixel(i,Math.round(edge),sky,smooth(-.3,.6,sin(i*.33+t)));
    }
    for (let j=0;j<14;j++) {
      const u = fract(t*.55+j*.314);
      const xx = (j%2?21:80)+u*(hash(j,2)-.5)*27;
      g.dot(xx,56-(8+hash(j,6)*(3+dive*.45))*4*u*(1-u),.67+hash(j,8)*.81,foam,sin(PI*u));
    }
    g.show(.59);
  },
};
