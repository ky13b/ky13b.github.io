import {Vector3,Matrix4} from './three.module.min.js'

export function fallback(canvas){
 const g=canvas.getContext('2d')
 return {setPixelRatio(){},setSize(w,h){canvas.width=w;canvas.height=h},render(world,cam,i,seats,mode,block,row){
 const w=canvas.width,h=canvas.height
 cam.updateMatrixWorld()
 function point(x,y,z){let v=new Vector3(x,y,z).project(cam);return [(1+v.x)*w/2,(1-v.y)*h/2,v.z]}
 function rect(x,y,a,b,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,a,b,r);g.fill()}
 let bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#0d090e');bg.addColorStop(.53,'#45242a');bg.addColorStop(1,'#110c12');rect(0,0,w,h,bg)
 if(i&&(mode!=='map'||i===3)){
 rect(0,0,w,h,world.background.getStyle())
 let queue=[]
 for(let o of world.children){
 if(o.userData.chair||o.geometry?.type!=='BoxGeometry'||!o.visible||o.instanceColor)continue
 const {width:X,height:Y,depth:Z}=o.geometry.parameters
 o.updateMatrix()
 for(let j=0;j<(o.count||1);j++){
 const M=new Matrix4()
 if(o.isInstancedMesh)o.getMatrixAt(j,M);else M.copy(o.matrix)
 const pts=Array.from({length:8},(_,a)=>new Vector3((a&1?.5:-.5)*X,(a&2?.5:-.5)*Y,(a&4?.5:-.5)*Z).applyMatrix4(M).applyMatrix4(cam.matrixWorldInverse))
 if(pts.every(p=>p.z>-.05))continue
 for(let [n,face] of [[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[2,3,7,6],[0,1,5,4]].entries()){
 let path=[]
 face.forEach((k,l)=>{let a=pts[k],b=pts[face[(l+1)%4]]
 if(a.z<-.05)path.push(a.clone())
 if((a.z<-.05)!==(b.z<-.05))path.push(a.clone().lerp(b,(-.05-a.z)/(b.z-a.z)))})
 if(path.length<3)continue
 let depth=path.reduce((v,p)=>v+p.z,0)/path.length
 path.forEach(p=>p.applyMatrix4(cam.projectionMatrix))
 if(['x','y'].some(k=>path.every(p=>p[k]>1)||path.every(p=>p[k]<-1)))continue
 if(i===3&&M.elements[13]<-2)depth=-300;if((i===1||i===2)&&M.elements[13]<-1)depth=M.elements[13]*150;queue.push([depth,path,o.material.color.clone().multiplyScalar([.75,.94,.48,.6,1,.36][n]).getStyle()])}
 }}
 queue.sort((a,b)=>a[0]-b[0])
 for(let [,path,c] of queue){g.fillStyle=c;g.beginPath();for(let p of path)g.lineTo((p.x+1)*w/2,(1-p.y)*h/2);g.fill()}
 }
 const screen=world.children.find(o=>o.material?.map?.image?.width===1536)
 let [cx,cy]=point(0,3.75,-7.25),sw=Math.abs(point(6,3.75,-7.25)[0]-point(-6,3.75,-7.25)[0]),sh=sw/2.4
 if(point(0,3.75,-7.25)[2]<1&&cam.position.y<8&&screen&&cy+sh/2>0){g.shadowColor='#ff8b4466';g.shadowBlur=50;g.drawImage(screen.material.map.image,cx-sw/2,cy-sh/2,sw,sh);g.shadowBlur=0}
 if(!i)for(let a of [-1,1])for(let j=0;j<6;j++){
 let [x,y,z]=point(a*6.5,3+j*.34,-6+j*3)
 if(z>1||cam.position.y>8)continue
 let k=10+j*4;g.shadowColor='#ff9d39';g.shadowBlur=k;rect(x-k*.11,y-k,k*.22,2*k,'#ffe0a3',4);g.shadowBlur=0}
 const mesh=world.children.find(o=>o.instanceColor),color=mesh?.material.color.clone()
 for(let s of seats){
 if(i&&mode==='map'&&(s.block!==block||i!==3&&s.row!==row))continue
 if(mode==='rows'&&s.block!==block)continue
 let [x,y,d]=point(s.x,s.y+.92,s.z+.22)
 if(d>1||d<0||Math.hypot(cam.position.z-s.z,cam.position.x-s.x)<.45)continue
 let u=Math.abs(cam.projectionMatrix.elements[5]*h/2/new Vector3(s.x,s.y+.92,s.z).applyMatrix4(cam.matrixWorldInverse).z)
 if(x< -u||x>w+u)continue
 if((mode==="eye"&&Math.abs(cam.position.z-s.z)<.55)||u>w*2||y>h+u||y< -u||!u)continue
 const hex=mesh?(mesh.getColorAt(s.index,color),color.getHex()):0x821831
 let c=hex===0x29252a?['#49434a','#242028','#110f13']:hex===0xffb740?['#fff0af','#d88b30','#6d3912']:hex===0xbb3840?['#ffb892','#bf4553','#652034']:['#be5360','#7d1c34','#300d1c']
 function pad(l,t,b,e,r){
 let p=g.createLinearGradient(0,y+t*u,0,y+(t+e)*u);p.addColorStop(0,c[0]);p.addColorStop(.17,c[1]);p.addColorStop(1,c[2])
 rect(x+l*u,y+t*u,b*u,e*u,p,r*u)}
 if(hex===0x097482||hex===0x714692)c=hex===0x097482?['#58c7cb','#136476','#062635']:['#ae91c5','#593a82','#291535']
 let high=mode==='map'||mode==='rows'||mode==='zones'||cam.position.y>8
 rect(x-.58*u,y-.23*u,1.16*u,(high?.88:1.06)*u,'#110b11',u*.1)
 pad(-.46,-.31,.92,high?.85:1.03,.1)
 for(let a of [-1,1])pad(a*.5-.08,high?-.32:.27,.16,high?.91:.5,.055)
 pad(-.43,-.4,.86,.31,.09)
 if(high&&u>19){g.fillStyle='#fff2d8';g.textAlign='center';g.font='bold '+Math.max(10,u*.22)+'px Arial';g.fillText(s.id,x,y+.21*u)}
 }
 }}
}
