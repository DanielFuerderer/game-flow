export class GameSession {
 constructor(state,env){this.state=state;this.env=env}
 async fetch(request){
  const url=new URL(request.url);
  const headers={'content-type':'application/json','cache-control':'no-store'};
  const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
  if(request.method==='POST'&&url.pathname==='/avatar-quota'){
   return this.state.blockConcurrencyWhile(async()=>{const day=new Date().toISOString().slice(0,10);const old=await this.state.storage.get('avatarQuota');const count=old?.day===day?old.count:0;if(count>=25)return reply({error:'daily_limit'},429);await this.state.storage.put('avatarQuota',{day,count:count+1});return reply({ok:true})});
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
  if(url.pathname==='/api/avatar'&&request.method==='POST'){
   if(!env.FAL_KEY||!env.AVATAR_ACCESS_CODE)return send({error:'avatar_not_configured'},503);
   const raw=await request.text();if(raw.length>150000)return send({error:'image_too_large'},413);
   let body;try{body=JSON.parse(raw)}catch{return send({error:'invalid_json'},400)}
   if(body?.code!==env.AVATAR_ACCESS_CODE)return send({error:'invalid_access_code'},403);
   if(typeof body.image!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(body.image))return send({error:'invalid_image'},400);
   const quota=env.SESSIONS.get(env.SESSIONS.idFromName('avatar-global-quota'));
   const reservation=await quota.fetch('https://internal/avatar-quota',{method:'POST'});if(!reservation.ok)return send({error:'daily_limit'},429);
   try{
    const anime=body.style==='anime';
    const model=anime?'style-transfer':'cartoonify';
    const input={image_url:body.image,aspect_ratio:'1:1',output_format:'jpeg',sync_mode:true,safety_tolerance:'1'};
    if(anime)input.prompt='Friendly hand-drawn anime portrait avatar, preserve facial features, hair and age, simple background, head and shoulders';
    const res=await fetch('https://fal.run/fal-ai/image-editing/'+model,{method:'POST',headers:{authorization:'Key '+env.FAL_KEY,'content-type':'application/json'},body:JSON.stringify(input)});
    if(!res.ok)return send({error:'generation_failed'},502);
    const data=await res.json();const image=data.images?.[0]?.url;
    if(typeof image!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image))return send({error:'invalid_result'},502);
    return send({image});
   }catch{return send({error:'generation_failed'},502)}
  }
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