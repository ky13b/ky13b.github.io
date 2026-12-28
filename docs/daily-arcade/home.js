import {dateKey,readStore,dailySeed,validDaily,totalScore} from './core.js?v=3';
import {runPreviews} from './visuals.js';
const key=dateKey();const record=readStore('da_count_daily_'+key);
document.getElementById('today-date').textContent=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date());
const score=document.getElementById('daily-score'),status=document.getElementById('daily-status');
if(validDaily(record,dailySeed(key))&&record.results.length){score.innerHTML=totalScore(record.results)+' <small>/ 500</small>';status.textContent=record.results.length===5?'Today complete · play Unlimited next':record.results.length+' of 5 rounds completed'}
let mode='daily';
function setMode(m){mode=m;for(const k of ['daily','unlimited'])document.getElementById(k+'-mode').setAttribute('aria-pressed',String(k===m));for(const a of document.querySelectorAll('.play-link')){const url=new URL(a.href);url.searchParams.set('mode',m);a.href=url.href};document.querySelector('.feature-title .overline').textContent=m==='daily'?"TODAY'S CHALLENGE":'UNLIMITED PLAY';document.querySelector('.feature-bottom .play-link').innerHTML=(m==='daily'?'Play Count It':'Start Unlimited')+' <span aria-hidden="true">▶</span>'}
document.getElementById('daily-mode').addEventListener('click',()=>setMode('daily'));document.getElementById('unlimited-mode').addEventListener('click',()=>setMode('unlimited'));runPreviews([...document.querySelectorAll('canvas[data-preview]')]);
