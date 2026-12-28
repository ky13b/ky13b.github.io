import * as T from './vendor/three.module.min.js';
import {explodedLayout} from './explode-model.js?v=4';
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
function geometry(p,low=false){
 const [a,b,c]=p.size;
 if(p.kind==='box')return new T.BoxGeometry(a,b,c);
 if(p.kind==='sphere'){const g=new T.SphereGeometry(1,low?10:18,low?7:11);g.scale(a,b,c);return g}
 if(p.kind==='torus')return new T.TorusGeometry(a,b,low?6:9,low?12:24);
 if(p.kind==='cone')return new T.ConeGeometry(a,b,low?10:18);
 return new T.CylinderGeometry(a,a,b,low?10:20);
}
function shade(hex,s){const r=hex>>16&255,g=hex>>8&255,b=hex&255;return 'rgb('+[r,g,b].map(v=>Math.min(255,Math.round(v*s+13))).join(',')+')'}
export function createExplodeView(canvas,stage){
 let active=canvas,renderer=null,ctx=null,scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.01,100),group=new T.Group(),grid=null,objects=[],layout=null,model=null,width=1,height=1,scale=1,baseHeight=5.8,modelExtent=5.8,angle=.58,tilt=.17,rotating=true,last=0,previous=0,phase='idle',animStart=0,countStart=0,nextCount=0,fromAngle=angle,fromTilt=tilt,counted=0,doneFn=null,countFn=null,stop=false,perfect=false,frame=0,drag=null;
 let inspected=-1,inspectCallback=null,dirty=true,layoutMoved=true;
 const tip=document.createElement('div');tip.className='component-tooltip';tip.hidden=true;tip.setAttribute('aria-hidden','true');stage.append(tip);
 const marker=document.createElement('div');marker.className='active-component';marker.hidden=true;marker.setAttribute('aria-hidden','true');stage.append(marker);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced)rotating=false;
 camera.position.set(0,0,16);camera.lookAt(0,0,0);scene.add(group);
 scene.add(new T.HemisphereLight(0xe2f7ff,0x49456b,2.5));
 const light=(color,i,p)=>{const l=new T.DirectionalLight(color,i);l.position.set(...p);scene.add(l)};
 light(0xf8ffff,3.6,[5,6,7]);light(0x78d5ff,1.5,[-6,0,4]);light(0x997aff,2.0,[1,2,-5]);
 function fallback(){if(renderer){renderer.dispose();renderer=null}const replacement=active.cloneNode(false);active.replaceWith(replacement);active=replacement;ctx=active.getContext('2d');active.dataset.renderer='canvas2d';resize(true)}
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;active.dataset.renderer='webgl';canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()},{once:true})}catch{fallback()}
 function clear(){
  resetInspect();
  for(const o of objects){group.remove(o.mesh);o.mesh.geometry.dispose();o.mesh.material.dispose()}
  objects=[];if(grid){scene.remove(grid);grid.geometry.dispose();grid.material.dispose();grid=null}
 }
 function layoutGrid(){
  if(!model)return;layoutMoved=true;layout=explodedLayout(model.parts,width/height);
  if(grid){scene.remove(grid);grid.geometry.dispose();grid.material.dispose()}
  // Clean guide lines behind the exploded inventory. They are UI, never model parts.
  let verts=[];const d=.58;
  for(const t of layout.targets){let x=t.x,y=t.y,z=-.64;verts.push(x-d,y-d,z,x+d,y-d,z,x+d,y-d,z,x+d,y+d,z,x+d,y+d,z,x-d,y+d,z,x-d,y+d,z,x-d,y-d,z)}
  grid=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(verts,3)),new T.LineBasicMaterial({color:0x6c8bc9,opacity:.22,transparent:true}));grid.visible=phase!=='idle';scene.add(grid);
 }
 function fit(t=0){const ratio=width/height,targetHeight=layout?Math.max(layout.height+1.0,(layout.width+1.05)/ratio):baseHeight;const h=mix(baseHeight,targetHeight,t);camera.left=-h*ratio/2;camera.right=h*ratio/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
 function resetInspect(){inspected=-1;tip.hidden=true;marker.hidden=true;stage.classList.remove('can-inspect');stage.removeAttribute('tabindex');stage.removeAttribute('aria-describedby');stage.setAttribute('aria-label','Interactive 3D model')}
 function locate(target){const center=new T.Vector3(target.x,target.y,0).project(camera),edge=new T.Vector3(target.x+.58,target.y+.58,0).project(camera);return{x:(center.x+1)*width/2,y:(1-center.y)*height/2,w:(edge.x-center.x)*width,h:(edge.y-center.y)*height}}
 function placeMarker(n){const p=locate(layout.targets[n]);marker.style.left=p.x+'px';marker.style.top=p.y+'px';marker.style.width=p.w+'px';marker.style.height=p.h+'px';marker.textContent=n+1;marker.hidden=false;return p}
 function selectPart(i,notify=true){if(phase!=='done'||i<0||i>=objects.length)return;inspected=i;const p=placeMarker(i),part=objects[i].part;tip.textContent='#'+(i+1)+' · '+part.name;tip.hidden=false;const tw=tip.offsetWidth||120,th=tip.offsetHeight||28;tip.style.left=Math.max(4,Math.min(width-tw-4,p.x-tw/2))+'px';tip.style.top=Math.max(4,Math.min(height-th-4,p.y-p.h/2-th-5<18?p.y+p.h/2+5:p.y-p.h/2-th-5))+'px';if(notify)inspectCallback?.(i+1,part.name)}
 function pickPart(e){if(phase!=='done'||!layout)return;const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let nearest=-1,d=Infinity;for(let i=0;i<layout.targets.length;i++){const p=locate(layout.targets[i]),dx=Math.abs(x-p.x),dy=Math.abs(y-p.y);if(dx<=p.w/2+2&&dy<=p.h/2+2&&dx*dx+dy*dy<d){nearest=i;d=dx*dx+dy*dy}}if(nearest>=0&&nearest!==inspected)selectPart(nearest)}
 function inspectStep(step){if(phase!=='done')return;selectPart(inspected<0?step<0?objects.length-1:0:(inspected+step+objects.length)%objects.length)}
 function resize(force=false){
  let box=stage.getBoundingClientRect(),w=Math.max(1,box.width),h=Math.max(1,box.height);
  if(!force&&Math.abs(width-w)<1&&Math.abs(height-h)<1)return;width=w;height=h;dirty=true;baseHeight=Math.max(3.8,modelExtent/Math.min(1,width/height));
  if(renderer)renderer.setSize(w,h,false);else if(ctx){scale=Math.min(devicePixelRatio||1,1.4);active.width=Math.round(w*scale);active.height=Math.round(h*scale)}
  layoutGrid();fit(phase==='idle'?0:1);if(phase==='done'&&inspected>=0)selectPart(inspected,false)
 }
 const observer=new ResizeObserver(()=>resize());observer.observe(stage);
 function setModel(config){
  clear();model=config;phase='idle';counted=0;angle=.61;tilt=.14;rotating=!reduced;perfect=false;doneFn=countFn=null;
  group.rotation.set(0,0,0);
  objects=config.parts.map(part=>{const geo=geometry(part,!renderer),material=new T.MeshStandardMaterial({color:part.color,metalness:part.color===0x26334d?.17:.48,roughness:.31});let mesh=new T.Mesh(geo,material);mesh.position.set(...part.pos);mesh.rotation.set(...part.rot);group.add(mesh);return{part,mesh,orig:mesh.position.clone(),originalRotation:mesh.quaternion.clone(),finalRotation:new T.Quaternion().setFromEuler(new T.Euler(part.rot[0]+.24,part.rot[1]+.35,part.rot[2])),color:new T.Color(part.color),baseColor:part.color}});
  group.updateMatrixWorld(true);const box=new T.Box3().setFromObject(group),cent=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
  for(const o of objects){o.orig.sub(cent);o.mesh.position.copy(o.orig)}
  modelExtent=Math.max(size.y,Math.hypot(size.x,size.z))*1.38;baseHeight=Math.max(3.8,modelExtent/Math.min(1,width/height));
  layoutGrid();fit(0);resize(true)
 }
 function showExplosion(onCount,onEnd,exact=false){
  if(!model)return;
  resetInspect();countFn=onCount;doneFn=onEnd;perfect=exact;fromAngle=((angle+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;fromTilt=tilt;animStart=performance.now();phase='explode';countStart=0;counted=0;rotating=false;
  for(const o of objects){o.mesh.material.color.copy(o.color);o.mesh.material.emissive.setHex(0);o.mesh.material.emissiveIntensity=0}
  countFn?.(0, null);
 }
 function resetView(){if(!model)return;resetInspect();phase='idle';angle=.61;tilt=.14;rotating=!reduced;counted=0;group.rotation.set(tilt,angle,0);countFn=doneFn=null;for(const o of objects){o.mesh.position.copy(o.orig);o.mesh.quaternion.copy(o.originalRotation);o.mesh.scale.setScalar(1);o.mesh.material.color.copy(o.color);o.mesh.material.emissive.setHex(0);o.mesh.material.emissiveIntensity=0}if(grid)grid.visible=false;fit(0)}
 function update(now){
  if(!model)return;
  if(phase==='idle'){if(rotating)angle=(angle+Math.min(.04,(now-previous)/1000)*.42)%(Math.PI*2);group.rotation.set(tilt,angle,0);fit(0);return}
  const duration=reduced?650:2450,raw=Math.max(0,Math.min(1,(now-animStart)/duration)),t=ease(raw);
  group.rotation.set(mix(fromTilt,0,t),mix(fromAngle,0,t),0);fit(t);
  if(grid){grid.visible=true;grid.material.opacity=.22*t}
  if(phase==='explode'||layoutMoved)for(let i=0;i<objects.length;i++){
   const o=objects[i],target=layout.targets[i],delay=(i%7)*.025,s=ease((raw-delay)/(1-delay));
   o.mesh.position.set(mix(o.orig.x,target.x,s),mix(o.orig.y,target.y,s),mix(o.orig.z,target.z,s)+Math.sin(s*Math.PI)*.65);
   o.mesh.quaternion.copy(o.originalRotation).slerp(o.finalRotation,s);o.mesh.scale.setScalar(mix(1,target.scale,s));
  }
  if(raw===1)layoutMoved=false;
  if(raw===1&&phase==='explode'){phase='count';countStart=now+150;nextCount=countStart}
  if(phase==='count'||phase==='done'){
   const n=objects.length,step=reduced?(renderer?35:60):Math.max(renderer?43:62,Math.min(155,7900/n));let count=phase==='done'?n:counted;if(phase==='count'&&now>=nextCount&&count<n&&(renderer||now-last>55)){count++;nextCount=now+step;}
   if(count>counted){
    if(counted>0){const m=objects[counted-1].mesh.material;m.emissive.setHex(perfect?0x57ab13:0x137552);m.emissiveIntensity=.38}
    const active=objects[count-1].mesh.material;active.emissive.setHex(0xa7ff3f);active.emissiveIntensity=1.45;
    counted=count;placeMarker(count-1);countFn?.(count,objects[count-1]?.part.name);
   }else if(count>0&&phase==='count'&&layoutMoved)placeMarker(count-1);
   if(count>=n&&phase==='count'&&now>=nextCount+200){phase='done';const lastPart=objects[n-1].mesh.material;lastPart.emissive.setHex(perfect?0x57ab13:0x137552);lastPart.emissiveIntensity=.38;dirty=true;marker.hidden=true;stage.classList.add('can-inspect');stage.tabIndex=0;stage.setAttribute('aria-describedby','part-name');stage.setAttribute('aria-label','Exploded model: hover or tap a component, or use arrow keys to explore');doneFn?.();doneFn=null}
  }
 }
 const shadeLight=new T.Vector3(.30,.70,.65),v=new T.Vector3(),nrm=new T.Vector3(),a3=new T.Vector3(),b3=new T.Vector3(),c3=new T.Vector3(),normalMatrix=new T.Matrix3();
 function paint(){
  if(renderer){renderer.render(scene,camera);return}
  if(!ctx)return;
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,width,height);scene.updateMatrixWorld(true);
  const faces=[];
  if(grid?.visible&&layout){
   ctx.strokeStyle='rgba(117,151,210,'+grid.material.opacity+')';ctx.lineWidth=1;
   for(const target of layout.targets){const corners=[[-.58,-.58],[.58,-.58],[.58,.58],[-.58,.58]].map(([x,y])=>{v.set(target.x+x,target.y+y,-.64).project(camera);return[(v.x+1)*width/2,(1-v.y)*height/2]});ctx.beginPath();corners.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.stroke()}
  }
  for(let id=0;id<objects.length;id++){
   const o=objects[id];const geom=o.mesh.geometry,p=geom.attributes.position,index=geom.index,ct=index?.count||p.count,verts=[];normalMatrix.getNormalMatrix(o.mesh.matrixWorld);
   for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k).applyMatrix4(o.mesh.matrixWorld).project(camera);verts.push([(v.x+1)*width/2,(1-v.y)*height/2,v.z])}
   const a=(k)=>index?index.getX(k):k;
   for(let i=0;i<ct;i+=3){let ia=a(i),ib=a(i+1),ic=a(i+2),u=verts[ia],v2=verts[ib],w=verts[ic],cross=(v2[0]-u[0])*(w[1]-u[1])-(v2[1]-u[1])*(w[0]-u[0]);if(cross>=-.025)continue;
    a3.fromBufferAttribute(p,ia);b3.fromBufferAttribute(p,ib).sub(a3);c3.fromBufferAttribute(p,ic).sub(a3);nrm.crossVectors(b3,c3).applyMatrix3(normalMatrix).normalize();
    const bright=.57+.52*Math.max(0,nrm.dot(shadeLight))+(id<counted?.13:0)+(id===counted-1&&phase==='count'?.28:0);
    faces.push({u,v:v2,w,z:(u[2]+v2[2]+w[2])/3,col:shade(o.baseColor,bright)})
   }
  }
  faces.sort((a,b)=>b.z-a.z);for(let f of faces){ctx.fillStyle=f.col;ctx.strokeStyle=f.col;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(f.u[0],f.u[1]);ctx.lineTo(f.v[0],f.v[1]);ctx.lineTo(f.w[0],f.w[1]);ctx.closePath();ctx.fill();ctx.stroke()}
 }
 function loop(now){
  if(stop)return;frame=requestAnimationFrame(loop);if(document.hidden){previous=now;return}if(!model)return;resize();if(phase==='done'&&!dirty){previous=now;return}update(now);previous=now;if(renderer||now-last>55||phase==='done'){last=now;paint();dirty=false}
 }
 frame=requestAnimationFrame(loop);resize(true);
 stage.addEventListener('pointerdown',e=>{if(phase==='done'){pickPart(e);return}if(phase!=='idle')return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,tilt};rotating=false;stage.setPointerCapture?.(e.pointerId)});
 stage.addEventListener('pointermove',e=>{if(phase==='done'){if(e.pointerType!=='touch'||e.buttons)pickPart(e);return}if(!drag||e.pointerId!==drag.id||phase!=='idle')return;angle=drag.angle+(e.clientX-drag.x)*.009;tilt=Math.max(-.75,Math.min(.75,drag.tilt+(e.clientY-drag.y)*.008));});
 const stopDrag=e=>{if(drag?.id===e.pointerId)drag=null};stage.addEventListener('pointerup',stopDrag);stage.addEventListener('pointercancel',stopDrag);
 stage.addEventListener('keydown',e=>{if(phase!=='done')return;const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-layout.cols,ArrowDown:layout.cols}[e.key];if(d!==undefined){e.preventDefault();inspectStep(d)}});
 return {setModel,inspectStep,setInspectCallback(fn){inspectCallback=fn},reveal:showExplosion,reset:resetView,toggle(){if(phase==='idle'){rotating=!rotating}return rotating},rotate(sign){if(phase==='idle'){rotating=false;angle+=sign*Math.PI/6}},get rotating(){return rotating},get fallback(){return !renderer},dispose(){stop=true;cancelAnimationFrame(frame);observer.disconnect();marker.remove();tip.remove();clear();renderer?.dispose()}}
}
