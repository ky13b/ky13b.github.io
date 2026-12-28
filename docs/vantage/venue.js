export const films=[['The Last Sol','Sci-fi','2h 08m','#ff9852'],['Blue Meridian','Mystery','1h 52m','#70cfff'],['Rose of Ash','Drama','1h 44m','#ff7891']]
export const times=['16:15','19:30','22:15']
export const seats=Array.from({length:48},(_,i)=>{
 const r=i>>3,c=i%8
 return {id:'ABCDEF'[r]+(c+1),x:(c-3.5)*1.26,y:r*.38,z:r*1.68,price:r<3?18:24,index:i}
})
export const taken=(s,f,t)=>(s.index*17+f*3+t*7)%23<5
export const venues=[
 ['Cinema','The Grand Cinema','Screen 01',18,24,films,times],
 ['Football','Northbank Stadium','West stand',42,68,[['Vale v Port Albion','Premier Cup','Group stage'],['Orion v Vale','Premier Cup','Semi-final']],['13:00','16:30','20:00']],
 ['Tennis','Aster Lawn Club','Centre court',56,82,[['The Aster Open','Singles','Quarter-finals'],['Summer Masters','Doubles','Final']],['11:30','14:00','17:15']],
 ['Aviation','Vantage Airways','Upper deck',395,4250,[['London to Solara','VA 380','7h 35m'],['London to Alba','VA 802','9h 10m']],['08:15','12:30','16:45']],
 ['Theatre','London Palladium','Stalls',48,130,[['Midnight Letters','Drama','2h 10m'],['The Velvet Hour','Ballet','1h 45m']],['14:30','18:00','20:45']]
].map(([type,name,section,low,high,events,hours],i)=>({type,name,section,low,high,events,hours,
 seats:seats.map(s=>({...s,price:s.index<24?low:high}))}))

// Local +Z points away from the playing surface or stage.
export function local(b,x,y,z){
 return [b.x+x*Math.cos(b.a)+z*Math.sin(b.a),b.y+y,b.z+z*Math.cos(b.a)-x*Math.sin(b.a)]
}
for(const [i,v] of venues.entries()){
 const blocks=v.blocks=[],all=[]
 function block(name,code,x,y,z,a,rows,cols,rise,step=1.68){
 const b={name,code,x,y,z,a,rows,cols,rise,step,num:blocks.length,seats:[]}
 blocks.push(b)
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
 const ref=v.seats[r*cols+c],id='ABCDEF'[r]+(c+1)
 const [x,y,z]=local(b,(c-(cols-1)/2)*1.26,r*rise,r*step)
 const price=r<3&&!(i===4&&b.num>0)?v.low:v.high
 const seat={x,y,z,a,id,row:r,block:b,index:all.length,price,label:i?code+'·'+id:id}
 all.push(seat);b.seats.push(seat)
 }}
 if(!i)block(v.name,'',0,0,0,0,6,8,.38)
 if(i===1||i===2){
 const tennis=i===2,Z=tennis?-10.5:-20
 for(let side of [-1,1]){
 const n=tennis?2:3
 for(let j=0;j<n;j++){
 let code=(side<0?'N':'S')+(j+1)
 block((side<0?'North ':'South ')+(j+1),code,(j-(n-1)/2)*(tennis?14:17),0,side<0?2*Z:0,side<0?Math.PI:0,5,tennis?10:12,.62)
 }
 for(let j=0;j<(tennis?1:2);j++){
 let code=(side<0?'W':'E')+(j+1)
 block((side<0?'West ':'East ')+(j+1),code,side*(tennis?17:29),0,Z+(tennis?0:(j-.5)*16),side*Math.PI/2,5,tennis?8:12,.62)
 }}
 }
 v.seats=all
}
