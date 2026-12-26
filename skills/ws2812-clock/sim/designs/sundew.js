// A pair of spoon leaves. Each numeral is one long sticky hair with a bead
// of mucilage at its tip. When the fly comes close the strands bend towards
// it, wind tight against the blade, and uncurl in the next configuration.
import { hex, mix, smoothstep as S, secOf, fract, TAU, hash } from '../js/kit.js';
import { brush, curve, chain } from './wildlife-brush.js';

const { cos, sin, abs, PI } = Math;
const { rgb, line, poly, stroke, oval, finish } = brush(64,128);
const black = hex('000000'), claret = hex('9d0045'), root = hex('52002e');
const flame = hex('f70040'), tip = hex('ff8d5c');
const green = hex('00944c'), lime = hex('9ed837'), moss = hex('005940');
const day = hex('ffad00'), gold = hex('ffed95'), honey = hex('ff7200');
const blue = hex('49dfea'), glass = hex('c2ffff'), indigo = hex('0087bd');
const white = hex('fff8ef'), lilac = hex('bea2fb'), velvet = hex('540093');
const pulse = (a,b,c,t) => S(a,b,t)*S(c,b,t);

// Draw from the petiole towards the bulb. The four grows a short second
// branch at the elbow. Crossings on 6, 8 and 9 swell into bright nodes.
const gland = [
  [curve(7,25,[15,28,17,11,14,4],[12,-3,3,-1,1,7],[-1,16,1,26,7,25])],
  [curve(15,24,[12,26,4,24,1,25],[8,25],[8,14,10,7,9,0],[7,4,4,6,1,7])],
  [curve(15,23,[13,28,4,23,0,25],[2,16,15,14,15,6],[15,-2,2,-3,1,6])],
  [curve(1,22,[6,28,15,25,15,18],[15,14,11,11,5,12],[17,10,17,1,10,0],[6,-1,3,1,1,4])],
  [curve(12,25,[10,20,13,12,12,7]),curve(16,16,[12,14,5,16,0,16],[2,11,7,5,8,0])],
  [curve(1,22,[8,29,15,23,15,17],[15,10,8,8,1,12],[2,1],[6,-1,10,2,15,0])],
  [curve(2,15,[9,7,16,11,15,18],[14,27,2,29,1,18],[0,10,6,2,13,0])],
  [curve(5,25,[5,17,11,7,15,1],[10,2,3,-2,1,2],[0,4])],
  [curve(7,25,[-3,24,-1,16,7,12],[17,7,16,0,8,0],[0,-1,-2,7,7,12],[18,17,17,25,7,25])],
  [curve(2,25,[11,24,15,14,15,7],[15,-3,1,-3,1,7],[1,14,8,17,14,10])],
].map(paths=>paths.map(p=>chain(p,2.25)));

function drop(x,y,r,c,highlight) {
  oval(x,y,r,r*1.02,c);
  oval(x-.32*r,y-.36*r,.48*r,.44*r,highlight);
  if (r>1.6) oval(x+.29*r,y+.52*r,.34*r,.21*r,white,.68);
}

function tendril(n,cx,cy,rootX,rootY,scale,tilt,open,lower,t,index) {
  const full = S(.15,.78,open), bright=lower?blue:day, edge=lower?indigo:honey;
  const c=mix(flame,bright,full), sheen=mix(tip,lower?glass:gold,full);
  const curves=[];
  for(const hair of gland[n]) {
    const strand=[];
    for(let j=0;j<hair.length;j+=2) {
      const x=hair[j]-7.5, y=hair[j+1]-12.5;
      const u=j/(hair.length-2);
      const dx=cx+scale*(x-tilt*y+.58*sin(t*2.3+y*.11+index));
      const dy=cy+scale*(y+tilt*x+.47*cos(t*2.8+x*.15+index));
      // The bulb chases the fly. The base moves last and opens first.
      const k=open + .42*open*(1-open)*(1-2*u);
      const turn=TAU*u*(1.15+1.2*(1-open)) + index;
      const spiralX=rootX+sin(turn)*(1+3*u);
      const spiralY=rootY+cos(turn)*(1+3*u);
      strand.push(spiralX+(dx-spiralX)*k,spiralY+(dy-spiralY)*k);
    }
    curves.push(strand);
  }
  const uncoil=S(0,.31,open);
  // Regardless of the former digit, the closed hair is a single red bead.
  drop(rootX,rootY,3.7*(1-uncoil),flame,white);
  if (!uncoil) return;
  const width=scale*(.77+.23*open)*uncoil;
  for(const strand of curves) stroke(strand,7.15*width,black);
  for(const strand of curves) {
    const e=strand.length-2;
    stroke(strand,4.95*width,mix(claret,edge,full));
    stroke(strand,2.55*width,c);
    for(let k=0;k<e;k+=4) {
      const gleam=.5+.5*cos(.57*k-3.65*t+index);
      drop(strand[k],strand[k+1],width*(1.92+.72*gleam),c,sheen);
    }
    drop(strand[e],strand[e+1],3.28*width,c,white);
  }
}

// The curved blades have an outer crown of independently flexing red hairs.
// The tips swing inward as the leaf cups. A vein connects each to the stalk.
function leaf(value,lower,t,tau,moving,reach) {
  const dir=lower?1:-1, phase=lower?2.4:0;
  const open=moving?S(.045,.64,abs(tau)):1;
  const close=moving?1-S(.04,1,abs(tau)):0;
  const x=(lower?35:28)+.68*sin(t*1.45+phase)-dir*reach*3;
  const y=(lower?96:30)+1.1*cos(t*1.64+phase)-dir*reach*20;
  const tilt=dir*(.21+.045*sin(t*1.73))*(1-close);
  const rx=20.8-8*close, ry=18.9-9.6*close;
  const edge=[], inside=[], ribs=[];
  for(let i=0;i<22;++i) {
    const angle=i*TAU/22, a=cos(angle), b=sin(angle);
    const px=x+rx*a-.7*ry*b*tilt, py=y+ry*b+rx*a*tilt;
    edge.push(px,py); inside.push(x+.87*(px-x),y+.83*(py-y));
    const wind=sin(t*2.7+i*1.28)+.65*cos(t*1.7-i*2);
    const length=5.8+3.6*hash(i,8)+wind;
    const tx=px+a*length*(1-close*2)-b*wind;
    const ty=py+b*length*(1-close)-dir*(6+3*sin(angle*3))*close+a*wind;
    const m=curve(px,py,[px+4*a,py+4*b,tx-1.6*a-2.4*b,ty-1.6*b+2.4*a,tx,ty]);
    stroke(m,2.82,root);
    stroke(m,1.45,flame);
    const glow=.5+.5*sin(i*1.2+t*3);
    drop(tx,ty,1.43+.73*glow,flame,mix(tip,white,glow));
    ribs.push(px,py);
  }
  poly(edge,claret);
  poly(inside,root);
  oval(x,y,rx*.81,ry*.72,black);
  // A curling green rim along the back of each sticky spoon.
  const lip=edge.slice(0,24);
  for(let j=1;j<lip.length;j+=2) lip[j]+=1.15;
  stroke(lip,2.5,green);
  stroke(lip.slice(2,14),1.05,lime);
  for(let j=0;j<ribs.length;j+=2) {
    const X=ribs[j], Y=ribs[j+1];
    line(X,Y,x+.74*(X-x),y+.71*(Y-y),.9,flame,.57);
  }
  // The tips of the two very long hairs while at rest.
  for(let i=0;i<2;i++) {
    const sign=i===0?-1:1, offset=sign*(10.6+open);
    const size=lower ? (i ? 1.09 : .9) : (i ? .93 : 1.08);
    tendril(i===0?Math.floor(value/10):value%10,x+offset,y+tilt*offset,
      x+sign*(3.6+4*open),y-dir*(3.8+3*open),size,tilt,open,lower,t,i+phase);
  }
}

function stalks(t,reach,upper) {
  const dx=2.4*sin(t*.91);
  const stem=curve(18,130,[-1,98,4+dx,60,9+dx,52],[15,43,13,47,25,40+upper*14]);
  stroke(stem,5,moss); stroke(stem,2.6,green);
  stroke(curve(19,130,[21,115,23,108,35,104-18*reach]),5.5,green);
  for(let j=0;j<4;++j) {
    const x=5+j*8;
    const X=x+(j===0?-7:7)+2*sin(t*1.7+j);
    poly(curve(x,129,[x-4,122,X,116+j,X,111+3*j],[X+2,120,x+9,123,x+4,130]),j%2?moss:green);
  }
  for(let i=0;i<12;i++) {
    const x=hash(i,12)*62+1.5*sin(t*.74+i*3), y=130-135*fract(.033*t+hash(i,3));
    oval(x,y,.93,.93,i%2?lime:blue,.34+.23*cos(i+3*t));
  }
}

// Long striped abdomen, wings with a fast upstroke and short folded feet.
function fly(t,tau,show,midnight) {
  const lunge=pulse(-1.22,-.14,.67,tau), flee=pulse(0,.43,2,tau);
  const x=31+8*cos(2*t)*(1-lunge)+3*sin(3.1*t)+13*flee;
  const y=64+2.4*sin(3.2*t)+lunge*(show?0:8)-4.3*flee;
  const flap=sin(t*42), panic=show?pulse(-.47,.02,.51,tau):0;
  const blink=1-.91*pulse(0,.08,.21,3.8*fract((t+.5)/3.8));
  for(const dir of [-1,1]) {
    const X=x+dir*(7+3*flap), Y=y-7+2.4*flap-3*panic;
    line(x,y,X,Y,5.9,lilac,.9);
    line(x,y,X+dir*1.55,Y-1,1.25,glass);
  }
  oval(x,y+1,8.2,6.2,black);
  oval(x-2,y+1,5.4,4.2,velvet);
  line(x-5,y-1,x-6,y+2.5,1.9,day); line(x-2,y,x-2,y+4.4,2,day);
  for(let i=0;i<3;i++) {
    line(x+i*2-3,y+4,x+i*3-4+sin(t*19+i),y+6.5+cos(t*15+i),1,tip);
  }
  for(let j=0;j<2;j++) {
    const X=x+.2+4.6*j, Y=y-1.2-.76*j, r=3.68+.55*panic;
    oval(X,Y,r+.97,r+.97,black); oval(X,Y,r,r*blink,lime);
    oval(X+1,Y+.65+.73*sin(t*3),r*.62,r*.69*blink,black);
    if(blink>.4) oval(X+.3,Y-.73,.85,.84,white);
  }
  if (show) for(let j=0;j<(midnight?45:27);j++) {
    const q=(tau+.07-.13*hash(j,11))/(.8+hash(j,8)*.48);
    if(q<=0||q>=1) continue;
    const r=8+q*57, angle=j*2.4;
    const X=32+cos(angle)*r, Y=63+sin(angle)*r+25*q*q;
    drop(X,Y,(1-q)*2.7,j%2?blue:midnight?lilac:day,white);
  }
}

export default {
  name:'Sundew',
  blurb:'Amber and blue beads of nectar curl around a fly. The lower sundew lunges every minute, and both leaves snap together on the hour.',
  // A close opal sheet links each strand of beads while preserving the pinprick reflections.
  layouts:['hub-tall'], look:{look:'opal',gap:0.3}, fps:60, brightness:.48, dither:true,
  frame(ctx) {
    const {t,date}=ctx, h=date.getHours(), m=date.getMinutes(), s=secOf(date);
    const tau=s>30?s-60:s, show=m===(tau<0?59:0);
    const lunge=pulse(-.92,-.04,.81,tau), recoil=pulse(.76,1,1.53,tau);
    const reach=lunge-.12*recoil;
    rgb.fill(0);
    stalks(t,reach,show?reach:0);
    leaf(h,false,t,tau,show,show?reach:0);
    leaf(m,true,t,tau,true,reach);
    fly(t,tau,show,show && h===(tau<0?23:0));
    finish(ctx,.66);
  }
};
