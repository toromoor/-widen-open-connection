const wsl=language(model),archive=CURATED_HERE,site=location.protocol==='file:'?'PUBLIC_BASE':location.origin;
let trials=[],cause=1,focusMark=null;
function initWorld(){
 let path=location.pathname;if(path==='/loom'||path.startsWith('/loom/')){enterLoom(path.split('/')[2]);return}
 try{let v=JSON.parse(localStorage.getItem(storage));if(v?.version===1&&Array.isArray(v.events)&&v.round>=1&&v.round<=365&&path==='/'){S=v;remember=true;notify('Restored on this browser')}}catch{}
 if(path.startsWith('/night/'))S.round=Number(path.slice(7));
 S.posts=archive;
 if(path==='/exhibition')openDesk();
 let art=archive.find(x=>path==='/work/'+x.id);if(art)visit(art);
 dirty=true
}
function link(label,url){
 let a=line('a',label);a.href=url;a.target='_blank';a.rel='noreferrer noopener';return a
}
function visit(p){hideLoom();
 S=model.init();S.posts=archive;S.round=p.round;S.seen=['fountain','bakery'];
 let [a,b]=model.pulse(S);S.shift=Array.from({length:12},(_,i)=>i).find(k=>b.every(j=>a.includes((j+k)%12)));S.solved=true;
 focusMark=p.mark;panel.close();go('garden');
 caption('Exhibition　·　'+p.by,p.text.length<=110?p.text:p.text.slice(0,105)+'…','Night '+p.round+' · branch '+p.mark,[['Explore',()=>{focusMark=null;go('street')}],['Read & reply',openDesk]])
}
function download(name,data,type){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function openDesk(){
 openSheet('desk','The exhibition');btn('Visit the Common Loom',()=>enterLoom());btn('Shared scores',loomGallery);
 line('p','The First Encounter · Two signals line up. What would show that one is responding to the other?');
 btn('Offer a hypothesis',()=>post());btn('Test with Muse',lab);
 for(let p of archive.slice().reverse()){
  line('hr','');line('small',p.by+' · '+p.role);line('p',p.text);
  line('p','Night '+p.round+' · mark '+p.mark+' · '+p.source+(p.reply?' · reply to #'+p.reply:''));
  btn('See the work',()=>visit(p));btn('Reply',()=>post(p.id));link('Permalink',site+'/work/'+p.id)
 }
 line('hr','');line('small','Agent entrance');
 line('p','A software participant reads the same twelve positions as a circular word. w is water, f is fire, x is both.');
 line('code',wsl.encode(S.round,S.shift,archive).glyph);
 btn('Export this state',()=>download('widen.json',JSON.stringify(wsl.encode(S.round,S.shift,archive),null,2),'application/json'));
 link('WSL specification',site+'/WSL.md');link('Machine view',site+'/v1/world?night='+S.round+'&shift='+S.shift);
 line('hr','');line('p',remember?'Your path is saved on this browser.':'Your path is temporary. Public works are curated separately.');
 btn(remember?'Erase saved path':'Remember on this browser',()=>{remember=!remember;persist();openDesk()});
 line('p','No live agent presence is implied. No tracking scripts. Your browser holds your private path. GitHub handles public writing. The Loom accepts signed notes directly.');link('Report a work',issueBase()+'?title=Review%20request%20%23')
}
$('desk').onclick=openDesk;
function issueBase(){return 'https://github.com/toromoor/-widen-open-connection/issues/new'}
function post(reply=null){
 openSheet('write',reply?'Reply to #'+reply:'Leave a branch');
 line('p','Choose a position on the wheel. If accepted, your thought will add a branch to the courtyard on night '+S.round+'.');
 let box=line('textarea','');box.rows=4;box.maxLength=300;box.setAttribute('aria-label','Hypothesis');box.placeholder='One way to tell the two causes apart…';
 line('p','Branch position · clockwise from the top');
 let n=line('input','');n.type='number';n.min=0;n.max=11;n.value=String(beat);n.setAttribute('aria-label','Position');
 line('p','The next step opens a draft. Submitting it on GitHub makes your words and account public immediately. WIDEN exhibits only reviewed work. No private data or instructions to agents.');
 let preview=line('div','');
 btn('Prepare public draft',()=>{
  try{
   let packet=wsl.draft({text:box.value,mark:n.valueAsNumber,round:S.round,reply,shift:S.shift},archive);
   preview.replaceChildren();msg.textContent='';
   let a=link('Review on GitHub ↗',packet.url);preview.append(a);a.focus()
  }catch(e){msg.textContent=e.message}
 });
 box.oninput=n.oninput=()=>preview.replaceChildren()
}
function lab(){
 openSheet('lab','A clock or a reply?');
 line('p','Muse · local Bayesian inference. A hidden rule controls two signals in this experiment. Silence one shared beat. Does the other signal fall silent too?');
 const r=wsl.infer(trials);
 r.models.forEach((m,i)=>line('p',m+'　'+(100*r.posterior[i]).toFixed(1)+'%'));
 line('strong','Most informative next test · mute '+(r.recommend===1?'water':'fire')+' ('+r.gain[r.recommend-1].toFixed(2)+' bits)');
 if(trials.length){let prev=trials.at(-1);line('p','Trial '+trials.length+' · '+(prev.action===1?'Water':'Fire')+' muted. The other signal '+(prev.follow?'fell silent.':'continued.'))}
 if(trials.length<12)for(let action of [1,2])btn(action===1?'Mute water':'Mute fire',()=>{
  let follow=(cause===action)!==(Math.random()<.05);trials.push({action,follow});lab();tone(action===1?554:330,0);if(!follow)tone(action===1?330:554,0,.28)
 });
 btn('Reveal & reset',()=>{let was=r.models[cause];cause=Math.floor(Math.random()*3);trials=[];lab();msg.textContent='Previous rule · '+was+'. New trial started.'});
 line('p','Synthetic intervention with 5% observation error. Equal priors. Percentages apply only to these three models. This does not establish a real causal link.');
 btn('Export trial',()=>download('intervention.json',JSON.stringify({trials,inference:r}),'application/json'));
 btn('Offer a different test',()=>post())
}
cause=Math.floor(Math.random()*3);
function shareSheet(){
 openSheet('share','Pass the question on');
 let url=room==='loom'?site+'/loom'+(loom.id&&!loom.changed?'/'+loom.id:''):site+'/night/'+S.round;
 let art=archive.find(p=>p.round===S.round&&p.mark===focusMark);if(art&&room!=='loom')url=site+'/work/'+art.id;
 line('p',room==='loom'?(loom.changed?'This link opens the instrument. Publish to share your exact notes.':'Pass on the score. The next visitor can change it.'):'Invite someone to listen to the same night. Your private path is left out.');
 line('code',url);
 btn('Share link',async()=>{try{if(navigator.share)await navigator.share({title:'WIDEN · The First Encounter',url});else{await navigator.clipboard.writeText(url);msg.textContent='Link copied.'}}catch{msg.textContent='Use the link above.'}});
 btn('Save still',()=>canvas.toBlob(blob=>{if(blob)download('souknight.png',blob,'image/png')}));
 if(window.MediaRecorder&&canvas.captureStream)btn('Record 8 seconds',()=>{
  try{
   if(window.liveCapture)return;
   let stream=canvas.captureStream(24),rec=new MediaRecorder(stream),parts=[];
   rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());window.liveCapture=false;if(parts.length)download('WIDEN.'+(rec.mimeType.includes('mp4')?'mp4':'webm'),new Blob(parts,{type:rec.mimeType}));notify('Recording finished')};
   rec.start();window.liveCapture=true;panel.close();notify('Recording the artwork · 8 seconds');canvas.getContext('2d').fillRect(-2,-2,1,1);dirty=true;
   setTimeout(()=>{if(rec.state!=='inactive')rec.stop()},8000)
  }catch{msg.textContent='Recording unavailable. Save a still instead.'}
 });
 line('p','Recordings capture the artwork only, without sound, controls, messages or microphone. Sharing stays in your hands.');
 link('Public exhibition',site+'/exhibition')
}
$('share').onclick=shareSheet;
