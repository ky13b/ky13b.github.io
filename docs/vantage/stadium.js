import * as T from './three.module.min.js'
import {layout} from './bowl.js'
import {ground} from './ground.js'
import {rendererFor} from './theatre.js'
export function stadium(canvas,pick,v,refresh){
 layout(v)
 const ren=rendererFor(canvas),gpu=ren.isWebGLRenderer,ctx=gpu?null:canvas.getContext('2d')
 const world=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.08,1200),V=T.Vector3
 world.background=new T.Color(0x638093)
 world.fog=new T.FogExp2(0x7595a6,.0017)
 world.add(new T.HemisphereLight(0xfff6df,0xb0bccc,1.92))
 const sun=new T.DirectionalLight(0xffefcd,1.65);sun.position.set(-40,80,26);world.add(sun)
 if(gpu){ren.resetState();ren.setRenderTarget(null);ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.04}
 const model=ground(world,v),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const scale=()=>{ren.setPixelRatio(Math.min(devicePixelRatio,1.45));ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
 scale()
 let block=v.blocks[0],row=0,mode='home',eye,frame,anim,drag,match=1,time=0,last=0,event=0,started=false,tour=false,disposed=false,targets=[],dirty=true
 let busy=()=>false,chosen=[],previous=''
 const temp=new V(),palette=[0xe29918,0x191d26,0xfff4d8,0x444c57,0xffc643,0xbd2734,0x24788b].map(x=>new T.Color(x))
 function recolor(){
 const key=[mode,block.num,row,event,...chosen.map(s=>s.index)].join('/')
 if(previous===key&&!dirty)return
 previous=key;dirty=false
 for(const s of v.seats){
 const stripe=(s.row%10===0||s.col%13===0),base=stripe?2:(s.row+Math.floor(s.col/5))%7<3?1:0
 const active=s.block===block&&(mode==='rows'||mode==='map'&&s.row===row)
 const c=chosen.includes(s)?4:active?(busy(s)?3:5):mode==='map'&&s.block===block?1:event&&s.row%9===1?6:base
 s.color=c;model.seats.setColorAt(s.index,palette[c])}
 model.seats.instanceColor.needsUpdate=true
 }
 function project(s,h=.64){
 temp.set(s.x,s.y+h,s.z).project(cam)
 return [(temp.x+1)*innerWidth/2,(1-temp.y)*innerHeight/2,temp.z]}
 function pins(){
 const nodes=document.querySelectorAll('[data-pin]')
 for(const el of nodes){
 const n=+el.dataset.pin,b=mode==='zones'?v.blocks[n]:block
 if(!b)continue
 const p=b.at(mode==='zones'?b.rows*.53:n,.5)
 const [x,y]=project(p)
 el.style.visibility=anim||mode==='rows'&&n%4!==0?'hidden':'visible'
 el.style.left=x+'px';el.style.top=y+'px'
 }
 const score=document.querySelector('[data-clock]')
 if(score)score.textContent='Simulated match · '+(12+Math.floor(time/60))+':'+String(Math.floor(time%60)).padStart(2,'0')
 }
 function fallback(){
 const w=innerWidth,h=innerHeight,g=ctx
 g.fillStyle='#182733';g.fillRect(0,0,w,h)
 function poly(points,color){
 if(points.some(p=>p[2]>1))return
 g.fillStyle=color;g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fill()}
 function rect(x,z,a,b,c,y=0){poly([[x,z],[x+a,z],[x+a,z+b],[x,z+b]].map(([x,z])=>project({x,y,z},0)),c)}
 for(let j=0;j<14;j++)rect(-34,-52.5+j*7.5,68,7.5,j%2?'#337645':'#438955')
 for(let a of [-1,1]){
 rect(-34,52.5*a,68,.23,'white');rect(a*34,-52.5,.22,105,'white')
 rect(-20,36*a,40,.19,'white')
 for(let b of [-1,1])rect(20*b,36*a,.2,16.5*a,'white')}
 rect(-34,0,68,.2,'white')
 for(let b of v.blocks){
 if(mode==='eye'&&b===block)continue
 for(let r=0;r<b.rows;r+=2){
 const line=b.lines[r],a=project(line[0]),z=project(line.at(-1))
 if(a[2]>1||z[2]>1)continue
 g.lineWidth=Math.min(10,Math.max(1,Math.hypot(z[0]-a[0],z[1]-a[1])/line.length*2))
 g.strokeStyle=r%10===0?'#eee0c0':r%6?'#da901b':'#111827'
 g.beginPath();g.moveTo(...a.slice(0,2));g.lineTo(...z.slice(0,2));g.stroke()
 }}
 if(mode==='rows'||mode==='map')for(const s of block.seats){
 const [x,y]=project(s),u=Math.max(2,Math.min(16,w/block.lines[s.row].length*.56))
 g.fillStyle=['#e09d28','#191b21','#ffefcb','#565666','#ffca42','#ed4957','#128395'][s.color]
 g.fillRect(x-u/2,y-u/2,u,u)}
 if(mode==='home'||mode==='eye'||tour){
 for(const b of v.blocks){
 if(b.upper||mode==='eye'&&b===block)continue
 const a=b.at(26,0),c=b.at(26,1),p=b.at(0,0),q=b.at(0,1)
 const top=b.code.startsWith('W')?31:17
 poly([project(a,top-a.y),project(c,top-c.y),project(q,top-q.y),project(p,top-p.y)],'#536274')
 }}
 if(match)for(const [j,o] of [...model.guys,model.ball].entries()){
 const [x,y,z]=project(o.position,0);if(z>1)continue
 g.fillStyle=j===22?'white':j<11?'orange':'#4acaff';g.beginPath();g.arc(x,y,j===22?3:5,0,7);g.fill()}
 }
 function draw(){
 cam.updateMatrixWorld()
 const cut=['zones','map','rows'].includes(mode)&&!tour
 model.cover.forEach(o=>o.visible=!cut&&(!anim||tour))
 model.shell.forEach(o=>o.visible=!cut)
 model.animate(time,match>0,event)
 if(cut)model.guys[0].parent.visible=mode==='zones'&&!!match
 if(cut){model.crowd.visible=false;model.heads.visible=false}
 if(gpu)ren.render(world,cam);else fallback()
 pins()
 }
 function shot(){
 const aspect=cam.aspect
 let aim=new V(0,0,0),pos
 if(mode==='home')pos=new V(-20,21,28)
 else if(mode==='zones'){aim.x=-8;pos=new V(-8,Math.max(265,185/aspect),9)}
 else if(mode==='eye'){
 pos=new V(eye.x,eye.y+1.17,eye.z);aim.y=1
 }else{
 const close=mode==='map',r=close?row:(block.rows-1)/2,s=block.at(r,.5)
 const width=block.lines[r].length*.52+(close?3:8)
 const d=Math.max(close?12:block.rows*1.55,width/aspect)
 aim.set(s.x,s.y+.57,s.z)
 pos=aim.clone().add(new V(Math.sin(s.a)*d*.22,d,Math.cos(s.a)*d*.22))
 }
 const c=cam.clone();c.position.copy(pos);c.lookAt(aim)
 return {pos,q:c.quaternion,f:mode==='eye'?(aspect<1?88:68):mode==='home'?72:53}
 }
 function schedule(){if(!frame&&!disposed)frame=requestAnimationFrame(tick)}
 function tick(now){
 frame=0
 if(disposed)return
 if(!anim&&reduced&&last&&now-last<160){schedule();return}
 if(last)time+=Math.min(.35,(now-last)/1000)
 last=now
 if(anim){
 const u=Math.min(1,Math.max(0,(now-anim.start)/anim.duration)),k=u*u*(3-2*u)
 const {from,to}=anim
 if(tour){
 const p=anim.path.getPointAt(k)
 cam.position.copy(p);cam.lookAt(0,1,0)
 if(u>.82){const f=(u-.82)/.18;cam.position.lerp(to.pos,f);cam.quaternion.slerp(to.q,f)}
 }else{
 cam.position.lerpVectors(from.position,to.pos,k);cam.position.y+=Math.sin(k*Math.PI)*anim.lift
 cam.quaternion.slerpQuaternions(from.quaternion,to.q,k)}
 cam.fov=T.MathUtils.lerp(from.fov,to.f,k);cam.updateProjectionMatrix()
 if(u===1){const done=tour;anim=null;tour=false;if(done)refresh()}
 }
 draw()
 if(anim||match===1)schedule()
 }
 function arrive(){anim=null;tour=false;const t=shot();cam.position.copy(t.pos);cam.quaternion.copy(t.q);cam.fov=t.f;cam.updateProjectionMatrix();draw()}
 function fly(){
 if(reduced)return
 tour=true;anim={start:performance.now(),duration:6700,from:cam.clone(),to:shot(),path:new T.CatmullRomCurve3([new V(-144,48,130),new V(-105,82,30),new V(-45,65,-28),new V(0,35,-34),new V(10,13,0),new V(-20,21,28)])}
 schedule()}
 function move(m,s){
 mode=m;eye=s;drag=null;tour=false;canvas.style.cursor=m==='eye'?'grab':'pointer'
 if(!started){started=true;arrive();if(!reduced)fly();return}
 if(reduced)return arrive()
 anim={start:performance.now(),duration:1100,from:cam.clone(),to:shot(),lift:m==='eye'?2:5};schedule()
 }
 function resize(){scale();arrive();refresh()}
 addEventListener('resize',resize)
 canvas.style.touchAction='none'
 canvas.onpointerdown=e=>{
 if(drag||e.button!==0||tour)return
 if(anim)arrive()
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,rot:new T.Euler().setFromQuaternion(cam.quaternion,'YXZ')}}
 canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(Math.hypot(x,y)>5)drag.moved=true
 if(mode==='eye'&&drag.moved){
 const k=3.4/Math.max(470,Math.min(innerHeight,innerWidth))
 cam.rotation.set(T.MathUtils.clamp(drag.rot.x+y*k,-1.15,1.05),drag.rot.y+x*k,0,'YXZ');draw()}}
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 const moved=drag.moved;drag=null
 if(moved||!['zones','map','rows'].includes(mode))return
 let best,dist=mode==='zones'?32:mode==='rows'?20:14
 const candidates=mode==='zones'?v.seats:mode==='rows'?block.seats:block.lines[row]
 for(let s of candidates){let [x,y]=project(s),d=Math.hypot(x-e.clientX,y-e.clientY);if(d<dist){dist=d;best=s}}
 if(best)pick(best)}
 function controls(action){
 if(action==='skip')arrive()
 if(action==='fly')fly()
 schedule()
 }
 function toolbar(){
 if(tour)return '<div class="sportbar"><button data-a="skip">Skip fly-through</button></div>'
 return '<div class="sportbar">'+(!reduced&&['zones','home'].includes(mode)?'<button data-a="fly">Replay flight</button>':'' )+'<b data-clock></b></div>'
 }
 function dispose(){
 disposed=true;cancelAnimationFrame(frame);removeEventListener('resize',resize)
 canvas.onpointerdown=canvas.onpointerup=canvas.onpointermove=canvas.onpointercancel=null
 const resources=new Set()
 world.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}if(o.isInstancedMesh)resources.add(o)})
 world.clear();resources.forEach(r=>r.dispose())
 if(gpu){ren.renderLists.dispose();ren.resetState()}
 }
 return {move,pins,dispose,toolbar,controls,basic:!gpu,focus(b,r){block=b;row=r},paint(f){event=f;dirty=true},color(fn,a){busy=fn;chosen=a;recolor();draw()}}
}
