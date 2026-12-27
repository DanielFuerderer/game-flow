const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const assert=require('node:assert/strict');
const html=readFileSync(require('node:path').join(__dirname,'../preview/index.html'),'utf8');
const code=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes("const picker=document.getElementById('gamePicker')"));
assert.ok(code);
function setup({reduced=false,vibrate=true,initial='qwirkle'}={}){
 let clock=0,frameId=0; const frames=new Map(),storage=new Map([['game-flow-last-type',initial]]),pulses=[],starts=[];
 function el(game){
  const handlers={},classes=new Set(),styles={},attrs={};
  return {dataset:{game},attrs,styles,hidden:true,children:[],classList:{add(...c){c.forEach(x=>classes.add(x))},remove(...c){c.forEach(x=>classes.delete(x))},toggle(c,on){on?classes.add(c):classes.delete(c)},contains:c=>classes.has(c)},style:{setProperty:(k,v)=>styles[k]=v},setAttribute:(k,v)=>attrs[k]=v,addEventListener:(k,fn)=>handlers[k]=fn,emit(k,e={}){handlers[k]?.({preventDefault(){},...e});},closest(){return game?this:null},replaceChildren(){this.children=[]},appendChild(c){this.children.push(c)},append(...c){this.children.push(...c)},querySelector(){return {textContent:game}},setPointerCapture(id){this.capture=id},hasPointerCapture(id){return this.capture===id},releasePointerCapture(){this.capture=null}};
 }
 const nodes={};const get=id=>nodes[id]??=el();
 const types=['phase10','qwirkle','backgammon','frei','skyjo','wizard'];
 const items=types.map(el); const wheel=get('wheelViewport');wheel.querySelectorAll=()=>items;
 const context={document:{getElementById:get,body:el(),createElement:()=>el(),createTextNode:t=>t},window:{matchMedia:()=>({matches:reduced}),gameFlowStartSelected:t=>starts.push(t),gameFlowHasNoActiveGame:()=>true,gameFlowCanStart:()=>true},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},navigator:{maxTouchPoints:5,...(vibrate?{vibrate:n=>pulses.push(n)}:{})},performance:{now:()=>clock},requestAnimationFrame:cb=>{frames.set(++frameId,cb);return frameId},cancelAnimationFrame:id=>frames.delete(id)};
 runInNewContext(code,context);
 function pointer(kind,y,time,game='qwirkle',x=0,id=1){clock=time;wheel.emit(kind,{pointerType:'touch',pointerId:id,isPrimary:id===1,clientX:x,clientY:y,timeStamp:time,target:items[types.indexOf(game)]});}
 function until(ms){for(;clock<ms;){clock=Math.min(clock+16,ms);let batch=[...frames];frames.clear();batch.forEach(([,cb])=>cb(clock))}}
 const pos=()=>0-items[0].styles['--offset'];const selected=()=>items.find(i=>i.attrs['aria-selected']==='true').dataset.game;
 return {nodes,items,wheel,storage,pulses,starts,context,pointer,until,pos,selected,get};
}
const cases=[];
function test(name,fn){fn();cases.push(name)}
test('initial selected game restored; continuous finger movement and snapping',()=>{
 const t=setup(); assert.equal(t.selected(),'qwirkle');
 t.pointer('pointerdown',300,0);t.pointer('pointermove',260,100);
 assert.equal(t.pos(),1.4); assert.equal(t.selected(),'qwirkle');
 t.pointer('pointermove',230,200);assert.equal(t.pos(),1.7);
 t.pointer('pointerup',230,400);t.until(1000);assert.equal(t.pos(),2);assert.equal(t.selected(),'backgammon');
});
test('fast swipe travels extra entries and settles at integer',()=>{
 const t=setup();t.pointer('pointerdown',300,0);t.pointer('pointermove',220,50);t.pointer('pointerup',210,60);
 assert.equal(t.pos(),1.9);t.until(1000);assert.ok(t.pos()>2);assert.equal(t.pos(),Math.round(t.pos()));
});
test('ends clamped in both directions',()=>{
 const t=setup();t.pointer('pointerdown',500,0);t.pointer('pointermove',-500,50);t.pointer('pointerup',-500,60);t.until(1000);assert.equal(t.pos(),5);
 t.pointer('pointerdown',0,1100,'wizard');t.pointer('pointermove',900,1200,'wizard');t.pointer('pointerup',900,1210,'wizard');t.until(2000);assert.equal(t.pos(),0);
});
test('touch tap and generated click do not conflict',()=>{
 const t=setup();t.pointer('pointerdown',300,0,'frei');t.pointer('pointerup',300,30,'frei');t.wheel.emit('click',{pointerType:'touch',target:t.items[1]});t.until(1000);assert.equal(t.selected(),'frei');
});
test('desktop wheel and click, keyboard access',()=>{
 const t=setup();t.wheel.emit('wheel',{deltaY:10});assert.equal(t.selected(),'backgammon');t.wheel.emit('click',{pointerType:'mouse',target:t.items[4]});assert.equal(t.selected(),'skyjo');
 t.wheel.emit('keydown',{key:'Home'});assert.equal(t.selected(),'phase10');t.wheel.emit('keydown',{key:'End'});assert.equal(t.selected(),'wizard');
});
test('cancel and capture loss recover; ignore additional finger',()=>{
 const t=setup();t.pointer('pointerdown',300,0);t.pointer('pointerdown',200,1,'frei',0,2);t.pointer('pointermove',235,100);t.pointer('pointercancel',235,120);t.until(1000);assert.equal(t.pos(),2);
 t.pointer('pointerdown',300,1100);t.pointer('pointermove',360,1200);t.pointer('lostpointercapture',360,1220);t.until(2000);assert.equal(t.pos(),1);
});
test('continue during inertia selects intended game; reopen restores it',()=>{
 const t=setup();t.pointer('pointerdown',400,0);t.pointer('pointermove',250,50);t.pointer('pointerup',240,60);t.get('startFromWheel').emit('click');assert.ok(t.get('gamePicker').classList.contains('players-step'));const game=t.selected();assert.equal(game,'wizard');t.get('confirmPickerPlayers').onclick();assert.deepEqual(t.starts,[game]);t.context.window.gameFlowShowPicker();assert.equal(t.selected(),game);
});
test('vibration stays disabled even on capable devices',()=>{
 const t=setup();t.storage.set('game-flow-wheel-haptics','on');t.pointer('pointerdown',300,0);t.pointer('pointermove',200,100);t.pointer('pointerup',200,110);t.until(1000);assert.equal(t.pulses.length,0);
 const u=setup({vibrate:false});u.pointer('pointerdown',300,0);u.pointer('pointermove',200,100);u.pointer('pointerup',200,110);u.until(1000);assert.ok(u.selected());
});
test('reduced motion disables momentum/animation',()=>{
 const t=setup({reduced:true});t.pointer('pointerdown',300,0);t.pointer('pointermove',240,50);t.pointer('pointerup',240,60);assert.equal(t.pos(),2);
});
console.log(cases.map(n=>'PASS '+n).join('\n'));console.log(cases.length+' tests passed');
