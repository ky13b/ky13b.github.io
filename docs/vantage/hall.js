import * as T from './three.module.min.js'
import {V} from './premium.js'
export function hall(world,v,g){
 const {box,group,mesh,sign}=g,ivory=0xf0dbb6,gold=0xc69248,red=0x791529,ink=0x191323
 const facade=group(),interior=group(),stage=group(),ceiling=group()
 world.background=new T.Color(0x1b1121)
 box(facade,0,-.3,44,90,.5,45,0x35303a)
 for(let a of [-1,1]){
 box(facade,9.5*a,9,34,14,18,1,ivory)
 box(facade,9*a,2,36,12,4,3,0x432230)
 for(let j=0;j<4;j++){
 let x=a*(3.8+j*3.4)
 box(facade,x,10,34.6,2.3,8,.18,0x352b33)
 for(let k=0;k<3;k++)box(facade,x,7.4+k*2.5,34.8,2.32,.14,.13,gold)
 mesh(facade,new T.CylinderGeometry(.53,.7,11,16),ivory,x,10.9,35.65)
 for(let y of [5.55,16.34])box(facade,x,y,35.65,1.68,.68,1.68,ivory)
 box(facade,x,2,37.6,2.26,3.4,.3,0x39232a)
 box(facade,x,2,37.8,.12,3.4,.1,gold)}
 }
 box(facade,0,16.7,35,34,1.3,2.4,ivory)
 box(facade,0,18,35,35,.45,3.4,gold)
 box(facade,0,5.45,36,31,1,5.8,red)
 sign(facade,'THE  LONDON  PALLADIUM',0,5.5,39,24,1.24,0,'#611129')
 for(let j=-38;j<=38;j++)box(facade,j*.39,4.89,38.94,.145,.125,.15,0xffdf95)
 box(facade,0,.03,32,5,.08,16,red)
 box(ceiling,0,22,11,36,.5,47,ivory)
 for(let n=0;n<5;n++)mesh(ceiling,new T.TorusGeometry(3+n*1.7,.13,6,48),gold,0,21.6,10).rotation.x=Math.PI/2
 for(let a of [-1,1]){
 box(interior,15.4*a,10,11,1,24,45,ivory)
 for(let j=0;j<10;j++){
 const z=j*3.75-6
 box(interior,14.8*a,10,z,.4,21,.45,gold)
 for(let k=0;k<3;k++){
 box(interior,14.83*a,k*6+3,z+1.8,.36,4.8,2.9,red)
 box(interior,14.53*a,k*6+3,z+1.8,.25,1,.27,0xffce7b)
 }}
 for(let y of [1,5.8,11.4,17.4,20.5])box(interior,14.6*a,y,11,.9,.26,44,gold)
 for(let j=0;j<3;j++){
 const x=a*(9.4+j*.94)
 mesh(stage,new T.CylinderGeometry(.39,.51,11.8,18),ivory,x,6,-3.9)
 for(let y of [.55,10.65,11.7])box(stage,x,y,-3.9,1,.36,1.2,gold)}
 for(let j=0;j<12;j++)box(stage,(8.98-j*.21)*a,5.7,-4.55+.22*Math.cos(j*3),.32,10.55,.48,j%2?red:0xb8233b)
 }
 for(let j=0;j<38;j++){
 const a=(j+.5)*Math.PI/38
 box(stage,9.36*Math.cos(a),10.7+2.85*Math.sin(a),-3.7,.85,1.36,1.34,ivory,0,0,-.34*Math.cos(a))
 box(stage,9.36*Math.cos(a),10.15+2.85*Math.sin(a),-2.96,.78,.24,.2,gold)
 mesh(stage,new T.SphereGeometry(.2,6,4),gold,9.36*Math.cos(a),10.84+2.85*Math.sin(a),-2.98)}
 box(stage,0,16,-4.8,29,5.15,1.68,red)
 box(stage,0,.37,-8,26,1,10.6,0x8d543b)
 box(stage,0,6,-13.25,29,16,.4,ink)
 for(let j=0;j<35;j++)box(stage,(j-17)*.49,.94,-2.73,.15,.1,.16,0xffdd95)
 const skyline=group(stage),ballet=group(stage)
 for(let j=-7;j<=7;j++){
 const h=2.4+Math.sin(j*4)*1.45
 box(skyline,j,.92+h/2,-11,.94,h,.5,0x263654)
 for(let k=0;k<4;k++)box(skyline,j,1.1+k*.4,-10.7,.23,.16,.04,gold)
 box(ballet,j,4.3,-11.8,.13,7,.18,0xdcbcf8)}
 mesh(skyline,new T.CircleGeometry(1.76,40),0xffdc9b,1.6,6.42,-12,true)
 for(let j=1;j<6;j++)mesh(ballet,new T.TorusGeometry(j*.8,.075,8,48),j%2?0xf4d8ac:0xd597ff,0,5.2,-10,true)
 for(const b of v.blocks){
 const deck=b.group
 for(let r=0;r<b.rows;r++){
 const s=b.lines[r]
 for(let j=0;j<s.length;j++){
 const p=s[j]
 box(deck,p.x,p.y-.22,p.z,b.num>=3?1.24:1.01,.42,1.04,ink,p.a)
 if(!r&&b.num>0){
 for(let [y,h,c] of [[-.51,1.6,ivory],[.33,.12,gold],[-1.2,.15,gold],[-.22,.16,red]]){
 box(deck,p.x-Math.sin(p.a)*.55,p.y+y,p.z-Math.cos(p.a)*.55,1.03,h,.18,c,p.a)}
 if(j%2===0)box(deck,p.x,p.y-.72,p.z-.75,.31,.31,.27,gold,0,0,.785)
 }
 }
 }}
 const cast=[]
 for(let j=0;j<7;j++){
 const actor=group(stage),limbs=[]
 const costume=[0xe8c580,0x46a5ab,0xd3679a,0xffe3b1][j%4]
 mesh(actor,new T.SphereGeometry(.16,10,7),0xe3ab84,0,1.63,0)
 mesh(actor,new T.CylinderGeometry(.205,.16,.68,9),costume,0,1.11,0)
 const skirt=mesh(actor,new T.CylinderGeometry(.148,.44,.43,12),costume,0,.77,0)
 for(const a of [-1,1])for(const arm of [true,false]){
 const joint=group(actor);joint.position.set(a*(arm?.21:.092),arm?1.39:.82,0)
 mesh(joint,new T.CylinderGeometry(.061,.048,.75,7),arm?costume:0x443054,0,-.375,0)
 limbs.push({joint,a,arm})}
 cast.push({actor,limbs,skirt})}
 const wash=new T.PointLight(0xff9d74,135,22);stage.add(wash)
 function animate(t,event,mode,block,tour){
 facade.visible=tour||mode==='eye'
 ceiling.visible=mode==='eye'||mode==='home'||tour
 skyline.visible=!event;ballet.visible=!!event
 wash.color.set(event?0xc374ff:0xff9960);wash.position.set(Math.sin(t*.6)*5,5,-4)
 for(const b of v.blocks)b.group.visible=tour||!['rows','map'].includes(mode)||b===block
 cast.forEach(({actor,limbs,skirt},j)=>{
 const beat=t*(event?1.68:1.1)+j*.88
 skirt.visible=!!event
 actor.position.set((j-3)*1.56+Math.sin(beat)*.71,.89+(event?.27:.06)*Math.max(0,Math.sin(beat*2)), -6.55+Math.cos(beat*.79)*1.35)
 actor.rotation.y=event?beat*.86:Math.sin(beat)*.84
 for(const {joint,a,arm} of limbs){
 joint.rotation.z=a*(arm?.95+.86*Math.sin(beat+a):.07)
 joint.rotation.x=a*Math.sin(beat*2)*(arm?.54:.38)}
 })}
 return {animate,cast}
}
