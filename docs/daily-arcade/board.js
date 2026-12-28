import {dateKey,freshSeed,readStore,saveStore} from './core.js';
import {BOARD_ROUNDS,BOARD_MAX,MAX_GUESS,boardSeed,boardConfig,boardOutcome,boardingState,validateBoard,totalBoard} from './board-model.js?v=3';
import {makeBoardView} from './board-view.js?v=3';
const $=id=>document.getElementById(id),date=dateKey(),officialSeed=boardSeed(date),dailyKey='da_board_daily_v3_'+date,grid=document.querySelector('.board-grid'),stage=$('stage'),input=$('guess'),view=makeBoardView($('board-canvas'));
let mode=new URLSearchParams(location.search).get('mode')==='unlimited'?'unlimited':'daily',seed=officialSeed,results=[],round=null,index=0,state='guess',prediction=null,practice=false,outcome=null,animTime=0,lastFrame=0,af=0,replaying=false,seatCount=-1,lastBoarded=-1,lastArrived=-1,lastWaiting=-1,lastVehicle=-1,boardingClock=0,resultClock=0;
let lastOpening=readStore('da_board_last_opening',null);
function getUnlimitedSeed(){let s=freshSeed();for(let i=0;i<24&&boardConfig(s,0).venue.id===lastOpening;i++)s=freshSeed();lastOpening=boardConfig(s,0).venue.id;saveStore('da_board_last_opening',lastOpening);return s}
function updateHud(){
 $('round-number').textContent=Math.min(index+1,BOARD_ROUNDS);
 $('total-score').textContent=totalBoard(results)+' / '+BOARD_MAX;$('mode-name').textContent=mode==='daily'?(practice?'PRACTICE':'DAILY'):'UNLIMITED';
 const track=$('round-track');track.replaceChildren();for(let i=0;i<BOARD_ROUNDS;i++){const s=document.createElement('span');s.className=i<results.length?'done':i===index?'active':'';s.setAttribute('aria-label','Round '+(i+1));track.append(s)}
}
function persist(){
 if(mode==='daily'&&!practice)saveStore(dailyKey,{seed,results:results.slice()});
 if(mode==='unlimited')saveStore('da_board_unlimited_best',Math.max(totalBoard(results),Number(readStore('da_board_unlimited_best',0))||0))
}
function setGuess(value){input.value=String(value??'').replace(/\D/g,'').slice(0,2);if(input.value&&Number(input.value)>MAX_GUESS)input.value=String(MAX_GUESS);$('submit').disabled=!/^\d{1,2}$/.test(input.value)||state!=='guess'}
function makeSeats(){
 const parent=$('seat-grid');parent.replaceChildren();const cols=round.capacity<=32?6:round.capacity<=64?8:round.capacity<=110?10:12;
 parent.style.setProperty('--seat-cols',cols);for(let i=0;i<round.capacity;i++)parent.append(document.createElement('i'));$('seat-capacity').textContent=round.capacity;seatCount=-1
}
function prepareRound(){
 if(index>=BOARD_ROUNDS){finish();return}
 round=boardConfig(seed,index);state='guess';outcome=null;prediction=null;replaying=false;animTime=0;lastBoarded=lastArrived=lastWaiting=lastVehicle=-1;
 $('round-prompt').textContent='ESTIMATE THE CROWD';$('venue-name').textContent=round.venue.name;$('venue-detail').textContent=round.pattern+' · '+round.venue.plural+' waiting';$('board-celebrate').hidden=true;$('board-celebrate').classList.remove('perfect','short','extra');$('capacity').textContent=round.capacity;
 $('question').textContent='How many '+round.venue.plural+'?';$('answer-hint').textContent='Each '+round.venue.vehicle+' seats '+round.capacity+' people. Predict the smallest number to get everybody aboard.';
 $('guess-panel').hidden=false;$('boarding-panel').hidden=true;$('result-panel').hidden=true;$('live-tallies').hidden=true;$('board-legend').hidden=false;$('replay').hidden=true;$('visual-hint').textContent='Zoom in to inspect the crowd. Drag when zoomed.';
 setGuess('');makeSeats();view.setup(round);view.reset();updateHud();$('board-loader').hidden=true
}
function startMode(m,{practice:pr=false}={}){
 mode=m;practice=pr;seed=m==='daily'?officialSeed:getUnlimitedSeed();results=[];index=0;state='guess';outcome=null;replaying=false;animTime=0;
 const saved=m==='daily'&&!practice?readStore(dailyKey):null;if(validateBoard(saved,seed)){results=saved.results;index=results.length}
 $('daily-mode').setAttribute('aria-pressed',String(m==='daily'));$('unlimited-mode').setAttribute('aria-pressed',String(m==='unlimited'));
 try{const url=new URL(location.href);url.searchParams.set('mode',m);history.replaceState(null,'',url)}catch{}
 $('daily-note').textContent=m==='daily'?(practice?'Daily practice · Original daily result stays unchanged.':'Daily · '+date+' (UTC) · Same five venues for everyone.'):'Unlimited · Five freshly generated crowds.';
 $('summary').hidden=true;grid.hidden=false;prepareRound()
}
function beginBoard(replay=false){
 if(replay){if(state!=='result'||!outcome)return}else{if(state!=='guess'||!/^\d{1,2}$/.test(input.value))return;prediction=Number(input.value);outcome=boardOutcome(round,prediction);boardingClock=performance.now()}
 replaying=replay;state='boarding';animTime=0;$('board-celebrate').hidden=true;$('board-celebrate').classList.remove('perfect','short','extra');lastBoarded=lastArrived=lastWaiting=lastVehicle=-1;seatCount=-1;
 $('guess-panel').hidden=true;$('boarding-panel').hidden=false;$('result-panel').hidden=true;$('live-tallies').hidden=false;$('board-legend').hidden=true;$('replay').hidden=true;
 $('round-prompt').textContent='NOW BOARDING';$('boarding-heading').textContent=prediction+' '+(prediction===1?round.venue.vehicle:round.venue.plural)+' ordered';
 $('boarding-detail').textContent='Each holds '+round.capacity+' passengers.';$('visual-hint').textContent='Watch the chosen vehicles arrive and fill their seats.';view.reset();updateBoarding(boardingState(round,outcome,0));
}
function updateBoarding(s){
 if(s.arrived!==lastArrived){$('arrived').textContent=s.arrived+' / '+prediction;lastArrived=s.arrived}
 if(s.boarded!==lastBoarded){$('boarded').textContent=s.boarded;lastBoarded=s.boarded}
 if(s.waiting!==lastWaiting){$('waiting').textContent=s.waiting;lastWaiting=s.waiting}
 if(s.active!==lastVehicle){$('vehicle-number').textContent=prediction?s.active+' / '+prediction:'—';lastVehicle=s.active}
 if(s.loaded!==seatCount){$('seat-used').textContent=s.loaded;for(const [i,cell] of Array.from($('seat-grid').children).entries())cell.classList.toggle('occupied',i<s.loaded);seatCount=s.loaded}
 $('boarding-progress').style.width=(s.progress*100).toFixed(1)+'%';
 $('boarding-status').textContent=prediction===0?'No vehicles ordered.':s.finished?'Boarding complete.':s.phase==='arriving'?'Vehicle '+s.active+' is arriving…':s.phase==='boarding'?'Passengers filling '+round.venue.vehicle+' '+s.active+'…':s.loaded===0?'Empty vehicle '+s.active+' leaves…':'Vehicle '+s.active+' complete…'
}
function reveal(){
 state='result';animTime=outcome.duration;updateBoarding(boardingState(round,outcome,animTime));
 if(!replaying){results.push(outcome);persist();updateHud()}
 $('boarding-panel').hidden=true;$('result-panel').hidden=false;$('round-prompt').textContent='BOARDING COMPLETE';$('replay').hidden=false;$('visual-hint').textContent='See the final crowd or replay the same boarding.';
 const correct=outcome.guess===outcome.optimal;resultClock=performance.now();const celebration=$('board-celebrate');celebration.hidden=false;celebration.classList.remove('perfect','short','extra');celebration.classList.add(correct?'perfect':outcome.leftover?'short':'extra');$('board-celebrate-title').textContent=correct?'PERFECT BOARDING!':outcome.leftover?outcome.leftover+' STILL WAITING':'EVERYONE ABOARD!';$('board-celebrate-copy').textContent=correct?'Exactly the minimum · +100 points':outcome.leftover?'Try ordering more vehicles next time.':(outcome.guess-outcome.optimal)+' extra '+((outcome.guess-outcome.optimal)===1?'vehicle':'vehicles');$('board-celebrate').style.animation='none';void celebration.offsetWidth;celebration.style.animation='';$('result-heading').textContent=correct?'Perfect estimate!':outcome.leftover?'People are still waiting!':'More vehicles than needed';
 $('result-explain').textContent=round.count+' people ÷ '+round.capacity+' seats, rounded up, requires '+outcome.optimal+' '+(outcome.optimal===1?round.venue.vehicle:round.venue.plural)+'.';
 $('actual-count').textContent=outcome.count;$('optimal').textContent=outcome.optimal;$('chosen').textContent=outcome.guess;$('boarded-final').textContent=outcome.boarded;$('leftover').textContent=outcome.leftover;$('empty').textContent=outcome.empty;
 $('leftover-card').classList.toggle('shortage',outcome.leftover>0);$('empty-card').classList.toggle('extra',outcome.guess>outcome.optimal);
 $('earned').textContent='+'+outcome.score+' points';$('earned').classList.toggle('perfect',correct);$('next').textContent=index===BOARD_ROUNDS-1?'SEE RESULTS':'NEXT ROUND';replaying=false
}
function finish(){
 state='done';grid.hidden=true;updateHud();const summary=$('summary');summary.hidden=false;summary.replaceChildren();
 const h=document.createElement('h2');h.textContent='ALL ABOARD!';const score=document.createElement('div');score.className='final-score';score.textContent=totalBoard(results)+' / '+BOARD_MAX;
 const note=document.createElement('p');note.textContent=results.filter(r=>r.guess===r.optimal).length+' perfect vehicle estimates out of 5.';
 const tiles=document.createElement('div');tiles.className='summary-grid';results.forEach((r,i)=>{const cell=document.createElement('div'),n=document.createElement('strong'),label=document.createElement('span');n.textContent='+'+r.score;label.textContent='ROUND '+(i+1);cell.append(n,label);tiles.append(cell)});
 const status=document.createElement('p');status.textContent=mode==='daily'?(practice?'Practice complete; original daily score unchanged.':'Your daily score is saved on this device.'):'Unlimited best: '+(Number(readStore('da_board_unlimited_best',0))||totalBoard(results))+' / '+BOARD_MAX;
 const actions=document.createElement('div');actions.className='summary-actions';const again=document.createElement('button');again.className='button primary';again.textContent='Play Unlimited';again.addEventListener('click',()=>startMode('unlimited'));
 const daily=document.createElement('button');daily.className='secondary';daily.textContent='Replay daily (practice)';daily.addEventListener('click',()=>startMode('daily',{practice:true}));
 const home=document.createElement('a');home.href='../../';home.className='secondary';home.textContent='All games';actions.append(again,daily,home);summary.append(h,score,note,tiles,status,actions)
}
const keys=['1','2','3','4','5','6','7','8','9','clear','0','back'];
for(const k of keys){const b=document.createElement('button');b.type='button';b.dataset.key=k;b.textContent=k==='clear'?'Clear':k==='back'?'⌫':k;b.setAttribute('aria-label',k==='clear'?'Clear estimate':k==='back'?'Delete last digit':k);$('keypad').append(b)}
$('keypad').addEventListener('click',e=>{const b=e.target.closest('[data-key]');if(!b||state!=='guess')return;const k=b.dataset.key;if(k==='clear')setGuess('');else if(k==='back')setGuess(input.value.slice(0,-1));else if(input.value.length<2)setGuess(input.value+k)});
input.addEventListener('input',()=>setGuess(input.value));input.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();beginBoard()}});$('minus').addEventListener('click',()=>setGuess(Math.max(0,Number(input.value||0)-1)));$('plus').addEventListener('click',()=>setGuess(Math.min(MAX_GUESS,Number(input.value||0)+1)));
$('guess-form').addEventListener('submit',e=>{e.preventDefault();beginBoard()});$('replay').addEventListener('click',()=>beginBoard(true));$('next').addEventListener('click',()=>{if(state==='result'){index++;prepareRound()}});
$('daily-mode').addEventListener('click',()=>{if(mode!=='daily'||practice)startMode('daily')});$('unlimited-mode').addEventListener('click',()=>startMode('unlimited'));
document.addEventListener('keydown',e=>{
 if(state!=='guess'||$('help').open||e.altKey||e.ctrlKey||e.metaKey||e.composing)return;
 if(e.target===input)return;
 if(e.target?.closest('button,a')&&['Enter',' '].includes(e.key))return;
 if(/^\d$/.test(e.key)){e.preventDefault();if(input.value.length<2)setGuess(input.value+e.key)}
 else if(e.key==='Backspace'){e.preventDefault();setGuess(input.value.slice(0,-1))}
 else if(e.key==='Delete'){e.preventDefault();setGuess('')}
 else if(e.key==='Enter'||e.key===' '){e.preventDefault();beginBoard()}
});
$('zoom-in').addEventListener('click',()=>view.zoomBy(1.25));$('zoom-out').addEventListener('click',()=>view.zoomBy(1/1.25));$('reset-view').addEventListener('click',()=>view.reset());
const pointers=new Map();function separation(){const a=Array.from(pointers.values());return a.length===2?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0}
stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});try{stage.setPointerCapture(e.pointerId)}catch{}});
stage.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p)return;const before=separation(),dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;const after=separation();if(before&&after&&pointers.size===2)view.zoomBy(after/before);else if(pointers.size===1)view.pan(dx,dy);e.preventDefault()},{passive:false});
stage.addEventListener('pointerup',e=>pointers.delete(e.pointerId));stage.addEventListener('pointercancel',e=>pointers.delete(e.pointerId));
stage.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();view.zoomBy(e.deltaY<0?1.12:1/1.12)},{passive:false});
$('help-button').addEventListener('click',()=>$('help').showModal());$('close-help').addEventListener('click',()=>$('help').close());
function syncFull(){$('fullscreen').textContent=document.documentElement.classList.contains('game-focus')?'⛶ Exit full screen':'⛶ Full screen'}
$('fullscreen').addEventListener('click',async()=>{const h=document.documentElement;try{if(h.classList.contains('game-focus')){h.classList.remove('game-focus');if(document.fullscreenElement)await document.exitFullscreen()}else{h.classList.add('game-focus');await h.requestFullscreen?.().catch(()=>{})}}catch{}finally{syncFull()}});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.documentElement.classList.remove('game-focus');syncFull()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.documentElement.classList.remove('game-focus');syncFull()}});
function frame(now){
 af=requestAnimationFrame(frame);const dt=Math.min(100,Math.max(0,now-(lastFrame||now)));lastFrame=now;if(document.hidden||state==='done'||!round)return;
 if(state==='boarding'){animTime=Math.min(outcome.duration,animTime+dt);updateBoarding(boardingState(round,outcome,animTime));if(animTime>=outcome.duration)reveal()}
 try{view.draw(animTime,state==='guess'?null:outcome,state==='guess'?now:boardingClock+animTime+(state==='result'?Math.max(0,now-resultClock):0))}catch(error){console.error('Board It could not draw',error);$('board-loader').hidden=false;$('board-loader').textContent='Unable to render venue. Please reload.';cancelAnimationFrame(af)}
}
addEventListener('pagehide',e=>{if(!e.persisted){cancelAnimationFrame(af);view.dispose()}});startMode(mode);af=requestAnimationFrame(frame);
