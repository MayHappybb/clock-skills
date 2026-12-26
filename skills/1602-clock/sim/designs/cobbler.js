// Double-width stems on the ankle patches, one dot of air above and below.
// Slots 0–3 are sewn to the four patches. The remaining slots hold the
// eyelets, sole, arch and toe. Their assignments stay fixed during slides.
const patches = [
  [14,27,27,27,27,14],
  [6,14,6,6,6,15],
  [30,3,6,12,24,31],
  [30,3,14,3,3,30],
  [6,14,22,31,6,6],
  [31,24,30,3,3,30],
  [14,24,30,27,27,14],
  [31,3,6,12,12,12],
  [14,27,14,27,27,14],
  [14,27,27,15,3,14],
];

// At takeoff the top edge of the leather runs out of the viewing window.
// Keep the patch in view by letting it ride a dot on its stitching.
function patch(d, y) {
  return y < 0 ? [0,0,...patches[d]]
    : y > 0 ? [...patches[d],0,0] : [0,...patches[d],0];
}

const arch = [31,31,31,31,17,0,0,0];
const tread = [31,31,31,31,31,0,31,21];
const toe = [24,30,25,31,30,0,30,20];

function lift(tile, height) {
  return tile.map((_,r) => tile[r + height] ?? 0);
}

// Five ticks to a second. Two little settling hops after the big leap.
const leap = [0,0,1,2,3,4,2, 0,0,1,2,1,0,0,0,1,1,0];
const pull = [0,1,2,2,2,2,1, 0,0,0,1,1,0];
const shine = [0x2e,0xa5,0x2b,0x2a,0x2b,0x27];

export default {
  name: 'Boot Scoot',
  blurb: 'Read the hour on the left boot and the minutes on the right. The dancing boots pull a bow tight and stamp in a new minute, then jump together on the hour.',
  bus: 'i2c100',
  panel: 'green',
  fps: 5,

  frame(lcd, api, {fields: f}) {
    const tick = f.s * 5 + Math.floor(f.ms / 200);
    const step = tick < 150 ? tick : tick - 300;
    const hour = f.m === (step < 0 ? 59 : 0);
    const turning = step >= -7 && step <= (hour ? 11 : 6);
    const impact = step === 0 || (hour && (step === 5 || step === 10));
    const hop = hour ? leap[step + 7] ?? 0 : [1,2,2,1][step + 4] ?? 0;
    const yank = pull[step + 7] ?? 0;

    // The heel and the ball of both feet share one sole. The toe cap
    // flexes independently, tugging the last set of nails off the floor.
    const tap = turning ? 0 : [0,1,2,2,1,0,0,1,0,0][tick % 10];
    const eyelets = yank ? [31,31,27,23,31,29,27,31]
      : [31,27,31,31,27,31,31,27];
    const tiles = [
      ...[...(f.hh + f.mm)].map((d,i) => patch(d,
        (i >= 2 || hour) ? (impact ? -1 : hop) : 0)),
      eyelets,
      lift(impact ? [31,31,31,31,31,31,0,31] : tread, hop),
      lift(arch, hop),
      lift(toe, hop + tap),
    ];
    tiles.forEach((picture,slot) => lcd.defineChar(slot,picture));

    const top = Array(16).fill(32), bottom = Array(16).fill(32);
    for (const boot of [0,1]) {
      // Shift weight, step apart, close. One empty cell always separates
      // the shoes. A short dazzle runs up each freshly polished toe.
      const beat = (tick + (boot ? 0 : 15)) % 30;
      const cycle = tick % 30;
      const reach = turning ? (hour && hop > 1)
        : boot ? cycle >= 7 && cycle < 21 : cycle >= 11 && cycle < 17;
      const x = boot ? (reach ? 9 : 8) : (reach ? 1 : 0);
      const active = boot === 1 || hour;
      const cord = active ? yank : 0;
      top.splice(x,4,4,2*boot,2*boot+1,4);
      bottom.splice(x,7,5,5,6,6,5,5,7);
      for (let i = 0; i < cord; i++) top[x+4+i] = 0x2d;
      top[x+4+cord] = 0xf3; // a sideways figure eight makes the bow
      if (!turning && beat < shine.length) top[x+6] = shine[beat];
      if (impact && active) bottom[x+7] = 0x2a;
      if (hour && (step === 1 || step === 6 || step === 11)) {
        top[x+6] = 0x2a;
        bottom[x+7] = 0xa5;
      }
    }
    [top,bottom].forEach((cells,r) => {
      lcd.setCursor(0,r);
      cells.forEach(c => lcd.data(c));
    });
  },
};
