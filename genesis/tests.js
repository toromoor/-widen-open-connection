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

const score=require('./score');
const notes=[0,2,4,7,9,11,9,7,4,2,0,5],out=score.interpret(notes);
assert.equal(out.word,'02479b974205');
assert.equal(out.pitch_hz[0],220);
assert.equal(out.dihedral_representative,score.interpret([...notes].reverse()).dihedral_representative);
assert.equal(out.dihedral_representative,score.interpret(notes.slice(4).concat(notes.slice(0,4))).dihedral_representative);
assert.equal(score.interpret(notes,notes).inherited.length,12);
assert.throws(()=>score.interpret([1,2,'never execute']));
console.log('PASS WSL2 ring, inversion, rotation, lineage, value boundaries');
