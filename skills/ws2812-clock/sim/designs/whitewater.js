// A river on four 61-degree parallelograms. Each row carries the column
// skew of the one before it, so a passing ripple slopes back across all
// four boards. Time is the still, black water behind the rocks. A red
// kayak keeps station in the one calm eddy between the two falls.
// Opal at 0.75 mm blends the water together without plugging the counters.
import { hex, TAU, fract, smoothstep as s, mix, over, set } from '../js/kit.js';
import { clock } from './_lightbox.js';
const {sin,cos,abs,floor,sqrt}=Math;
const rowOutsideType = sy => sy < 0 || sy > 11;

const [sea,green,blue,surf,red,amber,dark,hat,deep] =
  ['109ace','40ffd0','38a4ff','8bfff7','ff3219','ffbd28','000000','fff4a4','123f71'].map(hex);
// Through-cut slab figures. The tall scooped strokes follow the 61-degree
// columns. A weight of two emitters keeps the shadow black behind acrylic.
const rocks=[
  [30,63,51,51,51,51,51,51,63,30],
  [12,28,60,44,12,12,12,12,63,63],
  [30,63,35,3,6,12,24,48,63,63],
  [62,63,3,7,30,15,3,3,63,62],
  [7,15,27,51,51,63,63,3,3,3],
  [63,63,48,48,62,63,3,3,63,62],
  [15,30,48,48,62,63,51,51,63,30],
  [63,63,3,6,6,12,12,24,24,24],
  [30,63,51,51,30,63,51,51,63,30],
  [30,63,51,51,63,31,3,3,30,60],
];

export default {
  name:'White Water',
  blurb:'Dark pools carve the hour upriver and the minutes below. A kayaker rides the eddy in between. Rapids fill the pools at the turn, then drain into new numbers.',
  layouts:['para-tower'],look:{look:'opal',gap:.54},brightness:.54,dither:true,fps:60,
  frame(ctx) {
    const {h,m,t,hour,phase}=clock(ctx);
    const light=1-.62*ctx.night;
    const run=s(1.4,.05,abs(hour)), drop=s(1.28,.04,abs(phase));
    const boatX=7.5+2.54*sin(t*1.41)+sin(3.1*t);
    const boatY=15.5+.7*cos(t*1.41)+8*run;
    const turn=.48+.3*sin(t*1.5)+run*TAU;
    const dx=cos(turn),dy=sin(turn);
    const paddle=.8*sin(t*3);
    const px=cos(paddle),py=sin(paddle);
    for(const l of ctx.leds) {
      const x=l.col, y=l.row+8*l.panel, i=l.i;
      const f = sin(y*.58 - t*4 + x*1.6) * .45 + .55*sin(x*1.08+t*1.87-y*.21);
      const foam=fract(x*.39-y*.18+t*1.83+.17*sin(t+x*7.4));
      const fall= y<=12 ? hour : phase;
      const front = 13+15*fall, back = -2+15*fall;
      const sy= y<=12 ? y : y-20;
      const torrent = s(-1,3,front-sy)*s(-1,3,sy-back);
      const edge=abs(x-7.5);
      const deepWater=1-s(3.5,5.2,abs(y-15.5));
      const c=mix(sea, y<16 ? green:blue,.58+.39*f);
      const sun=.79+.09*sin(t*2+x*.72)+.12*f;
      set(ctx,i,c,(sun+.13*drop)*light);
      if (edge>=6.5) {
        const foamX=s(.83,1,foam);
        over(ctx,i,surf,.64*foamX*light);
      }
      // The wide stretch between the falls stays dark under the boat.
      if (deepWater>.12 && rowOutsideType(sy)) {
        set(ctx,i,deep,(.36+.19*f)*light);
        if (foam>.89) set(ctx,i,green,(.25+.55*drop)*light);
      }
      const col=x<8?x-1:x-9, row=sy-1;
      if (col>=0 && col<6 && row>=0 && row<10) {
        const number=y<16?h:m;
        const d=x<8?floor(number/10):number%10;
        const rock=rocks[d][row] & (32>>col);
        // Let the moving water cover *all* of both versions of the
        // engraving at the instant those counters change.
        if (rock) over(ctx,i,dark,s(.015,.32,abs(fall)));
      }
      if (torrent>0 && abs(fall)<1.2) {
        const density=.64+.24*f+.11*sin(x*2+t*8);
        const white=abs(y-(fall*15+6+(y<=12?0:20)))<1.3;
        over(ctx,i,white?surf:green,torrent*density*light);
      }

      // A kayak, heading across the current. Measure in the boat's frame.
      const ax=x-boatX, ay=y-boatY;
      const u=ax*dx-ay*dy, v=ax*dy+ay*dx;
      const bow=abs(v), r=abs(u)+bow*.34;
      if (bow<4.7 && r<2.3) {
        set(ctx,i,red,s(2.28,1.2,r)*light);
        if(r<1.4 && v<-.75) set(ctx,i,amber,.82*light);
      }
      const q=ax*px+ay*py,d=abs(ax*py-ay*px);
      if (abs(q)<4.9 && d<(abs(q)>3?1:.51)) set(ctx,i,abs(q)>3?amber:dark,.87*light);
      if (abs(u)<1.2 && bow<1.41) set(ctx,i,dark,light);
      const helmet=sqrt(ax*ax+ay*ay);
      if (helmet<1.14) set(ctx,i,hat,light*s(1.2,.62,helmet));
    }
    // During the surge all the dark counters fill with light together.
    // Budget each board separately. With brightness .54 a raw sum of 96
    // channels costs about 0.34 A including idle in the simulator.
    for(const panel of ctx.layout.panels) {
      const start=panel.start*3, end=start+3*panel.count;
      let total=0;
      for(let i=start;i<end;++i) total+=ctx.out[i];
      if(total>96) {
        const gain=96/total;
        for(let i=start;i<end;++i) ctx.out[i]*=gain;
      }
    }
  },
};
