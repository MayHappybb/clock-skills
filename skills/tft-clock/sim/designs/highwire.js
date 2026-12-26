// A double exposure. Two lanterns cast paper-white moons at opposite
// corners of the cyclorama. A long strip of vermilion silk links the dark
// between them. Everything travels in fractions of a pixel, even the type.
import { sin, cos, TAU, mix, progress, rand, lerp } from '../js/kit.js';

const AA = { aa: true };
const velvet = 0x12102e;
const smooth = (t, a, b) => {
  const v = progress(t, a, b);
  return v * v * (3 - 2 * v);
};
const orbit = (a, r) => [r * cos(a), r * sin(a)];
const plus = ([x,y], [u,v]) => [x+u,y+v];
const limb = (pt, a, len) => plus(pt, orbit(a, len));

// The stencil is cut from brass. The two tiny breaks in a bowl keep its
// centre attached to the plate. A narrow spine flares at each squared foot.
const SIX = [
  [13,0, 6.4,11, 10.5,10, 15,11.4, 18,16, 18,19.4, 13,19.4, 13,17,
    11,14, 8,14, 5,16, 5,24, 7.8,26.6, 10.6,26.6, 13,24, 13,21,
    18,21, 18,25, 13,30, 5,30, 0,25, 0,14, 8,0],
];
const CUT = [
  [[0,14,0,6,5,0,13,0,18,6,18,14,12.8,14,12.8,6,10.5,3.3,7.4,3.3,5.2,6,5.2,14],
   [0,15.8,5.2,15.8,5.2,24,7.4,26.7,10.5,26.7,12.8,24,12.8,15.8,18,15.8,18,24,13,30,5,30,0,24]],
  [[1.5,7,9,0,12.8,0,12.8,26.6,17.3,26.6,17.3,30,2,30,2,26.6,7.4,26.6,7.4,6.1,1.5,11]],
  [[0,9,0,5,5,0,13,0,18,5,18,11,5.6,26,18,26,18,30,0,30,0,26,12.8,10,12.8,6,10.5,3.6,7.3,3.6,5,6,5,9]],
  [[0,0,18,0,18,3.2,9.3,12.4,13.8,12.4,18,17,18,25,13,30,4.5,30,0,25.5,0,22,5,22,5,24,7.5,26.5,10.5,26.5,13,24,13,18,11,16,4,16,4,13,12.4,4,0,4]],
  [[0,18,10.3,0,15.2,0,15.2,18,18.5,18,18.5,21.6,15.2,21.6,15.2,30,10.2,30,10.2,21.6,0,21.6],
   [4.6,17.9,10.2,7.8,10.2,17.9]],
  [[17,0,17,4,5.2,4,5.2,11,13.5,11,18,15.5,18,25,13,30,5,30,0,25,0,22,5,22,5,24,7.4,26.4,10.6,26.4,13,24,13,17,10.5,14.7,0.5,14.7,0.5,0]],
  SIX,
  [[0,0,18,0,18,3.6,8.2,30,2.5,30,13,4.2,3.7,4.2,3.7,8,0,8]],
  [[0.6,7,0.6,4.5,5,0,13,0,17.4,4.5,17.4,7,12.5,7,12.5,5.5,10.5,3.2,7.5,3.2,5.5,5.5,5.5,7],
   [0.6,8.5,5.5,8.5,5.5,10,7.5,12.5,10.5,12.5,12.5,10,12.5,8.5,17.4,8.5,17.4,11,14,14.5,18,18.5,18,21.5,13,21.5,13,19,10.5,16.4,7.5,16.4,5,19,5,21.5,0,21.5,0,18.5,4,14.5,0.6,11],
   [0,23,5,23,5,24.5,7.5,27,10.5,27,13,24.5,13,23,18,23,18,25.5,13.5,30,4.5,30,0,25.5]],
  [SIX[0].map((p,i) => (i%2 ? 30 : 18) - p)],
];

// The blended halo lags the iris. Only the current plate can be projected,
// and the light is completely stopped down on both sides of the boundary.
function lantern(g, x, y, r, open, label, light, k) {
  const beam = mix(velvet,light,0.24);
  g.fillCircle(x,y,r+2.5,beam,{aa:true,a:0.32*open});
  const size = r * open;
  if (size < 0.3) return;
  const a = k * (0.04 + (1-open)*0.52), s = sin(a), c = cos(a);
  const at = (u,v) => [x+(u*c-v*s)*size/27, y+(u*s+v*c)*size/27];
  g.fillCircle(x,y,size,light,AA);
  g.arc(x,y,size-1,size,1.8+k,4.8+k,0xffffff,{aa:true,a:0.65});
  for(let i=0; i<2; i++) {
    const letter = CUT[+label[i]];
    for(let j=0; j<letter.length; j++) {
      const p = letter[j], pts = [];
      for(let h=0; h<p.length; h+=2) pts.push(at(i*21-19.5+p[h],p[h+1]-15));
      g.fillPolygon(pts,+label[i]===4 && j===1 ? light : velvet,AA);
    }
  }
}

// The two cones point in opposite directions. Support each one on the
// tangents from its lamp to the rim of the projected circle.
function beam(g, x, y, r, tx, ty, col, open) {
  const dx = tx-x, dy = ty-y, rr = r * (0.24 + 0.76*open);
  const q = rr*rr / (dx*dx + dy*dy), w = Math.sqrt(q*(1-q));
  const u = x+q*dx, v = y+q*dy;
  const tip = dy>0 ? 3 : -3;
  g.fillPolygon([[tx-tip,ty],[tx+tip,ty],[u+dy*w,v-dx*w],[u-dy*w,v+dx*w]],
    col,{aa:true,a:0.12+0.11*open});
  g.thickLine(tx,ty,u-dy*w,v+dx*w,0.9,col,{aa:true,a:0.23*open});
}

const CARMINE = [0x710d49,0xff1646,0xff7a40,0xffdf8e];
const JADE = [0x003c71,0x0cbfc2,0x70fce1,0xe8fff9];

// Wind travels down the free end. A twist narrows the fabric, switches the
// bright selvedge to the other side and shows the darker reverse.
function train(g, x, y, size, dir, phase, lift, colour) {
  // Horizontal spans avoid seams where a pair of translucent edges meet.
  const span = (l,r,row,c) => {
    const a = Math.floor(l), b = Math.floor(r);
    if (a===b) { g.pixel(a,row,c,{a:r-l}); return; }
    g.pixel(a,row,c,{a:1+a-l});
    if (b>a+1) g.hline(a+1,row,b-a-1,c);
    g.pixel(b,row,c,{a:r-b});
  };
  // During a fast descent the train streams directly below the hip.
  const length = 64*size, wind = 0.08+0.92*smooth(y,-5,35);
  for (let row=Math.max(0,Math.round(y)); row<80 && row<y+length; row++) {
    const v = (row+0.5-y)/length;
    const flick = phase - 6.3*v;
    const mid = x + dir*size*v*wind*(14 + 24*sin(flick) + 20*lift);
    const twist = cos(flick+0.7);
    const w = size * (0.55+0.45*wind) * (2 + (1.8+7*v)*Math.abs(twist)) * (1-smooth(v,0.91,1));
    const l = mid-w, r = mid+w, m = mid + w*twist*0.68;
    span(l,r,row,mix(colour[0],colour[1],0.55+0.45*twist));
    span(m,r,row,mix(colour[1],colour[2],0.5-0.5*twist));
    span(l,Math.min(r,l+0.95*size),row,colour[2]);
  }
}

// A taper follows the normal at either end of a bone. The smaller discs
// at the joints give pointed feet and wrists without gaps when they bend.
function taper(g, a, b, start, end, colour) {
  const dx = b[0]-a[0], dy = b[1]-a[1], len = Math.hypot(dx,dy) || 1;
  const X = -dy/len, Y = dx/len;
  g.fillPolygon([[a[0]+X*start,a[1]+Y*start],[a[0]-X*start,a[1]-Y*start],
    [b[0]-X*end,b[1]-Y*end],[b[0]+X*end,b[1]+Y*end]],colour,AA);
  g.fillCircle(...a,start,colour,AA);
}

function acrobat(g, x, y, z, side, turn, duet, phase, colour) {
  const ca = cos(turn), sa = sin(turn);
  const p = ([u,v]) => [x+(ca*u-sa*v)*z*side, y+(sa*u+ca*v)*z];
  const bone = (a,b,r,s,col) => taper(g,p(a),p(b),z*r,z*s,col);
  const skin = 0xffe8b2, shade = 0xe88983;
  const fold = sin(phase), wave = cos(phase*2+2);
  const hip = [0,0], waist = [-1.4,-4.2], shoulder = [-4,-11.5];
  const head = [-6.6,-17.5], elbow = [-1+2*fold,-18.5];
  const grip = [0.5+2.1*fold,-25.8+wave];
  const spin = (1-cos(turn))*0.5;
  const silkTop = x + side*5*fold;

  train(g,x,y,z,-side,phase+1,spin,colour);
  train(g,x,y,z,side,phase*2-0.5,spin,colour);

  // One taut line takes the hip lock. The second feeds through the upper
  // hand until it releases for the dive and returns on the other side.
  const reach = p(grip), take = 1-smooth(spin,0.07,0.63);
  const hook = [lerp(x,reach[0],take),lerp(y,reach[1],take)];
  for(const [u,v,w,i] of [[silkTop+4,[x+side*z,y],4.7,0],[silkTop-4,hook,3.8,1]]) {
    taper(g,[u,-8],v,w*z,1.8*z,colour[i]);
    g.thickLine(u+1,-8,...v,1.25*z,colour[i+1],AA);
  }
  g.thickLine(...hook,x,y,z*2.8,colour[1],AA);

  bone(shoulder,elbow,1.55,1.05,shade);
  bone(elbow,grip,1.18,0.75,skin);
  g.fillCircle(...reach,1.26*z,skin,AA);

  const leg = (a,b,t,col) => {
    const knee = limb(hip,a,12), ankle = limb(knee,b,11.5);
    bone(hip,knee,3.35,1.35,col);
    bone(knee,limb(knee,b,4),1.42,1.78,col);
    bone(limb(knee,b,4),ankle,1.78,0.78,col);
    bone(ankle,limb(ankle,t,4.4),1,0.32,col);
  };
  const high = 0.15 + 0.52*fold + 0.72*spin;
  leg(high,high-0.36-0.46*wave-1.1*spin,high-0.6-0.46*wave-1.1*spin,shade);
  const low = 2.24 + 0.52*wave;
  leg(low,low-0.55-0.5*fold-1.4*spin,low-0.35-0.55*fold-1.4*spin,skin);

  bone(shoulder,head,1.5,1.45,skin);
  bone(shoulder,waist,3.7,2.35,colour[2]);
  bone(waist,hip,2.3,3.6,colour[1]);
  g.fillPolygon([[-7.2,-12],[-1,-9],[1,-1],[-3,-4]].map(p),colour[0],AA);
  bone([-3.3,-0.7],[3,0.7],1.08,1.48,colour[3]);
  bone([-3.7,-2.3],[2.4,-0.8],0.6,0.5,colour[1]);

  // Profile, high knot, jewelled comb and one pearl earring.
  g.fillCircle(...p(head),3.75*z,skin,AA);
  g.fillPolygon([[-9,-19],[-11.9,-16.5],[-9,-16]].map(p),skin,AA);
  g.fillCircle(...p([-5.2,-19.3]),3.85*z,velvet,AA);
  g.fillCircle(...p([-1.7,-22.2]),2.3*z,velvet,AA);
  bone([-4.9,-22.7],[-2,-20.2],0.8,0.45,colour[3]);
  g.fillCircle(...p([-4.5,-16.3]),0.85*z,0xffffff,AA);
  g.fillCircle(...p([-9.1,-17.6]),0.49*z,velvet,AA);

  // In the duet the extended arms meet between the two locks.
  const a = 2.82 + 0.54*wave;
  const fore = limb(shoulder,a,7.7);
  const palm = limb(fore,a+0.5+0.36*fold,7.3);
  const local = ([u,v]) => [u*ca+v*sa,v*ca-u*sa];
  const target = local([-18.8,-9.2]);
  const clasp = duet*(1-smooth(spin,0,0.22));
  const hand = [lerp(palm[0],target[0],clasp),lerp(palm[1],target[1],clasp)];
  const bend = [lerp(fore[0],(shoulder[0]+target[0])/2,clasp),
                lerp(fore[1],(shoulder[1]+target[1])/2+1.4,clasp)];
  bone(shoulder,bend,1.74,1.04,skin);
  bone(bend,hand,1.2,0.7,skin);
  bone(hand,limb(hand,lerp(a+0.26,Math.PI-turn+(turn<-3?-TAU:0),clasp),2.6),0.81,0.27,skin);
}

export default {
  name: 'Two Moons',
  blurb: 'Aerial silks swing between two projected moons, hours on the left and minutes on the right. The right iris closes for each dive, and a second dancer descends for the hour.',
  fps: 36,
  frame(g,ctx) {
    const {hh,mm,m,sec} = ctx.fields;
    const t = sec>30 ? sec-60 : sec;
    const hour = (sec>30 ? m===59 : m===0);
    const duet = hour ? smooth(t,-5,-2.9)*(1-smooth(t,2.7,5.4)) : 0;
    const phase = sec*TAU/12;
    const lift = sin(phase*2);
    const night = ctx.night;
    ctx.lcd.backlight(1-0.64*night);
    const dark = mix(0x0a1133,0x070626,night);
    const haze = mix(0x453587,0x483157,night);
    const hazeX = 80 + 18*sin(phase/5);
    // The follow spot is scattered through a low bank of rosin dust.
    g.coarse((x,y)=>{
      const u=(x-hazeX)/80, v=(y-68)/74;
      const amount = Math.max(0,1-u*u-v*v);
      return mix(mix(dark,0x522452,y*y/6400),haze,amount);
    },{cell:8});

    const open = smooth(Math.abs(t),0.055,0.72);
    const moons = [
      [30+2.2*sin(phase)-6*duet,30+2.1*lift,0xffe094,hour ? open : 1,hh],
      [130+2*cos(phase)+6*duet,50+2.1*sin(phase+1),0x88fbff,open,mm],
    ];
    const r = 26-4*duet;
    for(let i=0;i<2;i++) {
      const [x,y,col,v] = moons[i];
      beam(g,x,y,r,80+(1-i*2)*7,i?-6:86,col,v);
    }
    // Coloured follow-spot on the performer, dust floating through it.
    g.fillPolygon([[65+5*lift,-1],[94+4*lift,-1],[126,81],[31,81]],
      0x8187f8,{aa:true,a:0.18});
    for(let i=0;i<64;i++) {
      const u = 160*rand(i,1), v = (rand(i,2)*84+sec*(i%3+1)*1.4)%84;
      const twinkle = 0.5+0.48*cos(i+phase*(2+i%5));
      const dx = u+3*sin(i+phase);
      g.fillCircle(dx,v-2,i%8?0.57:0.92,0xfff6dc,{aa:true,a:twinkle});
      if (i%10===0 && twinkle>0.63) {
        const a = (twinkle-0.63)*2.5;
        g.thickLine(dx,v-2-3*a,dx,v-2+3*a,0.85,0xfff8d7,{aa:true,a});
        g.thickLine(dx-1.9*a,v-2,dx+1.9*a,v-2,0.85,0xfff8d7,{aa:true,a});
      }
    }
    for(let i=0;i<2;i++) {
      const [x,y,col,v,str] = moons[i];
      lantern(g,x,y,r,v,str,col,i*2-1);
    }

    // At the bell, a preparatory climb, a waist-locked roll and the long
    // elastic arrest. Angles differ by a full turn at the phase seam.
    const drop = smooth(t,-0.8,0.76);
    const turn = 0.14*sin(phase+1.2)+0.15*lift - TAU*drop;
    const dy = -9*smooth(t,-2.1,-0.8)+20*drop-11*smooth(t,0.76,2.6);
    const y = 40+4.9*cos(phase)+dy;
    const z = 1.07 - 0.27*duet;
    const x = 80+2.6*sin(phase);
    const split = 17+5*sin(Math.PI*drop);
    if (duet>0) acrobat(g,80-split*duet,y-(1-duet)*126,z,-1,turn,duet,phase,JADE);
    acrobat(g,lerp(x,80+split,duet),y,z,1,turn,duet,phase,CARMINE);
  },
};
