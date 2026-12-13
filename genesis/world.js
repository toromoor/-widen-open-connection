const model=createWorld(),storage='widen.genesis.visit';
let room='street',S=model.init(),dirty=true,remember=false,lastTone=-1,locationChange=0,sheet='',ringX,ringY,unitX,unitY,cam,veil=0,beat=0;
const panel=$('panel'),paper=$('paper'),msg=$('msg');
function persist(){
 try{if(remember)localStorage.setItem(storage,JSON.stringify({...S,posts:[]}));else localStorage.removeItem(storage)}
 catch{remember=false;notify('Storage unavailable · temporary visit')}
}
function send(a,after=()=>{}){
 const done=()=>{refresh();after()};
 const error=e=>{if(panel.open)msg.textContent=e.message;else notify(e.message)};
 try{model.act(S,a);persist();done()}catch(e){error(e)}
}
function refresh(){
 dirty=true;$('desk').classList.toggle('pending',!!S.pending.length);
 if(phase==='square')showStreet();else if(room!=='street')describe()
}
function showStreet(){
 let have=S.seen.length;
 caption('Night '+S.round+'　·　The square',have===2?'Two rhythms. One table.':have?'Find the other rhythm.':'Listen with your eyes.',have===2?'Follow the alley between water and fire.':'Touch the fountain and the bakery to collect their beats.',have===2?[['Enter the alley',()=>go('cafe')]]:[])
}
function observe(){
 travel=1;phase='near';let left=side<0,id=left?'fountain':'bakery';
 caption(left?'Fountain　/　Water':'Bakery　/　Fire',left?'What did the engine hide?':'Who tends the fire at midnight?',left?'Five pulses of water in twelve beats.':'Four pulses of fire in twelve beats.',[['Walk back',back],['Carry the rhythm',()=>{send({type:'observe',object:id},()=>{if(S.seen.length===2)go('cafe');else back()})}]])
}
function go(dest){hideLoom();
 canvas.setAttribute('aria-label',({cafe:'Two cups sit beneath an arch overlooking the medina.',roof:'A rotating ring of fire under a circle of stars.',garden:'A courtyard and reflecting pool surrounded by arches.'})[dest]||'A moonlit square with a fountain on the left and a glowing bakery on the right.');
 if(dest==='garden'&&!S.solved)return;
 if(!still){$('seal').animate([{opacity:.82},{opacity:0}],{duration:850,easing:'ease-out'});veil=clock}
 document.body.classList.remove('gate');room=dest;side=pan=travel=aim=0;depart=1;locationChange=clock;dirty=true;
 if(dest==='street'){square();return}
 phase='inside';describe();draw()
}
function describe(){
 if(room==='cafe')caption('Café au Lait　·　Night '+S.round,'Which drop has no echo?', 'Tap a cup to hear its rhythm with sound on. Touch the arch to climb.',[['Square',()=>go('street')],['Common Loom',()=>enterLoom()]]);
 if(room==='roof')caption('The observatory　·　'+model.count(S)+' / 4 aligned',S.solved?'A door opens below.':'Turn fire into alignment.',S.solved?'Touch the golden centre to enter the hidden garden.':'Touch the dial to turn the amber ring. Fit every flame inside a blue star.',S.solved?[['Café',back],['Descend',()=>go('garden')]]:[['Café',back],['− 1',()=>turn(-1)],['+ 1',()=>turn(1)]]);
 if(room==='garden'){
 let excess=model.pulse(S)[0].find(x=>!model.pulse(S)[1].includes(model.mod(x-S.shift)));
 let forecasts=S.posts.filter(p=>p.forecast!=null&&p.round===S.round-1);
 let report=forecasts.length?forecasts.filter(p=>p.forecast===excess).length+' of '+forecasts.length+' predictions matched. ':'';
 caption('Jasmine court　·　Beat '+excess+' stands alone','Does sharing a rhythm mean sharing a cause?',report+'Touch the mosaic for its history. Inscribe a prediction for tomorrow.',[['Roof',back],['Inscribe',()=>post()],[S.round===365?'First night':'Next night',()=>{if(S.round===365){S=model.init();S.posts=archive;persist();go('street')}else send({type:'next'},()=>go('street'))}]])
 }
}
function turn(d){if(!S.solved)send({type:'turn',shift:model.mod(S.shift+d)},()=>tone(220+S.shift*24,0))}
function interact(e){
 let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 if(room==='cafe'){
  if(y<cam.y+690*cam.u||x>cam.x+898*cam.u){go('roof');return}
  let i=x<W/2?0:1;notify((i?'Fire':'Water')+' · '+model.pulse(S)[i].join('  '));model.pulse(S)[i].forEach(n=>tone(i?330:554,i?.65:-.65,n*.24))
 }else if(room==='roof'){
  if(S.solved){go('garden');return}
  let angle=Math.atan2((x-ringX)/unitX,-(y-ringY)/unitY),k=model.mod(Math.round(angle*6/pi));turn(k-S.shift)
 }else if(room==='garden'){openDesk()}
}
function tone(hz,pos,delay=0){
 if(!enabled||!audio)return;
 let o=audio.createOscillator(),g=audio.createGain(),p=audio.createStereoPanner(),t=audio.currentTime+delay;
 p.pan.value=pos;o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.14,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+.69);
 o.connect(g).connect(p).connect(master);o.start(t);o.stop(t+.72)
}
function update(){if(room==='loom'){loomSound();return}
 beat=Math.floor(clock/.48)%12;
 if(lastTone===beat)return;lastTone=beat;
 if(still||panel.open)return;
 let [a,b]=model.pulse(S);
 if(phase==='near'&&((side<0?a:b).includes(beat)))tone(side<0?554:330,side*.66);
 if(room==='roof'||room==='garden'){
  if(a.includes(beat))tone(440,-.67);
  if(b.includes(model.mod(beat-S.shift)))tone(660,.67);
 }
}
function openSheet(kind,title){
 sheet=kind;paper.replaceChildren();msg.textContent='';if(!panel.open)panel.showModal();panel.scrollTop=0;
 line('small','WIDEN　·　'+'Public beta');line('h2',title)
}
function line(el,text){let n=document.createElement(el);n.textContent=text;paper.append(n);return n}
function btn(text,fn){let n=line('button',text);n.onclick=fn;return n}
$('close').onclick=()=>panel.close();
$('muse').onclick=()=>{if(room==='loom')return loomMuse();
 openSheet('muse','Muse');
 line('p','I compare possible causes with a small Bayesian model. Try an experiment or ask for a route.');btn('Test a cause',lab);
 line('p',({street:'Take the last bus out of earshot. Visit water and fire, carrying each rhythm. An alley leads to a table for two.',cafe:'Each cup holds twelve beats. Blue marks water, gold marks fire. Tap the city through the arch to climb to the dial.',roof:'Count clockwise from twelve o’clock, starting at zero. The gold dots move together. Try to nest each one in a blue ring. One blue ring will remain.',garden:'Every petal comes from a beat. An accepted thought adds a branch at its chosen angle. Choose a new night for another pair of rhythms.'})[room]);
 line('p','Sound is optional. The pause icon switches to still scenes. ◎ opens the shared record. No outside participants are assumed.');
 if(room==='cafe')btn('Climb to the roof',()=>{panel.close();go('roof')});
 if(room==='roof'&&!S.solved)btn('Find a possible turn',()=>{let [a,b]=model.pulse(S);msg.textContent='Try position '+Array.from({length:12},(_,i)=>i).find(i=>b.every(n=>a.includes(model.mod(n+i))))+' clockwise from the top.'});
 btn('Leave the district',()=>{panel.close();room='street';gate();dirty=true;if(enabled)$('sound').click()})
};
document.addEventListener('keydown',e=>{
 if(panel.open||room==='street'||!ready)return;
 if(room==='cafe'&&e.key==='ArrowUp')go('roof');
 if(room==='roof'){if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1);if(e.key==='Enter'&&S.solved&&e.target===document.body)go('garden')}
});
function dot(x,y,r,color,fill=true){
 ctx.beginPath();ctx.arc(x,y,r,0,pi*2);
 if(fill){ctx.fillStyle=color;ctx.fill()}else{ctx.strokeStyle=color;ctx.stroke()}
}
const blue='#70f1ff',gold='#ffcb69';
function wheel(x,y,rx,ry,kind,t){
 let [a,b]=model.pulse(S),shift=kind==='roof'?S.shift:0;
 ctx.save();ctx.translate(x,y);ctx.scale(rx/240,ry/240);
 ctx.lineWidth=2;
 dot(0,0,260,'#031327d4');dot(0,0,261,'#e9bd78',false);dot(0,0,248,'#925d32',false);
 dot(0,0,190,'#87ced766',false);dot(0,0,130,'#d3ad5f63',false);
 for(let i=0;i<12;i++){
  ctx.save();ctx.rotate(i*pi/6);
  let wet=a.includes(i)&&kind!=='fire',hot=b.includes(model.mod(i-shift))&&kind!=='water';
  if(i===0)stroke('M-9 -255L0 -237L9 -255',gold,5);
  stroke('M0 -220V-89',wet&&hot?'#fff0ad':'#856849',wet&&hot?5:2);
  if(wet){glow(0,-190,46,48,blue,.45);ctx.lineWidth=7;dot(0,-190,23,blue,false)}
  else dot(0,-190,4,'#677380');
  if(hot){
   glow(0,-130,48,48,gold,.52);dot(0,-130,14,gold);
   if(wet)dot(0,-190,11,'#fff2a4')
  }
  if(!still&&i===beat){glow(0,-197,70,78,wet?blue:gold,.34);dot(0,-229,7,'#fff6dd')}
  if(kind==='roof'){
   ctx.save();ctx.translate(0,-224);ctx.rotate(-i*pi/6);ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff0c9';ctx.fillText(i,0,6);ctx.restore()
  }
  ctx.restore()
 }
 ctx.rotate(shift*pi/6);stroke('M-14 0L0 -103L14 0L0 74Z',gold,5);ctx.rotate(-shift*pi/6);
 dot(0,0,51,'#0f3141');ctx.lineWidth=3;dot(0,0,51,gold,false);
 if(kind==='roof'){ctx.fillStyle='#ffdd95';ctx.font='bold 44px Georgia';ctx.textAlign='center';ctx.fillText(S.solved?'✧':S.shift,0,14)}
 else dot(0,0,18,kind==='fire'?gold:blue);
 ctx.restore()
}
function motif(t,reflection=false){
 const marks=model.symbol(S);
 ctx.save();ctx.translate(511,reflection?1163:708);ctx.scale(1,reflection?-.64:1);
 ctx.globalAlpha=reflection?.37:1;
 ctx.globalCompositeOperation='lighter';
 let radius=137;
 for(let layer=0;layer<3;layer++){
  ctx.save();ctx.rotate(t*.023*(layer%2?1:-1)+layer*pi/12);
  ctx.scale(1-layer*.22,1-layer*.22);
  for(let j=0;j<12;j++){
   ctx.rotate(pi/6);
   let c=marks.includes((j+1)%12)?blue:gold;
   stroke('M0 0 Q-64 -61 0 -140 Q64 -61 0 0Z',c,marks.includes((j+1)%12)?2.5:1);
   dot(0,-radius,3.8,c);glow(0,-112,19,32,c,.23);
  }ctx.restore()
 }
 let past=S.events.filter(e=>e.type==='next').slice(-12);
 for(let [i,e] of past.entries()){
  ctx.save();ctx.rotate(e.unmatched*pi/6);let r=148+i*2.4;
  dot(0,-r,4,'#efb26b');ctx.restore();
  for(let a of e.results){ctx.save();ctx.rotate(a.forecast*pi/6);ctx.lineWidth=2;dot(0,-r,7,a.hit?'#83ffb1':'#ff818a',false);ctx.restore()}
 }
 for(let j=Math.max(0,S.posts.length-60);j<S.posts.length;j++){
  let p=S.posts[j];if(p.round!==S.round)continue;ctx.save();ctx.rotate(p.mark*pi/6);
  let color='hsl('+((p.mark*30+j*43)%360)+' 90% 73%)',r=148+9*(j%4);
  stroke('M0 -80L-16 -135L0 -'+r+'L16 -135Z',color,3);dot(0,-r,6,color);glow(0,-r,20,20,color,.55);ctx.restore()
 }
 glow(0,0,82,82,'#5cdae7',.5+.16*sin(2*t));ctx.restore()
}
function weather(t,amount){
 ctx.save();ctx.lineWidth=1.35;ctx.strokeStyle='#cae6ff46';ctx.beginPath();
 for(let i=0;i<amount;i++){
  let u=(t*(.55+.29*(i%4))+i*.618)%1,y=u*1560,x=(i*127.67%1200)-u*127+18*sin(t+i);ctx.moveTo(x,y);ctx.lineTo(x-2-i%3,y+19+i%18)
 }
 ctx.stroke();ctx.restore()
}
function draw(){if(room==='loom'){paintLoom();return}
 let t=still?0:clock;
 if(room==='street'){
  firstStreet();
  if(!still)weather(t,Math.floor(58+45*sin(t*.23)));
  if(phase==='near'){
   let v=ctx.getTransform(),x=(W/2-v.e)/v.a,y=(H*.32-v.f)/v.d,r=Math.min(140,H/v.a*.14);
   wheel(x,y,r,r,side<0?'water':'fire',t)
  }
  if(phase==='square'&&S.seen.length===2)glow(596,781,58,108,gold,.45+.16*sin(2*t));
  return
 }
 let pic={cafe,roof,garden}[room],age=still?1:ease((clock-locationChange)/1.45);
 let u=scale*(1+.045*age),x=clamp(512+pan+sin(.51*t)*5,W/2/u+2,1022-W/2/u),y=clamp(room==='roof'?878:room==='cafe'?752:741,H/2/u+2,1534-H/2/u);
 cam={u,x:W/2-x*u,y:H/2-y*u};
 ctx.setTransform(u,0,0,u,cam.x,cam.y);ctx.drawImage(pic,0,0,1024,1536);
 if(room==='cafe'){
  for(let [a,b] of [[123,182],[789,263],[893,717]])glow(a,b,114,128,'#ffa936',.18+.07*sin(4*t+a));
  for(let a of [271,759]){
   for(let j=0;j<3;j++){
    ctx.beginPath();ctx.moveTo(a,896);
    for(let i=0;i<120;i+=4)ctx.lineTo(a+sin(t*2-i*.06+j)*i*.13+i*.07,896-i);
    ctx.strokeStyle='#ffe8d529';ctx.lineWidth=3;ctx.stroke()
   }
   glow(a,898,86,49,a<500?blue:gold,.28+.22*sin(t*3))
  }
  let r=Math.min(139,H/u*.16);wheel(512,911,r,r,'pair',t);
  glow(531,410,91,156,gold,.16+.081*sin(t*3));
 }else if(room==='roof'){
  for(let i=0;i<58;i++)glow(402+i*119%560,65+(i*43)%375,8,8,'#c8efff',.46+.43*sin(i+t*2));
  for(let [a,b] of [[692,755],[906,1282],[965,985],[318,783]])glow(a,b,83,92,'#ffaa24',.3+.16*sin(t*8+a));
  let ry=Math.min(217,H/u*.225),rx=Math.min(306,W/u*.41,ry*1.42),cy=Math.min(980,y+H/u*.049);
  ringX=cam.x+512*u;ringY=cam.y+cy*u;unitX=u*rx;unitY=u*ry;
  wheel(512,cy,rx,ry,'roof',t);
  if(S.solved)glow(512,cy,rx*.48,ry*.51,gold,.41+.2*sin(3*t))
 }else{
  motif(t);motif(t,true);
  for(let i=0;i<12;i++){
   let a=(t*.43+.618*i)%1;
   ctx.beginPath();ctx.ellipse(240+((i*187)%565),994+(i*83)%435,3+58*a,2+a*12,0,0,pi*2);ctx.strokeStyle='rgba(128,243,246,'+(.44*(1-a))+')';ctx.lineWidth=1.6;ctx.stroke()
  }
  if(!still)weather(t,35);
 }
 for(let i=0;i<32;i++){
  let f=(i*81.7+48*t)%1512;
  ctx.save();ctx.translate((i*761.3)%998+sin(i+t*.95)*57-pan*.8,f);ctx.rotate(i+t*1.46);
  ctx.fillStyle=i%2?'#fa7999a3':'#ffb576ae';ctx.beginPath();ctx.ellipse(0,0,2+i%4,1.6,0,0,pi*2);ctx.fill();ctx.restore()
 }
}
