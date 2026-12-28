import {hash,rng,dateKey} from './core.js';
const C={navy:0x172d43,steel:0x9cb8cd,bright:0x46c7ee,white:0xe2edf4,dark:0x1d283b,gold:0xf3bd61,red:0xe86985,teal:0x34b9a1,wood:0xcda674,green:0x8abb58,purple:0xad86ef};
const palette=[C.bright,C.gold,C.red,C.teal,C.purple,C.green];
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const integer=(r,a,b)=>a+Math.floor(r()*(b-a+1));
export const SCENARIOS=[
 {name:'Moving truck',cargo:'Moving boxes',kind:'crate',length:2.82,width:1.57,height:1.66,offset:-.44,base:.20,vehicle:'truck',range:'Moving day'},
 {name:'Airport baggage cart',cargo:'Suitcases',kind:'suitcase',length:2.55,width:1.40,height:1.35,offset:0,base:.14,vehicle:'airport',range:'Airport transfer'},
 {name:'Harbour cargo vessel',cargo:'Cargo drums',kind:'drum',length:3.30,width:1.63,height:1.38,offset:-.22,base:.17,vehicle:'ship',range:'At the docks'},
 {name:'Toy delivery wagon',cargo:'Gift parcels',kind:'gift',length:2.35,width:1.40,height:1.28,offset:0,base:.12,vehicle:'wagon',range:'Special delivery'},
 {name:'Warehouse transport trolley',cargo:'Stock cartons',kind:'carton',length:2.62,width:1.44,height:1.63,offset:0,base:.06,vehicle:'rack',range:'Warehouse dispatch'},
 {name:'Pickup truck',cargo:'Tool cases',kind:'case',length:2.26,width:1.40,height:1.30,offset:-.62,base:.16,vehicle:'pickup',range:'Workshop run'},
 {name:'Rail freight wagon',cargo:'Freight crates',kind:'crate',length:3.22,width:1.53,height:1.60,offset:0,base:.16,vehicle:'rail',range:'Rail terminal'},
 {name:'Ocean container ship',cargo:'ISO shipping containers',kind:'container',length:5.90,width:2.22,height:2.25,offset:-.32,base:.22,vehicle:'containerShip',range:'Ocean freight · 40-foot containers',ratio:[2.5,1,1],limits:[12,76]},
 {name:'Hatchback boot',cargo:'Shoe boxes',kind:'shoebox',length:1.38,width:1.35,height:.94,offset:-.82,base:.20,vehicle:'car',range:'Weekend shopping · shoeboxes',ratio:[1.6,.55,1],limits:[8,37]},
 {name:'Library bookcase',cargo:'Books',kind:'book',length:2.26,width:.44,height:2.12,offset:0,base:.12,vehicle:'bookshelf',range:'Library return · individual books',ratio:[.30,1.52,1],limits:[12,88]},
 {name:'Supermarket trolley',cargo:'Food cans',kind:'can',length:1.64,width:1.03,height:1.31,offset:0,base:.35,vehicle:'shopping',range:'Shopping trip · tins of food',ratio:[1,1.32,1],limits:[12,75]},
 {name:'Farm hay trailer',cargo:'Hay bales',kind:'bale',length:3.44,width:1.64,height:1.68,offset:0,base:.30,vehicle:'farm',range:'Harvest day · bound hay bales',ratio:[1.62,.82,1],limits:[8,46]},
 {name:'Builders’ flatbed',cargo:'Brick packs',kind:'brick',length:3.11,width:1.61,height:1.05,offset:-.34,base:.18,vehicle:'flatbed',range:'Building site · palletised bricks',ratio:[1.30,.65,1],limits:[12,81]},
 {name:'Garden wheelbarrow',cargo:'Plant pots',kind:'pot',length:1.35,width:.85,height:.79,offset:0,base:.18,vehicle:'wheelbarrow',range:'Garden centre · nursery pots',ratio:[1,.94,1],limits:[6,26]},
 {name:'Airport freight pallet',cargo:'Cargo suitcases',kind:'suitcase',length:2.40,width:1.63,height:1.90,offset:0,base:.12,vehicle:'uld',range:'Air freight · baggage pallet',ratio:[1.7,1.04,1],limits:[12,62]},
 {name:'Playroom toy chest',cargo:'Toy blocks',kind:'toy',length:1.54,width:.94,height:1.0,offset:0,base:.12,vehicle:'toyChest',range:'Tidy up · wooden toy blocks',ratio:[1,1,1],limits:[12,82]},
 {name:'Market fruit basket',cargo:'Apples',kind:'apple',length:1.60,width:1.02,height:.99,offset:0,base:.17,vehicle:'basket',range:'Fruit stall · apples',ratio:[1,1,1],limits:[15,91]},
 {name:'Coffee shop counter',cargo:'Takeaway cups',kind:'cup',length:1.95,width:.78,height:.90,offset:0,base:.45,vehicle:'counter',range:'Coffee break · cups with lids',ratio:[1,1.55,1],limits:[8,60]},
 {name:'Parcel delivery van',cargo:'Parcels',kind:'parcel',length:2.48,width:1.51,height:1.75,offset:-.48,base:.18,vehicle:'van',range:'Last-mile delivery · parcels',ratio:[1.24,.90,1],limits:[12,76]},
 {name:'Fishing boat',cargo:'Fish crates',kind:'crate',length:2.55,width:1.47,height:1.12,offset:-.23,base:.14,vehicle:'fishboat',range:'At the harbour · fish crates',ratio:[1.52,.55,1],limits:[8,44]},
 {name:'Bicycle cargo trailer',cargo:'Grocery bags',kind:'bag',length:1.28,width:.90,height:1.06,offset:0,base:.27,vehicle:'bike',range:'Cycle delivery · shopping bags',ratio:[.84,1.35,1],limits:[6,31]},
 {name:'Hotel bell trolley',cargo:'Suitcases',kind:'suitcase',length:1.90,width:1.06,height:1.66,offset:0,base:.14,vehicle:'hotel',range:'Hotel lobby · guests’ luggage',ratio:[1.30,.82,1],limits:[8,48]},
 {name:'Recycling collection bin',cargo:'Plastic bottles',kind:'bottle',length:1.31,width:1.00,height:1.42,offset:0,base:.14,vehicle:'recycling',range:'Recycling day · plastic bottles',ratio:[1,2.55,1],limits:[12,91]},
 {name:'Tyre shop display rack',cargo:'Car tyres',kind:'tyre',length:2.80,width:.88,height:1.76,offset:0,base:.17,vehicle:'tyreRack',range:'Garage · rubber tyres',ratio:[1,1,.40],limits:[8,45]},
 {name:'Bakery display shelf',cargo:'Bread loaves',kind:'loaf',length:2.18,width:.87,height:1.38,offset:0,base:.24,vehicle:'bakery',range:'Freshly baked · bread loaves',ratio:[1.65,.65,1],limits:[10,65]},
 {name:'Ice-cream freezer',cargo:'Ice-cream tubs',kind:'tub',length:2.05,width:1.15,height:.92,offset:0,base:.31,vehicle:'freezer',range:'Frozen aisle · tubs of ice cream',ratio:[1,.78,1],limits:[12,70]},
 {name:'Picnic cooler',cargo:'Soft drink cans',kind:'can',length:1.36,width:.96,height:.88,offset:0,base:.16,vehicle:'cooler',range:'Summer picnic · fizzy drinks',ratio:[1,1.55,1],limits:[8,54]}
];
export const packSeed=(key=dateKey())=>hash('DAILY-ARCADE-PACK-IT-V2-'+key);
export function packRound(seed,index){
 const rand=rng(hash(seed+':pack-order')),order=SCENARIOS.map((_,i)=>i);for(let i=order.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 const s=SCENARIOS[order[index%SCENARIOS.length]],r=rng(hash(seed+':cargo:'+index)),ranges=[[7,22],[15,33],[24,46],[35,66],[48,89]],range=ranges[Math.min(4,index)],limits=s.limits||[10,82],lo=Math.max(limits[0],Math.min(limits[1]-3,range[0])),hi=Math.max(lo,Math.min(limits[1],range[1])),count=integer(r,lo,hi);
 const ratio=s.ratio||[1.20,1,1];let best=null;
 for(let nx=2;nx<=14;nx++)for(let nz=1;nz<=6;nz++){
  const levels=Math.ceil(count/(nx*nz));if(levels>9||nx*nz>count+3)continue;
  const dx=s.length/nx,dz=s.width/nz,dy=s.height/levels,ratioCost=Math.abs(Math.log((dx/dz)/(ratio[0]/ratio[2])))+Math.abs(Math.log((dy/dz)/(ratio[1]/ratio[2])));
  const capacity=nx*nz*levels,score=ratioCost+.44*(capacity-count)/count+(nz===1&&s.width>1.1?.14:0)+(levels===1&&s.height>1.3?.18:0)+r()*.13;
  if(!best||score<best.score)best={nx,nz,levels,dx,dz,dy,score};
 }
 const {nx,nz,levels,dx,dz,dy}=best;
 const items=[],loadColor=pick(r,palette),multi=r()>.38;
 for(let y=0;y<levels;y++){
  const slots=Array.from({length:nx*nz},(_,i)=>i);for(let i=slots.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]}
  const chosen=slots.slice(0,Math.min(count-items.length,slots.length)).sort((a,b)=>a-b);
  for(const cell of chosen){const x=cell%nx,z=Math.floor(cell/nx),sx=dx*(.80+r()*.16),sy=dy*(.97+r()*.029),sz=dz*(.80+r()*.16);
   items.push({id:items.length+1,kind:s.kind,size:[sx,sy,sz],pos:[s.offset+(x+.5)*dx-s.length/2,s.base+y*dy+sy/2,s.width*((z+.5)/nz-.5)],color:multi?pick(r,palette):loadColor,slot:[x,y,z]})
  }
 }
 const unloadOrder=items.slice().sort((a,b)=>b.slot[1]-a.slot[1]||b.slot[2]-a.slot[2]||b.slot[0]-a.slot[0]);
 return {...s,index:index+1,count,items,unloadOrder,nx,nz,levels,colors:palette,theme:pick(r,palette)};
}
export function cargoExtent(item){return Math.hypot(...item.size)/2}
export function packLayout(config,aspect=1.6){
 // A simple arrangement: the vehicle parks to the left in landscape or above the grid on narrow screens.
 const landscape=aspect>=1.25,n=config.count,spacing=.70,cols=Math.max(4,Math.min(11,Math.ceil(Math.sqrt(n*(landscape?Math.max(.8,aspect-.65):aspect*1.22))))),rows=Math.ceil(n/cols);
 const gridW=cols*spacing,gridH=rows*spacing,parkScale=Math.min(.52,2.0/(config.length+1.1)),park=landscape?{x:-gridW/2-.95,y:.10,scale:parkScale}:{x:0,y:gridH/2+.85,scale:Math.min(.48,parkScale)};
 const center=landscape?{x:.98,y:0}:{x:0,y:-.70};
 const targets=config.unloadOrder.map((item,i)=>{const row=Math.floor(i/cols),len=Math.min(cols,n-row*cols);return {x:center.x+(i%cols-(len-1)/2)*spacing,y:center.y+((rows-1)/2-row)*spacing,z:0,scale:Math.min(1,.29/cargoExtent(item))}});
 return {cols,rows,spacing,targets,park,viewWidth:gridW+(landscape?4.7:.8),viewHeight:gridH+(landscape?1.2:3.55),center};
}
export function validPack(record,seed,points){return !!record&&record.seed===seed&&Array.isArray(record.results)&&record.results.length<=5&&record.results.every((v,i)=>Number.isInteger(v.guess)&&v.guess>=0&&v.actual===packRound(seed,i).count&&v.score===points(v.guess,v.actual))}
export function vehicleParts(s){
 const arr=[],B=(name,size,pos,color,rot=[0,0,0],opacity=1)=>arr.push({name,kind:'box',size,pos,color,rot,opacity}),Y=(name,size,pos,color,rot=[0,0,0],opacity=1)=>arr.push({name,kind:'cylinder',size,pos,color,rot,opacity});
 const {length:l,width:w,height:h,offset:x,base:y,vehicle,t}=s,theme=s.theme,CW=C.white,Z=[Math.PI/2,0,0];
 const floor=y-.07;
 B('Cargo bed',[l+.12,.13,w+.14],[x,floor,0],C.steel);B('Cargo underframe',[l+.14,.13,w+.16],[x,floor-.12,0],C.navy);
 const wheel=(xx,zz,rad=.25,yy=floor-.29)=>{Y('Tyre',[rad,.18],[xx,yy,zz],C.dark,Z);Y('Wheel hub',[rad*.47,.195],[xx,yy,zz],C.steel,Z)};
 const sideRail=(height=.42)=>{for(const z of [-1,1]){for(const xx of [-1,1])B('Cargo upright',[.065,height,.065],[x+xx*l/2,y+height/2,z*w/2],theme);B('Side retaining rail',[l,.055,.065],[x,y+height,z*w/2],theme);B('Lower sill',[l,.12,.045],[x,y+.06,z*w/2],theme)}};
 if(vehicle==='containerShip'||vehicle==='fishboat'){
  const big=vehicle==='containerShip',bow=x+l/2+.54,stern=x-l/2-.46;
  B('Deep red lower hull',[l+.98,big?.46:.27,w+.34],[x+.10,floor-(big?.52:.22),0],C.red);
  B('Navy main hull',[l+1.08,big?.53:.32,w+.50],[x+.10,floor-(big?.20:.02),0],C.navy);
  B('Bow decking',[.78,.12,w*.74],[bow,floor+.03,0],CW,[0,0,-.08]);
  for(const z of [-1,1])B('Hull bow shoulder',[.78,.26,.23],[bow,floor-.17,z*w*.36],C.navy,[0,z*.23,0]);
  B('Stern deck',[.85,.13,w+.22],[stern,floor,0],CW);
  const deckX=big?stern:bow,deckH=big?.90:.63,deckW=big?1.25:.77;
  B('Bridge tower',[.66,deckH,deckW],[deckX,y+deckH/2,0],CW);
  B('Navigation bridge',[.81,.31,deckW+.16],[deckX,y+deckH+.10,0],CW);
  B('Bridge windows',[.07,.22,deckW],[deckX+.44,y+deckH+.12,0],C.bright);
  B('Navigation roof',[.89,.09,deckW+.25],[deckX,y+deckH+.28,0],C.navy);
  Y('Radar mast',[.048,.51],[deckX,y+deckH+.55,0],C.steel);B('Radar antenna',[.42,.06,.12],[deckX,y+deckH+.82,0],C.steel);
  Y('Exhaust funnel',[.13,.35],[deckX-.31,y+deckH+.38,-deckW*.35],C.red);sideRail(.22);
 }else if(vehicle==='car'){
  const front=x+l/2+.83,cabin=x+l/2+.25;
  B('Car chassis',[l+1.50,.17,w+.14],[x+.67,floor-.08,0],C.navy);
  B('Hood',[.78,.41,w+.10],[front+.22,y+.16,0],theme);
  B('Passenger cabin',[.76,.58,w+.06],[cabin,y+.45,0],theme,[0,0,-.12]);
  B('Windshield',[.10,.48,w-.06],[cabin+.40,y+.62,0],C.bright,[0,0,.44]);
  B('Roof',[.78,.12,w+.10],[cabin,y+.81,0],theme);
  for(const z of [-1,1]){B('Side window',[.59,.33,.055],[cabin,y+.58,z*(w/2+.015)],C.bright);B('Door panel',[.78,.32,.06],[cabin,y+.17,z*(w/2+.035)],theme);B('Rear fender',[l,.23,.12],[x,y+.06,z*(w/2+.04)],theme);wheel(x-l*.35,z*(w/2+.07),.24);wheel(front+.21,z*(w/2+.07),.24);B('Tail lamp',[.05,.14,.28],[x-l/2-.06,y+.14,z*w*.31],C.red)}
  B('Front bumper',[.10,.13,w+.13],[front+.64,y-.06,0],C.steel);B('Rear bumper',[.13,.12,w+.19],[x-l/2-.10,y-.06,0],C.steel);
  B('Raised hatch frame',[.10,.68,w+.09],[x-l/2-.12,y+h*.82,0],theme,[0,0,-.88]);B('Raised hatch glass',[.045,.56,w-.13],[x-l/2-.16,y+h*.82,0],C.bright,[0,0,-.88],.20);sideRail(.18);
 }else if(vehicle==='bookshelf'||vehicle==='tyreRack'||vehicle==='bakery'){
  const wood=vehicle==='bookshelf'?C.wood:vehicle==='bakery'?0xb58054:C.steel,post=.08;
  for(const xx of [-1,1])for(const zz of [-1,1])B('Shelf support',[post,h+.14,post],[x+xx*(l/2+.035),y+h/2,zz*(w/2+.035)],wood);
  for(let i=0;i<=s.levels;i++)B('Shelf board',[l+.08,.064,w+.12],[x,y+i*h/s.levels-.035,0],wood);
  B('Open display header',[l+.12,.12,w+.13],[x,y+h+.08,0],theme);
  if(vehicle==='bookshelf')B('Bookcase back',[l,.99*h,.045],[x,y+h/2,-w/2-.04],wood,[0,0,0],.21);
  if(vehicle==='bakery')B('Glass sneeze guard',[l,.35,.035],[x,y+.17,w/2+.06],C.bright,[0,0,0],.12);
 }else if(vehicle==='shopping'){
  for(const xx of [-1,1])for(const zz of [-1,1]){wheel(x+xx*l*.37,zz*(w/2+.08),.15,floor-.23);B('Basket leg',[.075,.36,.075],[x+xx*l*.37,y-.20,zz*w*.42],C.steel)}
  sideRail(h+.04);for(const zz of [-1,1]){for(let i=0;i<8;i++)B('Basket vertical wire',[.031,h,.031],[x-l/2+i*l/7,y+h/2,zz*w/2],C.steel);for(let i=1;i<=5;i++)B('Basket horizontal wire',[l,.027,.027],[x,y+h*i/6,zz*w/2],C.steel)}
  for(const z of [-1,1])B('Handle extension',[.41,.06,.07],[x-l/2-.18,y+h+.13,z*w*.43],C.steel,[0,0,.2]);B('Push handle',[.08,.08,w+.12],[x-l/2-.39,y+h+.18,0],theme);
 }else if(vehicle==='farm'||vehicle==='flatbed'||vehicle==='van'){
  const farm=vehicle==='farm',van=vehicle==='van';
  if(!farm){const cab=x+l/2+.57;B('Truck cab',[1.00,van?1.42:1.00,w+.03],[cab,y+.41,0],theme);B('Windscreen',[.08,.48,w-.08],[cab+.53,y+.66,0],C.bright);B('Cab roof',[1.05,.10,w+.08],[cab,y+(van?1.11:.98),0],theme);for(const z of [-1,1]){B('Side window',[.63,.37,.05],[cab,y+.69,z*w/2],C.bright);wheel(cab+.22,z*(w/2+.08),.27)}}
  for(const z of [-1,1])for(const xx of [-1,1])wheel(x+xx*l*.32,z*(w/2+.065),farm?.38:.25);
  sideRail(van?h+.06:farm?.31:.19);
  if(farm){B('Tractor hitch',[.73,.10,.13],[x+l/2+.33,y-.14,0],theme);B('Green trailer frame',[l+.12,.19,w+.15],[x,floor-.13,0],0x527b43)}
  if(van){for(const z of [-1,1])B('Cutaway cargo side',[l,h,.03],[x,y+h/2,z*(w/2+.03)],theme,[0,0,0],.055);B('Rear door frame',[.10,h+.05,w+.14],[x-l/2,y+h/2,0],theme,[0,0,0],.06)}
 }else if(vehicle==='wheelbarrow'||vehicle==='bike'){
  sideRail(.27);for(const z of [-1,1])B('Open-sided cargo tub',[l,.21,.10],[x,y+.10,z*w*.49],theme);
  if(vehicle==='wheelbarrow'){wheel(x+l/2+.17,0,.31,floor-.25);for(const z of [-1,1]){B('Handle',[.89,.09,.10],[x-l/2-.39,y+.18,z*w*.34],C.steel,[0,0,.18]);B('Handle grip',[.27,.11,.12],[x-l/2-.80,y+.25,z*w*.34],C.dark);B('Stand foot',[.10,.40,.09],[x-l*.30,floor-.19,z*w*.32],C.steel)}}
  else{for(const z of [-1,1])wheel(x-.19,z*(w/2+.09),.34,floor-.11);B('Bike trailer tow bar',[.68,.05,.09],[x+l/2+.3,y-.01,0],C.steel,[0,0,-.13]);const b=x+l/2+1.13;for(const xx of [-.44,.44])wheel(b+xx,0,.43,floor-.11);B('Bicycle frame',[.70,.075,.09],[b,y+.24,0],theme,[0,0,.32]);B('Seat tube',[.07,.57,.08],[b-.12,y+.39,0],theme,[0,0,.28]);B('Saddle',[.27,.09,.18],[b-.19,y+.69,0],C.dark);B('Handlebar stem',[.055,.59,.055],[b+.41,y+.46,0],C.steel,[0,0,.18]);B('Handlebars',[.08,.07,.51],[b+.47,y+.75,0],C.steel)}
 }else if(vehicle==='uld'||vehicle==='hotel'){
  sideRail(h+.03);for(const z of [-1,1]){for(const xx of [-1,1])wheel(x+xx*l*.35,z*w*.48,vehicle==='hotel'?.13:.18);B('Upper frame rail',[l+.1,.065,.065],[x,y+h+.08,z*w/2],vehicle==='hotel'?C.gold:C.steel)}
  B('Top crossbar',[.065,.065,w+.1],[x-l/2,y+h+.08,0],vehicle==='hotel'?C.gold:C.steel);
  if(vehicle==='uld')for(const z of [-1,1])for(let i=0;i<4;i++)B('Tie-down strap',[.045,h,.038],[x-l/2+(i+.5)*l/4,y+h/2,z*w/2],C.gold,[0,0,i%2?.20:-.20]);
  else B('Carpet platform',[l,.045,w+.01],[x,y+.02,0],0x9c425b);
 }else if(['toyChest','basket','recycling','freezer','cooler','counter'].includes(vehicle)){
  const c=vehicle==='basket'?C.wood:vehicle==='recycling'?0x3d855d:vehicle==='freezer'?CW:vehicle==='cooler'?0x41aed1:theme;
  const sideHeight=vehicle==='counter'?.34:vehicle==='basket'?.27:vehicle==='recycling'?.55:vehicle==='freezer'?.38:vehicle==='cooler'?.30:.37;
  for(const z of [-1,1]){B('Cutaway outer side',[l+.08,sideHeight,.08],[x,y+sideHeight/2-.035,z*(w/2+.04)],c);B('Upper rim',[l+.16,.075,.09],[x,y+sideHeight,z*(w/2+.04)],c)}
  for(const xx of [-1,1])B('End wall',[.09,sideHeight,w+.08],[x+xx*(l/2+.035),y+sideHeight/2-.035,0],c);
  if(vehicle==='basket'){for(let i=0;i<8;i++)for(const z of [-1,1])B('Woven basket slat',[.075,sideHeight,.075],[x-l/2+i*l/7,y+sideHeight/2,z*w/2],0xa78456)}
  if(vehicle==='recycling'){for(const z of [-1,1])wheel(x-l*.35,z*(w/2+.08),.19,floor-.17);B('Raised bin lid',[l+.12,.09,w+.14],[x-l*.38,y+h*.84,0],c,[0,0,.83]);B('Lid handle',[.40,.08,.14],[x-l*.45,y+h*1.0,0],C.dark)}
  if(vehicle==='toyChest'||vehicle==='cooler'){B('Raised rear lid',[l+.13,.085,w+.10],[x,y+h*.65,-w*.66],c,[-1.06,0,0]);for(const z of [-1,1])B('Carry handle',[.34,.095,.11],[x,y+.22,z*(w/2+.12)],C.dark)}
  if(vehicle==='freezer'){B('Freezer cabinet',[l+.15,.42,w+.16],[x,y-.24,0],CW);B('Temperature display',[.39,.15,.06],[x+l*.23,y-.13,w/2+.10],C.dark);B('Open glass lid',[l+.12,.045,w+.07],[x,y+h*.61,-w*.69],C.bright,[-.94,0,0],.13)}
  if(vehicle==='counter'){B('Counter cabinet',[l+.18,.60,w+.15],[x,y-.37,0],C.wood);B('Display countertop',[l+.20,.10,w+.18],[x,y-.025,0],CW);B('Menu sign',[.54,.69,.10],[x-l*.35,y+.48,-w/2-.10],C.dark);B('Coffee machine side',[.31,.52,.28],[x+l/2+.15,y+.26,-w/2+.12],C.steel)}
 }else if(vehicle==='truck'||vehicle==='pickup'){
  const cabX=x+l/2+.53;
  B('Cab chassis',[1.03,.22,1.40],[cabX,floor-.015,0],C.navy);B('Front cab',[1.04,vehicle==='truck'?1.36:.83,1.40],[cabX,y+.42,0],theme);
  B('Windshield',[.06,.52,1.22],[cabX+.55,y+.68,0],0x80d2e6);for(const z of [-1,1]){B('Side window',[.60,.40,.06],[cabX-.02,y+.72,z*.72],0x7cc9dc);B('Wing mirror',[.13,.12,.22],[cabX+.40,y+.64,z*.84],C.dark);B('Headlamp',[.08,.14,.24],[cabX+.57,y+.04,z*.45],CW)}
  B('Front bumper',[.14,.16,1.46],[cabX+.62,y-.08,0],C.steel);B('Cab roof',[1.10,.12,1.46],[cabX,y+(vehicle==='truck'?1.13:.91),0],theme);
  for(const z of [-1,1]){wheel(cabX+.19,z*.80,.27);wheel(x-l*.28,z*.84,.27)}
  sideRail(vehicle==='truck'?h+.07:.45);
  if(vehicle==='truck'){
   // Clear/open cutaway, with visible rear frame instead of a solid body.
   for(const z of [-1,1])B('Translucent side wall',[l+.02,h,.026],[x,y+h/2,z*w/2+.035],theme,[0,0,0],.055);
   B('Cab-side bulkhead',[.075,h+.08,w+.06],[x+l/2,y+h/2,0],theme,[0,0,0],.28);
   for(const z of [-1,1])B('Roof edge beam',[l,.07,.08],[x,y+h+.08,z*w/2],theme);
   B('Top rear crossbar',[.07,.07,w],[x-l/2,y+h+.08,0],theme);
  }
 }else if(vehicle==='airport'||vehicle==='wagon'||vehicle==='rack'){
  sideRail(vehicle==='rack'?h+.04:vehicle==='airport'?.60:.27);
  for(const z of [-1,1])for(const xx of [-1,1])wheel(x+xx*l*.36,z*(w/2+.08),vehicle==='rack'?.15:.22);
  B('Front tow arm',[.69,.07,.08],[x+l/2+.29,y-.02,0],theme,[0,0,vehicle==='wagon'?.34:0]);
  B('Tow grip',[.10,.09,.36],[x+l/2+.60,y+(vehicle==='wagon'?.11:-.02),0],C.dark);
  if(vehicle==='rack')for(const z of [-1,1])B('Rack shelf bracket',[l,.065,.065],[x,y+h*.48,z*w/2],C.steel);
 }else if(vehicle==='ship'){
  B('Lower hull',[l+.64,.28,w+.30],[x+.07,floor-.22,0],C.red);B('Main hull',[l+.79,.30,w+.40],[x+.10,floor-.01,0],C.navy);B('Upper deck',[l+.60,.10,w+.30],[x+.10,floor+.12,0],CW);
  B('Bridge cabin',[.66,.60,.77],[x+l/2+.15,y+.33,0],CW);B('Bridge windows',[.06,.22,.60],[x+l/2+.50,y+.45,0],C.bright);B('Bridge roof',[.75,.09,.88],[x+l/2+.15,y+.70,0],C.navy);
  Y('Mast',[.03,.53],[x+l/2+.15,y+.96,0],C.steel);B('Mast flag',[.24,.16,.025],[x+l/2+.25,y+1.14,0],theme);sideRail(.30);
 }else{
  sideRail(.38);for(const z of [-1,1])for(const xx of [-1,1]){wheel(x+xx*l*.32,z*.70,.26);B('Wheel bogie',[.57,.16,.20],[x+xx*l*.32,floor-.2,z*.54],C.navy)}
  for(const xx of [-1,1])B('Coupling hitch',[.31,.10,.15],[x+xx*(l/2+.16),floor-.08,0],C.dark);
 }
 return arr;
}
// Relative model geometry: each item may have decorative geometry but the group is ONE count.
export function cargoParts(it){
 const list=[],B=(name,size,pos,color,rot=[0,0,0])=>list.push({name,kind:'box',size,pos,color,rot,opacity:1}),Y=(name,size,pos,color,rot=[0,0,0])=>list.push({name,kind:'cylinder',size,pos,color,rot,opacity:1}),S=(name,size,pos,color,rot=[0,0,0])=>list.push({name,kind:'sphere',size,pos,color,rot,opacity:1}),R=(name,size,pos,color,rot=[0,0,0])=>list.push({name,kind:'torus',size,pos,color,rot,opacity:1}),T=(name,size,pos,color,rot=[0,0,0])=>list.push({name,kind:'taper',size,pos,color,rot,opacity:1});
 const [x,y,z]=it.size,c=it.color,dark=0x28364a,white=0xe4eef4,gold=0xe2b778,k=it.kind;
 if(k==='drum'||k==='can'||k==='tub'){
  const r=Math.min(x,z)*.46;Y('Body',[r,y*.91],[0,0,0],c);
  if(k==='can'){for(const s of [-1,1])Y('Rolled metal edge',[r*1.016,y*.055],[0,s*y*.46,0],0xb8c9d6);B('Pull tab',[r*.46,y*.025,r*.24],[0,y*.495,0],dark);Y('Printed label band',[r*1.006,y*.22],[0,-y*.12,0],white)}
  else if(k==='tub'){Y('Tub lid',[r*1.04,y*.10],[0,y*.43,0],white);Y('Printed paper label',[r*1.01,y*.35],[0,-y*.08,0],gold)}
  else{for(const yy of [-.38,.38])Y('Drum reinforcing ring',[r*1.025,y*.09],[0,y*yy,0],dark);Y('Filler cap',[r*.20,y*.035],[r*.35,y*.48,0],gold)}
 }else if(k==='bottle'){
  const r=Math.min(x,z)*.43;T('Bottle body',[r*.94,r,y*.65],[0,-y*.15,0],c);T('Shoulder',[r*.34,r*.94,y*.16],[0,y*.254,0],c);Y('Neck',[r*.34,y*.14],[0,y*.37,0],c);Y('Cap',[r*.40,y*.09],[0,y*.465,0],white);Y('Label',[r*.96,y*.21],[0,-y*.12,0],white);
 }else if(k==='cup'||k==='pot'){
  const r=Math.min(x,z)*.46;T('Tapered vessel',[r,r*.70,y*.88],[0,-y*.03,0],k==='pot'?0xa96143:c);Y('Top rim',[r*1.02,y*.07],[0,y*.435,0],k==='pot'?0xbf7850:white);
  if(k==='pot')Y('Soil',[r*.87,y*.035],[0,y*.452,0],0x694634);else{Y('Lid',[r*1.01,y*.075],[0,y*.465,0],dark);T('Cardboard sleeve',[r*.88,r*.80,y*.26],[0,-y*.04,0],gold)}
 }else if(k==='tyre'){
  const r=Math.min(x,y)*.36,tube=Math.min(r*.30,z*.42);R('Rubber tyre',[r,tube],[0,0,0],dark);R('Sidewall marking',[r*.98,tube*.22],[0,0,tube*.65],0x4b5667);
 }else if(k==='apple'){
  const hue=[0xe55356,0xb9cf42,0xedac4d][(it.id||0)%3];S('Apple fruit',[x*.45,y*.44,z*.45],[0,-y*.025,0],hue);Y('Stem',[Math.min(x,z)*.045,y*.115],[0,y*.43,0],0x654b28);S('Leaf',[x*.19,y*.042,z*.095],[x*.15,y*.43,0],0x629044,[0,0,.22]);
 }else if(k==='loaf'){
  S('Baked bread',[x*.47,y*.44,z*.45],[0,-y*.035,0],0xd8a363);B('Crust base',[x*.68,y*.16,z*.66],[0,-y*.32,0],0xb9783e);for(let i=0;i<3;i++)B('Scored crust',[x*.044,y*.026,z*.39],[(i-1)*x*.23,y*.32,0],0xf4d098,[0,-.26,0]);
 }else if(k==='bag'){
  B('Paper bag body',[x*.91,y*.80,z*.88],[0,-y*.075,0],gold);B('Folded paper top',[x*.90,y*.07,z*.88],[0,y*.355,0],0xb69055);
  for(const side of [-1,1])B('Shopping handle',[x*.45,y*.048,z*.05],[0,y*.45,side*z*.25],dark);for(const side of [-1,1])for(const q of [-1,1])B('Handle support',[x*.045,y*.15,z*.05],[q*x*.22,y*.405,side*z*.25],dark);
 }else if(k==='container'){
  B('Container shell',[x*.94,y*.94,z*.94],[0,0,0],c);
  for(const s of [-1,1]){B('Corner top rail',[x*.98,y*.09,z*.075],[0,y*.43,s*z*.43],dark);B('Base rail',[x*.98,y*.09,z*.075],[0,-y*.43,s*z*.43],dark);for(let j=0;j<5;j++)B('Corrugation rib',[x*.043,y*.81,z*.028],[(j-2)*x*.17,0,s*z*.485],dark)}
  for(const s of [-1,1]){B('End door',[x*.035,y*.83,z*.42],[x*.48,0,s*z*.23],c);B('Door locking bar',[x*.048,y*.80,z*.035],[x*.493,0,s*z*.24],0xb7c8d0)}
 }else if(k==='book'){
  B('Page block',[x*.83,y*.91,z*.90],[0,0,0],0xf1e0b9);for(const s of [-1,1])B('Hardback cover',[x*.095,y*.98,z*.97],[s*x*.44,0,0],c);B('Book spine',[x*.97,y*.98,z*.13],[0,0,z*.43],c);B('Spine label',[x*.72,y*.13,z*.03],[0,y*.17,z*.495],white);
 }else if(k==='shoebox'){
  B('Shoebox body',[x*.93,y*.83,z*.90],[0,-y*.065,0],0xc8ac7e);B('Shoe box lid',[x*.97,y*.17,z*.97],[0,y*.405,0],c);B('Size label',[x*.028,y*.33,z*.50],[x*.48,-y*.04,0],white);
 }else if(k==='bale'){
  B('Hay bale',[x*.94,y*.93,z*.93],[0,0,0],0xb89d50);for(const xx of [-.27,.27])B('Baling twine',[x*.035,y*.96,z*.96],[x*xx,0,0],0x6b5b36);
 }else if(k==='brick'){
  B('Wrapped brick pack',[x*.94,y*.91,z*.92],[0,0,0],0xb8644c);
  for(let j=0;j<2;j++)B('Horizontal mortar seam',[x*.97,y*.045,z*.97],[0,(j-.5)*y*.36,0],0xc4a78d);B('Plastic binding',[x*.070,y*.96,z*.96],[0,0,0],gold);
 }else if(k==='toy'){
  B('Toy block',[x*.91,y*.87,z*.91],[0,-y*.03,0],c);for(const a of [-1,1])for(const b of [-1,1])Y('Toy stud',[Math.min(x,z)*.105,y*.11],[a*x*.22,y*.435,b*z*.22],c);
 }else if(k==='suitcase'||k==='case'){
  B('Case body',[x*.94,y*.88,z*.86],[0,-y*.02,0],c);
  for(const q of [-1,1]){B('Edge trim',[x*.91,y*.08,z*.89],[0,q*y*.40,0],dark);B('Side trim',[x*.055,y*.72,z*.88],[q*x*.43,0,0],dark)}
  B('Carry handle',[x*.34,y*.08,z*.11],[0,y*.46,0],dark);B('Handle insert',[x*.15,y*.045,z*.05],[0,y*.42,0],white);if(k==='case')for(const q of [-1,1])B('Case latch',[x*.11,y*.14,z*.04],[q*x*.23,y*.22,z*.45],gold);
 }else{
  const wood=k==='crate',parcel=k==='parcel';B('Package body',[x*.94,y*.92,z*.92],[0,0,0],wood?0xc9a272:parcel?0xc6aa7b:c);
  const ac=wood?0x7f5840:k==='gift'?gold:0xf4e7b8;
  if(wood){for(const yy of [-.34,.34])B('Crate slat',[x*.98,y*.10,z*.96],[0,y*yy,0],ac);for(const side of [-1,1])B('End brace',[x*.13,y*.68,z*.96],[side*x*.35,0,0],ac);B('Paint stripe',[x*.12,y*.95,z*.035],[0,0,z*.46],c)}
  else{B('Wrapping strip',[x*.17,y*.95,z*.97],[0,0,0],ac);B('Cross strip',[x*.96,y*.96,z*.16],[0,0,0],ac);if(k==='carton'||parcel)B('Shipping label',[x*.28,y*.22,z*.028],[-x*.23,y*.16,z*.47],white)}
 }
 return list;
}
