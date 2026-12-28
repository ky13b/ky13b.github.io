import * as T from './vendor/three.module.min.js';
import {SHAPES,bounds,bodyAngle,PLATE} from './stack-physics.js';
import {ROTATION_STEP} from './stack-queue.js';
const TAU=2*Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const colors=new Map();
function mat(c){if(!colors.has(c))colors.set(c,new T.MeshPhysicalMaterial({color:c,roughness:.24,metalness:.14,clearcoat:.65,clearcoatRoughness:.18,emissive:c,emissiveIntensity:.11}));return colors.get(c)}
function blockMesh(piece,ghost=false){
 const sh=SHAPES[piece.shapeId],g=new T.Group(),m=mat(piece.color);
 function outline(poly,depth=1.004){
  const p=new T.Shape();poly.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();
  const geom=new T.ExtrudeGeometry(p,{depth,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2,steps:1});geom.translate(0,0,-depth/2);
  const obj=new T.Mesh(geom,m);g.add(obj);
  const edges=new T.LineSegments(new T.EdgesGeometry(geom,27),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.14}));g.add(edges);
 }
 if(sh.rects)for(const [x,y,w,h] of sh.rects)outline([[x+.012,y+.012],[x+w-.012,y+.012],[x+w-.012,y+h-.012],[x+.012,y+h-.012]]);
 else outline(sh.poly);
 if(ghost)g.traverse(o=>{if(o.isMesh){o.material=m.clone();o.material.transparent=true;o.material.opacity=.80}});
 return g;
}
function sceneModel(){
 const scene=new T.Scene(),group=new T.Group();scene.add(group);
 scene.add(new T.HemisphereLight(0xe8f7ff,0x312453,1.8));const key=new T.DirectionalLight(0xffffff,3);key.position.set(-3,6,5);scene.add(key);const rim=new T.DirectionalLight(0x8b5dff,1.9);rim.position.set(4,4,-4);scene.add(rim);const fill=new T.PointLight(0x43dfff,13,18);fill.position.set(0,2.5,3);scene.add(fill);
 const base=new T.Mesh(new T.BoxGeometry(PLATE+.18,.29,1.84),new T.MeshStandardMaterial({color:0x202b53,roughness:.25,metalness:.5}));base.position.y=-.145;scene.add(base);
 const top=new T.Mesh(new T.BoxGeometry(PLATE,.028,1.8),new T.MeshStandardMaterial({color:0x435f81,roughness:.32,metalness:.28}));top.position.y=-.015;scene.add(top);
 for(const z of [-.89,.89]){const bar=new T.Mesh(new T.BoxGeometry(PLATE+.12,.04,.035),new T.MeshBasicMaterial({color:0x5ceaff}));bar.position.set(0,-.055,z);scene.add(bar)}
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const ctx=shadowCanvas.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'#000b');gradient.addColorStop(.58,'#0007');gradient.addColorStop(1,'#0000');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);const texture=new T.CanvasTexture(shadowCanvas),shadow=new T.Mesh(new T.PlaneGeometry(6,3.8),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.30;scene.add(shadow);
 const guideGeom=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(6),3));const guide=new T.LineDashedMaterial({color:0xc6ff54,dashSize:.14,gapSize:.11,transparent:true,opacity:.65});const line=new T.Line(guideGeom,guide);line.frustumCulled=false;scene.add(line);
 const marker=new T.Mesh(new T.RingGeometry(.10,.145,40),new T.MeshBasicMaterial({color:0xccff4d,side:T.DoubleSide,transparent:true,opacity:.88}));marker.rotation.x=-Math.PI/2;scene.add(marker);
 const grid=new T.GridHelper(16,32,0x45619a,0x253655);grid.position.y=-.34;grid.material.opacity=.20;grid.material.transparent=true;scene.add(grid);
 return{scene,group,line,marker,texture,meshes:[],held:null,heldKey:''};
}
function disposeObject(obj){obj?.traverse(o=>{o.geometry?.dispose();if(o.material&&!Array.from(colors.values()).includes(o.material))o.material.dispose()})}
function drawShape2(ctx,shape,color,x,y,a,s){
 ctx.save();ctx.translate(x,y);ctx.rotate(-a);ctx.scale(s,-s);
 const hex='#'+color.toString(16).padStart(6,'0');const grad=ctx.createLinearGradient(-1,-.5,1,1);grad.addColorStop(0,hex);grad.addColorStop(.65,hex);grad.addColorStop(1,'#e2edff');ctx.fillStyle=grad;ctx.strokeStyle='#e5f4ff75';ctx.lineWidth=.018;
 if(shape.rects)for(const [x,y,w,h] of shape.rects){ctx.beginPath();ctx.rect(x+.012,y+.012,w-.024,h-.024);ctx.fill();ctx.stroke()}else{ctx.beginPath();shape.poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.stroke()}
 ctx.restore()
}
export function makeStackView(canvas,onMove,onRotate,onDrop){
 let r,ctx,model,observer,viewWidth=10,viewHeight=8,center=3.4,scale=1,current=null,oldCount=-1,drag=null,wasMulti=false,twist=0,twistCarry=0,lastWheel=-Infinity,disposed=false,af=0;const fingers=new Map();
 let camera=new T.OrthographicCamera(-5,5,4,-4,.1,100);
 function setupFallback(){r?.dispose();r=null;const c=document.createElement('canvas');c.id=canvas.id;c.setAttribute('aria-label','Stacking tower');canvas.replaceWith(c);canvas=c;ctx=c.getContext('2d');canvas.dataset.renderer='canvas2d';bind();observer?.observe(canvas);resize()}
 try{r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));r.setClearColor(0,0);r.outputColorSpace=T.SRGBColorSpace;canvas.dataset.renderer='webgl';model=sceneModel()}catch{r=null}
 function resize(){let w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);if(r)r.setSize(w,h,false);else if(ctx){let d=Math.min(devicePixelRatio||1,1.5);canvas.width=w*d;canvas.height=h*d}}
 function fromX(x){const rect=canvas.getBoundingClientRect();return clamp(((x-rect.left)/Math.max(1,rect.width)-.5)*viewWidth,-4.8,4.8)}
 function bind(){
  canvas.addEventListener('pointerdown',e=>{if(!current||current.busy||current.done)return;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture?.(e.pointerId);if(fingers.size===1){drag={x:e.clientX,y:e.clientY,moved:false};wasMulti=false;onMove(fromX(e.clientX))}else if(fingers.size===2){wasMulti=true;twistCarry=0;const [a,b]=[...fingers.values()];twist=Math.atan2(b.y-a.y,b.x-a.x)}});
  canvas.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size>=2){const [a,b]=[...fingers.values()],angle=Math.atan2(b.y-a.y,b.x-a.x);let delta=angle-twist;delta=Math.atan2(Math.sin(delta),Math.cos(delta));twistCarry-=delta;while(Math.abs(twistCarry)>=ROTATION_STEP-1e-9){const step=Math.sign(twistCarry)*ROTATION_STEP;onRotate(step);twistCarry-=step}twist=angle}else if(drag&&!wasMulti){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;onMove(fromX(e.clientX))}});
  const end=(e,cancel=false)=>{fingers.delete(e.pointerId);if(fingers.size===0){if(!cancel&&!wasMulti&&drag?.moved)onDrop();drag=null;wasMulti=false;twistCarry=0}};canvas.addEventListener('pointerup',e=>end(e));canvas.addEventListener('pointercancel',e=>end(e,true));
  canvas.addEventListener('wheel',e=>{if(!current||current.busy||current.done)return;e.preventDefault();const now=performance.now();if(!e.deltaY||now-lastWheel<95)return;lastWheel=now;onRotate(Math.sign(e.deltaY)*ROTATION_STEP)},{passive:false});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(r)setupFallback()},{once:true});
 }
 observer=new ResizeObserver(resize);if(!r)setupFallback();else bind();observer.observe(canvas);resize();
 function sync(s){if(!model)return;
  if(s.tower.items.length!==oldCount||s.reset){for(const g of model.meshes){model.group.remove(g);disposeObject(g)}model.meshes=s.tower.items.map(p=>{const g=blockMesh(p);model.group.add(g);return g});oldCount=s.tower.items.length}
  s.tower.items.forEach((p,i)=>{const g=model.meshes[i];g.position.set(p.body.position.x,p.body.position.y,0);g.rotation.z=bodyAngle(p.body)});
  const key=s.piece?s.piece.shapeId+':'+s.piece.color:'';
  if(key!==model.heldKey){if(model.held){model.group.remove(model.held);disposeObject(model.held)}model.held=s.piece?blockMesh(s.piece,true):null;model.heldKey=key;if(model.held)model.group.add(model.held)}
  const visible=!s.busy&&!s.done&&!!s.piece;if(model.held){model.held.visible=visible;model.held.position.set(s.x,s.heldY,0);model.held.rotation.z=s.angle}
  model.line.visible=visible;model.marker.visible=visible;if(visible){const data=model.line.geometry.attributes.position.array;data.set([s.x,s.heldY+bounds(SHAPES[s.piece.shapeId],s.angle).bottom,.58,s.x,Math.max(0,s.tower.height),.58]);model.line.geometry.attributes.position.needsUpdate=true;model.line.computeLineDistances();model.marker.position.set(s.x,.012,0)}
 }
 function draw(s){
  current=s;let top=Math.max(s.tower.height,s.busy?s.tower.height+.6:s.heldY+(s.piece?bounds(SHAPES[s.piece.shapeId],s.angle).top:0)),target=Math.max(7.4,top+2.2),aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  viewHeight=Math.max(target,8.9/Math.max(.7,aspect));viewWidth=viewHeight*aspect;center=viewHeight*.5-.85;
  if(r){sync(s);camera.left=-viewWidth/2;camera.right=viewWidth/2;camera.top=viewHeight/2;camera.bottom=-viewHeight/2;camera.position.set(0,center+3.4,16);camera.lookAt(0,center,0);camera.updateProjectionMatrix();r.render(model.scene,camera)}
  else if(ctx){const w=canvas.width,h=canvas.height;scale=h/viewHeight;const cx=w/2,cy=h/2+center*scale;
   ctx.clearRect(0,0,w,h);ctx.strokeStyle='#34436e66';ctx.lineWidth=Math.max(1,scale*.014);for(let y=0;y<=top+2;y+=1){ctx.beginPath();ctx.moveTo(cx-viewWidth*.46*scale,cy-y*scale);ctx.lineTo(cx+viewWidth*.46*scale,cy-y*scale);ctx.stroke()}
   const plate=ctx.createLinearGradient(0,cy,0,cy+.3*scale);plate.addColorStop(0,'#73eaff');plate.addColorStop(.3,'#283f65');plate.addColorStop(1,'#121a37');ctx.fillStyle=plate;ctx.fillRect(cx-PLATE*scale/2,cy,PLATE*scale,.28*scale);
   for(const p of s.tower.items)drawShape2(ctx,SHAPES[p.shapeId],p.color,cx+p.body.position.x*scale,cy-p.body.position.y*scale,bodyAngle(p.body),scale);
   if(!s.busy&&!s.done&&s.piece){const x=cx+s.x*scale,y=cy-s.heldY*scale;ctx.setLineDash([scale*.14,scale*.12]);ctx.strokeStyle='#ccff4d98';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,cy-s.tower.height*scale);ctx.stroke();ctx.setLineDash([]);drawShape2(ctx,SHAPES[s.piece.shapeId],s.piece.color,x,y,s.angle,scale)}
  }
 }
 return{draw,get fallback(){return !r},dispose(){disposed=true;observer.disconnect();if(model){disposeObject(model.scene);model.texture.dispose()}r?.dispose();for(const m of colors.values())m.dispose();colors.clear()}};
}
