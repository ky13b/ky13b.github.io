import * as T from './three.module.min.js'
import {venues,local} from './venue.js'
export function build(i,world,box,mat,lit,gold,black,wood){
 const blocks=venues[i].blocks,trim=mat(0x8d1837),cloth=mat(0x842043),accent=lit(0xf1be79)
 const sets=[[],[]]
 world.userData.styleEvent=f=>{
 trim.color.set(f?0x116d79:i===2?0x473178:0x991931)
 cloth.color.set(f?0x263965:0x842043)
 accent.color.set(f?0x75e7e4:0xf1be79)
 sets.forEach((set,j)=>set.forEach(o=>o.visible=f===j))
 }
 let roof=[],sport=i===1||i===2,tennis=i===2
 const white=lit(0xe5d9c2),red=mat(0x731329),brass=mat(0xab7943),navy=mat(0x132237),green=mat(0x13483b)
 function beam(x,y,z,w,h,d,m){return box(w,h,d,x,y,z,m)}
 function repeat(n,w,h,d,m,place){
 const obj=new T.InstancedMesh(new T.BoxGeometry(w,h,d),m,n),temp=new T.Object3D()
 for(let j=0;j<n;j++){let [x,y,z,r=0]=place(j);temp.position.set(x,y,z);temp.rotation.y=r;temp.updateMatrix();obj.setMatrixAt(j,temp.matrix)}
 world.add(obj)}
 for(let b of blocks){
 for(let r=0;r<b.rows;r++){
 const width=b.cols*1.26+.7
 function slab(y,z,w,h,d,m){
 const p=local(b,0,r*b.rise+y,r*b.step+z)
 const o=beam(...p,w,h,d,m);o.rotation.y=b.a;return o}
 slab(-.43,0,width,.84,b.step+.01,i===4?wood:navy)
 slab(-.12,-.84,width,.18,.045,trim)
 if(!r){
 slab(-.36,-.87,width,.55,.08,trim)
 slab(-.05,-.93,width,.06,.08,accent)}
 if(r===b.rows-1){
 slab(.25,.81,width,1,.14,trim)
 slab(.79,.81,width,.06,.17,accent)}
 }}
 if(sport){
 world.background=new T.Color(tennis?0x63899a:0x172849)
 let L=tennis?24:48,W=tennis?11:30,Z=-W/2-5
 world.fog=new T.Fog(world.background,60,165)
 beam(0,-1.34,Z,L+24,.4,W+14,green)
 for(let j=0;j<12;j++)beam((j-5.5)*L/12,-1.13,Z,L/12,.08,W,mat(tennis?(j%2?0x589052:0x508749):(j%2?0x28804c:0x267347)))
 const line=(x,z,w,d)=>beam(x,-1.07,Z+z,w,.02,d,white)
 for(let a of [-1,1]){
 line(a*L/2,0,.09,W);line(0,a*W/2,L,.09)
 if(tennis){
 line(0,a*4.1,L,.07);line(6.4*a,0,.07,8.2);line(0,0,12.8,.07)
 beam(0,-.48,Z+a*6,.14,1.2,.14,green)
 }else{
 line(a*(L/2-7),0,.1,15)
 for(let b of [-1,1]){
 line(a*(L/2-3.5),7.5*b,7,.1)
 beam(a*L/2,-.3,Z+b*2,.1,1.6,.1,white)}
 beam(a*L/2,.5,Z,.1,.1,4,white)
 repeat(21,.05,1.6,.025,white,j=>[a*(L/2+.85),-.3,Z-2+j*.2])
 }}
 if(tennis){
 beam(0,-.56,Z,.045,1,12,navy);beam(0,-.04,Z,.086,.07,12,white)
 }else{
 line(0,0,.1,W)
 const ring=new T.Mesh(new T.RingGeometry(4,4.1,64),white);ring.rotation.x=-Math.PI/2;ring.position.set(0,-1.05,Z);world.add(ring)}
 for(let side of [-1,1]){
 for(let back of [-1,1]){
 let x=side*(L/2+4),z=Z+back*(W/2+2)
 beam(x,5,z,.25,13,.25,navy)
 beam(x,11,z,3.8,1.7,.35,navy)
 repeat(18,.36,.26,.44,white,j=>[x+(j%6-2.5)*.58,10.54+Math.floor(j/6)*.46,z])}}
 for(const b of blocks){
 for(let a of [-1,1]){
 const [x,y,z]=local(b,a*(b.cols*.63-.2),0,7.45)
 beam(x,4.45,z,.075,3.4,.075,brass)
 const flag=beam(x,5.65,z,1.9,.96,.08,trim);flag.rotation.y=b.a
 beam(x,5.66,z,1.94,.14,.095,accent).rotation.y=b.a}}
 }
 return roof
}
