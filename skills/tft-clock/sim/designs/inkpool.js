// Countercurrent. Two masses of ink push into one another and pull a
// six-colour band along their boundary. Small circular terminals echo
// the travelling pearl. The advancing ink swallows one pair of figures
// each minute. The upper bank is washed away too at the hour.
import { TAU, sin, cos, progress, ease } from '../js/kit.js';

const cream = 0xffedbc, ink = 0x10264b;
const ribbon = [0xf14a49,0xff8038,0xffc44b,0x94e6c1,0x21bab8,0x2273a1];
const aa = {aa:true};

// A heavy rounded display alphabet. The aperture is only eight pixels
// across and the bent tails end in a ball, like a screen-printed decal.
function figure(g,x,y,d,c,bg) {
  const disk = (u,v,r=4) => g.fillCircle(x+u,y+v,r,c,aa);
  const line = (u,v,s,t,w=8) => g.thickLine(x+u,y+v,x+s,y+t,w,c,aa);
  const loop = (v,h) => {
    g.fillRoundRect(x,y+v,24,h,12,c,aa);
    g.fillRoundRect(x+8,y+v+7.5,8,h-15,4,bg,aa);
  };
  const arc = (v,a,b) => g.arc(x+12,y+v,4,12,TAU*a,TAU*b,c,aa);
  switch(d) {
    case '0': loop(0,38); break;
    case '1': line(5,11,14,4); line(14,4,14,34); line(6,34,20,34); break;
    case '2':
      arc(12,-.24,.375); disk(4,11.5);
      line(17.7,17.7,4,31.5); line(4,34,20,34); break;
    case '3':
      arc(11,-.15,.48); arc(27,.02,.66);
      disk(5.6,6.4); disk(5.4,31.4); line(11,19,14,19,7); break;
    case '4':
      line(11,4,4,22); line(4,22,21,22); line(17,15,17,34); break;
    case '5':
      line(5,4,20,4); line(5,4,4,18); arc(26,-.15,.67);
      disk(5,30); line(4,18,9,18,7); break;
    case '6':
      line(17,4,7,17); loop(14,24); break;
    case '7': line(4,4,20,4); line(20,4,8,34); break;
    case '8': loop(0,22); loop(16,22); break;
    case '9':
      line(7,34,17,21); loop(0,24); break;
  }
}

function bank(g,f,x0,t,weight,top) {
  const c = top ? ink:cream, bg=top?cream:ink;
  const y0=top ? 7:35, sign=top ? 1:-1;
  for (let i=0;i<2;i++) {
    const x=x0+29*i;
    const q=ease.inOutQuad(progress(weight,.08*(1-i),.95));
    const y=y0+1.4*sin(t*TAU/6+1.3*i+x0) + 56*q*sign;
    // A wash of the opposing colour will clip each letter as it sinks.
    figure(g,x,y,f[i],c,bg);
  }
}

export default {
  name: 'Countercurrent',
  blurb: 'The hour floats above a ribbon of ink, the minutes below it. The pearl follows that ribbon for sixty seconds. Watch the tide pull each new pair into view.',
  fps: 60,
  frame(g,{fields:f,lcd,night}) {
    lcd.backlight(1-.65*night);
    const t=f.sec, distance=Math.min(t,60-t);
    const hourly=t<30 ? f.m===0 : f.m===59;
    const swell=1-progress(distance,.02,1.18);
    // Keep a clear margin above and below the stream for every tide.
    const middle = (x) => {
      const center=80+3*sin(TAU*t/5);
      const u=progress(x,center-29,center+29);
      const z=u*u*(3-2*u);
      return 65-50*z+1.9*sin(.08*x+TAU*t/6)+.9*cos(.13*x-TAU*t/4);
    };
    g.clear(cream);
    g.fillRect(0,40,160,40,ink);
    // Fill both banks before printing, leaving the overlap to the stripe.
    for (let x=0;x<160;x++) {
      const y=Math.round(middle(x));
      if (y<40) g.vline(x,y,40-y,ink);
      if (y>40) g.vline(x,40,y-40,cream);
    }
    g.clip(0,0,67,55);
    bank(g,f.hh,8,t,hourly?swell:0,true);
    g.unclip();
    g.clip(93,25,67,55);
    bank(g,f.mm,99,t,swell,false);
    g.unclip();

    for (let x=0;x<160;x++) {
      const y=middle(x), h=11+1.5*cos(TAU*t/3+x*.09)+12*swell;
      let start=y-h;
      for (let j=0;j<6;j++) {
        const end = y-h+(j+1)*h/3 + (j<5 ? .7*sin(.08*x+TAU*t/2+j) : 0);
        const a=Math.floor(start), b=Math.floor(end);
        g.pixel(x,a,ribbon[j],{a:1-(start-a)});
        g.vline(x,a+1,b-a,ribbon[j]);
        start=end;
      }
      const z=Math.floor(start);
      g.pixel(x,z,ink,{a:1-(start-z)});
    }
    // A pearl with a wake of bubbles, travelling left to right.
    for (let i=5;i>=0;i--) {
      const x = -7+((t-i*.91+60)%60)*174/60;
      const y = middle(x)+1.2*sin(TAU*t - i*.7);
      const r = i===0 ? 5.9 : 2.7-.4*i;
      g.fillCircle(x,y,r,ink,aa);
      g.fillCircle(x-.4,y-.45,r*.72,cream,aa);
    }
  },
};
