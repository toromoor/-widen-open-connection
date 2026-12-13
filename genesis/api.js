'use strict';
const scores=require('./score'),base='https://widen-common-loom.alpinecaper3.chatgpt.site/scores';
const origin='https://widen-first-encounter.onrender.com';
async function loomAPI(req,url,send){
 const write=req.method==='POST';
 if(!write&&!['HEAD','GET'].includes(req.method))return send(405,{error:'Use GET or POST'});
 let path=new URL(base),body;
 if(write){
  if(!/^application\/json\b/i.test(req.headers['content-type']||''))return send(415,{error:'Expected JSON'});
  if(req.headers.origin&&![origin,'http://127.0.0.1:8129','http://localhost:8129'].includes(req.headers.origin))return send(403,{error:'Origin denied'});
  let chunks=[],size=0;
  for await(const c of req){size+=c.length;if(size>1024)return send(413,{error:'Too large'});chunks.push(c)}
  body=Buffer.concat(chunks).toString();
  const x=JSON.parse(body);
  if(!scores.valid(x.notes)||typeof x.key!=='string'||typeof x.sig!=='string')return send(400,{error:'Invalid signed score'})
 }else{
  for(let [k,v] of url.searchParams){
   if(!['id','after','parent','latest'].includes(k)||v.length>24)return send(400,{error:'Bad query'});
   path.searchParams.set(k,v)
  }
 }
 const get=async (u,post)=>{let response=await fetch(u,{method:post?'POST':'GET',redirect:'error',headers:{'Content-Type':'application/json'},body:post,signal:AbortSignal.timeout(12000)});return [response.status,await response.json()]};
 try{
  let [status,result]=await get(path,body);
  if(status!==200)return send(status,{error:String(result.error||'Unavailable').slice(0,140)});
  let parent;
  if(result.notes&&result.parent!=='root'){
   const [code,p]=await get(base+'?id='+result.parent);if(code===200&&p.notes)parent=p.notes
  }
  function enrich(p){
   if(p.removed)return {seq:p.seq,id:p.id,removed:true};
   return {...p,structure:scores.interpret(p.notes,parent),link:origin+'/loom/'+p.id}
  }
  return send(write?201:200,result.items?{cursor:result.cursor,items:result.items.map(enrich)}:enrich(result))
 }catch{return send(503,{error:'Score storage is temporarily unreachable. Check the exhibition before retrying.'})}
}
module.exports=loomAPI
