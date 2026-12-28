import {boardingState,personPosition,venueObstacles} from './board-model.js?v=3';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=2*Math.PI;
const mix=(a,b,t)=>{const c=[16,8,0].map(s=>Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t));return(c[0]<<16)|(c[1]<<8)|c[2]};
const color=(v)=>'#'+(v>>>0).toString(16).padStart(6,'0');
const charcoal=0x26364f,white=0xf5efd9,darkGlass=0x375b76,metal=0x9aafc0,lime=0xbaee69;
const box=(x,y,z,w,h,d,c)=>({kind:'box',x,y,z,w,h,d,c});
const cyl=(x,y,z,r,h,c,axis='y')=>({kind:'cyl',x,y,z,r,h,c,axis});
const poly=(points,y,h,c)=>({kind:'poly',points,y,h,c});
const sphere=(x,y,z,rx,ry,rz,c)=>({kind:'sphere',x,y,z,rx,ry,rz,c});
const cone=(x,y,z,r,h,c)=>({kind:'cone',x,y,z,r,h,c});
const sign=(x,y,z,w,h,text,c=0x18314e)=>({kind:'sign',x,y,z,w,h,text,c});
const door=(x,y,z,w,h,d,c,slide)=>({...box(x,y,z,w,h,d,c),door:slide});
const line=(x1,y1,z1,x2,y2,z2,c,width=.025)=>({kind:'line',a:[x1,y1,z1],b:[x2,y2,z2],c,width});
export function seatPositions(capacity,kind){
 if(kind==='chairlift')return Array.from({length:capacity},(_,i)=>({x:(i-(capacity-1)/2)*2.70/capacity,z:.09,y:1.15,r:Math.min(.14,1.10/capacity)}));
 if(kind==='balloon'){
  const cols=capacity<=12?3:4,rows=Math.ceil(capacity/cols),dx=1.56/cols,dz=1.62/rows;
  return Array.from({length:capacity},(_,i)=>({x:(i%cols+.5)*dx-.78,z:(Math.floor(i/cols)+.5)*dz-.81,y:.64,r:Math.min(.15,dx*.37,dz*.39)}))
 }
 if(kind==='safari'){
  const cols=4,rows=Math.ceil(capacity/cols),half=Math.ceil(rows/2),back=Math.max(1,rows-half);
  return Array.from({length:capacity},(_,i)=>{const row=Math.floor(i/cols),z=row<half?-1.05+(row+.5)*1.76/half:1.10+(row-half+.5)*1.76/back;return{x:(i%cols-1.5)*.47,z,y:.79,r:Math.min(.135,.70/Math.max(half,back))}})
 }
 const cols=kind==='helicopter'?Math.min(4,Math.max(2,Math.ceil(capacity/6))):capacity<=40?4:capacity<=80?4:capacity<=120?6:8,rows=Math.ceil(capacity/cols);
 const w=kind==='plane'?1.62:kind==='helicopter'?1.55:kind==='watertaxi'?1.82:kind==='gondola'?2.05:2.16,
  length=kind==='gondola'?2.62:kind==='helicopter'?2.22:kind==='watertaxi'?3.45:kind==='ride'?3.75:kind==='ferry'?4.8:kind==='tram'?5.22:kind==='monorail'?4.8:kind==='funicular'?4.35:4.65,dx=w/cols,dz=length/rows;
 const y=kind==='double'?1.83:kind==='ferry'?1.08:kind==='plane'?.84:kind==='gondola'?1.10:kind==='tram'?.87:kind==='monorail'?1.27:kind==='helicopter'?.88:kind==='watertaxi'?.81:kind==='funicular'?.86:.80;
 return Array.from({length:capacity},(_,i)=>({x:((i%cols+.5)/cols-.5)*w+(i%cols<cols/2?-.045:.045),z:(Math.floor(i/cols)+.5)*dz-length/2,y,r:Math.min(dx*.38,dz*.40,.13)}))
}
export function vehicleDesign(venue,capacity){
 const c=venue.color,kind=venue.kind,a=[],add=(...x)=>a.push(...x);
 const wheel=(x,z,r=.37)=>{add(cyl(x,r+.03,z,r,.30,0x192735,'x'),cyl(x,r+.03,z,r*.72,.33,0x40566a,'x'),cyl(x,r+.03,z,r*.46,.35,metal,'x'),cyl(x,r+.03,z,r*.18,.37,charcoal,'x'))};
 const bus=()=>{add(box(0,.47,0,2.54,.44,5.75,c),box(0,.26,0,2.35,.13,5.50,charcoal),box(0,.75,-2.57,2.5,.28,.52,c),box(0,1.17,-2.69,2.45,.76,.13,darkGlass),
  box(0,.66,2.81,2.52,.65,.13,c),box(-1.22,1.04,-1.64,.11,.63,2.27,c),box(-1.22,1.04,1.64,.11,.63,2.27,c),box(1.22,1.04,0,.11,.63,5.52,c),box(0,.749,0,2.27,.055,5.38,0x576d83),
  box(0,.35,-2.93,2.35,.18,.09,charcoal),box(0,.35,2.88,2.35,.17,.08,charcoal),box(0,1.62,-2.69,2.48,.09,.15,c),box(0,1.45,2.81,2.50,.08,.12,c));
  for(const x of [-1.28,1.28]){for(let z=-2.0;z<2.3;z+=.78)if(x>0||Math.abs(z)>.52)add(box(x,1.17,z,.036,.35,.65,darkGlass),box(x,1.36,z,.038,.026,.66,0x9bc2d3));add(box(x,.69,0,.044,.08,5.46,white),box(x,.52,0,.043,.08,5.40,mix(c,0x102f4e,.45)))}
  for(const x of [-1.24,1.24])for(const z of [-1.85,1.85])wheel(x,z);
  for(const x of [-.83,.83])add(box(x,.64,-2.93,.30,.15,.035,white),box(x,.72,-2.94,.30,.035,.037,0xb9edff),box(x,.58,2.90,.27,.13,.035,0xf17472),box(x,1.18,-2.47,.16,.11,.32,charcoal));
  add(door(-1.285,.99,-.255,.052,.58,.50,darkGlass,-1),door(-1.285,.99,.255,.052,.58,.50,darkGlass,1),box(-1.26,.66,0,.14,.08,1.02,0xd6c28d),box(0,.68,-2.22,.66,.08,.38,charcoal),cyl(.58,1.01,-2.34,.16,.035,charcoal));
 };
 if(kind==='coach'||kind==='double'){
  bus();if(kind==='double'){add(box(0,1.53,0,2.52,.25,5.52,c),box(-1.22,1.94,0,.11,.63,5.5,c),box(1.22,1.94,0,.11,.63,5.5,c),box(0,1.94,-2.68,2.4,.58,.12,darkGlass),box(0,1.92,2.68,2.4,.55,.12,c));for(const x of [-1.28,1.28])for(let z=-1.9;z<2.3;z+=.84)add(box(x,2.01,z,.025,.33,.65,darkGlass))}
 }else if(kind==='train'){
  add(box(0,.48,0,2.60,.41,6.5,metal),box(0,.78,0,2.56,.23,6.48,c),box(-1.25,1.09,0,.13,.65,6.48,c),box(1.25,1.09,0,.13,.65,6.48,c),box(0,1,-3.15,2.5,.58,.10,darkGlass),box(0,1,3.15,2.5,.58,.10,darkGlass));
  for(const x of [-1.31,1.31])for(let z=-2.55;z<2.9;z+=.80)add(box(x,1.18,z,.04,.35,.62,darkGlass));
  for(const x of [-1.12,1.12])for(const z of [-2.1,-1.5,1.5,2.1])add(cyl(x,.28,z,.30,.17,charcoal,'x'));
 }else if(kind==='ferry'){
  const points=[[-1.5,2.65],[1.5,2.65],[1.57,-1.8],[.85,-2.7],[0,-3.45],[-.85,-2.7],[-1.57,-1.8]];
  add(poly(points,.26,.55,0x5c8298),poly(points,.76,.18,white),poly(points,.93,.08,c),box(0,1.34,2.12,2.45,.72,.95,white),box(0,1.54,1.62,2.15,.34,.07,darkGlass),box(0,1.80,2.1,1.9,.12,.72,c),box(0,2.02,2.34,.35,.51,.32,charcoal));
  for(const x of [-1.45,1.45]){add(box(x,1.14,.35,.07,.30,3.9,white));for(let z=-1.1;z<2;z+=.7)add(box(x,1.30,z,.06,.33,.06,white))}
 }else if(kind==='plane'){
  const body=[[-.87,2.45],[-.96,-1.95],[-.63,-2.70],[0,-3.34],[.63,-2.70],[.96,-1.95],[.87,2.45],[.5,3.0],[-.5,3.0]];
  add(poly(body,.37,.43,white),poly(body,.80,.07,c),poly([[-.80,-.75],[-3.4,1.08],[-3.25,1.53],[-.85,.65]],.45,.13,white),poly([[.80,-.75],[3.4,1.08],[3.25,1.53],[.85,.65]],.45,.13,white),
  poly([[-.62,1.95],[-1.75,2.86],[-1.50,3.1],[-.5,2.72]],.60,.12,c),poly([[.62,1.95],[1.75,2.86],[1.50,3.1],[.5,2.72]],.60,.12,c),box(0,1.23,2.61,.13,.94,.65,c),box(0,1.04,-2.5,1.32,.3,.35,darkGlass));
  for(const x of [-1.65,1.65]){add(box(x,.36,.47,.54,.46,1.0,metal),box(x,.42,-.06,.43,.36,.09,charcoal))}
  for(const x of [-.88,.88])add(box(x,1.03,.25,.08,.39,4.04,c));for(const x of [-.66,.66])for(let z=-.9;z<=.9;z+=1.65)add(cyl(x,.16,z,.19,.17,charcoal,'x'));
 }else if(kind==='ride'){
  add(box(0,.44,0,2.65,.43,4.55,c),box(0,.80,-2.16,2.50,.55,.30,c),box(-1.28,.74,0,.10,.46,4.4,c),box(1.28,.74,0,.10,.46,4.4,c),box(0,1.05,-2.17,1.70,.17,.11,white));
  for(const x of [-1.22,1.22])for(const z of [-1.48,1.48])wheel(x,z,.25);
  for(let z=-1.7;z<2;z+=.73)add(box(0,.94,z,2.18,.08,.08,charcoal));
 }else if(kind==='gondola'){
  add(box(0,.54,0,2.56,.35,3.40,c),box(0,.84,0,2.48,.23,3.32,c),box(-1.24,1.16,0,.10,.65,3.30,c),box(1.24,1.16,0,.10,.65,3.30,c),box(0,1.16,-1.64,2.38,.62,.10,darkGlass),box(0,1.16,1.64,2.38,.62,.10,darkGlass));
  for(const x of [-1.29,1.29])for(const z of [-.85,.85])add(box(x,1.25,z,.035,.33,.64,darkGlass));add(box(0,1.74,0,.17,.90,.17,metal),box(0,2.17,0,.55,.17,.65,charcoal));
 }
 // Polished transport-specific visual detailing: body stripes, deck rail,
 // engine intakes, numbered lights, and open doors. The roof stays cut away.
 if(kind==='double'){
  add(box(0,1.68,0,2.24,.055,5.34,0x62768c),box(0,2.30,-2.66,2.50,.12,.12,c),box(0,2.29,2.66,2.50,.12,.12,c));
  for(const x of [-1.31,1.31])add(box(x,1.58,0,.04,.12,5.30,white),box(x,2.23,0,.04,.07,5.32,mix(c,0xffffff,.26)))
 }else if(kind==='train'){
  for(const x of [-1.35,1.35]){add(box(x,.77,0,.047,.085,6.40,white));for(let z=-2.5;z<2.7;z+=1.05)add(box(x,.61,z,.05,.07,.42,mix(c,0x24364e,.50)))}
  add(door(-1.337,1.03,-.27,.055,.62,.53,0x7398b0,-1),door(-1.337,1.03,.27,.055,.62,.53,0x7398b0,1),box(-1.23,.70,0,.20,.07,1.09,mix(c,white,.5)));
  for(const z of [-3.27,3.27]){add(box(0,.46,z,.28,.16,.28,charcoal));for(const x of [-.85,.85])add(box(x,1.07,z,.16,.14,.04,white))}
 }else if(kind==='ferry'){
  add(box(0,1.02,0,2.54,.06,4.95,0xb7b4a1),box(0,1.04,-2.52,.07,.06,.80,0xeee0b0));
  for(const x of [-1.53,1.53])for(const z of [-1.1,.8]){add(cyl(x,1.30,z,.16,.045,0xf7f2df,'x'),cyl(x,1.30,z,.105,.05,0xe98275,'x'))}
  for(const z of [-2.15,2.35])add(cyl(0,1.20,z,.12,.35,charcoal));
  add(box(-1.55,1.02,0,.22,.07,1.03,0xd6c28d),box(0,2.18,2.35,.05,.42,.05,metal),sphere(0,2.42,2.35,.085,.085,.085,0xe8e3c6))
 }else if(kind==='plane'){
  for(const x of [-1.65,1.65]){add(cyl(x,.42,-.11,.22,.11,charcoal,'z'),cyl(x,.42,.001,.10,.12,metal,'z'))}
  add(box(0,.88,.08,1.43,.05,4.30,0x61768b),box(0,1.13,-2.62,1.25,.12,.36,0xe3f4f8),door(-.93,.98,-.18,.075,.38,.42,0x72a6c6,-1),door(-.93,.98,.24,.075,.38,.42,0x72a6c6,1));
  for(const x of [-3.22,3.22])add(box(x,.56,1.32,.16,.06,.24,x<0?0xf27376:0x82de9e));
  for(const x of [-.99,.99])for(let z=-1.6;z<1.8;z+=.42)add(box(x,1.04,z,.045,.14,.23,darkGlass))
 }else if(kind==='ride'){
  add(box(0,.72,0,2.33,.06,4.03,0xc2a8d3),door(-1.32,.82,-.26,.065,.35,.51,0x203e5f,-1),door(-1.32,.82,.26,.065,.35,.51,0x203e5f,1));
  for(const x of [-1.32,1.32])for(const z of [-1.9,-1.15,-.4,.4,1.15,1.9])add(sphere(x,.91,z,.065,.065,.065,0xffdb77));
  add(box(0,.72,-2.31,1.48,.11,.065,white))
 }else if(kind==='gondola'){
  add(box(0,.99,0,2.19,.06,3.08,0x658b96),door(-1.31,1.13,-.28,.06,.60,.55,darkGlass,-1),door(-1.31,1.13,.28,.06,.60,.55,darkGlass,1));
  for(const z of [-1.64,1.64])add(box(0,1.52,z,2.39,.07,.10,white));add(cyl(0,2.26,0,.18,.08,metal))
 }
 // Eight additional, physically distinct transport designs. Seat dots occupy
 // each chosen vehicle's open/cutaway passenger deck, never its engine/driver area.
 if(kind==='tram'){
  for(const z of [-1.61,1.61]){
   add(box(0,.45,z,2.44,.34,3.12,charcoal),box(0,.67,z,2.53,.32,3.12,c),box(0,.815,z,2.25,.07,3.0,0x607e89),
    box(-1.23,1.10,z,.09,.62,3.04,c),box(1.23,1.10,z,.09,.62,3.04,c),box(0,1.48,z+(z<0?-1.42:1.42),2.46,.09,.18,white));
   for(const x of [-1.29,1.29])for(let local=-1.13;local<1.2;local+=.62){add(box(x,1.14,z+local,.04,.37,.52,darkGlass),box(x,1.35,z+local,.04,.035,.52,0xa9d9d7))}
   for(const x of [-.99,.99])for(const dz of [-.92,.92])wheel(x,z+dz,.26);
  }
  add(box(0,.72,0,2.28,.23,.26,0x3b4d64));for(let i=-2;i<=2;i++)add(box(0,1.14,i*.061,2.42,.58,.038,0x48606d));
  for(const z of [-3.17,3.17]){add(poly([[-1.21,z*.97],[1.21,z*.97],[.91,z*1.10],[-.91,z*1.10]],.58,.30,c),box(0,1.13,z,2.18,.65,.12,darkGlass),box(0,.43,z,2.35,.17,.10,charcoal));for(const x of [-.73,.73])add(box(x,.69,z*1.04,.24,.12,.045,z<0?white:0xf47983))}
  add(door(-1.31,1.08,-.27,.055,.60,.52,darkGlass,-1),door(-1.31,1.08,.27,.055,.60,.52,darkGlass,1),box(0,1.54,1.35,1.10,.12,.35,metal));
  add(line(-.37,1.60,1.34,0,2.02,1.56,metal,.075),line(0,2.02,1.56,.37,1.60,1.34,metal,.075),box(0,2.04,1.56,.89,.035,.09,charcoal));
  for(const x of [-1.34,1.34])add(box(x,.67,0,.04,.08,6.1,white))
 }else if(kind==='monorail'){
  const hull=[[-1.19,2.50],[1.19,2.50],[1.23,-1.83],[.80,-2.76],[0,-3.04],[-.80,-2.76],[-1.23,-1.83]];
  add(poly(hull,.78,.40,c),poly(hull,1.18,.08,0x58728b),box(0,.59,0,.86,.40,5.32,charcoal),box(0,.49,0,.51,.20,5.50,metal),box(0,1.56,-2.58,1.78,.56,.11,darkGlass),box(0,1.52,2.42,2.18,.50,.12,darkGlass));
  for(const x of [-1.20,1.20]){add(box(x,1.45,0,.095,.61,4.83,c),box(x,1.76,0,.11,.08,4.85,white),box(x,1.13,0,.04,.095,4.84,0xd5edfa));for(let z=-1.88;z<2.06;z+=.67)add(box(x,1.48,z,.055,.33,.51,darkGlass))}
  for(const x of [-.72,.72])add(box(x,1.18,-2.85,.29,.10,.055,0xe8f8ff));
  add(door(-1.27,1.43,-.27,.05,.58,.53,0x547d9d,-1),door(-1.27,1.43,.27,.05,.58,.53,0x547d9d,1),box(-1.20,1.18,0,.24,.08,1.10,metal))
 }else if(kind==='helicopter'){
  const fuselage=[[-.79,1.12],[.79,1.12],[1.0,-.62],[.83,-1.42],[.36,-2.12],[0,-2.27],[-.36,-2.12],[-.83,-1.42],[-1.0,-.62]];
  add(poly(fuselage,.33,.46,c),poly(fuselage,.79,.055,0xd8d8cc),box(0,.79,1.19,.52,.47,.57,c),box(0,.89,2.36,.34,.32,2.14,c),box(0,1.25,3.25,.15,.75,.52,c),box(0,1.10,-1.57,1.58,.36,.35,darkGlass));
  for(const x of [-.96,.96]){add(box(x,1.04,-.19,.075,.48,2.40,c));for(const z of [-.93,-.15,.63])add(box(x,1.11,z,.04,.25,.57,darkGlass));add(box(x,.18,-.18,.13,.13,3.07,charcoal),line(x,.22,-1.24,x*.67,.39,-.79,metal,.09),line(x,.22,1.06,x*.67,.40,.76,metal,.09))}
  add(door(-1.0,1.02,-.25,.055,.40,.49,darkGlass,-1),door(-1.0,1.02,.25,.055,.40,.49,darkGlass,1),box(0,1.22,-.15,.58,.47,.80,metal),cyl(0,1.76,-.15,.10,.65,charcoal),cyl(0,2.12,-.15,.18,.08,metal));
  for(let i=0;i<4;i++){const a0=i*TAU/4;add({...line(Math.sin(a0)*.13,2.15,-.15+Math.cos(a0)*.13,Math.sin(a0)*2.53,2.15,-.15+Math.cos(a0)*2.53,charcoal,.095),rotor:true,rotorZ:-.15})}
  add(cyl(.14,1.27,3.31,.10,.05,metal,'x'));for(let i=0;i<3;i++){const a0=i*TAU/3;add(line(.17,1.27,3.31,.17,1.27+Math.sin(a0)*.34,3.31+Math.cos(a0)*.34,charcoal,.055))}
  add(box(0,.55,-2.22,.24,.08,.04,white),box(0,.75,2.94,.20,.09,.07,0xef8e82))
 }else if(kind==='watertaxi'){
  const hull=[[-1.15,1.98],[1.15,1.98],[1.26,-.86],[.80,-1.94],[0,-2.72],[-.80,-1.94],[-1.26,-.86]];
  add(poly(hull,.24,.34,0x315b75),poly(hull,.57,.19,c),poly(hull,.76,.055,0xd1c5a4),box(0,1.06,-1.50,1.65,.45,.12,darkGlass),box(0,1.33,-1.55,1.69,.08,.34,white),box(0,.72,2.22,.69,.68,.32,charcoal));
  for(const x of [-1.17,1.17]){add(box(x,.94,.45,.07,.31,2.85,c),box(x,1.17,.45,.08,.06,2.82,white));for(const z of [-.68,.46,1.55])add(box(x,1.04,z,.065,.37,.065,metal))}
  for(const x of [-.74,.74]){add(box(x,1.38,-.92,.07,.80,.07,metal),box(x,1.38,-1.60,.07,.80,.07,metal))}
  add(box(0,1.78,-1.24,1.86,.10,.83,c),box(0,1.47,2.18,.04,.44,.04,metal),box(.12,1.65,2.18,.26,.21,.035,0xf2d06d));
  for(const x of [-1.18,1.18])for(const z of [-.55,.95])add(cyl(x,1.04,z,.14,.05,white,'x'),cyl(x,1.04,z,.10,.06,0xf08d7b,'x'))
 }else if(kind==='funicular'){
  add(box(0,.45,0,2.38,.32,5.65,charcoal),poly([[-1.22,-2.62],[1.22,-2.62],[1.22,2.62],[-1.22,2.62]],.62,.27,c),box(0,.835,0,2.14,.065,5.10,0xa88e76));
  for(const x of [-1.23,1.23]){
   add(box(x,1.06,-1.38,.095,.48,2.57,c),box(x,1.06,1.38,.095,.48,2.57,c));
   for(const z of [-2.02,-1.19,-.46,.46,1.19,2.02])add(box(x,1.25,z,.045,.32,.60,darkGlass),box(x,1.42,z,.05,.04,.65,white));
   for(const z of [-1.82,1.82])wheel(x,z,.26)
  }
  add(box(0,1.08,-2.58,2.34,.60,.12,darkGlass),box(0,1.08,2.58,2.34,.60,.12,darkGlass),box(0,1.45,-2.58,2.40,.09,.13,c),box(0,1.45,2.58,2.40,.09,.13,c));
  for(const z of [-2.75,2.75]){add(box(0,.38,z,.35,.20,.29,charcoal));for(const x of [-.76,.76])add(box(x,.73,z,.20,.13,.045,white))}
  add(door(-1.30,1.02,-.24,.05,.61,.45,darkGlass,-1),door(-1.30,1.02,.24,.05,.61,.45,darkGlass,1),box(-1.22,.71,0,.25,.09,1.01,metal))
 }else if(kind==='safari'){
  // Distinct cab plus two linked open passenger wagons.
  add(box(0,.46,-2.62,2.02,.41,1.65,c),box(0,.75,-3.01,1.66,.54,.86,c),box(0,1.16,-2.27,1.78,.69,.66,darkGlass),box(0,1.52,-2.26,1.92,.09,.83,c));
  for(const x of [-.97,.97])for(const z of [-3.01,-2.14])wheel(x,z,.32);
  add(box(0,.39,-1.69,.26,.12,.39,charcoal));
  for(const z of [-.52,2.04]){
   add(box(0,.50,z,2.28,.27,2.15,c),box(0,.74,z,2.13,.10,2.05,0x9b956f),box(0,.88,z-1.04,2.20,.42,.11,c),box(0,.88,z+1.04,2.20,.42,.11,c));
   for(const x of [-1.11,1.11]){add(box(x,.92,z,.08,.32,2.08,mix(c,charcoal,.18)));for(const dz of [-.78,0,.78])add(box(x,1.20,z+dz,.07,.68,.07,metal));for(const dz of [-.70,.70])wheel(x,z+dz,.27);add(box(x,1.56,z,.12,.07,2.10,c))}
   add(box(0,1.58,z-1.04,2.25,.07,.13,c),box(0,1.58,z+1.04,2.25,.07,.13,c))
  }
  add(box(0,.47,.77,.27,.10,.49,charcoal),door(-1.15,.91,-.24,.06,.34,.44,0x687c5d,1),box(0,.47,3.21,.64,.15,.10,charcoal));for(const x of [-.76,.76])add(box(x,.64,-3.49,.18,.12,.05,white),box(x,.63,3.16,.16,.10,.05,0xe77d75))
 }else if(kind==='chairlift'){
  // One six/eight-seat chair on its cable, with visible seat cushions and safety bar.
  add(box(0,.88,0,2.89,.18,.77,charcoal),box(0,1.04,-.09,2.84,.12,.66,c),box(0,1.28,-.37,2.84,.53,.13,c),box(-1.40,1.18,0,.10,.46,.68,c),box(1.40,1.18,0,.10,.46,.68,c));
  for(let i=0;i<capacity;i++){const x=(i-(capacity-1)/2)*2.7/capacity;add(box(x,1.32,-.448,2.55/capacity,.34,.04,mix(c,white,.28)));if(i>0)add(box(x-1.35/capacity,1.08,0,.035,.06,.58,metal))}
  add(box(0,.70,.45,2.84,.07,.10,metal),box(0,.67,.58,2.79,.08,.08,charcoal),line(-1.40,1.12,.32,-1.40,.69,.56,metal,.065),line(1.40,1.12,.32,1.40,.69,.56,metal,.065),box(0,1.35,.43,2.83,.065,.07,metal));
  add(line(-1.12,1.52,-.34,0,2.44,-.05,metal,.09),line(1.12,1.52,-.34,0,2.44,-.05,metal,.09),box(0,2.54,-.05,.30,.25,.16,metal),box(0,2.71,-.05,.53,.16,.43,charcoal),cyl(0,2.78,-.05,.16,.08,metal))
 }else if(kind==='balloon'){
  // A wicker basket beneath a colourful teardrop envelope; basket seats stay
  // accurate even where the envelope partially obscures them from above.
  add(box(0,.28,0,1.95,.52,1.87,0x9c7952),box(0,.57,0,1.98,.15,1.90,0xa98660),box(0,.49,0,1.67,.07,1.58,0x725c49));
  for(const x of [-.98,.98])for(let z=-.78;z<.84;z+=.17)add(box(x,.32,z,.07,.46,.055,mix(0xb28e62,white,.12)));
  for(const z of [-.94,.94])for(let x=-.82;x<.88;x+=.17)add(box(x,.32,z,.055,.46,.07,mix(0xb28e62,white,.12)));
  for(const z of [-.95,.95])add(box(0,.50,z,1.95,.06,.08,0x6f5945));
  const centerY=3.0,centerZ=-.10,rX=1.28,rY=1.45,rZ=1.23;
  add(sphere(0,centerY,centerZ,rX,rY,rZ,c),cyl(0,1.63,centerZ,.24,.23,mix(c,charcoal,.25)),box(0,1.40,centerZ,.33,.15,.31,metal));
  for(const x of [-.78,.78])for(const z of [-.74,.74])add(line(x,.63,z,0,1.64,centerZ,charcoal,.045));
  // Curved livery seams on the rounded canopy surface.
  for(let i=0;i<10;i++){const phi=i*TAU/10,accent=i%2?mix(c,white,.38):mix(c,0xf2c976,.18);for(let j=0;j<10;j++){
   const a0=-1.40+j*2.8/10,a1=-1.40+(j+1)*2.8/10;add(line(Math.cos(phi)*Math.cos(a0)*(rX+.018),centerY+Math.sin(a0)*(rY+.018),centerZ+Math.sin(phi)*Math.cos(a0)*(rZ+.018),Math.cos(phi)*Math.cos(a1)*(rX+.018),centerY+Math.sin(a1)*(rY+.018),centerZ+Math.sin(phi)*Math.cos(a1)*(rZ+.018),accent,.045))
  }}
 }
 return {shapes:a,seats:seatPositions(capacity,kind)}
}
export function venueDesign(v){
 const a=[],add=(...x)=>a.push(...x),g=mix(v.ground,0x22364f,.40),p=mix(v.ground,0x142945,.17),t=v.trim;
 add(poly([[-10.8,-5.6],[-10.35,-6.02],[11.35,-6.02],[11.8,-5.6],[11.8,5.6],[11.35,6.02],[-10.35,6.02],[-10.8,5.6]],-.31,.31,g),box(-3.45,.016,0,13.2,.04,10.5,p),box(7.40,.018,0,7.5,.04,11.2,(v.kind==='ferry'||v.kind==='watertaxi')?0x397f9a:v.kind==='safari'?0xa69069:v.kind==='chairlift'?0xadc7d6:v.kind==='balloon'?0x547d67:0x43586e),box(3.55,.035,0,1.45,.07,11.2,mix(p,white,.18)));
 // Waiting area grid and boarding zone markings.
 for(let x=-9.6;x<3;x+=1.4)add(line(x,.053,-5.12,x,.053,5.12,mix(p,white,.16),.018));
 for(let z=-5.1;z<=5.2;z+=1.40)add(line(-9.7,.053,z,3.07,.053,z,mix(p,white,.16),.018));
 add(line(3.12,.077,-5.25,3.12,.077,5.25,t,.06),line(4.2,.077,-5.25,4.2,.077,5.25,t,.06));
 for(let k=0;k<4;k++){const z=-4.1+k*2.75;add(line(3.23,.085,z-.2,3.84,.085,z,t,.04),line(3.84,.085,z,3.23,.085,z+.2,t,.04))}
 // Low railing and overhead signs establish an actual venue without hiding people.
 for(let x=-10;x<=2.75;x+=1.25){add(box(x,.40,-5.38,.085,.76,.085,metal),box(x,.40,5.38,.085,.76,.085,metal))}
 add(box(-3.6,.65,-5.38,12.85,.08,.08,metal),box(-3.6,.65,5.38,12.85,.08,.08,metal));
 for(const z of [-4.1,4.1]){add(box(3.72,.92,z,.14,1.8,.14,charcoal),box(3.72,1.81,z,.85,.22,.12,t))}
 add(box(-10.18,.74,-.25,.13,1.45,3.7,0x587385),box(-10.15,1.47,-.25,.45,.15,3.95,t));
 for(const z of [-4.4,4.4])add(box(-10.0,.42,z,.65,.50,1.15,mix(p,0x24334c,.24)),box(-10,.78,z,.78,.14,1.22,0x94b097));
 if(v.kind==='tram'){
  for(let z=-5.4;z<5.6;z+=.65){add(box(7.48,.064,z,2.96,.07,.18,0x74818b),box(5.25,.062,z,.09,.03,.38,t),box(10.22,.062,z,.09,.03,.38,white))}
  for(const x of [6.30,8.66])add(box(x,.105,0,.10,.09,11.18,metal));
  for(const z of [-5.15,5.15]){add(box(9.85,1.29,z,.20,2.58,.20,metal),box(8.67,2.54,z,2.50,.11,.10,metal),box(7.48,2.56,z,.12,.13,.13,charcoal))}
  add(line(7.48,2.55,-5.35,7.48,2.55,5.35,charcoal,.045),box(5.0,.08,0,.33,.12,10.5,0x82939a))
 }else if(v.kind==='monorail'){
  for(const z of [-4.75,-2.40,0,2.40,4.75])add(box(7.45,.27,z,.46,.55,.53,0x597083),box(7.45,.52,z,.79,.17,.75,metal));
  add(box(7.45,.64,0,.70,.22,11.15,0x8b9daa),box(7.45,.77,0,.51,.05,11.17,charcoal));
  add(box(4.94,.13,0,1.02,.24,8.85,0x95aabc),box(5.44,.20,0,.06,.03,8.75,t));
  for(let z=-4.3;z<4.4;z+=1.43)add(box(4.87,.35,z,.12,.44,.12,metal),sphere(4.87,.59,z,.09,.08,.09,0x92ebe8));
  add(box(5.0,.065,-4.70,1.12,.12,.56,0xaebcc5),box(5.0,.125,-4.28,1.12,.24,.28,0xaebcc5))
 }else if(v.kind==='helicopter'){
  add(box(7.46,.044,0,5.45,.05,5.64,0x47596b));
  for(let i=0;i<32;i++){let a=i*TAU/32,b=(i+1)*TAU/32;add(line(7.46+Math.cos(a)*2.53,.085,Math.sin(a)*2.53,7.46+Math.cos(b)*2.53,.085,Math.sin(b)*2.53,white,.07))}
  for(const x of [6.88,8.04])add(box(x,.084,0,.19,.035,1.64,white));add(box(7.46,.084,0,1.26,.035,.19,white));
  for(let i=0;i<8;i++){const a=i*TAU/8;add(cyl(7.46+Math.cos(a)*2.76,.13,Math.sin(a)*2.76,.105,.22,charcoal),sphere(7.46+Math.cos(a)*2.76,.26,Math.sin(a)*2.76,.095,.065,.095,0x9ae4e7))}
  for(const z of [-4.55,4.55])add(box(10.5,.39,z,.63,.74,.73,0x819baa),box(10.5,.80,z,.68,.13,.78,t))
 }else if(v.kind==='watertaxi'){
  add(box(4.62,.09,0,.88,.14,10.95,0xb59874),box(5.29,.08,-3.62,.66,.14,2.80,0xb59874),box(5.29,.08,3.62,.66,.14,2.80,0xb59874));
  for(let z=-5.25;z<5.5;z+=.42){add(line(4.22,.171,z,5.04,.171,z,0x766953,.03));for(let x=5.8;x<10.9;x+=1.15)add(line(x,.066,z,x+.53,.066,z+.09,0x65b5c5,.03))}
  for(const z of [-3.98,-2.65,2.65,3.98]){add(cyl(5.22,.23,z,.16,.40,charcoal),cyl(5.22,.43,z,.18,.08,metal))}
  add(box(5.06,.095,0,.57,.16,.82,0xc1a37e))
 }else if(v.kind==='funicular'){
  for(let z=-5.4;z<5.5;z+=.54){const y=.12+(z+5.4)*.025;add(box(7.45,y-.10,z,3.12,.20,.56,0x7b8b86),box(7.45,y+.05,z,2.76,.07,.16,0xa88e70))}
  for(const x of [6.29,8.61])add(line(x,.16,-5.5,x,.435,5.5,metal,.105));
  add(line(7.45,.155,-5.5,7.45,.43,5.5,charcoal,.055),box(4.98,.10,0,1.20,.18,6.80,0x9b9b90));for(const z of [-3.15,3.15])add(box(5.15,.37,z,.15,.62,.15,metal),box(5.15,.73,z,.43,.13,.41,t))
 }else if(v.kind==='safari'){
  for(let z=-5.25;z<5.4;z+=1.15){add(box(7.45,.057,z,.10,.035,.57,0xf3e5b0),box(10.67,.07,z,.12,.055,.36,0xd9c68a))}
  for(const z of [-4.85,-2.42,0,2.42,4.85]){add(box(10.85,.37,z,.14,.73,.14,0x9b7851),box(11.01,.55,z,.12,.12,.12,0x82a079))}
  add(box(10.85,.55,0,.105,.11,9.72,0x9b7851),box(10.85,.27,0,.105,.11,9.72,0x9b7851));
  for(const z of [-4.3,4.3]){add(cyl(10.44,.18,z,.28,.26,0x947a52),cyl(10.44,.57,z,.08,.70,0x84644a),sphere(10.44,1.03,z,.43,.30,.40,0x73a978))}
 }else if(v.kind==='chairlift'){
  for(const z of [-5.25,5.25]){add(box(9.62,1.36,z,.25,2.73,.25,metal),box(8.60,2.72,z,2.13,.14,.18,metal),cyl(7.45,2.78,z,.24,.12,charcoal,'x'))}
  add(line(7.45,2.76,-5.45,7.45,2.76,5.45,charcoal,.055),box(5.72,.10,0,2.00,.18,4.92,0xe0e8e9),box(6.72,.205,0,.085,.04,4.80,t));
  for(let z=-2.0;z<2.2;z+=.48)add(box(5.32,.205,z,.50,.035,.05,0x94bbce));
  for(const z of [-3.55,3.55])add(sphere(10.4,.25,z,.55,.26,.83,0xe2eef0))
 }else if(v.kind==='balloon'){
  add(cyl(7.45,.065,0,2.25,.05,0x87a77d),cyl(7.45,.094,0,1.33,.027,0x728d72));
  for(let i=0;i<20;i++){let a=i*TAU/20,b=(i+1)*TAU/20;add(line(7.45+Math.cos(a)*2.12,.12,Math.sin(a)*2.12,7.45+Math.cos(b)*2.12,.12,Math.sin(b)*2.12,white,.055))}
  for(const z of [-4.75,4.75])for(const x of [5.36,10.50]){add(box(x,.42,z,.12,.80,.12,metal),sphere(x,.86,z,.09,.09,.09,t))}
  for(const z of [-4.75,4.75])add(line(5.36,.56,z,10.50,.56,z,t,.05));
  add(box(10.58,1.03,4.35,.09,2.03,.09,metal),box(10.58,1.87,4.61,.06,.36,.52,v.color))
 }else if(v.kind==='train'||v.kind==='ride'){
  for(let z=-5.4;z<5.6;z+=.56)add(box(7.49,.06,z,3.05,.055,.16,0x937a62));
  for(const x of [6.32,8.67])add(box(x,.13,0,.11,.14,11.25,metal));
  if(v.kind==='ride'){for(const x of [4.75,10.3])for(const z of [-4.7,4.7]){add(box(x,1.18,z,.18,2.35,.18,v.color),box(x,2.28,z,.50,.16,.50,t))}}
 }else if(v.kind==='ferry'){
  for(let z=-5.25;z<5.5;z+=.65)for(let x=5.4;x<10.8;x+=1.6)add(line(x,.066,z,x+.64,.066,z+.10,0x71b8c4,.035));
  add(box(4.48,.08,0,.45,.15,11.15,0xa98663));for(let z=-4.9;z<5.2;z+=1.45)add(cyl(4.50,.25,z,.10,.44,charcoal))
 }else if(v.kind==='plane'){
  for(let z=-5;z<5.4;z+=1.25)add(box(7.4,.07,z,.08,.025,.66,white));
  for(const x of [5.15,9.95])add(line(x,.09,-5.4,x,.09,5.4,t,.06));
  for(let z=-4.3;z<=4.3;z+=2.15)add(box(10.8,.32,z,.47,.58,.73,metal),box(10.8,.67,z,.50,.10,.75,t))
 }else if(v.kind==='gondola'){
  for(const z of [-5.2,5.2]){add(box(9.7,1.40,z,.28,2.8,.28,metal),box(8.8,2.80,z,2.1,.15,.24,metal))}
  add(line(7.5,2.83,-5.4,7.5,2.83,5.4,charcoal,.045))
 }else{
  for(let z=-5.25;z<5.5;z+=1.3)add(box(10.7,.062,z,.09,.03,.72,white));
  for(const z of [-4.6,4.6])add(box(10.4,.25,z,.29,.5,.29,t));
 }
 // Sculpted plaza furniture with footprints shared by the navigation model.
 const wood=0xa18162,leaf=0x6aad87,obstacles=venueObstacles(v);
 for(const o of obstacles){
  const {x,z,w,d,type}=o;
  if(type==='bench'){
   const side=z<0?-1:1;add(box(x,.30,z,w,.10,d*.79,wood),box(x,.57,z+side*d*.39,w,.31,.09,wood));
   for(const dx of [-w*.43,w*.43]){add(box(x+dx,.16,z,.12,.30,.49,charcoal),box(x+dx,.45,z,.10,.055,.48,metal))}
   for(let dx=-w*.43;dx<=w*.44;dx+=.24)add(box(x+dx,.357,z,.015,.008,d*.70,mix(wood,charcoal,.35)));
  }else if(type==='fountain'){
   const r=w*.44;add(cyl(x,.10,z,r,.16,metal),cyl(x,.23,z,r*.88,.13,0x8da9b8),cyl(x,.31,z,r*.76,.045,0x51b9d6),cyl(x,.40,z,r*.16,.18,0xdbe5dd),cyl(x,.52,z,r*.27,.09,0xb2d9df));
   for(let i=0;i<6;i++){const a0=i*TAU/6;add({...sphere(x+Math.cos(a0)*r*.23,.63+(i%2)*.06,z+Math.sin(a0)*r*.23,.038,.08,.038,0xc2edf6),water:i})}
  }else if(type==='planter'||type==='pine'){
   add(cyl(x,.18,z,w*.36,.32,0x8799aa),cyl(x,.35,z,w*.35,.05,0x545c50));
   if(type==='pine'){add(cyl(x,.54,z,.08,.36,wood),cone(x,.72,z,w*.32,.45,0x4a936f),cone(x,.96,z,w*.26,.42,0x4caa83),cone(x,1.20,z,w*.20,.38,0x73bc93))}
   else{for(let i=0;i<5;i++){const a0=i*TAU/5;add(sphere(x+Math.cos(a0)*.18,.52+(i%2)*.12,z+Math.sin(a0)*.18,.20,.24,.17, mix(leaf,t,(i%2)*.23)))}}
  }else if(type==='kiosk'||type==='vending'){
   add(box(x,.47,z,w*.80,.90,d*.77,v.color),box(x,.96,z,w*.90,.13,d*.91,t),box(x,1.08,z,w*.71,.13,d*.72,charcoal),box(x+w*.42,.70,z,.06,.28,d*.57,darkGlass),box(x+w*.43,.47,z,.065,.11,.30,metal));
   if(type==='vending')for(let j=0;j<3;j++)for(let k=0;k<3;k++)add(box(x+w*.45,.53+j*.13,z+(k-1)*.18,.025,.085,.13,[0xf1bf59,0x80c5d5,0xe795a7][(j+k)%3]));
   else add(box(x+w*.45,.77,z,.02,.08,d*.40,0xafe6ed),sphere(x+w*.46,.43,z-.19,.038,.038,.038,0xd4fb72));
  }else if(type==='safari-tree'){
   add(cyl(x,.12,z,w*.43,.20,0x977b56),cyl(x,.44,z,.11,.66,0x866444),sphere(x,.86,z,w*.35,.30,d*.31,0x71a66a));
   for(let i=0;i<4;i++){const a0=i*TAU/4;add(sphere(x+Math.cos(a0)*.22,1.02+(i%2)*.10,z+Math.sin(a0)*.20,.28,.28,.27, mix(0x689e67,0xc6de93,(i%2)*.22)))}
  }else if(type==='trough'){
   add(box(x,.18,z,w*.90,.30,d*.87,0x8e9c85),box(x,.33,z,w*.75,.065,d*.64,0x63bac8),box(x,.36,z-d*.40,w*.92,.075,.09,0xaab5a1),box(x,.36,z+d*.40,w*.92,.075,.09,0xaab5a1));
   for(const dx of [-.43,.43])add(box(x+dx,.36,z,.09,.075,d*.82,0xaab5a1))
  }else if(type==='balloon-baskets'){
   for(let i=0;i<3;i++){const dx=(i-1)*.38,ww=.33;add(box(x+dx,.26+(i%2)*.07,z,ww,.49+(i%2)*.14,d*.70,0xb28c60),box(x+dx,.51+(i%2)*.14,z,ww*.92,.06,d*.65,0x725645));for(let q=-1;q<=1;q++)add(box(x+dx,.23+(i%2)*.06,z+q*.1,ww*1.05,.035,.035,0x896a48))}
  }else if(type==='baggage'||type==='luggage'||type==='equipment'){
   add(box(x,.115,z,w*.86,.20,d*.83,0x4a6179),box(x,.236,z,w*.80,.055,d*.78,metal));
   for(let i=0;i<5;i++){const dx=(i%3-1)*w*.23,dz=(Math.floor(i/3)-.5)*d*.35,c=[v.color,0xedb55e,0x678fa4,0xaa8fcf,0xe78b83][i];add(box(x+dx,.36+(i%2)*.03,z+dz,w*.19,.25+(i%2)*.06,d*.27,c),box(x+dx,.52+(i%2)*.04,z+dz,w*.08,.045,.025,charcoal))}
  }
 }
 // Framed edges, illuminated boarding pylons, transit signs, authentic terminal details.
 for(const z of [-5.78,5.78]){add(line(-10.15,-.045,z,11.15,-.045,z,mix(v.color,t,.4),.065));add(box(-3.7,.12,z,13.1,.14,.12,mix(p,white,.12)))}
 for(const z of [-3.65,3.65]){add(box(3.85,.32,z,.22,.60,.22,charcoal),sphere(3.85,.65,z,.11,.10,.11,0xc5f879))}
 add(sign(3.8,1.85,-4.08,1.2,.33,'GATE 01'),sign(-10.18,1.63,.1,2.25,.36,({train:'PLATFORM',plane:'DEPARTURES',ferry:'HARBOUR',ride:'RIDE ENTRY',gondola:'GONDOLAS',shuttle:'SHUTTLES',tram:'TRAM LINE',monorail:'SKYRAIL',helicopter:'HELIPAD',watertaxi:'WATER TAXI',funicular:'HILL RAIL',safari:'PARK TOURS',chairlift:'SKI LIFTS',balloon:'BALLOON RIDES'})[v.id]||'BOARDING'));
 // Theme-specific architecture lives outside the people field, so every head remains inspectable.
 if(v.id==='tram'){
  for(let i=0;i<5;i++){const z=-4.25+i*2.11,hh=1.02+(i%3)*.32;add(box(-10.38,hh/2,z,.66,hh,1.85,i%2?0xa5aba0:v.color),box(-10.02,hh*.62,z,.045,.45,1.49,darkGlass),box(-10.03,hh-.045,z,.75,.11,1.90,t));for(let j=0;j<3;j++)add(box(-9.99,hh*.63,z+(j-1)*.43,.03,.44,.04,metal))}
 }else if(v.id==='monorail'){
  for(let i=0;i<5;i++){const z=-4.30+i*2.12;add(box(-10.36,.58,z,.60,1.14,1.87,0x657c9b),box(-10.02,.69,z,.055,.55,1.69,0x548db9),box(-10.02,.99,z,.68,.09,1.95,t));for(const dz of [-.52,.52])add(box(-9.98,.70,z+dz,.03,.56,.05,white))}
 }else if(v.id==='helicopter'){
  for(let i=0;i<4;i++){const z=-4.05+i*2.69;add(box(-10.36,.57,z,.59,1.16,2.38,0xa7b6b4),box(-10.02,.61,z,.04,.58,2.13,darkGlass),box(-10.02,1.19,z,.75,.10,2.42,v.color));for(const dz of [-.71,.71])add(box(-9.97,.61,z+dz,.035,.58,.07,white))}
  add(box(-10.45,1.72,4.75,.075,3.0,.075,metal),box(-10.45,2.5,5.02,.07,.32,.58,0xd89765))
 }else if(v.id==='watertaxi'){
  for(let i=0;i<5;i++){const z=-4.30+i*2.10;add(box(-10.34,.49,z,.56,.98,1.80,0xc0af8d),box(-10.02,.66,z,.04,.39,1.52,darkGlass),box(-10.31,1.05,z,.71,.14,1.91,v.color));for(const dz of [-.55,.55])add(box(-9.97,.65,z+dz,.04,.39,.05,metal))}
 }else if(v.id==='funicular'){
  for(let i=0;i<5;i++){const z=-4.30+i*2.10,hh=.67+i*.20;add(box(-10.37,hh/2,z,.66,hh,1.89,0x9f997e),box(-10.01,hh*.69,z,.06,.31,1.50,0x5a6974),box(-10.01,hh-.05,z,.72,.13,1.93,0xb88e75));add(cone(-10.48,hh+.30,z,.34,.60,0x7da98b))}
 }else if(v.id==='safari'){
  for(let i=0;i<5;i++){const z=-4.30+i*2.10;add(box(-10.35,.32,z,.58,.62,1.84,0x967e59),box(-10.05,.73,z,.13,.15,1.83,0xbaa16e));for(const dz of [-.62,.62])add(box(-10.08,1.06,z+dz,.09,1.00,.09,0x806748));add(box(-10.34,1.56,z,.76,.12,1.93,mix(v.color,0x648b69,.3)))}
 }else if(v.id==='chairlift'){
  for(let i=0;i<5;i++){const z=-4.30+i*2.1;add(box(-10.40,.18,z,.60,.33,1.75,0xe3edf0),cyl(-10.38,.44,z,.075,.60,0x8b7460),cone(-10.38,.82,z,.42,.61,0x6d9c87),cone(-10.38,1.12,z,.35,.56,0x95bfad),cone(-10.38,1.39,z,.24,.43,0xcee0da))}
 }else if(v.id==='balloon'){
  for(let i=0;i<5;i++){const z=-4.30+i*2.10;add(box(-10.40,.58,z,.57,1.15,1.85,i%2?v.color:t),box(-10.05,.60,z,.06,.45,1.44,darkGlass),box(-10.35,1.17,z,.83,.14,1.96,i%2?t:v.color));for(let j=0;j<3;j++)add(box(-9.94,1.19,z+(j-1)*.51,.05,.15,.25,white))}
 }else if(v.id==='coach'||v.id==='double'||v.id==='shuttle'){
  for(let i=0;i<5;i++){const z=-4.1+i*2.04,hh=.8+(i%3)*.31;add(box(-10.36,hh/2,z,.62,hh,1.82,mix(v.color,0x26364f,.22)),box(-10.0,hh*.65,z,.065,.38,1.43,darkGlass));for(const dz of [-.43,.43])add(box(-9.96,hh*.64,z+dz,.02,.39,.035,metal))}
  if(v.id==='shuttle'){for(let i=0;i<6;i++){const z=-4.7+i*1.86;add(box(-10.45,1.45,z,.09,1.15,.09,charcoal),box(-10.42,1.85,z+.18,.07,.34,.42,i%2?t:v.color))}}
 }else if(v.id==='train'||v.id==='plane'){
  for(let i=0;i<5;i++){const z=-4.3+i*2.1;add(box(-10.32,.63,z,.55,1.26,1.94,mix(v.color,0x344e65,.50)),box(-10.00,.78,z,.035,.56,1.72,darkGlass),box(-9.97,.56,z,.036,.07,1.72,metal),box(-9.97,1.03,z,.037,.05,1.72,white))}
  if(v.id==='plane'){add(box(10.43,.20,4.68,1.28,.30,.88,metal),box(10.43,.42,4.68,.82,.31,.63,0xe7a86f));for(const x of [10.04,10.82])add(cyl(x,.17,4.99,.13,.13,charcoal,'x'))}
 }else if(v.id==='ferry'){
  for(const z of [-4.3,0,4.3]){add(cyl(10.65,.19,z,.15,.30,0xf3b87c),cyl(10.65,.39,z,.10,.10,white),line(10.49,.12,z-.18,10.83,.12,z+.18,0x9bd8e0,.04))}
  for(let i=0;i<7;i++){const z=-5+i*1.55;add(box(-10.30,.56,z,.48,1.10,1.31,0x99a8a4),box(-10.03,.70,z,.04,.42,1.08,darkGlass))}
 }else if(v.id==='ride'){
  for(let i=0;i<6;i++){const z=-4.65+i*1.8;add(box(-10.4,.67,z,.55,1.34,1.57,i%2?v.color:t),box(-10.36,1.43,z,.75,.20,1.53,i%2?t:v.color));for(const dz of [-.51,0,.51])add(sphere(-9.94,1.46,z+dz,.065,.07,.065,0xffe69a))}
 }else{
  for(let i=0;i<5;i++){const z=-4.3+i*2.1;add(box(-10.40,.15,z,.62,.28,1.82,0xc5d8e4),cyl(-10.35,.45,z,.07,.60,wood),cone(-10.35,.79,z,.35,.57,0x5b9880),cone(-10.35,1.14,z,.27,.50,0x83bdab))}
 }
 return a
}
function projector(w,h,zoom,panX,panY,kind='coach'){
 const mobile=w/h<1.12,theta=mobile?Math.PI/2-.10:.15,co=Math.cos(theta),si=Math.sin(theta),e=.77,ye=.64;
 const world=(x,y,z)=>[co*x-si*z,(si*x+co*z)*e-y*ye];
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(const x of [-10.8,11.8])for(const z of [-6.1,6.1])for(const y of [-.3,kind==='balloon'?4.65:kind==='helicopter'?3.25:3.05]){const [u,v]=world(x,y,z);minX=Math.min(minX,u);maxX=Math.max(maxX,u);minY=Math.min(minY,v);maxY=Math.max(maxY,v)}
 const base=Math.max(1,Math.min((w-18)/(maxX-minX),(h-18)/(maxY-minY))),scale=base*zoom,cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 return {project:(x,y,z)=>{const [u,v]=world(x,y,z);return [w/2+(u-cx)*scale+panX,h/2+(v-cy)*scale+panY]},depth:(x,y,z)=>si*x+co*z+y*.15,scale,base,cx,cy,theta,e,ye}
}
function routeZ(state,outcome){
 const x=clamp(Math.abs(state.vehicleX-7.5)/3.7,0,1),ease=x*x*(3-2*x),travel=outcome?.guess>35?Math.min(2.1,44/outcome.guess):5.55;
 return state.phase==='arriving'?-ease*travel:state.phase==='departing'?ease*travel:0
}
function vehicleLift(kind,state,outcome){
 const motion=outcome&&!state.finished?clamp(Math.abs(state.vehicleX-7.5)/3.7,0,1)*Math.min(1,36/Math.max(1,outcome.guess)):0;
 if(kind==='helicopter')return motion*1.13;
 if(kind==='balloon')return motion*1.52;
 if(kind==='funicular')return .15+routeZ(state,outcome)*.025;
 return 0
}
function rotorPoints(d,clock){
 const a=clock*.011,co=Math.cos(a),si=Math.sin(a),z0=d.rotorZ||0;
 const spin=p=>[p[0]*co+(p[2]-z0)*si,p[1],-p[0]*si+(p[2]-z0)*co+z0];return{a:spin(d.a),b:spin(d.b)}
}
function vehicleShape(d,open,lift,clock){
 if(d.kind==='line'){const q=d.rotor?rotorPoints(d,clock):d;return{...d,a:[q.a[0],q.a[1]+lift,q.a[2]],b:[q.b[0],q.b[1]+lift,q.b[2]]}}
 return {...d,y:d.y+lift,z:d.z===undefined?undefined:d.z+(d.door||0)*open*.43}
}

function vehicleVisible(round,outcome,state){return !outcome||outcome.guess>0}
function doorsOpen(state,outcome,time){if(!outcome)return .20;if(!outcome.guess||state.finished)return 0;const slot=outcome.duration/outcome.guess,f=(time-(state.active-1)*slot)/slot;return clamp((f-.16)/.11,0,1)*clamp((.88-f)/.10,0,1)}
function canvasView(canvas){
 const mainCtx=canvas.getContext('2d');if(!mainCtx)throw Error('Canvas unavailable');let ctx=mainCtx;const backdrop=document.createElement('canvas'),bgCtx=backdrop.getContext('2d');
 let round=null,venue=[],vehicle=null,w=0,h=0,dpr=1,last=0,backKey='';
 function resize(){const ww=Math.max(1,canvas.clientWidth),hh=Math.max(1,canvas.clientHeight);if(ww===w&&hh===h)return;w=ww;h=hh;dpr=Math.min(devicePixelRatio||1,1.65);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 function setup(r){round=r;venue=venueDesign(r.venue);vehicle=vehicleDesign(r.venue,r.capacity);backKey='';resize()}
 function polygon(pts,fill,stroke=null){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.55;ctx.stroke()}}
 function drawBox(d,p,offX=0,offZ=0){
  const {x,y,z,w,h,d:dd,c}=d,X=x+offX,Z=z+offZ;
  const bottom=[[-w/2,-dd/2],[w/2,-dd/2],[w/2,dd/2],[-w/2,dd/2]];
  prism(bottom.map(([u,v])=>[X+u,Z+v]),y-h/2,h,c,p)
 }
 function prism(points,y,h,c,p){
  const low=points.map(([x,z])=>p.project(x,y,z)),high=points.map(([x,z])=>p.project(x,y+h,z));
  const edges=points.map((q,i)=>({i,j:(i+1)%points.length,d:(p.depth(...[q[0],y,q[1]])+p.depth(...[points[(i+1)%points.length][0],y,points[(i+1)%points.length][1]]))/2})).sort((a,b)=>a.d-b.d);
  for(const e of edges)polygon([low[e.i],low[e.j],high[e.j],high[e.i]],color(mix(c,e.i%2?0x233044:0x111c31,e.i%2?.19:.32)));
  polygon(high,color(mix(c,0xffffff,.10)),color(mix(c,0x172335,.20)))
 }
 function drawShape(d,p,ox=0,oz=0,clock=0){
  if(d.kind==='box')drawBox(d,p,ox,oz);
  else if(d.kind==='poly')prism(d.points.map(([x,z])=>[x+ox,z+oz]),d.y,d.h,d.c,p);
  else if(d.kind==='sphere'){
   const y=d.y+(d.water!==undefined?Math.sin(clock*.004+d.water)*.085:0),at=p.project(d.x+ox,y,d.z+oz),rx=Math.max(.7,d.rx*p.scale),ry=Math.max(.7,(d.ry*p.ye+d.rz*p.e*.42)*p.scale);
   ctx.beginPath();ctx.ellipse(at[0],at[1],rx,ry,0,0,TAU);ctx.fillStyle=color(mix(d.c,charcoal,.14));ctx.fill();ctx.beginPath();ctx.ellipse(at[0]-rx*.18,at[1]-ry*.22,rx*.72,ry*.70,0,0,TAU);ctx.fillStyle=color(mix(d.c,white,.14));ctx.fill()
  }else if(d.kind==='cone'){
   const pts=Array.from({length:10},(_,i)=>{const a=i*TAU/10;return[d.x+ox+Math.cos(a)*d.r,d.z+oz+Math.sin(a)*d.r]}),base=pts.map(([x,z])=>p.project(x,d.y-d.h/2,z)),tip=p.project(d.x+ox,d.y+d.h/2,d.z+oz);
   const edges=pts.map((q,i)=>({i,j:(i+1)%pts.length,dep:p.depth(q[0],d.y,q[1])})).sort((a,b)=>a.dep-b.dep);for(const q of edges)polygon([base[q.i],base[q.j],tip],color(mix(d.c,q.i%2?white:charcoal,.15)))
  }else if(d.kind==='cyl'){
   const at=p.project(d.x+ox,d.y,d.z+oz),r=d.r*p.scale;
   if(d.axis==='x'||d.axis==='z'){ctx.beginPath();ctx.ellipse(at[0],at[1],Math.max(1,r*(d.axis==='x'?.58:.86)),r*.82,0,0,TAU);ctx.fillStyle=color(d.c);ctx.fill()}
   else{const pts=Array.from({length:14},(_,i)=>{const a=i*TAU/14;return[d.x+ox+Math.cos(a)*d.r,d.z+oz+Math.sin(a)*d.r]});prism(pts,d.y-d.h/2,d.h,d.c,p)}
  }else if(d.kind==='line'){
   const a=p.project(d.a[0]+ox,d.a[1],d.a[2]+oz),b=p.project(d.b[0]+ox,d.b[1],d.b[2]+oz);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color(d.c);ctx.lineWidth=Math.max(.65,d.width*p.scale);ctx.stroke()
  }else if(d.kind==='sign'){
   const at=p.project(d.x+ox,d.y,d.z+oz),ww=Math.max(13,d.w*p.scale),hh=Math.max(6,d.h*p.scale);
   ctx.fillStyle=color(d.c);ctx.strokeStyle='#8be7f7';ctx.lineWidth=.7;ctx.beginPath();ctx.roundRect(at[0]-ww/2,at[1]-hh/2,ww,hh,Math.max(1,hh*.16));ctx.fill();ctx.stroke();ctx.fillStyle='#eef7ff';ctx.font='850 '+Math.max(4.5,hh*.62)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(d.text,at[0],at[1],ww*.92)
  }
 }
 function oval(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,Math.max(.55,rx),Math.max(.55,ry),0,0,TAU);ctx.fillStyle=color(c);ctx.fill()}
 function person(p,where,proj,clock){
  const s=p.height*proj.scale,b=where.bob,elev=where.elevation||0,seat=where.seated,dirX=Math.sin(where.angle),dirZ=Math.cos(where.angle),base=proj.project(where.x,.055,where.z);
  const body=proj.project(where.x,elev+(seat?.16:.29)*p.height+b,where.z),head=proj.project(where.x,elev+(seat?.37:.53)*p.height+b,where.z);
  if(!seat)oval(base[0],base[1]+.4,.14*s,.075*s,0x3b5061);
  const stride=where.walking?Math.sin(clock*.012+p.phase)*.082:0;
  ctx.strokeStyle=color(p.pants);ctx.lineWidth=Math.max(1,.062*s);
  for(const side of [-1,1]){
   const ox=Math.cos(where.angle)*side*.055*p.height,oz=-Math.sin(where.angle)*side*.055*p.height,d=seat?.13:side*stride;
   const foot=proj.project(where.x+ox+dirX*d,seat?Math.max(.11,elev-.18):.075,where.z+oz+dirZ*d);
   ctx.beginPath();ctx.moveTo(body[0]+side*.045*s,body[1]+.07*s);ctx.lineTo(foot[0],foot[1]);ctx.stroke();oval(foot[0],foot[1],.045*s,.025*s,charcoal)
  }
  oval(body[0],body[1],.12*s,.146*s,mix(p.shirt,charcoal,.12));oval(body[0]-.027*s,body[1]-.022*s,.095*s,.115*s,p.shirt);
  ctx.lineWidth=Math.max(.75,.048*s);ctx.strokeStyle=color(p.shirt);
  for(const side of [-1,1]){const hand=proj.project(where.x+side*Math.cos(where.angle)*.13*p.height-dirX*stride*side,elev+(seat?.14:.22)*p.height+b,where.z-side*Math.sin(where.angle)*.13*p.height-dirZ*stride*side);ctx.beginPath();ctx.moveTo(body[0]+side*.075*s,body[1]-.045*s);ctx.lineTo(...hand);ctx.stroke();oval(hand[0],hand[1],.032*s,.036*s,p.skin)}
  if(p.accessory)oval(body[0]+.10*s,body[1]+.02*s,.059*s,.094*s,mix(p.shirt,charcoal,.42));
  oval(head[0],head[1],.088*s,.094*s,p.skin);oval(head[0]-.017*s,head[1]-.025*s,.075*s,.045*s,p.hair);
  if(p.hat){oval(head[0],head[1]-.048*s,.098*s,.046*s,mix(p.shirt,white,.12));oval(head[0]+.035*s,head[1]-.019*s,.09*s,.022*s,mix(p.shirt,white,.05))}
 }
 function draw(time,outcome,idle,zoom,panX,panY){
  if(!round)return;resize();const stamp=performance.now();if(stamp-last<(round.count>420?39:32))return;last=stamp;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const p=projector(w,h,zoom,panX,panY,round.venue.kind),state=boardingState(round,outcome,time);
  // Reuse the static venue image until camera changes; only people, water
  // and transport render every frame, even on a low-power classroom laptop.
  const signature=[w,h,dpr,zoom,panX,panY].join(':');
  if(signature!==backKey&&bgCtx){
   backdrop.width=canvas.width;backdrop.height=canvas.height;ctx=bgCtx;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   venue.slice(0,4).forEach(q=>drawShape(q,p));venue.slice(4).filter(q=>q.kind==='line'||(q.kind==='box'&&q.y<.18)).forEach(q=>drawShape(q,p));
   venue.slice(4).filter(q=>q.water===undefined&&q.kind!=='line'&&!(q.kind==='box'&&q.y<.18)).sort((a,b)=>p.depth(a.x,a.y,a.z)-p.depth(b.x,b.y,b.z)).forEach(q=>drawShape(q,p,0,0,idle));
   ctx=mainCtx;backKey=signature;
  }
  if(bgCtx)ctx.drawImage(backdrop,0,0,w,h);else venue.forEach(q=>drawShape(q,p,0,0,idle));
  for(const q of venue)if(q.water!==undefined)drawShape(q,p,0,0,idle);
  if(vehicleVisible(round,outcome,state)){
   const oz=outcome?routeZ(state,outcome):0,ox=7.45,open=doorsOpen(state,outcome,time),lift=vehicleLift(round.venue.kind,state,outcome);
   const shadow=p.project(ox,.055,oz);ctx.globalAlpha=.25;oval(shadow[0],shadow[1],(round.venue.kind==='plane'?2.5:1.43)*p.scale,2.45*p.scale*p.e,0x122334);ctx.globalAlpha=1;
   if(open>.05&&(round.venue.kind==='ferry'||round.venue.kind==='watertaxi'))drawShape(box(5.64,.10,oz,2.3,.11,.72,0x9eafbb),p);
   const solid=vehicle.shapes.filter(q=>q.kind!=='line').sort((a,b)=>{const A=a.kind==='poly'?[0,a.y,0]:[a.x,a.y,a.z],B=b.kind==='poly'?[0,b.y,0]:[b.x,b.y,b.z];return p.depth(...A)-p.depth(...B)});
   for(const q of solid)drawShape(vehicleShape(q,open,lift,idle),p,ox,oz,idle);
   for(const q of vehicle.shapes)if(q.kind==='line')drawShape(vehicleShape(q,open,lift,idle),p,ox,oz,idle);
   for(const [i,s] of vehicle.seats.entries()){
    const at=p.project(ox+s.x,s.y+lift,oz+s.z),r=Math.max(.7,s.r*p.scale);ctx.fillStyle='#294460';ctx.fillRect(at[0]-r,at[1]-r*.80,r*2,r*1.6);ctx.strokeStyle='#87a6b9';ctx.lineWidth=.5;ctx.strokeRect(at[0]-r,at[1]-r*.80,r*2,r*1.6);if(i<state.loaded)oval(at[0],at[1],r*.83,r*.78,lime)
   }
  }
  const people=round.people.map(p0=>({p:p0,at:personPosition(round,p0,outcome,time,idle)})).filter(x=>x.at.visible).sort((a,b)=>p.depth(a.at.x,0,a.at.z)-p.depth(b.at.x,0,b.at.z));
  for(const q of people)person(q.p,q.at,p,idle);
 }
 return{fallback:true,setup,draw,dispose(){}}
}
function threeView(T,canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.07;renderer.setClearColor(0,0);renderer.debug.onShaderError=()=>{throw Error('WebGL shader error')};
 let scene=null,round=null,groups=null,parts=null,seats=null,seatLast=-1,cache=new Map(),mats=new Map(),extras=[],w=0,h=0,camera=new T.OrthographicCamera(-10,10,10,-10,.1,150),last=0;
 const obj=new T.Object3D(),tmpColor=new T.Color();
 function material(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.67,metalness:.05}));return mats.get(c)}
 function geometry(key,make){if(!cache.has(key))cache.set(key,make());return cache.get(key)}
 const baseBox=()=>geometry('box',()=>new T.BoxGeometry(1,1,1));
 const sphere=()=>geometry('sphere',()=>new T.SphereGeometry(1,8,6));
 const cylinder=()=>geometry('cylinder',()=>new T.CylinderGeometry(1,1,1,10));const coneGeo=()=>geometry('cone',()=>new T.ConeGeometry(1,1,10));const circle=()=>geometry('circle',()=>new T.CircleGeometry(1,12));
 function mesh(g,geo,c,x,y,z){const m=new T.Mesh(geo,material(c));m.position.set(x,y,z);g.add(m);return m}
 function buildShape(g,d){
  let m=null;
  if(d.kind==='box'){m=mesh(g,baseBox(),d.c,d.x,d.y,d.z);m.scale.set(d.w,d.h,d.d)}
  else if(d.kind==='sphere'){m=mesh(g,sphere(),d.c,d.x,d.y,d.z);m.scale.set(d.rx,d.ry,d.rz)}
  else if(d.kind==='cone'){m=mesh(g,coneGeo(),d.c,d.x,d.y,d.z);m.scale.set(d.r,d.h,d.r)}
  else if(d.kind==='cyl'){m=mesh(g,cylinder(),d.c,d.x,d.y,d.z);m.scale.set(d.r,d.h,d.r);if(d.axis==='x')m.rotation.z=Math.PI/2;else if(d.axis==='z')m.rotation.x=Math.PI/2}
  else if(d.kind==='poly'){const shape=new T.Shape();d.points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:d.h,bevelEnabled:false});cache.set('poly'+cache.size,geo);m=mesh(g,geo,d.c,0,d.y,0);m.rotation.x=-Math.PI/2}
  else if(d.kind==='line'){const a=new T.Vector3(...d.a),b=new T.Vector3(...d.b),delta=b.clone().sub(a),mid=a.add(b).multiplyScalar(.5);m=mesh(g,cylinder(),d.c,mid.x,mid.y,mid.z);m.scale.set(d.width/2,delta.length(),d.width/2);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())}
  else if(d.kind==='sign'){
   const cv=document.createElement('canvas');cv.width=320;cv.height=84;const ctx=cv.getContext('2d');ctx.fillStyle=color(d.c);ctx.strokeStyle='#9feaff';ctx.lineWidth=5;ctx.beginPath();ctx.roundRect(3,3,314,78,10);ctx.fill();ctx.stroke();ctx.font='900 45px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f4f9ff';ctx.fillText(d.text,160,43,300);
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const mat=new T.SpriteMaterial({map:tex,transparent:true});extras.push(mat,tex);m=new T.Sprite(mat);m.position.set(d.x,d.y,d.z);m.scale.set(d.w,d.h,1);g.add(m)
  }return m
 }
 function destroy(){for(const g of cache.values())g.dispose();for(const m of mats.values())m.dispose();for(const e of extras)e.dispose();extras=[];cache.clear();mats.clear();scene=null;parts=null;seats=null;groups=null;seatLast=-1}
 function inst(g,geo,n,mat=material(0xffffff)){const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(m);return m}
 function setup(r){
  destroy();round=r;scene=new T.Scene();scene.add(new T.HemisphereLight(0xeaf7ff,0x425774,2.2));const l=new T.DirectionalLight(0xffefd8,2.4);l.position.set(-7,18,10);scene.add(l);const fill=new T.DirectionalLight(0xb9d5ff,.7);fill.position.set(10,8,-7);scene.add(fill);
  const env=new T.Group();scene.add(env);const waters=[],doors=[],rotors=[];venueDesign(r.venue).forEach(d=>{const m=buildShape(env,d);if(d.water!==undefined&&m)waters.push({m,d})});
  const vehicle=new T.Group();scene.add(vehicle);const design=vehicleDesign(r.venue,r.capacity);design.shapes.forEach(d=>{const m=buildShape(vehicle,d);if(d.door&&m)doors.push({m,d});if(d.rotor&&m)rotors.push({m,d})});
  const shadowMat=new T.MeshBasicMaterial({color:0x14263a,transparent:true,opacity:.23,depthWrite:false});extras.push(shadowMat);const shadow=new T.Mesh(circle(),shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.067,0);shadow.scale.set(r.venue.kind==='plane'?2.60:1.48,3.23,1);vehicle.add(shadow);
  const seatBase=inst(vehicle,baseBox(),r.capacity,material(0x495e78));design.seats.forEach((s,i)=>{obj.position.set(s.x,s.y-.04,s.z);obj.rotation.set(0,0,0);obj.scale.set(s.r*1.67,.055,s.r*1.63);obj.updateMatrix();seatBase.setMatrixAt(i,obj.matrix)});seatBase.instanceMatrix.needsUpdate=true;
  seats=inst(vehicle,sphere(),r.capacity);design.seats.forEach((s,i)=>{obj.position.set(s.x,s.y,s.z);obj.rotation.set(0,0,0);obj.scale.set(s.r,s.r*.72,s.r);obj.updateMatrix();seats.setMatrixAt(i,obj.matrix);seats.setColorAt(i,tmpColor.setHex(0x263b52))});seats.instanceMatrix.needsUpdate=true;seats.instanceColor.needsUpdate=true;
  const people=new T.Group();scene.add(people);const shadowPeople=new T.MeshBasicMaterial({color:0x26384a,transparent:true,opacity:.20,depthWrite:false});extras.push(shadowPeople);parts={shadows:inst(people,circle(),r.count,shadowPeople),torso:inst(people,cylinder(),r.count),head:inst(people,sphere(),r.count),hair:inst(people,sphere(),r.count),hat:inst(people,cylinder(),r.count),legs:inst(people,baseBox(),r.count*2),arms:inst(people,cylinder(),r.count*2),bags:inst(people,baseBox(),r.count)};
  r.people.forEach((p,i)=>{parts.torso.setColorAt(i,tmpColor.setHex(p.shirt));parts.head.setColorAt(i,tmpColor.setHex(p.skin));parts.hair.setColorAt(i,tmpColor.setHex(p.hair));parts.legs.setColorAt(i*2,tmpColor.setHex(p.pants));parts.legs.setColorAt(i*2+1,tmpColor.setHex(p.pants));parts.bags.setColorAt(i,tmpColor.setHex(mix(p.shirt,charcoal,.45)));parts.hat.setColorAt(i,tmpColor.setHex(mix(p.shirt,white,.17)));for(let j=0;j<2;j++)parts.arms.setColorAt(i*2+j,tmpColor.setHex(p.shirt))});
  Object.values(parts).forEach(x=>{if(x.instanceColor)x.instanceColor.needsUpdate=true});groups={vehicle,design,doors,waters,rotors};resize()
 }
 function resize(){const ww=Math.max(1,canvas.clientWidth),hh=Math.max(1,canvas.clientHeight);if(ww===w&&hh===h)return;w=ww;h=hh;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setSize(w,h,false)}
 function set(mesh,i,x,y,z,sx,sy,sz,angle=0,rx=0,rz=0){obj.position.set(x,y,z);obj.rotation.set(rx,angle,rz);obj.scale.set(sx,sy,sz);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix)}
 function draw(time,outcome,idle,zoom,panX,panY,force=false){
  if(!scene)return;resize();const stamp=performance.now();if(!force&&stamp-last<30)return;last=stamp;
  const p=projector(w,h,zoom,panX,panY,round.venue.kind),s=boardingState(round,outcome,time),theta=p.theta;
  // Orthographic top-down camera matches the Canvas camera's orientation.
  const elev=Math.asin(p.e),dist=32;camera.position.set(Math.sin(theta)*Math.cos(elev)*dist,Math.sin(elev)*dist,Math.cos(theta)*Math.cos(elev)*dist);camera.lookAt(0,0,0);
  const vW=w/p.scale,vH=h/p.scale;const cx=p.cx-panX/p.scale,cy=-p.cy+panY/p.scale;
  camera.left=cx-vW/2;camera.right=cx+vW/2;camera.bottom=cy-vH/2;camera.top=cy+vH/2;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  groups.vehicle.visible=vehicleVisible(round,outcome,s);groups.vehicle.position.set(7.45,vehicleLift(round.venue.kind,s,outcome),outcome?routeZ(s,outcome):0);
  const open=doorsOpen(s,outcome,time);for(const {m,d} of groups.doors)m.position.z=d.z+d.door*open*.43;for(const {m,d} of groups.waters)m.position.y=d.y+Math.sin(idle*.004+d.water)*.085;for(const {m,d} of groups.rotors){const q=rotorPoints(d,idle),a=new T.Vector3(...q.a),b=new T.Vector3(...q.b),delta=b.clone().sub(a);m.position.copy(a.add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())}
  if(s.loaded!==seatLast){seatLast=s.loaded;for(let i=0;i<round.capacity;i++)seats.setColorAt(i,tmpColor.setHex(i<s.loaded?lime:0x263b52));seats.instanceColor.needsUpdate=true}
  for(const q of round.people){
   const v=personPosition(round,q,outcome,time,idle),a=q.height,vis=v.visible?1:0,b=v.bob,e=v.elevation||0,seat=v.seated;
   const x=v.x,z=v.z,i=q.id,k=v.angle,step=v.walking?Math.sin(idle*.012+q.phase)*.070:0,co=Math.cos(k),si=Math.sin(k);
   set(parts.shadows,i,x,.057,z,.142*a*vis*(seat?0:1),.092*a*vis*(seat?0:1),1,0,-Math.PI/2);
   set(parts.torso,i,x,e+(seat?.17:.29)*a+b,z,.111*a*vis,.24*a*vis,.106*a*vis,k);
   set(parts.head,i,x,e+(seat?.39:.54)*a+b,z,.087*a*vis,.096*a*vis,.087*a*vis);
   set(parts.hair,i,x,e+(seat?.44:.59)*a+b,z,.079*a*vis,.046*a*vis,.079*a*vis);
   const hat=vis*(q.hat?1:0);set(parts.hat,i,x,e+(seat?.465:.615)*a+b,z,.105*a*hat,.045*a*hat,.105*a*hat,k);
   for(let side=0;side<2;side++){const sign=side?1:-1,d=sign*.057*a,forward=seat?.12:sign*step;
    set(parts.legs,i*2+side,x+co*d+si*forward,e+(seat?.005:.127*a)+b,z-si*d+co*forward,.061*a*vis,(seat?.14:.23)*a*vis,.079*a*vis,k,seat?Math.PI/2:sign*step*4);
    const armD=sign*.131*a;set(parts.arms,i*2+side,x+co*armD-si*forward*.5,e+(seat?.17:.31)*a+b,z-si*armD-co*forward*.5,.037*a*vis,.19*a*vis,.037*a*vis,k,seat?.65:-sign*step*5,sign*.19)
   }
   const bag=vis*(q.accessory?1:0);set(parts.bags,i,x-si*.105*a,e+(seat?.17:.29)*a+b,z-co*.105*a,.115*a*bag,.17*a*bag,.085*a*bag,k)
  }
  for(const part of Object.values(parts))part.instanceMatrix.needsUpdate=true;
  renderer.render(scene,camera)
 }
 return{fallback:false,setup,draw,dispose(){destroy();renderer.dispose()}}
}
export function makeBoardView(original){
 let canvas=original,active=canvasView(canvas),round=null,outcome=null,time=0,idle=0,disposed=false,zoom=1,panX=0,panY=0,attempted=false,upgradeTimer=0;
 function status(){const note=document.getElementById('renderer-note');if(note)note.hidden=!active.fallback;const level=document.getElementById('zoom-level');if(level)level.textContent=Math.round(zoom*100)+'%'}
 function fallback(error){if(disposed||active.fallback)return;console.warn('Board It compatibility visuals',error);const old=canvas,next=old.cloneNode(false);try{active.dispose()}catch{}old.replaceWith(next);canvas=next;active=canvasView(next);if(round)active.setup(round);active.draw(time,outcome,idle,zoom,panX,panY);status()}
 function promote(T){
  if(disposed||!active.fallback||!round)return;
  const old=canvas,oldView=active,nextCanvas=old.cloneNode(false);let next=null;
  try{nextCanvas.style.visibility='hidden';old.parentElement.append(nextCanvas);next=threeView(T,nextCanvas);next.setup(round);next.draw(time,outcome,idle,zoom,panX,panY,true);old.remove();nextCanvas.style.visibility='';canvas=nextCanvas;active=next;oldView.dispose();status();nextCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('WebGL context lost')},{once:true})}
  catch(error){try{next?.dispose()}catch{}if(nextCanvas.parentNode)nextCanvas.remove();if(!old.parentNode)throw error;canvas=old;active=oldView;console.warn('Board It using compatibility visuals',error);status()}
 }
 function setup(r){round=r;outcome=null;time=idle=0;zoom=1;panX=panY=0;try{active.setup(r)}catch(error){if(active.fallback)throw error;fallback(error)}status()}
 function draw(t,o,clock){time=t;outcome=o;idle=clock;try{active.draw(t,o,clock,zoom,panX,panY)}catch(error){if(active.fallback)throw error;fallback(error)}
  if(!attempted&&active.fallback&&round&&new URLSearchParams(location.search).get('renderer')!=='canvas'){attempted=true;upgradeTimer=setTimeout(()=>import('./vendor/three.module.min.js').then(promote).catch(error=>console.warn('Board It WebGL unavailable',error)),250)}
 }
 function zoomBy(f){zoom=clamp(zoom*f,1,2.5);panX=clamp(panX,-canvas.clientWidth*(zoom-1)/2,canvas.clientWidth*(zoom-1)/2);panY=clamp(panY,-canvas.clientHeight*(zoom-1)/2,canvas.clientHeight*(zoom-1)/2);status()}
 function pan(dx,dy){panX=clamp(panX+dx,-canvas.clientWidth*(zoom-1)/2,canvas.clientWidth*(zoom-1)/2);panY=clamp(panY+dy,-canvas.clientHeight*(zoom-1)/2,canvas.clientHeight*(zoom-1)/2)}
 return{setup,draw,zoomBy,pan,reset(){zoom=1;panX=panY=0;status()},get fallback(){return active.fallback},get zoom(){return zoom},dispose(){disposed=true;clearTimeout(upgradeTimer);active.dispose()}}
}
