// The Great Sprat Act. One patient walrus under a single point of contact,
// a unicycle and a mouse with a spinning lantern on each end of his pole.
// The tent narrows to one panel above the act. The two side arms are just
// deep enough for the lanterns and the lower panel is the walrus and its drum.
//
// On this five-panel chain double buffering needs 320 KB of DMA memory
// (PSRAM). The 8 MHz model gives 71 Hz, transition bit 5. The brass and
// paper lights carry the image even if shadows below 64/255 are crushed.
import { blitGrid, hash, smoothstep, TAU, clamp, secOf } from '../js/kit.js';
import { Paint } from './tapshoes-paint.js';
import { cutPair } from './belltent-poster.js';
import { globe } from './belltent-globes.js';
import { mouse, pole, walrus } from './belltent-act.js';

const p = new Paint(192,192);
const {sin,cos,PI}=Math;
const CREAM=[1,0.84,0.54], CANVAS=[0.73,0.4,0.14], GOLD=[1,0.49,0.06], WINE=[0.19,0,0.036];
const RED=[0.91,0,0.055], TEAL=[0,0.54,0.53], BLUE=[0,0.135,0.21], ICE=[0.36,1,1];
const PALETTE=[CREAM,TEAL,GOLD,RED];
const windowed=(x,a,b,c,d)=>smoothstep(a,b,x)*(1-smoothstep(c,d,x));

function bunting(t,show,midnight) {
  // Nine scallops of canvas. The wind lifts the pennant, ribs and trim
  // by slightly different amounts. Flags only open out for the grand trick.
  const apex=95.5+1.6*sin(t*PI*0.5);
  p.line(apex,3,apex,20,0.77,GOLD);
  let last=4;
  for (let j=0;j<22;j++) {
    const y=4+1.76*sin(t*PI*2-0.29*j);
    const w=9-j*0.38;
    p.poly([apex+j,last,apex+j+1,y,apex+j+1,y+w,apex+j,last+w+0.38],RED);
    p.glow(apex+j,y+w*0.5,1.2,1.5,CREAM,j>2 && j<10?0.87:0);
    last=y;
  }
  p.oval(apex,2.3,1.65,1.65,CREAM);
  p.poly([64,49,127,49,127,74,119,69,116,56,75,56,72,69,64,74],WINE);
  const billow=(j)=>49+2.6*cos(j*PI/4.5)+sin(t*PI+j*0.56);
  for (let j=0;j<9;j++) {
    const x=63.5+j*64/9, xx=x+64/9;
    const y=billow(j), yy=billow(j+1);
    const c=j%2 ? CANVAS : RED;
    p.poly([apex,16,x,y,xx,yy],c);
    p.line(apex,16,x,y,0.55,WINE,0.5);
    p.oval((x+xx)/2,(y+yy)/2+1.35,3.62,5,c);
    p.line(x,y,xx,yy,1,GOLD);
    const f=0.54+0.42*cos(PI*t*2+j*0.77);
    p.glow(x+3.5,y+3.65,2.3,2.3,CREAM,f*(0.65+show));
  }
  for(const d of [-1,1]) {
    const edge=d<0?64:127;
    p.line(apex,16,edge,billow(d<0?0:9),0.82,CREAM);
    for(let i=0;i<8;i++) {
      const q=(i+0.6)/8, x=apex*(1-q)+edge*q;
      p.glow(x,16+(billow(d<0?0:9)-16)*q,2.5,2.5,CREAM,0.55+show*0.4+0.27*sin(PI*t*2+i));
    }
    if (show>0) {
      const x=95.5+d*23, y=28+4*sin(t*PI+d);
      p.line(x,44,x,y,0.75,GOLD,show);
      p.poly([x,y,x+8*d,y-2+sin(t*PI*2),x+5*d,y+3,x+8*d,y+8,x,y+8],midnight?ICE:TEAL,show);
    }
  }
}

function flash(x,y,r,c,k) {
  p.glow(x,y,1.52,r,c,k);
  p.glow(x,y,r,1.53,c,k);
}

// A shower of paper fish scatters behind the hands. At midnight they
// launch in two streams and leap over the top of the tent.
function shoal(turn,midnight) {
  for (let j=0;j<(midnight?36:20);j++) {
    const d=j%2 ? -1:1, u=clamp((turn+0.22-hash(j,5)*0.88)/2.28);
    if (u<=0 || u>=1) continue;
    const x=95.5+d*(26+12*hash(j,14))*(1-2*u);
    const y=104+20*u-4*u*(1-u)*(midnight?102:79)*(.58+.42*hash(j,22));
    const c=PALETTE[j%4], f=sin(PI*u);
    p.oval(x,y,2.9,1.56,c,f);
    p.poly([x+2*d,y,x+5*d,y-1.6,x+4.6*d,y+1.6],c,f);
    p.glow(x-d,y,1.2,1.2,CREAM,f);
  }
  if (midnight) {
    for(let j=0;j<12;j++) {
      const q=clamp((turn-0.13*j+0.5)*0.66);
      const x=68+hash(10,j)*55;
      flash(x,4+hash(20,j)*47,7,ICE,sin(PI*q));
    }
  }
}

function curtain(t,show,midnight) {
  p.rgb.fill(0);
  // Two taut ropes define the top corners of the cross arms.
  for (let d of [-1,1]) {
    const edge=d<0?64:127;
    const y=66+sin(PI*t/2+d);
    p.line(edge,y,edge+d*63,65,0.66,WINE);
    for (let j=0;j<8;j++) {
      const x=edge+(4+8*j)*d;
      p.poly([x-3,65,x+3,65,x+sin(PI*t+j),70+cos(PI*t+j)],j%2 ? BLUE:WINE);
    }
    for(let j=0;j<8;j++) {
      const x=edge+(4+8*j)*d, u=0.5+0.44*cos(t*TAU-j);
      p.glow(x,124.5,2.8,2.8,GOLD,u*(0.75+show)*(midnight?1-show:1));
      if(midnight) p.glow(x,124.5,2.8,2.8,ICE,u*(0.75+show)*show);
    }
  }
  bunting(t,show,midnight);
  for(let j=0;j<18;j++) {
    const x=66+59*hash(j,2), y=62+61*hash(j,6);
    flash(x,y,2.76,PALETTE[j%4],0.28*(1+cos(t*PI+j)));
  }
}

export default {
  name:'The Great Sprat Act',
  blurb:'A mouse cycles on a walrus’s nose. The minute lantern spins to reveal a fish. Both spin on the hour.',
  layouts:['hub-cross'], look:{look:'opal',gap:0.44}, brightness:0.5, dither:true, fps:60,
  frame(ctx) {
    const h=ctx.date.getHours(), m=ctx.date.getMinutes();
    const s=secOf(ctx.date), t=h*3600+m*60+s;
    const turn=s>30?s-60:s, hour=turn<0?m===59:m===0;
    const midnight=hour && (turn<0?h===23:h===0);
    const show=hour ? windowed(turn,-1.28,-0.25,1.45,3.58) : 0;
    const fidget=windowed(turn,-1.22,-0.31,0.28,1.22);
    const cache=ctx.state;
    if(cache.hour!==h) {cache.hour=h; cache.left=cutPair(h,cache.left);}
    if(cache.minute!==m) {cache.minute=m; cache.right=cutPair(m,cache.right);}
    // One shifting support. All four contact points are solved from the
    // same wheel height so the act stays in balance during the wobble.
    const x=95.5+3.1*sin(PI*t/2)+1.32*fidget*sin(TAU*t);
    const tip=125.65+0.75*cos(PI*t*1.5)-1.38*show;
    const tilt=0.042*sin(PI*t*0.75+0.83)+0.009*fidget*cos(PI*t*3);
    const gaze=cos(PI*t/2)*(1-fidget)+fidget*(hour?0:1);
    curtain(t,show,midnight);
    if(hour) shoal(turn,midnight);
    pole(p,x,tip-30,tilt);
    walrus(p,t,x,tip,gaze,show);
    mouse(p,t,x,tip,tilt,show,gaze);
    for(let slot=0;slot<2;slot++) {
      const d=slot?1:-1, bx=(slot?159:32)+(x-95.5)*0.37;
      const by=tip-30+(bx-x)*tilt, r=slot ? 26.5:24.8;
      // Both hemispheres make the trip. At :00 the visible hemisphere
      // contains only a fish. Relight the new cut as it rolls back into view.
      const spin=slot || hour ? smoothstep(-0.755,0.755,turn) : 0;
      const yaw=0.105*sin(PI*t/2+d)+d*(TAU*spin+0.24*sin(TAU*spin));
      const roll=0.114*sin(PI*t/2+d)-tilt*0.85;
      globe(p,slot,bx,by,r,yaw,roll,slot?cache.right:cache.left,0.5+0.5*sin(PI*t+d));
      flash(bx-0.42*r,by-0.77*r,3.65,CREAM,0.51+0.46*sin(PI*t*2+d));
    }
    blitGrid(ctx,p.rgb,1-0.49*ctx.night);
  },
};
