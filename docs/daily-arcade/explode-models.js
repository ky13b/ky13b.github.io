// New original models. Every named shape is exactly one countable component.
export function makeExtraModels(collection,C,integer){
 const PI=Math.PI,X=[0,0,PI/2],Z=[PI/2,0,0],B=0x87573c,W=0xe6bc82,O=0xf09c39,G=0x6d9f5a,D=0x405347,T=0x9d5d4e,IV=0xffecd0,R=0xd85350,Y=0xffd34c,GL=0x79d9e9;
 const pick=(r,a)=>a[integer(r,0,a.length-1)],body=(r)=>pick(r,[C.blue,C.teal,C.red,C.purple,C.gold]);
 const finish=(b,name,caption)=>({name,caption,parts:b.parts});
 function duck(r){
  const b=collection(),{sphere}=b;const hue=pick(r,[Y,C.gold,0xfce669]);
  sphere('Body shell',[.72,.49,.56],[0,0,0],hue);sphere('Head',[.42,.45,.40],[.48,.48,0],hue);
  sphere('Upper bill',[.36,.105,.235],[.91,.43,0],O);sphere('Lower bill',[.30,.075,.21],[.87,.28,0],O);
  for(const z of [-1,1]){sphere('Eye',[.07,.075,.065],[.63,.62,z*.31],C.black);sphere('Wing',[.42,.29,.095],[-.10,.01,z*.51],0xf4b746,[0,0,-.16]);sphere('Webbed foot',[.30,.085,.20],[.20,-.46,z*.24],O)}
  return finish(b,'Rubber duck','A little yellow bath toy with wings, eyes and webbed feet.');
 }
 function penguin(r){
  const b=collection(),{sphere,cone}=b;
  sphere('Body',[.59,.77,.43],[0,0,0],C.black);sphere('White belly',[.45,.58,.16],[0,-.09,.34],IV);
  sphere('Head',[.44,.43,.39],[0,.76,0],C.black);
  for(const s of [-1,1]){sphere('Face patch',[.22,.25,.13],[s*.17,.78,.30],IV);sphere('Eye',[.047,.055,.042],[s*.18,.85,.43],C.black);sphere('Flipper',[.15,.50,.12],[s*.55,-.05,.01],C.black,[0,0,s*.36]);sphere('Foot',[.25,.10,.30],[s*.22,-.72,.12],O)}
  cone('Beak',[.13,.30],[0,.65,.49],O,Z);sphere('Tail',[.23,.15,.22],[0,-.52,-.39],C.black);
  return finish(b,'Penguin','A waddling penguin with contrasting plumage and flippers.');
 }
 function planter(r){
  const b=collection(),{cyl,sphere,torus}=b;const n=integer(r,3,5);
  cyl('Ceramic pot',[.60,.67],[0,-.60,0],T);torus('Pot rim',[.60,.08],[0,-.25,0],B,X.map((v,i)=>i===0?PI/2:0));cyl('Soil',[.52,.09],[0,-.21,0],B);
  sphere('Main cactus stem',[.27,.79,.27],[0,.52,0],G);
  for(const s of [-1,1]){sphere('Cactus arm lower',[.33,.15,.16],[s*.25,.27,0],G);sphere('Cactus arm upper',[.14,.43,.14],[s*.53,.57,0],G)}
  for(let i=0;i<n;i++){const a=i*2*PI/n;sphere('Flower petal',[.16,.08,.09],[.18*Math.cos(a),1.28,.18*Math.sin(a)],C.red,[0,-a,0])}
  sphere('Flower centre',[.105,.10,.105],[0,1.33,0],Y);for(const s of [-1,1])sphere('Small cactus bud',[.09,.13,.09],[s*.53,1.01,0],C.lime);
  return finish(b,'Potted cactus','A ceramic planter holding a flowering desert cactus.');
 }
 function bench(r){
  const b=collection(),{box,cyl}=b;const seats=integer(r,4,5),backs=integer(r,4,5),paint=pick(r,[B,T,W]);
  for(let i=0;i<seats;i++)box('Seat slat',[2.6,.11,.15],[0,.04,(i-(seats-1)/2)*.17],paint);
  for(let i=0;i<backs;i++)box('Backrest slat',[2.6,.13,.10],[0,.35+i*.14,-.40-(i*.02)],paint,[.13,0,0]);
  for(const s of [-1,1]){for(const z of [-.30,.30])box('Bench leg',[.11,.79,.13],[s*1.02,-.42,z],C.black,[z*.30,0,0]);box('Seat support',[.16,.11,.80],[s*1.02,-.10,0],C.black);box('Backrest support',[.13,.91,.13],[s*1.02,.40,-.48],C.black,[.14,0,0]);box('Armrest rail',[.12,.09,.70],[s*1.12,.37,-.04],C.black);box('Armrest upright',[.10,.35,.10],[s*1.12,.18,.25],C.black)}
  for(const s of [-1,1])cyl('Seat fastening bolt',[.038,.065],[s*1.02,.12,0],C.steel);box('Lower crossbar',[2.2,.14,.13],[0,-.43,-.17],C.black);
  return finish(b,'Park bench','Wooden slats, legs, painted supports and bolts.');
 }
 function guitar(r){
  const b=collection(),{box,sphere,cyl,torus}=b;const wood=pick(r,[W,0xdca66c,T]);
  sphere('Lower body shell',[.62,.66,.15],[0,-.55,0],wood);sphere('Upper body shell',[.48,.52,.15],[0,.08,0],wood);
  box('Neck',[.20,1.66,.15],[0,1.04,-.01],B);box('Fingerboard',[.22,1.53,.076],[0,1.12,.08],C.black);box('Headstock',[.36,.45,.16],[0,2.05,0],wood);
  cyl('Soundhole inset',[.24,.025],[0,-.22,.16],C.black,Z);torus('Soundhole rosette',[.24,.027],[0,-.22,.18],B);
  box('Bridge',[.38,.11,.08],[0,-.89,.15],B);
  for(let i=0;i<6;i++){const x=(i-2.5)*.029;cyl('Guitar string',[.009,2.72],[x,.44,.18],C.steel);sphere('Tuning peg',[.065,.085,.04],[i<3?-.23:.23,1.92+(i%3)*.14,0],C.steel)}
  for(let i=0;i<integer(r,6,9);i++)box('Fret wire',[.23,.018,.025],[0,.40+i*.14,.145],C.steel);
  return finish(b,'Acoustic guitar','A wooden guitar with six strings, tuning keys and metal frets.');
 }
 function elephant(r){
  const b=collection(),{sphere,cyl,cone}=b,h=pick(r,[0x91a0b7,0xa5a0b9,C.steel]);
  sphere('Torso',[.93,.58,.43],[-.35,0,0],h);sphere('Head',[.48,.48,.43],[.61,.26,0],h);
  for(const s of [-1,1]){sphere('Ear',[.29,.48,.115],[.39,.28,s*.39],h,[0,s*.34,0]);sphere('Inner ear',[.21,.32,.06],[.40,.28,s*.46],0xa98c9e);sphere('Eye',[.057,.058,.045],[.83,.38,s*.31],C.black);cone('Tusk',[.09,.47],[.99,-.02,s*.20],IV,[0,0,-PI/2]);
   for(const x of [-.80,.30]){cyl('Upper leg',[.17,.47],[x,-.43,s*.28],h);cyl('Lower leg',[.15,.42],[x,-.78,s*.28],h);sphere('Foot pad',[.21,.11,.18],[x,-1.00,s*.28],h);for(let i=0;i<2;i++)sphere('Toenail',[.05,.06,.04],[x+.14,-1.01,s*.28+(i-.5)*.09],IV)}}
  for(let i=0;i<5;i++)sphere('Trunk segment',[.19-i*.016,.15,.17-i*.014],[1.00+i*.085,-.12-i*.17,0],h,[0,0,-.3*i]);cyl('Tail stem',[.05,.51],[-1.25,-.25,0],h,[0,0,-.35]);sphere('Tail tuft',[.09,.14,.08],[-1.35,-.53,0],D);
  return finish(b,'Elephant','A friendly elephant with jointed limbs, large ears and a curling trunk.');
 }
 function cabin(r){
  const b=collection(),{box,cyl}=b;const roof=pick(r,[C.black,0x62786d,T]),logs=integer(r,5,7);
  box('Stone foundation',[2.7,.24,2.08],[0,-.91,0],C.slate);box('Wooden floor',[2.56,.12,1.94],[0,-.73,0],W);
  for(let i=0;i<logs;i++){const y=-.6+i*(1.28/logs);for(const s of [-1,1]){cyl('Side wall log',[.10,2.0],[s*1.10,y,0],i%2?B:W,Z);cyl('End wall log',[.10,2.5],[0,y,s*.87],i%2?W:B,X)}}
  for(const s of [-1,1])box('Sloping roof panel',[1.55,.12,2.27],[s*.63,.96,0],roof,[0,0,s*-.44]);
  box('Roof ridge beam',[.17,.15,2.37],[0,1.29,0],B);box('Door',[.53,.91,.10],[.54,-.25,.93],B);sphereKnob();
  function sphereKnob(){b.sphere('Door handle',[.055,.055,.05],[.70,-.24,1.0],C.gold)}
  for(const x of [-.55,.54]){box('Window frame',[.60,.53,.12],[x,.24,-.93],C.white);box('Window pane',[.45,.40,.045],[x,.24,-1.0],GL)}
  box('Chimney shaft',[.33,.85,.32],[-.64,1.29,-.44],T);box('Chimney cap',[.43,.13,.43],[-.64,1.76,-.44],C.slate);
  return finish(b,'Mountain cabin','Stacked timber walls, pitched roof, windows and a chimney.');
 }
 function plane(r){
  const b=collection(),{box,sphere,cyl}=b,c=body(r);
  sphere('Fuselage shell',[1.42,.28,.29],[0,0,0],c);sphere('Nose cowling',[.40,.31,.31],[1.14,0,0],C.steel);sphere('Cockpit',[.35,.20,.19],[-.09,.24,0],GL);box('Instrument panel',[.22,.15,.27],[.17,.12,0],C.black);
  for(const y of [-.33,.48])for(const s of [-1,1]){box('Wing panel',[.69,.11,1.26],[.18,y,s*.68],c,[0,s*.06,0]);box('Flap',[.21,.10,.85],[-.21,y,s*.74],C.steel)}
  for(const s of [-1,1])for(const x of [-.06,.45])box('Wing strut',[.07,.76,.07],[x,.08,s*.95],C.black);
  box('Tail fin',[.40,.59,.08],[-1.00,.34,0],c,[0,0,.15]);for(const s of [-1,1])box('Tail plane',[.44,.08,.56],[-1.00,.05,s*.28],c);
  for(const s of [-1,1]){box('Landing gear brace',[.07,.44,.07],[.61,-.43,s*.28],C.steel,[s*.25,0,0]);cyl('Landing wheel',[.22,.12],[.65,-.63,s*.40],C.black,Z);cyl('Wheel hub',[.09,.13],[.65,-.63,s*.40],C.steel,Z)}
  cyl('Propeller hub',[.12,.23],[1.54,0,0],C.gold,X);for(let i=0;i<3;i++){const a=i*2*PI/3;box('Propeller blade',[.08,.58,.13],[1.57,.30*Math.cos(a),.30*Math.sin(a)],C.black,[a,0,0])}
  return finish(b,'Vintage biplane','A propeller aircraft with double wings, landing gear and a cockpit.');
 }
 function tiger(r){
  const b=collection(),{sphere,cone,box}=b;const hue=0xe9a13f;
  sphere('Body',[.86,.43,.34],[-.24,.05,0],hue);sphere('Head',[.40,.39,.32],[.68,.32,0],hue);sphere('Muzzle',[.25,.19,.22],[.94,.21,0],IV);sphere('Nose',[.10,.08,.10],[1.13,.25,0],C.black);
  for(const s of [-1,1]){sphere('Ear',[.15,.20,.125],[.57,.62,s*.22],hue);sphere('Ear centre',[.09,.12,.06],[.66,.63,s*.26],C.black);sphere('Eye',[.058,.064,.045],[.89,.42,s*.25],Y);sphere('Pupil',[.025,.044,.029],[.926,.42,s*.275],C.black);for(const x of [-.66,.27]){sphere('Upper leg',[.16,.32,.15],[x,-.21,s*.28],hue);sphere('Lower leg',[.13,.27,.12],[x,-.57,s*.28],hue);sphere('Paw',[.21,.105,.15],[x+.06,-.79,s*.28],hue)}for(let i=0;i<5;i++)sphere('Fur stripe',[.055,.26,.045],[-.78+i*.27,.10,s*.33],C.black,[0,0,-.28]);}
  for(let i=0;i<5;i++)sphere('Tail section',[.18,.09,.09],[-1.0-i*.18,.06+i*.05,0],i%2?C.black:hue,[0,0,.25]);return finish(b,'Tiger','Orange and black striped animal with paws and segmented tail.');
 }
 function sailboat(r){
  const b=collection(),{box,cyl,sphere,cone}=b;const c=body(r);
  sphere('Lower hull',[1.53,.30,.51],[0,-.20,0],c);box('Deck',[2.48,.13,.79],[0,.08,0],W);box('Cabin',[.78,.45,.66],[-.30,.29,0],C.white);box('Cabin roof',[.96,.09,.75],[-.30,.56,0],C.black);
  for(const s of [-1,1])for(let i=0;i<3;i++)box('Cabin window',[.19,.17,.04],[-.59+i*.24,.34,s*.35],GL);
  cyl('Main mast',[.065,2.75],[.16,1.55,0],C.steel);cyl('Boom',[.055,1.48],[-.50,.78,0],C.steel,X);box('Main sail',[.82,1.63,.055],[-.32,1.53,0],IV,[0,0,-.12]);cone('Jib sail',[.48,1.56],[.62,1.35,0],C.white,[0,0,.23]);
  for(const s of [-1,1]){for(let i=0;i<5;i++)cyl('Rail stanchion',[.027,.28],[-1+i*.51,.26,s*.41],C.steel);box('Handrail',[2.10,.045,.035],[0,.41,s*.41],C.steel)}
  cyl('Rudder shaft',[.05,.44],[-1.36,-.12,0],C.steel);box('Rudder blade',[.29,.44,.055],[-1.40,-.42,0],c);cyl('Winch drum',[.10,.14],[-.67,.16,.30],C.black);cyl('Steering wheel hub',[.10,.14],[-.93,.27,0],C.steel,X);b.torus('Steering wheel',[.18,.025],[-.99,.35,0],C.steel,[0,PI/2,0]);return finish(b,'Sailing yacht','Sails, deck rigging, hull, cabin and railings.');
 }
 function racecar(r){
  const b=collection(),{box,sphere,cyl,torus}=b;const c=body(r);
  box('Chassis',[3.0,.24,1.38],[0,-.19,0],C.black);sphere('Main body shell',[1.48,.40,.70],[0,.11,0],c);
  box('Roof shell',[.83,.14,.93],[-.13,.65,0],c);box('Windshield',[.64,.09,.98],[.40,.43,0],GL,[0,0,-.67]);box('Rear glass',[.52,.09,.94],[-.64,.43,0],GL,[0,0,.55]);
  for(const s of [-1,1]){box('Side window',[.84,.35,.048],[-.12,.44,s*.47],GL);box('Door panel',[1.11,.24,.11],[-.11,.09,s*.67],c);box('Wing mirror',[.23,.10,.15],[.47,.43,s*.65],c);box('Headlamp',[.16,.12,.29],[1.39,.19,s*.40],C.white);box('Tail light',[.12,.12,.30],[-1.39,.18,s*.40],R);
    for(const x of [-1.03,1.03]){cyl('Axle stub',[.09,.39],[x,-.25,s*.59],C.steel,Z);cyl('Wheel rim',[.27,.18],[x,-.25,s*.77],C.steel,Z);torus('Tyre',[.27,.11],[x,-.25,s*.79],C.black);cyl('Wheel hub',[.09,.22],[x,-.25,s*.79],C.gold,Z)}
    box('Spoiler mounting bracket',[.10,.40,.12],[-1.22,.38,s*.40],C.black);cyl('Exhaust tip',[.09,.28],[-1.45,-.14,s*.38],C.steel,X)}
  box('Rear spoiler',[.42,.12,1.42],[-1.22,.60,0],c);box('Front splitter',[.30,.09,1.40],[1.34,-.08,0],C.black);box('Radiator casing',[.37,.34,.58],[1.04,.03,0],C.steel);box('Engine block',[.62,.37,.63],[.59,.07,0],C.slate);
  return finish(b,'Racing coupe','A compact race car with spoiler, alloy wheels, glass and mechanical internals.');
 }
 function piano(r){
  const b=collection(),{box,cyl}=b;
  box('Piano cabinet',[2.1,1.20,.64],[0,.18,-.12],B);box('Front soundboard',[1.93,.58,.10],[0,.46,.25],W);box('Top lid',[2.19,.10,.75],[0,.85,-.08],B);box('Keyboard tray',[2.15,.17,.64],[0,-.22,.35],B);box('Rear panel',[2.05,1.18,.08],[0,.18,-.48],B);
  for(const s of [-1,1]){box('Cabinet foot',[.19,.65,.64],[s*.88,-.74,-.08],B);box('Keyboard support',[.12,.51,.13],[s*.93,-.57,.40],W)}
  const whites=integer(r,18,22);for(let i=0;i<whites;i++){let x=(i-(whites-1)/2)*.091;box('White piano key',[.083,.065,.43],[x,-.10,.45],IV);if(i%7!==2&&i%7!==6&&i!==whites-1)box('Black piano key',[.054,.085,.25],[x+.05,-.045,.34],C.black)}
  for(let i=0;i<3;i++)box('Brass pedal',[.10,.07,.25],[(i-1)*.16,-.95,.28],C.gold);
  return finish(b,'Upright piano','A detailed keyboard with individual keys, wooden case and three pedals.');
 }
 function foodtruck(r){
  const b=collection(),{box,cyl,torus}=b;const c=body(r);
  box('Vehicle chassis',[3.0,.23,1.44],[0,-.32,0],C.black);box('Food truck body',[2.18,1.54,1.43],[-.38,.56,0],c);box('Cab body',[.87,1.0,1.36],[1.11,.29,0],c);box('Windshield',[.09,.57,1.21],[1.58,.70,0],GL);box('Front bumper',[.20,.17,1.47],[1.62,-.17,0],C.steel);
  for(const s of [-1,1]){box('Cab door',[.75,.49,.08],[1.12,.10,s*.73],c);box('Cab side window',[.58,.40,.045],[1.13,.59,s*.73],GL);box('Side mirror',[.22,.14,.14],[1.42,.61,s*.82],C.black);box('Headlight',[.08,.18,.25],[1.61,.08,s*.47],IV);
   for(const x of [-1.0,1.10]){cyl('Wheel axle',[.08,.44],[x,-.40,s*.63],C.steel,Z);cyl('Wheel rim',[.22,.17],[x,-.40,s*.84],C.steel,Z);torus('Rubber tyre',[.25,.095],[x,-.40,s*.84],C.black)}
  }
  box('Serving hatch frame',[1.45,.73,.075],[-.43,.81,.75],IV);box('Serving window',[1.29,.56,.055],[-.43,.81,.80],GL);box('Serving counter',[1.53,.10,.37],[-.43,.43,.90],W);
  for(let i=0;i<7;i++)box('Striped awning panel',[.22,.065,.49],[-1.09+i*.22,1.18,.93],i%2?R:IV,[.22,0,0]);
  box('Menu board',[.39,.57,.05],[-1.22,.55,.80],C.black);box('Rear door',[.10,1.29,1.08],[-1.50,.55,0],c);box('Roof air vent',[.58,.20,.51],[-.65,1.42,-.15],C.steel);
  for(let i=0;i<5;i++)box('Kitchen storage bin',[.22,.38,.31],[-.9+i*.27,.07,-.38],IV);
  return finish(b,'Street food truck','A colorful serving truck with striped awning, menu, kitchen and wheels.');
 }
 function windmill(r){
  const b=collection(),{box,cyl,cone}=b;const c=pick(r,[IV,W,C.white]);
  cyl('Stone tower',[.83,2.55],[0,.01,0],c);cone('Roof',[1.0,.75],[0,1.63,0],T);cyl('Lower platform',[.93,.20],[0,-1.35,0],C.slate);
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){let a=i*PI/4;box('Stone facing block',[.25,.18,.10],[.81*Math.cos(a),-.90+j*.40,.81*Math.sin(a)],j%2?IV:W,[0,PI/2-a,0])}
  box('Entrance door',[.45,.75,.10],[0,-.87,.84],B);for(const s of [-1,1])box('Tower window',[.31,.34,.09],[s*.47,.21,.72],GL,[0,s*.55,0]);
  cyl('Sail axle',[.13,.56],[0,1.13,1.02],C.steel,Z);cyl('Sail hub',[.25,.18],[0,1.13,1.29],B,Z);
  for(let i=0;i<4;i++){const a=i*PI/2+.22,dx=Math.sin(a),dy=Math.cos(a);box('Sail spar',[.12,1.66,.11],[.83*dx,1.13+.83*dy,1.37],B,[0,0,-a]);for(let j=0;j<4;j++)box('Sail lattice slat',[.41,.11,.07],[(.45+j*.30)*dx+.16*dy,1.13+(.45+j*.30)*dy-.16*dx,1.39],IV,[0,0,-a]);}
  return finish(b,'Traditional windmill','A stone tower with wooden axle, four lattice sails and a tiled roof.');
 }
 function carousel(r){
  const b=collection(),{box,cyl,cone,sphere}=b;const n=integer(r,6,8);
  cyl('Circular platform',[1.48,.18],[0,-.75,0],C.gold);cyl('Platform rim',[1.55,.09],[0,-.66,0],C.red);cyl('Central column',[.17,2.10],[0,.31,0],C.steel);cone('Canopy roof',[1.52,.63],[0,1.61,0],C.red);sphere('Roof finial',[.13,.18,.13],[0,1.99,0],C.gold);
  for(let i=0;i<n;i++){const a=i*PI*2/n,x=Math.cos(a)*1.02,z=Math.sin(a)*1.02;const rot=[0,-a,0];cyl('Carousel pole',[.055,1.90],[x,.34,z],C.gold);sphere('Horse body',[.29,.16,.13],[x,.00,z],IV,rot);sphere('Horse head',[.15,.18,.10],[x+.23*Math.cos(a),.18,z+.23*Math.sin(a)],IV,rot);sphere('Saddle',[.16,.08,.14],[x,.16,z],C.red,rot);for(let j=0;j<4;j++){const off=(j<2?-.15:.15),side=j%2?-.08:.08;cyl('Horse leg',[.042,.29],[x+off*Math.cos(a)-side*Math.sin(a),-.22,z+off*Math.sin(a)+side*Math.cos(a)],IV,[0,-a,j%2?.20:-.20])}}
  return finish(b,'Fairground carousel','A striped canopy over individually constructed carousel horses and brass poles.');
 }
 function locomotive(r){
  const b=collection(),{box,cyl,torus,sphere,cone}=b;
  box('Running chassis',[3.48,.22,1.16],[0,-.30,0],C.black);cyl('Steam boiler',[.53,1.88],[.37,.40,0],C.red,X);cyl('Boiler front plate',[.54,.12],[1.32,.40,0],C.black,X);sphere('Smokebox door',[.18,.43,.43],[1.43,.40,0],C.black);box('Driver cab',[.91,1.29,1.13],[-1.07,.49,0],C.red);box('Cab roof',[1.07,.11,1.26],[-1.07,1.19,0],C.black);cyl('Chimney',[.16,.64],[.99,1.03,0],C.black);cone('Chimney cap',[.24,.25],[.99,1.41,0],C.black);sphere('Steam dome',[.22,.28,.22],[.20,1,0],C.gold);
  for(let i=0;i<3;i++)torus('Boiler retaining band',[.53,.035],[.91-i*.52,.40,0],C.gold,[0,PI/2,0]);
  for(const s of [-1,1]){box('Cab window',[.55,.54,.055],[-1.06,.74,s*.59],GL);box('Running board',[2.73,.10,.26],[.12,-.02,s*.58],C.steel);for(let i=0;i<4;i++){const x=-1.26+i*.78,rad=i===3?.23:.38;cyl('Wheel axle',[.09,.34],[x,-.39,s*.56],C.steel,Z);cyl('Wheel hub',[.15,.20],[x,-.39,s*.76],C.gold,Z);torus('Driving wheel rim',[rad,.075],[x,-.39,s*.77],C.black);for(let j=0;j<4;j++){const a=j*PI/4;box('Wheel spoke',[.055,rad*1.72,.055],[x,-.39,s*.77],C.red,[0,0,a])}}box('Driving coupling rod',[1.84,.10,.07],[-.47,-.40,s*.89],C.steel);cyl('Connecting rod pin',[.075,.14],[-.47,-.40,s*.90],C.gold,Z)}
  box('Front buffer beam',[.20,.20,1.23],[1.70,-.14,0],C.red);for(const s of [-1,1])cyl('Buffer',[.095,.24],[1.85,-.14,s*.41],C.black,X);
  return finish(b,'Steam locomotive','Classic steam engine with boiler bands, spoked driving wheels and connecting rods.');
 }
 function castle(r){
  const b=collection(),{box,cyl,cone}=b;const stone=pick(r,[C.steel,0xbac0b7,0xb8a99a]);
  box('Castle base',[3.46,.24,3.18],[0,-.91,0],D);box('Keep',[1.45,1.68,1.32],[0,.03,0],stone);box('Keep roof',[1.56,.12,1.44],[0,.94,0],C.slate);
  for(const s of [-1,1]){for(const t of [-1,1]){const x=s*1.27,z=t*1.16;cyl('Tower body',[.40,1.72],[x,.05,z],stone);cone('Tower roof',[.51,.85],[x,1.28,z],T);for(let i=0;i<4;i++){const a=i*PI/2;box('Tower battlement',[.19,.20,.19],[x+.37*Math.cos(a),.93,z+.37*Math.sin(a)],stone)}for(let i=0;i<2;i++)box('Tower arrow slit',[.07,.23,.055],[x+(i?-.23:.23),.30,z+.34],C.black)}box('Curtain wall',[.19,1.17,2.33],[s*1.26,-.20,0],stone);for(let i=0;i<6;i++)box('Wall crenellation',[.32,.19,.22],[s*1.26,.48,-.88+i*.35],stone,[0,PI/2,0]);box('End curtain wall',[2.38,1.1,.21],[0,-.25,s*1.16],stone);for(let i=0;i<6;i++)box('End wall crenellation',[.23,.20,.22],[-.88+i*.35,.48,s*1.16],stone)}
  box('Gate frame',[.71,.88,.12],[0,-.39,1.29],C.black);for(let i=0;i<6;i++)box('Drawbridge plank',[.11,.70,.085],[(i-2.5)*.105,-.45,1.37],B);for(const s of [-1,1])box('Drawbridge hinge',[.09,.19,.10],[s*.29,-.75,1.42],C.steel);
  return finish(b,'Medieval castle','Corner towers, battlements, curtain walls and a plank drawbridge.');
 }
 function bus(r){
  const b=collection(),{box,cyl,torus}=b;const c=pick(r,[0xd94148,0x3284bd,C.teal]);
  box('Lower chassis',[3.42,.21,1.21],[0,-.87,0],C.black);box('Lower passenger deck',[3.22,.77,1.20],[0,-.35,0],c);box('Upper passenger deck',[3.22,.80,1.20],[0,.57,0],c);box('Roof panel',[3.24,.14,1.23],[0,1.04,0],c);box('Upper floor slab',[3.11,.12,1.14],[0,.12,0],C.black);box('Front windscreen',[.055,.49,1.08],[1.64,-.22,0],GL);box('Upper front window',[.055,.53,1.08],[1.64,.69,0],GL);box('Rear window',[.055,.51,1.08],[-1.64,.69,0],GL);box('Front bumper',[.16,.15,1.24],[1.75,-.62,0],C.steel);
  for(const s of [-1,1]){for(let row=0;row<2;row++)for(let i=0;i<6;i++){let x=-1.35+i*.53,y=-.28+row*.92;box('Passenger window frame',[.43,.43,.045],[x,y,s*.63],C.black);box('Passenger window glass',[.35,.35,.04],[x,y,s*.66],GL);box('Passenger seat',[.30,.20,.32],[x,y-.30,s*.32],C.slate)}
   box('Wing mirror arm',[.15,.08,.23],[1.48,-.08,s*.73],C.black);box('Wing mirror glass',[.08,.22,.15],[1.53,-.08,s*.85],C.steel);box('Headlamp',[.07,.14,.20],[1.75,-.49,s*.42],C.white);
   for(const x of [-1.08,1.1]){cyl('Axle end',[.07,.42],[x,-.88,s*.61],C.steel,Z);cyl('Wheel rim',[.23,.17],[x,-.88,s*.77],C.steel,Z);torus('Tyre',[.24,.095],[x,-.88,s*.79],C.black)}
  }
  for(let i=0;i<4;i++)box('Entrance door panel',[.16,.66,.06],[.96+i*.15,-.29,.66],C.black);box('Route display',[.07,.16,.81],[1.69,.11,0],C.gold);box('Engine compartment',[.66,.36,.76],[-1.13,-.61,0],C.slate);
  return finish(b,'Double-decker bus','Two floors, individual passenger seats, window frames, doors and wheels.');
 }
 function ferris(r){
  const b=collection(),{box,cyl,torus}=b,n=10,RAD=1.65;const hue=body(r),colours=[C.blue,C.red,C.gold,C.teal,C.purple,C.lime];
  box('Ground platform',[2.22,.18,1.55],[0,-1.85,0],C.slate);
  for(const s of [-1,1]){for(const x of [-1,1])box('Support frame beam',[.15,2.12,.15],[x*.48,-.92,s*.45],C.steel,[0,0,x*.42]);box('Support foot',[1.27,.13,.16],[0,-1.68,s*.45],C.black);torus('Outer wheel rim',[RAD,.055],[0,.25,s*.18],C.steel)}
  cyl('Central axle',[.18,1.12],[0,.25,0],C.gold,Z);cyl('Bearing housing',[.29,.43],[0,.25,0],hue,Z);
  for(let i=0;i<n;i++){const a=2*PI*i/n,dx=Math.sin(a),dy=Math.cos(a),x=RAD*dx,y=.25+RAD*dy;for(const s of [-1,1])box('Wheel spoke',[.052,RAD,.052],[dx*RAD/2,.25+dy*RAD/2,s*.18],C.steel,[0,0,-a]);cyl('Gondola axle',[.051,.49],[x,y,0],C.gold,Z);const c=colours[i%colours.length];box('Gondola floor',[.41,.07,.40],[x,y-.38,0],c);box('Gondola canopy',[.44,.07,.43],[x,y-.08,0],c);for(const s of [-1,1]){box('Gondola side wall',[.38,.18,.055],[x,y-.24,s*.19],c);box('Canopy support',[.055,.30,.055],[x+s*.18,y-.22,.07],C.steel)}box('Gondola seat',[.30,.08,.25],[x,y-.29,.06],C.black)}
  return finish(b,'Ferris wheel','A full fairground wheel with ten brightly colored individually constructed gondolas.');
 }
 function tower(r){
  const b=collection(),{box,cyl}=b;const c=pick(r,[C.steel,C.slate,0xa8c6b6]),glass=pick(r,[GL,0x54a7bb,0x6dbdd9]);
  // Fixed 120 parts: plinth + core + 12 decks + 96 panes + 2 doors + 8 roof pieces.
  box('Foundation plinth',[2.52,.18,2.02],[0,-2.40,0],C.slate);
  box('Structural core',[1.64,4.72,1.28],[0,0,0],c);
  for(let j=0;j<12;j++){let y=-2.16+j*.40;box('Floor slab',[1.98,.075,1.58],[0,y,0],C.steel);for(const s of [-1,1])for(const off of [-1,1]){box('Front curtain wall pane',[.69,.30,.05],[off*.43,y+.16,s*.67],glass);box('Side curtain wall pane',[.05,.30,.51],[s*.84,y+.16,off*.32],glass)}}
  for(const s of [-1,1])box('Lobby entrance door',[.42,.44,.06],[s*.24,-2.12,.74],C.black);
  box('Roof cap',[1.98,.12,1.62],[0,2.54,0],C.steel);box('Penthouse enclosure',[.88,.30,.74],[0,2.75,-.16],C.slate);
  for(const s of [-1,1])for(const t of [-1,1])box('Rooftop air conditioning unit',[.27,.21,.30],[s*.63,2.71,t*.48],C.white);
  box('Helipad deck',[.76,.075,.67],[0,2.68,.49],C.gold);cyl('Roof antenna mast',[.035,.53],[0,3.08,-.33],C.steel);
  return finish(b,'City skyscraper','Twelve floors, individually named curtain-wall panels, lobby and rooftop equipment.');
 }
 return [duck,penguin,planter,bench,guitar,elephant,cabin,plane,tiger,sailboat,racecar,piano,foodtruck,windmill,carousel,locomotive,castle,bus,ferris,tower];
}
