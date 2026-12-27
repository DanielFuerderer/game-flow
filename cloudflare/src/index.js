export class GameSession {
 constructor(state,env){this.state=state;this.env=env}
 async fetch(request){
  const url=new URL(request.url);
  const headers={'content-type':'application/json','cache-control':'no-store'};
  const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
  if(url.pathname==='/group'){
   if(request.method==='GET'){const g=await this.state.storage.get('group');return g?reply(g):reply({error:'not_found'},404)}
   if(request.method==='POST'||request.method==='PUT'){
    let b;try{b=await request.json()}catch{return reply({error:'invalid_json'},400)}
    if(!b||typeof b.name!=='string'||!b.name.trim()||b.name.length>100||!Array.isArray(b.profiles)||!Array.isArray(b.games)||!Array.isArray(b.archive)||JSON.stringify(b).length>750000)return reply({error:'invalid_group'},400);
    return this.state.blockConcurrencyWhile(async()=>{
     const old=await this.state.storage.get('group');if(request.method==='POST'&&old)return reply({error:'exists'},409);if(request.method==='PUT'&&(!old||old.version!==b.version))return reply({error:'version_conflict'},409);
     // A group invitation is a bearer capability. Workspace v2 intentionally grants
     // every member equal editing rights. Legacy clients must not overwrite v2 data.
     if(old?.workspace===2&&b.workspace!==2)return reply({error:'workspace_upgrade_required'},409);
     const ids=new Set();
     for(const p of b.profiles){
      if(!p||typeof p.id!=='string'||!/^[-a-zA-Z0-9_]{1,100}$/.test(p.id)||['__proto__','constructor','prototype'].includes(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>100||ids.has(p.id))return reply({error:'invalid_profile'},400);
      ids.add(p.id)
     }
     const next={name:b.name,profiles:b.profiles,games:b.games,archive:b.archive,aliases:Object.fromEntries(Object.entries(b.aliases||old?.aliases||{}).filter(([a,v])=>typeof v==='string'&&a!==v&&a.length<=100&&v.length<=100)),version:(old?.version??-1)+1};
     if(b.workspace===2){
      next.workspace=2;await this.state.storage.put('group',next);await this.state.storage.delete('profileKeys')
     }else{
      // Transitional compatibility for clients that have not opted into v2 yet.
      const keys=Object.assign(Object.create(null),await this.state.storage.get('profileKeys')||{});const supplied=b.profileKeys||{};const prior=old?.profiles||[];
      for(const p of b.profiles){const before=prior.find(q=>q.id===p.id);if(before&&JSON.stringify(before)===JSON.stringify(p))continue;if(keys[p.id]&&keys[p.id]!==supplied[p.id])return reply({error:'profile_owner_required'},403);if(!keys[p.id]){if(!/^[a-f0-9-]{36}$/.test(supplied[p.id]||''))return reply({error:'profile_key_required'},403);keys[p.id]=supplied[p.id]}}
      for(const p of prior)if(!ids.has(p.id)&&keys[p.id]!==supplied[p.id])return reply({error:'profile_owner_required'},403);
      await this.state.storage.put({group:next,profileKeys:keys})
     }
     return reply(next)
    });
   }
   return reply({error:'method_not_allowed'},405)
  }
  if(request.method==='GET'){
   const stored=await this.state.storage.get('game');
   return stored?reply(stored):reply({error:'not_found'},404);
  }
  if(request.method==='PUT'){
   let body;try{body=await request.json()}catch{return reply({error:'invalid_json'},400)}
   if(!body||!Number.isInteger(body.version)||body.version<0||!body.state||!Array.isArray(body.state.players)||!Array.isArray(body.state.rounds)||!Array.isArray(body.archive)||JSON.stringify(body).length>300000)return reply({error:'invalid_state'},400);
   return this.state.blockConcurrencyWhile(async()=>{
    const old=await this.state.storage.get('game');
    if(!old||old.version!==body.version)return reply({error:'version_conflict',current:old||null},409);
    const next={version:old.version+1,state:body.state,archive:body.archive,updatedAt:Date.now()};
    await this.state.storage.put('game',next);return reply(next);
   });
  }
  if(request.method==='POST'&&url.pathname.endsWith('/init')){
   return this.state.blockConcurrencyWhile(async()=>{
    const old=await this.state.storage.get('game');if(old)return reply(old);
    const value={version:0,state:null,archive:[],updatedAt:Date.now()};
    await this.state.storage.put('game',value);return reply(value,201);
   });
  }
  return reply({error:'method_not_allowed'},405);
 }
}
export default {
 async fetch(request,env){
  const url=new URL(request.url),origin=request.headers.get('Origin');
  const allow=origin&&(/^https:\/\/danielfuerderer\.github\.io$/.test(origin)||/^http:\/\/localhost(:\d+)?$/.test(origin))?origin:null;
  const cors={'access-control-allow-origin':allow||'https://danielfuerderer.github.io','access-control-allow-methods':'GET,POST,PUT,OPTIONS','access-control-allow-headers':'content-type','vary':'Origin'};
  const send=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json',...cors}});
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(!allow)return send({error:'origin_not_allowed'},403);
  if(url.pathname==='/api/sessions'&&request.method==='POST'){
   const id=crypto.randomUUID().replace(/-/g,'');
   const obj=env.SESSIONS.get(env.SESSIONS.idFromName(id));
   await obj.fetch('https://internal/init',{method:'POST'});
   return send({id},201);
  }
  if(url.pathname==='/api/groups'&&request.method==='POST'){
   const id=crypto.randomUUID().replace(/-/g,'')+crypto.randomUUID().replace(/-/g,'');const obj=env.SESSIONS.get(env.SESSIONS.idFromName('group:'+id));const res=await obj.fetch('https://internal/group',{method:'POST',body:request.body});if(!res.ok)return send({error:'invalid_group'},res.status);return send({id,group:await res.json()},201)
  }
  const gm=url.pathname.match(/^\/api\/groups\/([a-f0-9]{64})$/);
  if(gm){const obj=env.SESSIONS.get(env.SESSIONS.idFromName('group:'+gm[1]));const res=await obj.fetch('https://internal/group',{method:request.method,body:request.method==='PUT'?request.body:undefined});return new Response(res.body,{status:res.status,headers:{...cors,'content-type':'application/json','cache-control':'no-store'}})}
  const match=url.pathname.match(/^\/api\/sessions\/([a-f0-9]{32})$/);
  if(!match)return send({error:'not_found'},404);
  const obj=env.SESSIONS.get(env.SESSIONS.idFromName(match[1]));
  const res=await obj.fetch(request.method==='POST'?'https://internal/init':'https://internal/session',{method:request.method,body:request.method==='PUT'?request.body:undefined,headers:{'content-type':'application/json'}});
  return new Response(res.body,{status:res.status,headers:{...cors,'content-type':'application/json','cache-control':'no-store'}});
 }
};
