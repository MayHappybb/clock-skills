// Two faces of a single animal. All coordinates of the cutouts, nacre and
// numerals live on the fins. Each wing rolls through the image plane while
// a travelling wave bends its tip. The roll has a profile at :00, so there's
// no need for mirrored type or a blend between the old and new readings.
//
// Pearl on ink above, ink on pearl below. Turquoise light breaks up in the
// thermocline. The two gold eyes have the only warm pigment on the ray.
import { TAU, sin, cos, mix, rand, progress } from '../js/kit.js';

const aa = { aa: true };
const ink = 0x051332, pearl = 0xeaffdc;
const smooth = x => x*x*(3 - 2*x);

// Swept, chisel-cut spots. First contour is positive, the others windows of
// bare skin. In a port the coordinates fit in byte pairs (14 by 22).
const marks = [
  [[8,0,12,2,14,7,14,14,12,19,7,22,3,20,0,16,0,8,2,3],
   [8,4,5,6,4,10,4,15,6,18,9,16,10,12,10,7]],
  [[0,6,9,0,11,0,10,17,14,19,14,21,0,22,2,19,6,18,6,6,1,9]],
  [[0,6,2,2,8,0,12,1,14,5,13,9,6,17,14,16,12,21,0,22,0,19,9,8,9,5,7,4,3,7]],
  [[0,4,3,1,14,0,13,4,8,9,12,10,14,14,13,18,8,22,3,21,0,18,1,15,6,18,9,16,9,14,7,12,3,12,4,9,9,4]],
  [[7,1,11,0,4,13,8,13,9,8,13,6,13,12,15,12,14,16,12,16,12,21,8,22,8,17,0,18,0,13]],
  [[2,2,14,0,12,5,5,5,4,9,9,8,13,10,14,15,12,19,7,22,3,21,0,18,1,15,6,18,9,16,9,13,7,12,0,13]],
  [[13,0,11,4,7,6,5,9,10,8,13,10,14,15,12,19,7,22,3,21,0,17,0,12,2,6,7,2],
   [5,13,4,16,7,18,10,15,8,12]],
  [[0,2,14,0,14,3,9,12,7,20,2,22,4,13,9,5,0,7]],
  [[8,0,12,1,14,5,13,8,10,10,14,14,13,18,8,22,3,21,0,18,0,14,4,11,1,8,1,4,4,1],
   [7,4,5,6,7,9,10,6,9,4],[7,13,4,15,5,18,8,18,10,16]],
  [[7,0,11,1,14,5,14,11,11,17,6,21,1,22,3,18,7,15,9,12,5,13,1,11,0,6,2,3],
   [7,4,4,7,5,9,8,9,10,7,9,4]],
];

// A shoal of relatives rises from the blue once an hour. Different paths,
// beats and depths, seen well before and after the broadside becomes a line.
function shoal(g, now, t) {
  if (now < -9 || now > 11) return;
  for (let k = 0; k < 13; k++) {
    const j = k%4, lane = Math.floor(k/4);
    const r = 9 + 9*rand(k,9);
    const wave = sin(60*t+k*3.4);
    const x = 19 + 40*j + 2*now + 6*sin(6*t+k);
    const y = 38 + 41*(lane-1) - now*(12+r*.43) + (j===0||j===3 ? 15 : -6);
    if (y < -2*r || y > 80+r) continue;
    const f = r*(.04 + .23*wave);
    const c = mix(0x016a88, 0x022749, r/19);
    g.stroke([[x,y],[x-r*.13,y+r*.58],[x+r*.13*wave,y+r*1.2]],.7,c,aa);
    g.fillPolygon([[x-r,y+f],[x-r*.22,y-r*.21],[x-r*.14,y-r*.4],
      [x-r*.06,y-r*.29],[x+r*.08,y-r*.29],[x+r*.14,y-r*.4],
      [x+r*.2,y-r*.21],[x+r,y+f],[x+.32*r,y+.27*r],
      [x,y+.41*r],[x-.28*r,y+.25*r]],c,aa);
    g.stroke([[x-r*.45,y-r*.06+.3*f],[x,y-r*.22],[x+.45*r,y-r*.06+.3*f]],.9,
      0x66eddf,{aa:true,a:.29});
  }
}

// A loose arrowhead of little fish above the thermocline. The tailbeats
// throw quick silver flashes as each one moves through the same sunbeam.
function wrasse(g, sec, t, sun) {
  const x0 = 213 - (sec%15)*17.5;
  for (let j=0; j<7; j++) {
    const x = x0 + 4.9*j + 4.3*sin(t*51+j);
    if (x < -6 || x > 166) continue;
    const y = 9 + ((j%2) ? -1 : 1)*(.7*j+1.1) + 3*sin(x*.058+13*t);
    const flick = sin(257*t+j*5.8);
    const c = mix(0x016684,sun,.2+.15*flick);
    g.fillPolygon([[x-3,y],[x,y-1.25],[x+2,y-.24],[x+4+flick,y-1.3],
                   [x+4+flick,y+1.3],[x+2,y+.23],[x,y+1]],c,aa);
    g.thickLine(x-1,y-.6,x+.5,y-.6,.85,sun,{aa:true,a:.68+.26*flick});
  }
}

function channel(g, sec, t, dark, flash) {
  const top = mix(0x28dede,0x096c95,dark), mid = mix(0x0071a5,0x123979,dark);
  const low = mix(0x042452,0x0e1447,dark), sun = mix(0xd4ffed,0x54bdec,dark);
  const axis = 52 + 21*sin(6*t);
  // Inverse fan projection of the surface, sampled on a 5-pixel lattice.
  g.coarse((x,y) => {
    const v = y/80, u = (x-axis-.44*y)/(1+v);
    const band = sin(.16*u + 19*t + 1.2*sin(.072*u-24*t));
    const fringe = sin(.41*u - 26*t);
    const beam = .46 + .33*band + .21*fringe;
    const spread = 1 - .000135*u*u;
    const b = mix(mix(top,mid, v*2.1),low, .28+v*.68-.24*spread);
    return mix(b, sun, (.09+.66*beam*beam+flash*.42)*spread*(1.16-v));
  }, {cell:5});

  // Broken reflections ripple down from the surface.
  for (let k=0; k<18; k++) {
    const x=axis + 75*rand(k,2) - 36 + 6*sin(t*28+3*k);
    const y=9*rand(k,4)-2+sin(36*t+k);
    const span=1.5+5*rand(k,9);
    g.fillEllipse(x,y,span,.54,sun,{aa:true,a:.12+.12*sin(t*49+k)});
  }
  wrasse(g,sec,t,sun);

  // Suspended particles at three depths. Each period divides three minutes.
  for (let j = 0; j < 53; j++) {
    const x = 160*rand(j,5) + 2*sin(21*t+j);
    const y = (90*rand(j,8)+sec*(2+(j%5)*2))%90-5;
    const r = (j%7 === 0 ? .95 : .52);
    g.fillCircle(x,y,r,sun,{aa:true,a:.38+.26*sin(1.9*j+46*t)});
  }
}

// A fringe of cold-water fans at the very bottom of the trench.
function fans(g, t) {
  for (const side of [-1,1]) {
    const pt = (x,y) => [80+side*(80-x+1.2*sin(39*t+.14*x)*(83-y)/24),y];
    for (let j = 0; j < 8; j++) {
      const h = (side < 0 ? 33 : 43)*(1-j*.108)*(.4+.6*rand(side,j,2));
      const x = j*5;
      const c = j%2 === 1 ? 0x063459 : 0x041938;
      const p = pt(x+3,82-h*.52);
      g.stroke([pt(x-3,84),p,pt(x+2,82-h*.86),pt(x+4,82-h)],2.2,c,aa);
      g.stroke([p,pt(x+6,82-h*.6),pt(x+7,82-h*.84)],1.5,c,aa);
      g.stroke([p,pt(x-2,82-h*.71),pt(x-3,82-h*.9)],1.3,c,aa);
    }
  }
}

// Express a single wing in animal coordinates (nose towards -y). Sweep for
// every point on that wing uses the same projection, even the small spots.
const outline = [0,-22,7,-22,11,-20,15,-17,26,-17,39,-14,55,-9,68,-5,77,-7,
  73,-1,62,10,52,17,38,22,24,24,17,27,11,29,7,28,4,30,0,30];
const panel = [0,-21,9,-20,14,-16,35,-14,54,-8,66,-4,74,-5,64,4,55,12,
  39,18,22,22,14,25,8,25,0,29];

function manta(g, t, edgeTime, pale, rush) {
  const sign = pale ? -1 : 1;
  const open = smooth(progress(Math.abs(edgeTime),0,2.35)*.5+.5)*2-1;
  const bank = (1-open)*TAU*.25*(edgeTime < 0 ? 1 : -1) + .18*sin(23*t)*open;
  const flat = Math.abs(cos(bank)), turn = sin(bank);
  const beat = t*37;
  const yaw = .093*sin(15*t) + rush*.22*turn*sign;
  const ox = 80 + 3.3*sin(12*t), oy = 36.5 + 2.25*cos(beat);
  const size = 1+.022*sin(7*t)-.17*rush;
  const ux = size*cos(yaw), uy = size*sin(yaw);
  const project = (x, y) => [ox + ux*x - uy*y, oy + uy*x + ux*y];
  const map = (x,y) => {
    const q = Math.abs(x)/76;
    const wave = sin(beat - 1.82*q - .022*y);
    const z = q*q*(29*wave-4)*flat;
    const w = (1 - .17*q*q*wave*wave)*x;
    return project(w*flat + turn*z, y + .37*(z*flat - w*turn));
  };

  // Tail whip, pelvic fins, and curved profile exposed during the bank.
  let tail = map(0,22);
  for (let j=1; j<=12; j++) {
    const s = j/12;
    const b = project(21*s*sin(25*t-3.7*s)*flat + turn*sign*s*11,22+s*39);
    g.thickLine(...tail,...b,2.4-1.65*s,ink,aa);
    tail=b;
  }
  // The far wing passes behind the thickness of the animal. The same
  // profile remains visible from either side, including at midnight.
  const profile = progress(flat,.63,.18);
  const rim = (coords,c) => g.fillPolygon(coords.map(([x,y]) =>
    project(x*turn*sign,y)),c,{aa:true,a:profile});

  const skin = pale ? 0xbceee6 : 0x091a40;
  const reef = pale ? 0x60c8c9 : 0x154176;
  const high = pale ? 0xf2ffe9 : 0x2684a8;
  const spots = pale ? ink : pearl;
  const bankSide = turn > 0 ? 1 : -1;

  for (const side of [bankSide,-bankSide]) {
    if (profile > 0 && side !== bankSide) {
      rim([[0,-23],[5,-21],[7,-13],[6,7],[3,21],[0,30],
           [-2,21],[-5,9],[-6,-12],[-4,-21]],ink);
      rim([[0,-21],[4,-20],[5,-12],[3,9],[0,27]],0x1688b0);
      rim([[-3,-20],[-1,-19],[0,14],[-1,19],[-4,6],[-5,-10]],0xb8ffea);
      rim([[0,14],[6,24],[0,25]],ink);
      const a = progress(flat,.39,.11);
      g.fillCircle(...project(0,-18),1.65,0xffb647,{aa:true,a});
      g.fillCircle(...project(0,-18),.63,ink,{aa:true,a});
    }
    function poly(coords,c,opacity=1) {
      const p=[];
      for(let i=0;i<coords.length;i+=2) p.push(map(side*coords[i],coords[i+1]));
      g.fillPolygon(p,c,{aa:true,a:opacity});
    }
    const stain = (x,y,r,c) => g.fillEllipse(...map(side*x,y), .08+r*flat,r,c,aa);
    // Lit leading edge and the soft, recurved trailing edge.
    poly(outline,ink);
    poly(panel,reef);
    poly([0,-21,10,-20,18,-17,38,-13,54,-8,66,-4,74,-5,
      61,3,48,13,33,19,18,22,9,25,0,26],skin);
    poly([0,-22,9,-22,17,-17,28,-16,55,-9,68,-5,76,-7,
      67,-3,53,-7,39,-12,22,-15,9,-18,0,-19],high);
    // A strip of light slides out along the raised leading edge.
    const glint = .55+.38*sin(beat+side*1.7);
    poly([16,-17,34,-15,59,-8,38,-12],pearl,glint);
    poly([47,-10,53,-8,71,-5,62,-5],pearl,1-glint);
    poly([50,12,65,3,71,-2,60,4],high,.8);
    if (pale) {
      poly([0,-18,12,-18,27,-12,18,-10,8,2,16,18,5,24,0,24],high);
      // Five pairs of gill slits on the ventral surface.
      for(let j=0;j<5;j++){
        const y=-10+3.3*j;
        poly([2,y+1,8,y,11,y-1,8,y+1.6,4,y+2],0x155176);
      }
      for (const [x,y,r] of [[3,6,1.2],[6,8,.9],[10,11,1.7],[7,14,1.2],
        [10,17,.75],[4,15,.8],[22,17,.85],[52,4,1.4],[56,2,.8]]) stain(x,y,r,reef);
    } else {
      poly([0,-19,9,-19,14,-15,10,-11,8,-3,6,13,3,23,0,27],reef);
      poly([2,-15,8,-18,21,-14,27,-11,17,-11,12,-8,8,-2,8,-10],0x82e6dd);
      poly([3,-15,9,-17,19,-14,12,-14,9,-9,8,-13],pearl);
      poly([2,-4,5,-8,3,13,1,21],high,.7);
      poly([8,18,17,17,27,16,18,20,10,24],high);
      poly([11,19,21,17,14,21],0x88e9df);
      for(const [x,y,r] of [[51,2,1.25],[55,1,.84],[59,0,.61],[9,7,.8],[8,11,1.2],
        [7,14,.75],[11,13,.62],[28,16,.72],[32,15,.6]]) stain(x,y,r,0x71dcca);
    }

    // Rolled cephalic lobes funnel plankton to the mouth. The white
    // inside of each unfurls slightly on the downstroke.
    const curl = 2.3*sin(beat+.3*side*sign);
    poly([5,-18,8,-24,8+curl,-29,6+curl,-32,10+curl,-31,
          13,-27,14,-21,12,-16],ink);
    poly([6,-19,10,-24,9+curl,-29,8+curl,-31,11+curl,-28,12,-22,10,-18],0x5ccee3);
    poly([7,-21,10,-25,9+curl,-29,11,-25,10,-21],pearl);
    stain(12.9,-18.7,3.2,ink);
    stain(13.1,-19,1.95,0xffae32);
    stain(13.4,-19.1,1.1,ink);
    stain(13.9,-19.7,.63,pearl);
  }
  // A single midline ridge seals the join between the halves.
  const spine = (pts,c) => g.fillPolygon(pts.map(([x,y])=>map(x,y)),c,aa);
  spine([[-2,-20],[2,-20],[1.6,23],[0,28],[-1.6,23]],pale ? high : reef);
  if(pale) {
    spine([[-9,-21],[-3,-22],[4,-22],[9,-21],[6,-17],[0,-15],[-6,-17]],ink);
    spine([[-7,-19],[0,-18],[7,-19],[0,-16]],0x207597);
  } else {
    spine([[-5,-11],[0,-14],[5,-11],[0,-6]],0x0575a3);
    spine([[-2,-11],[0,-13],[2,-11],[0,-8]],0x86efe0);
    spine([[-2,23],[0,17],[2,23],[0,31]],ink);
  }

  // The type disappears into the narrow profile. The opposite surface
  // emerges carrying only the current time, also at a change of date.
  const alpha = progress(flat,.23,.48);
  return (i,digit) => {
    if (!alpha) return;
    const side = i < 2 ? -1 : 1;
    const outer = i===0||i===3;
    const cx = side*(outer ? 38 : 21);
    const k = outer ? .9 : 1.03;
    marks[digit].forEach((shape,j)=>{
      const p=[];
      for(let m=0;m<shape.length;m+=2){
        const x = shape[m]-7, y = shape[m+1]-11;
        p.push(map(cx+x-.064*y,k*y + (outer ? 2.5 : 2.3) - side*x*(outer ? .055 : .1)));
      }
      g.fillPolygon(p,j ? skin : spots,{aa:true,a:alpha});
    });
  };
}

export default {
  name: 'Manta in the Blue',
  blurb: 'Read the hour on the left wing and the minutes on the right. A slow roll trades pearl markings for an ink-spotted belly each minute, and the whole shoal rises on the hour.',
  fps: 30,
  frame(g,{fields:f,night,lcd}) {
    lcd.backlight(1-.66*night);
    // A three-minute cycle keeps trig arguments small on a 32-bit MCU.
    // Integer harmonics of t repeat smoothly at the join, even at midnight.
    // edge and now measure seconds from the nearest minute and hour.
    const sec = (f.m%3)*60 + f.sec;
    const t = TAU*sec/180;
    const edge = f.sec<30 ? f.sec : f.sec-60;
    const now = (f.m<30 ? f.m : f.m-60)*60 + f.sec;
    const rush = smooth(progress(Math.abs(now),6,.6));
    channel(g,sec,t,night,rush);
    shoal(g,now,t);
    const spot = manta(g,t,edge,f.m%2===1,rush);
    const time = f.hh + f.mm;
    for (let i=0;i<4;i++) spot(i,time[i]);
    fans(g,t);
  },
};
