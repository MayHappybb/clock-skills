// Earth is an orthographic projection of a little hand-cut atlas. One
// turn in three minutes, lit from the upper right. A satellite goes
// around the limb in exactly one minute, like the hand of a regulator.
// The travelling amber packets of its downlink are the type itself.
import { Gfx, from565, TAU, sin, cos, mix, lerp, clamp, ease, progress, rand, font3x5 } from '../js/kit.js';

const space = 0x061122, ice = 0xa0eff7, flame = 0xff9144, star = 0xfff6da, aa = {aa:true};
const X = 40, Y = 40, R = 30;

// Two degrees to each square. Geographic coordinates, east and north
// positive. An illuminated city on the night side gets its own ink.
const coast = [
  [-169,66,-162,71,-136,69,-122,74,-95,72,-90,62,-96,59,-82,52,-75,60,-62,54,-58,47,-65,46,-75,36,-81,25,-84,30,-89,29,-96,28,-98,20,-89,22,-87,16,-78,9,-80,7,-95,16,-109,23,-116,33,-124,41,-125,50,-136,57,-148,61,-161,56,-166,61],
  [-82,8,-73,12,-59,8,-49,1,-35,-6,-40,-20,-51,-27,-55,-36,-68,-53,-74,-53,-74,-41,-71,-25,-80,-9],
  [-73,78,-48,84,-20,82,-20,72,-43,60,-56,63,-59,73],
  [-17,15,-12,28,-5,36,11,37,24,32,32,31,42,11,51,11,48,5,41,-2,40,-15,33,-23,29,-32,18,-35,12,-20,12,-6,8,3,-3,5,-12,5],
  [-9,36,-8,44,0,44,-5,49,4,53,12,54,9,58,14,65,26,71,32,70,32,64,43,68,54,68,65,73,79,72,103,78,128,73,141,72,162,69,180,70,180,65,167,64,158,53,154,59,142,54,142,47,135,42,127,42,130,35,124,38,119,40,123,31,118,24,108,21,109,10,104,9,102,1,97,7,96,18,90,22,86,21,78,8,73,16,68,23,62,26,55,26,50,30,54,20,42,12,35,30,29,36,22,38,15,44,17,38,9,44,3,43,-4,36],
  [-6,50,-5,57,0,58,2,51],[-11,51,-10,56,-7,55,-6,52],
  [130,31,141,42,144,44,142,35],[46,-14,50,-13,49,-20,44,-26],
  [95,5,106,-5,102,-6],[105,-6,115,-7,115,-9,108,-8],
  [108,3,116,7,119,3,115,-4,110,-3],[121,19,125,11,124,6,120,15],
  [131,-3,143,-3,151,-10,142,-9,139,-6],
  [113,-22,123,-15,130,-12,138,-17,143,-10,153,-28,149,-37,141,-39,131,-31,115,-35],
  [166,-46,173,-39,179,-36,174,-43], [-85,76,-77,80,-73,75],
];
function makeAtlas() {
  const g = new Gfx(180,90);
  const land = from565(1), sand = from565(2), lamp = from565(3);
  for (const path of coast) {
    const p = [];
    for (let j=0; j<path.length; j+=2) p.push([90+path[j]/2,45-path[j+1]/2]);
    g.fillPolygon(p,land);
  }
  for (let y=0; y<90; y++) for (let x=0; x<180; x++) {
    const lon = 2*x-180, lat = 90-2*y;
    if (lat < -69+5*cos(.13*lon)) g.pixel(x,y,from565(4));
    else if (g.get(x,y) === land && (
      (lon>=-15 && lon<55 && lat>16+2*sin(.2*lon) && lat<31) ||
      (lon>=119 && lon<145 && lat< -20 && lat> -29)
    )) g.pixel(x,y,sand);
  }
  for (const [lon,lat] of [[121,31],[116,40],[139,36],[113,23],[128,37],[100,14],
    [77,28],[73,19],[89,23],[34,30],[31,30],[29,41],[37,55],[2,49],[0,52],[12,42],
    [15,52],[4,7],[18,-34],[151,-34],[145,-38],[-74,41],[-88,42],[-79,44],[-117,34],
    [-123,38],[-100,20],[-46,-24],[-58,-35]]) g.fillRect(89.5+lon/2,44.5-lat/2,2,2,lamp);
  return Uint8Array.from(g.buf);
}
const atlas = makeAtlas();
const material = [
  [0x091632,0x035191,0x138fc0], [0x0a2337,0x199890,0x88dbc0],
  [0x17233a,0xce9562,0xffd994], [0xffcd62,0x34b69b,0x98e4bf],
  [0x446089,0xbfeff6,0xfffff4],
];
// Bake the projection and the fixed sun vector once. At frame time two
// byte lookups per pixel suffice, with equal colours sent in spans.
function makeSphere() {
  const palette = material.map(([a,b,c]) => Array.from({length:16},(_,i) =>
    i<8 ? mix(a,b,i/8) : mix(b,c,(i-8)/7)));
  const rows = [];
  for (let row=-R; row<R; row++) {
    const y = -(row+.5)/R;
    const w = Math.round(R*Math.sqrt(1-y*y));
    const lat = Math.floor(45-Math.asin(y)*180/TAU);
    const lon = new Uint8Array(2*w), shade = new Uint8Array(2*w);
    for (let p=0; p<2*w; p++) {
      const x = (p-w+.5)/R;
      const z = Math.sqrt(Math.max(0,1-x*x-y*y));
      lon[p] = Math.round(90+Math.atan2(x,z)*180/TAU);
      shade[p] = Math.round(15*clamp(.22+.76*x+.39*y+.33*z,0,1));
    }
    rows.push({latitude:180*lat,lon,shade,left:X-w,y:row+Y});
  }
  return {rows,palette};
}
const { rows, palette } = makeSphere();
function globe(g,t) {
  g.ring(X,Y,R,R+2.6,0x0e395c,aa);
  g.fillCircle(X,Y,R+1,0x5bbac6,aa);
  const phase = (t+25)%180, spin = Math.floor(phase);
  for (const {latitude,lon,shade,left,y} of rows) {
    let begin = 0, c;
    for (let i=0; i<lon.length; ++i) {
      const a = latitude + (lon[i]+spin)%180;
      const first = atlas[a], next = atlas[a === latitude+179 ? latitude : a+1];
      let p = palette[first][shade[i]];
      if (first!==next) p=mix(p,palette[next][shade[i]],phase-spin);
      if (i && p !== c) {
        g.hline(left+begin,y,i-begin,c);
        begin = i;
      }
      c = p;
    }
    g.hline(left+begin,y,lon.length-begin,c);
  }
  // A few broken cloud bands catch the sun over otherwise open ocean.
  for (let i=0;i<42;i++) {
    const d = TAU*(t/180+rand(i,5));
    if (cos(d)<0) continue;
    const y = (rand(i,8)-.5)*48;
    const r = Math.sqrt(R*R-y*y)-2;
    const x = r*sin(d);
    const width = (rand(i,9)*4+1.4)*cos(d);
    const alpha = .13+.45*progress(x-y/2,-8,20);
    g.thickLine(X+x-width/2,Y+y,X+x+width/2,Y+y-1.1*cos(d),.95,star,{aa:true,a:alpha});
  }
  g.arc(X,Y,R-.8,R+1.1,.2,1.67,ice,{aa:true,a:.74});
  g.arc(X,Y,R-1.8,R+1.15,3.9,5.45,0x132848,{aa:true,a:.7});
}

// Tiny independently addressable bulbs. Diagonal corners and squat
// bridges give the flight display a completely different grain to Earth.
const bits = [
  [62,127,99,99,99,99,99,127,62],
  [14,30,62,14,14,14,14,127,127],
  [62,127,99,3,14,56,96,127,127],
  [126,127,3,6,30,6,3,127,126],
  [6,14,30,54,102,127,127,6,6],
  [127,127,96,126,127,3,99,127,62],
  [30,60,96,126,127,99,99,127,62],
  [127,127,3,6,12,24,48,48,48],
  [62,127,99,99,62,99,99,127,62],
  [62,127,99,99,127,63,3,30,60],
];
function packet(g,text,dy,c,send) {
  for (let j=0; j<2; ++j) {
    const glyph = bits[text[j]];
    for (let row=0;row<9;row++) for (let col=0;col<7;col++) {
      if (!(glyph[row] & (64 >> col))) continue;
      const x = 88+col*4+j*31, y = dy+row*3;
      const u = ease.inOutCubic(progress(send,rand(col,row,j)*.33,.96));
      if (u>=1) continue;
      const k = sin(u*Math.PI);
      const px = lerp(x,77,u), py = lerp(y,40,u) + (rand(row,col)-.5)*31*k;
      g.fillRect(px,py,3.7-2.7*u,2.6-1.6*u,mix(c,star,k));
    }
  }
}

export default {
  name: 'Meridian',
  blurb: 'Hours in ice blue, minutes in amber. A satellite laps the turning Earth once per minute and sends the next reading down as a stream of light.',
  fps: 60,
  frame(g, { fields:f, lcd, night }) {
    lcd.backlight(1-.62*night);
    const s = f.sec, t = (f.m%3)*60+s;
    const turn = Math.min(s,60-s);
    const send = 1-progress(turn,0,1.16);
    const a = s*TAU/60;
    const orbit = (u,r=36) => [X+r*sin(u),Y-r*cos(u)];
    g.clear(space);
    for (let i=0;i<58;i++) g.pixel(160*rand(i,3),80*rand(i,7),ice,{a:.34+.22*sin(TAU*t/6+i)});
    for (let i=0;i<60;i++) {
      const p = TAU*i/60;
      if (i%5===0) g.thickLine(...orbit(p,34),...orbit(p,38),1.1,ice,{aa:true,a:.48});
      else g.pixel(...orbit(p),0x496785);
    }
    g.arc(X,Y,35.4,36.5,a-.9,a,flame,aa);
    globe(g,t);
    const [sx,sy] = orbit(a);
    if (send > 0) {
      g.thickLine(sx,sy,78,40,1.3,flame,{aa:true,a:send*.44});
      for (let i=0;i<4;i++) {
        const u = ((t*1.5+i*.25)%1);
        g.fillCircle(lerp(sx,78,u),lerp(sy,40,u),1.25,ice,{aa:true,a:send});
      }
    }
    // The two solar arrays lie along the tangent.
    const dx=cos(a), dy=sin(a);
    const body = (u,v) => [sx+dx*u-dy*v,sy+dy*u+dx*v];
    g.thickLine(...body(-8,0),...body(8,0),1.2,ice,aa);
    for (const d of [-1,1]) {
      g.fillPolygon([body(d*4,2),body(d*9,2),body(d*9,-2),body(d*4,-2)],0x3f85ed,aa);
      g.thickLine(...body(d*4,-1.7),...body(d*9,-1.7),.8,ice,aa);
      g.thickLine(...body(d*6.5,-2),...body(d*6.5,2),.6,space,aa);
    }
    g.fillCircle(sx,sy,3.2,flame,aa).fillCircle(sx-.35,sy-.35,1.7,star,aa);
    const hourly = s<30 ? f.m===0 : f.m===59;
    packet(g,f.hh,7,ice,hourly ? send : 0);
    packet(g,f.mm,46,flame,send);
    g.text('H',150,18,{font:font3x5,c:ice});
    g.text('M',150,57,{font:font3x5,c:flame});
    g.hline(82,39,72,0x30506a);
    g.hline(82,39,72*s/60,flame);
    g.fillPolygon([[78,36],[82,39.5],[78,43]],star);
    g.fillCircle(82+72*s/60,39.5,1.65,star,aa);
  },
};
