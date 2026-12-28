export const ROUND_COUNT=5;
export const MAX_SCORE=500;
export const PALETTE=[0x44d7f3,0xb5ef38,0xa36dff,0xec63cf,0x5b8dff,0xf4b64d];
export function dateKey(date=new Date()){return date.toISOString().slice(0,10)}
export function hash(str){let h=2166136261;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
export function dailySeed(key=dateKey()){return hash('DAILY-ARCADE-COUNT-IT-V1-'+key)}
export function freshSeed(){const b=new Uint32Array(1);globalThis.crypto?.getRandomValues(b);return b[0]||hash(String(Date.now())+Math.random())}
export function config(seed,index){const rand=rng(hash(seed+':'+index));const ranges=[[14,26],[23,41],[36,56],[48,78],[64,99]];const [lo,hi]=ranges[index];const count=lo+Math.floor(rand()*(hi-lo+1));const types=["sphere","cube","prism","star"];const shapeRand=rng(hash(seed+":shape-order"));for(let i=types.length-1;i>0;i--){const j=Math.floor(shapeRand()*(i+1));[types[i],types[j]]=[types[j],types[i]]}return{count,seed:hash(seed+':jar:'+index),shape:types[index%4],radius:(count<30?.285:count<55?.251:count<79?.218:.199)*(.87+rand()*.23),palette:PALETTE,dropDuration:Math.min(7800,3300+count*42),round:index+1}}
export function points(guess,actual){if(!Number.isInteger(guess)||guess<0)return 0;return Math.max(0,Math.min(100,Math.round(100*(1-Math.abs(guess-actual)/actual))))}
export function readStore(key,fallback=null){try{const v=localStorage.getItem(key);return v?JSON.parse(v):fallback}catch{return fallback}}
export function saveStore(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
export function validDaily(record,seed){return record&&record.seed===seed&&Array.isArray(record.results)&&record.results.length<=ROUND_COUNT&&record.results.every((r,i)=>r.actual===config(seed,i).count&&r.score===points(r.guess,r.actual)&&Number.isInteger(r.guess)&&r.guess>=0)}
export function totalScore(results){return results.reduce((sum,r)=>sum+r.score,0)}
