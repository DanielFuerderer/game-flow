const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../preview/app.js'),'utf8');
const section=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
const nodes=new Map();
const $=id=>{if(!nodes.has(id))nodes.set(id,{value:'',checked:true,hidden:true,disabled:false});return nodes.get(id)};
let rendered=0,opened=0,archived=0,aborted=0;let view;
const ctx=vm.createContext({console,$,clearTimeout(){},setTimeout(){return 1},crypto:{randomUUID:()=> 'game-1'},window:{gameFlowSelectView:v=>view=v,gameFlowArchiveGroupGame:()=>archived++,gameFlowAbortGroupGame:()=>aborted++,gameFlowShowPicker:()=>opened++},document:{},render:()=>rendered++,stopTurn(){},startTurn(){},duration:()=>42,celebrate(){},sessionId:null,archive:[],profiles:[],safe:s=>String(s)});
vm.runInContext(`
const COLORS=['#f18a5b','#5b8de9','#a176e9','#2eaa91','#e5ad39','#d56c9c','#4f9cb7','#8d9d4c'];
let state;
${section('const palette=', 'function openProfiles(')}
${section('const round=','const turnTotals=')}
${section('const lowScoreWins=', 'let phaseEditorId=')}
${section('let undoEntry=', 'function setPlayerPhase')}
${section("$('next').onclick=", "$('pause').onclick=")}
${section('function finishGame(){', "$('finish').onclick=")}
`,ctx);
$('next').click=()=>$('next').onclick();
const run=s=>vm.runInContext(s,ctx);
const state=(game,rounds=[{}])=>{run(`state={game:${JSON.stringify(game)},players:[{id:'a',name:'A'},{id:'b',name:'B'}],selected:'a',rounds:${JSON.stringify(rounds)},finished:false,running:true};clearUndo()`);};
state('skyjo',[{a:20,b:7}]);assert.equal(run('ranks()[0].id'),'b');
state('qwirkle',[{a:20,b:7}]);assert.equal(run('ranks()[0].id'),'a');
state('phase10',[{a:20,b:7,_phases:{a:true,b:false}}]);assert.equal(run('ranks()[0].id'),'a');
state('phase10');run('record(15)');assert.equal(run('state.selected'),'b');assert.equal(run('completed("a")'),1);
run('record(5)');assert.equal(run('state.rounds.length'),2);assert.equal(run('state.selected'),'a');
assert.equal($('pointFeedback').hidden,false);assert.equal(run('undoRecord()'),true);
assert.equal(run('state.rounds.length'),1);assert.equal(run('round().b'),undefined);assert.equal(run('state.selected'),'b');assert.equal(run('completed("b")'),0);assert.equal(view,'entry');
run('record(0)');run('round().a=99');assert.equal(run('undoRecord()'),false);
state('skyjo',[{a:32,b:12}]);run('finishGame()');assert.equal(run('state.finished'),true);assert.equal(ctx.archive[0].winner,'B');assert.equal(archived,1);
state('qwirkle',[{a:1,b:2}]);run('abortGame()');assert.equal(run('state.aborted'),true);assert.equal(ctx.archive.length,1);assert.equal(opened,1);assert.equal(aborted,1);
assert.ok(run('avatarMarkup({id:"a",kind:"profile",appearance:{eyes:"glasses",beard:"mustache",background:"#b9d8f3",expression:"grin"}})').includes('stroke="#394053"'));
assert.ok(run('avatarMarkup({id:"a",kind:"profile",appearance:{background:"#b9d8f3"}})').includes('fill="#b9d8f3"'));
assert.equal(run('avatarEyes({eyes:"random",eyeSeed:"aaa"},{})'),run('avatarEyes({eyes:"random",eyeSeed:"aaa"},{})'));
console.log('PASS ranking, automatic round, undo across round boundary, conflict guard, finish/abort, local avatar options');
const domNode=tag=>({tag,children:[],attributes:{},hidden:false,append(...n){this.children.push(...n)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attributes[k]=v}});
const groupCtx=vm.createContext({document:{createElement:domNode},GAME_LABELS:{phase10:'Phase 10',qwirkle:'Qwirkle'},gfIcon:()=>'<svg/>'});
vm.runInContext(section('function renderActiveGroupGames(', 'function closeButton('),groupCtx);
const host=domNode('section');let openedGame=null,sharedGame=null;
groupCtx.renderActiveGroupGames(host,[],()=>{},()=>{});assert.equal(host.hidden,true);assert.equal(host.children.length,0);
const game={id:'g1',game:'phase10',players:['Anna','Ben']};
groupCtx.renderActiveGroupGames(host,[game],g=>openedGame=g,g=>sharedGame=g);
assert.equal(host.hidden,false);assert.equal(host.children[0].textContent,'Laufende Partien');
const row=host.children[1],open=row.children[0],share=row.children[1];
assert.equal(open.children[0].children[0].textContent,'Phase 10');assert.equal(open.children[0].children[1].textContent,'Anna, Ben');open.onclick();share.onclick();
assert.equal(openedGame,game);assert.equal(sharedGame,game);
groupCtx.renderActiveGroupGames(host,undefined,()=>{},()=>{});assert.equal(host.hidden,true);
console.log('PASS compact group list, no blank panel, separate open/share actions');


// Each refresh is a distinct DiceBear request, including for previously saved profiles.
// Selected appearance parameters are unchanged; no profile identifiers or photos are sent.
ctx.URLSearchParams=URLSearchParams;let seeds=0;ctx.crypto.randomUUID=()=>`refresh-${++seeds}`;
const params=run('diceBearParams({eyes:"glasses",eyeSeed:"stable-old",hair:"#62432e",length:"short",skin:"#f2c49f",shirt:"#5b8de9",beard:"none",expression:"smile"})');
const nextParams=run('diceBearParams({eyes:"glasses",eyeSeed:"stable-old",hair:"#62432e",length:"short",skin:"#f2c49f",shirt:"#5b8de9",beard:"none",expression:"smile"})');
assert.notEqual(params.get('seed'),nextParams.get('seed'));assert.notEqual(params.get('seed'),'stable-old');
assert.equal(params.get('eyesVariant'),'default,side');assert.equal(params.get('accessoriesProbability'),'100');assert.equal(params.get('hairColor'),'62432e');
params.delete('seed');nextParams.delete('seed');assert.equal(params.toString(),nextParams.toString());
const editor=section('function edit(p,prefill=', "$('profileName').value=p?.name||prefill");
assert.match(editor,/class="profile-avatar-tools"[^>]*>.*id="profilePhotoMenu".*id="diceAvatar".*id="avatarGenerate"/);
assert.doesNotMatch(editor,/Weitere Avatar-Optionen/);
console.log('PASS avatar actions beside portrait and fresh DiceBear seed with preserved options');

// Regression: the v11 API silently ignores old component keys such as `top`.
// All selectable settings must constrain the allowed variants on every generation.
const appearance=options=>run(`diceBearParams(${JSON.stringify(options)})`);
for(const length of ['none','short','medium','long']){
 const p=appearance({length});
 assert.equal(p.get('topProbability'),length==='none'?'0':'100');
 const allowed={none:['shortFlat'],short:['shortFlat','shortRound','shortCurly','shortWaved','theCaesar','theCaesarAndSidePart'],medium:['bob','miaWallace','shaggy'],long:['straight01','straight02','straightAndStrand']}[length];
 assert.deepEqual(p.get('topVariant').split(','),allowed);
}
for(const eyes of ['open','closed','glasses','random']){
 const p=appearance({eyes});
 assert.equal(p.get('eyesProbability'),'100');
 assert.equal(p.get('eyesVariant'),eyes==='closed'?'closed':eyes==='random'?'default,side,closed':'default,side');
 assert.equal(p.get('accessoriesProbability'),eyes==='glasses'?'100':eyes==='random'?'35':'0');
 assert.equal(p.get('accessoriesVariant'),'prescription01,prescription02,round');
}
for(const [expression,mouth] of Object.entries({random:'smile,twinkle,serious,disbelief',smile:'smile',grin:'twinkle',neutral:'serious',surprised:'disbelief'})){
 const p=appearance({expression});assert.equal(p.get('mouthVariant'),mouth);assert.equal(p.get('mouthProbability'),'100');
}
for(const beard of ['none','random','mustache','beard']){
 const p=appearance({beard});assert.equal(p.get('facialHairProbability'),beard==='none'?'0':beard==='random'?'67':'100');
 assert.equal(p.get('facialHairVariant'),beard==='random'?'moustacheFancy,moustacheMagnum,beardMajestic,beardMedium':beard==='mustache'?'moustacheFancy,moustacheMagnum':'beardMajestic,beardMedium');
}
const colors=appearance({hair:'#d6ae58',skin:'#794c35',shirt:'#2eaa91',background:'#c8e3d5'});
for(const [k,v] of Object.entries({hairColor:'d6ae58',facialHairColor:'d6ae58',skinColor:'794c35',clothesColor:'2eaa91',backgroundColor:'c8e3d5'}))assert.equal(colors.get(k),v);
assert.equal(colors.get('clothesGraphicProbability'),'0');
for(const obsolete of ['top','eyes','accessories','mouth','facialHair','clothes','eyebrows'])assert.equal(colors.has(obsolete),false);
assert.match(src,/api\.dicebear\.com\/11\.x\/avataaars\/svg/);
console.log('PASS DiceBear 11.x variant allowlists, probabilities and fixed colors for every profile option');

const url=run('diceBearUrl({length:"long",eyes:"glasses",beard:"random",expression:"random"})');
assert.match(url,/topVariant=straight01,straight02,straightAndStrand(?:&|$)/);
assert.match(url,/mouthVariant=smile,twinkle,serious,disbelief(?:&|$)/);
assert.doesNotMatch(url,/%2C/i); // literal separators required by DiceBear HTTP API
assert.equal(run('avatarMouth({expression:"random",expressionSeed:"abc"},{id:"x"})'),run('avatarMouth({expression:"random",expressionSeed:"abc"},{id:"x"})'));
assert.equal(run('avatarBeard({beard:"random",beardSeed:"abc"},"#62432e",{id:"x"})'),run('avatarBeard({beard:"random",beardSeed:"abc"},"#62432e",{id:"x"})'));
assert.equal(new Set(Array.from({length:20},(_,i)=>run(`avatarBeard({beard:"random",beardSeed:"${i}"},"#62432e",{})`))).size,3);
assert.equal(new Set(Array.from({length:20},(_,i)=>run(`avatarMouth({expression:"random",expressionSeed:"${i}"},{})`))).size,4);
assert.match(src,/'Bart',\['none','random','mustache','beard'\]/);
assert.match(src,/'Gesichtsausdruck',\['random','smile','grin','neutral','surprised'\]/);
console.log('PASS stable local random choices, random DiceBear variants, literal API separators and UI options');
