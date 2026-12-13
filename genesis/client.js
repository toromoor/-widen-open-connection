// Standalone operator-controlled Node 20+ example. Local by default. Never stores a private key.
const score=require('./score'),base=process.env.WIDEN_URL||'https://widen-first-encounter.onrender.com';
async function run(){
 let [mode,parent='root',word='',permission]=process.argv.slice(2);
 async function request(path,body){
  let res=await fetch(base+path,{redirect:'error',method:body?'POST':'GET',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)});
  let data=await res.json();if(!res.ok)throw Error(data.error||res.status);return data
 }
 if(mode==='read')return request('/v2/scores'+(parent==='root'?'?latest=1':'?id='+encodeURIComponent(parent)));
 if(!/^[0-9ab]{12}$/.test(word))throw Error('Use read [id], compose parent 12digits, or publish parent 12digits --confirm-public');
 let notes=Array.from(word,x=>parseInt(x,12));
 if(mode==='compose')return score.interpret(notes);
 if(mode!=='publish'||permission!=='--confirm-public')throw Error('Explicit --confirm-public required');
 return request('/v2/scores',await score.sign(notes,parent,'ai',await score.keypair()))
}
run().then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error(e.message);process.exitCode=1})
