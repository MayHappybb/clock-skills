// An acacia browser. The four big reticulations down its neck are cut
// through to the white undercoat. Every joint of the letters moves with
// the same patch of skin when a mouthful travels down the throat.
import { TAU, clamp, hex, fract, smoothstep as smooth, blitGrid, secOf } from '../js/kit.js';

const { sin, cos, min, max, floor, ceil, abs, sqrt }=Math;
const [black, grape, plum, dusk, peach, amber, wheat, ivory, flame, apricot, clay,
       umber, bark, russet, tan, sand, tongue, wine, grass, mint, thorn, fern] = [
  '000000','37004a','73004a','bc1945','ff6f28','ffad00','ffe16a','fffee6','ff4900','ff9375',
  'a42b00','4d0020','480000','771000','e67f00','ffc189','bc56bf','810075','78bf00','c4ef55','705000','00814b',
].map(hex);

// Convex and re-entrant shapes, with four sub-scanlines per row and
// exact horizontal coverage. Scratch storage is reset on every row.
const intersections=new Float32Array(40), coverage=new Float32Array(64);
function fill(img,col,p,alpha=1) {
  if (alpha<=0) return;
  let l=63,r=0,a=127,b=0;
  for(let i=0;i<p.length;i+=2) {
    l=min(l,p[i]); r=max(r,p[i]);
    a=min(a,p[i+1]); b=max(b,p[i+1]);
  }
  const lo=max(0,floor(l)), hi=min(63,ceil(r));
  const top=max(0,floor(a)), bottom=min(127,ceil(b));
  for(let y=top;y<=bottom;y++) {
    coverage.fill(0,lo,hi+1);
    for(let j=0;j<4;j++) {
      const scan=y-.375+j*.25;
      let n=0;
      for(let i=0,h=p.length-2;i<p.length;h=i,i+=2) {
        const u=p[i+1],v=p[h+1];
        if ((u>scan)===(v>scan)) continue;
        const cut=p[i]+(p[h]-p[i])*(scan-u)/(v-u);
        let k=n++;
        while(k>0 && intersections[k-1]>cut) {
          intersections[k]=intersections[k-1]; k--;
        }
        intersections[k]=cut;
      }
      for(let i=0;i<n;i+=2){
        const start=intersections[i], end=intersections[i+1];
        const x1=max(lo,floor(start+.5)), x2=min(hi,ceil(end-.5));
        for(let x=x1;x<=x2;x++) coverage[x]+=min(end,x+.5)-max(start,x-.5);
      }
    }
    for(let x=lo,k=(y*64+lo)*3;x<=hi;x++,k+=3) {
      const w=coverage[x]*.25*alpha;
      img[k]+=(col[0]-img[k])*w;
      img[k+1]+=(col[1]-img[k+1])*w;
      img[k+2]+=(col[2]-img[k+2])*w;
    }
  }
}
function ellipse(img,c,x,y,rx,ry=rx,alpha=1) {
  const top=max(0,floor(y-ry)), bottom=min(127,ceil(y+ry));
  const lo=max(0,floor(x-rx)), hi=min(63,ceil(x+rx));
  for(let j=top;j<=bottom;j++) {
    const v=(j-y)/ry;
    for(let i=lo,k=(j*64+lo)*3;i<=hi;i++,k+=3) {
      const u=(i-x)/rx, w=alpha*clamp(.5+min(rx,ry)*(1-sqrt(u*u+v*v)));
      img[k]+=(c[0]-img[k])*w;
      img[k+1]+=(c[1]-img[k+1])*w;
      img[k+2]+=(c[2]-img[k+2])*w;
    }
  }
}

// Angular cuts, like the natural gaps between neighbouring spots. Every
// corner is its own control, including those of the six enclosed islands.
const CUTS=[
  [[-6,-7,-1,-10,5,-8,6,5,3,9,-3,10,-6,6],
   [-2.5,-5.3,.1,-6.6,2,-5.2,2.8,5,.1,6.8,-2.3,5.7]],
  [[-6,-5,-1,-9.3,2.9,-10,2.2,5.6,5.9,6.4,4.9,9.5,-5.2,10,-4.4,6.5,-1.2,5.8,-.8,-5.2,-5.2,-2.4]],
  [[-6,-4,-5,-8.1,1.8,-10,5.9,-7.2,5.3,-1,-1.9,5.3,5.9,5.9,5.3,9.7,-6,9.1,-5.4,4.4,2,-2.5,2.4,-5.6,-.2,-6.6,-2.8,-5.5,-3.1,-3]],
  [[-5.6,-7.7,.1,-10,5.1,-8.5,5.6,-3.2,2.8,-.4,6,2.4,5.1,8.1,-1.7,10,-6,7.5,-5.2,4.2,-1.1,6.5,2,5.6,2.3,2.5,-2.8,1.3,-2.4,-1.9,1.8,-3,2.1,-5.9,.1,-6.6,-5.1,-4.2]],
  [[-.1,-9.6,4.4,-10,4,1.1,6,1.7,5.5,4.8,4,4.6,3.7,9.3,.1,10,.3,4.9,-6.3,4.6,-6.4,1.2],
   [.7,-5.7,-3.3,1.4,.5,1.6]],
  [[-5.1,-9.4,5.9,-10,5,-6.2,-1.8,-6.1,-2.3,-3.3,1.5,-3.7,5.6,-1.2,6,5.8,2.7,9.7,-3.4,9.4,-6.1,7.2,-4.6,4.1,-1.7,6.1,1.4,6,2.5,4.2,1.9,.5,-1.3,-.2,-5.8,1.2]],
  [[4.5,-10,5.8,-7,-.2,-5.9,-2.7,-1.5,1.7,-2.8,5.7,-.4,5.8,6.4,2.2,9.9,-3.2,9.1,-6,5.4,-5.6,-2.9,-1.5,-8.3],
   [-2.6,2.1,.3,.6,2.5,2,2.3,5.4,-.1,6.7,-2.4,5.4]],
  [[-6,-9.2,5.7,-10,6,-6.5,.4,4.4,-.7,9.3,-4.9,10,-3.4,3,1.8,-6.1,-5.5,-5.4]],
  [[-5.5,-7.2,-.4,-10,5.4,-8.4,5.7,-3.2,3.1,-.5,6,2.1,5.5,7.4,.4,10,-5.3,8.5,-6,2.8,-3.1,-.1,-5.5,-2.8],
   [-2.4,-5.6,-.3,-6.7,2.3,-5.7,2.1,-3.4,-.3,-2,-2.2,-3.4],
   [-2.8,3.6,.1,1.6,2.5,3.1,2.5,5.7,.2,6.8,-2.5,5.8]],
  [[-5.6,-6.7,-2.3,-10,3.4,-9.1,6,-5.5,5.5,2.8,1.8,8.2,-4.6,10,-5.9,6.9,.1,5.6,2.7,1.4,-1.8,2.6,-5.8,.2],
   [-2.2,-5.4,.1,-6.7,2.4,-5.4,2.6,-2,-.5,-.55,-2.5,-2.1]],
];

function pulse(t,mid,width){
  const v=(t-mid)/width;
  return abs(v)<1 ? (1-v*v)**2 : 0;
}

// The spots, mane, and neck outline share one continuous bend. A
// travelling increase in width is the silhouette of the swallow.
function hide(img,t,h,m,u,hour,tug,gulp) {
  function cx(y) {
    return 27.5+5.45*cos(.038*(y-49))+1.61*sin(t*1.79-y*.029)+2.1*tug;
  }
  function width(y) {
    return .99+.001*(y-52)+.132*gulp*pulse(y,41+51*(u+1),15);
  }
  const raise=3.2*tug+.75*cos(2.1*t);
  function cy(y){ return y-raise*(128-y)/90; }
  function shape(col,p,alpha=1) {
    const q=[];
    for(let i=0;i<p.length;i+=2) {
      const y=p[i+1];
      q.push(cx(y)+p[i]*width(y),cy(y));
    }
    fill(img,col,q,alpha);
  }
  const outline=[];
  for(let i=0;i<19;i++) outline.push(-17.9,28+i*6);
  for(let i=18;i>=0;i--) outline.push(18,28+i*6);
  // The dark little brush of hair on the back edge flicks in the wind.
  for(let i=0;i<23;i++) {
    const y=29+i*4.5, flick=1.4*sin(3*t-i*.53);
    shape(i%2 ? russet : tan,[-16,y+5,-22.5,y+2+flick,-24,y-3+flick,-20,y-.8,-15,y-1]);
  }
  shape(amber,outline);
  shape(tan,[-17.9,32,-16.6,36,-16.8,53,-15.9,70,-16.7,87,-16.4,107,-15.9,127,
    -17.8,130,-17.9,108,-17.9,88,-17.9,64,-17.9,51]);
  shape(wheat,[16,34,18,34,18,55,18,74,18,97,18,128,15,128,16,108,15.7,82,16.3,57]);

  // The four principal spots straddle the join between the panels.
  const spots=[
    [-16.6,46,-8.2,41,.1,45,-.9,66,-7.7,73,-16.9,68],
    [1.6,49,9.3,47,16.8,53,16.7,74,8.9,79,.6,73],
    [-16,86,-10,80,.2,83,-.3,105,-8.7,110,-16.5,108],
    [1.1,91,8,86,17,90,16.3,114,8.2,119,1.5,115],
  ];
  const values=[floor(h/10),h%10,floor(m/10),m%10];
  for(let i=0;i<4;i++) {
    const base=[umber,bark,bark,umber][i];
    shape(base,spots[i]);
    const x=i%2 ? 8.65 : -8.6, y=[57,63,95,102.7][i];
    const stretch=[1.1,1.07,1.15,1.13][i];
    const open=i>=2 || hour ? (u<0 ? 1-smooth(-.42,-.01,u) : smooth(.01,.44,u)) : 1;
    if(open<=0) continue;
    const forms=CUTS[values[i]];
    for(let j=0;j<forms.length;j++){
      const path=forms[j], q=[];
      for(let k=0;k<path.length;k+=2){
        const X=path[k], Y=path[k+1];
        q.push(x+open*X-.042*Y,y+stretch*Y*(.18+.82*open)+.06*X);
      }
      if (!j) {
        const bevel=[];
        for(let k=0;k<q.length;k+=2) bevel.push(q[k]-.5,q[k+1]+1.25*open);
        shape(tan,bevel,open*.92);
      }
      shape(j ? base : ivory,q,min(1,open*1.54));
    }
  }
  // Narrow intervening reticulations keep the hour and minute pairs apart.
  shape(russet,[-16.5,31,7,34,-5.4,39,-16,42]);
  shape(umber,[1,37,14,38,16,49,9,45,2,46]);
  shape(russet,[-16,70,-10.5,73,-11.8,78,-16,82]);
  shape(bark,[-8.7,75,-1.5,69,5.1,78,1.6,82,-6.5,79]);
  shape(russet,[1.9,85,7.5,81,15.9,77,16.7,87,8.4,84,2.1,88]);
  shape(russet,[-16.8,112,-10,112,-8,122,-13,130,-16,129]);
  shape(bark,[-8,113,-2.4,108,.3,116,5.3,121,1,131,-8,131]);
  shape(russet,[6,123,16,117,16.8,132,3.7,132]);
  return [cx(31),cy(31)];
}

// A tiny second landscape visible in the lee of the neck. Thin clouds
// pass in front of the disc. At night it wanes to a violet crescent.
function plain(img,t,night) {
  const sunX=55+1.3*sin(t*.17), sunY=102+1.2*cos(t*.18);
  ellipse(img,dusk,sunX,sunY,12.2,12.2,1-.24*night);
  ellipse(img,flame,sunX,sunY,11.1,11.1,1-night);
  if(night>0) ellipse(img,black,sunX-3.4,sunY-2.8,11,11,night);
  for(let j=0;j<3;j++) {
    const x=48+7*cos(t*.62+j), y=sunY-6+j*4;
    fill(img,black,[x,y,68,y-.9,68,y+.6,x-3,y+.85],.7);
  }
  for(let i=0;i<8;i++) {
    const x=50+i*7%13, y=55+i*5%28;
    ellipse(img,wheat,x,y,.66,.66,(.38+.3*sin(t*2.2+i*1.56))*(.6+.4*night));
  }
  fill(img,grape,[34,123,47,112,55,111,65,106,65,132,34,132]);
  fill(img,plum,[36,125,49,119,56,120,65,115,65,132,36,132]);
  fill(img,black,[35,121,48,122,51,116,51,109,44,103,45,102,52,106,56,101,61,100,
    56,103,53,109,54,120,64,122,64,130,35,130]);
  for(let i=0;i<6;i++) {
    const x=43.5+i*3.65, y=101+1.45*sin(i*1.92)+.47*cos(t*2+i*.6);
    ellipse(img,black,x,y,5.4,2.4);
  }
}

// The branch recoils on the hour. Its second crop of small leaflets
// spirals down through the narrow strip of open sky beside the neck.
function scatter(img,u) {
  for(let i=0;i<7;i++) {
    const f=clamp((u+1.19-.069*i)/(2.86+.13*i));
    if(f===0 || f===1) continue;
    const x=56+(4.6+2.1*sin(i))*sin(11*f+i), y=17-11*sin(f*Math.PI)+109*f*f;
    const a=3*sin(i+f*13), b=4*cos(i+f*13);
    fill(img,i%2 ? mint : grass,[x-a,y-b, x+1.7,y-.56, x+a,y+b, x-1.7,y+.53],min(1,6*f,6-6*f));
  }
}

function bough(img,t,bend) {
  const sway=1.39*sin(2.1*t)+.46*sin(2.91*t);
  const x=57+sway-.8*bend, y=20.4+.82*sin(2.3*t)+bend;
  fill(img,clay,[66,0,61,5,x-1.5,y-3,x,y+1,x+1.4,y-3,63,7,66,5]);
  fill(img,thorn,[62,4,56,2,61,8]);
  fill(img,thorn,[x,y-6,x-5,y-8,x,y-2]);
  for(let i=0;i<6;i++) {
    const z=.26+i*.12, s=i%2 ? 1 : -1;
    const a=63+(x-63)*z, b=5+(y-5)*z;
    const u=a+s*(6.8+1.2*sin(t*3+i)), v=b-4+sin(t*2+i);
    fill(img,[grass,fern,fern,mint][i%4],[a,b,a+(u-a)*.45,b-4.5,u,v,u-s,b+.7]);
    fill(img,thorn,[a,b,u,v,(u+a)/2,b-1],.74);
  }
  ellipse(img,flame,x-3.7,y-6.6,1.6);
  ellipse(img,apricot,x-4.1,y-6.8,.61);
  return [x,y];
}

// A prehensile tongue advances along a cubic curve then hooks around
// a leaflet. The tip and the laminate leaf follow one point back home.
function browse(img,t,u,hour,bx,by,mx,my) {
  const bite=smooth(-2,-1.56,u)*(1-smooth(-.79,-.55,u));
  const retract=smooth(-1.16,-.57,u)*(1-smooth(.33,1.68,u));
  const f=(.78+.084*sin(t*3.51)+.096*bite)*(1-retract);
  const curl=f*(.79+.19*sin(t*3)+.65*bite+(hour ? bite*.26 : 0));
  const targetX=bx+1.6*sin(t*2.6)*(1-bite);
  const targetY=by+1.64*sin(t*3.1)*(1-bite);
  const len=28, light=clamp(6*f);
  let X=mx,Y=my;
  for(let i=0;i<=len;i++){
    const v=i/len, w=1-v;
    const ex=mx+(targetX-mx)*f, ey=my+(targetY-my)*f;
    const x=mx*w*w*w+3*(mx+10*f)*w*w*v+3*(ex+5*curl)*w*v*v+ex*v*v*v;
    const y=my*w*w*w+3*(my+5*f)*w*w*v+3*(ey+4*f)*w*v*v+ey*v*v*v;
    const a=v*curl*5.3;
    X=x+2.52*sin(a)*v;
    Y=y+2.82*cos(a)*v;
    ellipse(img,wine,X,Y,1.75,1.75,light);
    ellipse(img,tongue,X-.27,Y-.35,1.13,1.13,light);
  }
  const pluck=smooth(-1.53,-1.25,u)*(1-smooth(-.5,-.35,u));
  const x=bx+(X-bx)*pluck, y=by+(Y-by)*pluck;
  const k=1-smooth(-.85,-.58,u)*(1-smooth(.4,1.58,u));
  fill(img,mint,[x,y,x-1*k,y+4*k,x-6*k,y+6*k,x-4.8*k,y+k]);
  fill(img,grass,[x,y,x-6*k,y+6*k,x-4.8*k,y+k]);
}

function head(img,t,u,hour,root,tug,chew,branch) {
  const ox=root[0], oy=root[1], lean=.09*sin(t*1.88)-.31*tug;
  const a=cos(lean), b=sin(lean);
  const X=(x,y)=>ox+(x-32)*a-(y-31)*b;
  const Y=(x,y)=>oy+(x-32)*b+(y-31)*a;
  function patch(c,p,k=1) {
    const q=[];
    for(let i=0;i<p.length;i+=2) q.push(X(p[i],p[i+1]),Y(p[i],p[i+1]));
    fill(img,c,q,k);
  }
  function oval(c,x,y,rx,ry=rx,k=1) {
    ellipse(img,c,X(x,y),Y(x,y),rx,ry,k);
  }

  // The far ear and both furry ossicones are behind the brow.
  const ear=2.3*sin(t*2.32)+chew*2+5.5*tug;
  patch(tan,[34,20,38,12,46,10-ear*.5,45,16-ear*.5,40,20]);
  patch(bark,[35,20,38,15,44,12-ear*.5,40,18]);
  for(let j=0;j<2;j++) {
    const x=23+11*j, y=7.2+j;
    patch(j ? amber : tan,[x-1.6,y,x+1.2,y-1,x+3.6,y+10,x-1.9,y+10]);
    oval(bark,x,y,3.28,3.26);
    oval(clay,x+.83,y-.6,2.36,1.84);
    patch(russet,[x-2,y,x-4,y-3.5,x-1,y-2,x+1,y-4.2,x+1,y-.6]);
  }
  patch(tan,[15,36,14,25,16,18,23,14,31,12,38,15,42,23,45,28,52,30,53,38,48,44,34,42,26,39]);
  oval(amber,28,26,13.7,13.15);
  patch(amber,[22,22,36,15,41,22,44,27,51,30,48,39,33,39,24,35]);
  patch(russet,[16,24,18,20,23,22,22,27,18,29]);
  patch(clay,[19,31,23,28,27,30,26,35,21,36]);
  patch(bark,[23,16,27,13,32,14,30,17,26,18]);
  patch(clay,[33,13,37,15,39,19,36,18,33,17]);

  // The near ear keeps moving even while the teeth are working.
  patch(wheat,[21,21,16,16,8,14+ear,3,14+ear,6,22+ear*.4,11,26,17,25]);
  patch(tan,[18.4,22,13,18,6,16+ear,9,22+ear*.42,13,24]);
  patch(umber,[17,22,7,17+ear,11,22.7+ear*.34,15,23.8]);

  // Elliptical iris, two reflections, and long lashes oblique to the lid.
  const blink=max(pulse(fract(t/5.8)*5.8,1.8,.18),.84*chew, .23*tug);
  const aperture=1-.9*blink, ey=23.1+.5*blink;
  oval(wheat,32.5,ey,6.1,6.2);
  oval(ivory,32.1,ey,5.58,5.74*aperture);
  oval(black,33+.53*sin(t*1.9),ey-.1,4.39,5.12*aperture);
  oval(ivory,34.46,ey-1.75*aperture,1.52,1.6*aperture,1-blink);
  oval(sand,31.3,ey+1.5*aperture,.79,.85*aperture,1-blink);
  const lid=ey-4.7*aperture;
  patch(black,[26.1,ey,27,lid+1,31,lid-1.45,35.4,lid-.7,38.3,ey,34.7,lid+1,30,lid+.48]);
  for(let i=0;i<3;i++){
    const x=27.4+i*2.3, y=lid+2.9-i*1.43;
    patch(black,[x,y,x-3.6,y-3.15,x+1.34,y-.4]);
  }

  // The tongue root is tucked between the cheek and the lower jaw.
  const jaw=.76*sin(t*3.2)+1.94*chew;
  oval(tan,43,39+jaw*.42,9.2,4.82);
  patch(sand,[34,35,41,35,51,36,51.4,39+jaw,48.5,42+jaw,41,41+jaw,38,39]);
  oval(bark,45.8,37.1,6.3,2.36+.53*jaw);
  browse(img,t,u,hour,branch[0],branch[1],X(47.4,37.5),Y(47.4,37.5));
  patch(wheat,[35,27,41,23,46,28,50,29,47,37,42,38,35,33]);
  oval(sand,46.3,32.47,8.27,5.74);
  oval(peach,51,32,2.88,3.29,.55);
  oval(bark,49.4,31.42,1.54,2.02);
  oval(bark,43.8,31.86,1.42,1.58);
  patch(bark,[35,33,39,36,44,37.5,48,37.7,44,39,39,37.5]);
  for(let i=0;i<3;i++) oval(russet,29+2*i,31.5+1.6*(i%2),.67);
}

export default {
  name:'Thorn Thief',
  blurb:'The top two spots give the hour and the next two give the minutes. A curled tongue plucks a leaf every minute, sending a gulp down the neck and a shower of leaves on the hour.',
  // Close opal smooths the long fields of coat colour while keeping
  // the small holes in the numerals and the pupil distinct.
  layouts:['hub-tall'], look:{look:'opal',gap:.3}, fps:60, brightness:.48, dither:true,
  frame(ctx) {
    const img=ctx.state.img ??= new Float32Array(64*128*3);
    img.fill(0);
    const t=ctx.date.getTime()/1000,h=ctx.date.getHours(),m=ctx.date.getMinutes(),s=secOf(ctx.date);
    const u=s>30 ? s-60 : s, hour=u<0 ? m===59 : m===0;
    const tug=(hour ? 1 : .47)*pulse(u,-1.36,.86);
    const chew=pulse(u,-.48,.28)+.82*pulse(u,.05,.26);
    const gulp=(hour ? 1.78 : 1)*smooth(-1.15,-.34,u)*(1-smooth(.53,1.17,u));
    const bend=(hour ? 6.4 : 2.6)*pulse(u,-1.28,.46)+(hour ? 3 : 1.4)*sin(14*(u+1))*pulse(u,-.66,.54);
    plain(img,t,ctx.night);
    const branch=bough(img,t,bend);
    if(hour) scatter(img,u);
    const root=hide(img,t,h,m,u,hour,tug,gulp);
    head(img,t,u,hour,root,tug,chew,branch);
    blitGrid(ctx,img,1-.56*ctx.night);
  },
};
