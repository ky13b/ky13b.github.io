import {stadium} from './stadium.js'
import {experience} from './experience.js'
const rowName=n=>i===3?String(v.blocks[zone].start+n):n===26?'AA':String.fromCharCode(65+n)
import {venues,taken} from './venue.js'
import {theatre} from './theatre.js'
const ui=document.querySelector('main'),canvas=document.querySelector('canvas')
let directoryFrom,i=0,f=0,t=1,zone=0,row=0,sel=[],stage='start',view,scene,msg='',preview=false,v=venues[0]
const busy=s=>taken(s,f+s.block.num,t),btn=(name,action,cl='',disabled=false)=>`<button class="${cl}" data-a="${action}" ${disabled?'disabled':''}>${name}</button>`
const first=()=>i?'zones':'map'
function chooseZone(n){zone=n;row=0;go('rows')}
function chooseRow(n){row=n;go('map')}
function allowed(s){return !i||s.block===v.blocks[zone]&&row===s.row}
function pick(s){
 if(stage==='zones')return chooseZone(s.block.num)
 if(stage==='rows')return chooseRow(s.row)
 if(!allowed(s))return
 if(stage!=='map')return
 if(preview)return go('eye',s)
 if(busy(s)){msg=s.id+' is occupied';return render()}
 if(sel.includes(s)){sel=sel.filter(v=>v!==s);msg=s.id+' removed';return render()}
 sel.push(s);go('eye',s)
}
function openVenue(n){
 i=n;v=venues[i];t=1;f=0;zone=0;row=0;sel=[]
 scene?.dispose();scene=i===1?stadium(canvas,pick,v,render):i>=3?experience(canvas,pick,v,render,i===3):theatre(canvas,pick,i)
 go(preview?first():'home')
}
function go(next,s){
 stage=next;view=s;msg=''
 if(next==='home')sel=[]
 if(['home','zones','rows','map','eye'].includes(stage)){
 scene.focus(v.blocks[zone],row);scene.move(stage,s)
 }
 render()
}
function portal(){
 scene?.dispose();scene=null
 preview=stage==='browse'
 ui.className='portal';canvas.hidden=true
 ui.innerHTML=`<header><strong>VANTAGE</strong>${btn(preview?'← Events':'View from my seat',preview?'start':'browse')}</header>
 <section class="intro"><p><a style="color:#edc795" href="../">← Tech Lab</a> · Unofficial educational demo. Approximate models, fictional events and fares. No affiliation with venues, brands or airlines. No real bookings, payments or personal data collection by this app.</p><small>${preview?'Free exploration':'The Vantage collection &nbsp; / &nbsp; 01 — 05'}</small>
 <h1>${preview?'View from my seat':'Experience it <em>before you book.</em>'}</h1>
 <p>${preview?'Choose a venue and inspect any seat, including occupied ones.':'Select an event to step inside the venue and find your view.'}</p></section>
 <div class="cards">${venues.map((a,n)=>`<button class="card" data-a="open${n}"><img src="art${n}.svg" alt=""><div><small>0${n+1} &nbsp; / &nbsp; ${a.type}</small><h2>${preview?a.name:a.events[0][0]}</h2><p>${preview?'Explore all seats':a.name}</p><span>${preview?'View seats':'From £'+a.low} &nbsp; ↗</span></div></button>`).join('')}</div>
 <aside>Coming soon &nbsp; / &nbsp; More venues</aside>`
 ui.scrollTop=0
}
function render(){
 if(['start','browse'].includes(stage))return portal()
 canvas.hidden=false
 const [title,genre,length]=v.events[f],total=sel.reduce((a,b)=>a+b.price,0),ids=sel.map(s=>i>=3?s.block.name+' '+s.id:s.label).join(', '),home=stage==='home',map=stage==='map',eye=stage==='eye',ticket=stage==='ticket',air=i===3,b=v.blocks[zone],zones=stage==='zones',rows=stage==='rows',section=i?b.name:v.section
 const choices=v.seats.filter(allowed)
 ui.className=rows?'map rowpick':map||zones?'map':''
 scene.paint(f);scene.color(busy,preview?(view?[view]:[]):sel)
 const back=home?['Events','start']:zones||!i&&map?(preview?['Venues','browse']:['Event','home']):rows?[air?'Classes':'Zones','zones']:map?['Rows','rows']:['Overview','map']
 let html=`<header><strong>VANTAGE</strong>${btn('← '+back[0],back[1])}</header>`
  if(home)html+=`<footer><div><small>${v.type} &nbsp; / &nbsp; ${v.name}</small><h1>${title}</h1><p>${genre} · ${length} · ${i===1?'25,648 seats · ':i===4?'2,310 seats · ':air?'519 seats · ':''}${i?v.blocks.length+(air?' classes':' zones'):section}</p><div class=row>${btn('‹','prev')}${btn('›','next')} &nbsp; 0${f+1} / 0${v.events.length}</div></div><div><small>Today ${air?'· Departures':''}</small><p class=row>${v.hours.map((x,j)=>btn(x,'time'+j,t===j?'on':'')).join('')}</p>${btn(air?'Choose class':i?'Choose zone':'Choose seats',first(),'cta')}</div></footer>`
 else if(map||eye||rows||zones){
 const headline=zones?(air?'Choose a class':'Choose a zone'):rows?'Choose a row':eye?'View from '+view.id:msg||(preview?'Explore any seat':'Choose your seat')
 const pins=zones?v.blocks.map(o=>air?o.name.split(' · ')[0]:o.code):rows?Array.from({length:b.rows},(_,n)=>rowName(n)):[]
 const context=zones?v.name:section+(map&&i?' · Row '+rowName(row):'')
 const legend='<div class=legend><span><i style="background:#b83049"></i>Available</span><span><i style="background:#777"></i>Occupied</span><span><i style="background:#ffc264"></i>Selected</span></div>'
 html+=`<div class=center><small>${preview?'Preview':title+' · '+v.hours[t]} · ${context}</small><h2>${headline}</h2>${map?legend:eye?'<p>Drag to look around</p>':''}</div>
 <div class=pins>${pins.map((x,n)=>'<button class=pin data-pin="'+n+'" data-a="'+(zones?'zone':'row')+n+'" aria-label="'+(zones?v.blocks[n].name:'Row '+x)+'">'+x+'</button>').join('')}</div>
 <footer><div><div class="row picks">${pins.length?btn(zones?(air?'Class list':'Zone list'):'Row list','directory','chip'):btn('Seat list','list','chip')}${preview?'':sel.map(s=>btn(s.label+' ×','del'+s.index,'chip on')).join('')}</div><p>${preview?eye?(busy(view)?'Occupied':'Available')+' · Preview only':'All seats open to explore':sel.length?sel.length+' seat'+(sel.length>1?'s':'')+' · £'+total:map&&i?'£'+choices[0].price+' per seat':air&&rows?'£'+b.price+' per seat':'£'+v.low+' – £'+v.high+' per seat'}</p>${scene.basic?'<small>Canvas preview · WebGL unavailable</small>':''}</div><div class=row>${eye?btn(preview?'Another seat':'Add another seat','map'):''}${preview?'':btn('Review booking','review','cta',!sel.length)}</div></footer>`
 }
 else if(stage==='directory'){
 const z=directoryFrom==='zones'
 const labels=z?v.blocks.map(o=>o.name):Array.from({length:b.rows},(_,n)=>'Row '+rowName(n))
 html='<div class=veil><section class=panel><small>'+v.name+'</small><h2>'+(z?air?'Classes':'Zones':b.name)+'</h2>'+'<div class="'+(i===1||i>=3?'standlist':'')+'">'+labels.map((name,n)=>btn(name,(z?'zone':'row')+n)).join('')+'</div>'+btn('Back',directoryFrom)+'</section></div>'}
 else{
 let body=''
 if(stage==='list')body='<small>'+section+' · Front to back</small><h2>Seat list</h2><div class=grid style="grid-template-columns:repeat('+(air?5:8)+',1fr)">'+choices.map(s=>btn(s.id,'seat'+s.index,sel.includes(s)?'on':busy(s)?'busy':'',!preview&&busy(s))).join('')+'</div><p>Grey seats are occupied.'+(preview?' You can still preview them.':'')+'</p>'+btn('Back to overview','map')
 else body=`<small>VANTAGE &nbsp; / &nbsp; ${ticket?'Demo ticket':'Review booking'}</small><h2>${title}</h2><p>${v.name}<br>Today · ${v.hours[t]} · ${length}</p><div class=row>Seats <b>${ids}</b></div>${[...new Set(sel.map(s=>s.price))].map(p=>{let n=sel.filter(s=>s.price===p).length;return n?'<div class=row>'+n+' × £'+p+'<b>£'+n*p+'</b></div>':''}).join('')}<div class=row>Total <b>£${total}</b></div>${ticket?'<div class=bars></div><small>Demo only · Not valid for entry</small>'+btn('Start again','start'):'<p>Simulated checkout. No payment or real reservation.</p>'+btn('Confirm demo booking','ticket','cta')+btn('Edit seats',first())}`
 html='<div class=veil><section class="panel '+(ticket?'ticket':'')+'">'+body+'</section></div>'}
 if((i===1||i>=3)&&(home||map||rows||zones||eye)){
 ui.className+=' northbank '+(zones?'aerial':'')
 html+=scene.toolbar()+'<div class="concept">'+(air?'A380-inspired':i===4?'Palladium-inspired':'MKM-inspired')+' · Approximate demo · Unaffiliated</div>'
 }
 ui.innerHTML=html;scene.pins()}
ui.onclick=e=>{
 let a=e.target.closest('button')?.dataset.a;if(!a)return
 if((i===1||i>=3)&&['skip','fly'].includes(a)){scene.controls(a);return render()}
 if(a.startsWith('open'))return openVenue(+a.slice(4))
 if(a==='directory')directoryFrom=stage
 if(/^zone[0-9]/.test(a))return chooseZone(+a.slice(4))
 if(/^row[0-9]/.test(a))return chooseRow(+a.slice(3))
 if(a==='prev'||a==='next'){f=(f+(a==='next'?1:v.events.length-1))%v.events.length;return render()}
 if(a.startsWith('time')){t=+a.slice(4);return render()}
 if(a.startsWith('seat')){if(sel.includes(v.seats[+a.slice(4)]))go("map");else stage="map";return pick(v.seats[+a.slice(4)])}
 if(a.startsWith('del')){sel=sel.filter(s=>s.index!==+a.slice(3));return go(stage==='eye'?'map':stage)}
 go(a)}
render()
