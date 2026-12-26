// The Nectar Collector. A hinged hummingbird hovers beside a camellia.
// The upper tendrils of the flowering scroll are the hours. Below it
// are the minutes. On the stroke the bird sips, drawing liquid enamel
// down to the flower, which feeds a fresh pair of wire ornaments.
//
// A quiet bottle-green field with warm brass cloisons, lapis and jade
// feathers, scarlet throat and blossom. Only the numerals use broad
// fills of ivory and honey, so the time survives the glints and shade.
// About 99 KiB in ROM for the panel, enamel pieces and distance tables.
// No extra screens, history or per-minute drawing in RAM.
import { TAU, cos, sin, progress, ease, to565, from565 } from '../js/kit.js';
import { GOLD, SUN, panel, camellia, winter, tail, wing, fan, body } from './cloisonne-cells.js';
import { letter, nectar } from './cloisonne-type.js';

const AA = {aa:true}, RB=0xff00ff;
function sample(a,b,c,d,u,v) {
  const h=(16-u)*(16-v), j=u*(16-v), k=(16-u)*v, l=u*v;
  const rb = (a&RB)*h + (b&RB)*j + (c&RB)*k + (d&RB)*l;
  const ga = ((a>>>8)&RB)*h + ((b>>>8)&RB)*j + ((c>>>8)&RB)*k + ((d>>>8)&RB)*l;
  return ((rb>>>8)&RB) | (ga&0xff00ff00);
}

// Rotate each rigid piece about a pin on the drawing. Sixteen subpixel
// positions in each direction. The outer frame of every part is clear.
function pin(g,part,px,py,x,y,angle,zoom,flash=0) {
  const {w,h,data} = part;
  const c=cos(angle), s=sin(angle);
  const ix=px-part.x, iy=py-part.y;
  const cx=x+zoom*((w/2-ix)*c-(h/2-iy)*s);
  const cy=y+zoom*((w/2-ix)*s+(h/2-iy)*c);
  const rx=(Math.abs(c)*w + Math.abs(s)*h)*zoom*0.5+1;
  const ry=(Math.abs(s)*w + Math.abs(c)*h)*zoom*0.5+1;
  const x0=Math.max(0,Math.floor(cx-rx)), x1=Math.min(160,Math.ceil(cx+rx));
  const y0=Math.max(0,Math.floor(cy-ry)), y1=Math.min(80,Math.ceil(cy+ry));
  const a=Math.round(4096*c/zoom), b=Math.round(4096*s/zoom);
  const add = (flash*100)|0;
  let cost=0;
  for(let j=y0;j<y1;j++) {
    let u = ((ix-0.5)*4096 + (x0+0.5-x)*a + (j+0.5-y)*b)|0;
    let v = ((iy-0.5)*4096 - (x0+0.5-x)*b + (j+0.5-y)*a)|0;
    for(let i=x0;i<x1;i++,u+=a,v-=b) {
      if (u<0 || v<0 || u>=((w-1)<<12) || v>=((h-1)<<12)) continue;
      const p=(v>>12)*w + (u>>12);
      const q=data[p], r=data[p+1], t=data[p+w], z=data[p+w+1];
      if((q|r|t|z)===0) continue;
      const ink=sample(q,r,t,z,(u>>8)&15,(v>>8)&15);
      const alpha=ink>>>24;
      const k=j*160+i;
      let colour = ink&0xffffff;
      if(alpha<255) {
        const under = from565(g.buf[k]), off=255-alpha;
        colour += ((((under&RB)*off)>>>8)&RB) | ((((under&0xff00)*off)>>8)&0xff00);
      }
      if (add>0 && alpha>200) {
        colour = (((((colour&RB)*(256-add)+(SUN&RB)*add)>>>8)&RB) |
                  ((((colour&0xff00)*(256-add)+(SUN&0xff00)*add)>>8)&0xff00));
      }
      g.buf[k]=to565(colour);
      cost++;
    }
  }
  g.cost.box += 4*(x1-x0)*(y1-y0);
  g.cost.shade += cost;
  g.cost.px += cost;
}

function bird(g,t,sip,flare) {
  const beat=t*TAU;
  const x = -1.6+1.05*sin(beat/4) + 3*sip - 5*flare;
  const y = 0.32+1.5*cos(beat/3) + 0.64*cos(beat) + 3*sip - 3*flare;
  const a = -0.26+0.31*cos(beat+0.85) + 0.07*flare;
  pin(g,fan,42,35,42+x,35+y, -0.05 - 0.28*sin(beat)+0.28*flare,0.88);
  pin(g,tail,39,49,39+x,49+y, 0.13*sin(beat/2) - 0.16*flare,0.89);
  pin(g,body,43,35,43+x,35+y,0,1);
  // Long, precise point of the bill touching the stamens as the wing lifts.
  g.fillPolygon([[64+x,27+y],[86+x,35+y+3*flare],[64+x,31+y]],0x281721,AA);
  g.thickLine(65+x,27.6+y,85+x,34.9+y+3*flare,1.12,GOLD,AA);
  g.fillCircle(58+x,27.6+y,3.13,0x081023,AA);
  g.fillCircle(59+x,26.5+y,1.08,SUN,AA);
  const blink = 1-ease.inOutQuad(progress(Math.abs(t%7.5-3.1),0,0.14));
  if (blink>0) {
    g.fillEllipse(58+x,27.6+y,3.8,3.7*blink,0x08787a,{aa:true,a:blink});
    g.thickLine(55.5+x,27+y,60.6+x,28.4+y,1.2,0x142030,{aa:true,a:blink});
  }
  pin(g,wing,42,35,42+x,35+y,a,0.71+0.14*(a+0.57),0.15*(1+sin(beat+0.6))+0.35*flare);
}

function blossom(g,t,level,hour,midnight) {
  const w = t*TAU;
  const k = 0.85 + 0.055*sin(w) + (hour?0.43:0.17)*level;
  pin(g,camellia,0,0,85,40,0.25*sin(w/5)+0.86*level,k,level*0.2);
  if (midnight && level>0.225) {
    const frost = progress(level,0.18,1);
    pin(g,winter,0,0,85,40,0.25*sin(w/5)+0.86*level,k*frost,0);
  }
  g.fillCircle(84,39.2,1.05+1.68*level,SUN,AA);
}

export default {
  name:'Nectar Collector',
  blurb:'A hummingbird sips from an enamel camellia. Its brass tendrils carry ivory hours above honey minutes. Watch the drops run home at each turn.',
  fps:60,
  frame(g,ctx) {
    ctx.lcd.backlight(1-0.60*ctx.night);
    const f=ctx.fields, s=f.sec, b=s<30?s:s-60;
    const age=Math.abs(b), hour=b<0 ? f.m===59 : f.m===0;
    const midnight=hour && (b<0 ? f.h===23 : f.h===0);
    const t=s;
    const sip=1-ease.inOutQuad(progress(age,0.08,1.26));
    const peck=1-ease.inOutQuad(progress(Math.abs(s%10-6),0.06,0.82));
    const flare = hour ? sip : 0;
    g.draw(panel,0,0);
    // Reflection of the open kiln passing over the fired panel.
    if (hour && age<1.8) {
      const pos = -48 + 244*progress(b,-1.8,1.8);
      const q = 1-ease.inOutQuad(progress(age,0.57,1.8));
      const c = midnight ? 0xe2fefa : 0xe55f25;
      g.fillPolygon([[pos,0],[pos+39,0],[pos+8,80],[pos-31,80]],c,{aa:true,a:0.12*q});
      g.fillPolygon([[pos+3,0],[pos+10,0],[pos-21,80],[pos-28,80]],SUN,{aa:true,a:0.12*q});
    }
    bird(g,t,sip+peck,flare);
    blossom(g,t,sip+0.16*peck,hour,midnight);
    const digits = f.hh + f.mm;
    for(let j=0;j<4;j++) {
      const x = 102 + 25*(j%2), y = j<2 ? 6 : 48;
      const wait = j<2 && !hour ? 10 : age;
      if (hour && age<0.36) {
        const bloom = 1-ease.inOutQuad(age/0.36);
        if (bloom>0.07) pin(g,midnight?winter:camellia,0,0,x+8,y+12.5,j+3.5*b,0.91*bloom,0.15*bloom);
      }
      letter(g,x,y,digits[j],j>=2,t,wait,j);
      nectar(g,x,y,digits[j],wait,j);
    }
  },
};
