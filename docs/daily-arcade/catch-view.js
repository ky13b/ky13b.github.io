import * as T from './vendor/three.module.min.js';
import {sampleCatch,sampleRotation,segment} from './catch-physics.js?v=5';
import {catchItemParts} from './catch-items.js?v=2';
import {catchSetup} from './catch-setups.js?v=1';
import {catchCameraBounds} from './catch-camera.js?v=1';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),css=h=>'#'+h.toString(16).padStart(6,'0');
const caughtCol=0xd4ff65,missCol=0x374151;
export function createCatchView(original){
 let canvas=original,renderer=null,ctx=null,scene,camera,group=null,c=null,sim=null,balls=[],gates=[],w=0,h=0,angle=.48,drag=null,disposed=false,rank=[],flatModels=[],projection=null,decorations=[];
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.setClearColor(0,0);scene=new T.Scene();camera=new T.OrthographicCamera(-8,8,7,-7,.1,100);scene.add(new T.HemisphereLight(0xcff3ff,0x492762,2.0));let main=new T.DirectionalLight(0xfff8e8,3);main.position.set(-7,12,8);main.castShadow=true;main.shadow.mapSize.set(1024,1024);Object.assign(main.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:25});main.shadow.bias=-.0002;main.shadow.normalBias=.02;scene.add(main);let rim=new T.DirectionalLight(0x7da0ff,2);rim.position.set(6,6,-7);scene.add(rim)}catch{try{renderer?.dispose()}catch{}renderer=null;canvas=original.cloneNode(false);original.replaceWith(canvas);ctx=canvas.getContext('2d')}
 canvas.dataset.renderer=renderer?'webgl':'canvas2d';
 const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.38,metalness:.24,...props});
 function mesh(geo,material,x=0,y=0,z=0,shadow=true,parent=group){const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m}
 const box=(sx,sy,sz,material,x=0,y=0,z=0,shadow=true,parent=group)=>mesh(new T.BoxGeometry(sx,sy,sz),material,x,y,z,shadow,parent);
 function beam(a,b,r,m){let v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v),obj=mesh(new T.CylinderGeometry(r,r,d.length(),10),m,...v.addScaledVector(d,.5).toArray());obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return obj}
 const ring=(r,t,m,x,y,z)=>{let o=mesh(new T.TorusGeometry(r,t,8,48),m,x,y,z);o.rotation.x=Math.PI/2;return o};
 function basePolygon(vertices,height,m){let shape=new T.Shape();vertices.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();const obj=mesh(new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false}),m);obj.rotation.x=-Math.PI/2;return obj}
 function itemGeometry(p,low=false){
  if(p.kind==='sphere'){let g=new T.SphereGeometry(1,low?8:16,low?6:12);g.scale(...p.size);return g}
  if(p.kind==='cylinder')return new T.CylinderGeometry(p.size[0],p.size[0],p.size[1],low?8:16);
  if(p.kind==='taper')return new T.CylinderGeometry(p.size[0],p.size[1],p.size[2],low?8:16);
  if(p.kind==='torus')return new T.TorusGeometry(p.size[0],p.size[1],low?5:8,low?9:16);
  return new T.BoxGeometry(...p.size);
 }
 function makeFlatModels(){flatModels=c.balls.map(o=>catchItemParts(c.scene.kind,c.r,o.color).map(p=>{const g=itemGeometry(p,true),v=g.attributes.position,index=g.index,rotation=new T.Quaternion().setFromEuler(new T.Euler(...p.rot)),offset=new T.Vector3(...p.pos),verts=[];for(let i=0;i<v.count;i++)verts.push(new T.Vector3().fromBufferAttribute(v,i).applyQuaternion(rotation).add(offset));const faces=[];for(let i=0;i<(index?.count||v.count);i+=3){const a=index?index.getX(i):i,b=index?index.getX(i+1):i+1,d=index?index.getX(i+2):i+2;const n=verts[b].clone().sub(verts[a]).cross(verts[d].clone().sub(verts[a])).normalize();faces.push({a,b,d,n})}g.dispose();return{verts,faces,color:p.color}}))}
 function build(){
  if(!renderer||!c)return;clear();group=new T.Group();scene.add(group);let d=c.scene,sx=c.stageX,sz=c.stageZ,source=c.source,H=source.y+.85;
  let steel=mat(d.structure),dark=mat(0x101b37,{metalness:.44}),bright=mat(d.accent,{emissive:d.accent,emissiveIntensity:.10}),rim=mat(d.glass,{emissive:d.glass,emissiveIntensity:.25}),ground=mat(d.ground,{metalness:.08,roughness:.78}),glass=new T.MeshPhysicalMaterial({color:d.glass,transparent:true,opacity:.25,roughness:.14,metalness:.06,depthWrite:false,side:T.DoubleSide}),shield=new T.MeshPhysicalMaterial({color:0xb3d9ef,transparent:true,opacity:.09,roughness:.22,depthWrite:false,side:T.DoubleSide});
  box(sx*2+.4,.25,sz*2+.4,dark,0,-.34,0);box(sx*2+.18,.22,sz*2+.18,ground,0,-.11,0);
  for(let s of [-1,1]){box(.18,.42,sz*2+.18,steel,s*(sx+.09),.21,0);box(sx*2+.18,.42,.18,steel,0,.21,s*(sz+.09));box(.19,.045,sz*2+.18,rim,s*(sx+.09),.44,0);box(sx*2+.18,.045,.19,rim,0,.44,s*(sz+.09));box(.18,c.wallHeight-.42,sz*2+.18,shield,s*(sx+.09),(.42+c.wallHeight)/2,0,false);box(sx*2+.18,c.wallHeight-.42,.18,shield,0,(.42+c.wallHeight)/2,s*(sz+.09),false)}
  const lines=[];const line=(a,b)=>lines.push(new T.Vector3(...a),new T.Vector3(...b));let color=0x91b5ca;
  if(d.id==='sports'){color=0xffefc1;for(let s of [-1,1]){line([-sx+.45,.013,s*(sz-.5)],[sx-.45,.013,s*(sz-.5)]);line([s*(sx-.45),.013,-sz+.5],[s*(sx-.45),.013,sz-.5])}line([0,.014,-sz+.5],[0,.014,sz-.5]);ring(1.62,.017,mat(color),0,.012,0)}
  else if(d.id==='orchard'){color=0xc6b675;for(let x=-sx+.5;x<sx;x+=.8)line([x,.012,-sz],[x,.012,sz])}
  else if(d.id==='treasure'){color=0x98c3bb;for(let z=-sz+.5;z<sz;z+=.65)line([-sx,.012,z],[sx,.012,z]);for(let x=-sx+.7;x<sx;x+=1.3)line([x,.012,-sz],[x,.012,sz])}
  else{for(let i=-Math.floor(sz);i<=sz;i++)line([-sx,.012,i],[sx,.012,i]);for(let i=-Math.floor(sx);i<=sx;i++)line([i,.012,-sz],[i,.012,sz])}
  group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),new T.LineBasicMaterial({color,transparent:true,opacity:.31})));
  const ox=source.x,oz=source.z,yy=source.y,sw=source.width,sd=source.depth;
  // Different support machines with each release footprint left unobstructed.
  if(d.id==='factory'){
   const x=-sx+.9,z=-sz+.75;for(let k of [0,.70]){box(.22,H+.65,.22,steel,x+k,(H+.65)/2,z);box(.48,.18,.52,dark,x+k,.09,z)}for(let y=.35;y<H;y+=.75)beam([x,y,z],[x+.70,y+.64,z],.05,bright);
   beam([x+.3,H+.65,z],[x+.3,H+.65,oz],.13,steel);beam([x+.3,H+.65,oz],[ox,H+.65,oz],.15,steel);box(.62,.28,.60,bright,ox,H+.65,oz);for(let i of [-1,1])for(let j of [-1,1])beam([ox,H+.45,oz],[ox+i*sw/2,yy+.63,oz+j*sd/2],.025,steel)
  }else if(d.id==='candy'){
   let z=-sz+.60;for(let x of [-1,1]){mesh(new T.CylinderGeometry(.20,.32,H+.30,18),bright,x*(sw*.52), (H+.30)*.5,z);beam([x*sw*.52,H+.3,z],[ox+x*sw*.52,H+.3,oz],.12,steel)}
   let r=Math.max(sw,sd)*.61;ring(r,.12,bright,ox,yy+.22,oz);ring(r*.94,.085,rim,ox,yy+.95,oz);ring(r*.70,.08,bright,ox,yy+1.60,oz);for(let a=0;a<Math.PI*2;a+=Math.PI/4){beam([ox+Math.cos(a)*r,yy+.22,oz+Math.sin(a)*r],[ox+Math.cos(a)*r*.94,yy+.95,oz+Math.sin(a)*r*.94],.025,glass);beam([ox+Math.cos(a)*r*.94,yy+.95,oz+Math.sin(a)*r*.94],[ox+Math.cos(a)*r*.70,yy+1.60,oz+Math.sin(a)*r*.70],.025,glass)}
   mesh(new T.CylinderGeometry(.47,.62,.26,20),bright,ox,yy+1.72,oz);
  }else if(d.id==='orchard'){
   const bark=mat(0x7a4d31,{roughness:.9,metalness:0}),leaf=mat(0x518b43,{roughness:.85,metalness:0});for(let x of [-sx+.85,sx-.85]){mesh(new T.CylinderGeometry(.19,.39,H+.55,10),bark,x,(H+.55)/2,-sz+.9);for(let s of [-1,1]){beam([x,H-.5,-sz+.9],[x+s*.45,H+.45,-sz+.9+s*.5],.16,bark);mesh(new T.IcosahedronGeometry(.85,1),leaf,x+s*.45,H+.6,-sz+.9+s*.5)}}
   beam([-sx+.85,H+.05,-sz+.9],[sx-.85,H+.05,-sz+.9],.17,bark);beam([0,H+.05,-sz+.9],[ox,H+.05,oz],.14,bark);for(let i of [-1,1])for(let j of [-1,1])beam([ox,H+.05,oz],[ox+i*sw/2,yy+.46,oz+j*sd/2],.025,bright)
  }else if(d.id==='recycle'){
   for(let x of [-sx+.85,sx-.85]){box(.28,yy,.28,steel,x,yy/2,oz-sd/2-.48);box(.60,.16,.60,dark,x,.08,oz-sd/2-.48);beam([x,yy-.25,oz-sd/2-.48],[ox,yy-.25,oz-sd/2-.28],.12,steel)}
   for(let z of [oz-sd/2-.31,oz+sd/2+.31]){box(sx*2-1,.24,.26,steel,0,yy+.02,z);for(let x=-sx+.65;x<sx-.5;x+=.48){let roll=mesh(new T.CylinderGeometry(.12,.12,.24,12),bright,x,yy+.24,z);roll.rotation.x=Math.PI/2}}
   box(.4,.4,.5,bright,-sx+.55,yy+.20,oz-sd/2-.31)
  }else if(d.id==='sports'){
   for(let s of [-1,1]){let x=s*(sx-.85),z=-sz+.85;box(.30,H+.45,.30,steel,x,(H+.45)/2,z);box(.60,.45,.62,bright,x,.22,z);beam([x,H+.45,z],[x,H+.45,oz],.13,steel);beam([x,H+.45,oz],[ox+s*sw/2,H+.45,oz],.13,steel)}
   beam([ox-sw/2,H+.45,oz],[ox+sw/2,H+.45,oz],.11,bright);for(let i of [-1,1])for(let j of [-1,1])beam([ox+i*sw/2,H+.45,oz],[ox+i*sw/2,yy+.70,oz+j*sd/2],.028,steel)
  }else if(d.id==='treasure'){
   const mast=mat(0x744929,{roughness:.78,metalness:0}),rope=mat(0xe6bf78,{roughness:.9,metalness:0});for(let s of [-1,1]){let x=s*(sx-.9),z=-sz+.75;mesh(new T.CylinderGeometry(.19,.3,H+.65,12),mast,x,(H+.65)/2,z);beam([x,H+.65,z],[ox+s*sw/2,H+.28,oz],.05,rope);for(let j=0;j<4;j++)ring(.23,.025,rope,x,.35+j*.08,z)}
   beam([-sx+.9,H+.65,-sz+.75],[sx-.9,H+.65,-sz+.75],.16,mast);for(let i of [-1,1])for(let j of [-1,1])beam([ox+i*sw/2,H+.28,oz],[ox+i*sw/2,yy+.60,oz+j*sd/2],.03,rope)
  }
  for(const p of decorations){const m=mat(p.color,{roughness:.45,metalness:.20});if(p.kind==='beam'){beam(p.a,p.b,p.r,m);continue}let o=mesh(itemGeometry(p),m,...p.pos);o.rotation.set(...p.rot)}
  // Two release gates. Their dimensions are derived from the actual initial piece footprint.
  gates=[box(sw/2,.10,sd,steel,ox-sw/4,yy,oz),box(sw/2,.10,sd,steel,ox+sw/4,yy,oz)];
  for(let g of gates){for(let j=-2;j<=2;j++){let line=mesh(new T.BoxGeometry(sw*.44,.015,.055),bright,0,.059,sd*j*.18,false,g)}}
  for(let s of [-1,1]){box(.08,.55,sd+.08,bright,ox+s*sw/2,yy+.32,oz,false);box(sw,.08,.08,rim,ox,yy+.59,oz+s*sd/2,false)}
  // Six different target cross sections, with geometry exactly matching collision edges.
  const b=c.bucket,top=.26+b.height,base=mat(d.structure,{roughness:.56});basePolygon(b.vertices,.26,base);
  for(let i=0;i<b.vertices.length;i++){const a=b.vertices[i],v=b.vertices[(i+1)%b.vertices.length],e=segment(a,v);let wall=box(e.len+.12,b.height,.12,glass,e.x,.26+b.height/2,e.z,false);wall.rotation.y=e.angle;wall.renderOrder=3;let lip=box(e.len+.10,.075,.065,rim,e.x,top,e.z);lip.rotation.y=e.angle;box(.065,b.height,.065,rim,a[0],.26+b.height*.5,a[1]);
   if(['orchard','treasure','recycle','factory'].includes(d.id)||['crate','cart','planter','case','sack','basket','mesh'].includes(d.targetStyle)){for(let j=0;j<3;j++){let o=box(e.len+.05,.046,.13,steel,e.x,.36+j*b.height*.28,e.z,false);o.rotation.y=e.angle}}
   if(d.id==='sports'||['basket','mesh'].includes(d.targetStyle)){for(let j=0;j<5;j++){let q=(j+1)/6;beam([a[0]+(v[0]-a[0])*q,.26,a[1]+(v[1]-a[1])*q],[a[0]+(v[0]-a[0])*(1-q),top,a[1]+(v[1]-a[1])*(1-q)],.012,rim)}}
  }
  if(d.targetStyle==='cart'||d.targetStyle==='case'){for(let a of [-1,1]){let w=mesh(new T.CylinderGeometry(.16,.16,.12,12),dark,b.x+a*b.width*.41,.17,b.z+b.depth*.52);w.rotation.z=Math.PI/2}}
  if(d.targetStyle==='pot'||d.targetStyle==='planter'){for(const v of b.vertices)box(.085,b.height*.91,.085,steel,v[0],.26+b.height*.49,v[1])}
  if(d.targetStyle==='bowl'||d.targetStyle==='tray'){for(let i=0;i<b.vertices.length;i++){let e=segment(b.vertices[i],b.vertices[(i+1)%b.vertices.length]);let trim=box(e.len+.08,.09,.15,bright,e.x,.35,e.z,false);trim.rotation.y=e.angle}}
  for(const o of c.bumpers){mesh(new T.SphereGeometry(o.r,24,14),mat(d.accent,{emissive:d.accent,emissiveIntensity:.22}),o.x,o.y,o.z);ring(o.r*.93,.035,rim,o.x,o.y,o.z);beam([o.x,o.y+o.r,o.z],[o.x,H+.20,o.z],.018,steel)}
  // All decorations are part of ONE object and rotate with its collision body.
  balls=c.balls.map(o=>{const piece=new T.Group();group.add(piece);piece.position.set(o.x,o.y,o.z);const parts=catchItemParts(d.kind,c.r,o.color).map(p=>{const m=mesh(itemGeometry(p),mat(p.color,{roughness:.37,metalness:d.kind==='trophy'?.48:.13,emissive:p.color,emissiveIntensity:.06}),...p.pos,true,piece);m.rotation.set(...p.rot);return{mesh:m,base:new T.Color(p.color)}});return{piece,parts}});

 }
 function clear(){if(!group)return;scene.remove(group);let geometries=new Set(),materials=new Set();group.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material)});geometries.forEach(geo=>geo.dispose());materials.forEach(m=>m.dispose());group=null;balls=[];gates=[]}
 function resize(){const ww=Math.max(1,canvas.clientWidth),hh=Math.max(1,canvas.clientHeight);if(w===ww&&h===hh)return;w=ww;h=hh;if(renderer){renderer.setSize(w,h,false)}else{const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}}
 function prepareProjection(time){const {x,z,cx,cz,bottom,top}=catchCameraBounds(c,time),a=Math.cos(angle),b=Math.sin(angle),pts=[];for(const xx of [cx-x,cx+x])for(const zz of [cz-z,cz+z])for(const yy of [bottom,top]){const X=xx*a-zz*b,Z=xx*b+zz*a;pts.push([X,Z*.49-yy*.86])}const minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0])),minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));projection={a,b,s:Math.min(w*.93/(maxX-minX),h*.91/(maxY-minY)),cx:(minX+maxX)/2,cy:(minY+maxY)/2}}
 function fallbackProjection(p){const {a,b,s,cx,cy}=projection,x=p[0]*a-p[2]*b,z=p[0]*b+p[2]*a;return{x:w/2+(x-cx)*s,y:h/2+(z*.49-p[1]*.86-cy)*s,depth:z+p[1]*.30,s}}
 function fitCamera(time){
  const {x,z,cx:focusX,cz:focusZ,bottom,top}=catchCameraBounds(c,time),middle=(bottom+top)/2,aspect=w/Math.max(1,h);camera.position.set(focusX+Math.sin(angle)*22,middle+12.5,focusZ+Math.cos(angle)*22);camera.lookAt(focusX,middle,focusZ);camera.updateMatrixWorld(true);const points=[];for(const xx of [focusX-x,focusX+x])for(const zz of [focusZ-z,focusZ+z])for(const yy of [bottom,top])points.push(new T.Vector3(xx,yy,zz).applyMatrix4(camera.matrixWorldInverse));
  const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x)),minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y)),cx=(minX+maxX)/2,cy=(minY+maxY)/2,span=Math.max((maxX-minX)/aspect,maxY-minY)*1.09;camera.left=cx-span*aspect/2;camera.right=cx+span*aspect/2;camera.top=cy+span/2;camera.bottom=cy-span/2;camera.updateProjectionMatrix();
 }
 const flatLight=new T.Vector3(.35,.74,.55).normalize(),appendQuat=new T.Quaternion(),tempVec=new T.Vector3(),tempNorm=new T.Vector3(),blendColor=new T.Color(),litColor=new T.Color(caughtCol),greyColor=new T.Color(missCol);
 function flatColor(hex,lit,miss,shade){blendColor.setHex(hex);if(lit)blendColor.lerp(litColor,.60);else if(miss)blendColor.lerp(greyColor,.72);return 'rgb('+[blendColor.r,blendColor.g,blendColor.b].map(f=>Math.round(Math.min(255,(Math.pow(f,1/2.2)*255)*shade+8))).join(',')+')'}
 function drawItemFlat(i,p,t,n){const lit=n>=0&&rank[i]>=0&&rank[i]<n,miss=n>=0&&!sim.caught[i],parts=flatModels[i],faces=[];if(t<0)appendQuat.set(0,0,0,1);else appendQuat.set(...sampleRotation(sim,t,i));for(const part of parts){const verts=part.verts.map(v=>{tempVec.copy(v).applyQuaternion(appendQuat);return fallbackProjection([p[0]+tempVec.x,p[1]+tempVec.y,p[2]+tempVec.z])});for(const f of part.faces){const a=verts[f.a],b=verts[f.b],d=verts[f.d],cross=(b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x);if(cross>=-.015)continue;tempNorm.copy(f.n).applyQuaternion(appendQuat);const shade=.51+.48*Math.max(0,tempNorm.dot(flatLight))+(lit?.12:0);faces.push({a,b,d,depth:(a.depth+b.depth+d.depth)/3,col:flatColor(part.color,lit,miss,shade)})}}faces.sort((a,b)=>a.depth-b.depth);for(const f of faces){ctx.beginPath();ctx.moveTo(f.a.x,f.a.y);ctx.lineTo(f.b.x,f.b.y);ctx.lineTo(f.d.x,f.d.y);ctx.closePath();ctx.fillStyle=f.col;ctx.fill();ctx.strokeStyle=f.col;ctx.lineWidth=.36;ctx.stroke()}}
 function poly(v,fill,stroke='#4b90bc',lw=1){const p=v.map(fallbackProjection);ctx.beginPath();p.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
 function line(a,b,color,width=2){const A=fallbackProjection(a),B=fallbackProjection(b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.stroke()}
 function ball(p,r,color,shade=false){let q=fallbackProjection(p),n=q.s*r;ctx.beginPath();ctx.arc(q.x,q.y,n,0,Math.PI*2);let g=ctx.createRadialGradient(q.x-n*.30,q.y-n*.30,0,q.x,q.y,n);g.addColorStop(0,shade?'#687486':'#fff');g.addColorStop(.35,color);g.addColorStop(1,shade?'#182334':'#273154');ctx.fillStyle=g;ctx.fill()}
 function flatDecoration(p){
  if(p.kind==='beam'){line(p.a,p.b,css(p.color),Math.max(1,p.r*projection.s*2));return}
  const q=new T.Quaternion().setFromEuler(new T.Euler(...p.rot)),center=new T.Vector3(...p.pos),world=v=>new T.Vector3(...v).applyQuaternion(q).add(center).toArray();
  if(p.kind==='torus'){let ring=Array.from({length:24},(_,i)=>world([Math.cos(i*Math.PI/12)*p.size[0],Math.sin(i*Math.PI/12)*p.size[0],0]));for(let i=0;i<ring.length;i++)line(ring[i],ring[(i+1)%ring.length],css(p.color),Math.max(1,p.size[1]*projection.s*2));return}
  if(p.kind==='sphere'){ball(p.pos,Math.max(...p.size),css(p.color));return}
  let sx=p.kind==='cylinder'?p.size[0]*2:p.size[0],sy=p.size[1],sz=p.kind==='cylinder'?p.size[0]*2:p.size[2],v=[[-sx/2,-sy/2,-sz/2],[sx/2,-sy/2,-sz/2],[sx/2,-sy/2,sz/2],[-sx/2,-sy/2,sz/2],[-sx/2,sy/2,-sz/2],[sx/2,sy/2,-sz/2],[sx/2,sy/2,sz/2],[-sx/2,sy/2,sz/2]].map(world);
  let faces=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]].map(f=>{let pts=f.map(i=>v[i]);return{pts,depth:pts.reduce((n,v)=>n+fallbackProjection(v).depth,0)/4}}).sort((a,b)=>a.depth-b.depth);for(const f of faces)poly(f.pts,css(p.color),'#26354a',.7)
 }
 function flatDraw(t,n){
  if(!ctx)return;prepareProjection(t);const dpr=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const d=c.scene,sx=c.stageX,sz=c.stageZ,S=c.source,ox=S.x,oz=S.z,y=S.y,H=y+.95,a=css(d.accent),s=css(d.structure),rim=css(d.glass),hw=S.width/2,hd=S.depth/2;
  poly([[-sx,0,-sz],[sx,0,-sz],[sx,0,sz],[-sx,0,sz]],css(d.ground),rim,2);for(let i=-Math.floor(sz);i<sz;i++)line([-sx,.012,i],[sx,.012,i],'#a9c4db38',1);for(let i=-Math.floor(sx);i<sx;i++)line([i,.012,-sz],[i,.012,sz],'#a9c4db38',1);
  if(d.id==='factory'){for(let x of [-sx+.8,-sx+1.45]){line([x,0,-sz+.7],[x,H+.6,-sz+.7],s,5)}for(let z=.4;z<H;z+=.7)line([-sx+.8,z,-sz+.7],[-sx+1.45,z+.55,-sz+.7],a,3);line([-sx+1.1,H+.6,-sz+.7],[-sx+1.1,H+.6,oz],s,6);line([-sx+1.1,H+.6,oz],[ox,H+.6,oz],s,6)}
  else if(d.id==='candy'){let R=Math.max(hw,hd)*1.2;for(let x of [-1,1])line([x*hw,0,-sz+.6],[x*hw,H+.3,-sz+.6],a,6);for(let j=0;j<3;j++){let yy=y+.2+j*.7,rr=R*(1-j*.12),v=Array.from({length:24},(_,i)=>[ox+rr*Math.cos(i*Math.PI/12),yy,oz+rr*Math.sin(i*Math.PI/12)]);poly(v,'#ffffff08',a,2)}}
  else if(d.id==='orchard'){for(let x of [-sx+.8,sx-.8]){line([x,0,-sz+.8],[x,H+.5,-sz+.8],'#845d37',9);ball([x,H+.35,-sz+.8],.85,'#74a44f');line([x,H+.05,-sz+.8],[ox,H+.05,oz],a,3)}}
  else if(d.id==='recycle'){for(let x of [-sx+.7,sx-.7])line([x,0,oz-hd-.3],[x,y,oz-hd-.3],s,6);for(let z of [oz-hd-.3,oz+hd+.3]){line([-sx+.5,y,z],[sx-.5,y,z],s,8);for(let x=-sx+.6;x<sx-.5;x+=.5)line([x,y+.08,z-.12],[x,y+.08,z+.12],a,2)}}
  else if(!d.setup){for(let x of [-sx+.75,sx-.75]){line([x,0,-sz+.7],[x,H+.4,-sz+.7],s,d.id==='sports'?7:9);line([x,H+.4,-sz+.7],[ox,H+.3,oz],a,3)}}
  for(const p of decorations)flatDecoration(p);
  const rail=[[-sx,.40,-sz],[sx,.40,-sz],[sx,.40,sz],[-sx,.40,sz]];for(let i=0;i<4;i++)line(rail[i],rail[(i+1)%4],rim,3);
  if(t<.68){let k=t<0?0:clamp(t/.28,0,1)*hw;poly([[ox-hw-k,y,oz-hd],[ox-k,y,oz-hd],[ox-k,y,oz+hd],[ox-hw-k,y,oz+hd]],s,a);poly([[ox+k,y,oz-hd],[ox+hw+k,y,oz-hd],[ox+hw+k,y,oz+hd],[ox+k,y,oz+hd]],s,a)}
  let b=c.bucket,bot=b.vertices.map(([x,z])=>[x,.26,z]),upper=bot.map(p=>[p[0],.26+b.height,p[2]]);poly(bot,s,rim,1.5);
  const pieces=c.balls.map((o,i)=>({i,p:t<0?[o.x,o.y,o.z]:sampleCatch(sim,t,i),col:o.color}));pieces.sort((a,b)=>fallbackProjection(a.p).depth-fallbackProjection(b.p).depth);
  for(const o of c.bumpers){line([o.x,o.y+o.r,o.z],[o.x,H+.2,o.z],'#95a0bd88',1);ball([o.x,o.y,o.z],o.r,a)}
  for(const o of pieces)drawItemFlat(o.i,o.p,t,n);
  for(let i=0;i<bot.length;i++){let j=(i+1)%bot.length;poly([bot[i],bot[j],upper[j],upper[i]],rim+'19',rim,1.3);if(d.targetStyle){for(let k of [0.33,.66])line([bot[i][0],.26+b.height*k,bot[i][2]],[bot[j][0],.26+b.height*k,bot[j][2]],s,1.4)}}poly(upper,rim+'08',rim,2);
 }
 function draw(time=-1,n=-1){if(!c||disposed)return;resize();
  if(renderer){fitCamera(time);
   for(let i=0;i<balls.length;i++){const o=c.balls[i],p=time<0?[o.x,o.y,o.z]:sampleCatch(sim,time,i),{piece,parts}=balls[i],lit=n>=0&&rank[i]>=0&&rank[i]<n,miss=n>=0&&!sim.caught[i];piece.position.set(...p);if(time<0)piece.quaternion.set(0,0,0,1);else piece.quaternion.set(...sampleRotation(sim,time,i));for(const {mesh,base} of parts){mesh.material.color.copy(base);if(lit)mesh.material.color.lerp(litColor,.60);else if(miss)mesh.material.color.lerp(greyColor,.72);mesh.material.emissive.setHex(lit?caughtCol:0);mesh.material.emissiveIntensity=lit?.42:0}}

   const open=time<0?0:c.source.width*.52*clamp(time/.28,0,1);gates.forEach((g,i)=>{g.position.x=c.source.x+(i?1:-1)*(c.source.width/4+open);g.visible=time<.68});renderer.render(scene,camera);
  }else flatDraw(time,n)
 }
 function load(config,physical){c=config;sim=physical;decorations=catchSetup(c);let ct=0;rank=sim.caught.map(v=>v?ct++:-1);if(!renderer)makeFlatModels();build();draw(-1)}
 canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.setPointerCapture?.(e.pointerId);drag={x:e.clientX,a:angle,id:e.pointerId}});canvas.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)angle=drag.a-(e.clientX-drag.x)*.009});canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
 const obs=new ResizeObserver(resize);obs.observe(canvas);resize();
 return{load,draw,rotate(by=.55){angle+=by},get fallback(){return !renderer},dispose(){disposed=true;obs.disconnect();clear();renderer?.dispose()}};
}
