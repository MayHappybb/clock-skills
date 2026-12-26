// A watch growing on a wet rock. Look straight down into a green anemone.
// The white oral arm shows hours, the coral arm minutes. Sixty beads and
// twelve larger pearls are rooted on its disc. Only the tentacles outside
// the dial yield to the surge, so the clock reads even in full white water.
//
// Cold turquoise in the undercuts, lapis and violet shingle, hot fruit
// colours on the stars. Hard little marks on the stones remain stationary.
// Soft edges on everything that drifts or bends in the run of water.
import { Gfx, TAU, sin, cos, progress, rand, mix } from '../js/kit.js';

const aa = { aa:true };
const bowl = 0x081c37, foam = 0xf1ffe3;
const smooth = x => x*x*(3-2*x);
const fade = (t, a, b) => smooth(progress(t,a,b));
const at = (x,y,r,a) => [x+r*sin(a),y-r*cos(a)];

// A single static 25,600-byte RGB565 background in flash in a port.
// The shallow lip has rounded stones with a hard wet glint. Deep crevices
// between them are left blue. Everything above the shingle is live.
function shingle() {
  const g = new Gfx(160,80);
  g.gradient(0,0,160,80,[0x084360,0x113254,0x0a2443],{angle:66});
  const rock = [0x346675,0x2d5676,0x576488,0x37657f,0x00737a,
    0x507d7a,0x7d687b,0x45688b,0x635780];
  function stone(x,y,w,h,c,k) {
    const dark = mix(c,bowl,.55), light = mix(c,0xffeec0,.32);
    const shape = [];
    for (let j=0;j<9;j++) {
      const a=TAU*j/9, r=.88+.21*rand(j,k,7);
      shape.push([x+w*r*sin(a)-.18*h*cos(a),y-h*r*cos(a)]);
    }
    const cut = (s,dx,dy,col) => g.fillPolygon(shape.map(([u,v]) =>
      [x+(u-x)*s+dx,y+(v-y)*s+dy]),col,aa);
    cut(1.12,.4,1.4,0x0b2342);
    cut(1,0,0,dark);
    cut(.86,-.07*w,-.14*h,c);
    cut(.59,-.17*w,-.32*h,mix(c,light,.44));
    g.hline(x-.42*w,y-.68*h,w*.52,light);
    if (w>4) {
      g.pixel(x-.55*w,y-.54*h,0xbccfd1);
      g.pixel(x-.22*w,y-.4*h,dark);
      for (let j=0;j<4;j++) g.pixel(x+w*(rand(k,j)-.44),y+h*(rand(j,k)-.5),
        j%2 ? dark : light,{a:.68});
    }
  }

  for (let k=0; k<125; k++) {
    const row=Math.floor(k/13), x=(k%13)*13+6*rand(k)+(row%2)*4-5;
    const y=row*9+4*rand(k,3)-3;
    if ((x-49)**2 + (y-40)**2 < 700) continue;
    stone(x,y,4+4*rand(k,10),3+2.7*rand(k,11),rock[k%9],k);
  }
  for(const [x,y,w,h,c] of [[0,23,18,13,0x4e708a],[19,10,15,10,0x347977],
    [111,32,23,18,0x1e6279],[116,61,15,12,0x2b5278],[79,62,13,10,0x087676],
    [18,71,12,8,0x575779],[142,55,12,10,0x355980],[150,4,13,8,0x716b80]])
    stone(x,y,w,h,c,x);

  // Loose gravel in the gaps between stones.
  for(let k=0;k<117;k++){
    const x=160*rand(k,16),y=80*rand(k,17);
    const c=rock[k%9];
    g.fillEllipse(x+.6,y+.9,1.7,1.4,bowl);
    g.fillEllipse(x,y,1.6,1.2,mix(c,0xffd99c,.22));
    g.pixel(x-.4,y-.8,foam,{a:.41});
  }

  // Encrusting limpets and fluted shells.
  for (const [x,y,r] of [[9,25,4],[15,22,2.4],[13,30,2.7],[118,72,4],
    [124,74,3],[80,15,3],[86,16,2],[148,39,3.5],[147,46,2]]) {
    g.fillEllipse(x+1,y+1,r*1.25,r,bowl,aa);
    g.fillEllipse(x,y,r*1.2,r,0x919298,aa);
    g.fillEllipse(x-.2,y-.55,r*.96,r*.78,0xd2bc98,aa);
    g.fillCircle(x,y,r*.55,0x625470,aa);
    g.fillCircle(x+.3,y+.3,r*.32,bowl,aa);
    g.pixel(x-.6*r,y-.7*r,foam);
  }
  for(const [x,y,r] of [[88,73,9],[4,57,6],[129,6,6]]) {
    const path=[[x,y]];
    const arc=i=>at(x,y,r,-1+i*.2);
    for(let i=0;i<=10;i++)path.push(arc(i));
    g.fillPolygon(path,0xb46e65,aa);
    for(let i=0;i<10;i++)g.thickLine(x,y,...arc(i),r*.21,
      i%2 ? 0xf0af7a : 0xfbe3ad,aa);
    g.fillCircle(x,y,r*.21,0xe08865,aa);
  }
  return g;
}
const bed = shingle();

// Each arm tapers, curls and lifts independently. Alternating raised rows
// of tubercles catch the light. At high tide the star slips under the
// anemone and the surge brings another one in from the edge of the pool.
const stars = [
  [0x91204a,0xe94329,0xff7d22,0xffdf79],
  [0x8d1a53,0xe53157,0xff7064,0xffeb90],
  [0x812855,0xe36329,0xffa624,0xfff4b1],
  [0x6b255e,0xc94678,0xf37977,0xffe0b2],
];
function star(g, hour, hourOfDay, t, swell) {
  const [deep,body,lit,dots] = stars[hourOfDay%4];
  const travel = hour<0 ? -171*fade(hour,-3.9,-.57) : 84*fade(hour,4.6,.46);
  const x = 116 + travel + 1.8*sin(3*t) - 3.5*swell;
  if (x < -36 || x > 198) return;
  const y = 42 + 1.6*cos(4*t) + .13*travel;
  const angle = .33 + .09*sin(2*t) + .021*travel;
  const arms = [];
  for(let i=0;i<5;i++) {
    const a=angle+TAU*i/5;
    const len=[31,26,29,31,27][i];
    const curl=6.8*sin(5*t+4*i) + 7*swell;
    const sa=sin(a),ca=cos(a);
    const place = (u,v) => {
      const k = u*u*curl + v - 2.4*sin(4*u+i)*u;
      return [x+len*u*sa+k*ca,y-len*u*ca+k*sa];
    };
    const shape=[[.12,6.8],[.4,6.1],[.66,4.2],[.85,3],[.98,1.8],[1.02,0],[.97,-2],
      [.78,-3.6],[.57,-5],[.24,-7],[.1,-7]].map(([u,v])=>place(u,v));
    arms.push({place,shape});
  }
  g.fillCircle(x+2,y+3,12,bowl,aa);
  for (const {shape} of arms)
    g.fillPolygon(shape.map(([u,v])=>[u+2,v+3]),bowl,{aa:true,a:.85});
  for (const {place,shape} of arms) {
    g.fillPolygon(shape,deep,aa);
    g.fillPolygon([[.06,6],[.4,5.2],[.66,3.5],[.83,2.4],[.96,1.5],[1,0],
      [.95,-2],[.7,-3.8],[.5,-5],[.2,-6.5],[0,-4]].map(([u,v])=>place(u,v)),body,aa);
    g.fillPolygon([[.18,1],[.55,2],[.8,1.4],[.97,0],[.7,-2.5],[.5,-3.6],[.23,-4]]
      .map(([u,v])=>place(u,v)),lit,aa);
    for(let j=0;j<5;j++) {
      const u=.35+.13*j, r=1.18-.46*u;
      g.fillCircle(...place(u,.1),r,dots,aa);
      g.fillCircle(...place(u-.045,-4.4+u*3.4),.6,dots,aa);
      g.fillCircle(...place(u+.06,5.4-u*4),.73,deep,aa);
    }
  }
  g.fillCircle(x,y,8.9,body,aa);
  g.fillCircle(x-1,y-.8,6.7,lit,aa);
  for (let i=0;i<5;i++) {
    const a=angle+TAU*i/5;
    g.fillCircle(...at(x,y,7,a),1.28,dots,aa);
    g.fillCircle(...at(x,y,4,a+.55),.85,dots,aa);
  }
  g.fillCircle(x-1,y-1,1.62,dots,aa);
}

// A tiny shore crab lives under the ledge. Between stars it
// has time to take three steps, clack both claws and dive under the rock.
function crab(g,hour) {
  if(hour < -3 || hour > 2.7) return;
  const p = fade(hour,-3,-.8)*fade(hour,2.7,.72);
  const x = 116 + 5*sin(3.5*hour) + 2*sin(7*hour);
  const y = 112 - p*69 + 1.25*cos(8*hour);
  if(y>107) return;
  const lacquer=0xf03b34, shade=0x902752, sun=0xff9a51;
  const click = .5 + .5*cos(hour*9);
  for(const d of [-1,1]){
    const pt=(a,b)=>[x+d*a,y+b];
    for(let i=0;i<4;i++){
      const step=2*sin(14*hour+d*i*2);
      const knee=pt(17-i+step,(i-1)*5-1);
      const toe=pt(21-i*1.55+step,(i-1)*5+2+2*i-step);
      g.stroke([pt(8,3),knee,toe],2.9,shade,aa);
      g.stroke([pt(8,2),knee,toe],1.4,sun,aa);
    }
    const a=16+1.2*d*sin(6*hour);
    const b=-10-4*click-1.5*d*sin(4*hour);
    g.stroke([pt(8,-1),pt(18,-4),pt(a,b)],4.7,shade,aa);
    g.stroke([pt(8,-2),pt(18,-5),pt(a,b)],2.8,lacquer,aa);
    g.fillCircle(...pt(a,b),5.45,shade,aa);
    g.fillCircle(...pt(a,b-1.3),5.15,lacquer,aa);
    g.fillPolygon([pt(a-4,b),pt(a-6,b-5),pt(a-3-click*3,b-11),
      pt(a+.3,b-4),pt(a+click*4,b-10),pt(a+5.4,b-6),pt(a+5,b-1)],lacquer,aa);
    g.thickLine(...pt(a-4,b-.8),...pt(a-4.6,b-4.3),1.8,sun,aa);
    g.fillCircle(...pt(a-3.3,b-5),1,foam,aa);
  }
  g.fillEllipse(x+1,y+3,13,9,bowl,{a:.69,aa:true});
  g.fillEllipse(x,y+1,13,9,shade,aa);
  g.fillEllipse(x,y,13.2,8.4,lacquer,aa);
  g.fillEllipse(x-.8,y-1.8,11.3,5.9,0xfa632b,aa);
  g.fillEllipse(x-1.8,y-3.1,6.4,3.1,sun,aa);
  const look = 1.2*sin(3.7*hour);
  for(const d of [-1,1]){
    const ex=x+6.5*d, ey=y-8+.7*d*sin(6*hour);
    g.fillCircle(ex,ey,4.1,shade,aa);
    g.fillCircle(ex,ey-.6,3.4,foam,aa);
    g.fillCircle(ex+look,ey-.9,2.15,bowl,aa);
    g.fillCircle(ex+look-.5,ey-1.7,.81,foam,aa);
    g.fillCircle(x+9*d,y+2,1,sun,aa);
    g.fillCircle(x+6*d,y+4,.75,sun,aa);
  }
  g.stroke([[x-3,y+1],[x,y+2.5],[x+3,y+1]],1.4,shade,aa);
  for(let i=0;i<4;i++){
    const age=hour+1.5-i*.39;
    if (age<=0 || age>2)continue;
    const bx=x+9*sin(4*age),by=y-6-18*age,r=2.8*age+.8;
    g.ring(bx,by,r-.84,r,foam,{aa:true,a:.64*(1-age*.5)});
    g.fillCircle(bx-r*.54,by-r*.67,.81,foam,{aa:true,a:1-age*.5});
  }
}

function weed(g,t,swell){
  for(const [x,y,side] of [[1,79,1],[145,84,-1],[109,-3,-1]]) {
    for(let j=0;j<4;j++) {
      const h = 10 + 15*rand(j,x), d=(y>40?-1:1);
      const bend = sin(t*12+j)*2.8 - 4*swell;
      const u=x+j*side*2.8, v=u+side*j*2+bend;
      const c=j%2 ? 0x158f77 : 0x246d79;
      g.fillPolygon([[u,y],[u-1,y+d*h*.67],[v,y+d*h],
        [u+4,y+d*h*.5],[u+2,y]],c,aa);
      g.thickLine(u+1,y,v,y+d*h,.7,0x91e490,{aa:true,a:.54});
    }
  }
}

// The brightest reflections live on the water surface. They move across
// the stones while the animal remains fixed beneath them.
function glitter(g,t) {
  for(let j=0; j<17; j++) {
    const a=sin(12*t+3.81*j);
    if(a<=0)continue;
    const x=(j<12 ? 78 : 0) + (j<12 ? 72 : 21)*rand(j,13) + 4*sin(9*t+j);
    const y=81*rand(j,28) + 1.6*cos(14*t+j);
    const h = .7+1.2*sin(5*t+j);
    g.stroke([[x-4,y],[x,y-h],[x+5,y-h*.73],[x+10,y+1]],.9,0xc5ffec,{aa:true,a:.35*a});
    g.fillCircle(x-1,y-h,.91,foam,{aa:true,a:.82*a*a});
  }
}

// A broken, oblique line of foam advances and thins as the pool drains.
// The plate behind is translucent. The small white rings run along the
// breaker, then drift into pockets of open water behind it.
function surf(g,t,surge,spring) {
  const tide = 157 + 5*sin(t*9) - 87*surge - 117*spring;
  const edge = y => tide + .36*(y-38) + 4*sin(y*.24-16*t) +
    2.45*sin(y*.45-9*t)+2.8*sin(y*.12+23*t);
  for(let y=0;y<80;y++) {
    const x = Math.round(edge(y));
    if(x>163)continue;
    const w = Math.round(4.7 + 2.6*sin(.35*y+15*t)+1.9*sin(.87*y+30*t));
    g.hline(x-2,y,2,0x082949,{a:.35});
    g.hline(x,y,161-x,0x51dace,{a:.48});
    g.hline(x+w,y,6,0x9ef5d8,{a:.52});
    g.hline(x,y,w,foam);
    g.hline(x+1,y,2,0xffffff);
  }
  for(let i=0;i<92;i++) {
    const y=-5+(rand(i,3)*90 + t*90/TAU*6)%90;
    const w = i%4 ? 10 : 42;
    const x=edge(y) + w*rand(i,7)-3 + 1.6*sin(t*24+i);
    if (x < -4 || x>164) continue;
    const r=.74+rand(i,8)*2.6;
    if (i%3) g.fillCircle(x,y,r,foam,{aa:true,a:.81});
    else g.ring(x,y,r*.53,r,foam,{aa:true,a:.86});
  }
}

// Violet neighbours, partly out of shot.
function colony(g,t,swell) {
  for (const [x,y,r] of [[8,5,11],[147,75,10],[91,6,8],[23,72,6]]) {
    g.fillCircle(x+1,y+1,r,bowl,{a:.7,aa:true});
    for(let j=0;j<11;j++){
      const a=j*TAU/11+.18*sin(j+12*t);
      const tip=at(x,y,r*(.93+.21*sin(9*t+j)-.33*swell),a);
      g.thickLine(x,y,...tip,r*.33,j%2 ? 0xe45786 : 0xa04288,aa);
      g.fillCircle(...tip,r*.15,0xffb4a6,aa);
    }
    g.fillCircle(x,y,r*.47,0x662768,aa);
    g.fillCircle(x,y,r*.35,0xff8766,aa);
    g.fillEllipse(x,y,r*.26,r*.13,bowl,aa);
  }
}

// The oral disc stays put. These are the remaining 6,272 bytes of
// constant artwork in flash. A black pixel outside the disc means clear.
function oralDisc(){
  const g = new Gfx(56,56), x=28,y=28;
  g.fillCircle(x,y,28,0x0a5771);
  g.fillCircle(x,y,26.45,0x001633,aa);
  g.fillCircle(x,y,22,0x0d2949,aa);
  for(let j=0;j<60;j++){
    const a=TAU*j/60;
    if(j%5===0) {
      const main=j%15===0;
      g.thickLine(...at(x,y,main?22:23,a),...at(x,y,25,a),main?3.1:2.25,
        main?0xfdffdb:0xb5f2c9,aa);
    } else {
      g.fillCircle(...at(x,y,24.65,a),.65,0x68c8b8,aa);
    }
    g.thickLine(...at(x,y,7,a+.06),...at(x,y,21,a),j%2?1:1.5,0x134668,aa);
  }
  g.fillCircle(x,y,13,0x102445,{aa:true,a:.54});
  g.ring(x,y,19.7,20.3,0x0a2241,aa);
  return g;
}
const disc = oralDisc();

// Tubular, mobile outer arms. The side facing the wave folds first.
// The orange fleck travelling around the tips is the sweep seconds.
function crown(g,x,y,t,s,highTide,second) {
  g.fillCircle(x+1,y+3,31,bowl,{aa:true,a:.75});
  for(let layer=0; layer<2; layer++){
    for(let j=layer;j<36;j+=2) {
      const a=j*TAU/36;
      const phase = s + .69*sin(a);
      const nip=fade(phase,-1.9,-.1)*fade(phase,2.65,.17);
      const close=highTide ? fade(phase,-3.4,-.3)*fade(phase,4.1,.35) : 0;
      const k=1-.61*nip-.33*close;
      const size=29 + k*(4.8+5.1*rand(j,8)+1.9*sin(12*t+4*a));
      const swing=.09*sin(t*9 + a*3)+.058*sin(16*t+a*9)-.22*nip*cos(a);
      const mid=at(x,y,28+k*3.6,a+swing*.14-.057*sin(t*11+j));
      const end=at(x,y,size,a+swing);
      const r = (layer ? 2.38 : 3)+.32*sin(j);
      const base=at(x,y,26,a);
      const c=layer ? 0x15b794 : 0x017878;
      const bulb=layer ? 0xb3f175 : 0x45dca4;
      g.stroke([base,mid,end],r*2.08,0x073650,aa);
      g.stroke([base,mid,end],r*1.76,c,aa);
      g.fillCircle(...end,r,bulb,aa);
      g.thickLine(mid[0]-.5,mid[1]-.44,end[0]-.58,end[1]-.66,1.36,
        layer ? 0x98e881 : 0x1cbe97,aa);
      g.fillCircle(end[0]-.62,end[1]-.71,.96,0xe7ffc4,aa);
    }
  }
  g.draw(disc,x-28,y-28,{key:0});
  const dot = at(x,y,28,TAU*second/60);
  g.fillCircle(...dot,2.45,0x5d2240,aa);
  g.fillCircle(...dot,1.78,0xff6431,aa);
  g.fillCircle(dot[0]-.5,dot[1]-.5,.75,foam,aa);
}

function hands(g,x,y,f) {
  const minute = f.m+f.sec/60;
  // The short hand is substantially wider, so both show at conjunction.
  const draw = (a,points,c) => {
    const dx=sin(a),dy=-cos(a);
    const path=points.map(([u,v])=>[x+u*dx-v*dy,y+u*dy+v*dx]);
    g.fillPolygon(path.map(([u,v])=>[u+.7,v+1.2]),0x030b21,aa);
    g.fillPolygon(path,c,aa);
  };
  const h = TAU*(f.h + minute/60)/12, m = TAU*minute/60;
  draw(h,[[0,-2],[9,-3.7],[14,-2.4],[17,0],[14,2.4],[9,3.7],[0,2]],0xfff7c9);
  g.thickLine(...at(x,y,4,h),...at(x,y,12,h),1.4,0xe5c090,aa);
  draw(m,[[0,-1.6],[15,-1.7],[18,-2.3],[22.8,0],[18,2.3],[15,1.7],[0,1.6]],0xff582c);
  g.thickLine(...at(x,y,3,m),...at(x,y,19,m),1,0xffc363,aa);
  g.fillCircle(x,y,4.1,bowl,aa);
  g.fillCircle(x,y,3.15,0xfeaea2,aa);
  g.fillCircle(x,y,1.7,0xa72859,aa);
  g.fillCircle(x-1,y-1,.89,foam,aa);
}

export default {
  name:'The Anemone Pool',
  blurb:'Read hours on the short pearl arm, minutes on the long coral arm and seconds on the red bead. Each breaker folds the anemone, and a crab peeks out between sea stars on the hour.',
  fps:30,
  frame(g,{fields:f,lcd,night}) {
    lcd.backlight(1-.61*night);
    const t=TAU*f.sec/60;
    const s=f.sec<30 ? f.sec : f.sec-60;
    const hour=(f.m<30?f.m:f.m-60)*60+f.sec;
    const surge=fade(s,-3.25,.18)*fade(s,4.7,.18);
    const spring=fade(hour,-4.8,-.15)*fade(hour,5.6,.21);
    g.draw(bed,0,0);
    weed(g,t,surge);
    colony(g,t,surge);
    star(g,hour,f.h,t,surge);
    glitter(g,t);
    surf(g,t,surge,spring);
    crab(g,hour);
    if(night)g.fillRect(0,0,160,80,bowl,{a:.35*night});
    crown(g,49,40,t,s,Math.abs(hour)<8,f.sec);
    hands(g,49,40,f);
  }
};
