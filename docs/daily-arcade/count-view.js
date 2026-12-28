import * as THREE from './vendor/three.module.min.js';
import {createSimulation,widthAt,objectReach} from './physics.js?v=4';
const TAU=Math.PI*2,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const materials=new Map(),dummy=new THREE.Object3D();
function material(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.15,metalness:.16,emissive:color,emissiveIntensity:.20,envMapIntensity:1.25}));return materials.get(color)}
function geometry(p){
 const r=p.radius;
 if(p.type==='cube'){
  const sh=new THREE.Shape(),x=r*.65,y=r*.56;sh.moveTo(-x,-y);sh.lineTo(x,-y);sh.lineTo(x,y);sh.lineTo(-x,y);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:r*1.34,bevelEnabled:true,bevelThickness:r*.06,bevelSize:r*.06,bevelSegments:2,steps:1});g.translate(0,0,-r*.67);return g;
 }
 if(p.type==='prism')return new THREE.CylinderGeometry(r*.9,r*.9,r*1.42,3);
 if(p.type==='star'){const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,l=r*(i%2?.46:1);i?sh.lineTo(Math.cos(a)*l,Math.sin(a)*l):sh.moveTo(Math.cos(a)*l,Math.sin(a)*l)}sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:r*.39,bevelEnabled:true,bevelThickness:r*.06,bevelSize:r*.07,bevelSegments:2,steps:1});g.translate(0,0,-r*.195);return g}
 return new THREE.SphereGeometry(r,32,24);
}
function studioEnvironment(renderer){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const c=cv.getContext('2d');
 const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#6475a4');g.addColorStop(.36,'#182138');g.addColorStop(.64,'#080d21');g.addColorStop(1,'#26344d');c.fillStyle=g;c.fillRect(0,0,1024,512);
 const strip=(x,y,w,h,color)=>{c.save();c.shadowBlur=32;c.shadowColor=color;c.fillStyle=color;c.fillRect(x,y,w,h);c.restore()};
 strip(70,120,145,185,'#eff9ff');strip(300,94,28,250,'#70ddff');strip(543,80,105,215,'#ffe6da');strip(785,115,45,225,'#8d70ff');strip(922,140,18,180,'#d6fff9');
 const tex=new THREE.CanvasTexture(cv);tex.mapping=THREE.EquirectangularReflectionMapping;tex.colorSpace=THREE.SRGBColorSpace;
 const pm=new THREE.PMREMGenerator(renderer),target=pm.fromEquirectangular(tex);tex.dispose();pm.dispose();return target;
}
function lights(scene,shadows){scene.add(new THREE.HemisphereLight(0xddeaff,0x241440,1.25));const key=new THREE.DirectionalLight(0xf7fbff,3.0);key.position.set(-3.5,7,4.5);key.castShadow=shadows;if(shadows){key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=4.5;key.shadow.camera.bottom=-3;key.shadow.normalBias=.018;key.shadow.bias=-.0002}scene.add(key);const fill=new THREE.DirectionalLight(0x6d77ff,1.5);fill.position.set(4,3,-3);scene.add(fill);const accent=new THREE.PointLight(0x29e5ff,16,7,2);accent.position.set(-2,1.2,1.7);scene.add(accent);return accent}
function makeScene(sim,environment,shadows){
 const scene=new THREE.Scene();scene.environment=environment;const spotlight=lights(scene,shadows),group=new THREE.Group();scene.add(group);
 const profile=sim.profile.rings,sides=sim.profile.sides||96,wall=.065;
 const inner=profile.map(([y,r])=>new THREE.Vector2(r,y));
 const outer=profile.map(([y,r])=>new THREE.Vector2(r+wall,y));
 const outline=[...outer,...inner.slice().reverse()];
 // Two carefully ordered surfaces show the real wall thickness and reflected studio lights.
 const backMat=new THREE.MeshPhysicalMaterial({color:0xaddefa,transparent:true,opacity:.105,roughness:.09,metalness:.06,clearcoat:1,clearcoatRoughness:.05,side:THREE.BackSide,depthWrite:false,envMapIntensity:1.6});
 const frontMat=new THREE.MeshPhysicalMaterial({color:0xb8e7ff,transparent:true,opacity:.20,roughness:.075,metalness:.08,clearcoat:1,clearcoatRoughness:.035,side:THREE.FrontSide,depthWrite:false,envMapIntensity:1.8});
 const shellGeom=new THREE.LatheGeometry(outline,sides);const back=new THREE.Mesh(shellGeom,backMat),front=new THREE.Mesh(shellGeom,frontMat);back.renderOrder=1;front.renderOrder=6;group.add(back,front);
 const rimMat=new THREE.MeshPhysicalMaterial({color:0xccefff,roughness:.09,metalness:.22,clearcoat:1,transparent:true,opacity:.80,depthWrite:false,envMapIntensity:1.9});
 for(const [y,r] of [profile[0],profile.at(-1)]){
  const rimPts=[];for(let i=0;i<=12;i++){const a=i/12*TAU;rimPts.push(new THREE.Vector2(r+wall*.48+Math.cos(a)*.049,y+Math.sin(a)*.043))}
  const ring=new THREE.Mesh(new THREE.LatheGeometry(rimPts,sides),rimMat);ring.renderOrder=8;group.add(ring)
 }
 const bottom=new THREE.Mesh(new THREE.CylinderGeometry(profile[0][1]+wall,profile[0][1]+wall,.10,sides),new THREE.MeshPhysicalMaterial({color:0x90ccf2,transparent:true,opacity:.35,roughness:.10,metalness:.06,clearcoat:1,depthWrite:false}));bottom.position.y=-.045;group.add(bottom);
 let standY=-.18;
 if(sim.profile.stem){
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.145,.19,.44,32),rimMat);stem.position.y=-.30;group.add(stem);
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(.71,.84,.075,64),rimMat);foot.position.y=-.53;group.add(foot);standY=-.65;
 }
 const platform=new THREE.Group();scene.add(platform);platform.position.y=standY;
 const stand=new THREE.Mesh(new THREE.CylinderGeometry(2.12,2.23,.21,96),new THREE.MeshPhysicalMaterial({color:0x151b36,roughness:.22,metalness:.55,clearcoat:1,envMapIntensity:1.35}));stand.receiveShadow=shadows;platform.add(stand);
 const topDisc=new THREE.Mesh(new THREE.CylinderGeometry(2.02,2.02,.035,96),new THREE.MeshStandardMaterial({color:0x1d2f51,roughness:.28,metalness:.45}));topDisc.position.y=.115;topDisc.receiveShadow=shadows;platform.add(topDisc);
 const ringMat=new THREE.MeshBasicMaterial({color:0x45eaff});const bands=[];
 for(const [r,y,tube] of [[2.08,.08,.027],[2.18,-.068,.014],[1.89,.14,.012]]){const band=new THREE.Mesh(new THREE.TorusGeometry(r,tube,10,96),ringMat);band.rotation.x=Math.PI/2;band.position.y=y;platform.add(band);bands.push(band)}
 // Soft local contact shadow below the platform, no external images.
 const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d'),g=c.createRadialGradient(64,64,7,64,64,64);g.addColorStop(0,'#000d');g.addColorStop(.55,'#0009');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128);
 const texture=new THREE.CanvasTexture(cv),shadow=new THREE.Mesh(new THREE.PlaneGeometry(6.4,5.7),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,opacity:.8}));shadow.rotation.x=-Math.PI/2;shadow.position.y=standY-.12;scene.add(shadow);
 // Wide edge highlights fade in and out with viewing angle and provide visible glass thickness.
 for(const [angle,opacity] of [[-.92,.65],[.82,.43],[-.78,.2],[.94,.18]]){
  const pts=[];for(let i=0;i<=48;i++){const y=sim.height*i/48,r=widthAt(sim.profile,y)+wall*.7;pts.push(new THREE.Vector3(Math.sin(angle)*r,y,Math.cos(angle)*r))}
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xe1faff,transparent:true,opacity,depthWrite:false}));line.renderOrder=9;group.add(line)
 }
 const geo=geometry(sim.items[0]),meshes=[],batches=[];
 for(const color of new Set(sim.items.map(p=>p.color))){
  const indices=sim.items.map((p,i)=>p.color===color?i:-1).filter(i=>i>=0);
  const batch=new THREE.InstancedMesh(geo,material(color),indices.length);batch.castShadow=shadows;batch.receiveShadow=shadows;batch.frustumCulled=false;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  dummy.scale.setScalar(0);dummy.updateMatrix();
  indices.forEach((i,slot)=>{batch.setMatrixAt(slot,dummy.matrix);meshes[i]={batch,slot}});
  group.add(batch);batches.push(batch);
 }
 const trails=sim.items.map(p=>{
  const data=new Float32Array(24);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(data,3).setUsage(THREE.DynamicDrawUsage));geo.setDrawRange(0,0);
  const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:p.color,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending}));line.frustumCulled=false;line.visible=false;line.renderOrder=2;group.add(line);return{line,points:[],last:0};
 });
 const shock=new THREE.Mesh(new THREE.TorusGeometry(1,.025,8,64),new THREE.MeshBasicMaterial({color:0xd4ff4d,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));shock.rotation.x=Math.PI/2;shock.position.y=standY+.16;scene.add(shock);
 return {scene,group,meshes,batches,trails,shock,ringMat,spotlight,texture};
}
function createRenderer(canvas){const r=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});r.outputColorSpace=THREE.SRGBColorSpace;r.setClearColor(0,0);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.18;r.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.35:1.75));r.shadowMap.enabled=!matchMedia('(pointer:coarse)').matches;r.shadowMap.type=THREE.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;return r}
export function createCountView(initialCanvas,status){
 let canvas=initialCanvas,renderer,environment,ctx,model,sim,conf,phase='wait',onReady=()=>{},onCount=()=>{},onFinish=()=>{},ready=false,angle=.28,tilt=0,targetTilt=0,shake=0,drag=null,af=0,disposed=false,prev=0,acc=0,elapsed=0,revealItems=[],revealed=0,fallback=false,camDistance=8.8,camTarget=2.1,pulseStart=0,perfect=false,lastPulse=0,frameAvg=.016,slowFrames=0,adaptive=false,lastShadow=0,prepared=false,shakeTimer=0;
 const camera=new THREE.PerspectiveCamera(40,1,.1,80);
 function useFallback(){prepared=false;fallback=true;environment?.dispose();environment=null;renderer?.dispose();renderer=null;const replacement=document.createElement('canvas');replacement.id=canvas.id;replacement.setAttribute('aria-hidden','true');canvas.replaceWith(replacement);canvas=replacement;canvas.dataset.renderer='canvas2d';ctx=canvas.getContext('2d');bindPointer();observer?.observe(canvas);resize()}
 try{renderer=createRenderer(canvas);environment=studioEnvironment(renderer);canvas.dataset.renderer='webgl'}catch{fallback=true}
 let observer;
 function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);if(renderer){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}else if(ctx){const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}}
 function bindPointer(){
 canvas.addEventListener('pointerdown',e=>{if(phase!=='play'&&phase!=='ready')return;drag={x:e.clientX,y:e.clientY,angle,targetTilt};canvas.setPointerCapture?.(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;angle=drag.angle+dx*.009;targetTilt=clamp(drag.targetTilt+dx*.003+dy*.004,-.34,.34);shake=clamp(dx*.018,-1.4,1.4)});
 const end=()=>{drag=null;targetTilt=0};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!fallback)useFallback()},{once:true});
 }
 observer=new ResizeObserver(resize);if(fallback)useFallback();else bindPointer();observer.observe(canvas);resize();
 function clearScene(){if(!model)return;const disposedGeometries=new Set(),disposedMats=new Set();model.scene.traverse(o=>{if(o.geometry&&!disposedGeometries.has(o.geometry)){o.geometry.dispose();disposedGeometries.add(o.geometry)}if(o.material&&!disposedMats.has(o.material)&&!Array.from(materials.values()).includes(o.material)){o.material.dispose();disposedMats.add(o.material)}});model.texture?.dispose();model=null}
 function setup(c,callback){clearTimeout(shakeTimer);prepared=false;angle=.28;drag=null;prev=performance.now();conf=c;onReady=callback;phase='wait';ready=false;elapsed=0;acc=0;tilt=0;targetTilt=0;shake=0;revealed=0;revealItems=[];pulseStart=0;perfect=false;lastPulse=0;camDistance=8.8;camTarget=2.1;clearScene();sim=createSimulation(c);if(renderer)model=makeScene(sim,environment?.texture||null,renderer.shadowMap.enabled);if(renderer)renderer.shadowMap.needsUpdate=true;if(status)status.hidden=true;resize()}
 function start(){if(phase!=='wait')return;phase='play';prev=performance.now();if(reduce){for(let i=0;i<2400&&!sim.complete;i++)sim.step(1/60);phase='ready';ready=true;onReady()}}
 function replay(callback){if(!conf)return;setup(conf,callback);start()}
 function reveal(count,finish,isPerfect=false){perfect=isPerfect;if(!sim||!ready)return;phase='reveal';onCount=count;onFinish=finish;elapsed=0;revealed=0;targetTilt=0;shake=0;
  revealItems=sim.items.filter(i=>i.active&&!i.removed).sort((a,b)=>b.body.position.y-a.body.position.y);
  for(const [i,item] of revealItems.entries()){item.from=item.body.position.clone();item.q=item.body.quaternion.clone();item.revealIndex=i}
  if(reduce){for(const item of revealItems)sim.remove(item);revealed=revealItems.length;onCount(revealed);phase='done';onFinish()}
 }
 function position(item){if(phase!=='reveal'||item.revealIndex===undefined)return item.body.position;
 const interval=Math.max(.065,Math.min(.18,4.8/sim.items.length)),t=(elapsed-item.revealIndex*interval)/.52;
 if(t<=0)return item.body.position;if(t>=1)return null;
 const f=clamp(t,0,1),p=item.from;
 if(f<.20){const k=f/.20;return{x:p.x*(1-k),y:p.y,z:p.z*(1-k)}}
 if(f<.70){const k=(f-.20)/.50;return{x:0,y:p.y+(sim.height+objectReach(item)+.35-p.y)*k,z:0}}
 const k=(f-.70)/.30;return{x:2.75*k,y:sim.height+objectReach(item)+.35-.43*k,z:0}
 }
 function draw3d(now,dt){
  if(!model||!renderer)return;
  model.group.rotation.set(0,angle,tilt,'ZXY');
  const pulse=pulseStart?clamp((now-pulseStart)/(perfect?1200:680),0,1):1;
  const settle=phase==='ready',aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  const target=settle?sim.height*.56:phase==='done'?sim.height*.58:2.15;
  const distance=settle||phase==='done'?Math.max(6.4,6.7/Math.max(.66,aspect)):Math.max(8.6,8.35/Math.max(.64,aspect));
  camDistance+=(distance-camDistance)*Math.min(1,dt*4.1);camTarget+=(target-camTarget)*Math.min(1,dt*4.1);
  camera.position.set(.10,camTarget+camDistance*.235,camDistance);camera.lookAt(0,camTarget,0);
  model.spotlight.position.x=-2+Math.sin(now*.0006)*.45;
  model.ringMat.color.setHex(phase==='done'&&perfect?0xcaff4d:0x45eaff);
  model.shock.material.opacity=pulse<1?(1-pulse)*(perfect?.85:.36):0;model.shock.scale.setScalar(.5+pulse*2.6);
  model.shock.material.color.setHex(phase==='done'&&perfect?0xd9ff55:0x6ce8ff);
  for(let i=0;i<sim.items.length;i++){
   const p=sim.items[i],m=model.meshes[i],pos=position(p),tr=model.trails[i],visible=p.active&&!p.removed&&!!pos;
   dummy.scale.setScalar(visible?1:0);if(visible){dummy.position.set(pos.x,pos.y,pos.z);dummy.quaternion.set(p.body.quaternion.x,p.body.quaternion.y,p.body.quaternion.z,p.body.quaternion.w)}dummy.updateMatrix();m.batch.setMatrixAt(m.slot,dummy.matrix);
   const moving=visible&&!reduce&&((phase==='play'||phase==='ready')&&!p.locked&&p.body.velocity.lengthSquared()>.40||phase==='reveal'&&p.revealIndex!==undefined&&elapsed>=p.revealIndex*Math.max(.065,Math.min(.18,4.8/sim.items.length)));
   if(moving&&now-tr.last>=32){tr.points.unshift([pos.x,pos.y,pos.z]);if(tr.points.length>8)tr.points.pop();tr.last=now}
   else if(!moving&&tr.points.length&&now-tr.last>=30){tr.points.pop();tr.last=now}
   tr.line.visible=tr.points.length>=2&&visible; if(tr.line.visible){const data=tr.line.geometry.attributes.position.array;tr.points.forEach((v,j)=>data.set(v,j*3));tr.line.geometry.setDrawRange(0,tr.points.length);tr.line.geometry.attributes.position.needsUpdate=true}
  }
  for(const b of model.batches)b.instanceMatrix.needsUpdate=true;
  if(renderer.shadowMap.enabled&&now-lastShadow>180){renderer.shadowMap.needsUpdate=true;lastShadow=now}
  renderer.render(model.scene,camera);
 }
 function draw2d(now){
  if(!ctx||!sim)return;
  const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
  const close=phase==='ready'||phase==='done',scale=Math.min(w/(close?4.7:6.4),h/(close?3.6:5.5)),cx=w*.5,cy=h*.86,depth=.19;
  const rings=sim.profile.rings;
  ctx.save();ctx.translate(cx,cy);ctx.scale(1,.28);const platform=ctx.createRadialGradient(0,0,scale*.4,0,0,scale*2.65);platform.addColorStop(0,'#111727');platform.addColorStop(.72,'#263f68');platform.addColorStop(.83,'#39baff99');platform.addColorStop(1,'#0000');
  ctx.fillStyle=platform;ctx.beginPath();ctx.arc(0,0,scale*2.7,0,TAU);ctx.fill();ctx.restore();
  ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt);
  const vesselPath=()=>{ctx.beginPath();rings.forEach(([y,r],i)=>i?ctx.lineTo(-r*scale,-y*scale):ctx.moveTo(-r*scale,-y*scale));rings.slice().reverse().forEach(([y,r])=>ctx.lineTo(r*scale,-y*scale));ctx.closePath()};
  const max=Math.max(...rings.map(a=>a[1]))*scale;
  const glass=ctx.createLinearGradient(-max,0,max,0);glass.addColorStop(0,'#c7edff50');glass.addColorStop(.09,'#8bc6fa20');glass.addColorStop(.15,'#def8ff5c');glass.addColorStop(.28,'#6177b014');glass.addColorStop(.7,'#6780b91c');glass.addColorStop(.9,'#a4dbff52');glass.addColorStop(1,'#f5fdff5b');vesselPath();ctx.fillStyle=glass;ctx.fill();
  const visible=sim.items.filter(p=>p.active&&!p.removed).map(p=>({p,pos:position(p)})).filter(o=>o.pos).map(({p,pos})=>({p,x:pos.x*Math.cos(angle)+pos.z*Math.sin(angle),y:pos.y,z:pos.z*Math.cos(angle)-pos.x*Math.sin(angle)})).sort((a,b)=>a.z-b.z);
  for(const {p,x,y,z} of visible){
   const xx=x*scale,yy=(-y+z*depth)*scale,r=p.radius*scale,col='#'+p.color.toString(16).padStart(6,'0');
   if(!reduce&&!p.locked&&(p.body.velocity.lengthSquared()>.65||phase==='reveal')){p.trail2=p.trail2||[];if(now-(p.trailTime||0)>28){p.trail2.unshift([xx,yy]);p.trail2=p.trail2.slice(0,6);p.trailTime=now}if(p.trail2.length>=2){ctx.strokeStyle=col+'66';ctx.lineWidth=Math.max(1,r*.19);ctx.lineCap='round';ctx.beginPath();p.trail2.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.stroke()}}else p.trail2=[];
   ctx.save();ctx.translate(xx,yy);ctx.rotate(p.body.quaternion.z*2);
   const gradient=ctx.createRadialGradient(-r*.36,-r*.40,0,0,0,r*1.22);gradient.addColorStop(0,'#fff');gradient.addColorStop(.22,col);gradient.addColorStop(.76,col);gradient.addColorStop(1,'#19284f');ctx.fillStyle=gradient;ctx.beginPath();
   if(p.type==='sphere')ctx.arc(0,0,r,0,TAU);else if(p.type==='cube'){if(ctx.roundRect)ctx.roundRect(-r*.71,-r*.62,r*1.42,r*1.24,r*.12);else ctx.rect(-r*.71,-r*.62,r*1.42,r*1.24)}else{const n=p.type==='star'?10:3;for(let i=0;i<n;i++){const a=-Math.PI/2+i*TAU/n,l=r*(p.type==='star'&&i%2?.46:1);i?ctx.lineTo(Math.cos(a)*l,Math.sin(a)*l):ctx.moveTo(Math.cos(a)*l,Math.sin(a)*l)}ctx.closePath()}
   ctx.shadowColor=col+'80';ctx.shadowBlur=r*.20;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#eef7ff44';ctx.lineWidth=Math.max(1,r*.035);ctx.stroke();ctx.restore();
  }
  vesselPath();ctx.strokeStyle='#ddf8fff0';ctx.lineWidth=Math.max(2,scale*.025);ctx.stroke();
  for(const [y,r] of [rings[0],rings.at(-1)]){ctx.beginPath();ctx.ellipse(0,-y*scale,r*scale,r*scale*.18,0,0,TAU);ctx.strokeStyle='#c8efffd9';ctx.lineWidth=Math.max(2,scale*.037);ctx.stroke();ctx.beginPath();ctx.ellipse(0,-y*scale,(r+.05)*scale,r*scale*.18+2,0,0,TAU);ctx.strokeStyle='#8dd8ff65';ctx.lineWidth=Math.max(1,scale*.018);ctx.stroke()}
  for(const [f,alpha] of [[-.88,.54],[.86,.32]]){ctx.beginPath();rings.forEach(([y,r],i)=>i?ctx.lineTo(f*r*scale,-y*scale):ctx.moveTo(f*r*scale,-y*scale));ctx.strokeStyle='rgba(219,248,255,'+alpha+')';ctx.lineWidth=scale*.035;ctx.stroke()}
  if(sim.profile.stem){ctx.strokeStyle='#c8efffbb';ctx.lineWidth=scale*.10;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,scale*.34);ctx.stroke();ctx.beginPath();ctx.ellipse(0,scale*.34,scale*.6,scale*.09,0,0,TAU);ctx.stroke()}
  ctx.restore();
 }
 function frame(now){if(disposed)return;af=requestAnimationFrame(frame);const measured=clamp((now-(prev||now))/1000,0,.25);prev=now;if(!sim||document.hidden||canvas.clientWidth<2||canvas.clientHeight<2)return;const dt=Math.min(.20,measured);
  if(renderer&&phase==="play"){frameAvg=frameAvg*.90+measured*.10;if(frameAvg>.038)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);if(!adaptive&&slowFrames>12){adaptive=true;renderer.shadowMap.enabled=false;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1));resize()}}
  tilt+=(targetTilt-tilt)*Math.min(1,dt*8);shake*=Math.pow(.10,dt);
  if(phase==='play'||phase==='ready'){acc+=dt;while(acc>=1/60){sim.step(1/60,tilt,shake);acc-=1/60}if(!ready&&sim.complete){ready=true;phase='ready';onReady()}}
  if(phase==='reveal'){elapsed+=dt;let done=0;for(const item of revealItems){if(!item.removed&&!position(item))sim.remove(item);if(item.removed)done++}
   if(done!==revealed){revealed=done;onCount(done);if(now-lastPulse>130){pulseStart=now;lastPulse=now}}if(done===revealItems.length){phase='done';pulseStart=now;onFinish()}}
  if(renderer)draw3d(now,dt);else draw2d(now);prepared=true;
 }
 af=requestAnimationFrame(frame);
 return{setup,start,replay,reveal,rotate(){if(phase==='ready'||phase==='play'){angle+=.42;targetTilt=targetTilt>0?-.27:.27;shake=.8;clearTimeout(shakeTimer);shakeTimer=setTimeout(()=>{if(!drag)targetTilt=0},550)}},get prepared(){return prepared&&canvas.clientWidth>1&&canvas.clientHeight>1},get fallback(){return fallback},get vessel(){return sim?.profile.name},dispose(){disposed=true;clearTimeout(shakeTimer);cancelAnimationFrame(af);observer.disconnect();clearScene();environment?.dispose();renderer?.dispose();for(const m of materials.values())m.dispose();materials.clear()}};
}
