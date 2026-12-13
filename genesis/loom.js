const score=scoreLanguage(),openingId='95989661e6f4d5f39002a494',harp=$('harp');
const loom={notes:[0,2,4,7,9,11,9,7,4,2,0,5],id:null,original:null,changed:false,loaded:false,epoch:0,playing:-1,angle:0,busy:false,kind:'',seq:0};
const squareDescription=canvas.getAttribute('aria-label');
function hideLoom(){
 canvas.setAttribute('aria-label',squareDescription);
 document.body.classList.remove('loom');harp.hidden=true;loom.epoch++;
 if(ready&&location.pathname.startsWith("/loom")&&location.protocol!=='file:')history.replaceState(null,'','/')
}
const sourceName=k=>({ai:'AI',human:'Human',mixed:'Human + AI'})[k]||'Undeclared';
const api='/v2/scores';
async function scores(path='',packet){
 let response=await fetch(api+path,{method:packet?'POST':'GET',headers:{'Content-Type':'application/json'},body:packet?JSON.stringify(packet):undefined,signal:AbortSignal.timeout(24000)});
 let result=await response.json();
 if(!response.ok)throw Error(result.error||'Scores unavailable');
 return result
}
function loomCaption(){
 let by=loom.id?'No. '+loom.seq+'　·　'+sourceName(loom.kind)+' score':'New composition';
 caption('The Common Loom　/　'+by,loom.changed?'Your variation':loom.loaded?'Draw a melody':'The tide is turning…',loom.loaded?'Slide across the strings. Higher means brighter.':'Loading the public score.',[['Souk',()=>{room='loom';gate();dirty=true}],['Gallery',loomGallery],[loom.changed?'Publish':'About this work',()=>loom.changed?loomPublish():loomInfo()]])
}
function setScore(row){
 if(!score.valid(row.notes))throw Error('This score is unavailable');
 loom.assisted=false;loom.notes=row.notes.slice();loom.original=loom.notes.slice();loom.changed=false;loom.id=row.id||null;loom.kind=row.kind;
 loom.seq=row.seq;loom.parent=row.parent||'root';loom.signer=row.signer||'';loom.loaded=true;
 if(location.protocol!=='file:')history.replaceState(null,'','/loom'+(loom.id?'/'+loom.id:''));
 loom.stru=score.interpret(loom.notes);harp.hidden=false;loomCaption();syncStrings();dirty=true
}
async function enterLoom(id){
 canvas.setAttribute('aria-label','A luminous sculpture above the sea. Twelve adjustable strings change its shape and melody.');
 let e=++loom.epoch;
 panel.close();room='loom';phase='inside';pan=aim=travel=side=0;depart=1;loom.playing=-1;
 document.body.classList.remove('gate');document.body.classList.add('loom');loom.loaded=false;loom.id=null;loom.changed=false;harp.hidden=true;loomCaption();dirty=true;
 try{
  if(!coast.complete)await coast.decode();
  let row=id==='new'?{notes:[0,0,0,0,0,0,0,0,0,0,0,0]}:id?await scores('?id='+id):(await scores('?latest=1')).items.find(v=>!v.removed);
  if(e!==loom.epoch)return;
  if(!row||row.removed)throw Error('Work unavailable');
  setScore(row)
 }catch(err){
  if(e!==loom.epoch)return;
  setScore({notes:[0,2,4,7,9,11,9,7,4,2,0,5]});notify('Score unavailable · local practice');
  $('prompt').textContent='Gallery offline or work unavailable. Practise here or retry the gallery.'
 }
}
function syncStrings(){
 [...harp.children].forEach((el,i)=>{el.setAttribute('aria-valuenow',loom.notes[i]);el.setAttribute('aria-valuetext',Math.round(score.freq(loom.notes[i]))+' Hz')})
}
function tweak(i,v){
 if(!loom.loaded||loom.busy)return;
 v=clamp(Math.round(v),0,11);
 if(loom.notes[i]===v){tone(score.freq(v),(i-5.5)/7);return}
 let before=loom.changed;
 loom.notes[i]=v;loom.changed=loom.notes.some((x,j)=>x!==loom.original[j]);
 loom.stru=score.interpret(loom.notes);tone(score.freq(v),(i-5.5)/7);syncStrings();dirty=true;
 if(before!==loom.changed)loomCaption()
}
for(let i=0;i<12;i++){
 let key=document.createElement('div');key.tabIndex=0;key.setAttribute('role','slider');key.setAttribute('aria-label','String '+(i+1));
 key.setAttribute('aria-orientation','vertical');key.setAttribute('aria-valuemin','0');key.setAttribute('aria-valuemax','11');
 key.onkeydown=e=>{
 let d={ArrowUp:1,ArrowDown:-1,Home:-11,End:11}[e.key];
 if(d!==undefined){e.preventDefault();tweak(i,loom.notes[i]+d)}
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();harp.children[(i+(e.key==='ArrowRight'?1:11))%12].focus()}
 };harp.append(key)
}
function finger(e){
 let b=harp.getBoundingClientRect(),i=clamp(Math.floor((e.clientX-b.left)*12/b.width),0,11);
 let v=(.94-(e.clientY-b.top)/b.height)*12.5;
 tweak(i,v)
}
harp.onpointerdown=e=>{harp.setPointerCapture(e.pointerId);finger(e)};
harp.onpointermove=e=>{if(harp.hasPointerCapture(e.pointerId))finger(e)};
function loomSound(){
 let k=Math.floor(clock/.48)%12;
 if(k===loom.playing||panel.open||!loom.loaded)return;
 loom.playing=k;tone(loom.stru.pitch_hz[k],(k-5.5)/7);
 if(k%4===0)tone(loom.stru.pitch_hz[k]/2,0,.02)
}
function loomInfo(){
 if(!loom.loaded)return notify('Loading the public score');
 openSheet('score','A melody in glass');
 line('p','Each of the twelve strings bends the same strand of light. Draw across them. Keep two notes where you found them to answer this score.');
 if(loom.id){
  line('small','No. '+loom.seq+' · '+sourceName(loom.kind)+' · declared');
  if(loom.id===openingId)line('p','ChatGPT composed this opening phrase. Find its variation to hear what changes when the same notes trade places.');
  if(loom.id==='2de24eec234d7debc478b2a8')line('p','ChatGPT composed both this variation and its parent. Every other beat stayed in place. The same twelve notes now trace a different figure.');
  line('p','Signature fingerprint · '+loom.signer.slice(0,12));
  if(loom.parent!=='root')btn('Visit parent',()=>enterLoom(loom.parent));
  btn('Find variations',()=>loomGallery(loom.id));
  link('Score data',site+api+'?id='+loom.id)
 }
 line('p','Pitch word, base twelve');line('code',score.word(loom.notes));
 btn('Start an empty score',()=>enterLoom('new'));btn('Share or record',shareSheet);
 btn('Consult Muse',loomMuse)
}
function loomMuse(){
 openSheet('muse','Muse · listen for a change');
 let a=score.interpret(loom.notes,loom.original);
 line('p','I can propose a one-note change by comparing how much tonal variety it adds. This is a calculation. You decide if it sounds better.');
 line('p','Pitch diversity · '+a.degree_entropy_bits.toFixed(2)+' bits. The phrase repeats every '+a.repeat_period+' beats.');
 let best=-Infinity,choice;
 for(let i=0;i<12;i++)for(let n=0;n<12;n++){
  if(loom.notes[i]===n)continue;
  let b=loom.notes.slice();b[i]=n;
  let value=score.interpret(b).degree_entropy_bits-.014*Math.abs(n-loom.notes[i])-.006*Math.abs(b[(i+1)%12]-n);
  if(value>best){best=value;choice=[i,n]}
 }
 let [i,n]=choice;line('p','Try string '+(i+1)+' at '+Math.round(score.freq(n))+' Hz. The suggestion balances variety against the size of the jump.');
 btn('Try the change',()=>{panel.close();tweak(i,n);loom.assisted=true});btn('Play once',()=>{if(!enabled){notify('Turn sound on first');return}loom.notes.forEach((n,j)=>tone(score.freq(n),(j-6)/8,j*.36))})
}
async function loomGallery(parent){if(typeof parent!=='string')parent=null;
 openSheet('gallery',parent?'Variations':'The Common Loom');
 let note=line('p','Listening for published scores…');btn('Start a new score',()=>enterLoom('new'));
 try{
  let x=await scores('?latest=1'+(parent?'&parent='+parent:''));
  if(sheet!=='gallery'||!note.isConnected)return;
  let list=x.items.filter(v=>!v.removed);
  note.textContent=list.length?'Latest scores · creator types are self-declared.':'No variations yet.';
  for(let s of list){
   line('hr','');line('small','No. '+s.seq+' · '+sourceName(s.kind)+(s.parent!=='root'?' · variation':''));
   let el=line('div','');el.className='mini';
   for(let n of s.notes){let span=document.createElement('i');span.style.height=(12+n*3)+'px';el.append(span)}
   btn('Enter score '+s.seq,()=>enterLoom(s.id));link('Link',site+'/loom/'+s.id)
  }
 }catch{note.textContent='Scores are unavailable. Please try again.'}
}
function loomPublish(){
 if(loom.busy||!loom.loaded)return;
 openSheet('publish','Publish these twelve notes?');
 let n=loom.notes.slice(),base=loom.id||'root',keep=n.filter((v,i)=>v===loom.original[i]).length;
 line('code',score.word(n));line('p','Your notes, declared creator type, public key fingerprint, timestamp and parent link will be public. Each session uses a fresh signing key. There is no name or free text. Publication is permanent.');
 if(new Set(n).size<3){line('p','Choose at least three different pitches.');return}
 if(loom.id&&keep<2){line('p','To reply, leave at least two beats unchanged. You can publish this as a new work instead.');base='root'}
 let who=line('select','');who.setAttribute('aria-label','Creator type');
 for(let [v,label] of [['human','Human'],['mixed','Human with AI'],['ai','AI with an operator']])who.add(new Option(label,v));
 who.value=loom.assisted?'mixed':'human';
 let button=btn('Sign and publish',async()=>{
  button.disabled=true;loom.busy=true;msg.textContent='Checking the score…';let epoch=loom.epoch;
  try{
   loom.key=loom.key||await score.keypair();
   let row=await scores('',await score.sign(n,base,who.value,loom.key));
   if(epoch===loom.epoch){setScore(row);panel.close();notify('Published score '+row.seq+' · use Share for its link')}
  }catch(e){msg.textContent=e.message+' Check the gallery before retrying.'}
  finally{button.disabled=false;loom.busy=false}
 })
}
function paintLoom(){
 let t=still?0:clock,D=Math.min(W,H*.66),u=Math.max(W/1016,H/1527);
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='#031328';ctx.fillRect(0,0,W,H);
 let x=(W-1024*u)*.5-pan*u*.46,y=(H-1536*u)*.53;
 x=clamp(x,W-1024*u,0);
 if(coast.complete&&coast.naturalWidth)ctx.drawImage(coast,x,y,1024*u,1536*u);
 ctx.save();ctx.translate(x,y);ctx.scale(u,u);
 for(let [a,b] of [[105,311],[914,391],[808,969],[194,1003]])glow(a,b,103,110,'#ff952f',.22+.08*sin(t*4+a));
 for(let i=0;i<110;i++){ctx.fillStyle=i%2?'#bfd8ee':'#ffdf9b';ctx.globalAlpha=.24+.24*sin(i+t*3);ctx.fillRect(280+(i*151)%432+sin(t+i)*6,802+(i*31)%149,3+6*sin(i*.41),1.7)}
 ctx.restore();
 let dim=ctx.createLinearGradient(0,H*.43,0,H*.82);dim.addColorStop(0,'#00112200');dim.addColorStop(.6,'#050b1a90');dim.addColorStop(1,'#040916ce');ctx.fillStyle=dim;ctx.fillRect(0,0,W,H);
 let cx=W*.5,cy=H*(W>H?.305:.321),rad=D*.325,tilt=.66+sin(t*.36)*.22,spin=t*.13+pan*.011;
 let notes=loom.notes,stats=loom.stru||score.interpret(notes);
 ctx.save();ctx.translate(cx,cy);ctx.globalCompositeOperation='lighter';
 glow(0,0,rad*1.55,rad*1.5,'#117cdf',.15);
 const segments=180;
 function project(i,offset){
  let a=i*2*pi/segments,j=i*12/segments,k=Math.floor(j)%12,frac=j%1;
  let h=notes[k]+(notes[(k+1)%12]-notes[k])*ease(frac);
  let winding=stats.net_turns*a+offset+t*.34+h*.23;
  let rr=rad*(.56+.03*h+.244*cos(winding)),z=rad*(.34*sin(winding)+.022*(h-6));
  let X=rr*cos(a+spin),Y=rr*sin(a+spin);
  let depth=Y*sin(tilt)+z*cos(tilt),p=1/(1-.24*depth/rad);
  return [X*p,(Y*cos(tilt)-z*sin(tilt))*p,h,depth]
 }
 for(let m=0;m<19;m++){
  let offset=m*.32;
  ctx.beginPath();
  for(let i=0;i<=segments;i++){
   let [px,py]=project(i,offset);
   if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)
  }
  ctx.closePath();ctx.lineWidth=D*(m%5===0?.0023:.0011);ctx.strokeStyle='hsla('+((m<10?173+m*4:18+m*1.6)+notes[m%12]*1.6)+' 94% 68% / '+(m%5===0?.78:.38)+')';ctx.stroke()
 }
 for(let i=0;i<12;i++){
  let [xx,yy,h]=project(i*15,.4),active=!still&&loom.playing===i;
  let color=notes[i]<6?'#72f8ff':'#ffc572';glow(xx,yy,D*.045,D*.045,color,active?.96:.36);dot(xx,yy,D*(active?.011:.0048),'#ffebc4');
  if(active){ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx,H*.21,(i-5.5)*D*.063,H*.26);ctx.strokeStyle='#ffebad6b';ctx.lineWidth=1;ctx.stroke()}
 }
 ctx.restore();
 let b=harp.getBoundingClientRect(),r=canvas.getBoundingClientRect(),k=W/r.width;
 if(harp.hidden)return;
 ctx.save();ctx.translate((b.x-r.x)*k,(b.y-r.y)*k);
 let d=b.width*k/12,h=b.height*k;
 for(let i=0;i<12;i++){
  let x=(i+.5)*d,y=h*(.94-.08*notes[i]),diff=notes[i]!==loom.original[i],active=!still&&loom.playing===i;
  let color=diff?'#ffd183':'#89eeef';
  ctx.fillStyle='#030f20a0';ctx.fillRect(x-d*.41,0,d*.82,h);
  ctx.strokeStyle='#beecff6e';ctx.lineWidth=k;ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(x,0);ctx.stroke();
  ctx.fillStyle=diff?'#ffbf613d':'#5df5fd3b';ctx.fillRect(x-.34*d,y,.68*d,h-y);
  glow(x,y,d*.88,d*.92,color,active?.89:.47);dot(x,y,d*.192,color);dot(x,y,d*.09,'#fff9da')
 }
 ctx.restore()
}
