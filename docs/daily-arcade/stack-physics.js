import * as C from './vendor/cannon-es.js';
import {hash,rng,PALETTE} from './core.js?v=3';
import {normalizeAngle,snapAngle} from './stack-queue.js';
export const UNIT=.85,PLATE=3.65;
export const SHAPES=[
 {name:'Foundation',rects:[[-1.5,-.4,3,.8]]},
 {name:'Long beam',rects:[[-1.65,-.33,3.3,.66]]},
 {name:'Brick',rects:[[-1,-.48,2,.96]]},
 {name:'Square',rects:[[-.62,-.62,1.24,1.24]]},
 {name:'Tall pillar',rects:[[-.43,-1.15,.86,2.3]]},
 {name:'Corner L',rects:[[-1,-.5,2,1],[-1,.5,1,1]]},
 {name:'T block',rects:[[-1.5,.0,3,1],[-.5,-1,1,1]]},
 {name:'Stair',rects:[[-1.5,-1,2,1],[-.5,0,2,1]]},
 {name:'Plus',rects:[[-1.5,-.5,3,1],[-.5,-1.5,1,1],[-.5,.5,1,1]]},
 {name:'Bridge',rects:[[-1.5,.3,3,.7],[-1.5,-.9,.7,1.2],[.8,-.9,.7,1.2]]},
 {name:'Step',rects:[[-1.3,-.45,2.6,.9],[.4,.45,.9,.9]]},
 {name:'Wedge',poly:[[-1.1,-.55],[1.1,-.55],[-1.1,.8]]}
].map((shape,id)=>{
 let cx=0,cy=0,area=0;
 if(shape.rects)for(const [x,y,w,h] of shape.rects){const a=w*h;area+=a;cx+=(x+w/2)*a;cy+=(y+h/2)*a}
 else{for(let i=0;i<shape.poly.length;i++){const a=shape.poly[i],b=shape.poly[(i+1)%shape.poly.length],cross=a[0]*b[1]-b[0]*a[1];area+=cross/2;cx+=(a[0]+b[0])*cross/6;cy+=(a[1]+b[1])*cross/6}}
 cx/=area;cy/=area;
 const rects=shape.rects?.map(([x,y,w,h])=>[(x-cx)*UNIT,(y-cy)*UNIT,w*UNIT,h*UNIT]);
 const poly=shape.poly?.map(([x,y])=>[(x-cx)*UNIT,(y-cy)*UNIT]);
 const vertices=poly||rects.flatMap(([x,y,w,h])=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
 return {...shape,id,rects,poly,vertices,mass:Math.max(.3,Math.abs(area)*.5)};
});
export function stackSeed(date){return hash('DAILY-ARCADE-STACK-V1:'+date)}
export function pieceFor(seed,index){
 const rand=rng(hash(seed+':piece:'+index));
 // A predictable opening foundation, then increasingly varied shapes.
 const choices=index===0?[0,1,2]:index===1?[2,3,4,5]:index<4?[1,2,3,4,5,6,7]:[1,2,3,4,5,6,7,8,9,10,11];
 return {shapeId:choices[Math.floor(rand()*choices.length)],color:PALETTE[Math.floor(rand()*PALETTE.length)]};
}
export function bounds(shape,angle=0){
 const c=Math.cos(angle),s=Math.sin(angle);let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
 for(const [x,y] of shape.vertices){const a=x*c-y*s,b=x*s+y*c;left=Math.min(left,a);right=Math.max(right,a);bottom=Math.min(bottom,b);top=Math.max(top,b)}
 return{left,right,top,bottom};
}
const V=(x,y,z=0)=>new C.Vec3(x,y,z);
function wedge(vertices){
 // Convex triangular prism. Vertex order corresponds to actual extruded model.
 const d=.52,vs=[...vertices.map(([x,y])=>V(x,y,-d)),...vertices.map(([x,y])=>V(x,y,d))];
 return new C.ConvexPolyhedron({vertices:vs,faces:[[2,1,0],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]]});
}
function createBody(piece,x,y,angle){
 const shape=SHAPES[piece.shapeId];const b=new C.Body({mass:shape.mass,position:V(x,y),linearDamping:.26,angularDamping:.40,allowSleep:true,sleepSpeedLimit:.10,sleepTimeLimit:.65});
 if(shape.rects)for(const [a,c,w,h] of shape.rects)b.addShape(new C.Box(V(w/2,h/2,.52)),V(a+w/2,c+h/2));
 else b.addShape(wedge(shape.poly));
 b.linearFactor.set(1,1,0);b.angularFactor.set(0,0,1);b.quaternion.setFromAxisAngle(V(0,0,1),angle);return b;
}
export function bodyAngle(body){const q=body.quaternion;return normalizeAngle(2*Math.atan2(q.z,q.w))}
export class Tower{
 constructor(snapshot=[]){this.reset(snapshot)}
 reset(snapshot=[]){
  const w=new C.World({gravity:V(0,-12,0),allowSleep:true});w.solver.iterations=24;w.solver.tolerance=.001;w.broadphase=new C.SAPBroadphase(w);w.defaultContactMaterial.friction=.65;w.defaultContactMaterial.restitution=.035;w.defaultContactMaterial.contactEquationStiffness=1e7;w.defaultContactMaterial.contactEquationRelaxation=5;
  const plate=new C.Body({mass:0,position:V(0,-.16),shape:new C.Box(V(PLATE/2,.16,.9))});w.addBody(plate);this.world=w;this.items=[];this.elapsed=0;this.quiet=0;this.settling=false;this.result=null;
  for(const p of snapshot){const b=createBody(p,p.x,p.y,normalizeAngle(p.angle));w.addBody(b);b.sleep();this.items.push({...p,body:b})}
 }
 get height(){return Math.max(0,...this.items.map(i=>i.body.position.y+bounds(SHAPES[i.shapeId],bodyAngle(i.body)).top))}
 get top(){return this.height}
 snapshot(){return this.items.map(i=>({shapeId:i.shapeId,color:i.color,x:i.body.position.x,y:i.body.position.y,angle:bodyAngle(i.body)}))}
 drop(piece,x,angle){
  if(this.settling)return false;angle=snapAngle(angle);const bnd=bounds(SHAPES[piece.shapeId],angle),height=this.height;
  this.before=this.snapshot();const y=height+.92-bnd.bottom;
  const b=createBody(piece,x,y,angle);for(const i of this.items)i.body.wakeUp();this.world.addBody(b);this.items.push({...piece,body:b});
  this.settling=true;this.elapsed=0;this.quiet=0;this.result=null;return true;
 }
 step(dt){
  if(!this.settling)return null;
  this.elapsed+=dt;this.world.step(dt);
  // Strict 2.5D plane; real gravity, contact and torque are still solved by Cannon.
  for(const {body:b} of this.items){b.position.z=0;b.velocity.z=0;b.quaternion.x=0;b.quaternion.y=0;b.quaternion.normalize();b.angularVelocity.x=0;b.angularVelocity.y=0}
  const fallen=this.items.some(i=>i.body.position.y+bounds(SHAPES[i.shapeId],bodyAngle(i.body)).top < -.65||Math.abs(i.body.position.x)>8);
  if(fallen||this.elapsed>7.5){this.settling=false;this.result={ok:false};return this.result}
  const still=this.items.every(i=>i.body.velocity.lengthSquared()<.32*.32&&i.body.angularVelocity.lengthSquared()<.42*.42);
  this.quiet=still?this.quiet+dt:0;
  if(this.elapsed>1.35&&this.quiet>.70){this.settling=false;for(const i of this.items)i.body.sleep();this.result={ok:true,height:Math.round(this.height*10)};return this.result}
  return null;
 }
}
