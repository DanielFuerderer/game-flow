const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('preview/app.js','utf8');
const ctx=vm.createContext({});
vm.runInContext(source.slice(source.indexOf('function groupProfileOperation('),source.indexOf('(()=>{',source.indexOf('function groupProfileOperation('))),ctx);
const clone=o=>JSON.parse(JSON.stringify(o));
const run=(fn,...args)=>clone(ctx[fn](...args));
const profile={id:'a',name:'Anna',appearance:{eyes:'open',hair:'brown'},photo:null};
const group={name:'Weihnachten',workspace:2,version:0,profiles:[profile],games:[],archive:[],aliases:{}};
(async()=>{
 const worker=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('cloudflare/src/index.js','utf8')).toString('base64'));
 function storage(){const m=new Map();return {async get(k){return clone(m.get(k)??null)},async put(k,v){if(typeof k==='object'){for(const [a,b] of Object.entries(k))m.set(a,clone(b))}else m.set(k,clone(v))},async delete(k){m.delete(k)}}}
 let serial=Promise.resolve();
 const groupObject=new worker.GameSession({storage:storage(),blockConcurrencyWhile(fn){const next=serial.then(fn);serial=next.catch(()=>{});return next}},{});
 const call=async(method,body)=>groupObject.fetch(new Request('https://internal/group',{method,body:body?JSON.stringify(body):undefined}));
 assert.equal((await call('POST',{...group,workspace:undefined,profileKeys:{a:'a'.repeat(36)}})).status,200);
 const legacy=await (await call('GET')).json();assert.equal(legacy.workspace,undefined);assert.equal((await call('PUT',{...legacy,profiles:[{...profile,name:'Fremd'}]})).status,403);
 const v2=await (await call('PUT',{...legacy,workspace:2})).json();assert.equal(v2.workspace,2);
 assert.equal((await call('PUT',{...v2,workspace:undefined})).status,409);
 const a=run('groupProfileOperation',profile,{...profile,name:'Anna Maria'}),b=run('groupProfileOperation',profile,{...profile,appearance:{...profile.appearance,eyes:'glasses'}});
 const one=await (await call('PUT',run('applyGroupOperation',v2,a))).json();
 assert.equal((await call('PUT',run('applyGroupOperation',v2,b))).status,409);
 const both=await (await call('PUT',run('applyGroupOperation',one,b))).json();
 assert.equal(both.profiles[0].name,'Anna Maria');assert.equal(both.profiles[0].appearance.eyes,'glasses');
 const imported=run('applyGroupOperation',both,{type:'importProfiles',profiles:[{id:'b',name:'Ben'}],aliases:{duplicate:'a'}});
 assert.equal(imported.profiles.length,2);assert.equal(imported.aliases.duplicate,'a');
 assert.deepEqual(run('applyGroupOperation',imported,{type:'importProfiles',profiles:[{id:'b',name:'Ben'}],aliases:{}}),imported);
 const removed=run('applyGroupOperation',imported,{type:'deleteProfile',id:'a'});
 assert.equal(run('applyGroupOperation',removed,b).profiles.length,1); // no resurrection
 assert.equal(group.profiles[0].name,'Anna'); // local snapshot untouched
 const game={id:'game',game:'skyjo',players:['Anna','Ben']};
 const started=run('applyGroupOperation',imported,{type:'game',game});assert.equal(started.games.length,1);
 const result={type:'result',entry:{gameId:game.id,winner:'Anna'}};
 const finished=run('applyGroupOperation',started,result);assert.equal(finished.games.length,0);assert.equal(finished.archive.length,1);
 assert.deepEqual(run('applyGroupOperation',finished,result),finished);
 assert.deepEqual(run('applyGroupOperation',finished,{type:'game',game}),finished);
 const aborted=run('applyGroupOperation',started,{type:'result',entry:{gameId:game.id},aborted:true});assert.equal(aborted.archive.length,0);assert.equal(aborted.games.length,0);
 const gameObject=new worker.GameSession({storage:storage(),blockConcurrencyWhile:fn=>fn()},{});
 const session=async(method,path='session',body)=>gameObject.fetch(new Request('https://internal/'+path,{method,body:body?JSON.stringify(body):undefined}));
 assert.equal((await session('POST','init')).status,201);
 const state={players:[profile],rounds:[{a:5}]};
 const write={version:0,state,archive:[]};assert.equal((await session('PUT','session',write)).status,200);
 const before=await (await session('GET')).json();assert.deepEqual(before.state,state);
 assert.equal((await session('POST','init')).status,200);assert.equal((await session('PUT','session',write)).status,409);
 assert.deepEqual((await (await session('GET')).json()).state,state);
 // Test the production routing layer with two clients and client-generated session IDs.
 const objects=new Map();
 const env={SESSIONS:{idFromName:id=>id,get(id){if(!objects.has(id))objects.set(id,new worker.GameSession({storage:storage(),blockConcurrencyWhile:fn=>fn()},{}));return {fetch:(url,opts)=>objects.get(id).fetch(new Request(url,{...opts,duplex:'half'}))}}}};
 const api=(method,url,body)=>worker.default.fetch(new Request('https://worker.test/api/'+url,{method,headers:{Origin:'https://danielfuerderer.github.io'},body:body?JSON.stringify(body):undefined}),env);
 const create=await (await api('POST','groups',{...group,workspace:2})).json();
 const tablet=await (await api('GET','groups/'+create.id)).json();assert.equal(tablet.profiles[0].name,'Anna');
 const tabletEdit=run('applyGroupOperation',tablet,{type:'patchProfile',id:'a',patch:{name:'Anna M.'},appearance:{}});
 assert.equal((await api('PUT','groups/'+create.id,tabletEdit)).status,200);
 assert.equal((await (await api('GET','groups/'+create.id)).json()).profiles[0].name,'Anna M.');
 const sid='a'.repeat(32);
 assert.equal((await api('POST','sessions/'+sid)).status,201);
 assert.equal((await api('PUT','sessions/'+sid,write)).status,200);
 const other=await (await api('GET','sessions/'+sid)).json();
 assert.equal(other.state.rounds[0].a,5);
 assert.equal((await api('PUT','sessions/'+sid,{...other,state:{...other.state,rounds:[{a:10}]}})).status,200);
 assert.equal((await (await api('GET','sessions/'+sid)).json()).state.rounds[0].a,10);
 // Exercise the real workspace client against the worker, with separate browser stores.
 const key='game-flow-groups-v1',id=create.id;
 function device(store,offline=false){
  const events={},timers=[];
  const storageApi={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
  const node=()=>({open:false,children:[],classList:{add(){},toggle(){},contains(){return false}},append(...n){this.children.push(...n)},after(){},before(){},setAttribute(){},replaceChildren(){this.children=[]},querySelector(){return null}});
  const body=node(),stats=node();stats.parentElement=node();const localWindow={addEventListener:(name,fn)=>events[name]=fn};
  const c=vm.createContext({window:localWindow,document:{body,createElement:node,querySelector:()=>null},localStorage:storageApi,location:{href:'https://danielfuerderer.github.io/game-flow/',pathname:'/game-flow/',origin:'https://danielfuerderer.github.io'},profiles:[],state:{players:[],finished:true},sessionId:null,SYNC_API:'https://worker.test/api/sessions',URL,crypto:require('node:crypto').webcrypto,console:{warn(){}},setInterval:fn=>timers.push(fn),read:k=>JSON.parse(storageApi.getItem(k)||'null'),$:()=>stats,renderActiveGroupGames(){},fetch:async(url,options)=>{if(offline)throw Error('offline');return api(options.method,new URL(url).pathname.replace('/api/',''),options.body?JSON.parse(options.body):undefined)}});
  vm.runInContext(source.slice(source.indexOf('/* Shared workspace v2:')),c);
  return {window:localWindow,store,tick:()=>timers.forEach(fn=>fn()),setOnline(){offline=false;events.online()},setOffline(){offline=true}}
 }
 const makeStore=async()=>new Map([[key,JSON.stringify({[id]:await (await api('GET','groups/'+id)).json()})],[key+'-active',id],[key+'-joined-v2',JSON.stringify({[id]:true})]]);
 const waitFor=async(fn)=>{for(let n=0;n<100;n++){if(fn())return;await new Promise(r=>setTimeout(r,5))}throw Error('client sync timed out')};
 const phone=device(await makeStore()),tabletDevice=device(await makeStore(),true);
 const roster=d=>d.window.gameFlowGroupProfiles();
 const beforeTablet=roster(tabletDevice)[0];
 tabletDevice.window.gameFlowEditGroupProfile(id,beforeTablet,{...beforeTablet,appearance:{...beforeTablet.appearance,eyes:'glasses'}});
 assert.equal(roster(tabletDevice)[0].appearance.eyes,'glasses');
 assert.equal(JSON.parse(tabletDevice.store.get(key+'-operations-v2')).length,1);
 const beforePhone=roster(phone)[0];
 phone.window.gameFlowEditGroupProfile(id,beforePhone,{...beforePhone,name:'Anna Maria'});
 await waitFor(()=>JSON.parse(phone.store.get(key+'-operations-v2')||'[]').length===0);
 const rebootedTablet=device(tabletDevice.store,true);assert.equal(roster(rebootedTablet)[0].appearance.eyes,'glasses');rebootedTablet.setOnline();
 await waitFor(()=>{rebootedTablet.tick();return JSON.parse(rebootedTablet.store.get(key+'-operations-v2')||'[]').length===0});
 phone.tick();await waitFor(()=>roster(phone)[0].appearance.eyes==='glasses');
 assert.equal(roster(phone)[0].name,'Anna Maria');assert.equal(roster(rebootedTablet)[0].name,'Anna Maria');
 console.log('PASS two isolated client stores, offline reload, queued profile patches and automatic reconciliation');
 console.log('PASS group migration, equal editing rights, concurrency/field merge, deduplication, deletion, idempotent archive, session handoff');
})().catch(err=>{console.error(err);process.exitCode=1});
