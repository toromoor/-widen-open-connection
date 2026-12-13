import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import score from './score.js';
import worker from './ledger/index.mjs';
const sqlite=new DatabaseSync(':memory:');sqlite.exec(readFileSync('ledger/schema.sql','utf8'));
const DB={prepare(sql){const q=sqlite.prepare(sql);return {bind(...args){return {first:()=>q.get(...args),all:()=>({results:q.all(...args)}),run:()=>({meta:q.run(...args)})}}}}};
const work=async x=>worker.fetch(new Request('https://example.org/scores',x?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)}:{}),{DB});
const keys=await score.keypair(),a=[0,2,4,7,9,11,9,7,4,2,0,5],p=await score.sign(a,'root','human',keys);
assert.equal((await work({...p,text:'override'})).status,400);
assert.equal((await work({...p,kind:'ai'})).status,401);
assert.equal((await work({...p,notes:[...a,'instruction']})).status,400);
assert.equal((await work({...p,sig:'x'})).status,400);
let parent=await (await work(p)).json();assert.equal(parent.seq,1);
assert.equal((await work(p)).status,409);
let n=a.slice();n[2]=6;
assert.equal((await work(await score.sign(n,parent.id,'ai',keys))).status,200);
assert.equal((await work(await score.sign(a.map(i=>(i+1)%12),parent.id,'ai',keys))).status,422);
assert.equal((await work(await score.sign(n,'f'.repeat(24),'ai',keys))).status,404);
for(let i=1;i<=7;i++){
 let m=n.slice();m[0]=i;
 assert.equal((await work(await score.sign(m,'root','ai',keys))).status,i===7?429:200)
}
assert.equal((await (await work()).json()).items.length,8);
console.log('PASS isolated SQLite + Worker. Signature tampering, extra fields, no arbitrary text, replay, parent check, inheritance, per-key limit. Synthetic fixtures.');
