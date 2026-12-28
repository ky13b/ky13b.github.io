import * as T from './vendor/three.module.min.js';
import {unfoldPose} from './unfold-model.js?v=3';
import {RULER_LENGTH,RULER_HALF_WIDTH,rulerPoint,rulerCorners,rulerHit,clampRuler,screenGround} from './unfold-ruler.js?v=2';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),hex=n=>'#'+n.toString(16).padStart(6,'0'),mix=(a,b,p)=>a+(b-a)*p;
export function createUnfoldView(original){
 let canvas=original,renderer=null,ctx=null,scene,camera,root=null,c=null,segments=[],joints=[],couplers=[],ground,reference,ruler,rulerLabels=[],w=0,h=0,angle=.35,drag=null,dead=false,tool={x:0,z:0,angle:0,visible:true},rulerEnabled=true,lastFit=null,lastAngle=0,lastPose=null;
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;scene=new T.Scene();camera=new T.OrthographicCamera(-30,30,20,-20,.01,1000);scene.add(new T.HemisphereLight(0xd6f9ff,0x382a66,2.3));let L=new T.DirectionalLight(0xffffff,3.2);L.position.set(-35,60,35);scene.add(L);let R=new T.DirectionalLight(0x6bb5ff,2.5);R.position.set(45,30,-60);scene.add(R)}catch{try{renderer?.dispose()}catch{}renderer=null;canvas=original.cloneNode(false);original.replaceWith(canvas);ctx=canvas.getContext('2d')}
 canvas.dataset.renderer=renderer?'webgl':'canvas2d';
 const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.34,metalness:.22,...props});
 function mesh(g,m,parent=root){let o=new T.Mesh(g,m);parent.add(o);return o}
 function box(a,b,z,m,parent=root){return mesh(new T.BoxGeometry(a,b,z),m,parent)}
 function label(text,color='#ecf6ff'){const cn=document.createElement('canvas');cn.width=256;cn.height=64;let x=cn.getContext('2d');x.font='bold 36px Arial';x.textAlign='center';x.textBaseline='middle';x.fillStyle=color;x.fillText(text,128,32);let tx=new T.CanvasTexture(cn);tx.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false}));return sp}
 function clear(){if(!root)return;scene.remove(root);const gs=new Set(),ms=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material)});gs.forEach(g=>g.dispose());ms.forEach(m=>{m.map?.dispose();m.dispose()});root=null;segments=[];joints=[];couplers=[];rulerLabels=[]}
 function build(){
  if(!renderer||!c)return;clear();root=new T.Group();scene.add(root);
  const d=c.type,isTrain=d.kind==='train',isPipe=d.kind==='pipe',base=mat(d.color,{roughness:isPipe?.23:d.detail==='braid'?.74:.35,metalness:isPipe?.45:.12,emissive:d.color,emissiveIntensity:.06}),trim=mat(d.trim,{roughness:.3,metalness:isPipe?.45:.22,emissive:d.trim,emissiveIntensity:.10});
  if(d.kind==='rope'&&d.detail==='braid'||isPipe&&d.detail==='ribbed'){
   const cn=document.createElement('canvas');cn.width=64;cn.height=64;const x=cn.getContext('2d');x.fillStyle='#e2e2e2';x.fillRect(0,0,64,64);x.lineWidth=5;x.strokeStyle='#9b9b9b';
   if(d.kind==='rope'){for(let k=-64;k<=128;k+=12){x.beginPath();x.moveTo(k,0);x.lineTo(k+64,64);x.stroke()}x.lineWidth=2;x.strokeStyle='#f8f8f8';for(let k=-64;k<=128;k+=12){x.beginPath();x.moveTo(k+3,0);x.lineTo(k+67,64);x.stroke()}}
   else{for(let k=0;k<64;k+=10){x.fillStyle='#858585';x.fillRect(0,k,64,3);x.fillStyle='#f4f4f4';x.fillRect(0,k+3,64,2)}}
   let tex=new T.CanvasTexture(cn);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(d.kind==='rope'?2:1,2);base.map=tex;
  }
  ground=box(1,.8,1,mat(isTrain?0x354255:0x233056,{roughness:.72,metalness:.10}));ground.position.y=-.42;
  const black=mat(0x182442),white=mat(0x91abc7,{roughness:.5,metalness:.05});reference=new T.Group();root.add(reference);let ref=box(RULER_LENGTH,.26,RULER_HALF_WIDTH*2,mat(0x246c87,{roughness:.37,metalness:.20}),reference);ref.position.y=.13;for(let i=0;i<=10;i++){let a=box(.08,.028,i%5===0?1.9:.85,white,reference);a.position.set(i-5,.28,-.3)}let refText=label('10 cm','#d5f6ff');refText.position.set(0,.7,2);refText.scale.set(10,2.5,1);reference.add(refText);
  const wheels=mat(0x111723,{metalness:.55,roughness:.45}),windows=mat(0x9bdcf1,{emissive:0x7fc7f0,emissiveIntensity:.25,metalness:.2,roughness:.25}),rail=mat(0x8797a8,{roughness:.55,metalness:.55}),sleeper=mat(0x71604e,{roughness:.8,metalness:0});
  c.segments.forEach((s,i)=>{
   let g=new T.Group();root.add(g);let body;
   if(isTrain){
    const W=d.thickness,L=s.length,freight=['freight','cargo'].includes(d.detail)&&i>0;
    const part=(a,b,z,m,x=0,y=0,h=0)=>{let o=box(a,b,z,m,g);o.position.set(x,y,h);return o};
    // The couplers occupy the complete measured centreline from endpoint to endpoint.
    body=part(.4,L,.3,rail,0,0,.04);part(W*.95,L*.91,.35,wheels,0,0,.36);
    for(let side of [-1,1]){
      part(.115,L,.13,rail,side*W*.30,0,-.53);
      for(let j of [-1,1]){let wh=mesh(new T.CylinderGeometry(.45,.45,.26,14),wheels,g);wh.rotation.z=Math.PI/2;wh.position.set(side*W*.42,j*L*.30,.05);let hub=mesh(new T.CylinderGeometry(.21,.21,.29,10),rail,g);hub.rotation.z=Math.PI/2;hub.position.copy(wh.position)}
    }
    for(let z of [-.37,0,.37])part(W*1.18,.27,.11,sleeper,0,L*z,-.58);
    if(i===0){part(W*.91,L*.76,1.22,base,0,-L*.03,1.16);part(W*.76,L*.28,1.02,trim,0,L*.19,1.80);part(W*.66,.12,.65,windows,0,L*.337,1.85);for(let a of [-1,1]){part(.07,L*.20,.54,windows,a*W*.397,L*.17,1.85);part(.19,.12,.18,trim,a*W*.33,L*.455,.90)}part(W*.76,L*.30,.20,rail,0,-L*.25,1.88)}
    else if(freight){part(W*.89,L*.82,1.34,i%3===0?trim:base,0,0,1.24);for(let side of [-1,1])for(let j=-2;j<=2;j++)part(.065,.10,1.18,rail,side*W*.456,j*L*.145,1.25)}
    else{part(W*.93,L*.88,1.30,i%4===0?trim:base,0,0,1.18);part(W*.81,L*.86,.19,trim,0,0,1.91);for(let side of [-1,1])for(let j=-2;j<=2;j++)part(.055,L*.105,.50,windows,side*W*.47,j*L*.15,1.42)}
   }else{body=mesh(new T.CylinderGeometry(d.thickness*.50,d.thickness*.50,1,16),base,g)}
   segments.push({g,body});
  });
  if(!isTrain)for(let i=0;i<=c.segments.length;i++){
   let end=i===0||i===c.segments.length,o=mesh(new T.SphereGeometry(d.thickness*.50,14,10),end?trim:base);joints.push(o);
   if(isPipe&&(end||d.detail==='coupled'&&i%5===0||d.detail==='ribbed'&&i%3===0)){
     let collar=mesh(new T.TorusGeometry(d.thickness*.54,d.thickness*.095,8,18),trim);couplers.push({mesh:collar,i})
   }
  }
  ruler=new T.Group();root.add(ruler);let plate=box(c.actual,.3,4.7,mat(0x283f62,{roughness:.48}),ruler);plate.position.y=.15;const tickMat=mat(0xe1efff,{roughness:.4,metalness:0}),hi=mat(0xd4ff65,{emissive:0xadff39,emissiveIntensity:.35});const step=c.actual<100?10: c.actual<180?20:25;
  for(let i=0;i<=c.actual;i++){let major=i%step===0,mid=i%5===0;if(!major&&!mid&&c.actual>150)continue;let t=box(major?.23:mid?.12:.07,.04,major?2.55:mid?1.6:.85,tickMat,ruler);t.position.set(i-c.actual/2,.33,-1.0);if(major){let sp=label(String(i),'#e7f0fa');sp.position.set(i-c.actual/2,.7,1.65);ruler.add(sp);rulerLabels.push({sp,i,step})}}
  const end=box(.25,.07,4.7,hi,ruler);end.position.set(c.actual/2,.36,0);let sp=label(c.actual+' cm','#d4ff65');sp.position.set(c.actual/2,2.9,-.6);ruler.add(sp);rulerLabels.push({sp,end:true,i:c.actual,step});ruler.visible=false
 }
 const axisY=new T.Vector3(0,1,0),up=new T.Vector3(0,1,0);
 function resize(){let ww=Math.max(1,canvas.clientWidth),hh=Math.max(1,canvas.clientHeight);if(w===ww&&h===hh)return;w=ww;h=hh;if(renderer)renderer.setSize(w,h,false);else{let d=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}}
 function fit(pose,p,show,a){let {width,height,depth}=pose.bounds,aspect=w/h,stageW=Math.max(18,width+14),stageD=Math.max(14,depth+12),rotW=Math.abs(Math.cos(a))*stageW+Math.abs(Math.sin(a))*stageD,rotD=Math.abs(Math.sin(a))*stageW+Math.abs(Math.cos(a))*stageD,span=Math.max(17,rotW/aspect*1.08,(rotD*.6+height+8)*1.10);return{stageW,stageD,span,aspect,refZ:depth/2+3.0}}
 function draw3d(pose,p,measure,a,f){let pts=pose.points,d=c.type;camera.left=-f.span*f.aspect/2;camera.right=-camera.left;camera.top=f.span/2;camera.bottom=-camera.top;camera.far=Math.max(1000,f.span*6);camera.updateProjectionMatrix();let dist=Math.max(90,f.span*2.4);camera.position.set(Math.sin(a)*dist,dist*.86,Math.cos(a)*dist);camera.lookAt(0,pose.bounds.height*.38,0);
  ground.scale.set(f.stageW,1,f.stageD);reference.position.set(tool.x,.05,tool.z);reference.rotation.y=tool.angle;reference.visible=rulerEnabled&&tool.visible&&p<.02;ruler.visible=measure;ruler.position.set(0,.05,3.15);for(let {sp,end,step} of rulerLabels){let size=Math.max(5,c.actual*.069);sp.scale.set(end?size*1.85:size,end?size*.47:size*.30,1)}
  for(let i=0;i<segments.length;i++){let {g,body}=segments[i],A=new T.Vector3(...pts[i]),B=new T.Vector3(...pts[i+1]),v=B.clone().sub(A),l=v.length(),dir=v.clone().normalize();g.position.copy(A.clone().add(B).multiplyScalar(.5));
   if(d.kind==='train'){
    let side=new T.Vector3().crossVectors(dir,up);if(side.lengthSq()<1e-7)side.set(1,0,0);side.normalize();let z=new T.Vector3().crossVectors(side,dir).normalize(),M=new T.Matrix4().makeBasis(side,dir,z);g.quaternion.setFromRotationMatrix(M)
   }else{g.quaternion.setFromUnitVectors(axisY,dir);body.scale.y=l}
  }
  for(let {mesh:o,i} of couplers){o.position.set(...pts[i]);let a=new T.Vector3(...pts[Math.max(0,i-1)]),b=new T.Vector3(...pts[Math.min(pts.length-1,i+1)]);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),b.sub(a).normalize())}
  for(let i=0;i<joints.length;i++)joints[i].position.set(...pts[i]);renderer.render(scene,camera)
 }
 function flatDraw(pose,p,measure,a,f){
  if(!ctx)return;let dpr=Math.min(devicePixelRatio||1,1.6);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);let sc=h/f.span,co=Math.cos(a),si=Math.sin(a),cY=pose.bounds.height*.38,proj=([x,y,z])=>[w/2+(x*co-z*si)*sc,h*.5+((x*si+z*co)*.65-(y-cY)*.76)*sc];
  function line(a,b,color,width=1){let A=proj(a),B=proj(b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.stroke()}
  function poly(ps,col){ctx.fillStyle=col;ctx.beginPath();ps.map(proj).forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill()}
  const X=f.stageW/2,Z=f.stageD/2;poly([[-X,0,-Z],[X,0,-Z],[X,0,Z],[-X,0,Z]],'#25365a');
  if(rulerEnabled&&tool.visible&&p<.02){
   const wp=(x,z,y=.25)=>{let q=rulerPoint(tool,x,z);return[q[0],y,q[1]]};poly(rulerCorners(tool).map(([x,z])=>[x,.1,z]),'#246c87');
   for(let i=0;i<=10;i++)line(wp(i-5,-.9),wp(i-5,i%5===0?.9:0),'#d5f6ff',i%5===0?1.5:1);let pos=proj(wp(0,2.25));ctx.fillStyle='#d5f6ff';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillText('10 cm',...pos)
  }
  if(measure){let x0=-c.actual/2,z=3.15,step=c.actual<100?10:c.actual<180?20:25;poly([[x0,.1,z-2.4],[-x0,.1,z-2.4],[-x0,.1,z+2.4],[x0,.1,z+2.4]],'#364f71');for(let i=0;i<=c.actual;i++){if(i%5!==0&&c.actual>150)continue;line([x0+i,.2,z-2],[x0+i,.2,z+(i%step===0?.8:i%5===0?0:-.8)],'#e1efff',i%step===0?1.6:.8);if(i%step===0){let pos=proj([x0+i,.2,z+2.6]);ctx.fillStyle='#e7f0fa';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText(i,...pos)}}let pos=proj([-x0,2,z]);ctx.fillStyle='#d4ff65';ctx.font='bold 15px Arial';ctx.textAlign='right';ctx.fillText(c.actual+' cm',...pos)}
  let d=c.type;
  for(let i=0;i<pose.points.length-1;i++){
   let A=pose.points[i],B=pose.points[i+1],width=Math.max(2,d.thickness*sc);
   if(d.kind==='train'){
    let t=A.map((v,k)=>v+(B[k]-v)*.05),u=A.map((v,k)=>v+(B[k]-v)*.95),ta=t.slice(),tb=u.slice();ta[1]+=1.45;tb[1]+=1.45;
    line(A,B,'#8797a8',Math.max(1,width*.45));line(t,u,'#111723',width+2);line(ta,tb,hex(i===0||i%4===0?d.trim:d.color),width*1.02);
    if(!['freight','cargo'].includes(d.detail)||i===0){for(let j=1;j<5;j++){let a=t.map((v,k)=>v+(u[k]-v)*(j/5));a[1]+=1.55;let [x,y]=proj(a);ctx.fillStyle='#a9def3';ctx.fillRect(x-width*.17,y-width*.10,width*.34,width*.20)}}
    for(let j of [.20,.80]){let a=t.map((v,k)=>v+(u[k]-v)*j),[x,y]=proj(a);ctx.fillStyle='#151b28';ctx.beginPath();ctx.arc(x,y,Math.max(1,width*.20),0,Math.PI*2);ctx.fill()}
   }else{
    line(A,B,'#11182b',width+2);line(A,B,hex(d.color),width);line(A,B,hex(d.trim),Math.max(1,width*.21));
    if(d.kind==='pipe'&&(i%4===0||i===pose.points.length-2)){let [x,y]=proj(A);ctx.beginPath();ctx.arc(x,y,width*.60,0,Math.PI*2);ctx.strokeStyle=hex(d.trim);ctx.lineWidth=Math.max(1,width*.13);ctx.stroke()}
   }
  }

 }
 function draw(progress=0,measure=false){if(!c||dead)return;resize();let p=clamp(progress,0,1),pose=unfoldPose(c,p),a=mix(angle,0,p*p),f=fit(pose,p,measure,a);lastFit=f;lastAngle=a;lastPose=pose;if(rulerEnabled&&p<.02)tool=clampRuler(tool,f.stageW,f.stageD);if(renderer)draw3d(pose,p,measure,a,f);else flatDraw(pose,p,measure,a,f)}
 function load(config){c=config;angle=.35;drag=null;rulerEnabled=true;delete canvas.dataset.dragging;let pose=unfoldPose(c,0);tool={x:0,z:pose.bounds.depth/2+3,angle:0,visible:true};build();draw(0,false)}
 function controlState(){return {enabled:rulerEnabled,visible:tool.visible,x:tool.x,z:tool.z,angle:tool.angle,length:RULER_LENGTH}}
 function setTool(next){tool=lastFit?clampRuler({...tool,...next},lastFit.stageW,lastFit.stageD):{...tool,...next};return controlState()}
 function getGround(e){
  if(!lastPose||!lastFit)return null;const b=canvas.getBoundingClientRect(),px=(e.clientX-b.left)*w/Math.max(1,b.width),py=(e.clientY-b.top)*h/Math.max(1,b.height);
  if(renderer){let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(px/w*2-1,1-py/h*2),camera);let hit=new T.Vector3();if(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-.25),hit))return[hit.x,hit.z];return null}
  return screenGround(px,py,w,h,lastFit.span,lastAngle,lastPose.bounds.height*.38)
 }
 function pointerDown(e){
  if(!rulerEnabled||!lastFit)return;e.preventDefault();canvas.focus?.({preventScroll:true});canvas.setPointerCapture?.(e.pointerId);let q=getGround(e),tolerance=Math.max(.6,10*lastFit.span/h);let onRuler=tool.visible&&q&&rulerHit(tool,q[0],q[1],tolerance);
  if(tool.visible&&q&&onRuler){drag={kind:'ruler',id:e.pointerId,dx:tool.x-q[0],dz:tool.z-q[1]};canvas.dataset.dragging='ruler'}
  else{drag={kind:'object',id:e.pointerId,x:e.clientX,a:angle};canvas.dataset.dragging='object'}
 }
 function pointerMove(e){if(drag&&e.pointerId===drag.id){if(drag.kind==='ruler'){let q=getGround(e);if(q)setTool({x:q[0]+drag.dx,z:q[1]+drag.dz})}else angle=drag.a-(e.clientX-drag.x)*.009;draw(0,false)}else if(rulerEnabled&&tool.visible){let q=getGround(e),tol=lastFit?Math.max(.6,8*lastFit.span/h):0;canvas.dataset.overRuler=q&&rulerHit(tool,q[0],q[1],tol)?'true':'false'}}
 function pointerEnd(e){if(drag&&e.pointerId===drag.id){drag=null;delete canvas.dataset.dragging}}
 canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerEnd);canvas.addEventListener('pointercancel',pointerEnd);canvas.addEventListener('lostpointercapture',pointerEnd);
 function nudge(dx,dz){if(!rulerEnabled||!tool.visible)return controlState();let co=Math.cos(lastAngle),si=Math.sin(lastAngle);return setTool({x:tool.x+dx*co+dz*si,z:tool.z-dx*si+dz*co})}
 function turnRuler(by=Math.PI/12){if(!rulerEnabled||!tool.visible)return controlState();return setTool({angle:tool.angle+by})}
 function setRulerEnabled(enabled){rulerEnabled=enabled;drag=null;delete canvas.dataset.dragging;delete canvas.dataset.overRuler;return controlState()}
 const obs=new ResizeObserver(resize);obs.observe(canvas);resize();return{load,draw,rotate(by=.6){if(rulerEnabled)angle+=by},nudge,turnRuler,setRulerEnabled,controlState,get fallback(){return !renderer},dispose(){dead=true;obs.disconnect();clear();renderer?.dispose()}};
}
