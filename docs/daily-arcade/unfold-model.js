import {hash,rng,dateKey,freshSeed} from './core.js';
export const unfoldSeed=(day=dateKey())=>hash('DAILY-ARCADE-UNFOLD-IT-V2-'+day);
const rope=(id,name,pattern,color,trim,thickness,detail='braid')=>({id,name,pattern,kind:'rope',color,trim,thickness,detail,hint:'Follow the whole rope around each bend and loop.'});
const pipe=(id,name,pattern,color,trim,thickness,detail='smooth')=>({id,name,pattern,kind:'pipe',color,trim,thickness,detail,hint:'Estimate the full centreline length of the pipe, including its bends.'});
const train=(id,name,pattern,color,trim,thickness,detail)=>({id,name,pattern,kind:'train',color,trim,thickness,detail,hint:'Estimate the complete connected train from its first to last endpoint.'});
// 22 distinct layouts: the two retained cable/hose concepts + 20 new levels.
export const MATERIALS=[
 rope('cable','Coiled charging cable','spiral',0x54d9ff,0x91ecff,1.15,'cable'),
 pipe('hose','Garden hose coil','oval-spiral',0x6de495,0xd2ff89,1.5,'ribbed'),
 rope('sail','Sailor\'s rope lasso','lasso',0xe1ab70,0xffdc9f,1.45),
 rope('climb','Climbing rope figure eight','figure-eight',0xff646e,0xffc1bd,1.20),
 rope('rescue','Rescue rope double loop','double-loop',0xff713d,0xffd68c,1.38),
 rope('woven','Woven rope heart','heart',0xd96fe5,0xfcc4ff,1.30),
 rope('marine','Marine rope trefoil','trefoil',0x5b9dff,0xd0e9ff,1.50),
 rope('neon','Neon cord winding S','long-s',0x98ec67,0xdfffad,1.15,'cable'),
 rope('camp','Camping rope horseshoe','horseshoe',0xd6a259,0xffce9c,1.52),
 rope('dock','Dockline circular coil','circle',0xb993f3,0xf5d8ff,1.62),
 pipe('copper','Copper water pipe sweep','sweep',0xb87542,0xffc99c,1.75,'coupled'),
 pipe('drain','Drain pipe U-bend','deep-u',0xaaaebd,0xe3ebf8,2.1,'coupled'),
 pipe('workshop','Workshop air line spiral','wide-spiral',0x4abac9,0xc7faff,1.65,'ribbed'),
 pipe('fire','Fire hose slalom','slalom',0xe74447,0xffb4a0,1.95,'ribbed'),
 pipe('fuel','Flexible fuel pipe loop','open-loop',0xefc044,0xffeba0,1.65,'smooth'),
 pipe('vent','Ventilation pipe clover','clover',0x8a91a4,0xd8e2eb,1.82,'coupled'),
 train('coastal','Coastal passenger train','coastal',0x4de3bf,0xfff3a5,2.4,'passenger'),
 train('canyon','Canyon freight train','long-s',0xdb6b4d,0xffd597,2.6,'freight'),
 train('mountain','Mountain express spiral','wide-spiral',0x6d9bf2,0xe1f6ff,2.35,'express'),
 train('station','Station curve commuter train','horseshoe',0xc6d4e9,0x46c3f4,2.4,'commuter'),
 train('valley','Valley sleeper train','slalom',0x9a7be5,0xe4c8ff,2.4,'sleeper'),
 train('harbour','Harbour cargo loop train','open-loop',0xf5b64d,0x456078,2.65,'cargo')
];
const randInt=(r,a,b)=>a+Math.floor(r()*(b-a+1)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function orderFor(seed){let a=MATERIALS.slice(),r=rng(hash(seed+':unfold-shuffle-v2'));for(let i=a.length-1;i>0;i--){let j=randInt(r,0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
const tau=Math.PI*2;
// Open smooth paths, sampled by arc length, to form a compact but inspectable layout.
export function patternPoint(pattern,u) {
 let a,r;
 switch(pattern){
 case 'spiral':a=tau*2.7*u;r=.35+.92*u;return[r*Math.cos(a),0,r*Math.sin(a)];
 case 'oval-spiral':a=tau*2.22*u;r=.50+.75*u;return[r*Math.cos(a)*1.35,0,r*Math.sin(a)*.85];
 case 'wide-spiral':a=tau*1.7*u;r=.64+.82*u;return[r*Math.cos(a),.035*Math.sin(a/2),r*Math.sin(a)*.94];
 case 'circle':a=tau*.92*u;return[Math.cos(a)*1.23,0,Math.sin(a)];
 case 'open-loop':a=tau*.83*u;return[Math.cos(a)*1.32,.04*Math.sin(a),Math.sin(a)*.87];
 case 'lasso':a=tau*.92*u; if(u<.12)return[-1.7+u*4.6,0,-.38+u*3.9]; a=tau*.84*(u-.12)/.88+Math.PI;return[-.14+Math.cos(a),.04*Math.sin(a),Math.sin(a)];
 case 'figure-eight':a=tau*.96*u+.08;return[Math.sin(a)*1.28,.16*Math.cos(a),Math.sin(2*a)*.58];
 case 'double-loop':a=tau*1.65*u;return[Math.sin(a)+u*1.9,.10*Math.sin(a/2),Math.cos(a)*.88];
 case 'heart':a=tau*.91*u+.16;return[.95*Math.sin(a)**3,0,-(.70*Math.cos(a)-.30*Math.cos(2*a)-.13*Math.cos(3*a)-.06*Math.cos(4*a))];
 case 'trefoil':a=tau*.89*u+.18;r=.85+.30*Math.cos(3*a);return[r*Math.cos(a),.04*Math.sin(a),r*Math.sin(a)];
 case 'clover':a=tau*.86*u+.08;r=.95+.25*Math.cos(4*a);return[r*Math.cos(a)*1.05,0,r*Math.sin(a)];
 case 'long-s':return[(u-.5)*2.8,0,.69*Math.sin(tau*u-.1)];
 case 'slalom':return[(u-.5)*3.4,.025*Math.sin(tau*u),.62*Math.sin(tau*1.43*u+.25)];
 case 'horseshoe':a=Math.PI*(.1+1.02*u);return[Math.cos(a)*1.2,0,Math.sin(a)*1.25];
 case 'deep-u':a=Math.PI*(.02+.97*u);return[Math.cos(a)*.85,0,Math.sin(a)*1.55];
 case 'sweep':a=Math.PI*(.10+.81*u);return[Math.cos(a)*1.65,0,Math.sin(a)*(.7+.35*u)];
 case 'coastal':return[(u-.5)*2.5,.05*Math.sin(Math.PI*u),1.0*Math.sin(Math.PI*u)+.11*Math.sin(tau*u)];
 default:return[(u-.5)*2,0,.5*Math.sin(tau*u)];
 }
}
function sampledPath(pattern,n){
 const pts=Array.from({length:601},(_,i)=>patternPoint(pattern,i/600)),cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(...pts[i].map((x,k)=>x-pts[i-1][k])));
 let pos=1;return Array.from({length:n+1},(_,i)=>{let target=cum.at(-1)*i/n;while(pos<cum.length-1&&cum[pos]<target)pos++;let f=(target-cum[pos-1])/(cum[pos]-cum[pos-1]||1);return pts[pos-1].map((x,k)=>x+(pts[pos][k]-x)*f)})
}
export function unfoldConfig(seed,index){
 const r=rng(hash(seed+':unfold-v2:'+index)),type=orderFor(seed)[index],segments=[],isTrain=type.kind==='train',scale=.87+index*.078+r()*.18;
 const n=isTrain?randInt(r,9+index,14+index):randInt(r,31+index*2,44+index*3);
 const path=sampledPath(type.pattern,n),base=isTrain?randInt(r,8,12):randInt(r,3,5),angle=r()*tau,sign=r()>.5?1:-1;
 let previous=null;for(let i=0;i<n;i++){
  let q=path[i+1].map((x,k)=>x-path[i][k]);q[2]*=sign;
  let yaw=Math.atan2(q[2],q[0])+angle,pitch=Math.atan2(q[1],Math.hypot(q[0],q[2]));
  if(previous!==null){while(yaw-previous>Math.PI)yaw-=tau;while(yaw-previous<-Math.PI)yaw+=tau}previous=yaw;
  const length=Math.max(isTrain?6:2,Math.round(base*scale+(isTrain?(i===0?2:0):0)));segments.push({length,yaw,pitch})
 }
 const actual=segments.reduce((sum,s)=>sum+s.length,0);return{seed,index,type,segments,length:actual,actual,thickness:type.thickness};
}
export function unfoldPose(c,progress=0){
 const p=clamp(progress,0,1),pts=[[0,0,0]],n=c.segments.length;
 for(let i=0;i<n;i++){let s=c.segments[i],t=smooth((p-(i/n)*.28)/.72),a=s.yaw*(1-t),b=s.pitch*(1-t),k=s.length,v=pts.at(-1);pts.push([v[0]+Math.cos(a)*Math.cos(b)*k,v[1]+Math.sin(b)*k,v[2]+Math.sin(a)*Math.cos(b)*k])}
 const mins=[0,1,2].map(k=>Math.min(...pts.map(v=>v[k]))),maxs=[0,1,2].map(k=>Math.max(...pts.map(v=>v[k])));let cx=(mins[0]+maxs[0])/2,cz=(mins[2]+maxs[2])/2,base=c.type.kind==='train'?0.6:c.thickness*.5;
 const points=pts.map(([x,y,z])=>[x-cx,y-mins[1]+base,z-cz]);return{points,bounds:{width:maxs[0]-mins[0],height:maxs[1]-mins[1],depth:maxs[2]-mins[2]},length:c.length};
}
export const scoreUnfold=(guess,actual)=>Number.isInteger(guess)&&guess>=0?Math.max(0,Math.min(100,Math.round(100*(1-Math.abs(guess-actual)/actual)))):0;
export function validUnfold(r,seed){return !!r&&r.seed===seed&&Array.isArray(r.results)&&r.results.length<=5&&r.results.every((v,i)=>Number.isInteger(v.guess)&&v.guess>=0&&v.guess<=999&&v.actual===unfoldConfig(seed,i).actual&&v.score===scoreUnfold(v.guess,v.actual))}

// Every new unlimited session has a distinct random seed and a different first visual.
export function freshUnfoldSeed(previousSeed=null,avoid=[],random=freshSeed){
 const blocked=new Set(avoid.filter(Boolean));for(let i=0;i<32;i++){let candidate=random()>>>0;if(candidate!==previousSeed&&!blocked.has(orderFor(candidate)[0].id))return candidate}
 for(let i=0;;i++){let candidate=hash(String(previousSeed)+':new-unfold:'+i);if(candidate!==previousSeed&&!blocked.has(orderFor(candidate)[0].id))return candidate}
}
