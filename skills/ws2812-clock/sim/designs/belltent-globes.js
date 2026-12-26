// Two globular lanterns mounted on vertical spindles at opposite ends
// of the pole. Sample the front stencil OR the painted back according
// to the surface normal. No reversed numerals on the far hemisphere.
import { clamp, smoothstep } from '../js/kit.js';
import { Paint } from './tapshoes-paint.js';
import { MID, SCALE, SIDE } from './belltent-poster.js';

const {abs, cos, sin, sqrt} = Math;
const GOLD=[1,0.55,0.072], ICE=[0.63,1,1], FIN=[0,0.38,0.83], EYE=[0,0,0], CREAM=[1,0.83,0.39];
const PAINT = [[0.52,0,0.067],[0,0.23,0.35]];

// On the uncut side the walrus's dinner swims past.
function sardine() {
  const f=new Paint(SIDE,SIDE);
  f.poly([43,55,20,38,25,58,20,77,44,63],GOLD);
  f.poly([48,45,52,28,72,42,71,49],FIN);
  f.poly([51,67,48,84,71,72,73,65],FIN);
  f.oval(61,57,27,16,ICE);
  f.poly([35,55,42,44,56,39,75,41,82,47,64,47,54,53,39,59],FIN);
  f.oval(75,53,8,8,CREAM);
  f.oval(77,53,5.5,5.5,EYE);
  f.oval(79,51,1.8,1.8,ICE);
  f.poly([64,59,45,57,53,66],GOLD);
  f.line(79,64,88,61,1.3,EYE);
  for(let j=0;j<3;j++) f.oval(83+j*4,34-j*5,3-j*0.6,3-j*0.6,ICE);
  return f.rgb;
}
const FISH=sardine();

// Bilinear sampling of a painted 2x texture at a moving surface point.
function channel(b,i,a,c,d,e) {
  return b[i]*a+b[i+3]*c+b[i+3*SIDE]*d+b[i+3*SIDE+3]*e;
}

export function globe(p,slot,x,y,r,yaw,tilt,cut,shine) {
  const co=cos(yaw), si=sin(yaw), card=cos(tilt), sard=sin(tilt);
  const rgb=p.rgb, dye=PAINT[slot], paper=cut.rgb;
  const lamp=smoothstep(0.765,0.943,co);
  for(let sy=Math.ceil(y-r-1);sy<=y+r+1;sy++) {
    for(let sx=Math.ceil(x-r-1);sx<=x+r+1;sx++) {
      const dx=sx-x, dy=sy-y, rr=dx*dx+dy*dy;
      if(rr>(r+0.5)**2) continue;
      const i=3*(sy*p.w+sx);
      const edge=r-sqrt(rr), coverage=clamp(edge+0.5);
      const x0=(dx*card+dy*sard)/r, y0=(dy*card-dx*sard)/r;
      const z0=sqrt(Math.max(0,1-rr/(r*r)));
      const u=co*x0-si*z0, v=y0, z=si*x0+co*z0;
      const uv=Math.max(0.001,1-v*v);
      const meridian=Math.max(-1,1-8*u*u*z*z/(uv*uv));
      const reflection=clamp(1-abs(dx/r+0.36+0.24*dy/r)*11)*clamp((-dy/r-0.39)*3);
      const shade=(0.58+0.22*z0-0.13*x0-0.27*y0)*(0.67+0.16*meridian);
      let R=dye[0]*shade, G=dye[1]*shade, B=dye[2]*shade;
      // Brass polar caps and narrow seams divide eight gores of silk.
      const latitude=abs(v), pole=smoothstep(0.83,0.87,latitude);
      const gilt=Math.max(clamp(1.2-abs(edge-1.2)),clamp(1.05-abs(latitude-0.73)*r),
        pole*(0.77+0.23*meridian),clamp(1-abs(z)*r*0.66)*clamp(1-abs(v*5-Math.round(v*5))*5),reflection);
      R+=(GOLD[0]-R)*gilt; G+=(GOLD[1]-G)*gilt; B+=(GOLD[2]-B)*gilt;
      if(abs(u)<0.826 && latitude<0.635) {
        const face=z>0;
        const tx=MID+(face ? u:slot ? u:-u)*28*SCALE, ty=MID+v*28*SCALE;
        const iy=ty|0, ix=tx|0, j=3*(iy*SIDE+ix), fx=tx-ix, fy=ty-iy;
        const a=(1-fx)*(1-fy), c=fx*(1-fy), d=(1-fx)*fy, e=fx*fy;
        if(face) {
          // Keep both numerals on the lantern illuminated together. Its
          // backlight falls away before a side view can flatten one to a 1.
          const letter=channel(paper,j,a,c,d,e)*lamp;
          const star=channel(paper,j+2,a,c,d,e)*lamp;
          const bg=1-letter-star-lamp*channel(paper,j+1,a,c,d,e);
          R=R*bg+letter+star*0.89;
          G=G*bg+letter*(0.84+shine*0.15)+star*0.18;
          B=B*bg+letter*(0.39+shine*0.35)+star*0.064;
        } else {
          R+=channel(FISH,j,a,c,d,e);
          G+=channel(FISH,j+1,a,c,d,e);
          B+=channel(FISH,j+2,a,c,d,e);
        }
      }
      const spec=clamp(1-((dx/r+0.42)**2+(dy/r+0.77)**2)*84);
      rgb[i]+=coverage*(R+spec-rgb[i]);
      rgb[i+1]+=coverage*(G+spec-rgb[i+1]);
      rgb[i+2]+=coverage*(B+spec-rgb[i+2]);
    }
  }
}
