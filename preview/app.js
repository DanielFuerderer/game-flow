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
// Shared interaction primitives. SVGs inherit text color; dialogs resolve on close (including Escape).
function gfIcon(name,size=20){
 const paths={x:'<path d="m6 6 12 12M18 6 6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',pencil:'<path d="m16 3 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14z"/>',camera:'<rect x="3" y="6" width="18" height="15" rx="3"/><path d="m8 6 2-3h4l2 3"/><circle cx="12" cy="13" r="3.5"/>',studio:'<path d="M16 20h-6v-3H7v-4l-2-1 2-3a7 7 0 0 1 11-4c.7.6 1.2 1.3 1.5 2M16 20v-3a7 7 0 0 0 3-4"/><path d="M19 2v6m-3-3h6"/><circle cx="11.5" cy="9.5" r=".8" fill="currentColor" stroke="none"/>',mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="m10 2-1 3-3 1-3-1-2 4 3 2v3L1 16l2 4 3-1 3 1 1 2h4l1-2 3-1 3 1 2-4-3-2v-3l3-2-2-4-3 1-3-1-1-3z"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 4"/>',pause:'<path d="M9 5v14m6-14v14"/>',play:'<path d="m8 5 12 7-12 7z"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="2"/>',reload:'<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>',up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',check:'<path d="m5 12 4 4 10-10"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',undo:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12"/>',trophy:'<path d="M8 3h8v8a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 15v5m-4 1h8"/>'};
 return '<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||'')+'</svg>';
}
// Start-page group games: a quiet linked list, no empty card or counts.
function renderActiveGroupGames(host,games,onOpen,onShare){
 const available=Array.isArray(games)?games:[];
 host.replaceChildren();host.hidden=!available.length;
 if(!available.length)return;
 const title=document.createElement('h2');title.className='groupGamesTitle';title.textContent='Laufende Partien';host.append(title);
 for(const game of available){
  const name=GAME_LABELS[game.game]||game.game,players=Array.isArray(game.players)?game.players.join(', '):'';
  const row=document.createElement('div');row.className='groupGameRow';
  const open=document.createElement('button');open.type='button';open.className='groupGameOpen';open.title='Partie öffnen: '+name;open.setAttribute('aria-label',name+(players?' – '+players:'')+' öffnen');open.onclick=()=>onOpen(game);
  const info=document.createElement('span');info.className='groupGameInfo';
  const gameName=document.createElement('span');gameName.className='groupGameName';gameName.textContent=name;info.append(gameName);
  if(players){const names=document.createElement('span');names.className='groupGamePlayers';names.textContent=players;info.append(names)}
  const arrow=document.createElement('span');arrow.className='groupGameChevron';arrow.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';open.append(info,arrow);row.append(open);
  const share=document.createElement('button');share.type='button';share.className='groupGameShare';share.innerHTML=gfIcon('share',18);share.title='Partie teilen';share.setAttribute('aria-label',name+' teilen');share.onclick=()=>onShare(game);row.append(share);
  host.append(row);
 }
}
function closeButton(b,label='Schließen'){b.classList.add('gf-close');b.type='button';b.innerHTML=gfIcon('x');b.setAttribute('aria-label',label);b.title=label;return b}
function actionDialog({title,message='',choices=[{label:'Bestätigen',value:true,primary:true}],input=null,phase=null}){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');d.className='gf-action-dialog';d.setAttribute('aria-label',title);
  const head=document.createElement('div');head.className='sectionhead';const h=document.createElement('h2');h.textContent=title;const x=closeButton(document.createElement('button'),'Abbrechen');x.onclick=()=>d.close();head.append(h,x);d.append(head);
  if(message){const p=document.createElement('p');p.className='gf-dialog-message';p.textContent=message;d.append(p)}
  let field,check,result=null;
  if(input){const l=document.createElement('label');l.className='gf-field';l.textContent=input.label;field=document.createElement('input');field.type=input.type||'text';field.value=input.value??'';field.required=true;if(input.min!==undefined)field.min=input.min;if(input.max!==undefined)field.max=input.max;if(input.type==='number')field.step='1';l.append(field);d.append(l)}
  if(phase!==null){const l=document.createElement('label');l.className='gf-check';check=document.createElement('input');check.type='checkbox';check.checked=phase;l.append(check,document.createTextNode('Phase geschafft'));d.append(l)}
  const actions=document.createElement('div');actions.className='gf-dialog-actions';for(const choice of choices){const b=document.createElement('button');b.type='button';b.textContent=choice.label;b.className=choice.primary?'gf-primary':choice.danger?'gf-danger':'gf-secondary';b.onclick=()=>{if(field&&!field.reportValidity())return;result=input?{value:field.value,phase:check?.checked}:choice.value;d.close()};actions.append(b)}d.append(actions);if(field)field.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();actions.firstElementChild.click()}});
  d.addEventListener('close',()=>{d.remove();resolve(result)},{once:true});document.body.append(d);d.showModal();if(field){field.focus();field.select()}
 })
}
const confirmAction=(message,title='Bestätigen',danger=false)=>actionDialog({title,message,choices:[{label:'Bestätigen',value:true,primary:!danger,danger} ]});
async function promptAction(title,initial='',label=''){const r=await actionDialog({title,input:{label:label||title,value:initial},choices:[{label:'Übernehmen',value:true,primary:true}]});return r?.value??null}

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
function rememberPlayers(){saveProfiles()}
rememberPlayers();
function availableProfiles(){return window.gameFlowGroupProfiles?.()??profiles}
function profilePlayer(name){return {id:crypto.randomUUID(),name,kind:'guest',profileId:null,color:COLORS[state.players.length%COLORS.length]}}
function playerLabel(p){return p.name}
const palette=['#29252b','#62432e','#94633e','#d6ae58','#b54f30','#bfc0c4','#ffe0c5','#f2c49f','#d6a17a','#ae7652','#794c35',...COLORS];
function validColor(c,f){return palette.includes(c)?c:f}
function avatarEyes(a,p){
 const modes=['open','closed','glasses'];
 const seed=String(a.eyeSeed||p.id||p.name||'avatar');const hash=[...seed].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
 const mode=a.eyes==='random'?modes[hash%3]:modes.includes(a.eyes)?a.eyes:'open';
 const open='<circle cx="26" cy="29" r="1.8" fill="#37302e"/><circle cx="38" cy="29" r="1.8" fill="#37302e"/>';
 return mode==='closed'?'<path d="M23 29q3 3 6 0m6 0q3 3 6 0" fill="none" stroke="#37302e" stroke-width="1.6" stroke-linecap="round"/>':mode==='glasses'?open+'<g stroke="#394053" fill="none" stroke-width="1.5"><rect x="21" y="25" width="10" height="8" rx="3"/><rect x="33" y="25" width="10" height="8" rx="3"/><path d="M31 28h2M18 27l3 1m22 0 3-1"/></g>':open;
}
const avatarBackgrounds=['#dbe2ed','#b9d8f3','#c8e3d5','#e6d2ed','#f5d6b8'];
const avatarBackground=a=>avatarBackgrounds.includes(a.background)?a.background:avatarBackgrounds[0];
function avatarChoice(a,p,key,values){const seed=String(a[key+'Seed']||p?.id||p?.name||'avatar')+key;const hash=[...seed].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);return values[hash%values.length]}
function avatarMouth(a,p){
 const modes={smile:'<path d="M27 37 Q32 42 37 37" stroke="#995c50" stroke-width="1.6" fill="none" stroke-linecap="round"/>',grin:'<path d="M26 36 Q32 45 38 36Z" fill="#fff" stroke="#995c50" stroke-width="1.2"/>',neutral:'<path d="M28 37h8" stroke="#995c50" stroke-width="1.6" stroke-linecap="round"/>',surprised:'<ellipse cx="32" cy="38" rx="3" ry="3.5" fill="#995c50"/>'};
 const expression=a.expression==='random'?avatarChoice(a,p,'expression',Object.keys(modes)):a.expression;return modes[expression]||modes.smile;
}
function avatarBeard(a,hair,p){const beard=a.beard==='random'?avatarChoice(a,p,'beard',['none','mustache','beard']):a.beard;return beard==='mustache'?'<path d="M24 35q4-5 8-1 4-4 8 1-4 3-8 0-4 3-8 0" fill="'+hair+'"/>':beard==='beard'?'<path d="M18 29q2 11 8 13l6 3 6-3q6-2 8-13l-2 11q-5 11-12 11t-12-11z" fill="'+hair+'" opacity=".9"/>':''}
function avatarMarkup(p){if(p.kind!=='profile'&&!profiles.some(q=>q.id===p.id))return safe(String(p.name||'?').trim().split(/\s+/).slice(0,2).map(n=>n.charAt(0).toUpperCase()).join('')||'?');const a=p.appearance||{},hair=validColor(a.hair,'#62432e'),skin=validColor(a.skin,'#f2c49f'),shirt=validColor(a.shirt,'#5b8de9');if(typeof p.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.photo))return '<img alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" src="'+p.photo+'">';return '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true"><rect width="64" height="64" rx="12" fill="'+avatarBackground(a)+'"/>'+(['long','medium'].includes(a.length)?'<rect x="14" y="7" width="36" height="'+(a.length==='long'?49:34)+'" rx="17" fill="'+hair+'"/>':'')+'<path d="M5 64 Q8 43 32 43 Q56 43 59 64" fill="'+shirt+'"/><ellipse cx="32" cy="29" rx="15" ry="19" fill="'+skin+'"/>'+(a.length!=='none'?'<path d="M16 28 Q9 5 32 6 Q54 6 48 28 L43 19 Q29 24 22 16Z" fill="'+hair+'"/>':'')+avatarEyes(a,p)+avatarBeard(a,hair,p)+avatarMouth(a,p)+'</svg>'}
// DiceBear 11.x uses <component>Variant, not the pre-10.x component names.
// A new seed may vary the selected component within its allowlist, never outside it.
function diceBearParams(a){
 const hairVariants={none:'shortFlat',short:'shortFlat,shortRound,shortCurly,shortWaved,theCaesar,theCaesarAndSidePart',medium:'bob,miaWallace,shaggy',long:'straight01,straight02,straightAndStrand'};
 const mouthVariants={random:'smile,twinkle,serious,disbelief',smile:'smile',grin:'twinkle',neutral:'serious',surprised:'disbelief'};
 const eyes=['random','open','closed','glasses'].includes(a.eyes)?a.eyes:'open';
 const params=new URLSearchParams({
  seed:crypto.randomUUID(),size:'256',
  hairColor:validColor(a.hair,'#62432e').slice(1),skinColor:validColor(a.skin,'#f2c49f').slice(1),clothesColor:validColor(a.shirt,'#5b8de9').slice(1),backgroundColor:avatarBackground(a).slice(1),
  topVariant:hairVariants[a.length]||hairVariants.short,topProbability:a.length==='none'?'0':'100',
  facialHairVariant:a.beard==='random'?'moustacheFancy,moustacheMagnum,beardMajestic,beardMedium':a.beard==='mustache'?'moustacheFancy,moustacheMagnum':'beardMajestic,beardMedium',facialHairProbability:a.beard==='random'?'67':['mustache','beard'].includes(a.beard)?'100':'0',facialHairColor:validColor(a.hair,'#62432e').slice(1),
  eyesVariant:eyes==='closed'?'closed':eyes==='random'?'default,side,closed':'default,side',eyesProbability:'100',
  accessoriesVariant:'prescription01,prescription02,round',accessoriesProbability:eyes==='glasses'?'100':eyes==='random'?'35':'0',
  mouthVariant:mouthVariants[a.expression]||'smile',mouthProbability:'100',
  eyebrowsVariant:a.expression==='surprised'?'raisedExcited,raisedExcitedNatural':'default,defaultNatural,flatNatural',eyebrowsProbability:'100',
  clothesVariant:'shirtCrewNeck,shirtScoopNeck,shirtVNeck,hoodie,collarAndSweater',clothesProbability:'100',clothesGraphicProbability:'0'
 });
 return params;
}
// The HTTP API parses variant lists before URL decoding: separators must be literal commas.
function diceBearUrl(a){return 'https://api.dicebear.com/11.x/avataaars/svg?'+diceBearParams(a).toString().replace(/%2C/g,',')}
function openProfiles(options={}){const initialName=typeof options.name==='string'?options.name.trim().slice(0,24):'';let onCreated=typeof options.onCreated==='function'?options.onCreated:null;const scope=window.gameFlowGroupScope?.()||'';const roster=()=>scope?(window.gameFlowGroupProfiles?.(scope)||[]):profiles;const directProfile=options.profileId?roster().find(p=>p.id===options.profileId):null;if(options.profileId&&!directProfile)return;
 let dialog=$('profileDialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='profileDialog';dialog.style.cssText='width:min(440px,94vw);max-height:85dvh;overflow:auto;background:#17233d;color:white;border:1px solid #536480;border-radius:20px;padding:18px';document.body.append(dialog)}
 function list(){dialog.innerHTML='<div class="sectionhead"><h2>'+(scope?'Gruppenprofile':'Meine Profile')+'</h2><button id="profileClose" aria-label="Schließen">×</button></div><div id="profileList" class="profileGallery"></div><div class="profileTransfer"><button id="profileExport">↑ Exportieren</button><button id="profileImport">↓ Importieren</button></div><p id="profileTransferStatus" role="status"></p>'; closeButton($('profileClose')).onclick=()=>dialog.close();for(const p of roster()){const tile=document.createElement('button');tile.type='button';tile.className='profileTile';tile.innerHTML='<span class="profileTileAvatar">'+avatarMarkup(p)+'<span class="profileEditMark" aria-hidden="true">'+gfIcon('pencil',14)+'</span></span><strong>'+safe(p.name)+'</strong>';tile.onclick=()=>edit(p);$('profileList').append(tile)}const add=document.createElement('button');add.type='button';add.className='profileTile';add.innerHTML='<span class="profileTileAvatar profileNewTile">＋</span><strong>Neues Profil</strong>';add.onclick=()=>edit();$('profileList').append(add);dialog.querySelector('.profileTransfer').hidden=!!scope;$('profileExport').onclick=()=>window.gameFlowExportProfiles?.(t=>{$('profileTransferStatus').textContent=t});$('profileImport').onclick=()=>window.gameFlowImportProfiles?.(t=>{if($('profileTransferStatus'))$('profileTransferStatus').textContent=t},list)}

 function edit(p,prefill=''){
  const draft={...p,kind:'profile',appearance:{hair:'#62432e',length:'short',skin:'#f2c49f',shirt:'#5b8de9',eyes:'open',expression:'smile',beard:'none',background:'#dbe2ed',...p?.appearance}};
  dialog.innerHTML='<div class="sectionhead"><h2>'+(p?'Profil bearbeiten':'Neues Profil')+'</h2><button id="profileClose"></button></div><div class="profile-avatar-area"><div id="profilePreview" class="avatar"></div><div class="profile-avatar-tools" role="group" aria-label="Avatar-Aktionen"><button id="profilePhotoMenu" type="button" class="avatar-tool" title="Foto oder Selfie" aria-label="Foto oder Selfie auswählen" aria-controls="profilePhotoActions" aria-expanded="false">'+gfIcon('camera',22)+'</button><button type="button" id="diceAvatar" class="avatar-tool" title="DiceBear-Avatar neu generieren" aria-label="DiceBear-Avatar neu generieren">'+gfIcon('reload',22)+'</button><button type="button" id="avatarGenerate" class="avatar-tool" title="Anime-Studio öffnen" aria-label="Anime-Studio öffnen">'+gfIcon('studio',22)+'</button></div></div><p class="muted avatar-status" id="avatarStatus" role="status" aria-live="polite"></p><div id="profilePhotoActions" class="profile-photo-actions" hidden><button type="button" id="profileChoosePhoto">Foto auswählen</button><button type="button" id="profileTakePhoto">Selfie aufnehmen</button><button type="button" id="profileNoPhoto">Foto entfernen</button></div><input id="profilePhoto" type="file" accept="image/*" hidden><input id="profileCamera" type="file" accept="image/*" capture="user" hidden><label class="gf-field">Name<input id="profileName" maxlength="24" autocomplete="off"></label><div id="profileOptions"></div><p class="muted profile-disclosure">'+(scope?'Alle Gruppenmitglieder können dieses Profil bearbeiten.':'Profilbilder aktiver Spieler werden beim Teilen der Partie mit den Teilnehmern geteilt.')+'</p><p id="profileStatus" role="status"></p><div class="profile-save-area"><button id="profileSave" class="gf-primary">Speichern</button><button id="profileDelete" class="gf-danger">Profil löschen</button></div>';
  $('profileName').value=p?.name||prefill;
  closeButton($('profileClose'),'Abbrechen').onclick=()=>{if(initialName||directProfile)dialog.close();else list()};
  const currentPreview=$('profilePreview');let loading=false;
  const stillHere=()=>currentPreview.isConnected&&dialog.open;
  const preview=()=>{if(!currentPreview.isConnected)return;currentPreview.innerHTML=avatarMarkup({...draft,name:$('profileName').value||'?'});$('profileNoPhoto').hidden=!draft.photo;document.querySelectorAll('#profileOptions [data-option]').forEach(b=>b.setAttribute('aria-pressed',String(draft.appearance[b.dataset.option]===b.dataset.value)))};
  function optionRow(host,key,label,values,labels){const row=document.createElement('div');row.className='profile-option';const caption=document.createElement('span');caption.textContent=label;const choices=document.createElement('div');choices.className='profile-option-buttons';for(const v of values){const b=document.createElement('button');b.type='button';b.dataset.option=key;b.dataset.value=v;b.setAttribute('aria-label',label+' '+(labels?.[v]||v));if(labels)b.textContent=labels[v];else{b.className='profile-swatch';b.style.setProperty('--swatch',v);b.innerHTML='<span></span>'}b.onclick=()=>{draft.appearance[key]=v;if(v==='random'){if(key==='eyes')draft.appearance.eyeSeed=crypto.randomUUID();else draft.appearance[key+'Seed']=crypto.randomUUID()}draft.photo=null;$('avatarStatus').textContent='';preview()};choices.append(b)}row.append(caption,choices);host.append(row)}
  const options=$('profileOptions');
  optionRow(options,'hair','Haarfarbe',palette.slice(0,6));
  optionRow(options,'length','Haarlänge',['none','short','medium','long'],{none:'Keine',short:'Kurz',medium:'Mittel',long:'Lang'});
  optionRow(options,'skin','Hautfarbe',palette.slice(6,11));
  optionRow(options,'shirt','Kleidung',COLORS);
  optionRow(options,'eyes','Augen',['random','open','closed','glasses'],{random:'Zufällig',open:'Offen',closed:'Geschlossen',glasses:'Brille'});
  optionRow(options,'expression','Gesichtsausdruck',['random','smile','grin','neutral','surprised'],{random:'Zufällig',smile:'Lächeln',grin:'Lachen',neutral:'Neutral',surprised:'Überrascht'});
  optionRow(options,'beard','Bart',['none','random','mustache','beard'],{none:'Keiner',random:'Beliebig',mustache:'Schnurrbart',beard:'Vollbart'});
  optionRow(options,'background','Hintergrund',avatarBackgrounds);
  function showPhotoActions(show){$('profilePhotoActions').hidden=!show;$('profilePhotoMenu').setAttribute('aria-expanded',String(show))}
  $('profilePhotoMenu').onclick=()=>showPhotoActions($('profilePhotoActions').hidden);
  $('profileChoosePhoto').onclick=()=>$('profilePhoto').click();$('profileTakePhoto').onclick=()=>$('profileCamera').click();
  $('profileNoPhoto').onclick=()=>{draft.photo=null;preview();showPhotoActions(false)};
  function busy(value){loading=value;if(currentPreview.isConnected){for(const id of ['profileSave','diceAvatar','profilePhotoMenu','profileChoosePhoto','profileTakePhoto','profileNoPhoto','avatarGenerate'])$(id).disabled=value;for(const b of dialog.querySelectorAll('#profileOptions [data-option]'))b.disabled=value}}
  async function photo(e){const file=e.target.files[0];if(!file)return;busy(true);try{const img=await createImageBitmap(file);const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const n=Math.min(img.width,img.height);canvas.getContext('2d').drawImage(img,(img.width-n)/2,(img.height-n)/2,n,n,0,0,256,256);draft.photo=canvas.toDataURL('image/jpeg',.65);img.close();if(stillHere()){showPhotoActions(false);preview()}}catch{if(stillHere())$('profileStatus').textContent='Bild konnte nicht geöffnet werden.'}finally{busy(false)}}
  $('profilePhoto').onchange=photo;$('profileCamera').onchange=photo;
  $('avatarGenerate').onclick=async()=>{if(await confirmAction('Das externe Studio verarbeitet hochgeladene Fotos. Lade nur Bilder mit Zustimmung hoch.','Anime-Studio öffnen'))window.open('https://huggingface.co/spaces/akhaliq/AnimeGANv2','_blank','noopener,noreferrer')};
  $('diceAvatar').onclick=async()=>{if(loading)return;const status=$('avatarStatus'),refresh=$('diceAvatar');busy(true);refresh.setAttribute('aria-busy','true');showPhotoActions(false);status.textContent='Avatar wird erstellt …';try{const response=await fetch(diceBearUrl(draft.appearance));if(!response.ok)throw new Error('DiceBear HTTP '+response.status);const url=URL.createObjectURL(await response.blob());try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=256;canvas.getContext('2d').drawImage(img,0,0,256,256);draft.photo=canvas.toDataURL('image/jpeg',.65);if(stillHere()){preview();status.textContent='Avatar aktualisiert.'}}finally{URL.revokeObjectURL(url)}}catch(error){console.warn('DiceBear:',error);if(stillHere())status.textContent='Avatar konnte nicht generiert werden. Der bisherige Avatar bleibt erhalten.'}finally{refresh.removeAttribute('aria-busy');busy(false)}};
  $('profileDelete').hidden=!p;$('profileDelete').onclick=async()=>{if(!p||!await confirmAction(scope?'Profil für alle Gruppenmitglieder löschen?':'Profil aus der lokalen Auswahl löschen?','Profil löschen',true))return;try{if(scope)window.gameFlowEditGroupProfile(scope,p,null);else{const old=profiles;profiles=profiles.filter(q=>q.id!==p.id);if(!saveProfiles()){profiles=old;return}}window.gameFlowRefreshPickerPlayers?.();if(directProfile||initialName)dialog.close();else list()}catch(e){$('profileStatus').textContent=e.message}};
  $('profileName').oninput=()=>{$('profileStatus').textContent='';preview()};
  $('profileSave').onclick=async()=>{if(loading)return;const name=$('profileName').value.trim();if(!name){$('profileStatus').textContent='Bitte einen Namen eingeben.';$('profileName').focus();return}if(roster().some(q=>q.id!==p?.id&&q.name.toLowerCase()===name.toLowerCase())){$('profileStatus').textContent='Name bereits vorhanden.';return}const next={...draft,name,id:p?.id||crypto.randomUUID(),kind:'profile',color:p?.color||COLORS[roster().length%COLORS.length]};next.profileId=next.id;
   try{if(scope)window.gameFlowEditGroupProfile(scope,p,next);else{const old=profiles;profiles=[...profiles.filter(q=>q.id!==next.id),next];if(!saveProfiles()){profiles=old;return}}
    if(!state.finished&&window.gameFlowGroupScope?.()===scope&&(!sessionId||window.gameFlowCurrentGameGroup?.()===scope))state.players=state.players.map(q=>q.id===next.id?{...q,...next}:q);
    render();window.gameFlowRefreshPickerPlayers?.();if(!p&&onCreated){const done=onCreated;onCreated=null;dialog.close();done(next)}else if(directProfile)dialog.close();else list()
   }catch(e){$('profileStatus').textContent=e.message}
  };
  preview();
 }
 if(directProfile)edit(directProfile);else if(initialName)edit(undefined,initialName);else list();if(!dialog.open)dialog.showModal();
}
window.gameFlowOpenProfiles=openProfiles;
window.gameFlowProfileNameExists=name=>availableProfiles().some(p=>p.name.trim().toLocaleLowerCase('de')===name.trim().toLocaleLowerCase('de'));
window.gameFlowHasNoActiveGame=()=>state.finished||(!state.players.length&&!state.rounds.some(r=>Object.keys(r).some(k=>!k.startsWith('_'))));window.gameFlowCanStart=game=>game==='backgammon'?state.players.length===2:state.players.length>=(game==='frei'?1:game==='wizard'?3:2);window.gameFlowPlayerRequirement=game=>game==='backgammon'?'Backgammon benötigt genau 2 Spieler.':'Mindestens '+(game==='frei'?1:game==='wizard'?3:2)+' Spieler auswählen.';window.gameFlowPickerMove=(id,d)=>{const i=state.players.findIndex(p=>p.id===id),j=i+d;if(i<0||j<0||j>=state.players.length)return;[state.players[i],state.players[j]]=[state.players[j],state.players[i]];render()};window.gameFlowPreparePicker=()=>{if(!sessionId)return true;if(!state.finished)return true;if(syncBusy||syncPending){alert('Der Spielstand wird noch synchronisiert. Bitte warte kurz.');return false}sessionId=null;sessionVersion=null;syncReady=false;localStorage.removeItem('game-flow-last-session-id');window.gameFlowDetachGroupGame?.();history.replaceState(null,'',location.pathname);return true};window.gameFlowStartSelected=game=>{if(!window.gameFlowCanStart(game))return false;if(syncBusy||syncPending){alert('Der bisherige Spielstand wird noch synchronisiert. Bitte warte kurz.');return false}if(window.gameFlowCanStartGroup?.()===false)return false;clearUndo();localStorage.setItem('game-flow-last-type',game);stopTurn();if(sessionId){sessionId=null;syncReady=false;syncPending=false;sessionVersion=null;localStorage.removeItem('game-flow-last-session-id');history.replaceState(null,'',location.pathname)}window.gameFlowDetachGroupGame?.();state=blank(game,state.players.map(p=>({...p,...(p.kind==='profile'?availableProfiles().find(q=>q.id===p.id)||{}:{})})));state.running=true;state.startedAt=Date.now();render();if(state.selected)startTurn(state.selected);window.gameFlowPublishGroupGame?.();return true};window.gameFlowProfileChoices=()=>availableProfiles().filter(p=>!state.players.some(q=>q.id===p.id)).map(p=>({id:p.id,name:p.name,avatar:avatarMarkup(p),editable:true}));window.gameFlowAddProfile=id=>{const p=availableProfiles().find(q=>q.id===id);if(!p||state.players.some(q=>q.id===id))return false;state.players.push({...p});render();return true};window.gameFlowPickerPlayers=()=>state.players.map(p=>({id:p.id,name:playerLabel(p),avatar:avatarMarkup(p)}));window.gameFlowPickerRemove=id=>{state.players=state.players.filter(p=>p.id!==id);render()};window.gameFlowPickerClear=()=>{state.players=[];render()};window.gameFlowPickerAdd=name=>{name=name.trim();if(!name)return false;state.players.push(profilePlayer(name));render();return true};const SYNC_API='https://game-flow-sync.daniel-fuerderer.workers.dev/api/sessions';
const sessionRoute=new URL(location.href),lastSessionKey='game-flow-last-session-id';
let sessionId=sessionRoute.searchParams.get('session')||(!sessionRoute.searchParams.has('group')&&(!state.finished||read('game-flow-session-pending-'+localStorage.getItem(lastSessionKey)))?localStorage.getItem(lastSessionKey):null),sessionVersion=null,syncReady=false,syncBusy=false,syncPending=false,syncTimer=null,remoteApplying=false,sessionNeedsInit=false,lastSyncedFingerprint=null;
const sessionPendingKey=id=>'game-flow-session-pending-'+id;
const savedSession=sessionId?read(sessionPendingKey(sessionId)):null;
if(savedSession){state=savedSession.state;for(const entry of savedSession.archive||[])if(!archive.some(a=>a.gameId===entry.gameId))archive.push(entry);sessionVersion=savedSession.version;syncPending=true;sessionNeedsInit=!!savedSession.init}
else if(sessionId&&sessionId!==localStorage.getItem(lastSessionKey))state=blank();
function sessionFingerprint(value=state,results=archive.filter(a=>a.gameId===sessionId)){return JSON.stringify([value,results])}
function saveSessionPending(){if(sessionId&&sessionVersion!==null){localStorage.setItem(lastSessionKey,sessionId);localStorage.setItem(sessionPendingKey(sessionId),JSON.stringify({version:sessionVersion,state,archive:archive.filter(a=>a.gameId===sessionId),init:sessionNeedsInit}))}}
function sessionUrl(id){const u=new URL(location.pathname,location.origin);u.searchParams.set('session',id);const group=localStorage.getItem('game-flow-groups-v1-game-'+id)||new URL(location.href).searchParams.get('groupGame');if(group)u.searchParams.set('groupGame',group);return u.pathname+u.search}

const syncStatus=()=>{const el=$('sessionStatus');if(el)el.textContent=sessionId?(syncPending||syncBusy?'◌ Synchronisiert …':syncReady?'● Gemeinsam · Live':'○ Offline'):'○ Lokal'};
async function sessionRequest(method,body){
 const res=await fetch(SYNC_API+(sessionId?'/'+encodeURIComponent(sessionId):''),{method,headers:{'content-type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'});
 const data=await res.json();if(!res.ok){const error=new Error(data.error||'sync_error');error.data=data;throw error}return data;
}
function applyRemote(data){
 if(!data||!data.state||!Array.isArray(data.state.players)||!Array.isArray(data.state.rounds))return;
 clearUndo();remoteApplying=true;stopTurn();state=data.state;if(Array.isArray(data.archive)){for(const a of data.archive){if(!archive.some(b=>a.gameId&&a.gameId===b.gameId||a.endedAt===b.endedAt&&a.game===b.game&&a.winner===b.winner))archive.push({...a,groupId:a.groupId||localStorage.getItem('game-flow-groups-v1-game-'+sessionId)||new URL(location.href).searchParams.get('groupGame')||undefined})}}sessionVersion=data.version;syncReady=true;lastSyncedFingerprint=sessionFingerprint();localStorage.setItem(lastSessionKey,sessionId);render();remoteApplying=false;if(!state.finished&&state.players.length){document.body.classList.add('game-started');$('gamePicker')?.classList.remove('visible','players-step')}syncStatus();window.gameFlowSessionSynced?.(sessionId,data);if(state.aborted)window.gameFlowShowPicker?.();
}
async function refreshSession(){
 if(!sessionId||syncBusy)return;if(syncPending){await flushSession();return}
 const id=sessionId,version=sessionVersion;try{const data=await sessionRequest('GET');if(sessionId!==id||syncPending||syncBusy||sessionVersion!==version)return;if(data.version!==sessionVersion){if(data.state)applyRemote(data);else{sessionVersion=data.version;syncReady=true;syncStatus()}}else{syncReady=true;syncStatus();if(data.state)window.gameFlowSessionSynced?.(id,data)}}catch(e){syncReady=false;syncStatus()}
}
async function flushSession(){
 if(!sessionId||sessionVersion===null||syncBusy||!syncPending)return;
 const id=sessionId;syncBusy=true;syncPending=false;syncStatus();
 const outgoing={version:sessionVersion,state:JSON.parse(JSON.stringify(state)),archive:JSON.parse(JSON.stringify(archive.filter(a=>a.gameId===id)))};
 try{
  if(sessionNeedsInit){const init=await sessionRequest('POST');sessionNeedsInit=false;if(init.state){outgoing.version=sessionVersion;/* retry after successful init */}}
  const data=await sessionRequest('PUT',outgoing);if(sessionId!==id)return;sessionVersion=data.version;syncReady=true;lastSyncedFingerprint=sessionFingerprint(outgoing.state,outgoing.archive);
  if(syncPending)saveSessionPending();else localStorage.removeItem(sessionPendingKey(id));
  window.gameFlowSessionSynced?.(id,data)
 }catch(e){
  if(sessionId!==id)return;
  if(e.data?.error==='version_conflict'&&e.data.current?.state){
   if(JSON.stringify(e.data.current.state)===JSON.stringify(outgoing.state)&&JSON.stringify(e.data.current.archive)===JSON.stringify(outgoing.archive)){
    sessionVersion=e.data.current.version;syncReady=true;lastSyncedFingerprint=sessionFingerprint(outgoing.state,outgoing.archive);if(syncPending)saveSessionPending();else localStorage.removeItem(sessionPendingKey(id));window.gameFlowSessionSynced?.(id,e.data.current)
   }else{
    // Do not silently drop a conflicting input; preserve the rejected snapshot.
    localStorage.setItem('game-flow-session-conflict-'+id,JSON.stringify({state,archive:archive.filter(a=>a.gameId===id)}));syncPending=false;localStorage.removeItem(sessionPendingKey(id));applyRemote(e.data.current);alert('Die Partie wurde gleichzeitig auf einem anderen Gerät geändert. Der gemeinsame Stand wurde geladen. Deine abweichende Eingabe wurde lokal gesichert; bitte prüfe den Spielstand und wiederhole sie bei Bedarf.')
   }
  }else{syncPending=true;syncReady=false;saveSessionPending()}
 }finally{syncBusy=false;syncStatus();if(syncPending&&syncReady){clearTimeout(syncTimer);syncTimer=setTimeout(flushSession,180)}}
}
function scheduleSessionSync(){if(!sessionId||sessionVersion===null||remoteApplying)return;if(!syncPending&&!syncBusy&&sessionFingerprint()===lastSyncedFingerprint)return;syncPending=true;saveSessionPending();clearTimeout(syncTimer);syncTimer=setTimeout(flushSession,180);syncStatus()}
const persist=()=>{localStorage.setItem(KEY,JSON.stringify(state));localStorage.setItem(KEY+'-archive',JSON.stringify(archive));scheduleSessionSync()};
async function joinSession(id){sessionId=id;syncReady=false;syncStatus();if(syncPending&&sessionVersion!==null){history.replaceState(null,'',sessionUrl(id));await flushSession();return true}try{const data=await sessionRequest('GET');if(sessionId!==id)return false;if(data.state)applyRemote(data);else{sessionVersion=data.version;syncReady=true;syncStatus();render()}history.replaceState(null,'',sessionUrl(id));return true}catch(e){syncStatus();return false}}
async function createSession(group=''){
 if(sessionId)return sessionId;
 const id=crypto.randomUUID().replace(/-/g,'');sessionId=id;sessionVersion=0;sessionNeedsInit=true;syncReady=false;lastSyncedFingerprint=null;
 if(group)localStorage.setItem('game-flow-groups-v1-game-'+id,group);
 history.replaceState(null,'',sessionUrl(id));syncPending=true;saveSessionPending();await flushSession();return id
}
setInterval(refreshSession,1500);window.addEventListener('online',refreshSession);

const round=()=>state.rounds[state.rounds.length-1];
const score=id=>state.rounds.reduce((n,r)=>n+(Number(r[id])||0),0);
const completed=id=>Math.max(0,Math.min(10,state.rounds.filter(r=>r._phases?.[id]===true).length+(state.phaseAdjustments?.[id]||0)));
const phaseAt=(id,idx)=>Math.max(1,Math.min(10,1+state.rounds.slice(0,idx).filter(r=>r._phases?.[id]===true).length+(state.phaseAdjustments?.[id]||0)));
const turnTotals=()=>state.turnTotals??={};
async function removePlayer(id){if(state.finished)return;const p=state.players.find(p=>p.id===id);if(!p)return;if(!await confirmAction('Die Punkte von '+p.name+' werden aus dieser Partie entfernt.','Spieler entfernen',true)||state.finished||!state.players.some(q=>q.id===id))return;clearUndo();if(activeTurn===id)stopTurn();state.players=state.players.filter(p=>p.id!==id);for(const r of state.rounds){delete r[id];if(r._phases)delete r._phases[id]}if(state.turnTotals)delete state.turnTotals[id];if(state.phaseAdjustments)delete state.phaseAdjustments[id];if(state.selected===id)state.selected=null;render()}
function movePlayer(id,direction){if(state.finished)return;clearUndo();const i=state.players.findIndex(p=>p.id===id),j=i+direction;if(i<0||j<0||j>=state.players.length)return;[state.players[i],state.players[j]]=[state.players[j],state.players[i]];render()}

function stopTurn(){if(activeTurn&&turnStarted&&state.running&&!state.finished){turnTotals()[activeTurn]=(turnTotals()[activeTurn]||0)+Math.max(0,Date.now()-turnStarted)}activeTurn=null;turnStarted=0;persist()}
function startTurn(id){stopTurn();activeTurn=id;turnStarted=state.running&&!state.finished?Date.now():0}
const turnTime=id=>(turnTotals()[id]||0)+(activeTurn===id&&turnStarted&&state.running&&!state.finished?Date.now()-turnStarted:0);
const duration=()=>state.elapsedMs+(state.running&&!state.finished?Math.max(0,Date.now()-state.startedAt):0);
const time=ms=>{let s=Math.floor(ms/1000);return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].filter((_,i)=>i>0||s>=3600).map(x=>String(x).padStart(2,'0')).join(':')};
const lowScoreWins=game=>game==='backgammon'||game==='skyjo';
function ranks(){return [...state.players].sort((a,b)=>state.game==='phase10'?(completed(b.id)-completed(a.id)||score(a.id)-score(b.id)):lowScoreWins(state.game)?score(a.id)-score(b.id):score(b.id)-score(a.id))}
function winnersFor(list=ranks()){const top=list[0];return top?list.filter(p=>score(p.id)===score(top.id)&&(state.game!=='phase10'||completed(p.id)===completed(top.id))):[]}

let phaseEditorId=null;
let previousPlayerIds=new Set(state.players.map(p=>p.id));function render(){
if(undoEntry&&undoEntry.after!==undoFingerprint())clearUndo();
document.body.classList.toggle('has-players',state.players.length>0);
$('game').value=state.game;$('game').disabled=state.finished;$('newGame').innerHTML=gfIcon(state.finished?'reload':'stop');$('newGame').title=state.finished?'Neues Spiel':'Spiel beenden';$('newGame').setAttribute('aria-label',$('newGame').title);
$('gameTitle').textContent=({phase10:'Phase 10',qwirkle:'Qwirkle',frei:'Freies Spiel',skyjo:'Skyjo',wizard:'Wizard',backgammon:'Backgammon'})[state.game]||'Spiel';$('activeGameLogo').src=state.game==='backgammon'?'./backgammonspiel-kirschbaumholz.jpg':'./'+state.game+'.png';
$('subtitle').textContent=state.finished?'Abgeschlossene Partie':state.running?'Viel Spaß beim Spielen!':'Spiel pausiert';
$('timer').textContent=time(duration());$('pause').innerHTML=gfIcon(state.running?'pause':'play'); $('pause').setAttribute('aria-label',state.running?'Zeit pausieren':'Zeit fortsetzen');$('pause').title=state.running?'Zeit pausieren':'Zeit fortsetzen';$('pause').disabled=state.finished;
$('rankingRule').textContent=lowScoreWins(state.game)?'Wenigste Punkte':'Meiste Punkte';$('rankingRule').classList.toggle('hidden',state.game==='phase10');
$('roundTitle').textContent='Runde '+state.rounds.length;
const r=round(),count=state.players.filter(p=>r[p.id]!==undefined).length;
if(!state.finished&&!state.players.some(p=>p.id===state.selected))state.selected=state.players.find(p=>r[p.id]===undefined)?.id||null;
$('progress').textContent=count+' / '+state.players.length+' erfasst';
$('players').innerHTML=state.players.length?state.players.map(p=>{const done=r[p.id]!==undefined;const ph=phaseAt(p.id,state.rounds.length-1);return '<button class="player '+(state.selected===p.id?'selected':'')+'" aria-pressed="'+String(state.selected===p.id)+'" data-id="'+safe(p.id)+'"><span class="avatar" style="background:'+p.color+'">'+avatarMarkup(p)+'</span><span class="meta"><strong>'+safe(playerLabel(p))+'</strong><small>'+(state.game==='phase10'?(completed(p.id)>=10?'Alle Phasen geschafft · ':'Phase '+ph+' · '):'')+(state.game==='phase10'?PHASES[ph-1][0]+' · ':'')+(done?r[p.id]+' Punkte':'Noch offen')+'</small></span><span class="status">'+(done?gfIcon('check',16):'○')+'</span></button>'}).join(''):'<div class="empty">Füge Mitspieler hinzu, um loszulegen.</div>';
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
$('save').disabled=!p||state.finished||!$('custom').value.trim();$('custom').disabled=!p||state.finished;$('add').disabled=state.finished;$('name').disabled=state.finished;
$('next').hidden=true;$('next').disabled=state.finished||!state.players.length||count!==state.players.length;
$('finish').disabled=state.finished||!state.players.length;
$('roundPanel').classList.toggle('hidden',state.finished);
const list=ranks();$('scores').innerHTML=list.length?list.map((p,i)=>{const done=completed(p.id),phase=Math.min(10,done+1),isPhase=state.game==='phase10';return '<div class="score '+(isPhase?'phase-score':'')+'"><span class="score-rank">'+(i+1)+'.</span><span class="avatar" style="background:'+p.color+'">'+avatarMarkup(p)+'</span><div class="name"><b>'+safe(playerLabel(p))+'</b>'+(isPhase?'<div class="phase-score-title">'+(done>=10?'✓ Alle Phasen geschafft':'Phase '+phase+' · '+PHASES[phase-1][0])+' <button type="button" class="edit-player-phase" data-phase-edit="'+safe(p.id)+'" title="Phase ändern" aria-label="Phase von '+safe(p.name)+' ändern" '+(state.finished?'disabled':'')+'>'+gfIcon('pencil',18)+'</button></div>'+(phaseEditorId===p.id&&!state.finished?'<div class="phase-adjust"><button type="button" data-phase-step="'+safe(p.id)+':-1" '+(phase<=1?'disabled':'')+' aria-label="Phase verringern">−</button><input type="range" min="1" max="10" step="1" value="'+phase+'" data-phase-range="'+safe(p.id)+'" aria-label="Phase von '+safe(p.name)+'"><button type="button" data-phase-step="'+safe(p.id)+':1" '+(phase>=10?'disabled':'')+' aria-label="Phase erhöhen">+</button><span>Phase '+phase+'</span></div>':'')+'<div class="phase-score-example">'+(done>=10?'Geschafft!':phaseCards(phase-1))+'</div><small class="phase-score-penalty">'+score(p.id)+' Strafpunkte · ⏱ <span data-turntime="'+safe(p.id)+'">'+time(turnTime(p.id))+'</span></small>' :'<small>'+(state.game==='backgammon'?'Reststeine':state.game==='skyjo'?'Gesamtpunkte · niedrig gewinnt':'Gesamtpunkte')+'</small><small>⏱ Zugzeit: <span data-turntime="'+safe(p.id)+'">'+time(turnTime(p.id))+'</span></small>')+'</div>'+(isPhase?'<div class="phase-progress" role="progressbar" aria-label="Phasenfortschritt '+safe(p.name)+'" aria-valuemin="0" aria-valuemax="10" aria-valuenow="'+done+'"><div class="phase-progress-fill" style="height:'+(done*10)+'%"></div></div><span class="phase-progress-label">'+done+'/10</span>':'<strong>'+score(p.id)+'</strong>')+'</div>'}).join(''):'<div class="empty">Noch keine Punkte</div>';
document.querySelectorAll('[data-phase-edit]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();phaseEditorId=phaseEditorId===button.dataset.phaseEdit?null:button.dataset.phaseEdit;render();},{capture:true}));
document.querySelectorAll('[data-phase-range]').forEach(input=>input.onchange=()=>setPlayerPhase(input.dataset.phaseRange,Number(input.value)));
document.querySelectorAll('[data-phase-step]').forEach(button=>button.onclick=()=>{const v=button.dataset.phaseStep,k=v.lastIndexOf(':');setPlayerPhase(v.slice(0,k),Math.min(10,completed(v.slice(0,k))+1)+Number(v.slice(k+1)))});
$('history').innerHTML=state.rounds.map((r,i)=>'<details '+(i===state.rounds.findLastIndex(r=>state.players.some(p=>r[p.id]!==undefined))?'open':'')+'><summary>Runde '+(i+1)+' · '+state.players.filter(p=>r[p.id]!==undefined).length+'/'+state.players.length+'</summary>'+state.players.map(p=>'<div class="entry"><span>'+safe(p.name)+'</span><span>'+(r[p.id]??'–')+(state.game==='phase10'&&r[p.id]!==undefined?(r._phases?.[p.id]?' · ✓ Phase':' · ↻ Phase'):'')+' '+(!state.finished&&r[p.id]!==undefined?'<button data-edit="'+i+':'+safe(p.id)+'" style="padding:5px 8px;font-size:12px">Ändern</button>':'')+'</span></div>').join('')+'</details>').filter((_,i)=>state.players.some(p=>state.rounds[i][p.id]!==undefined)).reverse().join('');
document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(b.dataset.edit));
$('finishedBanner').classList.toggle('hidden',!state.finished||!!state.aborted);
if(state.finished&&!state.aborted){const winners=winnersFor(list);$('finishedBanner').textContent='🎉 '+winners.map(p=>p.name).join(' & ')+' '+(winners.length>1?'gewinnen!':'gewinnt!')+' · Spielzeit '+time(duration())}
renderStatistics();
const newcomers=state.players.filter(p=>!previousPlayerIds.has(p.id));if(newcomers.length){const scoreRows=Array.from(document.querySelectorAll('#scores .score'));for(const p of newcomers){const row=scoreRows.find(el=>el.querySelector('.name b')?.textContent===p.name);row?.classList.add('new-player')}}previousPlayerIds=new Set(state.players.map(p=>p.id));
persist();
}
const GAME_LABELS={phase10:'Phase 10',qwirkle:'Qwirkle',frei:'Freies Spiel',skyjo:'Skyjo',wizard:'Wizard',backgammon:'Brettle / Backgammon'};
let groupStatsSource=null;
function renderStatistics(){
 const games=$('statsGame'),first=$('statsPlayerA'),second=$('statsPlayerB');
 const entries=(groupStatsSource||archive.filter(a=>!a.groupId&&!localStorage.getItem('game-flow-groups-v1-game-'+a.gameId))).filter(a=>a&&a.snapshot&&Array.isArray(a.snapshot.players));
 const labels=new Map();for(const a of entries)for(const p of a.snapshot.players)labels.set(p.id,playerLabel(p));for(const p of availableProfiles())if(labels.has(p.id))labels.set(p.id,playerLabel(p));const names=[...labels.keys()].sort((a,b)=>labels.get(a).localeCompare(labels.get(b),'de'));const labelFor=id=>labels.get(id)||id;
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
let undoEntry=null,undoTimer=null;
function undoFingerprint(){return JSON.stringify({game:state.game,players:state.players.map(p=>p.id),rounds:state.rounds,phases:state.phaseAdjustments,finished:state.finished})}
function clearUndo(){undoEntry=null;clearTimeout(undoTimer);const box=$('pointFeedback');if(box)box.hidden=true}
function captureUndo(){return {rounds:JSON.parse(JSON.stringify(state.rounds)),selected:state.selected}}
function offerUndo(before,message){clearUndo();undoEntry={...before,after:undoFingerprint()};$('pointFeedbackText').textContent=message;$('pointFeedback').hidden=false;undoTimer=setTimeout(clearUndo,6500)}
function undoRecord(){if(!undoEntry||state.finished||undoEntry.after!==undoFingerprint()){clearUndo();return false}const before=undoEntry;clearUndo();stopTurn();state.rounds=before.rounds;state.selected=before.selected;render();if(state.selected)startTurn(state.selected);window.gameFlowSelectView?.('entry');return true}
$('undoPoints').onclick=undoRecord;
function record(n){if(state.finished||!state.selected||!state.players.some(p=>p.id===state.selected)||!Number.isSafeInteger(n)||n<0||(state.game==='backgammon'&&n>15))return;const before=captureUndo(),id=state.selected;
 round()[id]=n;if(state.game==='phase10'){round()._phases??={};const previous=state.rounds.slice(0,-1).filter(r=>r._phases?.[id]===true).length+(state.phaseAdjustments?.[id]||0);round()._phases[id]=previous<10&&$('phaseDone').checked}stopTurn();const idx=state.players.findIndex(p=>p.id===id);state.selected=state.players.find((p,i)=>i>idx&&round()[p.id]===undefined)?.id||state.players.find(p=>round()[p.id]===undefined)?.id||null;if(state.selected)startTurn(state.selected);$('custom').value='';if(state.players.length&&state.players.every(p=>round()[p.id]!==undefined)){ $('next').disabled=false;$('next').click(); }else render();
 offerUndo(before,n+' Punkte gespeichert');
}
function setPlayerPhase(id,phase){clearUndo();if(state.finished||state.game!=='phase10'||!state.players.some(p=>p.id===id)||!Number.isInteger(phase)||phase<1||phase>10)return;const recorded=state.rounds.filter(r=>r._phases?.[id]===true).length;state.phaseAdjustments??={};state.phaseAdjustments[id]=phase-1-recorded;render()}
async function edit(value){const [i,id]=value.split(':');const r=state.rounds[Number(i)],base=undoFingerprint(),player=state.players.find(p=>p.id===id);if(!r||!player)return;const result=await actionDialog({title:'Punkte ändern',input:{label:player.name,value:r[id],type:'number',min:0,max:state.game==='backgammon'?15:undefined},phase:state.game==='phase10'?!!r._phases?.[id]:null,choices:[{label:'Speichern',value:true,primary:true}]});if(!result||state.finished||base!==undoFingerprint())return;const n=Number(result.value);if(!Number.isSafeInteger(n)||n<0||(state.game==='backgammon'&&n>15))return;clearUndo();r[id]=n;if(state.game==='phase10'){r._phases??={};r._phases[id]=result.phase}render()}
$('custom').oninput=()=>{$('save').disabled=state.finished||!state.selected||!$('custom').value.trim()};
$('save').onclick=()=>{if($('custom').value.trim())record(Number($('custom').value))};
$('custom').onkeydown=e=>{if(e.key==='Enter')$('save').click()};
$('add').onclick=()=>{const name=$('name').value.trim();if(!name||state.finished)return;state.players.push(profilePlayer(name));$('name').value='';render()};
$('name').onkeydown=e=>{if(e.key==='Enter')$('add').click()};
$('phaseDone').onchange=()=>{if(state.selected&&round()[state.selected]!==undefined){round()._phases??={};round()._phases[state.selected]=$('phaseDone').checked;render()}};
$('next').onclick=()=>{if(state.finished||!state.players.length||state.players.some(p=>round()[p.id]===undefined))return;stopTurn();state.rounds.push({});state.selected=state.players[0].id;render();startTurn(state.selected)};
$('pause').onclick=()=>{if(state.running){stopTurn();state.elapsedMs=duration();state.running=false}else{state.startedAt=Date.now();state.running=true;if(state.selected)startTurn(state.selected)}render()};
function finishGame(){
 if(state.finished||!state.players.length)return;clearUndo();stopTurn();state.elapsedMs=duration();state.running=false;state.finished=true;const winners=winnersFor();
 const entry={gameId:sessionId||crypto.randomUUID(),groupId:window.gameFlowCurrentGameGroup?.()||undefined,game:state.game,endedAt:Date.now(),duration:state.elapsedMs,rounds:state.rounds.filter(r=>state.players.some(p=>r[p.id]!==undefined)).length,winner:winners.map(p=>p.name).join(' & '),winnerIds:winners.map(p=>p.id),snapshot:JSON.parse(JSON.stringify(state))};archive.unshift(entry);render();window.gameFlowArchiveGroupGame?.(entry);window.gameFlowSelectView?.('scores');celebrate(entry.winner)
}
function abortGame(){
 if(state.finished)return;clearUndo();stopTurn();state.elapsedMs=duration();state.running=false;state.finished=true;state.aborted=true;render();window.gameFlowAbortGroupGame?.(sessionId);window.gameFlowShowPicker?.()
}
async function endGameDialog(){
 if(state.finished){window.gameFlowShowPicker?.();return}
 const hasScores=state.rounds.some(r=>state.players.some(p=>r[p.id]!==undefined));
 const choices=hasScores?[{label:'Spiel beenden',value:'finish',primary:true},{label:'Spiel abbrechen',value:'abort',danger:true}]:[{label:'Spiel abbrechen',value:'abort',danger:true}];
 const choice=await actionDialog({title:'Spiel beenden?',message:hasScores?'Beenden speichert das Ergebnis. Abbrechen beendet ohne Wertung.':'Die Partie wird ohne Wertung beendet.',choices});
 if(choice==='finish')finishGame();if(choice==='abort')abortGame()
}
$('finish').onclick=endGameDialog;
$('newGame').onclick=endGameDialog;
$('game').onchange=async e=>{const value=e.target.value;if(state.rounds.some(r=>state.players.some(p=>r[p.id]!==undefined))){if(!await confirmAction('Die bisherigen Runden werden zurückgesetzt.','Spiel wechseln',true))return render()}stopTurn();localStorage.setItem('game-flow-last-type',value);state=blank(value);render()};
const shareUrl=()=>location.origin+(sessionId?sessionUrl(sessionId):location.pathname);
$('shareSession').onclick=async()=>{if(!sessionId&&!(await createSession()))return;const url=shareUrl(),qr=$('sessionQR');qr.replaceChildren();$('shareDialog').showModal();try{if(!window.qrcode)await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='./qrcode.js';script.onload=resolve;script.onerror=reject;document.head.append(script)});const code=window.qrcode(0,'M');code.addData(url);code.make();qr.innerHTML=code.createSvgTag(4,8)}catch{qr.textContent='QR-Code nicht verfügbar. Verwende den Partielink.'}};
closeButton($('closeShare')).onclick=()=>$('shareDialog').close();
$('copySessionLink').onclick=async()=>{try{await navigator.clipboard.writeText(shareUrl());$('copySessionLink').textContent='Kopiert ✓';setTimeout(()=>$('copySessionLink').textContent='Link kopieren',1800)}catch(e){prompt('Link kopieren:',shareUrl())}};
$('nativeShareSession').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'Game-Flow',url:shareUrl()})}catch(e){}}else $('copySessionLink').click()};
$('shareSession').innerHTML=gfIcon('share');document.querySelector('.gameSettings summary').innerHTML=gfIcon('settings');$('archiveToggle').onclick=()=>{groupStatsSource=null;renderStatistics();$('archiveDialog').showModal()};
closeButton($('closeArchive')).onclick=()=>$('archiveDialog').close();$('archiveDialog').addEventListener('close',()=>{groupStatsSource=null;renderStatistics()});
function celebrate(name){const overlay=$('celebration');$('winnerName').textContent=name;overlay.classList.remove('hidden');const canvas=$('fireworks'),ctx=canvas.getContext('2d');canvas.width=innerWidth;canvas.height=innerHeight;const particles=Array.from({length:220},(_,i)=>{const angle=Math.random()*Math.PI*2,speed=1+Math.random()*5;return{x:canvas.width*(.2+.6*Math.random()),y:canvas.height*(.2+.4*Math.random()),vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:80+Math.random()*50,color:'hsl('+Math.floor(Math.random()*360)+' 100% 65%)'}});let frame=0;function draw(){if(overlay.classList.contains('hidden'))return;ctx.clearRect(0,0,canvas.width,canvas.height);for(const p of particles){ctx.fillStyle=p.color;ctx.globalAlpha=Math.max(0,p.life/130);ctx.beginPath();ctx.arc(p.x,p.y,3,0,7);ctx.fill();p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.life--}ctx.globalAlpha=1;if(++frame<150)requestAnimationFrame(draw)}requestAnimationFrame(draw);if(soundEnabled){try{const ac=new (window.AudioContext||window.webkitAudioContext)();[523,659,784,1047].forEach((hz,i)=>{const osc=ac.createOscillator(),gain=ac.createGain();osc.type='triangle';osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,ac.currentTime+i*.16);gain.gain.exponentialRampToValueAtTime(.11,ac.currentTime+i*.16+.02);gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+i*.16+.3);osc.connect(gain).connect(ac.destination);osc.start(ac.currentTime+i*.16);osc.stop(ac.currentTime+i*.16+.31)});setTimeout(()=>ac.close(),1800)}catch(e){}}}
$('closeCelebration').onclick=()=>$('celebration').classList.add('hidden');
$('soundToggle').onclick=()=>{soundEnabled=!soundEnabled;$('soundToggle').textContent=soundEnabled?'🔊 Ton an':'🔇 Ton aus'};
render();syncStatus();if(sessionId)joinSession(sessionId);const updateClock=()=>{if(state.running&&!state.finished)$('timer').textContent=time(duration());document.querySelectorAll('[data-turntime]').forEach(el=>el.textContent=time(turnTime(el.dataset.turntime)))};setInterval(updateClock,250);document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateClock()});
// Preview deliberately avoids registering the production service worker.

/* Voice round entry: staging only until explicit confirmation. */
(()=>{
 const dialog=document.createElement('dialog');dialog.id='voiceRoundDialog';dialog.style.cssText='width:min(94vw,540px);max-height:85dvh;overflow:auto';document.body.append(dialog);
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const normalize=t=>t.toLocaleLowerCase('de').normalize('NFC').replace(/[.,;:!?]/g,' ').replace(/\s+/g,' ').trim();
 const units={null:0,ein:1,eins:1,eine:1,zwei:2,drei:3,vier:4,fünf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwölf:12,dreizehn:13,vierzehn:14,fünfzehn:15,sechzehn:16,siebzehn:17,achtzehn:18,neunzehn:19};
 const tens={zwanzig:20,dreißig:30,vierzig:40,fünfzig:50,sechzig:60,siebzig:70,achtzig:80,neunzig:90};
 function number(t){if(/^\d+$/.test(t))return Number(t);if(Object.hasOwn(units,t))return units[t];if(Object.hasOwn(tens,t))return tens[t];for(const [word,n] of Object.entries(tens)){if(t.endsWith('und'+word)){const u=t.slice(0,-word.length-3);if(Object.hasOwn(units,u)&&units[u]<10)return n+units[u]}}const h=t.indexOf('hundert');if(h>=0){const prefix=t.slice(0,h),suffix=t.slice(h+7),n=prefix?units[prefix]:1;const rest=suffix?number(suffix):0;if(Number.isInteger(n)&&n>0&&n<10&&Number.isInteger(rest)&&rest<100)return n*100+rest}return null}
 let recognition=null,active=false,base=null,staged=new Map(),phase=false,players=[],transcript='';
 function stop(){active=false;if(recognition){const old=recognition;recognition=null;try{old.abort()}catch{}}if($('voiceListen'))$('voiceListen').textContent='🎙 Aufnahme starten'}
 function parse(text){const t=normalize(text),tokens=t.split(' ');const matches=[];for(let i=0;i<tokens.length;i++){const candidates=players.filter(p=>{const words=normalize(p.name).split(' ');return words.every((w,j)=>tokens[i+j]===w)}).sort((a,b)=>b.name.length-a.name.length);if(!candidates.length)continue;const longest=candidates[0],len=normalize(longest.name).split(' ').length;const same=candidates.filter(p=>normalize(p.name)===normalize(longest.name));matches.push({i,end:i+len,p:same.length===1?longest:null,name:longest.name});i+=len-1}const warnings=[];for(let i=0;i<matches.length;i++){const m=matches[i],part=tokens.slice(m.end,matches[i+1]?.i??tokens.length);if(!m.p){warnings.push(m.name+': Name mehrdeutig – bitte manuell erfassen');continue}const values=part.map(number).filter(n=>n!==null);if(values.length!==1||part.includes('minus')||!Number.isSafeInteger(values[0])||values[0]<0||(state.game==='backgammon'&&values[0]>15)){warnings.push(m.name+': Punktzahl unklar');continue}const phrase=part.join(' ');staged.set(m.p.id,{points:values[0],done:!/(nicht geschafft|nicht bestanden|phase nicht|nicht erreicht|nicht abgeschlossen|nicht erfüllt|keine phase)/.test(phrase)})}if(!matches.length)warnings.push('Kein Spielername erkannt.');$('voiceMessage').textContent=warnings.join(' · ')||'Erkannte Werte bitte prüfen.';draw()}
 function draw(){const list=$('voiceRows');list.replaceChildren();for(const p of players){const v=staged.get(p.id),row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px;margin:8px 0';const name=document.createElement('span');name.style.flex='1';name.textContent=playerLabel(p);const points=document.createElement('input');points.type='number';points.min='0';points.step='1';points.style.width='82px';points.placeholder='Punkte';points.value=v?.points??'';points.setAttribute('aria-label','Punkte '+p.name);points.oninput=()=>{const n=Number(points.value);if(points.value!==''&&Number.isSafeInteger(n)&&n>=0&&(state.game!=='backgammon'||n<=15))staged.set(p.id,{points:n,done:staged.get(p.id)?.done??true});else staged.delete(p.id);update()};row.append(name,points);if(phase){const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=v?.done??true;check.onchange=()=>{if(staged.has(p.id))staged.get(p.id).done=check.checked};label.append(check,document.createTextNode('Geschafft'));row.append(label)}list.append(row)}update()}
 function update(){$('voiceApply').disabled=!players.length||!players.every(p=>staged.has(p.id))}
 function open(){if(state.finished||!state.players.length)return;stop();base=JSON.stringify({game:state.game,players:state.players.map(p=>p.id),rounds:state.rounds});players=state.players.map(p=>({...p}));phase=state.game==='phase10';staged=new Map();for(const p of players)if(round()[p.id]!==undefined)staged.set(p.id,{points:round()[p.id],done:round()._phases?.[p.id]??true});transcript='';dialog.innerHTML='<div class="sectionhead"><h2>🎙 Runde erfassen</h2><button id="voiceCancel" type="button">Schließen</button></div><p>Sprich z. B. „'+safe(players[0].name)+' 15'+(phase?' Phase nicht geschafft':' Punkte')+'“. '+(phase?'Standard: Phase geschafft.':'')+'</p><p style="font-size:12px">Die Spracherkennung des Browsers kann Audio an dessen Anbieter übertragen. Erst Übernehmen speichert Punkte.</p><button id="voiceListen" type="button" class="primary wide">🎙 Aufnahme starten</button><p id="voiceMessage" role="status"></p><div id="voiceRows"></div><button id="voiceApply" type="button" class="primary wide">✓ Runde übernehmen</button>';draw();closeButton($('voiceCancel')).onclick=()=>dialog.close();$('voiceListen').onclick=()=>{if(active){stop();return}if(!Speech){$('voiceMessage').textContent='Dieser Browser unterstützt keine Spracherkennung. Bitte Punkte direkt in der Liste eingeben.';return}const rec=new Speech();recognition=rec;rec.lang='de-DE';rec.continuous=true;rec.interimResults=true;const prefix=transcript;rec.onresult=e=>{if(recognition!==rec)return;let final='',interim='';for(let i=0;i<e.results.length;i++){const result=e.results[i];if(result.isFinal)final+=' '+result[0].transcript;else interim+=' '+result[0].transcript}transcript=(prefix+' '+final).trim();if(final.trim())parse(transcript)};rec.onerror=e=>{if(recognition!==rec)return;$('voiceMessage').textContent='Spracherkennung: '+e.error;stop()};rec.onend=()=>{if(recognition===rec){stop();$('voiceMessage').textContent='Aufnahme beendet. Werte prüfen oder weiter aufnehmen.'}};try{rec.start();active=true;$('voiceListen').textContent='■ Aufnahme stoppen'}catch{$('voiceMessage').textContent='Mikrofon konnte nicht gestartet werden.';stop()}};$('voiceApply').onclick=()=>{if(state.finished||base!==JSON.stringify({game:state.game,players:state.players.map(p=>p.id),rounds:state.rounds})){alert('Spielstand wurde geändert. Bitte Runde neu öffnen.');dialog.close();return}if(!players.every(p=>staged.has(p.id)))return;stop();stopTurn();const before=captureUndo();const r=round();for(const p of players){const v=staged.get(p.id);r[p.id]=v.points;if(phase){r._phases??={};const previous=state.rounds.slice(0,-1).filter(x=>x._phases?.[p.id]).length+(state.phaseAdjustments?.[p.id]||0);r._phases[p.id]=previous<10&&v.done}}dialog.close();$('next').disabled=false;$('next').click();offerUndo(before,'Runde gespeichert');window.gameFlowSelectView?.('scores')};dialog.showModal();$('voiceListen').click()}
 dialog.addEventListener('close',stop);
 const shortcut=document.getElementById('recordRoundFromScores');if(shortcut){shortcut.innerHTML=gfIcon('pencil');shortcut.title='Runde manuell erfassen';shortcut.setAttribute('aria-label',shortcut.title);const label=document.createElement('span');label.textContent='Runde erfassen';label.style.fontSize='13px';const group=document.createElement('div');group.style.cssText='display:flex;align-items:center;gap:6px;flex-wrap:wrap';shortcut.before(group);group.append(label,shortcut);const b=document.createElement('button');b.type='button';b.innerHTML=gfIcon('mic');b.title='Runde per Sprache erfassen';b.setAttribute('aria-label',b.title);b.onclick=open;b.className='primary';b.style.minHeight='42px';group.append(b)}
})();

/* Shared workspace v2: one authoritative roster per group. Operations are replayable
 * against the latest version instead of uploading stale snapshots. */
function groupProfileOperation(before,after){
 if(!after)return {type:'deleteProfile',id:before.id};
 if(!before)return {type:'addProfile',profile:after};
 const patch={},appearance={};
 for(const k of ['name','color','photo'])if(JSON.stringify(before[k])!==JSON.stringify(after[k]))patch[k]=after[k]??null;
 for(const [k,v] of Object.entries(after.appearance||{}))if(JSON.stringify(before.appearance?.[k])!==JSON.stringify(v))appearance[k]=v;
 return {type:'patchProfile',id:after.id,patch,appearance}
}
function applyGroupOperation(group,op){
 const g={...group,profiles:[...group.profiles],games:[...group.games],archive:[...group.archive],aliases:{...group.aliases}};
 switch(op.type){
 case 'addProfile':if(!g.profiles.some(p=>p.id===op.profile.id)&&!g.aliases[op.profile.id])g.profiles.push(op.profile);break;
 case 'patchProfile':g.profiles=g.profiles.map(p=>p.id===op.id?{...p,...op.patch,appearance:{...p.appearance,...op.appearance}}:p);break;
 case 'deleteProfile':g.profiles=g.profiles.filter(p=>p.id!==op.id);break;
 case 'importProfiles':for(const p of op.profiles){if(!g.profiles.some(q=>q.id===p.id)&&!g.aliases[p.id])g.profiles.push(p)}for(const [id,target] of Object.entries(op.aliases||{})){if(!g.profiles.some(p=>p.id===id)&&g.profiles.some(p=>p.id===target))g.aliases[id]=target}break;
 case 'game':if(!g.archive.some(a=>a.gameId===op.game.id)&&!g.games.some(a=>a.id===op.game.id))g.games.push(op.game);break;
 case 'result':if(!op.aborted&&!g.archive.some(a=>a.gameId===op.entry.gameId)){const entry=op.entry;g.archive.push({...entry,snapshot:entry.snapshot?{...entry.snapshot,players:entry.snapshot.players.map(({photo,...p})=>p)}:entry.snapshot})}g.games=g.games.filter(q=>q.id!==op.entry.gameId);break;
 }
 return g
}
function groupProfileName(name){return String(name).normalize('NFC').trim().toLocaleLowerCase('de')}
(()=>{
 const keyStore='game-flow-profile-keys-v1';let keys=read(keyStore)||{};const keyFor=id=>{if(!Object.hasOwn(keys,id))keys[id]=crypto.randomUUID();localStorage.setItem(keyStore,JSON.stringify(keys));return keys[id]};
 const store='game-flow-groups-v1',api=SYNC_API.replace(/sessions$/,'groups'),queueKey=store+'-operations-v2',joinedKey=store+'-joined-v2';
 let groups=read(store)||{},selected=localStorage.getItem(store+'-active')||'',queue=read(queueKey)||[],joined=read(joinedKey)||{},busy=false,refreshing=false,sending=false,groupError='';
 const save=()=>{localStorage.setItem(store,JSON.stringify(groups));localStorage.setItem(store+'-active',selected)};
 function saveQueue(next){localStorage.setItem(queueKey,JSON.stringify(next));queue=next}
 const request=async(id='',method='GET',body)=>{const res=await fetch(api+(id?'/'+id:''),{method,headers:{'content-type':'application/json'},cache:'no-store',...(body?{body:JSON.stringify(body)}:{})});if(!res.ok){const e=Error('Gruppendienst nicht erreichbar ('+res.status+').');e.status=res.status;throw e}return res.json()};
 const view=id=>groups[id]&&queue.filter(item=>item.group===id).reduce((g,item)=>applyGroupOperation(g,item.op),groups[id]);
 function accept(id,g){if(!groups[id]||g.version>=groups[id].version){groups[id]=g;save()}}
 function changed(){label();window.gameFlowRefreshPickerPlayers?.();if(dialog.open&&!busy)draw()}
 function enqueue(id,op){if(groups[id]?.workspace!==2)throw Error('Bitte zuerst die Gruppe auf das neue Modell umstellen.');saveQueue([...queue,{group:id,op,key:crypto.randomUUID()}]);changed();sendOperations()}
 async function sendOperations(){
  if(sending||busy||!queue.length)return;sending=true;
  try{for(const item of [...queue]){
   try{let success=false;for(let attempt=0;attempt<4;attempt++){const current=await request(item.group);if(current.workspace!==2)throw Error('Gruppenmodell nicht verfügbar.');const next=applyGroupOperation(current,item.op);try{const result=await request(item.group,'PUT',next);if(result.workspace!==2)throw Error('Gruppendienst noch nicht aktualisiert.');accept(item.group,result);success=true;break}catch(e){if(e.status!==409)throw e}}if(!success)throw Error('Gruppe wird gerade bearbeitet.');saveQueue(queue.filter(q=>q.key!==item.key));groupError=''}
   catch(e){groupError='Änderungen gespeichert · Synchronisierung ausstehend';console.warn('Gruppensynchronisierung',e);break}
  }}finally{sending=false;changed()}
 }
 const dialog=document.createElement('dialog');dialog.id='groupWorkspace';document.body.append(dialog);
 const icon=(name)=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({user:'<circle cx="12" cy="7" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',users:'<circle cx="9" cy="7" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M16 4a3 3 0 0 1 0 6m2 3a6 6 0 0 1 4 6v2"/>',plus:'<path d="M12 5v14M5 12h14"/>',scan:'<path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M7 12h10"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 4"/>',check:'<path d="m5 12 4 4L19 6"/>'}[name]||'')+'</svg>';
 const bar=document.createElement('button');bar.id='groupToggle';bar.type='button';bar.onclick=()=>{draw();dialog.showModal();refresh()};const stats=$('archiveToggle');stats.parentElement.classList.add('groupHeader');stats.after(bar);stats.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3h8v8a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 15v5m-4 1h8"/></svg>';stats.setAttribute('aria-label','Statistik');stats.title='Statistik';
 const context=document.createElement('div');context.id='groupContext';document.querySelector('#gamePicker .wheelViewport')?.before(context);
 const active=document.createElement('section');active.id='groupActiveGames';document.querySelector('#gamePicker .pickerActions')?.after(active);
 async function openGame(game,id=selected){
  if(syncBusy||syncPending){await confirmAction('Bitte warte, bis der aktuelle Spielstand synchronisiert ist.','Synchronisierung läuft');return}
  if(sessionId!==game.id&&!state.finished&&state.rounds.some(r=>state.players.some(p=>r[p.id]!==undefined))&&!await confirmAction('Der aktuelle Spielstand wird ersetzt.','Gruppenpartie öffnen',true))return;
  selected=id;save();location.href=location.pathname+'?session='+encodeURIComponent(game.id)+'&groupGame='+encodeURIComponent(id)
 }
 function label(){
  const g=view(selected);bar.innerHTML=icon(g?'users':'user');bar.classList.toggle('active-group',!!g);bar.title=(g?.name||'Lokal')+(queue.some(q=>q.group===selected)?' · Synchronisierung ausstehend':'');bar.setAttribute('aria-label','Spielgruppe: '+bar.title);context.textContent=g?.name||'Lokal';
  renderActiveGroupGames(active,g?.games,game=>openGame(game),async game=>{
   const u=new URL(location.pathname,location.origin);u.searchParams.set('session',game.id);u.searchParams.set('groupGame',selected);
   try{if(navigator.share)await navigator.share({title:GAME_LABELS[game.game]||game.game,url:u.href});else await navigator.clipboard.writeText(u.href)}catch(e){if(e?.name!=='AbortError')prompt('Partielink',u.href)}
  })
 }
 async function shareGroup(){if(!selected)return;const url=link(selected);const d=document.createElement('dialog');d.className='groupShare';document.body.append(d);const h=document.createElement('h2');h.textContent='Gruppe teilen';d.append(h);const p=document.createElement('p');p.textContent='Alle Personen mit diesem Link können Profile, Partien und Ergebnisse bearbeiten. Nur vertraulich teilen.';d.append(p);const qr=document.createElement('div');d.append(qr);const field=document.createElement('input');field.readOnly=true;field.value=url;d.append(field);button('Link kopieren',async()=>{try{await navigator.clipboard.writeText(url);p.textContent='Link kopiert.'}catch{field.select()}},d);if(navigator.share)button('Teilen',()=>navigator.share({title:groups[selected]?.name,url}).catch(()=>{}),d);const head=document.createElement('div');head.className='sectionhead';head.append(h,closeButton(button('',()=>d.close(),head)));d.prepend(head);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();try{if(!window.qrcode)await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='./qrcode.js';script.onload=resolve;script.onerror=reject;document.head.append(script)});const code=window.qrcode(0,'M');code.addData(url);code.make();qr.innerHTML=code.createSvgTag(4,8)}catch{p.textContent='QR-Code nicht verfügbar. Der Link kann trotzdem geteilt werden.'}}
 async function joinInput(){const value=await promptAction('Gruppe beitreten','','Einladungslink oder Gruppenschlüssel');if(!value)return;try{let id=value.trim();if(id.startsWith('http'))id=new URL(id).searchParams.get('group');await join(id)}catch(e){msg(e.message)}}
 async function scanGroup(){if(!('BarcodeDetector' in window)||!navigator.mediaDevices?.getUserMedia){await joinInput();return}const d=document.createElement('dialog');d.className='groupShare';document.body.append(d);const v=document.createElement('video');v.autoplay=true;v.playsInline=true;v.muted=true;d.append(v);let stream,timer;const stop=()=>{clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());d.remove()};d.addEventListener('close',stop,{once:true});button('Link eingeben',()=>{d.close();joinInput()},d);const head=document.createElement('div');head.className='sectionhead';const title=document.createElement('h2');title.textContent='QR-Code scannen';head.append(title,closeButton(button('',()=>d.close(),head),'Abbrechen'));d.prepend(head);d.showModal();try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});if(!d.open){stop();return}v.srcObject=stream;const detector=new BarcodeDetector({formats:['qr_code']});let detecting=false;timer=setInterval(async()=>{if(detecting||v.readyState<2)return;detecting=true;try{const results=await detector.detect(v);for(const result of results){let id;try{id=new URL(result.rawValue).searchParams.get('group')}catch{}if(/^[a-f0-9]{64}$/.test(id||'')){d.close();await join(id);break}}}catch(e){msg(e.message)}finally{detecting=false}},350)}catch{d.close();joinInput()}}
 function msg(t){const el=dialog.querySelector('[data-group-status]');if(el)el.textContent=t}
 async function refresh(){if(!selected||busy||refreshing)return;const id=selected;refreshing=true;try{const before=groups[id]?.version,wasError=groupError;accept(id,await request(id));groupError='';if(groups[id]?.version!==before||wasError)changed()}catch(e){groupError=queue.some(q=>q.group===id)?'Änderungen gespeichert · Synchronisierung ausstehend':'Offline · letzter gespeicherter Stand';msg(groupError)}finally{refreshing=false}}
 function button(text,fn,parent){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;parent.append(b);return b}
 function link(id){const u=new URL(location.pathname,location.origin);u.searchParams.set('group',id);return u.href}
 function choose(id){
  const previous=selected;if(previous!==id&&(syncPending||syncBusy)){msg('Bitte warte, bis die Partie synchronisiert ist.');return false}
  if(previous!==id&&id!==gameGroup&&!state.finished&&document.body.classList.contains('game-started')&&state.players.length){msg('Bitte zuerst die laufende Partie beenden.');return false}
  if(previous!==id){selected=id;save();if(id!==gameGroup&&(state.finished||!document.body.classList.contains('game-started'))){if(!syncBusy&&!syncPending&&sessionId){sessionId=null;sessionVersion=null;syncReady=false;localStorage.removeItem('game-flow-last-session-id');history.replaceState(null,'',location.pathname)}state=blank(state.game);render()}}
  changed();return true
 }
 async function collectImport(g){
  const imports=[],aliases={};for(const p of profiles){
   if(g.profiles.some(q=>q.id===p.id)||g.aliases?.[p.id])continue;
   const candidate=g.profiles.find(q=>groupProfileName(q.name)===groupProfileName(p.name));
   if(candidate&&await confirmAction('„'+p.name+'“ ist bereits in der Gruppe. Dasselbe Profil für diese Person verwenden? Das bestehende Gruppenporträt bleibt erhalten.','Gleiche Person?'))aliases[p.id]=candidate.id;
   else imports.push(p)
  }return {type:'importProfiles',profiles:imports,aliases}
 }
 async function activate(id){
  if(!id){choose('');return true}
  if(busy)return false;busy=true;try{
   const current=await request(id);if(current.workspace!==2||!joined[id]){
    const choice=await actionDialog({title:current.name,message:'Alle Mitglieder können sämtliche Gruppenprofile, Partien und Ergebnisse ansehen und bearbeiten. '+(current.workspace!==2?'Bestehende Profile werden übernommen. ':'')+(profiles.length?'Die '+profiles.length+' lokalen Profile dieses Geräts können inklusive Porträts übernommen werden.':''),choices:profiles.length?[{label:'Beitreten & Profile übernehmen',value:'import',primary:true},{label:'Ohne lokale Profile',value:'join'}]:[{label:'Bestätigen',value:'join',primary:true}]});
    if(!choice)return false;
    const op=choice==='import'?await collectImport(current):null;
    let next=current;
    for(let n=0;n<5;n++){try{next=await request(id,'PUT',{...(op?applyGroupOperation(next,op):next),workspace:2});break}catch(e){if(e.status!==409||n===4)throw e;next=await request(id)}}
    if(next.workspace!==2)throw Error('Die neue Gruppensynchronisierung steht noch nicht bereit. Bitte erneut versuchen.');
    accept(id,next);joined[id]=true;localStorage.setItem(joinedKey,JSON.stringify(joined));
   }else accept(id,current);
   return choose(id)
  }finally{busy=false;changed();sendOperations()}
 }
 async function join(id){if(!/^[a-f0-9]{64}$/.test(id||''))throw Error('Ungültiger Gruppenlink.');if(await activate(id)){history.replaceState(null,'',sessionId?sessionUrl(sessionId):location.pathname);draw()}}
 async function createGroup(){
  const name=(await promptAction('Spielgruppe erstellen','','Name der Spielgruppe'))?.trim();if(!name)return;
  const choice=await actionDialog({title:'Gruppe erstellen',message:'Alle Mitglieder der Gruppe können Profile, Partien und Ergebnisse bearbeiten. '+(profiles.length?'Deine '+profiles.length+' lokalen Profile inklusive Porträts übernehmen?':''),choices:profiles.length?[{label:'Erstellen & Profile übernehmen',value:'import',primary:true},{label:'Ohne lokale Profile',value:'join'}]:[{label:'Erstellen',value:'join',primary:true}]});
  if(!choice)return;
  try{const x=await request('','POST',{name,workspace:2,profiles:choice==='import'?profiles:[],games:[],archive:[],aliases:{}});if(x.group.workspace!==2)throw Error('Die neue Gruppensynchronisierung steht noch nicht bereit.');accept(x.id,x.group);joined[x.id]=true;localStorage.setItem(joinedKey,JSON.stringify(joined));choose(x.id);draw()}catch(e){msg(e.message)}
 }
 function showGroupStats(g){const canonical=id=>{const seen=new Set();while(g.aliases&&Object.hasOwn(g.aliases,id)&&!seen.has(id)){seen.add(id);id=g.aliases[id]}return id};groupStatsSource=g.archive.map(a=>({...a,winnerIds:a.winnerIds?.map(canonical),snapshot:a.snapshot?{...a.snapshot,players:[...new Map(a.snapshot.players.map(p=>[canonical(p.id),{...p,id:canonical(p.id)}])).values()]}:a.snapshot}));renderStatistics();if(dialog.open)dialog.close();$('archiveDialog').showModal()}
 function draw(){label();dialog.replaceChildren();const head=document.createElement('div');head.className='sectionhead';const h=document.createElement('h2');h.textContent='Spielgruppen';head.append(h);closeButton(button('',()=>dialog.close(),head));dialog.append(head);
 const status=document.createElement('p');status.dataset.groupStatus='';status.setAttribute('role','status');status.textContent=queue.some(q=>q.group===selected)?'Änderungen gespeichert · Synchronisierung ausstehend':groupError;dialog.append(status);
 const chooser=document.createElement('div');chooser.className='groupChoices';for(const [id,g] of [['',{name:'Lokal'}],...Object.entries(groups)]){const b=button('',async()=>{try{if(!id||groups[id]?.workspace===2&&joined[id]){if(choose(id)){dialog.close();refresh()}}else if(await activate(id))dialog.close()}catch(e){msg(e.message)}},chooser);b.innerHTML=icon(id?'users':'user')+'<span>'+safe(g.name)+'</span>'+(selected===id?icon('check'):'');b.setAttribute('aria-pressed',String(selected===id))}dialog.append(chooser);
 const shortcuts=document.createElement('div');shortcuts.className='groupShortcuts';dialog.append(shortcuts);
 const create=button('',createGroup,shortcuts);create.innerHTML=icon('plus')+'<span>Erstellen</span>';
 const scan=button('',scanGroup,shortcuts);scan.innerHTML=icon('scan')+'<span>Beitreten</span>';
 const share=button('',shareGroup,shortcuts);share.innerHTML=icon('share')+'<span>Einladen</span>';share.disabled=!selected;
 const g=view(selected);const ready=!g||g.workspace===2&&joined[selected];
 const my=button('',async()=>{try{if(!ready&&!await activate(selected))return;dialog.close();openProfiles()}catch(e){msg(e.message)}},dialog);my.className='groupMyProfiles';my.innerHTML=icon('user')+'<span>'+(g?'Gruppenprofile':'Meine Profile')+'</span><span>›</span>';
 if(!g)return;
 if(!ready){button('Gruppenmodell aktualisieren',()=>activate(selected).catch(e=>msg(e.message)),dialog)}
 const details=document.createElement('details');details.className='groupAdvanced';const summary=document.createElement('summary');summary.textContent='Gruppeneinstellungen';details.append(summary);dialog.append(details);
 button('Gruppe auf diesem Gerät verlassen',async()=>{if(queue.some(q=>q.group===selected)){msg('Bitte zuerst ausstehende Änderungen synchronisieren.');return}if(await confirmAction('Nur auf diesem Gerät entfernen. Profile, Partien und Historie bleiben in der Gruppe.','Gruppe verlassen',true)){const id=selected;if(choose('')){delete groups[id];save();draw()}}},details)
 }
 window.gameFlowExportProfiles=notify=>(()=>{const data={format:'game-flow-profiles-v1',profiles,keys:Object.fromEntries(profiles.map(p=>[p.id,keyFor(p.id)]))};const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='game-flow-profile.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Profildatei enthält Namen und Porträts. Nur vertraulich übertragen.')})();
 window.gameFlowImportProfiles=(notify,done)=>(()=>{const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{const data=JSON.parse(await input.files[0].text());if(data.format!=='game-flow-profiles-v1'||!Array.isArray(data.profiles))throw Error('Ungültige Profildatei');for(const p of data.profiles){if(!p||typeof p.id!=='string'||typeof p.name!=='string'||!p.name.trim()||!/^[-a-zA-Z0-9_]{1,100}$/.test(p.id)||['__proto__','constructor','prototype'].includes(p.id))continue;const key=data.keys?.[p.id];if(!/^[a-f0-9-]{36}$/.test(key||''))continue;if(profiles.some(q=>q.id===p.id)&&!await confirmAction(p.name+' aktualisieren?','Profil importieren'))continue;keys[p.id]=key;profiles=[...profiles.filter(q=>q.id!==p.id),{id:p.id,name:p.name,kind:'profile',profileId:p.id,color:validColor(p.color,COLORS[0]),appearance:p.appearance,photo:p.photo}]}localStorage.setItem(keyStore,JSON.stringify(keys));saveProfiles();window.gameFlowRefreshPickerPlayers?.();done()}catch(e){notify(e.message)}};input.click()})();
 window.gameFlowGroupScope=()=>selected;
 window.gameFlowGroupProfiles=(id=selected)=>id?(view(id)?.profiles||[]):null;
 window.gameFlowEditGroupProfile=(scope,before,after)=>{if(!joined[scope])throw Error('Bitte zuerst der Gruppe beitreten.');enqueue(scope,groupProfileOperation(before,after))};
 window.gameFlowCanStartGroup=()=>{if(selected&&(!joined[selected]||groups[selected]?.workspace!==2)){draw();if(!dialog.open)dialog.showModal();msg('Bitte zuerst die Gruppe aktualisieren.');return false}return true};
 let gameGroup=new URL(location.href).searchParams.get('groupGame')||localStorage.getItem(store+'-game-'+sessionId)||'';
 if(gameGroup&&sessionId){localStorage.setItem(store+'-game-'+sessionId,gameGroup);if(groups[gameGroup]){selected=gameGroup;save()}}
 window.gameFlowCurrentGameGroup=()=>gameGroup;
 window.gameFlowDetachGroupGame=()=>{gameGroup=''};
 window.gameFlowPublishGroupGame=()=>{if(!selected||!state.players.length)return;gameGroup=selected;createSession(gameGroup).catch(e=>alert(e.message))};
 // Results are registered only after the actual session write was acknowledged.
 // All clients may heal a missing registration or archive entry, idempotently.
 window.gameFlowSessionSynced=(id,data)=>{
  const group=localStorage.getItem(store+'-game-'+id);if(!group||groups[group]?.workspace!==2||!joined[group]||!data.state)return;
  const g=view(group);const entry=data.archive?.find(a=>a.gameId===id);
  if(data.state.finished){if(g.games.some(q=>q.id===id)||(!data.state.aborted&&entry&&!g.archive.some(q=>q.gameId===id)))enqueue(group,{type:'result',entry:entry||{gameId:id},aborted:!!data.state.aborted})}
  else if(!g.games.some(q=>q.id===id)&&!g.archive.some(q=>q.gameId===id))enqueue(group,{type:'game',game:{id,game:data.state.game,players:data.state.players.map(p=>p.name),createdAt:data.state.startedAt||Date.now()}})
 };
 // Legacy pending results are retained and converted after workspace migration.
 const pendingKey=store+'-pending-results';
 function migrateResults(){const old=read(pendingKey)||[];let remaining=[];for(const item of old){if(groups[item.group]?.workspace===2&&joined[item.group]){try{enqueue(item.group,{type:'result',entry:item.entry,aborted:!!item.aborted})}catch{remaining.push(item)}}else remaining.push(item)}if(old.length)localStorage.setItem(pendingKey,JSON.stringify(remaining))}
 window.gameFlowAbortGroupGame=()=>{};window.gameFlowArchiveGroupGame=()=>{};
 setInterval(()=>{migrateResults();sendOperations();refresh()},3500);window.addEventListener('online',()=>{migrateResults();sendOperations();refresh()});
 stats.onclick=()=>{if(view(selected))showGroupStats(view(selected));else{groupStatsSource=null;renderStatistics();$('archiveDialog').showModal()}};
 label();if(selected)refresh();sendOperations();
 const incoming=new URL(location.href).searchParams.get('group')||(!groups[gameGroup]&&gameGroup);
 if(incoming){draw();dialog.showModal();join(incoming).catch(e=>msg(e.message))}
})();
