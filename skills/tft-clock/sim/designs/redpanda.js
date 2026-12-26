// Snow Shift • two hollow bamboo cylinders, hours above minutes. Their
// lettering rolls round the back when a red panda hangs from the cord.
// Hard pixels throughout. Blue shadows and a warm snowfield keep the
// cinnamon coat, dark stockings and cream mask legible at a distance.

import { sprite, sin, cos, TAU, mix, ease, progress, rand } from '../js/kit.js';

const FUR = {
  k:0x301c36, b:0x58233a, m:0x923135, r:0xd03e22,
  f:0xff6729, a:0xffa04a, p:0xf6c39a, w:0xfff5d6, s:0xffffff,
};
const {k,b,m,r,f,a,p,w}=FUR;
const {round}=Math;
const blinkAt=(s,center,duration)=>ease.inOutQuad(progress(Math.abs(s-center),duration,0));

// Half the face. Cream cheek streaks, two white eyebrows and a blunt
// muzzle are separate from the ear tufts, which swivel to catch a sound.
const MASK = sprite(`
  ..................kkkkkk
  ..............kkkkaaafff
  ...........kkkaaaaffffff
  ........kkkaafffffffffff
  .......kkaffffffffffffff
  ......kraffffffrrrffffff
  .....krffffffrrrrrrfffff
  ....krrffffrrrwwwrrrffff
  ....krffffrrwwwswwrrrfff
  ...krffrrrrrwwwwwwrrrfff
  ...krrrmmmmmrrwwwrrrrfff
  ..krrpwmmbbmmrrrrrrrrfff
  ..krwwwmmbbbmmmrrrrrrfff
  .krwwswwmbbbmmmmmrrrrfff
  .kwwsswwmbbbmmmmmmrrrfff
  kwwsswwwmmbbmmmmmmrrrrff
  kwwwwwwwwmbbmmmmmmrrrfff
  .kwwwwwwwmmbbbbbmmrrffff
  kwppwwwwwwmmbbbbbmmmppww
  .kpppwwwwwwmmmbbbbppwwww
  ...kpwwwwwwwwmmmbpwwwwww
  ..kppppwwwwwwwppppwwwwww
  ....kkpppwwwwwwppwwwwwww
  ......kkpppwwwwwwwwwwwww
  ........kkkppppwwwwwwwww
  ...........kkkkppppppppp
  ...............kkkkkkkkk`, FUR);
const EAR = sprite(`
  ...kkkkkk
  ..kwwwwwwkk
  .kwwsssswwwkk
  .kwswwwwwppwwk
  kwwwpmmmmpppwwk
  kwwpmmbbbmmmppwk
  kwwpmbbbbbbmmppk
  kwppmbbmmbbbmmppk
  kppmmbrfmmbmmmpk
  .kpmbrffrrmmmkk
  .kpprffrrrmmk
  ..krfffrmmmk
  ...krmrmkk
  ....kkk`, FUR);
const PAW = sprite(`
  ...kkkkkk
  .kkbbbmmmkk
  .kbbbbbbbkkk
  kkkkkkkkkkpk
  kkkpbkkpkpk
  kkkkkkkkkk
  .kkkkkkk`, FUR);

function pandaHead(g,x,y,s,t,reach) {
  const blink=Math.max(blinkAt(s%6,2.3,.22),blinkAt(s%10,7.9,.16),blinkAt(t,.15,.41));
  const ears=blinkAt(s%15,7,.36);
  const look=round(sin(s*TAU/10))+1;
  for (const d of [-1,1]) {
    const j=d<0?0:1;
    g.blit(EAR,x+(j?5:-22)+d*round(ears*2),y-8+round(ears*2),{flipX:!!j});
    g.blit(MASK,x+(j?0:-24),y,{flipX:!!j});
    const ex=x+d*11,ey=y+15;
    if (blink>.65) {
      g.hline(ex-3,ey,7,k).hline(ex-2,ey+1,5,k);
      g.pixel(ex+d*3,ey-1,k);
    } else {
      const h=round(4-3*blink);
      g.fillEllipse(ex,ey,4.4,h+.6,b);
      g.fillEllipse(ex+look-1,ey,3.6,h,k);
      if(h>=3) {
        g.fillRect(ex+look-3,ey-2,2,2,0xffffff);
        g.pixel(ex+look,ey+1,p);
        g.hline(ex-1,ey+3,3,0xe98b47);
      }
    }
    g.hline(x+d*16-2,y+18,4,0xff9c7a);
  }
  g.fillEllipse(x+1,y+19.5,6,3.4,w);
  g.fillRoundRect(x-2,y+18,6,3,1,k).hline(x,y+21,2,k);
  g.hline(x-1,y+18,3,0x815568);
  if (reach>.45 || blinkAt(s%12,8.5,.8)>.3) {
    g.fillEllipse(x+1,y+23,3,2.6,k);
    g.fillRoundRect(x-1,y+23,4,3,1,0xff6767);
    g.hline(x-1,y+23,3,0xfaadb2);
  } else {
    g.hline(x-2,y+23,3,k).hline(x+2,y+23,3,k);
    g.pixel(x-3,y+22,k).pixel(x+1,y+22,k).pixel(x+5,y+22,k);
  }
}

// The tip of the tail trails the root by half a stride. Each coloured
// ring is a row of fur overlapping the next down the curve.
function tail(g,x,y,s,t) {
  const points=[];
  for (let i=0;i<=30;i++) {
    const u=i/30, q=u*1.86;
    const swing=sin(s*TAU/4-3*u), whip=blinkAt(t,.22,1.15);
    const tx=x-29*sin(q)+u*(5*swing+2*sin(s*TAU/5)) + 6*whip*u*u;
    const ty=y+6*sin(q*2)-32*u*u+u*(3*cos(s*TAU/4-3*u)-4*whip);
    const rad=round(7+2*sin(q*1.8)-.6*u);
    points.push([round(tx),round(ty),rad]);
  }
  for (const [tx,ty,rad] of points) g.fillCircle(tx,ty,rad+1.4,k);
  for (let i=0;i<points.length;i++) {
    const [tx,ty,rad]=points[i];
    const band=(i>>2)%2;
    g.fillCircle(tx,ty,rad,band?b:f);
    g.fillCircle(tx+1,ty,rad-1,band?m:a);
    if (i%4===3) g.hline(tx,ty-rad+2,3,band?r:p);
  }
}

// Ice edges and the square notches left by a gouge. These little
// nine-by-twelve drawings live on a cylinder, so store them by row.
const CARVED=[
  ['..#####..','.#######.','###...###','##.....##','##.....##','##.....##','##.....##','##.....##','##.....##','###...###','.#######.','..#####..'],
  ['....##...','..####...','.#####...','.#..##...','....##...','....##...','....##...','....##...','....##...','....##...','.#######.','.#######.'],
  ['..#####..','.#######.','###...###','##.....##','......###','.....###.','...####..','..###....','.###.....','###....##','#########','#########'],
  ['.######..','########.','##....###','.......##','......###','...#####.','...#####.','......###','.......##','##....###','########.','.######..'],
  ['....###..','...####..','..#####..','..##.##..','.###.##..','.##..##..','###..##..','#########','#########','.....##..','.....##..','.....##..'],
  ['#########','#########','##.......','##.......','#######..','########.','......###','.......##','.......##','##....###','########.','.######..'],
  ['...#####.','..######.','.###.....','###......','##.......','#######..','########.','##....###','##.....##','###...###','.#######.','..#####..'],
  ['#########','#########','##.....##','......###','.....###.','....###..','....##...','...###...','...##....','..###....','..##.....','..##.....'],
  ['..#####..','.#######.','###...###','##.....##','###...###','.#######.','.#######.','###...###','##.....##','###...###','.#######.','..#####..'],
  ['..#####..','.#######.','###...###','##.....##','###....##','.########','..#######','.......##','......###','.....###.','.######..','.#####...'],
];

function carving(rows) {
  const lines=[];
  for (let y=0;y<24;y++) {
    let line='';
    for(let x=0;x<18;x++) {
      const on=(i,j)=>rows[j>>1]?.[i>>1]==='#';
      if (!on(x,y)) line+=on(x,y-1)?'s':'.';
      else if(!on(x,y-1)) line+='w';
      else if(!on(x,y+1)) line+='o';
      else line+='y';
    }
    lines.push(sprite(line,{s:0x14243e,w:0xffffff,o:0xeaa34d,y:0xffeb96}));
  }
  return lines;
}
const LETTERS=CARVED.map(carving);
const LATITUDES=Array.from({length:28},(_,i)=>Math.asin((i-13.5)/14));

// The rope turns both axles on the hour. A blank arc between the two
// inscriptions passes the reader before the wall clock advances.
function roller(g,x,y,digits,t,s,turn) {
  const theta=turn ? (t<0?1:-1)*Math.PI*ease.inOutQuad(progress(Math.abs(t),1.14,.08)) : 0;
  const glint=round(2*sin(TAU*s/6));
  g.fillRoundRect(x-32,y-16,64,33,5,0x1d3249);
  g.fillRoundRect(x-31,y-15,62,30,4,0x0b6258);
  g.fillRect(x-30,y-10,60,19,0x10544e);
  g.fillRect(x-30,y-12,60,4,0x1d7760);
  g.fillRect(x-30,y+5,60,8,0x123c45);
  for (let i=0;i<6;i++) {
    const v=cos(i*.99+theta);
    const dy=round(12*sin(i*.99+theta));
    if(v>0) g.hline(x-21+(i*13)%23,y+dy,13,i%2?0x19705e:0x0c4543);
  }
  // The two end nodes have raised rims and frosty highlights.
  for(const d of [-1,1]) {
    const j=x+24*d;
    g.fillRoundRect(j-3,y-15,7,31,2,0x0a4146);
    g.fillRoundRect(j-2,y-15,5,28,2,0x358260);
    g.fillRect(j-2,y-12,2,20,0x60b36d);
    g.vline(j-2,y-8+glint,5,0xbada7c);
    g.hline(j-2,y+14,5,0x142b3d);
    g.fillRoundRect(x+d*29-2,y-10,4,19,2,0x1f7765);
    g.hline(j-2,y-12,5,0x8bb858);
    g.vline(j+1,y+5,6,0xb9c864);
  }
  for(let i=0;i<LATITUDES.length;i++) {
    const a=LATITUDES[i]-theta;
    if (Math.abs(a)>1.571) continue;
    const row=round(11.5+14*sin(a));
    if (row<0 || row>=24) continue;
    for(let j=0;j<2;j++) g.blit(LETTERS[digits[j]][row],x-20+j*22,y-14+i);
  }
  // New leaves unfurl at the sunward joint.
  const tip=x+(x<120 ? 26 : -26), sign=x<120 ? 1 : -1;
  const leafTip=tip+sign*14, dy=round(2*sin(TAU*s/4+sign));
  g.fillPolygon([[tip,y-8],[tip+5*sign,y-11],[leafTip,y-15+dy],[tip+7*sign,y-6]],0x20615c);
  g.line(tip+sign,y-7,leafTip,y-15+dy,0xcddb6d);
  g.fillPolygon([[tip,y-9],[tip+7*sign,y-5],[tip+10*sign,y+3+dy],[tip+4*sign,y]],0x165548);
  g.line(tip+sign,y-8,tip+9*sign,y+2+dy,0x67c864);
  // Settled snow overhangs the two nodes. It flies off as the drum rolls.
  const snow=turn?ease.inOutQuad(progress(Math.abs(t),.42,1.45)):1;
  if(snow>.12) {
    const h=round(3*snow);
    g.fillRoundRect(x-29,y-16-h,58,h+3,2,0xa6d8ef);
    g.fillRoundRect(x-28,y-17-h,56,h+2,2,0xfff8ec);
    for (let i=0;i<5;i++) {
      const px=x-24+round(rand(i,x)*48);
      g.fillEllipse(px,y-16-h,5,1+1.4*snow,0xfff8ec);
    }
    g.fillRect(x-26,y-15,4,h+2,0xbbe4f4);
    g.fillRect(x+20,y-16,3,h,0xfffbff);
  }
}

function landscape(g,s,night) {
  const sky=mix(0x82cfe1,0x243062,night);
  g.gradient(0,0,160,56,[sky,mix(0xffe2bc,0x755895,night)]);
  g.fillCircle(26,15,11,mix(0xffeca8,0xfff5c8,night));
  if(night>0) g.fillCircle(22,11,9,sky,{a:night});
  for(let i=0;i<11;i++) {
    const x=i*18-9,y=24+round(12*rand(i,56));
    g.fillPolygon([[x-26,61],[x+1,y],[x+33,61]],mix(0x6ca9c5,0x4c4779,night));
    g.fillPolygon([[x-10,y+14],[x+1,y],[x+12,y+13],[x+4,y+8],[x+1,y+12],[x-3,y+9]],mix(0xeeefde,0x918abc,night));
  }
  for(let i=0;i<18;i++) {
    const x=i*11-8, y=32+round(12*rand(i));
    for(let j=0;j<3;j++) {
      const dx=6+3*j;
      g.fillPolygon([[x-dx,y+j*8+18],[x,y+j*8],[x+dx,y+j*8+18]],mix(0x306b8a,0x223258,night));
      g.line(x-dx+1,y+j*8+15,x,y+j*8,mix(0x95d2db,0x526c91,night));
    }
  }
  g.fillEllipse(75,92,140,34,mix(0xa2d5e4,0x53699a,night));
  g.fillEllipse(52,93,91,32,mix(0xf7f1e5,0x829cc0,night));
  // Distant, wind-bent stems.
  for(const x of [1,14,58,81,151,160]) {
    const dx=round(5*sin(s*TAU/10+x));
    g.thickLine(x-6,80,x+dx,-10,4,mix(0x407e8b,0x2b3a64,night));
    for (const y of [7,24,45]) {
      const l=x+round((dx+6)*(1-y/80))-6;
      g.fillPolygon([[l,y],[l+8,y-1],[l+17,y+5],[l+8,y+3]],mix(0x2d7782,0x253859,night));
      g.fillPolygon([[l,y],[l-8,y-1],[l-14,y+8],[l-4,y+2]],mix(0x428c90,0x324168,night));
    }
  }
}

function pole(g,x) {
  g.fillRect(x-7,0,15,80,0x213544);
  g.fillRect(x-6,0,13,80,0x155756);
  g.fillRect(x-5,0,9,80,0x328963);
  g.fillRect(x-4,0,3,80,0x96c15b);
  for(const y of [3,32,61]) {
    g.fillRoundRect(x-9,y,19,7,2,0x163344);
    g.fillRect(x-8,y+1,17,3,0x549654);
    g.hline(x-6,y+1,11,0xcddd80);
    g.fillRect(x-8,y-2,11,3,0xe6f4ec);
    g.fillRect(x-8,y,3,4,0xaee0e8);
    g.vline(x-2,y+7,13,0x68ab5c);
  }
}

function climbing(g,x,y,s,t,reach,handleX,handleY) {
  const stride=round(3*cos(s*TAU/5));
  // Hindquarters and the far pair of legs behind the stalk.
  tail(g,x-3,y+49,s,t);
  g.fillEllipse(x+2,y+41,17,18,k);
  g.fillEllipse(x,y+39,16,17,m);
  g.fillEllipse(x-2,y+38,12,14,r);
  g.fillEllipse(x-5,y+37,8,10,f);
  g.fillEllipse(x+9,y+39,12,16,b);
  g.thickLine(x+6,y+43,71,y+36-stride,10,k);
  g.thickLine(x+4,y+51,69,y+55+stride,11,k);
  pole(g,69);
  // The boot hooks around the pole. One paw reaches for the tassel.
  g.thickLine(x,y+48,62,y+54-stride,10,k);
  g.thickLine(x,y+46,61,y+52-stride,5,b);
  g.blit(PAW,60,y+49-stride);
  g.thickLine(69,y+34-stride,76,y+37-stride,8,k);
  g.blit(PAW,66,y+33-stride,{flipX:true});
  const py=round((y+30+stride)*(1-reach)+handleY*reach);
  const px=round(69*(1-reach)+handleX*reach);
  g.stroke([[x+6,y+35],[59,py+3],[px,py]],10,k);
  g.stroke([[x+6,y+34],[59,py+1],[px,py-1]],4,b);
  g.blit(PAW,px-6,py-4);
  // A wool muffler, with its loose end moving a beat behind the body.
  const flutter=round(3*sin(TAU*s/3));
  const cloth=[[x-4,y+25],[x-14,y+27],[x-22,y+32+flutter],[x-25,y+31+flutter]];
  g.stroke(cloth,7,0x163458).stroke(cloth,5,0x237d9c);
  g.line(x-10,y+27,x-22,y+31+flutter,0x4adfc3);
  g.vline(x-23,y+29+flutter,5,0xffdd68);
  g.fillRoundRect(x-10,y+23,27,6,3,0x173456);
  g.fillRoundRect(x-9,y+22,25,5,2,0x24bab2);
  g.fillCircle(x-9,y+27,3.5,0x873636).fillCircle(x-9,y+26,2.5,0xffc64b);
  g.hline(x-11,y+25,3,0xfffbad);
  pandaHead(g,x,y,s,t,reach);
}

function flurries(g,s,t,high,midnight) {
  for(let i=0;i<55;i++) {
    const far=i<32;
    const x=round((185*rand(i,2)+sin(TAU*s/6+i)*8+192)%180-10);
    const y=round((85*rand(i,7)+s*85/(far?6:4))%85-4);
    if ((x>80 && x<153 && y>5 && y<71) || (x>24 && x<64 && y>16 && y<42)) continue;
    if (far) g.pixel(x,y,0xffffff);
    else {
      g.hline(x-1,y,3,0xfaf5ec).vline(x,y-1,3,0xa5dfed);
      g.pixel(x,y,0xffffff);
    }
  }
  if(t< -1.08 || t>2) return;
  const count=midnight ? 56 : high ? 35 : 17;
  for(let i=0;i<count;i++) {
    const age=t+1.08-rand(i,3)*.76;
    if(age<0) continue;
    const upper=high && i%2;
    const x=(upper?109:124)+round((rand(i,4)-.5)*48-age*52*rand(i,1));
    const y=(upper?3:40)+round(55*age*age-34*rand(i,5)*age);
    const c=midnight && i%3===0?0xffc84d:0xfffcff;
    g.fillRect(x,y,2,2,c);
    if(i%4===0) g.hline(x-1,y+1,4,c).vline(x+1,y-1,4,c);
  }
}

export default {
  name:'Snow Shift',
  blurb:'A red panda climbs the bamboo and tugs a cord to turn the snowy drums. Read hours above minutes.',
  fps:60,
  frame(g,{fields:f,night,lcd}) {
    const s=f.sec,t=s<30?s:s-60,d=Math.abs(t);
    const high=(f.m+(t<0?1:0))%60===0;
    const midnight=high && (f.h+(t<0?1:0))%24===0;
    const reach=ease.inOutQuad(progress(d,2.15,.86));
    const tug=blinkAt(t,.1,1.34);
    const handleX=round(84+2*sin(s*TAU/3)-3*tug),handleY=round(39+18*tug);
    const stride=sin(s*TAU/5), gather=blinkAt(t,-1.3,.76);
    const y=round(14-4*stride-2*gather+6*tug);
    const x=round(44+2*cos(s*TAU/5)-4*tug);
    lcd.backlight(1-.66*night);
    landscape(g,s,night);
    g.fillRoundRect(69,14,35,10,3,0x1c4551);
    g.fillRoundRect(69,52,43,10,3,0x1c4551);
    g.hline(72,16,28,0x62a071).hline(72,54,35,0x62a071);
    roller(g,111,20,f.hh,t,s,high);
    roller(g,125,59,f.mm,t,s,true);
    g.thickLine(79,15,handleX,handleY,3,k);
    g.line(79,15,handleX,handleY,0xf9ad45);
    g.thickLine(handleX,handleY,94,54,3,k);
    g.line(handleX,handleY,94,54,0xf9ad45);
    g.fillRoundRect(handleX-4,handleY-3,9,8,3,m);
    g.fillRect(handleX-3,handleY-3,7,5,0xff4326);
    g.hline(handleX-3,handleY+3,7,0xffd748);
    g.fillRect(handleX-2,handleY+4,5,6,r);
    g.vline(handleX-1,handleY+4,7,a);
    climbing(g,x,y,s,t,reach,handleX,handleY);
    flurries(g,s,t,high,midnight);
  },
};
