// One item is one recognizable visual group and one conservative collision body.
// All decorative geometry lies within the proxy in local orientation.
const white=0xfff9db,black=0x273148,gold=0xffc655,brown=0x775039;
const r3=(r,a)=>a.map(v=>r*v);
const boxBounds={chair:[1.58,2.12,1.50],duck:[2.16,1.75,1.48],package:[1.76,1.52,1.55],trophy:[1.77,2.16,1.48],chest:[1.83,1.56,1.48],donut:[2.05,.86,2.05],mug:[2.30,1.78,1.48],book:[1.64,.67,2.05],car:[1.56,1.38,2.12],watering:[2.46,1.86,1.48],spade:[1.10,2.40,.75],lantern:[1.46,2.24,1.46],guitar:[1.36,2.45,.70],helmet:[2.05,1.60,2.05],pencil:[.72,2.64,.72],sock:[1.77,2.22,.82],fish:[2.44,1.42,1.20],envelope:[1.90,1.35,.27],pan:[2.70,.80,1.72]};
export function catchProxy(kind,r){
 if(kind==='apple')return {kind:'sphere',radius:r,extent:r,half:[r,r,r]};
 const size=r3(r,boxBounds[kind]||[1.6,1.6,1.6]),half=size.map(x=>x/2);return {kind:'box',size,half,extent:Math.hypot(...half)};
}
export function catchItemParts(kind,r,color){
 const a=[],add=(name,k,size,pos,c,rot=[0,0,0])=>a.push({name,kind:k,size:r3(r,size),pos:r3(r,pos),color:c,rot});
 const B=(n,s,p,c,t)=>add(n,'box',s,p,c,t),S=(n,s,p,c,t)=>add(n,'sphere',s,p,c,t),Y=(n,s,p,c,t)=>add(n,'cylinder',s,p,c,t),T=(n,s,p,c,t)=>add(n,'taper',s,p,c,t),R=(n,s,p,c,t)=>add(n,'torus',s,p,c,t);
 if(kind==='chair'){
  B('Seat cushion',[1.48,.22,1.34],[0,-.20,0],color);
  for(const x of [-.56,.56])for(const z of [-.49,.49])B('Chair leg',[.16,.75,.16],[x,-.68,z],black);
  for(const x of [-.55,.55])B('Seat back post',[.15,.98,.15],[x,.30,-.55],black);
  B('Chair backrest',[1.24,.66,.22],[0,.70,-.55],color);B('Backrest edge',[1.28,.09,.23],[0,1.00,-.55],white);
 }else if(kind==='duck'){
  S('Duck body',[.72,.49,.65],[-.22,-.25,0],color);
  S('Duck head',[.44,.45,.40],[.45,.38,0],color);
  S('Duck bill',[.22,.115,.24],[.845,.25,0],0xff8b29);
  for(const s of [-1,1]){S('Duck eye',[.055,.068,.045],[.57,.49,s*.34],black);S('Duck wing',[.40,.26,.08],[-.18,-.20,s*.59],0xf1ab2f)}
  S('Tail',[.23,.20,.26],[-.81,-.13,0],color);
 }else if(kind==='apple'){
  S('Apple fruit',[.87,.87,.87],[0,-.06,0],color);
  // Stem and leaf placed inside the physical sphere rather than protruding above it.
  Y('Stem',[.07,.23],[0,.81,0],brown);S('Leaf',[.22,.044,.11],[.19,.78,0],0x68a23f);
 }else if(kind==='package'){
  B('Cardboard parcel',[1.70,1.46,1.48],[0,0,0],color);
  B('Packing tape',[.23,1.49,1.51],[0,0,0],gold);B('Cross tape',[1.73,.05,.20],[0,.735,0],gold);
  B('Shipping label',[.29,.24,.026],[-.47,.22,.748],white);B('Label print',[.17,.055,.012],[-.47,.24,.765],black);
 }else if(kind==='trophy'){
  B('Trophy plinth',[1.13,.23,1.04],[0,-.91,0],black);B('Plaque',[.60,.12,.023],[0,-.89,.53],gold);
  Y('Trophy foot',[.45,.12],[0,-.73,0],color);Y('Trophy stem',[.18,.55],[0,-.42,0],color);
  T('Cup bowl',[.57,.31,.67],[0,.20,0],color);Y('Cup lip',[.60,.12],[0,.59,0],white);
  Y('Cup dark interior',[.45,.025],[0,.656,0],brown);
  for(const s of [-1,1]){R('Cup handle',[.21,.055],[s*.59,.34,0],color);B('Handle coupling',[.11,.10,.15],[s*.54,.52,0],color)}
 }else if(kind==='donut'){
  R('Baked dough ring',[.66,.31],[0,0,0],brown,[Math.PI/2,0,0]);R('Icing',[.66,.25],[0,.13,0],color,[Math.PI/2,0,0]);for(let i=0;i<6;i++){let a=i*Math.PI/3;B('Sugar sprinkle',[.19,.047,.055],[.66*Math.cos(a),.365,.66*Math.sin(a)],i%2?white:gold,[0,a,0])}
 }else if(kind==='mug'){
  Y('Mug body',[.64,1.42],[-.23,-.10,0],color);Y('Rim',[.66,.10],[-.23,.66,0],white);Y('Coffee surface',[.53,.027],[-.23,.719,0],brown);R('Cup handle',[.40,.105],[.62,.05,0],color);
 }else if(kind==='book'){
  B('Page block',[1.45,.43,1.86],[0,0,0],white);B('Front cover',[1.60,.075,2.00],[0,.263,0],color);B('Back cover',[1.60,.075,2.00],[0,-.263,0],color);B('Book spine',[.14,.54,1.96],[-.70,0,0],color);B('Title plate',[.50,.015,1.13],[.13,.308,0],gold);B('Title lines',[.31,.013,.16],[.13,.318,-.15],white)
 }else if(kind==='car'){
  B('Toy car body',[1.28,.44,1.85],[0,-.13,0],color);B('Passenger cabin',[.98,.43,1.04],[0,.30,-.06],color);B('Windscreen',[.84,.25,.045],[0,.32,.49],0x92cde8);B('Rear glass',[.84,.25,.045],[0,.32,-.61],0x92cde8);
  for(const x of [-1,1]){B('Side window',[.04,.22,.78],[x*.505,.32,-.08],0x92cde8);for(const z of [-.60,.60])Y('Wheel',[.32,.20],[x*.64,-.36,z],black,[0,0,Math.PI/2]);B('Headlamp',[.24,.13,.06],[x*.39,-.06,.955],white);B('Tail lamp',[.19,.12,.05],[x*.40,-.08,-.955],0xff544a)}
 }else if(kind==='watering'){
  Y('Watering can body',[.62,1.26],[-.20,-.16,0],color);Y('Filler cap',[.31,.14],[-.20,.52,0],white);R('Carry handle',[.39,.10],[-.64,.43,0],color);Y('Spout',[.14,1.08],[.64,.13,0],color,[0,0,-Math.PI/3]);Y('Rose head',[.26,.14],[1.02,.36,0],gold,[0,0,-Math.PI/3])
 }else if(kind==='spade'){
  B('Spade shaft',[.16,1.35,.15],[0,.27,0],brown);B('Grip crossbar',[.70,.14,.20],[0,1.05,0],color);B('Grip side L',[.12,.27,.16],[-.27,.88,0],color);B('Grip side R',[.12,.27,.16],[.27,.88,0],color);S('Spade blade',[.49,.52,.17],[0,-.65,0],color);B('Blade ridge',[.08,.69,.08],[0,-.67,.17],white)
 }else if(kind==='lantern'){
  Y('Lantern foot',[.64,.23],[0,-.80,0],black);Y('Lamp globe',[.49,1.03],[0,-.14,0],0xffdc87);Y('Top cap',[.65,.20],[0,.49,0],color);Y('Lower collar',[.62,.16],[0,-.64,0],color);R('Carry handle',[.36,.065],[0,.69,0],black);for(const x of [-1,1])for(const z of [-1,1])B('Lantern cage',[.075,1.07,.075],[x*.36,-.12,z*.36],color);
 }else if(kind==='guitar'){
  S('Guitar lower body',[.62,.49,.23],[0,-.62,0],color);S('Guitar upper body',[.46,.39,.22],[0,-.03,0],color);Y('Sound hole',[.17,.033],[0,-.33,.218],black,[Math.PI/2,0,0]);B('Neck',[.19,1.13,.16],[0,.45,0],brown);B('Headstock',[.36,.35,.18],[0,1.02,0],color);for(const x of [-.045,0,.045])B('String',[.014,1.37,.014],[x,.18,.20],white);B('Bridge',[.32,.12,.065],[0,-.73,.24],brown)
 }else if(kind==='helmet'){
  S('Hard hat shell',[.86,.68,.82],[0,.04,0],color);Y('Brim',[.94,.12],[0,-.37,0],color);B('Front visor',[1.27,.09,.48],[0,-.38,.70],color);B('Crown ridge',[.16,.54,.66],[0,.47,0],color)
 }else if(kind==='pencil'){
  Y('Pencil shaft',[.25,1.82],[0,-.04,0],color);T('Wood tip',[.02,.25,.39],[0,.99,0],brown);T('Graphite point',[.00,.078,.12],[0,1.25,0],black);Y('Ferrule',[.27,.13],[0,-.98,0],0xc5d0d8);Y('Eraser',[.25,.25],[0,-1.15,0],0xff8f9e)
 }else if(kind==='sock'){
  B('Sock leg',[.70,1.37,.51],[-.28,.33,0],color);B('Sock cuff',[.78,.20,.56],[-.28,1.00,0],white);S('Heel',[.41,.37,.30],[-.30,-.55,0],color);B('Sock foot',[.89,.53,.52],[.16,-.74,0],color);S('Rounded toe',[.32,.29,.28],[.55,-.74,0],white);B('Cuff stripe',[.74,.12,.55],[-.28,.75,0],gold)
 }else if(kind==='fish'){
  S('Fish body',[.75,.49,.50],[.12,0,0],color);S('Fish head',[.42,.40,.42],[.63,.02,0],color);S('Upper tail fin',[.33,.25,.10],[-.88,.23,0],gold,[0,0,-.35]);S('Lower tail fin',[.33,.25,.10],[-.88,-.23,0],gold,[0,0,.35]);S('Dorsal fin',[.31,.24,.13],[.07,.46,0],gold);for(const s of [-1,1]){S('Fish eye',[.08,.09,.047],[.65,.14,s*.36],black);S('Side fin',[.24,.13,.07],[.04,-.12,s*.45],gold)}
 }else if(kind==='envelope'){
  B('Envelope body',[1.82,1.26,.20],[0,0,0],color);for(const s of [-1,1]){B('Envelope flap seam',[1.03,.04,.025],[s*.43,.12,.105],white,[0,0,-s*.5]);B('Fold seam',[.84,.035,.025],[s*.46,-.32,.11],white,[0,0,s*.45])}B('Address',[.60,.23,.022],[-.20,-.06,-.107],white);B('Stamp',[.24,.23,.022],[.65,.41,-.107],gold)
 }else if(kind==='pan'){
  Y('Pan body',[.78,.42],[-.47,-.07,0],color);Y('Pan interior',[.67,.04],[-.47,.163,0],black);B('Pan handle',[1.03,.17,.25],[.74,.06,0],black);B('Handle coupling',[.26,.18,.35],[.30,.06,0],gold);R('Handle loop',[.14,.038],[1.15,.06,0],white,[Math.PI/2,0,0])
 }else{
  B('Treasure chest',[1.76,.82,1.35],[0,-.31,0],brown);
  B('Lid body',[1.73,.30,1.34],[0,.25,0],color);S('Rounded lid',[.84,.32,.65],[0,.39,0],color);
  for(const x of [-.61,.61])B('Gold binding',[.13,1.41,1.37],[x,0,0],gold);B('Lock plate',[.27,.30,.05],[0,-.12,.695],gold);B('Keyhole',[.058,.12,.02],[0,-.12,.72],black);
 }
 return a;
}
