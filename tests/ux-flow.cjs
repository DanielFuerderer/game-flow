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
assert.equal(params.get('eyes'),'default');assert.equal(params.get('accessoriesProbability'),'100');assert.equal(params.get('hairColor'),'62432e');
params.delete('seed');nextParams.delete('seed');assert.equal(params.toString(),nextParams.toString());
const editor=section('function edit(p,prefill=', "$('profileName').value=p?.name||prefill");
assert.match(editor,/class="profile-avatar-tools"[^>]*>.*id="profilePhotoMenu".*id="diceAvatar".*id="avatarGenerate"/);
assert.doesNotMatch(editor,/Weitere Avatar-Optionen/);
console.log('PASS avatar actions beside portrait and fresh DiceBear seed with preserved options');
