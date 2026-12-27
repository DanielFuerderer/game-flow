'use strict';
const PHASES=[["Zwei Drillinge","3 3 3 + 7 7 7"],["Drilling + Viererfolge","5 5 5 + 2 3 4 5"],["Vierling + Viererfolge","8 8 8 8 + 4 5 6 7"],["Siebenerfolge","1 2 3 4 5 6 7"],["Achterfolge","2 3 4 5 6 7 8 9"],["Neunerfolge","1 2 3 4 5 6 7 8 9"],["Zwei Vierlinge","4 4 4 4 + 9 9 9 9"],["Sieben Karten einer Farbe","🔴 1 3 4 6 8 9 11"],["Fünfling + Zwilling","6 6 6 6 6 + 2 2"],["Fünfling + Drilling","9 9 9 9 9 + 3 3 3"]];
const CARD_GROUPS=[
[[3,3,3],[7,7,7]],
[[5,5,5],[2,3,4,5]],
[[8,8,8,8],[4,5,6,7]],
[[1,2,3,4,5,6,7]],
[[2,3,4,5,6,7,8,9]],
[[1,2,3,4,5,6,7,8,9]],
[[4,4,4,4],[9,9,9,9]],
[[1,3,4,6,8,9,11]],
[[6,6,6,6,6],[2,2]],
[[9,9,9,9,9],[3,3,3]]
];
function phaseCards(index){const colors=['rot','gruen','blau','gelb'];return '<div class="phase-card-groups">'+CARD_GROUPS[index].map((group,gi)=>'<div class="phase-card-group">'+group.map((value,ci)=>{const color=index===7?'rot':colors[(gi+ci)%4];return '<span class="phase-card-face '+color+'" role="img" aria-label="'+color+' Karte '+value+'"><span>'+value+'</span></span>'}).join('')+'</div>').join('<span class="phase-plus" aria-hidden="true">+</span>')+'</div>';}

const KEY='game-flow-preview-v4',OLD='game-flow-preview-v2',COLORS=['#f18a5b','#5b8de9','#a176e9','#2eaa91','#e5ad39','#d56c9c','#4f9cb7','#8d9d4c'];
const $=id=>document.getElementById(id);
const blank=(game='qwirkle',players=[])=>({game,players,rounds:[{}],selected:null,startedAt:Date.now(),elapsedMs:0,running:false,finished:false});
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
let state=read(KEY)||read(OLD)||blank(),archive=read(KEY+'-archive')||[];
let activeTurn=null,turnStarted=0;let soundEnabled=true;
if(!Array.isArray(state.rounds)||!Array.isArray(state.players))state=blank();
if(state.startedAt===undefined){state.startedAt=Date.now();state.elapsedMs=0;state.running=true;state.finished=false}
state.players=state.players.map((p,i)=>({...p,id:p.id||String(i),color:p.color||COLORS[i%COLORS.length]}));

const PROFILE_KEY='game-flow-profiles-v1';
let profiles=read(PROFILE_KEY)||[];
if(!Array.isArray(profiles))profiles=[];
function saveProfiles(){try{localStorage.setItem(PROFILE_KEY,JSON.stringify(profiles));return true}catch{alert('Profilspeicher voll. Bitte entferne ein Foto.');return false}}
profiles=profiles.map(p=>({...p,profileId:p.id,kind:'profile'}));
state.players=state.players.map(p=>p.kind?p:{...p,kind:profiles.some(q=>q.id===p.id)?'profile':'guest',profileId:profiles.some(q=>q.id===p.id)?p.id:null});
function rememberPlayers(){for(const p of state.players){if(p.kind==='profile'&&p.profileId===p.id&&!profiles.some(q=>q.id===p.id))profiles.push({...p})}saveProfiles()}
rememberPlayers();
function profilePlayer(name){return {id:crypto.randomUUID(),name,kind:'guest',profileId:null,color:COLORS[state.players.length%COLORS.length]}}
function playerLabel(p){return p.name+' · '+(p.kind==='profile'?'Profil':p.kind==='guest'?'Gast':'Altbestand')}
const palette=['#29252b','#62432e','#94633e','#d6ae58','#b54f30','#bfc0c4','#ffe0c5','#f2c49f','#d6a17a','#ae7652','#794c35',...COLORS];
function validColor(c,f){return palette.includes(c)?c:f}
function avatarMarkup(p){const a=p.appearance||{},hair=validColor(a.hair,'#62432e'),skin=validColor(a.skin,'#f2c49f'),shirt=validColor(a.shirt,'#5b8de9');if(typeof p.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.photo))return '<img alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" src="'+p.photo+'">';if(!p.appearance)return safe(p.name.charAt(0).toUpperCase());return '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#dbe2ed"/>'+(['long','medium'].includes(a.length)?'<rect x="14" y="7" width="36" height="'+(a.length==='long'?49:34)+'" rx="17" fill="'+hair+'"/>':'')+'<path d="M5 64 Q8 43 32 43 Q56 43 59 64" fill="'+shirt+'"/><ellipse cx="32" cy="29" rx="15" ry="19" fill="'+skin+'"/>'+(a.length!=='none'?'<path d="M16 28 Q9 5 32 6 Q54 6 48 28 L43 19 Q29 24 22 16Z" fill="'+hair+'"/>':'')+'<circle cx="26" cy="29" r="1.6" fill="#37302e"/><circle cx="38" cy="29" r="1.6" fill="#37302e"/><path d="M27 37 Q32 41 37 37" stroke="#995c50" stroke-width="1.5" fill="none"/></svg>'}
function openProfiles(){
 let dialog=$('profileDialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='profileDialog';dialog.style.cssText='width:min(440px,94vw);max-height:85dvh;overflow:auto;background:#17233d;color:white;border:1px solid #536480;border-radius:20px;padding:18px';document.body.append(dialog)}
 function list(){dialog.innerHTML='<div class="sectionhead"><h2>Spielerprofile</h2><button id="profileClose">Schließen</button></div><div id="profileList"></div><button id="profileNew" class="wide">＋ Neues Profil</button>'; $('profileClose').onclick=()=>dialog.close();$('profileNew').onclick=()=>edit();for(const p of profiles){const row=document.createElement('div');row.className='row';row.style.margin='10px 0';row.innerHTML='<span class="avatar" style="overflow:hidden;background:#536480">'+avatarMarkup(p)+'</span><b style="flex:1">'+safe(p.name)+'</b><button type="button">＋</button><button type="button">✎</button>';const [add,change]=row.querySelectorAll('button');add.disabled=state.players.some(q=>q.id===p.id);add.onclick=()=>{state.players.push({...p});render();window.gameFlowRefreshPickerPlayers?.();list()};change.onclick=()=>edit(p);$('profileList').append(row)}}
 function edit(p){let draft={...p,appearance:{hair:'#62432e',length:'short',skin:'#f2c49f',shirt:'#5b8de9',...p?.appearance}};dialog.innerHTML='<h2>Profil bearbeiten</h2><div id="profilePreview" class="avatar" style="width:100px;height:100px;margin:12px auto;overflow:hidden"></div><label>Name <input id="profileName" maxlength="24"></label><div id="profileOptions"></div><label>Foto auswählen <input id="profilePhoto" type="file" accept="image/*"></label><p><label>Selfie aufnehmen <input id="profileCamera" type="file" accept="image/*" capture="user"></label></p><button id="profileNoPhoto">Foto entfernen</button><div class="row"><button id="profileSave">Speichern</button><button id="profileBack">Zurück</button><button id="profileDelete">Löschen</button></div><p style="font-size:12px">Profilbilder aktiver Spieler werden beim Teilen der Partie mit den Teilnehmern geteilt.</p>'; $('profileName').value=p?.name||'';const ai=document.createElement('div');ai.innerHTML='<button type="button" id="diceAvatar">🎨 DiceBear-Avatar erstellen</button><button type="button" id="avatarGenerate">✨ Kostenloses Anime-Studio öffnen</button><p id="avatarStatus" role="status"></p>'; $('profileNoPhoto').after(ai);$('avatarGenerate').onclick=()=>{if(confirm('Kostenloses Hugging Face AnimeGANv2 Studio öffnen? Lade dort nur mit Zustimmung ein Foto hoch. Speichere das Ergebnis und wähle es hier als Profilfoto.'))window.open('https://huggingface.co/spaces/akhaliq/AnimeGANv2','_blank','noopener,noreferrer')};$('diceAvatar').onclick=async()=>{const button=$('diceAvatar'),status=$('avatarStatus');button.disabled=true;status.textContent='Avatar wird erstellt …';try{const a=draft.appearance;const params=new URLSearchParams({seed:p?.id||crypto.randomUUID(),hairColor:a.hair.slice(1),skinColor:a.skin.slice(1),clothesColor:a.shirt.slice(1),topVariant:({none:'shortFlat',short:'shortRound',medium:'bob',long:'straight01'})[a.length],topProbability:a.length==='none'?'0':'100',facialHairProbability:'0',accessoriesProbability:'0',mouthVariant:'smile',size:'256'});const response=await fetch('https://api.dicebear.com/11.x/avataaars/svg?'+params);if(!response.ok)throw Error();const url=URL.createObjectURL(await response.blob());try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=256;canvas.getContext('2d').drawImage(img,0,0,256,256);draft.photo=canvas.toDataURL('image/jpeg',.65);if(status.isConnected){preview();status.textContent='DiceBear-Avatar erstellt.'}}finally{URL.revokeObjectURL(url)}}catch{status.textContent='DiceBear nicht erreichbar. Der lokale Avatar bleibt verfügbar.'}finally{button.disabled=false}};const preview=()=>{$('profilePreview').innerHTML=avatarMarkup({...draft,name:$('profileName').value||'?'})};for(const [key,label,values] of [['hair','Haarfarbe',palette.slice(0,6)],['length','Haarlänge',['none','short','medium','long']],['skin','Hautfarbe',palette.slice(6,11)],['shirt','Kleidung',COLORS]]){const row=document.createElement('div');row.style.margin='12px 0';row.textContent=label+' ';for(const v of values){const b=document.createElement('button');b.type='button';b.style.cssText='min-height:32px;padding:5px;margin:3px;';if(key==='length')b.textContent=({none:'Keine',short:'Kurz',medium:'Mittel',long:'Lang'})[v];else{b.style.background=v;b.style.width='30px';b.setAttribute('aria-label',label+' '+v)}b.onclick=()=>{draft.appearance[key]=v;draft.photo=null;preview()};row.append(b)}$('profileOptions').append(row)}
 let loading=false;async function photo(e){const file=e.target.files[0];if(!file)return;loading=true;$('profileSave').disabled=true;try{const img=await createImageBitmap(file);const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const n=Math.min(img.width,img.height);canvas.getContext('2d').drawImage(img,(img.width-n)/2,(img.height-n)/2,n,n,0,0,256,256);draft.photo=canvas.toDataURL('image/jpeg',.65);img.close();preview()}catch{alert('Bild konnte nicht geöffnet werden.')}finally{loading=false;if($('profileSave'))$('profileSave').disabled=false}}$('profilePhoto').onchange=photo;$('profileCamera').onchange=photo;$('profileNoPhoto').onclick=()=>{draft.photo=null;preview()};$('profileBack').onclick=list;$('profileDelete').hidden=!p;$('profileDelete').onclick=()=>{if(p&&confirm('Profil aus der lokalen Auswahl löschen?')){profiles=profiles.filter(q=>q.id!==p.id);saveProfiles();list()}};$('profileSave').onclick=()=>{if(loading)return;const name=$('profileName').value.trim();if(!name)return;if(profiles.some(q=>q.id!==p?.id&&q.name.toLowerCase()===name.toLowerCase()))return alert('Name bereits vorhanden.');const next={...draft,name,id:p?.id||crypto.randomUUID(),kind:'profile',color:p?.color||COLORS[profiles.length%COLORS.length]};next.profileId=next.id;const old=profiles;profiles=[...profiles.filter(q=>q.id!==next.id),next];if(!saveProfiles()){profiles=old;return}state.players=state.players.map(q=>q.id===next.id?{...q,...next}:q);render();window.gameFlowRefreshPickerPlayers?.();list()};preview()}
 list();if(!dialog.open)dialog.showModal();
}
for(const host of [document.querySelector('.pickerPlayers'),document.querySelector('.gameSettingsMenu')]){if(host){const b=document.createElement('button');b.type='button';b.textContent='👤 Spielerprofile';b.className='wide';b.onclick=openProfiles;host.append(b)}}
window.gameFlowHasNoActiveGame=()=>state.finished||(!state.players.length&&!state.rounds.some(r=>Object.keys(r).some(k=>!k.startsWith('_'))));window.gameFlowStartSelected=game=>{localStorage.setItem('game-flow-last-type',game);stopTurn();state=blank(game,state.players.map(p=>({...p})));state.running=true;state.startedAt=Date.now();render()};window.gameFlowProfileChoices=()=>profiles.filter(p=>!state.players.some(q=>q.id===p.id)).map(p=>({id:p.id,name:p.name,avatar:avatarMarkup(p)}));window.gameFlowAddProfile=id=>{const p=profiles.find(q=>q.id===id);if(!p||state.players.some(q=>q.id===id))return false;state.players.push({...p});render();return true};window.gameFlowPickerPlayers=()=>state.players.map(p=>({id:p.id,name:playerLabel(p),avatar:avatarMarkup(p)}));window.gameFlowPickerRemove=id=>{state.players=state.players.filter(p=>p.id!==id);render()};window.gameFlowPickerClear=()=>{state.players=[];render()};window.gameFlowPickerAdd=name=>{name=name.trim();if(!name)return false;state.players.push(profilePlayer(name));render();return true};const SYNC_API='https://game-flow-sync.daniel-fuerderer.workers.dev/api/sessions';
let sessionId=new URL(location.href).searchParams.get('session'),sessionVersion=null,syncReady=false,syncBusy=false,syncPending=false,syncTimer=null,remoteApplying=false;
const syncStatus=()=>{const el=$('sessionStatus');if(el)el.textContent=sessionId?(syncReady?'● Gemeinsam · Live':'○ Verbinde …'):'○ Lokal'};
async function sessionRequest(method,body){
 const res=await fetch(SYNC_API+(sessionId?'/'+encodeURIComponent(sessionId):''),{method,headers:{'content-type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'});
 const data=await res.json();if(!res.ok){const error=new Error(data.error||'sync_error');error.data=data;throw error}return data;
}
function applyRemote(data){
 if(!data||!data.state||!Array.isArray(data.state.players)||!Array.isArray(data.state.rounds))return;
 remoteApplying=true;stopTurn();state=data.state;archive=Array.isArray(data.archive)?data.archive:[];sessionVersion=data.version;syncReady=true;render();remoteApplying=false;syncStatus();
}
async function refreshSession(){
 if(!sessionId||syncBusy||syncPending)return;
 try{const data=await sessionRequest('GET');if(data.version!==sessionVersion){if(data.state)applyRemote(data);else{sessionVersion=data.version;syncReady=true;syncStatus()}}}catch(e){syncReady=false;syncStatus()}
}
async function flushSession(){
 if(!sessionId||!syncReady||syncBusy||!syncPending)return;
 syncBusy=true;syncPending=false;
 const outgoing={version:sessionVersion,state:JSON.parse(JSON.stringify(state)),archive:JSON.parse(JSON.stringify(archive))};
 try{const data=await sessionRequest('PUT',outgoing);sessionVersion=data.version;syncReady=true}
 catch(e){if(e.data?.error==='version_conflict'){syncPending=false;if(e.data.current?.state)applyRemote(e.data.current);else sessionVersion=e.data.current?.version??sessionVersion;alert('Die Session wurde gleichzeitig auf einem anderen Gerät geändert. Der neuere Spielstand wurde geladen. Bitte deine Eingabe erneut vornehmen.')}else{syncPending=true;syncReady=false}}
 finally{syncBusy=false;syncStatus();if(syncPending&&syncReady)scheduleSessionSync()}
}
function scheduleSessionSync(){if(!sessionId||!syncReady||remoteApplying)return;syncPending=true;clearTimeout(syncTimer);syncTimer=setTimeout(flushSession,180)}
const persist=()=>{localStorage.setItem(KEY,JSON.stringify(state));localStorage.setItem(KEY+'-archive',JSON.stringify(archive));scheduleSessionSync()};
async function joinSession(id){sessionId=id;syncReady=false;syncStatus();try{const data=await sessionRequest('GET');if(data.state)applyRemote(data);else{sessionVersion=data.version;syncReady=true;syncStatus();render()}history.replaceState(null,'',location.pathname+'?session='+encodeURIComponent(id));return true}catch(e){sessionId=null;syncStatus();alert('Session konnte nicht geladen werden. Prüfe, ob die Cloudflare-Synchronisierung bereitsteht.');return false}}
async function createSession(){try{const res=await fetch(SYNC_API,{method:'POST',headers:{'content-type':'application/json'}});if(!res.ok)throw Error('create_failed');const data=await res.json();sessionId=data.id;sessionVersion=0;syncReady=true;syncStatus();history.replaceState(null,'',location.pathname+'?session='+encodeURIComponent(sessionId));syncPending=true;await flushSession();return sessionId}catch(e){sessionId=null;syncReady=false;syncStatus();alert('Cloud-Synchronisierung ist noch nicht verfügbar. Der lokale Spielstand bleibt erhalten.');return null}}
setInterval(refreshSession,1500);

const round=()=>state.rounds[state.rounds.length-1];
const score=id=>state.rounds.reduce((n,r)=>n+(Number(r[id])||0),0);
const completed=id=>Math.max(0,Math.min(10,state.rounds.filter(r=>r._phases?.[id]===true).length+(state.phaseAdjustments?.[id]||0)));
const phaseAt=(id,idx)=>Math.max(1,Math.min(10,1+state.rounds.slice(0,idx).filter(r=>r._phases?.[id]===true).length+(state.phaseAdjustments?.[id]||0)));
const turnTotals=()=>state.turnTotals??={};
function removePlayer(id){if(state.finished)return;const p=state.players.find(p=>p.id===id);if(!p)return;if(!confirm('Spieler „'+p.name+'“ entfernen? Seine Punkte in dieser Partie werden gelöscht.'))return;if(activeTurn===id)stopTurn();state.players=state.players.filter(p=>p.id!==id);for(const r of state.rounds){delete r[id];if(r._phases)delete r._phases[id]}if(state.turnTotals)delete state.turnTotals[id];if(state.phaseAdjustments)delete state.phaseAdjustments[id];if(state.selected===id)state.selected=null;render()}
function movePlayer(id,direction){if(state.finished)return;const i=state.players.findIndex(p=>p.id===id),j=i+direction;if(i<0||j<0||j>=state.players.length)return;[state.players[i],state.players[j]]=[state.players[j],state.players[i]];render()}

function stopTurn(){if(activeTurn&&turnStarted&&state.running&&!state.finished){turnTotals()[activeTurn]=(turnTotals()[activeTurn]||0)+Math.max(0,Date.now()-turnStarted)}activeTurn=null;turnStarted=0;persist()}
function startTurn(id){stopTurn();activeTurn=id;turnStarted=state.running&&!state.finished?Date.now():0}
const turnTime=id=>(turnTotals()[id]||0)+(activeTurn===id&&turnStarted&&state.running&&!state.finished?Date.now()-turnStarted:0);
const duration=()=>state.elapsedMs+(state.running&&!state.finished?Math.max(0,Date.now()-state.startedAt):0);
const time=ms=>{let s=Math.floor(ms/1000);return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].filter((_,i)=>i>0||s>=3600).map(x=>String(x).padStart(2,'0')).join(':')};
function ranks(){return [...state.players].sort((a,b)=>state.game!=='phase10'?(state.game==='backgammon'?score(a.id)-score(b.id):score(b.id)-score(a.id)):(completed(b.id)-completed(a.id)||score(a.id)-score(b.id)))}
let phaseEditorId=null;
let previousPlayerIds=new Set(state.players.map(p=>p.id));function render(){
document.body.classList.toggle('has-players',state.players.length>0);
$('game').value=state.game;$('game').disabled=state.finished;$('newGame').innerHTML=state.finished?'↻':'■';$('newGame').title=state.finished?'Neues Spiel':'Spiel beenden';$('newGame').setAttribute('aria-label',$('newGame').title);
$('gameTitle').textContent=({phase10:'Phase 10',qwirkle:'Qwirkle',frei:'Freies Spiel',skyjo:'Skyjo',wizard:'Wizard',backgammon:'Backgammon'})[state.game]||'Spiel';$('activeGameLogo').src=state.game==='backgammon'?'./backgammonspiel-kirschbaumholz.jpg':'./'+state.game+'.png';
$('subtitle').textContent=state.finished?'Abgeschlossene Partie':state.running?'Viel Spaß beim Spielen!':'Spiel pausiert';
$('timer').textContent=time(duration());$('pause').innerHTML=state.running?'<span aria-hidden="true">⏸</span>':'<span aria-hidden="true">▶</span>'; $('pause').setAttribute('aria-label',state.running?'Zeit pausieren':'Zeit fortsetzen');$('pause').title=state.running?'Zeit pausieren':'Zeit fortsetzen';$('pause').disabled=state.finished;
$('rankingRule').textContent=state.game==='backgammon'?'↓ Wenigste Strafpunkte':'↑ Meiste Punkte';$('rankingRule').classList.toggle('hidden',state.game==='phase10');
$('roundTitle').textContent='🎯 Runde '+state.rounds.length;
const r=round(),count=state.players.filter(p=>r[p.id]!==undefined).length;
if(!state.finished&&!state.players.some(p=>p.id===state.selected))state.selected=state.players.find(p=>r[p.id]===undefined)?.id||null;
$('progress').textContent=count+' / '+state.players.length+' erfasst';
$('players').innerHTML=state.players.length?state.players.map(p=>{const done=r[p.id]!==undefined;const ph=phaseAt(p.id,state.rounds.length-1);return '<button class="player '+(state.selected===p.id?'selected':'')+'" data-id="'+safe(p.id)+'"><span class="avatar" style="background:'+p.color+'">'+avatarMarkup(p)+'</span><span class="meta"><strong>'+safe(playerLabel(p))+'</strong><small>'+(state.game==='phase10'?(completed(p.id)>=10?'Alle Phasen geschafft · ':'Phase '+ph+' · '):'')+(state.game==='phase10'?PHASES[ph-1][0]+' · ':'')+(done?r[p.id]+' Punkte':'Noch offen')+'</small></span><span class="status">'+(done?'✅':'○')+'</span></button>'}).join(''):'<div class="empty">Füge Mitspieler hinzu, um loszulegen.</div>';
$('playerControls').innerHTML=state.finished?'':state.players.map((p,i)=>'<div class="player-control"><span class="avatar" style="width:32px;height:32px;flex:none;overflow:hidden">'+avatarMarkup(p)+'</span><span class="control-name">'+safe(p.name)+'</span><div class="player-actions"><button type="button" aria-label="'+safe(p.name)+' nach oben" title="Reihenfolge nach oben" data-move="'+safe(p.id)+':-1" '+(i===0?'disabled':'')+'>↑</button><button type="button" aria-label="'+safe(p.name)+' nach unten" title="Reihenfolge nach unten" data-move="'+safe(p.id)+':1" '+(i===state.players.length-1?'disabled':'')+'>↓</button><button type="button" class="remove-player" aria-label="'+safe(p.name)+' entfernen" title="Spieler entfernen" data-remove="'+safe(p.id)+'">✕</button></div></div>').join('');
document.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{const v=b.dataset.move;const k=v.lastIndexOf(':');movePlayer(v.slice(0,k),Number(v.slice(k+1)))});
document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>removePlayer(b.dataset.remove));
document.querySelectorAll('.player').forEach(b=>b.onclick=()=>{if(state.finished)return;startTurn(b.dataset.id);state.selected=b.dataset.id;persist();render()});
const p=state.players.find(p=>p.id===state.selected);
$('selectedTitle').hidden=true;
$('phaseBox').classList.toggle('hidden',state.game!=='phase10'||!p);
if(p){const ph=phaseAt(p.id,state.rounds.length-1);$('phaseLabel').textContent=completed(p.id)>=10?'Alle Phasen bereits geschafft':'Phase '+ph+' geschafft';$('phaseDone').disabled=completed(p.id)>=10;$('phaseDone').checked=r._phases?.[p.id]??true;}
$('quick').classList.toggle('hidden',!p||state.game==='backgammon');
$('custom').parentElement.classList.toggle('hidden',!p);
$('custom').placeholder=state.game==='backgammon'?'Verbleibende Spielsteine (0–15)':'Andere Punktzahl';$('custom').max=state.game==='backgammon'?'15':'';
const nums=state.game==='backgammon'?[]:Array.from({length:21},(_,i)=>state.game!=='phase10'?i:i*5);
$('quick').innerHTML=nums.map(n=>'<button data-points="'+n+'" '+(!p||state.finished?'disabled':'')+'>'+n+'</button>').join('');
document.querySelectorAll('[data-points]').forEach(b=>b.onclick=()=>record(Number(b.dataset.points)));
$('save').disabled=!p||state.finished;$('custom').disabled=!p||state.finished;$('add').disabled=state.finished;$('name').disabled=state.finished;
$('next').hidden=true;$('next').disabled=state.finished||!state.players.length||count!==state.players.length;
$('finish').disabled=state.finished||!state.players.length;
$('roundPanel').classList.toggle('hidden',state.finished);
const list=ranks();$('scores').innerHTML=list.length?list.map((p,i)=>{const done=completed(p.id),phase=Math.min(10,done+1),isPhase=state.game==='phase10';return '<div class="score '+(isPhase?'phase-score':'')+'"><span class="score-rank">'+(i+1)+'.</span><span class="avatar" style="background:'+p.color+'">'+avatarMarkup(p)+'</span><div class="name"><b>'+safe(playerLabel(p))+'</b>'+(isPhase?'<div class="phase-score-title">'+(done>=10?'✓ Alle Phasen geschafft':'Phase '+phase+' · '+PHASES[phase-1][0])+' <button type="button" class="edit-player-phase" data-phase-edit="'+safe(p.id)+'" title="Phase ändern" aria-label="Phase von '+safe(p.name)+' ändern" '+(state.finished?'disabled':'')+'>✎</button></div>'+(phaseEditorId===p.id&&!state.finished?'<div class="phase-adjust"><button type="button" data-phase-step="'+safe(p.id)+':-1" '+(phase<=1?'disabled':'')+' aria-label="Phase verringern">−</button><input type="range" min="1" max="10" step="1" value="'+phase+'" data-phase-range="'+safe(p.id)+'" aria-label="Phase von '+safe(p.name)+'"><button type="button" data-phase-step="'+safe(p.id)+':1" '+(phase>=10?'disabled':'')+' aria-label="Phase erhöhen">+</button><span>Phase '+phase+'</span></div>':'')+'<div class="phase-score-example">'+(done>=10?'Geschafft!':phaseCards(phase-1))+'</div><small class="phase-score-penalty">'+score(p.id)+' Strafpunkte · ⏱ <span data-turntime="'+safe(p.id)+'">'+time(turnTime(p.id))+'</span></small>' :'<small>'+(state.game==='backgammon'?'Strafpunkte · Reststeine':'Gesamtpunkte')+'</small><small>⏱ Zugzeit: <span data-turntime="'+safe(p.id)+'">'+time(turnTime(p.id))+'</span></small>')+'</div>'+(isPhase?'<div class="phase-progress" role="progressbar" aria-label="Phasenfortschritt '+safe(p.name)+'" aria-valuemin="0" aria-valuemax="10" aria-valuenow="'+done+'"><div class="phase-progress-fill" style="height:'+(done*10)+'%"></div></div><span class="phase-progress-label">'+done+'/10</span>':'<strong>'+score(p.id)+'</strong>')+'</div>'}).join(''):'<div class="empty">Noch keine Punkte</div>';
document.querySelectorAll('[data-phase-edit]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();phaseEditorId=phaseEditorId===button.dataset.phaseEdit?null:button.dataset.phaseEdit;render();},{capture:true}));
document.querySelectorAll('[data-phase-range]').forEach(input=>input.onchange=()=>setPlayerPhase(input.dataset.phaseRange,Number(input.value)));
document.querySelectorAll('[data-phase-step]').forEach(button=>button.onclick=()=>{const v=button.dataset.phaseStep,k=v.lastIndexOf(':');setPlayerPhase(v.slice(0,k),Math.min(10,completed(v.slice(0,k))+1)+Number(v.slice(k+1)))});
$('history').innerHTML=state.rounds.map((r,i)=>'<details '+(i===state.rounds.findLastIndex(r=>state.players.some(p=>r[p.id]!==undefined))?'open':'')+'><summary>Runde '+(i+1)+' · '+state.players.filter(p=>r[p.id]!==undefined).length+'/'+state.players.length+'</summary>'+state.players.map(p=>'<div class="entry"><span>'+safe(p.name)+'</span><span>'+(r[p.id]??'–')+(state.game==='phase10'&&r[p.id]!==undefined?(r._phases?.[p.id]?' · ✓ Phase':' · ↻ Phase'):'')+' '+(!state.finished&&r[p.id]!==undefined?'<button data-edit="'+i+':'+safe(p.id)+'" style="padding:5px 8px;font-size:12px">Ändern</button>':'')+'</span></div>').join('')+'</details>').filter((_,i)=>state.players.some(p=>state.rounds[i][p.id]!==undefined)).reverse().join('');
document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(b.dataset.edit));
$('finishedBanner').classList.toggle('hidden',!state.finished);
if(state.finished){const top=list[0],winners=list.filter(p=>state.game!=='phase10'?score(p.id)===score(top.id):completed(p.id)===completed(top.id)&&score(p.id)===score(top.id));$('finishedBanner').textContent='🎉 '+winners.map(p=>p.name).join(' & ')+' '+(winners.length>1?'gewinnen!':'gewinnt!')+' · Spielzeit '+time(duration())}
renderStatistics();
const newcomers=state.players.filter(p=>!previousPlayerIds.has(p.id));if(newcomers.length){const scoreRows=Array.from(document.querySelectorAll('#scores .score'));for(const p of newcomers){const row=scoreRows.find(el=>el.querySelector('.name b')?.textContent===p.name);row?.classList.add('new-player')}}previousPlayerIds=new Set(state.players.map(p=>p.id));
persist();
}
const GAME_LABELS={phase10:'Phase 10',qwirkle:'Qwirkle',frei:'Freies Spiel',skyjo:'Skyjo',wizard:'Wizard',backgammon:'Brettle / Backgammon'};
function renderStatistics(){
 const games=$('statsGame'),first=$('statsPlayerA'),second=$('statsPlayerB');
 const entries=archive.filter(a=>a&&a.snapshot&&Array.isArray(a.snapshot.players));
 const labels=new Map();for(const a of entries)for(const p of a.snapshot.players)labels.set(p.id,playerLabel(p));for(const p of profiles)if(labels.has(p.id))labels.set(p.id,playerLabel(p));const names=[...labels.keys()].sort((a,b)=>labels.get(a).localeCompare(labels.get(b),'de'));const labelFor=id=>labels.get(id)||id;
 const gameIds=[...new Set([...Object.keys(GAME_LABELS),...entries.map(a=>a.game)])].sort((a,b)=>(GAME_LABELS[a]||a).localeCompare(GAME_LABELS[b]||b,'de'));
 function options(el,values,label){const old=el.value;el.innerHTML='<option value="">'+label+'</option>'+values.map(v=>'<option value="'+safe(v)+'">'+safe(el===games?(GAME_LABELS[v]||v):labelFor(v))+'</option>').join('');el.value=values.includes(old)?old:''}
 options(games,gameIds,'Alle Spiele');options(first,names,'Alle Spieler');options(second,names,'Alle Gegner');
 const aName=first.value,bName=second.value,game=games.value;
 const relevant=entries.filter(a=>(!game||a.game===game)&&(!aName||a.snapshot.players.some(p=>p.id===aName))&&(!bName||a.snapshot.players.some(p=>p.id===bName)));
 const groups=new Map();
 for(const entry of relevant){
  const players=entry.snapshot.players.map(p=>p.id);
  const oldWinners=String(entry.winner||'').split(' & ').map(n=>n.trim());const winners=entry.winnerIds||oldWinners.flatMap(n=>{const matches=entry.snapshot.players.filter(p=>p.name===n);return matches.length===1?[matches[0].id]:[]});
  if(aName&&bName&&aName===bName)continue;
  const pairs=aName&&bName?[[aName,bName]]:aName?players.filter(n=>n!==aName).map(n=>[aName,n]):bName?players.filter(n=>n!==bName).map(n=>[n,bName]):players.flatMap((n,i)=>players.slice(i+1).map(m=>[n,m]));
  for(const [left,right] of pairs){
   const key=[left,right].sort((a,b)=>a.localeCompare(b,'de')).join('\\u0000');
   if(!groups.has(key))groups.set(key,{names:[left,right].sort((a,b)=>a.localeCompare(b,'de')),games:new Map()});
   const group=groups.get(key),counts=group.games.get(entry.game)||[0,0];
   if(winners.length===1){const i=group.names.indexOf(winners[0]);if(i>=0)counts[i]++}
   group.games.set(entry.game,counts);
  }
 }
 const html=[...groups.values()].sort((a,b)=>a.names.join().localeCompare(b.names.join(),'de')).map(g=>{
  const totals=[0,0];
  const rows=[...g.games.entries()].sort((a,b)=>(GAME_LABELS[a[0]]||a[0]).localeCompare(GAME_LABELS[b[0]]||b[0],'de')).map(([id,c])=>{totals[0]+=c[0];totals[1]+=c[1];return '<div class="stats-line"><span>'+safe(GAME_LABELS[id]||id)+'</span><span>'+c[0]+' – '+c[1]+'</span></div>'}).join('');
  return '<div class="stats-match"><strong>'+safe(labelFor(g.names[0]))+' – '+safe(labelFor(g.names[1]))+'</strong>'+rows+'<div class="stats-line stats-total"><span>Gesamt</span><span>'+totals[0]+' – '+totals[1]+'</span></div></div>'
 }).join('');
 $('statsSummary').innerHTML=html||'<div class="empty">Keine gemeinsamen Partien mit eindeutiger Siegerwertung vorhanden.</div>';
 $('archive').innerHTML=relevant.length?relevant.map(a=>'<div class="archive-item"><b>'+safe(GAME_LABELS[a.game]||a.game)+'</b> · '+new Date(a.endedAt).toLocaleDateString('de-DE')+'<div class="muted">'+safe(a.winner)+' · '+time(a.duration)+' · '+a.rounds+' Runden</div></div>').join(''):'<div class="empty">Keine Partien für diese Auswahl.</div>';
}
['statsGame','statsPlayerA','statsPlayerB'].forEach(id=>$(id).addEventListener('change',renderStatistics));
function record(n){if(state.finished||!state.selected||!Number.isInteger(n)||n<0||(state.game==='backgammon'&&n>15))return;const id=state.selected;round()[id]=n;if(state.game==='phase10'){round()._phases??={};round()._phases[id]=completed(id)<10&&$('phaseDone').checked}stopTurn();const idx=state.players.findIndex(p=>p.id===id);state.selected=state.players.find((p,i)=>i>idx&&round()[p.id]===undefined)?.id||state.players.find(p=>round()[p.id]===undefined)?.id||null;if(state.selected)startTurn(state.selected);$('custom').value='';if(state.players.length&&state.players.every(p=>round()[p.id]!==undefined)){ $('next').disabled=false;$('next').click(); }else render()}
function setPlayerPhase(id,phase){if(state.finished||state.game!=='phase10'||!state.players.some(p=>p.id===id)||!Number.isInteger(phase)||phase<1||phase>10)return;const recorded=state.rounds.filter(r=>r._phases?.[id]===true).length;state.phaseAdjustments??={};state.phaseAdjustments[id]=phase-1-recorded;render()}
function edit(value){const [i,id]=value.split(':');const r=state.rounds[Number(i)];const answer=prompt('Punkte korrigieren:',r[id]);if(answer===null)return;const n=Number(answer);if(!Number.isInteger(n)||n<0)return alert('Bitte eine ganze, nichtnegative Punktzahl eingeben.');r[id]=n;if(state.game==='phase10'){r._phases??={};r._phases[id]=confirm('Hat der Spieler die Phase geschafft?')}render()}
$('save').onclick=()=>{if($('custom').value.trim())record(Number($('custom').value))};
$('custom').onkeydown=e=>{if(e.key==='Enter')$('save').click()};
$('add').onclick=()=>{const name=$('name').value.trim();if(!name||state.finished)return;state.players.push(profilePlayer(name));$('name').value='';render()};
$('name').onkeydown=e=>{if(e.key==='Enter')$('add').click()};
$('phaseDone').onchange=()=>{if(state.selected&&round()[state.selected]!==undefined){round()._phases??={};round()._phases[state.selected]=$('phaseDone').checked;render()}};
$('next').onclick=()=>{if(state.finished||!state.players.length||state.players.some(p=>round()[p.id]===undefined))return;stopTurn();state.rounds.push({});state.selected=state.players[0].id;render()};
$('pause').onclick=()=>{if(state.running){stopTurn();state.elapsedMs=duration();state.running=false}else{state.startedAt=Date.now();state.running=true;if(state.selected)startTurn(state.selected)}render()};
$('finish').onclick=()=>{if(!confirm('Partie beenden und im Archiv speichern?'))return;stopTurn();state.elapsedMs=duration();state.running=false;state.finished=true;const list=ranks(),top=list[0],winners=list.filter(p=>state.game!=='phase10'?score(p.id)===score(top.id):completed(p.id)===completed(top.id)&&score(p.id)===score(top.id));archive.unshift({game:state.game,endedAt:Date.now(),duration:state.elapsedMs,rounds:state.rounds.filter(r=>state.players.some(p=>r[p.id]!==undefined)).length,winner:winners.map(p=>p.name).join(' & '),winnerIds:winners.map(p=>p.id),snapshot:JSON.parse(JSON.stringify(state))});render();celebrate(winners.map(p=>p.name).join(' & '))};
function newGame(game=state.game){if(!confirm('Neue Partie starten? Der aktuelle Spielstand wird ersetzt. Beende die Partie vorher, um sie zu archivieren.'))return;stopTurn();state=blank(game);render()}
$('newGame').onclick=()=>{if(!state.finished){if(!confirm('Spiel beenden? Die aktuelle Partie wird ohne Siegerwertung verlassen.'))return;stopTurn();state.elapsedMs=duration();state.running=false;state.finished=true}render();window.gameFlowShowPicker?.()};
$('game').onchange=e=>{const value=e.target.value;if(state.rounds.some(r=>state.players.some(p=>r[p.id]!==undefined))){if(!confirm('Spiel wechseln? Die bisherigen Runden werden zurückgesetzt.'))return render()}stopTurn();localStorage.setItem('game-flow-last-type',value);state=blank(value);render()};
const shareUrl=()=>location.origin+location.pathname+(sessionId?'?session='+encodeURIComponent(sessionId):'');
$('shareSession').onclick=async()=>{if(!sessionId&&!(await createSession()))return;const url=shareUrl();const img=document.createElement('img');img.alt='QR-Code zum Öffnen von Game-Flow';img.width=220;img.height=220;img.src='https://api.qrserver.com/v1/create-qr-code/?size=440x440&data='+encodeURIComponent(url);$('sessionQR').replaceChildren(img);$('shareDialog').showModal()};
$('closeShare').onclick=()=>$('shareDialog').close();
$('copySessionLink').onclick=async()=>{try{await navigator.clipboard.writeText(shareUrl());$('copySessionLink').textContent='Kopiert ✓';setTimeout(()=>$('copySessionLink').textContent='Link kopieren',1800)}catch(e){prompt('Link kopieren:',shareUrl())}};
$('nativeShareSession').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'Game-Flow',url:shareUrl()})}catch(e){}}else $('copySessionLink').click()};
$('archiveToggle').onclick=()=>$('archiveDialog').showModal();
$('closeArchive').onclick=()=>$('archiveDialog').close();
function celebrate(name){const overlay=$('celebration');$('winnerName').textContent=name;overlay.classList.remove('hidden');const canvas=$('fireworks'),ctx=canvas.getContext('2d');canvas.width=innerWidth;canvas.height=innerHeight;const particles=Array.from({length:220},(_,i)=>{const angle=Math.random()*Math.PI*2,speed=1+Math.random()*5;return{x:canvas.width*(.2+.6*Math.random()),y:canvas.height*(.2+.4*Math.random()),vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:80+Math.random()*50,color:'hsl('+Math.floor(Math.random()*360)+' 100% 65%)'}});let frame=0;function draw(){if(overlay.classList.contains('hidden'))return;ctx.clearRect(0,0,canvas.width,canvas.height);for(const p of particles){ctx.fillStyle=p.color;ctx.globalAlpha=Math.max(0,p.life/130);ctx.beginPath();ctx.arc(p.x,p.y,3,0,7);ctx.fill();p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.life--}ctx.globalAlpha=1;if(++frame<150)requestAnimationFrame(draw)}requestAnimationFrame(draw);if(soundEnabled){try{const ac=new (window.AudioContext||window.webkitAudioContext)();[523,659,784,1047].forEach((hz,i)=>{const osc=ac.createOscillator(),gain=ac.createGain();osc.type='triangle';osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,ac.currentTime+i*.16);gain.gain.exponentialRampToValueAtTime(.11,ac.currentTime+i*.16+.02);gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+i*.16+.3);osc.connect(gain).connect(ac.destination);osc.start(ac.currentTime+i*.16);osc.stop(ac.currentTime+i*.16+.31)});setTimeout(()=>ac.close(),1800)}catch(e){}}}
$('closeCelebration').onclick=()=>$('celebration').classList.add('hidden');
$('soundToggle').onclick=()=>{soundEnabled=!soundEnabled;$('soundToggle').textContent=soundEnabled?'🔊 Ton an':'🔇 Ton aus'};
render();syncStatus();if(sessionId)joinSession(sessionId);const updateClock=()=>{if(state.running&&!state.finished)$('timer').textContent=time(duration());document.querySelectorAll('[data-turntime]').forEach(el=>el.textContent=time(turnTime(el.dataset.turntime)))};setInterval(updateClock,250);document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateClock()});
// Preview deliberately avoids registering the production service worker.
