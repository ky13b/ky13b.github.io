import * as T from './vendor/three.module.min.js';
import {vehicleParts,packLayout,cargoParts} from './pack-model.js?v=2';
const lerp=(a,b,t)=>a+(b-a)*t,ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const pos=(m,p)=>m.position.set(...p);
const shade=(hex,s)=>'rgb('+[hex>>16&255,hex>>8&255,hex&255].map(v=>Math.max(0,Math.min(255,Math.round(v*s+12)))).join(',')+')';
export function createPackView(canvas,stage){
 let active=canvas,renderer=null,ctx=null,scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.01,100),root=new T.Group(),truck=new T.Group(),units=[],grid=null,layout=null,config=null,w=1,h=1,pix=1,angle=.61,tilt=.25,spinning=true,phase='idle',begin=0,first=0,fromAngle=angle,fromTilt=tilt,total=0,last=0,prev=0,frame=0,stop=false,drag=null,onCount=null,onEnd=null,dirty=true,baseH=5,unloadN=0,nextLaunch=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced)spinning=false;
 camera.position.set(0,0,18);scene.add(root);root.add(truck);
 scene.add(new T.HemisphereLight(0xe9f8ff,0x3b4168,2.5));
 for(const [c,i,p] of [[0xfff6dd,3.8,[5,6,7]],[0x73dbfc,2,[-6,2,4]],[0xb08dff,1.5,[1,2,-5]]]){const l=new T.DirectionalLight(c,i);l.position.set(...p);scene.add(l)}
 const marker=document.createElement('div');marker.className='cargo-active';marker.hidden=true;marker.setAttribute('aria-hidden','true');stage.append(marker);
 function fallback(){renderer?.dispose();renderer=null;const repl=active.cloneNode(false);active.replaceWith(repl);active=repl;ctx=active.getContext('2d');active.dataset.renderer='canvas2d';resize(true)}
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;active.dataset.renderer='webgl';active.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()},{once:true})}catch{fallback()}
 function mesh(g,geo,color,p,rot=[0,0,0],opacity=1){const mat=new T.MeshStandardMaterial({color,roughness:.37,metalness:.10,transparent:opacity<1,opacity,depthWrite:opacity>=1});const m=new T.Mesh(geo,mat);pos(m,p);m.rotation.set(...rot);m.userData.baseColor=color;g.add(m);return m}
 const box=(g,size,p,c,rot)=>mesh(g,new T.BoxGeometry(...size),c,p,rot);
 function geometry(p){
  if(p.kind==='cylinder')return new T.CylinderGeometry(p.size[0],p.size[0],p.size[1],16);
  if(p.kind==='taper')return new T.CylinderGeometry(p.size[0],p.size[1],p.size[2],16);
  if(p.kind==='torus')return new T.TorusGeometry(p.size[0],p.size[1],8,18);
  if(p.kind==='sphere'){const g=new T.SphereGeometry(1,12,8);g.scale(...p.size);return g;}
  return new T.BoxGeometry(...p.size);
 }
 function itemMesh(it){const g=new T.Group();for(const p of cargoParts(it))mesh(g,geometry(p),p.color,p.pos,p.rot,p.opacity);return g}
 function freeGroup(g){for(const m of [...g.children]){m.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});g.remove(m)}}
 function clear(){freeGroup(truck);for(const u of units){freeGroup(u.group);root.remove(u.group)}units=[];if(grid){scene.remove(grid);grid.geometry.dispose();grid.material.dispose();grid=null}marker.hidden=true}
 function gridLayout(){
  if(!config)return;layout=packLayout(config,w/h);
  if(grid){scene.remove(grid);grid.geometry.dispose();grid.material.dispose()}
  const verts=[],d=layout.spacing*.47;
  for(const t of layout.targets){let x=t.x,y=t.y,z=-.55;verts.push(x-d,y-d,z,x+d,y-d,z,x+d,y-d,z,x+d,y+d,z,x+d,y+d,z,x-d,y+d,z,x-d,y+d,z,x-d,y-d,z)}
  grid=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(verts,3)),new T.LineBasicMaterial({color:0x79aad4,opacity:.23,transparent:true}));grid.visible=phase!=='idle';scene.add(grid);
 }
 function fit(t){const a=w/h,target=layout?Math.max(layout.viewHeight,layout.viewWidth/a):baseH,height=lerp(baseH,target,t);camera.left=-height*a/2;camera.right=height*a/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
 function resize(force=false){const b=stage.getBoundingClientRect(),nw=Math.max(1,b.width),nh=Math.max(1,b.height);if(!force&&Math.abs(nw-w)<1&&Math.abs(nh-h)<1)return;w=nw;h=nh;dirty=true;if(renderer)renderer.setSize(w,h,false);else if(ctx){pix=Math.min(devicePixelRatio||1,1.4);active.width=Math.round(w*pix);active.height=Math.round(h*pix)}gridLayout();if(config)baseH=Math.max(3.5,bounds/Math.min(1,w/h));fit(phase==='idle'?0:1)}
 const observer=new ResizeObserver(()=>resize());observer.observe(stage);
 let bounds=5,center=new T.Vector3();
 function setModel(c){
  clear();config=c;phase='idle';total=0;unloadN=0;angle=.61;tilt=.26;spinning=!reduced;root.rotation.set(0,0,0);truck.position.set(0,0,0);truck.scale.setScalar(1);truck.rotation.set(0,0,0);dirty=true;
  for(const p of vehicleParts(c)){mesh(truck,p.kind==='box'?new T.BoxGeometry(...p.size):new T.CylinderGeometry(p.size[0],p.size[0],p.size[1],20),p.color,p.pos,p.rot,p.opacity)}
  const groups=new Map();
  for(const it of c.items){const g=itemMesh(it);root.add(g);pos(g,it.pos);groups.set(it.id,{item:it,group:g,orig:new T.Vector3(...it.pos),launch:-1});}
  units=c.unloadOrder.map(it=>groups.get(it.id));root.updateMatrixWorld(true);const box3=new T.Box3().setFromObject(root),size=box3.getSize(new T.Vector3());center=box3.getCenter(new T.Vector3());for(const u of units){u.orig.sub(center);u.group.position.copy(u.orig)}for(const m of truck.children)m.position.sub(center);
  bounds=Math.max(size.y,Math.hypot(size.x,size.z))*1.28;resize(true);baseH=Math.max(3.4,bounds/Math.min(1,w/h));fit(0);
 }
 function reset(){if(!config)return;phase='idle';total=0;unloadN=0;angle=.61;tilt=.26;spinning=!reduced;truck.position.set(0,0,0);truck.scale.setScalar(1);truck.rotation.set(0,0,0);for(const u of units){u.group.position.copy(u.orig);u.group.scale.setScalar(1);u.group.rotation.set(0,0,0);u.launch=-1;u.group.traverse(m=>{if(m.isMesh){m.material.emissive.setHex(0);m.material.emissiveIntensity=0}})}if(grid)grid.visible=false;marker.hidden=true;fit(0);dirty=true}
 function reveal(c,d){if(!config)return;const oldAngle=angle,oldTilt=tilt;reset();angle=oldAngle;tilt=oldTilt;fromAngle=((angle+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;fromTilt=tilt;spinning=false;begin=performance.now();phase='unload';onCount=c;onEnd=d;total=unloadN=0;onCount?.(0)}
 function update(now){
  if(!config)return;if(phase==='idle'){if(spinning)angle=(angle+Math.min(.05,(now-prev)/1000)*.35)%(Math.PI*2);root.rotation.set(tilt,angle,0);fit(0);return}
  const startTime=reduced?380:1100,move=ease((now-begin)/startTime),park=layout.park,fitT=move;
  root.rotation.set(lerp(fromTilt,0,move),lerp(fromAngle,0,move),0);truck.position.set(park.x*move,park.y*move,0);truck.scale.setScalar(lerp(1,park.scale,move));truck.rotation.set(lerp(0,.16,move),lerp(0,.40,move),0);fit(fitT);
  if(grid){grid.visible=true;grid.material.opacity=.23*move}
  const interval=reduced?45:Math.max(68,Math.min(180,6400/config.count)),flight=reduced?140:530;
  if(move>=1){if(!nextLaunch||unloadN===0)nextLaunch=now;
   if(phase!=='done'&&unloadN<units.length&&now>=nextLaunch){units[unloadN++].launch=now;nextLaunch=now+interval;}}
  const packed=new T.Quaternion().setFromEuler(truck.rotation),tmp=new T.Vector3();
  for(let i=0;i<units.length;i++){
   const u=units[i],target=layout.targets[i],p=u.launch<0?0:ease((now-u.launch)/flight);
   tmp.copy(u.orig).multiplyScalar(truck.scale.x).applyQuaternion(packed).add(truck.position);
   u.group.position.set(lerp(tmp.x,target.x,p),lerp(tmp.y,target.y,p)+Math.sin(p*Math.PI)*.58,lerp(tmp.z,target.z,p)+Math.sin(p*Math.PI)*.76);
   u.group.scale.setScalar(lerp(truck.scale.x,target.scale,p));u.group.rotation.copy(truck.rotation);u.group.rotation.x=lerp(truck.rotation.x,.28,p);u.group.rotation.y=lerp(truck.rotation.y,.34+Math.sin(p*Math.PI)*.7,p);u.group.rotation.z=Math.sin(p*Math.PI)*.20;
  }
  // Increment once per rendered update, even on slow classroom PCs.
  if(phase!=='done'&&total<units.length&&units[total].launch>=0&&now-units[total].launch>=flight){total++;onCount?.(total);dirty=true}
  for(let i=0;i<units.length;i++){const lit=i===total-1&&phase!=='done';units[i].group.traverse(m=>{if(m.isMesh){m.material.emissive.setHex(lit?0xa7ff3f:i<total?0x12523c:0);m.material.emissiveIntensity=lit?.85:i<total?.18:0}})}
  if(total&&phase!=='done'){
   const t=layout.targets[total-1],p=new T.Vector3(t.x,t.y,0).project(camera),q=new T.Vector3(t.x+layout.spacing*.47,t.y+layout.spacing*.47,0).project(camera);
   marker.style.left=((p.x+1)*w/2)+'px';marker.style.top=((1-p.y)*h/2)+'px';marker.style.width=((q.x-p.x)*w)+'px';marker.style.height=((q.y-p.y)*h)+'px';marker.textContent=total;marker.hidden=false;
  }
  if(total===units.length&&phase!=='done'&&now-units.at(-1).launch>=flight+220){phase='done';marker.hidden=true;dirty=true;onEnd?.();onEnd=null}
 }
 const shadeLight=new T.Vector3(.32,.7,.65),v=new T.Vector3(),nrm=new T.Vector3(),a3=new T.Vector3(),b3=new T.Vector3(),c3=new T.Vector3(),normalMatrix=new T.Matrix3();
 function paint(){
  if(renderer){renderer.render(scene,camera);return}if(!ctx)return;
  ctx.setTransform(pix,0,0,pix,0,0);ctx.clearRect(0,0,w,h);scene.updateMatrixWorld(true);
  if(grid?.visible){ctx.strokeStyle='rgba(121,170,212,'+grid.material.opacity+')';ctx.lineWidth=1;for(const t of layout.targets){const d=layout.spacing*.47;ctx.beginPath();for(const [i,p] of [[0,[-d,-d]],[1,[d,-d]],[2,[d,d]],[3,[-d,d]]]){v.set(t.x+p[0],t.y+p[1],-.55).project(camera);ctx[i?'lineTo':'moveTo']((v.x+1)*w/2,(1-v.y)*h/2)}ctx.closePath();ctx.stroke()}}
  const faces=[];root.traverse(o=>{if(!o.isMesh||o.material.opacity<.4)return;const p=o.geometry.attributes.position,ind=o.geometry.index,verts=[];normalMatrix.getNormalMatrix(o.matrixWorld);for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld).project(camera);verts.push([(v.x+1)*w/2,(1-v.y)*h/2,v.z])}const a=k=>ind?ind.getX(k):k;
   for(let j=0;j<(ind?.count||p.count);j+=3){const ia=a(j),ib=a(j+1),ic=a(j+2),u=verts[ia],v2=verts[ib],v3=verts[ic],cross=(v2[0]-u[0])*(v3[1]-u[1])-(v2[1]-u[1])*(v3[0]-u[0]);if(cross>=-.025)continue;a3.fromBufferAttribute(p,ia);b3.fromBufferAttribute(p,ib).sub(a3);c3.fromBufferAttribute(p,ic).sub(a3);nrm.crossVectors(b3,c3).applyMatrix3(normalMatrix).normalize();const br=.58+.51*Math.max(0,nrm.dot(shadeLight))+o.material.emissiveIntensity*.20;faces.push({u,v:v2,w:v3,z:(u[2]+v2[2]+v3[2])/3,col:shade(o.userData.baseColor,br)})}});
  faces.sort((a,b)=>b.z-a.z);for(const f of faces){ctx.fillStyle=f.col;ctx.strokeStyle=f.col;ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(f.u[0],f.u[1]);ctx.lineTo(f.v[0],f.v[1]);ctx.lineTo(f.w[0],f.w[1]);ctx.closePath();ctx.fill();ctx.stroke()}
 }
 function loop(now){if(stop)return;frame=requestAnimationFrame(loop);if(document.hidden){prev=now;return}if(!config)return;resize();if(phase==='done'&&!dirty){prev=now;return}update(now);prev=now;if(renderer||now-last>45||phase==='done'){last=now;paint();dirty=false}}
 frame=requestAnimationFrame(loop);resize(true);
 stage.addEventListener('pointerdown',e=>{if(phase!=='idle')return;spinning=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,tilt};stage.setPointerCapture?.(e.pointerId)});
 stage.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||phase!=='idle')return;angle=drag.angle+(e.clientX-drag.x)*.009;tilt=Math.max(-.73,Math.min(.85,drag.tilt+(e.clientY-drag.y)*.008))});
 const release=e=>{if(drag?.id===e.pointerId)drag=null};stage.addEventListener('pointercancel',release);stage.addEventListener('pointerup',release);
 return {setModel,reset,reveal,toggle(){if(phase==='idle')spinning=!spinning;return spinning},rotate(s){if(phase==='idle'){spinning=false;angle+=s*Math.PI/6}},get rotating(){return spinning},get fallback(){return !renderer},dispose(){stop=true;cancelAnimationFrame(frame);observer.disconnect();clear();marker.remove();renderer?.dispose()}};
}
