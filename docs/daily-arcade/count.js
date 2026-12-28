import {ROUND_COUNT,MAX_SCORE,dateKey,dailySeed,config,freshSeed,points,readStore,saveStore,validDaily,totalScore} from './core.js?v=3';
import {createCountView} from './count-view.js?v=4.1';
const $=id=>document.getElementById(id);
const date=dateKey();const dailyKey='da_count_daily_'+date;const recordSeed=dailySeed(date);
let mode=new URLSearchParams(location.search).get('mode')==='unlimited'?'unlimited':'daily';let seed=0,results=[],current=null,ready=false,submitted=false,practiceDaily=false,renderToken=0,revealFrame=0;
const view=createCountView($('jar'),$('scene-loading'));if(view.fallback){const label=document.createElement('span');label.className='renderer-note';label.textContent='Compatibility visuals';document.querySelector('.stage-label').append(label)}
const form=$('guess-form'),input=$('guess'),submit=$('submit'),result=$('result'),next=$('next'),summary=$('summary'),grid=document.querySelector('.play-grid');
const keys=['1','2','3','4','5','6','7','8','9','clear','0','back'];
function enterKey(key){
 if(submitted)return;
 if(key==='clear')input.value='';else if(key==='back')input.value=input.value.slice(0,-1);
 else if(input.value.length<3)input.value=(input.value==='0'?'':input.value)+key;
 updateSubmit();
}
for(const key of keys){const b=document.createElement('button');b.type='button';b.dataset.key=key;b.textContent=key==='clear'?'Clear':key==='back'?'⌫':key;b.setAttribute('aria-label',key==='back'?'Delete last digit':key==='clear'?'Clear estimate':key);b.addEventListener('click',()=>enterKey(key));$('keypad').appendChild(b)}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||$('help').open||summary.hidden===false||submitted)return;
 const editing=e.target===input||e.target instanceof HTMLTextAreaElement||e.target?.isContentEditable;
 if((e.key==='Enter'||e.code==='Space'||e.key===' ')&&ready&&input.value.length&&!submit.disabled){
  e.preventDefault();if(!e.repeat)form.requestSubmit();return;
 }
 if(!editing&&/^[0-9]$/.test(e.key)){e.preventDefault();enterKey(e.key)}
 else if(!editing&&e.key==='Backspace'){e.preventDefault();enterKey('back')}
 else if(!editing&&e.key==='Delete'){e.preventDefault();enterKey('clear')}
});
function updateSubmit(){input.value=input.value.replace(/[^0-9]/g,'').slice(0,3);submit.disabled=!(ready&&!submitted&&input.value.length>0&&Number(input.value)<=999)}
input.addEventListener('input',updateSubmit);
$('minus').addEventListener('click',()=>{if(!submitted){input.value=String(Math.max(0,Number(input.value||0)-1));updateSubmit()}});
$('plus').addEventListener('click',()=>{if(!submitted){input.value=String(Math.min(999,Number(input.value||0)+1));updateSubmit()}});
function updateTrack(completed=results.length){const track=$('round-track');track.replaceChildren();for(let i=0;i<ROUND_COUNT;i++){const s=document.createElement('span');s.className=i<completed?'done':i===completed?'active':'';s.setAttribute('aria-label','Round '+(i+1)+(i<completed?' completed':i===completed?' current':' upcoming'));track.append(s)}}
function updateHud(){ $('round-number').textContent=String(Math.min(ROUND_COUNT,results.length+1));$('total-score').textContent=String(totalScore(results));$('mode-name').textContent=mode==='daily'?'DAILY':'UNLIMITED';updateTrack() }
function showReady(token){if(token!==renderToken||submitted)return;ready=true;$('round-prompt').textContent='MAKE YOUR GUESS';$('answer-hint').textContent='Type your guess or tap the keypad. Enter / Space to submit.';$('visual-hint').textContent='Drag to tilt and turn the jar. Shake the pieces to inspect them.';updateSubmit()}
function startRound(){if(results.length>=ROUND_COUNT){showSummary();return}renderToken++;cancelAnimationFrame(revealFrame);summary.hidden=true;grid.hidden=false;form.hidden=false;result.hidden=true;result.classList.remove('perfect-reveal');next.hidden=true;input.value='';ready=false;submitted=false;current=config(seed,results.length);updateHud();$('round-prompt').textContent='GET READY';$('question').textContent='How many?';$('answer-hint').textContent='Start the drop when the class is ready.';$('visual-hint').textContent='Watch every piece tumble into the vessel.';$('replay').disabled=true;submit.disabled=true;const token=renderToken;view.setup(current,()=>showReady(token));$('drop-overlay').hidden=false;$('visual-hint').textContent=view.vessel+' · Start when ready.'}
$('start-drop').addEventListener('click',()=>{
 $('drop-overlay').hidden=true;$('round-prompt').textContent='WATCH THE DROP';$('answer-hint').textContent='Watch the pieces settle, then make your estimate.';$('visual-hint').textContent=view.vessel+' · Watch the pour.';$('replay').disabled=false;view.start();
});
function persist(){if(mode==='daily'&&!practiceDaily)saveStore(dailyKey,{seed,results,date});if(results.length===ROUND_COUNT&&mode==='unlimited'){const old=readStore('da_count_unlimited_best',0);saveStore('da_count_unlimited_best',Math.max(Number(old)||0,totalScore(results)))}}
function startMode(newMode,options={}){renderToken++;cancelAnimationFrame(revealFrame);mode=newMode;practiceDaily=!!options.practice;for(const k of ['daily','unlimited'])$(k+'-mode').setAttribute('aria-pressed',String(k===mode));try{let u=new URL(location.href);u.searchParams.set('mode',mode);history.replaceState(null,'',u)}catch{}
if(mode==='daily'){seed=recordSeed;const saved=readStore(dailyKey);results=(!practiceDaily&&validDaily(saved,seed))?saved.results.map(r=>({...r})):[];$('daily-note').textContent=practiceDaily?'Practice replay of today’s puzzle. Your original daily result will stay unchanged.':'Daily puzzle · '+date+' (UTC) · Same five rounds for everyone.'}else{seed=freshSeed();results=[];$('daily-note').textContent='Unlimited mode · A fresh set of five rounds every time.'}startRound()}
form.addEventListener('submit',e=>{e.preventDefault();if(!ready||submitted||input.value===''||!current)return;
 const guess=Number(input.value);if(!Number.isInteger(guess)||guess<0||guess>999)return;
 const actual=current.count;const earned=points(guess,actual);const scored={guess,actual,score:earned};results.push(scored);persist();submitted=true;ready=false;submit.disabled=true;$('replay').disabled=true;form.hidden=true;result.hidden=false;next.hidden=false;next.disabled=true;next.textContent=results.length===ROUND_COUNT?'See results ▶':'Next round ▶';$('round-prompt').textContent='COUNT REVEAL';$('question').textContent='Counting…';$('answer-hint').textContent='Watch the pieces leave the vase.';
 const diff=guess-actual;result.replaceChildren();
 const label=document.createElement('div');label.className='result-label';label.textContent='ACTUAL COUNT';
 const value=document.createElement('div');value.className='actual';value.textContent='0';
 const prize=document.createElement('div');prize.className='earned';prize.textContent='+'+earned+' / 100';prize.hidden=true;
 const detail=document.createElement('p');detail.hidden=true;detail.textContent=diff===0?'Exact match! Your guess: '+guess:'Your guess: '+guess+' · '+Math.abs(diff)+(diff>0?' too high':' too low');
 result.append(label,value,prize,detail);$('visual-hint').textContent='Each piece leaves the vase as the count ticks up.';const token=renderToken;
 view.reveal(count=>{if(token===renderToken){value.textContent=String(count);value.classList.remove('count-tick');requestAnimationFrame(()=>value.classList.add('count-tick'))}},()=>{if(token!==renderToken)return;value.textContent=String(actual);prize.hidden=false;detail.hidden=false;next.disabled=false;$('round-prompt').textContent='ROUND COMPLETE';$('question').textContent=guess===actual?'Perfect guess!':'The answer is…';$('answer-hint').textContent=guess===actual?'You got it exactly right.':'Every object counts.';$('visual-hint').textContent='Compare your estimate to the actual count.';$('total-score').textContent=String(totalScore(results));updateTrack();result.classList.toggle('perfect-reveal',guess===actual)},guess===actual);
});
next.addEventListener('click',()=>{if(!submitted||next.disabled)return;startRound()});
$('replay').addEventListener('click',()=>{if(submitted||!current)return;renderToken++;ready=false;submit.disabled=true;$('round-prompt').textContent='WATCH THE DROP';$('answer-hint').textContent='Watch the objects land, then enter your estimate.';const token=renderToken;view.replay(()=>showReady(token))});
$('rotate').addEventListener('click',()=>view.rotate());
function showSummary(){$('drop-overlay').hidden=true;grid.hidden=true;summary.hidden=false;ready=false;submitted=true;updateHud();summary.replaceChildren();const h=document.createElement('h2');h.textContent='CHALLENGE COMPLETE!';const n=document.createElement('div');n.className='final-score';n.textContent=totalScore(results)+' / '+MAX_SCORE;const p=document.createElement('p');p.textContent=mode==='daily'?(practiceDaily?'Daily practice complete. Your first daily result is unchanged.':'Your daily score is saved on this device.'):'Unlimited personal best: '+Math.max(totalScore(results),Number(readStore('da_count_unlimited_best',0))||0)+' / '+MAX_SCORE;const cards=document.createElement('div');cards.className='summary-grid';results.forEach((r,i)=>{let card=document.createElement('div');let lab=document.createElement('span');lab.textContent='ROUND '+(i+1);let pts=document.createElement('strong');pts.textContent=r.score;let info=document.createElement('span');info.textContent='Guess '+r.guess+' · Actual '+r.actual;card.append(lab,pts,info);cards.append(card)});const actions=document.createElement('div');actions.className='summary-actions';const again=document.createElement('button');again.className='button primary';again.textContent='Play Unlimited';again.addEventListener('click',()=>startMode('unlimited'));const daily=document.createElement('button');daily.className='secondary';daily.textContent='Replay today (practice)';daily.addEventListener('click',()=>startMode('daily',{practice:true}));const home=document.createElement('a');home.className='secondary';home.href='../../';home.textContent='All games';actions.append(again,daily,home);summary.append(h,n,p,cards,actions);summary.scrollIntoView({block:'center',behavior:'smooth'})}
$('daily-mode').addEventListener('click',()=>{if(mode!=='daily')startMode('daily')});
$('unlimited-mode').addEventListener('click',()=>{if(mode!=='unlimited')startMode('unlimited')});
$('help-button').addEventListener('click',()=>$('help').showModal());$('close-help').addEventListener('click',()=>$('help').close());
$('fullscreen').addEventListener('click',async()=>{try{if(document.documentElement.classList.contains('game-focus')){document.documentElement.classList.remove('game-focus');if(document.fullscreenElement)await document.exitFullscreen()}else{document.documentElement.classList.add('game-focus');if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen().catch(()=>{})}}catch{}finally{syncFullscreen()}});
function syncFullscreen(){$('fullscreen').textContent=document.documentElement.classList.contains('game-focus')?'⛶ Exit full screen':'⛶ Full screen';window.dispatchEvent(new Event('resize'))}document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.documentElement.classList.remove('game-focus');syncFullscreen()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.documentElement.classList.contains('game-focus')){document.documentElement.classList.remove('game-focus');syncFullscreen()}});
addEventListener('pagehide',e=>{if(!e.persisted)view.dispose()});startMode(mode);
