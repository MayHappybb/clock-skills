// The two wide panels are the camera and a little square of instant film.
// The lens closes its iris on the hour. Every minute the film draws back
// behind the case, then reveals an exposure of a different mountain range.
// A very close opal film joins the circular engravings and the print.
import { canvas, palette, clock } from './_lightbox.js';
import { TAU, fract, hash, mix, smoothstep as s } from '../js/kit.js';
const { sin, cos, abs, floor, sqrt, PI }=Math;
const [ink,shadow,body,trim,edge,glass,band,cyan,teal,blue,amber,coral,light,dawn,wine,mid,pink] =
  palette('06091b','402a48','fbdeb2','bb7e5a','fff2cf','20344c','4d5a79',
          '92fff3','168e9e','296acf','ffbd47','f6493f','fff9ea','ff9b63','872f47','5244a3','eb5f85');

// A narrow industrial alphabet engraved in the focus ring. Film uses the
// same die with a fatter stroke and the corners printed solid.
const type = [
  [[2,0,6,0,8,2,8,12,6,14,2,14,0,12,0,2,2,0]],
  [[1,3,4.5,0,4.5,14],[1,14,8,14]],
  [[0,2,2,0,6,0,8,2,8,5,0,12,0,14,8,14]],
  [[0,1,2,0,6,0,8,2,8,5,6,7,3,7,6,7,8,9,8,12,6,14,1,14,0,13]],
  [[6,14,6,0,0,9,0,10,8.7,10]],
  [[8,0,0,0,0,6,6,6,8,8,8,12,6,14,1,14,0,13]],
  [[8,1,6,0,3,0,0,4,0,12,2,14,6,14,8,12,8,8,6,6,3,6,0,8]],
  [[0,2,0,0,8,0,8,2,4.5,10,4.5,14]],
  [[2,7,0,5,0,2,2,0,6,0,8,2,8,5,6,7,2,7,0,9,0,12,2,14,6,14,8,12,8,9,6,7]],
  [[0,13,2,14,5,14,8,10,8,2,6,0,2,0,0,2,0,6,2,8,5,8,8,6]]
];
function pair(g,n,x,y,k,weight,c) {
  for(let j=0;j<2;j++) for(const part of type[j?n%10:floor(n/10)]) {
    const ox=x+(j-.5)*12.9*k;
    g.path(part.map((v,i)=>i%2 ? y+k*(v-7) : ox+k*(v-4)),weight,c);
  }
}

function exposure(g,time,min,hour,phase) {
  // A fresh emulsion goes from pale lavender to black, then warms up. The
  // third layer of peaks is the last to develop. No stale digits are kept.
  const retract=phase<0 ? s(-.72,0,phase) : s(.76,.035,phase);
  const e=phase<0?1:s(.27,1.42,phase);
  const ox=73-retract*59, oy=1.6+.72*sin(.74*time)+8*retract;
  const sunset = hour%2===0;
  const top=mix(shadow,sunset?wine:mid,e*.54), low=mix(blue,sunset?dawn:pink,e*.87);
  g.rect(ox,oy,51,60,edge);
  g.rect(ox+1,oy+59,49,1,trim);
  for(let j=0;j<46;j++) g.rect(ox+2,oy+2+j,47,1,mix(top,low,j/46));
  g.dot(ox+35,oy+33,6.9,amber,e);
  g.dot(ox+34.3,oy+32.5,5.65,body,e);
  for(let j=0;j<7;j++) {
    const x=ox+4+41*hash(j,4),y=oy+4+18*hash(j,8);
    g.dot(x,y,.62,edge,.65+.29*sin(j+time));
  }
  // Each minute changes the horizon. A pair of birds glides along it.
  for(let i=0;i<47;i++) {
    const x=ox+2+i;
    const a=32 + 4*sin(i*.18+min*1.2)+2.4*cos(.3*i+min)+.65*hash(i,min);
    const b=38 + 4*sin(i*.116-min)+.62*hash(i);
    const d=43 + 2.3*cos(i*.147+min*3)-.54*hash(i);
    g.rect(x,oy+a,1,48-a,mid,e);
    g.rect(x,oy+b,1,48-b,glass,e);
    g.rect(x,oy+d,1,48-d,ink,e);
    if(i%5===0 && i>1 && i<42) {
      const peak=oy+d-1.3-5*hash(i,min+2);
      g.shape([x-2.3,oy+d+1,x,peak,x+2.3,oy+d+1],ink,e);
    }
  }
  for(let j=0;j<2;j++) {
    const x=ox+19+6*j+10*sin(time*.59), y=oy+26.1+2.8*j+.87*cos(time*2+j);
    const flap=sin(time*3+j);
    g.path([x-2.5,y-flap,x,y+1,x+2.5,y-flap],.9,ink,e);
  }
  pair(g,min,ox+25.2,oy+15.7,1.24,5.7,shadow);
  pair(g,min,ox+25.2,oy+15,1.24,3.8,light);
  if(e<1) g.rect(ox+2,oy+2,47,46,body,(1-e)*.65);
  // A little red sun date-stamp and a thin ink flourish on the white lip.
  g.dot(ox+42,oy+54,3,coral);
  g.path([ox+7,oy+54,ox+11,oy+52,ox+9,oy+55,ox+15,oy+53,ox+16,oy+55,ox+22,oy+53,ox+29,oy+54],1.1,wine);
}
function lens(g,h,t,sec,p) {
  const x=36,y=35;
  const shutter=s(.86,.03,abs(p));
  const theta=TAU*sec/60;
  g.dot(x,y+1,24,trim);
  g.dot(x,y,23.5,ink);
  g.dot(x,y,22,band);
  for(let i=0;i<60;i++) {
    const a=TAU*i/60-PI/2;
    const f=i%5===0;
    g.line(x+cos(a)*22,y+sin(a)*22,x+cos(a)*(f?19.8:21),y+sin(a)*(f?19.8:21),f?1.35:.75,f?body:glass);
  }
  g.dot(x+sin(theta)*21,y-cos(theta)*21,1.74,coral);
  g.dot(x,y,19,glass);
  g.dot(x,y,17.8,teal);
  g.dot(x,y,16.7,ink);
  g.oval(x-3+3*sin(t*.76),y-11,6,1.3,blue,.72,-.3);
  g.oval(x+1-3*sin(t*.76),y+12.4,5,.83,teal,.87,-.26);
  pair(g,h,x,y,1.04,2.8,cyan);
  if(shutter>0) {
    // Eight sliding iris blades. The central aperture is a shrinking octagon.
    for(let j=-17;j<=17;j++) for(let i=-17;i<=17;i++) {
      const rr=i*i+j*j;
      if(rr>17*17) continue;
      const a=Math.atan2(j,i)+shutter*1.47;
      const u=fract(a*8/TAU);
      const r=sqrt(rr), distance=r*cos((u-.5)*PI/4);
      const f=s(1.1,0,18-shutter*19-distance);
      if(f>0) {
        g.pixel(x+i,y+j,glass,f);
        g.pixel(x+i,y+j,band,f*(.11+.77*u));
      }
    }
  }
}

export default {
  name:'Afterimage',
  blurb:'The lens keeps the hour. Every minute a new mountain range develops beneath the numbers on a little instant print. Once an hour the iris closes for a fresh roll.',
  layouts:['hub-x2'],look:{look:'opal',gap:.48},brightness:.49,fps:60,dither:true,
  frame(ctx) {
    const g=canvas(ctx), {h,m,s:sec,t,phase,hour}=clock(ctx);
    exposure(g,t,m,h,phase);
    // Moulded cream camera, leatherette trim, shutter plunger, viewfinder.
    g.rect(10,8+s(.5,.02,abs(phase))*3,11,6,coral);
    g.rect(9,11,13,3,wine);
    g.rect(24,5,28,11,body);
    g.rect(29,6,18,6,shadow);
    g.rect(31,7,14,3,teal);
    g.rect(32,7,4,1.4,cyan);
    g.rect(54,8,11,6,band);
    g.rect(3,14,66,42,body);
    g.rect(5,12,62,47,body);
    g.rect(5,56,62,3,trim);
    g.rect(3,29,66,22,shadow);
    for(let i=0;i<4;i++) g.rect(53,29+3.4*i,16,3.4,[coral,amber,teal,blue][i]);
    g.rect(54,15,11,7,glass);
    g.rect(55,16,9,5,light);
    for(let j=0;j<3;j++) g.rect(56+j*3,16,1,5,trim);
    g.dot(11,21,4.3,trim); g.dot(11,20,3.75,ink); g.dot(11,20,2.7,coral);
    g.dot(10.4,19.3,1,light);
    g.oval(8,39,2.1,7,ink);
    for(let i=0;i<5;i++) g.rect(6,34+i*2.35,4,1,band);
    lens(g,h,t,sec,hour);
    const strobe=s(.32,.015,abs(phase));
    if(strobe>0) g.shine(59,18,3+8*strobe,light,strobe);
    const glint=TAU*fract(.139*t);
    g.dot(36+22*cos(glint),35+22*sin(glint),1.28,light,.54);
    g.show(.61);
  },
};
