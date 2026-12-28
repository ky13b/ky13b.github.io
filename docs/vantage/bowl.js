// Metres. North is -Z. One position record drives both geometry and ticket IDs.
export function layout(v){
 const blocks=[],seats=[]
 function section(side,code,count,x,z,a,length,upper=false,arc=false){
 for(let n=0;n<count;n++){
 const b={num:blocks.length,code:code+(count===1?'':n+1),name:side+(count===1?'':' '+(n+1)),rows:upper?19:27,upper,seats:[],lines:[],a,arc}
 blocks.push(b)
 b.at=(r,t)=>{
 const angle=a+(arc?(t-.5)*Math.PI/2:0),d=10+(upper?23.5:0)+r*.82+(r>=14?.95:0)
 const shift=arc?0:((n+t)/count-.5)*length
 return {x:x+Math.sin(angle)*d+Math.cos(a)*shift,z:z+Math.cos(angle)*d-Math.sin(a)*shift,y:(upper?15.25:1.22)+r*(upper?.475:.36)+(r>=14?.32:0),a:angle}
 }
 for(let r=0;r<b.rows;r++){
 const line=[],span=arc?(10+r*.82+(r>=14?.95:0))*Math.PI/2:length/count
 const cols=Math.floor((span-1.35)/.515)
 b.lines.push(line)
 for(let c=0;c<cols;c++){
 if(!upper&&!arc&&r>=10&&r<=13&&Math.abs(c-(cols-1)/2)<2.1)continue
 const id=String.fromCharCode(65+r%26)+(r===26?'A':'')+(c+1)
 const s={...b.at(r,.5+((c+.5)/cols-.5)*(span-1.35)/span),id,label:b.code+'·'+id,index:seats.length,row:r,block:b,price:upper||side==='West'&&n===2?v.high:v.low,col:c}
 seats.push(s);line.push(s);b.seats.push(s)
 }
 }
 }}
 const P=Math.PI
 section('West','W',5,-32,0,-P/2,102)
 section('East','E',5,32,0,P/2,102)
 section('North','N',3,0,-51,P,64)
 section('South','S',3,0,51,0,64)
 for(let x of [-1,1])for(let z of [-1,1]){
 const code=(z<0?'N':'S')+(x<0?'W':'E')
 section(code+' corner',code,1,x*32,z*51,Math.atan2(x,z),0,false,true)}
 section('West upper','U',5,-32,0,-P/2,102,true)
 v.blocks=blocks;v.seats=seats
}
