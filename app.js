'use strict';
const KEY='game-flow-v3',OLD='game-flow-v2',COLORS=['#f18a5b','#5b8de9','#a176e9','#2eaa91','#e5ad39','#d56c9c','#4f9cb7','#8d9d4c'];
const $=id=>document.getElementById(id);
const blank=(game='qwirkle',players=[])=>({game,players,rounds:[{}],selected:null,startedAt:Date.now(),elapsedMs:0,running:true,finished:false});
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;':'&quot;',"'":'&#39;'}[c]));
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
let state=read(KEY)||read(OLD)||blank(),archive=read(KEY+'-archive')||[];
if(!Array.isArray(state.rounds)||!Array.isArray(state.players))state=blank();
if(state.startedAt===undefined){state.startedAt=Date.now();state.elapsedMs=0;state.running=true;state.finished=false}
state.players=state.players.map((p,i)=>({...p,id:p.id||String(i),color:p.color||COLORS[i%COLORS.length]}));
const persist=()=>{localStorage.setItem(KEY,JSON.stringify(state));localStorage.setItem(KEY+'-archive',JSON.stringify(archive))};
const round=()=>state.rounds[state.rounds.length-1];
const score=id=>state.rounds.reduce((n,r)=>n+(Number(r[id])||0),0);
const completed=id=>state.rounds.filter(r=>r._phases?.[id]===true).length;
const phaseAt=(id,idx)=>Math.min(10,1+state.rounds.slice(0,idx).filter(r=>r._phases?.[id]===true).length);
const duration=()=>state.elapsedMs+(state.running&&!state.finished?Math.max(0,Date.now()-state.startedAt):0);
const time=ms=>{let s=Math.floor(ms/1000);return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].filter((_,i)=>i>0||s>=3600).map(x=>String(x).padStart(2,'0')).join(':')};
function ranks(){return [...state.players].sort((a,b)=>state.game==='qwirkle'?score(b.id)-score(a.id):(completed(b.id)-completed(a.id)||score(a.id)-score(b.id)))}
function render(){
$('game').value=state.game;$('game').disabled=state.finished;
$('gameTitle').textContent=state.game==='phase10'?'Phase 10':'Qwirkle';
$('subtitle').textContent=state.finished?'Abgeschlossene Partie':state.running?'Viel Spaß beim Spielen!':'Spiel pausiert';
$('timer').textContent=time(duration());$('pause').textContent=state.running?'⏸ Pause':'▶ Weiter';$('pause').disabled=state.finished;
$('rankingRule').textContent=state.game==='qwirkle'?'↑ Meiste Punkte':'↑ Phase · ↓ Strafpunkte';
$('roundTitle').textContent='🎯 Runde '+state.rounds.length;
const r=round(),count=state.players.filter(p=>r[p.id]!==undefined).length;
$('progress').textContent=count+' / '+state.players.length+' erfasst';
$('players').innerHTML=state.players.length?state.players.map(p=>{const done=r[p.id]!==undefined;const ph=phaseAt(p.id,state.rounds.length-1);return '<button class="player '+(state.selected===p.id?'selected':'')+'" data-id="'+safe(p.id)+'"><span class="avatar" style="background:'+p.color+'">'+safe(p.name.charAt(0).toUpperCase())+'</span><span class="meta"><strong>'+safe(p.name)+'</strong><small>'+(state.game==='phase10'?(completed(p.id)>=10?'Alle Phasen geschafft · ':'Phase '+ph+' · '):'')+(done?r[p.id]+' Punkte':'Noch offen')+'</small></span><span class="status">'+(done?'✅':'○')+'</span></button>'}).join(''):'<div class="empty">Füge Mitspieler hinzu, um loszulegen.</div>';
document.querySelectorAll('.player').forEach(b=>b.onclick=()=>{if(state.finished)return;state.selected=b.dataset.id;persist();render()});
const p=state.players.find(p=>p.id===state.selected);
$('selectedTitle').textContent=p?'✏️ Punkte für '+p.name:'👆 Spieler antippen';
$('phaseBox').classList.toggle('hidden',state.game!=='phase10'||!p);
if(p){const ph=phaseAt(p.id,state.rounds.length-1);$('phaseLabel').textContent=completed(p.id)>=10?'Alle Phasen bereits geschafft':'Phase '+ph+' geschafft';$('phaseDone').disabled=completed(p.id)>=10;$('phaseDone').checked=r._phases?.[p.id]??true;}
const nums=Array.from({length:21},(_,i)=>state.game==='qwirkle'?i:i*5);
$('quick').innerHTML=nums.map(n=>'<button data-points="'+n+'" '+(!p||state.finished?'disabled':'')+'>'+n+'</button>').join('');
document.querySelectorAll('[data-points]').forEach(b=>b.onclick=()=>record(Number(b.dataset.points)));
$('save').disabled=!p||state.finished;$('custom').disabled=!p||state.finished;$('add').disabled=state.finished;$('name').disabled=state.finished;
$('next').disabled=state.finished||!state.players.length||count!==state.players.length;
$('finish').disabled=state.finished||!state.players.length;
$('roundPanel').classList.toggle('hidden',state.finished);
const list=ranks();$('scores').innerHTML=list.length?list.map((p,i)=>'<div class="score"><span style="font-weight:850;color:#8291a7;width:22px">'+(i+1)+'.</span><span class="avatar" style="background:'+p.color+'">'+safe(p.name[0].toUpperCase())+'</span><span class="name"><b>'+safe(p.name)+'</b><small>'+(state.game==='phase10'?(completed(p.id)>=10?'✓ Alle Phasen':'Phase '+Math.min(10,1+completed(p.id))):'Gesamtpunkte')+'</small></span><strong>'+score(p.id)+'</strong></div>').join(''):'<div class="empty">Noch keine Punkte</div>';
$('history').innerHTML=state.rounds.map((r,i)=>'<details '+(i===state.rounds.length-1?'open':'')+'><summary>Runde '+(i+1)+' · '+state.players.filter(p=>r[p.id]!==undefined).length+'/'+state.players.length+'</summary>'+state.players.map(p=>'<div class="entry"><span>'+safe(p.name)+'</span><span>'+(r[p.id]??'–')+(state.game==='phase10'&&r[p.id]!==undefined?(r._phases?.[p.id]?' · ✓ Phase':' · ↻ Phase'):'')+' '+(!state.finished&&r[p.id]!==undefined?'<button data-edit="'+i+':'+safe(p.id)+'" style="padding:5px 8px;font-size:12px">Ändern</button>':'')+'</span></div>').join('')+'</details>').join('');
document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(b.dataset.edit));
$('finishedBanner').classList.toggle('hidden',!state.finished);
if(state.finished){const top=list[0],winners=list.filter(p=>state.game==='qwirkle'?score(p.id)===score(top.id):completed(p.id)===completed(top.id)&&score(p.id)===score(top.id));$('finishedBanner').textContent='🎉 '+winners.map(p=>p.name).join(' & ')+' '+(winners.length>1?'gewinnen!':'gewinnt!')+' · Spielzeit '+time(duration())}
$('archive').innerHTML=archive.length?archive.map((a,i)=>'<div class="archive-item"><b>'+(a.game==='phase10'?'Phase 10':'Qwirkle')+'</b> · '+new Date(a.endedAt).toLocaleDateString('de-DE')+'<div class="muted">'+safe(a.winner)+' · '+time(a.duration)+' · '+a.rounds+' Runden</div></div>').join(''):'<div class="empty">Hier erscheinen beendete Partien.</div>';
persist();
}
function record(n){if(state.finished||!state.selected||!Number.isInteger(n)||n<0)return;const id=state.selected;round()[id]=n;if(state.game==='phase10'){round()._phases??={};round()._phases[id]=completed(id)<10&&$('phaseDone').checked}const idx=state.players.findIndex(p=>p.id===id);state.selected=state.players.find((p,i)=>i>idx&&round()[p.id]===undefined)?.id||state.players.find(p=>round()[p.id]===undefined)?.id||null;$('custom').value='';render()}
function edit(value){const [i,id]=value.split(':');const r=state.rounds[Number(i)];const answer=prompt('Punkte korrigieren:',r[id]);if(answer===null)return;const n=Number(answer);if(!Number.isInteger(n)||n<0)return alert('Bitte eine ganze, nichtnegative Punktzahl eingeben.');r[id]=n;if(state.game==='phase10'){r._phases??={};r._phases[id]=confirm('Hat der Spieler die Phase geschafft?')}render()}
$('save').onclick=()=>{if($('custom').value.trim())record(Number($('custom').value))};
$('custom').onkeydown=e=>{if(e.key==='Enter')$('save').click()};
$('add').onclick=()=>{const name=$('name').value.trim();if(!name||state.finished)return;if(state.players.some(p=>p.name.toLowerCase()===name.toLowerCase()))return alert('Dieser Name ist bereits vorhanden.');state.players.push({id:globalThis.crypto?.randomUUID?.()||String(Date.now()),name,color:COLORS[state.players.length%COLORS.length]});$('name').value='';render()};
$('name').onkeydown=e=>{if(e.key==='Enter')$('add').click()};
$('phaseDone').onchange=()=>{if(state.selected&&round()[state.selected]!==undefined){round()._phases??={};round()._phases[state.selected]=$('phaseDone').checked;render()}};
$('next').onclick=()=>{if(state.players.some(p=>round()[p.id]===undefined))return;state.rounds.push({});state.selected=null;render()};
$('pause').onclick=()=>{if(state.running){state.elapsedMs=duration();state.running=false}else{state.startedAt=Date.now();state.running=true}render()};
$('finish').onclick=()=>{if(!confirm('Partie beenden und im Archiv speichern?'))return;state.elapsedMs=duration();state.running=false;state.finished=true;const list=ranks(),top=list[0],winners=list.filter(p=>state.game==='qwirkle'?score(p.id)===score(top.id):completed(p.id)===completed(top.id)&&score(p.id)===score(top.id));archive.unshift({game:state.game,endedAt:Date.now(),duration:state.elapsedMs,rounds:state.rounds.filter(r=>state.players.some(p=>r[p.id]!==undefined)).length,winner:winners.map(p=>p.name).join(' & '),snapshot:JSON.parse(JSON.stringify(state))});render()};
function newGame(game=state.game){if(!confirm('Neue Partie starten? Der aktuelle Spielstand wird ersetzt. Beende die Partie vorher, um sie zu archivieren.'))return;state=blank(game,state.players.map(p=>({...p})));render()}
$('newGame').onclick=()=>newGame();
$('game').onchange=e=>{const value=e.target.value;if(state.rounds.some(r=>state.players.some(p=>r[p.id]!==undefined))){if(!confirm('Spiel wechseln? Die bisherigen Runden werden zurückgesetzt.'))return render()}state=blank(value,state.players.map(p=>({...p})));render()};
$('archiveToggle').onclick=()=>{$('archivePanel').classList.toggle('hidden');$('archivePanel').scrollIntoView({behavior:'smooth'})};
$('closeArchive').onclick=()=>{$('archivePanel').classList.add('hidden')};
render();setInterval(()=>{if(state.running&&!state.finished)$('timer').textContent=time(duration())},1000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
