// Wagasa. Six triangular boards are six gores of an oiled-paper parasol.
// On a single hexagon the 60 lamps of the last ring become the minute scale.
// The physical gaps between the triangles are ribs too. Opal at 1.35 mm
// softens the folds but keeps the individual edge markers distinct.
import { TAU, fract, smoothstep as s, hex, mix, set, over, scale } from '../js/kit.js';
import { clock } from './_lightbox.js';

const { sin, cos, abs, atan2, round, sqrt } = Math;
const paper = [hex('e33053'),hex('9659ed'),hex('25b6b2'),hex('ed6532')];
const lamp = hex('ffdb7c'), ivory = hex('fff8ce'), blue = hex('4dfff9');
const off = [0,0,0], hub = hex('f45b31'), silk = hex('fff2ac');

function locate(l, single) {
  const a = fract(atan2(l.x,-l.y)/TAU);          // turns from the zenith
  const r = sqrt(l.x*l.x+l.y*l.y)/(single?38:58);
  const edge = single ? l.ring===10 : l.col===7;
  const fromRib = abs(fract(a*6)-.5);
  const tick = single ? l.ringPos : (round(a*60)%60);
  // Of 15 positions on each base, light nine interior ticks and the
  // two flanking half-ticks which straddle a seam. That gives 60 marks.
  const own = single || [0,2,6,8,12,14].includes(abs(l.hr));
  return {i:l.i, a, r, edge, own, big:tick%5===0, tick, fromRib};
}

// Signed distance in turns to a clockwise target.
const delta = (a,b) => fract(a-b+.5)-.5;

export default {
  name:'Paper Parasol',
  blurb:'Gold gives the hour and the longer turquoise spoke gives minutes. A bead races round the hem. Every minute the folds draw shut, and each hour brings a different silk.',
  layouts:['tri-hex','hex'], look:{look:'opal',gap:1.35}, fps:60, brightness:.52, dither:true,
  init(ctx) {
    const single = ctx.layout.key==='hex';
    ctx.state.mesh = ctx.leds.map(l=>locate(l,single));
    ctx.state.step = single ? .108 : .074;
  },
  frame(ctx) {
    const { mesh, step } = ctx.state;
    const { m,h,t,phase,hour,s:sec } = clock(ctx);
    const minute=(m+sec/60)/60, hourHand=(h/12 + minute/12)%1;
    const close=s(.98,.04,abs(phase)), big=abs(hour)<1.88 ? s(1.88,.02,abs(hour)) : 0;
    const dim=1-.63*ctx.night;
    const dye=mix(paper[(h+3)%4],paper[h%4],hour>=0?s(0,.8,hour):1);
    const cloth=scale(dye,.32*dim), seam=scale(dye,.57*dim), flare=scale(silk,.5*dim);
    const goldHand=scale(lamp,dim), minuteHand=scale(blue,dim), pin=scale(ivory,dim);
    const wave=.032*sin(t*.65)+.019*cos(t*1.1);
    for (const l of mesh) {
      const {i,r,a,fromRib}=l;
      if (l.edge) {
        if(l.own) {
          const pulse=s(.6,0,abs(delta(l.tick/60,minute)*60));
          set(ctx,i,l.big?lamp:dye,dim*(l.big ? .84 : .32));
          over(ctx,i,minuteHand,pulse);
        }
        const gap=delta(sec/60,a);
        if(gap>-.017 && gap<.068) over(ctx,i,pin,s(-.017,0,gap)*s(.068,.002,gap));
        continue;
      }

      // Pleat shadows move tangentially as the parasol rocks. The outside
      // scallop arcs between two ribs, just inside the brass studs.
      const sector = fract(a*6)-.5;
      const rim = .79-.22*sector*sector + .018*sin(t*2+18*a*TAU);
      const open=1-.58*close-.4*big;
      const u=r/(open+.045);
      const inSilk=s(rim+.066,rim-.016,u);
      if(inSilk>0) {
        const fold = .5+.5*cos(TAU*(a*12+3*wave*(1-r)+.05*cos(r*7+t)));
        const stripe=s(.1,.015,abs(u-rim+.085));
        const stitch=s(.11,.02,abs(u-.48)) * s(.4,.1,fromRib);
        set(ctx,i,cloth,inSilk*(.22+.77*fold));
        over(ctx,i,seam,.65*inSilk*stripe);
        over(ctx,i,flare,.65*inSilk*stitch);
      }
      const ring = s(.12,0,abs(r-(1.17-1.32*close)));
      if(close>0) over(ctx,i,flare,ring*close);
      // The two hands always retain their true angles as the cloth folds.
      const minDist = abs(delta(a,minute))*TAU*r;
      const hourDist = abs(delta(a,hourHand))*TAU*r;
      const band = step*(.82+.25*sin(r*3.8));
      const mv=s(band,.11*step,minDist)*s(.99,.84,r);
      const hv=s(step*1.8,step*.42,hourDist)*s(.6,.47,r);
      if (minDist < band*1.6 || hourDist < step*2.1 && r<.58) {
        set(ctx,i,off);
        over(ctx,i,minuteHand,mv);
        over(ctx,i,goldHand,hv);
      }
      // A white enamel hub covers the short ends of both hands.
      if(r<step*1.44) set(ctx,i,r<.03?hub:ivory,dim*.82);
    }
  },
};
