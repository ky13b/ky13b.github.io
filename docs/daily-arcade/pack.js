import {ROUND_COUNT,MAX_SCORE,dateKey,freshSeed,points,readStore,saveStore,totalScore} from './core.js?v=3';
import {packSeed,packRound,validPack} from './pack-model.js?v=2';
import {createPackView} from './pack-view.js?v=2';
const $=id=>document.getElementById(id);
const date=dateKey(),dailyKey='da_pack_daily_'+date,recordSeed=packSeed(date);
let mode=new URLSearchParams(location.search).get('mode')==='unlimited'?'unlimited':'daily',seed=0,results=[],current=null,submitted=false,practiceDaily=false,renderToken=0,busy=false;
const view=createPackView($('cargo'),$('stage'));
if(view.fallback){const label=document.createElement('span');label.className='renderer-note';label.textContent='Compatibility visuals';document.querySelector('.stage-label').append(label)}
const form=$('guess-form'),input=$('guess'),submit=$('submit'),result=$('result'),next=$('next'),summary=$('summary'),grid=document.querySelector('.play-grid');
const keys=['1','2','3','4','5','6','7','8','9','clear','0','back'];
function enterKey(key){if(submitted)return;if(key==='clear')input.value='';else if(key==='back')input.value=input.value.slice(0,-1);else if(input.value.length<3)input.value=(input.value==='0'?'':input.value)+key;updateSubmit()}
for(const key of keys){const b=document.createElement('button');b.type='button';b.dataset.key=key;b.textContent=key==='clear'?'Clear':key==='back'?'⌫':key;b.setAttribute('aria-label',key==='back'?'Delete last digit':key==='clear'?'Clear estimate':key);b.addEventListener('click',()=>enterKey(key));$('keypad').appendChild(b)}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||$('help').open||!summary.hidden||submitted)return;
 const editing=e.target===input||e.target instanceof HTMLTextAreaElement||e.target?.isContentEditable;
 if((e.key==='Enter'||e.code==='Space'||e.key===' ')&&!submit.disabled){e.preventDefault();if(!e.repeat)form.requestSubmit();return}
 if(!editing&&/^[0-9]$/.test(e.key)){e.preventDefault();enterKey(e.key)}
 else if(!editing&&e.key==='Backspace'){e.preventDefault();enterKey('back')}
 else if(!editing&&e.key==='Delete'){e.preventDefault();enterKey('clear')}
});
function updateSubmit(){input.value=input.value.replace(/[^0-9]/g,'').slice(0,3);submit.disabled=submitted||!input.value.length||Number(input.value)>999}
input.addEventListener('input',updateSubmit);
$('minus').addEventListener('click',()=>{if(!submitted){input.value=String(Math.max(0,Number(input.value||0)-1));updateSubmit()}});
$('plus').addEventListener('click',()=>{if(!submitted){input.value=String(Math.min(999,Number(input.value||0)+1));updateSubmit()}});
function updateTrack(){const track=$('round-track');track.replaceChildren();for(let i=0;i<ROUND_COUNT;i++){const s=document.createElement('span');s.className=i<results.length?'done':i===results.length?'active':'';s.setAttribute('aria-label','Round '+(i+1)+(i<results.length?' completed':i===results.length?' current':' upcoming'));track.append(s)}}
function updateHud(){$('round-number').textContent=String(Math.min(ROUND_COUNT,results.length+1));$('total-score').textContent=String(totalScore(results));$('mode-name').textContent=mode==='daily'?'DAILY':'UNLIMITED';updateTrack()}
function spinLabel(){$('autoplay').textContent=view.rotating?'Ⅱ Pause':'▶ Spin'}
function controls(reveal){for(const k of ['turn-left','turn-right','autoplay'])$(k).hidden=reveal;$('replay').hidden=!reveal;$('replay').disabled=busy;spinLabel()}
function startRound(){
 renderToken++;if(results.length>=ROUND_COUNT){showSummary();return}
 summary.hidden=true;grid.hidden=false;form.hidden=false;result.hidden=true;result.classList.remove('perfect-reveal');next.hidden=true;input.value='';submitted=false;busy=false;
 current=packRound(seed,results.length);updateHud();$('round-prompt').textContent='INSPECT THE CARGO';$('question').textContent='How many items?';$('answer-hint').textContent='Rotate to inspect. Every individual cargo item counts.';$('visual-hint').textContent='Drag to inspect or use the rotation buttons.';$('vehicle-name').textContent=current.name;$('vehicle-description').textContent=current.cargo+' · '+current.range;$('cargo-count').hidden=true;
 view.setModel(current);controls(false);updateSubmit();
}
function persist(){if(mode==='daily'&&!practiceDaily)saveStore(dailyKey,{seed,results,date});if(results.length===ROUND_COUNT&&mode==='unlimited')saveStore('da_pack_unlimited_best',Math.max(Number(readStore('da_pack_unlimited_best',0))||0,totalScore(results)))}
let lastUnlimitedName=null;
function nextUnlimitedSeed(){let candidate=freshSeed();for(let n=0;n<128;n++){const first=packRound(candidate,0).name;if(first!==lastUnlimitedName&&first!==current?.name){lastUnlimitedName=first;return candidate}candidate=(candidate+0x9e3779b9)>>>0}lastUnlimitedName=packRound(candidate,0).name;return candidate}
function startMode(newMode,opts={}){renderToken++;mode=newMode;practiceDaily=!!opts.practice;
 for(const m of ['daily','unlimited'])$(m+'-mode').setAttribute('aria-pressed',String(m===mode));
 try{const u=new URL(location.href);u.searchParams.set('mode',mode);history.replaceState(null,'',u)}catch{}
 if(mode==='daily'){seed=recordSeed;const saved=readStore(dailyKey);results=!practiceDaily&&validPack(saved,seed,points)?saved.results.map(r=>({...r})):[];$('daily-note').textContent=practiceDaily?'Practice replay of today’s puzzle. Your original score is unchanged.':'Daily puzzle · '+date+' (UTC) · Same five loaded scenes for everyone.'}
 else{seed=nextUnlimitedSeed();results=[];$('daily-note').textContent='Unlimited mode · Five freshly packed loads of increasing complexity.'}
 startRound();
}
function playReveal(scored,replay=false){
 if(replay)view.reset();
 busy=true;submitted=true;controls(true);form.hidden=true;result.hidden=false;next.hidden=false;next.disabled=true;next.textContent=results.length===ROUND_COUNT?'See results ▶':'Next round ▶';
 $('round-prompt').textContent='UNLOADING CARGO';$('question').textContent='Counting cargo…';$('answer-hint').textContent='Watch each package move from the vehicle to the counting grid.';$('visual-hint').textContent='Each package lights up as it lands on the grid.';$('cargo-count').hidden=false;$('part-counter').textContent='0';$('part-name').textContent='Preparing to unload…';result.classList.remove('perfect-reveal');
 const {guess,actual,score}=scored,diff=guess-actual;
 result.replaceChildren();
 const label=document.createElement('div');label.className='result-label';label.textContent='ACTUAL COUNT';
 const value=document.createElement('div');value.className='actual';value.textContent='0';
 const prize=document.createElement('div');prize.className='earned';prize.textContent='+'+score+' / 100';prize.hidden=true;
 const detail=document.createElement('p');detail.hidden=true;detail.textContent=diff===0?'Exact match! Your guess: '+guess:'Your guess: '+guess+' · '+Math.abs(diff)+(diff>0?' too high':' too low');
 result.append(label,value,prize,detail);const token=++renderToken;
 view.reveal((n,name)=>{if(token!==renderToken)return;value.textContent=String(n);$('part-counter').textContent=String(n);$('part-name').textContent=name||(n?'Cargo item '+n:'Preparing to unload…');if(n)$('round-prompt').textContent='COUNTING CARGO'},()=>{if(token!==renderToken)return;busy=false;value.textContent=String(actual);$('part-counter').textContent=String(actual);$('part-name').textContent='All cargo unloaded';prize.hidden=false;detail.hidden=false;next.disabled=false;$('round-prompt').textContent='ROUND COMPLETE';$('question').textContent=guess===actual?'Perfect guess!':'The answer is…';$('answer-hint').textContent='Every cargo item counts once.';$('visual-hint').textContent='The cargo is fully unloaded and counted.';result.classList.toggle('perfect-reveal',guess===actual);$('total-score').textContent=String(totalScore(results));updateTrack();controls(true)},guess===actual);
}
form.addEventListener('submit',e=>{e.preventDefault();if(submitted||!input.value||!current)return;const guess=Number(input.value);if(!Number.isInteger(guess)||guess<0||guess>999)return;const actual=current.count,scored={guess,actual,score:points(guess,actual)};results.push(scored);persist();playReveal(scored)});
next.addEventListener('click',()=>{if(submitted&&!busy)startRound()});
$('replay').addEventListener('click',()=>{if(submitted&&!busy&&current)playReveal(results.at(-1),true)});
$('turn-left').addEventListener('click',()=>{view.rotate(-1);spinLabel()});
$('turn-right').addEventListener('click',()=>{view.rotate(1);spinLabel()});
$('autoplay').addEventListener('click',()=>{view.toggle();spinLabel()});
$('stage').addEventListener('pointerdown',()=>setTimeout(spinLabel,0));
function showSummary(){grid.hidden=true;summary.hidden=false;submitted=true;busy=false;updateHud();summary.replaceChildren();const h=document.createElement('h2');h.textContent='CHALLENGE COMPLETE!';const n=document.createElement('div');n.className='final-score';n.textContent=totalScore(results)+' / '+MAX_SCORE;const p=document.createElement('p');p.textContent=mode==='daily'?(practiceDaily?'Daily practice complete. Your first daily result is unchanged.':'Your daily score is saved on this device.'):'Unlimited personal best: '+Math.max(totalScore(results),Number(readStore('da_pack_unlimited_best',0))||0)+' / '+MAX_SCORE;const cards=document.createElement('div');cards.className='summary-grid';results.forEach((r,i)=>{const card=document.createElement('div'),lab=document.createElement('span'),pts=document.createElement('strong'),info=document.createElement('span');lab.textContent=packRound(seed,i).name;pts.textContent=r.score;info.textContent='Guess '+r.guess+' · Actual '+r.actual;card.append(lab,pts,info);cards.append(card)});const actions=document.createElement('div');actions.className='summary-actions';const again=document.createElement('button');again.className='button primary';again.textContent='Play Unlimited';again.addEventListener('click',()=>startMode('unlimited'));const daily=document.createElement('button');daily.className='secondary';daily.textContent='Replay today (practice)';daily.addEventListener('click',()=>startMode('daily',{practice:true}));const home=document.createElement('a');home.className='secondary';home.href='../../';home.textContent='All games';actions.append(again,daily,home);summary.append(h,n,p,cards,actions);summary.scrollIntoView({block:'center',behavior:'smooth'})}
$('daily-mode').addEventListener('click',()=>{if(mode!=='daily')startMode('daily')});$('unlimited-mode').addEventListener('click',()=>startMode('unlimited'));
$('help-button').addEventListener('click',()=>$('help').showModal());$('close-help').addEventListener('click',()=>$('help').close());
function syncFullscreen(){$('fullscreen').textContent=document.documentElement.classList.contains('game-focus')?'⛶ Exit full screen':'⛶ Full screen';window.dispatchEvent(new Event('resize'))}
$('fullscreen').addEventListener('click',async()=>{try{if(document.documentElement.classList.contains('game-focus')){document.documentElement.classList.remove('game-focus');if(document.fullscreenElement)await document.exitFullscreen()}else{document.documentElement.classList.add('game-focus');if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen().catch(()=>{})}}catch{}finally{syncFullscreen()}});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.documentElement.classList.remove('game-focus');syncFullscreen()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.documentElement.classList.contains('game-focus')){document.documentElement.classList.remove('game-focus');syncFullscreen()}});
addEventListener('pagehide',e=>{if(!e.persisted)view.dispose()});
startMode(mode);
