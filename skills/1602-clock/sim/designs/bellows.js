// The folds, numerals and drop hammer each move on the same crank.
const iron = [
  [14,27,27,27,27,27,27,27,27,27,27,14],
  [6,14,30,6,6,6,6,6,6,6,6,31],
  [14,27,27,3,3,6,12,24,24,24,27,31],
  [30,3,3,3,2,14,3,3,3,3,27,14],
  [3,7,7,11,11,19,19,31,3,3,3,3],
  [31,24,24,24,30,3,3,3,3,3,27,14],
  [14,27,24,24,24,30,27,27,27,27,27,14],
  [31,27,27,3,3,3,6,6,6,6,12,12],
  [14,27,27,27,27,14,27,27,27,27,27,14],
  [14,27,27,27,27,27,15,3,3,3,27,14],
];
const blows = [
  [14,27,27,27,27,27,14],
  [6,14,6,6,6,6,31],
  [30,3,3,6,12,24,31],
  [30,3,3,14,3,3,30],
  [3,7,15,27,31,3,3],
  [31,24,24,30,3,3,30],
  [14,24,24,30,27,27,14],
  [31,27,3,6,6,12,12],
  [14,27,27,14,27,27,14],
  [14,27,27,15,3,3,14],
];
// Squeeze the leather lettering between the iron bands. Rows omitted
// under load are in the bowls, away from the crossbars and the feet.
function leather(d, pressure) {
  const type = iron[d].slice();
  if (pressure) {
    type.splice(9,1);
    type.splice(2,1);
  }
  if (pressure>1) {
    type.splice(7,1);
    type.splice(2,1);
  }
  const padding = Array(pressure).fill(0);
  const rows = [...padding,31,0,...type,0,31,...padding];
  return [rows.slice(0,8),rows.slice(8)];
}

// The shoulders of both hammers use one tile. A second tile joins them
// to a narrow shaft, which lengthens by the exact distance of the blow.
function hammer(y) {
  const shoulder = Array(8).fill(0);
  shoulder.splice(y,3,31,31,31);
  const shaft = shoulder.slice();
  for (let r=0; r<y; r++) shaft[r] = r===0 ? 31 : 14;
  return [shaft,shoulder];
}

const draught = [0,0,0,0,0,1,1,1,2,2,2,1,1,0,0];
const rise = [2,2,3,3,4,4,3,3,3,2,2,1,1,1,2];
const strike = [2,1,1,1,1,2,5,4,2,3,4,3,2,2];
const double = [2,1,1,1,1,2,5,4,2,1,3,5,4,1,2,4,5,3,2,1,2,2];

export default {
  name: 'Trip Hammer',
  blurb: 'The hours breathe with the bellows on the left. A hammer beats the minutes into hot iron, splitting in two for a triple blow on the hour.',
  fps: 5,
  panel: 'amber',
  bus: 'i2c100',

  frame(lcd,api,{fields:f}) {
    const t = f.s*5+Math.floor(f.ms/200);
    const step = t < 150 ? t : t-300;
    const hour = f.m === (step < 0 ? 59 : 0);
    const split = hour && step >= -4 && step <= 12;
    const drop = (hour ? double : strike)[step+6] ?? rise[t%15];
    const pressure = step>=-6 && step<3 ? [2,1,0,1,2,2,2,1,0][step+6]
      : split ? (drop>=4 ? 2 : 1) : draught[t%15];
    const impact = drop===5;
    const tiles = [...f.hh].flatMap(d=>leather(d,pressure));
    for (const d of f.mm) {
      const metal = blows[d].slice();
      if (impact) metal.splice(2,1);
      // Leave one white-hot bar on the billet at contact.
      tiles.push(impact ? [31,0,...metal] : [0,...metal]);
    }
    tiles.push(...hammer(drop));
    tiles.forEach((rows,i)=>lcd.defineChar(i,rows));

    const fold = [0xc6,61,45][pressure];
    const top = [255,fold,0,2,fold,255,32,32,32,32,7,7,6,7,7,32];
    const base = [255,fold,1,3,fold,255,61,62,32,255,32,4,32,5,32,255];
    if (split) {
      top.splice(9,7,7,6,7,32,7,6,7);
      base.splice(9,7,95,4,95,255,95,5,95);
    }
    // A puff at the nozzle and a few scales knocked off the work.
    const pulse = t%15;
    if (pulse>=7 && pulse<=11) base[8] = [0x2e,0xa5,42,43,39][pulse-7];
    if (pulse>=11) top[8] = [0x2e,0xa5,39,32][pulse-11];
    const hits = hour ? [0,5,10] : [0];
    for (const hit of hits) {
      const k=step-hit;
      if (k<0 || k>4) continue;
      if (k<2) {
        base[8] = 42;
        base[12] = 42;
        if (!split) base[14] = 42;
      } else {
        top[8-(k-2)] = [42,0xa5,39][k-2];
        top[split ? 12 : 15] = [42,0xa5,39][k-2];
      }
    }
    [top,base].forEach((line,row)=>{
      lcd.setCursor(0,row);
      line.forEach(c=>lcd.data(c));
    });
  },
};
