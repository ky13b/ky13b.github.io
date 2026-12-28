import{hash,rng,dateKey,freshSeed}from './core.js';
export const WIDTH=11,HALF=WIDTH/2,EXIT=15.8,R=.19,LANES=3,TOP=-4.6,BOTTOM=21.3; // legacy nominal dimensions; each board provides its own geometry
export const TARGET_COLOR='#d0fa56',NEUTRAL_COLOR='#5f8ab8';
export const BALL_COLORS=[0xeffaff,0xf2d67c,0xc0d2fa,0xe4bad9,0xb2eece,0xb8bcfb];
export const rollSeed=(key=dateKey())=>hash('DAILY-ARCADE-ROLL-IT-V4-'+key);
const COUNT_RANGES=[[16,20],[22,28],[30,35],[37,45],[46,54]];
const ARENAS=[
 {name:'SPEEDWAY',width:10.4,exit:11.1,moving:0},
 {name:'PINBALL LAB',width:10.8,exit:15.1,moving:2},
 {name:'WIDE FIELD',width:16,exit:13.1,moving:1},
 {name:'SPLITTER GRID',width:13.8,exit:16.6,moving:0},
 {name:'BOUNCE BOX',width:12.8,exit:10.5,moving:1}
];
function shuffle(a,rand){for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function roundOrder(seed){const r=rng(hash(seed+':arenas')),arenas=shuffle([0,1,2,3,4],r),mid=shuffle([4,5,6,7,8,9],r),zones=shuffle([2,3,10,mid[0],mid[1]],r);return{arenas,zones,targetStart:r()<.5?0:1}}
export function freshRollSeed(...previous){const old=previous.filter(Number.isFinite),starts=old.map(roundOrder);let next=freshSeed();for(let i=0;;i++){if(i)next=hash(String(next)+':fresh:'+i);if(old.includes(next))continue;const n=roundOrder(next);if(starts.every(s=>n.arenas[0]!==s.arenas[0]&&n.zones[0]!==s.zones[0]))return next}}
export function sidesAt(profile,y){return{left:profile[0][1],right:profile[0][2],ls:0,rs:0}}
export function movingAt(part,t){const phase=part.rate*t+part.phase;if(part.kind==='bumper')return{x:part.x+Math.sin(phase)*part.amp,y:part.y,vx:Math.cos(phase)*part.amp*part.rate,vy:0,angle:0,omega:0};return{x:part.x,y:part.y,vx:0,vy:0,angle:part.angle+Math.sin(phase)*part.amp,omega:Math.cos(phase)*part.amp*part.rate}}
export const laneAt=(b,x)=>{for(let i=0;i<b.zoneCount-1;i++)if(x<b.zoneBounds[i+1])return i;return b.zoneCount-1};
export const laneCenter=(b,i)=>(b.zoneBounds[i]+b.zoneBounds[i+1])/2;
export function makeBoard(seed,round,attempt=0){
 const rand=rng(hash(seed+':board:'+round+':'+attempt)),[lo,hi]=COUNT_RANGES[round%5],count=lo+Math.floor(rand()*(hi-lo+1)),{arenas,zones,targetStart}=roundOrder(seed),type=arenas[round%5],a=ARENAS[type],zoneCount=zones[round%5];
 // A minimum lane width prevents nearly impassable exits in ten-zone rounds.
 const width=Math.max(a.width,zoneCount*1.48),half=width/2,exit=a.exit,top=-4.6,bottom=exit+5.4,dividerStart=exit-1.9,profile=[[top,-half,half],[bottom,-half,half]],pegs=[],moving=[];
 // Irregular widths but a safe minimum for both marble passage and at least two
 // packed marbles across: widths are exact physical and visual dimensions.
 const minWidth=1.10,weights=Array.from({length:zoneCount},()=>.3+rand()*1.7),weightSum=weights.reduce((a,c)=>a+c,0),available=width-minWidth*zoneCount;
 const zoneWidths=weights.map(w=>minWidth+available*w/weightSum),zoneBounds=[-half];for(let i=0;i<zoneCount;i++)zoneBounds.push(i===zoneCount-1?half:zoneBounds[i]+zoneWidths[i]);const dividers=zoneBounds.slice(1,-1),target=Math.floor(rand()*zoneCount);
 if(a.moving===2){const phase=rand()*Math.PI*2,rate=1.7+rand()*.35;moving.push({kind:'flipper',x:-width*.27,y:exit*.43,r:.17,length:Math.min(2,width*.19),angle:.22,amp:.65,rate,phase},{kind:'flipper',x:width*.27,y:exit*.62,r:.17,length:Math.min(2,width*.19),angle:Math.PI-.22,amp:.65,rate,phase:phase+1.8})}
 else if(a.moving){moving.push({kind:'bumper',x:0,y:exit*.56,r:.52,amp:width*.18,rate:1.3+rand()*.45,phase:rand()*Math.PI*2})}
 const push=(x,y,r=.27)=>{if(Math.abs(x)+r<half-.4&&y<exit-2.5&&y>.4&&!pegs.some(p=>Math.hypot(p.x-x,p.y-y)<p.r+r+.5)&&!moving.some(m=>Math.abs(m.y-y)<(m.kind==='flipper'?1.6:1.35)))pegs.push({x,y,r})};
 const rows=Math.max(4,Math.floor((exit-2.8)/2)),cols=Math.max(4,Math.floor(width/2));
 for(let row=0;row<rows;row++){
  const y=1.5+row*(exit-4.3)/Math.max(1,rows-1);
  for(let col=0;col<cols;col++){const x=-half+(col+(.5+(row%2?.19:-.19)))*width/cols+(rand()-.5)*.48;
   if(type===0&&((row+col)%3===0))continue;if(type===2&&((row+col)%4===0))continue;if(type===4&&row%2===0&&col%2===0)continue;
   push(x,y+(rand()-.5)*.24,.22+rand()*.16)}
 }
 for(let k=0;k<3;k++)push((rand()-.5)*width*.66,2.7+k*(exit-5.8)/3,.44+rand()*.27);
 const marbles=[],pattern=rand()<.5?'SCATTERED':'CLUSTERED',cx=(rand()-.5)*width*.43,cy=-3.15+rand()*1.3;
 for(let i=0;i<count;i++){
  let chosen=null;for(let j=0;j<1200;j++){
   const y=pattern==='CLUSTERED'&&j<150?cy+(rand()+rand()-1)*2:top+.45+rand()*(Math.abs(top)-.9);if(y<top+.3||y>-.3)continue;
   const x=pattern==='CLUSTERED'&&j<150?cx+(rand()+rand()-1)*width*.34:-half+.4+rand()*(width-.8);
   if(Math.abs(x)>half-.35||marbles.some(m=>Math.hypot(x-m.x,y-m.y)<2*R+.105))continue;chosen={x,y};break}
  if(!chosen)return null;marbles.push({id:i,...chosen,delay:rand()*.98+(-chosen.y)*.08,drift:(rand()-.5)*.52,bias:(rand()-.5)*.19+.025,color:BALL_COLORS[Math.floor(rand()*BALL_COLORS.length)]})
 }
 return{seed,round,count,pegs,moving,target,zoneCount,zoneWidths,zoneBounds,dividers,dividerStart,width,half,exit,top,bottom,profile,marbles,name:a.name,pattern,tilt:.29+(rand()-.5)*.025}
}
function pathFor(board,m){
 const dt=1/120,points=[[m.x,m.y]],times=[0];let x=m.x,y=m.y,vx=m.drift,vy=0,t=0,movingHits=0;
 const G=9.81*Math.sin(board.tilt)*5/7;
 function reflect(nx,ny,ux=0,uy=0,bounce=.63){const vn=(vx-ux)*nx+(vy-uy)*ny;if(vn<0){vx-=(1+bounce)*vn*nx;vy-=(1+bounce)*vn*ny}}
 function circle(px,py,reach,ux=0,uy=0){const dx=x-px,dy=y-py,d2=dx*dx+dy*dy;if(d2>=reach*reach)return false;const d=Math.sqrt(Math.max(d2,1e-12)),nx=d<1e-5?(m.id%2?1:-1):dx/d,ny=d<1e-5?0:dy/d;x=px+nx*(reach+.0001);y=py+ny*(reach+.0001);reflect(nx,ny,ux,uy);return true}
 function walls(){const side=board.half-R-.04;if(x< -side){x=-side;reflect(1,0,0,0,.65)}if(x>side){x=side;reflect(-1,0,0,0,.65)}if(y<board.top+R){y=board.top+R;vy=Math.abs(vy)*.55}}
 while(y<board.exit&&t<22){
  const oldX=x;vy+=G*dt;vx+=m.bias*dt;vx*=Math.exp(-.30*dt);vy*=Math.exp(-.11*dt);x+=vx*dt;y+=vy*dt;walls();
  // Vertical dividers only, with rounded tips. Preserve side on impact.
  for(const rail of board.dividers){
   if(y>=board.dividerStart){if(Math.abs(x-rail)<R+.05){const s=oldX<rail?-1:1;x=rail+s*(R+.05);reflect(s,0,0,0,.6)}}
   else if(y>board.dividerStart-R-.06)circle(rail,board.dividerStart,R+.05)
  }
  for(const p of board.pegs)circle(p.x,p.y,p.r+R);
  for(const p of board.moving){const q=movingAt(p,m.delay+t);if(p.kind==='bumper'){if(circle(q.x,q.y,p.r+R,q.vx,q.vy))movingHits++}else{const cx=Math.cos(q.angle),sy=Math.sin(q.angle),len=Math.max(0,Math.min(p.length,(x-q.x)*cx+(y-q.y)*sy));if(circle(q.x+cx*len,q.y+sy*len,p.r+R,-q.omega*sy*len,q.omega*cx*len))movingHits++}}
  const speed=Math.hypot(vx,vy);if(speed>10){vx*=10/speed;vy*=10/speed}walls();t+=dt;if(Math.round(t/dt)%3===0){points.push([x,Math.min(y,board.exit)]);times.push(t)}
 }
 if(y<board.exit)return null;const gate=laneAt(board,x);points.push([x,board.exit]);times.push(t);return{...m,points,times,arrival:m.delay+t,time:t,exit:gate,last:[x,board.exit],movingHits}
}
export function buildRound(seed,index){
 for(let k=0;k<80;k++){const b=makeBoard(seed,index,k);if(!b)continue;const paths=b.marbles.map(m=>pathFor(b,m));if(paths.some(p=>!p))continue;
  const bins=Array.from({length:b.zoneCount},()=>[]),columns=b.zoneWidths.map(w=>Math.max(2,Math.floor((w-.14)/.42))),rows=Math.floor((b.bottom-b.exit-.65)/.42);paths.sort((a,c)=>a.arrival-c.arrival);for(const p of paths){p.slot=bins[p.exit].length;bins[p.exit].push(p)}
  const counts=bins.map(a=>a.length),actual=counts[b.target];if(actual<1||actual>b.count*.9||counts.some((n,i)=>n>columns[i]*rows))continue;
  for(const p of paths){const cols=columns[p.exit];p.endX=laneCenter(b,p.exit)+((p.slot%cols)-(cols-1)/2)*.42;p.endY=b.exit+.37+Math.floor(p.slot/cols)*.42;p.target=p.exit===b.target}
  paths.sort((a,c)=>a.id-c.id);return{...b,paths,counts,actual,duration:Math.max(...paths.map(p=>p.arrival))+.82}
 }
 throw Error('Unable to produce a complete maze simulation')
}
export function sampleRoll(path,now){
 const t=now-path.delay;if(t<=0)return{x:path.x,y:path.y,packed:0,arrived:false};
 if(t>=path.time){let f=Math.min(1,(t-path.time)/.75);f=1-(1-f)**3;return{x:path.last[0]+f*(path.endX-path.last[0]),y:path.last[1]+f*(path.endY-path.last[1]),packed:f,arrived:true}}
 let lo=0,hi=path.times.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(path.times[m]<=t)lo=m;else hi=m}const q=(t-path.times[lo])/(path.times[hi]-path.times[lo]||1),a=path.points[lo],b=path.points[hi];return{x:a[0]+q*(b[0]-a[0]),y:a[1]+q*(b[1]-a[1]),packed:0,arrived:false}
}
export const scoreRoll=(guess,actual)=>Math.max(0,Math.min(100,Math.round(100*(1-Math.abs(guess-actual)/Math.max(1,actual)))));
export const validateRoll=(record,seed)=>!!(record&&record.seed===seed&&Array.isArray(record.results)&&record.results.length<=5&&record.results.every((r,i)=>{const c=buildRound(seed,i);return Number.isInteger(r.guess)&&r.guess>=0&&r.guess<=c.count&&r.actual===c.actual&&r.score===scoreRoll(r.guess,c.actual)}));
