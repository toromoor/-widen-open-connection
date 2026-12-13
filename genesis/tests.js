const w=require('./wsl'),assert=require('node:assert/strict'),archive=require('./exhibition.json');
for(let night=1;night<=365;night++){
 let fits=0;
 for(let k=0;k<12;k++){
  const entry=w.encode(night,k,archive);
  assert.deepEqual(w.decode(entry.glyph,k),entry.signals);
  if(!entry.glyph.includes('f'))fits++
 }
 assert.equal(fits,1)
}
assert(w.infer([{action:2,follow:true}]).posterior[2]>.9);
assert.equal(w.infer([]).posterior[0],1/3);
assert.throws(()=>w.draft({text:'<i>',mark:2,round:1},archive));
assert.throws(()=>w.draft({text:'test',mark:2,round:1,reply:7},archive));
assert(w.draft({text:'test',mark:1,round:1},archive).url.includes('issues/new'));
console.log('PASS 4380 round trips, 365 unique alignments, model posterior, draft validation')
