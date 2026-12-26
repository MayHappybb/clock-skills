// A silver cloud pretending to be one fearsome fish. The clock lives
// in two channels of clear water, untouched by the passing shoal.
import { progress, sprite } from '../js/kit.js';
import { fillPolygon as fill } from './festival-scan.js';

const { sin, cos, PI, max, floor } = Math;

// Swept-back terminals like the fins on a little bonito. Each counter
// holds its own pocket of fish while the dark water opens around it.
const channels = [
  [[0,11, 1,5, 4,1, 10,0, 14,3, 15,9, 14,15, 11,19, 5,20, 1,17],
   [5,10, 5,15, 7,17, 9,15, 10,10, 10,5, 8,3, 6,5]],
  [[0,5, 10,0, 12,0, 9,16, 15,16, 12,20, 0,20, 2,16, 4,16, 6,6, 0,9]],
  [[0,7, 2,2, 7,0, 12,1, 15,5, 14,10, 5,16, 15,15, 12,20, 0,20, 0,15, 10,8, 10,5, 8,4, 5,5, 4,7]],
  [[0,5, 4,1, 11,0, 15,3, 14,8, 11,10, 14,12, 14,16, 10,19, 3,20, 0,17, 0,14, 5,16, 8,16, 10,14, 9,12, 4,12, 6,8, 10,7, 10,4, 7,4, 4,6]],
  [[6,0, 11,0, 5,12, 8,12, 9,7, 14,5, 13,12, 16,12, 14,16, 12,16, 11,20, 6,20, 7,16, 0,16, 0,12]],
  [[4,0, 16,0, 13,4, 7,4, 6,7, 11,7, 15,10, 14,16, 9,20, 3,20, 0,16, 1,14, 5,16, 8,16, 10,14, 10,12, 8,11, 1,11]],
  [[15,0, 13,4, 8,5, 5,9, 11,8, 15,11, 14,16, 10,20, 3,20, 0,16, 0,11, 3,5, 8,1],
   [5,13, 8,11, 10,12, 10,15, 7,17, 5,16]],
  [[2,0, 16,0, 15,4, 9,12, 7,20, 2,20, 4,12, 10,4, 5,4, 0,8]],
  [[8,0, 13,1, 15,4, 14,8, 11,10, 14,13, 13,17, 9,20, 3,20, 0,17, 0,13, 4,10, 1,7, 2,3],
   [6,5, 9,3, 11,5, 10,7, 8,8, 6,7], [4,15, 6,12, 9,12, 10,15, 7,17]],
  [[0,20, 3,16, 7,15, 10,11, 4,12, 0,9, 1,4, 5,0, 12,0, 15,4, 15,9, 12,15, 7,19],
   [10,7, 7,9, 5,8, 5,5, 8,3, 10,4]],
];

function carve(g,d,p,c=0){
  channels[d].forEach((pts,i)=>{
    const poly=[];
    for(let j=0;j<pts.length;j+=2)poly.push(p(pts[j]-7.5,pts[j+1]-10));
    fill(g,poly,i?1-c:c);
  });
}

// Right-facing sprats. A shadow under each cheek and a tossed forked
// tail read separately in open water, then close up in the school.
const fry=[
  sprite(`
    #...####..
    ##.#######
    #######.##
    .########.
    #...###...
  `),
  sprite(`
    ....####..
    #..#######
    #######.##
    ##.######.
    ....###...
  `),
  sprite(`
    #..#####..
    ##########
    .######.##
    ##.######.
    #...###...
  `)
];

// Fish at the centre overlap into a silver mass. Where they swim
// farther apart, at the edges, you can still count individual tails.
const high=[[18,31],[26,14],[30,10],[54,7],[81,11],[94,14],[101,19],[105,25],[89,28],[87,32],[60,35],[29,34]];
const low=[[17,31],[30,28],[84,28],[91,34],[103,44],[94,50],[82,55],[55,55],[42,50],[26,42]];

// Looser groups above and below, and the two forks of the tail.
const banks=[
  [6,10],[11,16],[16,22],[6,22],[17,28],[7,52],[11,46],[16,40],[7,40],[17,34],
  [22,11],[33,6],[45,4],[57,3],[70,5],[82,7],[93,10],
  [21,44],[29,49],[38,54],[49,57],[60,60],[72,60],[84,58],[95,54],
  [36,38],[44,45],[71,15],[75,22]
];

function formation(g,t,x,y,panic,leap,snap,stamp) {
  const wave=(a,b)=>[x+a,y+b+1.1*sin(a*.08+t*3)];
  // The inner rows stay hidden under the mass until it opens. At the
  // height of the hour they flank the tiny fish like an honour guard.
  const schools=[];
  for(const side of [-1,1]){
    const u=side<0?leap:max(leap,panic);
    if(!u)continue;
    for(let i=0;i<11;i++) {
      const start=30+i*6;
      const end=8+10.7*i;
      const curl=sin(PI*u);
      const a=start+(end-start)*u+side*9*curl;
      const b=31+side*(11+14*u+2.3*sin(t*4+i)*u);
      const [cx,cy]=wave(a,b);
      g.blit(fry[floor((t*7+i)%3)],cx-5,cy-2);
    }
  }
  // Keep the clearings at the same offsets in their respective schools.
  // The leading edge of the lower group lunges upwards as they snap.
  for(const upper of [true,false]) {
    const u=upper?leap:max(panic,leap);
    const k=max(0,1-1.29*u);
    if(!k)continue;
    const mid=upper?20:42;
    const offset=upper?-20:23;
    const p=(a,b)=>{
      const bite=snap*progress(a,86,102);
      return wave(58+k*(a-58+2*bite)+u*(upper?-9:18),
        mid+k*(b-mid+(upper?1:-1)*8*bite)+u*offset);
    };
    const outline=(upper?high:low).map(([a,b])=>p(a,b));
    fill(g,outline);
    schools.push({upper,k,p});
  }

  for(let i=0;i<banks.length;i++){
    const [a,b]=banks[i];
    const side=b<31?-1:1;
    const burst=side===1?max(leap,panic):leap;
    const sway=sin(3.4*t+a*.25+b*.11);
    const wag=a<17?(17-a)*.31*sin(t*4+a*.07):0;
    const targetX=5+(i*67)%118;
    const targetY=32+side*(8+(i*17)%14);
    const u=a+(i>24?1.3:1.05)*sway+burst*(targetX-a)-side*8*sin(burst*PI);
    const v=b+.7*cos(sway*3+i)+wag+burst*(targetY-b);
    const [cx,cy]=wave(u-x*(1-progress(a,0,19))*.8,v-y*(1-progress(Math.min(b,64-b),1,12))*.72);
    const tile=fry[floor((t*5.4+i*1.37)%3)];
    // The few swimming across the bright flanks are in silhouette.
    g.blit(tile,cx-5,cy-2,{c:i>24 ? 2:1});
  }
  for(const {upper,k,p} of schools){
    for(let j=0;j<2;j++)carve(g,stamp[(upper?0:2)+j],(a,b)=>p(
      (upper?37:61)+j*18.5+a,(upper?20.5:42)+b));
    if(upper && k>.2)face(g,k,p,snap);
    if(!upper && k>.2) for(let j=0;j<3;j++){
      const a=91+3.5*j, b=36+j*2.6;
      fill(g,[p(a,b+1),p(a+1,b-4),p(a+5,b+5)]);
    }
  }
}

function face(g,k,p,snap){
  // The upper group has one furious eye, parted through the school.
  const eye=p(90,20);
  g.fillCircle(...eye,6.6*k,0);
  g.fillCircle(...eye,4.75*k);
  g.fillCircle(...p(91.35,21-1.7*snap),3.2*k,0);
  fill(g,[[81,12],[99,17],[97,20],[82,15]].map(q=>p(...q)),0);
  g.pixel(...p(91,20));
  for(let i=0;i<3;i++){
    const a=91+4*i;
    fill(g,[p(a,24),p(a+4,24),p(a+2,30)]);
  }
}

function survivor(g,t,x,y,surge,leap,yaw) {
  // The fry turns on the spot before darting through the gap. Her
  // asymmetric tail beats and her stripe stays visible against the shoal.
  const size=1+.48*leap;
  const tilt=.1*sin(6*t)+.56*surge;
  const p=(u,v)=>[x+size*(yaw*u+tilt*v),y+size*(v-tilt*yaw*u)];
  const beat=2.8*sin(t*13)+surge;
  g.fillEllipse(x,y,9*size,6.3*size,0);
  fill(g,[[-2,0],[-9,-4+beat],[-8,beat],[-9,4+beat]].map(q=>p(...q)));
  fill(g,[[-5,0],[-2,-4],[0,-4],[-1,-6],[4,-4],[7,-1],[7,1],[3,4],[-2,4]].map(q=>p(...q)));
  fill(g,[[-2,-3],[0,-4],[-1,3],[-2,2]].map(q=>p(...q)),0);
  g.fillCircle(...p(3,-1),size*1.72,0);
  g.pixel(...p(3.3,-1.5));
  g.line(...p(5,1),...p(7,1),0);
  // Seen head-on for a few frames as she turns between the two rows.
  if(Math.abs(yaw)<.65){
    const front=progress(Math.abs(yaw),.65,.1);
    g.fillEllipse(x,y,(3.7+front)*size,4.2*size);
    for(const s of [-1,1]) {
      g.fillCircle(x+(s*2.3+yaw)*size,y-size,1.15*size,0);
      g.line(x+s*3*size,y,x+s*(4+2*front)*size,y+2*size);
    }
    g.pixel(x,y+size,0);
  }
}

export default {
  name: 'Safety in Numbers',
  blurb: 'Read the clearings in the school, hours high on the left and minutes low on the right. A striped escapee dodges a bite every minute and scatters the whole shoal on the hour.',
  module: '096-128x64', colour: 'blue', bus: 'spi10', fps: 60, driver: 'full',

  frame(g,{date,fields:f,night,oled}){
    oled.contrast(123-85*night);
    const t=date.getTime()*.001;
    const d=f.sec>30?f.sec-60:f.sec;
    const big=f.m===(d<0?59:0);
    const start=d+(big ? .4 : 0);
    const lunge=sin(PI*progress(start,-1.44,.09))**2;
    const snap=sin(PI*progress(start,-1.3,-.39))**2;
    const panic=sin(PI*progress(d,-.66,.66))**2;
    const leap=big?sin(PI*progress(d,-1.12,1.12))**2:0;
    const x=-2+3.4*sin(1.73*t)+2.45*sin(.73*t)+1.75*cos(.4*t)+6*lunge;
    const y=3.05*cos(1.65*t)+2.4*sin(1.15*t);
    formation(g,t,x,y,panic,leap,snap,f.hh+f.mm);
    const ax=116+2.3*sin(t*2.5)-56*leap;
    const ay=34+4*sin(t*4.7)-18*lunge*(1-leap);
    const yaw=big?1-1.95*progress(sin(PI*progress(d,-.97,.15)),.18,.58):1;
    if(leap>.04)for(let j=0;j<6;j++){
      const u=progress(d,-.76+.12*j,.31+.12*j);
      if(u>0&&u<1)g.circle(ax+24*u*cos(2*j),ay+12*u*sin(2*j),1.4*sin(PI*u));
    }
    survivor(g,t,ax,ay,lunge,leap,yaw);
  },
};
