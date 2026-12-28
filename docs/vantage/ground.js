import * as T from './three.module.min.js'
export function ground(world,v){
 const V=T.Vector3,coal=0x212733,steel=0x687382,cream=0xf5ebd2,amber=0xffaa18
 const groups=[[],[],[]],quads=[[],[],[]],dummy=new T.Object3D()
 function box(x,y,z,w,h,d,c,a=0,g=0){
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,a,0);dummy.updateMatrix()
 groups[g].push([dummy.matrix.clone(),c])}
 function beam(p,q,size,c,g=1){
 dummy.position.lerpVectors(p,q,.5);dummy.scale.set(size,size,p.distanceTo(q));dummy.lookAt(q);dummy.updateMatrix();groups[g].push([dummy.matrix.clone(),c])}
 function panel(a,b,c,d,color,g=0){quads[g].push([a,b,c,d,color])}
 function point(s,dy=0,off=0){return new V(s.x+Math.sin(s.a)*off,s.y+dy,s.z+Math.cos(s.a)*off)}
 for(const b of v.blocks){
 const parts=b.arc?12:4
 for(let j=0;j<parts;j++){
 const left=j/parts,right=(j+1)/parts
 for(let r=0;r<b.rows;r++){
 let a=b.at(r,left),z=b.at(r,right),end=r===13?1.36:.41
 const p=point(a,0,-.41),q=point(z,0,-.41)
 panel(p,q,point(z,0,end),point(a,0,end),r===13?steel:0x474d57)
 panel(p,q,q.clone().setY(q.y-.8),p.clone().setY(p.y-.8),coal)
 }
 const A=b.at(b.rows-1,left),B=b.at(b.rows-1,right)
 if(b.upper){
 for(let k=0;k<5;k++){
 const s=b.at(0,left+(k+.5)/5/parts)
 box(s.x,13.1,s.z,.98,3.6,.55,k===0?steel:0x243446,s.a)
 box(s.x+.6,14.35,s.z,1,.08,1.01,cream,s.a)}
 continue}
 const a=b.at(0,left),z=b.at(0,right)
 panel(point(a,-.05,-.42),point(z,-.05,-.42),point(z,-1.28,-.42),point(a,-1.28,-.42),coal)
 const tip=(p,k,dy=0)=>{
 const rise=Math.pow(Math.max(0,-Math.sin(p.a)),4)
 const extra=rise*(13.4+2.8*Math.cos(p.z/38))
 return point(p,17+extra+dy-p.y,k===0?-2.6:25+rise*18)}
 const l=tip(a,0),r=tip(z,0),u=tip(a,1,-2),w=tip(z,1,-2)
 panel(l,r,w,u,j%2?0x90a1b1:0xb8c6cd,1)
 panel(u,w,w.clone().setY(0),u.clone().setY(0),j%2?0x354151:0x293240,2)
 beam(l,r,.44,cream);beam(u,w,.56,steel);beam(l,u,.25,coal)
 const top=l.clone().lerp(u,.65);top.y+=3.3
 beam(l,top,.29,cream);beam(top,u,.29,cream)
 for(let k=1;k<6;k++){
 const p=l.clone().lerp(u,k/6),q=l.clone().lerp(u,(k+1)/6)
 q.y+=Math.min((k+1)/4,(6-k-1)/2)*3.3
 beam(p,q,.14,steel)}
 beam(u,u.clone().setY(0),.44,cream,2)
 beam(l.clone().setY(l.y-.47),r.clone().setY(r.y-.47),.18,0xfff6ce)
 if(j%2===0)beam(u.clone().setY(4),w.clone().setY(4),.66,amber,2)
 }
 if(!b.arc&&!b.upper){
 const p=b.at(10,.5)
 box(p.x,p.y+.52,p.z,2.45,1.85,2.8,0x080d16,p.a)
 box(p.x,p.y+1.49,p.z,2.54,.11,2.9,amber,p.a)
 }
 }
 box(0,-.42,0,800,.6,800,0x172835)
 box(0,-.12,0,83,.2,121,0x225436)
 for(let j=0;j<14;j++)box(0,0,(j-6.5)*7.5,68,.04,7.5,j%2?0x38784a:0x438653)
 function mark(x,z,w,d){box(x,.042,z,w,.035,d,0xfffbe8)}
 mark(0,0,68,.14)
 for(let a of [-1,1]){
 mark(a*34,0,.14,105);mark(0,a*52.5,68,.14)
 for(let [w,d] of [[40.32,16.5],[18.32,5.5]]){
 mark(0,a*(52.5-d),w,.14)
 for(let s of [-1,1])mark(s*w/2,a*(52.5-d/2),.14,d)}
 mark(0,a*41.5,.35,.35)
 for(let s of [-1,1]){
 box(s*3.66,1.22,a*52.5,.14,2.44,.14,cream)
 box(s*34, .8,a*52.5,.07,1.6,.07,cream)
 box(s*34+.25,1.46,a*52.5,.5,.35,.06,amber)}
 box(0,2.44,a*52.5,7.46,.14,.14,cream)
 for(let j=-12;j<=12;j++)box(j*.30,1.22,a*54.2,.022,2.44,.022,cream)
 for(let j=0;j<9;j++)box(0,j*.30,a*54.2,7.32,.023,.022,cream)
 for(let j=0;j<20;j++)box(a*38,.55,(j-9.5)*5, .18,1,4.96,j%3?coal:amber)
 for(let j=0;j<14;j++)box((j-6.5)*5,.55,a*58,4.95,1,.18,j%3?coal:amber)}
 for(let a of [-1,1]){
 for(let k=0;k<22;k++){
 const theta=(k-10.5)*.075
 box(Math.sin(theta)*9.15,.05,a*(41.5-Math.cos(theta)*9.15),.72,.035,.14,cream,-a*theta)}
 for(let k=0;k<13;k++){
 box(a*3.66,1.22,52.5+k*.14,.035,2.44,.035,cream)
 box(a*3.66,1.22,-52.5-k*.14,.035,2.44,.035,cream)}
 }
 for(let j=0;j<80;j++){
 let a=j*Math.PI/40
 box(Math.sin(a)*9.15,.05,Math.cos(a)*9.15,.76,.035,.14,cream,a)}
 const cover=[],shell=[]
 function add(o,g){world.add(o);if(g===1)cover.push(o);if(g===2)shell.push(o);return o}
 const solid=new T.MeshLambertMaterial({side:T.DoubleSide})
 groups.forEach((items,g)=>{
 let mesh=new T.InstancedMesh(new T.BoxGeometry(),solid,items.length)
 items.forEach(([m,c],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,new T.Color(c))});add(mesh,g)})
 quads.forEach((items,g)=>{
 let pos=[],colors=[]
 for(let [a,b,c,d,color] of items)for(let p of [a,b,c,a,c,d]){pos.push(...p.toArray());colors.push(...new T.Color(color).toArray())}
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})),g)})
 const chair=new T.BufferGeometry(),vertices=[]
 for(const [p,q] of [[[-.226,.42,-.2],[.226,.42,.2]],[[-.226,.42,.2],[.226,.9,.26]]]){
 const a=p,b=[q[0],p[1],p[2]],c=q,d=[p[0],q[1],q[2]]
 vertices.push(...a,...b,...c,...a,...c,...d)}
 chair.setAttribute('position',new T.Float32BufferAttribute(vertices,3));chair.computeVertexNormals()
 const seats=add(new T.InstancedMesh(chair,solid,v.seats.length))
 for(let s of v.seats){
 dummy.position.set(s.x,s.y,s.z);dummy.rotation.set(0,s.a,0);dummy.scale.setScalar(1);dummy.updateMatrix()
 seats.setMatrixAt(s.index,dummy.matrix)}
 const crowd=add(new T.InstancedMesh(new T.BoxGeometry(.38,.57,.29),solid,Math.ceil(v.seats.length/3)))
 const heads=add(new T.InstancedMesh(new T.BoxGeometry(.215,.22,.215),solid,crowd.count))
 let k=0
 for(let s of v.seats)if(s.index%3===0){
 dummy.position.set(s.x,s.y+.76,s.z);dummy.rotation.y=s.a;dummy.updateMatrix()
 crowd.setMatrixAt(k,dummy.matrix);dummy.position.y+=.36;dummy.updateMatrix();heads.setMatrixAt(k,dummy.matrix);heads.setColorAt(k,new T.Color([0x583c2d,0xd29d76,0x352a27,0xa7724a][k%4]));crowd.setColorAt(k++,new T.Color([coal,amber,cream,0x343444,0x974420][s.index%5]))}
 crowd.visible=false
 const board=document.createElement('canvas');board.width=768;board.height=192
 const texture=new T.CanvasTexture(board);texture.colorSpace=T.SRGBColorSpace
 const sign=new T.MeshBasicMaterial({map:texture})
 for(let a of [-1,1]){
 const o=add(new T.Mesh(new T.PlaneGeometry(17,4.25),sign));o.position.set(0,14,a*72);o.rotation.y=a>0?Math.PI:0}
 const actors=new T.Group();world.add(actors)
 const guys=[]
 for(let j=0;j<22;j++){
 const man=new T.Group();actors.add(man);guys.push(man)
 for(let [y,w,h,c] of [[1.62,.31,.34,0xc58b61],[1.1,.57,.74,j<11?0xff9b07:0x41baff],[.64,.48,.25,coal],[.31,.29,.54,cream]]){
 const o=new T.Mesh(new T.BoxGeometry(w,h,w*.72),new T.MeshBasicMaterial({color:c}));o.position.y=y;man.add(o)}}
 const ball=new T.Mesh(new T.SphereGeometry(.23,8,6),new T.MeshBasicMaterial({color:0xffffff}));actors.add(ball)
 let stamp=''
 function animate(time,running,event){
 actors.visible=running;crowd.visible=running;heads.visible=running
 const clock=running?'SIM  '+Math.floor(time/60+12)+':'+String(Math.floor(time%60)).padStart(2,'0'):'NORTHBANK'
 const title=(event?'ORI   0 – 0   VAL':'VAL   0 – 0   POR')+'    '+clock
 if(title!==stamp){
 stamp=title;const g=board.getContext('2d');g.fillStyle='#0d1524';g.fillRect(0,0,768,192);g.fillStyle='#ffbc51';g.font='bold 50px Arial';g.textAlign='center';g.fillText(title,384,116);texture.needsUpdate=true}
 guys.forEach((m,j)=>{
 const n=j%11,a=j<11?-1:1
 m.position.set(n?((n-1)%4-1.5)*13+Math.sin(time*.85+j)*4:Math.sin(time)*2,0,n?a*(33-Math.floor((n-1)/4)*16)+Math.cos(time*.54+j)*5:a*49)
 m.rotation.y=time*.85+j})
 const passes=[8,9,6,17,20,19,16,5],u=time/2.6,idx=Math.floor(u)%passes.length
 ball.position.lerpVectors(guys[passes[idx]].position,guys[passes[(idx+1)%passes.length]].position,u%1);ball.position.y=.34+Math.sin(u%1*Math.PI)*1.3
 return clock}
 return {seats,crowd,heads,cover,shell,animate,guys,ball}
}
