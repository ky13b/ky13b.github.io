import * as T from './three.module.min.js'
export const V=T.Vector3
export function layout(v,air){
 const blocks=v.blocks=[],seats=v.seats=[]
 function add(name,code,rows,cols,price,where,start=0){
 const b={name,code,rows,cols,num:blocks.length,lines:[],seats:[],price,start,at:where}
 blocks.push(b)
 for(let r=0;r<rows;r++){
 const line=[]
 b.lines.push(line)
 for(let c=0;c<cols;c++){
 if(air&&code==='F'&&r===0&&(c===1||c===2)||air&&code==='Y'&&r===42&&c===9)continue
 const id=air?(r+start)+(cols===10?'ABCDEFGHJK':'ADGK')[c]:(r===26?'AA':String.fromCharCode(65+r))+(c+1)
 const s={...where(r,c),index:seats.length,id,label:code+'·'+id,block:b,row:r,col:c,price}
 line.push(s);b.seats.push(s);seats.push(s)
 }
 }
 }
 if(air){
 add('First · Upper deck','F',4,4,4250,(r,c)=>({x:[-2.24,-.71,.71,2.24][c],y:2.75,z:-25.8+r*2.52,a:0}),1)
 add('Business · Upper deck','J',19,4,1690,(r,c)=>({x:[-2.22,-.59,.59,2.22][c]+(r%2?.09:-.09),y:2.75,z:-14.25+r*1.94,a:0}),6)
 add('Economy · Main deck','Y',43,10,395,(r,c)=>({x:(c-4.5)*.506+(c<3?-.55:c>6?.55:0),y:0,z:-22+r*.86+Math.floor(r/14)*1.9,a:0}),30)
 }else{
 for(const [name,code,rows,cols,base,z0,rise,price] of [['Stalls','ST',27,38,0,0,.128,72],['Royal Circle','RC',18,38,6.1,10,.348,98],['Grand Circle','GC',16,36,12.5,17.8,.41,48]]){
 add(name,code,rows,cols,price,(r,c)=>{
 const x=(c-(cols-1)/2)*.548+(c<cols*.25?-.82:c>=cols*.75?.82:0)
 return {x,y:base+rise*r,z:z0+r*.89-.019*x*x,a:Math.atan(x*.039)}
 })}
 for(const side of [-1,1])for(const tier of [0,1]){
 add((side<0?'Left':'Right')+' box '+(tier+1),(side<0?'L':'R')+(tier+1),2,3,130,(r,c)=>({x:side*(12.7+r*.85)+.42*(c-1),y:4.3+5*tier+.25*r,z:1.6+tier*4.6-side*(c-1)*.58,a:side*.95}))}
 }
}
export function kit(world){
 const batches=new Map(),materials=new Map(),cube=new T.BoxGeometry(),obj=new T.Object3D()
 function material(color,lit=false){
 const id=color+'-'+lit
 if(!materials.has(id))materials.set(id,new (lit?T.MeshBasicMaterial:T.MeshStandardMaterial)({color,side:T.DoubleSide}))
 return materials.get(id)}
 function group(parent=world){const g=new T.Group();parent.add(g);return g}
 function mesh(parent,geo,color,x,y,z,lit=false){
 const o=new T.Mesh(geo,typeof color==='object'?color:material(color,lit));o.position.set(x,y,z);parent.add(o);return o}
 function box(parent,x,y,z,w,h,d,color,a=0,tilt=0,bank=0){
 if(!batches.has(parent))batches.set(parent,[])
 obj.position.set(x,y,z);obj.rotation.set(tilt,a,bank,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
 batches.get(parent).push([obj.matrix.clone(),color])}
 function finish(){
 for(const [g,items] of batches){
 const m=new T.InstancedMesh(cube,material(0xffffff),items.length)
 items.forEach(([tr,c],j)=>{m.setMatrixAt(j,tr);m.setColorAt(j,new T.Color(c))})
 g.add(m)}
 batches.clear()}
 function sign(parent,text,x,y,z,w,h,a=0,bg='#211523',fg='#ffdda3'){
 const c=document.createElement('canvas');c.width=1024;c.height=160;const g=c.getContext('2d')
 g.fillStyle=bg;g.fillRect(0,0,1024,160);g.fillStyle=fg;g.font='bold 86px Georgia';g.textAlign='center';g.fillText(text,512,108,980)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 const o=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}),x,y,z);o.rotation.y=a;return o}
 return {group,box,mesh,material,finish,sign}
}
export function seatInstances(v,g,air){
 const chairs=[]
 for(const b of v.blocks){
 const parent=g.group(),parts=[]
 b.group=parent
 const first=air&&b.num===0,biz=air&&b.num===1
 const w=first?.88:biz?.72:air?.465:.51,h=air?1.27:.94
 const base=air?[0xc79c65,0x136b78,0x35538a][b.num]:0x9e1530
 function part(x,y,z,width,height,depth,c,tilt=0){
 const o=new T.InstancedMesh(new T.BoxGeometry(width,height,depth),g.material(0xffffff),b.seats.length)
 const d=new T.Object3D()
 b.seats.forEach((s,j)=>{
 d.rotation.set(tilt,s.a,0,'YXZ')
 d.position.set(s.x+x*Math.cos(s.a)+z*Math.sin(s.a),s.y+y,s.z+z*Math.cos(s.a)-x*Math.sin(s.a));d.scale.set(1,1,1);d.updateMatrix()
 o.setMatrixAt(j,d.matrix);o.setColorAt(j,new T.Color(c??base))})
 parent.add(o);if(c==null)parts.push(o)}
 part(0,.43,0,w,.15,air?.49:.44)
 part(0,h*.58,.242,w,h*.82,.12,null,.09)
 part(0,.2,0,w*.72,.39,.29,0x211d23)
 for(let a of [-1,1])part(a*w*.49,.64,0,.043,.07,.47,air?0xafa896:0x75472e)
 if(air){
 part(0,1.22,.16,w*.88,.22,.115,first?0xffe9c7:0xb0cada)
 part(0,1.045,.322,w*.76,.25,.037,0x131824)
 part(0,1.05,.345,w*.68,.19,.015,0x447dac)
 part(0,1.014,.355,w*.53,.013,.012,0xf1c990)
 part(0,.76,.32,w*.75,.22,.04,0x989595)
 if(first||biz){
 for(let a of [-1,1])part(a*(first?.64:.486),first?.73:.5,-.47,.046,first?1.46:1,first?2.29:1.79,first?0x925a39:0xc4bdb0)
 part(0,.38,first?-1.51:-1.09,w,.48,.42,base)
 part(0,1.15,first?-1.68:-1.27,w*1.08,.65,.05,0x202735)
 part(0,1.15,first?-1.645:-1.23,w,.49,.025,0x34648a)
 part(.35,.75,-.69,.31,.07,.45,0xd4b787)
 }}
 chairs.push({b,parts,base})}
 return (mode,block,row,busy,picks)=>{
 for(const {b,parts,base} of chairs){
 b.seats.forEach((s,j)=>{
 const active=b===block&&(mode==='rows'||mode==='map'&&s.row===row)
 const c=picks.includes(s)?0xffbf43:active?busy(s)?0x32323a:0xd22d40:mode==='map'?0x514454:base
 s.tint='#'+c.toString(16).padStart(6,'0')
 for(let m of parts)m.setColorAt(j,new T.Color(c))})
 for(let m of parts)m.instanceColor.needsUpdate=true}
 }
}
