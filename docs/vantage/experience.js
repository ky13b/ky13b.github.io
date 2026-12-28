import * as T from './three.module.min.js'
import {layout,kit,seatInstances,V} from './premium.js'
import {rendererFor} from './theatre.js'
import {hall} from './hall.js'
import {jet} from './jet.js'
export function experience(canvas,pick,v,refresh,air){
 layout(v,air)
 const ren=rendererFor(canvas),gpu=ren.isWebGLRenderer,ctx=gpu?null:canvas.getContext('2d')
 const world=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.035,650),g=kit(world)
 const recolor=seatInstances(v,g,air),model=(air?jet:hall)(world,v,g)
 g.finish()
 world.add(new T.HemisphereLight(air?0xf4f9ff:0xffead8,air?0xaaa9bd:0xb78170,air?2.1:1.58))
 const key=new T.DirectionalLight(0xffefd4,air?1.75:1.48);key.position.set(-4,8,6);world.add(key)
 if(gpu){ren.resetState();ren.setRenderTarget(null);ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=air?.96:1.04}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let mode,block=v.blocks[0],row=0,eye,event=0,anim,tour=false,frame,last=0,t=0,drag,started=false,disposed=false
 const temp=new V()
 function scale(){ren.setPixelRatio(Math.min(devicePixelRatio,1.45));ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
 scale()
 function project(p,h=.7,dx=0){
 temp.set(p.x+dx,p.y+h,p.z).project(cam)
 return [(temp.x+1)*innerWidth/2,(1-temp.y)*innerHeight/2,temp.z]}
 const offset=b=>mode==='zones'&&air&&!tour?(b.num===2?5:-5):0
 function pins(){
 for(let pin of document.querySelectorAll('[data-pin]')){
 let n=+pin.dataset.pin,b=mode==='zones'?v.blocks[n]:block
 if(!b)continue
 const r=mode==='zones'?air?b.rows*.42:b.num===0?5:b.num===1?4:b.rows*.53:n
 let p=b.at(r,(b.cols-1)/2)
 if(air)p.x=0
 const [x,y]=project(p,.75,offset(b))
 pin.style.visibility=anim||mode==='rows'&&n%Math.max(1,Math.ceil(b.rows/8))!==0?'hidden':'visible'
 pin.style.left=x+'px';pin.style.top=y+'px'
 }}
 function fallback(){
 const w=innerWidth,h=innerHeight,c=ctx
 const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,air?'#396690':'#251728');bg.addColorStop(1,air?event?'#e89a72':'#cbe5f3':'#4b1925');c.fillStyle=bg;c.fillRect(0,0,w,h)
 function poly(points,color){
 if(points.some(p=>p[2]>1))return
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fillStyle=color;c.fill()}
 function face(p,col){poly(p.map(([x,y,z])=>project({x,y,z},0)),col)}
 function rect(x,y,z,w,h,col){face([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],col)}
 if(air){
 for(let j=0;j<28;j++){
 c.fillStyle='#ffffff44';c.beginPath();c.ellipse(((j*143+t*18)%(w+170))-80,h*(.31+.64*Math.abs(Math.sin(j*3))),70,17,0,0,7);c.fill()}
 if(tour||mode==='home'){
 for(let a of [-1,1]){
 face([[0,0,-11],[a*40,4,9],[a*40,4,12],[0,0,9]],'#c4d1e0')
 face([[0,2,23],[a*15,4,33],[a*15,4,35],[0,3,33]],'#e2e6ed')
 for(let x of [12,24]){
 let z=x===12?-7:0
 const [u,l]=project({x:a*x,y:-1,z},0);c.fillStyle='#16314d';c.beginPath();c.arc(u,l,Math.max(3,Math.min(w,h)*.023),0,7);c.fill()}}
 const path=[]
 for(let j=0;j<46;j++){let a=j*Math.PI/23;path.push(project({x:3.7*Math.sin(a),y:2+3.4*Math.sin(a),z:36*Math.cos(a)},0))}
 poly(path,'#f8f4ed');face([[0,3,21],[0,16,32],[0,16,35],[0,3,35]],'#122946')
 const [x,y]=project({x:0,y:3,z:-3},0)
 c.fillStyle='#182337';c.textAlign='center';c.font='bold 12px Georgia';c.fillText('V A N T A G E',x,y);return}
 if(mode==='eye'){
 const y=eye.y
 for(let a of [-1,1])for(let j=0;j<55;j++){
 let x=a*3.19,z=-27+j
 for(let [u,l] of [[0,.9],[1.52,2.6]])face([[x,y+u,z],[x,y+l,z],[x,y+l,z+1],[x,y+u,z+1]],'#eadfd0')
 face([[x,y+.9,z],[x,y+1.53,z],[x,y+1.53,z+.35],[x,y+.9,z+.35]],'#e1cfbe')}
 }
 }else{
 if(tour&&cam.position.z>39){
 rect(-15,0,34,30,18,'#dfc398')
 for(let j=-4;j<=4;j++)rect(j*3.2-.5,4,35,1,12,'#fff3da')
 rect(-15,3,36,30,3,'#7e1925')
 const [x,y]=project({x:0,y:4,z:36},0);c.fillStyle='#ffeaba';c.font='bold 17px Georgia';c.textAlign='center';c.fillText('LONDON PALLADIUM',x,y);return}
 rect(-10,0,-12,20,13,event?'#3b2268':'#173563')
 for(let a of [-1,1]){rect(a*9-1.5,0,-4,3,12,'#911936');rect(a*10-.3,0,-4,.6,13,'#eabb76')}
 rect(-11,11,-4,22,1.1,'#ffd89e')
 for(let j=-6;j<=6;j++)rect(j,.8,-10,.55,event?6+Math.sin(j+t):2+Math.cos(j),event?'#c788da':'#282035')
 for(let {actor} of model.cast){
 const {x,y,z}=actor.position;rect(x-.22,y,z,.44,1.45,'#ffd090');rect(x-.16,y+1.46,z,.32,.3,'#e8aa6b')}
 }
 for(const b of v.blocks){
 if(!b.group.visible)continue
 for(let r=0;r<b.rows;r++)for(let s of b.lines[r]){
 if(mode==='eye'&&(s===eye||s.block===block&&s.row>=row))continue
 const [x,y,d]=project(s,.59,offset(b));if(d>1||d<0||x< -100||x>w+100)continue
 const u=Math.min(w*.65,Math.max(1.6,(air?[.89,.73,.45][b.num]:.49)*cam.projectionMatrix.elements[5]*h/(-2*temp.set(s.x,s.y+.6,s.z).applyMatrix4(cam.matrixWorldInverse).z)))
 c.fillStyle=s.tint;c.fillRect(x-u/2,y-u*.39,u,u*.8)
 if(air&&mode==='eye'){c.fillStyle='#1d3450';c.fillRect(x-u*.36,y-u*.42,u*.72,u*.37);c.fillStyle='#7dbbd6';c.fillRect(x-u*.32,y-u*.39,u*.64,u*.29)}
 if(mode==='map'&&s.row===row&&u>20){c.fillStyle='white';c.font='11px Arial';c.textAlign='center';c.fillText(s.id,x,y+3)}
 }}
 }
 function draw(){
 if(disposed)return
 cam.updateMatrixWorld();model.animate(t,event,mode,block,tour)
 if(gpu)ren.render(world,cam);else fallback()
 pins()}
 function shot(){
 const aspect=cam.aspect,wide=mode==='zones',close=mode==='map'
 let pos,aim,f=51
 if(mode==='home'){
 pos=air?new V(-57,29,-60).multiplyScalar(Math.max(1,.95/aspect)):new V(0,9.55,13)
 aim=air?new V(0,2,0):new V(0,4,-7);f=air?56:aspect<1?83:66
 }else if(mode==='eye'){
 pos=new V(eye.x,eye.y+(air?1.19:1.16),eye.z-.035)
 aim=air?new V(eye.x+Math.sign(eye.x)*(Math.abs(eye.x)>2?.65:.11),eye.y+1.11,eye.z-1.5):new V(0,2.27,-6.6)
 f=air?aspect<1?94:80:aspect<1?84:65
 }else{
 const p=block.at(close?row:(block.rows-1)*.5,(block.cols-1)/2)
 if(air)p.x=0
 aim=wide?new V(0,air?1:6,air?-2:12):new V(p.x,p.y+.76,p.z)
 const width=wide?air?26:39:air?close?8.5:11:block.num>=3?close?4:7:close?25:32
 const height=wide?air?93:70:close?6:air?[20,61,68][block.num]:block.rows*1.54+6
 const d=Math.max(height,width/aspect)*1.05
 pos=aim.clone().add(new V(0,d,d*.14))}
 const c=cam.clone();c.position.copy(pos);c.lookAt(aim)
 return {pos,q:c.quaternion,f}}
 function arrive(){anim=null;tour=false;let s=shot();cam.position.copy(s.pos);cam.quaternion.copy(s.q);cam.fov=s.f;cam.updateProjectionMatrix();draw()}
 function fly(){
 if(reduced)return
 tour=true
 const pts=air?[[-80,24,-77],[4,12,-99],[70,19,-37],[74,35,26],[24,76,53],[-42,62,6],[-57,29,-60]]:[[12,9,71],[0,6,53],[0,3.15,40],[0,3.1,34],[0,5.65,26],[0,5.25,19],[0,4.4,10],[1.6,4,4],[0,9.55,13]]
 anim={start:performance.now(),duration:air?8900:7600,path:new T.CatmullRomCurve3(pts.map(p=>new V(...p))),to:shot()}}
 function tick(now){
 if(disposed)return
 frame=requestAnimationFrame(tick)
 if(document.hidden||now-last<(anim?0:reduced?160:32))return
 t+=Math.min((now-last)/1000,.25)*(reduced?.45:1);last=now
 if(anim){
 const u=Math.min(1,Math.max(0,(now-anim.start)/anim.duration)),k=u*u*(3-2*u),{from,to}=anim
 if(tour){
 cam.position.copy(anim.path.getPointAt(k))
 if(air){cam.lookAt(0,2,0);cam.rotation.z+=Math.sin(u*6.28)*.095}
 else cam.lookAt(0,cam.position.z>40?5:3,cam.position.z>40?34:-6)
 cam.fov=air?61:72
 if(u>.81){const q=(u-.81)/.19;cam.position.lerp(to.pos,q);cam.quaternion.slerp(to.q,q);cam.fov+=(to.f-cam.fov)*q}
 }else{
 cam.position.lerpVectors(from.position,to.pos,k);cam.position.y+=Math.sin(k*Math.PI)*1.45
 cam.quaternion.slerpQuaternions(from.quaternion,to.q,k);cam.fov=from.fov+(to.f-from.fov)*k}
 cam.updateProjectionMatrix()
 if(u===1){const done=tour;tour=false;anim=null;if(done)refresh()}
 }
 draw()}
 function move(m,s){
 mode=m;eye=s;drag=null;tour=false;canvas.style.cursor=m==='eye'?'grab':'pointer'
 if(!started){started=true;arrive();fly();frame=requestAnimationFrame(tick);return}
 if(reduced)return arrive()
 anim={start:performance.now(),duration:1230,from:cam.clone(),to:shot()}}
 function resize(){scale();arrive();refresh()}
 addEventListener('resize',resize)
 canvas.style.touchAction='none'
 canvas.onpointerdown=e=>{
 if(drag||tour||e.button!==0)return
 if(anim)arrive()
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,rot:new T.Euler().setFromQuaternion(cam.quaternion,'YXZ')}}
 canvas.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 const x=e.clientX-drag.x,y=e.clientY-drag.y
 if(Math.hypot(x,y)>5)drag.moved=true
 if(mode==='eye'&&drag.moved){
 const k=3.45/Math.max(450,Math.min(innerWidth,innerHeight))
 cam.rotation.set(T.MathUtils.clamp(drag.rot.x+y*k,-1.16,1.15),drag.rot.y+x*k,0,'YXZ');draw()}}
 canvas.onpointerup=e=>{
 if(e.pointerId!==drag?.id)return
 const moved=drag.moved;drag=null
 if(moved||!['zones','rows','map'].includes(mode))return
 let best,dist=mode==='zones'?37:19
 for(let s of mode==='zones'?v.seats:mode==='rows'?block.seats:block.lines[row]){
 const [x,y,z]=project(s,.7,offset(s.block)),d=Math.hypot(x-e.clientX,y-e.clientY)
 if(z<=1&&d<dist){best=s;dist=d}}
 if(best)pick(best)}
 canvas.onpointercancel=()=>drag=null
 function dispose(){
 disposed=true;cancelAnimationFrame(frame);removeEventListener('resize',resize)
 canvas.onpointerdown=canvas.onpointerup=canvas.onpointermove=canvas.onpointercancel=null
 const resources=new Set()
 world.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}if(o.isInstancedMesh)resources.add(o)})
 world.clear();resources.forEach(o=>o.dispose());v.blocks.forEach(b=>delete b.group)
 if(gpu){ren.renderLists.dispose();ren.resetState()}}
 function toolbar(){return '<div class="sportbar">'+(tour?'<button data-a="skip">Skip fly-through</button>':(!reduced&&['home','zones'].includes(mode)?'<button data-a="fly">Replay fly-through</button>':'')+'<b>'+(air?'Simulated flight':'Simulated performance')+'</b>')+'</div>'}
 return {move,dispose,pins,toolbar,basic:!gpu,controls(a){if(a==='skip')arrive();else fly()},paint(f){event=f},focus(b,r){block=b;row=r},color(fn,a){recolor(mode,block,row,fn,a);draw()}}
}
