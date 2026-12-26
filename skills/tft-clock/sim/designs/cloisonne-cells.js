// Glass and brass. Build each fired piece once, from quadratic and cubic
// bends of flattened wire. In firmware these little premultiplied bitmaps
// are flash data. Only the hinges and the passing reflection move.
import { Gfx, TAU, cos, sin, clamp, mix, scale, to565, from565, noise2, polygonDist } from '../js/kit.js';

export const GOLD = 0xffdc8a, SUN = 0xfff8cc, RED = 0xf23725;
const gilt = 0xb7752c, shadow = 0x311c24, cherry = 0x9e112e, coral = 0xff7957;
const midnight = 0x113066, lapis = 0x094fd4, sky = 0x18cde2;
const lagoon = 0x037979, jade = 0x00c495, pine = 0x067556, leaf = 0x93d843;
const white = 0xffefd1;

// A two-number point draws a line. Four and six numbers include handles.
export function path(commands) {
  const points = [commands[0]];
  let [x,y] = commands[0];
  for(let i=1;i<commands.length;i++) {
    const q = commands[i];
    if(q.length===2) points.push(q);
    else for(let step=1;step<=10;step++) {
      const u = step/10, v = 1-u;
      if(q.length===4) points.push([x*v*v+2*u*v*q[0]+u*u*q[2],y*v*v+2*u*v*q[1]+u*u*q[3]]);
      else points.push([x*v*v*v+3*v*v*u*q[0]+3*v*u*u*q[2]+u*u*u*q[4],
                       y*v*v*v+3*v*v*u*q[1]+3*v*u*u*q[3]+u*u*u*q[5]]);
    }
    x=q[q.length-2]; y=q[q.length-1];
  }
  return points;
}

function plate(x,y,w,h) {
  return {x,y,w,h,data:new Uint32Array(w*h)};
}

function dab(tile,x,y,c,a) {
  const k = (y-tile.y)*tile.w + x-tile.x;
  const old = tile.data[k], b=1-a;
  const r = ((old>>16)&255)*b + (c>>16)*a;
  const g = ((old>>8)&255)*b + ((c>>8)&255)*a;
  const blue = (old&255)*b + (c&255)*a;
  tile.data[k] = ((old>>>24)*b+255*a+0.5)<<24 | (r+0.5)<<16 | (g+0.5)<<8 | (blue+0.5)|0;
}

// A rounded meniscus catches a pale glint at the light edge and absorbs
// colour against its brass wall. Each cell has a separate pool of colour.
function cell(tile,pigment,commands,wire=1.1) {
  wire += 0.09;
  const pts = path(commands);
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for (const [x,y] of pts) {
    x0=Math.min(x,x0); x1=Math.max(x,x1);
    y0=Math.min(y,y0); y1=Math.max(y,y1);
  }
  const l = Math.max(tile.x,Math.floor(x0-2)), r=Math.min(tile.x+tile.w,Math.ceil(x1+2));
  const t = Math.max(tile.y,Math.floor(y0-2)), b=Math.min(tile.y+tile.h,Math.ceil(y1+2));
  for(let y=t;y<b;y++) for(let x=l;x<r;x++) {
    const d = polygonDist(x+0.5,y+0.5,pts);
    const a = clamp(0.5+wire*0.5-d,0,1);
    if(!a) continue;
    const u = (x+0.5-x0)/(x1-x0), v = (y+0.5-y0)/(y1-y0);
    const shine = 1 - clamp(Math.abs(v+0.17*u-0.41)*4.4,0,1);
    const curve = 0.62 + 0.51*v + 0.12*u;
    const p = scale(pigment,curve-0.45*clamp(d+2.0,0,1));
    const glass = mix(p,white,(0.64*shine*shine*shine)*(0.35+0.65*clamp(-d,0,1)));
    const tone = 0.57+0.34*cos(5*u+2*v)+0.28*cos(10*v-4*u);
    const edge = mix(gilt,SUN,tone);
    dab(tile,x,y,mix(glass,edge,clamp(0.5+wire*0.5+d,0,1)),a);
  }
}

function circle(tile,x,y,r,c) {
  const pts = [];
  for(let i=0;i<18;i++) pts.push([x+r*cos(i*TAU/18),y+r*sin(i*TAU/18)]);
  cell(tile,c,pts);
}

// A flower head, on its own pin. Curled outer petals and a tight,
// partly overlapping inner whorl, like the head of an open camellia.
function flower(snow) {
  const head = plate(-15,-15,30,30);
  for(let j=0;j<2;j++) {
    for(let i=0;i<5;i++) {
      const a = (i+0.47*j)*TAU/5 + 0.18, c=cos(a), s=sin(a);
      const points = path([[1,0],[8,-9,15,-6,12,0],[15,6,6,8,1,0]]);
      const k = j ? 0.56 : 1;
      let ink = j ? (i%2?coral:RED) : (i%2?cherry:RED);
      if (snow) ink = j ? white : (i%2?0x9ad9ef:0x74aee0);
      cell(head,ink,points.map(([x,y])=>[(x*c-y*s)*k,(x*s+y*c)*k]),j?0.82:1.25);
    }
  }
  circle(head,0,0,3.45,snow?lapis:0xffb623);
  return head;
}
export const camellia = flower(false);
export const winter = flower(true);

// Every long blue flight feather shares a seam with a shorter one.
// The two pieces swing about different sockets behind the shoulder.
export const wing = plate(1,0,46,44);
cell(wing,midnight,[[43,35],[24,29,10,14,3,2],[18,5,44,13,43,35]]);
cell(wing,lapis,[[42,36],[27,35,12,25,5,13],[24,16,39,21,42,36]]);
cell(wing,sky,[[42,37],[29,40,15,35,6,24],[20,30,34,24,42,37]]);
cell(wing,lagoon,[[43,38],[27,47,16,39,11,34],[24,37,31,27,43,38]]);
cell(wing,jade,[[43,37],[32,37,16,15,3,2],[22,11,37,30,43,37]],0.93);
cell(wing,sky,[[43,36],[24,25,18,6,9,4],[26,8,45,22,43,36]],1);
cell(wing,lapis,[[43,36],[30,26,29,17,22,9],[36,14,47,25,43,36]]);
cell(wing,lagoon,[[43,35],[31,38,25,30,20,25],[36,22,39,26,43,35]],1.2);
cell(wing,leaf,[[43,35],[33,40,30,31,28,28],[34,26,41,28,43,35]],1);

export const fan = plate(20,-1,25,39);
cell(fan,midnight,[[42,35],[25,31,29,17,22,1],[37,10,43,19,42,35]]);
cell(fan,sky,[[42,35],[30,28,40,12,34,3],[46,13,43,24,42,35]]);
cell(fan,lagoon,[[41,32],[28,26,29,15,27,8],[39,17,41,22,41,32]],0.85);

export const tail = plate(-1,43,44,37);
cell(tail,lapis,[[39,46],[29,49,15,60,3,77],[19,73,34,64,39,46]]);
cell(tail,sky,[[38,46],[27,45,16,58,1,61],[17,66,33,58,38,46]]);
cell(tail,jade,[[40,49],[34,51,20,69,17,77],[25,75,39,66,40,49]]);
cell(tail,midnight,[[39,47],[30,49,14,65,10,70],[22,62,34,63,39,47]],1);
cell(tail,leaf,[[39,48],[35,49,30,53,26,61],[33,60,38,54,39,48]],0.83);

export const body = plate(23,16,46,42);
cell(body,pine,[[26,55],[31,44,34,36,45,30],[50,24,65,30,61,38],[56,50,42,57,26,55]],1.35);
cell(body,lagoon,[[26,55],[34,49,37,41,40,35],[50,41,46,54,26,55]]);
cell(body,white,[[32,54],[42,48,48,37,45,34],[49,29,60,32,61,36],[58,51,45,56,32,54]]);
cell(body,jade,[[28,50],[35,32,44,33,47,29],[47,43,40,47,28,50]]);
cell(body,leaf,[[30,55],[30,43,42,40,46,36],[42,47,36,52,30,55]],0.9);
cell(body,sky,[[45,31],[44,21,53,17,58,19],[65,20,66,25,66,30],[60,34,51,36,45,31]],1.2);
cell(body,jade,[[46,29],[47,15,65,16,66,29],[58,21,54,26,46,29]],0.86);
cell(body,midnight,[[43,31],[52,27,58,22,66,30],[60,30,57,35,47,35]],0.9);
cell(body,cherry,[[47,35],[53,32,62,34,65,30],[65,35,60,43,53,45],[55,41,50,39,47,35]],1.08);
cell(body,RED,[[51,34],[56,34,61,35,64,31],[62,36,59,40,56,40],[56,37,54,35,51,34]],0.85);
cell(body,white,[[46,28],[49,26,53,26,55,27],[53,30,48,31,46,28]],0.7);
circle(body,58,27.6,3.65,0x071320);
circle(body,58,27.6,2.55,0x051621);

// A curling stem can meet either outside edge of the plate.
export const panel = new Gfx(160,80);
{
  const ground = plate(0,0,160,80);
  for(let y=0;y<80;y++) for(let x=0;x<160;x++) {
    const wash = 0.22+0.18*noise2(x/9,y/9,19) + 0.52*noise2(x/42,y/34,44);
    const c = mix(0x031531,0x09564c,wash);
    ground.data[160*y+x] = 0xff000000|c;
  }
  function transfer() {
    for (let i=0;i<12800;i++) panel.buf[i]=to565(ground.data[i]);
  }
  transfer();
  function scroll(g,pts,dim) {
    const p=path(pts);
    g.stroke(p,2.6,shadow,{aa:true,a:0.5*dim});
    g.stroke(p,1.2,GOLD,{aa:true,a:0.8*dim});
  }
  scroll(panel,[[42,85],[49,62,91,77,85,46],[84,35,80,20,87,13],[96,4,97,-5,92,-12]],1);
  scroll(panel,[[81,39],[107,35,117,45,135,40],[151,34,149,18,163,12]],0.86);
  scroll(panel,[[142,36],[143,44,156,42,156,35],[156,29,148,31,150,35]],0.84);
  scroll(panel,[[77,64],[58,65,64,49,71,52],[76,54,73,60,70,57]],0.79);
  scroll(panel,[[143,85],[163,70,164,59,157,54],[151,48,146,57,153,58]],0.82);
  scroll(panel,[[44,-5],[52,11,66,1,74,8],[83,16,75,22,70,18],[66,14,72,11,73,15]],0.76);
  for(let i=0;i<12800;i++) ground.data[i]=0xff000000|from565(panel.buf[i]);
  cell(ground,pine,[[45,85],[56,68,80,64,91,76],[71,72,70,88,45,85]]);
  cell(ground,jade,[[48,81],[57,75,67,63,84,72],[65,69,56,85,48,81]],0.85);
  cell(ground,pine,[[83,56],[85,62,80,68,77,81],[96,74,93,63,83,56]]);
  cell(ground,lagoon,[[85,27],[85,16,94,19,97,7],[99,21,94,22,85,27]]);
  cell(ground,pine,[[84,21],[74,18,84,10,73,2],[88,6,88,14,84,21]]);
  cell(ground,jade,[[60,8],[67,11,74,8,79,2],[71,2,69,-3,60,8]]);
  cell(ground,leaf,[[136,39],[124,37,127,39,116,38],[125,32,130,35,136,39]],0.85);
  cell(ground,pine,[[149,32],[150,20,151,10,164,1],[165,15,152,21,149,32]]);
  cell(ground,lagoon,[[149,32],[151,21,160,21,163,11],[163,22,157,30,149,32]],0.9);
  cell(ground,pine,[[143,84],[145,72,152,62,168,60],[155,74,153,69,143,84]]);
  cell(ground,jade,[[143,84],[150,70,159,75,167,62],[167,75,158,79,143,84]],1);
  for (const [x,y,r,c] of [[68,73,3.5,coral],[74,76,2.7,RED],[78,70,2.4,cherry],[149,74,2.8,RED],[155,70,2.5,coral],[154,76,2.1,cherry]]) circle(ground,x,y,r,c);
  transfer();
}
