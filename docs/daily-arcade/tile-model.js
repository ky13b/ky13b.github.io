import {hash,rng,dateKey,points} from './core.js';
const range=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const palette=[0x777ca5,0x698baf,0x8b729f,0x69949d,0x9e8d72,0x7087b2,0x9292ac,0x597e8e];
const tiles=[0x4ddfe8,0x73e9d7,0x67b3ed,0xa1a9ff,0x55c9d9,0x8cd8f1,0x7ee0ee,0xb8c4fa];
const names=[
 ['Sunroom','Garden patio','Studio lounge','Workshop floor','Playroom'],
 ['L-shaped terrace','Corner kitchen','Courtyard extension','Wraparound patio'],
 ['Courtyard terrace','Stepped gallery','T-shaped studio','Garden pavilion'],
 ['Compact apartment','Small bungalow','Cottage layout'],
 ['Full house ground floor','Family bungalow','Large apartment floor','Corner house ground floor']
];
export const tileSeed=(key=dateKey())=>hash('DAILY-ARCADE-TILE-IT-V1-'+key);
const rect=(x,z,w,h)=>({x,z,w,h});
export function tileRound(seed,index){
 const r=rng(hash(seed+':tile:'+index)),level=Math.min(4,index),baseName=pick(r,names[level]),rooms=[];let name=baseName;
 const room=(label,rects)=>{const id=rooms.length;rooms.push({id,label,color:palette[id%palette.length],tileColor:tiles[id%tiles.length],rects:Array.isArray(rects)?rects:[rects]});return id};
 let family;
 if(level===0){family='rectangle';room(name,rect(0,0,range(r,5,9),range(r,4,7)))}
 if(level===1){
  family='corner';const w=range(r,7,11),h=range(r,6,9),cutW=range(r,2,4),cutH=range(r,2,4);
  room('Main floor',[rect(0,0,w,h-cutH),rect(0,h-cutH,w-cutW,cutH)]);
 }
 if(level===2){
  family=pick(r,['courtyard','stepped','tee']);name=family==='courtyard'?'Courtyard terrace':family==='stepped'?'Stepped gallery':'T-shaped studio';const w=range(r,10,14),h=range(r,8,11);
  if(family==='courtyard'){const edge=range(r,2,3),depth=range(r,3,5);room('Courtyard terrace',[rect(0,0,w,h-depth),rect(0,h-depth,edge,depth),rect(w-edge,h-depth,edge,depth)])}
  else if(family==='stepped'){const left=range(r,2,3),indent=range(r,2,3),stop=range(r,3,4);room('Stepped gallery',[rect(left,0,w-left,stop),rect(0,stop,w,h-stop-indent),rect(left,h-indent,w-left-2,indent)])}
  else{const neck=range(r,4,6),foot=range(r,4,5),off=Math.floor((w-neck)/2);room('Studio floor',[rect(0,0,w,foot),rect(off,foot,neck,h-foot)])}
 }
 if(level===3){family='compact';const a=range(r,4,6),b=range(r,4,6),d=range(r,4,6),e=range(r,4,6),c=range(r,2,3);
  // Continuous hallway between two rows of connected rooms.
  room('Living room',rect(0,0,a+1,d));room('Bedroom',rect(a+1,0,b-1,d));
  room('Hall',rect(0,d,a+b,c));room('Kitchen',rect(0,d+c,a,e));room('Bathroom',rect(a,d+c,b-1,e));
  if(r()>.5)room('Store',rect(a+b-1,d+c,1,e));
 }
 if(level===4){
  family='house';const a=range(r,4,6),b=range(r,3,4),c=range(r,4,6),u=range(r,4,6),v=range(r,4,6),hall=range(r,2,3),full=a+b+c;
  room('Living room',rect(0,0,a,u));room('Dining room',rect(a,0,b,u));room('Kitchen',rect(a+b,0,c,u));
  room('Central hall',rect(0,u,full,hall));
  room('Bedroom',rect(0,u+hall,a,v));room('Bathroom',rect(a,u+hall,b,v-1));room('Utility',rect(a,u+hall+v-1,b,1));
  room('Office',rect(a+b,u+hall,c,v));
  if(r()>.45)room('Porch',rect(a+b, u+hall+v, Math.max(2,c-1),range(r,2,3)));
 }
 let cells=[],lookup=new Map();for(const rm of rooms)for(const q of rm.rects)for(let z=q.z;z<q.z+q.h;z++)for(let x=q.x;x<q.x+q.w;x++){
  const key=x+','+z;if(lookup.has(key))throw Error('Overlapping room cells');const c={x,z,room:rm.id,id:cells.length+1};cells.push(c);lookup.set(key,c)
 }
 // Mirror and/or rotate the whole plan for replay variety without changing tiling.
 let width=Math.max(...cells.map(c=>c.x))+1,height=Math.max(...cells.map(c=>c.z))+1;
 const mirror=r()<.5,flip=r()<.5,turn=r()<.33;
 const transform=(x,z)=>{let X=mirror?width-1-x:x,Z=flip?height-1-z:z;return turn?[Z,X]:[X,Z]};
 for(const c of cells){const [x,z]=transform(c.x,c.z);c.x=x;c.z=z}
 for(const rm of rooms)for(const q of rm.rects){let [x1,z1]=transform(q.x,q.z),[x2,z2]=transform(q.x+q.w-1,q.z+q.h-1);q.x=Math.min(x1,x2);q.z=Math.min(z1,z2);q.w=Math.abs(x2-x1)+1;q.h=Math.abs(z2-z1)+1}
 if(turn)[width,height]=[height,width];
 // Order fill by room then row, preserving contiguity and legible room progression.
 cells.sort((a,b)=>a.room-b.room||a.z-b.z||a.x-b.x);cells.forEach((c,i)=>c.id=i+1);lookup=new Map(cells.map(c=>[c.x+','+c.z,c]));
 // Choose a genuine convex floor-plan corner. A valid anchor has an exterior edge
 // on each perpendicular side and enough same-room cells inward for a compact patch.
 const sr=rng(hash(seed+':tile-corner:'+index)),corners=[];
 for(const cell of cells)for(const dx of [-1,1])for(const dz of [-1,1]){
  if(lookup.has((cell.x-dx)+','+cell.z)||lookup.has(cell.x+','+(cell.z-dz)))continue;
  const rectangles=[];
  for(let w=2;w<=4;w++)for(let h=2;h<=4;h++){
   if(w*h<6)continue;const area=[];
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const c=lookup.get((cell.x+i*dx)+','+(cell.z+j*dz));
    if(c&&c.room===cell.room)area.push({cell:c,i,j});
   }
   if(area.length===w*h)rectangles.push({w,h,area});
  }
  if(rectangles.length)corners.push({x:cell.x,z:cell.z,room:cell.room,dx,dz,rectangles});
 }
 if(!corners.length)throw Error('No tileable exterior corner');
 const corner=pick(sr,corners),maxSample=Math.min(12,Math.max(...corner.rectangles.map(q=>q.w*q.h)));
 const sampleCount=range(sr,6,maxSample),candidateRects=corner.rectangles.filter(q=>q.w*q.h>=sampleCount);
 // Prefer the smallest, square-ish enclosing patch so even 7 or 11 tiles stay clustered.
 candidateRects.sort((a,b)=>a.w*a.h-b.w*b.h||Math.abs(a.w-a.h)-Math.abs(b.w-b.h));
 const best=candidateRects[0],equivalent=candidateRects.filter(q=>q.w*q.h===best.w*best.h&&Math.abs(q.w-q.h)===Math.abs(best.w-best.h));
 const patch=pick(sr,equivalent),tie=sr()<.5?1:-1;
 const samples=patch.area.slice().sort((a,b)=>(a.i+a.j)-(b.i+b.j)||tie*(a.i-b.i)).slice(0,sampleCount).map(x=>x.cell);
 const sampleCorner={x:corner.x,z:corner.z,room:corner.room,dx:corner.dx,dz:corner.dz};
 const sampleIds=new Set(samples.map(c=>c.id)),fill=cells.filter(c=>!sampleIds.has(c.id));
 const tileCm=pick(r,[40,45,50,60,75,90]),count=cells.length;
 return {name,family,level,index:index+1,tileCm,width,height,rooms,cells,samples,sampleCorner,fill,count,walls:wallRuns(cells,width,height)};
}
export function wallRuns(cells,w,h){
 const map=new Map(cells.map(c=>[c.x+','+c.z,c])),groups=new Map();
 const add=(axis,line,at,a,b)=>{if(!a&&!b||a&&b&&a.room===b.room)return;const outer=!a||!b,pair=outer?'outer':[a.room,b.room].sort((a,b)=>a-b).join(':'),key=axis+','+line+','+pair;if(!groups.has(key))groups.set(key,{axis,line,outer,at:[]});groups.get(key).at.push(at)};
 for(let z=0;z<=h;z++)for(let x=0;x<w;x++)add('h',z,x,map.get(x+','+(z-1)),map.get(x+','+z));
 for(let x=0;x<=w;x++)for(let z=0;z<h;z++)add('v',x,z,map.get((x-1)+','+z),map.get(x+','+z));
 const out=[];
 for(const g of groups.values()){let start=g.at[0],prev=start;for(let i=1;i<=g.at.length;i++){const v=g.at[i];if(v===prev+1){prev=v;continue}const end=prev+1,len=end-start;
   // Walls are room borders, not occupied cells. Leave a full tile doorway in each interior border.
   if(g.outer)out.push({...g,from:start,to:end});
   else if(len>=2){const mid=start+Math.floor((len-1)/2);if(mid>start)out.push({...g,from:start,to:mid});if(mid+1<end)out.push({...g,from:mid+1,to:end})}
   if(i<g.at.length){start=v;prev=v}
  }}
 return out.map(({axis,line,outer,from,to})=>({axis,line,outer,from,to}));
}
export function validTile(record,seed){return !!record&&record.seed===seed&&Array.isArray(record.results)&&record.results.length<=5&&record.results.every((r,i)=>Number.isInteger(r.guess)&&r.guess>=0&&r.guess<=999&&r.actual===tileRound(seed,i).count&&r.score===points(r.guess,r.actual))}
