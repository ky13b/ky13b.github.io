import {dateKey,freshSeed,readStore,saveStore} from './core.js?v=3';
import {Tower,SHAPES,bounds,pieceFor,stackSeed} from './stack-physics.js';
import {makeStackView} from './stack-view.js';
import {StackQueue,validQueue,ROTATION_STEP,snapAngle,normalizeAngle} from './stack-queue.js';
const $=id=>document.getElementById(id),date=dateKey(),dailyKey='da_stack_daily_'+date,officialSeed=stackSeed(date),grid=document.querySelector('.stack-grid');
let mode=new URLSearchParams(location.search).get('mode')==='unlimited'?'unlimited':'daily',seed=0,index=0,lives=3,best=0,tower=new Tower(),queue=new StackQueue(),current=null,x=0,angle=0,busy=false,done=false,practice=false,resetView=true,checkpoint=[],pending=null,bannerUntil=0,prev=0,acc=0,af=0;
const view=makeStackView($('tower'),moveTo,rotateBy,drop);
$('renderer-note').hidden=!view.fallback;
const controlled=['move-left','move-right','turn-left','turn-right','center-piece','drop'];
function valid(data){
 if(!data||data.seed!==officialSeed||!Number.isInteger(data.index)||data.index<0||data.index>20||!Number.isInteger(data.lives)||data.lives<0||data.lives>3||!Number.isFinite(data.best)||data.best<0||!Array.isArray(data.snapshot)||data.snapshot.length>20)return false;
 if(data.queue!==undefined&&!validQueue(data.queue,data.index))return false;
 return data.snapshot.every(p=>Number.isInteger(p.shapeId)&&SHAPES[p.shapeId]&&Number.isInteger(p.color)&&[p.x,p.y,p.angle].every(Number.isFinite)&&Math.abs(p.x)<10&&p.y>=0&&p.y<100);
}
function persist(){
 if(mode==='daily'&&!practice)saveStore(dailyKey,{seed,index,lives,best,snapshot:tower.snapshot(),queue:queue.snapshot(),heldX:x,heldAngle:snapAngle(angle)});
 if(mode==='unlimited')saveStore('da_stack_unlimited_best',Math.max(best,Number(readStore('da_stack_unlimited_best',0))||0));
}
function shapeIcon(piece,target){
 target.replaceChildren();if(!piece)return;const shape=SHAPES[piece.shapeId],b=bounds(shape),w=b.right-b.left,h=b.top-b.bottom,ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',[-w/2-.25,-h/2-.25,w+.50,h+.50].join(' '));svg.setAttribute('aria-hidden','true');
 const g=document.createElementNS(ns,'g');g.setAttribute('transform','scale(1,-1) translate('+(-(b.right+b.left)/2)+' '+(-(b.top+b.bottom)/2)+')');svg.append(g);
 const color='#'+piece.color.toString(16).padStart(6,'0');
 function attr(el){el.setAttribute('fill',color);el.setAttribute('stroke','#e0f8ff');el.setAttribute('stroke-opacity','.3');el.setAttribute('stroke-width','.035');g.append(el)}
 if(shape.rects)for(const [x,y,w,h] of shape.rects){const el=document.createElementNS(ns,'rect');for(const [k,v] of Object.entries({x:x+.014,y:y+.014,width:w-.028,height:h-.028,rx:.04}))el.setAttribute(k,String(v));attr(el)}else{const el=document.createElementNS(ns,'polygon');el.setAttribute('points',shape.poly.map(p=>p.join(',')).join(' '));attr(el)}
 target.append(svg);
}
function setEnabled(){for(const id of controlled)$(id).disabled=busy||done;$('restart').disabled=busy;$('bank-piece').disabled=busy||done||queue.used;updateBank()}
function updateAngle(){$('angle-number').textContent=Math.round(snapAngle(angle)*180/Math.PI)+'°'}
function updateBank(){const banked=queue.bankId===null?null:pieceFor(seed,queue.bankId);$('bank-name').textContent=banked?SHAPES[banked.shapeId].name:'Empty';shapeIcon(banked,$('bank-preview'));$('bank-piece').textContent=queue.used?'BANK USED THIS TURN':banked?'⇄ Swap banked piece':'⇩ Bank current piece';$('bank-state').textContent=queue.used?'Available after next drop':banked?'One swap per turn':'Save this piece for later';$('bank-piece').setAttribute('aria-label',queue.used?'Bank already used this turn':banked?'Swap current and banked piece':'Bank current piece')}
function updateHud(){
 $('best-height').textContent=String(best);$('current-height').textContent=Math.round(tower.height*10)+' cm';$('piece-number').textContent=mode==='daily'?Math.min(index+1,20)+' / 20':String(index+1)+' / ∞';
 const life=$('lives');life.replaceChildren();for(let n=0;n<3;n++){const v=document.createElement('span');v.className=n<lives?'':'lost';v.textContent='●';life.append(v)}life.setAttribute('aria-label',lives+' falls left');$('mode-name').textContent=mode==='daily'?(practice?'PRACTICE':'DAILY'):'UNLIMITED';
}
function showBanner(text,bad=false){const b=$('stack-banner');b.classList.toggle('bad',bad);b.textContent=text;b.hidden=false;bannerUntil=performance.now()+1250}
function preparePiece(restore=false){
 if(lives===0||(mode==='daily'&&index>=20)){finish();return}
 current=pieceFor(seed,queue.currentId);if(!restore){x=0;angle=0}angle=snapAngle(angle);busy=false;done=false;
 $('shape-name').textContent=SHAPES[current.shapeId].name;shapeIcon(current,$('held-preview'));
 const upcoming=mode==='daily'&&index>=19&&(queue.bankId!==null||queue.used)?null:pieceFor(seed,queue.nextId);
 $('next-name').textContent=upcoming?SHAPES[upcoming.shapeId].name:'Final piece';shapeIcon(upcoming,$('next-preview'));
 $('round-prompt').textContent='POSITION THE PIECE';$('control-hint').textContent='Position and rotate the piece. Release or press Drop.';$('visual-hint').textContent='Drag to move; release to drop. Scroll or twist in 45° steps.';updateAngle();updateHud();setEnabled();
}
function startMode(m,options={}){
 const priorSeed=seed;mode=m;practice=!!options.practice;seed=m==='daily'?officialSeed:freshSeed();if(m==='unlimited'&&seed===priorSeed)seed=(seed+1)>>>0;index=0;lives=3;best=0;queue=new StackQueue();x=0;angle=0;busy=false;done=false;current=null;pending=null;bannerUntil=0;$('stack-banner').hidden=true;resetView=true;
 tower.reset();const data=m==='daily'&&!practice?readStore(dailyKey):null;
 if(valid(data)){index=data.index;lives=data.lives;best=data.best;tower.reset(data.snapshot.map(p=>({...p,angle:normalizeAngle(p.angle)})));queue=new StackQueue(index,data.queue);x=Number.isFinite(data.heldX)?Math.max(-4.8,Math.min(4.8,data.heldX)):0;angle=snapAngle(data.heldAngle)}
 for(const k of ['daily','unlimited'])$(k+'-mode').setAttribute('aria-pressed',String(k===m));
 try{let url=new URL(location.href);url.searchParams.set('mode',m);history.replaceState(null,'',url)}catch{}
 $('daily-note').textContent=m==='daily'?(practice?'Practice: the original daily score stays unchanged.':'Daily · '+date+' (UTC) · 20 drop attempts · Bank once per turn · Three falls.'):'Unlimited · Fresh sequence every start · Bank once per turn · Three falls per run.';
 $('summary').hidden=true;grid.hidden=false;preparePiece(true)
}
function moveTo(v){if(!busy&&!done){x=Math.max(-4.8,Math.min(4.8,v));if(mode==='daily'&&!practice)persist()}}
function rotateBy(v){if(!busy&&!done&&v){angle=snapAngle(angle+Math.round(v/ROTATION_STEP)*ROTATION_STEP);updateAngle();if(mode==='daily'&&!practice)persist()}}
function bankPiece(){if(busy||done||!current||queue.used)return;const wasEmpty=queue.bankId===null;if(!queue.hold())return;preparePiece();persist();showBanner(wasEmpty?'PIECE BANKED · READY FOR NEXT':'SWAPPED WITH BANK',false)}
function drop(){
 if(busy||done||!current)return;checkpoint=tower.snapshot();busy=true;acc=0;pending=null;$('round-prompt').textContent='HOLD STEADY…';$('control-hint').textContent='Wait for the physics to settle.';$('visual-hint').textContent='Watch the tower balance.';$('stack-banner').hidden=true;tower.drop(current,x,angle);setEnabled();
}
function resolve(result){
 if(!result.ok){
  tower.reset(checkpoint);resetView=true;lives--;showBanner(lives?'Tower restored · '+lives+' falls left':'Three falls · run complete',true);
 }else{
  let old=best;best=Math.max(best,result.height);showBanner(best>old?'NEW HEIGHT · '+best+' cm':'STABLE · '+result.height+' cm');
 }
 index++;queue.advance();x=0;angle=0;pending=null;busy=false;preparePiece();persist();
}
function finish(){
 done=true;busy=false;current=null;updateHud();setEnabled();grid.hidden=true;const summary=$('summary');summary.hidden=false;summary.replaceChildren();
 const heading=document.createElement('h2');heading.textContent=lives===0?'TOWER COMPLETE':'DAILY COMPLETE';
 const score=document.createElement('div');score.className='stack-summary-score';score.textContent=best+' cm';
 const note=document.createElement('p');note.className='stack-summary-sub';note.textContent='Tallest stable tower · '+tower.items.length+' pieces placed · '+(3-lives)+' falls';
 const detail=document.createElement('p');detail.textContent=mode==='daily'?(practice?'Practice complete; original daily unchanged.':'Your daily result is saved on this device.'):'Unlimited best: '+(Number(readStore('da_stack_unlimited_best',0))||best)+' cm';
 const buttons=document.createElement('div');buttons.className='summary-actions';
 const again=document.createElement('button');again.className='button primary';again.textContent='Play Unlimited';again.addEventListener('click',()=>startMode('unlimited'));
 const daily=document.createElement('button');daily.className='secondary';daily.textContent='Replay daily (practice)';daily.addEventListener('click',()=>startMode('daily',{practice:true}));
 const home=document.createElement('a');home.href='../../';home.className='secondary';home.textContent='All games';buttons.append(again,daily,home);summary.append(heading,score,note,detail,buttons);
}
$('move-left').addEventListener('click',()=>moveTo(x-.20));$('move-right').addEventListener('click',()=>moveTo(x+.20));$('turn-left').addEventListener('click',()=>rotateBy(ROTATION_STEP));$('turn-right').addEventListener('click',()=>rotateBy(-ROTATION_STEP));$('bank-piece').addEventListener('click',bankPiece);$('center-piece').addEventListener('click',()=>moveTo(0));$('drop').addEventListener('click',drop);
$('restart').addEventListener('click',()=>{if(!busy){if(mode==='daily'&&!practice){startMode('daily',{practice:true})}else startMode(mode,{practice})}});
$('daily-mode').addEventListener('click',()=>{if(mode!=='daily'||practice)startMode('daily')});$('unlimited-mode').addEventListener('click',()=>startMode('unlimited'));
document.addEventListener('keydown',e=>{
 if($('help').open||e.altKey||e.ctrlKey||e.metaKey||done||busy)return;
 switch(e.key.toLowerCase()){case 'arrowleft':e.preventDefault();moveTo(x-.18);break;case 'arrowright':e.preventDefault();moveTo(x+.18);break;case 'q':e.preventDefault();rotateBy(ROTATION_STEP);break;case 'e':case 'r':e.preventDefault();rotateBy(-ROTATION_STEP);break;case 'h':e.preventDefault();if(!e.repeat)bankPiece();break;case ' ':case 'enter':if(e.target?.closest('button,a')&&e.target!==$('drop'))return;e.preventDefault();if(!e.repeat)drop();break;}
});
$('help-button').addEventListener('click',()=>$('help').showModal());$('close-help').addEventListener('click',()=>$('help').close());
function syncFull(){$('fullscreen').textContent=document.documentElement.classList.contains('game-focus')?'⛶ Exit full screen':'⛶ Full screen'}
$('fullscreen').addEventListener('click',async()=>{try{const h=document.documentElement;if(h.classList.contains('game-focus')){h.classList.remove('game-focus');if(document.fullscreenElement)await document.exitFullscreen()}else{h.classList.add('game-focus');await h.requestFullscreen?.().catch(()=>{})}}catch{}finally{syncFull()}});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.documentElement.classList.remove('game-focus');syncFull()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.documentElement.classList.remove('game-focus');syncFull()}});
function frame(now){
 af=requestAnimationFrame(frame);const dt=Math.min(.17,Math.max(0,(now-(prev||now))/1000));prev=now;if(document.hidden||done)return;
 if(busy&&!pending){acc+=dt;while(acc>=1/60){acc-=1/60;const res=tower.step(1/60);if(res){pending={res,at:now+(res.ok?0:550)};break}}}
 if(pending&&now>=pending.at)resolve(pending.res);
 if(bannerUntil&&now>bannerUntil){$('stack-banner').hidden=true;bannerUntil=0}
 if(!done){const heldY=tower.height+.92-(current?bounds(SHAPES[current.shapeId],angle).bottom:0);view.draw({tower,piece:current,x,angle,heldY,busy,done,reset:resetView});resetView=false}
}
addEventListener('pagehide',e=>{if(!e.persisted){cancelAnimationFrame(af);view.dispose()}});
startMode(mode);af=requestAnimationFrame(frame);
