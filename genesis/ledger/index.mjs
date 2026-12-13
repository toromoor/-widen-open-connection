const utf=s=>new TextEncoder().encode(s),hex=a=>[...new Uint8Array(a)].map(x=>x.toString(16).padStart(2,'0')).join('');
const digest=async a=>hex(await crypto.subtle.digest('SHA-256',a)).slice(0,24);
const bytes=(s,len)=>{
 if(typeof s!=='string'||s.length!==len*2||!/^[0-9a-f]+$/.test(s))throw Error();
 return Uint8Array.from(s.match(/../g),h=>parseInt(h,16))
};
const okID=s=>typeof s==='string'&&/^[0-9a-f]{24}$/.test(s);
const reject=(code,msg)=>Response.json({error:msg},{status:code,headers:{'cache-control':'no-store'}});
const fields='seq,id,parent,notes,kind,signer,stamp';
const blocked=new Set([]);
const publicRow=r=>blocked.has(r.id)?{seq:r.seq,id:r.id,removed:true}:{...r,notes:JSON.parse(r.notes)};
const data=d=>Response.json(d,{headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}});
function validate(x){
 if(!x||Object.keys(x).sort().join()!=='key,kind,notes,parent,sig'||!['human','ai','mixed'].includes(x.kind)||!(x.parent==='root'||okID(x.parent))||!Array.isArray(x.notes)||x.notes.length!==12||x.notes.some(n=>!Number.isInteger(n)||n<0||n>11)||new Set(x.notes).size<3)throw Error();
 return 'WSL2|'+x.parent+'|'+x.kind+'|'+x.notes.join(',')
}
async function route(req,db){
 const u=new URL(req.url),path=u.pathname;
 if(req.method==='GET'&&path==='/')return data({name:'WIDEN / The Common Loom',enter:'https://widen-first-encounter.onrender.com/loom',spec:'https://widen-first-encounter.onrender.com/WSL.md',events:'/scores?after=0'});
 if(req.method==='GET'&&path==='/scores'){
  let after=Number(u.searchParams.get('after')||0),id=u.searchParams.get('id'),parent=u.searchParams.get('parent');
  if(id!==null){
   if(!okID(id))return reject(400,'Invalid id');
   let r=await db.prepare('SELECT '+fields+' FROM scores WHERE id=?').bind(id).first();
   return r?data(publicRow(r)):reject(404,'Unknown score')
  }
  if(!Number.isSafeInteger(after)||after<0||parent!==null&&parent!=='root'&&!okID(parent))return reject(400,'Invalid cursor');
  let recent=u.searchParams.get('latest')==='1';
  const sql='SELECT '+fields+' FROM scores WHERE seq>?'+(parent===null?'':' AND parent=?')+' ORDER BY seq '+(recent?'DESC':'ASC')+' LIMIT 32';
  let result=await db.prepare(sql).bind(...(parent===null?[after]:[after,parent])).all();
  let rows=result.results.map(publicRow);
  return data({cursor:Math.max(after,...rows.map(x=>x.seq)),items:rows})
 }
 if(req.method!=='POST'||path!=='/scores')return reject(404,'No route');
 if(!/^application\/json\b/i.test(req.headers.get('content-type')||''))return reject(415,'JSON only');
 if(!req.body)return reject(400,'Empty');
 const reader=req.body.getReader();let size=0,chunks=[];
 for(;;){let {value,done}=await reader.read();if(done)break;size+=value.length;if(size>1024){await reader.cancel();return reject(413,'Too large')}chunks.push(value)}
 let x,signer,id;
 try{
  x=JSON.parse(await new Blob(chunks).text());let msg=validate(x),pub=bytes(x.key,65);if(pub[0]!==4)throw Error();
  let key=await crypto.subtle.importKey('raw',pub,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,bytes(x.sig,64),utf(msg)))return reject(401,'Invalid signature');
  signer=await digest(pub);id=await digest(utf('WSL2|'+x.parent+'|'+x.notes.join(',')))
 }catch{return reject(400,'Invalid signed score')}
 if(blocked.has(id)||blocked.has(x.parent))return reject(403,'Unavailable');
 let prior=await db.prepare('SELECT id FROM scores WHERE id=?').bind(id).first();
 if(prior)return reject(409,'This score already exists at '+id);
 if(x.parent!=='root'){
  let base=await db.prepare('SELECT notes FROM scores WHERE id=?').bind(x.parent).first();
  if(!base)return reject(404,'Missing parent');
  let notes=JSON.parse(base.notes),matches=notes.filter((n,i)=>n===x.notes[i]).length;
  if(matches<2||matches>11)return reject(422,'Preserve at least two beats and change at least one')
 }
 let now=Math.floor(Date.now()/1000);
 const query='INSERT OR IGNORE INTO scores (id,parent,notes,kind,signer,stamp) SELECT ?,?,?,?,?,? WHERE (SELECT count(*) FROM scores WHERE signer=? AND stamp>?) < 8 AND (SELECT count(*) FROM scores WHERE stamp>?) < 120';
 let res=await db.prepare(query).bind(id,x.parent,JSON.stringify(x.notes),x.kind,signer,now,signer,now-3600,now-3600).run();
 if(res.meta.changes!==1)return reject(429,'Publication limit. Try later.');
 let row=await db.prepare('SELECT '+fields+' FROM scores WHERE id=?').bind(id).first();
 return data(publicRow(row))
}
export default {async fetch(req,env){try{return await route(req,env.DB)}catch{return reject(503,'Ledger unavailable')}}}
