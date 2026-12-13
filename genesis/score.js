'use strict';
function scoreLanguage(){
 const hex=arr=>[...new Uint8Array(arr)].map(x=>x.toString(16).padStart(2,'0')).join('');
 const alphabet='0123456789ab';
 const valid=n=>Array.isArray(n)&&n.length===12&&n.every(i=>Number.isInteger(i)&&i>=0&&i<12);
 const freq=n=>+(220*2**([0,2,3,5,7,9,10,12,14,15,17,19][n]/12)).toFixed(3);
 const word=notes=>notes.map(i=>alphabet[i]).join('');
 function interpret(notes,parent){
  if(!valid(notes))throw Error('Twelve degrees from 0 to 11 required');
  let edges=notes.map((v,i)=>[v,notes[(i+1)%12]]);
  let digits=word(notes),rotations=notes.map((_,i)=>digits.slice(i)+digits.slice(0,i));
  let inverse=[...digits].reverse().join('');
  let shape=[...rotations,...notes.map((_,i)=>inverse.slice(i)+inverse.slice(0,i))].sort()[0];
  let delta=edges.map(([x,y])=>y-x);
  let positions=notes.map((n,i)=>+(Math.PI*2*i/12).toFixed(5));
  return {word:digits,cycle:edges,phase:positions,degree_entropy_bits:+(-notes.reduce((sum,n)=>sum+Math.log2(notes.filter(v=>v===n).length/12)/12,0)).toFixed(4),degree_steps:delta,
   repeat_period:rotations.findIndex((v,i)=>i&&v===digits)>0?rotations.findIndex((v,i)=>i&&v===digits):12,
   dihedral_representative:shape,mirror_axes:rotations.map((v,i)=>v===inverse?i:-1).filter(i=>i>=0),
   pitch_hz:notes.map(freq),tick_ms:480,radial_knots:notes.map(n=>.60+n*.035),
   inherited:valid(parent)?notes.flatMap((v,i)=>parent[i]===v?[i]:[]):[],net_turns:2+new Set(notes).size%5}
 }
 async function keypair(){
  return crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify'])
 }
 async function sign(notes,parent,kind,pair){
  if(!valid(notes)||new Set(notes).size<3)throw Error('Use at least three different notes');
  const msg='WSL2|'+parent+'|'+kind+'|'+notes.join(',');
  const key=hex(await crypto.subtle.exportKey('raw',pair.publicKey));
  let sig=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,new TextEncoder().encode(msg)));
  return {parent,kind,notes,key,sig}
 }
 return {valid,freq,interpret,word,keypair,sign}
}
if(typeof module!=='undefined')module.exports=scoreLanguage()
