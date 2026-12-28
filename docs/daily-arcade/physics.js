import * as C from './vendor/cannon-es.js';
import {rng,PALETTE} from './core.js?v=3';
export const PROFILES=[
 {name:'Crystal tumbler',rings:[[0,1.26],[.12,1.28],[2.62,1.39],[2.78,1.39]]},
 {name:'Fishbowl',rings:[[0,1.03],[.20,1.23],[.57,1.48],[1.2,1.62],[1.85,1.56],[2.37,1.37],[2.55,1.28]]},
 {name:'Fluted vase',rings:[[0,1.14],[.2,1.32],[1,1.18],[1.7,1.20],[2.66,1.61],[2.84,1.66]]},
 {name:'Bubble carafe',rings:[[0,1.10],[.19,1.28],[.75,1.49],[1.5,1.52],[2.25,1.37],[2.82,1.23]]},
 {name:'Lab flask',rings:[[0,1.48],[.16,1.48],[.65,1.42],[1.25,1.27],[1.85,1.09],[2.05,1.08],[2.84,1.08]]},
 {name:'Hourglass',rings:[[0,1.46],[.28,1.46],[.88,1.26],[1.38,1.08],[1.86,1.15],[2.42,1.42],[2.87,1.47]]},
 {name:'Octagonal crystal',sides:8,rings:[[0,1.47],[.16,1.49],[2.64,1.49],[2.79,1.54]]},
 {name:'Giant coupe',stem:true,rings:[[0,.74],[.18,.96],[.68,1.32],[1.27,1.53],[1.91,1.75],[2.37,1.95]]},
 {name:'Candy cauldron',rings:[[0,1.16],[.17,1.39],[.55,1.52],[1.4,1.65],[2.05,1.56],[2.49,1.40],[2.62,1.43]]}
];
export function widthAt(profile,y){const r=profile.rings;if(y<=r[0][0])return r[0][1];for(let i=1;i<r.length;i++)if(y<=r[i][0]){const [a,x]=r[i-1],[b,z]=r[i];return x+(z-x)*(y-a)/(b-a)}return r.at(-1)[1]}
// Bounding sphere contains every rendered vertex for each solid, including bevels.
export function objectReach(piece){return piece.radius*({sphere:1,cube:1.20,prism:1.16,star:1.12}[piece.type]||1.2)}
export function safeRadiusAt(profile,y,reach){
 const low=Math.max(0,y-reach),high=Math.min(profile.rings.at(-1)[0],y+reach);
 let width=Math.min(widthAt(profile,low),widthAt(profile,high));
 for(const [h,r] of profile.rings)if(h>=low&&h<=high)width=Math.min(width,r);
 return Math.max(.06,width*Math.cos(Math.PI/(profile.sides||64))-reach-.018);
}
export function makeRound(conf){
 const rand=rng(conf.seed^0x6fd843),index=conf.round-1,profile=PROFILES[(index+Math.floor(rand()*PROFILES.length))%PROFILES.length];
 const types=['sphere','cube','prism','star'],type=conf.shape||types[Math.floor(rand()*types.length)],radius=conf.radius;
 const pieces=Array.from({length:conf.count},(_,i)=>{
  return {type,radius,color:PALETTE[Math.floor(rand()*PALETTE.length)],x:(rand()-.5)*1.15,z:(rand()-.5)*1.15,spin:[rand()*4,rand()*4,rand()*4],speed:[(rand()-.5)*.30,-1.1,(rand()-.5)*.30]};
 });
 return {profile,pieces,height:profile.rings.at(-1)[0],dropSeconds:conf.dropDuration/1000};
}
const V=(x,y,z)=>new C.Vec3(x,y,z);
function wall(world,r1,y1,r2,y2,segments=24,faceted=false){
 if(faceted){r1*=Math.cos(Math.PI/segments);r2*=Math.cos(Math.PI/segments)}
 const slope=Math.atan2(r2-r1,y2-y1),length=Math.hypot(y2-y1,r2-r1);
 for(let i=0;i<segments;i++){
  const a=2*Math.PI*(i+(faceted?.5:0))/segments,rad=(r1+r2)/2+.07;
  const body=new C.Body({mass:0,shape:new C.Box(V(Math.max(r1,r2)*Math.tan(Math.PI/segments)+.025,length/2+.022,.07))});
  body.position.set(rad*Math.sin(a),(y1+y2)/2,rad*Math.cos(a));
  const yaw=new C.Quaternion(),pitch=new C.Quaternion();yaw.setFromAxisAngle(V(0,1,0),a);pitch.setFromAxisAngle(V(1,0,0),slope);yaw.mult(pitch,body.quaternion);
  world.addBody(body);
 }
}
function makeBody(piece){
 const r=piece.radius,b=new C.Body({mass:Math.max(.07,r*r*r*20),linearDamping:.40,angularDamping:.70,allowSleep:true,sleepSpeedLimit:.20,sleepTimeLimit:.45});
 if(piece.type==='sphere')b.addShape(new C.Sphere(r));
 if(piece.type==='cube')b.addShape(new C.Box(V(r*.71,r*.62,r*.73)));
 if(piece.type==='prism')b.addShape(new C.Cylinder(r*.9,r*.9,r*1.42,3));
 if(piece.type==='star'){
  // Stable single convex collider (the rounded tips are visual).
  const q=new C.Quaternion();q.setFromAxisAngle(V(1,0,0),Math.PI/2);
  b.addShape(new C.Cylinder(r*.92,r*.92,r*.5,5),V(0,0,0),q);
 }
 b.quaternion.setFromEuler(...piece.spin);b.position.set(piece.x,4.48,piece.z);b.velocity.set(...piece.speed);b.angularVelocity.set((piece.spin[0]-2)*.5,(piece.spin[1]-2)*.5,(piece.spin[2]-2)*.5);
 return b;
}
export function createSimulation(conf){
 const spec=makeRound(conf),world=new C.World({gravity:V(0,-8.6,0),allowSleep:true});
 world.broadphase=new C.SAPBroadphase(world);world.solver.iterations=18;world.solver.tolerance=.002;
 world.defaultContactMaterial.friction=.52;world.defaultContactMaterial.restitution=.055;
 world.defaultContactMaterial.contactEquationStiffness=1e6;world.defaultContactMaterial.contactEquationRelaxation=5;
 world.addBody(new C.Body({mass:0,position:V(0,-.08,0),shape:new C.Box(V(2.5,.08,2.5))}));
 const rings=spec.profile.rings;for(let i=1;i<rings.length;i++)wall(world,rings[i-1][1],rings[i-1][0],rings[i][1],rings[i][0],spec.profile.sides||20,!!spec.profile.sides);
 const items=spec.pieces.map(p=>{
  const item={...p,body:makeBody(p),active:false,removed:false,locked:false,contactAge:0,rest:0,contact:false};
  item.body.addEventListener('collide',()=>{item.contact=true});return item;
 });
 let elapsed=0,dropped=0,complete=false,lastSpawn=0,quiet=0,wasMoving=false;
 const cadence=Math.max(.065,(spec.dropSeconds-1.2)/Math.max(1,items.length-1));
 const radius=spec.pieces[0].radius,looseTarget=Math.min(16,Math.max(4,Math.ceil(conf.count*.23)));
 function lock(i){
  const b=i.body;i.locked=true;b.velocity.setZero();b.angularVelocity.setZero();b.mass=0;b.type=C.Body.STATIC;b.updateMassProperties();b.aabbNeedsUpdate=true;world.broadphase.dirty=true;b.sleep();
 }
 function spawn(){
  if(dropped>=items.length||elapsed<lastSpawn+cadence)return;
  const item=items[dropped],r=item.radius;
  // Start pieces in separated lanes; never create two bodies occupying the same space.
  const candidates=[[item.x,item.z],[.56,.52],[-.56,.52],[.56,-.52],[-.56,-.52],[0,0],[0,.65],[0,-.65]];
  const p=candidates.find(([x,z])=>Math.hypot(x,z)<=safeRadiusAt(spec.profile,spec.height,objectReach(item))&&items.every(i=>!i.active||i.removed||i.body.position.distanceSquared(V(x,4.48,z))>Math.pow(2.45*r,2)));
  if(!p)return;
  item.body.position.set(p[0],4.48,p[1]);item.active=true;world.addBody(item.body);dropped++;lastSpawn=elapsed;
 }
 function step(dt,tilt=0,shake=0){
  elapsed+=dt;spawn();
  const motion=Math.abs(tilt)>.045||Math.abs(shake)>.12;
  world.gravity.set(-Math.sin(tilt)*7.1+shake*.44,-Math.cos(tilt)*8.6,0);
  if(motion){quiet=0;if(!wasMoving)for(const i of items)if(i.active&&!i.removed&&!i.locked){
   i.body.wakeUp();if(i.body.position.y<spec.height&&i.contactAge>.2){const direction=tilt<0?1:-1;i.body.applyImpulse(V(direction*i.body.mass*.38,0,i.body.mass*.07),V(0,i.radius*.15,0))}
  }}else quiet+=dt;
  wasMoving=motion;
  world.step(dt);
  const landed=items.filter(i=>i.active&&!i.removed&&i.body.position.y<spec.height+.05);
  const top=landed.length?Math.max(...landed.map(i=>i.body.position.y)):0;
  const upper=landed.filter(i=>!i.locked).sort((a,b)=>b.body.position.y-a.body.position.y);
  const keepLoose=Math.min(looseTarget,upper.length);
  const surface=new Set(upper.slice(0,keepLoose));
  for(const item of items){
   if(!item.active||item.removed||item.locked)continue;
   const b=item.body,r=item.radius,p=b.position;
   if(item.contact&&p.y<spec.height+.05)item.contactAge+=dt;
   // Resist excessive rebound from nearly simultaneous impacts; still permit rolling and falling.
   if(item.contactAge>0&&p.y<spec.height+.1){
    b.velocity.y=Math.min(b.velocity.y,.57);
    const horiz=Math.hypot(b.velocity.x,b.velocity.z);
    if(horiz>1.65){b.velocity.x*=1.65/horiz;b.velocity.z*=1.65/horiz}
    const spin=b.angularVelocity.length();if(spin>3.2)b.angularVelocity.scale(3.2/spin,b.angularVelocity);
   }
   const radial=Math.hypot(p.x,p.z),reach=objectReach(item);
   // Enforce mesh-wide containment, not just the object's center. The minimum profile
   // radius across the object's full vertical bounding volume is conservative for slopes.
   if(p.y<=spec.height+reach){
    const cap=safeRadiusAt(spec.profile,Math.min(spec.height,p.y),reach);
    if(radial>cap){
     const nx=p.x/radial,nz=p.z/radial,outward=b.velocity.x*nx+b.velocity.z*nz;
     p.x=nx*cap;p.z=nz*cap;if(outward>0){b.velocity.x-=outward*nx;b.velocity.z-=outward*nz}
     b.aabbNeedsUpdate=true;world.broadphase.dirty=true;
    }
   }
   if(p.y<-.03||p.y>5.5){p.y=Math.max(r*.7+.01,Math.min(spec.height-.18,p.y));b.velocity.set(0,-.08,0);b.angularVelocity.scale(.1,b.angularVelocity);b.aabbNeedsUpdate=true}
   const slow=b.velocity.lengthSquared()<.22*.22&&b.angularVelocity.lengthSquared()<.65*.65;
   item.rest=slow?item.rest+dt:0;
   // A packed, supported lower layer is static. Leave the visible top loose.
   if(!surface.has(item)&&p.y+objectReach(item)<spec.height&&item.contactAge>.32&&(item.rest>.22||(item.contactAge>1.25&&p.y<top-r*1.25&&b.velocity.y>-.32))){lock(item);continue}
   // Sleep the top naturally once the drop has finished; tilt/drag wakes only this layer.
   if(dropped===items.length&&elapsed-lastSpawn>1.3&&quiet>.45&&item.contactAge>.35&&item.rest>.35)b.sleep();
  }
  complete=dropped===items.length&&elapsed-lastSpawn>1.65&&landed.length===items.length&&items.every(i=>i.active&&i.body.position.y+objectReach(i)<spec.height+.025);
  // Guarantee a quiet pile after the settling window, without freezing unsupported falling objects.
  if(complete&&quiet>1.7&&elapsed-lastSpawn>2.2){
   for(const item of items)if(item.active&&!item.locked&&!item.removed&&item.contactAge>.5&&item.body.position.y<spec.height-.08&&item.body.velocity.y>-.48){
    if(!surface.has(item))lock(item);else item.body.sleep();
   }
  }
 }
 function remove(item){if(item.active&&!item.removed){world.removeBody(item.body);item.removed=true}}
 return{...spec,world,items,step,remove,get elapsed(){return elapsed},get complete(){return complete},get dropped(){return dropped}};
}
