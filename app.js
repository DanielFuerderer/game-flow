const KEY='game-flow-v2',OLD_KEY='game-flow-v1';
const blank=()=>({game:'qwirkle',players:[],rounds:[{}],selected:null});
let state;try{state=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLD_KEY))||blank()}catch{state=blank()}
const $=id=>document.getElementById(id);
const persist=()=>localStorage.setItem(KEY,JSON.stringify(state));
const current=()=>state.rounds[state.rounds.length-1];
const completed=id=>state.rounds.filter(r=>r._phases?.[id]===true).length;
const phaseOf=id=>Math.min(10,1+completed(id));
const total=id=>state.rounds.reduce((sum,r)=>sum+(r[id]??0),0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){
 $('game').value=state.game;
 $('rules').textContent=state.game==='qwirkle'?'Qwirkle: höchste Punktzahl gewinnt.':'Phase 10: zuerst alle Phasen schaffen, bei Gleichstand weniger Strafpunkte.';
 $('roundTitle').textContent='Runde '+state.rounds.length;
 $('phaseControl').classList.toggle('hidden',state.game!=='phase10');
 const r=current(),done=state.players.filter(p=>r[p.id]!==undefined).length;
 $('progress').textContent=done+' von '+state.players.length+' Spielern erfasst';
 $('players').innerHTML=state.players.map(p=>'<button data-id="'+p.id+'" class="'+(r[p.id]!==undefined?'done':'')+' '+(state.selected===p.id?'active':'')+'">'+esc(p.name)+'<small>'+(state.game==='phase10'?(completed(p.id)>=10?'✓ Fertig':('Phase '+Math.min(10,1+state.rounds.slice(0,-1).filter(x=>x._phases?.[p.id]===true).length))+' · '):'')+(r[p.id]===undefined?'○ Offen':'✓ '+r[p.id]+' Punkte')+'</small></button>').join('');
 document.querySelectorAll('#players button').forEach(b=>b.onclick=()=>{state.selected=b.dataset.id;persist();render()});
 const player=state.players.find(p=>p.id===state.selected);
 const phase=player?Math.min(10,1+state.rounds.slice(0,-1).filter(x=>x._phases?.[player.id]===true).length):1;
 $('phaseLabel').textContent=player?(player.name+': Phase '+phase+' geschafft'):'Phase geschafft';
 $('phaseDone').disabled=!player||completed(player?.id)>=10;
 $('phaseDone').checked=player?(completed(player.id)>=10?false:r._phases?.[player.id]??true):true;
 $('selectedTitle').textContent=player?'Punkte für '+player.name:'Spieler auswählen';
 const values=state.game==='qwirkle'?Array.from({length:21},(_,i)=>i):Array.from({length:21},(_,i)=>i*5);
 $('quick').innerHTML=values.map(n=>'<button data-value="'+n+'" '+(!player?'disabled':'')+'>'+n+'</button>').join('');
 document.querySelectorAll('#quick button').forEach(b=>b.onclick=()=>record(Number(b.dataset.value)));
 $('custom').disabled=!player;$('save').disabled=!player;
 $('next').disabled=!state.players.length||done!==state.players.length;
 const sorted=[...state.players].sort((a,b)=>state.game==='qwirkle'?total(b.id)-total(a.id):(completed(b.id)-completed(a.id)||total(a.id)-total(b.id)));
 $('scores').innerHTML=sorted.length?'<table><tr><th>Platz</th><th>Spieler</th>'+(state.game==='phase10'?'<th>Phase</th>':'')+'<th>Punkte</th></tr>'+sorted.map((p,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(p.name)+'</td>'+(state.game==='phase10'?'<td>'+(completed(p.id)>=10?'Fertig':phaseOf(p.id))+'</td>':'')+'<td>'+total(p.id)+'</td></tr>').join('')+'</table>':'Noch keine Spieler vorhanden.';
 $('history').innerHTML=state.rounds.map((round,i)=>'<details '+(i===state.rounds.length-1?'open':'')+'><summary>Runde '+(i+1)+' ('+state.players.filter(p=>round[p.id]!==undefined).length+'/'+state.players.length+')</summary><table>'+state.players.map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+(round[p.id]??'–')+(state.game==='phase10'&&round[p.id]!==undefined?(round._phases?.[p.id]?' · ✓ Phase geschafft':' · ↻ Wiederholen'):'')+'</td>'+(i<state.rounds.length-1?'<td><button data-edit="'+i+':'+p.id+'">Ändern</button></td>':'')+'</tr>').join('')+'</table></details>').join('');
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const [i,id]=b.dataset.edit.split(':');const v=prompt('Punkte korrigieren',state.rounds[Number(i)][id]??'');if(v===null)return;const n=Number(v);if(!Number.isInteger(n)||n<0)return alert('Bitte eine nichtnegative ganze Zahl eingeben.');state.rounds[Number(i)][id]=n;if(state.game==='phase10'){const completedHere=confirm('Hat der Spieler die Phase in dieser Runde geschafft?');state.rounds[Number(i)]._phases??={};state.rounds[Number(i)]._phases[id]=completedHere}persist();render()});
}
function record(n){if(!state.selected||!Number.isInteger(n)||n<0)return;const id=state.selected;current()[id]=n;if(state.game==='phase10'){current()._phases??={};current()._phases[id]=completed(id)<10&&$('phaseDone').checked;}const idx=state.players.findIndex(p=>p.id===id);state.selected=state.players.find((p,i)=>i>idx&&current()[p.id]===undefined)?.id||state.players.find(p=>current()[p.id]===undefined)?.id||null;persist();render()}
$('phaseDone').onchange=()=>{if(state.selected&&current()[state.selected]!==undefined){current()._phases??={};current()._phases[state.selected]=$('phaseDone').checked;persist();render()}};
$('save').onclick=()=>{if($('custom').value.trim()==='')return;record(Number($('custom').value));$('custom').value=''};
$('add').onclick=()=>{const name=$('name').value.trim();if(!name)return;state.players.push({id:crypto.randomUUID(),name});$('name').value='';persist();render()};
$('name').onkeydown=e=>{if(e.key==='Enter')$('add').click()};
$('game').onchange=e=>{if(state.rounds.some(r=>state.players.some(p=>r[p.id]!==undefined))&&!confirm('Spiel wechseln und bisherige Punkte zurücksetzen?')){render();return}state.game=e.target.value;state.rounds=[{}];state.selected=null;persist();render()};
$('new').onclick=()=>{if(!confirm('Neues Spiel starten? Alle bisherigen Runden werden gelöscht.'))return;state.rounds=[{}];state.selected=null;persist();render()};
$('next').onclick=()=>{if(state.players.some(p=>current()[p.id]===undefined))return;state.rounds.push({});state.selected=null;persist();render()};
render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});