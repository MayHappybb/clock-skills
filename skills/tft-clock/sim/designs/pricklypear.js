// Tunas. Flat gouache colours of a hand-painted fruit cart. The load
// bobs on its springs, the tyres roll with the street and the fruit
// section over the front hub stays upright. Every fifth minute mark is
// a pearl seed. The long white thorn and the little yellow paddle are
// continuous hands, independent of the rim, even during the fruit toss.

import { cos, lerp, mix, progress, rand, sin, sprite, TAU } from '../js/kit.js';

const ink = 0x20152e, plum = 0x721437, carmine = 0xdf1342, coral = 0xff4c36;
const gold = 0xffba12, sun = 0xffde39, milk = 0xfff2c5, white = 0xfffff3;
const blue = 0x064760, peacock = 0x018c87, jade = 0x48cd93, lime = 0xb2df48;
const skin = 0xc85c2e, peach = 0xff9a50, shade = 0x923326;
const AA = { aa:true };
const wave = (t,period,phase = 0) => sin(TAU * (t / period + phase));
const streetspeed = 34 * TAU / 8;
const disc = (g,x,y,r,c) => g.fillCircle(x,y,r,c,AA);
const oval = (g,x,y,w,h,c) => g.fillEllipse(x,y,w,h,c,AA);
const line = (g,x,y,u,v,w,c) => g.thickLine(x,y,u,v,w,c,AA);
const cut = (g,c,p) => g.fillPolygon(p,c,AA);
function step(t,a,b) {
  const p = progress(t,a,b);
  return p * p * (3 - 2 * p);
}
const gesture = (t,a,b,c,d) => step(t,a,b) * (1 - step(t,c,d));
const reach = (x,y,a,r) => [x + r * sin(a), y - r * cos(a)];

// Seven-pixel-wide signwriting for the cart. The uprights flare at the
// base, the crossbars kick up, and the U is as fat as we can make it.
const sign = sprite(`
  #######.#...##.##...#...##....####.
  #######.##..##.###.##..####..#####.
  ..##....##..##.###.##..####..##..#.
  ..##....##..##.###.##..#..#..###...
  ..##....##..##.######.##..##..###..
  ..##....##..##.##.###.######...###.
  .###....##..##.##.###.######.#..##.
  .###....######.##..##.##..##.#####.
  .###.....####..##..##.##..##.####..
`);

// The sign follows the sprung bed by fractions of a pixel. Interpolate
// vertically only, with a one-row ink shadow carried by the previous row.
function paintSign(g,y) {
  const y0 = Math.floor(y), f = y - y0;
  const n = sign.w * (sign.h + 2);
  g.cost.calls++;
  g.cost.box += 2*n;
  g.cost.blit += n;
  for (let u=0; u<sign.w; u++) {
    let previous = -1;
    for (let v=0; v<sign.h+2; v++) {
      const present = v < sign.h && sign.data[v*sign.w+u] >= 0;
      const paint = present ? milk : previous === milk ? ink : -1;
      if (paint >= 0 && previous >= 0) {
        g.put(51+u,y0+v,paint === previous ? paint : mix(paint,previous,f));
      } else if (paint >= 0) g.put(51+u,y0+v,paint,1-f);
      else if (previous >= 0) g.put(51+u,y0+v,previous,f);
      previous = paint;
    }
  }
}

function street(g,t,night) {
  const sky = mix(0x179cb0,0x221858,night);
  g.gradient(0,0,160,52,[sky,mix(0xa6efca,0xd7697f,night)]);
  disc(g, 47, 18, 14, mix(0xffea85,0xfde9cf,night));
  if (night > 0) {
    g.fillCircle(42,14,12,sky,{ aa:true,a:night });
    for (let i=0; i<20; i++) g.fillCircle(rand(i,3)*160,2+rand(i,4)*28,0.7,white,
      { aa:true,a:night*(0.58 + 0.39*wave(t,4,i*0.29)) });
  }
  const far = mix(0x56c3a3,0x63417d,night), wall = mix(0xf97436,0x354673,night);
  for (let i=0; i<5; i++) {
    const x = ((i * 48 + 238 - t * 8 % 240) % 240) - 48;
    const y = 37 + rand(i,15) * 15;
    cut(g,far,[[x-20,59],[x+7,y],[x+16,y+3],[x+43,59]]);
  }
  g.fillRect(0,51,160,25,wall);
  // Warm square houses slip by more quickly than the hills.
  for (let i=0; i<8; i++) {
    const x = ((i * 28 + 224 - t * (224/15) % 224) % 224) - 38;
    if (x > 161 || x < -31) continue;
    const y = 46 + rand(i,9) * 12;
    const house = mix(i%2 ? 0xffaf55 : 0xffdf81, i%2 ? 0x40346a : 0x394983, night);
    g.fillRect(x,y,28,73-y,house);
    g.fillRect(x,y,28,2,wall);
    g.fillRect(x + 6,y + 5,4,7,mix(wall,0xffc963,night));
    g.fillRect(x + 15,y + 8,8,17,far);
    oval(g,x + 19,y + 8,4,4,far);
  }
  g.fillRect(0,69,160,11,mix(0xdd5d38,0x4d2e57,night));
  g.fillRect(0,70,160,1,mix(0xffce65,0xb44656,night));
  for (let i=0; i<18; i++) {
    const span = streetspeed * 8;
    const x = ((i * span / 18 + span - t % 8 * streetspeed) % span) - 15;
    const y = 71.6 + 7.4 * rand(i,4);
    oval(g,x,y,1.4 + rand(i,7)*3.6,0.57,i%2 ? 0x9f3330 : 0xf99d42);
  }
  oval(g,93,75.5,57,2.5,plum);
  oval(g,22,75.7,20,1.3,plum);
}

// A blossom in five dots of paint.
function flower(g,x,y,r,c) {
  for (let i=0; i<5; i++) disc(g,...reach(x,y,i*TAU/5,r*0.53),r*0.51,c);
  disc(g,x,y,0.43*r,sun);
}

function pear(g,x,y,r,angle,green = false,featured = false) {
  const cs = cos(angle), sn = sin(angle);
  const pt = (u,v) => [x + (u*cs - v*sn)*r, y + (u*sn + v*cs)*r];
  line(g,...pt(0,-0.42),...pt(0,0.45),1.71*r,green ? blue : plum);
  line(g,...pt(-0.04,-0.48),...pt(-0.06,0.34),1.55*r,green ? jade : carmine);
  line(g,...pt(-0.39,-0.67),...pt(-0.43,0.36),0.57*r,green ? lime : coral);
  cut(g,green ? peacock : 0xffb522,[pt(-0.74,-1.48),pt(-0.27,-0.83),pt(0.54,-1.3),pt(0,-1.1),pt(-0.13,-1.66),pt(-0.27,-1.2)]);
  for (const [u,v] of [[0.11,-0.54],[-0.24,-0.05],[0.33,0.42],[-0.08,0.81]])
    disc(g,...pt(u,v),r*0.113,milk);
  if (featured) {
    line(g,...pt(-0.63,-0.57),...pt(-0.6,0.05),1.25,white);
    cut(g,lime,[pt(-0.18,-1),pt(-0.22,-1.4),pt(-0.98,-1.64),pt(-0.8,-1.19)]);
  }
}

// One hand brings up a pear from the basket. It clears the seller's
// flowers, turns once in the air, then sinks into the display pile.
function toss(t,s,hour) {
  const lift = gesture(s,-2.78,-1.53,-1.41,-0.71);
  const hx = 9 + 0.7*wave(t,1.2) - 1.1 * lift;
  const hy = 43 + 1.1*wave(t,1.2,0.3) - 18.9 * lift;
  const u = progress(s,-1.53,0);
  const airborne = s > -1.53;
  const startX = 7.9 + 0.7*wave(-1.53,1.2);
  const startY = 19.9 + 1.1*wave(-1.53,1.2,0.3);
  const endY = 20.5 + 22 * step(s,0.8,2.51) - 3.6 * gesture(s,0,0.19,0.21,0.48);
  return {
    hx,hy,lift,
    x:airborne ? lerp(startX,72,u) : hx,
    y:airborne ? lerp(startY,endY,u) - (hour ? 67 : 58)*u*(1-u) : hy-4.2,
    a:-0.3 + TAU * u
  };
}

function legs(g,t) {
  // A planted sandal travels backward exactly as fast as the street.
  for (let i=0; i<2; i++) {
    const p = (t/1.2 + i*0.5) % 1;
    const air = p > 0.5 ? sin((p-0.5)*TAU) : 0;
    const dx = 0.3 * streetspeed * (p <= 0.5 ? 1 - 4*p : -cos(TAU * (p-0.5)));
    const ax = 21 + dx, ay = 72 - 5.2 * air;
    const kx = 23 + 0.6 * dx + 4 * air, ky = 60 - 3 * air;
    const paint = i ? 0xb14324 : 0x7f2d30;
    line(g,21,50,kx,ky,5.6,paint);
    line(g,kx,ky,ax,ay,4.7,paint);
    line(g,ax-1,ay+1,ax+5,ay+1.5+1.5*air,3.6,ink);
    line(g,ax,ay+0.1,ax+2.2,ay-1.7,1.6,gold);
  }
}

function dress(g,t,bob) {
  const sway = 3 * wave(t,1.2,0.22);
  const x = 22 + 0.6 * wave(t,1.2), y = 44 + bob;
  // A wide vermilion skirt painted in three folds and two ribbon bands.
  const hem = [[5+sway,59],[15+sway,62],[27+sway,63.2],[39+sway,61.2]];
  cut(g,plum,[[x-6,y-4],[x+6,y-4],...[...hem].reverse()]);
  cut(g,coral,[[x-5,y],[x+6,y],[38+sway,59],[26+sway,63],[12+sway,60]]);
  cut(g,carmine,[[x-4,y],[x+1,y],[18+sway,61],[8+sway,60]]);
  cut(g,carmine,[[x+4,y],[x+6,y],[33+sway,62],[26+sway,63]]);
  g.stroke(hem,2.5,sun,AA);
  g.stroke(hem.map(([u,v])=>[u,v-3.1]),1.6,milk,AA);
  for (let i=0; i<5; i++) disc(g,13+sway+i*4.8,55 + sin(i*0.6)*1.7,0.93,milk);

  // Neck, puffy blouse and a high sash.
  line(g,25,24+bob,24,32+bob,6,skin);
  cut(g,blue,[[x-7,y-12],[x-3,y-16],[x+5,y-16],[x+11,y-10],[x+7,y],[x-7,y]]);
  cut(g,peacock,[[x-3,y-15],[x+4,y-15],[x+10,y-10],[x+5,y-2],[x-4,y-3]]);
  line(g,x-5,y-14,x+7,y-13,3.4,milk);
  line(g,x-7,y-1,x+6,y+0.3,4.1,plum);
  line(g,x-6,y-2,x+5,y-1,1.9,gold);
  // A little woven basket covers the spare fruit at the hip.
  cut(g,shade,[[3,42+bob],[16,43+bob],[14,53+bob],[6,52+bob]]);
  line(g,3,42+bob,16,43+bob,2.6,gold);
  line(g,5,46+bob,15,47+bob,1.6,coral);
  line(g,6,49+bob,14,50+bob,1.6,gold);
}

function face(g,t,bob,s,hour) {
  const gaze = gesture(s,-2.2,-1.5,-0.56,0.23);
  const laugh = hour ? gesture(s,-0.9,-0.36,0.53,1.28) : 0;
  const x = 27 + 0.7*wave(t,1.2) - 0.8 * gaze;
  const y = 19 + bob - 1.2 * gaze;
  const shape = (c,p) => cut(g,c,p.map(([u,v])=>[x+u,y+v]));
  // The long braid swings behind the shoulder.
  const end = 2.2*wave(t,1.2,-0.18);
  for (let i=0; i<5; i++)
    disc(g,x-7.4-i*1.4 + end*i/5,y+2.6+i*3.2,4.2-i*0.41,ink);
  flower(g,x-13+end,y+16,2.2,coral);

  disc(g,x-1,y-1,10.8,ink);
  disc(g,x-9.8,y-5.8,6.4,ink);
  oval(g,x+1.8,y+1,8.5,9.2,skin);
  shape(peach,[[0,-6],[8,-6],[10,0],[13,2.3],[10,3.4],[9.4,7],[7.1,9.8],[2,9.5],[-2,5],[-2,0]]);
  shape(ink,[[-9,-5],[-5,-10],[3,-11],[8,-9],[10,-6],[6,-5],[1,-5],[-2,1],[-5,4]]);
  disc(g,x-3.6,y+2,2.2,peach);
  g.ring(x-3.8,y+5.7,1.3,2.5,gold,AA);
  disc(g,x-3.6,y+3.5,1.2,sun);
  flower(g,x-6.7,y-7.5,4.4,carmine);
  flower(g,x-1.6,y-10.5,3.5,coral);
  flower(g,x-11.5,y-3.5,2.6,milk);
  line(g,x+3,y-3.4-gaze,x+7.2,y-3.8-gaze,1.4,ink);
  const blink = Math.max(gesture(t%6,2.7,2.8,2.9,3.02), laugh);
  oval(g,x+5.6,y-0.32,2.36,1.93*(1-blink)+0.15,milk);
  oval(g,x+6.4-gaze*1.1,y-0.46-gaze,1.38,1.83*(1-blink)+0.09,ink);
  line(g,x+2.5,y-1.7+blink,x+6.8,y-2.02+blink,1.15,ink);
  if (blink < 0.5) disc(g,x+6.7-gaze*1.1,y-1.05-gaze,0.52,white);
  oval(g,x+1.9,y+3.1,2.5,1.4,coral);
  shape(plum,[[4,4.7],[9.8,4.4],[8.2,7+1.2*laugh],[6,7.2],[4.7,6]]);
  line(g,x+5.2,y+5.1,x+8.6,y+4.9,0.9,milk);
}


// Far arm. The elbow swings back to bring the fruit up past the braid.
function throwingArm(g,pos,bob) {
  const { hx, hy, lift } = pos;
  const ex = 12 - lift * 5.8, ey = 40 + bob - 6.5 * lift;
  line(g,20,33+bob,ex,ey,6.2,shade);
  line(g,ex,ey,hx,hy,4.1,skin);
  line(g,20,33+bob,14-1.9*lift,37+bob-3*lift,8.2,peacock);
  disc(g,hx,hy,2.7,peach);
  line(g,hx-1.9,hy,hx-2.9,hy-2,1.4,skin);
}

function pushingArm(g,bob,load) {
  // Fixed point on the handle, and a soft puff of sleeve at the shoulder.
  line(g,26,35+bob,32,43+bob,6.8,skin);
  line(g,32,43.6+bob,44,40.8+load,5.25,shade);
  line(g,32,43+bob,44,40+load,5,peach);
  line(g,39,39+load,40,43.2+load,1.7,sun);
  disc(g,44.75,40.2+load,3.45,shade);
  disc(g,44.6,39.6+load,3,peach);
  line(g,44.6,40+load,45.6,42+load,1.2,shade);
  disc(g,25,35+bob,6,peacock);
  disc(g,24,34.3+bob,4.8,jade);
  line(g,22,40.1+bob,30,35.5+bob,3.1,milk);
  for (let i=0; i<3; i++) disc(g,23+i*2.6,39.7+bob-1.5*i,0.82,coral);
}

// A striped awning. Each scallop catches the breeze a little after the
// preceding one. The wind gets under the whole sail on the hour.
function awning(g,t,s,load,hour) {
  const gust = hour ? gesture(s,-0.96,-0.35,0.28,1.37) : 0;
  const top = 2.9 + load;
  line(g,51,32+load,51,10+load,3.4,ink);
  line(g,52,32+load,52,10+load,1.6,gold);
  line(g,89,32+load,89,10+load,3.4,ink);
  for (let i=0; i<7; i++) {
    const x = 46 + i*9.4, f = 53 + i*7.75;
    const y = top + 8.2 + 0.9*wave(t,2.4,i*0.17) - 4.1 * gust * (1-i/9);
    const shade = i%2 ? 0xef942d : plum, cloth = i%2 ? milk : carmine;
    oval(g,x+4.7,y+1.3,4.88,4.7,shade);
    oval(g,x+4.7,y,4.74,4.71,cloth);
    cut(g,cloth,[[f,top],[f+8.2,top],[x+9.8,y+1],[x,y+1]]);
    line(g,x+1,y+0.9,x+8.4,y+0.9,1.2,shade);
  }
  line(g,53,top,107,top,2.2,ink);
}

function rearWheel(g,t) {
  const x = 63, y = 64;
  disc(g,x,y,11.35,ink);
  disc(g,x,y,8.7,gold);
  disc(g,x,y,7.6,plum);
  for (let i=0; i<7; i++) {
    const a = TAU * (t * 3 / 8 + i / 7);
    line(g,x,y,...reach(x,y,a,7.9),1.65,coral);
  }
  disc(g,x,y,3.35,ink);
  disc(g,x,y,2,milk);
}

function cart(g,t,s,load,hour,pos) {
  rearWheel(g,t);
  awning(g,t,s,load,hour);
  line(g,40,40+load,54,40+load,3.1,ink);
  // Prickly pads, little yellow spines and a bud.
  line(g,80,30+load,84,19+load,8.2,blue);
  line(g,81,30+load,85,19+load,7,jade);
  line(g,80,30+load,75,24+load,5.9,peacock);
  for (const [x,y] of [[84,17],[83,20],[86,21],[82,23],[76,24],[78,27]]) {
    line(g,x,y+load,x+0.9,y-1.3+load,0.95,sun);
  }
  flower(g,86,15+load,3.25,coral);
  // First the back row, then the fresh pear, then the row in front.
  const lift = i => {
    const u = progress(s - i*0.055,-0.08,0.78 + (hour ? 0.49 : 0));
    return 4 * u * (1-u) * (hour ? 10 + i%3 * 5.2 : 2.2 + i%3 * 0.91);
  };
  for (let i=0; i<4; i++) {
    const dy = lift(i);
    pear(g,56 + 7.8*i + 0.27*(i-1.5)*dy,26.1+load-dy,4.85,0.46*wave(t,4,i*0.67) + 0.14*dy,i===1);
  }
  if (s >= -1.53 && s < 2.54) {
    // Three tiny flecks of paint pick out the arc across the dark braid.
    for (let i=1; i<=3; i++) {
      const earlier = s - 0.07*i - 0.09;
      if (earlier < -1.53 || earlier > -0.13) continue;
      const f = toss(t,earlier,hour);
      disc(g,f.x,f.y,1.1-0.19*i,milk);
    }
    pear(g,pos.x,pos.y+load*step(s,-0.36,0),4.9,pos.a,false,true);
  }
  for (let i=0; i<5; i++) {
    const dy = lift(i+1);
    pear(g,54.5 + 7.8*i + 0.35*(i-2)*dy,31.5+load-dy,4.8,0.47*wave(t,4,i*0.31) + dy*0.08,i%3===0);
  }

  // Enamelled body, side lettering and a bottom row of cut flowers.
  const y = 34 + load;
  cut(g,blue,[[47,y],[120,y],[117,y+23],[54,y+23]]);
  line(g,48,y,111,y,3.7,ink);
  line(g,48,y-1.4,111,y-1.4,2.4,gold);
  line(g,53,y+16.6,108,y+16.6,1.35,jade);
  paintSign(g,y+3.8);
  for (let i=0; i<6; i++) {
    const x = 56 + 6.4*i;
    cut(g,i%2 ? coral : sun,[[x-2.2,y+19.8],[x,y+17.7],[x+2.6,y+19.8],[x,y+22.1]]);
  }
  line(g,54,y+23,103,y+23,2.35,ink);
}

// The round fruit. Only the tread rotates. Its rolling distance and that
// of the three-times-smaller rear wheel are identical. A splash of fresh
// juice runs out to the pips when the pear lands.
function fruitWheel(g,t,s,hour,fields) {
  const jump = gesture(s,0.12,0.37,0.41,0.79) * (hour ? 3 : 0.55);
  const x = 120, y = 41.4 - jump;
  const theta = TAU * t / 8;
  disc(g,x,y,34.4,ink);
  disc(g,x,y,31.75,blue);
  disc(g,x,y,30.5,jade);
  for (let i=0; i<18; i++) {
    const a = theta + TAU * i/18;
    line(g,...reach(x,y,a,32.78),...reach(x,y,a+0.136,32.78),1.62,i%3 ? peacock : sun);
    line(g,...reach(x,y,a+0.03,29.15),...reach(x,y,a+0.05,30.4),1.4,blue);
  }
  disc(g,x,y,28.7,lime);
  disc(g,x,y,27.9,milk);

  const squash = gesture(s,-0.07,0.05,0.11,0.49);
  const newSkin = [0xe11345,0xd70838,0xd20c47,0xec2235];
  const body = newSkin[fields.m % 4];
  const old = newSkin[(fields.m+3) % 4];
  const radial = 26.95 * step(s,-0.02,hour ? 0.76 : 0.48);
  disc(g,x,y,26.9,s >= 0 && radial < 26.9 ? old : body);
  if (s >= 0 && radial > 0 && radial < 26.9) disc(g,x,y,radial,body);
  // Irregular darker chambers and fine seeds interrupted by the pulse.
  for (let i=0; i<13; i++) {
    const a = i * TAU / 13 + 0.18, len = 18 + 3*rand(i,9);
    const r = 6.8 + 2.7 * wave(t,4,i/13) + 6*squash;
    cut(g,i%3 ? 0xb91344 : 0xf63542,
      [reach(x,y,a,r),reach(x,y,a-0.14,len),reach(x,y,a+0.06,len+1.2),reach(x,y,a+0.25,len-1)]);
    for (let k=0; k<2; k++) {
      const l = 12 + 5*k + 2.1*rand(i,k);
      line(g,...reach(x,y,a+0.15*k,l),...reach(x,y,a+0.15*k,l+1.05),1.42,plum);
    }
  }
  if (s >= 0 && radial > 1 && radial < 26.9) {
    g.ring(x,y,radial-1,radial+0.5,milk,{ aa:true,a:0.8*(1 - step(radial,20,26)) });
  }
  // Four gold quarter-hours, eight ivory seeds, four minute pinpricks
  // between each pair. Their angles stay fixed no matter what the road does.
  for (let i=0; i<60; i++) {
    const a = i*TAU/60;
    if (i % 5) {
      disc(g,...reach(x,y,a,25.06),0.73,0xffce98);
    } else if (i%15 === 0) {
      cut(g,sun,[reach(x,y,a,20.5),reach(x,y,a-0.089,24.45),reach(x,y,a,26.75),reach(x,y,a+0.089,24.45)]);
    } else {
      line(g,...reach(x,y,a,22.5),...reach(x,y,a,25.32),2.27,milk);
    }
  }
  const m = fields.m + fields.sec / 60;
  const ha = TAU * (fields.h % 12 + m/60)/12, ma = TAU * m / 60;
  const lance = (a,p,c) => {
    const sn = sin(a), cs = cos(a);
    cut(g,c,p.map(([u,v]) => [x + cs*u + sn*v, y + sn*u - cs*v]));
  };
  lance(ha,[[-2.6,0],[-5.4,10],[0,18.2],[5.4,10],[2.6,0]],ink);
  lance(ha,[[-1.65,0],[-4.1,10],[0,16.4],[4.1,10],[1.65,0]],sun);
  lance(ma,[[-1.89,-3.2],[-1.95,16],[0,24.4],[1.95,16],[1.89,-3.2]],ink);
  lance(ma,[[-1.12,-3.4],[-1.27,15.8],[0,22.72],[1.27,15.8],[1.12,-3.4]],white);
  disc(g,x,y,3.55,ink);
  disc(g,x,y,2.15,gold);
  disc(g,x-0.46,y-0.65,0.88,milk);
}

function fiesta(g,s,large) {
  if (s < 0 || s >= 2.1) return;
  const count = large ? 55 : 9;
  for (let i=0; i<count; i++) {
    const lag = rand(i,7)*0.4;
    const u = (s-lag) / (large ? 1.62 : 0.64);
    if (u <= 0 || u >= 1) continue;
    const x = 72 + u*(rand(i,1)-0.65)*(large ? 158 : 47);
    const y = 24 - 4*u*(1-u)*(14 + rand(i,4)*(large ? 40 : 10)) + u*u*(large ? 78 : 9);
    if (x > 155 || x < -5) continue;
    const a = TAU * (u * 2 + rand(i,6));
    const colour = [milk,coral,peacock,sun,carmine][i%5];
    line(g,x,y,x+2.5*cos(a),y+2.5*sin(a),1.9*(1-u*0.6),colour);
  }
}

export default {
  name: '¡Tunas!',
  blurb: 'The short gold paddle points to the hour and the long white thorn to the minute. A prickly pear lands in the cart every minute and the whole pile leaps on the hour.',
  fps: 30,
  frame(g,ctx) {
    const { m, sec } = ctx.fields;
    const t = (m % 2) * 60 + sec;
    const s = sec > 30 ? sec - 60 : sec;
    const hour = s < 0 ? m === 59 : m === 0;
    const pos = toss(t,s,hour);
    const bob = 0.73 * wave(t,0.6) + 0.4 * wave(t,1.2);
    const recoil = gesture(s,-0.04,0.13,0.15,0.4) - 0.64*gesture(s,0.25,0.45,0.49,0.94);
    const load = 0.67 * wave(t,1.6) + 0.4 * wave(t,0.8) + recoil * (hour ? 3.7 : 1.95);
    ctx.lcd.backlight(1 - 0.66 * ctx.night);
    street(g,t,ctx.night);
    legs(g,t);
    throwingArm(g,pos,bob);
    if (s < -1.53 && s > -3.22) {
      g.clip(0,0,20,44);
      pear(g,pos.x,pos.y+11*(1-step(s,-3.22,-2.64)),4.9,pos.a,false,true);
      g.unclip();
    }
    dress(g,t,bob);
    face(g,t,bob,s,hour);
    cart(g,t,s,load,hour,pos);
    pushingArm(g,bob,load);
    fiesta(g,s,hour);
    fruitWheel(g,t,s,hour,ctx.fields);
  },
};
