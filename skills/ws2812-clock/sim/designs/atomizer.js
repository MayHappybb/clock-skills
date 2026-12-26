// Eau de Chat. The short upper arm of the L is the braided squeeze bulb,
// the lower arm is a cut-glass cat and its long, curling sneeze. The two
// scripts use the same jasmine cuts at quite different pitches: tightly
// couched gold on the bulb, drifting atomised droplets in the air.
// A close opal sheet keeps the small mist and eye highlights connected
// at a distance. The script counters remain open at a 0.3 mm air gap.
// Three chained panels at 8 MHz need 192 KB of DMA memory for double
// buffering (PSRAM). With transition bit 4, values under 32/255 distort.
// Keep the glass highlights, woven script and mist cores above that band.
import { clamp, hash, mix, secOf, smoothstep, blitGrid, TAU } from '../js/kit.js';
import { THREAD } from './atomizer-script.js';
import { Paint } from './tapshoes-paint.js';

const p = new Paint(128,128);
const {sin, cos, PI, abs, sqrt} = Math;
const BLACK = [0,0,0], GOLD = [1,0.46,0.05], TARNISH = [0.28,0.068,0];
const GILT = [1,0.81,0.3], PEARL = [1,0.91,0.75], ROSE = [1,0.085,0.31];
const INK = [0,0,0.044], JADE = [0,0.45,0.54], GLASS = [0.31,1,0.87], BLUE = [0,0.15,0.37];
const LILAC = [0.32,0.16,1], AMETHYST = [0.15,0,0.32], VIOLET = [0.64,0.3,0.94];
const MINT = [0.35,1,0.83], WHITE = [0.86,1,1], PINK = [1,0.39,0.63];
const hue = [PINK,GLASS,VIOLET,GILT,PEARL];
const windowed = (x,a,b,c,d) => smoothstep(a,b,x)*(1-smoothstep(c,d,x));

function glint(x,y,size,k) {
  p.glow(x,y,1.4,size,WHITE,k);
  p.glow(x,y,size*0.8,1.45,WHITE,k);
}

function blossom(x,y,r,a,k,c) {
  for (let j=0;j<5;j++) {
    const u=a+TAU*j/5;
    p.line(x+cos(u)*r*0.25,y+sin(u)*r*0.25,x+cos(u)*r*0.78,y+sin(u)*r*0.78,r*0.24,c,k);
  }
  p.oval(x,y,r*0.34,r*0.34,GOLD,k);
}

// Braided air line from a little gold ferrule at the end of the bulb.
// When squeezed, a bright pressure pulse runs along the braid to the jet.
function braid(x,y,t,turn) {
  const pulse=clamp((turn+0.59)*2.2);
  for (let j=0;j<=50;j++) {
    const u=j/50, v=1-u;
    const X=x*v*v*v+3*(2+1.3*cos(t*PI/2))*v*u+27*u*u*u;
    const Y=y*v*v*v+3*(y+3)*v*v*u+3*75*v*u*u+70*u*u*u;
    p.oval(X,Y,1.87,1.87,j%3 ? TARNISH : GOLD);
    if (j%3===0) p.glow(X-0.4,Y-0.7,1.55,1.55,GILT,0.87);
    p.glow(X,Y,3,3,GILT,clamp(1-abs(u-pulse)*12)*sin(PI*pulse));
  }
  p.oval(x+1,y-1,4.3,4.1,GOLD);
  p.oval(x+1,y-1,2.65,2.5,TARNISH);
}

// Satin and gold thread on opposite diagonals. At the hour the hour
// embroidery folds completely inside the pleat before the bellows refill.
function bulb(h,t,turn,hour,squeeze,midnight) {
  const cx=32+sin(t*PI/3), cy=26+0.65*cos(t*PI/2);
  const fold=hour ? windowed(turn,-0.58,-0.04,0.04,0.62) : 0;
  const sx=1-0.22*squeeze-0.44*fold+0.018*sin(t*PI);
  const sy=1+0.085*squeeze+0.047*fold, rx=28*sx, ry=21.7*sy;
  braid(cx-rx*0.85,cy+ry*0.46,t,turn);
  // A swinging silk fringe gives away the pressure change even from afar.
  const ox=cx+0.79*rx, oy=cy+0.57*ry, swing=2.5*sin(t*PI*0.75)+squeeze*5.5;
  const bx=ox+swing, by=oy+9;
  p.line(ox,oy,bx,by,1.25,GOLD);
  for (let j=-3;j<=3;j++)
    p.line(bx,by,bx+j*1.25+swing*0.32,by+10-abs(j)*0.42+0.6*sin(t*PI+j),0.88,j%2 ? ROSE : PINK);
  p.oval(bx,by,3.45,3.45,GOLD); p.oval(bx-0.6,by-0.67,1.7,1.65,PEARL);
  const rgb=p.rgb;
  for (let y=0;y<56;y++) for (let x=0;x<64;x++) {
    const u=(x-cx)/rx, v=(y-cy)/ry, r=sqrt(u*u+v*v);
    if (r>1.03) continue;
    const i=3*(y*128+x), a=clamp(0.5+(1-r)*ry);
    const diamond=clamp((cos(19*u+2*v)*cos(17*v-2*u)-0.39)*1.7);
    const edge=smoothstep(0.46,0.92,r);
    const gl=clamp(1-abs(u+0.36+0.35*v)*2.3)*edge;
    const light=0.095+edge*(0.35+0.25*diamond)+gl*0.44;
    rgb[i]+=a*(light-rgb[i]); rgb[i+1]+=a*(gl*0.096-rgb[i+1]);
    rgb[i+2]+=a*(0.066+0.25*edge+0.4*gl-rgb[i+2]);
  }
  for (let j=0;j<52;j++) {
    const a=j*TAU/52;
    p.oval(cx+rx*cos(a),cy+ry*sin(a),0.74,0.74,j%2 ? PINK : GOLD);
  }
  // The braid gathers towards the centre in both dimensions. A purely
  // horizontal squeeze can briefly turn any pair of digits into "11".
  const spread=sx*(1-fold)**0.37, gather=sy*(1-fold)**0.86;
  const gleam=cos(PI*t/3)*21;
  if (spread>0.065) {
    for (let j=0;j<2;j++) {
      const thread=THREAD[j?h%10:Math.floor(h/10)];
      for (let k=0;k<thread.length;k+=3) {
        const X = (j*20.2+0.735*(thread[k]-10.5)-10.1)*spread;
        const Y = (thread[k+1]-15)*gather*0.75 + X*0.075*sin(PI*t/3);
        const r=thread[k+2]*0.83;
        p.oval(cx+X,cy+Y,r*spread,r*gather,GILT,smoothstep(0.1,0.33,spread));
        if (k%12===0) p.glow(cx+X,cy+Y,1.55,1.25,PEARL,clamp(1-abs(X-gleam)*0.21)*spread);
      }
    }
  }
  // The gold thread gathers into a jasmine rosette as the bulb closes.
  // The midnight rosette opens into a spray of silver stars.
  const bud=smoothstep(0.72,0.995,fold);
  if (bud>0) {
    blossom(cx,cy,7.6*bud,turn*4,bud,midnight ? GLASS:PEARL);
    glint(cx,cy,4.5,bud);
    if (midnight) for(let k=0;k<4;k++) {
      const a=k*PI/2+turn*4;
      glint(cx+cos(a)*8,cy+sin(a)*9,3.6,bud);
    }
  }
  for (const d of [-1,1]) {
    const xx=cx+d*rx*0.05, yy=cy+d*ry*0.84;
    p.poly([xx-4*sx,yy, xx,yy-1.7, xx+4*sx,yy,xx,yy+1.7],GOLD);
  }
}

// The bottle is built from cut facets, including the ears. A shifting
// reflected window and a few air bubbles play over the bevels.
function bottle(t,sneeze,bloom,night) {
  const lift=sneeze*1.6;
  const tilt=sin(t*PI/2)*0.8;
  p.glow(32,123,31,4.5,LILAC,0.56);
  p.poly([12,115,52,115,55,122,51,125,12,125,9,121],BLUE);
  p.line(11,122,52,122,1.1,GLASS);
  p.line(17,124,49,124,0.56,GILT);
  p.poly([15,85,23,80,41,80,51,85,58,100,54,112,42,120,21,120,9,112,5,100],INK);
  p.poly([19,83,32,79,46,83,52,104,47,111,31,118,16,110,11,96],AMETHYST);
  for (const d of [-1,1]) {
    const X=u=>32+d*u;
    const point=73+lift+tilt*d, tip=X(21+1.6*sneeze);
    p.poly([X(8),85,tip,point,X(23),96],JADE);
    p.poly([X(13),86,tip-d*2,point+4,X(21),92],ROSE);
    p.poly([X(19),84,tip,point,X(22),91],GLASS,0.6);
    p.poly([X(20),86,X(27),98,X(24),111,X(15),117,X(10),100],BLUE);
    p.poly([X(23),92,X(27),98,X(24),111,X(21),103],JADE);
    p.poly([X(24),111,X(18),108,X(12),118,X(21),115],LILAC);
    p.poly([X(11),119,X(21),115,X(15),119,31,120],GLASS);
    const gl=0.48+0.4*sin(t*PI/2+d);
    p.poly([X(21),89,X(25),99,X(23),109,X(20),105],GLASS,gl);
    p.stroke([tip,point,X(23),90,X(27),98,X(24),111,X(13),119,32,120],0.75,GLASS);
    p.stroke([tip,point,X(11),81,32,80],0.7,GILT);
    // Tiny champagne bubbles seen through the violet perfume.
    for (let k=0;k<6;k++) {
      const u=(hash(k,9*d)+t/3)%1;
      p.glow(X(14+hash(k,d)*8+sin(k+u*6)),114-20*u,1.65,1.65,PEARL,sin(PI*u));
    }
    // Almond eyes turn up to watch the spray, then pinch shut.
    const x=X(10), y=97+lift;
    const blink=windowed(t%5,2.7,2.81,2.87,3.02);
    const wide=clamp(1-Math.max(sneeze,blink));
    const ry=0.68+(4.8+bloom)*wide;
    p.oval(x,y,7.55,ry+1.6,INK);
    p.line(x+d*4,y-1,x+d*7.7,y-5.2,0.95,GILT);
    p.oval(x,y,6.2,ry,mix(GILT, GLASS, night));
    const gaze=1.8+sin(t*PI/2+1)*1.05;
    p.oval(x+gaze,y-0.35,1.8+1.2*bloom,ry*0.90,BLACK,wide);
    p.glow(x+gaze+0.7,y-1.7,1.5,1.5,WHITE,wide);
    // Two pairs of long gilt whiskers flex with the sneeze.
    p.line(X(9),107,X(29),103+tilt*d-lift,0.53,GILT);
    p.line(X(10),109,X(28),111+lift,0.56,GOLD);
    p.stroke([32,107,X(3),110+lift,X(6),108],0.75,PEARL);
  }
  p.poly([28,104,32,103,36,104,32,108],ROSE);
  p.line(30,104,33,104,0.54,PINK);
  // Bevelled forehead, a heart-cut jewel and the little brass pump.
  p.poly([21,84,32,80,43,84,35,92,32,99,29,92],JADE,0.85);
  p.poly([27,84,32,81,37,84,32,93],GOLD);
  p.poly([29,85,32,83,35,85,32,90],ROSE);
  p.poly([25,82,26,69,37,69,39,82],TARNISH);
  p.line(28,70,28,80,1.3,GILT);
  p.line(35,70,35,81,1.4,GOLD);
  for(let j=0;j<3;j++) p.line(24,77+j*2.5,40,77+j*2.5,0.82,j%2?GILT:GOLD);
  p.line(30,70+lift,56,70+lift,2.2,GOLD);
  p.line(30,69+lift,56,69+lift,0.72,PEARL);
  p.line(57,68+lift,57,72+lift,1.67,GILT);
  p.line(59,69+lift,59,71+lift,1.12,TARNISH);
  p.oval(32,68+lift,8.4,3.6,GOLD);
  p.oval(32,66.5+lift,6.5,2.35,GLASS);
  p.line(28,66+lift,33,66+lift,0.69,WHITE);
  glint(14,81,6,clamp(cos(PI*t/2))**5);
  glint(53,113,6,clamp(sin(PI*t/2))**5);
}

function spray(t,sneeze,bloom) {
  // This thin stream persists between puffs, always feeding the script.
  for (let j=0;j<70;j++) {
    const v=(t/2+hash(2,j))%1, x=58+v*(22+46*hash(j,2));
    const y=70+1.6*sneeze + v*(10+18*hash(j,6)) + 9*v*sin(v*3+j);
    const light = sin(PI*v)**2*(0.34+0.56*sneeze);
    p.glow(x,y,1.34,1.23,hue[j%5],light);
  }
  for(let k=0;k<5;k++) {
    const a=t*PI+k;
    p.glow(62+3*k,71+k*2+sin(a),6+k*2,3+k*1.4,k%2 ? LILAC:JADE,(0.12+sneeze*0.27+bloom*0.09));
  }
}

function minute(num,slot,t,turn) {
  const trace=THREAD[num];
  const X=68.5+slot*28+0.94*sin(t*PI/2+slot);
  const Y=73+slot*8+1.95*cos(t*PI/3+slot);
  const old=turn<0;
  for(let i=0;i<trace.length;i+=3) {
    const seed=hash(i,slot), angle=seed*TAU;
    const ripple=sin(t*PI+0.22*trace[i+1]+slot);
    const width=trace[i+2]*(0.94+0.06*cos(i*0.18-t*PI));
    let x=X+trace[i]+ripple*0.54, y=Y+trace[i+1]*1.16+0.48*sin(t*PI/2+i*0.047);
    // Every droplet departs to the right on its own curved trajectory.
    // The nozzle strikes the next minute as a fresh fan, after :00.
    const cohere=old ? 1-smoothstep(-0.68+0.24*seed,-0.041,turn)
      : smoothstep(0.035+0.11*seed,0.45+0.29*seed+0.05*slot,turn);
    const release=1-cohere, bright=clamp(cohere*3);
    if (bright<=0) continue;
    if (old) {
      x+=release*(26+34*seed)+sin(angle)*release*6;
      y+=release*(-14+20*cos(angle));
    } else {
      x=59+cohere*(x-59) + release*cohere*20*sin(angle);
      y=72+cohere*(y-72) + release*cohere*24*cos(angle);
    }
    const size=0.38+cohere*width*0.83;
    if (i%6===0)
      p.glow(x+sin(angle)*release*3,y+cos(angle)*release*3,size*2.5,size*2.5,slot?VIOLET:JADE,0.15*bright);
    const tint=slot ? PINK:MINT;
    p.oval(x,y,size,size,tint,bright*0.83);
    if (release>0) p.glow(x,y,size*1.2,size*1.2,hue[(i/3)%5],release*bright);
    p.oval(x-0.38,y-0.45,size*0.58,size*0.58,WHITE,cohere**2*0.79);
    // Beads riding the curls rise clear of the pen stroke.
    if(i%15===0) {
      const shine=clamp(cos(i*0.36-t*PI))**9;
      glint(x,y,4.9,cohere*shine);
    }
    if(i%9===0) {
      const age=(seed+t/2)%1;
      p.glow(x+sin(angle)*age*7,y-age*11,1.47,1.47,hue[(i/3)%5],bright*sin(PI*age)*0.76);
    }
  }
}

function bouquet(t,turn,midnight) {
  // Let the flowers split around the two letters, leaving their counters
  // free. Three blossom knots travel up the braid to answer the puff.
  for (let j=0;j<4;j++) {
    const u=clamp((turn+0.4-0.18*j)/1.9), k=sin(u*PI);
    const x=10+42*u, y=54+4*cos(PI*u);
    if (midnight) glint(x,y,8,k);
    else blossom(x,y,4.8,PI*t+j,k,j%2 ? PINK:PEARL);
  }
  for(let j=0;j<(midnight?24:14);j++) {
    const u=clamp((turn+0.38-1.1*hash(j,2))/2.22);
    if(u===0 || u===1) continue;
    const arc=sin(PI*u), low=j%2;
    const x=58+u*71-(low?26:0)*arc;
    const y=70+(low ? 54 : 5)*u + (low ? 22+3*hash(j,4): -3+4*hash(j,7))*arc;
    if (midnight) glint(x,y,4+4*hash(j,8),arc);
    else blossom(x,y,2.7+2.3*hash(j,8),t*PI+j,arc,hue[j%5]);
  }
}

export default {
  name:'Eau de Chat',
  blurb:'Gold hours on a silk squeeze bulb. A cut-glass cat sneezes the minutes into jasmine mist and sprays a whole bouquet on the hour.',
  layouts:['hub-stair'], look:{look:'opal',gap:0.3}, brightness:0.49, dither:true, fps:60,
  frame(ctx) {
    const s=secOf(ctx.date), h=ctx.date.getHours(), m=ctx.date.getMinutes();
    const t=h*3600+m*60+s, turn=s>30?s-60:s;
    const hour=turn<0 ? m===59 : m===0, midnight=hour && (turn<0?h===23:h===0);
    const squeeze=windowed(turn,-0.67,-0.055,0.033,0.87);
    const sneeze=windowed(turn,-0.29,-0.03,0.12,0.49);
    const bloom=hour ? windowed(turn,-1.2,-0.35,2.1,3.34) : 0;
    p.rgb.fill(0);
    bulb(h,t,turn,hour,squeeze,midnight);
    bottle(t,sneeze,bloom,midnight ? bloom : 0);
    spray(t,sneeze,bloom);
    if(hour) bouquet(t,turn,midnight);
    minute(Math.floor(m/10),0,t,turn);
    minute(m%10,1,t,turn);
    blitGrid(ctx,p.rgb,1-ctx.night*0.48);
  },
};
