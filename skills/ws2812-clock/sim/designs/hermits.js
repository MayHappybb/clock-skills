// Hermits. Four little sand crabs wear the time. Each has its own
// ESP32-S3 board, so when they run for cover the seam is their burrow.
// A close opal film blends the RGB dies into tiny beads of light.
import { clock } from './_lightbox.js';
import { fract, mix, hex, smoothstep as s, add } from '../js/kit.js';
const { sin, abs, floor } = Math;

// A crab shell is 6 by 5. The sloping sides of its carapace are part of
// the type. Flared feet on the 1, a square bowl on the 6, a cut-corner 9.
const armor = [
  ['.####.','##..##','##..##','##..##','.####.'],
  ['..##..','.###..','..##..','..##..','.####.'],
  ['#####.','....##','.####.','##....','######'],
  ['#####.','....##','..###.','....##','#####.'],
  ['##..#.','##..#.','######','....#.','....#.'],
  ['######','##....','#####.','....##','#####.'],
  ['.####.','##....','#####.','##..##','.####.'],
  ['######','....##','...##.','..##..','..##..'],
  ['.####.','##..##','.####.','##..##','.####.'],
  ['.####.','##..##','.#####','....##','.####.'],
];
const top = hex('ffab57'), base = hex('55f7df');
const eyes = hex('fff7da'), shell=[hex('ff2020'),hex('3e67ff')];
const digits = (h,m)=>[floor(h/10),h%10,floor(m/10),m%10];

function paint(ctx, map, k, d, second, time, down, tide) {
  const bright=1-.58*ctx.night, col=k<2 ? top : base;
  const wave = sin(time*4.6+k*1.28);
  const leg = sin(time*5+k*3.2);
  // Linear interpolation along a single LED row or column, in panel space.
  function dot(x,y,c,b=1) {
    const l=floor(x),u=floor(y), dx=x-l,dy=y-u;
    for(let j=0;j<=1;j++) for(let i=0;i<=1;i++) {
      if(l+i<0 || l+i>7 || u+j<0 || u+j>7) continue;
      add(ctx,map[l+i+8*(u+j)],c,b*bright*(i?dx:1-dx)*(j?dy:1-dy));
    }
  }
  const shift=down*8, face=s(0,.48,down);
  const blink=1-.93*s(.038,0,abs(fract(time/4+k/3)-.5));
  for (let j=0;j<5;j++) for (let i=0;i<6;i++) {
    if(armor[d][j][i]!== '#') continue;
    const stripe=s(1.35,.06,abs((i+j+14-(second%3)*4)%12-6));
    const light=mix(col,eyes,.53*stripe);
    dot(1+i,2+j+shift,light,.87+.12*wave);
  }
  for (const side of [-1,1]) {
    const x=3.5+1.60*side;
    const red=shell[k>>1];
    dot(x,1+shift,red,.5);
    dot(x+.27*wave,shift,eyes,blink);
    const edge=side===1?7:0;
    dot(edge,1.74+.70*wave*side+shift,red,.86);
    dot(edge,5+leg*side*.66+shift,red,.59);
    dot(3.5+side*(1.92-leg*.69),7+shift,red,.71);
    if (face>0) dot(x+.25*wave,6.5,eyes,face*.82);
  }
  if (down>0) {
    for(let i=0;i<8;i++) dot(i,7-.5*abs(sin(i+wave)),col,down*.28);
  }
  if(tide>0) {
    const y=tide*13-3;
    for(let i=0;i<8;i++) {
      const pos=y+.81*sin(i*.85+k*2);
      dot(i,pos,base,.8);
      dot(i,pos+.93,eyes,.67);
    }
  }
}

export default {
  name:'Hermits',
  blurb:'Four crabs on four tiny boards. Their shells spell hours above minutes. They duck into the sand to change shells, and a wave washes over all four on the hour.',
  layouts:['s3m-2x2'], look:{look:'opal',gap:.4}, fps:60, brightness:.4, dither:true,
  init(ctx) {
    const maps=ctx.state.maps=Array.from({length:4},()=>new Int16Array(64));
    for(const l of ctx.leds) maps[l.panel][l.row*8+l.col]=l.i;
  },
  frame(ctx) {
    const {h,m,t,s:sec,phase,hour}=clock(ctx);
    const now=digits(h,m);
    const other=new Date(ctx.date.getTime()+(phase<0?60000:-60000));
    const adjacent=digits(other.getHours(),other.getMinutes());
    for(let k=0;k<4;k++) {
      const ebb=abs(hour)<1.6 ? s(-.94,1.04,hour-(k>>1)*.23) : 0;
      const down=now[k]===adjacent[k] && abs(hour)>1.2 ? 0 :
        phase<0 ? s(-.83+k*.08,-.05,phase):s(.91-k*.08,.055,phase);
      paint(ctx,ctx.state.maps[k],k,now[k],sec,t,down,ebb);
    }
  },
};
