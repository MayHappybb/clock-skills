// An alpine travel poster. The hour is cut out of the sun (moon after
// dusk), the minute is the number on the gondola. We follow its carriage,
// so the cable hardly moves and the near cedars race past us. At the
// change the cabin swivels edge-on before showing the number on its back.
// Two warm inks for the machine and the sun, blue-green for the mountains.
import { Gfx, from565, TAU, sin, cos, rand, mix, lerp, progress, ease } from '../js/kit.js';

const snow = 0xfff1ce, metal = 0x152940, AA = { aa: true };

// Condensed sign painter’s figures. Inset counters share their cut corners.
const type = [
  [[3,0, 11,0, 14,3, 14,19, 11,22, 3,22, 0,19, 0,3], [5,4, 9,4, 10,5, 10,17, 9,18, 5,18, 4,17, 4,5]],
  [[1,4, 6,0, 10,0, 10,18, 14,18, 14,22, 1,22, 1,18, 5,18, 5,6, 1,9]],
  [[0,7, 0,3, 3,0, 11,0, 14,3, 14,9, 5,18, 14,18, 14,22, 0,22, 0,17, 10,7, 10,5, 9,4, 5,4, 4,5, 4,7]],
  [[0,6, 0,3, 3,0, 11,0, 14,3, 14,9, 12,11, 14,13, 14,19, 11,22, 3,22, 0,19, 0,16, 4,16, 4,17, 5,18, 9,18, 10,17, 10,14, 9,13, 5,13, 5,9, 9,9, 10,8, 10,5, 9,4, 5,4, 4,5, 4,6]],
  [[7,0, 12,0, 5,13, 9,13, 9,9, 13,9, 13,13, 15,13, 15,17, 13,17, 13,22, 9,22, 9,17, 0,17, 0,13]],
  [[0,0, 14,0, 14,4, 4,4, 4,8, 11,8, 14,11, 14,19, 11,22, 3,22, 0,19, 0,16, 4,16, 4,17, 5,18, 9,18, 10,17, 10,13, 9,12, 0,12]],
  [[7,0, 12,0, 5,9, 11,9, 14,12, 14,19, 11,22, 3,22, 0,19, 0,9],[5,13, 9,13, 10,14, 10,17, 9,18, 5,18, 4,17, 4,14]],
  [[0,0, 14,0, 14,5, 7,22, 2,22, 10,4, 4,4, 4,7, 0,7]],
  [[3,0, 11,0, 14,3, 14,9, 12,11, 14,13, 14,19, 11,22, 3,22, 0,19, 0,13, 2,11, 0,9, 0,3],[5,4, 9,4, 10,5, 10,8, 9,9, 5,9, 4,8, 4,5],[5,13, 9,13, 10,14, 10,17, 9,18, 5,18, 4,17, 4,14]],
  [[7,22, 2,22, 9,13, 3,13, 0,10, 0,3, 3,0, 11,0, 14,3, 14,13],[5,4, 9,4, 10,5, 10,8, 9,9, 5,9, 4,8, 4,5]],
];
function pair(g, str, cx, cy, sx, c, bg) {
  for (let i = 0; i < 2; ++i) {
    type[str[i]].forEach((path, j) => {
      const p = [];
      for (let k = 0; k < path.length; k += 2)
        p.push([cx + (path[k] + 17 * i - 15.5) * sx, cy - 11 + path[k + 1]]);
      g.fillPolygon(p, j ? bg : c, AA);
    });
  }
}

// Not a wireframe mountain: a stair-step of blue shadow carves into
// each cap, running over the contour like a slightly misregistered print.
function mountain(g, x, y, w, left, right, cap, cold) {
  const p = (pts, c) => g.fillPolygon(pts.map(([u, v]) => [x + u * w, y + v * w]), c);
  p([[-1,1],[0,0],[.92,1]], left);
  p([[0,0],[.27,.23],[.3,.3],[.43,.36],[1.02,1],[-.23,1],[.07,.48],[-.025,.44],[.05,.27]], right);
  p([[0,0],[-.48,.48],[-.23,.32],[-.28,.47],[-.12,.34],[-.16,.54],[.05,.27]], cap);
  p([[0,0],[.27,.23],[.3,.3],[.43,.36],[.58,.54],[.24,.36],[.29,.49],[.05,.27]], cold);
  p([[-.21,.51],[-.26,.65],[-.47,.85]], cap);
  p([[.15,.44],[.52,.86],[.38,.65]], left);
}

// Flatten the three overlapping ridges into keyed horizontal spans once.
// In firmware the spans live in flash and only the seven inks change.
const ridges = (() => {
  const map = new Gfx(160, 66), runs = [];
  const [a,b,c,d,e,f,h] = [1,2,3,4,5,6,7].map(from565);
  mountain(map,137,19,68, a,b,c,d);
  mountain(map,75,13,72, a,e,c,f);
  mountain(map,3,43,55, b,h,c,a);
  for (let y = 0; y < map.height; ++y) {
    for (let x = 0; x < 160;) {
      const i = x, ink = map.buf[160*y+x];
      while (x < 160 && map.buf[160*y+x] === ink) x++;
      if (ink) runs.push([i,y,x-i,ink]);
    }
  }
  return runs;
})();

function trees(g, t, speed, baseline, step, h, c) {
  // Scale by depth. The seeded skyline cycles without a seam at midnight.
  const d = t * speed;
  const start = Math.floor(d / step);
  for (let n = start - 1; n < start + 160 / step + 2; n++) {
    const x = n * step - d;
    const top = baseline - h * (.3 + .7 * rand(n & 63, step));
    const w = step * .78;
    const y = lerp(top, baseline, .62);
    g.fillPolygon([[x, top],[x+w*.67, y],[x+w*.32, y-1],[x+w,baseline],[x-w,baseline],[x-w*.3,y-1],[x-w*.65,y]], c);
  }
}

function cabin(g, x, y, t, twist) {
  // Only the marked side counts as a clock. Its projected width tends to
  // zero, but the end window and the skis are still visible at the turn.
  const u = cos(twist), v = sin(twist), a = 23 * u, b = 9 * v;
  const left = x - a + b, right = x + a + b;
  const red = 0xe73922, shade = 0x99232b;
  const pane = 0x213f58;
  g.fillRoundRect(x-a-b-1,y-1,2*(a+b)+2,41,4,metal);
  g.fillRoundRect(x-a-b,y,2*(a+b),39,3,shade);
  if (b > 1.2) {
    g.fillRect(x-a-b+1,y+3,2*b-2,19,pane);
    g.fillRect(x-a-b+1,y+3,2*b-2,6,0x6f9fa9);
    g.fillRect(x-a-b+1,y+25,2*b-1,2,0xf59456);
    g.fillRect(x-a-b+1,y+30,2*b-1,1,0xf59456);
  }
  if (a > .5) {
    const w = 2*a;
    g.fillRoundRect(left,y,w,38,2,red);
    g.fillRect(left+u*2,y+2,w-4*u,8,pane);
    for (let i = 0; i < 3; i++) {
      const l = left+(2+14*i)*u;
      const r = l+13*u;
      g.fillPolygon([[l,y+2],[r,y+2],[r,y+4],[l,y+8]], 0x8bbcbe);
      g.vline(l,y+2,8,metal);
      g.fillCircle(r-5*u,y+7,1.8*u,metal);
      g.hline(r-7*u,y+9,5*u,metal);
      if (i !== 1) g.hline(r-7*u,y+5,3*u,0xffd881);
    }
    g.fillRect(left,y+10,w,1,snow);
    g.fillRect(left,y+36,w,1,0xfda94e);
    pair(g, t, x+b, y+23.5, 1.04*u, 0xfff8d4, red);
  }
  // Roof, undercarriage and a pair of skis lashed to the side.
  g.fillRect(x-a-b-1,y-2,2*(a+b)+2,2,metal);
  g.fillRect(x-a-b+2,y-3,2*(a+b)-4,1,snow);
  g.fillRect(x-a-b+4,y+39,2*(a+b)-8,2,metal);
  for (const i of [2,5]) {
    const xx = right+i;
    g.line(xx-4,y+42,xx+1,y+7,metal).line(xx-3,y+42,xx+2,y+7,0xffb834);
    g.line(xx+2,y+7,xx+4,y+5,0xffb834);
  }
  g.fillRect(right-1,y+29,6,2,metal);
}

export default {
  name: 'Summit Express',
  blurb: 'Read the hour in the sun or moon and the minutes on the red gondola. The car turns to show its other side as the minute changes.',
  fps: 60,
  frame(g, { fields: f, night, lcd }) {
    lcd.backlight(1 - .7 * night);
    const t = f.h * 3600 + f.m * 60 + f.sec;
    const sun = -cos(TAU*t / 86400);
    const day = progress(sun, -.23, .36), dusk = 1 - progress(Math.abs(sun), .03, .48);
    const sky = (n,d,r) => mix(mix(n,d,day),r,dusk);
    const cap = sky(0x829ebe, 0xfff2d3, 0xffc283);
    const far = sky(0x304369, 0x8fc7ce, 0xc27472);
    g.gradient(0,0,160,67,[sky(0x101630,0x0b8caa,0x574281),sky(0x385580,0xb3e9da,0xffac6e)]);
    if (day < .9) for (let i = 0; i < 34; i++)
      g.pixel(160*rand(i,4),38*rand(i,10),snow,{a:(1-day)*(.58+.4*sin(t*2+i))});
    for (let i = 0; i < 6; i++) {
      const x = (t*(1 + (i%3)*.5)+47*i)%210 - 42, y = 8+7*i;
      g.fillRoundRect(x,y,26,1.8,1,cap,{a:.32}).hline(x+10,y+3,28,cap,{a:.25});
    }
    const delta = f.m === 59 ? f.sec-60 : f.m === 0 ? f.sec : 60;
    const cy = 27 + 58 * ease.inOutQuad(1-progress(Math.abs(delta),.13,1.9));
    const gold = sky(0xffedb5,0xf65525,0xffdf70);
    g.fillCircle(34,cy,24,gold,AA);
    // Keep the ink dark while the disc warms through sunrise and sunset.
    pair(g,f.hh,34,cy,1,0x10182b,gold);

    const ink = [0, far, mix(far,metal,.2), cap, mix(cap,far,.4),
      mix(far,metal,.42), mix(cap,far,.68), mix(far,metal,.54)];
    for (const [x,y,w,k] of ridges) g.hline(x,y,w,ink[k]);
    g.fillRect(0,66,160,14,far);
    trees(g,t,3,70,5,15,mix(far,metal,.61));
    g.fillRect(0,70,160,10,mix(far,metal,.61));

    // A smaller counter-running cabin on the distant cable.
    g.line(0,65,160,30,metal,{a:.56});
    const xx = (t * 4)%180-10, yy = Math.round(65 - xx*35/160);
    g.vline(xx,yy,4,metal).fillRect(xx-4,yy+4,9,7,metal);
    g.fillRect(xx-3,yy+5,7,2,cap).fillRect(xx-3,yy+8,7,2,0xb0362e);
    g.line(0,3,160,14,metal).line(0,0,160,11,metal);
    const x = 116+9*sin(t*TAU/60)+1.2*sin(t*TAU/5);
    const y = Math.round(3 + x*11/160);
    g.line(x-7,y-2,x+7,y-1,metal).line(x-7,y-1,x+7,y,metal);
    for (const i of [-5,5]) g.fillCircle(x+i,y-1+i*.07,1.9,metal);
    const bob = .7*sin(t*TAU/3);
    g.line(x,y,x-4,y+6+bob,metal).line(x+1,y,x-3,y+6+bob,metal);
    g.line(x-4,y+6+bob,x,y+10+bob,metal).line(x-3,y+6+bob,x+1,y+10+bob,metal);
    const twist = lerp(.18+.08*sin(t*TAU/5), Math.PI/2,
      ease.inOutQuad(1-progress(Math.min(f.sec,60-f.sec),.055,1.22)));
    cabin(g,x,y+11+bob,f.mm,twist);
    trees(g,t,12,81,9,17,metal);
  },
};
