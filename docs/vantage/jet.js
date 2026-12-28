import * as T from './three.module.min.js'
import {V} from './premium.js'
export function jet(world,v,g){
 const {box,mesh,group,sign}=g,outer=group(),wings=group(),clouds=group(),navy=0x10263c,brass=0xe5af62,snow=0xf7f3ed
 world.background=new T.Color(0x83bce1);world.fog=new T.Fog(0xcee4f3,160,440)
 const profile=[[-36.5,.12],[-36,.33],[-35,.59],[-33,.81],[-31,.94],[-28,1],[19,1],[23,.93],[27,.79],[31,.55],[35,.23],[36.5,.05]]
 const points=profile.map(([z,r])=>new T.Vector2(3.65*r,z))
 const skin=mesh(outer,new T.LatheGeometry(points,56),snow,0,2.35,0)
 skin.rotation.x=Math.PI/2;skin.scale.z=1.17
 function panel(pts,c){
 const geo=new T.BufferGeometry().setFromPoints(pts.map(p=>new V(...p)))
 geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals()
 return mesh(wings,geo,c,0,0,0)}
 for(let a of [-1,1]){
 panel([[a*3.45,.3,-11],[a*39.8,3.5,9],[a*39.8,3.6,11.45],[a*3.45,.6,9.2]],0xbfcbd9)
 panel([[a*3.45,.55,5],[a*39.8,3.62,10.7],[a*39.8,3.65,11.5],[a*3.45,.67,9.3]],0x8292a5)
 panel([[a*39.8,3.5,9],[a*40,5,10],[a*40,5,11],[a*39.8,3.6,11.5]],navy)
 panel([[a*1,2.8,24],[a*15,4.1,33],[a*15,4.1,35],[a*1,2.8,32]],0xcdd6dc)
 for(let x of [12,24]){
 const z=x===12?-7:-.3,y=x===12?-1.52:-.45
 mesh(wings,new T.CylinderGeometry(1.67,1.36,5.6,32),snow,a*x,y,z).rotation.x=-Math.PI/2
 mesh(wings,new T.CylinderGeometry(1.48,1.48,.16,32),navy,a*x,y,z-2.81).rotation.x=Math.PI/2
 mesh(wings,new T.TorusGeometry(1.53,.135,12,32),0xacb4bb,a*x,y,z-2.94)
 mesh(wings,new T.SphereGeometry(.3,12,9),brass,a*x,y,z-3)
 for(let j=0;j<14;j++){
 let q=j*Math.PI/7;box(wings,a*x+Math.cos(q)*.85,y+Math.sin(q)*.85,z-2.92,1.13,.075,.055,0x52657c,0,0,q+.18)}
 box(wings,a*x,y+1.93,z+1.75,.53,2.3,3.3,0x94a2b5)}
 for(let [x,y,h,c] of [[3.64,2.42,.19,brass],[3.58,1.97,.54,navy]])box(outer,a*x,y,-3,.1,h,49,c)
 for(let j=0;j<58;j++)for(let deck of [0,1]){
 const z=j*.84-26
 box(outer,a*(deck?3.41:3.56),deck?4:1.28,z,.16,.39,.28,navy)}
 for(let j=0;j<4;j++)box(outer,a*(1.72+j*.52),2.56,-34+j*.89,.84,.61,.16,navy,-a*.98)
 sign(outer,'V A N T A G E',a*3.68,2.87,-17,13,.78,a*Math.PI/2,'#132638','#ffd892')
 }
 panel([[0,4,21],[0,16.6,31.3],[0,16.6,35.3],[0,4,34.8]],navy)
 panel([[.04,6,23],[.04,15.9,31.6],[.04,15.9,32.5],[.04,6,25]],brass)
 panel([[-.04,6,23],[-.04,15.9,31.6],[-.04,15.9,32.5],[-.04,6,25]],brass)
 const deck=[group(),group()],walls=[group(),group()]
 for(let k=0;k<2;k++){
 const y=k*2.75,w=k?3.02:3.34
 box(deck[k],0,y-.055,-2,w*2,.1,51,k?0x413133:0x26354d)
 for(let a of [-1,1]){
 for(let x of k?[1.35]:[1.76])box(deck[k],a*x,.008+y,-2,.048,.01,51,brass)
 const room=walls[k]
 box(room,a*w,y+.47,-2,.18,.94,51,snow)
 box(room,a*w,y+2.07,-2,.18,1.16,51,snow)
 for(let j=0;j<62;j++){
 const z=-27.5+j*.84
 box(room,a*w,y+1.215,z,.18,.56,.405,0xeadecf)
 box(room,a*(w-.09),y+1.215,z,.045,.59,.345,snow)}
 box(room,a*(w-.36),y+2.3,-2,.99,.48,51,0xd6dce4)
 box(room,a*(w-.94),y+2.39,-2,.12,.05,51,0xffdb91)
 for(let j=0;j<26;j++)box(room,a*(w-.88),y+2.21,j*1.95-26,.08,.08,.39,brass)
 for(let end of [-27.8,23.38])box(room,0,y+1.27,end,w*2,2.54,.15,navy)}
 box(walls[k],0,y+2.58,-2,2*w,.15,51,snow)
 for(let j=0;j<15;j++)box(walls[k],0,y+2.48,-26+j*3.4,.68,.04,2.85,0xffefcf)
 sign(walls[k],k?'VANTAGE   •   UPPER':'VANTAGE   •   MAIN',0,y+1.35,-27.68,4,.62)}
 const puffs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),g.material(0xfffafa),360),m=new T.Object3D()
 for(let j=0;j<360;j++){
 let n=Math.floor(j/6)
 m.position.set(Math.sin(n*89)*181+Math.sin(j)*9,-27-Math.abs(Math.cos(n*3))*47+Math.sin(j*42)*4,((n*47)%340)-190+Math.cos(j)*6)
 m.scale.set(10+j%7,4+j%5,9+j%8);m.updateMatrix();puffs.setMatrixAt(j,m.matrix)}
 clouds.add(puffs)
 function animate(t,event,mode,b,tour){
 const external=tour||mode==='home',zones=mode==='zones'&&!tour,inside=mode==='eye'&&!tour
 outer.visible=external;wings.visible=external||inside||zones
 for(const group of [outer,wings]){group.rotation.z=external?.045*Math.sin(t*.6):0;group.rotation.x=external?.017*Math.cos(t*.55):0;group.position.y=external?.5*Math.sin(t*.73):zones?-6:0}
 clouds.position.z=t*3.8%88
 world.background.set(event?0xd49782:0x83bce1)
 for(let k=0;k<2;k++){
 deck[k].visible=!external&&(zones||Number(b.num!==2)===k)
 deck[k].position.x=zones?(k?-5:5):0
 walls[k].visible=inside&&Number(b.num!==2)===k}
 for(let section of v.blocks){
 section.group.visible=!external&&(zones||section===b||inside&&section.num!==2&&b.num!==2)
 section.group.position.x=zones?(section.num===2?5:-5):0
 }}
 return {animate}
}
