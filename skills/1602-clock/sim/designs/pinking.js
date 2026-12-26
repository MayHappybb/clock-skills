// Each cell is a panel of ribbon. A continuous slit at the join between
// the rows lets the two halves concertina independently. V and W are
// uprights, T and B are hems, H is a crossbar and M carries two bars.
const panels = [
  ['VTV','WBW'],
  ['TV ','BWB'],
  ['MMV','WBB'],
  ['MMV','BBW'],
  ['VHV','  W'],
  ['VMM','BBW'],
  ['VMM','WBW'],
  ['TTV','  W'],
  ['VMV','WBW'],
  ['VMV','BBW'],
];

// A notch travels down each upright. Keep the last two dot rows solid
// wherever a horizontal strip crosses a cell boundary.
function notch(tick) {
  const wave = [31,30,28,30,31,15,7,15];
  return [31,31,...[0,1,2,3].map(i => wave[(i+tick)&7]),31,31];
}

// Let the centre slit close its last dot on its own. Beyond a three-dot
// fold the bowls start to fill in, especially on slow glass.
const fringe = [0,1,2,1,0];
function pleat(source, lower, depth) {
  if (!depth) return source;
  depth = Math.min(depth,3);
  const cloth = lower ? source.slice().reverse() : source;
  const rows = Array(8).fill(0);
  for (let y=0; y<8; y++) {
    const s = Math.floor((y-depth+0.5)*8/(8-depth));
    if (s>=0) rows[y] = cloth[s];
    else if (cloth[0]) {
      for (let x=0; x<5; x++) {
        if (y+fringe[x]>=depth) rows[y] |= 16>>x;
      }
    }
  }
  return lower ? rows.reverse() : rows;
}

// The two pinked selvedges share each other's cuts across the slit.
function openSeam(tick, depth) {
  const widths = [0,1,2,3,4,3,2,1];
  const edge = phase => widths.map((_,i) => Math.max(0,widths[(i+phase)&7]-depth));
  return [edge(tick).map(w=>(1<<w)-1),edge(tick+4).map(w=>31-(31>>w))];
}

export default {
  name: 'Ric Rac',
  blurb: 'Two widths of ribbon with a zigzag cut between hours and minutes. One hem folds up to change the minute and both fold together on the hour.',
  panel: 'blue',
  fps: 5,
  bus: 'i2c100',

  frame(lcd,api,{fields:f}) {
    const t = f.s*5 + Math.floor(f.ms/200);
    const step = t < 150 ? t : t-300;
    const phase = f.m*300 + t;
    const hour = f.m === (step < 0 ? 59 : 0);
    const bottom = [1,2,3,4,4,4,3,2,1][step+4] ?? 0;
    const top = hour ? [1,2,3,3,3,2,2,3,4,4,4,3,2,1,1,2,1][step+9] ?? 0 : 0;
    const pieces = {
      V:notch(phase),
      W:notch(phase+4),
      T:[31,31,31,14,0,0,0,0],
      B:[0,0,0,0,14,31,31,31],
      M:[31,31,14,0,0,14,31,31],
      H:[0,0,0,0,0,14,31,31],
    };
    const keys = Object.keys(pieces);
    const tiles = keys.map(key => {
      const lower = key==='W'||key==='B';
      return pleat(pieces[key],lower,lower ? bottom : top);
    });
    tiles.push(...openSeam(phase,Math.max(top,bottom)));
    tiles.forEach((rows,i)=>lcd.defineChar(i,rows));
    for (let row=0;row<2;row++) {
      lcd.setCursor(0,row);
      const pair = text => {
        const band = Array.from(text,d=>panels[d][row]).join(' ');
        for (const ch of band) lcd.data(ch===' ' ? 32 : keys.indexOf(ch));
      };
      pair(f.hh);
      lcd.data(6);
      lcd.data(7);
      pair(f.mm);
    }
  },
};
