// Bellstrike. Look up into a swinging bell from the roofs of a hill town.
// The minute is cast onto its flaring waist. The hour lives in the lancets
// of the tower beyond it. At full swing you see right into the open mouth.
import { Gfx, progress, ease, orbit } from '../js/kit.js';

const { cos, sin, sqrt, abs, PI, round } = Math;

// Blackletter figures cut with a lozenge punch, 14 by 22 foundry units.
// Closed contours after the first are the counters.
const punches = [
  [[0,5, 8,0, 14,4, 14,17, 6,22, 0,18],
   [4,4, 10,7, 10,18, 4,15]],
  [[1,5, 8,0, 10,2, 10,17, 13,19, 8,22, 3,19, 6,17, 6,5, 3,7]],
  [[0,6, 7,0, 14,3, 14,9, 5,16, 11,17, 14,15, 14,18, 10,22, 3,20, 0,22, 0,17, 10,8, 10,6, 5,4, 2,8]],
  [[0,5, 6,0, 12,2, 14,1, 14,4, 8,10, 14,12, 14,17, 7,22, 0,19, 3,16, 10,19, 10,14, 4,12, 4,10, 9,6, 4,4, 1,7]],
  [[8,0, 12,2, 12,12, 14,12, 14,15, 12,16, 12,20, 8,22, 8,16, 0,16, 0,12],
   [3,12, 8,12, 8,5]],
  [[1,2, 5,0, 11,1, 14,0, 12,5, 5,4, 4,10, 9,7, 14,10, 14,17, 7,22, 0,19, 3,16, 10,19, 10,13, 6,11, 0,14]],
  [[0,8, 9,0, 14,2, 11,6, 7,4, 4,7, 4,11, 9,7, 14,10, 14,18, 7,22, 0,18],
   [4,12, 4,16, 10,19, 10,13, 7,11]],
  [[0,6, 0,2, 4,0, 11,1, 14,0, 14,4, 8,16, 8,20, 4,22, 3,19, 11,5, 4,4, 2,7]],
  [[1,4, 8,0, 14,4, 14,8, 10,11, 14,13, 14,18, 7,22, 0,18, 0,14, 4,11, 1,9],
   [5,3, 5,7, 9,9, 10,9, 10,6], [4,13, 4,16, 10,19, 10,15, 6,12]],
  [[0,4, 7,0, 14,4, 14,14, 5,22, 0,20, 3,16, 7,18, 10,15, 10,11, 5,15, 0,12],
   [4,3, 4,9, 7,11, 10,10, 10,6]],
].map(paths => {
  const die = new Gfx(56,88);
  paths.forEach((path, i) => die.fillPolygon(
    Array.from({length:path.length/2}, (_,j) => [path[2*j]*4,path[2*j+1]*4]), i ? 0 : 1));
  return die;
});

function foundry(d, u, v) {
  return punches[d].get(u*4, v*4);
}

// Sections of the bronze, from crown to lip. Slice parallel to the plane
// of the swing. Each section intersects a slice at two points ±z. Their
// heights after pitching the bell are h cos(a) ∓ z sin(a). Paint towards
// the mouth so the nearer metal hides both the shoulder and the lettering.
const profile = [[0,5],[3,6],[4,12],[6,18],[9,21],[12,22],[23,23],[30,25],
  [34,27],[36,29],[39,34],[42,34],[43,33]];
const bell = new Gfx(72,100);
const near = new Int16Array(72), far = new Int16Array(72);
function toll(g, mm, x, y, roll, pitch, clapper, glint) {
  const ca = cos(pitch), sa = sin(pitch);
  const B = bell.clear();
  const Y = 36;
  for (let u = -34; u <= 34; ++u) {
    const column = 36+u, w = abs(u);
    let top = 999;
    for (let i = 1; i < profile.length; i++) {
      const [h,r] = profile[i], [ph,pr] = profile[i-1];
      if (w>r) continue;
      const h0 = w>pr ? ph+(h-ph)*(w-pr)/(r-pr) : ph;
      const z0 = sqrt(Math.max(0,pr*pr-u*u)), z = sqrt(r*r-u*u);
      const t = h0*ca-z0*sa+Y, b = h*ca-z*sa+Y;
      top = Math.min(t,b,top);
      for(let j=round(t); j<round(b); j++) {
        const h1 = h0+(h-h0)*(j+.5-t)/(b-t);
        const rad = pr+(r-pr)*(h1-ph)/(h-ph), side = u/rad;
        let on = h1<2 || (h1>8 && h1<9.2) || (h1>35 && h1<36.4) ||
          h1>39 || side>.928 || side<-.95 ||
          (side<-.84+glint && side>-.93+glint) ||
          (h1<7 && side<.16) || (h1>37 && side<-.46);
        if (h1>=12 && h1<33) {
          const arc = 20*Math.asin(Math.max(-1,Math.min(1,side)));
          on ||= foundry(mm[arc<0?0:1],arc+(arc<0?16:-2),(h1-12)*22/21);
        }
        B.pixel(column,j,on);
      }
    }
    near[column]=round(top);
    far[column]=round(Y+43*ca+sqrt(34*34-u*u)*sa);
    B.pixel(column, near[column]);
  }
  const ey = Y+43*ca;
  // View through the mouth to the inside of the sound bow.
  B.fillEllipse(36,ey,34,Math.max(sa*34,1));
  B.fillEllipse(36,ey,31,Math.max(.3,sa*34-1.25),0);
  B.fillEllipse(36,ey,26,sa*25);
  B.fillEllipse(36,ey,24.5,Math.max(.2,sa*25-1.15),0);
  const bx = 36+clapper, by = Y+49*ca+sa*5-.05*abs(clapper);
  B.thickLine(36,ey-sa*24,bx,by,4,0);
  B.thickLine(36,ey-sa*24,bx,by,2.1);
  B.fillCircle(bx,by,6.5,0).fillCircle(bx,by,5).fillCircle(bx+1,by+1,3,0);
  B.fillCircle(bx+2,by+1,1.3);

  const c=cos(roll), s=sin(roll);
  for (let j=0;j<64;j++) {
    let a = 36-x*c+(j-y)*s, b=Y+x*s+(j-y)*c;
    for(let i=0;i<128;i++,a+=c,b-=s) {
      const u=round(a), v=round(b);
      if (B.get(u,v)) g.pixel(i,j);
      else if (u>=2 && u<=70 && v>=near[u] && v<=far[u]) g.pixel(i,j,0);
    }
  }
}

// Two glazed lancets, with a descending pair of leaded shutters.
function church(g, hh, cx, cy, lift) {
  const x=round(cx), y=round(cy);
  for(let side of [-1,1]) {
    const dx=x+side*18;
    g.line(x,y-26,dx,y-10).line(dx,y-10,dx,y+26);
    g.line(dx+side*3,y-7,x,y-21);
    g.line(dx+side*3,y-8,dx+side*3,y+22);
    g.line(dx+side*5,y-7,dx+side*5,y-14);
    g.line(dx+side*4,y-10,dx+side*6,y-10);
    g.line(dx+side*5,y-7,dx+side,y-7);
    g.line(dx+side*3,y+16,dx+side*9,y+22);
    g.line(dx+side*9,y+22,dx+side*9,y+30);
    const px=x+side*8;
    g.line(px-7,y-7,px,y-14).line(px,y-14,px+7,y-7);
    const gate = round(20*lift);
    for (let j=0;j<20;j++) {
      if (j < gate) {
        if(j%3==0) g.hline(px-5,y-7+j,11);
      } else {
        for(let i=-6;i<=6;i++)
          if(foundry(hh[side<0?0:1],7+1.09*i,(j+.5)*1.1)) g.pixel(px+i,y-7+j);
      }
    }
  }
  g.vline(x,y-31,9).hline(x-2,y-29,5);
  g.hline(x-20,y+14,41).hline(x-20,y+16,41);
  for(let i=-1;i<=1;i++){
    const xx=x+i*10;
    g.line(xx-3,y+29,xx-3,y+21).line(xx-3,y+21,xx,y+18);
    g.line(xx,y+18,xx+3,y+21).line(xx+3,y+21,xx+3,y+29);
  }
}

export default {
  name: 'Bellstrike',
  blurb: 'The hour shines through a belfry. A swinging bronze bell lifts its skirt to the sky and rolls back with the next minute cast into its waist.',
  module: '096-128x64', colour: 'yellow', bus: 'spi10', fps: 60,

  frame(g,{date,fields:f,oled,night}) {
    const t = f.sec, d=t>30 ? t-60:t;
    const hour = d<0 ? f.m===59:f.m===0;
    const midnight=hour && f.h===(d<0?23:0);
    const [ox,oy]=orbit(date,3,2);
    const swing=ease.inOutQuad(progress(abs(d),hour ? .95 : .81,.04));
    const ring=hour ? ease.inOutQuad(progress(abs(d),.65,.04)):0;
    const tail=hour? 4:2;
    const peal = d<=0 ? 0 : sin(8*d)*Math.pow(1-progress(d,0,tail),2);

    church(g,f.hh,26+ox,34+oy,ring);
    // Against the sky, rooks rising from the battlements.
    for(let i=0;i<4;i++) {
      const u=(t/10+i*.25+1)%1;
      const x = 44+92*u;
      const y = 7+sin(i*3+4*u)*4+i%3*3;
      const a=round(2*sin(21*t+4*i));
      g.line(x-3,y-a,x,y+1).line(x,y+1,x+3,y-a);
    }
    if (hour && d>-.4 && d<4) {
      // The first stroke flushes birds off the roof.
      for(let i=0;i<(midnight?12:6);i++) {
        const u=(d+.4-i*.185)/2.1;
        if (u<0||u>=1) continue;
        const x=27+ox+u*116, y=14+oy-7*sin(u*PI*2)+9*sin(i*7)*u;
        const a=round(3*sin(13*u+i));
        g.line(x-4,y-a,x,y+1).line(x,y+1,x+4,y-a);
      }
    }
    const m=PI*t;
    const x=87+ox+2*sin(.2*m), y=7+oy+23*swing+sin(.4*m);
    g.vline(round(x)-2,0,round(y)+2).vline(round(x)+2,0,round(y)+2);
    g.fillRoundRect(x-9,y-1,18,4,1);

    const pitch=.18+.065*cos(m)+(PI*.5-.245)*swing;
    const roll=sin(m)*.104+.27*peal+.1*sin(2*m)*swing;
    const clapper=6*sin(m-.6)+(midnight?25:22)*swing*cos(d*6)+12*peal;
    toll(g,f.mm,x,y,roll,pitch,clapper,.024*sin(m));

    g.clip(45+ox,0,88,64);
    for (let n=0;n<(midnight?6:hour?4:1);n++) {
      const k = (d-.48*n)/.76;
      if(k<0||k>1) continue;
      for(const a of [-1,1]) {
        const b = a*PI/2;
        const r=35+20*k, span=.58*(1-k);
        for(let v=b-span;v<=b+span;v+=.016) {
          const px=x+sin(v)*r, py=31-cos(v)*r;
          g.line(px,py,px+sin(v),py-cos(v));
        }
      }
    }
    g.unclip();
    oled.contrast(164-136*night);
  }
};
