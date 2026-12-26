// Redshift. The dark face is the shadow of the compact member of an
// eclipsing binary. White-hot gas spills from the limb of a red giant
// into a blue accretion disc. Two stellar jets trace the hands against
// the shadow. Every phase below closes on the hour, including midnight.
import { TAU, sin, cos, mix, rand, noise2, progress, ease } from '../js/kit.js';

const X = 54, Y = 40, R = 31.8;
const VOID = 0x05091b, ICE = 0x6be9ff, WHITE = 0xfffcfa;
const FIRE = 0xff5623, GOLD = 0xffc35e;
const AA = { aa: true };
const at = (a, r) => [X+r*sin(a),Y-r*cos(a)];
const fade = (a) => ({ aa: true, a });

// Coarse falloff field, dithered on the way into RGB565. The narrow rims
// and moving filaments are drawn separately in full-resolution vectors.
function field(g,t,sx,sy,sr,flare) {
  const phase = t*TAU/30;
  const wind = 6*sin(phase), drift = 4*cos(phase);
  const teal = mix(0x006098,0x55e0ff,flare);
  g.coarse((x,y) => {
    const dx = x-X, dy = y-Y;
    const d2 = dx*dx + dy*dy;
    if (d2 < 576) return VOID;
    const blue = 1 / (1 + 0.0022*Math.abs(d2 - 1156));
    let c = mix(0x06071b,teal,blue);
    const ux = x-sx, uy = y-sy;
    const dd = ux*ux + uy*uy - sr*sr;
    if (dd < 0) {
      const value = noise2(0.09*x+wind,0.11*y+drift,91);
      const gas = mix(0xa31123,0xff9924,value);
      return mix(gas,0xffdb76,1/(1-dd*0.0038));
    }
    c = mix(c,0xf54122,1/(1+dd*0.002));
    const stream = y - 53 + (x-X)*0.19;
    return mix(c, x<70 ? 0x277cca : 0xc04a4e, 0.45/(1 + 0.018*stream*stream));
  }, { cell: 5 });
}

function binaryStars(g, t, surge, sx, sy, sr) {
  const periods = [90,45,24];
  for (let i = 1; i <= 86; i++) {
    const layer = i % 3;
    const x = (174*rand(i,5) + t*174/periods[layer] + 12*surge) % 174 - 7;
    const y = 80*rand(i,2) + 2*sin(TAU*t/18+i);
    const dx = x-X, dy = y-Y, u = x-sx, v = y-sy;
    if (dx*dx + dy*dy < 729 || u*u + v*v < sr*sr) continue;
    const seen = progress(u*u + v*v - sr*sr,0,420);
    const pulse = 0.62 + 0.36*sin(TAU*t/6 + i*33);
    if (i%7) {
      const tint = i%2 ? 0x85c9ff : 0xffd8b2;
      g.fillCircle(x,y,0.4+layer*0.15,tint,fade(pulse*seen));
    } else {
      // Receding amber, approaching blue. The pair trades colours at
      // quadrature when the stars swap front and back in their orbit.
      const a = TAU*t/12+i;
      const cx = 2.4*sin(a), cy = 1.45*cos(a), red = 0.5+0.5*sin(a);
      g.fillCircle(x+cx,y+cy,0.94,mix(ICE,GOLD,red),fade(seen*pulse));
      g.fillCircle(x-cx,y-cy,0.84,mix(GOLD,ICE,red),fade(seen*(1.2-pulse*0.6)));
    }
  }
}

// The photosphere has a white-hot edge, dark roiling cells and loops of
// gas detaching from a moving footpoint. The far side lies off the glass.
function giant(g, x, y, r, t, storm) {
  g.ring(x,y,r-2.9,r+4,0xff6d20,fade(0.3));
  g.ring(x,y,r-1.2,r+1.5,0xffb535,AA);
  g.ring(x,y,r-0.85,r+0.3,0xfff9c0,AA);
  for (let i = 0; i < 48; i++) {
    const a = 3.75+2*rand(i,4)+0.26*sin(TAU*t/30+i*3);
    const d = r-4-rand(i,7)*26;
    const c = i%2 ? 0x9c1532 : GOLD;
    const strength = 0.21+0.135*sin(TAU*t/4+i);
    g.fillEllipse(x+sin(a)*d,y-cos(a)*d,1+rand(i,8)*2,1+rand(i,6)*3,c,fade(strength));
  }
  for (let k = 0; k < 7; k++) {
    const a = 3.79 + 0.28*k + 0.08*sin(k+TAU*t/9);
    const h = 0.6 + 0.4*cos(TAU*t/6+k*12);
    const lift = 3 + 8*h + 6*storm;
    let last;
    for (let j = 0; j <= 9; j++) {
      const u = j/9, theta = a + (u-0.5)*0.21;
      const rr = r-1+lift*sin(Math.PI*u)*(0.7+0.22*sin(TAU*u+TAU*t/3));
      const q = [x+rr*sin(theta),y-rr*cos(theta)];
      if (last) g.thickLine(...last,...q,1.03, mix(FIRE,GOLD,u), fade(0.32+0.5*h));
      last = q;
    }
  }
}

// A hot filament breaks free at the minute and curves round the compact
// star. Three seconds of wind-up and discharge, without slewing the time.
function stream(g,t,x,y,r,turn,storm) {
  const phase = TAU*t/5, gain = 1+0.65*storm;
  const start = x-r+2;
  const point = (u,band) => [
    start-(start+10)*u,
    y - 9 + 23*u - 5*sin(TAU*u) + band*(0.5+sin(u*3)) + sin(phase-18*u+band)*0.95,
  ];
  for (let j = -2; j <= 2; j++) {
    let last = point(0,j*1.5);
    for (let k = 1; k <= 26; k++) {
      const p = point(k/26,j*1.5);
      const flow = 0.65+0.32*sin(phase-1.56*k + j*4);
      const c = mix(j ? 0xf23e27 : 0xffdc72,j ? 0x269dff : ICE,progress(k,1,10));
      g.thickLine(...last,...p,j ? 1.15 : 1.8,c,fade(Math.min(1,gain*flow)));
      last = p;
    }
  }
  if (turn >= -1.8 && turn < 0) {
    const a = progress(turn,-1.8,0);
    const p = point(0.34*a*a,0);
    beacon(g,...p,0.3+progress(a,0,0.14)+sin(a*Math.PI)*1.4,mix(FIRE,ICE,a),1);
  }
}

function beacon(g, x, y, r, tint, energy) {
  g.fillCircle(x,y,r*3.3,tint,fade(0.1*energy));
  g.fillCircle(x,y,r*2.1,tint,fade(0.21*energy));
  g.fillCircle(x,y,r*1.34,tint,fade(0.62));
  g.fillEllipse(x,y,r*3.2,r*0.33,tint,fade(energy*0.6));
  g.fillEllipse(x,y,r*0.33,r*2.8,tint,fade(energy*0.6));
  g.fillCircle(x,y,r*0.93,tint,AA);
  g.fillCircle(x,y,r*0.65,WHITE,AA);
}

function corona(g, t, turn, storm) {
  const spin = t*TAU/12;
  const burst = 1-progress(Math.abs(turn),0,1.8);
  g.ring(X,Y,R,R+6,0x249cef,fade(0.19+burst*0.22));
  g.ring(X,Y,R,R+3.2,ICE,fade(0.41));
  g.ring(X,Y,R-1,R+1.1,0xe0fcff,AA);
  for (let i = 0; i < 16; i++) {
    const a = spin*(1+i%3) + TAU*rand(i,4);
    const width = 0.12 + 0.8*rand(i,77);
    const radius = R + 1 + 5*rand(i);
    const c = i%4 ? 0x52c0ff : 0xd0ffff;
    // Only scan the little illuminated chords, not sixteen whole discs.
    const n = Math.ceil(width*5);
    let last = at(a,radius);
    for (let j = 1; j <= n; j++) {
      const tip = at(a+width*j/n,radius);
      g.thickLine(...last,...tip,1,c,fade(0.45+0.36*sin(a*3)));
      last = tip;
    }
  }
  // The hour transit drives an outward blast, carried by the radial jets.
  const jet = 0.24+0.51*burst+storm;
  for (let i = 0; i < 53; i++) {
    const a = i*2.4 + spin;
    const energy = 0.4+0.4*sin(3*a+2*spin)+0.2*rand(i,7);
    const length = (4 + rand(i,2)*12)*energy*jet;
    g.thickLine(...at(a,R+1),...at(a,R+1+length),0.86,ICE,fade(energy*0.62));
  }
  if (turn >= 0 && turn < 2) {
    const u = ease.outQuad(turn/2);
    g.ring(X,Y,R+31*u,R+31*u+1.3,ICE,fade(0.78*(1-u)));
  }
}

function shadow(g, f, t, turn) {
  const h = TAU*(f.h%12 + t/3600)/12;
  const m = TAU*t/3600;
  const s = TAU*f.sec/60;
  const blink = 1-progress(Math.abs(turn),0.15,1.65);
  g.fillCircle(X,Y,R,VOID,AA);
  g.ring(X,Y,R-1.1,R,0x2c6098,AA);

  // The dimmer pair inside the shadow fixes the scale of the two orbits.
  g.ring(X,Y,15.7,16.4,0x5b3051,fade(0.61));
  g.ring(X,Y,23.8,24.4,0x154878,fade(0.78));
  for (let k = 0; k < 60; k++) {
    const a = TAU*k/60;
    if (k%5) g.fillCircle(...at(a,28.9),0.68,0x97c6ed,AA);
    else {
      const wide = k%15 === 0;
      g.thickLine(...at(a,wide ? 26.3 : 27.5),...at(a,29.5),wide ? 2.15 : 1.45,wide ? WHITE : 0xbedee9,AA);
    }
  }
  g.arc(X,Y,30,31.2,s-0.54,s,0x38aed7,AA);
  g.fillCircle(...at(s,30.2),1.27,WHITE,AA);

  const minute = at(m,24.2), hour = at(h,16);
  g.thickLine(X,Y,...minute,5,0x1c85ff,fade(0.35));
  g.thickLine(X,Y,...minute,2.1,ICE,AA);
  g.thickLine(X,Y,...minute,0.86,WHITE,AA);
  beacon(g,...minute,1.55+blink*0.42,ICE,0.8+blink*0.4);
  g.thickLine(X,Y,...hour,6,0x942625,fade(0.4));
  g.thickLine(X,Y,...hour,3.9,FIRE,AA);
  g.thickLine(X,Y,...hour,1.95,GOLD,AA);
  beacon(g,...hour,2.5,0xff8925,0.87+0.12*sin(t*TAU/4));
  g.fillCircle(X,Y,2.5,WHITE,AA);
  g.fillCircle(X,Y,1.42,VOID,AA);
}

// An eclipsing foreground body with an atmosphere backlit at the limb.
function transit(g,hour) {
  if (Math.abs(hour) > 4.8) return;
  const x = 145-8*hour, y = 40-18*hour;
  g.fillCircle(x,y,26.5,0xff5931,fade(0.25));
  g.fillCircle(x,y,24.8,GOLD,AA);
  g.fillCircle(x-0.72,y-0.28,24.6,0x291225,AA);
  g.fillCircle(x-1.55,y-1.26,23.8,VOID,AA);
  g.arc(x,y,24.1,24.9,1.1,2.8,WHITE,AA);
}

export default {
  name: 'Redshift',
  blurb: 'Inside the blue ring, the short amber jet points to the hour and the long ice-blue jet to the minute. Gas spills from a red giant in minute pulses until a passing world eclipses it on the hour.',
  fps: 30,
  frame(g,ctx) {
    const f = ctx.fields, t = f.m*60 + f.sec;
    const turn = f.sec < 30 ? f.sec : f.sec-60;
    const hour = t < 1800 ? t : t-3600;
    const storm = 1-ease.inOutQuad(progress(Math.abs(hour),0.4,5.6));
    const burst = 1-progress(Math.abs(turn),0,2.5);
    const x = 166 + 4*cos(TAU*t/30);
    const y = 49 + 6*sin(TAU*t/45);
    const r = 43 + 1.5*sin(TAU*t/12) + storm*8;
    ctx.lcd.backlight(1-0.54*ctx.night);
    field(g,t,x,y,r,0.55*burst+0.45*storm);
    binaryStars(g,t,storm,x,y,r);
    giant(g,x,y,r,t,storm);
    stream(g,t,x,y,r,turn,storm);
    transit(g,hour);
    corona(g,t,turn,storm);
    shadow(g,f,t,turn);
  },
};
