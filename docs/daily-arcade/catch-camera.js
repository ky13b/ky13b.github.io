const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
export function catchCameraBounds(c,time=-1){
 const x=Math.max(c.stageX+.65,Math.abs(c.source.x)+c.source.width/2+.6),z=Math.max(c.stageZ+.65,Math.abs(c.source.z)+c.source.depth/2+.6),top=Math.max(c.source.y+2.2,...c.balls.map(o=>o.y+c.extent+.1));
 const full={x,z,cx:0,cz:0,bottom:-.48,top,zoom:0};if(time<0)return full;
 const impact=Math.sqrt(2*Math.max(.1,c.height-c.bucket.height-.26)/7.9),u=clamp((time-.18)/(impact+.62),0,1),zoom=u*u*(3-2*u),b=c.bucket;
 const tightX=Math.max(b.width*.93,c.stageX*.57,2.6),tightZ=Math.max(b.depth*.93,c.stageZ*.57,2.6),tightTop=Math.max(3.4,b.height+2.05);
 return {x:mix(x,tightX,zoom),z:mix(z,tightZ,zoom),cx:b.x*zoom,cz:b.z*zoom,bottom:mix(-.48,-.30,zoom),top:mix(top,tightTop,zoom),zoom}
}
