import {hash,rng,dateKey} from './core.js';
import {makeExtraModels} from './explode-models.js?v=4';
import {makeLargeModels} from './explode-models-large.js?v=4';
const PI=Math.PI, TAU=PI*2;
const C={steel:0x9cb1ce,black:0x26334d,slate:0x4a587e,white:0xe5f4f7,gold:0xf3b953,blue:0x38bfe8,purple:0x9874ed,lime:0xafd94c,red:0xe4627d,teal:0x30bba8};
function collection(){
 const parts=[];
 const add=(name,kind,size,pos,color,rot=[0,0,0])=>{parts.push({id:parts.length+1,name,kind,size,pos,color,rot})};
 return {parts,box:(n,s,p,c,r)=>add(n,'box',s,p,c,r),cyl:(n,s,p,c,r)=>add(n,'cylinder',s,p,c,r),sphere:(n,s,p,c,r)=>add(n,'sphere',s,p,c,r),torus:(n,s,p,c,r)=>add(n,'torus',s,p,c,r),cone:(n,s,p,c,r)=>add(n,'cone',s,p,c,r)};
}
const zAxis=[PI/2,0,0],xAxis=[0,0,PI/2];
const integer=(r,a,b)=>a+Math.floor(r()*(b-a+1));
function robot(r){
 const b=collection(),{box,cyl,sphere,torus}=b;
 const body=[C.blue,C.purple,C.teal][integer(r,0,2)],armor=C.steel;
 box('Torso shell',[1.28,1.45,.73],[0,0,0],body);
 box('Inner power cell',[.6,.73,.44],[0,.07,.08],C.gold);
 box('Chest armour',[1.05,.74,.16],[0,.24,.43],armor);
 box('Display panel',[.76,.34,.09],[0,.37,.54],C.black);
 const leds=integer(r,3,6);for(let j=0;j<leds;j++)cyl('Status diode',[.05,.07],[(-leds/2+.5+j)*.115,.37,.60],j%2?C.lime:C.blue,zAxis);
 box('Abdominal shield',[.87,.34,.16],[0,-.42,.42],C.black);
 cyl('Neck coupling',[.21,.28],[0,.89,0],C.black);
 box('Head casing',[1.18,.87,.73],[0,1.42,0],body);
 box('Face bezel',[.96,.54,.1],[0,1.43,.42],C.black);
 for(const x of [-.24,.24]){sphere('Optical sensor',[.15,.15,.10],[x,1.49,.48],C.gold);cyl('Eye retaining ring',[.18,.06],[x,1.49,.46],armor,zAxis);}
 box('Voice grille',[.43,.082,.063],[0,1.26,.49],C.steel);
 cyl('Antenna stem',[.033,.50],[.39,2.05,0],C.steel);sphere('Antenna cap',[.08,.08,.08],[.39,2.31,0],C.red);
 for(const side of [-1,1]){
  const s=side; sphere('Shoulder joint',[.30,.30,.3],[s*.82,.43,0],C.gold);
  box('Upper arm',[.36,.66,.43],[s*1.06,.10,0],body,[0,0,s*.21]);
  cyl('Elbow hinge',[.17,.31],[s*1.20,-.27,0],armor,zAxis);
  box('Wrist gauntlet',[.40,.62,.46],[s*1.32,-.59,0],body,[0,0,s*.12]);
  cyl('Hand joint',[.15,.19],[s*1.40,-.97,0],armor);
  box('Gripper palm',[.37,.23,.29],[s*1.42,-1.13,0],C.gold);
  for(let j=0;j<3;j++)box('Gripper finger',[.083,.24,.105],[s*1.42+(j-1)*.12,-1.35,.06],C.steel);
  cyl('Hip axle',[.18,.33],[s*.37,-.81,0],C.gold,xAxis);
  box('Thigh shell',[.43,.70,.52],[s*.4,-1.15,0],body);
  cyl('Knee hinge',[.22,.45],[s*.4,-1.52,0],armor,zAxis);
  box('Shin guard',[.46,.53,.47],[s*.4,-1.89,0],body);
  box('Foot plate',[.56,.24,.78],[s*.4,-2.24,.13],C.black);
  box('Foot tread',[.56,.08,.78],[s*.4,-2.40,.13],armor);
 }
 box('Back power pack',[.88,.84,.43],[0,.14,-.50],C.black);
 const fins=integer(r,3,6);for(let j=0;j<fins;j++)box('Heat sink fin',[.095,.65,.27],[(j-(fins-1)/2)*.14,.14,-.77],C.steel);
 return {name:'Workshop robot',caption:'Armoured companion robot with articulated hands, optical sensors and power pack.',parts:b.parts};
}
function camera(r){
 const b=collection(),{box,cyl,sphere,torus}=b,body=[C.black,C.teal,C.purple][integer(r,0,2)];
 box('Camera chassis',[2.32,1.54,.92],[0,0,0],body);
 box('Front body panel',[2.35,1.51,.12],[0,0,.52],C.steel);
 box('Rear body panel',[2.29,1.53,.14],[0,0,-.52],C.black);
 box('Hand grip',[.63,1.48,.37],[.81,-.02,.59],C.black);
 box('Top control deck',[2.21,.18,.92],[0,.86,0],C.steel);
 box('Bottom plate',[2.26,.18,.92],[0,-.83,0],C.black);
 box('Viewfinder housing',[.82,.39,.69],[-.21,1.09,-.11],body);
 box('Viewfinder glass',[.45,.23,.07],[-.21,1.10,-.49],C.blue);
 box('Rear screen bezel',[1.51,1.08,.08],[-.21,-.02,-.61],C.steel);
 box('LCD panel',[1.33,.85,.08],[-.21,-.02,-.67],C.black);
 const buttons=integer(r,3,6);for(let i=0;i<buttons;i++)cyl('Rear control key',[.069,.05],[.85,-.47+i*.15,-.61],C.gold,zAxis);
 cyl('Mode dial',[.25,.12],[-.82,1.01,0],C.black);
 cyl('Shutter release',[.14,.11],[.87,1.00,.17],C.gold);
 cyl('Exposure disc',[.18,.11],[.49,1.00,-.24],C.slate);
 box('Flash casing',[.55,.28,.22],[-.78,.54,.61],C.black);
 box('Flash diffuser',[.43,.17,.06],[-.78,.54,.75],C.white);
 box('Image sensor',[.61,.42,.12],[-.28,-.05,.29],C.blue);
 cyl('Lens mounting flange',[.65,.16],[-.28,-.05,.64],C.gold,zAxis);
 const rings=integer(r,4,7);
 for(let i=0;i<rings;i++){
  const z=.78+i*.17,rad=.61-i*.028;
  cyl('Lens barrel section',[rad,.19],[-.28,-.05,z],i%2?C.slate:C.black,zAxis);
  torus('Lens grip band',[rad-.015,.036],[-.28,-.05,z+.06],C.steel);
 }
 for(let i=0;i<integer(r,2,4);i++)sphere('Internal glass element',[.45,.45,.055],[-.28,-.05,.77+i*.15],i%2?C.teal:C.blue);
 const zz=.78+(rings-1)*.17+.13;
 torus('Lens retaining bezel',[.47,.085],[-.28,-.05,zz],C.gold);sphere('Front lens glass',[.43,.43,.10],[-.28,-.05,zz-.04],C.blue);
 box('Battery compartment',[.48,.23,.64],[.75,-.91,0],C.black);
 box('Battery cell',[.39,.46,.42],[.75,-.45,.03],C.gold);
 return {name:'Digital camera',caption:'Layered optical barrel, body panels, controls, display and internal sensor.',parts:b.parts};
}
function rover(r){
 const b=collection(),{box,cyl,sphere,torus}=b,body=[C.gold,C.white,C.teal][integer(r,0,2)];
 box('Lower chassis',[3.10,.31,1.56],[0,-.06,0],C.slate);
 box('Main instrument housing',[2.40,.62,1.36],[-.10,.39,0],body);
 box('Equipment deck',[2.66,.13,1.53],[-.10,.79,0],C.steel);
 box('Battery module',[.63,.34,.64],[.15,.48,0],C.black);
 box('Front suspension brace',[.17,.20,1.85],[1.24,.12,0],C.gold);
 box('Rear suspension brace',[.17,.20,1.85],[-1.24,.12,0],C.gold);
 const wheels=integer(r,2,3);
 for(const s of [-1,1])for(let i=0;i<wheels;i++){let x=wheels===2?(-1.12+i*2.24):(-1.12+i*1.12);
  cyl('Wheel axle',[.115,.58],[x,-.35,s*.79],C.steel,zAxis);
  cyl('Wheel hub',[.31,.35],[x,-.38,s*1.08],C.gold,zAxis);
  torus('Rubber tyre',[.34,.13],[x,-.38,s*1.08],C.black);
  cyl('Hub cap',[.16,.10],[x,-.38,s*1.29],C.steel,zAxis);
 }
 for(const s of [-1,1]){box('Side armour strip',[2.4,.22,.14],[-.10,.45,s*.73],C.blue);for(let j=0;j<integer(r,2,4);j++)box('Side vent plate',[.34,.12,.07],[-.95+j*.4,.45,s*.83],C.black);}
 cyl('Camera mast',[.055,.78],[.83,1.21,-.15],C.steel);sphere('Gimbal joint',[.15,.15,.15],[.83,1.61,-.15],C.gold);
 box('Camera instrument',[.56,.30,.43],[.83,1.78,-.15],body);cyl('Camera lens',[.12,.13],[.83,1.78,.10],C.blue,zAxis);
 cyl('Antenna rod',[.04,.66],[-.98,1.18,-.42],C.steel);
 sphere('Radio dish',[.44,.12,.44],[-.98,1.58,-.42],C.white,[0,0,.35]);
 torus('Dish rim',[.43,.035],[-.98,1.60,-.42],C.gold,[PI/2,0,.35]);
 box('Solar deck frame',[1.33,.08,1.16],[-.62,.96,.15],C.black);
 const cols=integer(r,3,5);for(let i=0;i<cols;i++)for(let j=0;j<3;j++)box('Solar collector tile',[1.21/cols-.025,.06,.35],[-1.2+(i+.5)*1.21/cols,1.03,-.2+j*.36],C.purple);
 return {name:'Exploration rover',caption:'Six-wheel or four-wheel planetary vehicle with solar collectors, sensors and suspension.',parts:b.parts};
}
function satellite(r){
 const b=collection(),{box,cyl,sphere,torus,cone}=b,body=[C.gold,C.steel,C.purple][integer(r,0,2)];
 cyl('Central instrument chassis',[.56,1.65],[0,0,0],body);cyl('Bottom bulkhead',[.64,.19],[0,-.86,0],C.black);cyl('Top bulkhead',[.64,.19],[0,.86,0],C.steel);
 cyl('Internal fuel cylinder',[.31,1.14],[0,0,0],C.gold);box('Guidance computer',[.45,.32,.52],[0,.15,.12],C.blue);
 const trim=integer(r,5,8);for(let j=0;j<trim;j++){let a=j*TAU/trim;box('Radiator panel',[.14,.98,.25],[.54*Math.cos(a),.08,.54*Math.sin(a)],C.black,[0,-a,0])}
 for(const s of [-1,1]){
  cyl('Array hinge',[.10,.44],[s*.78,.24,0],C.steel,xAxis);
  box('Solar array frame',[1.50,.10,1.10],[s*1.73,.24,0],C.black);
  const n=integer(r,3,5);for(let i=0;i<n;i++)for(let j=0;j<3;j++)box('Solar cell',[1.38/n-.025,.045,.32],[s*1.73-.69+(i+.5)*1.38/n,.31,(j-1)*.35],C.blue);
  box('Array central bus',[1.40,.07,.055],[s*1.73,.35,0],C.gold);
 }
 cyl('Communications mast',[.06,.65],[.2,1.17,.03],C.steel);
 sphere('Dish reflector',[.52,.14,.52],[.2,1.57,.03],C.white);torus('Dish rim',[.51,.036],[.2,1.60,.03],C.gold,[PI/2,0,0]);
 cyl('Dish receiver stem',[.045,.38],[.2,1.87,.03],C.black);sphere('Radio receiver',[.10,.09,.10],[.2,2.08,.03],C.gold);
 for(let j=0;j<4;j++){let a=j*TAU/4,x=.55*Math.cos(a),z=.55*Math.sin(a);cyl('Thruster pipe',[.08,.40],[x,-.99,z],C.steel);cone('Thruster bell',[.17,.22],[x,-1.19,z],C.black,[PI,0,0]);}
 return {name:'Orbiting satellite',caption:'Solar arrays, communications dish, radiator panels and propulsion modules.',parts:b.parts};
}
function engine(r){
 const b=collection(),{box,cyl,sphere,torus,cone}=b,body=[C.red,C.teal,C.purple][integer(r,0,2)];
 box('Engine block',[2.55,.98,1.43],[0,-.20,0],C.steel);
 box('Sump pan',[2.43,.29,1.26],[0,-.84,0],C.black);
 box('Cylinder head',[2.62,.42,1.48],[0,.47,0],body);
 box('Rocker cover',[2.40,.25,1.22],[0,.82,0],C.black);
 cyl('Crankshaft',[.16,2.72],[0,-.56,0],C.gold,xAxis);
 const n=integer(r,3,5);for(let i=0;i<n;i++){const x=-1.03+(i+.5)*2.06/n;cyl('Piston crown',[.22,.28],[x,.29,0],C.gold);cyl('Connecting rod',[.06,.50],[x,-.09,0],C.steel);cyl('Valve stem',[.05,.36],[x,.60,-.28],C.steel);cyl('Spark plug',[.07,.33],[x,1.03,.23],C.white);torus('Spark plug boot',[.085,.045],[x,1.19,.23],C.black,[PI/2,0,0]);}
 for(let j=0;j<2;j++)for(let i=0;i<integer(r,3,5);i++)cyl('Cylinder-head fastener',[.065,.12],[-1.13+i*.47,.73,(j*2-1)*.62],C.gold);
 cyl('Flywheel',[.57,.22],[-1.40,-.41,0],C.slate,xAxis);
 torus('Flywheel ring',[.52,.05],[-1.51,-.41,0],C.gold,[0,PI/2,0]);
 cyl('Timing pulley',[.34,.18],[1.43,-.40,0],C.gold,xAxis);
 cyl('Oil pump',[.21,.22],[1.38,.32,.38],C.black,xAxis);torus('Pump pulley',[.19,.04],[1.51,.32,.38],C.gold,[0,PI/2,0]);
 box('Intake manifold',[2.15,.33,.40],[0,.33,-.88],C.slate);
 box('Exhaust manifold',[2.13,.32,.44],[0,.12,.87],C.gold);
 for(let i=0;i<n;i++){const x=-1.03+(i+.5)*2.06/n;cyl('Intake runner',[.12,.41],[x,.33,-.70],C.blue,zAxis);cyl('Exhaust runner',[.12,.45],[x,.12,.71],C.gold,zAxis);}
 box('Filter housing',[.49,.51,.43],[.88,-.61,.91],C.black);
 cyl('Oil filter cartridge',[.19,.50],[-.82,-.62,.89],C.blue);
 return {name:'Workshop engine',caption:'Real mechanical arrangement: housings, pistons, valves, runners and drive components.',parts:b.parts};
}
export const MODELS=[robot,camera,rover,satellite,engine,...makeExtraModels(collection,C,integer),...makeLargeModels(collection,C,integer)];
export const explodeSeed=(key=dateKey())=>hash('DAILY-ARCADE-EXPLODE-IT-V4-'+key);
const CATEGORY={
 'Workshop robot':'machine','Digital camera':'machine','Exploration rover':'space','Orbiting satellite':'space','Workshop engine':'machine',
 'Rubber duck':'animal','Penguin':'animal','Potted cactus':'nature','Park bench':'everyday','Acoustic guitar':'music','Elephant':'animal',
 'Mountain cabin':'building','Vintage biplane':'aircraft','Tiger':'animal','Sailing yacht':'water','Racing coupe':'road','Upright piano':'music',
 'Street food truck':'road','Traditional windmill':'building','Fairground carousel':'fairground','Steam locomotive':'rail','Medieval castle':'building',
 'Double-decker bus':'road','Ferris wheel':'fairground','City skyscraper':'building'
};
const categoryOf=m=>m.category||CATEGORY[m.name]||m.name;
export function explodeRound(seed,index){
 const models=MODELS.map((fn,i)=>fn(rng(hash(seed+':model:'+i)))).sort((a,b)=>a.parts.length-b.parts.length);
 const at=Math.max(0,Math.min(4,index)),selected=[],categories=new Set;
 // Each of the five rounds independently rolls a uniform difficulty band.
 // Non-overlapping endpoints avoid double-counting 50, 100 or 150.
 const ranges=[[0,50],[51,100],[101,150],[151,250]];
 for(let k=0;k<=at;k++){
  const bandIndex=Math.floor(rng(hash(seed+':explode-band:'+k))()*4);
  const [min,max]=ranges[bandIndex];
  let band=models.filter(m=>!selected.includes(m)&&m.parts.length>=min&&m.parts.length<=max);
  if(!band.length)band=models.filter(m=>!selected.includes(m)); // defensive: all current bands contain >=5 models
  const fresh=band.filter(m=>!categories.has(categoryOf(m))),choices=fresh.length?fresh:band;
  const choice=rng(hash(seed+':explode-choice:'+k)),item=choices[Math.floor(choice()*choices.length)];selected.push(item);categories.add(categoryOf(item));
 }
 const model=selected[at];return {...model,count:model.parts.length,index:index+1};
}
export function partExtent(part){
 const [a,b,c]=part.size;switch(part.kind){case 'box':return Math.hypot(a,b,c)/2;case 'sphere':return Math.max(a,b,c);case 'torus':return a+b;default:return Math.hypot(a,b/2)}
}
export function explodedLayout(parts,aspect=1.6){
 const cols=Math.max(4,Math.min(20,Math.ceil(Math.sqrt(parts.length*Math.max(.48,aspect))))),rows=Math.ceil(parts.length/cols),spacing=1.18;
 return {cols,rows,width:cols*spacing,height:rows*spacing,targets:parts.map((p,i)=>{let row=Math.floor(i/cols),n=Math.min(cols,parts.length-row*cols);return {x:(i%cols-(n-1)/2)*spacing,y:((rows-1)/2-row)*spacing,z:0,scale:Math.min(16,.43/Math.max(.001,partExtent(p)))}})}
}
export function validateExplode(record,seed,points){return !!record&&record.seed===seed&&Array.isArray(record.results)&&record.results.length<=5&&record.results.every((r,i)=>Number.isInteger(r.guess)&&r.guess>=0&&r.actual===explodeRound(seed,i).count&&r.score===points(r.guess,r.actual))}
