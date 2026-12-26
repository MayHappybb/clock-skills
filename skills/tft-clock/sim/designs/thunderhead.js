// Thunderhead. Out on the highway below a supercell. The hour is sunlight
// breaking through the shelf cloud. Read down to the minutes pouring out
// of its belly. At the minute a downburst hammers the rain into the road.
// On the hour the sun holes close too and a second front hits the funnel.
//
// An old storm-chasing poster in petroleum blue, bruise violet, peach and
// gold. The white of the lightning bleeds into the storm's leading edge.
// Crisp cuts for the cloud banks, soft light only on the discharge.

import { sin, cos, mix, TAU, lerp, progress, ease, clamp, rand } from '../js/kit.js';

const ink = 0x100f2b, deep = 0x161636, wine = 0x41214e, plum = 0x793558;
const teal = 0x15405b, sun = 0xffba53, hot = 0xfff0ab, ice = 0xbcffff;
const smooth = (x,a,b) => ease.inOutQuad(progress(x,a,b));
const sq = x => x*x;

// A broad, windblown brush. Each contour begins with the position and
// radius of a dab. Each subsequent entry takes the pen along a quadratic,
// varying its weight from the previous radius to the new one. Rasterise
// these ten small dies just once. Cloud holes use their depth, falling
// water uses the vertical runs.
const lettering = [
  [[[11,3,2.6],[20,2,20,14,3.2],[20,26,11,26,2.5],[3,26,3,15,3.2],[3,4,11,3,2.6]]],
  [[[4,9,2.5],[9,7,13,3,3.2],[13,15,13,25,3.3]],[[5,26,2.3],[12,25,19,26,2.6]]],
  [[[4,8,3.2],[5,3,12,3,2.7],[20,3,20,9,3.2],[20,14,12,18,3],[5,21,3,26,2.6],[10,25,20,26,3.1]]],
  [[[4,6,2.8],[8,2,13,3,2.5],[20,3,19,8,3],[19,13,10,14,2.5],
    [20,13,20,20,3.1],[20,27,11,26,2.6],[5,26,3,22,2.8]]],
  [[[12,3,2.9],[7,9,3,18,2.7],[8,18,21,18,2.3]],[[16,10,2.6],[15,18,16,26,3.3]]],
  [[[19,3,2.8],[12,4,6,3,2.5],[5,9,4,14,2.9],[10,11,15,13,2.7],
    [20,14,20,20,3.3],[19,27,10,26,2.6],[6,26,3,23,2.8]]],
  [[[17,3,2.8],[4,5,3,18,3.1],[3,26,12,26,2.5],[20,26,20,19,3],
    [20,12,13,12,2.4],[7,12,4,18,2.8]]],
  [[[3,6,2.6],[3,4,4,3,3.1],[11,4,20,3,2.8],[10,15,8,26,3.3]]],
  [[[12,14,2.4],[3,12,4,8,3],[4,3,12,3,2.5],[19,3,19,8,3],
    [19,12,11,14,2.4],[3,16,3,20,3.1],[3,26,12,26,2.5],[20,26,20,20,3.1],[20,16,12,14,2.4]]],
  [[[6,26,2.8],[19,23,20,11,3.1],[20,3,12,3,2.5],[3,3,3,10,3.2],
    [3,17,11,17,2.4],[16,17,19,11,2.8]]],
].map(paths => {
  const density = new Uint8Array(24*29);
  for (const path of paths) {
    let [x,y,r] = path[0];
    for (const [cx,cy,ex,ey,er] of path.slice(1)) {
      for (let i=0; i<=18; i++) {
        const t=i/18, u=1-t;
        const a=x*u*u+cx*2*t*u+ex*t*t, b=y*u*u+cy*2*t*u+ey*t*t;
        const radius=lerp(r,er,t);
        for (let j=Math.max(0,Math.floor(b-radius)); j<Math.min(29,b+radius); j++) {
          for (let k=Math.max(0,Math.floor(a-radius)); k<Math.min(24,a+radius); k++) {
            const v=1-(sq(k+0.5-a)+sq(j+0.5-b))/sq(radius), q=j*24+k;
            if (v>0) density[q]=Math.max(density[q],1+v*254);
          }
        }
      }
      x=ex; y=ey; r=er;
    }
  }
  const runs=[];
  for (let x=0;x<24;x++) {
    for (let y=0;y<29;) {
      if (!density[y*24+x]) { y++; continue; }
      const y0=y;
      while (density[y*24+x]) y++;
      runs.push([x,y0,y]);
    }
  }
  return {density,runs};
});

function sunlight(g, hh, t, shut) {
  const drift=2.8*sin(t*TAU/12);
  for (let n=0; n<2; n++) {
    const mask=lettering[hh[n]].density;
    const x0=87+29*n+drift;
    for (let j=0;j<29;j++) {
      const y=4+j, w=sin(t*TAU/3+j*0.47+n);
      const dx=Math.round(x0+0.13*(14-j)+0.46*w);
      const edge = 255*shut;
      const c=mix(sun,hot,0.8-0.6*j/29+0.2*w);
      for (let i=0;i<24;) {
        if (mask[j*24+i]<=edge) { i++; continue; }
        const l=i;
        while (i<24 && mask[j*24+i]>edge) i++;
        // Wisps of incandescent vapour torn off each leading edge.
        const tail=0.5+0.5*cos(t*TAU/2+j*1.72+n*2);
        const length = Math.round(1+tail*tail*6);
        g.hline(dx+l-length,y,length,0xff7551,{a:0.15+0.35*tail});
        g.hline(dx+i,y,2,plum);
        g.hline(dx+l,y+1,i-l,0xf86543);
        g.hline(dx+l,y,i-l,c);
      }
    }
  }
}

function cloudburst(g, mm, t, shift, flash) {
  const gust=sin(t*TAU/6), slope=0.17+0.06*gust;
  const before=shift<0;
  const curl=[];
  for (let y=36;y<=70;y++) curl[y]=Math.round((53-y)*slope);
  for (let n=0; n<2; n++) {
    const left=98+29*n+2*sin(t*TAU/10);
    for (const [x,y0,y1] of lettering[mm[n]].runs) {
      // Each stream has its own travel time. The old curtain empties
      // into the road. The new one unrolls from the shelf high above.
      const delay=rand(x,n)*0.08;
      const fill=before ? 1-ease.inQuad(progress(shift,-1.02+delay,-0.14+delay))
                        : ease.outQuad(progress(shift,0.06+delay,0.93+delay));
      if (fill<=0) continue;
      const edge=before?69:36;
      const a=Math.round(lerp(edge,38+y0,fill));
      const b=Math.round(lerp(edge,38+y1,fill))-1;
      if (b<a) continue;
      const x0=Math.round(left)+x;
      const c=mix(0x46d9ed,ice,0.18+0.25*flash+0.35*rand(x,17)+0.15*sin(x+t*TAU));
      const run=(t*29+rand(x,23)*29)%29;
      const k=Math.round(38+run);
      // Use the same shear on neighbouring streams. Snapping each
      // streak's two ends independently would punch holes in the rain.
      for (let y=a;y<=b;y++) g.pixel(x0+curl[y],y,y>=k && y<=k+4 ? 0xeeffff:c);
      if (run<12) g.line(x0+curl[b],b,x0+curl[b]-1,b+run*0.46,0x62ebef,{a:0.6-run*0.04});
    }
  }
}

function anvil(g,t,dawn,flash) {
  g.gradient(0,0,160,70,[mix(wine,0x113e5f,dawn),mix(0x98426c,0x218f9d,dawn),
    mix(0xe35d67,0x81b7a8,dawn),mix(sun,0xffd487,dawn)]);
  if (flash>0) g.fillRect(0,19,90,50,0xffd7c2,{a:0.18*flash});
  // Backlit gaps along the horizon.
  for (let i=0;i<12;i++) {
    const x=(rand(i,52)*148+592-t*7.4)%148;
    g.fillEllipse(x-28,52+rand(i,36)*12,5+rand(i,77)*18,1+rand(i,56)*2,plum,{a:0.32});
  }
  // Cold rain shaft, printed in long overlapping washes.
  for (let y=16;y<70;y++) {
    const x=Math.round(97-y*0.38+1.3*sin(t*TAU/4+y*0.06));
    const c=mix(teal,deep,progress(y,24,71));
    g.hline(x-5,y,6,teal,{a:0.53});
    g.hline(x,y,160-x,c);
  }
  for (let i=0;i<40;i++) {
    const x=95+rand(i,43)*85;
    g.line(x,17,x-17,69,0x49a7bd,{a:0.09+0.09*sin(i+t*TAU/3)});
  }
  // A shelf advancing from the top right, cold blue under the sun holes.
  g.fillPolygon([[0,0],[160,0],[160,33],[105,34],[74,22],[0,13]],ink);
  for (let i=0;i<12;i++) {
    const r=9+rand(i,8)*8;
    const x=79+i*9+2*sin(t*TAU/5+i);
    const y=12+12*progress(i,0,5)+1.3*cos(t*TAU/4+i);
    g.fillEllipse(x,y+3,r+1,11,teal);
    g.fillEllipse(x,y,r+1,11,deep);
  }
  g.fillRect(87,0,73,29,deep);
  for (let i=0;i<9;i++) {
    const x=88+10*i, y=3+2*sin(t*TAU/3+i);
    g.fillEllipse(x,y,12,6,wine,{a:0.42});
    g.fillEllipse(x,y-3,13,7,ink);
  }
  for (let i=0; i<8; i++) {
    const x=2+i*10+2*cos(t*TAU/5+i), y=7+2*sin(t*TAU/4+i);
    const ry=7+rand(i,7)*7;
    g.fillEllipse(x,y+3,17,ry,mix(plum,0xff9960,flash*0.72));
    g.fillEllipse(x,y,18,ry,wine);
    g.fillEllipse(x+1,y-4,17,ry,deep);
  }
}

function tornado(g,t,flash,gale) {
  // Elliptical sections grow wider toward the rotating shelf. Each
  // ribbon follows that same surface, so its lip wraps the funnel.
  const wave=sin(TAU*t/10), sway=sin(TAU*t/4);
  function section(y,u) {
    const z=clamp((68-y)/52,0,1.13);
    const cx=34+6*wave+3*sway*cos(z*5)+3*sin(z*7+t*TAU/6);
    const radius=(2+3*z+35*z*z*z)*(1+gale*0.19+0.06*cos(z*19+t*TAU/2));
    return cx+u*radius;
  }
  const front=mix(0xa14662,0xffb46d,flash);
  for (let y=14;y<=67;y++) {
    const x0=Math.round(section(y,-1)), x1=Math.round(section(y,1));
    const w=x1-x0, swash=0.15+0.14*cos(y*0.41+t*TAU/3);
    g.hline(x0,y,w,front);
    g.hline(x0,y,w*(0.84+swash*0.45),wine);
    g.hline(x0,y,w*(0.72+swash),deep);
    g.hline(x0,y,w*swash,0x31385c);
  }
  for (let j=0; j<10;j++) {
    const z=(j+(t*0.5)%1)/10;
    const cy=68-54*z, lip=0.8+3*z, rise=1+3*z;
    const a=smooth(z,0,0.13)*smooth(z,1,0.82);
    const patch=(l,r,dy,h,c,alpha)=>{
      const p=[], q=[];
      for (let k=0; k<=8; k++) {
        const u=lerp(l,r,k/8), y=cy+dy+lip*(1-u*u)-rise*u;
        const x=section(y,u);
        p.push([x,y]); q.unshift([x,y+h*(1-0.8*u*u)]);
      }
      g.fillPolygon(p.concat(q),c,{a:a*alpha});
    };
    patch(-1.06,1.08,0,1+2.5*z,0x342957,0.9);
    patch(-0.6,1.05,1.2,0.9+1.2*z,front,0.8);
    const u=-0.55+0.4*sin(t*TAU/2+z*10);
    patch(u,u+0.6,-0.3,1.2,0x7c849f,0.75);
  }
  // The broad overhang hides the tops of the rising ribbons.
  const cx=34+6*wave;
  g.fillEllipse(cx,11,47,9,wine);
  g.fillEllipse(cx,9,49,9,deep);
  g.fillEllipse(cx-3,5,45,8,0x282044);
  g.fillEllipse(cx+3,2,48,9,ink);
  // Scalloped, backlit top of the anvil. The streaks turn under it.
  for (let i=0;i<6;i++) {
    const x=i*17+3*sin(t*TAU/5+i), y=1+2.3*cos(t*TAU/4+i*1.9)+1.5*sin(i*2.4);
    g.fillEllipse(x,y+2,14,6,mix(0x30234c,0x824466,0.65*flash));
    g.fillEllipse(x,y-1,15,8,wine);
    g.fillEllipse(x,y-2,14,7,deep);
  }
  for (let i=0;i<4;i++) {
    const u=sin(t*TAU/2+i*2);
    g.fillEllipse(cx+u*32,11+2*i-u*u*3,10-i*2,0.85,mix(plum,sun,flash*0.45),{a:0.7});
  }
  for (let k=0; k<25;k++) {
    const z=rand(k,9), a=TAU*t*(0.5+(k%3)*0.25)+k*7;
    const y=64-z*35+2*sin(a);
    const x=section(y,1.43*cos(a))+6*cos(a);
    g.line(x,y,x+2*sin(a),y+cos(a),k%4?wine:0xff9060);
  }
  for (let k=0;k<10;k++) {
    const p=t*TAU/2+k;
    g.fillEllipse(section(66,0)+sin(p)*14,67+cos(p)*3,6,3+rand(k,7)*3,k%3?plum:wine);
  }
}

// A stepped leader, its side channels and the bright return stroke. The
// branch geometry stays fixed within a discharge. Only the light travels.
function strike(g, seed, x, y, target, age, strength, hue) {
  if (strength<=0) return;
  const count=12, step=(69-y)/count;
  let a=x, b=y;
  for (let i=1;i<=count;i++) {
    const q=clamp(age*60-i+1,0,1);
    if (q===0) break;
    const c=i===count?target:lerp(x,target,i/count)+13*(rand(seed,i)-0.5);
    const d=y+i*step+1.8*(rand(i,seed,3)-0.5);
    const ex=lerp(a,c,q), ey=lerp(b,d,q);
    const k=strength*(0.84+0.16*cos(age*TAU*2.2-i*0.8));
    g.thickLine(a,b,ex,ey,4.5,hue,{aa:true,a:0.18*k});
    g.thickLine(a,b,ex,ey,1.45,0xfffbee,{aa:true,a:k});
    if (i%3===1 && i<=9) {
      const dir=rand(seed,8,i)>0.5?1:-1;
      let u=a, v=b;
      for (let j=0;j<4;j++) {
        const x1=u+dir*(1+rand(seed,i,j)*5);
        const y1=v-1+rand(i,j,seed)*5;
        g.line(u,v,x1,y1,hue,{a:k*(1-0.15*j)});
        u=x1; v=y1;
      }
    }
    a=c; b=d;
  }
}

function road(g,t,flash,shift) {
  g.fillPolygon([[0,64],[11,62],[26,69],[38,66],[57,68],[79,65],[97,69],[160,69],[160,80],[0,80]],ink);
  g.gradient(0,71,160,9,[0x303459,0x141632,0x261b39]);
  // Wet asphalt and the reflection from the falling curtain.
  const splash=smooth(Math.abs(shift),0.63,0.08);
  for (let j=0;j<19;j++) {
    const x=91+rand(j,74)*68, y=70+rand(j,65)*8;
    g.hline(x-2*sin(t*TAU),y,rand(j,83)*10,0x4fa1b8,{a:0.25+0.2*sin(t*TAU+j)});
    if (splash>0) {
      const u=(t*2+rand(j,35))%1;
      g.line(x,70,x+5*u-2,70-splash*5*sin(Math.PI*u),ice,{a:splash*(1-u)});
    }
  }
  for (let j=0;j<6;j++) g.hline((j*30+60*t)%180-14,78,14,0xbf7651);
  // A little weather van driving into the gusts. The dish tilts on its mast.
  const x=Math.round(35+15*sin(TAU*t/15)), y=Math.round(67+0.57*cos(TAU*t));
  g.fillPolygon([[x,y+3],[x-22,y+6],[x-25,y+4]],0xffde82,{a:0.53});
  g.hline(x-17,y+5,17,hot,{a:0.72});
  g.fillRect(x,y,24,7,ink);
  g.fillPolygon([[x,y],[x+5,y-5],[x+21,y-5],[x+24,y]],ink);
  g.fillPolygon([[x+2,y],[x+6,y-4],[x+9,y-4],[x+9,y]],0x96dbd8);
  g.fillRect(x+10,y-4,10,4,0xdb5138);
  g.fillRect(x+11,y-3,4,3,teal).fillRect(x+16,y-3,4,3,teal);
  g.hline(x+11,y-3,3,0x96dbd8).hline(x+16,y-3,3,0x96dbd8);
  g.fillRect(x+1,y+1,22,3,0xf34931).hline(x+2,y+4,20,sun);
  g.fillRect(x,y+2,3,2,hot).fillRect(x+22,y+2,2,2,0xff7724);
  for (const px of [5,19]) {
    g.fillCircle(x+px,y+6,3,ink).fillCircle(x+px,y+6,1.1,0x8995ac);
  }
  g.vline(x+15,y-9,5,ink);
  const a=TAU*t/3;
  const dx=2*sin(a);
  g.fillPolygon([[x+11,y-11+dx],[x+14,y-8+dx],[x+19,y-8-dx],[x+16,y-6],[x+12,y-7]],ink);
  g.line(x+15,y-9,x+16+dx,y-13,ink);
  g.pixel(x+16+dx,y-13,0xf94533);
  g.fillRect(x+8,y-7,3,2,mix(0xf12d34,hot,0.5+0.5*sin(t*TAU)));
  if (flash>0) g.hline(x+5,y-5,16,ice,{a:flash});
}

// Charge runs under the shelf into the old rain shaft. At midnight
// a red crown of streamers climbs above the cloud, against the ordinary
// direction of the rain.
function discharge(g,t,shift,midnight) {
  const a=smooth(Math.abs(shift),0.94,0.2);
  if (a>0) {
    const reach=70+90*smooth(shift,-0.92,-0.07);
    let x=65, y=25;
    for (let i=0;i<23;i++) {
      const u=70+4*i, v=35+5*(rand(i,54)-0.5)-10*progress(u,90,65);
      if (u>reach) break;
      g.thickLine(x,y,u,v,3.5,0xfb8a64,{a:a*0.4,aa:true});
      g.line(x,y,u,v,hot,{a});
      if (i%5===0) g.line(u,v,u-4,v+7,ice,{a});
      x=u; y=v;
    }
  }
  if (!midnight) return;
  const flare=smooth(Math.abs(shift),2.6,0.6);
  if (flare===0) return;
  for (let i=0;i<19;i++) {
    const x=3+i*4+2*sin(t*TAU+i);
    const k=flare*(0.55+0.35*cos(t*TAU/2+i*1.1));
    const height=(5+rand(i,4)*10)*flare;
    g.thickLine(x,12,x-2,12-height,4,0xe71a68,{a:k*0.35,aa:true});
    g.line(x+2,15,x,10,0xff5637,{a:k});
    g.line(x,10,x-2,12-height,0xff9674,{a:k});
  }
}

export default {
  name:'Thunderhead',
  blurb:'A storm chaser races the funnel. Read the hour in the sun breaks and the minutes in the sheet of rain below.',
  fps:60,
  frame(g,ctx) {
    const f=ctx.fields, t=f.sec, shift=t>30?t-60:t;
    const hour=(f.m+(t>30?1:0))%60===0;
    const midnight=hour && (t>30?f.h===23:f.h===0);
    const gale=smooth(Math.abs(shift),hour?3.8:1.6,0.24)*(hour?1:0.5);
    const age=t%3, seed=(f.minuteKey*20+Math.floor(t/3))&65535;
    const flash=clamp((1-smooth(age,0.17,1.5))*smooth(age,0,0.21)+0.6*gale,0,1);
    const dawn=0.5-0.5*cos(TAU*(f.h+f.m/60+t/3600)/24);
    ctx.lcd.backlight(1-0.62*ctx.night);
    anvil(g,t,dawn,flash);
    tornado(g,t,flash,gale);
    for (let i=0;i<2;i++) {
      const p=age+3*i, k=(seed-i)&65535;
      strike(g,k,67+5*rand(k,74),17,59+15*rand(k,32),p,
        1-0.45*smooth(p,0.2,2.1)-0.55*smooth(p,3,3.55),ice);
    }
    if (gale>0) strike(g,71,20,18,5,shift+4,gale,midnight?0xff506f:hot);
    for (let i=0;i<50;i++) {
      const x=rand(i,97)*180, y=(rand(i,4)*80+80*t)%80;
      if (y>17) g.line(x-0.24*y,y,x-0.24*y+2,y-5,ice,{a:0.18+0.1*rand(i,5)});
    }
    sunlight(g,f.hh,t,hour?smooth(Math.abs(shift),1.13,0.18):0);
    cloudburst(g,f.mm,t,shift,flash);
    if (hour) discharge(g,t,shift,midnight);
    road(g,t,flash,shift);
  },
};
