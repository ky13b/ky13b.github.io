import{dateKey,readStore,dailySeed,validDaily,totalScore,points as scorePoints}from './core.js?v=3';
import {unfoldSeed,validUnfold} from './unfold-model.js?v=2';
import {packSeed,validPack} from './pack-model.js?v=2';
import{runPreviews}from './visuals.js?v=15';
const day=dateKey();
document.getElementById('today-date').textContent=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date());
const dailyKeys={count:'da_count_daily_',stack:'da_stack_daily_',catch:'da_catch_v4_daily_',roll:'da_roll_daily_v4_',explode:'da_explode_v4_daily_',unfold:'da_unfold_daily_',pack:'da_pack_daily_',tile:'da_tile_daily_',board:'da_board_daily_v3_'};
const bestKeys={count:'da_count_unlimited_best',stack:'da_stack_unlimited_best',catch:'da_catch_v4_unlimited_best',roll:'da_roll_best_v4',explode:'da_explode_v4_unlimited_best',unfold:'da_unfold_unlimited_best',pack:'da_pack_unlimited_best',tile:'da_tile_unlimited_best',board:'da_board_unlimited_best'};
const defaults={count:'Ready for five rounds',stack:'Ready to stack',catch:'Ready for five rounds',roll:'Ready for five rounds',explode:'Ready for five rounds',unfold:'Ready for five rounds',pack:'Ready for five rounds',tile:'Ready for five rounds',board:'Ready for five rounds'};
const names={count:'Count It',stack:'Stack It',catch:'Catch It',roll:'Roll It',explode:'Explode It',unfold:'Unfold It',pack:'Unpack It',tile:'Tile It',board:'Board It'};
function updateCard(card,mode){
 const game=card.dataset.game,record=readStore(dailyKeys[game]+day);let points='—',status=defaults[game],unit=game==='stack'?'cm':'/ 500';
 if(mode==='daily'){
  if(game==='stack'&&Number.isFinite(record?.best)&&record.best>=0){points=Math.round(record.best);status=record.index>=20||record.lives===0?'Today complete':Math.min(record.index||0,20)+' / 20 pieces placed'}
  else if((game!=='count'||validDaily(record,dailySeed(day)))&&(game!=='unfold'||validUnfold(record,unfoldSeed(day)))&&(game!=='pack'||validPack(record,packSeed(day),scorePoints))&&Array.isArray(record?.results)&&record.results.length>0&&record.results.length<=5&&record.results.every(r=>Number.isInteger(r.score)&&r.score>=0&&r.score<=100)){points=totalScore(record.results);status=record.results.length===5?'Today complete':record.results.length+' / 5 rounds completed'}
 }else{const score=readStore(bestKeys[game],null);if(Number.isFinite(score)&&score>=0){points=Math.round(score);status='Personal best'}else status='Fresh challenge every time'}
 card.querySelector('.arcade-card-badge').textContent=mode==='daily'?'TODAY’S CHALLENGE':'UNLIMITED PLAY';
 card.querySelector('.score-label').textContent=mode==='daily'?'YOUR DAILY SCORE':'YOUR BEST SCORE';
 const strong=card.querySelector('.score-value'),small=document.createElement('small');small.textContent=unit;strong.replaceChildren(document.createTextNode(points+' '),small);
 card.querySelector('.score-status').textContent=status;const action=card.querySelector('.arcade-play'),icon=document.createElement('b');icon.textContent='▶';icon.setAttribute('aria-hidden','true');action.replaceChildren(document.createTextNode((mode==='daily'?'Play ':'Start ')+names[game]+' '),icon);
 const url=new URL(card.href);url.searchParams.set('mode',mode);card.href=url.href;
}
function setMode(mode){for(const k of ['daily','unlimited'])document.getElementById(k+'-mode').setAttribute('aria-pressed',String(k===mode));for(const card of document.querySelectorAll('.arcade-card'))updateCard(card,mode)}
document.getElementById('daily-mode').onclick=()=>setMode('daily');document.getElementById('unlimited-mode').onclick=()=>setMode('unlimited');
setMode('daily');runPreviews([...document.querySelectorAll('canvas[data-preview]')]);
