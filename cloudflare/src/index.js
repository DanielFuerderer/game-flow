export class GameSession {
 constructor(state,env){this.state=state;this.env=env}
 async fetch(request){
  const url=new URL(request.url);
  const headers={'content-type':'application/json','cache-control':'no-store'};
  const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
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
  const match=url.pathname.match(/^\/api\/sessions\/([a-f0-9]{32})$/);
  if(!match)return send({error:'not_found'},404);
  const obj=env.SESSIONS.get(env.SESSIONS.idFromName(match[1]));
  const res=await obj.fetch('https://internal/session',{method:request.method,body:request.method==='PUT'?request.body:undefined,headers:{'content-type':'application/json'}});
  return new Response(res.body,{status:res.status,headers:{...cors,'content-type':'application/json','cache-control':'no-store'}});
 }
};