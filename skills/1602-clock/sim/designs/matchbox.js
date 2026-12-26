// The factory slashes become the striking strip. A single wire loop
// and one hinged leg can be used as often as the tin toys need them.
// The label has a heavy downstroke and lighter springy returns.
const label = [
  [14,25,25,25,25,25,14],
  [4,12,28,12,12,12,30],
  [14,19,3,6,12,24,31],
  [30,3,3,14,3,3,30],
  [2,6,14,26,31,2,2],
  [31,24,24,30,3,3,30],
  [14,24,24,30,25,25,14],
  [31,17,3,6,12,12,12],
  [14,25,25,14,19,19,14],
  [14,19,19,15,3,3,14],
];

// Two cells make one broad tin face, with the cell gap between its eyes.
// Hold an expression while the feelers and feet continue to chatter.
function head(wiggle, blink, surprise, happy, bob) {
  const cap = wiggle < 0 ? [8,4] : wiggle > 0 ? [1,2] : [4,2];
  const eye = blink ? [31,25] : happy ? [25,31] : [25,25];
  const a = [...cap,7,15,...eye,surprise ? 14 : 15,7];
  const b = [...a];
  if (bob) {
    a.pop(); a.unshift(0);
    b.pop(); b.unshift(0);
  }
  return [a,b.map(n=>((n&1)<<4)|((n&2)<<2)|(n&4)|((n&8)>>2)|((n&16)>>4))];
}

const feet = [
  [15,31,27,31,14,4,12,14],
  [15,31,27,31,14,12,24,0],
  [15,31,27,31,14,4,6,7],
  [15,31,27,31,14,6,3,0],
];

const crawl = [12,12,12,13,13,13,13,13,13,13,12,12,11,11,11,11,11,11,11,12,12,12,12,12,12,12,12,12,12,12];
const snap = [12,11,10,9,9,9,9,9, 10,12,14,14,13,12,11,11,12,12,12];
const hatch = [12,11,10,9,9,9,9,9, 10,12,14,14,14,14,14,14,14,14,14,14,14,14,13,12,11,11,11,12];

export default {
  name: 'Click Beetle',
  blurb: 'The sleeve shows the hour. A tin beetle hauls the minute drawer out on a spring, and two more tumble out on the hour.',
  panel: 'gray',
  fps: 5,
  bus: 'i2c100',

  frame(lcd,api,{fields:f}) {
    const t = f.s*5+Math.floor(f.ms/200);
    const step = t<150 ? t : t-300;
    const hour = f.m === (step<0 ? 59 : 0);
    const x = (hour ? hatch : snap)[step+8] ?? crawl[t%30];
    const winding = step>=-5 && step<0;
    const flight = step>=0 && step<=2;
    const dance = hour && step>=3 && step<=13;
    const hop = dance && step%3===0;

    // The tabs rise into the housing when the stops meet. The return
    // stroke throws them back down against the floor of the drawer.
    [...(f.hh+f.mm)].forEach((n,i)=>{
      const high = (i>=2 || hour) && (winding || flight);
      lcd.defineChar(i,high ? [...label[n],0] : [0,...label[n]]);
    });

    const leg = feet[winding ? 0 : hop ? 1 : t%4];
    // The loops pack into tight zigzags under load. At full stretch the
    // wire nearly straightens and then rings as it settles.
    const coil = winding ? [0,9,18,9,18,9,18,0]
      : flight ? [0,0,0,3,28,0,0,0]
      : t%5===2 ? [0,6,9,27,18,12,0,0]
      : [0,0,6,9,27,18,12,0];
    const feelers = [-1,0,1,0][t%4];
    const blink = winding || t%25===14 || t%30===5;
    const face = head(feelers,blink,flight,dance,!hop && (winding || t%5===2));

    [leg,coil,...face].forEach((rows,i)=>lcd.defineChar(i+4,rows));
    const top = Array(16).fill(32), base = Array(16).fill(32);
    top.splice(0,6,255,47,47,47,47,255);
    base.splice(0,6,255,0xa5,0,1,0xa5,255);
    for (let c=6; c<x; c++) top[c]=5;
    for (let c=6; c<x-3; c++) base[c]=95;
    if (x>9) base[x-4]=0xa5;
    base.splice(x-3,3,2,3,0xa5);

    function beetle(c) {
      top.splice(c,2,6,7);
      base.splice(c,2,4,4);
    }
    beetle(x);
    if (dance) {
      // Both extra toys can march in step using the very same three tiles.
      beetle(6);
      if (step>=5 && step<=11) beetle(8);
    }
    if (flight && x<=13) top[x+2]=0x21;

    [top,base].forEach((line,row)=>{
      lcd.setCursor(0,row);
      line.forEach(code=>lcd.data(code));
    });
  },
};
