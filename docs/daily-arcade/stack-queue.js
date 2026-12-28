export const ROTATION_STEP=Math.PI/4,TAU=2*Math.PI;
export function normalizeAngle(a){if(!Number.isFinite(a))return 0;return (a%TAU+TAU)%TAU}
export function snapAngle(a){return Math.round(normalizeAngle(a)/ROTATION_STEP)%8*ROTATION_STEP}
export function validQueue(v,index){
 if(!v||!Number.isInteger(index)||index<0||!Number.isInteger(v.currentId)||v.currentId<0||!Number.isInteger(v.nextId)||v.currentId>=v.nextId||typeof v.used!=='boolean')return false;
 if(v.bankId===null)return !v.used&&v.currentId===index&&v.nextId===index+1;
 return Number.isInteger(v.bankId)&&v.bankId>=0&&v.bankId<v.nextId&&v.bankId!==v.currentId&&v.nextId===index+2&&(v.used||v.currentId===v.nextId-1);
}
export class StackQueue{
 constructor(index=0,record=null){if(validQueue(record,index))Object.assign(this,record);else Object.assign(this,{currentId:index,nextId:index+1,bankId:null,used:false})}
 hold(){
  if(this.used)return false;
  const old=this.currentId;if(this.bankId===null)this.currentId=this.nextId++;else this.currentId=this.bankId;
  this.bankId=old;this.used=true;return true;
 }
 advance(){this.currentId=this.nextId++;this.used=false}
 snapshot(){return {currentId:this.currentId,nextId:this.nextId,bankId:this.bankId,used:this.used}}
}
