// The base of the cross is a walrus on a drum. Its nose is the single
// point of support for everything in the ring above.
import { smoothstep, TAU } from '../js/kit.js';

const { sin, cos, PI } = Math;
const GOLD=[1,0.48,0.038], LEMON=[1,0.82,0.23], CREAM=[1,0.86,0.58], CHERRY=[0.95,0,0.07];
const CORAL=[1,0.13,0.14], WINE=[0.31,0,0.062], PINK=[1,0.31,0.37], BLACK=[0,0,0], TEAL=[0,0.62,0.53];
const SEA=[0,0.31,0.42], FUR=[0,0.13,0.23], BLUE=[0,0.04,0.105], ICE=[0.46,0.95,1];
const COCOA=[0.28,0.063,0], CARAMEL=[0.69,0.27,0.11], WHITE=[1,1,1];

function eyes(p,x,y,r,dx,dy,closed) {
  const open=1-closed;
  p.oval(x,y,r+1.1,1.8+r*open,BLACK);
  p.oval(x,y,r,0.62+r*open,CREAM);
  p.oval(x+dx,y+dy,r*0.58,(r*0.78)*open+0.01,BLACK,open);
  p.glow(x+dx-0.4,y+dy-1,1.44,1.44,WHITE,1.2*open);
}

export function walrus(p,t,x,tip,gaze,show) {
  // The drum occupies just the foot of the lowest panel.
  p.poly([70,179,121,179,119,191,72,191],WINE);
  for(let j=0;j<6;j++) {
    const a=71+j*8.3;
    p.poly([a,181,a+4.15,190,a+8.3,181],j%2?TEAL:CHERRY);
    p.stroke([a,181,a+4.15,190,a+8.3,181],0.65,GOLD);
  }
  p.line(72,190,119,190,1.16,LEMON);
  p.oval(95.5,179,26.5,3.6,GOLD);
  p.oval(95.5,178,24.4,2.8,WINE);
  p.oval(95.5,168,15.2,12,FUR);
  p.oval(95.5,167,9.7,12.4,SEA);
  // Applause. The tips of the flippers come together under the chin.
  const clap=show*(0.48+0.48*sin(6*PI*t));
  for(const d of [-1,1]) {
    const vx=96+d*(25-20*clap), vy=169+2.8*sin(t*PI*1.5+d)-6*clap;
    p.line(96+d*11,173,vx,vy,4.6,BLUE);
    p.line(96+d*12,172,vx,vy-0.6,3.25,SEA);
    for(let j=0;j<3;j++) p.line(vx,vy,vx+d*(3+j)-d*clap*6,vy-2+j*1.9,1.03,ICE);
  }
  const bob=tip-125;
  p.oval(x,149+bob,23,17.3,BLUE);
  p.oval(x,147+bob,21.4,16.45,FUR);
  p.oval(x,146+bob,18.7,15.45,SEA);
  const blink=1-smoothstep(0.012,0.15,Math.abs((t%4)-1.79));
  for(const d of [-1,1]) {
    eyes(p,x+d*13.7,147+bob,4.37,-d*0.75+gaze*1.05,-1.28,blink);
    p.oval(x+d*15.4,153.4+bob,3.1,1.52,PINK,0.88);
  }
  p.oval(x,147+bob,5,3.5+show*2,BLACK);
  p.oval(x,149+bob,3.5,1.3+show*2,CORAL);
  for (const d of [-1,1]) {
    const my=138.4+bob;
    p.poly([x+d*4,my+3,x+d*9,my+3,x+d*8,my+13,x+d*10,my+17,x+d*6,my+15,x+d*4,my+10],CREAM);
    p.oval(x+d*4.7,my,7.2,6.3,ICE);
    for(let k=0;k<3;k++) {
      const u=x+d*(5.2+k*1.85);
      p.oval(u,my+0.1-k*0.5,0.66,0.66,FUR);
      p.line(x+d*7,my-1-1.5*k,x+d*(21+2*k),my+(k-1.1)*4-3+1.8*cos(PI*t+k),0.59,CREAM);
    }
  }
  p.oval(x,tip+5.2,7.4,5.6,CHERRY);
  p.oval(x-1.9,tip+3,2.8,1.4,CREAM);
  // Satin bow.
  for(const d of [-1,1]) {
    const yy=164+bob;
    p.poly([x,yy,x+d*11,yy-5,x+d*10,yy+6],CHERRY);
    p.line(x+d*8,yy,x+d*5,yy,0.88,GOLD);
  }
  p.oval(x,164+bob,3.1,3.1,LEMON);
}

function wheel(p,x,y,t) {
  const a=(x-96)*0.115;
  p.oval(x,y,9.65,9.65,GOLD);
  p.oval(x,y,7.9,7.9,BLACK);
  for (let j=0;j<7;j++) p.line(x,y,x+7.9*cos(a+j*TAU/7),y+7.9*sin(a+j*TAU/7),0.5,TEAL);
  p.oval(x,y,2.9,2.9,CHERRY);
  p.oval(x,y,1.45,1.45,LEMON);
  p.line(x,y-2,x+1.5*sin(t*PI),y-12,1.16,CREAM);
}

export function mouse(p,t,x,tip,tilt,show,gaze) {
  const y=tip-46, lean=4.8*tilt+sin(t*PI/2)*1.28;
  const cx=x+lean, cy=y+0.4*sin(t*PI*2);
  const rod=tip-30;
  // Curling pink tail. It is tied in a loose knot during the big spin.
  const tx=x+20+2.6*sin(t*PI/2), ty=tip-13+2.9*cos(t*PI/2);
  p.stroke([x+5,tip-23,x+11,tip-16,tx,ty,tx+5,ty-3,tx+4,ty-8,tx,ty-9,tx-2,ty-5,tx+1,ty-4],0.99,PINK);
  wheel(p,x,tip-9.7,t);
  for(const d of [-1,1]) {
    // Little gold boots and white gloves on the balancing pole.
    const toe=tip-11+d*3*sin(t*PI*1.5);
    p.line(x+d*4,tip-24,x+d*8,toe,1.8,COCOA);
    p.line(x+d*7,toe,x+d*11,toe,1.9,GOLD);
    p.line(x+d*5,tip-32,x+d*17,rod+d*tilt*17,2.05,CHERRY);
    p.oval(x+d*17,rod+d*tilt*17,3.1,3,CREAM);
  }
  p.poly([x-6,tip-37,x+6,tip-37,x+9,tip-19,x+1,tip-22,x,tip-25,x-1,tip-22,x-9,tip-19],CHERRY);
  p.poly([x-5,tip-37,x+5,tip-37,x,tip-30],CREAM);
  p.oval(x,tip-28,1.1,1.1,LEMON);
  p.oval(x,tip-25,1.1,1.1,LEMON);
  // Round ears and a heart-shaped mask.
  for (const d of [-1,1]) {
    const ex=cx+d*12.5, ey=cy-7+1.1*sin(t*PI*2+d);
    p.oval(ex,ey,8.3,8.3,COCOA);
    p.oval(ex,ey,6.45,6.45,PINK);
    p.oval(ex-d,ey+0.7,4.2,4.2,CORAL);
  }
  p.oval(cx,cy-0.8,13.6,12,CARAMEL);
  p.oval(cx,cy+4.5,11.8,6.8,CREAM);
  const blink=1-smoothstep(0.015,0.13,Math.abs((t%6)-2.24));
  for (const d of [-1,1]) {
    p.oval(cx+d*5,cy,6.2,8.1,CREAM);
    eyes(p,cx+d*4.8,cy-1.3,2.7,gaze*0.9,0.4-0.94*show,blink);
    p.oval(cx+d*8.6,cy+3.9,1.93,1.2,CORAL);
  }
  p.oval(cx,cy+6,3.66,1.7+0.9*show,BLACK);
  p.oval(cx,cy+4.55,1.36,1.43,WHITE);
  p.oval(cx,cy+2.82,2.76,2.05,COCOA);
  p.glow(cx-0.65,cy+2.3,1,1,WHITE);
  // The hat leaps from his head and descends gently after the catch.
  const hy=cy-10-show*(8+4*sin(t*PI)), hx=cx+show*3*sin(t*PI*2);
  p.poly([hx-7,hy-10,hx+6,hy-12,hx+5,hy,hx-4,hy],BLUE);
  p.stroke([hx-7,hy-10,hx+6,hy-12,hx+5,hy],0.7,GOLD);
  p.line(hx-4,hy-9,hx-3,hy-2,0.7,TEAL);
  p.line(hx-5,hy-2,hx+5,hy-3,1.1,CHERRY);
  p.line(hx-8,hy+1,hx+8,hy-1,1.43,BLACK);
  p.line(hx-8,hy,hx+8,hy-2,0.55,GOLD);
}

export function pole(p,x,y,tilt) {
  // The ends of the rod are the two globe trunnions.
  const end=(u)=>y+(u-x)*tilt;
  p.line(32,end(32),159,end(159),2.7,WINE);
  p.line(32,end(32),159,end(159),1.65,GOLD);
  p.line(32,end(32)-0.65,159,end(159)-0.65,0.7,CREAM);
  for (const u of [60,64,127,131]) p.line(u,end(u)-2.2,u,end(u)+2.2,1.1,CORAL);
}
