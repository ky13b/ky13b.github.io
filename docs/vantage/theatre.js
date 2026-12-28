import {fallback} from './fallback.js'
import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
import {build} from './spaces.js'
import {films,venues,local} from './venue.js'
const renderers=new WeakMap()
export function rendererFor(canvas){
 if(!renderers.has(canvas)){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,depth:true})
 const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true}):fallback(canvas)
 renderers.set(canvas,renderer)
 }
 return renderers.get(canvas)
}
export function theatre(canvas,pick,i){
 const {seats,blocks}=venues[i],sport=i===1||i===2
 let roof=[]
 const ren=rendererFor(canvas),world=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.045,360)
 let disposed=false
 if(ren.isWebGLRenderer){
 ren.resetState()
 ren.setRenderTarget(null)
 ren.autoClear=true
 ren.toneMapping=T.ACESFilmicToneMapping
 ren.toneMappingExposure=sport?.9:.95
 ren.outputColorSpace=T.SRGBColorSpace
 ren.setClearColor(0x100c0e,1)
 ren.clear(true,true,true)
 }
 world.background=new T.Color(0x100c0e)
 const mat=(color,shine=12)=>new T.MeshPhongMaterial({color,shininess:shine,specular:0x302323})
 const lit=color=>new T.MeshBasicMaterial({color})
 function box(w,h,d,x,y,z,m){
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);world.add(o);return o}
 const floor=mat(0x28181d),gold=lit(0xf0ac54),wood=mat(0x392428),black=mat(0x100e12)
 if(!i)for(let i=0;i<6;i++){
 box(14,4,1.68,0,i*.38-2,i*1.68,floor)
 for(let a of [-1,1])box(1.55,.029,.038,a*6,i*.38,-.79+i*1.68,gold)
 }
 if(!i){
 box(14,.3,7,0,-.16,-4.34,floor)
 box(14,12,.3,0,5,-7.7,black)
 box(14,12,.3,0,5,11,wood)
 function glow(){
 let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d'),p=g.createRadialGradient(64,64,0,64,64,64)
 p.addColorStop(0,'#ffcf85');p.addColorStop(.23,'#ff882854');p.addColorStop(1,'#ff570000');g.fillStyle=p;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
 let halo=new T.SpriteMaterial({map:glow(),transparent:true,opacity:.45,blending:T.NormalBlending,depthWrite:false})
 for(let a of [-1,1]){
 box(.2,12,20,7*a,5,2,wood)
 for(let j=0;j<65;j++)box(.14,11,.1,6.86*a,5,-7.5+j*.29,black)
 for(let j=0;j<6;j++){
 let z=-6+j*3,y=3+j*.34
 box(.3,1.28,.28,a*6.71,y,z,black)
 box(.32,1,.12,a*6.62,y,z,lit(0xffedbc))
 let o=new T.Sprite(halo);o.scale.set(2.8,5,1);o.position.set(a*6.42,y,z);world.add(o)}
 box(.04,.04,19,a*6.69,7.5,2,gold)}
 }else roof=build(i,world,box,mat,lit,gold,black,wood)
 world.add(new T.HemisphereLight(0xffeee1,0x54383a,sport?1.12:1.05))
 function light(x,y,z,col,p){let l=new T.DirectionalLight(col,p);l.position.set(x,y,z);world.add(l)}
 light(-3,5,-6,0xffe0c9,sport?1.7:1.8);light(4,3,3,0xffbc97,.85)
 const parts=[],dummy=new T.Object3D()
 function part(w,h,d,x,y,z,r,angle=0,m){
 let o=new T.InstancedMesh(sport?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,1,r),m||mat(0xffffff,24),seats.length)
 seats.forEach((s,i)=>{dummy.position.set(...local(s,x,y,z));dummy.rotation.set(angle,s.a,0,"YXZ");dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)})
 o.userData.chair=true;world.add(o);if(!m)parts.push(o)}
 part(1,.35,1,0,.22,0,.07,0,black)
 part(.91,.23,.88,0,.48,-.12,.1)
 part(.94,1.12,.25,0,.87,.39,.115,.15)
 part(.74,.58,.22,0,.89,.22,.1,.15)
 part(.85,.36,.27,0,1.29,.335,.125,.15)
 part(.88,.38,.19,0,.29,-.55,.08,-.18)
 for(let a of [-1,1]){
 part(.165,.58,1.05,a*.52,.405,-.02,.06)
 part(.19,.115,1.06,a*.52,.733,-.025,.055)
 part(.13,.015,.14,a*.52,.798,-.36,.007,0,gold)
 part(.105,.018,.115,a*.52,.802,-.36,.007,0,black)}
 let art=document.createElement('canvas');art.width=1536;art.height=640
 let ctx=art.getContext('2d'),tex=new T.CanvasTexture(art);tex.colorSpace=T.SRGBColorSpace
 if(!i)box(12.25,5.15,.16,0,3.75,-7.39,wood)
 if(!i)box(12,5,.05,0,3.75,-7.27,new T.MeshBasicMaterial({map:tex}))
 let event=0
 function paint(f){event=f;if(i){world.userData.styleEvent(f);return}
 let c=films[f][3],g=ctx.createRadialGradient(768,315,80,768,315,800)
 ;['#fff3cd',c,'#441f31','#111324'].forEach((v,i)=>g.addColorStop([0,.22,.65,1][i],v))
 ctx.fillStyle=g;ctx.fillRect(0,0,1536,640)
 let seed=92,rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<1500;i++){ctx.fillStyle='#fff9';ctx.fillRect(rand()*1536,rand()*400,rand()*2,1)}
 ctx.fillStyle=f===0?'#291923':'#ffefdb';ctx.beginPath();ctx.arc(768,254,147,0,7);ctx.fill()
 for(let j=0;j<7;j++){
 ctx.fillStyle=['#74373966','#56273388','#48213399','#361d2ccc','#221824','#151323','#0e0d18'][j]
 ctx.beginPath();ctx.moveTo(0,640)
 for(let x=0;x<=1536;x+=2)ctx.lineTo(x,425+j*38-Math.abs(x-768)*.27+52*Math.sin(x*.013+j*4)+14*Math.cos(x*.049+j)+rand()*7)
 ctx.lineTo(1536,640);ctx.fill()}
 ctx.fillStyle='#fff5df';ctx.textAlign='center';ctx.font='70px Georgia';ctx.fillText(films[f][0].toUpperCase().split('').join(' '),768,451);tex.needsUpdate=true}
 let mode,eye,frame,hover,locked,chosen,block=blocks[0],row=0,landed=false
 function focus(b,r){block=b;row=r}
 function project(p){
 const v=new T.Vector3(...p).project(cam)
 return [(1+v.x)*50,(1-v.y)*50]}
 function pins(){
 for(let pin of document.querySelectorAll('[data-pin]')){
 const n=+pin.dataset.pin
 const b=mode==='zones'?blocks[n]:block
 if(!b)continue
 const r=mode==='zones'?(b.rows-1)/2:n
 const [x,y]=project(local(b,0,r*b.rise+1,r*b.step))
 pin.style.visibility=landed?'visible':'hidden';pin.style.left=x+'%';pin.style.top=y+'%'
 }}
 function draw(){
 roof.forEach(o=>o.visible=mode==='eye'&&landed)
 if(disposed)return
 if(ren.isWebGLRenderer)ren.render(world,cam)
 else ren.render(world,cam,i,seats,mode,block,row)
 pins()
 }
 function color(busy,sel){
 locked=busy;chosen=sel
 for(let o of parts){for(let s of seats)o.setColorAt(s.index,new T.Color(sel.includes(s)?0xffb740:busy(s)?0x29252a:hover===s?0xbb3840:mode==='map'&&i&&(s.block!==block||s.row!==row)?0x42343a:sport&&mode!=='map'?(event?0x097482:i===2?0x714692:0x94182d):0x8e1122));o.instanceColor.needsUpdate=true}draw()}
 function move(m,s,instant=false){
 mode=m;eye=s;drag=null;hover=null;canvas.title='';canvas.style.cursor=s?'grab':'default';cancelAnimationFrame(frame)
 let aspect=innerWidth/innerHeight,small=aspect<1
 cam.aspect=aspect
 let pos=m==='map'?[0,14,10]:s?[s.x,s.y+(sport?1.44:1.18),s.z-.05]:[0,3.55,small?6.6:6.1]
 let aim=m==='map'?[0,1,4.8]:s?[0,3.45,-7.25]:[0,2.35,-7]
 let f=m==='map'?Math.max(62,Math.atan(6.4/(11*aspect))*360/Math.PI):s?Math.max(57,Math.atan(6.6/((s.z+7)*aspect))*360/Math.PI):small?83:50
 if((m==='eye'||m==='home'||!m)&&i){
 const target=[[0,3,-7],[0,-1,-20],[0,-.7,-10.5],[0,1.3,-3],[0,2.8,-6]][i]
 if(!s)pos=sport?[0,5.5,8.3]:[0,3.8,7]
 aim=target
 f=small?(82):64
 }
 if(sport&&s)pos[2]-=.15
 if(i&&['zones','rows','map'].includes(m)){
 const wide=m==='zones', close=m==='map'
 const r=close?row:(block.rows-1)/2
 aim=wide?sport?[0,0,i===1?-20:-10.5]:[0,3,6]:local(block,0,r*block.rise+.8,r*block.step)
 const width=wide?[0,84,58,59,30][i]:block.cols*1.26+(close?1.2:5)
 const height=wide?[0,91,66,27,47][i]:close?6:block.rows*block.step+5
 f=43
 const dist=Math.max(width/aspect,height)/(2*Math.tan(f*Math.PI/360))
 const a=wide?0:block.a
 const tilt=wide?.24:close?.24:.16
 pos=[aim[0]+Math.sin(a)*tilt*dist,aim[1]+dist*Math.sqrt(1-tilt*tilt),aim[2]+Math.cos(a)*tilt*dist]
 }
 if(i===4&&m==='home')pos=[0,4.1,7.4]
 if(i&&m==='eye')pos=local(s,0,sport?1.44:1.26,-.16)
 if(i===4&&m==='eye')aim=[0,2.75,-5.9]
 if(i===4&&m==='eye'&&block.num>=3)aim=[0,2.6,-5.5]
 if(sport)world.fog=m==='eye'||m==='home'?new T.Fog(world.background,60,165):null

 let p=cam.position.clone(),q=cam.quaternion.clone(),v=cam.fov,end=new T.Vector3(...pos)
 cam.position.copy(end);cam.lookAt(...aim);let rot=cam.quaternion.clone(),start=performance.now()
 finish=()=>{if(!landed)tick(start+1200)}
 function tick(now){let t=instant||matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/1150),k=t*t*(3-2*t)
 cam.position.lerpVectors(p,end,k);cam.position.y+=Math.sin(t*Math.PI)*1.4;cam.quaternion.slerpQuaternions(q,rot,k);cam.fov=v+(f-v)*k;cam.updateProjectionMatrix();landed=t===1;draw();if(t<1)frame=requestAnimationFrame(tick)}
 tick(start)}
 let drag=null,finish
 function resize(){ren.setPixelRatio(Math.min(1.7,devicePixelRatio));ren.setSize(innerWidth,innerHeight);move(mode,eye,true)}
 resize();addEventListener('resize',resize)
 const ray=new T.Raycaster()
 function hit(e){if(!['zones','rows','map'].includes(mode))return;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 return ray.intersectObjects(parts,false).map(h=>seats[h.instanceId]).find(s=>mode==='zones'||!i||s.block===block&&(mode==='rows'||s.row===row))}
 canvas.style.touchAction='none'
 canvas.onpointerdown=e=>{
 if(drag||e.button!==0)return
 if(mode==='eye'){cancelAnimationFrame(frame);finish();canvas.style.cursor='grabbing'}
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,rot:new T.Euler().setFromQuaternion(cam.quaternion,'YXZ'),moved:false}
 }
 canvas.onpointercancel=()=>{drag=null}
 canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 const tap=!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7
 drag=null;if(mode==='eye')canvas.style.cursor='grab'
 if(tap){let s=hit(e);if(s)pick(s)}
 }
 canvas.onpointermove=e=>{
 if(drag&&drag.id===e.pointerId){
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>5)drag.moved=true
 if(mode==='eye'&&drag.moved){
 let k=3.5/Math.max(480,Math.min(innerWidth,innerHeight))
 cam.rotation.set(T.MathUtils.clamp(drag.rot.x+dy*k,-1.04,1.04),drag.rot.y+dx*k,0,'YXZ');draw()}
 return}
 if(e.pointerType==='touch')return;let s=hit(e);if(s!==hover){hover=s;canvas.style.cursor=s?locked(s)?'not-allowed':'pointer':'default';canvas.title=s?mode==='zones'?s.block.name:mode==='rows'?'Row '+s.id[0]:s.id+' · '+(locked(s)?'Occupied':'£'+s.price):'';color(locked,chosen)}}
 function dispose(){
 if(disposed)return
 disposed=true
 cancelAnimationFrame(frame)
 removeEventListener('resize',resize)
 if(drag&&canvas.hasPointerCapture(drag.id))canvas.releasePointerCapture(drag.id)
 canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null
 const resources=new Set([tex])
 world.traverse(o=>{
 if(o.geometry)resources.add(o.geometry)
 if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
 if(o.isInstancedMesh||o.isLight)resources.add(o)
 })
 world.clear()
 for(const resource of resources)resource.dispose?.()
 parts.length=roof.length=0
 if(ren.isWebGLRenderer){
 ren.renderLists.dispose()
 ren.resetState()
 ren.setRenderTarget(null)
 ren.setClearColor(0x100c0e,1)
 ren.clear(true,true,true)
 }
 }
 return {focus,pins,paint,move,color,dispose,basic:!ren.isWebGLRenderer}
}
