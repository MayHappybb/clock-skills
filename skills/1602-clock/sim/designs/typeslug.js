// Minute matrices in a wide slab serif. A pair of 5×8 casts leaves a hairline
// in the counter of the 0 and between the upright and flag of the 1.
const sorts = [
  [
    '..######..',
    '.##....##.',
    '###....###',
    '###....###',
    '###....###',
    '###....###',
    '.##....##.',
    '..######..',
  ],
  [
    '.....###..',
    '...#####..',
    '..######..',
    '.....###..',
    '.....###..',
    '.....###..',
    '...#####..',
    '..########',
  ],
  [
    '..######..',
    '.##...###.',
    '.##....###',
    '......###.',
    '....####..',
    '..###...##',
    '.#########',
    '##########',
  ],
  [
    '.#######..',
    '###...###.',
    '.#.....###',
    '...######.',
    '.......###',
    '.#.....###',
    '###...###.',
    '.#######..',
  ],
  [
    '.....###..',
    '....####..',
    '...#####..',
    '..##.###..',
    '.##..###..',
    '##########',
    '.....###..',
    '...#######',
  ],
  [
    '.########.',
    '.##.......',
    '.##..##...',
    '.#######..',
    '.......###',
    '.##....###',
    '###...###.',
    '..######..',
  ],
  [
    '...#####..',
    '.###...##.',
    '###.......',
    '###.####..',
    '####...##.',
    '###....###',
    '.###...##.',
    '..######..',
  ],
  [
    '##########',
    '###....###',
    '##....###.',
    '.....###..',
    '....###...',
    '...###....',
    '...###....',
    '..#####...',
  ],
  [
    '..######..',
    '.###...##.',
    '.###...##.',
    '..######..',
    '.##...###.',
    '###....###',
    '###....###',
    '..######..',
  ],
  [
    '..######..',
    '.##...###.',
    '###....###',
    '.##...####',
    '..####.###',
    '.......###',
    '.##...###.',
    '..#####...',
  ],
].map(letter => [0,5].map(x=>letter.map(line=>
  parseInt(line.slice(x,x+5).replaceAll('#','1').replaceAll('.','0'),2))));

// Narrow sorts for the hours. These have to fit side by side on the lift.
const cases = [
  [14,27,27,27,27,27,27,14],
  [6,14,6,6,6,6,6,31],
  [14,27,3,3,6,12,25,31],
  [14,27,3,14,3,3,27,14],
  [6,6,14,22,22,31,6,7],
  [31,24,24,30,3,3,27,14],
  [14,25,24,30,27,27,27,14],
  [31,19,3,6,6,12,12,12],
  [14,27,27,14,27,27,27,14],
  [14,27,27,27,15,3,19,14],
];

// The lip, drip and the little pot's eyes share a single cell. The
// left cell is the handle on its telescoping carriage.
function pot(tilt, blink) {
  const eyes = blink ? 31 : 21;
  if (tilt === 2) return [
    [0,0,0,31,7,1,0,0],
    [0,0,30,31,eyes,30,2,2],
  ];
  if (tilt === 1) return [
    [0,0,30,7,3,1,0,0],
    [0,31,31,eyes,31,14,0,2],
  ];
  return [
    [0,0,3,31,3,1,0,0],
    [0,0,31,eyes,eyes,31,14,0],
  ];
}

// A pool forms under the old sorts. On release the new serifs stand
// proud of the hot strip. Only change the type on the actual minute.
function cast(matrix, heat) {
  if (!heat) return matrix;
  const rows = matrix.slice();
  if (heat === 1) rows[7] = 31;
  if (heat === 2) {
    rows.splice(4,1);
    rows.push(31);
  }
  return rows;
}

const slide = [0,1,2,3,4,4,4,4,3,2,1,0,0,0,0,1,2,3,3,3,2,1,0,0,0];
const lift = [0,1,3,6,8,8,8,8,8,8,8,8,8,8,6,3,1,0];

export default {
  name: 'Hot Metal',
  blurb: 'The hours ride the lift at left. A little pot pours the wide minute type into the galley, and the lift drops once an hour to cast a whole line.',
  panel: 'amber',
  fps: 5,
  bus: 'i2c100',

  frame(lcd,api,{fields:f}) {
    const t = f.s*5 + Math.floor(f.ms/200);
    const step = t > 150 ? t-300 : t;
    const hour = f.m === (step < 0 ? 59 : 0);
    const y = hour ? lift[step+9] ?? 0 : 0;
    const pouring = step>=-5 && step<=4;
    const top = Array(16).fill(32), base = Array(16).fill(32);
    const heat = [1,1,2,2,2,1,1][step+3] ?? 0;
    const shuttle = [0,1,2,2,2,2,2,2,1,1,0][step+5] ?? 0;
    const galley = 9-shuttle;

    // A pair of small ingots rides the rail until the carriage arrives.
    for (let i=0; i<galley; i++) {
      base[i] = (t-2*i+300)%10 < 2 ? 0xdb : 95;
    }
    base.splice(galley,7,91,4,5,heat ? 95 : 32,6,7,93);
    for (let c=galley+7; c<16; c++) base[c] = 61;
    [...f.mm].forEach((n,i) => {
      lcd.defineChar(4+2*i,cast(sorts[n][0],heat));
      lcd.defineChar(5+2*i,cast(sorts[n][1],heat));
    });

    const moving = y>0 && y<8;
    // While the hour plate straddles both rows, park the ladle and lend
    // its two slots to the lower half of the plate.
    for (let i=0;i<2;i++) {
      const die = [...Array(y).fill(0), ...cases[f.hh[i]], ...Array(8-y).fill(0)];
      lcd.defineChar(i,y===8 ? die.slice(8) : die.slice(0,8));
      if (moving) lcd.defineChar(i+2,die.slice(8));
    }
    if (y<8) top.splice(0,6,255,91,0,1,93,255);
    if (y>0) base.splice(0,6,255,91,moving?2:0,moving?3:1,93,255);
    const x = pouring ? [12,11,10,11,12,12,11,11,12,13][step+5] : 10+slide[t%25];
    for (let i=6; i<x-1; i++) top[i] = 45;
    if (moving) {
      top[x-1] = 45;
      top[x] = 0xdb;
    } else {
      const tilt = pouring ? (step>=-3 && step<=2 ? 2 : 1)
        : [0,0,1,2,1][t%5];
      pot(tilt,t%25===3 || step===0).forEach((rows,i)=>lcd.defineChar(2+i,rows));
      top[x-1]=2;
      top[x]=3;
      if (tilt===2) top[x+1] = 0xa5;
      if (pouring && tilt===1) top[x+1] = 0x2e;
      if (y===8) {
        base[6] = heat ? 95 : 0xa5;
        top[0] = top[5] = 0xff;
        for (let c=1;c<5;c++) top[c] = 84;
      }
    }
    [top,base].forEach((line,r)=>{
      lcd.setCursor(0,r);
      line.forEach(code=>lcd.data(code));
    });
  },
};
