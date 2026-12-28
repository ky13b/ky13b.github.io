import {hash,rng} from './core.js';
export const BOARD_ROUNDS=5,BOARD_MAX=500,MAX_GUESS=99;
export const VENUES=[
 {id:'coach',name:'School Coach Stop',vehicle:'coach',plural:'coaches',kind:'coach',caps:[45,49,53,57],color:0x5189d2,ground:0x7897a9,trim:0xf2bb58},
 {id:'double',name:'City Bus Station',vehicle:'double-decker bus',plural:'double-decker buses',kind:'double',caps:[68,72,76,84],color:0xf06b69,ground:0x7d90a5,trim:0xf7c453},
 {id:'train',name:'Railway Platform',vehicle:'train carriage',plural:'train carriages',kind:'train',caps:[76,84,96,108],color:0x5ab5ce,ground:0x8da3ac,trim:0xe8bd57},
 {id:'ferry',name:'Harbour Ferry Terminal',vehicle:'ferry',plural:'ferries',kind:'ferry',caps:[90,108,120,144],color:0xe8b46c,ground:0x609aaf,trim:0xe8b36b},
 {id:'plane',name:'Airport Departures',vehicle:'aircraft',plural:'aircraft',kind:'plane',caps:[96,120,144,156],color:0x90c9df,ground:0x8e9eae,trim:0xf1d672},
 {id:'ride',name:'Theme Park Ride',vehicle:'ride car',plural:'ride cars',kind:'ride',caps:[20,24,28,32],color:0xaf7bdc,ground:0x7b9fa1,trim:0xffb45e},
 {id:'gondola',name:'Mountain Gondola Station',vehicle:'gondola',plural:'gondolas',kind:'gondola',caps:[12,16,18,20],color:0x77c7b3,ground:0xa3b4c0,trim:0xf4cb69},
 {id:'shuttle',name:'Sports Stadium Shuttle',vehicle:'shuttle bus',plural:'shuttle buses',kind:'coach',caps:[32,36,40,44],color:0x9c87d9,ground:0x82968b,trim:0xcaff63},
 {id:'tram',name:'City Tram Interchange',vehicle:'articulated tram',plural:'articulated trams',kind:'tram',caps:[72,84,96,108],color:0x65bd9d,ground:0x8faaa4,trim:0xf0d171},
 {id:'monorail',name:'Skyrail Monorail Terminal',vehicle:'monorail car',plural:'monorail cars',kind:'monorail',caps:[48,60,72,84],color:0x82aef0,ground:0x8a9db6,trim:0x7fe3e9},
 {id:'helicopter',name:'Island Helicopter Shuttle',vehicle:'helicopter',plural:'helicopters',kind:'helicopter',caps:[8,12,16,20],color:0xd99b70,ground:0x88a8ac,trim:0xf5db70},
 {id:'watertaxi',name:'Riverside Water Taxi Pier',vehicle:'water taxi',plural:'water taxis',kind:'watertaxi',caps:[16,20,24,32],color:0x72c3d6,ground:0x77a8ad,trim:0xffc878},
 {id:'funicular',name:'Hillside Funicular Station',vehicle:'funicular car',plural:'funicular cars',kind:'funicular',caps:[32,40,50,60],color:0xcf8d78,ground:0x87a795,trim:0xf3ce72},
 {id:'safari',name:'Wildlife Park Road Train',vehicle:'safari train',plural:'safari trains',kind:'safari',caps:[24,32,36,44],color:0xe1b768,ground:0xacb38d,trim:0x83cf9f},
 {id:'chairlift',name:'Alpine Chairlift Plaza',vehicle:'chairlift',plural:'chairlifts',kind:'chairlift',caps:[6,8],color:0x7fb7d9,ground:0xb0c6d4,trim:0xeedb74},
 {id:'balloon',name:'Hot Air Balloon Festival',vehicle:'balloon',plural:'balloons',kind:'balloon',caps:[10,12,16,20],color:0xd78bbd,ground:0x94b5a1,trim:0xf6ca69}
];
const clothes=[0x49b9e6,0xe47780,0xb2c952,0xf8c16c,0xb88de0,0x72c8af,0xf09c77,0x7c9be6,0xd78cb7,0xefe3c9,0x5c7cba,0x506b83];
const skin=[0xeac49d,0xe0ac82,0xb88460,0x86543f,0xf1cfae,0x995f47],hair=[0x382d2c,0x71523e,0x9d7343,0x2b303c,0xd0a267,0x554441],pants=[0x36536a,0x314158,0x5b6673,0x835d58,0x4d6c68];
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function boardSeed(key){return hash('DAILY-ARCADE-BOARD-IT-V3-'+key)}
export const WAIT_BOUNDS={minX:-9.58,maxX:3.12,minZ:-4.83,maxZ:4.83};
const NAV_STEP=.35,NAV_X=-9.43,NAV_Z=-4.55,NAV_COLS=36,NAV_ROWS=27,PERSON_PAD=.15;
export function venueObstacles(venue){
 const bench=(id,x,z)=>({id,type:'bench',x,z,w:2.55,d:.72,face:z<0?0:Math.PI,egressZ:z<0?z+.69:z-.69});
 const a=[bench('bench-north',-6.8,-4.05),bench('bench-south',-6.8,4.05)];
 const prop=(type,x,z,w,d)=>a.push({id:type+'-'+a.length,type,x,z,w,d});
 switch(venue.id){
  case 'coach':prop('fountain',-3.9,.15,1.42,1.42);prop('kiosk',-8.78,.02,1.12,1.04);break;
  case 'double':prop('kiosk',-8.65,-.52,1.28,1.02);prop('planter',-3.27,1.95,1.05,1.02);break;
  case 'train':prop('vending',-8.72,.72,.96,1.16);prop('planter',-3.96,-1.72,1.02,.88);break;
  case 'ferry':prop('planter',-4.0,-.60,1.16,1.16);prop('luggage',-8.74,1.06,1.13,1.09);break;
  case 'plane':prop('baggage',-8.63,.12,1.45,1.25);prop('planter',-3.95,1.95,1.03,1.03);break;
  case 'ride':prop('fountain',-3.95,-.45,1.55,1.55);prop('kiosk',-8.64,.72,1.18,1.06);break;
  case 'gondola':prop('pine',-8.58,-.12,1.20,1.20);prop('equipment',-3.90,2.10,1.18,1.03);break;
  case 'shuttle':prop('fountain',-4.0,.18,1.49,1.49);prop('kiosk',-8.68,-.55,1.14,1.06);break;
  case 'tram':prop('vending',-8.62,.48,1.04,1.12);prop('planter',-3.96,-1.22,1.08,1.0);break;
  case 'monorail':prop('kiosk',-8.69,-.35,1.12,1.12);prop('baggage',-3.8,1.7,1.44,1.12);break;
  case 'helicopter':prop('baggage',-8.57,.14,1.34,1.19);prop('kiosk',-3.94,-1.45,1.05,1.12);break;
  case 'watertaxi':prop('luggage',-8.76,.96,1.20,1.11);prop('planter',-3.91,-.72,1.14,1.14);break;
  case 'funicular':prop('pine',-8.60,-.18,1.18,1.17);prop('equipment',-3.86,2.08,1.23,1.08);break;
  case 'safari':prop('safari-tree',-8.62,.12,1.4,1.38);prop('trough',-3.94,-1.2,1.46,.86);break;
  case 'chairlift':prop('equipment',-8.63,.34,1.42,1.15);prop('pine',-4.0,-1.40,1.12,1.16);break;
  case 'balloon':prop('balloon-baskets',-8.6,-.48,1.34,1.16);prop('fountain',-3.95,.42,1.40,1.40);break;
 }
 return a
}
export function insideBoardObstacle(obstacles,x,z,pad=PERSON_PAD){
 return obstacles.some(o=>Math.abs(x-o.x)<o.w/2+pad&&Math.abs(z-o.z)<o.d/2+pad)
}
function clearPoint(obstacles,x,z,pad=PERSON_PAD){return x>=WAIT_BOUNDS.minX&&x<=WAIT_BOUNDS.maxX&&z>=WAIT_BOUNDS.minZ&&z<=WAIT_BOUNDS.maxZ&&!insideBoardObstacle(obstacles,x,z,pad)}
function clearSegment(obstacles,a,b){
 const n=Math.max(2,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.10));for(let i=0;i<=n;i++){const t=i/n;if(!clearPoint(obstacles,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false}return true
}
function makePath(points){
 const pts=[],distance=[];let total=0;
 for(const p of points){const q={x:p.x,z:p.z};if(pts.length){const last=pts.at(-1),d=Math.hypot(q.x-last.x,q.z-last.z);if(d<1e-6)continue;total+=d}pts.push(q);distance.push(total)}
 return{points:pts,distance,total}
}
function samplePath(path,d){
 if(!path?.points?.length)return{x:0,z:0,angle:0,segment:0};
 const {points,distance,total}=path;if(points.length===1||total<=0)return{...points[0],angle:0,segment:0};
 d=Math.max(0,Math.min(total,d));let i=1;while(i<distance.length-1&&distance[i]<d)i++;
 const a=points[i-1],b=points[i],t=(d-distance[i-1])/Math.max(1e-8,distance[i]-distance[i-1]);
 return{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,angle:Math.atan2(b.x-a.x,b.z-a.z),segment:i-1}
}
function buildNav(obstacles){
 const cells=Array.from({length:NAV_ROWS*NAV_COLS},(_,id)=>({id,x:NAV_X+(id%NAV_COLS)*NAV_STEP,z:NAV_Z+Math.floor(id/NAV_COLS)*NAV_STEP,neighbors:[],next:-1,dist:Infinity}));
 for(const c of cells)c.free=clearPoint(obstacles,c.x,c.z);
 for(const c of cells){if(!c.free)continue;const x=c.id%NAV_COLS,z=Math.floor(c.id/NAV_COLS);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz;if(nx<0||nx>=NAV_COLS||nz<0||nz>=NAV_ROWS)continue;const n=cells[nz*NAV_COLS+nx];if(n.free&&clearSegment(obstacles,c,n))c.neighbors.push(n.id)}
 }
 const nearest=(x,z,list=cells)=>list.reduce((best,c)=>c.free&&(!best||Math.hypot(c.x-x,c.z-z)<Math.hypot(best.x-x,best.z-z))?c:best,null);
 const gate=nearest(3.0,0),queue=[gate];gate.dist=0;
 for(let i=0;i<queue.length;i++){const c=queue[i];for(const id of c.neighbors){const n=cells[id];if(Number.isFinite(n.dist))continue;n.dist=c.dist+NAV_STEP;n.next=c.id;queue.push(n)}}
 return{cells,gate,free:cells.filter(c=>c.free&&Number.isFinite(c.dist)),nearest}
}
function compress(points){
 const out=[];for(const p of points){if(out.length>=2){const a=out.at(-2),b=out.at(-1),ux=b.x-a.x,uz=b.z-a.z,vx=p.x-b.x,vz=p.z-b.z;if(Math.abs(ux*vz-uz*vx)<1e-7&&ux*vx+uz*vz>=0){out[out.length-1]=p;continue}}out.push(p)}return out
}
function gateRoute(nav,cell,start){
 const points=[start,cell];let c=cell;
 for(let guard=0;c.next>=0&&guard<nav.cells.length;guard++){c=nav.cells[c.next];points.push(c)}
 points.push({x:3.82,z:0},{x:6.16,z:0});return makePath(compress(points))
}
const navCache=new Map();
function createPeople(seed,index,count,venue){
 const r=rng(hash(seed+':layout-v2:'+index));if(!navCache.has(venue.id)){const obstacles=venueObstacles(venue);navCache.set(venue.id,{obstacles,nav:buildNav(obstacles)})}const {obstacles,nav}=navCache.get(venue.id);
 const patterns=['SCATTERED','CLUMPED GROUPS','LOOSE QUEUE','MIXED GROUPS'],pattern=patterns[Math.floor(r()*patterns.length)];
 const clusterSeeds=shuffle(nav.free.slice(),r).slice(0,pattern==='CLUMPED GROUPS'?4:6);
 const weight=c=>{
  if(pattern==='SCATTERED')return 1;
  if(pattern==='LOOSE QUEUE')return .55+2.25*Math.exp(-((c.x+1.1)**2*.07+c.z*c.z*.18));
  const strength=pattern==='CLUMPED GROUPS'?6:2.5;
  return .25+clusterSeeds.reduce((sum,p)=>sum+strength*Math.exp(-((p.x-c.x)**2+(p.z-c.z)**2)/1.65),0)
 };
 const benchSeats=obstacles.filter(o=>o.type==='bench').flatMap(o=>Array.from({length:6},(_,j)=>({bench:o.id,x:o.x+(j-2.5)*.37,z:o.z+(o.z<0?.08:-.08),egress:{x:o.x+(j-2.5)*.37,z:o.egressZ},face:o.face})));
 const seatedN=Math.min(benchSeats.length,Math.max(4,Math.round(count*.022))),seated=shuffle(benchSeats,r).slice(0,seatedN);
 const picked=nav.free.map(c=>({c,key:-Math.log(Math.max(1e-10,r()))/weight(c)})).sort((a,b)=>a.key-b.key).slice(0,count-seated.length).map(o=>o.c);
 if(picked.length+seated.length!==count)throw Error('Insufficient crowd spaces');
 const occupied=new Set(picked.map(c=>c.id)),reserved=new Set(occupied),people=[];
 const attr=()=>({height:.85+r()*.31,shirt:clothes[Math.floor(r()*clothes.length)],skin:skin[Math.floor(r()*skin.length)],hair:hair[Math.floor(r()*hair.length)],pants:pants[Math.floor(r()*pants.length)],phase:r()*Math.PI*2,accessory:r()<.38,hat:r()<.16,orientation:r()*Math.PI*2,speed:.40+r()*.33});
 for(const c of picked){
  let x=c.x+(r()-.5)*.11,z=c.z+(r()-.5)*.11;if(!clearPoint(obstacles,x,z)||!clearSegment(obstacles,{x,z},c)){x=c.x;z=c.z}
  const home={x,z},points=[home,c],a=attr();let cur=c;
  const walkChance=count>420?.31:count>260?.42:.65,walk=r()<walkChance;
  if(walk){const steps=1+Math.floor(r()*(count>400?2:4));for(let i=0;i<steps;i++){const options=cur.neighbors.filter(id=>!reserved.has(id)&&Number.isFinite(nav.cells[id].dist));if(!options.length)break;const id=options[Math.floor(r()*options.length)];reserved.add(id);cur=nav.cells[id];points.push(cur)}}
  const wander=points.length>2?makePath(points):null,route=gateRoute(nav,c,home);
  people.push({...a,x,z,seated:false,wander,route,order:c.dist+r()*1.4})
 }
 for(const s of seated){
  let nearest=nav.free.slice().sort((a,b)=>(a.x-s.egress.x)**2+(a.z-s.egress.z)**2-((b.x-s.egress.x)**2+(b.z-s.egress.z)**2)).find(c=>clearSegment(obstacles,s.egress,c));if(!nearest)nearest=nav.nearest(s.egress.x,s.egress.z,nav.free);
  const base=attr(),route=makePath([{x:s.x,z:s.z},s.egress,...gateRoute(nav,nearest,s.egress).points]);
  people.push({...base,x:s.x,z:s.z,seated:true,seat:s,orientation:s.face,wander:null,route,order:nearest.dist+3+r()*2})
 }
 people.sort((a,b)=>a.order-b.order).forEach((p,id)=>{p.id=id;delete p.order});
 return{people,obstacles,pattern,spacing:NAV_STEP}
}
export function boardConfig(seed,index){
 const rr=rng(hash(seed+':venues')),venue=shuffle(VENUES.slice(),rr)[index],r=rng(hash(seed+':round:'+index));
 const capacity=venue.caps[Math.floor(r()*venue.caps.length)],ranges=[[100,165],[145,240],[215,335],[300,435],[400,565]];
 let [lo,hi]=ranges[index];lo=Math.max(lo,Math.ceil(capacity*1.12));hi=Math.max(hi,lo+30);
 const count=lo+Math.floor(r()*(hi-lo+1)),layout=createPeople(seed,index,count,venue);
 return {round:index+1,venue,count,capacity,optimal:Math.ceil(count/capacity),...layout};
}
export function scoreBoard(guess,optimal){
 if(!Number.isInteger(guess)||guess<0||guess>MAX_GUESS||!Number.isInteger(optimal)||optimal<1)return 0;
 return Math.max(0,Math.round(100*(1-Math.abs(guess-optimal)/Math.max(3,optimal))))
}
export function boardOutcome(round,guess){
 if(!Number.isInteger(guess)||guess<0||guess>MAX_GUESS)throw new Error('Invalid vehicle estimate');
 const seats=guess*round.capacity,boarded=Math.min(round.count,seats),leftover=round.count-boarded,empty=seats-boarded,score=scoreBoard(guess,round.optimal);
 return {guess,count:round.count,capacity:round.capacity,optimal:round.optimal,boarded,leftover,empty,score,seats,duration:guess===0?2400:Math.min(27000,8700+Math.min(guess,99)*170+round.count*4)};
}
export function validateBoard(record,seed){
 if(!record||record.seed!==seed||!Array.isArray(record.results)||record.results.length>BOARD_ROUNDS)return false;
 return record.results.every((r,i)=>{
  if(!Number.isInteger(r.guess)||r.guess<0||r.guess>MAX_GUESS)return false;const a=boardOutcome(boardConfig(seed,i),r.guess);
  return ['count','capacity','optimal','score','boarded','leftover','empty','seats'].every(k=>r[k]===a[k]);
 })
}
export function totalBoard(results){return results.reduce((sum,r)=>sum+r.score,0)}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Exact seat counts are calculated once and replayed from deterministic clock phases.
export function boardingState(round,outcome,time){
 if(!outcome)return {phase:'waiting',arrived:0,departed:0,active:0,loaded:0,boarded:0,waiting:round.count,empty:0,progress:0,vehicleX:9,finished:false};
 const elapsed=clamp(time,0,outcome.duration),progress=elapsed/outcome.duration;
 if(!outcome.guess)return{phase:progress>=1?'finished':'waiting',arrived:0,departed:0,active:0,loaded:0,boarded:0,waiting:round.count,empty:0,progress,vehicleX:12.5,finished:progress>=1};
 const slot=outcome.duration/outcome.guess,i=Math.min(outcome.guess-1,Math.floor(elapsed/slot)),s=elapsed>=outcome.duration?1:(elapsed-i*slot)/slot;
 const n=Math.max(0,Math.min(round.capacity,round.count-i*round.capacity)),loaded=Math.min(n,Math.floor(clamp((s-.20)/.59,0,1)*n+1e-8));
 const boarded=Math.min(round.count,i*round.capacity+loaded),arrived=i+(s>=.14?1:0),departed=i+(s>=.91?1:0),
  vehicleX=s<.20?10.9-(s/.20)*3.4:s>.88?7.5+(s-.88)/.12*3.7:7.5;
 return {phase:elapsed>=outcome.duration?'finished':s<.20?'arriving':s<.80?'boarding':'departing',arrived,departed,active:i+1,loaded,boarded,waiting:round.count-boarded,empty:Math.max(0,arrived*round.capacity-boarded),progress,vehicleX:progress===1?7.5:vehicleX,finished:progress===1};
}
function idlePose(p,t){
 const phase=t*.001*p.speed+p.phase;
 if(p.seated)return{x:p.x,z:p.z,bob:0,walking:false,visible:true,angle:p.orientation,seated:true,elevation:.35,segment:0};
 if(p.wander&&p.wander.total>.08){const d=((phase%(p.wander.total*2))+p.wander.total*2)%(p.wander.total*2),back=d>p.wander.total,q=samplePath(p.wander,back?2*p.wander.total-d:d);return{...q,bob:Math.abs(Math.sin(t*.010+p.phase))*.040,walking:true,visible:true,angle:q.angle+(back?Math.PI:0),seated:false,elevation:0}}
 return{x:p.x,z:p.z,bob:Math.sin(t*.0025+p.phase)*.013,walking:false,visible:true,angle:p.orientation,seated:false,elevation:0,segment:0}
}
export function personPosition(round,p,outcome,time,idleTime=0){
 if(!outcome||p.id>=outcome.boarded)return idlePose(p,idleTime);
 const slot=outcome.duration/Math.max(1,outcome.guess),v=Math.floor(p.id/round.capacity),seat=p.id%round.capacity,n=Math.min(round.capacity,round.count-v*round.capacity);
 const deadline=v*slot+slot*(.20+.59*(seat+1)/n),start=Math.max(0,deadline-Math.min(2400,Math.max(580,slot*.88)));
 if(time>=deadline)return{x:6.16,z:0,bob:0,walking:false,visible:false,angle:Math.PI/2,elevation:0,seated:false};
 if(time<=start)return idlePose(p,idleTime);
 const origin=idlePose(p,idleTime-time+start),prefix=p.wander?[{x:origin.x,z:origin.z},...p.wander.points.slice(0,origin.segment+1).reverse()]:[];
 const path=prefix.length?makePath([...prefix,...p.route.points]):p.route,f=clamp((time-start)/(deadline-start),0,1),d=f*path.total,q=samplePath(path,d);
 const onSeat=p.seated&&d<Math.hypot(p.seat.egress.x-p.x,p.seat.egress.z-p.z),elevation=onSeat ? .35*Math.max(0,1-d/.57) : 0;
 return{x:q.x,z:q.z,bob:onSeat?0:Math.abs(Math.sin(time*.018+p.phase))*.055,walking:!onSeat,visible:true,angle:q.angle,seated:onSeat,elevation};
}
