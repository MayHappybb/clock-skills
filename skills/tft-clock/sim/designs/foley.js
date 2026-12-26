// What makes thunder in the wings? One rain drum, a sheet of spring tin
// and a very busy pair of hands. The set is in blue stage shadow, edged
// with copper. The operator is hard pixel art, the machinery moves in AA.
import { sin, cos, TAU, mix, lerp, progress, rand } from '../js/kit.js';

const AA = {aa:true};
const night = 0x0b182b, iron = 0x234655, paint = 0x3da0af;
const toast = 0x913c20, copper = 0xf49835, brass = 0xffdb74, spark = 0xe4ffff;
const shade = 0x74312f, skin = 0xc2623e, sunny = 0xff9b62;
const X = 39.5, Y = 39.5;
const ease = (v,a,b) => {
  const q = progress(v,a,b);
  return q*q*(3-2*q);
};
// Radial coordinates are measured clockwise, starting at noon.
const at = (a,r,w=0) => [X+sin(a)*r+cos(a)*w, Y-cos(a)*r+sin(a)*w];

// The rig accelerates through a whole extra revolution across a minute,
// or two at the hour. The crank, drum and six scoops share the same shaft.
function drive(sec,t,hour) {
  const span = hour ? 3.3 : 2.1;
  const wind = ease(t,-span,span) - (sec<=30 ? 1 : 0);
  return sec*0.15 + wind*(hour?2:1) + 0.012*sin(sec*TAU/4);
}

function studio(g,sec,storm,flash,tempest) {
  g.gradient(0,0,160,80,[mix(0x071021,0x20456d,storm),mix(0x155066,0x759be0,flash),0x0d2332]);
  // Sound baffles, a boom mic and its hot red pilot.
  for(let x=4;x<160;x+=12) {
    g.fillRect(x,0,4,80,night,{a:0.28});
    g.vline(x+4,0,80,0x689799,{a:0.22});
  }
  if(tempest*flash>0) {
    // The hour strike travels across the rigging to the drum.
    const bridge=[[155,18],[139,4],[130,8],[113,2],[104,8],[98,4],[78,13],[69,8],[53,13]];
    const a = tempest*flash;
    g.stroke(bridge,7,0x56ceff,{aa:true,a:a*0.43});
    g.stroke(bridge,2.15,spark,{aa:true,a});
    g.stroke([[98,4],[86,2],[84,5],[67,0]],1.24,spark,{aa:true,a});
  }
  const u=76+Math.round(1.6*sin(sec*TAU/5));
  g.thickLine(66,-4,u,9,4.8,night);
  g.thickLine(66,-4,u,9,1.6,0x91aaa9);
  g.fillRoundRect(u-7,6,14,18,6,night);
  g.fillRoundRect(u-5,6,10,16,4,0x668990);
  g.fillRect(u-3,8,2,12,0xc3e4dc);
  for(let i=0;i<4;i++) g.hline(u-5,11+i*2,10,night);
  g.hline(u-4,8,8,0xff402e);
  g.fillCircle(u+2,8,2.5,0xff4123,{a:0.6});
  g.fillCircle(u+2,8,1.25,0xffe08e);
  g.fillRect(0,72,160,8,0x161829);
  g.hline(0,72,160,0x688389);
}

function cradle(g,t,tempest) {
  for(const d of [-1,1]) {
    const x=X+21*d;
    g.fillPolygon([[x-7,75],[x-4,58],[x+4,58],[x+7,75]],toast);
    g.fillRect(x-8,73,16,3,iron);
    g.hline(x-8,73,16,copper);
  }
  g.fillCircle(X+4,Y,37.5,night,AA);
  g.fillCircle(X+3.5,Y,36.6,toast,AA);
  g.fillCircle(X,Y,37.7,night,AA);
  g.fillCircle(X,Y,36.7,copper,AA);
  g.arc(X,Y,33.1,36.7,1.6,4.55,0xa65026,AA);
  g.arc(X,Y,35.2,36.7,4.7,6.61,brass,AA);
  g.fillCircle(X,Y,33.4,night,AA);
  g.fillCircle(X,Y,27.7,mix(0x103345,0x124f72,tempest),AA);
  if(tempest>0) {
    for(let i=0;i<20;i++) {
      const dx = 46*rand(i,4)-23;
      const chord = Math.sqrt(24*24-dx*dx);
      const u = ((t+5)*(0.7+rand(i,5))+rand(i,2))%1;
      const y = Y+(2*u-1)*chord;
      g.thickLine(X+dx,y-3,X+dx-1.75,y+1,0.9,0x64d3ff,
        {aa:true,a:tempest*0.73*sin(Math.PI*u)});
    }
  }
  g.arc(X,Y,24.7,27.3,3.9,6.7,iron,AA);
}

// Grains ride a scoop from six o'clock to the lip near eleven, then
// fall ballistically, skip on the skin and roll back to the bottom.
// The same trajectory is continuous at the start and end of every lap.
function pebbles(g,revs,storm,t,hour) {
  const wheel = revs*TAU;
  for(let i=0;i<18;i++) {
    const a=wheel+i*TAU/18;
    g.thickLine(...at(a,33.5),...at(a,35.7),i%3?1.4:2.8,toast,AA);
    if(i%3===0) g.fillCircle(...at(a,34.5),0.97,brass,AA);
  }
  for(let i=0;i<6;i++) {
    const a=wheel+i*TAU/6;
    g.thickLine(...at(a,25),...at(a,20.8,2),2,paint,AA);
    g.fillCircle(...at(a,20.5,2),1.4,0x70a0a4,AA);
    for(let j=0;j<3;j++) {
      const index=i*3+j;
      const p=(revs+3.5+i/6-0.012*j)%1;
      const r=23.3-j*2;
      const lip=0.43+rand(index,1)*0.034;
      const kick=7+rand(index,2)*6;
      let x,y;
      if(p<lip) [x,y]=at((p+0.5)*TAU,r);
      else if(p<0.69) {
        const u=(p-lip)/(0.69-lip);
        const [sx,sy]=at((lip+0.5)*TAU,r);
        x=lerp(sx,X+kick,u)+(8+16*rand(index,3))*u*(1-u);
        y=lerp(sy,Y+16+j,u*u)-5*u*(1-u);
      } else {
        const u=(p-0.69)/0.31;
        x=X+kick*(1-u);
        y=Y+lerp(16+j,r,u)-(5+10*storm)*(1-u)*Math.abs(sin(TAU*u));
      }
      const size=1.2+0.83*rand(index,4);
      g.fillCircle(x,y,size,mix([0x547b8c,0x459b9e,0x537995][j],brass,0.3*storm),AA);
      g.fillCircle(x-0.43,y-0.5,size*0.54,j===2?0xaccfd2:0xadd8cf,AA);
    }
  }
  // The bed at the bottom of the drum chatters under the falling grains.
  for(let i=0;i<14;i++) {
    const a=2.45+i*0.094+0.03*sin(wheel*7+i);
    const [x,y]=at(a,23.5+sin(wheel*10+4*i));
    const u=hour ? progress(t,-0.25+0.15*rand(i),0.94+0.47*rand(i,1)) : 0;
    const spray=4*u*(1-u);
    g.fillCircle(x,y-spray*(21+18*rand(i,6)),1.55,
      mix(i%3?0x4a767b:0x81a29e,brass,spray),AA);
  }
}

function clock(g,hour,minute,flash) {
  for(let i=0;i<60;i++) {
    const a=i*TAU/60;
    if(i%15===0) {
      g.fillPolygon([at(a,27.2),at(a,32.4,-2.45),at(a,32.4,2.45)],i===0?0xff6330:brass,AA);
    } else if(i%5===0) g.thickLine(...at(a,28.6),...at(a,31.9),2.3,brass,AA);
    else g.thickLine(...at(a,30.5),...at(a,32),1.05,0x8dc5c6,AA);
  }

  // The minute bolt points exactly at the current division. It only
  // changes angle on the boundary, however fast the drum is revolving.
  const tip = at(minute,29.5);
  const teeth = [tip,at(minute,12.4,-5.5),at(minute,13.3,-0.5),
    at(minute,0,-1.9),at(minute,0,1.5),at(minute,17,5.6),at(minute,15.7,0.45),tip];
  g.stroke(teeth,4.25,night,AA);
  g.stroke(teeth,2,0x1c92a6,AA);
  g.fillPolygon(teeth,spark,AA);
  g.thickLine(...at(minute,17,-0.85),...tip,1.84,spark,AA);
  g.fillCircle(...tip,1.38,spark,AA);
  if(flash>0) {
    for(let i=0;i<9;i++) {
      const d=(i-4)*0.063, length = 4+4.5*rand(i);
      const a = minute+d;
      g.thickLine(...at(a,32),...at(minute+d*1.7,32+length*flash),
        1.6,spark,{aa:true,a:flash});
    }
  }
  // The short hand is the orange felt mallet. Its dark edge separates
  // the two hands even when they lie on the very same spoke.
  const head=at(hour,16);
  g.thickLine(X,Y,...head,6.6,night,AA);
  g.fillCircle(...head,5.1,night,AA);
  g.thickLine(X,Y,...head,4.25,copper,AA);
  g.thickLine(...at(hour,2,-1),...at(hour,14,-1),1.4,brass,AA);
  g.fillCircle(...head,4.14,0xff7723,AA);
  g.fillCircle(head[0]-0.9,head[1]-0.9,2.7,0xffb032,AA);
  g.fillCircle(head[0]-1.48,head[1]-1.72,1.15,brass,AA);
  g.fillCircle(X,Y,4.4,night,AA);
  g.fillCircle(X,Y,3,brass,AA);
  g.fillCircle(X,Y,1.28,iron,AA);
}

function crank(g,revs) {
  const a=-2*TAU*revs;
  // The extremity of the fist just clears the minute graduations.
  const cx=79, cy=61;
  g.fillCircle(cx,cy,11.2,night,AA);
  g.fillCircle(cx,cy,9.65,iron,AA);
  g.ring(cx,cy,7.9,9.2,0xa5beb6,AA);
  const x=cx+7.8*cos(a), y=cy+7.8*sin(a);
  g.thickLine(cx,cy,x,y,3.75,toast,AA);
  g.thickLine(cx,cy-0.5,x,y-0.5,2,copper,AA);
  g.fillCircle(cx,cy,2.6,brass,AA);
  g.fillCircle(cx,cy,1.26,night,AA);
  return [x,y];
}

function tin(g,sec,storm,flash) {
  // One horizontal span for each row of the sheet. The wave travels
  // down from the grip and the specular stripe follows the slope.
  const t=sec*TAU;
  const shake = 1.3*sin(1.5*t)+storm*3.65*sin(4*t);
  const top = Math.round(23+2.5*sin(t/3)-storm*8+shake);
  const u = 135+1.8*sin(t/4)+shake*0.55;
  for(let i=0;i<56;i++) {
    const v=i/55, phase = i*0.22-t*1.5;
    const bend = sin(phase)+0.5*storm*sin(phase*2);
    const x = u+v*((4.9+2*storm)*bend-1.7);
    const w = 19+2.75*cos(phase);
    const spec = 0.5+0.5*cos(phase-0.5);
    const shade = mix(0x385d79,0xb9fbf5,spec);
    const col = mix(shade,0xd3ffff,flash*0.62);
    const stripe=0.45+0.18*bend;
    g.gradient(x,top+i,w,1,[[0,0x213c53],[0.09,0xb4eaef],[0.15,col],
      [stripe,0x88d2dc],[stripe+0.085,0xe7fffd],[stripe+0.22,col],[1,0x325376]],{angle:0});
    g.pixel(x-1,top+i,night);
  }
  g.thickLine(u,top,u+18,top,2,spark,AA);
  g.fillCircle(u+6,top+3,1.5,iron,AA);
  return [u+1,top+2];
}

// Bend two fixed lengths at the elbow. The crank hand never slips off
// the pin and the other hand always stays at the corner of the sheet.
function arm(g,base,fist,upper,lower,dir) {
  const dx=fist[0]-base[0], dy=fist[1]-base[1];
  const d=Math.hypot(dx,dy), along=(upper*upper+d*d-lower*lower)/(2*d);
  const rise=dir*Math.sqrt(Math.max(0,upper*upper-along*along));
  const ex=base[0]+(dx*along-dy*rise)/d, ey=base[1]+(dy*along+dx*rise)/d;
  const cx=(ey-base[1])*4/upper, cy=(base[0]-ex)*4/upper;
  g.thickLine(...base,ex,ey,10.3,night,AA);
  g.thickLine(...base,ex,ey,8.6,paint,AA);
  g.thickLine(ex,ey,...fist,7.1,shade,AA);
  g.thickLine(ex,ey-0.7,fist[0],fist[1]-0.7,5.2,skin,AA);
  g.thickLine(ex-cx,ey-cy,ex+cx,ey+cy,4.35,0xedb655,AA);
  g.thickLine(ex-cx,ey-cy-1,ex+cx,ey+cy-1,1.92,0xffdf8d,AA);
  g.fillCircle(...fist,4.6,shade,AA);
  g.fillCircle(fist[0]+0.5,fist[1]-0.8,3.85,skin,AA);
  for(let i=0;i<3;i++) {
    const x=fist[0]-2.65+i*2.2;
    g.thickLine(x,fist[1]-2,x+1.3,fist[1]+0.7,1.48,sunny,AA);
  }
}

function engineer(g,sec,wind,flash,storm,tempest,grip,sheet) {
  const bounce = sin(wind*TAU*2);
  const x = Math.round(109+1.4*bounce+storm*1.65);
  // Keep the crest away from a half pixel to avoid a one-frame jump
  // when the hard-edged face reaches the very top of the nod.
  const y = Math.round(35+1.82*cos(TAU*sec/3)-4*flash);
  // Rolled blue sleeves, neckerchief and headphones on a grey quiff.
  g.fillEllipse(110,74,21,25,iron);
  g.fillEllipse(108,73,17,23,paint);
  g.fillRect(x-6,y+10,12,13,shade);
  g.fillPolygon([[x-9,51],[x+7,50],[x,68]],0xd33128);
  g.fillPolygon([[x-7,51],[x+4,51],[x-2,59]],0xff7043);
  g.fillPolygon([[93,55],[98,53],[105,71],[114,71],[120,52],[126,54],[120,80],[100,80]],night);
  g.fillRect(101,70,18,10,0x173554);
  g.fillCircle(104,72,1.6,copper);
  g.fillCircle(116,72,1.6,copper);
  arm(g,[99,56],grip,14.5,16.5,-1);
  arm(g,[120,54-6*storm],sheet,18.5,22,1);
  g.fillCircle(grip[0]-1,grip[1]+1.75,1.68,night,AA);

  const tuft = 2.6*storm+4*tempest+1.25*bounce;
  g.fillEllipse(x,y-1,18,20,night);
  // A shock wave lifts the silver hair into individual points.
  for(let i=0;i<7;i++) {
    const a=4.75+i*0.43;
    const u=x+sin(a)*13, v=y-cos(a)*16;
    const len=10.8+rand(i)*2+tuft*(0.55+rand(i,2));
    const angle=a+0.33-0.34*tempest;
    g.fillPolygon([[u-7,v+2],[u+sin(angle)*len,Math.max(1,v-cos(angle)*len)],[u+6,v+4]],
      i%2?0xc4ebda:0xe7ffda);
    g.fillCircle(u,v,6,0xc4ebda);
  }
  g.fillEllipse(x-1,y+1,16.5,16.8,shade);
  g.fillEllipse(x-2.5,y+1,14.8,15.8,skin);
  g.fillEllipse(x-6,y+2,11.8,13,sunny);
  g.fillPolygon([[x-17,y-11],[x-5,y-20],[x+9,y-16],[x+14,y-6],[x+9,y-3],
    [x+2,y-12],[x-4,y-7],[x-4,y-12],[x-15,y-7]],0xd7efdb);

  const eyelid = 1-0.9*(1-storm)*ease(Math.abs(sec%5-3.48),0.17,0.025);
  const gaze = sin(TAU*sec/6);
  for(const d of [-1,1]) {
    const u=x-5+d*6, v=y-1;
    const h=(3.7+storm*1.44)*eyelid;
    g.fillEllipse(u,v,4.76,h,0xfff7d9);
    if (eyelid>0.22) {
      const px=u+Math.round(gaze*1.7-0.85), py=v+1-flash*2;
      g.fillEllipse(px,py,2.16,2.8*eyelid,night);
      g.pixel(px,py-1,0xffffff);
    } else g.hline(u-4,v,8,night);
    const brow=v-5-2*storm;
    g.thickLine(u-3,brow+d*0.5,u+3,brow-d*0.5,1.85,night);
  }
  g.fillPolygon([[x-6,y+1],[x-10,y+5],[x-5,y+5]],0xb64833);
  g.fillEllipse(x+2,y+5,3.5,1.7,0xeb6448);
  for(let i=0;i<3;i++) g.pixel(x-1+2*i,y+4+i%2,shade);
  if(storm>0.45) {
    g.fillEllipse(x-6,y+9,2.8,3.65,night);
    g.hline(x-7,y+11,3,0xeb6448);
  } else {
    g.fillPolygon([[x-11,y+8],[x+1,y+7],[x-3,y+12],[x-8,y+12]],night);
    g.hline(x-9,y+8,8,0xfff2ca);
    g.hline(x-6,y+10,3,0xfd7161);
  }
  g.arc(x,y-2,17,20.5,4.5,7.95,night);
  g.arc(x,y-2,18.25,19.5,4.88,7.65,copper);
  // A curl springs out from under the band. The cable swings with it.
  const wisp = Math.round(1.1*bounce+3.7*storm);
  g.fillPolygon([[x-18,y-8],[x-18,y-15],[x-23,y-15-wisp],[x-19,y-20-wisp],
    [x-10,y-22-wisp],[x+3,y-18],[x+6,y-11],[x-4,y-13],[x-13,y-9]],0xa3c7c2);
  g.fillPolygon([[x-18,y-11],[x-15,y-16],[x-22,y-15-wisp],[x-18,y-19-wisp],
    [x-10,y-22-wisp],[x-2,y-19],[x+5,y-13],[x-6,y-15],[x-13,y-11]],0xe3ffeb);
  g.line(x-18,y-17-wisp,x-10,y-20-wisp,0xb9ddd6);
  g.stroke([[x+15,y+4],[x+16,y+10],[x+12,y+16],[x+16+wisp,64],[x+18,70],[x+14,81]],2,night,AA);
  g.fillRoundRect(x+7,y-8,13,18,5,night);
  g.fillRoundRect(x+9,y-6,10,14,4,toast);
  g.fillRoundRect(x+10,y-6,9,12,4,copper);
  g.fillRect(x+11,y-3,2,6,brass);
  g.fillCircle(x+12,y+12,2,brass);
}

function sparkShower(g,t,flash,hour) {
  if(flash>0) {
    const bolt = [[147,2],[137,18],[145,17],[136,36],[150,29],[140,55]];
    g.stroke(bolt,6,0x5ffeff,{a:0.48*flash,aa:true});
    g.stroke(bolt,2.3,spark,{a:flash,aa:true});
  }
  for(let i=0;i<(hour?30:12);i++) {
    const v = (t+0.24-rand(i,8)*0.31)/(0.5+rand(i,9)*0.57);
    if(v<=0 || v>=1) continue;
    const x = 137+v*(rand(i,7)-0.53)*(hour?82:56);
    const y = 24+68*v*v-54*v*rand(i,3);
    g.thickLine(x,y,x+1.5*cos(i),y+2.4,1.2,i%2?brass:spark,{aa:true,a:1-v});
  }
}

export default {
  name: 'Thunder in the Wings',
  blurb: 'On the rain drum, the short orange mallet points to the hour and the long white bolt marks the minute. The tin sheet snaps at the turn, and the operator cranks up a full storm on the hour.',
  fps: 30,
  frame(g,ctx) {
    const {h,m,sec} = ctx.fields;
    const t = sec>30 ? sec-60 : sec;
    const hour = sec>30 ? m===59 : m===0;
    const wind = drive(sec,t,hour);
    const storm = ease(Math.abs(t),hour?3.5:1.7,0.2);
    const flash = ease(Math.abs(t),hour?0.69:0.42,0.01);
    ctx.lcd.backlight(1-0.65*ctx.night);
    const tempest = hour ? ease(Math.abs(t),2.85,0.69) : 0;
    studio(g,sec,storm,flash,tempest);
    cradle(g,t,tempest);
    pebbles(g,wind,storm,t,hour);
    clock(g,(h+(m+sec/60)/60)*TAU/12,m*TAU/60,flash);
    const grip = crank(g,wind);
    const sheet = tin(g,sec,storm,flash);
    engineer(g,sec,wind,flash,storm,tempest,grip,sheet);
    sparkShower(g,t,flash,hour);
  },
};
