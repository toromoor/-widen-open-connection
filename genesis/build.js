const fs=require('node:fs'),read=p=>fs.readFileSync(__dirname+'/'+p,'utf8');
const ids=['d77d','e11f','d630','d73f','c27a','loom'];
let source=read('scene.html');
for(const [slot,file] of [['/* CORE_HERE */','core.js'],['/* SCORE_HERE */','score.js'],['/* LOOM_HERE */','loom.js'],['/* WSL_HERE */','wsl.js'],['/* DISTRICT_HERE */','world.js'],['/* PUBLIC_HERE */','public.js'],['<!-- CSS_HERE -->','ui.html'],['<!-- PANEL_HERE -->','panel.html']]){
 if(!source.includes(slot))throw Error(slot);source=source.replace(slot,()=>read(file))
}
const archive=JSON.stringify(require('./exhibition.json')).replaceAll('<','\\u003c');
source=source.replace('CURATED_HERE',()=>archive).replaceAll('PUBLIC_BASE',process.env.RENDER_EXTERNAL_URL||'https://widen-first-encounter.onrender.com');
for(const standalone of [false,true]){
 const pictures=ids.map(k=>standalone?'data:image/webp;base64,'+fs.readFileSync(__dirname+'/artwork/'+k+'.webp').toString('base64'):'/artwork/'+k+'.webp');
 fs.writeFileSync(__dirname+'/'+(standalone?'WIDEN-Genesis.html':'index.html'),source.replace('PICTURES_HERE',()=>JSON.stringify(pictures)))
}
