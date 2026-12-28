// All dimensions here are centimetres in the same world coordinates as the object.
export const RULER_LENGTH=10,RULER_HALF_WIDTH=1.4;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function rulerPoint(state,x,z){const a=state.angle,co=Math.cos(a),si=Math.sin(a);return [state.x+x*co+z*si,state.z-x*si+z*co]}
export function rulerLocal(state,x,z){const a=state.angle,co=Math.cos(a),si=Math.sin(a),dx=x-state.x,dz=z-state.z;return [dx*co-dz*si,dx*si+dz*co]}
export function rulerCorners(state){return [[-5,-RULER_HALF_WIDTH],[5,-RULER_HALF_WIDTH],[5,RULER_HALF_WIDTH],[-5,RULER_HALF_WIDTH]].map(([x,z])=>rulerPoint(state,x,z))}
export function rulerHit(state,x,z,tolerance=0){let p=rulerLocal(state,x,z);return Math.abs(p[0])<=RULER_LENGTH/2+tolerance&&Math.abs(p[1])<=RULER_HALF_WIDTH+tolerance}
export function clampRuler(state,stageW,stageD){
 const a=state.angle,co=Math.abs(Math.cos(a)),si=Math.abs(Math.sin(a)),hx=RULER_LENGTH/2*co+RULER_HALF_WIDTH*si,hz=RULER_LENGTH/2*si+RULER_HALF_WIDTH*co;
 const maxX=Math.max(0,stageW/2-hx-.15),maxZ=Math.max(0,stageD/2-hz-.15);
 return {...state,x:clamp(state.x,-maxX,maxX),z:clamp(state.z,-maxZ,maxZ)}
}
export function screenGround(px,py,w,h,span,angle,cY,y=.25){
 const sc=h/span,co=Math.cos(angle),si=Math.sin(angle),x=(px-w/2)/sc,z=((py-h*.5)/sc+(y-cY)*.76)/.65;
 return [x*co+z*si,-x*si+z*co]
}
export function groundScreen(x,z,w,h,span,angle,cY,y=.25){const sc=h/span,co=Math.cos(angle),si=Math.sin(angle);return [w/2+(x*co-z*si)*sc,h*.5+((x*si+z*co)*.65-(y-cY)*.76)*sc]}
