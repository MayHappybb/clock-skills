// Jasmine script. The third number at each knot controls the thickness
// of the scent trail. Tight turns swell like drops, and the upstrokes
// trail off into curling filaments. These are not outlined font glyphs.
const CUT = [
  [[12,1,1.35, 5,4,2.2, 1.5,14,3, 2,24,2.9, 7,30,1.65, 14,29,1.55, 19,21,2.8, 20,9,3, 17,3,2.2, 12,1,1.35]],
  [[1,8,1.1, 7,5,2.5, 13,1,2.8, 12,11,2.55, 9,23,3.2, 8,29,2.3], [1,30,1.45, 7,29,2, 13,30,2.45, 18,28,0.92]],
  [[5,9,2.65, 2,7,2.15, 5,2,1.5, 13,1,1.55, 19,5,2.85, 19,11,3.15, 15,16,2.35, 6,22,1.55, 1,29,1.65, 7,28,2.5, 16,30,2.7, 20,25,1]],
  [[2,6,1.2, 8,1,2.3, 16,2,2.8, 19,7,2.5, 16,12,2.1, 7,15,1.35, 14,15,2, 19,20,3.1, 17,27,2.6, 10,30,1.6, 3,29,1.5, 2,24,2.9]],
  [[14,1,1.4, 1,19,2, 5,20,1.85, 17,20,1.9, 21,18,1.15],[17,2,2.6, 14,14,3.05, 12,26,3.15, 13,30,1.7]],
  [[21,0,1, 16,3,2.5, 6,2,2.7, 4,13,1.5, 12,11,1.8, 19,15,3.05, 19,23,3.1, 14,29,1.75, 6,30,1.6, 2,27,1.9, 4,23,2.75]],
  [[19,5,2.6, 17,1,1.7, 10,2,1.6, 3,11,2.6, 2,22,3, 6,29,2.25, 13,30,1.7, 19,24,2.85, 18,16,2.9, 12,13,1.85, 5,16,1.45]],
  [[1,8,1.25, 4,2,2, 14,3,2.65, 21,1,1.8, 17,9,1.65, 10,19,2.7, 7,26,3.35, 9,30,1.9]],
  [[10,15,1.7, 4,10,2.85, 5,4,2.7, 12,1,1.4, 19,3,1.9, 20,8,2.4, 15,13,1.65, 4,18,1.65, 1,24,2.6, 5,29,2, 13,30,1.55, 19,25,2.75, 17,19,3, 10,15,1.7]],
  [[2,25,2.65, 5,30,1.45, 13,29,1.85, 19,19,2.85, 20,9,2.95, 17,3,2.3, 10,1,1.65, 4,4,2.35, 2,12,3.15, 7,18,2, 16,15,1.6]],
];

// Sample in approximate pitch increments, so the droplets keep their
// neighbours as the perfume becomes airborne.
function filament(path) {
  const out = [];
  for (let j=0;j<path.length-3;j+=3) {
    const steps=Math.ceil(Math.hypot(path[j+3]-path[j],path[j+4]-path[j+1])*1.5);
    for (let k=0;k<steps;k++) {
      const f=k/steps;
      for (let ch=0;ch<3;ch++) {
        const a=path[Math.max(0,j-3)+ch], b=path[j+ch], c=path[j+3+ch], d=path[Math.min(path.length-3,j+6)+ch];
        out.push(b+0.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))));
      }
    }
  }
  return out.concat(path.slice(-3));
}

export const THREAD = CUT.map(paths => new Float32Array(paths.flatMap(filament)));
